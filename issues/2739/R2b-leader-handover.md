# QA #2739 R2b: leader failure hands over (GitHub PR #65, push rev2b)

Proxy knob `fail_file_of_group: {enrollment: 400}`: every request for the first enrollment file seen gets HTTP 400 `{error:{message:'qa2739 injected failure', type:'invalid_request_error'}}`. Earlier push R2 was not reviewed (`Code review already in progress for PR#65`, R1 still running).

## Proxy timeline
```
run R2b: 102 POSTs; kinds {'shard': 9, 'evid-loop': 76, 'evid-verdict': 16, 'pr-shard': 1}; t0=1796408005714
  id kind     group      file                                recv    done st  prompt cached headchars rev fault delay marker str
 254 shard    enrollment qa2739/enrollment/a.service.ts      0.00    0.12 400   None   None     13017 rev2 400 0 False True
 255 shard    grades     qa2739/grades/a.ts                  0.00   30.65 200   7268    768      6910 rev2 None 0 False True
 256 shard    reports    qa2739/reports/export.ts            0.11    8.70 200   6053    768      2060 rev2 None 0 False True
 257 shard    enrollment qa2739/enrollment/b.service.ts      0.33   90.87 200   8818   3328     13017 rev2 None 0 False True
 258 shard    enrollment qa2739/enrollment/c.service.ts      4.75   82.71 200   8817   3712     13017 rev2 None 0 False True
 269 shard    grades     qa2739/grades/b.ts                 37.39   90.18 200   7267   2432      6910 rev2 None 0 False True
 277 shard    grades     qa2739/grades/c.ts                 53.13   91.66 200   7267   2432      6910 rev2 None 0 False True
 305 shard    enrollment qa2739/enrollment/d.service.ts    107.29  158.04 200   8817      0     13017 rev2 None 0 False True
 319 shard    enrollment qa2739/enrollment/e.service.ts    116.84  203.95 200   8817   3712     13017 rev2 None 0 False True
 349 pr-shard None       None                              228.66  233.64 200   6553      0       477 rev2 None 0 False True
evidence requests per file (first recv .. last done, count):
  qa2739/reports/export.ts                    8.87 ..   37.07  n=6 (verdicts 1)
  qa2739/grades/a.ts                         31.14 ..  138.25  n=13 (verdicts 3)
  qa2739/enrollment/c.service.ts             84.20 ..  107.12  n=18 (verdicts 3)
  qa2739/grades/b.ts                         90.36 ..  116.66  n=11 (verdicts 2)
  qa2739/enrollment/b.service.ts            105.84 ..  136.18  n=12 (verdicts 2)
  qa2739/grades/c.ts                        113.85 ..  128.61  n=8 (verdicts 1)
  qa2739/enrollment/d.service.ts            158.20 ..  180.70  n=12 (verdicts 2)
  qa2739/enrollment/e.service.ts            204.12 ..  228.46  n=6 (verdicts 1)
  qa2739/enrollment/a.service.ts            233.81 ..  257.65  n=6 (verdicts 1)
non-shard marker keys present: False ; non-string user turns: 0

```

## WARN lines (component KodyRulesShardedAgent; metadata.organizationId is `unknown` for this component)
```json
[
 {
  "t": "2026-12-04T18:13:25.917Z",
  "l": "warn",
  "m": "[kody-rules-shard] file shard failed for qa2739/enrollment/a.service.ts (18 rule(s)) \u2014 degrading to zero findings: qa2739 injected failure",
  "org": "unknown",
  "md": {}
 },
 {
  "t": "2026-12-04T18:17:43.440Z",
  "l": "warn",
  "m": "[kody-rules] PARTIAL judge-shard failure for PR#65: 1/10 shard(s) errored \u2014 the surviving 9 shard(s) posted, but the semantic kody-rules on the failed shard(s) were NOT evaluated. Review degraded (not failed). Check the shard warn logs for the cause (wire-schema 400 / provider blip / model unavailability).",
  "org": "unknown",
  "md": {}
 }
]
```

## Stats line
```json
[
 {
  "t": "2026-12-04T18:17:43.439Z",
  "c": "KodyRulesShardedAgent",
  "m": "[kody-rules-shard] prompt cache: 9 file shard(s) in 3 head group(s), 2 shared; 4 of 6 sibling(s) read their leader, 1 sent early; 1 wait(s), 5000 ms; 3 leader(s) released at the model's answer",
  "attributes": {
   "prNumber": 65,
   "fileShards": 9,
   "groups": 3,
   "sharedGroups": 2,
   "siblings": 6,
   "siblingsAfterLeader": 4,
   "siblingsEarly": 1,
   "idleWaits": 1,
   "idleWaitMs": 5000,
   "leadersReleasedAtAnswer": 3,
   "leaderHandovers": 1,
   "component": "KodyRulesShardedAgent",
   "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
   "teamId": "8aecb3fa-b4e5-46e4-99ea-cdcf7007363d",
   "originalCorrelationId": null
  }
 }
]
```

## Agent lines
```
2026-12-04T18:17:43.442Z KodyRulesShardedAgent [AGENT] kodus-rules-review-agent (sharded) done for PR#65: 20 suggestions (20 confirmed across 10 shards, 1 errored; 5 detector candidate(s) offered; lookup 0 grep / 9 read / 0 exists) in 258465ms
2026-12-04T18:17:43.442Z ReviewOrchestratorService [AGENT] generalist returned 8 suggestions in 207562ms
2026-12-04T18:17:43.443Z ReviewOrchestratorService [AGENT] kody-rules returned 20 suggestions in 258465ms
```