# QA #2739 C1: nested prompt-cache markers on the wire (anthropic_compatible stub route)

jr-claude-github, Kody Rules task routed to an `anthropic_compatible` credential (fake key) whose base URL is the local recording proxy (cloudflared tunnel). The proxy forwards `/v1/messages` to the Kodus LiteLLM's Anthropic-format endpoint with model `opencode_go/deepseek-v4.1-flash` (real key added locally). DeepSeek is the model behind it, so cache read/write numbers here are DeepSeek's implicit cache, not Anthropic billing (S13 stays open). Generalist on the direct openai_compatible slot.

Columns: `cc` = number of `cache_control` keys in the request body; `marks` = where they sit; `user_blocks` = char length of each text block of the user turn; `mark_ends` = char offset where each marked block ends; `rulesEnd(<PR)` = offset of `<PR title=` in the joined turn (end of rules + references); `headEnd` = offset after the intent sentence; `cut1ok`/`cut2ok` = the marks end exactly there (cut 2 is headEnd + the blank line that closes the head). `L` = group leader.

## C1-R1: PR #66 (9 files, 3 groups)
```
run C1-R1: 316 POSTs {'other': 48, 'shard': 9, 'evid-loop': 215, 'evid-verdict': 43, 'pr-shard': 1}; statuses {200: 316}
  id kind     group      file                            recv    done st  cc  marks                     user_blocks          mark_ends      rulesEnd(<PR) headEnd  cut1ok cut2ok
  71 shard    grades     qa2739/grades/a.ts            182.02  195.72 200   2 ['user[0]', 'user[1]']    [4637, 360, 3884]    [4637, 4997]           4637    4996 True True L
  72 shard    reports    qa2739/reports/export.ts      182.02  192.56 200   0 []                        [4741]               []                      803    1162 False False L
  73 shard    enrollment 2739/enrollment/a.service.ts  182.03  222.90 200   2 ['user[0]', 'user[1]']    [13737, 360, 5339]   [13737, 14097]        13737   14096 True True L
  74 shard    enrollment 2739/enrollment/b.service.ts  186.83  229.09 200   0 []                        [19422]              []                    13737   14096 False False 
  99 shard    grades     qa2739/grades/b.ts            214.06  226.80 200   2 ['user[0]', 'user[1]']    [4637, 360, 3860]    [4637, 4997]           4637    4996 True True 
 100 shard    grades     qa2739/grades/c.ts            214.30  235.47 200   2 ['user[0]', 'user[1]']    [4637, 360, 3878]    [4637, 4997]           4637    4996 True True 
 151 shard    enrollment 2739/enrollment/c.service.ts  258.71  299.08 200   2 ['user[0]', 'user[1]']    [13737, 360, 5341]   [13737, 14097]        13737   14096 True True 
 169 shard    enrollment 2739/enrollment/d.service.ts  272.28  313.55 200   2 ['user[0]', 'user[1]']    [13737, 360, 5355]   [13737, 14097]        13737   14096 True True 
 209 shard    enrollment 2739/enrollment/e.service.ts  301.84  350.08 200   2 ['user[0]', 'user[1]']    [13737, 360, 5331]   [13737, 14097]        13737   14096 True True 
 331 pr-shard None       None                          402.52  405.35 200   0 []                        [8410]               []                      487     477 False False 
non-shard requests with cache_control: Counter({('evid-loop', 3): 211, ('other', 0): 48, ('evid-verdict', 0): 43, ('evid-loop', 2): 4})

```

## C1-R2: PR #67 (other title/body, 4 files, 2 groups), opened 6 min after C1-R1's shards
```
run C1-R2: 164 POSTs {'shard': 5, 'evid-loop': 130, 'evid-verdict': 28, 'pr-shard': 1}; statuses {200: 163, 500: 1}
  id kind     group      file                            recv    done st  cc  marks                     user_blocks          mark_ends      rulesEnd(<PR) headEnd  cut1ok cut2ok
 340 shard    grades     qa2739/grades/a.ts              0.00   20.33 200   2 ['user[0]', 'user[1]']    [4637, 263, 4272]    [4637, 4900]           4637    4899 True True L
 339 shard    enrollment 2739/enrollment/a.service.ts    0.00  169.69 500   2 ['user[0]', 'user[1]']    [13737, 263, 5759]   [13737, 14000]        13737   13999 True True L
 341 shard    enrollment 2739/enrollment/b.service.ts    4.76  108.60 200   0 []                        [19741]              []                    13737   13999 False False 
 342 shard    grades     qa2739/grades/b.ts              4.77   39.98 200   0 []                        [9140]               []                     4637    4899 False False 
 423 shard    enrollment 2739/enrollment/a.service.ts  125.42  232.28 200   2 ['user[0]', 'user[1]']    [13737, 263, 5759]   [13737, 14000]        13737   13999 True True 
 496 pr-shard None       None                          281.78  285.13 200   0 []                        [5341]               []                      487     477 False False 
non-shard requests with cache_control: Counter({('evid-loop', 3): 128, ('evid-verdict', 0): 28, ('evid-loop', 2): 2})

```

