# R1 + S20: Azure claude-athena PR 245 (jr-claude-azure), old-team stored keys + retired keys in kodus-config.yml

Setup: stored row seeded (global `{groupingMode:full, limitationType:pr, maxSuggestions:6, severityLimits:{high:5,medium:3}}`, athena `{groupingMode:full, limitationType:file, maxSuggestions:5, severityLevelFilter:medium}`, dir src retired-only), athena prefer-file on, root `kodus-config.yml` = `suggestionControl: {groupingMode: smart, limitationType: pr, maxSuggestions: 3, severityLevelFilter: medium}`. Kody Rule (low, `qa2454/**`, no console.log); `applyFiltersToKodyRules` false (default). BYOK DeepSeek V4.1 Flash via LiteLLM, effort low.
PR: https://dev.azure.com/kodus/Kodus%20QA/_git/claude-athena/pullrequest/245 (4 files, ~14 seeded bugs + 2 console.log + a missing semicolon nit)

Provider: 16 inline Kody threads + "Code Review Completed" (more than maxSuggestions 3/5/6 at every level). The low-severity Kody Rules comment (console.log) is posted despite threshold medium.

Mongo `pullRequests` (number 245), 16 suggestions: {'None/sent': 16}. No `discarded-by-quantity` / `discarded-by-clustering` / `prioritized-by-clustering`.
- high / bug / priorityStatus=None / delivery=sent / attendance.repository.ts:15 | Loop bound `i <= rows.length` reads undefined row and throws
- medium / performance / priorityStatus=None / delivery=sent / attendance.repository.ts:14 | markMany issues one INSERT per row and loops one element past the end
- high / bug / priorityStatus=None / delivery=sent / enrollment.service.ts:21 | Capacity check off by one allows enrollment beyond course capacity
- high / bug / priorityStatus=None / delivery=sent / enrollment.service.ts:26 | enroll does not await save, returning unpersisted entity
- high / bug / priorityStatus=None / delivery=sent / enrollment.service.ts:21 | Concurrent enroll calls can exceed course capacity
- high / security / priorityStatus=None / delivery=sent / enrollment.service.ts:31 | SQL injection via interpolated name in findByStudentName query
- medium / bug / priorityStatus=None / delivery=sent / enrollment.service.ts:44 | withdraw decrements enrolledCount that enroll never increments
- medium / bug / priorityStatus=None / delivery=sent / enrollment.service.ts:18 | Null course dereferenced in enroll, causing 500 instead of 404
- medium / bug / priorityStatus=None / delivery=sent / grades.controller.ts:9 | Default page=1 skips the first page of grades
- medium / performance / priorityStatus=None / delivery=sent / grades.controller.ts:12 | list() loads the entire grades table and paginates in memory
- medium / bug / priorityStatus=None / delivery=sent / grades.controller.ts:10 | Validate page and size before slicing to avoid NaN or negative offsets
- medium / bug / priorityStatus=None / delivery=sent / grades.controller.ts:28 | Average endpoint returns NaN for students with no grades
- low / kody_rules / priorityStatus=None / delivery=sent / grades.controller.ts:19 | console.log call in grades controller violates no-console rule
- high / bug / priorityStatus=None / delivery=sent / tuition.service.ts:19 | Lost update: balanceCents read before await and written back non-atomically
- medium / bug / priorityStatus=None / delivery=sent / tuition.service.ts:25 | discountFor uses Math.max, giving at least 30% instead of capping at 30%
- medium / bug / priorityStatus=None / delivery=sent / tuition.service.ts:15 | Unknown invoice id is dereferenced without an existence check

Not exercised inside R1: a low non-rule finding (the model produced none), so the `discarded-by-severity` branch for non-rule suggestions was not hit here (it was in R2).

`observability_logs_ts` (org filter, pipeline 18a0f168):
```
2026-12-05T17:10:17.232Z info PipelineExecutor Starting pipeline: CodeReviewPipeline (ID: 18a0f168-bf47-4bc9-8f40-fc32d8884030)
2026-12-05T17:10:17.393Z info PipelineExecutor Stage 'ValidatePrerequisitesStage' completed in 160ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:17.923Z info PipelineExecutor Stage 'ValidateNewCommitsStage' completed in 530ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:18.894Z info PipelineExecutor Stage 'ResolveConfigStage' completed in 969ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:18.916Z info PipelineExecutor Stage 'ValidateConfigStage' completed in 22ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:18.936Z info PipelineExecutor Stage 'AssessPrRiskStage' completed in 19ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:18.936Z info PipelineExecutor Stage 'ResolveRiskRoutingStage' completed in 0ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:19.308Z info PipelineExecutor Stage 'FetchChangedFilesStage' completed in 371ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:19.349Z info PipelineExecutor Stage 'LoadExternalContextStage' completed in 39ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:19.367Z info PipelineExecutor Stage 'LoadCiEvidenceStage' completed in 17ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:19.634Z info PipelineExecutor Stage 'InitialCommentStage' completed in 267ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:19.647Z info PipelineExecutor Stage 'BusinessLogicValidationStage' completed in 13ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:23.497Z info PipelineExecutor Stage 'CreateSandboxStage' completed in 3849ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:10:23.531Z info PipelineExecutor Stage 'RunAnalyzersStage' completed in 33ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:14:32.878Z info AgentReviewStage [AGENT] Reclassified severity for 16 suggestions (0 left unclassified, default kept)
2026-12-05T17:15:07.310Z info PipelineExecutor Stage 'AgentReviewStage' completed in 283778ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:07.319Z info PipelineExecutor Stage 'AwaitBusinessLogicValidationStage' completed in 8ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:07.340Z info PipelineExecutor Stage 'CreatePrLevelCommentsStage' completed in 20ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:07.360Z info PipelineExecutor Stage 'ValidateSuggestionsStage' completed in 19ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:12.037Z info PipelineExecutor Stage 'CreateFileCommentsStage' completed in 4676ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:12.059Z info PipelineExecutor Stage 'AggregateResultsStage' completed in 21ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:28.566Z info PipelineExecutor Stage 'UpdateCommentsAndGenerateSummaryStage' completed in 16506ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:28.583Z info PipelineExecutor Stage 'DecidePrApprovalStage' completed in 17ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:28.601Z info PipelineExecutor Stage 'RequestChangesOrApproveStage' completed in 17ms: 18a0f168-bf47-4bc9-8f40-fc32d8884030
2026-12-05T17:15:28.602Z info PipelineExecutor Finished pipeline: CodeReviewPipeline (ID: 18a0f168-bf47-4bc9-8f40-fc32d8884030)
```
No error-level lines for the org in the window; pipeline finished.

## S20
`observability_telemetry` span names 17:10:17-17:15:30Z (whole QA): code-review-generalist(-verify), code-review-enrich, kodus-rules-review-agent.shard, code-review-kody-rule-verify / evidence-verdict, severity-classifier, suggestion-formatter, code-review::dedup, code-review::repeat-check, dedup-tiebreak, CommentManagerService::generateSummaryPR. No clustering span (`repeatedCodeReviewSuggestionClustering`) or prioritization run.
