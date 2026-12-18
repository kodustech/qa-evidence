# S10 live: paused rule is skipped (R4)

R4: https://github.com/kodus-olimpo/claude-2889-a/pull/6 (13:46:01Z, org jr-claude-2889, BYOK DeepSeek). The PR adds `console.log('Attendance export failed', error)` in a controller. Logger rule 075d7f2e was paused by the trigger at 13:40:03Z.

## Rule stamps before and after R4 (id | title | origin | status | created | trackedSince | lastEvaluatedAt | lastFiredAt | resumedAt)
```
4c4
<  484dabd1 | Validate Incoming DTOs with class-validator D | past_reviews | active | 2026-11-19T13:37:27 | 2026-11-19T13:37:27 | 2026-12-18T13:19:51 | - | - 
---
>  484dabd1 | Validate Incoming DTOs with class-validator D | past_reviews | active | 2026-11-19T13:37:27 | 2026-11-19T13:37:27 | 2026-12-18T13:19:51 | 2026-12-18T13:46:54 | - 
8c8
<  0709cc4b | Keep Controllers Free of Repository and ORM A | past_reviews | active | 2026-10-19T13:37:29 | - | - | - | - 
---
>  0709cc4b | Keep Controllers Free of Repository and ORM A | past_reviews | active | 2026-10-19T13:37:29 | 2026-12-18T13:46:54 | 2026-12-18T13:46:54 | - | - 
10c10
<  7a533eb6 | qa2889 manual: attendance imports are defensi | manual | active | 2026-10-19T13:37:32 | 2026-11-13T13:37:32 | 2026-11-17T13:37:32 | - | - 
---
>  7a533eb6 | qa2889 manual: attendance imports are defensi | manual | active | 2026-10-19T13:37:32 | 2026-11-13T13:37:32 | 2026-12-18T13:46:54 | - | - 
```

- Logger 075d7f2e: lastFiredAt stays 2026-11-17T12:37:24 (older than 24 h, so a fire would have restamped it). lastEvaluatedAt unchanged. Status paused.
- Controllers 0709cc4b (active, never evaluated) and the manual 7a533eb6 (lastEvaluatedAt 31 d old) were stamped at 13:46:54, so stamping ran for active rules in the same review.
- The rules-review evidence verdict span carries ruleId 484dabd1 (DTO), the only Kody Rules finding.

## Findings on the console.log line
- R4 line 14: generic Security finding 'Raw error object logged to stdout in export catch block' (badge Security, no Kody Rules badge).
- R1 (https://github.com/kodus-olimpo/claude-2889-a/pull/4, Logger active) line 6: Kody Rules finding 'ReportCardService uses console.log instead of NestJS Logger'.
