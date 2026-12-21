# S16 — duplicate activity entry when the primary 502/503s after the handler ran (design risk)

Run: 2026-12-21, local harness only (`node s14.js merge --s16`, same stub and real billing code as S14, merge a4910052c6). The live path was not provoked.

## Harness result

The stub plays "handler ran, then the ALB answered 502/503" on `/billing/events/user-status-changed` (marked `handled`) and 200 on `/user-log/status-change`. One seat change (one license) was sent.

| case | requests | handled requests | billing log |
|---|---|---|---|
| primary handled + 502, fallback 200 | 2 (both signatures verify) | **2** | WARN `user-status-changed rejected by /billing/events/user-status-changed (502), retrying /user-log/status-change` |
| primary handled + 503, fallback 200 | 2 | **2** | same WARN with (503) |
| control: primary handled + 504 | 1 | 1 | ERROR `failed to deliver user-status-changed to /billing/events/user-status-changed (504)` — no retry, by design |
| plan-changed: primary handled + 502, legacy 200 | 2 (`/billing/webhook/plan-changed`, body HMAC) | **2** | same pattern; pre-existing for the 5 notification events at the parent too (parent FALLBACK_STATUSES is identical: 404, 401, 500, 502, 503) |

## Does the fallback route also write? (kodus-ai 229c6a2b2f, code read)

Yes. Both routes run the same write:
- `apps/api/src/controllers/billingEvents.controller.ts` `@Post('/user-status-changed')` -> `RegisterUserStatusLogUseCase.execute(body)`.
- `apps/api/src/controllers/codeReviewSettingLog.controller.ts` `@Post('/status-change')` (`@Public`, `BillingSignatureGuard`; `EnterpriseTierGuard` skips `@Public` handlers) -> the same `RegisterUserStatusLogUseCase.execute(body)`.
- The use case emits `AuditLogEvents.USER_STATUS`; `libs/ee/codeReviewSettingsLog/listeners/audit-log.listener.ts` `handleUserStatus` -> `codeReviewSettingsLogService.registerUserStatusLog` -> `UserStatusLogHandler.logUserStatusChanges` -> `UnifiedLogHandler.saveLogEntry` -> `codeReviewSettingsLogRepository.create(...)`. No idempotency key, no dedup.
- S15 confirmed it over HTTP: each route emits once per accepted request (and a replayed signed request emits twice on either route).

So one seat change that hits "primary processed, then 502/503" produces **2 "User Enabled/Disabled" entries**.

## Realism / assessment

- Needs the API to run the handler (the emit is synchronous inside the request, the DB write is async after it) and the ALB to still return 502/503 for that request: e.g. the target closes the connection while answering during a redeploy / pod termination, or a keep-alive race. A 503 from an ALB with no healthy target means the handler did NOT run, so that common case does not duplicate. Rare, but plausible during API deploys.
- Impact: a duplicated activity-log line (cosmetic/audit noise). No seat, billing or money state is affected.
- 504 is excluded on purpose and the harness shows it (1 handled, no retry).
- Not a FAIL (not reproduced live; live path must not be provoked on shared QA). Same retry rule already exists at the parent for the 5 notification events (`/billing/webhook/*` fallback); new at the merge only for the seat event, because the parent seat path had no fallback at all.

Evidence: `raw-merge-s16.json`, `out-s16.jsonl`, table below.


### merge-s16: URL builder probe (no request sent)

| env | buildKodusApiUrl('/billing/events/x') | buildLogApiUrl('/user-log/status-change') |
|---|---|---|
| KODUS_API_URL | https://api.example.test/billing/events/x | (no buildLogApiUrl) |
| KODUS_API_URL trailing / | https://api.example.test/billing/events/x | (no buildLogApiUrl) |
| hostname with scheme | https://api.example.test/billing/events/x | (no buildLogApiUrl) |
| hostname+port | http://api.example.test:3001/billing/events/x | (no buildLogApiUrl) |
| hostname no port (NODE_ENV=test) | http://api.example.test/billing/events/x | (no buildLogApiUrl) |
| hostname no port (NODE_ENV=production) | https://api.example.test/billing/events/x | (no buildLogApiUrl) |
| nothing |  | (no buildLogApiUrl) |

### merge-s16: cases

| # | case | outcome | requests (path [sig, verified, answer]) | log lines | expected | result |
|---|---|---|---|---|---|---|
| 1 | s16:one seat, primary handled+502, fallback 200 | resolved | /billing/events/user-status-changed [request-hmac, verified, {"status":502,"handled":true}]<br>/user-log/status-change [request-hmac, verified, 200] | WARN KodusNotificationClient: user-status-changed rejected by /billing/events/user-status-changed (502), retrying /user-log/status-change | count handled | PASS |
| 2 | s16:one seat, primary handled+503, fallback 200 | resolved | /billing/events/user-status-changed [request-hmac, verified, {"status":503,"handled":true}]<br>/user-log/status-change [request-hmac, verified, 200] | WARN KodusNotificationClient: user-status-changed rejected by /billing/events/user-status-changed (503), retrying /user-log/status-change | count handled | PASS |
| 3 | s16:one seat, primary handled+504 (control) | resolved | /billing/events/user-status-changed [request-hmac, verified, {"status":504,"handled":true}] | ERROR KodusNotificationClient: failed to deliver user-status-changed to /billing/events/user-status-changed (504) Request failed with status code 504 | count handled | PASS |
| 4 | s16:plan-changed, primary handled+502, legacy 200 | resolved | /billing/events/plan-changed [request-hmac, verified, {"status":502,"handled":true}]<br>/billing/webhook/plan-changed [body-hmac, verified, 200] | WARN KodusNotificationClient: plan-changed rejected by /billing/events/plan-changed (502), retrying /billing/webhook/plan-changed | count handled | PASS |
