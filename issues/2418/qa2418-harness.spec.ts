/* QA #2418 harness: real SandboxLeaseManager + SandboxLeaseRepository (real Mongo)
 * + provider picked by selectSandboxProvider (no SANDBOX_PROVIDER, no API_E2B_KEY
 * => LocalSandboxService), real git clones of the GitLab test repository.
 * Run at the merge and at the first parent (production files swapped). */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import mongoose from 'mongoose';
import { createHash } from 'crypto';

import { SandboxLeaseManager } from '@libs/sandbox/infrastructure/services/sandbox-lease-manager.service';
import { SandboxLeaseRepository } from '@libs/sandbox/infrastructure/repositories/sandbox-lease.repository';
import {
    SandboxLeaseModel,
    SandboxLeaseSchema,
} from '@libs/sandbox/infrastructure/repositories/schemas/sandbox-lease.model';
import { SandboxLeaseReaperService } from '@libs/sandbox/infrastructure/services/sandbox-lease-reaper.service';
import { selectSandboxProvider } from '@libs/sandbox/modules/select-sandbox-provider';

const MODE = process.env.QA_MODE || 'merge';
const OUT = process.env.QA_OUT as string;
const TOKEN = process.env.QA_GL_TOKEN as string;
const ORG = '2418aaaa-0000-4000-8000-000000002418';
const BRANCH = 'qa-2418-attendance-status';
const MAIN_SHA = '2fd0630f716b0eb5bbaa4868b2b87ddb43ebc3c6';
const MAIN_PARENT_SHA = '6e0eaf9f837f044ae147b1d7437cd32afcb9dbe2';
const FILE = 'src/attendance/attendance-summary.ts';

const report: Record<string, any> = { mode: MODE, scenarios: {} };
const logs: any[] = [];
const T0 = Date.now();
const ms = () => Date.now() - T0;

function capture(obj: any, who: string) {
    const l = obj.logger;
    for (const level of ['log', 'warn', 'error']) {
        l[level] = (e: any) =>
            logs.push({
                ms: ms(),
                who,
                level,
                message: String(e?.message ?? e).replaceAll(os.tmpdir(), '$TMPDIR'),
            });
    }
}

const prParams = (over: any = {}) => ({
    cloneUrl: 'https://gitlab.com/sartorijr/claude-athena.git',
    authToken: TOKEN,
    authUsername: 'oauth2',
    branch: BRANCH,
    baseBranch: 'main',
    prNumber: 81,
    platform: 'GITLAB' as any,
    sandboxMetadata: { stage: 'review' },
    ...over,
});
const cliParams = (checkoutSha: string, unifiedDiff?: string) => ({
    cloneUrl: 'https://gitlab.com/sartorijr/claude-athena.git',
    authToken: TOKEN,
    authUsername: 'oauth2',
    branch: 'qa-2418-cli',
    baseBranch: 'main',
    platform: 'GITLAB' as any,
    checkoutSha,
    unifiedDiff,
    sandboxMetadata: { stage: 'review' },
});
const D1 = `diff --git a/qa2418-cli.txt b/qa2418-cli.txt
new file mode 100644
--- /dev/null
+++ b/qa2418-cli.txt
@@ -0,0 +1 @@
+QA2418 DIFF ONE
`;
const D2 = D1.replace('DIFF ONE', 'DIFF TWO');

let model: mongoose.Model<any>;
let repo: SandboxLeaseRepository;
let mgr: SandboxLeaseManager;
let reaper: SandboxLeaseReaperService;
let provider: any;

const sandboxDirs = () =>
    fs
        .readdirSync(os.tmpdir())
        .filter((d) => d.startsWith('kodus-sandbox-'))
        .sort();
