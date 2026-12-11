Harness (temporary spec file next to `convention-check.specs.spec.ts`, node_modules symlinked, both removed after; 20/20 as expected):

| input | result |
|---|---|
| other change on main (`add-grade-export`), read + verbatim, PR A description | REJECT "not part of this pull request" |
| archived `attendance-sms`, read + verbatim | REJECT |
| description names `openspec/changes` and `openspec/changes/archive` | REJECT |
| description names `openspec/changes/add-grade` / `add-grade-export-v2` / `add-report-card/proposal.md` | REJECT (no prefix/suffix/sibling bleed) |
| case-different path, cited with `/` or `./` | REJECT |
| named in markdown link, backticks, `./`, GitHub blob link, Azure `?path=%2F` link | PASS |
| archived change folder named explicitly; archive-move PR (archived file changed) | PASS (by design: "changes or names it") |
| quote also present in agent instructions | PASS re-pointed to `TeamInstructions` (by design) |
