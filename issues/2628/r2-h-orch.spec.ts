/**
 * QA #2628 harness H-orch: real AgentReviewStage + REAL ReviewOrchestratorService
 * (agent providers stubbed, each running the real runAgentLoopCall on an AI SDK
 * MockLanguageModelV3) + real CreateSandboxStage + real SandboxLeaseManager and
 * repository on the disposable Mongo + real LocalSandboxService (git fetch from a
 * local bare repo, real temp checkout, real rm -rf) + real pipeline observer.
 */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { execFileSync } from 'child_process';
import mongoose from 'mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MockLanguageModelV3 } from 'ai/test';
import { APICallError } from '@ai-sdk/provider';
import { tool } from 'ai';
import { z } from 'zod';

const LOGS: any[] = [];
(globalThis as any).__QA_LOGS = LOGS;
jest.mock('@libs/core/log/logger', () => ({
    createLogger: (name: string) => {
        const push = (level: string) => (o: any) => (globalThis as any).__QA_LOGS.push({ t: Date.now(), level, name, message: o?.message, metadata: o?.metadata, err: o?.error ? String(o.error?.message ?? o.error) : undefined });
        return { log: push('info'), info: push('info'), warn: push('warn'), error: push('error'), debug: push('debug') };
    },
}));
(globalThis as any).__QA_MODEL = undefined;
jest.mock('@libs/llm/agent-model', () => ({
    ...jest.requireActual('@libs/llm/agent-model'),
    resolveAgentModel: () => (globalThis as any).__QA_MODEL,
}));
jest.mock('@libs/llm/byok-to-vercel', () => ({
    ...jest.requireActual('@libs/llm/byok-to-vercel'),
    buildModelFromSlot: () => (globalThis as any).__QA_MODEL,
    buildPlatformModel: () => (globalThis as any).__QA_MODEL,
    trialDefaultModel: () => undefined,
}));
jest.mock('@libs/llm/managed-slot', () => ({
    ...jest.requireActual('@libs/llm/managed-slot'),
    hasManagedModelKey: () => true,
}));

jest.mock('@libs/llm/llm-call', () => ({
    ...jest.requireActual('@libs/llm/llm-call'),
    AGENT_TIMEOUT_MS: Number(process.env.H_AGENT_TIMEOUT_MS || 80 * 60 * 1000),
}));
jest.mock('@libs/code-review/infrastructure/agents/collaborators/review-observability', () => ({
    ...jest.requireActual('@libs/code-review/infrastructure/agents/collaborators/review-observability'),
    runAgentWithTrace: jest.fn((_m: any, _i: any, fn: () => any) => fn()),
}));

import { AgentReviewStage } from '@/code-review/pipeline/stages/agent-review.stage';
import { ReviewOrchestratorService } from '@/code-review/infrastructure/agents/review-orchestrator.service';
import { ObservabilityService } from '@/core/log/observability.service';
import { AUTOMATION_EXECUTION_SERVICE_TOKEN } from '@/automation/domain/automationExecution/contracts/automation-execution.service';
import { GraphContextService } from '@/code-review/infrastructure/adapters/services/graph/graph-context.service';
import { FeatureGateService } from '@libs/feature-gate';
import { ORGANIZATION_SERVICE_TOKEN } from '@libs/organization/domain/organization/contracts/organization.service.contract';
import { REPOSITORY_SERVICE_TOKEN } from '@/code-review/domain/contracts/RepositoryService.contract';
import { CodeManagementService } from '@libs/platform/infrastructure/adapters/services/codeManagement.service';
import { PlatformType } from '@/core/domain/enums';
import { CodeReviewVersion } from '@/core/domain/enums/code-review.enum';
import { runAgentLoopCall } from '@libs/llm/agent-loop-call';
import { SandboxLeaseManager } from '@libs/sandbox/infrastructure/services/sandbox-lease-manager.service';
import { SandboxLeaseRepository } from '@libs/sandbox/infrastructure/repositories/sandbox-lease.repository';
import { SandboxLeaseSchema } from '@libs/sandbox/infrastructure/repositories/schemas/sandbox-lease.model';
import { LocalSandboxService } from '@libs/sandbox/infrastructure/providers/local-sandbox.service';
import { CreateSandboxStage } from '@libs/code-review/pipeline/stages/create-sandbox.stage';
import { CodeReviewPipelineObserver } from '@libs/code-review/infrastructure/observers/code-review-pipeline.observer';

const REV = process.env.H_REV || 'unknown';
const OUT = process.env.H_OUT || '/dev/null';
const ev = (test: string, event: string, data: any = {}) => fs.appendFileSync(OUT, JSON.stringify({ rev: REV, test, event, at: new Date().toISOString(), ...data }) + "\n");
jest.setTimeout(60_000);

const usage = { inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 5, text: 5, reasoning: 0 } };
type Script = Array<'429' | { tool: string; input: any } | { text: string }>;
function scriptedModel(script: Script, steps: string[]) {
    let i = 0;
    return new MockLanguageModelV3({
        doGenerate: async (opts: any) => {
            const agentCall = (opts.tools ?? []).length > 0;
            if (!agentCall) return { content: [{ type: 'text', text: '{}' }], finishReason: { unified: 'stop', raw: 'stop' }, usage, warnings: [] } as any;
            const step = script[Math.min(i++, script.length - 1)];
            if (step === '429') {
                steps.push('llm-429');
                throw new APICallError({ message: 'Too Many Requests', url: 'https://llm.invalid/v1/chat', requestBodyValues: {}, statusCode: 429, isRetryable: true, responseHeaders: { 'retry-after-ms': '50' } });
            }
            if ('tool' in step) {
                steps.push(`llm-calls-${step.tool}`);
                return { content: [{ type: 'tool-call', toolCallId: 'c' + i, toolName: step.tool, input: JSON.stringify(step.input) }], finishReason: { unified: 'tool-calls', raw: 'tool_calls' }, usage, warnings: [] } as any;
            }
            steps.push('llm-final');
            return { content: [{ type: 'text', text: step.text }], finishReason: { unified: 'stop', raw: 'stop' }, usage, warnings: [] } as any;
        },
    });
}

