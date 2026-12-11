# #1871 audit rerun A1 — OpenRouter 'Provider returned error' wrapping an upstream 429 (Bitbucket claude-athena PR #49)

## Direct OpenRouter probes ($0, free models, max_tokens 8)

| time (UTC) | model | status | error.message | metadata.provider_name | metadata.raw |
|---|---|---|---|---|---|
| 2026-12-11T14:25:44 | google/gemma-4-31b-it:free | 200 | OK model=google/gemma-4-31b-it:free provider=Google AI Studio usage=0 |  |  |
| 2026-12-11T14:25:44 | liquid/lfm-3-1.7b:free | 429 | Provider returned error | Liquid | liquid/lfm-3-1.7b:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: https://openrouter.ai/workspaces/default/byok |
| 2026-12-11T14:25:51 | google/gemma-4-31b-it:free | 429 | Provider returned error | Google AI Studio | google/gemma-4-31b-it:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: https://openrouter.ai/workspaces/default/byok |
| 2026-12-11T14:25:52 | liquid/lfm-3-1.7b:free | 429 | Provider returned error | Liquid | liquid/lfm-3-1.7b:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: https://openrouter.ai/workspaces/default/byok |
| 2026-12-11T14:25:57 | google/gemma-4-31b-it:free | 429 | Provider returned error | Google AI Studio | google/gemma-4-31b-it:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: https://openrouter.ai/workspaces/default/byok |
| 2026-12-11T14:25:59 | liquid/lfm-3-1.7b:free | 429 | Provider returned error | Liquid | liquid/lfm-3-1.7b:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: https://openrouter.ai/workspaces/default/byok |

## Review

BYOK `open_router` `liquid/lfm-3-1.7b:free`, effort low. Execution `6fc3e199` error (14:26:30 → 14:28:16 UTC), $0. The AI SDK retried and wrapped the 429s in a RetryError ("Failed after 9 attempts. Last error: Provider returned error").

### Failure comment (raw markdown, first 10 lines)

```markdown
## Code Review Could Not Complete ⚠️

The review failed before suggestions could be generated.

**Reason:** Rate limit reached on the provider (open_router). Try again in a few minutes.

open_router · liquid/lfm-3-1.7b:free · HTTP 429 · generalist

Provider said: Liquid: liquid/lfm-3-1.7b:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: https://openrouter.ai/workspaces/default/byok

```

### As Bitbucket renders it

```html
<h2 id="markdown-header-code-review-could-not-complete">Code Review Could Not Complete ⚠️</h2>
<p>The review failed before suggestions could be generated.</p>
<p><strong>Reason:</strong> Rate limit reached on the provider (open_router). Try again in a few minutes.</p>
<p>open_router · liquid/lfm-3-1.7b:free · HTTP 429 · generalist</p>
<p>Provider said: Liquid: liquid/lfm-3-1.7b:free is temporarily rate-limited upstream. Please retry shortly, or add your own provider key to use your own limits: <a href="https://openrouter.ai/workspaces/default/byok" rel="nofollow" class="ap-connect-link">https://openrouter.ai/workspaces/default/byok</a></p>
<p>After fixing the issue, comment <code>@kody review</code> on this PR to re-run the review.</p>
<p>Kody Guide: Usage and Configuration</p>
<p>Interacting with Kody</p>
<ul>
<li>
<p><strong>Request a Review:</strong> Ask Kody to review your PR manuall
```

## Log lines (org filter): the log keeps the SDK message; the comment reads the upstream answer

```
2026-12-11T14:27:41.339Z warn ModelFailover [LLM-ERROR] code-review-generalist: "liquid/lfm-3-1.7b:free" failed (RATE_LIMIT) — Failed after 9 attempts. Last error: Provider returned error
2026-12-11T14:27:55.942Z warn ModelFailover [LLM-ERROR] code-review-generalist: "liquid/lfm-3-1.7b:free" failed (RATE_LIMIT) — Failed after 9 attempts. Last error: Provider returned error
2026-12-11T14:27:55.950Z error ReviewOrchestratorService [AGENT] generalist agent failed for PR#49
2026-12-11T14:27:55.951Z error ReviewOrchestratorService [AGENT] generalist failed: Failed after 9 attempts. Last error: Provider returned error
2026-12-11T14:27:56.109Z warn AggregateResultsStage No file analysis results to aggregate for PR#49
2026-12-11T14:27:56.110Z warn AggregateResultsStage No valid suggestions to aggregate for PR#49
2026-12-11T14:28:11.036Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "liquid/lfm-3-1.7b:free" failed (RATE_LIMIT) — Provider returned error
2026-12-11T14:28:11.038Z error CommentManagerService Error generateOverallComment pull request: PR#49
2026-12-11T14:28:15.454Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "liquid/lfm-3-1.7b:free" failed (RATE_LIMIT) — Rate limit exceeded: free-models-per-min. 
2026-12-11T14:28:15.456Z error CommentManagerService Error generateOverallComment pull request: PR#49
2026-12-11T14:28:15.458Z error CommentManagerService Error generateOverallComment pull request. Max retries exceeded: PR#49
2026-12-11T14:28:15.459Z error UpdateCommentsAndGenerateSummaryStage Failed to generate summary for PR#49
2026-12-11T14:28:16.295Z error CodeReviewHandlerService Review failed for PR#49 - adding error reaction
```