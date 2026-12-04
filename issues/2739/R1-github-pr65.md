# QA #2739 R1: GitHub PR kodus-olimpo/claude-athena#65, first review (no faults)

Org jr-claude-github. Kody Rules routed (BYOK `taskOverrides.kodyRulesReview`) to an openai_compatible slot whose base URL is a local recording proxy (cloudflared tunnel) that forwards to the Kodus LiteLLM, model `opencode_go/deepseek-v4.1-flash`, effort low. Generalist on the direct LiteLLM slot.

## Proxy timeline (seconds from the first shard request; `recv`/`done` measured at the proxy)

```
run R1: 253 POSTs; kinds {'shard': 9, 'evid-loop': 202, 'evid-verdict': 41, 'pr-shard': 1}; t0=1796406859048
  id kind     group      file                                recv    done st  prompt cached headchars rev fault delay marker str
   2 shard    reports    qa2739/reports/export.ts            0.00    6.54 200   1970      0      1162 None None 0 False True
   1 shard    grades     qa2739/grades/a.ts                  0.00   22.14 200   3239      0      6012 None None 0 False True
   3 shard    enrollment qa2739/enrollment/a.service.ts      0.00   55.39 200   4521    768     11536 None None 0 False True
   4 shard    enrollment qa2739/enrollment/b.service.ts      4.79   35.85 200   4525      0     11536 None None 0 False True
  21 shard    grades     qa2739/grades/b.ts                 32.03   79.30 200   3238      0      6012 None None 0 False True
  40 shard    grades     qa2739/grades/c.ts                 52.72   77.79 200   3238      0      6012 None None 0 False True
  71 shard    enrollment qa2739/enrollment/c.service.ts     82.26  113.32 200   4523      0     11536 None None 0 False True
 110 shard    enrollment qa2739/enrollment/d.service.ts    119.36  177.69 200   4523      0     11536 None None 0 False True
 138 shard    enrollment qa2739/enrollment/e.service.ts    146.31  195.75 200   4523      0     11536 None None 0 False True
 248 pr-shard None       None                              271.22  275.19 200   2793      0       477 None None 0 False True
evidence requests per file (first recv .. last done, count):
  qa2739/reports/export.ts                    6.74 ..  293.67  n=7 (verdicts 1)
  qa2739/grades/a.ts                         22.32 ..   52.52  n=15 (verdicts 3)
  qa2739/enrollment/b.service.ts             36.03 ..   82.07  n=37 (verdicts 6)
  qa2739/enrollment/a.service.ts             72.48 ..  288.75  n=33 (verdicts 5)
  qa2739/grades/c.ts                        101.54 ..  146.13  n=22 (verdicts 4)
  qa2739/grades/b.ts                        119.37 ..  149.03  n=15 (verdicts 3)
  qa2739/enrollment/c.service.ts            140.80 ..  189.47  n=37 (verdicts 6)
  qa2739/enrollment/d.service.ts            177.87 ..  231.33  n=31 (verdicts 5)
  qa2739/enrollment/e.service.ts            210.10 ..  270.95  n=45 (verdicts 7)
  None                                      293.82 ..  297.39  n=1 (verdicts 1)
non-shard marker keys present: False ; non-string user turns: 0

```

## Stats line (observability_logs_ts)

```json
[
 {
  "t": "2026-12-04T17:59:16.510Z",
  "c": "KodyRulesShardedAgent",
  "m": "[kody-rules-shard] prompt cache: 9 file shard(s) in 3 head group(s), 2 shared; 5 of 6 sibling(s) read their leader, 1 sent early; 1 wait(s), 5000 ms; 3 leader(s) released at the model's answer",
  "attributes": {
   "prNumber": 65,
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
 }
]
```

## Agent lines

