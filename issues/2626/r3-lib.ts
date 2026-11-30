/* QA #2626 retest harness (q2). One OS process per worker. Real code: WorkflowJobConsumer, JobProcessorRouterService,
 * AstGraphBuild/IncrementalJobProcessor, GraphJobSandbox (fix only), SandboxLeaseManager/Repository/ReaperService,
 * WorkflowJobRepository, InboxMessageRepository, RepositoryRepository/Service, AstGraphRepository, GraphIndexerService,
 * KodusGraphCli, EnqueueAstGraphUpdateOnMergedUseCase. Stubbed: E2B HTTP (Sandbox.kill/connect/setTimeout) and the
 * provider's createSandboxWithRepo, which clones the local git fixture per sandbox and runs the processors' real shell
 * commands in that clone with the real kodus-graph binary. */
import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import * as cp from 'child_process';
import mongoose from 'mongoose';
import { DataSource } from 'typeorm';
import { addLogProcessor } from '@libs/core/log/logger';
import { SandboxLeaseModel, SandboxLeaseSchema } from '@libs/sandbox/infrastructure/repositories/schemas/sandbox-lease.model';
import { SandboxLeaseRepository } from '@libs/sandbox/infrastructure/repositories/sandbox-lease.repository';
import { SandboxLeaseManager } from '@libs/sandbox/infrastructure/services/sandbox-lease-manager.service';
import { SandboxLeaseReaperService } from '@libs/sandbox/infrastructure/services/sandbox-lease-reaper.service';
import { WorkflowJobModel } from '@libs/core/workflow/infrastructure/repositories/schemas/workflow-job.model';
import { InboxMessageModel } from '@libs/core/workflow/infrastructure/repositories/schemas/inbox-message.model';
import { OutboxMessageModel } from '@libs/core/workflow/infrastructure/repositories/schemas/outbox-message.model';
import { RepositoryModel } from '@libs/code-review/infrastructure/adapters/repositories/schemas/repository.model';
import { AstNodeModel } from '@libs/code-review/infrastructure/adapters/repositories/schemas/astNode.model';
import { AstEdgeModel } from '@libs/code-review/infrastructure/adapters/repositories/schemas/astEdge.model';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const e2b = require('e2b');

export const REV = process.env.REV || 'fix';
export const ACTOR = process.env.ACTOR || 'x';
export const RUN = process.env.RUN_DIR!; // per-run state dir (sandboxes, e2b state, barriers)
export const ts = () => new Date().toISOString();
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export function note(kind: string, data: any = {}) {
    console.log('§' + JSON.stringify({ t: ts(), pid: process.pid, actor: ACTOR, rev: REV, kind, ...data }));
}
const LOGPAT = /SandboxLease|AST-GRAPH|SANDBOX-|GraphJobSandbox|WorkflowJob|Job .* marked|timeout|RabbitMQ|KODUS-GRAPH|Repository graph|catch-up|deferred/i;
addLogProcessor(((level: string, message: string, component: string, ctx?: any, err?: Error) => {
    if (LOGPAT.test(String(message) + ' ' + component))
        console.log('¶' + JSON.stringify({ t: ts(), pid: process.pid, actor: ACTOR, level, component, message: String(message).slice(0, 300), meta: ctx?.metadata, err: err ? String((err as any)?.name + ': ' + (err as any)?.message).slice(0, 200) : undefined }));
}) as any);

