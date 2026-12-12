# M25 harness: approval specs at 5afaa065f (contains 6452fb698 + 53927ad1d)

Source extracted with git archive into a scratch dir; node_modules linked from another checkout; Node v25.8.0; command: API_NODE_ENV=test NODE_OPTIONS=--experimental-vm-modules jest <13 spec files>

```
Test Suites: 13 passed, 13 total
Tests:       418 passed, 418 total
```

Per suite (second run, JSON reporter):
```
Note: the 13 runs below include the two QA tests added in the scratch copy (stage + cron spec), so 420 = 418 original + 2.
passed libs/code-review/domain/approval/approval-policies.spec.ts 33 / 33
passed libs/code-review/application/use-cases/approval/get-pr-decision.use-case.spec.ts 14 / 14
passed libs/platform/infrastructure/adapters/services/forgejo.approve.spec.ts 2 / 2
passed libs/code-review/pipeline/stages/finish-process-review.stage.spec.ts 49 / 49
passed libs/code-review/pipeline/services/approval-policies.service.spec.ts 35 / 35
passed libs/platform/infrastructure/adapters/services/forgejo.review-status.spec.ts 3 / 3
passed apps/api/src/cron/CheckIfPRCanBeApproved.cron.spec.ts 53 / 53
passed libs/code-review/domain/approval/pr-decision-view.spec.ts 10 / 10
passed apps/api/src/cron/__tests__/CheckIfPRCanBeApproved.cron.spec.ts 145 / 145
passed libs/code-review/domain/approval/approval-file-conditions.spec.ts 17 / 17
passed libs/code-review/domain/approval/assess-policy-eligibility.spec.ts 30 / 30
passed apps/web/src/app/(app)/pull-requests/[repositoryId]/[prNumber]/_components/decision-card.spec.tsx 13 / 13
passed apps/web/src/app/(app)/pull-requests/_components/pr-list-item.spec.tsx 16 / 16
total 420 / 420
```