const docs = async () =>
    (await model.find({}).lean()).map((d: any) => ({
        _id: d._id.replace(ORG, '<org>'),
        state: d.state,
        leaseCount: d.leaseCount,
        sandboxId: d.sandboxId ? path.basename(d.sandboxId) : undefined,
        checkoutSha: d.checkoutSha?.slice(0, 10),
        diffDigest: d.diffDigest?.slice(0, 12),
        killAt: d.killAt,
        cleanupStatus: d.cleanupStatus,
        baseBranch: d.baseBranch,
    }));
async function snap(sc: string, label: string) {
    const s = { ms: ms(), label, dirs: sandboxDirs(), docs: await docs() };
    (report.scenarios[sc] ??= { steps: [] }).steps.push(s);
    return s;
}
const short = (r: any) => ({
    type: r.sandbox.type,
    sandboxId: r.sandbox.sandboxId ? path.basename(r.sandbox.sandboxId) : r.sandbox.sandboxId,
    leaseSandboxId: r.sandboxId ? path.basename(r.sandboxId) : r.sandboxId,
    wasCreated: r.wasCreated,
    baseBranch: r.sandbox.baseBranch,
});
async function probe(sb: any) {
    const out: any = {};
    const head = await sb.run('git rev-parse HEAD');
    out.head = head.exitCode === 0 ? head.stdout.trim() : `exit=${head.exitCode}`;
    const show = await sb.run('git show --stat --format=%s HEAD');
    out.show = show.exitCode === 0 ? show.stdout.trim().split('\n').slice(0, 4) : `exit=${show.exitCode}`;
    try {
        const f = await sb.readFile(FILE);
        out.readFile = f.includes('attendanceStatus') ? 'has attendanceStatus' : `no attendanceStatus (${f.length} chars)`;
    } catch (e: any) {
        out.readFile = `ERROR ${e.message}`;
    }
    try {
        const r = await sb.remoteCommands.read(FILE, 1, 60);
        out.toolRead = String(r).includes('attendanceStatus') ? 'has attendanceStatus' : String(r).slice(0, 120);
    } catch (e: any) {
        out.toolRead = `ERROR ${e.message}`;
    }
    try {
        const readme = await sb.readFile('qa2418-cli.txt');
        out.readmeMarker = (readme.match(/QA2418 DIFF \w+/) || ['none'])[0];
    } catch (e: any) {
        out.readmeMarker = `ERROR ${e.message}`;
    }
    return out;
}
async function rel(leaseId: string) {
    await mgr.release(leaseId);
    // a release right after a command finishes in the background (1 s quiet window); wait for it
    await Promise.all([...((mgr as any).backgroundReleases as Set<Promise<void>>)]);
}
const mark = (sc: string, label: string, v: any) =>
    (report.scenarios[sc] ??= { steps: [] }).steps.push({ ms: ms(), label, ...v });

jest.setTimeout(20 * 60 * 1000);

beforeAll(async () => {
    delete process.env.API_E2B_KEY;
    delete process.env.SANDBOX_PROVIDER;
    await mongoose.connect('mongodb://127.0.0.1:27418/qa2418_' + MODE);
    model = mongoose.model(SandboxLeaseModel.name, SandboxLeaseSchema);
    await model.deleteMany({});
    repo = new SandboxLeaseRepository(model as any);
    const config: any = { get: (k: string) => process.env[k] };
    provider = selectSandboxProvider(config);
    report.provider = provider.constructor.name;
    mgr = new SandboxLeaseManager(provider, repo, config);
    capture(mgr, 'SandboxLeaseManager');
    capture(provider, provider.constructor.name);
    reaper = new SandboxLeaseReaperService(
        repo,
        { acquire: async () => ({ release: async () => {} }) } as any,
        config,
    );
    capture(reaper, 'Reaper');
    report.dirsAtStart = sandboxDirs();
});

afterAll(async () => {
    report.logs = logs;
    report.dirsAtEnd = sandboxDirs();
    report.docsAtEnd = await docs();
    fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
    await mongoose.disconnect();
});

