# S7 — Bitbucket PR 41, automatic review off: @kody start-review (fails), push C2, @kody review

Org: jr-claude-bitbucket (slot a). PR: kodustech/claude-athena #41. Raw query output, saved at read time. Emails/tokens not present.

## observability_logs_ts (metadata.organizationId = org, window from 2026-12-05T17:19:30Z)
```
2026-12-05T17:20:28.486Z info KodyRulesReuseService [kody-rules-reuse] decision for PR#41: ran (previous_not_error) {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41, "executionUuid": "1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409", "decision": "ran", "reason": "previous_not_error"}
2026-12-05T17:20:57.313Z info KodyRulesShardedAgent [AGENT] kodus-rules-review-agent (sharded) done for PR#41: 2 suggestions (2 confirmed across 2 shards; 0 detector candidate(s) offered; lookup 0 grep / 0 read / 0 exists) in 28824ms {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41}
2026-12-05T17:20:57.314Z warn ReviewOrchestratorService [AGENT] generalist failed: The requested model 'opencode_go/deepseek-v3-retired-qa2412' is not available for this API key, or the model name is invalid. Check the models available to you and try again. {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41}
2026-12-05T17:20:57.337Z info KodyRulesReuseService [kody-rules-reuse] mark written for PR#41 {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41, "executionUuid": "1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409", "ruleFindings": 2, "headSha": "0f9c87d53e32f140761b7b73ec331211adc9d518", "baseRef": "main"}
2026-12-05T17:21:12.022Z info RequestChangesOrApproveStage Finished processing PR#41 {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "lineCommentsCount": 1}
2026-12-05T17:21:12.501Z error CodeReviewHandlerService Review failed for PR#41 - adding error reaction {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056"}
2026-12-05T17:22:25.181Z info KodyRulesReuseService [kody-rules-reuse] decision for PR#41: ran (previous_not_error) {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41, "executionUuid": "447bfbc2-b9d3-4c29-b48e-c46d4957c684", "decision": "ran", "reason": "previous_not_error"}
2026-12-05T17:23:08.666Z info KodyRulesShardedAgent [AGENT] kodus-rules-review-agent (sharded) done for PR#41: 2 suggestions (2 confirmed across 2 shards; 0 detector candidate(s) offered; lookup 0 grep / 0 read / 0 exists) in 43484ms {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41}
2026-12-05T17:23:08.667Z warn ReviewOrchestratorService [AGENT] generalist failed: The requested model 'opencode_go/deepseek-v3-retired-qa2412' is not available for this API key, or the model name is invalid. Check the models available to you and try again. {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41}
2026-12-05T17:23:08.688Z info KodyRulesReuseService [kody-rules-reuse] mark written for PR#41 {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "prNumber": 41, "executionUuid": "447bfbc2-b9d3-4c29-b48e-c46d4957c684", "ruleFindings": 2, "headSha": "27744f67ab889e8cf5225a74854d2b748621e7e2", "baseRef": "main"}
2026-12-05T17:23:18.278Z info RequestChangesOrApproveStage Finished processing PR#41 {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056", "lineCommentsCount": 0}
2026-12-05T17:23:18.787Z error CodeReviewHandlerService Review failed for PR#41 - adding error reaction {"organizationId": "2b4fdd21-4a09-4464-80bd-f4417ec8843a", "teamId": "c2bc10db-ec00-41fb-9c77-c8e91f7b6056"}
```

