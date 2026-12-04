# #2739 S13 on the real Anthropic API (claude-haiku-5-5)

Route: jr-claude-github, BYOK `kodyRulesReview` override -> `anthropic_compatible` credential (fake key on QA) -> recording proxy -> `api.anthropic.com/v1/messages`, model `claude-haiku-5-5`, effort low. Everything on the Kody Rules route (shards, evidence loop, verdicts) went to the real API. The rule compiler and the rest of the review stayed on the org default (DeepSeek V4.1 Flash). Haiku 5.5 minimum cacheable prefix is 512 tokens; the marked prefixes here are 3.4k (grades) and 5.4k–5.8k (enrollment) tokens. A probe before the run confirmed that Haiku 5.5 writes and then reads the cache (3,304 tokens written, then 3,304 read).

- PR A: kodus-olimpo/claude-athena#68 (9 files), opened 2026-12-04T20:33:16Z.
- PR B: kodus-olimpo/claude-athena#69 (4 files: enrollment a/b, grades a/b), opened 2026-12-04T20:33:52Z, 33 s after PR A's first marked leader answered. Same 7 rules, different title and description.

## Kody Rules shard requests (proxy; usage from the API response)

`marks` = user-turn `cache_control` breakpoints. `cw` = cache_creation_input_tokens, `cr` = cache_read_input_tokens, `in` = uncached input_tokens. Prices per MTok for Haiku 5.5: input 0.10, 5-minute cache write 0.125, cache read 0.01, output 0.50.

```
id  pr  +t_s   done_s  file                 marks cw     cr     in    out   usd      status
4   A      0.0    8.3  grades/a.ts          2     3546   0      1413  1857  0.00151  200
5   A      0.0    4.2  reports/export.ts    0     0      0      2924  901   0.00074  200
6   A      0.0   10.6  enrollment/a.service.ts 2     5406   0      1994  2647  0.00220  200
8   A      4.7   14.6  enrollment/b.service.ts 0     0      0      7399  2514  0.00200  200
23  A     15.6   24.6  enrollment/c.service.ts 2     0      5406   2001  2095  0.00130  200
36  A     25.0   33.8  enrollment/d.service.ts 2     0      5406   1993  2179  0.00134  200
48  B     36.6   44.8  grades/a.ts          2     121    3416   1578  2004  0.00121  200
49  B     36.6   49.2  enrollment/a.service.ts 2     5792   0      2203  3303  0.00260  200
56  B     41.7   53.6  enrollment/b.service.ts 0     0      0      7992  2821  0.00221  200
57  B     41.7   50.1  grades/b.ts          0     0      0      5100  2001  0.00151  200
65  A     45.4   55.8  enrollment/e.service.ts 2     0      5406   1985  2532  0.00152  200
123 A     68.2   75.9  grades/b.ts          2     0      3546   1400  1619  0.00098  200
168 A     82.7   90.1  grades/c.ts          2     0      3546   1404  1657  0.00100  200
209 B    101.6  104.3  PR                   0     0      0      3193  463   0.00055  200
237 A    124.9  127.3  PR                   0     0      0      4429  319   0.00060  200

by kind:
  shard                          {'n': 13, 'in': 39386, 'cw': 14865, 'cr': 26726, 'out': 28130, 'usd': 0.020130000000000002, 'err': 0}
  Investigate a single Kody Ru   {'n': 169, 'in': 231670, 'cw': 36786, 'cr': 362334, 'out': 59160, 'usd': 0.06095900000000001, 'err': 0}
  Decide whether the code viol   {'n': 53, 'in': 138155, 'cw': 0, 'cr': 0, 'out': 30538, 'usd': 0.029085, 'err': 0}
  pr-shard                       {'n': 2, 'in': 7622, 'cw': 0, 'cr': 0, 'out': 782, 'usd': 0.001153, 'err': 0}
total {'n': 237, 'in': 416833, 'cw': 51651, 'cr': 389060, 'out': 118610, 'usd': 0.1113, 'err': 0}
spend.json {"usd": 0.11179601500000001}

```

## What it shows

- **Within a PR (PR A):** leader `enrollment/a` wrote 5,406 tokens; after-leader siblings `enrollment/c`, `d` and `e` each read 5,406. Leader `grades/a` wrote 3,546; siblings `grades/b` and `c` each read 3,546. Early siblings (`enrollment/b` at +4.7 s, the 5 s wait bound, with the leader still answering) are unmarked and pay full input, as designed.
- **Across PRs (grades):** PR B's `grades/a` leader read 3,416 tokens that PR A wrote. That is prefix 1: system, tools and `<Rules>` up to `<PR title=`. It wrote only 121 new tokens, which is block 2 (PR B's own title and intent). The user-turn block 0 is byte-identical between the two PRs.
- **Across PRs (enrollment): no read, correctly.** PR B's `enrollment/a` wrote 5,792 and read 0, because its rules block differs. It carries two extra atoms of the state-machine rule (`[19] Write status via repository update payload`, `[20] Write status via bulk update`). Those atoms carry detectors, and an atom is only judged on a file where its own detector fired (`kody-rules-sharded.judge.ts` `rulesForFile`). PR B's bulk-refund lines fired them; PR A's lines did not. The prefix differs because the content differs.
- **Cut positions:** mark 1 ends exactly at `<PR title=` and mark 2 at the end of the head (intent + blank line), on every marked shard. The lone `reports` shard, the early siblings and the PR-level shard are unmarked.
- **QA stats lines:** PR #68: `9 file shard(s) in 3 head group(s), 2 shared; 5 of 6 sibling(s) read their leader, 1 sent early; 1 wait(s), 5000 ms; 3 leader(s) released at the model's answer`. PR #69: `4 file shard(s) in 2 head group(s), 2 shared; 0 of 2 sibling(s) read their leader, 2 sent early; 2 wait(s), 10007 ms`. Both match the proxy.
- **Findings:** Kody Rules agent returned 38 suggestions on #68 and 21 on #69, with no shard error. The stored suggestions cover A1, A2, A3, B1, B2 and C1 on #68, and A1, A2, A3, B1 and B2 on #69 (C1's file is not in #69). P1 (PR-level ticket rule) was reported on neither PR on Haiku (`No PR-level suggestions`). It was reported in the DeepSeek runs, and the PR-level shard is unmarked and unchanged by this PR.

## Spend

Total computed from the usage fields: **US$0.1118**. This is 240 real-API requests: 237 in the reviews plus 3 probes.

| | input | cache write | cache read | output |
|---|---|---|---|---|
| tokens | 416,833 | 51,651 | 389,060 | 118,610 |
