# #1871 S5 — credential scan after all runs

Searched for the OpenRouter key used in the runs (full value, its `sk-or-v1-` prefix, its last 8 characters) plus `authorization` and `bearer ` (case-insensitive). Counts only.

| source | documents | matches |
|---|---|---|
| bitbucket_comments(PR44-48, raw+html) | 24 | {"full_key": 0, "sk-or-v1-": 0, "last8": 0, "Authorization": 0, "Bearer ": 0} |
| notification_deliveries(org, today) | 2 | {"full_key": 0, "sk-or-v1-": 0, "last8": 0, "Authorization": 0, "Bearer ": 0} |
| observability_logs_ts(org, 13:45-14:16 UTC, full docs) | 482 | {"full_key": 0, "sk-or-v1-": 0, "last8": 0, "Authorization": 0, "Bearer ": 0} |
| automation_execution(team, since 13:45) | 6 | {"full_key": 0, "sk-or-v1-": 0, "last8": 0, "Authorization": 0, "Bearer ": 0} |
| observability_logs_ts(ALL orgs, 13:45-14:16, message/metadata.error regex sk-or-v1) | 3829 | {"sk-or-v1-": 0} |