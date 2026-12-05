# S5 (ZIP), S11, S12: centralized config on GitLab (jr-claude-gitlab, config repo sartorijr/claude-qa-2454-config), QA 2026-12-05

Stored row seeded first (global `{groupingMode:full, limitationType:pr, maxSuggestions:6, severityLimits:{high:5,medium:3}}`, athena `{groupingMode:full, limitationType:file, maxSuggestions:5, severityLevelFilter:medium}`). Centralized config initialised with `POST /parameters/centralized-config-init {syncOption:"manual"}`.

## S5: centralized ZIP (`GET /parameters/centralized-config-download`) on the seeded team
Files: `default-kodus-config.yml`, `kodus-config.yml`, `sartorijr/claude-athena/kodus-config.yml`, `sartorijr/claude-athena/.kody-rules/review/...yml`.
`grep -rE 'groupingMode|limitationType|maxSuggestions|severityLimits'` over the unzipped tree: no match (rc=1). athena file:
```yaml
kodusConfigFileOverridesWebPreferences: true
suggestionControl:
  severityLevelFilter: medium
```

## S11: sync of a file that carries the retired keys
Committed the ZIP layout (f31a9606) with athena's file edited to:
```yaml
kodusConfigFileOverridesWebPreferences: true
suggestionControl:
  groupingMode: smart
  limitationType: pr
  maxSuggestions: 3
  severityLimits: {low: 0, medium: 2, high: 2, critical: 5}
  severityLevelFilter: high
```
`POST /parameters/centralized-config-sync` -> 201 "Centralized config sync completed successfully".
Postgres active row: version 33 -> 36; global suggestionControl: seeded keys -> absent; athena `configs = {"suggestionControl": {"severityLevelFilter": "high"}, "kodusConfigFileOverridesWebPreferences": true}`; retired keys anywhere in the row: [].
```
2026-12-05T17:17:32.062Z info CentralizedConfigSyncUseCase Starting centralized config sync
2026-12-05T17:17:33.814Z info CentralizedConfigService Kody rules synchronized successfully. Synced: 1, Failed: 0
```

## S12: web-route saves while the file still carries the keys
(a) `POST /parameters/create-or-update-code-review` athena `{suggestionControl:{severityLevelFilter:"high"}}` (no change) -> 201 `"No centralized changes detected for this scope. The file already contains this configuration."`; config repo MRs before [] / after []; branches ['main'] / ['main'].
(b) same route with `ignorePaths: ["qa2454/tmp/**"]` -> MR !1 https://gitlab.com/sartorijr/claude-qa-2454-config/-/merge_requests/1, diff:
```diff
 kodusConfigFileOverridesWebPreferences: true
 suggestionControl:
-  groupingMode: smart
-  limitationType: pr
-  maxSuggestions: 3
-  severityLimits:
-    low: 0
-    medium: 2
-    high: 2
-    critical: 5
   severityLevelFilter: high
+ignorePaths:
+  - qa2454/tmp/**
```