let conn: typeof mongoose, model: any, repo: SandboxLeaseRepository, bare: string;
const ORG = '55555555-2628-4eee-8eee-000000000005';
const RULES_YAML = 'id: no-max\nlanguage: typescript\nrule:\n  pattern: Math.max($$$)\nmessage: no Math.max\nseverity: warning\n';
beforeAll(async () => {
    conn = await mongoose.connect(`mongodb://localhost:57017/qa2628r2_orch_${REV}_${process.pid}?directConnection=true`);
    model = conn.model('SandboxLeaseModel', SandboxLeaseSchema);
    await model.deleteMany({});
    repo = new SandboxLeaseRepository(model);
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'qa2628-src-'));
    bare = fs.mkdtempSync(path.join(os.tmpdir(), 'qa2628-bare-'));
    const g = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, stdio: 'pipe' });
    g(work, 'init', '-q', '-b', 'main');
    fs.writeFileSync(path.join(work, 'a.ts'), 'export const capacity = (c: number, e: number) => Math.max(0, c + e);\n');
    fs.writeFileSync(path.join(work, 'policy.ts'), 'export const MAX_CLASS_SIZE = 30;\n');
    fs.mkdirSync(path.join(work, '.kody'));
    fs.writeFileSync(path.join(work, '.kody/ast-grep.yml'), RULES_YAML);
    g(work, '-c', 'user.name=qa', '-c', 'user.email=qa@example.invalid', 'add', '-A');
    g(work, '-c', 'user.name=qa', '-c', 'user.email=qa@example.invalid', 'commit', '-q', '-m', 'f');
    g(bare, 'init', '-q', '--bare');
    for (let pr = 1; pr <= 30; pr++) g(work, 'push', '-q', bare, `HEAD:refs/pull/${pr}/head`);
    g(work, 'push', '-q', bare, 'HEAD:refs/heads/main');
});
afterAll(async () => conn.disconnect());

