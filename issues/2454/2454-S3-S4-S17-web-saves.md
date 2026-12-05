# S3 / S4 / S17: web saves on the seeded old team (jr-claude-azure), QA 2026-12-05

Seed before (Postgres): global `{groupingMode:full, limitationType:pr, maxSuggestions:6, severityLimits:{high:5,medium:3}}`, athena `{groupingMode:full, limitationType:file, maxSuggestions:5, severityLevelFilter:medium}`, dir src `{limitationType:severity, maxSuggestions:2, severityLimits:{4x1}}`.

## 1. Repository save in the web (What to review, severity Medium -> High, Save settings)
Request body sent by the web: `{"configValue":{"suggestionControl":{"severityLevelFilter":"high"}},"organizationAndTeamData":{"teamId":"<id>"},"repositoryId":"<id>"}` -> 201

Row diff (before -> after), plus S4 levels and GET check:
```
v 22
.repositories[0].configs.suggestionControl.groupingMode: "full" -> "<absent>"
.repositories[0].configs.suggestionControl.limitationType: "file" -> "<absent>"
.repositories[0].configs.suggestionControl.maxSuggestions: 5 -> "<absent>"
.repositories[0].configs.suggestionControl.severityLevelFilter: "medium" -> "high"
levels {"global": {"groupingMode": "full", "limitationType": "pr", "maxSuggestions": 6, "severityLimits": {"high": 5, "medium": 3}}, "repo": {"severityLevelFilter": "high"}, "dir": {"limitationType": "severity", "maxSuggestions": 2, "severityLimits": {"low": 1, "high": 1, "medium": 1, "critical": 1}}}
GET retired []
```
S4: global and dir keep their seeded keys after the repo-only save; GET clean.

## 2. Global save (Performance off) and directory src save (severity Critical)
Bodies: `{"configValue":{"reviewOptions":{"bug":true,"performance":false,"security":true,"business_logic":true}},...}` and `{"configValue":{"suggestionControl":{"severityLevelFilter":"critical"}},...,"directoryId":"<id>"}` -> 201, 201
```
v 24
.configs.reviewOptions: "<absent>" -> {"performance": false}
.configs.suggestionControl: {"groupingMode": "full", "limitationType": "pr", "maxSuggestions": 6, "severityLimits": {"high": 5, "medium": 3}} -> "<absent>"
.repositories[0].directories[0].configs.suggestionControl.limitationType: "severity" -> "<absent>"
.repositories[0].directories[0].configs.suggestionControl.maxSuggestions: 2 -> "<absent>"
.repositories[0].directories[0].configs.suggestionControl.severityLevelFilter: "<absent>" -> "critical"
.repositories[0].directories[0].configs.suggestionControl.severityLimits: {"low": 1, "high": 1, "medium": 1, "critical": 1} -> "<absent>"
levels {"global": null, "repo": {"severityLevelFilter": "high"}, "dir": {"severityLevelFilter": "critical"}}
retired in row []
```

Screenshots: https://kodustech.github.io/qa-evidence/issues/2454/2454-S3-azure-repo-saved-high.png , https://kodustech.github.io/qa-evidence/issues/2454/2454-S3-azure-global-saved.png , https://kodustech.github.io/qa-evidence/issues/2454/2454-S3-azure-dir-saved-critical.png

## S17: codeReviewSettingsLog for these saves (email masked)
```json
[
 {
  "createdAt": "2026-12-05T17:24:06.272Z",
  "action": "edit",
  "configLevel": "repository",
  "changed": [
   {
    "actionDescription": "Configuration Updated",
    "previousValue": {
     "suggestionControl": {
      "severityLevelFilter": "medium"
     }
    },
    "currentValue": {
     "suggestionControl": {
      "severityLevelFilter": "high"
     }
    },
    "description": "User user@*** changed Severity Level Filter from medium to high"
   }
  ]
 },
 {
  "createdAt": "2026-12-05T17:24:54.204Z",
  "action": "edit",
  "configLevel": "global",
  "changed": [
   {
    "actionDescription": "Configuration Updated",
    "previousValue": {
     "reviewOptions": {
      "performance": true
     }
    },
    "currentValue": {
     "reviewOptions": {
      "performance": false
     }
    },
    "description": "User user@*** changed Performance from enabled to disabled"
   }
  ]
 },
 {
  "createdAt": "2026-12-05T17:25:11.053Z",
  "action": "edit",
  "configLevel": "directory",
  "changed": [
   {
    "actionDescription": "Configuration Updated",
    "previousValue": {
     "suggestionControl": {
      "severityLevelFilter": "high"
     }
    },
    "currentValue": {
     "suggestionControl": {
      "severityLevelFilter": "critical"
     }
    },
    "description": "User user@*** changed Severity Level Filter from high to critical"
   }
  ]
 }
]
```
No entry names Grouping Mode / Limitation Type / Max Suggestions. Older entries elsewhere on QA that mention them are stored text (e.g. 2026-11-24 "- Limitation Type: from none to pr
- Max Suggestions: from none to 1"), rendered as stored; not opened in the UI (other orgs).
/user-logs: https://kodustech.github.io/qa-evidence/issues/2454/2454-S17-azure-user-logs.png
