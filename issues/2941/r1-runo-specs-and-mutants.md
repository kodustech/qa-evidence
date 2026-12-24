# New specs, regression specs and mutants on the Runo VM (PR head 53c27cc)

Each mutant is one source file swapped by a read-only bind mount in a throwaway container.

```
######## head-new
PASS libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
PASS test/unit/shared/utils/resolve-added-line-anchor.spec.ts
Test Suites: 2 passed, 2 total
Tests:       54 passed, 54 total
exit=0
######## head-regression
PASS libs/code-review/pipeline/stages/create-file-comments.stage.spec.ts
PASS libs/common/utils/comment-builder.utils.spec.ts
PASS test/unit/code-review/pipeline/stages/create-file-comments.stage.spec.ts
Test Suites: 3 passed, 3 total
Tests:       38 passed, 38 total
exit=0
######## m1-rule-removed
  ● a GitLab finding on removed lines › goes to the MR as a general comment citing file:line
  ● a GitLab finding on removed lines › goes to the MR when a 20-line range holds the removal and an added line
FAIL libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
PASS test/unit/shared/utils/resolve-added-line-anchor.spec.ts
Test Suites: 1 failed, 1 passed, 2 total
Tests:       2 failed, 52 passed, 54 total
exit=1
######## m2-removal-on-span
  ● a GitLab finding on removed lines › goes to the MR when a 20-line range holds the removal and an added line
FAIL libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
PASS test/unit/shared/utils/resolve-added-line-anchor.spec.ts
Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 53 passed, 54 total
exit=1
######## m3-anchor-on-range
  ● a GitLab finding on removed lines › goes to the MR when a 20-line range holds the removal and an added line
FAIL libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
PASS test/unit/shared/utils/resolve-added-line-anchor.spec.ts
Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 53 passed, 54 total
exit=1
######## m4-all-providers
  ● a GitLab finding on removed lines › is not routed on GitHub, which anchors it on the context line
FAIL libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
PASS test/unit/shared/utils/resolve-added-line-anchor.spec.ts
Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 53 passed, 54 total
exit=1
######## m5-swap-counts
  ● touchesRemovedLine › a one-line swap never counts: range above it
  ● touchesRemovedLine › a one-line swap never counts: range on it
  ● touchesRemovedLine › does not count a change that only moves the end-of-file newline
FAIL test/unit/shared/utils/resolve-added-line-anchor.spec.ts
PASS libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
Test Suites: 1 failed, 1 passed, 2 total
Tests:       3 failed, 51 passed, 54 total
exit=1
######## m6-not-adjacent
  ● touchesRemovedLine › a pure removal: range {"start":6,"end":6} is true
FAIL test/unit/shared/utils/resolve-added-line-anchor.spec.ts
PASS libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 53 passed, 54 total
exit=1
######## m7-every-null-anchor (removal check dropped: every GitLab finding without an added line goes PR-level)
  ● a GitLab finding on removed lines › stays file-level when nothing was removed there
FAIL libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts (8.886 s)
Test Suites: 1 failed, 1 total
Tests:       1 failed, 34 passed, 35 total
exit=1
```

## CI backend test shards at the PR head

```
job 158955390816: PASS libs/code-review/pipeline/stages/create-file-comments.stage.spec.ts
job 158955390358: PASS libs/code-review/pipeline/stages/agent-review.stage.file-anchor.spec.ts
job 158955390880: PASS test/unit/code-review/pipeline/stages/create-file-comments.stage.spec.ts
job 158955390829: PASS test/unit/shared/utils/resolve-added-line-anchor.spec.ts
```
