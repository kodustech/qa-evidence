# #2840 harness: real NotificationDispatcherService at merge 76b8862d38 vs first parent cde368b84a

Dispatcher, catalog (defaults/events/enums), retry-policy and Role/STATUS enums extracted with git show at each commit and transpiled with TypeScript; only repositories, users service, connection access, SSE, logger and channel adapters are in-memory fakes. Each case dispatches one message; listed are the adapter deliveries (recipient:channel). Users: owner (role owner), contributor (role contributor). Rule shapes are the ones the web editor / reset seed write.

| case | merge | parent |
|---|---|---|
| S1 *:{email:false,in_app:false} | 0: none | 2: u-owner:email, u-owner:in_app |
| S2 owner:{both false}, no * | 0: none | 2: u-owner:email, u-owner:in_app |
| S2b owner:{both false} + *:{both true} | 0: none | 2: u-owner:email, u-owner:in_app |
| S3 owner:{email:false,in_app:true} | 1: u-owner:in_app | 2: u-owner:email, u-owner:in_app |
| S4 no rules | 2: u-owner:email, u-owner:in_app | 2: u-owner:email, u-owner:in_app |
| S5a * off | 0: none | 2: u-owner:email, u-owner:in_app |
| S5b * re-enabled | 2: u-owner:email, u-owner:in_app | 2: u-owner:email, u-owner:in_app |
| S5c owner row deleted, * off | 0: none | 2: u-owner:email, u-owner:in_app |
| S6a contributor, * both false | 0: none | 2: u-contrib:email, u-contrib:in_app |
| S6b * on + contributor both false | 0: none | 2: u-contrib:email, u-contrib:in_app |
| S6c * off + contributor both true | 2: u-contrib:email, u-contrib:in_app | 2: u-contrib:email, u-contrib:in_app |
| S8a review.failed seeded, contributor author | 4: u-contrib:email, u-contrib:in_app, u-owner:email, u-owner:in_app | 4: u-contrib:email, u-contrib:in_app, u-owner:email, u-owner:in_app |
| S8b review.failed seeded, owner author | 2: u-owner:email, u-owner:in_app | 2: u-owner:email, u-owner:in_app |
| S9a member_removed *:{email:false,in_app:true} | 1: u-owner:in_app | 2: EMAIL:gone@x.test:email, u-owner:in_app |
| S9b member_removed *:{in_app:false} | 1: EMAIL:gone@x.test:email | 2: EMAIL:gone@x.test:email, u-owner:in_app |
| S9c repo_report *:{email:true,in_app:true} | 1: u-owner:email | 1: u-owner:email |
| S9d forgot_password, no rules | 1: EMAIL:who@x.test:email | 1: EMAIL:who@x.test:email |
| S9d2 forgot_password, * both false (not storable via API) | 1: EMAIL:who@x.test:email | 1: EMAIL:who@x.test:email |
| S10 review.failed owner author, owner row both false, * {} | 0: none | 2: u-owner:email, u-owner:in_app |
| S11 rule saved after emit, before consume | 0: none | 2: u-owner:email, u-owner:in_app |

