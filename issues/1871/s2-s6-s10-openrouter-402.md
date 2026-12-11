# #1871 S2 / S10 / S6 / S8 — real OpenRouter 402 (Bitbucket claude-athena)

OpenRouter balance ≈ $0.09; BYOK model `z-ai/glm-5.4` with maxOutputTokens 65536 → OpenRouter refuses every call with 402 before running the model (`/credits` usage unchanged: 924.918361431 before and after).

## S2 — PR #45, opened 13:51:25 UTC, execution `1e5ad8f2` status error

```markdown
## Code Review Could Not Complete ⚠️

The review failed before suggestions could be generated.

**Reason:** The configured API key (open_router) is out of credits or has hit its billing limit. Top up the account or adjust the plan.

open_router · z-ai/glm-5.4 · HTTP 402 · generalist

Provider said: This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits

After fixing the issue, comment `@kody review` on this PR to re-run the review.

```

## S10 — `@kody review` on PR #45 at 13:52:20, execution `a41f2269` status error, new comment

```markdown
## Code Review Could Not Complete ⚠️

The review failed before suggestions could be generated.

**Reason:** The configured API key (open_router) is out of credits or has hit its billing limit. Top up the account or adjust the plan.

open_router · z-ai/glm-5.4 · HTTP 402 · generalist

Provider said: This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits

After fixing the issue, comment `@kody review` on this PR to re-run the review.

```

## S6 — PR #46, mixed routing: default/kodyRulesReview/prSummary → LiteLLM `opencode_go/deepseek-v4.1-flash`, codeReview → OpenRouter `z-ai/glm-5.4`; Kody Rule `qa1871: fees must never be negative` (path `qa1871/**`)

Execution `f70903d2` status error. Overall comment:

```markdown
## Code Review Could Not Complete ⚠️

The review failed before suggestions could be generated.

**Reason:** The configured API key (open_router) is out of credits or has hit its billing limit. Top up the account or adjust the plan.

open_router · z-ai/glm-5.4 · HTTP 402 · generalist

Provider said: This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits

After fixing the issue, comment `@kody review` on this PR to re-run the review.

```

Kody Rules finding still posted on the same PR (LiteLLM):

```markdown
`kody|code-review` `kody_rules` `severity-level|high`

**Late fee can go negative for invoices paid before the due date**

```

## `[LLM-ERROR]` / warn lines (observability_logs_ts, org filter)

```
2026-12-11T13:51:47.859Z warn ModelFailover [LLM-ERROR] code-review-generalist: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:51:48.062Z warn ModelFailover [LLM-ERROR] code-review-generalist: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:51:48.068Z warn ReviewOrchestratorService [AGENT] generalist agent failed for PR#45
2026-12-11T13:51:48.069Z warn ReviewOrchestratorService [AGENT] generalist failed: This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:51:48.166Z warn AggregateResultsStage No file analysis results to aggregate for PR#45
2026-12-11T13:51:48.167Z warn AggregateResultsStage No valid suggestions to aggregate for PR#45
2026-12-11T13:51:48.867Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:51:48.869Z warn CommentManagerService Error generateOverallComment pull request: PR#45
2026-12-11T13:51:49.363Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:51:49.365Z warn CommentManagerService Error generateOverallComment pull request: PR#45
2026-12-11T13:51:49.367Z warn CommentManagerService Error generateOverallComment pull request. Max retries exceeded: PR#45
2026-12-11T13:51:49.369Z warn UpdateCommentsAndGenerateSummaryStage Failed to generate summary for PR#45
2026-12-11T13:51:50.130Z error CodeReviewHandlerService Review failed for PR#45 - adding error reaction
2026-12-11T13:52:32.631Z warn ModelFailover [LLM-ERROR] code-review-generalist: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:52:32.803Z warn ModelFailover [LLM-ERROR] code-review-generalist: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:52:32.808Z warn ReviewOrchestratorService [AGENT] generalist agent failed for PR#45
2026-12-11T13:52:32.809Z warn ReviewOrchestratorService [AGENT] generalist failed: This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:52:32.917Z warn AggregateResultsStage No file analysis results to aggregate for PR#45
2026-12-11T13:52:32.917Z warn AggregateResultsStage No valid suggestions to aggregate for PR#45
2026-12-11T13:52:33.377Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:52:33.379Z warn CommentManagerService Error generateOverallComment pull request: PR#45
2026-12-11T13:52:33.519Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T13:52:33.521Z warn CommentManagerService Error generateOverallComment pull request: PR#45
2026-12-11T13:52:33.524Z warn CommentManagerService Error generateOverallComment pull request. Max retries exceeded: PR#45
2026-12-11T13:52:33.525Z warn UpdateCommentsAndGenerateSummaryStage Failed to generate summary for PR#45
2026-12-11T13:52:34.314Z error CodeReviewHandlerService Review failed for PR#45 - adding error reaction
2026-12-11T14:00:09.822Z warn ModelFailover [LLM-ERROR] code-review-generalist: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T14:00:10.128Z warn ModelFailover [LLM-ERROR] code-review-generalist: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T14:00:10.133Z warn ReviewOrchestratorService [AGENT] generalist agent failed for PR#46
2026-12-11T14:00:28.168Z warn ReviewOrchestratorService [AGENT] generalist failed: This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T14:00:28.359Z warn ModelFailover [LLM-ERROR] severity-classifier: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T14:00:28.620Z warn ModelFailover [LLM-ERROR] suggestion-formatter: "z-ai/glm-5.4" failed (QUOTA_EXCEEDED) — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits
2026-12-11T14:00:30.174Z warn AggregateResultsStage No valid suggestions to aggregate for PR#46
2026-12-11T14:00:42.622Z error CodeReviewHandlerService Review failed for PR#46 - adding error reaction
```

## Notification deliveries (Postgres `notification_deliveries`, event `byok.llm_errors_threshold`)

| uuid | channel | createdAt | body | metadata |
|---|---|---|---|---|
| 51aeb9f2 | email | 2026-12-11 14:00:12.161697 | Your open_router model returned 5 errors in the recent window. Reviews may be impacted. Latest error: HTTP 402 — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits. | `{"category": "QUOTA_EXCEEDED", "provider": "open_router", "windowEnd": "2026-12-11T14:00:09.818Z", "errorCount": 5, "httpStatus": 402, "sampleError": "This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits", "windowStart": "2026-12-11T13:51:47.856Z"}` |
| c56aff69 | in_app | 2026-12-11 14:00:12.296447 | Your open_router model returned 5 errors in the recent window. Reviews may be impacted. Latest error: HTTP 402 — This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits. | `{"category": "QUOTA_EXCEEDED", "provider": "open_router", "windowEnd": "2026-12-11T14:00:09.818Z", "errorCount": 5, "httpStatus": 402, "sampleError": "This request requires more credits, or fewer max_tokens. You requested up to 65536 tokens, but can only afford 18554. To increase, visit https://openrouter.ai/settings/credits and add more credits", "windowStart": "2026-12-11T13:51:47.856Z"}` |

## S8 banner

1280 px: https://kodustech.github.io/qa-evidence/issues/1871/s2-banner-1280.png

390 px: https://kodustech.github.io/qa-evidence/issues/1871/s2-banner-390.png — measured `documentElement.scrollWidth` 390 at viewport 390 (no horizontal scroll), banner 334 px wide.