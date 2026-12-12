# #2974 matching harness (M14, M20)

Real code extracted with `git show 5afaa065f:<path>` (no edits except import specifiers pointed at local stubs for glob/risk/slug helpers the matching does not use):
- `scope.ts` = libs/code-review/infrastructure/agents/custom-agents/custom-agent-scope.ts
- `kody-pr-summary.ts` = libs/common/utils/codeManagement/kody-pr-summary.ts
- `old-summary.ts` = withoutKodySummary as it was in libs/agents/business-validation/task-references.ts at 35be54895 (first parent)
Run: `node cases.ts` (Node 25 type stripping, no install).
Mutants: (1) containsAtWordStart -> includes, (2) description not stripped of the Kody summary, (3) refs/heads/ not stripped. Each mutant fails at least one case.