## run.js
```js
// node run.js <merge|parent>: real NotificationDispatcherService, in-memory fakes for repos/users, recording adapters
const which = process.argv[2];
const M = require('./load.js')(__dirname + '/' + which);
const { NotificationDispatcherService } = M;
const ORG = 'org-1';
const USERS = [
  { uuid: 'u-owner', email: 'owner@x.test', role: 'owner', status: 'active' },
  { uuid: 'u-contrib', email: 'dev@x.test', role: 'contributor', status: 'active' },
];
function make(rulesRef) {
  const calls = [];
  const adapters = ['email', 'in_app'].map((channel) => ({ channel, deliver: async (c) => calls.push(`${c.userId || 'EMAIL:' + c.userEmail}:${channel}`) }));
  let n = 0;
  const deliveryRepo = { create: async (d) => ({ ...d, uuid: 'd' + ++n }), updateStatus: async () => {}, scheduleRetry: async () => {} };
  const routingRuleRepo = { findByOrganization: async () => rulesRef.rules.map((r) => ({ organizationId: ORG, ...r })) };
  const match = (u, q) => (!q.uuid || q.uuid === u.uuid) && (!q.email || q.email === u.email) && (!q.role || q.role === u.role);
  const usersService = { find: async (q, st) => USERS.filter((u) => match(u, q) && st.includes(u.status)) };
  const connectionAccess = { restrictionsFor: async (ms) => new Map(ms.map((m) => [m.uuid, null])) };
  const svc = new NotificationDispatcherService(adapters, deliveryRepo, routingRuleRepo, usersService, { pushEvent() {} }, undefined, connectionAccess);
  return { svc, calls };
}
async function run(label, event, recipients, rules) {
  const ref = { rules };
  const { svc, calls } = make(ref);
  await svc.dispatch({ event, payload: {}, organizationId: ORG, correlationId: label, recipients });
  return calls.sort();
}
const R = (event, role, channels) => ({ event, role, channels });
const SK = 'review.skipped_no_license', RF = 'review.failed', MR = 'org.member_removed';
const owner = [{ kind: 'role', role: 'owner' }];
const contrib = [{ kind: 'user', userId: 'u-contrib' }];
(async () => {
  const out = {};
  const t = async (id, ...a) => { out[id] = await run(id, ...a); };
  // S1/S2/S3/S4 live shapes reproduced locally (owner fallback recipient)
  await t('S1 *:{email:false,in_app:false}', SK, owner, [R(SK, '*', { email: false, in_app: false })]);
  await t('S2 owner:{both false}, no *', SK, owner, [R(SK, 'owner', { email: false, in_app: false })]);
  await t('S2b owner:{both false} + *:{both true}', SK, owner, [R(SK, '*', { email: true, in_app: true }), R(SK, 'owner', { email: false, in_app: false })]);
  await t('S3 owner:{email:false,in_app:true}', SK, owner, [R(SK, 'owner', { email: false, in_app: true })]);
  await t('S4 no rules', SK, owner, []);
  // S5 re-enable
  await t('S5a * off', SK, owner, [R(SK, '*', { email: false, in_app: false })]);
  await t('S5b * re-enabled', SK, owner, [R(SK, '*', { email: true, in_app: true })]);
  await t('S5c owner row deleted, * off', SK, owner, [R(SK, '*', { email: false, in_app: false })]);
  // S6 recognized contributor author
  await t('S6a contributor, * both false', SK, contrib, [R(SK, '*', { email: false, in_app: false })]);
  await t('S6b * on + contributor both false', SK, contrib, [R(SK, '*', { email: true, in_app: true }), R(SK, 'contributor', { email: false, in_app: false })]);
  await t('S6c * off + contributor both true', SK, contrib, [R(SK, '*', { email: false, in_app: false }), R(SK, 'contributor', { email: true, in_app: true })]);
  // S8 seeded review.failed: * = {} , owner both on
  const seededRF = [R(RF, '*', {}), R(RF, 'owner', { email: true, in_app: true })];
  await t('S8a review.failed seeded, contributor author', RF, contrib, seededRF);
  await t('S8b review.failed seeded, owner author', RF, [{ kind: 'user', userId: 'u-owner' }], seededRF);
  // S9 other directed events
  const mr = [{ kind: 'email', email: 'gone@x.test', channels: ['email'] }, { kind: 'role', role: 'owner', channels: ['in_app'] }];
  await t('S9a member_removed *:{email:false,in_app:true}', MR, mr, [R(MR, '*', { email: false, in_app: true })]);
  await t('S9b member_removed *:{in_app:false}', MR, mr, [R(MR, '*', { in_app: false })]);
  await t('S9c repo_report *:{email:true,in_app:true}', 'cockpit.repo_report', owner, [R('cockpit.repo_report', '*', { email: true, in_app: true })]);
  await t('S9d forgot_password, no rules', 'auth.forgot_password', [{ kind: 'email', email: 'who@x.test' }], []);
  await t('S9d2 forgot_password, * both false (not storable via API)', 'auth.forgot_password', [{ kind: 'email', email: 'who@x.test' }], [R('auth.forgot_password', '*', { email: false })]);
  // S10 dedupe: owner author directed + owner audience, owner row both false
  await t('S10 review.failed owner author, owner row both false, * {}', RF, [{ kind: 'user', userId: 'u-owner' }], [R(RF, '*', {}), R(RF, 'owner', { email: false, in_app: false })]);
  // S11 rules changed after the message was built, before consume
  { const ref = { rules: [] }; const { svc, calls } = make(ref); const msg = { event: SK, payload: {}, organizationId: ORG, correlationId: 'S11', recipients: owner }; ref.rules = [R(SK, '*', { email: false, in_app: false })]; await svc.dispatch(msg); out['S11 rule saved after emit, before consume'] = calls; }
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
```