## Prefix 1 across the two PRs (sha of the first marked user block)
```json
{
 "A enrollment leader": {
  "block_lens": [
   13737,
   360,
   5339
  ],
  "prefix1_sha": "d4fe80ff7f237d88",
  "block1_ends_with": "tateMachine.transition(enrollment, 'withdrawn');\"\n</Rules>\n\n",
  "block2_starts": "<PR title=\"Record parent portal decision",
  "block2_ends": "e whether the added lines break the rules above.\n\n",
  "system_cc": [
   false
  ]
 },
 "A enrollment sibling c": {
  "block_lens": [
   13737,
   360,
   5341
  ],
  "prefix1_sha": "d4fe80ff7f237d88",
  "block1_ends_with": "tateMachine.transition(enrollment, 'withdrawn');\"\n</Rules>\n\n",
  "block2_starts": "<PR title=\"Record parent portal decision",
  "block2_ends": "e whether the added lines break the rules above.\n\n",
  "system_cc": [
   false
  ]
 },
 "B enrollment leader": {
  "block_lens": [
   13737,
   263,
   5759
  ],
  "prefix1_sha": "d4fe80ff7f237d88",
  "block1_ends_with": "tateMachine.transition(enrollment, 'withdrawn');\"\n</Rules>\n\n",
  "block2_starts": "<PR title=\"Add bulk refunds and grade cu",
  "block2_ends": "e whether the added lines break the rules above.\n\n",
  "system_cc": [
   false
  ]
 },
 "B enrollment retry": {
  "block_lens": [
   13737,
   263,
   5759
  ],
  "prefix1_sha": "d4fe80ff7f237d88",
  "block1_ends_with": "tateMachine.transition(enrollment, 'withdrawn');\"\n</Rules>\n\n",
  "block2_starts": "<PR title=\"Add bulk refunds and grade cu",
  "block2_ends": "e whether the added lines break the rules above.\n\n",
  "system_cc": [
   false
  ]
 },
 "A grades leader": {
  "block_lens": [
   4637,
   360,
   3884
  ],
  "prefix1_sha": "68dd81a12564aa24",
  "block1_ends_with": "report migrations that contain only constant SQL.\n</Rules>\n\n",
  "block2_starts": "<PR title=\"Record parent portal decision",
  "block2_ends": "e whether the added lines break the rules above.\n\n",
  "system_cc": [
   false
  ]
 },
 "B grades leader": {
  "block_lens": [
   4637,
   263,
   4272
  ],
  "prefix1_sha": "68dd81a12564aa24",
  "block1_ends_with": "report migrations that contain only constant SQL.\n</Rules>\n\n",
  "block2_starts": "<PR title=\"Add bulk refunds and grade cu",
  "block2_ends": "e whether the added lines break the rules above.\n\n",
  "system_cc": [
   false
  ]
 }
}
```

## Shard spans (observability_telemetry)
### C1-R1
```json
[
 {
  "t": "2026-12-04T18:45:07.429Z",
  "file": "qa2739/enrollment/a.service.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 5607,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:45:07.433Z",
  "file": "qa2739/grades/a.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 3239,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:45:07.435Z",
  "file": "qa2739/reports/export.ts",
  "in": 2263,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:45:12.427Z",
  "file": "qa2739/enrollment/b.service.ts",
  "in": 5610,
  "cr": 4224,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:45:39.675Z",
  "file": "qa2739/grades/b.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 3238,
  "cr": 2048,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:45:39.910Z",
  "file": "qa2739/grades/c.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 3238,
  "cr": 2048,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:46:24.327Z",
  "file": "qa2739/enrollment/c.service.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 5609,
  "cr": 4096,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:46:37.890Z",
  "file": "qa2739/enrollment/d.service.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 5609,
  "cr": 4096,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:47:07.455Z",
  "file": "qa2739/enrollment/e.service.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 5609,
  "cr": 4096,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:48:48.141Z",
  "in": 3145,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 }
]
```
### C1-R2
```json
[
 {
  "t": "2026-12-04T18:55:53.838Z",
  "file": "qa2739/enrollment/a.service.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "status": "error"
 },
 {
  "t": "2026-12-04T18:55:53.840Z",
  "file": "qa2739/grades/a.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 3326,
  "cr": 2048,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:55:58.837Z",
  "file": "qa2739/enrollment/b.service.ts",
  "in": 5707,
  "cr": 5632,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:55:58.842Z",
  "file": "qa2739/grades/b.ts",
  "in": 3324,
  "cr": 2048,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:57:59.546Z",
  "file": "qa2739/enrollment/a.service.ts",
  "marked": "userPrefix",
  "ubp": 2,
  "in": 5704,
  "cr": 5632,
  "status": "ok"
 },
 {
  "t": "2026-12-04T19:00:35.882Z",
  "in": 2327,
  "cr": 0,
  "status": "ok"
 }
]
```

