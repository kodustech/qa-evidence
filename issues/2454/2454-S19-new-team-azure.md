# S19: team onboarded after March (jr-claude-azure, unseeded), QA API 2026-12-05

```
GET /parameters/default-code-review-parameter -> 200; retired keys: []; suggestionControl: {"applyFiltersToKodyRules": false, "severityLevelFilter": "medium"}
GET /parameters/generate-kodus-config-file repositoryId=global -> 200; retired key names in YAML: []
GET /parameters/generate-kodus-config-file repositoryId=<claude-athena> -> 200; retired key names in YAML: []
GET /parameters/find-by-key (raw row) before: global.suggestionControl = null
POST /parameters/create-or-update-code-review {configValue:{ignorePaths:[..., "qa2454/s19/**"]}} -> 201
raw row diff (configValue) after the save:
  .configs.ignorePaths: <absent> -> ["qa2454/s19/**"]
retired keys anywhere in the raw row after the save: []
```
Only the edited field changed. (Restoring with `ignorePaths: []` stores `[]` instead of removing the key; cosmetic, restored from DB backup at the end.)
