# #2671 retest — live QA records (2026-11-28, QA backend `44a7210f7`, contains `a548bb596`; no restart between 21:11Z and 21:23Z)

Orgs: `jr-claude-github` (kodus-olimpo/claude-ares), `jr-claude-gitlab` (sartorijr/claude-athena). Model DeepSeek V4.1 Flash (LiteLLM, effort low). Kody Rules `QA2671 no session tokens in logs` and `QA2671 shell scripts strict mode` scoped `qa2671/**`; custom agent `QA2671 Token Guard` (GitHub only). All removed afterwards.

## GitHub claude-ares #12 (L1: pure rename `qa2671/SessionTelemetry.cs` -> `qa2671/Telemetry/SessionTelemetryClient.cs` + mode-only `qa2671/deploy-kiosk.sh` 100644->100755; L3: added `qa2671/CheckInService.cs`)

| created | updated | kind | first lines |
|---|---|---|---|
| 2026-11-28T21:11:11Z | 2026-11-28T21:16:53Z | issue comment | ## Code Review Completed! 🔥 / The code review was successfully completed based on your current configurations. / <details> |
| 2026-11-28T21:13:19Z | 2026-11-28T21:13:19Z | issue comment | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE) / **Unbounded _events list leaks memory on check-in and logout** / `qa2671/Telemetry/Sessi |
| 2026-11-28T21:13:22Z | 2026-11-28T21:13:22Z | issue comment | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Security](https://img.shields.io/badge/Security-D50000) ![high](https://img.shields.io/badge/severity_level-high-6B6B92) / **Session token leaked in console telemetry output** / `qa2671/Telemetry/SessionTe |
| 2026-11-28T21:13:24Z | 2026-11-28T21:13:24Z | issue comment | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![QA2671 Token Guard](https://img.shields.io/badge/QA2671_Token_Guard-C62828) ![high](https://img.shields.io/badge/severity_level-high-6B6B92) / **TrackCheckIn puts the member session token into the telemetr |
| 2026-11-28T21:13:28Z | 2026-11-28T21:13:28Z | issue comment | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![QA2671 Token Guard](https://img.shields.io/badge/QA2671_Token_Guard-C62828) ![high](https://img.shields.io/badge/severity_level-high-6B6B92) / **TrackCheckIn writes the member session token to the console* |
| 2026-11-28T21:13:31Z | 2026-11-28T21:13:31Z | issue comment | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![QA2671 Token Guard](https://img.shields.io/badge/QA2671_Token_Guard-C62828) ![high](https://img.shields.io/badge/severity_level-high-6B6B92) / **TrackLogout writes the member session token to the console** |
| 2026-11-28T21:16:54Z | 2026-11-28T21:18:39Z | issue comment | ## Code Review Completed! 🔥 / The code review was successfully completed based on your current configurations. / <details> |
| 2026-11-28T21:18:35Z | 2026-11-28T21:18:35Z | inline `qa2671/CheckInService.cs` start_line=20 line=22 |  |
| 2026-11-28T21:18:38Z | 2026-11-28T21:18:38Z | inline `qa2671/CheckInService.cs` start_line=None line=22 |  |

GitHub `pulls/12/files` for L1 (raw): `SessionTelemetryClient.cs` status `renamed`, no `patch`; `deploy-kiosk.sh` status **`modified`**, no `patch`, 0 changes.

## GitHub claude-ares #13 (R1 rerun: mode-only `qa2671/backup-kiosk.sh`)

| created | updated | kind | first lines |
|---|---|---|---|
| 2026-11-28T21:17:10Z | 2026-11-28T21:17:47Z | issue comment | # Kody Review Complete / **Great news!** 🎉 / No issues were found that match your current review configurations. |

## GitLab claude-athena !28 (L2: `move` rename + `chmod` of `deploy-kiosk.sh`, MR diffs `diff: ""` for both; L4: added `checkin-service.ts`)

| created | updated | type | position | first lines |
|---|---|---|---|---|
| 2026-11-28T21:11:16 | 2026-11-28T21:18:09 | None | None:None | ## Code Review Completed! 🔥 / The code review was successfully completed based on your current configurations. / <details> |
| 2026-11-28T21:12:32 | 2026-11-28T21:12:32 | DiscussionNote | None:None | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Security](https://img.shields.io/badge/Security-D50000) ![critical](https://img.shields.io/badge/severity_level-critical-FF3D3D) / **Session tokens written to console and event log** / `qa2671/retest/telem |
| 2026-11-28T21:12:33 | 2026-11-28T21:12:33 | DiscussionNote | None:None | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Performance](https://img.shields.io/badge/Performance-FF6D00) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE) / **Module-level events array grows without bound** / `qa2671/retest/telem |
| 2026-11-28T21:12:33 | 2026-11-28T21:12:33 | DiscussionNote | None:None | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Kody Rules](https://img.shields.io/badge/Kody_Rules-4527A0) ![high](https://img.shields.io/badge/severity_level-high-6B6B92) / **deploy-kiosk.sh is missing set -euo pipefail strict mode** / `qa2671/retest/ |
| 2026-11-28T21:18:06 | 2026-11-28T21:18:06 | DiffNote | qa2671/retest/checkin-service.ts:13 | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![high](https://img.shields.io/badge/severity_level-high-6B6B92) / **averageVisitsPerWeek crashes for students without recorded visits** / A `Map` lookup retur |
| 2026-11-28T21:18:07 | 2026-11-28T21:18:07 | DiffNote | qa2671/retest/checkin-service.ts:16 | ![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE) / **Zero weeks divisor makes averageVisitsPerWeek infinite or NaN** / `weeks` becomes `0`  |

## Mongo `pullRequests` records

```json
{
 "after L1/L2": {
  "claude-ares#12": {
   "provider": "GITHUB",
   "prLevel": [
    {
     "label": "bug",
     "severity": "medium",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/Telemetry/SessionTelemetryClient.cs:23` \u2014 A long-running kiosk",
     "commentId": 7245859937
    },
    {
     "label": "security",
     "severity": "high",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/Telemetry/SessionTelemetryClient.cs:21` \u2014 The session token re",
     "commentId": 7245860543
    },
    {
     "label": "custom_agent",
     "severity": "high",
     "deliveryStatus": "sent",
     "customAgent": {
      "id": "qa-2671-tokenguard",
      "name": "QA2671 Token Guard",
      "color": "C62828"
     },
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/Telemetry/SessionTelemetryClient.cs:23` \u2014 Every check-in copie",
     "commentId": 7245861140
    },
    {
     "label": "custom_agent",
     "severity": "high",
     "deliveryStatus": "sent",
     "customAgent": {
      "id": "qa-2671-tokenguard",
      "name": "QA2671 Token Guard",
      "color": "C62828"
     },
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/Telemetry/SessionTelemetryClient.cs:21` \u2014 The raw session toke",
     "commentId": 7245861798
    },
    {
     "label": "custom_agent",
     "severity": "high",
     "deliveryStatus": "sent",
     "customAgent": {
      "id": "qa-2671-tokenguard",
      "name": "QA2671 Token Guard",
      "color": "C62828"
     },
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/Telemetry/SessionTelemetryClient.cs:29` \u2014 Logout leaks the ses",
     "commentId": 7245862304
    }
   ],
   "files": [
    {
     "file": "SessionTelemetryClient.cs",
     "status": "renamed",
     "suggestions": []
    },
    {
     "file": "deploy-kiosk.sh",
     "status": "modified",
     "suggestions": [
      {
       "label": "kody_rules",
       "severity": "high",
       "deliveryStatus": "failed_lines_mismatch",
       "priorityStatus": null,
       "relevantLinesStart": 1,
       "relevantLinesEnd": 1,
       "t": "Deploy script is missing `set -euo pipefail` stric"
      }
     ]
    }
   ]
  },
  "claude-athena#28": {
   "provider": "GITLAB",
   "prLevel": [
    {
     "label": "security",
     "severity": "critical",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/retest/telemetry/session-telemetry-client.ts:10` \u2014 `trackAtten",
     "commentId": "8a0e7370483685324dc39f52dbafe74a9a4611a6"
    },
    {
     "label": "performance",
     "severity": "medium",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/retest/telemetry/session-telemetry-client.ts:8` \u2014 `events` is ",
     "commentId": "069dcc8a2b5beec1f3b4eeb9f66dfaab8e9234c0"
    },
    {
     "label": "kody_rules",
     "severity": "high",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [
      "a8c82c98-5395-4b45-98c6-7db020fe856d"
     ],
     "cite": "`qa2671/retest/deploy-kiosk.sh:1` \u2014 Without strict mode, failures in `",
     "commentId": "b156b4eb1b933289c5e32e050adfca265dd55e92"
    }
   ],
   "files": [
    {
     "file": "session-telemetry-client.ts",
     "status": "renamed",
     "suggestions": []
    },
    {
     "file": "deploy-kiosk.sh",
     "status": "modified",
     "suggestions": []
    }
   ]
  }
 },
 "after R1/L4": {
  "claude-ares#13": {
   "provider": "GITHUB",
   "prLevel": [],
   "files": [
    {
     "file": "backup-kiosk.sh",
     "status": "modified",
     "suggestions": []
    }
   ]
  },
  "claude-athena#28": {
   "provider": "GITLAB",
   "prLevel": [
    {
     "label": "security",
     "severity": "critical",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/retest/telemetry/session-telemetry-client.ts:10` \u2014 `trackAtten",
     "commentId": "8a0e7370483685324dc39f52dbafe74a9a4611a6"
    },
    {
     "label": "performance",
     "severity": "medium",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [],
     "cite": "`qa2671/retest/telemetry/session-telemetry-client.ts:8` \u2014 `events` is ",
     "commentId": "069dcc8a2b5beec1f3b4eeb9f66dfaab8e9234c0"
    },
    {
     "label": "kody_rules",
     "severity": "high",
     "deliveryStatus": "sent",
     "customAgent": null,
     "brokenKodyRulesIds": [
      "a8c82c98-5395-4b45-98c6-7db020fe856d"
     ],
     "cite": "`qa2671/retest/deploy-kiosk.sh:1` \u2014 Without strict mode, failures in `",
     "commentId": "b156b4eb1b933289c5e32e050adfca265dd55e92"
    }
   ],
   "files": [
    {
     "file": "session-telemetry-client.ts",
     "status": "renamed",
     "suggestions": []
    },
    {
     "file": "deploy-kiosk.sh",
     "status": "modified",
     "suggestions": []
    },
    {
     "file": "checkin-service.ts",
     "status": "added",
     "suggestions": [
      {
       "label": "bug",
       "severity": "high",
       "deliveryStatus": "sent",
       "priorityStatus": null,
       "relevantLinesStart": 13,
       "relevantLinesEnd": 14,
       "t": "averageVisitsPerWeek crashes for students without "
      },
      {
       "label": "bug",
       "severity": "medium",
       "deliveryStatus": "sent",
       "priorityStatus": null,
       "relevantLinesStart": 16,
       "relevantLinesEnd": 17,
       "t": "Zero weeks divisor makes averageVisitsPerWeek infi"
      }
     ]
    }
   ]
  }
 }
}
```
