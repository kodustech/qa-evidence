# S13: centralized MR in the pre-deploy shape merged after the deploy (GitLab claude-qa-2454-config), QA 2026-12-05

1. Hand-made MR !2 https://gitlab.com/sartorijr/claude-qa-2454-config/-/merge_requests/2 (what a pre-deploy Kodus PR looked like): athena file with `baseBranches: [main, develop]` and the 4 retired keys + `severityLevelFilter: high`. Merged 17:21:19Z.
```
2026-12-05T17:21:17.251Z info ValidatePrerequisitesStage Repository is centralized-config source, skipping automation
2026-12-05T17:21:24.245Z info CentralizedConfigSyncUseCase Starting centralized config sync
2026-12-05T17:21:25.924Z info CentralizedConfigService Kody rules synchronized successfully. Synced: 1, Failed: 0
```
Postgres after the webhook sync (v40): athena configs = {"baseBranches": ["main", "develop"], "suggestionControl": {"severityLevelFilter": "high"}, "kodusConfigFileOverridesWebPreferences": true}; retired paths in the row: [].

2. Then merged the Kodus-opened MR !1 from S12(b) (opened before !2, no conflict), 17:21:39Z.
```
2026-12-05T17:21:42.092Z info CentralizedConfigSyncUseCase Starting centralized config sync
2026-12-05T17:21:43.784Z info CentralizedConfigService Kody rules synchronized successfully. Synced: 1, Failed: 0
```
Postgres (v42): athena configs = {"ignorePaths": ["qa2454/tmp/**"], "baseBranches": ["main", "develop"], "suggestionControl": {"severityLevelFilter": "high"}, "kodusConfigFileOverridesWebPreferences": true}; retired paths: [].
Resulting file on main has no retired key (MR !1's diff removed them on top of !2).
