/* QA harness for #2191 retest (audit R4): worker killed during the finalize retry, then the
 * REAL stale-review watchdog. Disposable Postgres (docker, QA_PG_PORT) with the app's ENTITIES.
 * QA_MODE=setup  : synchronize schema, seed org/team/automation/team_automation.
 * QA_MODE=worker : REAL AutomationExecutionService + repositories create the IN_PROGRESS row; a
 *                  heartbeat calls the REAL touchInProgress every 60 s (production interval);
 *                  REAL observer persists checkRun into dataExecution, REAL AgentReviewStage +
 *                  ReviewOrchestratorService (generalist provider throws the 402), REAL
 *                  finalizeCheck retry -> ForgejoChecksService -> local stand-in that fails every
 *                  terminal write. The launcher SIGKILLs this process during the backoff.
 * QA_MODE=watchdog: REAL StaleReviewWatchdogCronProvider.handleCron with REAL services, REAL
 *                  ForgejoChecksService and REAL ForgejoService client posting to Codeberg.
 *                  Clock compressed by mocking Date.now (+QA_SKEW_MIN minutes) in this process
 *                  only; the cron's own 15-minute constant is untouched. Lock service stubbed. */
import * as fs from 'fs';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { createClient } from '@llamaduck/forgejo-ts/client';
import { ENTITIES } from '@libs/core/infrastructure/database/typeorm/entities';
import { AutomationExecutionRepository } from '@libs/automation/infrastructure/adapters/repositories/automationExecution.repository';
import { AutomationExecutionModel } from '@libs/automation/infrastructure/adapters/repositories/schemas/automationExecution.model';
import { CodeReviewExecutionRepository } from '@libs/automation/infrastructure/adapters/repositories/codeReviewExecution.repository';
import { CodeReviewExecutionModel } from '@libs/automation/infrastructure/adapters/repositories/schemas/codeReviewExecution.model';
import { AutomationExecutionService } from '@libs/automation/infrastructure/adapters/services/automationExecution.service';
import { CodeReviewExecutionService } from '@libs/automation/infrastructure/adapters/services/codeReviewExecution.service';
import { AutomationStatus } from '@libs/automation/domain/automation/enum/automation-status';
import { frozenContext } from '../../../../test/fixtures/frozen-pipeline-context';
import { AgentReviewStage } from './agent-review.stage';
import { ReviewOrchestratorService } from '@libs/code-review/infrastructure/agents/review-orchestrator.service';
import { CodeReviewPipelineObserver } from '../../infrastructure/observers/code-review-pipeline.observer';
import { PipelineChecksService } from '@libs/core/infrastructure/pipeline/services/pipeline-checks.service';
import { ChecksAdapterFactory } from '@libs/core/infrastructure/pipeline/services/checks-adapter.factory';
import { NullChecksAdapter } from '@libs/core/infrastructure/pipeline/services/null-checks.adapter';
import { GithubChecksService } from '@libs/platform/infrastructure/adapters/services/github/github-checks.service';
import { ForgejoChecksService } from '@libs/platform/infrastructure/adapters/services/forgejo/forgejo-checks.service';
import { ForgejoService } from '@libs/platform/infrastructure/adapters/services/forgejo.service';
import { encrypt } from '@libs/common/utils/crypto';
import { StaleReviewWatchdogCronProvider } from '../../../../apps/api/src/cron/staleReviewWatchdog.cron';
import { LLM } from '@libs/llm/llm';

jest.mock('@libs/code-review/infrastructure/agents/engine/classify-severity', () => ({ classifySeverity: jest.fn().mockResolvedValue(new Map()) }));
jest.mock('@libs/code-review/infrastructure/agents/engine/format-suggestion-content', () => ({ formatSuggestionContent: jest.fn().mockResolvedValue(new Map()) }));
jest.mock('@libs/ee/configs/environment', () => ({ environment: { API_CLOUD_MODE: true } }));
jest.mock('@libs/llm/managed-slot', () => {
    const actual = jest.requireActual('@libs/llm/managed-slot');
    return { ...actual, hasManagedModelKey: jest.fn(() => false), resolveEnvProvider: jest.fn(() => null) };
});
jest.setTimeout(240000);

const MODE = process.env.QA_MODE as 'setup' | 'worker' | 'watchdog';
const STATE = process.env.QA_STATE as string;
const OUTF = process.env.QA_OUT as string;
const ts = () => new Date().toISOString();
const rec: any = { mode: MODE, pid: process.pid, events: [] as any[] };
const flush = () => OUTF && fs.writeFileSync(OUTF, JSON.stringify(rec, null, 1));

