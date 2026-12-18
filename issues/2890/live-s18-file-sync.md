# S18 live: rule file sync

Org jr-claude-2889, repo claude-2889-a (BYOK flat, DeepSeek default). Rule template committed to main as `.kody/rules/attendance-errors.md` (frontmatter title/scope/path/severity, body references `@src/common/errors.ts`), then `POST /kody-rules/sync-ide-rules` at 14:38:56Z.

(First tries: a `.cursor/rules` file is an agent-instruction source and is not synced as a rule; a `.kody/rules` file without frontmatter is skipped as 'not a rule template'. Both expected.)

| span | tu.route | stamped route | model | isByok | prNumber | spans | tokens | first | last |
|---|---|---|---|---|---|---|---|---|---|
| kody-rules.reference-detection | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 1 | 998 | 14:38:53 | 14:38:53 |

Rule row:

| rule | title | origin | status | createdAt | trackedSince | lastEvaluated | lastFired | resumedAt | autoPause | atoms |
|---|---|---|---|---|---|---|---|---|---|---|
| 0844a59a | Attendance services use the shared error cont | repo_file_sync | active | 2026-12-18T14:38:53 | - | - | - | - | - | 0 |