```
2026-12-04T17:59:16.512Z KodyRulesShardedAgent [AGENT] kodus-rules-review-agent (sharded) done for PR#65: 39 suggestions (39 confirmed across 10 shards; 0 detector candidate(s) offered; lookup 0 grep / 9 read / 0 exists) in 298199ms
2026-12-04T17:59:16.513Z ReviewOrchestratorService [AGENT] generalist returned 8 suggestions in 223818ms
2026-12-04T17:59:16.513Z ReviewOrchestratorService [AGENT] kody-rules returned 39 suggestions in 298199ms
```

## Shard spans (observability_telemetry, name kodus-rules-review-agent.shard)

```json
[
 {
  "t": "2026-12-04T17:54:18.718Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 55799,
  "file": "qa2739/enrollment/a.service.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 4521,
   "cacheRead": 768,
   "cacheWrite": 0,
   "output": 5138,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:54:18.722Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 22537,
  "file": "qa2739/grades/a.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 3239,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 1950,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:54:18.724Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 6959,
  "file": "qa2739/reports/export.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 1970,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 575,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:54:23.718Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 31252,
  "file": "qa2739/enrollment/b.service.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 4525,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 2818,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:54:50.867Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 47558,
  "file": "qa2739/grades/b.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 3238,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 4110,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:55:11.679Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 25234,
  "file": "qa2739/grades/c.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 3238,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 2448,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:55:41.201Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 31244,
  "file": "qa2739/enrollment/c.service.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 4523,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 3037,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:56:18.305Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 58506,
  "file": "qa2739/enrollment/d.service.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 4523,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 5472,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:56:45.265Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 49611,
  "file": "qa2739/enrollment/e.service.ts",
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 4523,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 4770,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 },
 {
  "t": "2026-12-04T17:58:50.070Z",
  "name": "kodus-rules-review-agent.shard",
  "dur": 4240,
  "pr": 65,
  "corr": "corr_2kJaOM7ou3ml_mx9a1u23",
  "tu": {
   "input": 2793,
   "cacheRead": 0,
   "cacheWrite": 0,
   "output": 170,
   "model": "opencode_go/deepseek-v4.1-flash",
   "route": "kodyRulesReview"
  }
 }
]
```

## LiteLLM route cache probes (same day, after R1)

```json
[
 {
  "what": "same R1 enrollment leader shard body (system + 11.5k-char head + file), replayed 3x sequentially straight to LiteLLM opencode_go/deepseek-v4.1-flash, max_tokens 16",
  "results": [
   {
    "call": 1,
    "status": 200,
    "secs": 2.1,
    "prompt_tokens": 4521,
    "cached_tokens": 4480,
    "opencode_tokens": {
     "input": 41,
     "output": 16,
     "reasoning": 16,
     "cache_read": 4480,
     "cache_write_5m": 0,
     "cache_write_1h": 0
    }
   },
   {
    "call": 2,
    "status": 200,
    "secs": 2.4,
    "prompt_tokens": 4521,
    "cached_tokens": 4480,
    "opencode_tokens": {
     "input": 41,
     "output": 16,
     "reasoning": 16,
     "cache_read": 4480,
     "cache_write_5m": 0,
     "cache_write_1h": 0
    }
   },
   {
    "call": 3,
    "status": 200,
    "secs": 2.2,
    "prompt_tokens": 4521,
    "cached_tokens": 4480,
    "opencode_tokens": {
     "input": 41,
     "output": 16,
     "reasoning": 16,
     "cache_read": 4480,
     "cache_write_5m": 0,
     "cache_write_1h": 0
    }
   }
  ]
 },
 {
  "what": "R1 sibling body (enrollment c) with a unique marker inserted right after the shared head (char 11574): only system+head can be served from cache",
  "results": [
   {
    "probe": 1,
    "status": 200,
    "prompt_tokens": 4530,
    "cached_tokens": 3328
   },
   {
    "probe": 2,
    "status": 200,
    "prompt_tokens": 4533,
    "cached_tokens": 0
   }
  ]
 }
]
```