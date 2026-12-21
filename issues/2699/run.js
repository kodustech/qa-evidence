// Runs the real libs/ee/license/license.service.ts of one SHA with the billing HTTP client
// (AxiosLicenseService.post) and the logger stubbed. Usage: node run.js <sha> [mutant]
const fs = require('fs'), path = require('path'), Module = require('module');
const ts = require(process.env.TS_PATH);
const sha = process.argv[2];
let src = fs.readFileSync(path.join(__dirname, 'src', `license.service.${sha}.ts`), 'utf8');
if (process.argv[3] === 'mutant') {
  // mutant: drop the refusal reason from the warn (what the PR exists to add)
  src = src.replace(/reason: entry\?\.error,/, '');
}
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, experimentalDecorators: true } }).outputText;

const logs = [];
const nextPost = { fn: null };
const stubs = {
  '@libs/core/log/logger': { createLogger: (name) => ({
    warn: (o) => logs.push({ level: 'warn', ...o }), error: (o) => logs.push({ level: 'error', message: o.message, metadata: o.metadata }),
    log: (o) => logs.push({ level: 'log', ...o }), debug: () => {}, info: () => {} }) },
  'axios': { AxiosError: class {} },
  '@libs/core/infrastructure/config/axios/microservices/license.axios': { AxiosLicenseService: class {
    async post(url, body) { this.lastBody = body; return nextPost.fn(url, body); }
    async get() { throw new Error('not used'); } } },
  './interfaces/license.interface': { CreditLedgerEntryType: {} },
};
const m = new Module('license.service', module);
m.require = (id) => { if (id in stubs) return stubs[id]; throw new Error('unexpected import ' + id); };
m._compile(js, path.join(__dirname, 'license.service.js'));
const { LicenseService } = m.exports;

const otd = { organizationId: 'org-1', teamId: 'team-1', integrationId: 'conn-1' };
// Shapes copied from kodus-service-billing OrganizationLicenseService.assignLicensesToUsers
// (201 body {successful: UserLicense[], failed: [{user: SeatRequest, error}]}); SeatRequest = the entry kodus sent.
const seat = (gitId, status) => ({ id: 'ul-' + gitId, git_id: gitId, git_tool: 'forgejo', licenseStatus: status, assignedAt: '2026-12-21T00:00:00Z', organizationLicenseId: 'ol-1', connectionLicenseId: null, git_host: null });
const cases = {
  'a assign, no free seat': async (svc) => {
    nextPost.fn = (u, b) => ({ successful: [], failed: [{ user: b.users[0], error: 'Não há mais licenças disponíveis' }] });
    return svc.assignLicense(otd, '1663383', 'FORGEJO');
  },
  'a2 assign, enum refusal text (pre-billing-#63 prod)': async (svc) => {
    nextPost.fn = (u, b) => ({ successful: [], failed: [{ user: b.users[0], error: 'invalid input value for enum billing.user_licenses_git_tool_enum: "forgejo"' }] });
    return svc.assignLicense(otd, '1663383', 'FORGEJO');
  },
  'a3 assign ok': async (svc) => { nextPost.fn = (u, b) => ({ successful: [seat('1663383', 'active')], failed: [] }); return svc.assignLicense(otd, '1663383', 'FORGEJO'); },
  'b release, one already inactive': async (svc) => {
    nextPost.fn = (u, b) => ({ successful: [seat('111', 'inactive')], failed: [{ user: b.users[1], error: 'Não é possível reativar uma licença que não está desativada' }] });
    return svc.unassignLicenses(otd, ['111', '222'], 'FORGEJO');
  },
  'c release all ok': async (svc) => { nextPost.fn = (u, b) => ({ successful: [seat('111', 'inactive'), seat('222', 'inactive')], failed: [] }); return svc.unassignLicenses(otd, ['111', '222'], 'GITHUB'); },
  'd1 assign, billing 500': async (svc) => { nextPost.fn = () => { const e = new Error('Request failed with status code 500'); e.response = { status: 500 }; throw e; }; return svc.assignLicense(otd, '1663383', 'FORGEJO'); },
  'd2 release, billing 500': async (svc) => { nextPost.fn = () => { throw new Error('Request failed with status code 500'); }; return svc.unassignLicenses(otd, ['111'], 'FORGEJO'); },
};
(async () => {
  const out = {};
  for (const [name, fn] of Object.entries(cases)) {
    logs.length = 0;
    const svc = new LicenseService();
    const ret = await fn(svc);
    out[name] = { returned: ret, sentUsers: svc.licenseRequest.lastBody?.users, logs: logs.map(l => ({ level: l.level, message: l.message, metadata: l.metadata })) };
  }
  console.log(JSON.stringify(out, null, 1));
})();
