# #2313 live review comments (Kody Rules and other findings), read from the providers

## R1 GitHub: https://github.com/kodus-olimpo/claude-athena/pull/125

### `qa2313/jobs/orphan2313.py`:13 (https://github.com/kodus-olimpo/claude-athena/pull/125#discussion_r4988102971)

**Changed module orphan2313.py has no companion unit test**

Nothing guards the new `overdue_loans` behavior that skips returned loans, so a regression would go unnoticed. Add `qa2313/jobs/test_orphan2313.py` asserting returned loans are excluded while unreturned overdue ones remain.

**Also found in:**
- `qa2313/conftest.py:9-11`
- `qa2313/web/lonely2313.ts:4-6`

Kody rule violation: [QA2313 every module has a unit test](https://qa.web.kodus.io/settings/code-review/1468014267/kody-rules/4a9bf170-9a44-4efd-b1e3-c4b52c709f35?teamId=8aecb3fa-b4e5-46e4-99ea-cdcf7007363d)

### `qa2313/sibtests2313.py`:13 (https://github.com/kodus-olimpo/claude-athena/pull/125#discussion_r4988103125)

**Grade contract changed without updating test expectation for 69.9**

`letter_grade(69.9)` now returns `"D"`, but the assertion at `qa2313/tests/test_sibtests2313.py:6` still expects `"F"`, so the suite breaks. Update that expectation alongside the grade contract.

## R2 GitHub (rerun): https://github.com/kodus-olimpo/claude-athena/pull/126

### `qa2313/conftest.py`:11 (https://github.com/kodus-olimpo/claude-athena/pull/126#discussion_r4988116791)

**Changed conftest.py module has no companion unit test**

The module has no companion unit test, so it does not satisfy QA2313. Add `qa2313/test_conftest.py` verifying that `small_class` returns the expected capacity and enrollment values.

Kody rule violation: [QA2313 every module has a unit test](https://qa.web.kodus.io/settings/code-review/1468014267/kody-rules/4a9bf170-9a44-4efd-b1e3-c4b52c709f35?teamId=8aecb3fa-b4e5-46e4-99ea-cdcf7007363d)

### `qa2313/conftest.py`:11 (https://github.com/kodus-olimpo/claude-athena/pull/126#discussion_r4988117113)

**Fixture small_class in qa2313/conftest.py is not discoverable by tests/qa2313 tests**

Pytest only loads `conftest.py` from the test file's ancestor path, so `test_seats_left_small_class` fails with "fixture 'small_class' not found" instead of exercising the capacity check. Move `small_class` to `tests/qa2313/conftest.py` (or a repo-root/tests-level conftest) so the test discovers it.

## R3 Azure: https://dev.azure.com/kodus/Kodus%20QA/_git/claude-athena/pullrequest/259

### `/qa2313/jobs/orphan2313.py`:9

**Changed module orphan2313.py has no companion unit test**

Nothing verifies that `returned` loans are skipped, so a regression would ship undetected. Add a unit test for `overdue_loans` covering both returned and unreturned loans.

Kody rule violation: [QA2313 every module has a unit test](https://qa.web.kodus.io/settings/code-review/72cb04d0-2e4d-4306-b514-5071fb24177a/kody-rules/671d0d3d-da09-4e5d-85ec-d46a6a62edf4?teamId=1da33d1a-4549-4f9b-9460-f1e6aa2538d0)

## R4 GitHub (20 modules): https://github.com/kodus-olimpo/claude-athena/pull/127

### `qa2313/bulk/history2313.py`:7 (https://github.com/kodus-olimpo/claude-athena/pull/127#discussion_r4988209884)

**Changed module has no companion unit test**

The new `grade_level` check in `qa2313/bulk/history2313.py` has no companion test, so the `ValueError` path is unverified. Add `qa2313/bulk/test_history2313.py` asserting the error below 1 and that `weekly_hours` still returns 2 or 3 for valid grades.

**Also found in:**
- `qa2313/bulk/robotics2313.py:6-7`
- `qa2313/bulk/art2313.py:6-7`
- `qa2313/bulk/physics2313.py:6-7`
- `qa2313/bulk/civics2313.py:6-7`
- `qa2313/bulk/drama2313.py:6-7`
- `qa2313/bulk/library2313.py:6-7`
- `qa2313/bulk/english2313.py:6-7`
- `qa2313/bulk/spanish2313.py:6-7`

Kody rule violation: [QA2313 every module has a unit test](https://qa.web.kodus.io/settings/code-review/1468014267/kody-rules/4a9bf170-9a44-4efd-b1e3-c4b52c709f35?teamId=8aecb3fa-b4e5-46e4-99ea-cdcf7007363d)
