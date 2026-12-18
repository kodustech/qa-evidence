# QA state read 2026-12-18 ~12:30Z (read-only)

`kodyRuleAutoPauses` rows: 1
- org 458e859c…, rule 2d583861…, origin manual, state ignored, pausedAt 2026-10-23T06:00:00.088Z, resumedAt 2026-10-28T14:35:26.592Z

Indexes:
- _id_ {"_id": 1} unique=False
- organization_rule_paused_at_unique {"organizationId": 1, "ruleId": 1, "pausedAt": 1} unique=True
- organization_paused_at {"organizationId": 1, "pausedAt": -1} unique=False

Rules with activity stamps, by org and origin:

| org | origin | rules | with lastFiredAt | first tracked | last evaluated |
|---|---|---|---|---|---|
| 74539e8e… | library | 4 | 0 | 2026-12-17T13:13:39.701Z | 2026-12-17T13:13:39.701Z |
| 74539e8e… | repo_file_sync | 3 | 0 | 2026-12-17T13:13:39.701Z | 2026-12-17T13:13:39.701Z |
| 2cef0d18… | repo_file_sync | 1 | 1 | 2026-12-17T00:01:38.963Z | 2026-12-17T00:01:38.963Z |
| 2cef0d18… | manual | 5 | 5 | 2026-12-17T00:06:03.068Z | 2026-12-17T23:04:42.555Z |
| 7bd1a43b… | manual | 3 | 3 | 2026-12-17T00:59:56.717Z | 2026-12-17T23:59:26.701Z |
| 1376936a… | manual | 8 | 7 | 2026-12-17T11:44:17.373Z | 2026-12-18T12:25:40.756Z |
| 43ba1748… | manual | 5 | 5 | 2026-12-17T00:41:57.959Z | 2026-12-17T23:41:35.683Z |
| 4aae350c… | manual | 3 | 3 | 2026-12-17T00:50:56.570Z | 2026-12-17T23:50:47.042Z |

Rules paused as `unused` on QA: 0
