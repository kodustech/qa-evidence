# S10: retired keys in a repository kodus-config.yml (GitLab claude-athena, jr-claude-gitlab), 2026-12-05

Root `kodus-config.yml` committed on main (6c5de766):
```yaml
suggestionControl:
  groupingMode: smart
  limitationType: pr
  maxSuggestions: 3
  severityLevelFilter: critical
  applyFiltersToKodyRules: true
```
"Prefer kodus-config.yml settings" turned on for the repository.

GET /parameters/code-review-parameter (overlay on): retired keys at any path: []
repo kodusConfigFile: {"status": "loaded"}
repo suggestionControl:
```json
{
 "applyFiltersToKodyRules": {
  "value": true,
  "level": "repository_file",
  "overriddenValue": false,
  "overriddenLevel": "default"
 },
 "severityLevelFilter": {
  "value": "critical",
  "level": "repository_file",
  "overriddenValue": "medium",
  "overriddenLevel": "default"
 }
}
```
GET with includeFileOverlay=false: retired: []; kodusConfigFile {"status": "skipped"}; suggestionControl {"applyFiltersToKodyRules": {"value": false, "level": "default"}, "severityLevelFilter": {"value": "medium", "level": "default"}}

Web: sidebar shows "kodus-config.yml applied"; severity card at Critical with "Apply the threshold to Kody Rules" on:
https://kodustech.github.io/qa-evidence/issues/2454/2454-S10-gitlab-athena-severity-card.png
