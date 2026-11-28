/**
 * QA #2396 harness. Real provider services and real HTTP clients (octokit,
 * @octokit/auth-app, axios, gitbeaker, bitbucket, forgejo client); only the
 * network is replaced by nock, and DB repositories by in-memory stubs.
 * Each failure is passed through the real ExceptionsFilter to get what the
 * client receives. Prints one JSON line per case (no assertions on purpose:
 * the same file runs at the fix merge and at its first parent).
 */
import nock from 'nock';
import { generateKeyPairSync } from 'crypto';
import { Octokit } from '@octokit/rest';
import { retry } from '@octokit/plugin-retry';
import { throttling } from '@octokit/plugin-throttling';
import { enterpriseServer313 } from '@octokit/plugin-enterprise-server';

import { ExceptionsFilter } from '@libs/core/infrastructure/filters/exceptions.filter';
import { GithubService } from '@libs/platform/infrastructure/adapters/services/github/github.service';
import { sealInstallationState } from '@libs/platform/infrastructure/adapters/services/github/installation-authorization';
import { GitlabService } from '@libs/platform/infrastructure/adapters/services/gitlab.service';
import { BitbucketCloudService } from '@libs/platform/infrastructure/adapters/services/bitbucket/bitbucket-cloud.service';
import { BitbucketDataCenterService } from '@libs/platform/infrastructure/adapters/services/bitbucket/bitbucket-data-center.service';
import { AzureReposService } from '@libs/platform/infrastructure/adapters/services/azureRepos/azureRepos.service';
import { AzureReposRequestHelper } from '@libs/platform/infrastructure/adapters/services/azureRepos/azure-repos-request-helper';
import { ForgejoService } from '@libs/platform/infrastructure/adapters/services/forgejo.service';

const ORG = { organizationId: 'org-qa2396', teamId: 'team-qa2396' };
const PAT = 'qa2396-SECRET-PAT-value';
const { privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs1', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
});
const CONFIG: Record<string, string> = {
    GLOBAL_GITHUB_CLIENT_ID: 'Iv1.qa2396client',
    API_GITHUB_CLIENT_SECRET: 'qa2396-client-secret',
    API_GITHUB_APP_ID: '123',
    API_GITHUB_PRIVATE_KEY: privateKey,
    API_FRONTEND_URL: 'https://app.example.test',
};

/** Every own property of errors (config, request, cause...), depth-limited. */
function deepDump(v: any): string {
    const seen = new WeakSet();
    const walk = (x: any, d: number): any => {
        if (x === null || typeof x !== 'object') return typeof x === 'function' ? '[fn]' : x;
        if (seen.has(x) || d > 6) return '[..]';
        seen.add(x);
        const out: any = {};
        for (const k of Object.getOwnPropertyNames(x)) {
            try { out[k] = walk(x[k], d + 1); } catch { out[k] = '[err]'; }
        }
        return out;
    };
    return JSON.stringify(walk(v, 0));
}

/** DB/cache repository stub: named methods as given, any other method resolves { uuid }. */
function autoStub(named: Record<string, any>) {
    return new Proxy(named, {
        get: (t, k: string) => (k in t ? t[k] : (t[k] = jest.fn().mockResolvedValue({ uuid: `stub-${String(k)}` }))),
    });
}

function make(Service: any, extra: Record<string, unknown> = {}) {
    const svc: any = Object.create(Service.prototype);
    const logs: any[] = [];
    const rawLogs: string[] = [];
    const rec = (level: string) => (entry: any) => {
        rawLogs.push(deepDump(entry));
        logs.push({
            level,
            message: entry?.message,
            step: entry?.metadata?.step,
            reason: entry?.metadata?.reason,
            error: entry?.error
                ? {
                      name: entry.error.name,
                      message: entry.error.message,
                      firstFrame: String(entry.error.stack || '')
                          .split('\n')[1]
                          ?.trim(),
                  }
                : undefined,
        });
    };
    svc.logger = {
        log: rec('info'),
        warn: rec('warn'),
        error: rec('error'),
        debug: () => {},
    };
    svc.configService = { get: (k: string) => CONFIG[k] };
    svc.integrationService = autoStub({ findOne: jest.fn().mockResolvedValue(null), saveCodeManagementAuth: jest.fn().mockResolvedValue({ uuid: 'int-1' }) });
    svc.authIntegrationService = autoStub({ find: jest.fn().mockResolvedValue([]) });
    svc.integrationConfigService = autoStub({ findOne: jest.fn().mockResolvedValue(null) });
    svc.cacheService = autoStub({ getFromCache: jest.fn().mockResolvedValue(null) });
    svc.mcpManagerService = undefined;
    if (Service === GithubService) {
        // Constructor field initialisers, rebuilt as github.service.ts:256-262.
        svc.standardUserOctokit = Octokit.plugin(retry, throttling);
        svc.enterpriseOctokit = Octokit.plugin(enterpriseServer313, retry, throttling);
    }
    Object.assign(svc, extra);
    return { svc, logs, rawLogs };
}

