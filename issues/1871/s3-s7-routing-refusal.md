# #1871 S3 + S7 — OpenRouter routing refusal (pinned provider) with custom PR messages (Bitbucket claude-athena PR #48)

BYOK: `open_router`, model `deepseek/deepseek-v4-flash`, credential settings `openrouterProviderOrder: ["anthropic"]`, `openrouterAllowFallbacks: false`. Test button result (API `test-byok-model`): `{"ok": true, "code": "ok", "latencyMs": 678, "verifiedBy": "catalog"}` (catalog check, passes; the review then fails).
Repo-level PR messages for S7: endReviewMessage ACTIVE `QA1871 custom end-review message: review finished, thanks!`; errorReviewMessage ACTIVE `QA1871 team note: ping #qa-1871 on Slack\nsecond line of the note`.

Execution `3fa7d885` status error (14:12:56 → 14:13:15 UTC). OpenRouter spend $0.

## Failure comment (raw markdown, first 20 lines)

```markdown
## Code Review Could Not Complete ⚠️

The review failed before suggestions could be generated.

**Reason:** The configured model is not available on the provider (open_router). Verify the model name in your settings.

open_router · deepseek/deepseek-v4-flash · HTTP 404 · generalist

Provider said: No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, featherless/fp8, parasail/fp8, azure/us.

After fixing the issue, comment `@kody review` on this PR to re-run the review.



QA1871 team note: ping #qa-1871 on Slack  
second line of the note


Kody Guide: Usage and Configuration

```

## Same comment as Bitbucket renders it (`content.html`, first part)

```html
<h2 id="markdown-header-code-review-could-not-complete">Code Review Could Not Complete ⚠️</h2>
<p>The review failed before suggestions could be generated.</p>
<p><strong>Reason:</strong> The configured model is not available on the provider (open_router). Verify the model name in your settings.</p>
<p>open_router · deepseek/deepseek-v4-flash · HTTP 404 · generalist</p>
<p>Provider said: No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, featherless/fp8, parasail/fp8, azure/us.</p>
<p>After fixing the issue, comment <code>@kody review</code> on this PR to re-run the review.</p>
<p>QA1871 team note: ping #qa-1871 on Slack<br>
second line of the note</p>
<p>Kody Guide: Usage and Configuration</p>
<p>Interacting with Kody</p>
<ul>
<li>
<p><strong>Request a Review:</strong> Ask Kody to review your PR manually by adding a comment with the <code>@kody start-review</code> command at the root of your PR.</p>
</li>
<li>
<p><strong>Validate Business Logic:</strong> Ask Kody to validate your code against business rules by adding a comment with the <code>@kody -v business-logic</code> command.</p>
</li>
<li>
<p><strong>Provide Feedback:</strong> Help Kody learn and improve by reacting to
```

## Log lines

```
2026-12-11T14:13:13.828Z warn ModelFailover [LLM-ERROR] code-review-generalist: "deepseek/deepseek-v4-flash" failed (MODEL_NOT_FOUND) — No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, featherless/fp8, parasail/fp8, azure/us.
2026-12-11T14:13:13.860Z warn ModelFailover [LLM-ERROR] kodus-rules-review-agent.shard: "deepseek/deepseek-v4-flash" failed (MODEL_NOT_FOUND) — No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Parameters removed featherless/fp8; Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, parasail/fp8, azure/us.
2026-12-11T14:13:13.865Z error ReviewOrchestratorService [AGENT] kody-rules agent failed for PR#48
2026-12-11T14:13:13.938Z warn ModelFailover [LLM-ERROR] code-review-generalist: "deepseek/deepseek-v4-flash" failed (MODEL_NOT_FOUND) — No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, featherless/fp8, parasail/fp8, azure/us.
2026-12-11T14:13:13.943Z warn ReviewOrchestratorService [AGENT] generalist agent failed for PR#48
2026-12-11T14:13:13.944Z warn ReviewOrchestratorService [AGENT] generalist failed: No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, featherless/fp8, parasail/fp8, azure/us.
2026-12-11T14:13:13.945Z error ReviewOrchestratorService [AGENT] kody-rules failed: Kody Rules could not be evaluated: all 1 rule check(s) failed to run. Your Kody Rules were not applied to this PR.
2026-12-11T14:13:14.053Z warn AggregateResultsStage No file analysis results to aggregate for PR#48
2026-12-11T14:13:14.054Z warn AggregateResultsStage No valid suggestions to aggregate for PR#48
2026-12-11T14:13:14.829Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "deepseek/deepseek-v4-flash" failed (MODEL_NOT_FOUND) — No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Parameters removed featherless/fp8; Filter by Fallback removed baidu/fp8, cohere/zdr/fp8, streamlake/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, parasail/fp8, azure/us.
2026-12-11T14:13:14.831Z warn CommentManagerService Error generateOverallComment pull request: PR#48
2026-12-11T14:13:14.916Z warn ModelFailover [LLM-ERROR] generateSummaryPR: "deepseek/deepseek-v4-flash" failed (MODEL_NOT_FOUND) — No endpoints found for deepseek/deepseek-v4-flash. Every candidate endpoint was removed during routing: Filter by Tier Endpoint Rows removed deepinfra/fp8/flex (Excluded tier endpoint rows the request did not opt into); Filter by Parameters removed featherless/fp8; Filter by Fallback removed streamlake/fp8, baidu/fp8, cohere/zdr/fp8, relace/fp4, deepinfra/fp8, siliconflow/fp8, deepinfra/fp8/priority, parasail/fp8, azure/us.
2026-12-11T14:13:14.918Z warn CommentManagerService Error generateOverallComment pull request: PR#48
2026-12-11T14:13:14.920Z warn CommentManagerService Error generateOverallComment pull request. Max retries exceeded: PR#48
2026-12-11T14:13:14.925Z warn UpdateCommentsAndGenerateSummaryStage Failed to generate summary for PR#48
2026-12-11T14:13:15.796Z error CodeReviewHandlerService Review failed for PR#48 - adding error reaction
```