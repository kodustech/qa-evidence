# #3165 local harness — merge `ff10e161e7` vs first parent `6117b1d8f0`

Real classes: `PermissionValidationService`, `KodyIssuesManagementService` + `KodyIssuesAnalysisService`, `PullRequestClassifierService`, `AnalyticsClassifierCron`, `ValidateConfigStage.resolveReviewRouting`. Stubbed: billing license service, the `organization_parameters` read (BYOK row in the v2 shape QA stores: openai_compatible credential with settings.baseURL, models DeepSeek V4.1 Flash / GLM 5.3 Flash effort low, routing manual default DeepSeek; fake ciphertext), classifier Postgres/Mongo, issues repository, and `LLM.run` (spy recording `byokConfig`). Self-hosted = `API_CLOUD_MODE=false`, `API_DEVELOPMENT_MODE=false`. Worktree at ff10e161e7; the parent run restores the PR's 4 source files from 6117b1d8f0 (the rest of the tree is identical). Node 24.23, jest; 13/13 harness tests ran at both SHAs.

Source: [qa3165.harness.spec.ts](qa3165.harness.spec.ts). Raw output: [merge](harness-out-merge.json), [parent](harness-out-parent.json).

## Gate (`validateExecutionPermissions`, self-hosted)
| id | case | merge | parent |
|---|---|---|---|
| S1 | CE (no license), Kody Issues context | allowed, slot `opencode_go/deepseek-v4.1-flash` (codeReview) | allowed, slot none (env/managed default) |
| S2 | licensed_no_user | allowed, slot `opencode_go/deepseek-v4.1-flash` (codeReview) | allowed, slot none (env/managed default) |
| S2 | licensed_user_has_seat | allowed, slot `opencode_go/deepseek-v4.1-flash` (codeReview) | allowed, slot none (env/managed default) |
| S2 | licensed_user_no_seat | denied USER_NOT_LICENSED, slot none (env/managed default) | denied USER_NOT_LICENSED, slot none (env/managed default) |
| S2 | licensed_user_no_seat_empty_list | denied USER_NOT_LICENSED, slot none (env/managed default) | denied USER_NOT_LICENSED, slot none (env/managed default) |
| S2 | review_stage_no_seat | denied USER_NOT_LICENSED, slot none (env/managed default) | denied USER_NOT_LICENSED, slot none (env/managed default) |
| S4 | no_byok_row | allowed=True, slot none (env/managed default); warn: - | allowed=True, slot none (env/managed default); warn: - |
| S4 | empty_entity | allowed=True, slot none (env/managed default); warn: - | allowed=True, slot none (env/managed default); warn: - |
| S4 | routing_no_default | allowed=True, slot none (env/managed default); warn: [byok-routing] "codeReview" BLOCKED — BYOK org fell back to the managed/env default | allowed=True, slot none (env/managed default); warn: - |
| S4 | incomplete_credential | allowed=True, slot none (env/managed default); warn: [byok-routing] "codeReview" selected bc4d5d46-0000-4000-8000-0000000000d5 but its credential is incomplete — degraded to the managed default | allowed=True, slot none (env/managed default); warn: - |
| S5 | BYOK read throws `Error('decrypt failed for sk-live-FAKE123 at https://litellm.secret-host.invalid/v1')` | allowed=True, slot none; one warn `Self-hosted: could not read the BYOK config; using the env model` metadata `{"organizationId": "0a1b2c3d-0000-4000-8000-0000000000aa", "teamId": "team-a", "task": "codeReview", "errorName": "Error"}`; canary in any log line (stdout/stderr + logger + Nest Logger): False, URL: False | allowed=True, no log |
| S5 | same, review stage context (probe reads first) | allowed=True; logs: debug BYOK integrity probe errored; skipping the block and continuing (fail open); warn Self-hosted: could not read the BYOK config; using the env model; canary: False | allowed=True; logs: debug BYOK integrity probe errored; skipping the block and continuing (fail open) |
| S12 | dev mode on | allowed, slot none (env/managed default), reads 0 | allowed, slot none (env/managed default), reads 0 |
| ref | cloud (trial) gate, same org | slot `opencode_go/deepseek-v4.1-flash` (codeReview) | slot `opencode_go/deepseek-v4.1-flash` (codeReview) |

