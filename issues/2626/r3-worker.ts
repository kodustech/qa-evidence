/* Roles: setup | enqueue | merge | worker | cron. See lib.ts for what is real and what is stubbed. */
import { randomUUID } from 'crypto';
import * as cp from 'child_process';
import * as readline from 'readline';
import { DataSource } from 'typeorm';
import { note, sleep, ts, REV, ACTOR, leaseStack, pgStack, PG, AMQP, barrier, hooks } from './lib';
import { WorkflowJobModel } from '@libs/core/workflow/infrastructure/repositories/schemas/workflow-job.model';
import { InboxMessageModel } from '@libs/core/workflow/infrastructure/repositories/schemas/inbox-message.model';
import { WorkflowJobRepository } from '@libs/core/workflow/infrastructure/repositories/workflow-job.repository';
import { InboxMessageRepository } from '@libs/core/workflow/infrastructure/repositories/inbox-message.repository';
import { JobProcessorRouterService } from '@libs/core/workflow/infrastructure/job-processor-router.service';
import { WorkflowJobConsumer } from '@libs/core/workflow/infrastructure/workflow-job-consumer.service';
import { RabbitMQErrorHandler } from '@libs/core/infrastructure/queue/rabbitmq-error.handler';
import { WORKFLOW_JOB_QUEUE_ARGUMENTS } from '@libs/core/workflow/infrastructure/workflow-queue-arguments';
import { AstGraphBuildJobProcessor } from '@libs/code-review/workflow/ast-graph-build-job.processor';
import { AstGraphIncrementalJobProcessor } from '@libs/code-review/workflow/ast-graph-incremental-job.processor';
import { AstGraphRepository } from '@libs/code-review/infrastructure/adapters/repositories/astGraph.repository';
import { RepositoryModel } from '@libs/code-review/infrastructure/adapters/repositories/schemas/repository.model';
import { RepositoryRepository } from '@libs/code-review/infrastructure/adapters/repositories/repository.repository';
import { RepositoryService } from '@libs/code-review/infrastructure/adapters/services/repository.service';
import { GraphIndexerService } from '@libs/code-review/infrastructure/adapters/services/graph/graph-indexer.service';
import { KodusGraphCli } from '@libs/code-review/infrastructure/adapters/services/graph/kodus-graph-cli';
import { EnqueueAstGraphUpdateOnMergedUseCase } from '@libs/code-review/application/use-cases/enqueue-ast-graph-update-on-merged.use-case';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const amqp = require('amqplib');

const ROLE = process.env.ROLE!;
const DB = process.env.DB!; // postgres database + mongo db name
const ORG = process.env.ORG || '11111111-1111-4111-8111-111111111111';
const TEAM = '55555555-5555-4555-8555-555555555555';
const REPO_ID = process.env.REPO_ID!;
const FIXTURE = process.env.FIXTURE!;
const Q: any = { AST_GRAPH_BUILD: 'workflow.jobs.ast_graph_build.queue', AST_GRAPH_INCREMENTAL: 'workflow.jobs.ast_graph_incremental.queue' };
const git = (...a: string[]) => cp.spawnSync('git', ['-C', FIXTURE, ...a], { encoding: 'utf8' }).stdout.trim();

