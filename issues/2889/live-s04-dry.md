# Trigger DRY RUN for org 21094b8d…, now 2026-12-18T13:39:51.116Z

teams: 1; rules: 8

| rule | title | origin | status | setting | created | tracked | lastEvaluated | lastFired | resumedAt | decision |
|---|---|---|---|---|---|---|---|---|---|---|
| 7a305663 | Return API Dates as ISO-8601 UTC Strings | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | pause:unused |
| 484dabd1 | Validate Incoming DTOs with class-valida | past_reviews | active | true | 2026-11-19T13:37 | 2026-11-19T13:37 | 2026-12-18T13:19 | - | - | skip:too_new |
| cb75ea3f | Wrap Multi-Table Writes in a Single Tran | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | pause:unused |
| b973ce38 | Store Grades as Integer Tenths, Not Floa | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-12-18T13:35 | - | skip:fired_recently |
| 075d7f2e | Use NestJS Logger Instead of console.log | past_reviews | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | 2026-11-17T12:37 | - | pause:unused |
| 0709cc4b | Keep Controllers Free of Repository and  | past_reviews | active | true | 2026-10-19T13:37 | - | - | - | - | skip:not_evaluated |
| b833634a | qa2889 manual: grades go through GradesS | manual | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-12-18T13:19 | - | - | skip:origin_excluded |
| 7a533eb6 | qa2889 manual: attendance imports are de | manual | active | true | 2026-10-19T13:37 | 2026-11-13T13:37 | 2026-11-17T13:37 | - | - | skip:origin_excluded |
- DRY: would call service.createOrUpdate [{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","teamId":"61865d84-1d07-42a2-9f1a-1db546b7ce1a"},{"uuid":"7a305663-a491-42bb-85fe-8d4c16c46d71","status":"paused","autoPause":{"state":"unused","pausedAt":"2026-12-18T13:39:51.116Z","windowStart":"2026-11-13T13:37:20.854Z","windowEnd":"2026-1
- DRY: would call history.recordPause [{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"7a305663-a491-42bb-85fe-8d4c16c46d71","ruleTitle":"Return API Dates as ISO-8601 UTC Strings","repositoryId":"1502042495","directoryId":null,"origin":"past_reviews","state":"unused","pausedAt":"2026-12-18T13:39:51.116Z","windowStart"
- DRY: would call service.createOrUpdate [{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","teamId":"61865d84-1d07-42a2-9f1a-1db546b7ce1a"},{"uuid":"cb75ea3f-17ca-4536-a63f-76b05fc65549","status":"paused","autoPause":{"state":"unused","pausedAt":"2026-12-18T13:39:51.116Z","windowStart":"2026-11-13T13:37:22.538Z","windowEnd":"2026-1
- DRY: would call history.recordPause [{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"cb75ea3f-17ca-4536-a63f-76b05fc65549","ruleTitle":"Wrap Multi-Table Writes in a Single Transaction","repositoryId":"1502042495","directoryId":null,"origin":"past_reviews","state":"unused","pausedAt":"2026-12-18T13:39:51.116Z","windo
- DRY: would call service.createOrUpdate [{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","teamId":"61865d84-1d07-42a2-9f1a-1db546b7ce1a"},{"uuid":"075d7f2e-0009-4c25-a250-4d2be4e26d01","status":"paused","autoPause":{"state":"unused","pausedAt":"2026-12-18T13:39:51.116Z","windowStart":"2026-11-17T12:37:24.163Z","windowEnd":"2026-1
- DRY: would call history.recordPause [{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"075d7f2e-0009-4c25-a250-4d2be4e26d01","ruleTitle":"Use NestJS Logger Instead of console.log","repositoryId":"1502042495","directoryId":null,"origin":"past_reviews","state":"unused","pausedAt":"2026-12-18T13:39:51.116Z","windowStart"
- DRY: would call notifications.emit [{"event":"kody_rules.auto_paused","organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","payload":{"rules":[{"ruleId":"7a305663-a491-42bb-85fe-8d4c16c46d71","title":"Return API Dates as ISO-8601 UTC Strings","repositoryId":"1502042495","directoryId":null,"state":"unused","triggers":0,"implemented

started 2026-12-18T13:39:54.928Z, ended 2026-12-18T13:39:56.969Z

result: `{"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":8,"paused":3,"failed":0,"skippedRules":{"too_new":1,"fired_recently":1,"not_evaluated":1,"origin_excluded":2}}`
history rows 0 -> 0; outbox rows (auto_paused, this org) 0 -> 0

logs:
- warn MessageBrokerService: RabbitMQ is not configured or available. 
- log AutoPauseKodyRulesUseCase: Kody Rule paused automatically {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"7a305663-a491-42bb-85fe-8d4c16c46d71","repositoryId":"1502042495","state":"unused","triggers":0,"implemented":0,"thumbsUp":0,"thumbsDown":0,"windowStart":"2026-11-13T13:37:20.854Z","lastEvaluatedAt":"2026-12-18T13:19:51.613Z","lastFiredAt":null}
- log AutoPauseKodyRulesUseCase: Kody Rule paused automatically {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"cb75ea3f-17ca-4536-a63f-76b05fc65549","repositoryId":"1502042495","state":"unused","triggers":0,"implemented":0,"thumbsUp":0,"thumbsDown":0,"windowStart":"2026-11-13T13:37:22.538Z","lastEvaluatedAt":"2026-12-18T13:19:51.613Z","lastFiredAt":null}
- log AutoPauseKodyRulesUseCase: Kody Rule paused automatically {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","ruleId":"075d7f2e-0009-4c25-a250-4d2be4e26d01","repositoryId":"1502042495","state":"unused","triggers":0,"implemented":0,"thumbsUp":0,"thumbsDown":0,"windowStart":"2026-11-17T12:37:24.163Z","lastEvaluatedAt":"2026-12-18T13:19:51.613Z","lastFiredAt":"2026-11-17T12:37:24.163Z"}
- log AutoPauseKodyRulesUseCase: Kody Rules auto-pause organization done {"organizationId":"21094b8d-8ee0-49bd-9ce3-f09f72e732c8","evaluated":8,"paused":3,"failed":0,"skippedRules":{"too_new":1,"fired_recently":1,"not_evaluated":1,"origin_excluded":2}}
