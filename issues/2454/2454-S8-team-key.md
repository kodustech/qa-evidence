# S8: team-key PATCH /cli/config/repositories/:id/settings on the re-seeded repo (jr-claude-azure, claude-athena), QA 2026-12-05

Team CLI key `qa-2454-s8` created by the owner (`POST /teams/:teamId/cli-keys`) with capability `config:repo:manage` (without it the route answers 403 "This CLI key is not allowed to configure repositories"). Key value never printed.
```
key id 52c5904d-db58-43aa-b2f3-faf230498e9e
capability 200
repo sc {"groupingMode": "full", "limitationType": "file", "maxSuggestions": 5, "severityLevelFilter": "medium"}
GET settings 200 {"reviewEnabled": true, "autoApproveEnabled": false, "requestChangesMinSeverity": "medium", "ignoredFilePatterns": [], "baseBranchPatterns": [], "ignoredTitlePatterns": []}
PATCH 200 {"data": {"reviewEnabled": true, "autoApproveEnabled": false, "requestChangesMinSeverity": "high", "ignoredFilePatterns": [], "baseBranchPatterns": [], "ignoredTitlePatterns": []}, "statusCode": 200, "type": "Object"}
row diff:
.repositories[0].configs.riskAssessmentActive: "<absent>" -> false
.repositories[0].configs.suggestionControl.groupingMode: "full" -> "<absent>"
.repositories[0].configs.suggestionControl.limitationType: "file" -> "<absent>"
.repositories[0].configs.suggestionControl.maxSuggestions: 5 -> "<absent>"
.repositories[0].configs.suggestionControl.severityLevelFilter: "medium" -> "high"
GET after 200 requestChangesMinSeverity high {"level": "repository", "overriddenLevel": "default"}
```
Side note: the same PATCH also wrote `riskAssessmentActive: false` at the repo level (not a suggestionControl key; equals the default).
