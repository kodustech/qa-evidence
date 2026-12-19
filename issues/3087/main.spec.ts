import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { LocalSandboxService } from '../../../../sandbox/infrastructure/providers/local-sandbox.service';
import { buildRepoLookup, type RepoLookup } from './repo-lookup';
import * as RL from './repo-lookup';
import { retrieveForShard } from './rule-context.retriever';
import { checkClaims } from './claim-checker';

const TREE = process.env.QA_TREE!;
const MEDUSA = '/tmp/q3087/medusa';
const OUT = process.env.QA_OUT!;
jest.setTimeout(600000);
const res: any = { tree: TREE };
afterAll(() => fs.writeFileSync(OUT, JSON.stringify(res, null, 1)));

const warns: any[] = [];
const logger = { warn: (e: any) => warns.push({ message: String(e.message).slice(0, 400), metadata: e.metadata }) } as any;
const rcFor = (dir: string) => (new LocalSandboxService({} as any) as any).buildRemoteCommands(dir);
const lookupFor = (dir: string) => buildRepoLookup({ type: 'local', remoteCommands: rcFor(dir) } as any, logger);
const rgCount = () => {
    try { return execFileSync('pgrep', ['-x', 'rg']).toString().trim().split('\n').filter(Boolean).length; } catch { return 0; }
};

const pr = JSON.parse(fs.readFileSync('/tmp/q3087/pr15810-file.json', 'utf8'));
const rule = (need: string, uuid: string) => ({
    uuid, title: 'No console.* in app code', rule: 'No console.* in application code; use the logger.',
    contextNeed: { need, sourceHash: 'h', source: 'compiler', inferredAt: new Date(0) },
}) as any;

it('H2 + H7 retrieveForShard on the issue repro file (symbol-references)', async () => {
    warns.length = 0;
    const lookup = lookupFor(MEDUSA);
    const rgBefore = rgCount();
    const rss0 = process.memoryUsage().rss;
    const t0 = Date.now();
    const ctx: any = await retrieveForShard({
        file: { filename: pr.filename, status: pr.status, patch: pr.patch } as any,
        rules: [rule('symbol-references', 'r-sym'), rule('diff-only', 'r-diff')],
        lookup,
        logger,
    });
    const ms = Date.now() - t0;
    await new Promise((r) => setTimeout(r, 500));
    res.H2 = {
        ms, rssDeltaMB: +((process.memoryUsage().rss - rss0) / 1048576).toFixed(1), rgBefore, rgAfter: rgCount(),
        unmet: (ctx.unmet ?? []).map((r: any) => r.uuid), unmetCauses: ctx.unmetCauses, noSymbolToSearch: ctx.noSymbolToSearch,
        slices: ctx.slices.map((s: any) => ({ kind: s.kind, label: s.label, len: s.content.length, truncated: s.truncated, head: s.content.slice(0, 120), tail: s.content.slice(-80) })),
        totalChars: ctx.slices.reduce((a: number, s: any) => a + s.content.length, 0),
        stats: { ...lookup.stats }, warns: [...warns],
    };
});

// ---- H3: claim checks ----
const realGrep = (pattern: string) => execFileSync('rg', ['--no-heading', '-n', '--no-follow', '-e', pattern, '--', '.'], { cwd: MEDUSA, maxBuffer: 1 << 30 }).toString();
function stubOver(base: RepoLookup, grep: (p: string, path?: string, glob?: string) => Promise<string>): RepoLookup {
    return { get available() { return true; }, get unavailableReason() { return ''; }, stats: base.stats,
        grep, read: (p: string, s: number, e: number) => base.read(p, s, e), exists: (p: string) => base.exists(p), probe: async () => {} } as any;
}
async function run(label: string, violations: any[], lookup: RepoLookup) {
    warns.length = 0;
    try {
        const r = await checkClaims({ violations, changedFiles: [], lookup, logger, timeoutMs: 60000 });
        res[label] = { kept: r.kept.length, dropped: r.dropped.map((d) => d.reason.slice(0, 300)), warns: warns.map((w) => w.message) };
    } catch (e: any) {
        res[label] = { threw: String(e?.message ?? e).slice(0, 300) };
    }
}