## Detector compiler on rule save (codeReview task temporarily on the same stub route)
Proxy: 7 `You compile a team code-review rule…` requests, each `cc 1` at `system[0]`, no user marks (decomposition and reference-detection calls: `cc 0`).
```json
[
 {
  "t": "2026-12-04T18:40:36.313Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 2160,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:36.406Z",
  "name": "kody-rules.atom-decomposition",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 991,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:36.414Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1185,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:37.130Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 2156,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:37.232Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1177,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:37.818Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 2142,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:37.837Z",
  "name": "kody-rules.atom-decomposition",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 973,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:37.847Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1166,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:38.477Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 2056,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:38.512Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1075,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:39.237Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 2015,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:39.271Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1038,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:40.504Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1978,
  "cr": 1792,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:40.528Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1004,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:41.778Z",
  "name": "kody-rules.detector-compiler",
  "marked": "system",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 1911,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 },
 {
  "t": "2026-12-04T18:40:41.802Z",
  "name": "detectExternalReferences",
  "model": "opencode_go/deepseek-v4.1-flash",
  "route": "codeReview",
  "input": 938,
  "cr": 0,
  "cw": 0,
  "status": "ok"
 }
]
```

## Stats and agent lines
```json
[
 {
  "t": "2026-12-04T18:49:09.515Z",
  "c": "KodyRulesShardedAgent",
  "m": "[kody-rules-shard] prompt cache: 9 file shard(s) in 3 head group(s), 2 shared; 5 of 6 sibling(s) read their leader, 1 sent early; 1 wait(s), 5000 ms; 3 leader(s) released at the model's answer",
  "attributes": {
   "prNumber": 66,
   "fileShards": 9,
   "groups": 3,
   "sharedGroups": 2,
   "siblings": 6,
   "siblingsAfterLeader": 5,
   "siblingsEarly": 1,
   "idleWaits": 1,
   "idleWaitMs": 5000,
   "leadersReleasedAtAnswer": 3,
   "leaderHandovers": 0,
   "component": "KodyRulesShardedAgent",
   "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
   "teamId": "8aecb3fa-b4e5-46e4-99ea-cdcf7007363d",
   "originalCorrelationId": null
  }
 },
 {
  "t": "2026-12-04T18:49:09.518Z",
  "c": "KodyRulesShardedAgent",
  "m": "[AGENT] kodus-rules-review-agent (sharded) done for PR#66: 48 suggestions (48 confirmed across 10 shards; 5 detector candidate(s) offered; lookup 0 grep / 9 read / 0 exists) in 242518ms"
 },
 {
  "t": "2026-12-04T18:49:09.518Z",
  "c": "ReviewOrchestratorService",
  "m": "[AGENT] generalist returned 11 suggestions in 130247ms"
 },
 {
  "t": "2026-12-04T18:49:09.519Z",
  "c": "ReviewOrchestratorService",
  "m": "[AGENT] kody-rules returned 48 suggestions in 242518ms"
 },
 {
  "t": "2026-12-04T19:00:55.986Z",
  "c": "KodyRulesShardedAgent",
  "m": "[kody-rules-shard] prompt cache: 4 file shard(s) in 2 head group(s), 2 shared; 0 of 2 sibling(s) read their leader, 2 sent early; 2 wait(s), 10006 ms; 2 leader(s) released at the model's answer",
  "attributes": {
   "prNumber": 67,
   "fileShards": 4,
   "groups": 2,
   "sharedGroups": 2,
   "siblings": 2,
   "siblingsAfterLeader": 0,
   "siblingsEarly": 2,
   "idleWaits": 2,
   "idleWaitMs": 10006,
   "leadersReleasedAtAnswer": 2,
   "leaderHandovers": 0,
   "component": "KodyRulesShardedAgent",
   "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
   "teamId": "8aecb3fa-b4e5-46e4-99ea-cdcf7007363d",
   "originalCorrelationId": null
  }
 },
 {
  "t": "2026-12-04T19:00:55.988Z",
  "c": "KodyRulesShardedAgent",
  "m": "[AGENT] kodus-rules-review-agent (sharded) done for PR#67: 29 suggestions (29 confirmed across 5 shards; 2 detector candidate(s) offered; lookup 0 grep / 4 read / 0 exists) in 302512ms"
 },
 {
  "t": "2026-12-04T19:00:55.989Z",
  "c": "ReviewOrchestratorService",
  "m": "[AGENT] generalist returned 10 suggestions in 123532ms"
 },
 {
  "t": "2026-12-04T19:00:55.989Z",
  "c": "ReviewOrchestratorService",
  "m": "[AGENT] kody-rules returned 29 suggestions in 302512ms"
 }
]
```