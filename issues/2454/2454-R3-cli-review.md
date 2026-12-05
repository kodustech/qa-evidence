# R3: CLI review (npm @kodus/cli 0.4.22, team key) while the old-team config is saved (jr-claude-azure), QA 2026-12-05

Local branch (origin = Azure claude-athena) adding `qa2454/transcript/transcript.service.ts` with SQL interpolation, off-by-one loop, division without guard, missing await. Team re-seeded first (repo `{groupingMode:full, limitationType:file, maxSuggestions:5, severityLevelFilter:medium}`). While the `CLI_CODE_REVIEW` job was PROCESSING, the web-route repo save `{suggestionControl:{severityLevelFilter:high}}` ran.
```
2026-12-05T17:45:21.588 reseeded v 34 repo sc {"groupingMode": "full", "limitationType": "file", "maxSuggestions": 5, "severityLevelFilter": "medium"}
2026-12-05T17:45:21.590 start kodus review --branch main --format json
2026-12-05T17:45:27.413 job ['59479af8-163f-4e56-b5c9-9fac38095f1d', 'PROCESSING', '2026-12-05 17:45:23.024307', '2026-12-05 17:45:24.516', '', 'CLI_CODE_REVIEW']
2026-12-05T17:45:28.989 web save during job -> 201
2026-12-05T17:46:04.073 cli exit 0
- Checking authentication...
✔ Review complete!

Output saved to <scratch>/r3-out.json

jobs [['59479af8-163f-4e56-b5c9-9fac38095f1d', 'COMPLETED', '2026-12-05 17:45:23.024307', '2026-12-05 17:45:24.516', '2026-12-05 17:45:57.761', 'CLI_CODE_REVIEW', 't']]
row diff:
.repositories[0].configs.suggestionControl.groupingMode: "full" -> "<absent>"
.repositories[0].configs.suggestionControl.limitationType: "file" -> "<absent>"
.repositories[0].configs.suggestionControl.maxSuggestions: 5 -> "<absent>"
.repositories[0].configs.suggestionControl.severityLevelFilter: "medium" -> "high"
```

CLI JSON output: 4 issues (SQL injection line 10, loop from 1 line 14, division by zero line 18, missing await line 21). `workflow_jobs` 59479af8: COMPLETED 17:45:57Z, `metadata.result` is an object with the issues.
