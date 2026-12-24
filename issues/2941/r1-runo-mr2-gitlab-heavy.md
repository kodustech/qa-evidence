# GitLab MR 2 (Heavy mode): notes Kody posted

| created (UTC) | note type | resolvable | position (new_path:new_line) | first line of the finding |
|---|---|---|---|---|
| 2026-12-24T00:07:20 | Note | False | none (general MR comment) | [Access your configuration settings here.](http://localhost:3000/settings/code-review/global/general) / </details> |
| 2026-12-24T00:09:30 | DiscussionNote | True | none (general MR comment) | Restore reserved stock when payment fails / `orders/checkout.py:42` — Reserved stock stays permanently depleted after a failed charge, |
| 2026-12-24T00:09:31 | DiffNote | True | orders/discounts.py:28 | Coupon expiry check is inverted, rejecting valid and accepting expired coupons / Every valid coupon falls back to the loyalty discount and expired coupons are honored, bec |

## Worker log, review of MR 2 (Heavy)

```
INFO [2026-12-24 00:07:43.223 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#2: generalist
    context: "ReviewOrchestratorService"
    prNumber: 2
    agents: [
      "generalist"
    ]
    filesCount: 2
INFO [2026-12-24 00:07:43.226 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent using model: openai_compatible:opencode_go/deepseek-v4.1-flash
    context: "kodus-generalist-review-agent"
INFO [2026-12-24 00:07:43.226 +0000]: SYS:[GeneralistAgentProvider] info - GeneralistAgentProvider - [AGENT] Generalist finder settings for openai_compatible:opencode_go/deepseek-v4.1-flash: family=deepseek, maxSteps=20, synthesisRescue=true
--
INFO [2026-12-24 00:09:12.296 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [DEDUP] PR#2: 9 → 2 (removed 7 duplicates, 2 groups merged)
    context: "AgentReviewStage"
INFO [2026-12-24 00:09:12.298 +0000]: SYS:[ReasoningOptions] info - buildProviderOptions - [thinking] providerOptions resolved
    context: "buildProviderOptions"
    runName: "severity-classifier"
    provider: "openai_compatible"
    modelName: "opencode_go/deepseek-v4.1-flash"
    reasoningEffort: "low"
    hasOverride: false
    reasoningPayload: {
      "openaiCompatible": {
--
INFO [2026-12-24 00:09:30.383 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Finding for orders/checkout.py: comment span 42-44 holds no added line and lines 42-44 touch removed lines — delivering it as a PR-level comment (GitLab)
    context: "AgentReviewStage"
    organizationId: "acf2d3e1-9b35-48af-b986-0a850914468f"
    teamId: "82f77fb0-5e7c-4e44-a096-006b109f2b1f"
    prNumber: 2
    relevantFile: "orders/checkout.py"
    commentSpan: [
      42,
      44
    ]
    findingLines: [
      42,
      44
--
INFO [2026-12-24 00:09:30.717 +0000]: SYS:[CreatePrLevelCommentsStage] info - CreatePrLevelCommentsStage - Successfully created 1 PR-level comments for PR#2
    context: "CreatePrLevelCommentsStage"
    prNumber: 2
    organizationAndTeamData: {
      "teamId": "82f77fb0-5e7c-4e44-a096-006b109f2b1f",
      "integrationId": "3373b4db-d1ad-44ff-9325-034a44a4a068",
      "organizationId": "acf2d3e1-9b35-48af-b986-0a850914468f",
      "organizationName": "qa-2941-runo-gitlab-yRk09c8HxnkaI5Wl"
    }
    suggestionsCount: 1
    commentsCreated: 1
    commentsFailed: 0
INFO [2026-12-24 00:09:30.725 +0000]: SYS:[CreatePrLevelCommentsStage] info - CreatePrLevelCommentsStage - Saved 1 PR level suggestions to database
--
INFO [2026-12-24 00:09:32.033 +0000]: SYS:[GitlabService] info - GitlabService - Created line comment for PR#2
    context: "GitlabService"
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
--
INFO [2026-12-24 00:09:32.421 +0000]: SYS:[AggregateResultsStage] info - AggregateResultsStage - Aggregated 1 valid suggestions, 0 discarded suggestions
    context: "AggregateResultsStage"
    organizationAndTeamData: {
      "teamId": "82f77fb0-5e7c-4e44-a096-006b109f2b1f",
      "integrationId": "3373b4db-d1ad-44ff-9325-034a44a4a068",
      "organizationId": "acf2d3e1-9b35-48af-b986-0a850914468f",
      "organizationName": "qa-2941-runo-gitlab-yRk09c8HxnkaI5Wl"
    }
    prNumber: 2
WARN [2026-12-24 00:09:32.422 +0000]: SYS:[AggregateResultsStage] warn - AggregateResultsStage - No valid suggestions to aggregate for PR#2
    context: "AggregateResultsStage"
--
    heavy: true
INFO [2026-12-24 00:09:40.555 +0000]: SYS:[observability] info - ObservabilitySystem - [TRACE] workflow.job.consume
    context: "ObservabilitySystem"
    duration: "141850ms"
    status: "ok"
INFO [2026-12-24 00:09:40.878 +0000]: SYS:[OutboxRelayService] info - OutboxRelayService - Processing outbox batch
    context: "OutboxRelayService"
    count: 1
INFO [2026-12-24 00:09:40.879 +0000]: SYS:[mongodb-exporter] info - MongoDBExporter - Flushed 1 critical LLM spans
    context: "MongoDBExporter"
```
