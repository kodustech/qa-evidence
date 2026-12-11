# #2157 S2/S4 — where each finding is anchored, per provider (QA, 2026-12-11)

Same fixture (TypeScript, `claude-athena`) on three providers, reviewed by the deployed QA backend (main f4bf869, contains #2181 merge 6f36cbb7e7), BYOK DeepSeek V4.1 Flash on LiteLLM.

- GitLab: https://gitlab.com/sartorijr/claude-athena/-/merge_requests/63 (positions from `GET /projects/:id/merge_requests/63/discussions` → `notes[0].position`)
- GitHub: https://github.com/kodus-olimpo/claude-athena/pull/90 (`GET /pulls/90/comments` → `start_line`, `line`)
- Azure Repos: https://dev.azure.com/kodus/Kodus%20QA/_git/claude-athena/pullrequest/247 (`threads[].threadContext.rightFileStart/End`)

Defective line = the line that holds the bug in the fixture file (same line numbers on all providers).

## GitLab MR !63 — anchored on the first line of the range, not on the defect

| file | defective line (code) | Mongo `relevantLinesStart-End` | GitLab `position.new_line` | `line_range` | on the defect? |
|---|---|---|---|---|---|
| `src/attendance/attendance-report.service.ts` | 27 `const to = new Date(query.startDate);` | 26-28 | **26** (`const from = new Date(query.startDate);`) | null | **no** (line before — the exact shape of the original report, !58 line 21 vs 22) |
| `src/grades/at-risk.ts` | 17 `.sort((a, b) => b.average - a.average)` | 16-18 | **16** (`.filter(...)`) | null | **no** (line before) |
| `src/notifications/guardian-notifier.ts` | 25 `await this.mail.send(student.parentEmail, ...)` | 19-26 | **19** (`async notifyAbsence(student, date) {` — the method signature) | null | **no** (signature, 6 lines above) |
| `src/enrollment/bulk-reassign.ts` | 34 `students.forEach(async (student) => {` | 34-43 | 34 | null | yes |

3 of the 4 GitLab comments sit on a line that is not the defective one. GitLab shows a single-line note there (no `line_range` is sent), so the reader sees the comment under `const from = ...`, `.filter(...)` and the method signature.

## GitHub PR #90 — whole range highlighted

| file | defect | `start_line`-`line` | covers the defect? |
|---|---|---|---|
| attendance-report.service.ts | 27 | 26-30 | yes |
| at-risk.ts | 17 | 15-18 | yes |
| guardian-notifier.ts (parentEmail) | 25 | 25 | yes (single line, exact) |
| bulk-reassign.ts | 34 | 34-41 | yes |

## Azure PR #247 — whole range highlighted

| file | defect | rightFileStart-End | covers the defect? |
|---|---|---|---|
| attendance-report.service.ts | 27 | 26-30 | yes |
| at-risk.ts | 17 | 17-18 | yes (starts on it) |
| guardian-notifier.ts (parentEmail) | 25 | 25-25 | yes |
| bulk-reassign.ts | 34 | 34-43 | yes |

## Code
`libs/platform/infrastructure/adapters/services/gitlab.service.ts:2978-2983` sends `newLine: start_line ?? line` (+ an `endLine` that is not a GitLab position field); unchanged since the initial commit, so it predates #2181. `resolveAddedLineAnchor` only moves the anchor when the start is a context line; here every start is an added line, so it keeps the start. Bitbucket Cloud has the same shape (`bitbucket-cloud.service.ts:2531-2534`, `inline.to = start_line ?? line`).
