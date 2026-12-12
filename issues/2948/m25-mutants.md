# M25 mutants (one at a time, restored after each)

## m1 comment keeps author-mismatch policies (#2949)
file: libs/code-review/domain/approval/approval-policies.ts
replace: "(result) => result.reason !== 'author-mismatch',"
with: '(result) => true,'
specs: ['libs/code-review/domain/approval/approval-policies.spec.ts', 'libs/code-review/pipeline/services/approval-policies.service.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 passed, 2 total
Tests:       4 failed, 64 passed, 68 total
failing tests:
● policies for other authors in the decision comment › omits them from the comment, counts them, and keeps every result
● policies for other authors in the decision comment › also omits a policy for other authors that would fail on labels first
● policies for other authors in the decision comment › says so when no policy applies to the author
● policies for other authors in the decision comment › uses the singular for one hidden policy

## m2 stage: no retry of a failed status read after a clean approve (F2)
file: libs/code-review/pipeline/stages/finish-process-review.stage.ts
replace: 'if (!after && !threw) after = await readStatus();'
with: ''
specs: ['libs/code-review/pipeline/stages/finish-process-review.stage.spec.ts']
verdict: SURVIVED (jest exit 0)
Test Suites: 1 passed, 1 total
Tests:       48 passed, 48 total
failing tests:


## m3 head cache ignores a decision newer than the cached read (F1)
file: libs/code-review/application/use-cases/approval/get-pr-decision.use-case.ts
replace: '!(decidedAt > cached.at)'
with: 'true'
specs: ['libs/code-review/application/use-cases/approval/get-pr-decision.use-case.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 total
Tests:       1 failed, 13 passed, 14 total
failing tests:
● GetPrDecisionUseCase › the head the PR has now › reads again when a decision was stored after the cached read

## m4 Forgejo approve without throwOnError (F5)
file: libs/platform/infrastructure/adapters/services/forgejo.service.ts
replace: 'const result = await repoCreatePullReview({\n                client,\n                throwOnError: true,'
with: 'const result = await repoCreatePullReview({\n                client,'
specs: ['libs/platform/infrastructure/adapters/services/forgejo.approve.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 total
Tests:       1 failed, 1 passed, 2 total
failing tests:
● ForgejoService approvePullRequest › asks the client to throw on a 4xx/5xx, so a refusal is not read as an approval

## m5 stage: null PR read treated as pr-changed (F2)
file: libs/code-review/pipeline/stages/finish-process-review.stage.ts
replace: 'if (!current?.head?.sha || !current?.base?.sha)\n                    return { approved: false };'
with: "if (!current?.head?.sha || !current?.base?.sha)\n                    return { approved: false, unconfirmed: 'pr-changed' };"
specs: ['libs/code-review/pipeline/stages/finish-process-review.stage.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 total
Tests:       1 failed, 47 passed, 48 total
failing tests:
● RequestChangesOrApproveStage — review.auto_approved emit › does not say the PR changed when its current state cannot be read

## m6 cron: no second status read (F3/F2)
file: apps/api/src/cron/CheckIfPRCanBeApproved.cron.ts
replace: 'if (!confirmed) confirmed = await readStatus();'
with: ''
specs: ['apps/api/src/cron/CheckIfPRCanBeApproved.cron.spec.ts', 'apps/api/src/cron/__tests__/CheckIfPRCanBeApproved.cron.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 196 passed, 197 total
failing tests:
● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › approveByNamedPolicy › retries a failed read once after a throw and keeps the approval it then sees

## m7 cron: approve throw falls to the generic catch, "could not be verified" (F3)
file: apps/api/src/cron/CheckIfPRCanBeApproved.cron.ts
replace: "approveThrew = true;\n                this.logger.warn({\n                    message: 'The provider refused the automatic approval',"
with: "approveThrew = true; throw error;\n                this.logger.warn({\n                    message: 'The provider refused the automatic approval',"
specs: ['apps/api/src/cron/CheckIfPRCanBeApproved.cron.spec.ts', 'apps/api/src/cron/__tests__/CheckIfPRCanBeApproved.cron.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 passed, 2 total
Tests:       4 failed, 193 passed, 197 total
failing tests:
● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › approveByNamedPolicy › records that the provider refused the approval, not a verification failure
● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › approveByNamedPolicy › keeps the approval it saw after a throw, even if later reads would fail
● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › approveByNamedPolicy › retries a failed read once after a throw and keeps the approval it then sees
● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › approveByNamedPolicy › records the approval when the call threw but the provider shows it approved

## m8 stage: refusal read as generic unknown (F2)
file: libs/code-review/pipeline/stages/finish-process-review.stage.ts
replace: "if (after)\n                return { approved: false, unconfirmed: 'provider-refused' };"
with: 'if (after)\n                return { approved: false };'
specs: ['libs/code-review/pipeline/stages/finish-process-review.stage.spec.ts']
verdict: KILLED (jest exit 1)
Test Suites: 1 failed, 1 total
Tests:       2 failed, 46 passed, 48 total
failing tests:
● RequestChangesOrApproveStage — review.auto_approved emit › says the provider refused when the final approval call fails, without its text
● RequestChangesOrApproveStage — review.auto_approved emit › says refused when an adapter swallows the refusal and the host shows no approval

## m2 again, with the added QA test (null approve + one failed read + APPROVED)
```
  ● RequestChangesOrApproveStage — review.auto_approved emit › QA M25: a swallowed null approval is confirmed by the retried read
Tests:       1 failed, 48 passed, 49 total
```