### S11 BYOK reads per gate call (self-hosted CE) and other callers
| caller (context / task) | merge: slot, reads | parent: slot, reads | allowed when the read throws (merge / parent) |
|---|---|---|---|
| kody_issues | `opencode_go/deepseek-v4.1-flash` (codeReview), 1 | none (env/managed default), 0 | True / True |
| review_stage | `opencode_go/deepseek-v4.1-flash` (codeReview), 2 | none (env/managed default), 1 | True / True |
| risk_assessment | `opencode_go/deepseek-v4.1-flash` (riskAssessment), 2 | none (env/managed default), 1 | True / True |
| business_validation | `opencode_go/deepseek-v4.1-flash` (codeReview), 1 | none (env/managed default), 0 | True / True |
| chat | `opencode_go/deepseek-v4.1-flash` (codeReview), 1 | none (env/managed default), 0 | True / True |
| runtime | `opencode_go/deepseek-v4.1-flash` (runtime), 2 | none (env/managed default), 1 | True / True |

## S3 Kody Issues `processClosedPr` (self-hosted CE, org on DeepSeek; one file with an open issue, one without)
- org with BYOK: merge: mergeSuggestionsIntoIssues → `opencode_go/deepseek-v4.1-flash` (codeReview); resolveExistingIssues → `opencode_go/deepseek-v4.1-flash` (codeReview); issues created 1, merged 1, synced 1. Parent: mergeSuggestionsIntoIssues → none (env/managed default); resolveExistingIssues → none (env/managed default); created 1, merged 1, synced 1.
- org without BYOK: merge: mergeSuggestionsIntoIssues → none (env/managed default); resolveExistingIssues → none (env/managed default); issues created 1, merged 1, synced 1. Parent: mergeSuggestionsIntoIssues → none (env/managed default); resolveExistingIssues → none (env/managed default); created 1, merged 1, synced 1.
- licensed, PR author without a seat: merge: no LLM call; issues created 0, merged 0, synced 0. Parent: no LLM call; created 0, merged 0, synced 0.

## Classifier through the real cron (`AnalyticsClassifierCron.handle` → `PullRequestClassifierService.run`)
Orgs: A = DeepSeek default, B = GLM default, C = no BYOK. Default batch size 25.
| id | rows | merge: resolver / BYOK reads / per-batch model | parent |
|---|---|---|---|
| S6 | 3 rows, org A | resolver function, reads 1, batches: 3→`opencode_go/deepseek-v4.1-flash` (codeReview); written 3 | resolver undefined, reads 0, batches: 3→none (env/managed default); written 3 |
| S6_orgWithoutByok | 3 rows, org C | resolver function, reads 1, batches: 3→none (env/managed default); written 3 | resolver undefined, reads 0, batches: 3→none (env/managed default); written 3 |
| S6_sixtyRowsOneOrg | 60 rows, org A | resolver function, reads 3, batches: 25→`opencode_go/deepseek-v4.1-flash` (codeReview), 25→`opencode_go/deepseek-v4.1-flash` (codeReview), 10→`opencode_go/deepseek-v4.1-flash` (codeReview); written 60 | resolver undefined, reads 0, batches: 25→none (env/managed default), 25→none (env/managed default), 10→none (env/managed default); written 60 |
| S7_mixedBatch | 3 rows, A+A+B | resolver function, reads 0, batches: 3→none (env/managed default); written 3 | resolver undefined, reads 0, batches: 3→none (env/managed default); written 3 |
| S7_interleaved60 | 60 rows, A/B interleaved (pseudo-random) | resolver function, reads 0, batches: 25→none (env/managed default), 25→none (env/managed default), 10→none (env/managed default); written 60 | resolver undefined, reads 0, batches: 25→none (env/managed default), 25→none (env/managed default), 10→none (env/managed default); written 60 |
| S7_twoBursts | 60 rows: 30 A then 30 B | resolver function, reads 2, batches: 25→`opencode_go/deepseek-v4.1-flash` (codeReview), 25→none (env/managed default), 10→`opencode_go/glm-5.3-flash` (codeReview); written 60 | resolver undefined, reads 0, batches: 25→none (env/managed default), 25→none (env/managed default), 10→none (env/managed default); written 60 |
| S8 | 3 rows, org A, BYOK read throws key material | resolver function, reads 1, batches: 3→none (env/managed default); written 3 | resolver undefined, reads 0, batches: 3→none (env/managed default); written 3 |
| S9 | 3 rows, org A, cloud mode | resolver undefined, reads 0, batches: 3→none (env/managed default); written 3 | resolver undefined, reads 0, batches: 3→none (env/managed default); written 3 |

