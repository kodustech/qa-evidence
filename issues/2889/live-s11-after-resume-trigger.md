# Trigger WRITE for org 21094b8d…, now 2026-12-18T13:53:33.040Z

teams: 1; rules: 8

| rule | title | origin | status | setting | created | tracked | lastEvaluated | lastFired | resumedAt | decision |
|---|---|---|---|---|---|---|---|---|---|---|
| 7a305663 | Return API Dates as ISO-8601 UTC Strings | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | 2026-12-18T13:51 | skip:too_new |
| 484dabd1 | Validate Incoming DTOs with class-valida | past_reviews | active | true | 2026-11-19T13:37 | 2026-11-19T13:37 | 2026-12-18T13:19 | 2026-12-18T13:46 | - | skip:too_new |
| cb75ea3f | Wrap Multi-Table Writes in a Single Tran | past_reviews | paused | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:not_active |
| b973ce38 | Store Grades as Integer Tenths, Not Floa | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-12-18T13:35 | - | skip:fired_recently |
| 075d7f2e | Use NestJS Logger Instead of console.log | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-11-17T12:37 | 2026-12-18T13:50 | skip:too_new |
| 0709cc4b | Keep Controllers Free of Repository and  | past_reviews | active | true | 2026-10-19T13:37 | 2026-12-18T13:46 | 2026-12-18T13:46 | - | - | skip:too_new |
| b833634a | qa2889 manual: grades go through GradesS | manual | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:origin_excluded |
| 7a533eb6 | qa2889 manual: attendance imports are de | manual | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:46 | - | - | skip:origin_excluded |

started 2026-12-18T13:53:37.224Z, ended 2026-12-18T13:53:39.565Z

result: `{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":7,"paused":0,"failed":0,"skippedRules":{"too_new":4,"fired_recently":1,"origin_excluded":2}}`
history rows 3 -> 3; outbox rows (auto_paused, this org) 1 -> 1

logs:
- warn MessageBrokerService: RabbitMQ is not configured or available. 
- log AutoPauseKodyRulesUseCase: Kody Rules auto-pause organization done {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":7,"paused":0,"failed":0,"skippedRules":{"too_new":4,"fired_recently":1,"origin_excluded":2}}