## Postgres automation_execution + stage rows (AgentReview::kody-rules-reuse, comment stages)
```
c354dd73-f217-489c-8b1f-f3946606687d | skipped | System | 17:19:49 | d58f41d7-f34e-41f4-8945-e789a623f5ce |  |  | 
1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409 | error | command | 17:20:03 | d58f41d7-f34e-41f4-8945-e789a623f5ce | AgentReview::kody-rules-reuse | success | {"label": "Kody Rules checked; a retry of this commit reuses them", "baseRef": "main", "headSha": "0f9c87d53e32f140761b7b73ec331211adc9d518", "visibility": "secondary", "ruleFindings": 2}
1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409 | error | command | 17:20:03 | d58f41d7-f34e-41f4-8945-e789a623f5ce | CreatePrLevelCommentsStage | success | {"label": "Posting PR Comments (1 comments)", "visibility": "primary", "suggestionsSaved": true}
1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409 | error | command | 17:20:03 | d58f41d7-f34e-41f4-8945-e789a623f5ce | CreateFileCommentsStage | success | {"label": "Posting File Comments (1 comments)", "visibility": "primary", "suggestionsSaved": true}
a3506db3-818e-498f-a2b2-a4f6dbc75b99 | skipped | System | 17:21:43 | d58f41d7-f34e-41f4-8945-e789a623f5ce |  |  | 
447bfbc2-b9d3-4c29-b48e-c46d4957c684 | error | command | 17:22:07 | d58f41d7-f34e-41f4-8945-e789a623f5ce | AgentReview::kody-rules-reuse | success | {"label": "Kody Rules checked; a retry of this commit reuses them", "baseRef": "main", "headSha": "27744f67ab889e8cf5225a74854d2b748621e7e2", "visibility": "secondary", "ruleFindings": 2}
447bfbc2-b9d3-4c29-b48e-c46d4957c684 | error | command | 17:22:07 | d58f41d7-f34e-41f4-8945-e789a623f5ce | CreatePrLevelCommentsStage | success | {"label": "Posting PR Comments (1 comments)", "visibility": "primary", "suggestionsSaved": true}
447bfbc2-b9d3-4c29-b48e-c46d4957c684 | error | command | 17:22:07 | d58f41d7-f34e-41f4-8945-e789a623f5ce | CreateFileCommentsStage | success | {"label": "Posting File Comments (No suggestions)", "visibility": "primary", "suggestionsSaved": true}
```

## Mongo pullRequests suggestions (projection)
```
{"lvl": "file", "path": "qa2412/guardians/guardian-contacts.ts", "label": "kody_rules", "exec": "1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409", "deliv": "sent", "cid": 918636844, "line": 17, "sev": "high", "sum": "Empty catch block silently swallows contacts parse failure"}
{"lvl": "file", "path": "qa2412/guardians/guardian-contacts.ts", "label": "kody_rules", "exec": "447bfbc2-b9d3-4c29-b48e-c46d4957c684", "prio": "discarded-by-repeat", "deliv": "not_sent", "line": 17, "sev": "high", "sum": "Empty catch silently swallows contacts export parse failures"}
{"lvl": "pr", "label": "kody_rules", "exec": "1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409", "prio": "prioritized", "deliv": "sent", "cid": 918636842, "sev": "high", "sum": "PR description does not reference an issue"}
{"lvl": "pr", "label": "kody_rules", "exec": "447bfbc2-b9d3-4c29-b48e-c46d4957c684", "prio": "prioritized", "deliv": "sent", "cid": 918637048, "sev": "high", "sum": "PR description does not reference an issue"}
```