const ds = new DataSource({ type: 'postgres', host: '127.0.0.1', port: Number(process.env.QA_PG_PORT), username: 'qa', password: 'qa', database: 'qa', logging: false, synchronize: false, entities: ENTITIES });
const services = () => {
    const aeRepo = new AutomationExecutionRepository(ds.getRepository(AutomationExecutionModel));
    const creRepo = new CodeReviewExecutionRepository(ds.getRepository(CodeReviewExecutionModel));
    return { aeRepo, svc: new AutomationExecutionService(aeRepo as any, new CodeReviewExecutionService(creRepo as any) as any, new EventEmitter2()) };
};

afterAll(async () => { if (ds.isInitialized) await ds.destroy(); });

it(`watchdog harness ${MODE}`, async () => {
    if (MODE === 'setup') {
        await ds.initialize();
        await ds.query(`CREATE SCHEMA IF NOT EXISTS kodus_workflow`);
        await ds.query(`CREATE SCHEMA IF NOT EXISTS billing`);
        await ds.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`).catch(() => undefined);
        await ds.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`).catch(() => undefined);
        // Schema from the app's entity metadata, run statement by statement (no transaction),
        // because some indexes are declared CONCURRENTLY.
        const sql = await ds.driver.createSchemaBuilder().log();
        let failed = 0;
        for (let pass = 0; pass < 3; pass++) for (const q of sql.upQueries) { try { await ds.query(q.query.replace(/CONCURRENTLY /g, ''), q.parameters as any); } catch { if (pass === 2) failed++; } }
        rec.schemaStatements = sql.upQueries.length;
        const org = randomUUID(), team = randomUUID(), automation = randomUUID(), ta = randomUUID();
        await ds.query(`INSERT INTO organizations (uuid, name) VALUES ($1, 'qa2191r-org')`, [org]);
        await ds.query(`INSERT INTO teams (uuid, name, organization_id) VALUES ($1, 'qa2191r-team', $2)`, [team, org]);
        await ds.query(`INSERT INTO automation (uuid, name, description, "tags", "antiPatterns", status, "automationType") VALUES ($1, 'code review', 'qa', '', '', true, 'AutomationCodeReview')`, [automation]);
        await ds.query(`INSERT INTO team_automations (uuid, status, "teamUuid", "automationUuid") VALUES ($1, true, $2, $3)`, [ta, team, automation]);
        fs.writeFileSync(STATE, JSON.stringify({ org, team, ta }));
        return;
    }
    await ds.initialize();
    const st = JSON.parse(fs.readFileSync(STATE, 'utf8'));
    const { aeRepo, svc } = services();
    const SHA = process.env.QA_SHA as string;

    if (MODE === 'worker') {
        jest.spyOn(LLM, 'run').mockResolvedValue({ groups: [], unique: [] } as any);
        const exe = await svc.create({ status: AutomationStatus.IN_PROGRESS, origin: 'webhook', pullRequestNumber: 99, repositoryId: '2929808', teamAutomation: { uuid: st.ta }, dataExecution: { platformType: 'FORGEJO', organizationAndTeamData: { organizationId: st.org, teamId: st.team }, pullRequestNumber: 99 } } as any);
        rec.executionUuid = exe.uuid; rec.events.push({ at: ts(), ev: 'execution.created', status: exe.status }); flush();
        fs.writeFileSync(STATE + '.exec', exe.uuid);
        const beat = setInterval(() => { aeRepo.touchInProgress(exe.uuid).then(() => { rec.events.push({ at: ts(), ev: 'heartbeat' }); flush(); }); }, 60_000);
        const port = process.env.QA_PORT;
        const fj = new ForgejoChecksService({ getAuthDetails: async () => ({ host: `http://127.0.0.1:${port}` }), createForgejoClient: () => createClient({ baseURL: `http://127.0.0.1:${port}/api/v1` }) } as any);
        const origUpdate = fj.updateCheckRun.bind(fj);
        (fj as any).updateCheckRun = async (p: any) => { const ok = await origUpdate(p); rec.events.push({ at: ts(), ev: 'adapter.updateCheckRun', conclusion: p.conclusion, returned: ok }); flush(); return ok; };
        const checks = new PipelineChecksService(new ChecksAdapterFactory(new GithubChecksService({} as any), fj, new NullChecksAdapter()));
        const observer = new CodeReviewPipelineObserver(svc as any, checks);
        const generalist = { execute: jest.fn(async () => { throw Object.assign(new Error('Insufficient balance'), { name: 'AI_APICallError', statusCode: 402 }); }) };
        const none = { execute: jest.fn(async () => { throw new Error('not in generalist mode'); }) };
        const stage = new AgentReviewStage(
            { findLatestStageLog: jest.fn(), updateCodeReview: jest.fn(), updateStageLog: jest.fn() } as any,
            { findByExternalId: jest.fn().mockResolvedValue(null) } as any,
            new ReviewOrchestratorService(none as any, none as any, none as any, generalist as any) as any,
            { runLLMInSpan: jest.fn(async ({ runFn }: any) => runFn?.()) } as any,
            { generateContext: jest.fn(), generateContextLegacy: jest.fn().mockResolvedValue('') } as any,
            { isEnabled: jest.fn().mockResolvedValue(false) } as any,
            { getReleaseTrack: jest.fn().mockResolvedValue('stable') } as any,
            { getRepositories: jest.fn().mockResolvedValue([]), getCloneParams: jest.fn().mockResolvedValue(null) } as any,
        );
        const ctx = frozenContext({
            organizationAndTeamData: { organizationId: st.org, teamId: st.team },
            repository: { id: '2929808', name: 'claude-athena', fullName: 'kodus/claude-athena' },
            pullRequest: { number: 99, head: { sha: SHA } }, platformType: 'FORGEJO',
            changedFiles: [{ filename: 'qa2191r/x.ts', patch: '@@ -0,0 +1 @@\n+x', status: 'added' }],
            codeReviewConfig: { reviewOptions: { bug: true, security: true, performance: true }, resolvedModelSlot: { provider: 'openai_compatible', model: 'deepseek', credentialId: 'cred-a', byokModelId: 'm-a' } },
            validSuggestions: [], discardedSuggestions: [], errors: [], statusInfo: { status: 'in_progress' },
            pipelineMetadata: { lastExecution: { uuid: exe.uuid } }, correlationId: exe.uuid,
        }) as any;
        const oc: any = {};
        await observer.onPipelineStart(ctx, oc);
        const row = await svc.findById(exe.uuid);
        rec.events.push({ at: ts(), ev: 'started', checkRunId: oc.checkRunId, persistedCheckRun: (row as any)?.dataExecution?.checkRun ?? null }); flush();
        const result = await (stage as any).executeStage(ctx);
        rec.events.push({ at: ts(), ev: 'finalize.begin' }); flush();
        await observer.onPipelineFinish(result, oc);
        rec.events.push({ at: ts(), ev: 'finished (should not be reached: killed during backoff)' }); flush();
        clearInterval(beat);
        return;
    }

    // watchdog
    const exeUuid = fs.readFileSync(STATE + '.exec', 'utf8');
    const before = await svc.findById(exeUuid);
    rec.rowBefore = { status: (before as any).status, updatedAt: (before as any).updatedAt, checkRun: (before as any).dataExecution?.checkRun };
    const skew = Number(process.env.QA_SKEW_MIN) * 60_000;
    const realNow = Date.now.bind(Date);
    jest.spyOn(Date, 'now').mockImplementation(() => realNow() + skew);
    const fs2: any = Object.create(ForgejoService.prototype);
    const accessToken = encrypt(process.env.QA_FJ_TOKEN as string);
    fs2.getAuthDetails = async () => ({ host: 'https://codeberg.org', accessToken });
    const fj = new ForgejoChecksService(fs2);
    const origUpdate = fj.updateCheckRun.bind(fj);
    (fj as any).updateCheckRun = async (p: any) => { const ok = await origUpdate(p); rec.events.push({ at: ts(), ev: 'watchdog adapter.updateCheckRun', conclusion: p.conclusion, title: p.output?.title, returned: ok }); return ok; };
    const lock = { acquire: async () => ({ release: async () => undefined }), release: async () => undefined };
    const cron = new StaleReviewWatchdogCronProvider(svc as any, new ChecksAdapterFactory(new GithubChecksService({} as any), fj, new NullChecksAdapter()), lock as any);
    (cron as any).releaseCronLock = async () => undefined;
    const logs: any[] = []; const l = (cron as any).logger;
    for (const lvl of ['log', 'warn', 'error']) { const o = l[lvl].bind(l); l[lvl] = (x: any) => { logs.push({ level: lvl, message: x?.message, metadata: x?.metadata }); return o(x); }; }
    rec.events.push({ at: ts(), ev: 'handleCron', skewMin: Number(process.env.QA_SKEW_MIN) });
    await cron.handleCron();
    const after = await svc.findById(exeUuid);
    rec.rowAfter = { status: (after as any).status, errorMessage: (after as any).errorMessage };
    rec.stageLogs = (await ds.query(`select stage_name, status, message from code_review_execution where automation_execution_id = $1 order by "createdAt"`, [exeUuid]));
    rec.watchdogLogs = logs;
    flush();
});
