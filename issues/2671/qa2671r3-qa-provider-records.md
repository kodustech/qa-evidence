# #2671 retest 3 — live provider records (2026-11-29, QA main ef7f4ca97, DeepSeek V4.1 Flash via LiteLLM BYOK)

## GitHub kodus-olimpo/claude-ares#20 (S1 commit 5e9c201, S2 commit ca7e9d8)

Review comments (path, start_line, line, created):
- qa2671/r3/CheckinAudit.cs 12-14 2026-11-29T21:54:51Z
- qa2671/r3/CheckinAudit.cs 8-24 2026-11-29T21:54:54Z
- qa2671/r3/CheckinAudit.cs 12-13 2026-11-29T21:54:56Z
- qa2671/r3/CheckinAudit.cs None-21 2026-11-29T21:58:57Z
- qa2671/r3/CheckinAudit.cs 19-21 2026-11-29T21:58:59Z

Issue comments:
- 2026-11-29T21:55:05Z: 'QA2671 r3 end template: the review of this PR finished.\n\nThis PR was reviewed using **repository** configuration.'
- 2026-11-29T21:59:03Z: 'QA2671 r3 end template: the review of this PR finished.\n\nThis PR was reviewed using **repository** configuration.'

Mongo pullRequests #20: prLevelSuggestions = [] ; file suggestions all sent/discarded-by-schema|safeguard; no failed_lines_mismatch. {  "1376936a#20": {   "repo": "claude-ares",   "prl": [],   "files": [    {     "f": "qa2671/Telemetry/SessionTelemetryClient.cs",     "s": []    },    {     "f": "qa2671/deploy-kiosk.sh",     "s": []    },    {     "f": "qa2671/r3/CheckinAudit.cs",     "s": [      [       "kody_rules",       12,       14,       "sent",       null      ],      [       "bug",       8,       22,       "sent",       null      ],      [       "security",       12,       13,       "sent",       null      ],      [       "performance",       14,       19,       "not_sent",       "discarded-by-safeguard"      ],      [       "performance",       null,       null,       "not_sent",       "discarded-by-schema"      ],      [       "kody_rules",       21,       21,       "sent",       null      ],      [       "bug",       19,       21,       "sent",       null      ]     ]    },    {     "f": "qa2671/backup-kiosk.sh",     "s": []    }   ]  } } 

## gitlab sartorijr/claude-athena!44