S8 merge log lines: `warn PullRequestClassifierService: classifier could not read the BYOK model for org 0a1b2c3d-0000-4000-8000-0000000000aa; using the env model (Error)` / `log AnalyticsClassifierCron: analytics classifier done in 0ms — {"scanned":3,"classified":3,"failed":0,"batches":1,"durationMs":0}`; canary in any log: False, URL: False.

## S10 review model: prerequisites slot vs `ValidateConfigStage.resolveReviewRouting`
Slot the gate hands `ValidatePrerequisitesStage` (self-hosted CE): merge `opencode_go/deepseek-v4.1-flash` (codeReview), parent none (env/managed default). Routing then runs with that slot already in `codeReviewConfig` (worst case: in the pipeline `ResolveConfigStage` replaces `codeReviewConfig` with `getConfig()` output first, `resolve-config.stage.ts:288`).
| case | merge final `byokConfig` / `resolvedModelSlot` | parent |
|---|---|---|
| a_default | `opencode_go/deepseek-v4.1-flash` (codeReview) / `opencode_go/deepseek-v4.1-flash` (codeReview), heavy False | `opencode_go/deepseek-v4.1-flash` (codeReview) / `opencode_go/deepseek-v4.1-flash` (codeReview), heavy False |
| b_repoOverrideGLM | `opencode_go/glm-5.3-flash` (codeReview) / `opencode_go/glm-5.3-flash` (codeReview), heavy False | `opencode_go/glm-5.3-flash` (codeReview) / `opencode_go/glm-5.3-flash` (codeReview), heavy False |
| c_heavy | `opencode_go/glm-5.3-flash` (codeReviewHeavy) / `opencode_go/glm-5.3-flash` (codeReviewHeavy), heavy True | `opencode_go/glm-5.3-flash` (codeReviewHeavy) / `opencode_go/glm-5.3-flash` (codeReviewHeavy), heavy True |
| d_noByokStored | none (env/managed default) / none (env/managed default), heavy False | none (env/managed default) / none (env/managed default), heavy False |

## S13 worker DI graph (`apps/api/src/api.module.di-graph.spec.ts`)
- Merge: 6/6 pass, including `resolves the worker graph for WORKER_ROLE=analytics`.
- Mutant (merge cron + parent `worker.module.ts`, no `PermissionValidationModule`): analytics role fails with `Nest can't resolve dependencies of the AnalyticsClassifierCron (PullRequestClassifierService, DistributedLockService, ?). Please make sure that the argument PermissionValidationService at index [2] is available in the WorkerModule module.` (1 failed, 5 passed). The import the PR adds is what keeps the role booting.
- PR-related suites at the merge (permissionValidation, analytics-warehouse, kodyIssuesManagement, validate-prerequisites, apps/worker): 28 suites, 365 passed, 1 skipped.

## S11 code reading (merge): the other gate callers read only `allowed` / `errorType`
- `libs/platform/application/use-cases/codeManagement/chatWithKodyFromGit.use-case.ts:1257-1272` (`permission.allowed`, `permission.errorType`)
- `libs/code-review/pipeline/services/pr-risk-assessment.service.ts:288-298` (`gate.allowed`, `gate.errorType`)
- `libs/agents/business-validation/business-validation.service.ts:1104-1113` (`result.allowed`, `result.errorType`)
- `libs/runtime/api/infrastructure/byok-runtime-llm.provider.ts:225-237` (`verdict.allowed`, `verdict.errorType`; result cached per org/team for the TTL)
Only `ValidatePrerequisitesStage` (overwritten later, S10) and Kody Issues read `byokConfig`.
