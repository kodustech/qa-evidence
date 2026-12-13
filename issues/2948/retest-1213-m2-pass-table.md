# #2948 retest, M2: PR-A2 (kodus-olimpo/claude-1663-retry#7, run b0193e8f) across 7 cron passes

Same shape as PR-A #3 of the 12-12 FAIL (7 notes files, 21 lines, title without [docs], no ticket, author sartorijr92), C1 policies, approval on, risk off, automatic review off after the review. Snapshot ~45 s after each 4-min cron tick (Postgres row, GitHub comment, `observability_telemetry` approval-policy-eligibility spans). Hashes are sha1/8 of the stored text and the first 8 chars of the keys.

Review 12:17:47-12:20:06; stage called P3+P6 at 12:18:26/28; first cron pass 12:20:04 called P6 and wrote the recheck once (decidedAt 12:20:06).

| snapshot | run updatedAt | recheck decidedAt | kind | P3/P6 status | P3 text sha1 | P6 text sha1 | P3 evidenceKey | P6 evidenceKey | reviewedMetadataKey | dataExecution md5 | decision comment updated_at | eligibility spans in this tick (policy@time/output tokens) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12:24:49 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:24:03/out 99 |
| 12:28:48 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:28:03/out 93 |
| 12:32:50 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:32:03/out 160 |
| 12:36:47 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:36:03/out 90 |
| 12:40:48 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:40:03/out 83 |
| 12:44:49 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:44:04/out 104 |
| 12:48:51 | 12:20:06 | 12:20:06 | out-of-scope | not-matched/unavailable | 9cc064ea | c31e3ee7 | c75f5c79 | d5716c10 | 4cc1fd20 | 7d8755c117 | 12:18:31 | p6@12:48:03/out 97 |

Reword proof (eligibility spans keep no output text): approval-preview on the same PR at 12:29:06 and 12:41:01 returned P6 texts 80954f33 and b2464180, both different from the stored c31e3ee7; the run row (updatedAt + md5 of dataExecution) was byte-identical before and after each call (`m2-preview-1.json`, `m2-preview-2.json`). Output tokens of the 7 cron P6 calls: 99, 93, 160, 90, 83, 104, 97.

12-12 baseline (first parent of this fix, PR-A #3): 2 recheck rewrites in 4 passes, run updatedAt moved on every pass.
