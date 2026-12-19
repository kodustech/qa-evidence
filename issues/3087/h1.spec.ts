import * as fs from 'node:fs';
import { LocalSandboxService } from '../../../../sandbox/infrastructure/providers/local-sandbox.service';

const TREE = process.env.QA_TREE!;
const REPO = process.env.QA_REPO ?? '/tmp/q3087/medusa';
const OUT = process.env.QA_OUT!;
jest.setTimeout(300000);

it('H1 local grep over the cap', async () => {
    const rc = (new LocalSandboxService({} as any) as any).buildRemoteCommands(REPO);
    const res: any = { tree: TREE, repo: REPO };
    for (const pat of (process.env.QA_PATS ?? 'retrieve,ProductOption').split(',')) {
        const t0 = Date.now();
        try {
            const out: string = await rc.grep(pat, '.');
            const lines = out.split('\n');
            const bad = lines.filter((l, i) => l !== '' && !/^[^:]+:\d+:/.test(l));
            res[pat] = {
                ok: true, ms: Date.now() - t0, bytes: Buffer.byteLength(out), lines: lines.length,
                first: lines[0].slice(0, 160), last2: lines.slice(-3).map((l) => l.slice(0, 160)),
                nonMatchLines: bad.length, nonMatchSample: bad.slice(0, 3).map((l) => l.slice(0, 120)),
                endsWithMarker: out.endsWith('\n[output truncated]'),
            };
        } catch (e: any) {
            res[pat] = { ok: false, ms: Date.now() - t0, code: e.code, message: String(e.message).slice(0, 200), stdoutBytes: e.stdout ? Buffer.byteLength(String(e.stdout)) : null };
        }
    }
    fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
});
