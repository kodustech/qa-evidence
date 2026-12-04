# QA #2739 R3: wait bound (GitHub PR #65, push rev3: grades + reports only)

Proxy knob `hold_first_of_group: {grades: 45000}`: the first grades shard's answer is held until 45 s after it arrived. 2 head groups (grades 3 files, reports 1), 4 workers, so two workers start idle.

## Proxy timeline
```
run R3: 11 POSTs; kinds {'shard': 4, 'pr-shard': 1, 'evid-loop': 5, 'evid-verdict': 1}; t0=1796408571323
  id kind     group      file                                recv    done st  prompt cached headchars rev fault delay marker str
 356 shard    grades     qa2739/grades/a.ts                  0.00   45.01 200  10691   2688      6910 rev3 None 45000 False True
 357 shard    reports    qa2739/reports/export.ts            0.01    7.70 200   9444   1408      2060 rev3 None 0 False True
 358 shard    grades     qa2739/grades/b.ts                  4.79    8.94 200  10690    768      6910 rev3 None 0 False True
 359 shard    grades     qa2739/grades/c.ts                  4.86    8.02 200  10690   2688      6910 rev3 None 0 False True
 360 pr-shard None       None                               45.18   50.69 200   9182      0       477 rev3 None 0 False True
evidence requests per file (first recv .. last done, count):
  qa2739/grades/a.ts                         50.87 ..   59.62  n=3 (verdicts 0)
  qa2739/reports/export.ts                   59.90 ..   70.71  n=2 (verdicts 0)
  None                                       70.89 ..   74.28  n=1 (verdicts 1)
non-shard marker keys present: False ; non-string user turns: 0

```

## Stats and agent lines
```json
[
 {
  "t": "2026-12-04T18:24:05.676Z",
  "c": "KodyRulesShardedAgent",
  "m": "[kody-rules-shard] prompt cache: 4 file shard(s) in 2 head group(s), 1 shared; 0 of 2 sibling(s) read their leader, 2 sent early; 2 wait(s), 10008 ms; 2 leader(s) released at the model's answer",
  "attributes": {
   "prNumber": 65,
   "fileShards": 4,
   "groups": 2,
   "sharedGroups": 1,
   "siblings": 2,
   "siblingsAfterLeader": 0,
   "siblingsEarly": 2,
   "idleWaits": 2,
   "idleWaitMs": 10008,
   "leadersReleasedAtAnswer": 2,
   "leaderHandovers": 0,
   "component": "KodyRulesShardedAgent",
   "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
   "teamId": "8aecb3fa-b4e5-46e4-99ea-cdcf7007363d",
   "originalCorrelationId": null
  }
 },
 {
  "t": "2026-12-04T18:24:05.677Z",
  "c": "KodyRulesShardedAgent",
  "m": "[AGENT] kodus-rules-review-agent (sharded) done for PR#65: 1 suggestions (1 confirmed across 5 shards; 0 detector candidate(s) offered; lookup 0 grep / 4 read / 0 exists) in 74896ms"
 },
 {
  "t": "2026-12-04T18:24:05.678Z",
  "c": "ReviewOrchestratorService",
  "m": "[AGENT] generalist returned 0 suggestions in 45104ms"
 },
 {
  "t": "2026-12-04T18:24:05.678Z",
  "c": "ReviewOrchestratorService",
  "m": "[AGENT] kody-rules returned 1 suggestions in 74896ms"
 }
]
```