/* QA worker-process harness for #2191 retest, REAL Codeberg variant (audit S8).
 * Same chain as qa2191r.proc.harness.spec.ts, but ForgejoChecksService gets a REAL
 * ForgejoService instance: its createForgejoClient (decrypt + auth header +
 * integrationRequestGuard) builds the client; only getAuthDetails is stubbed to return
 * host https://codeberg.org and the encrypted token. Posts real commit statuses.
 * One OS process per "worker" (the launcher starts several at once). Each runs:
 * real observer.onPipelineStart -> real AgentReviewStage -> real ReviewOrchestratorService
 * (generalist provider stubbed: 402 / 400 / findings after QA_DELAY_MS) -> real
 * observer.onPipelineFinish -> real PipelineChecksService.finalizeCheck (retry) ->
 * real ChecksAdapterFactory -> real ForgejoChecksService -> real forgejo-ts SDK ->
 * HTTP to a local Forgejo stand-in (QA_PORT) that can fail terminal writes. */
import * as fs from 'fs';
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
import { ForgejoService } from '@libs/platform/infrastructure/adapters/services/forgejo.service';
import { encrypt } from '@libs/common/utils/crypto';

jest.mock('@libs/code-review/infrastructure/agents/engine/classify-severity', () => ({ classifySeverity: jest.fn().mockResolvedValue(new Map()) }));
jest.mock('@libs/code-review/infrastructure/agents/engine/format-suggestion-content', () => ({ formatSuggestionContent: jest.fn().mockResolvedValue(new Map()) }));
jest.mock('@libs/ee/configs/environment', () => ({ environment: { API_CLOUD_MODE: true } }));
jest.mock('@libs/llm/managed-slot', () => {
    const actual = jest.requireActual('@libs/llm/managed-slot');
    return { ...actual, hasManagedModelKey: jest.fn(() => false), resolveEnvProvider: jest.fn(() => null) };
});
jest.setTimeout(120000);

const KIND = process.env.QA_KIND as 'owned402' | 'success' | 'bug400';
const SHA = process.env.QA_SHA as string;
const DELAY = Number(process.env.QA_DELAY_MS ?? '0');
const OUTF = process.env.QA_OUT as string;
const PORT = process.env.QA_PORT as string;
const ts = () => new Date().toISOString();
const rec: any = { kind: KIND, sha: SHA.slice(0, 8), pid: process.pid, events: [] as any[], logs: [] as any[] };
const flush = () => fs.writeFileSync(OUTF, JSON.stringify(rec, null, 1));

it(`proc ${KIND} ${SHA?.slice(0, 8)}`, async () => {
    jest.spyOn(LLM, 'run').mockResolvedValue({ groups: [], unique: [] } as any);
    const forgejoService: any = Object.create(ForgejoService.prototype);
    const accessToken = encrypt(process.env.QA_FJ_TOKEN as string);
    forgejoService.getAuthDetails = async () => ({ host: 'https://codeberg.org', accessToken });
    const fj = new ForgejoChecksService(forgejoService as any);
    const fl = (fj as any).logger; const flErr = fl.error.bind(fl);
    fl.error = (o: any) => { rec.logs.push({ at: ts(), level: 'adapter-error', message: o?.message, errorMessage: String(o?.error?.message ?? o?.error).slice(0, 300), status: o?.error?.status ?? o?.error?.response?.status ?? o?.error?.statusCode }); return flErr(o); };
    const origUpdate = fj.updateCheckRun.bind(fj);
    (fj as any).updateCheckRun = async (p: any) => {
        const at = ts();
        const ok = await origUpdate(p);
        rec.events.push({ at, ev: 'adapter.updateCheckRun', status: p.status, conclusion: p.conclusion, returned: ok, doneAt: ts() });
        flush();
        return ok;
    };
    const checks = new PipelineChecksService(new ChecksAdapterFactory(new GithubChecksService({} as any), fj, new NullChecksAdapter()));
    for (const lvl of ['error', 'warn']) {
        const l = (checks as any).logger;
        const orig = l[lvl].bind(l);
        l[lvl] = (o: any) => { rec.logs.push({ at: ts(), level: lvl, message: o?.message, metadata: o?.metadata, error: o?.error?.message }); return orig(o); };
    }
    const origFinalize = checks.finalizeCheck.bind(checks);
    (checks as any).finalizeCheck = async (...a: any[]) => {
        rec.events.push({ at: ts(), ev: 'finalize.start', conclusion: a[2], stage: a[3] }); flush();
        const r = await origFinalize(...(a as [any, any, any, any, any]));
        rec.events.push({ at: ts(), ev: 'finalize.end' }); flush();
        return r;
    };
    const exec = { updateCodeReview: jest.fn().mockResolvedValue({ execution: { uuid: 'e' }, stageLog: { uuid: 's' } }), updateStageLog: jest.fn(), findLatestExecutionByFilters: jest.fn(), findLatestStageLog: jest.fn() };
    const observer = new CodeReviewPipelineObserver(exec as any, checks);
    const generalist = { execute: jest.fn(async () => {
        await new Promise((r) => setTimeout(r, DELAY));
        rec.events.push({ at: ts(), ev: `llm-${KIND}` }); flush();
        if (KIND === 'owned402') throw Object.assign(new Error('Insufficient balance'), { name: 'AI_APICallError', statusCode: 402 });
        if (KIND === 'bug400') throw Object.assign(new Error('Bad Request: invalid tool schema'), { name: 'AI_APICallError', statusCode: 400 });
        return { agentName: 'kodus-generalist-review-agent', agentCategory: 'generalist', suggestions: [], turnsUsed: 3, durationMs: DELAY, finishReason: 'stop', hitHardLimit: false };
    }) };
    const none = { execute: jest.fn(async () => { throw new Error('category agent should not run in generalist mode'); }) };
    const orchestrator = new ReviewOrchestratorService(none as any, none as any, none as any, generalist as any);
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
    const ctx = frozenContext({
        organizationAndTeamData: { organizationId: 'org-A', teamId: 't' },
        repository: { id: '1', name: 'claude-athena', fullName: 'kodus/claude-athena' },
        pullRequest: { number: 99, head: { sha: SHA } },
        platformType: 'FORGEJO',
        changedFiles: [{ filename: 'qa2191r/x.ts', patch: '@@ -0,0 +1 @@\n+x', status: 'added' }],
        codeReviewConfig: { reviewOptions: { bug: true, security: true, performance: true }, resolvedModelSlot: { provider: 'openai_compatible', model: 'deepseek', credentialId: 'cred-a', byokModelId: 'm-a' } },
        validSuggestions: [], discardedSuggestions: [], errors: [],
        statusInfo: { status: 'in_progress' },
        pipelineMetadata: { lastExecution: { uuid: `exec-${KIND}` } }, correlationId: `exec-${KIND}`,
    }) as any;
    const oc: any = {};
    rec.events.push({ at: ts(), ev: 'start' }); flush();
    await observer.onPipelineStart(ctx, oc);
    rec.events.push({ at: ts(), ev: 'started', checkRunId: oc.checkRunId }); flush();
    const result = await (stage as any).executeStage(ctx);
    rec.errors = (result.errors ?? []).map((e: any) => ({ substage: e.substage, severity: e.severity, errorCategory: e.metadata?.errorCategory, orgOwnedKey: e.metadata?.orgOwnedKey }));
    await observer.onPipelineFinish(result, oc);
    rec.events.push({ at: ts(), ev: 'finished', checkRunIdAfter: oc.checkRunId ?? null });
    flush();
});
