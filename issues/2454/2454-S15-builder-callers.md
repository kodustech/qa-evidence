# S15: other callers of the centralized PR builder (GitLab claude-qa-2454-config), QA 2026-12-05

## (a) custom start-review message for athena while its file carries retired keys
Hand commit aee119f0 put the keys back in athena's file. `POST /pull-request-messages/` (repository level, startReviewMessage) ->
```
commit aee119f0bc226fe066c4693191e64d80dd9b56d0
custom message save 201 {"data": {"mode": "centralized-pr", "prUrl": "https://gitlab.com/sartorijr/claude-qa-2454-config/-/merge_requests/3", "prNumber": 3, "reused": false, "pending": true, "message": "Centralized config is enabled. Custom messages change proposed through a pull request."}, "statusCode": 201, "type": "Object"}
open MRs [(3, 'Update custom messages for 89319162', 'kodus-centralized-config-custom-messages-1796492330241')]
== 3 sartorijr/claude-athena/kodus-config.yml
@@ -1,11 +1,12 @@
-kodusConfigFileOverridesWebPreferences: true
+ignorePaths:
+  - qa2454/tmp/**
 baseBranches:
   - main
   - develop
 suggestionControl:
-  groupingMode: smart
-  limitationType: pr
-  maxSuggestions: 3
   severityLevelFilter: high
-ignorePaths:
-  - qa2454/tmp/**
+kodusConfigFileOverridesWebPreferences: true
+customMessages:
+  startReviewMessage:
+    content: Kody is reviewing this merge request (qa2454).
+    status: active

```
MR !3 https://gitlab.com/sartorijr/claude-qa-2454-config/-/merge_requests/3 : the YAML gains customMessages and loses the 3 retired keys; severityLevelFilter kept.

## (b) delete repository config
First attempt 17:40Z: `POST /parameters/delete-repository-code-review-parameter` answered 201 with the raw DB row (athena configs {} , isSelected false), no PR, no failure log found (seen once). Restored athena with Sync Now and repeated:
```
sync 201 {'data': {'success': True, 'message': 'Centralized config sync completed successfully'}, 'statusCode': 201, 'type': 'Object'}
athena after sync True {"ignorePaths": ["qa2454/tmp/**"], "baseBranches": ["main", "develop"], "suggestionControl": {"severityLevelFilter": "high"}, "kodusConfigFileOverridesWebPreferences": true} retired []
open MRs before [(3, 'Update custom messages for 89319162')]
t0 2026-12-05T17:47:24Z
delete 201 {"mode": "centralized-pr", "prUrl": "https://gitlab.com/sartorijr/claude-qa-2454-config/-/merge_requests/3", "prNumber": 3, "message": "Centralized config is enabled. Code review settings removal proposed through a pull request.", "pending": true} 
open MRs after [(3, 'Update custom messages for 89319162')]

== sartorijr/claude-athena/.kody-rules/review/qa2454-no-console-log-in-qa245-d3a2de5a.yml deleted_file= True
@@ -1,11 +0,0 @@
-title: 'qa2454: no console.log in qa2454 files'
-rule: >-
-  Files under qa2454/ must not call console.log; use the injected Nest Logger
-  instead.
-severity: low
-scope: file
-path: qa2454/**
-inheritance:
-  inheritable: true
-  exclude: []
-  include: []

== sartorijr/claude-athena/kodus-config.yml deleted_file= True
@@ -1,11 +0,0 @@
-kodusConfigFileOverridesWebPreferences: true
-baseBranches:
-  - main
-  - develop
-suggestionControl:
-  groupingMode: smart
-  limitationType: pr
-  maxSuggestions: 3
-  severityLevelFilter: high
-ignorePaths:
-  - qa2454/tmp/**

[('80fe8152', 'remove code review config for sartorijr/claude-athena', '2026-12-05T17:47:26.000+00:00'), ('79bf5c50', 'update custom messages for 89319162', '2026-12-05T17:38:51.000+00:00')]
```
Second attempt: the removal was pushed onto the open centralized MR !3 (reused), deleting athena's kodus-config.yml and its rule file; no content is written for the deleted scope.
