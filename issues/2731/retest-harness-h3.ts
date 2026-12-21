/* QA #2731 retest (PR #3180) harness: goes through the PRODUCTION entry finderRunEnvironment(input, secrets)
 * (core-agent-loop.adapter.ts) with secrets.byokConfig undefined (env-declared model) unless BYOK_JSON is set,
 * then runs what the adapter hands over: heavy lenses (buildHeavyLensPasses with env.specModelId/fallbackModelId,
 * tools, providerOptions), the generalist finder spec (buildFinderAgentSpec as the adapter builds it), and verify
 * (LlmVerifier on env.verifyParams). Every run goes on env.finderRunner -> AiSdkAgentRunner -> LLM.run.
 * usage: node -r ts-node/register -r tsconfig-paths/register h3.ts <lens|finder|verify|evidence|flags> <tag>
 * env: LENSES, MAX_STEPS, OUT, BYOK_JSON ({provider,model,fallbackModel?}), MUTANT_NO_ENV_BRANCH=1 (lens/flags only:
 *      model-strictness requiresAppendOnlyHistoryForRun replaced by the parent's model-only check), REDIRECT_ANTHROPIC=<url>
 *      (harness-only fetch wrapper: https://api.anthropic.com -> url; production code unchanged). */
import { randomBytes } from 'crypto';
process.env.API_CRYPTO_KEY = process.env.API_CRYPTO_KEY || randomBytes(32).toString('hex');
import * as fs from 'fs';
if (process.env.REDIRECT_ANTHROPIC) {
    const orig = globalThis.fetch;
    (globalThis as any).fetch = (input: any, init?: any) => {
        const u = typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url;
        if (typeof u === 'string' && u.startsWith('https://api.anthropic.com')) {
            const nu = u.replace('https://api.anthropic.com', process.env.REDIRECT_ANTHROPIC!);
            (globalThis as any).__redirected = ((globalThis as any).__redirected ?? 0) + 1;
            return orig(typeof input === 'string' || input instanceof URL ? nu : new Request(nu, input), init);
        }
        return orig(input, init);
    };
}

const FILES: Record<string, string> = {
    'apps/api/src/enrollment/enrollment.service.ts': `import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Enrollment } from './enrollment.entity';
import { ClassSection } from '../classes/class-section.entity';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectRepository(Enrollment) private readonly enrollments: Repository<Enrollment>,
    @InjectRepository(ClassSection) private readonly sections: Repository<ClassSection>,
    private readonly dataSource: DataSource,
  ) {}

  async enroll(studentId: string, sectionId: string): Promise<Enrollment> {
    const section = await this.sections.findOneByOrFail({ id: sectionId });
    const taken = await this.enrollments.countBy({ sectionId });
    if (taken > section.capacity) {
      throw new BadRequestException('Section is full');
    }
    return this.enrollments.save({ studentId, sectionId, status: 'active' });
  }

  async searchByStudentName(name: string) {
    return this.dataSource.query(
      \`SELECT e.* FROM enrollment e JOIN student s ON s.id = e.student_id WHERE s.name ILIKE '%\${name}%'\`,
    );
  }

  async averageGrade(sectionId: string): Promise<number> {
    const rows = await this.enrollments.find({ where: { sectionId }, relations: ['grades'] });
    const all = rows.flatMap((r) => r.grades.map((g) => g.value));
    return all.reduce((a, b) => a + b, 0) / all.length;
  }
}
`,
    'apps/api/src/enrollment/enrollment.controller.ts': `import { Controller, Get, Post, Param, Query } from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';

@Controller('enrollments')
export class EnrollmentController {
  constructor(private readonly service: EnrollmentService) {}

  @Post(':sectionId/students/:studentId')
  enroll(@Param('sectionId') sectionId: string, @Param('studentId') studentId: string) {
    return this.service.enroll(studentId, sectionId);
  }

  @Get('search')
  search(@Query('name') name: string) {
    return this.service.searchByStudentName(name);
  }

  @Get(':sectionId/average')
  average(@Param('sectionId') sectionId: string) {
    return this.service.averageGrade(sectionId);
  }
}
`,
};


function patchOf(content: string): string {
    const lines = content.split('\n');
    return `@@ -0,0 +1,${lines.length} @@\n` + lines.map((l, i) => `${i + 1} +${l}`).join('\n');
}