- path=None line=None: 'QA2671 r3 end template: the review of this PR finished.\n\nThis PR was reviewed using **repository** configuration.'
- path=qa2671/r3/checkin-audit.ts line=5: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Bug](https://img.shields.io/badge/Bug-B71C1C) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)\n\n\n**Check-in audit functions never called; auditEn'
- path=qa2671/r3/checkin-audit.ts line=3: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Performance](https://img.shields.io/badge/Performance-FF6D00) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)\n\n\n**Module-level entries array gro'
- path=qa2671/r3/checkin-audit.ts line=6: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Security](https://img.shields.io/badge/Security-D50000) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Session token written to stdout and audi'
- path=qa2671/r3/checkin-audit.ts line=6: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Kody Rules](https://img.shields.io/badge/Kody_Rules-4527A0) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Check-in audit line embeds the stude'

## bitbucket kodustech/claude-athena#39

- path=None line=None: '`kody|code-review` `kody_rules` `severity-level|high`\n\n**deploy-kiosk.sh is missing `set -euo pipefail` strict mode**\n\n`qa2671/r3/deploy-kiosk.sh:1` — A failing `cp`, `rm`, or `systemctl` continues silently, so the script can report success after a partial rol'
- path=None line=None: '`kody|code-review` **Prompt for LLM**: copy into your coding agent\n\n```text\ndeploy-kiosk.sh is missing `set -euo pipefail` strict mode\n\n`qa2671/r3/deploy-kiosk.sh:1` — This script lives under `qa2671/` but never enables shell strict mode, so a failing `cp`, `r'
- path=qa2671/r3/checkin-audit.ts line=6: "`kody|code-review` `kody_rules` `severity-level|high`\n\n**Check-in audit logs the student's session token**\n\nWriting `student.sessionToken` to the console leaks the credential into logs and telemetry, which rule QA2671 in `qa2671/` forbids. Drop the token from "
- path=qa2671/r3/checkin-audit.ts line=6: "`kody|code-review` **Prompt for LLM**: copy into your coding agent\n\n```text\nFile qa2671/r3/checkin-audit.ts, lines 6-7:\n\nCheck-in audit logs the student's session token\n\nThe check-in audit builds its log line with `student.sessionToken` and then writes that li"
- path=qa2671/r3/checkin-audit.ts line=6: '`kody|code-review` `security` `severity-level|medium`\n\n**Session token leaked into audit log and stdout**\n\nThe audit line copies `student.sessionToken` into the durable trail admins read and into shipped logs, and a persisted token cannot be revoked. Log `stud'
- path=qa2671/r3/checkin-audit.ts line=6: '`kody|code-review` **Prompt for LLM**: copy into your coding agent\n\n```text\nFile qa2671/r3/checkin-audit.ts, lines 6-8:\n\nSession token leaked into audit log and stdout\n\nThe audit line embeds `student.sessionToken` and is then written to both stdout and a retai'
- path=qa2671/r3/checkin-audit.ts line=3: '`kody|code-review` `performance` `severity-level|medium`\n\n**Unbounded module-level audit entries array grows without limit**\n\n`entries` grows with every check-in on a kiosk that runs for days, and each retained line also holds a `student.sessionToken` in memor'
- path=qa2671/r3/checkin-audit.ts line=3: '`kody|code-review` **Prompt for LLM**: copy into your coding agent\n\n```text\nFile qa2671/r3/checkin-audit.ts, lines 3-8:\n\nUnbounded module-level audit entries array grows without limit\n\n`entries` is an unbounded module-level array that every `recordCheckin`/`re'
- path=None line=None: 'QA2671 r3 end template: the review of this PR finished.\n\nThis PR was reviewed using **repository** configuration.'

## azure Kodus QA/claude-athena#240

- path=/qa2671/r3/checkin-audit.ts line=6: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Kody Rules](https://img.shields.io/badge/Kody_Rules-4527A0) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Check-in audit line logs the student'
- path=/qa2671/r3/checkin-audit.ts line=5: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Security](https://img.shields.io/badge/Security-D50000) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Audit log persists live session token in'
- path=/qa2671/r3/checkin-audit.ts line=3: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Performance](https://img.shields.io/badge/Performance-FF6D00) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)\n\n\n**Audit entries buffer is unboun'
- path=None line=None: 'QA2671 r3 end template: the review of this PR finished.\n\nThis PR was reviewed using **repository** configuration.'

## forgejo kodus/claude-athena#31

- path=None line=None: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Kody Rules](https://img.shields.io/badge/Kody_Rules-4527A0) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Deploy script under qa2671/ lacks se'
- path=None line=None: 'QA2671 r3 end template: the review of this PR finished.\n\nThis PR was reviewed using **repository** configuration.'
- path=qa2671/r3/checkin-audit.ts line=6: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Kody Rules](https://img.shields.io/badge/Kody_Rules-4527A0) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Check-in audit line embeds the stude'
- path=qa2671/r3/checkin-audit.ts line=8: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Security](https://img.shields.io/badge/Security-D50000) ![high](https://img.shields.io/badge/severity_level-high-6B6B92)\n\n\n**Check-in audit log leaks student session'
- path=qa2671/r3/checkin-audit.ts line=8: '![kody code-review](https://img.shields.io/badge/kody-code--review-312B4B?labelColor=C9BBF2) ![Performance](https://img.shields.io/badge/Performance-FF6D00) ![medium](https://img.shields.io/badge/severity_level-medium-1A7BBE)\n\n\n**Unbounded module-level audit e'

## Mongo (GitLab/Bitbucket/Azure/Forgejo)

```
{
 "4c73f172#44": {
  "repo": "claude-athena",
  "prl": [],
  "files": [
   {
    "f": "qa2671/r3/telemetry/session-telemetry-client.ts",
    "s": []
   },
   {
    "f": "qa2671/r3/checkin-audit.ts",
    "s": [
     [
      "kody_rules",
      6,
      6,
      "sent",
      null
     ],
     [
      "security",
      6,
      8,
      "sent",
      null
     ],
     [
      "performance",
      3,
      12,
      "sent",
      null
     ],
     [
      "bug",
      5,
      13,
      "sent",
      null
     ],
     [
      "performance",
      null,
      null,
      "not_sent",
      "discarded-by-schema"
     ],
     [
      "correctness",
      null,
      null,
      "not_sent",
      "discarded-by-schema"
     ]
    ]
   },
   {
    "f": "qa2671/r3/deploy-kiosk.sh",
    "s": []
   }
  ]
 },
 "2b4fdd21#39": {
  "repo": "claude-athena",
  "prl": [
   {
    "label": "kody_rules",
    "file": "qa2671/r3/deploy-kiosk.sh",
    "status": "sent",
    "c": "`qa2671/r3/deploy-kiosk.sh:1` \u2014 A failing `cp`, `rm`, or `systemctl` c"
   }
  ],
  "files": [
   {
    "f": "qa2671/r3/checkin-audit.ts",
    "s": [
     [
      "kody_rules",
      6,
      7,
      "sent",
      null
     ],
     [
      "security",
      6,
      8,
      "sent",
      null
     ],
     [
      "performance",
      3,
      8,
      "sent",
      null
     ]
    ]
   },
   {
    "f": "qa2671/r3/deploy-kiosk.sh",
    "s": []
   },
   {
    "f": "qa2671/r3/telemetry/session-telemetry-client.ts",
    "s": []
   }
  ]
 },
 "a570f880#240": {
  "repo": "claude-athena",
  "prl": [],
  "files": [
   {
    "f": "/qa2671/r3/checkin-audit.ts",
    "s": [
     [
      "kody_rules",
      6,
      6,
      "sent",
      null
     ],
     [
      "security",
      5,
      8,
      "sent",
      null
     ],
     [
      "performance",
      3,
      12,
      "sent",
      null
     ]
    ]
   },
   {
    "f": "/qa2671/r3/telemetry/session-telemetry-client.ts",
    "s": []
   }
  ]
 },
 "d1be5448#31": {
  "repo": "kodus/claude-athena",
  "prl": [
   {
    "label": "kody_rules",
    "file": "qa2671/r3/deploy-kiosk.sh",
    "status": "sent",
    "c": "`qa2671/r3/deploy-kiosk.sh:1` \u2014 Without strict mode, failures of `cp`,"
   }
  ],
  "files": [
   {
    "f": "qa2671/r3/checkin-audit.ts",
    "s": [
     [
      "kody_rules",
      6,
      6,
      "sent",
      null
     ],
     [
      "security",
      6,
      8,
      "sent",
      null
     ],
     [
      "performance",
      3,
      8,
      "sent",
      null
     ]
    ]
   },
   {
    "f": "qa2671/r3/deploy-kiosk.sh",
    "s": []
   },
   {
    "f": "qa2671/r3/telemetry/session-telemetry-client.ts",
    "s": []
   }
  ]
 }
}

```