# #2948 retest, M8: Forgejo PR (codeberg kodus/claude-athena#35, run b7c7b9b5) across 7 cron passes

Config: P3 "Docs title rule" (qa2948/**, title instruction) + P6 "Ticket gate" (Jira-Done instruction), approval on, risk off. PR "Add faq", 1 file qa2948/faq.md, no ticket. Review 12:29:29-12:30:12 (stage called P3 12:30:07 and P6 12:30:08). The comment timestamp is Codeberg's local time (UTC+1): 13:30:11 = 12:30:11 UTC.

| snapshot | run updatedAt | recheck decidedAt | kind | P3/P6 status | P3 text sha1 | P6 text sha1 | P3 evidenceKey | P6 evidenceKey | reviewedMetadataKey | dataExecution md5 | decision comment updated_at | eligibility spans in this tick (policy@time/output tokens) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12:32:50 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:32:04/out 93 |
| 12:36:47 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:36:04/out 98 |
| 12:40:54 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:40:05/out 87 |
| 12:44:46 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:44:04/out 92 |
| 12:48:49 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:48:04/out 101 |
| 12:52:47 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:52:04/out 72 |
| 12:56:53 | 12:32:07 | 12:32:07 | out-of-scope | not-matched/unavailable | 9cc064ea | 522a7e58 | eb842899 | 87cbaeab | b88c6c21 | f470e0f74b | 13:30:11 | p6@12:56:04/out 99 |

First cron pass 12:32 wrote the recheck once; the next 6 passes: 1 P6 span each (output tokens 72-101, so the answers differ), 0 P3 spans (the P3 key is stable on Forgejo data), no write (updatedAt, decidedAt, md5 constant). Comments: no 64-hex string and no justification text (`m11-fj35-comments.json`).