it('H3 claim checks', async () => {
    const base = lookupFor(MEDUSA);
    // (b) real local lookup on medusa: unused claims on names used elsewhere
    const file = 'packages/core/js-sdk/src/admin/product-option.ts';
    const lines = fs.readFileSync(path.join(MEDUSA, file), 'utf8').split('\n');
    const retrieveLine = lines.findIndex((l) => /async retrieve\(/.test(l)) + 1;
    const classLine = lines.findIndex((l) => /export class ProductOption/.test(l)) + 1;
    res.H3_lines = { retrieveLine, classLine };
    await run('H3b_real_unused_retrieve', [{ ruleUuid: 'r1', relevantFile: file, relevantLinesStart: retrieveLine, relevantLinesEnd: retrieveLine, suggestionContent: 'x', claimKind: 'unused', claimSymbol: 'retrieve' }], base);
    await run('H3b_real_unused_ProductOption', [{ ruleUuid: 'r1', relevantFile: file, relevantLinesStart: classLine, relevantLinesEnd: classLine, suggestionContent: 'x', claimKind: 'unused', claimSymbol: 'ProductOption' }], base);
    await run('H3c_real_duplicate_ProductOption', [{ ruleUuid: 'r1', relevantFile: file, relevantLinesStart: classLine, relevantLinesEnd: classLine, suggestionContent: 'x', claimKind: 'duplicate', claimSymbol: 'ProductOption' }], base);

    // Runtime-sandbox-shaped answers (complete lines + marker), cut from the REAL medusa grep.
    const full = realGrep('ProductOption').split('\n').filter(Boolean);
    // (a) unused, non-import: the prefix holds only the finding's own line.
    const own = `./${file}:${classLine}:${lines[classLine - 1]}`;
    await run('H3a_cap_unused_only_own_line', [{ ruleUuid: 'r1', relevantFile: file, relevantLinesStart: classLine, relevantLinesEnd: classLine, suggestionContent: 'x', claimKind: 'unused', claimSymbol: 'ProductOption' }],
        stubOver(base, async () => `${own}\n\n[output truncated]`));
    // (c) duplicate: the prefix holds only the finding's own definition.
    await run('H3c_cap_duplicate_only_own_line', [{ ruleUuid: 'r1', relevantFile: file, relevantLinesStart: classLine, relevantLinesEnd: classLine, suggestionContent: 'x', claimKind: 'duplicate', claimSymbol: 'ProductOption' }],
        stubOver(base, async () => `${own}\n\n[output truncated]`));
    // (d) import claim: a TS file that imports ProductOption and uses it later; the real
    // grep is cut right after that file's import line (the boundary file of a capped answer).
    const byFile = new Map<string, string[]>();
    for (const l of full) { const m = /^\.\/(.+?):(\d+):/.exec(l); if (m) byFile.set(m[1], [...(byFile.get(m[1]) ?? []), l]); }
    let pick: any;
    for (const [f, ls] of byFile) {
        if (!/\.ts$/.test(f) || /\.d\.ts$/.test(f)) continue;
        const imp = ls.findIndex((l) => /:\d+:\s*import .*\bProductOption\b.*from/.test(l));
        if (imp === 0 && ls.length >= 2 && !/^import/.test(ls[1].split(':').slice(2).join(':').trim())) { pick = { f, ls }; break; }
    }
    res.H3d_pick = pick ? { file: pick.f, lines: pick.ls.slice(0, 3).map((l: string) => l.slice(0, 140)) } : null;
    if (pick) {
        const idx = full.indexOf(pick.ls[0]);
        const cut = full.slice(0, idx + 1).join('\n') + '\n\n[output truncated]';
        const impLine = Number(/:(\d+):/.exec(pick.ls[0])![1]);
        const v = [{ ruleUuid: 'r1', relevantFile: pick.f, relevantLinesStart: impLine, relevantLinesEnd: impLine, suggestionContent: 'x', claimKind: 'unused', claimSymbol: 'ProductOption' }];
        await run('H3d_cap_import_cut_after_import', v, stubOver(base, async (p, pth, glob) => (glob ? base.grep(p, pth, glob) : cut)));
        await run('H3d_control_full_answer', v, stubOver(base, async (p, pth, glob) => (glob ? base.grep(p, pth, glob) : full.join('\n'))));
    }

    // H5(c): E2B-shaped answers unchanged
    const v1 = [{ ruleUuid: 'r1', relevantFile: 'src/a.ts', relevantLinesStart: 3, relevantLinesEnd: 3, suggestionContent: 'x', claimKind: 'unused', claimSymbol: 'fooBar' }];
    await run('H5c_no_matches', v1, stubOver(base, async () => 'No matches found.'));
    await run('H5c_error', v1, stubOver(base, async () => 'Error: rg exited 2'));
    await run('H5c_plain_only_own', v1, stubOver(base, async () => 'src/a.ts:3:export function fooBar() {}'));
});

it('H4 + H5 boundaries on the local grep', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa3087-'));
    try {
        fs.writeFileSync(path.join(dir, 'bundle.min.js'), 'var x=1;' + 'retrieveAll(a);'.repeat(Math.ceil((6 * 1024 * 1024) / 15)));
        fs.mkdirSync(path.join(dir, 'src'));
        fs.writeFileSync(path.join(dir, 'src/notes.md'), 'line one\n[output truncated]\n');
        fs.writeFileSync(path.join(dir, 'src/a.ts'), 'export function retrieveAll(a) { return a; }\n');
        const rc = rcFor(dir);
        const t = (s: string) => (RL as any).grepWasTruncated ? (RL as any).grepWasTruncated(s) : 'n/a';
        try {
            const out: string = await rc.grep('retrieveAll', '.');
            const ls = out.split('\n');
            res.H4 = { bytes: Buffer.byteLength(out), lines: ls.length, heads: ls.map((l) => l.slice(0, 60) + (l.length > 60 ? `...(${l.length} chars)` : '')), truncatedFlag: t(out) };
            warns.length = 0;
            const r = await checkClaims({ violations: [{ ruleUuid: 'r1', relevantFile: 'src/a.ts', relevantLinesStart: 1, relevantLinesEnd: 1, suggestionContent: 'x', claimKind: 'unused', claimSymbol: 'retrieveAll' } as any], changedFiles: [], lookup: buildRepoLookup({ type: 'local', remoteCommands: rc } as any, logger), logger, timeoutMs: 60000 });
            res.H4_claim = { kept: r.kept.length, dropped: r.dropped.map((d) => d.reason.slice(0, 200)) };
        } catch (e: any) { res.H4 = { threw: e.code ?? String(e.message).slice(0, 200) }; }
        const o2: string = await rc.grep('output truncated', '.');
        res.H5b = { out: o2, truncatedFlag: t(o2) };
        res.H5a = { dbl: t('a:1:x\n\n[output truncated]'), crlf: t('a:1:x\r\n[output truncated]\r\n'), trailingWs: t('a:1:x\n[output truncated]  \n'), none: t('a:1:x'), empty: t(''), undef: t(undefined as any) };
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