/** What the client gets: the real ExceptionsFilter's response. */
function filtered(err: unknown) {
    let status = 0;
    let body: any;
    const res = {
        status(s: number) {
            status = s;
            return res;
        },
        json(b: any) {
            body = b;
        },
    };
    const ctx: any = {
        switchToHttp: () => ({
            getResponse: () => res,
            getRequest: () => ({
                url: '/code-management/auth-integration',
                method: 'POST',
            }),
        }),
    };
    new ExceptionsFilter({ get: (_k: string, d: any) => d } as any).catch(
        err,
        ctx,
    );
    return { status, message: body?.message };
}

async function run(id: string, made: { svc: any; logs: any[]; rawLogs?: string[] }, params: any) {
    let outcome: any;
    try {
        const r = await made.svc.createAuthIntegration({
            organizationAndTeamData: ORG,
            ...params,
        });
        outcome = { resolved: r };
    } catch (err) {
        outcome = {
            thrown: (err as any)?.constructor?.name,
            client: filtered(err),
        };
    }
    const line = { id, ...outcome, logs: made.logs };
    const text = JSON.stringify(line) + (made as any).rawLogs.join('\n');
    const leaks = [PAT, 'qa2396-client-secret', 'ghu_qa2396', 'ghs_qa2396'].filter(
        (s) => text.includes(s),
    );
    const leakPaths: string[] = [];
    const findPath = (x: any, path: string) => {
        if (typeof x === 'string') { if (leaks.some((l) => x.includes(l))) leakPaths.push(path); return; }
        if (x && typeof x === 'object') for (const k of Object.keys(x)) findPath(x[k], `${path}.${k}`);
    };
    ((made as any).rawLogs || []).forEach((r: string, i: number) => findPath(JSON.parse(r), `log[${i}]`));
    // eslint-disable-next-line no-console
    console.log(`QA2396 ${JSON.stringify({ ...line, leaks, leakPaths })}`);
    return line;
}

jest.setTimeout(90000);

