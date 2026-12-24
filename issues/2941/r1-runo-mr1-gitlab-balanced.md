# GitLab MR 1 (sartorijr/qa-2941-removal-only): notes Kody posted

Read through the GitLab discussions API after the first review and the incremental push. One row per non-system note.

| created (UTC) | note type | resolvable | position (new_path:new_line) | title |
|---|---|---|---|---|
| 2026-12-23T23:54:57 | Note | False | none (general MR comment) | Great news! |
| 2026-12-23T23:56:36 | DiscussionNote | True | none (general MR comment) | PaymentFailed handler leaks reserved stock |
| 2026-12-23T23:56:36 | DiffNote | True | orders/discounts.py:28 | Coupon expiry check is inverted |

## Body of the general MR comment (the removal finding)

````markdown
![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)

**PaymentFailed handler leaks reserved stock**

`orders/checkout.py:40` — The stock reserved by `reserve_stock(order)` stays permanently decremented, and `cancel_order` only restocks `paid` orders, so declined payments never release it. Restore the `inventory.restock` loop before setting the status to "failed".
````

## Worker log, first review of MR 1 (commit 71952a0, Balanced)

```
INFO [2026-12-23 23:56:35.832 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Finding for orders/checkout.py: comment span 40-44 holds no added line and lines 40-44 touch removed lines — delivering it as a PR-level comment (GitLab)
    context: "AgentReviewStage"
    version: "local"
    organizationId: "acf2d3e1-9b35-48af-b986-0a850914468f"
    teamId: "82f77fb0-5e7c-4e44-a096-006b109f2b1f"
    prNumber: 1
    relevantFile: "orders/checkout.py"
    commentSpan: [
      40,
      44
    ]
    findingLines: [
      40,
      44
    ]
INFO [2026-12-23 23:56:35.841 +0000]: SYS:[PipelineExecutor] info - PipelineExecutor - Stage 'AgentReviewStage' completed in 93132ms: 0a17839f-8ed3-494a-8911-ae72b5d8dff1
--
INFO [2026-12-23 23:56:36.228 +0000]: SYS:[CommentManagerService] info - CommentManagerService - Created PR-level comment for suggestion b10e2852-ad32-4f1f-9835-5bdc171c1b07
    context: "CommentManagerService"
    version: "local"
    suggestionId: "b10e2852-ad32-4f1f-9835-5bdc171c1b07"
    commentId: "ecaa057771a2295588376ceddebd4145e0087447"
    category: "bug"
    severity: "high"
    pullRequestNumber: 1
INFO [2026-12-23 23:56:36.229 +0000]: SYS:[CreatePrLevelCommentsStage] info - CreatePrLevelCommentsStage - Successfully created 1 PR-level comments for PR#1
    context: "CreatePrLevelCommentsStage"
    version: "local"
    prNumber: 1
    organizationAndTeamData: {
      "teamId": "82f77fb0-5e7c-4e44-a096-006b109f2b1f",
      "integrationId": "3373b4db-d1ad-44ff-9325-034a44a4a068",
      "organizationId": "acf2d3e1-9b35-48af-b986-0a850914468f",
      "organizationName": "qa-2941-runo-gitlab-yRk09c8HxnkaI5Wl"
    }
    suggestionsCount: 1
    commentsCreated: 1
    commentsFailed: 0
INFO [2026-12-23 23:56:36.238 +0000]: SYS:[CreatePrLevelCommentsStage] info - CreatePrLevelCommentsStage - Saved 1 PR level suggestions to database
    context: "CreatePrLevelCommentsStage"
--
INFO [2026-12-23 23:56:37.140 +0000]: SYS:[GitlabService] info - GitlabService - Created line comment for PR#1
    context: "GitlabService"
    version: "local"
    organizationAndTeamData: {
      "teamId": "82f77fb0-5e7c-4e44-a096-006b109f2b1f",
      "integrationId": "3373b4db-d1ad-44ff-9325-034a44a4a068",
      "organizationId": "acf2d3e1-9b35-48af-b986-0a850914468f",
      "organizationName": "qa-2941-runo-gitlab-yRk09c8HxnkaI5Wl"
    }
    repository: {
      "name": "qa-2941-removal-only",
      "id": "90688851",
      "language": "Python"
    }
    commit: {
      "sha": "71952a05fc6950e1e09c1bf8c865eeece5b34864"
```

## Mongo pullRequests record for MR 1

```
PR 1 sartorijr/qa-2941-removal-only
prLevelSuggestions [{"id":"b10e2852-ad32-4f1f-9835-5bdc171c1b07","label":"bug","severity":"high","relevantFile":"orders/checkout.py","deliveryStatus":"sent","priorityStatus":"prioritized","comment":{"id":"ecaa057771a2295588376ceddebd4145e0087447"},"title":"PaymentFailed handler leaks reserved stock"}]
file orders/checkout.py []
file orders/discounts.py [{"id":"24036d8d-a316-4f50-bcf3-8ee9488d5afd","relevantLinesStart":27,"relevantLinesEnd":28,"deliveryStatus":"sent","implementationStatus":"not_implemented","title":"Coupon expiry check is inverted"}]
```

## GitLab MR 1: incremental review after a push (commit ae032f5, a one-line swap of the logger call)

```
INFO [2026-12-24 00:06:00.272 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 0 failures, 0 incomplete in 35205ms
INFO [2026-12-24 00:06:00.308 +0000]: SYS:[CreatePrLevelCommentsStage] info - CreatePrLevelCommentsStage - No PR-level suggestions to process for PR#1
INFO [2026-12-24 00:06:00.338 +0000]: SYS:[CreateFileCommentsStage] info - CreateFileCommentsStage - No file-level suggestions to process for PR#1
INFO [2026-12-24 00:06:00.581 +0000]: SYS:[CreateFileCommentsStage] info - CreateFileCommentsStage - Saved PR#1 with 1 files and 0 discarded suggestions
WARN [2026-12-24 00:06:00.599 +0000]: SYS:[AggregateResultsStage] warn - AggregateResultsStage - No valid suggestions to aggregate for PR#1
INFO [2026-12-24 00:06:02.728 +0000]: SYS:[AutomationCodeReviewService] info - AutomationCodeReviewService - Successfully handled pull request for PR#1
```

MR 1 still holds the same 3 Kody notes after this push (no new comment, no repeat).
