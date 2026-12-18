# Trigger WRITE for org 21094b8d…, now 2026-12-18T13:37:48.526Z

teams: 1; rules: 8

| rule | title | origin | status | setting | created | tracked | lastEvaluated | lastFired | resumedAt | decision |
|---|---|---|---|---|---|---|---|---|---|---|
| 7a305663 | Return API Dates as ISO-8601 UTC Strings | past_reviews | active | false | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:setting_off |
| 484dabd1 | Validate Incoming DTOs with class-valida | past_reviews | active | false | 2026-11-19T13:37 | 2026-11-19T13:37 | 2026-12-18T13:19 | - | - | skip:setting_off |
| cb75ea3f | Wrap Multi-Table Writes in a Single Tran | past_reviews | active | false | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:setting_off |
| b973ce38 | Store Grades as Integer Tenths, Not Floa | past_reviews | active | false | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-12-18T13:35 | - | skip:setting_off |
| 075d7f2e | Use NestJS Logger Instead of console.log | past_reviews | active | false | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-11-17T12:37 | - | skip:setting_off |
| 0709cc4b | Keep Controllers Free of Repository and  | past_reviews | active | false | 2026-10-19T13:37 | - | - | - | - | skip:setting_off |
| b833634a | qa2889 manual: grades go through GradesS | manual | active | false | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:setting_off |
| 7a533eb6 | qa2889 manual: attendance imports are de | manual | active | false | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-11-17T13:37 | - | - | skip:setting_off |

started 2026-12-18T13:37:52.334Z, ended 2026-12-18T13:37:54.099Z

result: `{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":0,"paused":0,"failed":0,"skippedRules":{},"skipped":"setting_off"}`
history rows 0 -> 0; outbox rows (auto_paused, this org) 0 -> 0

logs:
- warn MessageBrokerService: RabbitMQ is not configured or available. 
- log AutoPauseKodyRulesUseCase: Kody Rules auto-pause skipped organization: setting_off {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","reason":"setting_off"}