## PR comments (provider API)
```
[None:None] @kody start-review
[None:None] ## Code Review Could Not Complete ⚠️  The review failed before suggestions could be generated.  **Reason:** The configured API key (openai_compatible) appears invalid or lacks permission. Check the key in your settings.  openai_compatible · opencode_go/deepseek-v3-retired-qa2412 · HTTP 403 · generalist  Provider said: The requested model 'opencode_go/deepseek-v3-retired-qa2412' is not available for this API key, or the model name is invalid. Check the models available to you and try again.  After fixing the issue, comment `@kody review` on this PR to re-run the review.     Kody Guide: Usage an
[None:None] `kody|code-review` `kody_rules` `severity-level|high`  **PR description does not reference an issue**  The PR description explains the change but never references an issue. Add a reference such as `#123` (or the relevant tracker link) so the change is traceable to its issue.  Kody rule violation: [qa\-2412 R2: PR references an issue](https://qa.web.kodus.io/settings/code-review/3ac23d16-5601-42e4-91b0-f71b5724c441/kody-rules/bdbd4b93-4f4f-4686-8a80-e57adeec17de?teamId=c2bc10db-ec00-41fb-9c77-c8e91f7b6056)
[None:None] `kody|code-review` **Prompt for LLM**: copy into your coding agent  ```text PR description does not reference an issue  The PR description explains the change but never references an issue. Add a reference such as `#123` (or the relevant tracker link) so the change is traceable to its issue.  Kody rule violation: [qa\-2412 R2: PR references an issue](https://qa.web.kodus.io/settings/code-review/3ac23d16-5601-42e4-91b0-f71b5724c441/kody-rules/bdbd4b93-4f4f-4686-8a80-e57adeec17de?teamId=c2bc10db-ec00-41fb-9c77-c8e91f7b6056) ```
[qa2412/guardians/guardian-contacts.ts:17] `kody|code-review` `kody_rules` `severity-level|high`  **Empty catch block silently swallows contacts parse failure**  The catch block here is empty, so a malformed or failed contacts export is silently swallowed and loadGuardianContacts returns an empty list with no trace of the problem. Log the error (or rethrow it) so the failure is visible.  Kody rule violation: [qa\-2412 R1: no empty catch](https://qa.web.kodus.io/settings/code-review/3ac23d16-5601-42e4-91b0-f71b5724c441/kody-rules/c269eb51-63dc-466d-aee6-064af56a6686?teamId=c2bc10db-ec00-41fb-9c77-c8e91f7b6056)  Was this suggestion helpf
[qa2412/guardians/guardian-contacts.ts:17] `kody|code-review` **Prompt for LLM**: copy into your coding agent  ```text File qa2412/guardians/guardian-contacts.ts, lines 17-18:  Empty catch block silently swallows contacts parse failure  The catch block here is empty, so a malformed or failed contacts export is silently swallowed and loadGuardianContacts returns an empty list with no trace of the problem. Log the error (or rethrow it) so the failure is visible.  Kody rule violation: [qa\-2412 R1: no empty catch](https://qa.web.kodus.io/settings/code-review/3ac23d16-5601-42e4-91b0-f71b5724c441/kody-rules/c269eb51-63dc-466d-aee6-064af56a6
[None:None] [😕](https://docs.kodus.io/how_to_use/en/code_review/flow#what-each-emoji-means)
[None:None] @kody review
[None:None] ## Code Review Could Not Complete ⚠️  The review failed before suggestions could be generated.  **Reason:** The configured API key (openai_compatible) appears invalid or lacks permission. Check the key in your settings.  openai_compatible · opencode_go/deepseek-v3-retired-qa2412 · HTTP 403 · generalist  Provider said: The requested model 'opencode_go/deepseek-v3-retired-qa2412' is not available for this API key, or the model name is invalid. Check the models available to you and try again.  After fixing the issue, comment `@kody review` on this PR to re-run the review.     Kody Guide: Usage an
[None:None] `kody|code-review` `kody_rules` `severity-level|high`  **PR description does not reference an issue**  The PR description explains the change but contains no issue reference (e.g. `#123` or a tracker link), so the work can't be traced back to its issue. Add a reference to the issue this change addresses.  Kody rule violation: [qa\-2412 R2: PR references an issue](https://qa.web.kodus.io/settings/code-review/3ac23d16-5601-42e4-91b0-f71b5724c441/kody-rules/bdbd4b93-4f4f-4686-8a80-e57adeec17de?teamId=c2bc10db-ec00-41fb-9c77-c8e91f7b6056)
[None:None] `kody|code-review` **Prompt for LLM**: copy into your coding agent  ```text PR description does not reference an issue  The PR description explains the change but contains no issue reference (e.g. `#123` or a tracker link), so the work can't be traced back to its issue. Add a reference to the issue this change addresses.  Kody rule violation: [qa\-2412 R2: PR references an issue](https://qa.web.kodus.io/settings/code-review/3ac23d16-5601-42e4-91b0-f71b5724c441/kody-rules/bdbd4b93-4f4f-4686-8a80-e57adeec17de?teamId=c2bc10db-ec00-41fb-9c77-c8e91f7b6056) ```
[None:None] [😕](https://docs.kodus.io/how_to_use/en/code_review/flow#what-each-emoji-means)
```

## All automation_execution rows of PR 41 (incl. skipped)
```
c354dd73-f217-489c-8b1f-f3946606687d | skipped | 17:19:49
1bdc9a7f-49b3-48e2-9074-e4b1e8cbd409 | error | 17:20:03
a3506db3-818e-498f-a2b2-a4f6dbc75b99 | skipped | 17:21:43
447bfbc2-b9d3-4c29-b48e-c46d4957c684 | error | 17:22:07
```