test('H1+H2 review creator, conversation joiner, joiner releases first', async () => {
    const sc = 'H1H2';
    const key = `${ORG}:h1:81`;
    const review = await mgr.acquire(key, 'review', undefined, prParams());
    mark(sc, 'review acquired', short(review));
    await snap(sc, 'after review acquire');
    const conv = await mgr.acquire(key, 'conversation', 5 * 60 * 1000, prParams({ baseBranch: 'main', sandboxMetadata: { stage: 'conversation' } }));
    mark(sc, 'conversation acquired', short(conv));
    mark(sc, 'conversation probe', await probe(conv.sandbox));
    await snap(sc, 'both holding');
    await rel(conv.leaseId);
    await snap(sc, 'after conversation release');
    mark(sc, 'review probe after conversation release', await probe(review.sandbox));
    await rel(review.leaseId);
    await snap(sc, 'after review release');
});

test('H3 conversation creator, review joiner, creator releases first', async () => {
    const sc = 'H3';
    const key = `${ORG}:h3:81`;
    const conv = await mgr.acquire(key, 'conversation', 5 * 60 * 1000, prParams({ sandboxMetadata: { stage: 'conversation' } }));
    mark(sc, 'conversation acquired', short(conv));
    const review = await mgr.acquire(key, 'review', undefined, prParams());
    mark(sc, 'review acquired', short(review));
    await snap(sc, 'both holding');
    // the conversation use case releases through leaseManager.release(leaseId)
    await rel(conv.leaseId);
    await snap(sc, 'after conversation (creator) release');
    mark(sc, 'review probe after creator release', await probe(review.sandbox));
    await review.sandbox.cleanup(); // review path: cleanup -> release(leaseId)
    await Promise.all([...((mgr as any).backgroundReleases as Set<Promise<void>>)]);
    await snap(sc, 'after review release via sandbox.cleanup');
});

test('H4 two overlapping reviews on the same head', async () => {
    const sc = 'H4';
    const key = `${ORG}:h4:81`;
    const r1 = await mgr.acquire(key, 'review', undefined, prParams());
    const r2 = await mgr.acquire(key, 'review', undefined, prParams());
    mark(sc, 'review 1', short(r1));
    mark(sc, 'review 2', short(r2));
    mark(sc, 'review 2 probe', await probe(r2.sandbox));
    await snap(sc, 'both holding');
    await rel(r1.leaseId);
    await rel(r2.leaseId);
    await snap(sc, 'after both released');
});

test('H5 CLI key: commit/diff gate', async () => {
    const sc = 'H5';
    const cases: Array<[string, string, string | undefined]> = [
        ['a same sha + same diff', MAIN_SHA, D1],
        ['b same sha + other diff', MAIN_SHA, D2],
        ['c other sha + same diff', MAIN_PARENT_SHA, D1],
        ['d same sha + no diff', MAIN_SHA, undefined],
    ];
    for (const [label, sha, diff] of cases) {
        const key = `${ORG}:h5${label[0]}:cli:qa-2418-cli`;
        const creator = await mgr.acquire(key, 'review', undefined, cliParams(MAIN_SHA, D1));
        mark(sc, `${label}: creator`, { ...short(creator), probe: await probe(creator.sandbox) });
        const joiner = await mgr.acquire(key, 'review', undefined, cliParams(sha, diff));
        mark(sc, `${label}: joiner`, { ...short(joiner), probe: await probe(joiner.sandbox) });
        await snap(sc, `${label}: both holding`);
        mark(sc, `${label}: creator probe while joiner holds`, await probe(creator.sandbox));
        await rel(creator.leaseId);
        await snap(sc, `${label}: after creator release`);
        mark(sc, `${label}: joiner probe after creator release`, await probe(joiner.sandbox));
        await rel(joiner.leaseId);
        await snap(sc, `${label}: after joiner release`);
    }
    // stand-in for elapsed time: every pending killAt is moved into the past, then one idle-kill tick runs
    await snap(sc, 'before idle-kill tick');
    await model.updateMany({ killAt: { $ne: null } }, { $set: { killAt: new Date(Date.now() - 1000) } });
    await reaper.killIdleSandboxes();
    await snap(sc, 'after killAt moved to the past + one idle-kill tick');
});

