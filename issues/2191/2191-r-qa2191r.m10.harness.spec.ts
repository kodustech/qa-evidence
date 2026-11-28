/* QA harness for #2191 retest (PR #2756). Runs the REAL ReviewOrchestratorService
 * (deep mode: bug/security/performance), REAL AgentReviewStage, REAL
 * CodeReviewPipelineObserver, REAL PipelineChecksService + ChecksAdapterFactory +
 * ForgejoChecksService + @llamaduck/forgejo-ts SDK. Stubbed: each agent provider's
 * execute() (the LLM boundary: returns a ReviewAgentOutput shaped like the real
 * provider's, or throws the 402 the AI SDK throws) and the Forgejo HTTP server
 * (a local fake that records POST /statuses). No assertions: writes QA_OUT so M
 * and P runs can be diffed. */
import * as fs from 'fs';
import * as http from 'http';
import { createClient } from '@llamaduck/forgejo-ts/client';
import { frozenContext } from '../../../../test/fixtures/frozen-pipeline-context';
import { AgentReviewStage } from './agent-review.stage';
import { ReviewOrchestratorService } from '@libs/code-review/infrastructure/agents/review-orchestrator.service';
import { CodeReviewPipelineObserver } from '../../infrastructure/observers/code-review-pipeline.observer';
import { PipelineChecksService } from '@libs/core/infrastructure/pipeline/services/pipeline-checks.service';
import { ChecksAdapterFactory } from '@libs/core/infrastructure/pipeline/services/checks-adapter.factory';
import { NullChecksAdapter } from '@libs/core/infrastructure/pipeline/services/null-checks.adapter';
import { GithubChecksService } from '@libs/platform/infrastructure/adapters/services/github/github-checks.service';
import { ForgejoChecksService } from '@libs/platform/infrastructure/adapters/services/forgejo/forgejo-checks.service';
import { LLM } from '@libs/llm/llm';

jest.mock('@libs/code-review/infrastructure/agents/engine/classify-severity', () => ({ classifySeverity: jest.fn().mockResolvedValue(new Map()) }));
jest.mock('@libs/code-review/infrastructure/agents/engine/format-suggestion-content', () => ({ formatSuggestionContent: jest.fn().mockResolvedValue(new Map()) }));
jest.mock('@libs/ee/configs/environment', () => ({ environment: { API_CLOUD_MODE: true } }));
jest.mock('@libs/llm/managed-slot', () => {
    const actual = jest.requireActual('@libs/llm/managed-slot');
    return { ...actual, hasManagedModelKey: jest.fn(() => false), resolveEnvProvider: jest.fn(() => null) };
});
jest.setTimeout(120000);

const OUT: Record<string, any> = {};
const posts: any[] = [];
let server: http.Server;
let port = 0;

beforeAll(async () => {
    server = http.createServer((req, res) => {
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
            const j = body ? JSON.parse(body) : {};
            posts.push({ path: req.url, state: j.state, description: j.description });
            res.writeHead(201, { 'content-type': 'application/json' });
            res.end(JSON.stringify({ id: posts.length, state: j.state }));
        });
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
    port = (server.address() as any).port;
    jest.spyOn(LLM, 'run').mockResolvedValue({ groups: [], unique: [] } as any);
});
afterAll(async () => {
    await new Promise((r) => server.close(r));
    fs.writeFileSync(process.env.QA_OUT || '/dev/null', JSON.stringify(OUT, null, 1));
});

const q402 = () => Object.assign(new Error('Insufficient balance'), { name: 'AI_APICallError', statusCode: 402, responseBody: '{"error":{"message":"Insufficient balance","code":"insufficient_balance"}}' });
const e400 = () => Object.assign(new Error('Bad Request: invalid tool schema'), { name: 'AI_APICallError', statusCode: 400 });
const sugg = (cat: string, i: number) => ({ id: `${cat}-${i}`, relevantFile: 'qa2191r/x.ts', relevantLinesStart: 10 + i, relevantLinesEnd: 10 + i, label: cat, severity: 'medium', suggestionContent: `${cat} finding ${i}`, oneSentenceSummary: `${cat} ${i}` });
type Spec = { throws?: () => Error; findings?: number; finishReason?: 'stop' | 'max-steps' | 'truncated'; verifyErr?: number };
const out = (name: string, s: Spec) => ({
    agentName: `kodus-${name}-review-agent`,
    agentCategory: name,
    suggestions: Array.from({ length: s.findings ?? 0 }, (_, i) => sugg(name, i)),
    turnsUsed: 3,
    durationMs: 1000,
    finishReason: s.finishReason ?? 'stop',
    hitHardLimit: (s.finishReason ?? 'stop') !== 'stop',
    discardedByVerifyError: Array.from({ length: s.verifyErr ?? 0 }, (_, i) => sugg(name, 100 + i)),
});
const provider = (name: string, s: Spec) => ({
    execute: jest.fn(async () => {
        if (s.throws) throw s.throws();
        return out(name, s);
    }),
});

const SLOT_OWNED = { provider: 'openai_compatible', model: 'deepseek', credentialId: 'cred-a', byokModelId: 'm-a' };
const SLOT_KODUS = { provider: 'kodus', model: 'kodus-default', credentialId: 'cred-k', byokModelId: 'm-k' };