describe('QA #2396 link errors through real clients', () => {
    beforeAll(() => nock.disableNetConnect());
    afterEach(() => nock.cleanAll());
    afterAll(() => nock.enableNetConnect());

    it('H1 GitHub App link: access_tokens repositories [null] (octokit map r.id)', async () => {
        const installationId = '4242';
        const userId = 'user-qa2396';
        nock('https://github.com')
            .post('/login/oauth/access_token')
            .reply(200, {
                access_token: 'ghu_qa2396usertoken',
                token_type: 'bearer',
                scope: '',
            });
        nock('https://api.github.com')
            .get('/user/installations')
            .query(true)
            .reply(200, { total_count: 1, installations: [{ id: 4242 }] });
        nock('https://api.github.com')
            .post(`/app/installations/${installationId}/access_tokens`)
            .reply(201, {
                token: 'ghs_qa2396insttoken',
                expires_at: new Date(Date.now() + 3600e3).toISOString(),
                permissions: { contents: 'read' },
                repository_selection: 'selected',
                repositories: [null],
            });
        await run('H1-github-oauth-mint-null-repo', make(GithubService), {
            authMode: 'oauth',
            code: installationId,
            userId,
            githubCode: 'qa2396-code',
            githubState: sealInstallationState({
                installationId,
                userId,
                organizationId: ORG.organizationId,
            }),
        });
    });

    it('H1b GitHub App link: GET /user/installations with a null entry and not ours', async () => {
        const installationId = '4243';
        const userId = 'user-qa2396';
        nock('https://github.com')
            .post('/login/oauth/access_token')
            .reply(200, { access_token: 'ghu_qa2396usertoken', token_type: 'bearer', scope: '' });
        nock('https://api.github.com')
            .get('/user/installations')
            .query(true)
            .reply(200, { total_count: 2, installations: [null, { id: 1 }] });
        await run('H1b-github-oauth-null-installation-entry', make(GithubService), {
            authMode: 'oauth',
            code: installationId,
            userId,
            githubCode: 'qa2396-code',
            githubState: sealInstallationState({
                installationId,
                userId,
                organizationId: ORG.organizationId,
            }),
        });
    });

    it('H1c GitHub App link: App credentials refused (401 on access_tokens)', async () => {
        const installationId = '4244';
        const userId = 'user-qa2396';
        nock('https://github.com')
            .post('/login/oauth/access_token')
            .reply(200, { access_token: 'ghu_qa2396usertoken', token_type: 'bearer', scope: '' });
        nock('https://api.github.com')
            .get('/user/installations')
            .query(true)
            .reply(200, { total_count: 1, installations: [{ id: 4244 }] });
        nock('https://api.github.com')
            .post(`/app/installations/${installationId}/access_tokens`)
            .reply(401, { message: 'A JSON web token could not be decoded' });
        await run('H1c-github-oauth-app-401', make(GithubService), {
            authMode: 'oauth',
            code: installationId,
            userId,
            githubCode: 'qa2396-code',
            githubState: sealInstallationState({
                installationId,
                userId,
                organizationId: ORG.organizationId,
            }),
        });
    });

    it('H2 GitHub PAT: host 401', async () => {
        nock('https://api.github.com').get('/user').reply(401, { message: 'Bad credentials' });
        await run('H2-github-pat-401', make(GithubService), { authMode: 'token', token: PAT });
    });

    it('H3 GitHub PAT: /user/orgs body null (TypeError)', async () => {
        nock('https://api.github.com').get('/user').reply(200, { login: 'u', id: 1 });
        nock('https://api.github.com').get('/user/orgs').reply(200, 'null', { 'content-type': 'application/json' });
        await run('H3-github-pat-orgs-null', make(GithubService), { authMode: 'token', token: PAT });
    });

    it('H4 GitLab PAT: host 401', async () => {
        nock('https://gitlab.com').get('/api/v4/user').reply(401, { message: '401 Unauthorized' });
        await run('H4-gitlab-pat-401', make(GitlabService), { authMode: 'token', token: PAT });
    });

    it('H5 GitLab PAT: host ok, our DB read fails (TypeError)', async () => {
        nock('https://gitlab.com').get('/api/v4/user').reply(200, { id: 1, username: 'u' });
        nock('https://gitlab.com').get('/api/v4/projects').query(true).reply(200, [{ id: 7, name: 'p' }]);
        const m = make(GitlabService);
        m.svc.integrationService.findOne = jest.fn().mockRejectedValue(new TypeError("Cannot read properties of null (reading 'id')"));
        await run('H5-gitlab-pat-internal-typeerror', m, { authMode: 'token', token: PAT });
    });

    it('H6 Bitbucket Cloud: host 401', async () => {
        nock('https://api.bitbucket.org').get('/2.0/user').reply(401, { type: 'error', error: { message: 'Unauthorized' } });
        await run('H6-bitbucket-cloud-401', make(BitbucketCloudService), { authMode: 'token', token: PAT, username: 'dev', email: 'dev@example.test' });
    });

    it('H6b Bitbucket Cloud: no token (plain refusal)', async () => {
        await run('H6b-bitbucket-cloud-no-token', make(BitbucketCloudService), { authMode: 'token' });
    });

    it('H6c Bitbucket Cloud: OAuth mode (plain refusal)', async () => {
        await run('H6c-bitbucket-cloud-oauth', make(BitbucketCloudService), { authMode: 'oauth', code: 'x' });
    });

    it('H6d Bitbucket Cloud: host ok, our DB read fails (TypeError)', async () => {
        nock('https://api.bitbucket.org').get('/2.0/user').reply(200, { uuid: '{u}', username: 'dev' });
        nock('https://api.bitbucket.org').get('/2.0/user/workspaces').query(true).reply(200, { values: [{ workspace: { uuid: '{w}', slug: 'w' } }] });
        nock('https://api.bitbucket.org').get(/\/2\.0\/repositories\/.*/).times(5).reply(200, { values: [{ slug: 'r', uuid: '{r}', name: 'r', full_name: 'w/r', workspace: { slug: 'w', uuid: '{w}' } }], pagelen: 10 });
        const m = make(BitbucketCloudService);
        m.svc.integrationService.findOne = jest.fn().mockRejectedValue(new TypeError("Cannot read properties of null (reading 'id')"));
        m.svc.integrationService.saveCodeManagementAuth = jest.fn().mockRejectedValue(new TypeError("Cannot read properties of null (reading 'id')"));
        await run('H6d-bitbucket-cloud-internal-typeerror', m, { authMode: 'token', token: PAT, username: 'dev', email: 'dev@example.test' });
    });

    it('H7 Azure: PAT refused by host (401 on projects)', async () => {
        nock('https://dev.azure.com').get(/\/qa2396org\/.*/).times(3).reply(401, '');
        const m = make(AzureReposService, { azureReposRequestHelper: new AzureReposRequestHelper() });
        await run('H7-azure-pat-401', m, { authMode: 'token', token: PAT, orgName: 'qa2396org', orgUrl: 'https://dev.azure.com/qa2396org' });
    });

    it('H7b Azure: OAuth mode (refusal)', async () => {
        const m = make(AzureReposService, { azureReposRequestHelper: new AzureReposRequestHelper() });
        await run('H7b-azure-oauth', m, { authMode: 'oauth', code: 'x' });
    });

    it('H7c Azure: host ok, our DB read fails (TypeError)', async () => {
        nock('https://dev.azure.com').get(/\/qa2396org\/_apis\/projects.*/).reply(200, { value: [{ id: 'p1', name: 'P' }] });
        nock('https://dev.azure.com').get(/\/qa2396org\/p1\/_apis\/git\/repositories.*/).reply(200, { value: [{ id: 'r1', name: 'R', project: { id: 'p1', name: 'P' } }] });
        nock('https://dev.azure.com').get(/.*/).times(5).reply(200, { value: [] });
        const m = make(AzureReposService, { azureReposRequestHelper: new AzureReposRequestHelper() });
        m.svc.integrationService.findOne = jest.fn().mockRejectedValue(new TypeError("Cannot read properties of null (reading 'id')"));
        await run('H7c-azure-internal-typeerror', m, { authMode: 'token', token: PAT, orgName: 'qa2396org', orgUrl: 'https://dev.azure.com/qa2396org' });
    });

    it('H8 Forgejo: host 401 on every call', async () => {
        nock('https://codeberg.org').get(/\/api\/v1\/.*/).times(5).reply(401, { message: 'token is required' });
        await run('H8-forgejo-401', make(ForgejoService), { authMode: 'token', token: PAT, host: 'https://codeberg.org' });
    });

    it('H8b Forgejo: no host', async () => {
        await run('H8b-forgejo-no-host', make(ForgejoService), { authMode: 'token', token: PAT });
    });

    it('H9 Bitbucket DC: no host', async () => {
        await run('H9-bbdc-no-host', make(BitbucketDataCenterService), { authMode: 'token', token: PAT });
    });

    it('H9b Bitbucket DC: host 401', async () => {
        nock('https://bitbucket.example.com').get(/.*/).times(3).reply(401, { errors: [{ message: 'Authentication failed' }] });
        await run('H9b-bbdc-401', make(BitbucketDataCenterService), { authMode: 'token', token: PAT, host: 'https://bitbucket.example.com' });
    });
    it('H6e Bitbucket Cloud: basic auth (plain refusal)', async () => {
        await run('H6e-bitbucket-cloud-basic', make(BitbucketCloudService), { authMode: 'basic', token: PAT, username: 'dev' });
    });

    it('H9c Bitbucket DC: host ok, saveCodeManagementAuth fails (TypeError)', async () => {
        nock('https://bitbucket.example.com').get(/\/rest\/api\/1\.0\/repos.*/).reply(200, { values: [] }, { 'x-auserid': '1' });
        const m = make(BitbucketDataCenterService);
        m.svc.integrationService.saveCodeManagementAuth = jest.fn().mockRejectedValue(new TypeError("Cannot read properties of null (reading 'id')"));
        await run('H9c-bbdc-internal-typeerror', m, { authMode: 'token', token: PAT, host: 'https://bitbucket.example.com' });
    });

    it('H9d Bitbucket DC: host without scheme', async () => {
        await run('H9d-bbdc-no-scheme', make(BitbucketDataCenterService), { authMode: 'token', token: PAT, host: 'bitbucket.example.com' });
    });

    for (const code of (process.env.QA_NET_CODES || 'ECONNRESET,ETIMEDOUT,ECONNREFUSED,CERT_HAS_EXPIRED').split(',')) {
        it(`N GitLab PAT network ${code}`, async () => {
            nock('https://gitlab.com').get('/api/v4/user').replyWithError({ code, message: `qa2396 ${code}` });
            await run(`N-gitlab-${code}`, make(GitlabService), { authMode: 'token', token: PAT });
        });
        it(`N GitHub PAT network ${code}`, async () => {
            nock('https://api.github.com').get('/user').replyWithError({ code, message: `qa2396 ${code}` });
            await run(`N-github-${code}`, make(GithubService), { authMode: 'token', token: PAT });
        });
        it(`N Azure PAT network ${code}`, async () => {
            nock('https://dev.azure.com').get(/.*/).replyWithError({ code, message: `qa2396 ${code}` });
            await run(`N-azure-${code}`, make(AzureReposService, { azureReposRequestHelper: new AzureReposRequestHelper() }), { authMode: 'token', token: PAT, orgName: 'qa2396org', orgUrl: 'https://dev.azure.com/qa2396org' });
        });
        it(`N Bitbucket DC network ${code}`, async () => {
            nock('https://bitbucket.example.com').get(/.*/).replyWithError({ code, message: `qa2396 ${code}` });
            await run(`N-bbdc-${code}`, make(BitbucketDataCenterService), { authMode: 'token', token: PAT, host: 'https://bitbucket.example.com' });
        });
    }

    it('H10 GitHub App link happy path (reconnect of an installation)', async () => {
        const installationId = '4245';
        const userId = 'user-qa2396';
        nock('https://github.com').post('/login/oauth/access_token').reply(200, { access_token: 'ghu_qa2396usertoken', token_type: 'bearer', scope: '' });
        nock('https://api.github.com').get('/user/installations').query(true).reply(200, { total_count: 1, installations: [{ id: 4245 }] });
        nock('https://api.github.com').post(`/app/installations/${installationId}/access_tokens`).times(3).reply(201, {
            token: 'ghs_qa2396insttoken', expires_at: new Date(Date.now() + 3600e3).toISOString(),
            permissions: { contents: 'read' }, repository_selection: 'selected', repositories: [{ id: 11, name: 'claude-ares' }],
        });
        nock('https://api.github.com').get(`/app/installations/${installationId}`).reply(200, { id: 4245, account: { login: 'acme' }, target_type: 'Organization' });
        nock('https://api.github.com').get('/orgs/acme/repos').query(true).times(2).reply(200, [{ id: 11, name: 'claude-ares', full_name: 'acme/claude-ares', private: true, permissions: { admin: true, push: true, pull: true } }]);
        nock('https://api.github.com').get('/installation/repositories').query(true).times(2).reply(200, { total_count: 1, repositories: [{ id: 11, name: 'claude-ares', full_name: 'acme/claude-ares', private: true }] });
        const m = make(GithubService);
        // A previous link exists for this team: the reconnect path (update).
        m.svc.integrationService.findOne = jest.fn().mockResolvedValue({ uuid: 'int-1', authIntegration: { uuid: 'auth-1' } });
        await run('H10-github-oauth-link-success', m, {
            authMode: 'oauth', code: installationId, userId, githubCode: 'qa2396-code',
            githubState: sealInstallationState({ installationId, userId, organizationId: ORG.organizationId }),
        });
        // eslint-disable-next-line no-console
        console.log(`QA2396 ${JSON.stringify({ id: 'H10-pending-mocks', pending: nock.pendingMocks() })}`);
    });
});
