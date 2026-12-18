## S21: execute() over 7 organizations (local Mongo qa2889_usecase, now 2026-12-18T12:39:35.000Z)

- warehouse ping down: `{"organizations":0,"failedOrganizations":0,"paused":0,"failed":0,"skipped":"warehouse_unavailable"}`
- warehouse lag 30 h: `{"organizations":0,"failedOrganizations":0,"paused":0,"failed":0,"skipped":"warehouse_stale"}`
- history rows after both: 0
- healthy run: `{"organizations":7,"failedOrganizations":1,"paused":2,"failed":0}`

| org | rule statuses after | history rows | log |
|---|---|---|---|
| org-trial | past_reviews/paused:unused, manual/active, past_reviews/active | 1 | Kody Rules auto-pause organization done {"origin_excluded":1,"too_new":1} |
| org-teams | past_reviews/paused:unused | 1 | Kody Rules auto-pause organization done {} |
| org-free | past_reviews/active | 0 | Kody Rules auto-pause skipped organization: tier |
| org-canceled | past_reviews/active | 0 | Kody Rules auto-pause skipped organization: tier |
| org-centralized | past_reviews/active | 0 | Kody Rules auto-pause skipped organization: centralized_config |
| org-off | past_reviews/active | 0 | Kody Rules auto-pause skipped organization: setting_off |
| org-throws | past_reviews/active | 0 | Kody Rules auto-pause failed for organization |

Paused rule `autoPause` as stored:
```json
{
  "state": "unused",
  "pausedAt": "2026-12-18T12:39:35.000Z",
  "windowStart": "2026-11-08T12:39:35.000Z",
  "windowEnd": "2026-12-18T12:39:35.000Z",
  "triggers": 0,
  "implemented": 0,
  "rate": 0,
  "thumbsUp": 0,
  "thumbsDown": 0,
  "lastEvaluatedAt": "2026-12-17T12:39:35.000Z",
  "lastFiredAt": null,
  "digestedAt": null
}
```
Log: `{"level":"log","component":"AutoPauseKodyRulesUseCase","message":"Kody Rule paused automatically","metadata":{"organizationId":"org-trial","ruleId":"rule-1","repositoryId":"repo-a","state":"unused","triggers":0,"implemented":0,"thumbsUp":0,"thumbsDown":0,"windowStart":"2026-11-08T12:39:35.000Z","lastEvaluatedAt":"2026-12-17T12:39:35.000Z","lastFiredAt":null}}`
Notification payload (org-trial): `{"rules":[{"ruleId":"rule-1","title":"Learned rule 1","repositoryId":"repo-a","directoryId":null,"state":"unused","triggers":0,"implemented":0,"rate":0,"thumbsUp":0,"thumbsDown":0,"windowDays":40,"sinceResume":false,"pausedAt":"2026-12-18T12:39:35.000Z","repositoryName":"kodus-olimpo/claude-2889-a"}]}`

## S09: second run a day later

- result: `{"organizations":7,"failedOrganizations":1,"paused":0,"failed":0}`
- history rows before 2, after 2; notices before 2, after 2

## S09: two overlapping executeForOrganization calls, now differs by 5 ms

- run1 start 2026-12-18T12:39:36.231Z
- run2 start 2026-12-18T12:39:36.231Z
- run2 end 2026-12-18T12:39:36.248Z
- run1 end 2026-12-18T12:39:36.249Z
- run1: `{"organizationId":"org-race","evaluated":2,"paused":2,"failed":0,"skippedRules":{}}`
- run2: `{"organizationId":"org-race","evaluated":2,"paused":2,"failed":0,"skippedRules":{}}`
- history rows: 4 (rule-11@2026-12-18T12:39:35.000Z, rule-10@2026-12-18T12:39:35.000Z, rule-11@2026-12-18T12:39:35.005Z, rule-10@2026-12-18T12:39:35.005Z)
- rule autoPause.pausedAt: 2026-12-18T12:39:35.005Z, 2026-12-18T12:39:35.000Z
- notices: 2

## S22: recordPause throws once

- run: `{"organizationId":"org-s22","evaluated":1,"paused":1,"failed":0,"skippedRules":{}}`
- rule status paused, autoPause.state unused; history rows 0; error log: "Failed to record a Kody Rule auto-pause in its history"
- history total while paused: 0 (the pause is missing from the count until resumed)
- second run: rows 0
- after resume: rows 1, resumedBy admin@example.test, warn "Resumed an auto-paused Kody Rule whose pause was never recorded; recorded it now", total 1

## S13 / S12: resume paths and history (org-s13, 5 learned rules paused at 2026-12-18T12:39:35.000Z)

- run: `{"organizationId":"org-s13","evaluated":5,"paused":5,"failed":0,"skippedRules":{}}`

| rule | path | rule status now | record resumedAt | resumedBy |
|---|---|---|---|---|
| rule-13 | createOrUpdate (edit / bulk / sync) | active | 2026-12-18T12:39:36.325Z | admin@example.test |
| rule-14 | updateRuleWithLogging (MCP) | active | 2026-12-18T12:39:36.337Z | admin@example.test |
| rule-15 | plan refused, then syncRulesWithPlanLimit | active | 2026-12-18T12:39:36.353Z | null |
| rule-16 | deleted while paused | deleted | null | null |
| rule-17 | left paused | paused | null | null |

- c after the refused resume: status paused, lockedByPlan true, autoPause kept true, record resumedAt null

- run 1 day after the resumes: `{"organizationId":"org-s13","evaluated":3,"paused":0,"failed":0,"skippedRules":{"too_new":3}}`
- run 32 days later (rule a evaluated on day 30, never fired): `{"organizationId":"org-s13","evaluated":3,"paused":1,"failed":0,"skippedRules":{"not_evaluated":2}}`

- history total 6 (Mongo 6), firstPausedAt 2026-12-18T12:39:35.000Z
- member reading only repo-a: total 5, items 5
- paging limit 3: page1 rule-13,rule-17,rule-16 / page2 rule-15,rule-14,rule-13, next null

| ruleId | pausedAt | resumedAt | resumedBy | ruleExists | currentStatus |
|---|---|---|---|---|---|
| rule-13 | 2027-01-19T12:39:35.000Z | null | null | true | paused |
| rule-17 | 2026-12-18T12:39:35.000Z | null | null | true | paused |
| rule-16 | 2026-12-18T12:39:35.000Z | null | null | false | deleted |
| rule-15 | 2026-12-18T12:39:35.000Z | 2026-12-18T12:39:36.353Z | null | true | active |
| rule-14 | 2026-12-18T12:39:35.000Z | 2026-12-18T12:39:36.337Z | admin@example.test | true | active |
| rule-13 | 2026-12-18T12:39:35.000Z | 2026-12-18T12:39:36.325Z | admin@example.test | true | paused |
