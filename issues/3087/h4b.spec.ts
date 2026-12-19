import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { LocalSandboxService } from '../../../../sandbox/infrastructure/providers/local-sandbox.service';
import { buildRepoLookup } from './repo-lookup';
import { checkClaims } from './claim-checker';
import { retrieveForShard } from './rule-context.retriever';
jest.setTimeout(120000);
it('H4b single >5MiB line, no newline in the head', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa3087b-'));
    const res: any = { tree: process.env.QA_TREE };
    try {
        fs.mkdirSync(path.join(dir, 'dist'));
        fs.writeFileSync(path.join(dir, 'dist/bundle.min.js'), 'var x=1;' + 'retrieveAll(a);'.repeat(Math.ceil((6 * 1024 * 1024) / 15)));
        const rc = (new LocalSandboxService({} as any) as any).buildRemoteCommands(dir);
        try {
            const out: string = await rc.grep('retrieveAll', '.');
            const ls = out.split('\n');
            res.grep = { bytes: Buffer.byteLength(out), lines: ls.length, first: ls[0].slice(0, 80), firstLen: ls[0].length, last: ls[ls.length - 1] };
        } catch (e: any) { res.grep = { threw: e.code }; }
        const warns: any[] = [];
        const logger = { warn: (e: any) => warns.push(String(e.message).slice(0, 300)) } as any;
        const lookup = buildRepoLookup({ type: 'local', remoteCommands: rc } as any, logger);
        fs.writeFileSync(path.join(dir, 'a.ts'), 'export function retrieveAll(a) { return a; }\n');
        // the bundle is listed first by rg only sometimes; force a check that only the bundle matches
        const r = await checkClaims({ violations: [{ ruleUuid: 'r1', relevantFile: 'dist/other.ts', relevantLinesStart: 1, relevantLinesEnd: 1, suggestionContent: 'x', claimKind: 'duplicate', claimSymbol: 'retrieveAll(a);var' } as any], changedFiles: [], lookup, logger, timeoutMs: 60000 });
        res.dupClaim = { kept: r.kept.length, dropped: r.dropped.map((d) => d.reason.slice(0, 200)), warns };
        const ctx: any = await retrieveForShard({ file: { filename: 'a.ts', status: 'modified', patch: '@@ -1,1 +1,1 @@\n-export function retrieveAll(b) { return b; }\n+export function retrieveAll(a) { return a; }' } as any, rules: [{ uuid: 'r', contextNeed: { need: 'symbol-references', source: 'compiler', sourceHash: 'h', inferredAt: new Date(0) } } as any], lookup, logger });
        res.slice = { unmet: ctx.unmet.length, slices: ctx.slices.map((s: any) => ({ len: s.content.length, truncated: s.truncated, head: s.content.slice(0, 100), tail: s.content.slice(-60) })) };
    } finally { fs.rmSync(dir, { recursive: true, force: true }); fs.writeFileSync(process.env.QA_OUT!, JSON.stringify(res, null, 1)); }
});
