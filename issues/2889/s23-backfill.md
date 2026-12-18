## S23: backfill on local Mongo

- `[backfill-kody-rule-auto-pauses] [DRY RUN] 2 organization(s), 8 record(s), 0 inserted.`
- `[backfill-kody-rule-auto-pauses] 2 organization(s), 8 record(s), 7 inserted.`
- `[backfill-kody-rule-auto-pauses] 2 organization(s), 8 record(s), 0 inserted.`
- rows after dry run: 1 (only the cron row)
- rows after run 1: 8, after run 2: 8

| org | rule | state | pausedAt | resumedAt | resumedBy | note |
|---|---|---|---|---|---|---|
| 458e859c… | 2d583861… | ignored | 2026-10-23T06:00:00.088Z | 2026-10-28T14:35:26.592Z | set (masked) |  |
| org-synthetic | s-deleted | noisy | 2026-11-07T06:00:00.000Z | null | null |  |
| org-synthetic | s-logged | noisy | 2026-11-01T06:00:00.000Z | 2026-11-03T10:00:00.050Z | admin@example.test |  |
| org-synthetic | s-manual-later | ignored | 2026-11-06T06:00:00.000Z | 2026-11-08T09:00:00.000Z | admin@example.test |  |
| org-synthetic | s-nolog | ignored | 2026-11-02T06:00:00.000Z | 2026-11-05T09:00:00.000Z | null |  |
| org-synthetic | s-open | unused | 2027-01-20T06:00:00.000Z | null | null | cron-written |
| org-synthetic | s-twice | ignored | 2026-11-04T06:00:00.000Z | 2026-11-10T09:00:00.000Z | null |  |
| org-synthetic | s-twice | ignored | 2026-12-15T06:00:00.000Z | null | null |  |

QA row vs local rebuild of the same rule: identical on every field except _id/createdAt/updatedAt
