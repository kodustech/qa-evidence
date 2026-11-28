/* QA harness for #2191 retest (audit S12): GitHub App mode through the new finalize retry.
 * REAL: PipelineChecksService.finalizeCheck (retryWithBackoff, 3 attempts), ChecksAdapterFactory,
 * GithubChecksService, GithubService.getAuthenticatedOctokit -> instanceOctokit (App/OAUTH branch:
 * Octokit.plugin(retry, throttling), request.retries 2, doNotRetry [400,401,403,404,422,451],
 * ETag hooks). Stubbed: getGithubAuthDetails (App mode, installationId 1),
 * getInstallationAuthentication (fake token), the cache service, and the network: globalThis.fetch
 * sends api.github.com to a local fake that answers PATCH /check-runs/:id with a scripted status. */
import * as fs from 'fs';
import * as http from 'http';
import { PipelineChecksService } from '@libs/core/infrastructure/pipeline/services/pipeline-checks.service';
import { ChecksAdapterFactory } from '@libs/core/infrastructure/pipeline/services/checks-adapter.factory';
import { NullChecksAdapter } from '@libs/core/infrastructure/pipeline/services/null-checks.adapter';
import { GithubChecksService } from '@libs/platform/infrastructure/adapters/services/github/github-checks.service';
import { GithubService } from '@libs/platform/infrastructure/adapters/services/github/github.service';
import { ForgejoChecksService } from '@libs/platform/infrastructure/adapters/services/forgejo/forgejo-checks.service';
import { CheckConclusion } from '@libs/core/infrastructure/pipeline/interfaces/checks-adapter.interface';

jest.setTimeout(300000);
const OUT: Record<string, any> = {};
let script: number[] = [];
let hits: any[] = [];
let server: http.Server;
let port = 0;
const realFetch = globalThis.fetch;

beforeAll(async () => {
    server = http.createServer((req, res) => {
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
            const status = script.length ? script.shift()! : 200;
            hits.push({ at: new Date().toISOString(), method: req.method, url: req.url, status, conclusion: body ? JSON.parse(body).conclusion : undefined });
            res.writeHead(status, { 'content-type': 'application/json' });
            res.end(JSON.stringify(status < 300 ? { id: 1, status: 'completed' } : { message: `scripted ${status}` }));
        });
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
    port = (server.address() as any).port;
    (globalThis as any).fetch = (url: any, init: any) => {
        const u = String(url instanceof Request ? url.url : url).replace('https://api.github.com', `http://127.0.0.1:${port}`);
        return realFetch(u, init);
    };
});
afterAll(async () => {
    (globalThis as any).fetch = realFetch;
    await new Promise((r) => server.close(r));
    fs.writeFileSync(process.env.QA_OUT || '/dev/null', JSON.stringify(OUT, null, 1));
});

async function runCase(name: string, statuses: number[]) {
    script = statuses.slice(); hits = [];
    const cache = { getFromCache: async () => undefined, addToCache: async () => undefined };
    const gh: any = new (GithubService as any)({}, {}, {}, cache, { get: () => undefined });
    gh.getGithubAuthDetails = async () => ({ authMode: 'oauth', installationId: 1 });
    gh.getInstallationAuthentication = async () => ({ token: 'ghs_fake_installation_token' });
    const checks = new PipelineChecksService(new ChecksAdapterFactory(new GithubChecksService(gh), new ForgejoChecksService({} as any), new NullChecksAdapter()));
    const logs: any[] = [];
    const l = (checks as any).logger; const le = l.error.bind(l);
    l.error = (o: any) => { logs.push({ message: o?.message, metadata: o?.metadata }); return le(o); };
    const oc: any = { checkRunId: 1 };
    const ctx: any = { organizationAndTeamData: { organizationId: 'org', teamId: 't' }, repository: { id: '1', name: 'repo', fullName: 'owner/repo' }, pullRequest: { number: 1, head: { sha: 'a'.repeat(40) } }, platformType: 'GITHUB', errors: [] };
    // getContextData reads checkRunId from the observer context and repository owner/name from the PR context
    const t0 = Date.now();
    await checks.finalizeCheck(oc, ctx, CheckConclusion.SKIPPED, '_pipelineEndSkipped', 'Org key out of credits');
    OUT[name] = { scripted: statuses, httpRequests: hits.length, requests: hits.map((h) => [h.at.slice(11, 23), h.method, h.url, h.status, h.conclusion]), wallMs: Date.now() - t0, checkRunIdAfter: oc.checkRunId ?? null, errorLogs: logs };
}

it('github app finalize', async () => {
    await runCase('ok', []);
    await runCase('500_once', [500]);
    await runCase('500_x3_then_ok', [500, 500, 500]);
    await runCase('500_always', Array(30).fill(500));
    await runCase('404_always', Array(30).fill(404));
});