async function topology(ch: any) {
    await ch.assertExchange('workflow.exchange', 'topic', { durable: true });
    for (const [rk, q] of Object.entries(Q)) {
        await ch.assertQueue(q, { durable: true, arguments: (WORKFLOW_JOB_QUEUE_ARGUMENTS as any)[q as string] });
        await ch.bindQueue(q, 'workflow.exchange', `workflow.jobs.*.${rk}`);
    }
}
function jobQueue(jobRepo: WorkflowJobRepository, ch: any) {
    return {
        enqueue: async (job: any) => {
            const created: any = await jobRepo.create({ ...job, organizationId: job.payload?.organizationAndTeamData?.organizationId, teamId: job.payload?.organizationAndTeamData?.teamId } as any);
            const jobId = created.uuid ?? created.id;
            ch.publish('workflow.exchange', `workflow.jobs.${ORG}.${job.workflowType}`, Buffer.from(JSON.stringify({ jobId, correlationId: job.correlationId })), { messageId: randomUUID(), persistent: true, contentType: 'application/json' });
            await ch.waitForConfirms();
            note('job.enqueued', { jobId, type: job.workflowType, payload: { changedFiles: job.payload?.changedFiles, newSha: job.payload?.newSha } });
            return jobId;
        },
    } as any;
}
function graphStack(ds: DataSource, mgr: any, ch: any) {
    const jobRepo = new WorkflowJobRepository(ds.getRepository(WorkflowJobModel));
    const repoRepo = new RepositoryRepository(ds.getRepository(RepositoryModel));
    const repositoryService = new RepositoryService(repoRepo as any);
    const astRepo = new AstGraphRepository(null as any, null as any, ds);
    const cli = new KodusGraphCli();
    const codeManagementService: any = {
        getCloneParams: async () => ({ url: 'file://' + FIXTURE, auth: { token: '' } }),
        // merged-PR file list as the provider returns it, derived from the fixture's real git history
        getFilesByPullRequestId: async (p: any) => {
            const [base, head] = String(p.prNumber) === '1' ? ['F', 'I'] : ['I', 'J'];
            const names = git('diff', '--name-only', base, head).split('\n').filter(Boolean);
            return names.map((n) => ({ filename: process.env.AZURE_PATHS === '1' ? '/' + n : n }));
        },
    };
    const jq = jobQueue(jobRepo, ch);
    let full: any, incr: any, graphSandbox: any;
    if (REV === 'fix') {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { GraphJobSandbox } = require('@libs/code-review/workflow/graph-job-sandbox');
        graphSandbox = new GraphJobSandbox();
        const indexer = new (GraphIndexerService as any)(astRepo, cli);
        full = new (AstGraphBuildJobProcessor as any)(jobRepo, mgr, codeManagementService, indexer, repositoryService, graphSandbox, jq);
        incr = new (AstGraphIncrementalJobProcessor as any)(jobRepo, mgr, codeManagementService, indexer, repositoryService, graphSandbox);
    } else {
        const indexer = new (GraphIndexerService as any)(astRepo, repositoryService, cli);
        full = new (AstGraphBuildJobProcessor as any)(jobRepo, mgr, codeManagementService, indexer, repositoryService);
        incr = new (AstGraphIncrementalJobProcessor as any)(jobRepo, mgr, codeManagementService, indexer, repositoryService);
    }
    if (hooks.has('markCompleted')) {
        for (const p of [full, incr]) {
            const orig = p.markCompleted.bind(p);
            p.markCompleted = async (...a: any[]) => { await barrier('markCompleted'); return orig(...a); };
        }
    }
    const useCase = new (EnqueueAstGraphUpdateOnMergedUseCase as any)(repositoryService, jq, codeManagementService);
    return { jobRepo, repositoryService, full, incr, graphSandbox, useCase, jq };
}