test('H6 lease written by the previous version (no checkoutSha)', async () => {
    const sc = 'H6';
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kodus-sandbox-'));
    fs.writeFileSync(path.join(dir, 'MARKER.txt'), 'old-version checkout');
    for (const [label, key, params] of [
        ['a conversation', `${ORG}:h6a:81`, prParams({ sandboxMetadata: { stage: 'conversation' } })],
        ['b cli review with checkoutSha', `${ORG}:h6b:cli:qa-2418-cli`, cliParams(MAIN_SHA)],
    ] as const) {
        await model.create({
            _id: key,
            state: 'READY',
            leaseCount: 1,
            sandboxId: dir,
            baseBranch: 'main',
            privilegesDropped: false,
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 30 * 60 * 1000),
            organizationId: ORG,
        });
        const r = await mgr.acquire(key, label.startsWith('a') ? 'conversation' : 'review', undefined, params as any);
        let marker = 'n/a';
        try {
            marker = await r.sandbox.readFile('MARKER.txt');
        } catch (e: any) {
            marker = `ERROR ${e.message}`;
        }
        mark(sc, label, { ...short(r), marker });
        await snap(sc, `${label}: holding`);
        await rel(r.leaseId);
        await snap(sc, `${label}: released`);
        await model.deleteMany({ _id: key });
    }
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
});

test('H7 lease points at a directory that is not on this worker', async () => {
    const sc = 'H7';
    const key = `${ORG}:h7:81`;
    const dir = path.join(os.tmpdir(), 'kodus-sandbox-missing2418');
    await model.create({
        _id: key, state: 'READY', leaseCount: 1, sandboxId: dir, baseBranch: 'main',
        createdAt: new Date(), expiresAt: new Date(Date.now() + 30 * 60 * 1000), organizationId: ORG,
    });
    let r: any;
    try {
        r = await mgr.acquire(key, 'conversation', 5 * 60 * 1000, prParams({ sandboxMetadata: { stage: 'conversation' } }));
        mark(sc, 'conversation', { ...short(r), threw: false });
    } catch (e: any) {
        mark(sc, 'conversation', { threw: true, error: e.message });
    }
    await snap(sc, 'after acquire');
    if (r) await rel(r.leaseId);
    await model.deleteMany({ _id: key });
});

test('H8 reconnectSandbox path guard', async () => {
    const sc = 'H8';
    if (typeof provider.reconnectSandbox !== 'function') {
        mark(sc, 'provider has no reconnectSandbox', {});
        return;
    }
    const link = path.join(os.tmpdir(), 'kodus-sandbox-link2418');
    const file = path.join(os.tmpdir(), 'kodus-sandbox-f2418');
    const real = fs.mkdtempSync(path.join(os.tmpdir(), 'kodus-sandbox-'));
    try { fs.unlinkSync(link); } catch {}
    fs.symlinkSync('/etc', link);
    fs.writeFileSync(file, 'x');
    const inputs: Record<string, string> = {
        '/etc': '/etc',
        '$TMPDIR/../etc': path.join(os.tmpdir(), '..', 'etc'),
        '$TMPDIR/kodus-sandbox-x/../../etc': os.tmpdir() + '/kodus-sandbox-x/../../etc',
        'symlink kodus-sandbox-link2418 -> /etc': link,
        'regular file kodus-sandbox-f2418': file,
        '$TMPDIR (root itself)': os.tmpdir(),
        '$TMPDIR/sub/kodus-sandbox-y (nested)': path.join(os.tmpdir(), 'sub', 'kodus-sandbox-y'),
        'control: real kodus-sandbox dir': real,
    };
    for (const [label, p] of Object.entries(inputs)) {
        const r = await provider.reconnectSandbox(p);
        let pwd: string | undefined;
        if (r) pwd = (await r.run('pwd')).stdout.trim().replaceAll(os.tmpdir(), '$TMPDIR').replace(/^\/private/, '');
        mark(sc, label, { result: r ? `instance type=${r.type}` : 'null', pwd });
    }
    fs.unlinkSync(link);
    fs.unlinkSync(file);
    fs.rmSync(real, { recursive: true, force: true });
});

