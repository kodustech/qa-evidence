# S15 — kodus-ai handler side (new route + fallback DTO), both SHAs

Run: 2026-12-21, local only.

## What ran

- One git worktree of kodus-ai at `/tmp/kai-3027`, detached at **229c6a2b2f** (PR #3026 merge). `df -h` before: 12 GiB free. `environment.dev.ts` copied to `environment.ts` in the worktree. `pnpm install --frozen-lockfile --prefer-offline --ignore-scripts` (pnpm 11.29.0 from the lockfile's packageManager) finished in 7.2 s from the local store (hardlinks; free disk unchanged). Log: `s15-install.log`.
- Jest (repo config, `API_NODE_ENV=test`) on: `apps/api/src/controllers/billingEvents.controller.spec.ts` (existing), `apps/api/src/controllers/codeReviewSettingLog.controller.spec.ts` (existing), and the added `qa3027-billing-seat.spec.ts` (copy in this folder; lived only in the worktree).
- The added spec mounts the **real** `BillingEventsController` and `CodeReviewSettingLogController`, the real `BillingSignatureGuard`, the real `EnterpriseTierGuard` (license service stub that throws if consulted), the real `RegisterUserStatusLogUseCase`, the raw-body parser on both signed paths as in `apps/api/src/main.ts`, and the API's real pipe `createApiValidationPipe()` (`apps/api/src/utils/api-validation-pipe.ts`: `transform`, `whitelist`, `forbidNonWhitelisted`, `enableImplicitConversion`). Only `PolicyGuard` (GET route), `EventEmitter2` (spy), notification/kody-rules/telemetry deps are stubbed. Requests are real HTTP via supertest, signed with the shared scheme. For each emit, the real `UserStatusLogHandler` (with a capturing `saveLogEntry`) renders the activity text.
- Then `git -C /tmp/kai-3027 checkout --detach a84b395b74` and the same three specs again.
- Worktree removed (`git worktree remove --force` + `prune`); main checkout untouched (HEAD still its own branch, no install there).

## Jest totals

| SHA | suites | tests |
|---|---|---|
| 229c6a2b2f | 3 passed | 59 passed (26 existing billingEvents incl. the 4 new user-status-changed tests, existing user-log spec, 23 added) |
| a84b395b74 | 3 passed | 55 passed (existing specs at that SHA + 23 added; the added spec records statuses, it does not assert them) |

## Results (signed requests, real guard + real pipe)

| body | 229c6a2b2f `/billing/events/user-status-changed` | 229c6a2b2f `/user-log/status-change` (fallback, UserStatusDto) | a84b395b74 new route | a84b395b74 `/user-log/status-change` |
|---|---|---|---|---|
| web toggle (`editedBy {userId,email}`, userName) | 200, 1 emit | 201, 1 emit | 404, 0 | 201, 1 emit |
| git-id modal (userName = typed git id) | 200, 1 | 201, 1 | 404 | 201, 1 |
| Stripe release (`editedBy {userId:'', email:'system@kodus.ai'}`, 'Stripe seat change') | 200, 1 | 201, 1 | 404 | 201, 1 |
| auto-assign (`editedBy {email}` only, 'System Auto-Assign') | 200, 1 | 201, 1 (`IsObject` passes; nested not validated) | 404 | 201, 1 |
| reclaim (`editedBy {email}`, 'System Seat Reclaim') | 200, 1 | 201, 1 | 404 | 201, 1 |
| unicode userName 'José Ñuñez 🚀' | 200, 1 (text intact) | 201, 1 | 404 | 201, 1 |
| missing userName | 200, 1 | **400** `userName must be a string`, 0 | 404 | 400, 0 |
| unknown fields (`connectionId`, `extra`) | 200, 1 | **400** `property connectionId should not exist` ..., 0 | 404 | 400, 0 |
| missing organizationId | 400 `Missing organizationId or gitId`, 0 | 400, 0 | 404 | 400, 0 |
| missing gitId | 400, 0 | 400, 0 | 404 | 400, 0 |
| same signed request twice | 200,200 -> **2 emits** | 201,201 -> 2 emits | 404,404 | 201,201 -> 2 emits |

EnterpriseTierGuard license lookups on these `@Public` routes: 0 at both SHAs.

## Vs plan expected column

- New route: 200 + one emit for each producer body — **PASS** (5/5 producers + unicode + unknown fields + missing userName).
- 400 and no emit without org or gitId — **PASS**.
- Replay within 5 min emits twice — **observed as expected** (no nonce; pre-existing on every billing route and on `/user-log/status-change` at the parent). Listed, not a failure.
- Fallback DTO: 2xx for each producer body that has userName, auto-assign without userId passes `IsObject` — **PASS** (201 for all 5).
- Parent: new route 404 — **PASS** (Nest `Cannot POST /billing/events/user-status-changed`); billing treats 404 as a fallback status, which S14 shows lands on `/user-log/status-change`, so either deploy order delivers.
- Activity text for a missing userName: `User admin@example.com enabled license for user "undefined" (1001)` (from `UserStatusLogHandler.generateUserStatusChangedData`; `currentValue.userName` is absent). Reachable only on the new route and only if a producer omits userName; every current producer sends it (and billing's merge client always forwards it). On the fallback the same body is a 400 instead.

Notes (not failures):
- The fallback answers 201 (no `@HttpCode`), the new route 200; billing treats any 2xx as success.
- The fallback DTO 400s an unknown field or a missing userName, and 400 is not in billing's fallback/retry set, so such a body would be dropped with one `failed to deliver` line. Not reachable with today's producer bodies; same behavior at the parent.

## Files

`qa3027-billing-seat.spec.ts`, `s15-jest-229c6a2b2f.txt`, `s15-jest-a84b395b74.txt`, `s15-raw-229c6a2b2f.json`, `s15-raw-a84b395b74.json`, `s15-install.log`.