function slotFrom(j: any) {
    // NormalizedModel-like slot as model-factory builds it from a BYOK config (fake key, stub URL)
    const { encrypt } = require('@libs/common/utils/crypto');
    const mk = (provider: string, model: string) => ({ provider, model, apiKey: encrypt('qa2731r-fake-key'), baseURL: `http://127.0.0.1:${process.env.STUB_PORT || 8741}/v1`, reasoningEffort: 'medium' } as any);
    const s = mk(j.provider, j.model);
    if (j.fallbackModel) s.fallback = mk(j.fallbackProvider ?? j.provider, j.fallbackModel);
    return s;
}

async function main() {
    const [mode, tag] = process.argv.slice(2);
    if (process.env.MUTANT_NO_ENV_BRANCH === '1') {
        // mutant: the new helper without its env branch (= parent behaviour), patched on the module export
        const ms = require('@libs/code-review/infrastructure/agents/core/model-strictness');
        const { requiresAppendOnlyHistory } = require('@libs/llm/providers/anthropic/traits');
        Object.defineProperty(ms, 'requiresAppendOnlyHistoryForRun', { value: (p: any, f: any) => requiresAppendOnlyHistory(p) || requiresAppendOnlyHistory(f), configurable: true, writable: true });
    }
    const { finderRunEnvironment } = await import('@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter');
    const { InMemoryToolRegistry } = await import('@libs/agent-harness/infrastructure/tools/in-memory-tool-registry');
    const extraTools = [
        {
            name: 'readFile',
            description: 'Read a file of the repository. Returns its content with line numbers.',
            inputSchema: { type: 'object', properties: { path: { type: 'string' }, startLine: { type: 'number' }, endLine: { type: 'number' } }, required: ['path'] },
            execute: async (a: any) => {
                const c = FILES[a?.path];
                return c ? { output: c.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n') } : { output: `File not found: ${a?.path}`, isError: true };
            },
        } as any,
        {
            name: 'grep',
            description: 'Search the repository for a regular expression. Returns matching lines as path:line: text.',
            inputSchema: { type: 'object', properties: { pattern: { type: 'string' } }, required: ['pattern'] },
            execute: async (a: any) => {
                let re: RegExp;
                try { re = new RegExp(a?.pattern ?? ''); } catch { return { output: 'invalid pattern', isError: true }; }
                const out: string[] = [];
                for (const [p, c] of Object.entries(FILES)) c.split('\n').forEach((l, i) => re.test(l) && out.push(`${p}:${i + 1}: ${l}`));
                return { output: out.join('\n') || 'no matches' };
            },
        } as any,
    ];
    const changedFiles = Object.entries(FILES).map(([filename, c]) => ({ filename, status: 'added', patch: patchOf(c), patchWithLinesStr: patchOf(c) }));
    const byok = process.env.BYOK_JSON ? slotFrom(JSON.parse(process.env.BYOK_JSON)) : undefined;
    const input: any = {
        changedFiles, allowedLabels: ['bug', 'security'], heavy: true, agentName: 'finder', usageRunName: 'code-review',
        systemPrompt: 'You are a code reviewer. Find real defects in the diff.', userPrompt: '',
        telemetryMetadata: { organizationId: 'qa2731r-harness' }, maxSteps: Number(process.env.MAX_STEPS || 6),
        // as base-code-review-agent.provider.ts:879-886 passes model-factory mainParams (no BYOK: getModelName(undefined) = env label, no effort/provider)
        byokProvider: byok?.provider, modelName: byok ? `${byok.provider}:${byok.model}` : require('@libs/llm/managed-slot').getModelName(undefined, process.env.DEFAULT_MODEL_OVERRIDE), reasoningEffort: byok?.reasoningEffort,
    };
    const secrets: any = { byokConfig: byok, extraTools };
    const env = finderRunEnvironment(input, secrets);
    const entry = { providerOptions: env.providerOptions, modelName: input.modelName, specModelId: env.specModelId, fallbackModelId: env.fallbackModelId ?? null, runnerSlotModel: (env.runner as any).slot?.model ?? null,
        verifyModelId: env.verifyParams.modelId, tools: env.tools.list().map((t: any) => t.name), claudeWording: env.claudeWording, isSelfContained: env.isSelfContained };
    const ctx: any = { runId: `qa2731r-${tag}`, organizationId: 'qa2731r-harness' };
    const results: any[] = [];
    const summarize = (label: string, spec: any, state: any, thrown: any, extra: any = {}) => ({
        label, appendOnlyHistory: spec.appendOnlyHistory ?? null, strictTools: spec.strictTools ?? spec.strict ?? null, maxSteps: spec.maxSteps,
        status: state?.status, thrown, steps: state?.steps?.length, finish: state?.steps?.map((s: any) => s.finishReason),
        submitted: !!(state?.artifacts && Object.keys(state.artifacts).length),
        traceKinds: (state?.trace ?? []).map((e: any) => e.kind + (e.detail?.stepNumber != null ? `@${e.detail.stepNumber}` : '')),
        error: (state?.trace ?? []).filter((e: any) => e.kind === 'error').map((e: any) => String(e.detail?.message ?? '').slice(0, 300)),
        ...extra,
    });
    const { buildHeavyLensPasses } = await import('@libs/ee/heavy-mode/heavy-lens-passes');
    const lensPasses = () => buildHeavyLensPasses({
        input, claudeWording: env.claudeWording, isSelfContained: env.isSelfContained, modelId: env.specModelId, fallbackModelId: env.fallbackModelId,
        tools: env.tools, contextWindowTokens: env.contextWindowTokens, overheadTokens: env.overheadTokens, providerOptions: env.providerOptions,
    } as any);
    const { buildFinderAgentSpec } = await import('@libs/code-review/infrastructure/agents/core/finder.agent');
    const { DiffCoverageLedger } = await import('@libs/code-review/infrastructure/agents/adapters/diff-coverage-ledger.adapter');
    const finderSpec = () => buildFinderAgentSpec({
        systemPrompt: env.finderSystemPrompt, modelId: env.specModelId, fallbackModelId: env.fallbackModelId, usageRunName: input.usageRunName, agentName: input.agentName,
        tools: env.tools, labels: input.allowedLabels, coverageLedger: new DiffCoverageLedger({ changedFiles: input.changedFiles, fileTiers: input.fileTiers }),
        maxSteps: input.maxSteps, providerOptions: env.providerOptions, acceptsRevisions: false, acceptsConventions: false, fullOutput: false,
    } as any);
    const { buildVerifierAgentSpec, LlmVerifier, verifierPromptFor } = await import('@libs/code-review/infrastructure/agents/core/verifier.agent') as any;
    const finding: any = {
        relevantFile: 'apps/api/src/enrollment/enrollment.service.ts', relevantLinesStart: 18, relevantLinesEnd: 20, label: 'bug', severity: 'high',
        suggestionContent: 'The capacity check uses `taken > section.capacity`, so a section whose enrollment count equals its capacity still accepts one more student. Read the related files (controller and entity) and grep for `capacity` to check every caller before deciding.',
        oneSentenceSummary: 'Off-by-one capacity check lets a full section take one more student.',
        existingCode: 'if (taken > section.capacity) {', improvedCode: 'if (taken >= section.capacity) {',
    };

    if (mode === 'flags') {
        const lp = lensPasses();
        const ms = await import('@libs/code-review/infrastructure/agents/core/model-strictness') as any;
        results.push({ label: 'flags', lensAppendOnly: lp.map((p: any) => p.spec.appendOnlyHistory ?? null), finderAppendOnly: finderSpec().appendOnlyHistory ?? null,
            verifierAppendOnly: buildVerifierAgentSpec({ ...env.verifyParams, maxSteps: 7 }).appendOnlyHistory ?? null,
            helperResolved: ms.requiresAppendOnlyHistoryForRun?.('resolved') ?? null,
            supportsStrictToolsForRun: ms.supportsStrictToolsForRun(env.specModelId, env.fallbackModelId),
            finderStrict: JSON.stringify(finderSpec().tools?.list?.().map((t: any) => t.strict ?? null) ?? null), lensSpecKeys: Object.keys(lp[0]?.spec ?? {}) });
    } else if (mode === 'lens') {
        const passes = lensPasses().slice(0, Number(process.env.LENSES || 2));
        await Promise.all(passes.map(async (p: any) => {
            let state: any; let thrown: any;
            try { state = await env.finderRunner.run(p.spec, { prompt: p.prompt }, { ...ctx, runId: `${ctx.runId}-${p.label}` }); } catch (e: any) { thrown = String(e?.message ?? e).slice(0, 400); }
            results.push(summarize(p.label, p.spec, state, thrown));
        }));
    } else if (mode === 'finder') {
        const spec = finderSpec();
        const prompt = `Review this pull request. Investigate with the tools, then call submitResult with your findings.\n\n${changedFiles.map((f) => `--- ${f.filename} ---\n${f.patch}`).join('\n\n')}`;
        let state: any; let thrown: any;
        try { state = await env.finderRunner.run(spec, { prompt }, ctx); } catch (e: any) { thrown = String(e?.message ?? e).slice(0, 400); }
        results.push(summarize('generalist', spec, state, thrown));
    } else if (mode === 'verify') {
        const captured: any[] = [];
        const rec = { run: async (spec: any, i: any, c: any) => { let s: any; try { s = await env.verifyParams.runner.run(spec, i, c); } catch (e: any) { captured.push({ spec, thrown: String(e?.message ?? e).slice(0, 400) }); throw e; } captured.push({ spec, s }); return s; } };
        const v = new LlmVerifier(rec, { ...env.verifyParams, runner: rec, lightMaxSteps: Number(process.env.MAX_STEPS || 3) });
        let verdict: any; let thrown: any;
        try { verdict = await v.verify(finding, ctx); } catch (e: any) { thrown = String(e?.message ?? e).slice(0, 400); }
        const c = captured[0] ?? {};
        results.push(summarize('verify', c.spec ?? {}, c.s, thrown ?? c.thrown, { verdict: verdict ? { keep: verdict.keep, parseMode: verdict.parseMode, rationale: String(verdict.rationale ?? '').slice(0, 160) } : null }));
    } else if (mode === 'evidence') {
        // kody-rule-evidence.ts:214 builds its spec as buildVerifierAgentSpec({modelId: slot?.model ?? 'resolved', fallbackModelId: slot?.fallback?.model,
        // runName 'code-review-kody-rule-verify', agentName 'kodus-rules-review-agent', systemPrompt COLLECT_EVIDENCE, maxSteps 6, tools: grep/readFile})
        // on new AiSdkAgentRunner(collectionSlot=undefined). Same here, with maxSteps from MAX_STEPS so the last step is reached.
        const mod = await import('@libs/code-review/infrastructure/agents/collaborators/kody-rule-evidence') as any;
        const { AiSdkAgentRunner } = await import('@libs/agent-harness/infrastructure/ai-sdk/ai-sdk-agent-runner');
        const src = fs.readFileSync(require.resolve('@libs/code-review/infrastructure/agents/collaborators/kody-rule-evidence'), 'utf8');
        const m = src.match(/COLLECT_EVIDENCE\s*=\s*(`[\s\S]*?`)/);
        const COLLECT = mod.COLLECT_EVIDENCE ?? (m ? eval(m[1]) : undefined);
        const runner = new AiSdkAgentRunner(undefined as any, { organizationId: 'qa2731r-harness' });
        const spec = buildVerifierAgentSpec({ modelId: (undefined as any)?.model ?? 'resolved', fallbackModelId: undefined, runName: 'code-review-kody-rule-verify', agentName: 'kodus-rules-review-agent',
            systemPrompt: COLLECT, maxSteps: Number(process.env.MAX_STEPS || 3), tools: new InMemoryToolRegistry(extraTools) });
        const prompt = 'Rule: "Capacity checks must reject a request once the count reaches the capacity (use >=)."\nCandidate violation: apps/api/src/enrollment/enrollment.service.ts lines 18-20 uses `taken > section.capacity`.\nCollect the evidence: read apps/api/src/enrollment/enrollment.controller.ts and enrollment.service.ts, and grep for `capacity`, then give your verdict as JSON.';
        let state: any; let thrown: any;
        try { state = await runner.run(spec, { prompt }, ctx); } catch (e: any) { thrown = String(e?.message ?? e).slice(0, 400); }
        results.push(summarize('kody-rule-evidence', spec, state, thrown, { systemPromptFound: !!COLLECT }));
    }
    const out = { tag, mode, entry, envModel: process.env.API_LLM_PROVIDER_MODEL ?? null, envProvider: process.env.API_LLM_PROVIDER ?? null, byok: process.env.BYOK_JSON ?? null,
        mutant: process.env.MUTANT_NO_ENV_BRANCH === '1', redirected: (globalThis as any).__redirected ?? 0, at: new Date().toISOString(), results };
    fs.appendFileSync(process.env.OUT || 'qa2731r/h3-results.jsonl', JSON.stringify(out) + '\n');
    console.log('RESULT ' + JSON.stringify(out));
    process.exit(0);
}
main().catch((e) => { console.error('FATAL', e); process.exit(1); });
