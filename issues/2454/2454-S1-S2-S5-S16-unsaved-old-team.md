# S1 / S2 / S5 / S16: seeded "old team" (jr-claude-azure), before any save, QA 2026-12-05

Seed shapes were copied from the real QA `parameters` rows that still carry the keys (35 active rows; shapes only, no team data): global `{limitationType:'pr', maxSuggestions:N, severityLevelFilter, applyFiltersToKodyRules}`, `{groupingMode:'full', limitationType:'pr', maxSuggestions:N}`, `{severityLimits:{high,medium}, applyFiltersToKodyRules}`. Seed written with an UPDATE on the active row. Note: `find-by-key` has a 60 s per-instance cache, so reads were repeated after it expired.

```
## S1 seeded row (Postgres, suggestionControl per level), hash ad06374fc0af
{"global": {"groupingMode": "full", "limitationType": "pr", "maxSuggestions": 6, "severityLimits": {"high": 5, "medium": 3}}, "repo": {"groupingMode": "full", "limitationType": "file", "maxSuggestions": 5, "severityLevelFilter": "medium"}, "dir": {"limitationType": "severity", "maxSuggestions": 2, "severityLimits": {"low": 1, "high": 1, "medium": 1, "critical": 1}}}
## S1/S16 GET /parameters/find-by-key?key=code_review_config -> 200 retired paths: ['data.configValue.configs.suggestionControl.groupingMode', 'data.configValue.configs.suggestionControl.limitationType', 'data.configValue.configs.suggestionControl.maxSuggestions', 'data.configValue.configs.suggestionControl.severityLimits', 'data.configValue.repositories[0].configs.suggestionControl.groupingMode', 'data.configValue.repositories[0].configs.suggestionControl.limitationType', 'data.configValue.repositories[0].configs.suggestionControl.maxSuggestions', 'data.configValue.repositories[0].directories[0].configs.suggestionControl.limitationType', 'data.configValue.repositories[0].directories[0].configs.suggestionControl.maxSuggestions', 'data.configValue.repositories[0].directories[0].configs.suggestionControl.severityLimits']
## S2 GET /parameters/code-review-parameter -> 200 retired paths: []
  global suggestionControl: {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "default"}}
  repo suggestionControl: {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "repository", "overriddenValue": "medium", "overriddenLevel": "default"}}
  dir  suggestionControl: {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "repository", "overriddenValue": "medium", "overriddenLevel": "default"}}
## S2 GET /parameters/code-review-parameter&includeFileOverlay=false -> 200 retired paths: []
  global suggestionControl: {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "default"}}
  repo suggestionControl: {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "repository", "overriddenValue": "medium", "overriddenLevel": "default"}}
  dir  suggestionControl: {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "repository", "overriddenValue": "medium", "overriddenLevel": "default"}}
## S5 YAML global -> 200 retired names present: []
  "ignorePaths: []\nkodyRulesGeneratorEnabled: false\n"
## S5 YAML repo athena -> 200 retired names present: []
  "suggestionControl:\n  severityLevelFilter: medium\n"
## S5 YAML dir src -> 200 retired names present: []
  null
row unchanged by the reads: True```