// ---------- barriers (file based, shared across processes) ----------
export async function barrier(point: string, timeoutMs = 600000) {
    const dir = path.join(RUN, 'bar');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${ACTOR}.${point}.reached`), ts());
    note('barrier.reached', { point });
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
        if (fs.existsSync(path.join(dir, `${ACTOR}.${point}.go`))) { note('barrier.released', { point }); return; }
        await sleep(25);
    }
    throw new Error('barrier timeout ' + point);
}
export const hooks = new Set((process.env.HOOKS || '').split(',').filter(Boolean));

// ---------- E2B state: one file per sandbox id ----------
const SD = path.join(RUN || '/nonexistent', 'e2b');
export const e2bState = {
    get(id: string) { try { return fs.readFileSync(path.join(SD, id), 'utf8'); } catch { return undefined; } },
    set(id: string, v: string) { fs.mkdirSync(SD, { recursive: true }); fs.writeFileSync(path.join(SD, id), v); },
};
let killFailLeft = Number(process.env.KILL_FAIL_TIMES || 0);
const killMode = process.env.KILL || 'ok';
function goneErr(id: string) { const e: any = new Error(`Sandbox ${id} not found`); e.name = 'NotFoundError'; e.status = 404; return e; }
e2b.Sandbox.kill = async (id: string) => {
    if (hooks.has('beforeKill')) await barrier('beforeKill');
    const stack = (new Error().stack || '').split('\n').slice(2, 6).map((x) => x.trim().replace(/\(.*\/(libs|harness)\//, '($1/').replace(/:\d+:\d+\)/, ')')).join(' < ');
    if (killMode === 'fail' || killFailLeft > 0) {
        if (killFailLeft > 0) killFailLeft--;
        note('e2b.kill.fail', { id, stack });
        const e: any = new Error('upstream 502 Bad Gateway'); e.status = 502; throw e;
    }
    const was = e2bState.get(id);
    if (was !== undefined) e2bState.set(id, 'killed');
    note('e2b.kill.ok', { id, was, stack });
    return was === 'running';
};
e2b.Sandbox.setTimeout = async (id: string, ms: number) => { note('e2b.setTimeout', { id, ms }); };
function sbxDir(id: string) { return path.join(RUN, 'sbx', id); }
function rewrite(cmd: string, id: string) { return cmd.split('/home/user/repo').join(sbxDir(id)); }
let parseSeq = 0;
export const runCtl: { parseGate?: boolean; failParseLeft: number } = { parseGate: hooks.has('parse'), failParseLeft: Number(process.env.FAIL_PARSE_TIMES || 0) };
async function execIn(id: string, cmd: string, opts?: any) {
    if (e2bState.get(id) !== 'running') { note('sandbox.run.on-dead', { id, cmd: cmd.slice(0, 80) }); throw goneErr(id); }
    const real = rewrite(cmd, id);
    if (/bun install|curl -fsSL https:\/\/bun\.sh/.test(real)) { note('exec.skip-install', { id }); return { stdout: '', stderr: '', exitCode: 0 }; }
    const isParse = /kodus-graph parse/.test(real);
    if (isParse) {
        note('cli.parse.start', { id, cmd: real.replace(RUN, '$RUN').slice(0, 160) });
        if (runCtl.failParseLeft > 0) { runCtl.failParseLeft--; note('cli.parse.fail(503)', { id }); const e: any = new Error('503 Service Unavailable: sandbox unavailable'); e.status = 503; throw e; }
        if (runCtl.parseGate) await barrier('parse');
        if (process.env.PARSE_GATES) { const n = ++parseSeq; if (n <= Number(process.env.PARSE_GATES)) await barrier(`parse-${n}`); }
        const fn = path.join(RUN, 'failnext');
        if (fs.existsSync(fn)) { fs.unlinkSync(fn); note('cli.parse.fail(503,failnext)', { id }); const e: any = new Error('503 Service Unavailable: sandbox unavailable'); e.status = 503; throw e; }
    }
    const signal: AbortSignal | undefined = opts?.signal;
    const r = await new Promise<{ stdout: string; stderr: string; exitCode: number }>((resolve, reject) => {
        const child = cp.spawn('bash', ['-c', real], { cwd: sbxDir(id), env: { ...process.env, PATH: `${process.env.HOME}/.bun/bin:${process.env.PATH}` } });
        let out = '', err = '';
        child.stdout.on('data', (d) => (out += d)); child.stderr.on('data', (d) => (err += d));
        const onAbort = () => { child.kill('SIGKILL'); reject(signal?.reason ?? new Error('aborted')); };
        signal?.addEventListener('abort', onAbort, { once: true });
        child.on('close', (code) => { signal?.removeEventListener('abort', onAbort); resolve({ stdout: out, stderr: err, exitCode: code ?? 1 }); });
    });
    if (e2bState.get(id) !== 'running') { note('sandbox.run.finished-on-dead', { id }); throw goneErr(id); }
    if (isParse) note('cli.parse.done', { id, exit: r.exitCode });
    else note('exec', { id, cmd: real.replace(RUN, '$RUN').replace(/^export PATH[^&]*&& /, '').slice(0, 120), exit: r.exitCode });
    return r;
}
async function readIn(id: string, p: string) {
    if (e2bState.get(id) !== 'running') { note('sandbox.readFile.on-dead', { id }); throw goneErr(id); }
    const real = path.isAbsolute(p) ? rewrite(p, id) : path.join(sbxDir(id), p);
    return fs.readFileSync(real, 'utf8');
}
e2b.Sandbox.connect = async (id: string) => {
    // CONNECT_DELAY_MS: E2B connect latency; lets the abandoned attempt's late release land before the joiner re-reads the lease
    if (process.env.CONNECT_DELAY_MS) await sleep(Number(process.env.CONNECT_DELAY_MS));
    note('e2b.connect', { id, state: e2bState.get(id) });
    if (e2bState.get(id) !== 'running') throw goneErr(id);
    return {
        sandboxId: id,
        commands: { run: async (cmd: string, o?: any) => { const r = await execIn(id, cmd, o); if (r.exitCode) { const e: any = new Error(`exit status ${r.exitCode}`); e.name = 'CommandExitError'; e.exitCode = r.exitCode; e.stdout = r.stdout; e.stderr = r.stderr; throw e; } return r; } },
        files: { read: async (p: string) => readIn(id, p), write: async (p: string, c: string) => fs.writeFileSync(path.isAbsolute(p) ? rewrite(p, id) : path.join(sbxDir(id), p), c) },
        setTimeout: async () => {},
    };
};

// ---------- fake provider: real git clone of the fixture ----------
let seq = 0;
export const fakeProvider: any = {
    isAvailable: () => true,
    async createSandboxWithRepo(params: any) {
        const id = `fk${process.pid}x${++seq}${Math.random().toString(36).slice(2, 6)}`;
        note('provider.create.start', { id });
        if (hooks.has('create')) await barrier('create');
        if (process.env.CREATE_DELAY_MS) await sleep(Number(process.env.CREATE_DELAY_MS));
        fs.mkdirSync(path.join(RUN, 'sbx'), { recursive: true });
        // E2B create clones shallow: depth 2 with includeParentCommit, else 1 (e2b-sandbox.service.ts cloneRepository)
        const depth = params?.includeParentCommit ? 2 : 1;
        const r = cp.spawnSync('git', ['clone', '-q', `--depth=${depth}`, '-b', String(params?.branch || 'main'), params.cloneUrl, sbxDir(id)], { encoding: 'utf8' });
        if (r.status !== 0) { note('provider.create.fail', { id, err: r.stderr.slice(0, 200) }); throw new Error('git clone failed: ' + r.stderr.slice(0, 200)); }
        e2bState.set(id, 'running');
        const head = cp.spawnSync('git', ['-C', sbxDir(id), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
        note('provider.create.done', { id, head: head.slice(0, 10), depth });
        return {
            sandboxId: id, type: 'e2b', repoDir: '/home/user/repo', baseBranch: params?.branch, privilegesDropped: true,
            // default (E2B_THROW unset): like runE2BCommand on real E2B, a non-zero exit rejects with CommandExitError
            run: async (cmd: string, o?: any) => { const r = await execIn(id, cmd, o); if (process.env.E2B_THROW !== '0' && r.exitCode) { note('exec.CommandExitError', { id, exit: r.exitCode, cmd: cmd.replace(RUN, '$RUN').slice(0, 120) }); const e: any = new Error(`exit status ${r.exitCode}`); e.name = 'CommandExitError'; e.exitCode = r.exitCode; e.stdout = r.stdout; e.stderr = r.stderr; throw e; } return r; },
            readFile: (p: string) => readIn(id, p),
            writeFile: async (p: string, c: string) => fs.writeFileSync(path.isAbsolute(p) ? rewrite(p, id) : path.join(sbxDir(id), p), c),
            cleanup: async () => {},
            remoteCommands: {},
        };
    },
    async createSandbox() { throw new Error('not used'); },
};

// ---------- wiring ----------
export const PG = { host: 'localhost', port: 57137, username: 'postgres', password: 'qa2626' };
export const MONGO = 'mongodb://localhost:57136';
export const AMQP = 'amqp://qa:qa2626@localhost:57138';
export async function leaseStack(db: string) {
    await mongoose.connect(`${MONGO}/${db}?directConnection=true&replicaSet=rs0`);
    const model: any = mongoose.models[SandboxLeaseModel.name] || mongoose.model(SandboxLeaseModel.name, SandboxLeaseSchema);
    await model.init().catch(() => {});
    const repo = new SandboxLeaseRepository(model);
    const cfg: any = { get: (k: string) => (k === 'API_E2B_KEY' ? 'fake-e2b-key-not-real' : undefined) };
    const mgr = new SandboxLeaseManager(fakeProvider, repo, cfg);
    const lock: any = { acquire: async () => ({ release: async () => {} }) };
    const reaper = new SandboxLeaseReaperService(repo, lock, cfg);
    return { model, repo, mgr, reaper };
}
export async function pgStack(database: string, synchronize = false) {
    const ds = new DataSource({ type: 'postgres', ...PG, database, entities: [WorkflowJobModel, InboxMessageModel, OutboxMessageModel, RepositoryModel, AstNodeModel, AstEdgeModel], synchronize, applicationName: `q2626-${ACTOR}` } as any);
    await ds.initialize();
    return ds;
}
