# S14 / S6: API writes on the re-seeded old team (jr-claude-azure), QA 2026-12-05
```
reseeded v 24 88cd025aea70
S14 invalid save 400 {"statusCode": 400, "timestamp": "2026-12-05T17:28:28.795Z", "path": "/parameters/create-or-update-code-review", "error": "Bad Request", "message": "configValue.suggestionControl.severityLevelFilter must be one of the following values: critical, high, medium, low"}
S14 row unchanged: True v 24
S6 generic save 201 {"data": true, "statusCode": 201, "type": "Boolean"}
S6 diff:
.configs.suggestionControl.groupingMode: "full" -> "<absent>"
.configs.suggestionControl.limitationType: "pr" -> "<absent>"
.configs.suggestionControl.maxSuggestions: 6 -> "<absent>"
.configs.suggestionControl.severityLevelFilter: "<absent>" -> "high"
.configs.suggestionControl.severityLimits: {"high": 5, "medium": 3} -> "<absent>"
global sc now {"severityLevelFilter": "high"}
```
