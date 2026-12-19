import * as fs from 'node:fs';
import * as path from 'node:path';
import { LocalSandboxService } from '../../../../sandbox/infrastructure/providers/local-sandbox.service';
import { buildAgentTools } from './agent-tools.factory';
jest.setTimeout(120000);
it('H6 agent grep tool fallback on medusa', async () => {
    const MEDUSA = '/tmp/q3087/medusa';
    const res: any = { tree: process.env.QA_TREE };
    // a fake secret file whose lines match the pattern, to check the filter on the fallback
    fs.writeFileSync(path.join(MEDUSA, '.env.qa3087'), 'retrieve=SHOULD_NOT_SHOW\n');
    try {
        const rc = (new LocalSandboxService({} as any) as any).buildRemoteCommands(MEDUSA);
        const { exec, ...noExec } = rc; // rg via exec unavailable -> fallback to remoteCommands.grep
        const tools: any = buildAgentTools(noExec as any);
        for (const pattern of ['retrieve', 'ProductOption']) {
            const out: string = await tools.grep.execute({ pattern, path: '.' });
            const ls = out.split('\n');
            res[pattern] = { chars: out.length, lines: ls.length, first: ls[0].slice(0, 120), last2: ls.slice(-2).map((l) => l.slice(0, 200)), hasSecret: out.includes('SHOULD_NOT_SHOW'), hasMarker: out.includes('[output truncated]') };
        }
        const n: string = await tools.grep.execute({ pattern: 'retrieve', path: '.', namesOnly: true });
        res.namesOnly = { lines: n.split('\n').length, last: n.split('\n').slice(-1)[0].slice(0, 200), hasMarker: n.includes('[output truncated]') };
    } finally {
        fs.rmSync(path.join(MEDUSA, '.env.qa3087'), { force: true });
        fs.writeFileSync(process.env.QA_OUT!, JSON.stringify(res, null, 1));
    }
});
