# QA #2739 R4: provider refusal stops at 2 calls (GitHub PR #65, push rev4: 5 enrollment files)

Proxy knob `status_all: 401`: every Kody Rules request answered HTTP 401 `{error:{message:'Incorrect API key provided: qa2739-fake.', code:'invalid_api_key'}}`. Generalist on the direct LiteLLM slot.

## Proxy timeline
```
run R4: 2 POSTs; kinds {'shard': 2}; t0=1796408751904
  id kind     group      file                                recv    done st  prompt cached headchars rev fault delay marker str
 367 shard    enrollment qa2739/enrollment/a.service.ts      0.00    0.13 401   None   None     12434 rev4 401 0 False True
 368 shard    enrollment qa2739/enrollment/b.service.ts      0.34    0.38 401   None   None     12434 rev4 401 0 False True
evidence requests per file (first recv .. last done, count):
non-shard marker keys present: False ; non-string user turns: 0

```

## Logs (jr-claude-github, plus component lines logged with organizationId `unknown`; lines of other orgs removed)
```json
[
 {
  "t": "2026-12-04T18:25:51.259Z",
  "l": "info",
  "c": "ReviewOrchestratorService",
  "org": "unknown",
  "m": "[AGENT] Dispatching 2 agents in parallel for PR#65: generalist, kody-rules"
 },
 {
  "t": "2026-12-04T18:25:51.261Z",
  "l": "info",
  "c": "KodyRulesShardedAgent",
  "org": "unknown",
  "m": "[kody-rules-eval] 23/35 rule(s) selected for the kody-rules agent (5 changed file(s))"
 },
 {
  "t": "2026-12-04T18:25:51.266Z",
  "l": "info",
  "c": "CodeReviewAgent",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] kodus-generalist-review-agent context window: 1000000 tokens for openai_compatible:opencode_go/deepseek-v4.1-flash"
 },
 {
  "t": "2026-12-04T18:25:51.266Z",
  "l": "info",
  "c": "GeneralistAgentProvider",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] Generalist finder settings for openai_compatible:opencode_go/deepseek-v4.1-flash: family=deepseek, maxSteps=20, synthesisRescue=true"
 },
 {
  "t": "2026-12-04T18:25:51.351Z",
  "l": "info",
  "c": "KodyRulesShardedAgent",
  "org": "unknown",
  "m": "[AGENT] kodus-rules-review-agent (sharded) using model: openai_compatible:opencode_go/deepseek-v4.1-flash for PR#65 (29 semantic, 6 mechanical rules; 0 with detector hits -> 0 candidate line(s) to confirm)"
 },
 {
  "t": "2026-12-04T18:25:51.535Z",
  "l": "warn",
  "c": "KodyRulesShardedAgent",
  "org": "unknown",
  "m": "[kody-rules-shard] 11 of 28 file-scope rule(s) matched no changed file and were not judged"
 },
 {
  "t": "2026-12-04T18:25:52.117Z",
  "l": "warn",
  "c": "ModelFailover",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[LLM-ERROR] kodus-rules-review-agent.shard: \"opencode_go/deepseek-v4.1-flash\" failed (AUTH_INVALID) \u2014 Incorrect API key provided: qa2739-fake."
 },
 {
  "t": "2026-12-04T18:25:52.119Z",
  "l": "warn",
  "c": "KodyRulesShardedAgent",
  "org": "unknown",
  "m": "[kody-rules-shard] file shard failed for qa2739/enrollment/a.service.ts (17 rule(s)) \u2014 degrading to zero findings: Incorrect API key provided: qa2739-fake."
 },
 {
  "t": "2026-12-04T18:25:52.358Z",
  "l": "warn",
  "c": "ModelFailover",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[LLM-ERROR] kodus-rules-review-agent.shard: \"opencode_go/deepseek-v4.1-flash\" failed (AUTH_INVALID) \u2014 Incorrect API key provided: qa2739-fake."
 },
 {
  "t": "2026-12-04T18:25:52.360Z",
  "l": "warn",
  "c": "KodyRulesShardedAgent",
  "org": "unknown",
  "m": "[kody-rules-shard] file shard failed for qa2739/enrollment/b.service.ts (17 rule(s)) \u2014 degrading to zero findings: Incorrect API key provided: qa2739-fake."
 },
 {
  "t": "2026-12-04T18:25:52.361Z",
  "l": "warn",
  "c": "KodyRulesShardedAgent",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[kody-rules] the model provider refused PR#65 (AUTH_INVALID); the remaining shards were skipped instead of called"
 },
 {
  "t": "2026-12-04T18:25:52.362Z",
  "l": "info",
  "c": "KodyRulesShardedAgent",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[kody-rules-shard] prompt cache: 5 file shard(s) in 1 head group(s), 1 shared; 2 of 4 sibling(s) read their leader, 0 sent early; 3 wait(s), 2472 ms; 0 leader(s) released at the model's answer",
  "a": {
   "prNumber": 65,
   "fileShards": 5,
   "groups": 1,
   "sharedGroups": 1,
   "siblings": 4,
   "siblingsAfterLeader": 2,
   "siblingsEarly": 0,
   "idleWaits": 3,
   "idleWaitMs": 2472,
   "leadersReleasedAtAnswer": 0,
   "leaderHandovers": 2,
   "component": "KodyRulesShardedAgent",
   "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
   "teamId": "8aecb3fa-b4e5-46e4-99ea-cdcf7007363d",
   "originalCorrelationId": null
  }
 },
 {
  "t": "2026-12-04T18:25:52.366Z",
  "l": "error",
  "c": "ReviewOrchestratorService",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] kody-rules agent failed for PR#65"
 },
 {
  "t": "2026-12-04T18:26:23.596Z",
  "l": "info",
  "c": "ReviewOrchestratorService",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] generalist returned 0 suggestions in 32336ms"
 },
 {
  "t": "2026-12-04T18:26:23.597Z",
  "l": "error",
  "c": "ReviewOrchestratorService",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] kody-rules failed: Kody Rules could not be evaluated: all 6 rule check(s) failed to run. Your Kody Rules were not applied to this PR."
 },
 {
  "t": "2026-12-04T18:26:23.598Z",
  "l": "info",
  "c": "ReviewOrchestratorService",
  "org": "unknown",
  "m": "[AGENT] Orchestrator completed for PR#65: 0 suggestions, 1 failures, 0 incomplete in 32339ms"
 },
 {
  "t": "2026-12-04T18:26:23.600Z",
  "l": "info",
  "c": "AgentReviewStage",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] Reclassified severity for 0 suggestions (0 left unclassified, default kept)"
 },
 {
  "t": "2026-12-04T18:26:23.602Z",
  "l": "info",
  "c": "AgentReviewStage",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] Titled 0 suggestions (from summary 0, from body 0, over the ceiling 0, empty 0)"
 },
 {
  "t": "2026-12-04T18:26:23.602Z",
  "l": "info",
  "c": "AgentReviewStage",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] Formatted 0/0 suggestion contents"
 },
 {
  "t": "2026-12-04T18:26:23.603Z",
  "l": "info",
  "c": "AgentReviewStage",
  "org": "1376936a-961c-4267-862b-cbc19d309ce4",
  "m": "[AGENT] Shaped 0 suggestion bodies (fences removed 0, title repeat dropped 0, capped 0, titles rewritten 0, titles cut 0)"
 },
 {
  "t": "2026-12-04T18:27:10.956Z",
  "l": "info",
  "c": "ReviewOrchestratorService",
  "org": "unknown",
  "m": "[AGENT] Orchestrator completed for PR#52: 46 suggestions, 0 failures, 0 incomplete in 220512ms"
 }
]
```