describe(`H orch @${REV}`, () => {
    let stage: AgentReviewStage;
    let orchestrator: ReviewOrchestratorService;
    let mgr: SandboxLeaseManager;
    const agents: Record<string, any> = {};
    const steps: string[] = [];
    const agent = (name: string) => ({ execute: (inp: any) => agents[name](inp) });

    beforeEach(async () => {
        steps.length = 0;
        LOGS.length = 0;
        for (const n of ['bug', 'security', 'performance', 'generalist', 'kodyRules']) agents[n] = async () => ({ agentName: n, suggestions: [], turnsUsed: 0, durationMs: 0 });
        orchestrator = new ReviewOrchestratorService(agent('bug') as any, agent('security') as any, agent('performance') as any, agent('generalist') as any, agent('kodyRules') as any);
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AgentReviewStage,
                {
                    provide: ReviewOrchestratorService,
                    useValue: orchestrator,
                },
                {
                    provide: ObservabilityService,
                    useValue: {
                        runInSpan: jest.fn((_name: string, fn: any) => fn()),
                        recordAgentRunUsage: jest.fn(),
                    },
                },
                {
                    provide: AUTOMATION_EXECUTION_SERVICE_TOKEN,
                    useValue: {
                        updateCodeReview: jest.fn(),
                        findLatestStageLog: jest.fn(),
                        updateStageLog: jest.fn(),
                    },
                },
                {
                    provide: GraphContextService,
                    useValue: {
                        generateContext: jest.fn().mockResolvedValue(''),
                        generateContextLegacy: jest.fn().mockResolvedValue(''),
                    },
                },
                {
                    provide: REPOSITORY_SERVICE_TOKEN,
                    useValue: {
                        findOrCreate: jest.fn(),
                        findByExternalId: jest.fn(),
                        updateStatus: jest.fn(),
                    },
                },
                {
                    // HEAVY is an alpha-gated opt-in; default the gate to OFF so
                    // these tests exercise the normal review path.
                    provide: FeatureGateService,
                    useValue: {
                        isEnabled: jest.fn().mockResolvedValue(false),
                    },
                },
                {
                    provide: ORGANIZATION_SERVICE_TOKEN,
                    useValue: {
                        getReleaseTrack: jest.fn().mockResolvedValue('beta'),
                    },
                },
                {
                    // Cross-repo context (#1576): linkedRepositories resolution.
                    // Default empty list → feature stays off for these unit tests.
                    provide: CodeManagementService,
                    useValue: {
                        getRepositories: jest.fn().mockResolvedValue([]),
                        getCloneParams: jest.fn().mockResolvedValue(null),
                    },
                },
            ],

        }).compile();
        stage = module.get<AgentReviewStage>(AgentReviewStage);
        mgr = new SandboxLeaseManager(new LocalSandboxService({ get: () => undefined } as any) as any, repo, { get: () => undefined } as any);
        const origRelease = mgr.release.bind(mgr);
        jest.spyOn(mgr, 'release').mockImplementation(async (...a: any[]) => { steps.push('release-entered'); try { return await (origRelease as any)(...a); } finally { steps.push('release-settled'); } });
        for (const m of ['dropRepeatsOnCitedCode', 'dedupSuggestionStreams', 'reclassifyAndFilterSeverity', 'enrichFinderSuggestions']) {
            if (typeof (stage as any)[m] !== 'function') continue;
            const orig = (stage as any)[m].bind(stage);
            jest.spyOn(stage as any, m).mockImplementation(async (...a: any[]) => { steps.push(`post:${m}`); return orig(...a); });
        }
    });
    afterEach(() => jest.restoreAllMocks());

    async function pipeline(pr: number, over: any = {}, m: any = mgr) {
        const resolver = { resolve: async () => ({ url: bare, platform: 'github', branch: 'feature', prNumber: pr, baseBranch: 'main' }) };
        const create = new CreateSandboxStage(m as any, resolver as any);
        const ctx: any = {
            organizationAndTeamData: { organizationId: ORG, teamId: 'team' },
            repository: { id: 'rq', name: 'r', fullName: 'o/r' },
            branch: 'feature',
            pullRequest: { number: pr, title: 'qa', base: { repo: { fullName: 'o/r' }, ref: 'main' }, repository: {}, isDraft: false, stats: { total_additions: 1, total_deletions: 0, total_files: 1, total_lines_changed: 1 } },
            teamAutomationId: 'ta', origin: 'github', action: 'opened', platformType: PlatformType.GITHUB,
            codeReviewConfig: { codeReviewVersion: CodeReviewVersion.V3_AGENT, reviewOptions: { bug: true, security: true, performance: true }, ...(over.config ?? {}) },
            changedFiles: [{ filename: 'a.ts', patch: '@@ -1 +1 @@\n-x\n+export const capacity = (c: number, e: number) => Math.max(0, c + e);', status: 'modified' }],
            preparedFileContexts: [], validSuggestions: [], discardedSuggestions: [], correlationId: 'qa2628', statusInfo: { status: 'success' },
            ...(over.ctx ?? {}),
        };
        const created = await (create as any).executeStage(ctx);
        (globalThis as any).__QA_HANDLE = created.sandboxHandle;
        return created;
    }
    const prKey = (pr: number) => `${ORG}:rq:${pr}`;
    const doc = (pr: number) => model.findById(prKey(pr)).lean();
    const observer = () => {
        const anyFn: any = new Proxy({}, { get: () => jest.fn(async () => undefined) });
        return new CodeReviewPipelineObserver(anyFn, anyFn);
    };
    const finding = { relevantFile: 'a.ts', suggestionContent: 'capacity adds enrolled instead of subtracting', label: 'bug', severity: 'high', relevantLinesStart: 1, relevantLinesEnd: 1, oneSentenceSummary: 'adds instead of subtracts' };
    const loopAgent = (script: Script, extra: any = {}) => async (inp: any) => {
        (globalThis as any).__QA_MODEL = scriptedModel(script, steps);
        const tools: any = {
            readFile: tool({ description: 'read', inputSchema: z.object({ path: z.string() }), execute: async ({ path: p }: any) => { steps.push(`tool-start:readFile`); const r = await inp.remoteCommands.read(p, 1, 5); steps.push(`tool-end:readFile`); return String(r).slice(0, 200); } }),
            slowShell: tool({ description: 'slow', inputSchema: z.object({ cmd: z.string() }), execute: async ({ cmd }: any) => { steps.push('tool-start:slowShell'); const h = (globalThis as any).__QA_HANDLE; const r = await h.run(cmd); steps.push(`tool-end:slowShell exit=${r.exitCode} out=${String(r.stdout).trim().slice(0, 60)} err=${String(r.stderr).trim().slice(0, 80)}`); return r.stdout; } }),
        };
        await runAgentLoopCall({ messages: [{ role: 'user', content: 'review a.ts' }], loop: { tools, maxSteps: 5 }, runName: 'qa2628-agent', hardTimeoutMs: extra.hardTimeoutMs, signal: extra.signal });
        steps.push('agent-returned');
        return { agentName: 'generalist', suggestions: [finding], turnsUsed: 2, durationMs: 1 };
    };


    const T0: any[] = [];
    const tsteps = () => { const out: any[] = []; for (const x of T0) out.push(x); return out; };
    beforeEach(() => {
        T0.length = 0;
        const orig = steps.push.bind(steps);
        (steps as any).push = (...a: any[]) => { for (const s of a) T0.push({ s, t: Date.now() }); return orig(...a); };
    });
    const pollDir = (dir: string) => {
        const st: any = { goneAt: null as number | null };
        const iv = setInterval(() => { if (st.goneAt === null && !fs.existsSync(dir)) st.goneAt = Date.now(); }, 10);
        st.stop = () => clearInterval(iv);
        return st;
    };
    const L = (re: RegExp) => LOGS.filter((l) => re.test(l.message ?? ''));

    it('R10 X5: hard timeout while `sleep 8; cat a.ts` runs (real stage, orchestrator, local provider); R16 observer + pipeline timing; R29 usage', async () => {
        agents.generalist = loopAgent([{ tool: 'slowShell', input: { cmd: 'sleep 8; cat a.ts' } }, { text: 'done' }], { hardTimeoutMs: 100 });
        const ctx = await pipeline(3);
        const dir = ctx.sandboxHandle.sandboxId;
        const poll = pollDir(dir);
        const t0 = Date.now();
        const r = await (stage as any).executeStage(ctx);
        const stageEnd = Date.now();
        const dirAtStageEnd = fs.existsSync(dir);
        const o0 = Date.now();
        await observer().onPipelineFinish(r, {} as any);
        const observerMs = Date.now() - o0;
        const pipelineEnd = Date.now();
        for (let i = 0; i < 150 && !steps.some((s) => s.startsWith('tool-end:slowShell')); i++) await new Promise((res) => setTimeout(res, 100));
        for (let i = 0; i < 60 && poll.goneAt === null; i++) await new Promise((res) => setTimeout(res, 100));
        poll.stop();
        const cmdEnd = T0.find((x) => String(x.s).startsWith('tool-end:slowShell'))?.t ?? null;
        const waited = L(/release waited for the holder/)[0];
        const cleaned = L(/cleaned local sandbox/)[0];
        const released = L(/released leaseId/)[0];
        const out = {
            toolEnd: T0.find((x) => String(x.s).startsWith('tool-end:slowShell'))?.s ?? null,
            stageMs: stageEnd - t0, dirAtStageEnd, observerMs, pipelineEndMinusStageEndMs: pipelineEnd - stageEnd,
            cmdEndMs: cmdEnd && cmdEnd - t0, dirGoneMs: poll.goneAt && poll.goneAt - t0,
            dirGoneAfterCmdEndMs: poll.goneAt && cmdEnd ? poll.goneAt - cmdEnd : null,
            waited: waited ? { atMs: waited.t - t0, md: waited.metadata } : null,
            releasedAtMs: released ? released.t - t0 : null, cleanedAtMs: cleaned ? cleaned.t - t0 : null,
            releaseCalls: steps.filter((s) => s === 'release-entered').length,
            decrementLines: L(/released leaseId/).length,
            errors: (r.errors ?? []).map((e: any) => String(e.error?.message ?? e.error).slice(0, 120)),
            usage: ctx.sandboxHandle.usage?.(),
            steps: tsteps().map((x) => ({ s: String(x.s).slice(0, 110), ms: x.t - t0 })),
        };
        ev('R10', 'result', out);
        expect(out.toolEnd).toMatch(/exit=0/);
        expect(out.observerMs).toBeLessThan(100);
    }, 60_000);

    it('R12 X5: outline-first readFile runs two sandbox reads back to back; the release lands during the first', async () => {
        const { buildFinderToolRegistry } = require('@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter');
        const local = new LocalSandboxService({ get: () => undefined } as any) as any;
        const reads: any[] = [];
        const prov = {
            isAvailable: () => true,
            createSandboxWithRepo: async (p: any) => {
                const inst = await local.createSandboxWithRepo(p);
                const realRead = inst.remoteCommands.read.bind(inst.remoteCommands);
                inst.remoteCommands = { ...inst.remoteCommands, read: async (...a: any[]) => { const s = Date.now(); try { const v = await realRead(...a); await new Promise((r) => setTimeout(r, 300)); reads.push({ ok: true, startedAt: s, settledAt: Date.now() }); return v; } catch (e: any) { reads.push({ ok: false, err: String(e?.message).slice(0, 80), startedAt: s, settledAt: Date.now() }); throw e; } } };
                return inst;
            },
        };
        const m2 = new SandboxLeaseManager(prov as any, repo, { get: () => undefined } as any);
        const resolver = { resolve: async () => ({ url: bare, platform: 'github', branch: 'feature', prNumber: 7, baseBranch: 'main' }) };
        const create = new CreateSandboxStage(m2 as any, resolver as any);
        const ctx: any = { organizationAndTeamData: { organizationId: ORG, teamId: 'team' }, repository: { id: 'rq12', name: 'r', fullName: 'o/r' }, pullRequest: { number: 7 }, changedFiles: [{ filename: 'a.ts' }], codeReviewConfig: {} };
        const handle = (await (create as any).executeStage(ctx)).sandboxHandle;
        const dir = handle.sandboxId;
        const poll = pollDir(dir);
        await new Promise((r) => setTimeout(r, 1100));
        const { registry } = buildFinderToolRegistry({ remoteCommands: handle.remoteCommands, outlineFirst: true });
        const t0 = Date.now();
        const p = registry.get('readFile').execute({ path: 'a.ts' }, { runId: 'r12' });
        await new Promise((r) => setTimeout(r, 100));
        await handle.cleanup();
        const releaseReturnedMs = Date.now() - t0;
        const res = await p;
        for (let i = 0; i < 40 && poll.goneAt === null; i++) await new Promise((r) => setTimeout(r, 100));
        poll.stop();
        const out = { releaseReturnedMs, result: { isError: !!res.isError, output: String(res.output).slice(0, 100) }, reads: reads.map((x) => ({ ...x, startedAt: x.startedAt - t0, settledAt: x.settledAt - t0 })), dirGoneMs: poll.goneAt && poll.goneAt - t0, released: L(/released leaseId/).length };
        ev('R12', 'result', out);
        expect(out.reads).toHaveLength(2);
        expect(out.reads.every((x: any) => x.ok)).toBe(true);
        expect(out.result.isError).toBe(false);
    }, 30_000);

    it('R12b X5: two sandbox reads 50 ms apart (a tool with a short non-sandbox await between them); the release lands during the first', async () => {
        const { buildFinderToolRegistry } = require('@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter');
        const local = new LocalSandboxService({ get: () => undefined } as any) as any;
        const reads: any[] = [];
        const prov = {
            isAvailable: () => true,
            createSandboxWithRepo: async (p: any) => {
                const inst = await local.createSandboxWithRepo(p);
                const realRead = inst.remoteCommands.read.bind(inst.remoteCommands);
                inst.remoteCommands = { ...inst.remoteCommands, read: async (...a: any[]) => { const s = Date.now(); try { const v = await realRead(...a); await new Promise((r) => setTimeout(r, 300)); reads.push({ ok: true, startedAt: s, settledAt: Date.now() }); return v; } catch (e: any) { reads.push({ ok: false, err: String(e?.message).slice(0, 80), startedAt: s, settledAt: Date.now() }); throw e; } } };
                return inst;
            },
        };
        const m2 = new SandboxLeaseManager(prov as any, repo, { get: () => undefined } as any);
        const resolver = { resolve: async () => ({ url: bare, platform: 'github', branch: 'feature', prNumber: 8, baseBranch: 'main' }) };
        const create = new CreateSandboxStage(m2 as any, resolver as any);
        const ctx: any = { organizationAndTeamData: { organizationId: ORG, teamId: 'team' }, repository: { id: 'rq12b', name: 'r', fullName: 'o/r' }, pullRequest: { number: 8 }, changedFiles: [{ filename: 'a.ts' }], codeReviewConfig: {} };
        const handle = (await (create as any).executeStage(ctx)).sandboxHandle;
        const dir = handle.sandboxId;
        const poll = pollDir(dir);
        await new Promise((r) => setTimeout(r, 1100));
        const { registry } = buildFinderToolRegistry({ remoteCommands: handle.remoteCommands, outlineFirst: true });
        const t0 = Date.now();
        void registry; const p = (async () => { await handle.remoteCommands.read('a.ts', 0, 0); await new Promise((r) => setTimeout(r, 50)); try { return { output: await handle.remoteCommands.read('a.ts', 0, 0) }; } catch (e: any) { return { isError: true, output: String(e?.message) }; } })();
        await new Promise((r) => setTimeout(r, 100));
        await handle.cleanup();
        const releaseReturnedMs = Date.now() - t0;
        const res = await p;
        for (let i = 0; i < 40 && poll.goneAt === null; i++) await new Promise((r) => setTimeout(r, 100));
        poll.stop();
        const out = { releaseReturnedMs, result: { isError: !!res.isError, output: String(res.output).slice(0, 100) }, reads: reads.map((x) => ({ ...x, startedAt: x.startedAt - t0, settledAt: x.settledAt - t0 })), dirGoneMs: poll.goneAt && poll.goneAt - t0, released: L(/released leaseId/).length };
        ev('R12b', 'result', out);
        expect(out.reads).toHaveLength(2);
        expect(out.reads.every((x: any) => x.ok)).toBe(true);
        expect(out.result.isError).toBe(false);
    }, 30_000);

    it('R30 X5 custom-agent astGrep: orchestrator gives up while the rule file is read from the target branch (>1 s, no sandbox command)', async () => {
        const { buildAstGrepTool } = require('@libs/code-review/infrastructure/agents/adapters/ast-grep.tool');
        const { sandboxFileWriter, sandboxDirRemover } = require('@libs/code-review/infrastructure/agents/adapters/custom-agent-tools');
        const calls: any[] = [];
        let t0 = 0;
        agents.generalist = async (inp: any) => {
            const h = (globalThis as any).__QA_HANDLE;
            const write = sandboxFileWriter(h), remove = sandboxDirRemover(h);
            const exec = inp.remoteCommands.exec ?? h.remoteCommands.exec;
            const rec = (name: string, fn: any) => async (...a: any[]) => { const st = Date.now() - t0; const dirExists = fs.existsSync(h.sandboxId); try { const r = await fn(...a); calls.push({ name, arg: String(a[0]).slice(0, 60), st, end: Date.now() - t0, dirExistsAtStart: dirExists, ok: true, exit: r?.exitCode, err: r?.stderr ? String(r.stderr).slice(0, 80) : undefined }); return r; } catch (e: any) { calls.push({ name, arg: String(a[0]).slice(0, 60), st, end: Date.now() - t0, dirExistsAtStart: dirExists, ok: false, err: String(e?.message).slice(0, 100) }); throw e; } };
            const astGrep = buildAstGrepTool({
                exec: rec('exec', exec), writeFile: rec('writeFile', write), removeDir: rec('removeDir', remove),
                changedFiles: ['a.ts'], rulesPath: '.kody/ast-grep.yml',
                readTargetFile: rec('readTargetFile(knowledge reader, no sandbox)', async () => { await new Promise((r) => setTimeout(r, 6000)); return 'id: no-max\nlanguage: typescript\nrule:\n  pattern: Math.max($$$)\nmessage: no Math.max\nseverity: warning\n'; }),
                logContext: {},
            });
            (globalThis as any).__QA_MODEL = scriptedModel([{ tool: 'astGrep', input: { useRules: true } }, { text: 'done' }], steps);
            const tools: any = { astGrep: tool({ description: 'ast-grep', inputSchema: z.object({ useRules: z.boolean() }), execute: async (a: any) => { steps.push('tool-start:astGrep'); const r = await astGrep.execute(a, { runId: 'r30' }); steps.push(`tool-end:astGrep isError=${!!r.isError} out=${String(r.output).slice(0, 120)}`); return r.output; } }) };
            await runAgentLoopCall({ messages: [{ role: 'user', content: 'scan' }], loop: { tools, maxSteps: 4 }, runName: 'qa2628-custom-agent', hardTimeoutMs: 100 });
            return { agentName: 'generalist', suggestions: [], turnsUsed: 1, durationMs: 1 };
        };
        const ctx = await pipeline(5);
        const dir = ctx.sandboxHandle.sandboxId;
        const poll = pollDir(dir);
        t0 = Date.now();
        const r = await (stage as any).executeStage(ctx);
        const stageMs = Date.now() - t0;
        for (let i = 0; i < 100 && !steps.some((x) => x.startsWith('tool-end:astGrep')); i++) await new Promise((res) => setTimeout(res, 100));
        await new Promise((res) => setTimeout(res, 300));
        poll.stop();
        const out = { stageMs, dirGoneMs: poll.goneAt && poll.goneAt - t0, toolEnd: T0.find((x) => String(x.s).startsWith('tool-end:astGrep'))?.s ?? null, calls, released: L(/released leaseId/).map((l) => ({ at: l.t - t0 })), waited: L(/release waited/).map((l) => ({ at: l.t - t0, md: l.metadata })), cleaned: L(/cleaned local sandbox/).map((l) => l.t - t0), errors: (r.errors ?? []).map((e: any) => String(e.error?.message ?? e.error).slice(0, 100)) };
        ev('R30', 'result', out);
        const late = calls.filter((c) => c.st > 5000 && c.name !== 'readTargetFile(knowledge reader, no sandbox)');
        expect(late.length).toBeGreaterThan(0);
        expect(late.every((c) => c.dirExistsAtStart)).toBe(true);
    }, 60_000);


    // ===== retest 2 (#2778) =====
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const sgCalls = (t0: number) => {
        const f = process.env.H_SG_LOG;
        if (!f || !fs.existsSync(f)) return [];
        return fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((x) => x.t >= t0).map((x) => ({ ...x, t: x.t - t0 }));
    };
    const logView = (t0: number) => LOGS.filter((l) => l.name === 'SandboxLeaseManager' || /astGrep|ast-grep/.test(l.message ?? '')).map((l) => ({ at: l.t - t0, level: l.level, message: String(l.message).slice(0, 160), md: l.metadata, err: l.err }));

    /** Runs the custom-agent astGrep inside the real stage + orchestrator (hardTimeout 100 ms). */
    async function astGrepCase(T: string, pr: number, o: { wired: 'none' | 'registry' | 'provider'; readMs: number; readFail?: boolean; rulesWriteFail?: boolean; reader?: 'knowledge' | 'sandbox-git'; m?: any }) {
        const { buildAstGrepTool } = require('@libs/code-review/infrastructure/agents/adapters/ast-grep.tool');
        const { sandboxFileWriter, sandboxDirRemover, buildCustomAgentTools } = require('@libs/code-review/infrastructure/agents/adapters/custom-agent-tools');
        const { buildFinderToolRegistry } = require('@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter');
        const { sandboxBaseBranchReader } = require('@libs/code-review/infrastructure/agents/knowledge/base-branch-reader');
        const calls: any[] = [];
        const seen: any = {};
        let t0 = 0;
        agents.generalist = async (inp: any) => {
            const h = (globalThis as any).__QA_HANDLE;
            seen.agentInputHoldType = typeof inp.remoteCommands?.hold;
            const rec = (name: string, fn: any) => async (...a: any[]) => { const st = Date.now() - t0; const dirExists = fs.existsSync(h.sandboxId); try { const r = await fn(...a); calls.push({ name, arg: String(a[0]).replace(h.sandboxId, '<checkout>').slice(0, 70), st, end: Date.now() - t0, dirExistsAtStart: dirExists, ok: true }); return r; } catch (e: any) { calls.push({ name, arg: String(a[0]).replace(h.sandboxId, '<checkout>').slice(0, 70), st, end: Date.now() - t0, dirExistsAtStart: dirExists, ok: false, err: String(e?.message).replace(h.sandboxId, '<checkout>').slice(0, 120) }); throw e; } };
            const write0 = sandboxFileWriter(h);
            const write = rec('writeFile', o.rulesWriteFail ? async (p: string, c: string) => { if (/rules\.yml$/.test(p)) throw new Error('QA injected write failure'); return write0(p, c); } : write0);
            const remove = rec('removeDir', sandboxDirRemover(h));
            const knowledgeRead = rec('readTargetFile(knowledge reader, no sandbox)', async () => { await sleep(o.readMs); if (o.readFail) throw new Error('QA injected read failure'); return RULES_YAML; });
            let target: any;
            if (o.wired === 'provider') {
                // As CustomAgentProvider.buildAgentTools + runAgentLoopViaCore build it
                const { finderRunEnvironment } = require('@libs/code-review/infrastructure/agents/core/core-agent-loop.adapter');
                const reader = o.reader === 'sandbox-git' ? sandboxBaseBranchReader(h, 'main') : { readFile: async (p: string) => ({ status: 'ok', content: await knowledgeRead(p) }) };
                seen.reader = o.reader ?? 'knowledge';
                const toolset = await buildCustomAgentTools({ name: 'qa-2628', tools: { astGrepConfig: '.kody/ast-grep.yml' } }, {
                    logContext: { qa: T },
                    remoteCommands: inp.remoteCommands,
                    writeFile: write,
                    removeDir: remove,
                    changedFiles: ['a.ts'],
                    readTargetFile: async (p: string) => { const r = await reader.readFile(p); return r.status === 'ok' ? r.content : null; },
                });
                seen.customTools = toolset.tools.map((t: any) => t.name);
                seen.customWarnings = toolset.warnings.length;
                const env = finderRunEnvironment(
                    { agentName: 'qa-2628', systemPrompt: 'qa', userPrompt: 'qa', changedFiles: [{ filename: 'a.ts' }], baseBranch: 'main', repositoryFullName: 'o/r', conventionGuides: [], telemetryMetadata: {} } as any,
                    { remoteCommands: inp.remoteCommands, extraTools: toolset.tools } as any,
                );
                seen.registryTools = env.tools.list().map((t: any) => t.name);
                target = env.tools.get('astGrep');
            } else {
                const astGrep = buildAstGrepTool({ exec: rec('exec', inp.remoteCommands.exec), writeFile: write, removeDir: remove, changedFiles: ['a.ts'], rulesPath: '.kody/ast-grep.yml', readTargetFile: knowledgeRead, logContext: {} });
                target = o.wired === 'registry' ? buildFinderToolRegistry({ remoteCommands: inp.remoteCommands, extraTools: [astGrep] }).registry.get('astGrep') : astGrep;
            }
            seen.target = !!target;
            (globalThis as any).__QA_MODEL = scriptedModel([{ tool: 'astGrep', input: { useRules: true } }, { text: 'done' }], steps);
            const tools: any = { astGrep: tool({ description: 'ast-grep', inputSchema: z.object({ useRules: z.boolean() }), execute: async (a: any) => { steps.push('tool-start:astGrep'); const r = await target.execute(a, { runId: T }); steps.push(`tool-end:astGrep isError=${!!r.isError} out=${String(r.output).replace(/\s+/g, ' ').slice(0, 160)}`); return r.output; } }) };
            await runAgentLoopCall({ messages: [{ role: 'user', content: 'scan' }], loop: { tools, maxSteps: 4 }, runName: 'qa2628-custom-agent', hardTimeoutMs: 100 });
            return { agentName: 'generalist', suggestions: [], turnsUsed: 1, durationMs: 1 };
        };
        const ctx = await pipeline(pr, {}, o.m ?? mgr);
        const dir = ctx.sandboxHandle.sandboxId;
        const poll = pollDir(dir);
        t0 = Date.now();
        const r = await (stage as any).executeStage(ctx);
        const stageMs = Date.now() - t0;
        for (let i = 0; i < 200 && !steps.some((x) => x.startsWith('tool-end:astGrep')); i++) await sleep(100);
        for (let i = 0; i < 40 && poll.goneAt === null; i++) await sleep(100);
        await sleep(300);
        poll.stop();
        const toolEndAt = T0.find((x) => String(x.s).startsWith('tool-end:astGrep'));
        const sg = sgCalls(t0);
        const lastCmdEnd = Math.max(0, ...calls.filter((c) => !/knowledge/.test(c.name)).map((c) => c.end));
        const out = {
            stageMs, dirGoneMs: poll.goneAt && poll.goneAt - t0, toolEnd: toolEndAt?.s ?? null, toolEndMs: toolEndAt ? toolEndAt.t - t0 : null,
            dirGoneAfterLastCommandEndMs: poll.goneAt && lastCmdEnd ? poll.goneAt - t0 - lastCmdEnd : null,
            calls, sgStub: sg, seen,
            released: L(/released leaseId/).map((l) => ({ at: l.t - t0, md: l.metadata })),
            waited: L(/release waited/).map((l) => ({ at: l.t - t0, md: l.metadata })),
            gaveUp: L(/gave up waiting/).map((l) => ({ at: l.t - t0, md: l.metadata })),
            usedAfterRelease: LOGS.filter((l) => /sandbox used after release/.test(l.message ?? '')).map((l) => ({ at: l.t - t0, level: l.level, md: l.metadata })),
            cleaned: L(/cleaned local sandbox/).map((l) => l.t - t0),
            usage: ctx.sandboxHandle.usage?.(),
            logs: logView(t0),
            errors: (r.errors ?? []).map((e: any) => String(e.error?.message ?? e.error).slice(0, 100)),
        };
        ev(T, 'result', out);
        return out;
    }
    const lateCalls = (out: any) => out.calls.filter((c: any) => c.st > 4000 && !/knowledge/.test(c.name));

    it('S1 run1 X5 registry-wired astGrep: rule read 6 s, orchestrator gives up', async () => {
        const out = await astGrepCase('S1-run1', 11, { wired: 'registry', readMs: 6000 });
        expect(lateCalls(out).length).toBeGreaterThan(0);
        expect(lateCalls(out).every((c: any) => c.dirExistsAtStart && c.ok)).toBe(true);
        expect(out.toolEnd).not.toMatch(/astGrep failed/);
    }, 60_000);
    it('S1 run2 X5 registry-wired astGrep: rule read 6 s, orchestrator gives up', async () => {
        const out = await astGrepCase('S1-run2', 12, { wired: 'registry', readMs: 6000 });
        expect(lateCalls(out).length).toBeGreaterThan(0);
        expect(lateCalls(out).every((c: any) => c.dirExistsAtStart && c.ok)).toBe(true);
        expect(out.toolEnd).not.toMatch(/astGrep failed/);
    }, 60_000);
    it('S1b X5 provider-wired: real buildCustomAgentTools + finderRunEnvironment registry', async () => {
        const out = await astGrepCase('S1b', 13, { wired: 'provider', readMs: 6000 });
        expect(out.seen.registryTools).toContain('astGrep');
        expect(lateCalls(out).length).toBeGreaterThan(0);
        expect(lateCalls(out).every((c: any) => c.dirExistsAtStart && c.ok)).toBe(true);
        expect(out.toolEnd).not.toMatch(/astGrep failed/);
    }, 60_000);
    it('S2 rule read through sandboxBaseBranchReader (git show 6 s inside the sandbox)', async () => {
        const local = new LocalSandboxService({ get: () => undefined } as any) as any;
        const prov = {
            isAvailable: () => true,
            createSandboxWithRepo: async (p: any) => {
                const inst = await local.createSandboxWithRepo(p);
                const realRun = inst.run.bind(inst);
                inst.run = async (c: string) => { if (/git cat-file blob/.test(c)) await sleep(6000); return realRun(c); };
                return inst;
            },
        };
        const m2 = new SandboxLeaseManager(prov as any, repo, { get: () => undefined } as any);
        const out = await astGrepCase('S2', 14, { wired: 'provider', readMs: 0, reader: 'sandbox-git', m: m2 });
        expect(lateCalls(out).every((c: any) => c.dirExistsAtStart && c.ok)).toBe(true);
    }, 60_000);
    it('S5a rule read rejects after 7 s inside the held call', async () => {
        const out = await astGrepCase('S5a', 15, { wired: 'registry', readMs: 7000, readFail: true });
        expect(out.gaveUp).toHaveLength(0);
        expect(out.toolEnd).toMatch(/isError=true/);
    }, 60_000);
    it('S5b rules.yml write throws after a 7 s read inside the held call', async () => {
        const out = await astGrepCase('S5b', 16, { wired: 'registry', readMs: 7000, rulesWriteFail: true });
        expect(out.gaveUp).toHaveLength(0);
        expect(out.toolEnd).toMatch(/isError=true/);
    }, 60_000);
    it('S12 scope control: astGrep executed directly (no registry) is not held', async () => {
        const out = await astGrepCase('S12', 17, { wired: 'none', readMs: 6000 });
        ev('S12', 'note', { lateCallsFailed: lateCalls(out).filter((c: any) => !c.ok).length });
    }, 60_000);

    it('S8 release with no call in flight, then a held call starts after it', async () => {
        const { buildFinderToolRegistry } = require('@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter');
        const unhandled: any[] = [];
        const onUnh = (e: any) => unhandled.push(String(e?.message ?? e));
        process.on('unhandledRejection', onUnh);
        const ctx = await pipeline(18);
        const h = ctx.sandboxHandle;
        const dir = h.sandboxId;
        const { registry } = buildFinderToolRegistry({ remoteCommands: h.remoteCommands });
        const t0 = Date.now();
        const first = await registry.get('readFile').execute({ path: 'a.ts' }, { runId: 's8' });
        await sleep(3000); // the model step between two tool calls
        const r0 = Date.now();
        await h.cleanup();
        const releaseReturnedMs = Date.now() - r0;
        const dirAfterRelease = fs.existsSync(dir);
        const second = await registry.get('grep').execute({ pattern: 'capacity' }, { runId: 's8' });
        await sleep(500);
        process.off('unhandledRejection', onUnh);
        const out = { firstIsError: !!first.isError, releaseReturnedMs, dirAfterRelease, second: { isError: !!second.isError, output: String(second.output).replace(dir, '<checkout>').slice(0, 140) }, released: L(/released leaseId/).map((l) => ({ at: l.t - t0, md: l.metadata })), waited: L(/release waited/).length, usedAfterRelease: L(/sandbox used after release/).map((l) => ({ at: l.t - t0, level: l.level })), unhandled, docAfter: await doc(18).then((d: any) => d && { leaseCount: d.leaseCount }) };
        ev('S8', 'result', out);
        expect(out.waited).toBe(0);
        expect(out.released).toHaveLength(1);
        expect(out.unhandled).toHaveLength(0);
    }, 30_000);

    it('S9 wrapping keeps tool schemas, token overhead, strict and the read cache', async () => {
        const { buildFinderToolRegistry } = require('@libs/code-review/infrastructure/agents/adapters/finder-tools.adapter');
        const { estimateOverheadTokens } = require('@libs/agent-harness/infrastructure/compression/token-estimator');
        const ctx = await pipeline(19);
        const h = ctx.sandboxHandle;
        const extra = { name: 'qaStrict', description: 'synthetic strict tool', inputSchema: { type: 'object', properties: { a: { type: 'string' } }, required: ['a'], additionalProperties: false }, strict: true, execute: async () => ({ output: 'ok' }) };
        const extraNoStrict = { name: 'qaLoose', description: 'synthetic tool', inputSchema: { type: 'object', properties: {} }, execute: async () => ({ output: 'ok' }) };
        const { hold, ...noHold } = h.remoteCommands;
        const A = buildFinderToolRegistry({ remoteCommands: noHold, extraTools: [extra, extraNoStrict] });
        const B = buildFinderToolRegistry({ remoteCommands: h.remoteCommands, extraTools: [extra, extraNoStrict] });
        const view = (reg: any) => reg.list().map((t: any) => ({ name: t.name, description: t.description, inputSchema: t.inputSchema, strict: t.strict, hasStrictKey: Object.prototype.hasOwnProperty.call(t, 'strict') }));
        const a = view(A.registry), b = view(B.registry);
        const diffs = a.map((x: any, i: number) => JSON.stringify(x) === JSON.stringify(b[i]) ? null : { a: x.name, b: b[i]?.name, why: JSON.stringify(x).length + ' vs ' + JSON.stringify(b[i]).length }).filter(Boolean);
        const tokA = estimateOverheadTokens('system prompt', A.registry.list()), tokB = estimateOverheadTokens('system prompt', B.registry.list());
        let holdCalls = 0;
        const counting = { ...h.remoteCommands, hold: (w: any) => { holdCalls++; return h.remoteCommands.hold(w); } };
        const C = buildFinderToolRegistry({ remoteCommands: counting });
        let greps = 0;
        const realGrep = counting.grep;
        counting.grep = async (...x: any[]) => { greps++; return realGrep(...x); };
        const C2 = buildFinderToolRegistry({ remoteCommands: counting });
        const g1 = await C2.registry.get('grep').execute({ pattern: 'capacity' }, { runId: 's9' });
        const g2 = await C2.registry.get('grep').execute({ pattern: 'capacity' }, { runId: 's9' });
        const out = { toolCount: [a.length, b.length], names: b.map((x: any) => x.name), diffs, tokens: [tokA, tokB], strictKept: b.find((x: any) => x.name === 'qaStrict')?.strict, looseHasStrictKey: b.find((x: any) => x.name === 'qaLoose')?.hasStrictKey, grepBackendCalls: greps, holdCallsForTwoGreps: holdCalls, sameOutput: g1.output === g2.output, cacheStats: (C2.cache as any).stats ?? null, cIsUnused: !!C };
        const per = (reg: any) => reg.list().map((t: any) => ({ name: t.name, ctor: t.constructor?.name, ownKeys: Object.keys(t), tokens: estimateOverheadTokens('', [t]), sentShapeTokens: estimateOverheadTokens('', [{ name: t.name, description: t.description, inputSchema: t.inputSchema }]) }));
        (out as any).perToolWithoutHold = per(A.registry);
        (out as any).perToolWithHold = per(B.registry);
        ev('S9', 'result', out);
        await h.cleanup();
        expect(out.diffs).toHaveLength(0);
        expect(out.tokens[0]).toBe(out.tokens[1]);
        expect(out.strictKept).toBe(true);
        expect(out.grepBackendCalls).toBe(1);
    }, 30_000);


    it('S1c X5 through the real CustomAgentProvider.execute -> runAgentLoopViaCore -> AiSdkAgentRunner', async () => {
        const T = 'S1c-' + (process.env.H_RUN || '1');
        const { CustomAgentProviderFactory } = require('@libs/code-review/infrastructure/agents/providers/custom-agent.provider');
        const calls: any[] = [];
        const seen: any = {};
        let t0 = 0;
        const readMs = Number(process.env.H_READ_MS || 12000);
        const agentCfg = { id: 'qa-2628-agent', name: 'QA 2628 astGrep', enabled: true, instructions: 'Run the team ast-grep rules.', scope: {}, tools: { astGrepConfig: '.kody/ast-grep.yml' }, presentation: { tag: { color: '7B1FA2' }, format: 'inline', suggestedFix: 'when-confident' } };
        const permission = { resolveTaskSlot: async () => ({ provider: 'openai', model: 'qa-run-model' }) };
        const provider = new CustomAgentProviderFactory(permission as any, {} as any).create(agentCfg);
        let providerResult: any = null, providerError: any = null;
        agents.generalist = async (inp: any) => {
            const h = (globalThis as any).__QA_HANDLE;
            seen.agentInputHoldType = typeof inp.remoteCommands?.hold;
            const rec = (name: string, fn: any) => async (...a: any[]) => { const st = Date.now() - t0; const dirExists = fs.existsSync(h.sandboxId); try { const r = await fn(...a); calls.push({ name, arg: String(a[0]).replace(h.sandboxId, '<checkout>').slice(0, 70), st, end: Date.now() - t0, dirExistsAtStart: dirExists, ok: true }); return r; } catch (e: any) { calls.push({ name, arg: String(a[0]).replace(h.sandboxId, '<checkout>').slice(0, 70), st, end: Date.now() - t0, dirExistsAtStart: dirExists, ok: false, err: String(e?.message).replace(h.sandboxId, '<checkout>').slice(0, 120) }); throw e; } };
            // customAgentTooling.sandbox is context.sandboxHandle in production; only recorded here
            const sandbox = { ...h, writeFile: rec('writeFile', h.writeFile), run: rec('run', h.run) };
            const knowledgeReader = { readFile: rec('readTargetFile(knowledge reader, no sandbox)', async () => { await sleep(readMs); return { status: 'ok', content: RULES_YAML }; }), listFiles: async () => [] };
            (globalThis as any).__QA_MODEL = scriptedModel([{ tool: 'astGrep', input: { useRules: true } }, { text: '{"suggestions":[]}' }], steps);
            try {
                providerResult = await provider.execute({ ...inp, customAgentTooling: { sandbox }, knowledgeReader });
            } catch (e: any) { providerError = String(e?.message ?? e).slice(0, 200); }
            steps.push('provider-returned');
            return providerResult ?? { agentName: 'generalist', suggestions: [], turnsUsed: 0, durationMs: 0 };
        };
        const ctx = await pipeline(20 + Number(process.env.H_RUN || 1));
        const dir = ctx.sandboxHandle.sandboxId;
        const poll = pollDir(dir);
        t0 = Date.now();
        const r = await (stage as any).executeStage(ctx);
        const stageMs = Date.now() - t0;
        for (let i = 0; i < 250 && !calls.some((c) => c.name === 'run' && /rm -rf/.test(c.arg)); i++) await sleep(100);
        for (let i = 0; i < 40 && poll.goneAt === null; i++) await sleep(100);
        await sleep(300);
        poll.stop();
        const sg = sgCalls(t0);
        const lastCmdEnd = Math.max(0, ...calls.filter((c) => !/knowledge/.test(c.name)).map((c) => c.end));
        const pr = T0.find((x) => x.s === 'provider-returned');
        const out = {
            agentTimeoutMs: Number(process.env.H_AGENT_TIMEOUT_MS), readMs, stageMs, providerReturnedMs: pr ? pr.t - t0 : null, providerError,
            providerWarnings: (providerResult?.warnings ?? []).map((w: any) => String(w?.message ?? w?.code ?? JSON.stringify(w)).slice(0, 120)),
            modelSteps: steps.filter((x) => x.startsWith('llm-')),
            dirGoneMs: poll.goneAt && poll.goneAt - t0, dirGoneAfterLastCommandEndMs: poll.goneAt && lastCmdEnd ? poll.goneAt - t0 - lastCmdEnd : null,
            calls, sgStub: sg, seen,
            released: L(/released leaseId/).map((l) => ({ at: l.t - t0, md: l.metadata })),
            waited: L(/release waited/).map((l) => ({ at: l.t - t0, md: l.metadata })),
            gaveUp: L(/gave up waiting/).map((l) => ({ at: l.t - t0, md: l.metadata })),
            usedAfterRelease: LOGS.filter((l) => /sandbox used after release/.test(l.message ?? '')).map((l) => ({ at: l.t - t0, level: l.level })),
            astGrepWarnings: LOGS.filter((l) => /astGrep|ast-grep/.test(l.message ?? '')).map((l) => ({ at: l.t - t0, level: l.level, message: String(l.message).slice(0, 100), err: l.err })),
            usage: ctx.sandboxHandle.usage?.(),
            errors: (r.errors ?? []).map((e: any) => String(e.error?.message ?? e.error).slice(0, 100)),
        };
        ev(T, 'result', out);
        const late = calls.filter((c) => c.st > (out.stageMs ?? 0) - 200 && !/knowledge/.test(c.name));
        expect(late.length).toBeGreaterThan(0);
        expect(late.every((c: any) => c.dirExistsAtStart && c.ok)).toBe(true);
    }, 90_000);

});