async function runCase(name: string, agents: Record<'bug' | 'security' | 'performance', Spec>, opts: { slot?: any; sentComment?: boolean } = {}) {
    const before = posts.length;
    const orchestrator = new ReviewOrchestratorService(
        provider('bug', agents.bug) as any,
        provider('security', agents.security) as any,
        provider('performance', agents.performance) as any,
        provider('generalist', { findings: 0 }) as any,
    );
    const stage = new AgentReviewStage(
        { findLatestStageLog: jest.fn(), updateCodeReview: jest.fn(), updateStageLog: jest.fn() } as any,
        { findByExternalId: jest.fn().mockResolvedValue(null) } as any,
        orchestrator as any,
        { runLLMInSpan: jest.fn(async ({ runFn }: any) => runFn?.()) } as any,
        { generateContext: jest.fn(), generateContextLegacy: jest.fn().mockResolvedValue('') } as any,
        { isEnabled: jest.fn().mockResolvedValue(false) } as any,
        { getReleaseTrack: jest.fn().mockResolvedValue('stable') } as any,
        { getRepositories: jest.fn().mockResolvedValue([]), getCloneParams: jest.fn().mockResolvedValue(null) } as any,
    );
    const forgejoService = {
        getAuthDetails: async () => ({ host: `http://127.0.0.1:${port}` }),
        createForgejoClient: () => createClient({ baseURL: `http://127.0.0.1:${port}/api/v1` }),
    };
    const checks = new PipelineChecksService(new ChecksAdapterFactory(new GithubChecksService({} as any), new ForgejoChecksService(forgejoService as any), new NullChecksAdapter()));
    const finalizeCalls: any[] = [];
    const orig = checks.finalizeCheck.bind(checks);
    (checks as any).finalizeCheck = async (...a: any[]) => { finalizeCalls.push({ conclusion: a[2], stage: a[3] }); return orig(...(a as [any, any, any, any, any])); };
    const exec = { updateCodeReview: jest.fn().mockResolvedValue({ execution: { uuid: 'e' }, stageLog: { uuid: 's' } }), updateStageLog: jest.fn(), findLatestExecutionByFilters: jest.fn(), findLatestStageLog: jest.fn() };
    const observer = new CodeReviewPipelineObserver(exec as any, checks);
    const ctx = frozenContext({
        organizationAndTeamData: { organizationId: 'org-1', teamId: 'team-1' },
        repository: { id: '1', name: 'claude-athena', fullName: 'kodus/claude-athena' },
        pullRequest: { number: 24, head: { sha: 'a'.repeat(40) } },
        platformType: 'FORGEJO',
        changedFiles: [{ filename: 'qa2191r/x.ts', patch: '@@ -0,0 +1 @@\n+x', status: 'added' }],
        codeReviewConfig: { reviewMode: 'deep', reviewOptions: { bug: true, security: true, performance: true }, resolvedModelSlot: opts.slot ?? SLOT_OWNED },
        validSuggestions: [], discardedSuggestions: [], errors: [],
        statusInfo: { status: 'in_progress' },
        pipelineMetadata: { lastExecution: { uuid: 'exec-1' } }, correlationId: 'exec-1',
    }) as any;
    const oc: any = {};
    await observer.onPipelineStart(ctx, oc);
    let result: any;
    let stageThrew: string | undefined;
    try { result = await (stage as any).executeStage(ctx); } catch (e: any) { stageThrew = e?.message; result = ctx; }
    const finishCtx = opts.sentComment ? { ...result, lineComments: [{ deliveryStatus: 'sent' }] } : result;
    await observer.onPipelineFinish(finishCtx, oc);
    OUT[name] = {
        stageThrew,
        suggestions: (result.validSuggestions ?? []).length,
        statusInfo: result.statusInfo?.status,
        errors: (result.errors ?? []).map((e: any) => ({ substage: e.substage, severity: e.severity, errorCategory: e.metadata?.errorCategory, orgOwnedKey: e.metadata?.orgOwnedKey })),
        lastReviewError: result.lastReviewError ? { agentName: result.lastReviewError.agentName, category: result.lastReviewError.category } : null,
        finalize: finalizeCalls,
        forgejoPosts: posts.slice(before).map((p) => [p.state, p.description]),
    };
}

const OK = (n: number): Spec => ({ findings: n });
const Q: Spec = { throws: q402 };

it('M10 matrix', async () => {
    await runCase('A_sec402_bug2_perf1', { bug: OK(2), security: Q, performance: OK(1) });
    await runCase('B_sec402_bug0_perf0', { bug: OK(0), security: Q, performance: OK(0) });
    await runCase('C_sec402_bug_maxsteps_perf_maxsteps', { bug: { findings: 1, finishReason: 'max-steps' }, security: Q, performance: { findings: 0, finishReason: 'truncated' } });
    await runCase('D_sec402_perf402_bug2', { bug: OK(2), security: Q, performance: Q });
    await runCase('E_sec402_bug_verifyErr_perf402', { bug: { findings: 2, verifyErr: 2 }, security: Q, performance: Q });
    await runCase('E2_same_with_sent_comment', { bug: { findings: 2, verifyErr: 2 }, security: Q, performance: Q }, { sentComment: true });
    await runCase('F_all402', { bug: Q, security: Q, performance: Q });
    await runCase('F2_all402_with_sent_comment', { bug: Q, security: Q, performance: Q }, { sentComment: true });
    await runCase('G_sec402_bug400_perf1', { bug: { throws: e400 }, security: Q, performance: OK(1) });
    await runCase('H_kodus_managed_sec402_bug2_perf1', { bug: OK(2), security: Q, performance: OK(1) }, { slot: SLOT_KODUS });
    await runCase('I_all_ok', { bug: OK(1), security: OK(0), performance: OK(0) });
    await runCase('J_sec400_bug2_perf1', { bug: OK(2), security: { throws: e400 }, performance: OK(1) });
});
