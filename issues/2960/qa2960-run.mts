// Harness for #2960 / PR #2972. Replays the checkout sequences of the three
// sandbox providers at the merge commit (2d5330c7fe) and the local sequence of
// its first parent, against real git servers, with the PR's real helper module
// (git-object-format.ts copied verbatim from the merge commit).
// Usage: node run.mts <base-url-or-file-root> <scenario-group> [git-binary-wrapper]
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import * as REAL from './git-object-format.ts';

type Fmt = 'sha1' | 'sha256';
type Helper = typeof REAL;
const MUTANT: Helper = { ...REAL, refusedObjectFormat: async () => undefined } as Helper;

const BASE = process.argv[2]; // e.g. http://127.0.0.1:PORT
const GROUP = process.argv[3] || 'all';
const WORK = mkdtempSync(join(tmpdir(), 'qa2960-'));
const HOME = join(WORK, 'home'); mkdirSync(HOME);
const GLOBAL_SHA256 = join(WORK, 'gitconfig-sha256');
writeFileSync(GLOBAL_SHA256, '[init]\n\tdefaultObjectFormat = sha256\n');

interface Opts { global?: string; token?: string; depth?: number; baseBranch?: string; lang?: string; }

function baseEnv(o: Opts): Record<string, string> {
    const e: Record<string, string> = {
        PATH: process.env.PATH!, HOME, GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0',
        GIT_CONFIG_GLOBAL: o.global ?? '/dev/null',
    };
    if (o.lang) { e.LANG = o.lang; e.LANGUAGE = o.lang.split('.')[0]; }
    return e;
}
function authEnv(o: Opts): Record<string, string> {
    return o.token ? { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.extraHeader', GIT_CONFIG_VALUE_0: `Authorization: token ${o.token}` } : {};
}
function run(cmd: string, args: string[], env: Record<string, string>, cwd?: string) {
    const r = spawnSync(cmd, args, { env, cwd, encoding: 'utf8', timeout: 30_000 });
    return { code: r.status ?? -1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}
class ExecError extends Error { stderr: string; stdout: string; exitCode: number; constructor(stderr: string, stdout: string, exitCode: number) { super(`exit ${exitCode}: ${stderr.trim().split('\n').pop()}`); this.stderr = stderr; this.stdout = stdout; this.exitCode = exitCode; } }
function must(r: ReturnType<typeof run>) { if (r.code !== 0) throw new ExecError(r.stderr, r.stdout, r.code); return r; }

function inspect(dir: string, o: Opts) {
    const env = baseEnv(o);
    const fmt = run('git', ['-C', dir, 'rev-parse', '--show-object-format'], env).stdout.trim();
    const head = run('git', ['-C', dir, 'rev-parse', 'HEAD'], env).stdout.trim();
    const count = run('git', ['-C', dir, 'rev-list', '--count', 'HEAD'], env).stdout.trim();
    const base = run('git', ['-C', dir, 'rev-parse', '--verify', '-q', 'refs/remotes/origin/main'], env).stdout.trim();
    const hooks = run('git', ['-C', dir, 'config', 'core.hooksPath'], env).stdout.trim();
    return { fmt, headLen: head.length, depthCount: count, baseRef: base ? base.length : 0, hooks };
}

// ---- first parent (ec669c7d9) local sequence, verbatim order ----
async function beforeLocal(url: string, refspec: string, localRef: string, o: Opts) {
    const dir = mkdtempSync(join(WORK, 'before-'));
    let inits = 0;
    try {
        inits++; must(run('git', ['init', dir], baseEnv(o)));
        must(run('git', ['-C', dir, 'config', 'core.hooksPath', '/dev/null'], baseEnv(o)));
        must(run('git', ['-C', dir, 'fetch', `--depth=${o.depth ?? 1}`, url, `${refspec}:${localRef}`], { ...baseEnv(o), ...authEnv(o) }));
        must(run('git', ['-C', dir, 'checkout', localRef], baseEnv(o)));
        return { ok: true, inits, ...inspect(dir, o) };
    } catch (e: any) {
        return { ok: false, inits, err: lastLine(e) };
    }
}

// ---- merge local sequence (local-sandbox.service.ts createSandboxWithRepo) ----
async function afterLocal(url: string, refspec: string, localRef: string, o: Opts, H: Helper = REAL, checkoutSha?: string) {
    const dir = mkdtempSync(join(WORK, 'local-'));
    let inits = 0; const warns: string[] = [];
    const fetchEnv = { ...baseEnv(o), ...H.GIT_MESSAGES_ENV, ...authEnv(o) };
    const initAndFetch = async (format?: Fmt) => {
        inits++; must(run('git', ['init', ...(format ? H.objectFormatInitArgs(format) : []), dir], baseEnv(o)));
        must(run('git', ['-C', dir, 'config', 'core.hooksPath', '/dev/null'], baseEnv(o)));
        return must(run('git', ['-C', dir, 'fetch', `--depth=${o.depth ?? 1}`, url, `${refspec}:${localRef}`], fetchEnv));
    };
    try {
        const startedIn = H.commitIdObjectFormat(checkoutSha);
        try {
            await initAndFetch(startedIn);
        } catch (error: any) {
            const format = await H.refusedObjectFormat(typeof error?.stderr === 'string' ? error.stderr : '', startedIn,
                async () => must(run('git', ['-C', dir, 'rev-parse', '--show-object-format'], baseEnv(o))).stdout);
            if (!format || format === startedIn) throw error;
            warns.push(`[SANDBOX] Remote uses ${format} objects; checking out again in that format`);
            rmSync(join(dir, '.git'), { recursive: true, force: true });
            await initAndFetch(format);
        }
        must(run('git', ['-C', dir, 'checkout', localRef], baseEnv(o)));
        if (o.baseBranch) must(run('git', ['-C', dir, 'fetch', '--depth=1', url, `refs/heads/${o.baseBranch}:refs/remotes/origin/${o.baseBranch}`], fetchEnv));
        return { ok: true, inits, warns, ...inspect(dir, o) };
    } catch (e: any) {
        rmSync(dir, { recursive: true, force: true }); // outer catch of createSandboxWithRepo
        return { ok: false, inits, warns, err: lastLine(e), tempDirRemoved: !existsSync(dir) };
    }
}

// ---- merge E2B sequence (e2b-sandbox.service.ts cloneRepository) ----
// sandbox.commands.run rejects on non-zero exit (CommandExitError), unless `returns` is set.
async function afterE2B(url: string, refspec: string, localRef: string, o: Opts, H: Helper = REAL, checkoutSha?: string, returns = false) {
    const REPO_DIR = join(mkdtempSync(join(WORK, 'e2b-')), 'repo');
    const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
    let inits = 0; const warns: string[] = [];
    const env = { ...baseEnv(o), ...authEnv(o) };
    const sandboxRun = async (cmd: string) => {
        const r = run('sh', ['-c', cmd], env);
        if (r.code !== 0 && !returns) throw new ExecError(r.stderr, r.stdout, r.code);
        return { ...r, exitCode: r.code };
    };
    const fetchCmd = `LC_ALL=C git fetch --depth=${o.depth ?? 1} ${q(url)} ${q(refspec)}:${q(localRef)}`;
    const attempt = (format?: Fmt, startOver = false) => {
        inits++;
        return sandboxRun([
            ...(startOver ? [`rm -rf ${REPO_DIR}`] : []),
            `git init ${format ? `${H.objectFormatInitArgs(format).join(' ')} ` : ''}${REPO_DIR}`,
            `cd ${REPO_DIR}`, fetchCmd, `git checkout ${q(localRef)}`,
            `git remote add origin ${q(url)}`, `git remote set-url --push origin no-push-allowed`,
        ].join(' && '));
    };
    const cloneAgainIn = (format: Fmt) => { warns.push(`[SANDBOX] Remote uses ${format} objects; checking out again in that format`); return attempt(format, true); };
    try {
        let cloneResult: { stdout?: string; stderr?: string; exitCode: number };
        const startedIn = H.commitIdObjectFormat(checkoutSha);
        let startedOver = false;
        const readClientFormat = async () => (await sandboxRun(`git -C ${REPO_DIR} rev-parse --show-object-format`)).stdout;
        try {
            cloneResult = await attempt(startedIn);
        } catch (error: any) {
            const refused = error instanceof ExecError ? await H.refusedObjectFormat(`${error.stderr}\n${error.stdout}`, startedIn, readClientFormat) : undefined;
            if (!refused || refused === startedIn) throw error;
            startedOver = true;
            cloneResult = await cloneAgainIn(refused);
        }
        const returnedRefusal = !startedOver && cloneResult.exitCode !== 0
            ? await H.refusedObjectFormat(`${cloneResult.stderr}\n${cloneResult.stdout}`, startedIn, readClientFormat) : undefined;
        if (returnedRefusal && returnedRefusal !== startedIn) cloneResult = await cloneAgainIn(returnedRefusal);
        const clone = `Git clone finished: exitCode=${cloneResult.exitCode}`;
        if (cloneResult.exitCode !== 0) return { ok: false, inits, warns, clone, err: lastLine({ stderr: cloneResult.stderr }) };
        return { ok: true, inits, warns, clone, ...inspect(REPO_DIR, o) };
    } catch (e: any) {
        return { ok: false, inits, warns, err: lastLine(e) };
    }
}

// ---- merge runtime sequence (runtime-sandbox.service.ts) ----
async function afterRuntime(url: string, refspec: string, localRef: string, o: Opts, H: Helper = REAL, checkoutSha?: string) {
    const REPO = join(mkdtempSync(join(WORK, 'rt-')), 'repo');
    const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
    let inits = 0;
    const authHeader = o.token ? `Authorization: token ${o.token}` : '';
    const env = { ...baseEnv(o), ...(authHeader ? { GIT_AUTH_HEADER: authHeader } : {}) };
    const sandboxRun = async (cmd: string) => { const r = run('sh', ['-c', cmd], env); return { ...r, exitCode: r.code }; };
    const fetch = authHeader
        ? `LC_ALL=C git -c http.extraHeader="$GIT_AUTH_HEADER" fetch --depth=1 ${q(url)} ${q(refspec)}:${q(localRef)}`
        : `LC_ALL=C git fetch --depth=1 ${q(url)} ${q(refspec)}:${q(localRef)}`;
    const attempt = (format?: Fmt, startOver = false) => {
        inits++;
        return sandboxRun([
            ...(startOver ? [`rm -rf ${REPO}`] : []),
            `git init -q ${format ? `${H.objectFormatInitArgs(format).join(' ')} ` : ''}${REPO}`,
            `cd ${REPO}`, fetch, `git checkout -q ${q(localRef)}`, `git remote add origin ${q(url)}`, 'git remote set-url --push origin no-push-allowed',
        ].join(' && '));
    };
    const startedIn = H.commitIdObjectFormat(checkoutSha);
    let r = await attempt(startedIn);
    const format = r.exitCode !== 0
        ? await H.refusedObjectFormat(`${r.stderr}\n${r.stdout}`, startedIn, async () => (await sandboxRun(`git -C ${REPO} rev-parse --show-object-format`)).stdout)
        : undefined;
    if (format && format !== startedIn) r = await attempt(format, true);
    if (r.exitCode !== 0) return { ok: false, inits, err: lastLine({ stderr: r.stderr }) };
    return { ok: true, inits, ...inspect(REPO, o) };
}

function lastLine(e: any) {
    const s = String(e?.stderr || e?.message || e).trim().split('\n').filter((l) => /fatal|error|could not/i.test(l));
    return (s.length ? s : String(e?.stderr || e?.message || e).trim().split('\n')).slice(-2).join(' | ').slice(0, 220);
}

const rows: any[] = [];
async function rec(id: string, label: string, p: Promise<any>) {
    const r = await p; rows.push({ id, label, ...r }); console.log(JSON.stringify({ id, label, ...r }));
}

const MB = Object.fromEntries(
    (process.env.MERGEBASES || '').split(',').filter(Boolean).map((kv) => kv.split('=')) as [string, string][]);

const servers: Record<string, (f: Fmt) => string> = BASE.startsWith('http')
    ? { v2: (f) => `${BASE}/v2/repo-${f}.git`, v0: (f) => `${BASE}/v0/repo-${f}.git`, file: (f) => `file://${process.env.SRV}/repo-${f}.git` }
    : { file: (f) => `file://${BASE}/repo-${f}.git` };

const PR = 'refs/pull/1/head';
const impls: Record<string, (u: string, o: Opts) => Promise<any>> = {
    before: (u, o) => beforeLocal(u, PR, 'pr-head', o),
    local: (u, o) => afterLocal(u, PR, 'pr-head', o),
    e2b: (u, o) => afterE2B(u, PR, 'pr-head', o),
    e2bReturns: (u, o) => afterE2B(u, PR, 'pr-head', o, REAL, undefined, true),
    runtime: (u, o) => afterRuntime(u, PR, 'pr-head', o),
    mutantLocal: (u, o) => afterLocal(u, PR, 'pr-head', o, MUTANT),
    mutantE2B: (u, o) => afterE2B(u, PR, 'pr-head', o, MUTANT),
};

const want = (g: string) => GROUP === 'all' || GROUP.split(',').includes(g);

if (want('S7')) for (const [s, u] of Object.entries(servers)) for (const f of ['sha256', 'sha1'] as Fmt[]) for (const [n, fn] of Object.entries(impls))
    await rec(f === 'sha256' ? 'S7' : 'S7/S5-sha1', `${s} remote=${f} ${n}`, fn(u(f), {}));

if (want('S8')) for (const [s, u] of Object.entries(servers)) for (const f of ['sha1', 'sha256'] as Fmt[]) for (const n of ['before', 'local', 'e2b', 'runtime', 'mutantLocal'])
    await rec('S8', `${s} client-default=sha256 remote=${f} ${n}`, impls[n](u(f), { global: GLOBAL_SHA256 }));

if (want('S13')) for (const [s, u] of Object.entries(servers)) {
    for (const f of ['sha256', 'sha1'] as Fmt[]) {
        const mb = MB[f];
        await rec('S13', `${s} remote=${f} cli mergebase(${mb.length}hex) before`, beforeLocal(u(f), mb, 'cli-base', {}));
        await rec('S13', `${s} remote=${f} cli mergebase(${mb.length}hex) local`, afterLocal(u(f), mb, 'cli-base', {}, REAL, mb));
        await rec('S13', `${s} remote=${f} cli mergebase(${mb.length}hex) e2b`, afterE2B(u(f), mb, 'cli-base', {}, REAL, mb));
        await rec('S13', `${s} remote=${f} cli mergebase(${mb.length}hex) runtime`, afterRuntime(u(f), mb, 'cli-base', {}, REAL, mb));
        // what the start-in-sha256 shortcut avoids: same fetch without the hint
        await rec('S13', `${s} remote=${f} cli mergebase(${mb.length}hex) local WITHOUT commitIdObjectFormat hint`, afterLocal(u(f), mb, 'cli-base', {}, REAL, undefined));
    }
}

if (want('S14')) for (const [s, u] of Object.entries(servers)) for (const f of ['sha256', 'sha1'] as Fmt[]) {
    await rec('S14', `${s} remote=${f} local depth=2 + base main`, afterLocal(u(f), PR, 'pr-head', { depth: 2, baseBranch: 'main' }));
    await rec('S14', `${s} remote=${f} e2b depth=2`, afterE2B(u(f), PR, 'pr-head', { depth: 2 }));
}

if (want('S11') && BASE.startsWith('http')) {
    for (const f of ['sha256', 'sha1'] as Fmt[]) {
        for (const n of ['local', 'e2b', 'runtime']) {
            await rec('S11', `auth remote=${f} wrong token ${n}`, impls[n](`${BASE}/auth/repo-${f}.git`, { token: 'bad' }));
            await rec('S11', `auth remote=${f} right token ${n}`, impls[n](`${BASE}/auth/repo-${f}.git`, { token: 'good' }));
        }
        await rec('S11', `v2 remote=${f} missing ref refs/pull/999/head local`, afterLocal(`${BASE}/v2/repo-${f}.git`, 'refs/pull/999/head', 'pr-head', {}));
        await rec('S11', `v2 remote=${f} missing ref refs/pull/999/head e2b`, afterE2B(`${BASE}/v2/repo-${f}.git`, 'refs/pull/999/head', 'pr-head', {}));
        await rec('S11', `v2 remote=${f} missing ref refs/pull/999/head runtime`, afterRuntime(`${BASE}/v2/repo-${f}.git`, 'refs/pull/999/head', 'pr-head', {}));
    }
    for (const n of ['local', 'e2b', 'runtime'])
        await rec('S11', `closed port ${n}`, impls[n]('http://127.0.0.1:1/v2/repo-sha256.git', {}));
}

if (want('S12') && BASE.startsWith('http')) {
    for (const n of ['local', 'e2b', 'runtime']) {
        await fetch(`${BASE}/reset`);
        await rec('S12', `flaky (2nd info/refs = 401) remote=sha256 ${n}`, impls[n](`${BASE}/flaky/repo-sha256.git`, {}));
        rows[rows.length - 1].serverLog = await (await fetch(`${BASE}/log`)).json();
        console.log('  server log:', JSON.stringify(rows[rows.length - 1].serverLog));
    }
}

if (want('S9')) {
    const NO_PIN: Helper = { ...REAL, GIT_MESSAGES_ENV: {} } as unknown as Helper;
    const de = 'de_DE.UTF-8';
    for (const [s, u] of Object.entries(servers)) for (const f of ['sha256'] as Fmt[]) {
        await rec('S9', `${s} remote=${f} LANG=${de} before`, beforeLocal(u(f), PR, 'pr-head', { lang: de }));
        await rec('S9', `${s} remote=${f} LANG=${de} local`, afterLocal(u(f), PR, 'pr-head', { lang: de }));
        await rec('S9', `${s} remote=${f} LANG=${de} local, mutant without LC_ALL=C`, afterLocal(u(f), PR, 'pr-head', { lang: de }, NO_PIN));
        await rec('S9', `${s} remote=${f} LANG=${de} e2b`, afterE2B(u(f), PR, 'pr-head', { lang: de }));
        await rec('S9', `${s} remote=${f} LANG=${de} runtime`, afterRuntime(u(f), PR, 'pr-head', { lang: de }));
    }
}

if (want('helper')) {
    const cases: [string, string, Fmt | undefined][] = [
        ['v2 sha1->sha256', 'fatal: mismatched algorithms: client sha1; server sha256', undefined],
        ['v2 sha256->sha1', 'fatal: mismatched algorithms: client sha256; server sha1', undefined],
        ['v2 CRLF', 'fatal: mismatched algorithms: client sha1; server sha256\r', undefined],
        ['same format named', 'fatal: mismatched algorithms: client sha1; server sha1', undefined],
        ['relayed by remote', 'remote: fatal: mismatched algorithms: client sha1; server sha256', undefined],
        ['indented', '  fatal: mismatched algorithms: client sha1; server sha256', undefined],
        ['unknown algo', 'fatal: mismatched algorithms: client sha1; server blake3', undefined],
        ['v0, default client', "fatal: Server does not support this repository's object format", undefined],
        ['v0, started sha256', "fatal: Server does not support this repository's object format", 'sha256'],
        ['v0 relayed', "remote: fatal: Server does not support this repository's object format", undefined],
        ['german (no LC_ALL)', 'fatal: Algorithmen stimmen nicht überein: Client sha1; Server sha256', undefined],
        ['401', "fatal: Authentication failed for 'https://x/'", undefined],
        ['missing ref', "fatal: couldn't find remote ref refs/pull/999/head", undefined],
        ['empty', '', undefined],
    ];
    for (const [label, out, started] of cases) {
        let asked = 0;
        const res = await REAL.refusedObjectFormat(out, started, async () => { asked++; return 'sha1\n'; });
        rows.push({ id: 'S11/helper', label, out, started, res, readClientAsked: asked });
        console.log(JSON.stringify({ id: 'S11/helper', label, started, res: res ?? null, readClientAsked: asked }));
    }
    for (const id of ['a'.repeat(64), 'A'.repeat(64), 'a'.repeat(40), 'g'.repeat(64), 'a'.repeat(63), undefined])
        console.log(JSON.stringify({ id: 'S13/helper', label: `commitIdObjectFormat(${id ? id.length + 'chars' : id})`, res: REAL.commitIdObjectFormat(id as any) ?? null }));
}

writeFileSync(join(process.env.OUT || WORK, `rows-${GROUP.replace(/,/g, '_')}.json`), JSON.stringify(rows, null, 1));
rmSync(WORK, { recursive: true, force: true });