test('H9 release vs join race (30 loops)', async () => {
    const sc = 'H9';
    const outcomes: any[] = [];
    const key = `${ORG}:h9:81`;
    // one real clone, reused as a template, so the loops do not hit GitLab 30 times
    for (let i = 0; i < 30; i++) {
        const holder = await mgr.acquire(key, 'review', undefined, prParams());
        const holderDir = holder.sandbox.sandboxId;
        const skew = Math.floor(Math.random() * 21);
        const joinP = (async () => {
            await new Promise((r) => setTimeout(r, skew));
            return mgr.acquire(key, 'conversation', 5 * 60 * 1000, prParams({ sandboxMetadata: { stage: 'conversation' } }));
        })();
        const [, joiner] = await Promise.all([mgr.release(holder.leaseId), joinP]);
        let read = 'ok';
        try {
            const f = await joiner.sandbox.readFile(FILE);
            if (!f.includes('attendanceStatus')) read = 'wrong content';
        } catch (e: any) {
            read = `ERROR ${e.message}`;
        }
        const sameDir = joiner.sandbox.sandboxId === holderDir;
        outcomes.push({
            i, skew, type: joiner.sandbox.type, wasCreated: joiner.wasCreated, sameDirAsHolder: sameDir,
            dirExists: joiner.sandbox.sandboxId ? fs.existsSync(joiner.sandbox.sandboxId) : false, read,
        });
        await rel(joiner.leaseId);
    }
    report.scenarios[sc] = { outcomes, steps: [] };
    await snap(sc, 'after 30 loops');
});

test('H10 joiner after a follow-up push reads the creator head', async () => {
    const sc = 'H10';
    if (!process.env.QA_H10) {
        mark(sc, 'skipped (QA_H10 not set)', {});
        return;
    }
    const key = `${ORG}:h10:81`;
    const creator = await mgr.acquire(key, 'review', undefined, prParams());
    mark(sc, 'creator', { ...short(creator), head: (await creator.sandbox.run('git rev-parse HEAD')).stdout.trim() });
    // signal the wrapper to push H2, then wait for it
    fs.writeFileSync(process.env.QA_H10 + '.ready', '1');
    for (let i = 0; i < 600 && !fs.existsSync(process.env.QA_H10 + '.pushed'); i++) await new Promise((r) => setTimeout(r, 1000));
    const pushed = fs.readFileSync(process.env.QA_H10 + '.pushed', 'utf8').trim();
    const conv = await mgr.acquire(key, 'conversation', 5 * 60 * 1000, prParams({ sandboxMetadata: { stage: 'conversation' } }));
    const r2 = await mgr.acquire(key, 'review', undefined, prParams());
    mark(sc, 'after push', {
        pushedHead: pushed,
        conversation: { ...short(conv), head: (await conv.sandbox.run('git rev-parse HEAD')).stdout.trim() },
        review2: { ...short(r2), head: (await r2.sandbox.run('git rev-parse HEAD')).stdout.trim() },
    });
    await rel(conv.leaseId);
    await rel(r2.leaseId);
    await rel(creator.leaseId);
    const fresh = await mgr.acquire(key, 'review', undefined, prParams());
    mark(sc, 'fresh acquire after all released', { ...short(fresh), head: (await fresh.sandbox.run('git rev-parse HEAD')).stdout.trim() });
    await rel(fresh.leaseId);
    await snap(sc, 'end');
});
