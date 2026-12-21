/* QA #2731 harness: real heavy-lens finder spec / verifier spec -> real AiSdkAgentRunner -> LLM.run ->
 * real anthropic_compatible provider module, pointed at the local enforcing stub (fake key).
 * usage: node ... h2.ts <lens|verify|balanced> <modelId> <tag> [fallbackModelId] [primaryProvider]
 * env: MUTANT_NO_KEEPTOOLS=1 (merge only: finder keepTools forced false, runner guard kept)
 *      CTX_TOKENS=<n> (lens: small context window so compression fires) */
import { randomBytes } from 'crypto';
process.env.API_CRYPTO_KEY = process.env.API_CRYPTO_KEY || randomBytes(32).toString('hex');
import * as fs from 'fs';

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

async function main() {
    const [mode, modelId, tag, fallbackModelId, primaryProvider] = process.argv.slice(2);
    const { encrypt } = await import('@libs/common/utils/crypto');
    const { AiSdkAgentRunner } = await import('@libs/agent-harness/infrastructure/ai-sdk/ai-sdk-agent-runner');
    const { InMemoryToolRegistry } = await import('@libs/agent-harness/infrastructure/tools/in-memory-tool-registry');
    const tools = new InMemoryToolRegistry([
        {
            name: 'readFile',
            description: 'Read a file of the repository. Returns its content with line numbers.',
            inputSchema: { type: 'object', properties: { path: { type: 'string' }, startLine: { type: 'number' }, endLine: { type: 'number' } }, required: ['path'] },
            execute: async (a: any) => {
                const c = FILES[a?.path];
                return c ? { output: (process.env.BIGFILE ? Array(Number(process.env.BIGFILE)).fill(c).join('\n') : c).split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n') } : { output: `File not found: ${a?.path}`, isError: true };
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
    ]);
    const slotOf = (provider: string, model: string) => ({ provider, model, apiKey: encrypt('qa2731-fake-key'), baseURL: `http://127.0.0.1:${process.env.STUB_PORT || 8731}/v1`, reasoningEffort: 'medium' } as any);
    const slot = slotOf(primaryProvider || 'anthropic_compatible', modelId);
    if (fallbackModelId) slot.fallback = slotOf('anthropic_compatible', fallbackModelId);
    const runner = process.env.ENV_MODE === '1' ? new AiSdkAgentRunner(undefined as any, { organizationId: 'qa2731-harness' }) : new AiSdkAgentRunner(slot, { organizationId: 'qa2731-harness', provider: slot.provider });
    const ctx: any = { runId: `qa2731-${tag}`, organizationId: 'qa2731-harness' };
    const results: any[] = [];

    if (mode === 'lens' || mode === 'balanced') {
        const changedFiles = Object.entries(FILES).map(([filename, c]) => ({ filename, status: 'added', patch: patchOf(c), patchWithLinesStr: patchOf(c) }));
        let passes: any[];
        if (mode === 'lens') {
            const { buildHeavyLensPasses } = await import('@libs/ee/heavy-mode/heavy-lens-passes');
            passes = buildHeavyLensPasses({
                input: { changedFiles, allowedLabels: ['bug', 'security'] } as any,
                claudeWording: true,
                isSelfContained: false,
                modelId,
                fallbackModelId,
                tools,
                contextWindowTokens: process.env.CTX_TOKENS ? Number(process.env.CTX_TOKENS) : undefined,
            }).slice(0, Number(process.env.LENSES || 2));
        } else {
            const { buildFinderAgentSpec } = await import('@libs/code-review/infrastructure/agents/core/finder.agent');
            passes = [{ label: 'generalist-like', prompt: `Review this pull request. Investigate with the tools, then call submitResult with your findings.\n\n${changedFiles.map((f) => `--- ${f.filename} ---\n${f.patch}`).join('\n\n')}`,
                spec: buildFinderAgentSpec({ systemPrompt: 'You are a code reviewer. Find real defects in the diff.', modelId, fallbackModelId, tools, maxSteps: Number(process.env.MAX_STEPS || 12) }) }];
        }
        if (process.env.MUTANT_NO_KEEPTOOLS === '1') {
            const { ForceFinalizePolicy } = await import('@libs/agent-harness/infrastructure/policies/force-finalize.policy');
            for (const p of passes) {
                p.spec = { ...p.spec, policies: p.spec.policies.map((x: any) => (x instanceof ForceFinalizePolicy ? new ForceFinalizePolicy({ doneToolName: 'submitResult', keepTools: false }) : x)) };
            }
        }
        if (process.env.GENERIC === '1') {
            const { ForceFinalizePolicy } = await import('@libs/agent-harness/infrastructure/policies/force-finalize.policy');
            for (const p of passes) {
                p.spec = { ...p.spec, appendOnlyHistory: undefined, policies: p.spec.policies.map((x: any) => (x instanceof ForceFinalizePolicy ? new ForceFinalizePolicy({ doneToolName: 'submitResult' }) : x)) };
            }
        }
        await Promise.all(passes.map(async (p) => {
            const t0 = Date.now();
            let state: any; let thrown: any;
            try { state = await runner.run(p.spec, { prompt: p.prompt }, { ...ctx, runId: `${ctx.runId}-${p.label}` }); } catch (e: any) { thrown = String(e?.message ?? e).slice(0, 400); }
            results.push({
                label: p.label, ms: Date.now() - t0, appendOnlyHistory: p.spec.appendOnlyHistory ?? null, maxSteps: p.spec.maxSteps,
                status: state?.status, thrown, steps: state?.steps?.length,
                finish: state?.steps?.map((s: any) => s.finishReason),
                submitted: !!state?.artifacts?.submitResult || !!(state?.artifacts && Object.keys(state.artifacts).length),
                artifacts: state?.artifacts ? Object.fromEntries(Object.entries(state.artifacts).map(([k, v]: any) => [k, JSON.stringify(v).slice(0, 300)])) : null,
                finalText: (state?.finalText ?? state?.text ?? '').slice(0, 200),
                traceKinds: (state?.trace ?? []).map((e: any) => e.kind + (e.detail?.stepNumber != null ? `@${e.detail.stepNumber}` : '')),
                error: (state?.trace ?? []).filter((e: any) => e.kind === 'error').map((e: any) => String(e.detail?.message ?? '').slice(0, 300)),
            });
        }));
    } else if (mode === 'verify') {
        const { buildVerifierAgentSpec, verifierPromptFor, extractVerdict } = await import('@libs/code-review/infrastructure/agents/core/verifier.agent');
        const spec = buildVerifierAgentSpec({ modelId, fallbackModelId, tools, maxSteps: Number(process.env.MAX_STEPS || 3) });
        const finding: any = {
            relevantFile: 'apps/api/src/enrollment/enrollment.service.ts', relevantLinesStart: 18, relevantLinesEnd: 20, label: 'bug', severity: 'high',
            suggestionContent: 'The capacity check uses `taken > section.capacity`, so a section whose enrollment count equals its capacity still accepts one more student. Read the related files (controller and entity) before deciding.',
            oneSentenceSummary: 'Off-by-one capacity check lets a full section take one more student.',
            existingCode: 'if (taken > section.capacity) {', improvedCode: 'if (taken >= section.capacity) {',
        };
        const prompt = verifierPromptFor(finding) + '\n\nBefore your verdict, read apps/api/src/enrollment/enrollment.controller.ts and grep for `capacity` to check every caller.';
        const t0 = Date.now(); let state: any; let thrown: any;
        try { state = await runner.run(spec, { prompt }, ctx); } catch (e: any) { thrown = String(e?.message ?? e).slice(0, 400); }
        const verdict = state ? extractVerdict(state) : null;
        results.push({ label: 'verify', ms: Date.now() - t0, appendOnlyHistory: spec.appendOnlyHistory ?? null, maxSteps: spec.maxSteps, status: state?.status, thrown, steps: state?.steps?.length,
            finish: state?.steps?.map((s: any) => s.finishReason),
            verdict: verdict ? { keep: verdict.keep, parseMode: (verdict as any).parseMode, rationale: String(verdict.rationale ?? '').slice(0, 160) } : null,
            traceKinds: (state?.trace ?? []).map((e: any) => e.kind + (e.detail?.stepNumber != null ? `@${e.detail.stepNumber}` : '')),
            error: (state?.trace ?? []).filter((e: any) => e.kind === 'error').map((e: any) => String(e.detail?.message ?? '').slice(0, 300)) });
    }
    const out = { tag, mode, modelId, fallbackModelId: fallbackModelId ?? null, primaryProvider: primaryProvider ?? 'anthropic_compatible', mutant: process.env.MUTANT_NO_KEEPTOOLS === '1', generic: process.env.GENERIC === '1', ctxTokens: process.env.CTX_TOKENS ?? null, at: new Date().toISOString(), results };
    fs.appendFileSync(process.env.OUT || 'qa2731/h2-results.jsonl', JSON.stringify(out) + '\n');
    console.log(JSON.stringify(out, null, 1));
    process.exit(0);
}
main().catch((e) => { console.error('FATAL', e); process.exit(1); });