(async () => {
    if (ROLE === 'setup') {
        const admin = new DataSource({ type: 'postgres', ...PG, database: 'postgres' } as any);
        await admin.initialize();
        await admin.query(`CREATE DATABASE ${DB}`);
        await admin.destroy();
        const pre = new DataSource({ type: 'postgres', ...PG, database: DB } as any);
        await pre.initialize(); await pre.query('CREATE SCHEMA IF NOT EXISTS kodus_workflow'); await pre.destroy();
        const ds = await pgStack(DB, true);
        const status = process.env.REPO_STATUS || 'pending';
        const sha = process.env.REPO_SHA ? git('rev-parse', process.env.REPO_SHA) : null;
        await ds.getRepository(RepositoryModel).insert({ uuid: REPO_ID, integrationConfigId: randomUUID(), externalId: 'ext-' + REPO_ID.slice(0, 8), name: 'athena', fullName: 'org/athena', platform: process.env.PLATFORM || 'GITHUB', defaultBranch: 'main', astGraphStatus: status, astGraphSha: sha } as any);
        note('setup.done', { db: DB, repo: REPO_ID });
        await ds.destroy(); process.exit(0);
    }
    const conn = await amqp.connect(AMQP);
    const ch = await conn.createConfirmChannel();
    await topology(ch);
    const ds = await pgStack(DB);
    if (ROLE === 'enqueue') {
        const { jq } = graphStack(ds, null, ch);
        const type = process.env.JOBTYPE === 'full' ? 'AST_GRAPH_BUILD' : 'AST_GRAPH_INCREMENTAL';
        const payload: any = { repositoryId: REPO_ID, cloneUrl: '', defaultBranch: 'main', fullName: 'org/athena', platform: process.env.PLATFORM || 'GITHUB', organizationAndTeamData: { organizationId: ORG, teamId: TEAM } };
        if (type === 'AST_GRAPH_INCREMENTAL') { payload.changedFiles = JSON.parse(process.env.CHANGED || '[]'); payload.newSha = process.env.NEWSHA ? git('rev-parse', process.env.NEWSHA) : undefined; }
        const id = await jq.enqueue({ correlationId: REPO_ID, workflowType: type, handlerType: 'SIMPLE_FUNCTION', payload, status: 'PENDING', priority: 0, retryCount: 0, maxRetries: 3 });
        console.log('JOBID=' + id);
        await ch.close(); await conn.close(); await ds.destroy(); process.exit(0);
    }
    if (ROLE === 'merge') {
        // the real merge use case, as a provider webhook handler calls it
        const { useCase } = graphStack(ds, null, ch);
        const pr = Number(process.env.PR || 1);
        const r = await useCase.execute({ prNumber: pr, repoExternalId: 'ext-' + REPO_ID.slice(0, 8), repoName: 'athena', platform: process.env.PLATFORM || 'GITHUB', baseBranch: 'main', newSha: process.env.NEWSHA === 'none' ? undefined : git('rev-parse', process.env.NEWSHA || (pr === 1 ? 'I' : 'J')), organizationAndTeamData: { organizationId: ORG, teamId: TEAM } });
        note('merge.result', { pr, result: r });
        await ch.close(); await conn.close(); await ds.destroy(); process.exit(0);
    }
    const { mgr, reaper, repo: leaseRepo } = await leaseStack(DB);
    if (ROLE === 'lease') {
        // lease-level actor over stdin: {cmd:'acquire',key} | {cmd:'release',leaseId,idleMs}
        note('ready', {});
        const rl = readline.createInterface({ input: process.stdin });
        for await (const line of rl) {
            const c = JSON.parse(line);
            try {
                if (c.cmd === 'acquire') {
                    const r: any = await mgr.acquire(c.key, 'graph-incremental', 2 * 60 * 60 * 1000, { cloneUrl: 'file://' + FIXTURE, authToken: '', branch: 'main', platform: 'GITHUB', sandboxMetadata: { stage: 'graph-incremental' }, organizationId: ORG } as any, {} as any);
                    note('lease.acquired', { id: c.id, leaseId: r.leaseId, sandboxId: r.sandboxId, wasCreated: r.wasCreated });
                } else if (c.cmd === 'release') { await mgr.release(c.leaseId, { idleMs: c.idleMs ?? 0 }); note('lease.released', { id: c.id }); }
            } catch (e: any) { note('lease.error', { id: c.id, err: String(e?.message).slice(0, 200) }); }
        }
        process.exit(0);
    }
    if (ROLE === 'cron') {
        // reaper actor driven over stdin: {cmd:'idle'|'reap'}
        if (hooks.has('staleSnapshot')) {
            const orig = leaseRepo.findReadyToKill.bind(leaseRepo);
            (leaseRepo as any).findReadyToKill = async (...a: any[]) => { const r = await orig(...a); note('cron.snapshot', { ids: r.map((x: any) => [x._id, x.sandboxId]) }); if (r.length) await barrier('afterSnapshot'); return r; };
        }
        note('ready', {});
        const rl = readline.createInterface({ input: process.stdin });
        for await (const line of rl) {
            const c = JSON.parse(line);
            try { if (c.cmd === 'idle') await reaper.killIdleSandboxes(); else if (c.cmd === 'reap') await reaper.reapExpiredLeases(); note('cron.done', { id: c.id, cmd: c.cmd }); }
            catch (e: any) { note('cron.error', { id: c.id, err: String(e?.message) }); }
        }
        process.exit(0);
    }
    // ---- worker ----
    const st = graphStack(ds, mgr, ch);
    const inboxRepo = new InboxMessageRepository(ds.getRepository(InboxMessageModel));
    const stub: any = { process: async () => { throw new Error('not used'); } };
    const router = new JobProcessorRouterService(st.jobRepo, stub, stub, stub, st.full, st.incr, stub, stub);
    const obs: any = { setContext: () => {}, runInSpan: async (_n: string, fn: any) => fn({ setAttributes: () => {} }) };
    const prot: any = { protectTask: async () => {}, unprotectTask: async () => {} };
    const consumer: any = new WorkflowJobConsumer(router, inboxRepo, st.jobRepo, obs, prot);
    const pending: Promise<void>[] = [];
    // Publish shim: the local broker has no delayed-message plugin; the x-delay is applied here and the copy goes to the base exchange.
    const errh = new RabbitMQErrorHandler({
        publish: async (ex: string, rk: string, c: Buffer, o: any) => {
            const d = /delayed/.test(ex) ? Number(o.headers?.['x-delay'] || 0) : 0;
            note('amqp.republish', { ex, retry: o.headers?.['x-retry-count'], delay: d });
            pending.push((async () => { if (d) await sleep(d); ch.publish('workflow.exchange', rk, c, o); await ch.waitForConfirms(); note('amqp.republish.confirmed', { delayAppliedMs: d }); })());
        },
    } as any, { get: (k: string) => (k.endsWith('RETRY_DELAY_MS') ? Number(process.env.RETRY_DELAY_MS || 500) : k.endsWith('MAX_RETRIES') ? 5 : undefined) } as any);
    await ch.prefetch(Number(process.env.PREFETCH || 1));
    // internals snapshot on demand (SIGUSR2): per-worker limiter and pending late releases
    process.on('SIGUSR2', () => {
        const m: any = mgr; const sz = (x: any) => (x && typeof x.size === 'number' ? x.size : null);
        note('internals', { prKeySlots: sz(m.prKeySlots), leaseIdToSlot: sz(m.leaseIdToSlot), leaseIdToPrKey: sz(m.leaseIdToPrKey), leaseIdToInFlight: sz(m.leaseIdToInFlight), backgroundReleases: sz(m.backgroundReleases), graphSandboxPending: sz(st.graphSandbox?.pending), busy });
    });
    let handled = 0;
    const tags: string[] = [];
    let busy = 0;
    const onMsg = (q: string) => async (msg: any) => {
        if (!msg) return;
        busy++;
        const body = JSON.parse(msg.content.toString());
        note('amqp.delivery', { q: q.split('.')[2], jobId: body.jobId, retry: msg.properties.headers?.['x-retry-count'] ?? 0 });
        const t0 = Date.now();
        try {
            await (q === Q.AST_GRAPH_BUILD ? consumer.handleAstGraphBuildJob(body, msg) : consumer.handleAstGraphIncrementalJob(body, msg));
            ch.ack(msg); note('amqp.acked', { jobId: body.jobId, ms: Date.now() - t0 });
        } catch (e: any) {
            note('consumer.threw', { jobId: body.jobId, err: String(e?.name + ': ' + e?.message).slice(0, 200), ms: Date.now() - t0 });
            try { await errh.handle(ch, msg, e); } catch (h: any) { note('errh.threw', { err: String(h?.message) }); }
        }
        busy--; handled++;
        if (process.env.EXIT_AFTER && handled >= Number(process.env.EXIT_AFTER)) {
            for (const t of tags) await ch.cancel(t).catch(() => {});
            note('consumer.cancelled', {});
            // graceful exit, as Nest runs it: graph sandbox drain, then the lease manager flushes background releases
            await st.graphSandbox?.beforeApplicationShutdown?.();
            await (mgr as any).beforeApplicationShutdown?.();
            await Promise.all(pending);
            note('worker.exit', {}); await sleep(300); process.exit(0);
        }
    };
    for (const q of (process.env.QUEUES || 'AST_GRAPH_BUILD,AST_GRAPH_INCREMENTAL').split(',')) {
        const sub = await ch.consume(Q[q], onMsg(Q[q]));
        tags.push(sub.consumerTag);
    }
    process.on('SIGTERM', async () => {
        // Nest order on SIGTERM: consumers cancelled, then beforeApplicationShutdown hooks
        note('sigterm', { busy });
        for (const t of tags) await ch.cancel(t).catch(() => {});
        await Promise.all([consumer.beforeApplicationShutdown?.('SIGTERM'), st.graphSandbox?.beforeApplicationShutdown?.()]);
        await (mgr as any).beforeApplicationShutdown?.();
        note('shutdown.hooks.done', { busy });
        await Promise.all(pending);
        note('worker.exit', {}); await sleep(300); process.exit(0);
    });
    note('ready', { queues: process.env.QUEUES || 'both' });
})().catch((e) => { console.error('HARNESS ERROR', e?.stack || e); process.exit(1); });
