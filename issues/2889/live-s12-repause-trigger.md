# Trigger WRITE for org 21094b8d…, now 2026-12-18T13:57:16.767Z

teams: 1; rules: 8

| rule | title | origin | status | setting | created | tracked | lastEvaluated | lastFired | resumedAt | decision |
|---|---|---|---|---|---|---|---|---|---|---|
| 7a305663 | Return API Dates as ISO-8601 UTC Strings | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | 2026-11-17T13:57 | pause:unused |
| 484dabd1 | Validate Incoming DTOs with class-valida | past_reviews | active | true | 2026-11-19T13:37 | 2026-11-19T13:37 | 2026-12-18T13:19 | 2026-12-18T13:46 | - | skip:too_new |
| cb75ea3f | Wrap Multi-Table Writes in a Single Tran | past_reviews | deleted | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:not_active |
| b973ce38 | Store Grades as Integer Tenths, Not Floa | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-12-18T13:35 | - | skip:fired_recently |
| 075d7f2e | Use NestJS Logger Instead of console.log | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-12-18T13:54 | 2026-12-18T13:50 | skip:too_new |
| 0709cc4b | Keep Controllers Free of Repository and  | past_reviews | active | true | 2026-10-19T13:37 | 2026-12-18T13:46 | 2026-12-18T13:46 | - | - | skip:too_new |
| b833634a | qa2889 manual: grades go through GradesS | manual | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:origin_excluded |
| 7a533eb6 | qa2889 manual: attendance imports are de | manual | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:46 | - | - | skip:origin_excluded |

started 2026-12-18T13:57:20.682Z, ended 2026-12-18T13:57:23.955Z

result: `{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":7,"paused":1,"failed":0,"skippedRules":{"too_new":3,"fired_recently":1,"origin_excluded":2}}`
history rows 3 -> 4; outbox rows (auto_paused, this org) 1 -> 2

logs:
- warn MessageBrokerService: RabbitMQ is not configured or available. 
- log AutoPauseKodyRulesUseCase: Kody Rule paused automatically {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"7a305663-a491-42bb-85fe-8d4c16c46d71","repositoryId":"1502042495","state":"unused","triggers":0,"implemented":0,"thumbsUp":0,"thumbsDown":0,"windowStart":"2026-11-17T13:57:08.906Z","lastEvaluatedAt":"2026-12-18T13:19:51.613Z","lastFiredAt":null}
- log NotificationService: Notification emitted: kody_rules.auto_paused {"event":"kody_rules.auto_paused","organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","recipientCount":0,"correlationId":"667cc766-3402-44b5-b64b-df6a95d914b1"}
- log AutoPauseKodyRulesUseCase: Kody Rules auto-pause organization done {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":7,"paused":1,"failed":0,"skippedRules":{"too_new":3,"fired_recently":1,"origin_excluded":2}}
