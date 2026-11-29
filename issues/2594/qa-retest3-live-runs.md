# #2594 retest 3 — live runs (QA main ef7f4ca97, contains #2775)

Rows: `automation_execution` (time UTC, status, origin, licenseNoticePostedAt). Notices: provider comments containing `## Kodus license not found`. Reactions: PR reactions / GitLab award emoji (Bitbucket and Azure have none by design).

## S1BB — https://bitbucket.org/kodustech/claude-athena/pull-requests/37

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:05:32 | skipped | System | null |
| 21:07:33 | skipped | System | 2026-11-29T21:07:37.426Z |
| 21:08:25 | skipped | System | null |

notices: 1 · reactions: None

## S1FJ — https://codeberg.org/kodus/claude-athena/pulls/30

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:05:45 | skipped | System | null |
| 21:07:48 | skipped | System | 2026-11-29T21:07:53.218Z |
| 21:08:32 | skipped | System | null |

notices: 1 · reactions: ['-1']

## S11 — https://bitbucket.org/kodustech/claude-athena/pull-requests/38

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:09:13 | skipped | System | null |
| 21:09:40 | skipped | System | null |

notices: 0 · reactions: None

## S1GH — https://github.com/kodus-olimpo/claude-athena/pull/53

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:22:24 | skipped | System | null |
| 21:23:45 | skipped | System | 2026-11-29T21:23:49.904Z |
| 21:32:07 | skipped | System | null |

notices: 1 · reactions: ['-1']

## S1GL — https://gitlab.com/sartorijr/claude-athena/-/merge_requests/41

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:22:32 | skipped | System | null |
| 21:23:50 | skipped | System | 2026-11-29T21:23:53.044Z |
| 21:32:12 | skipped | System | null |
| 21:37:59 | skipped | System | null |

notices: 1 · reactions: ['lock', 'eyes']

## S1AZ — https://dev.azure.com/kodus/Kodus%20QA/_git/claude-athena/pullrequest/239

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:22:47 | skipped | System | null |
| 21:31:43 | skipped | System | 2026-11-29T21:31:45.313Z |
| 21:32:21 | skipped | System | null |

notices: 1 · reactions: None

## S8 — https://gitlab.com/sartorijr/claude-athena/-/merge_requests/42

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:32:56 | skipped | System | 2026-11-29T21:32:57.155Z |
| 21:33:19 | skipped | System | null |
| 21:34:00 | success | command | null |
| 21:38:03 | skipped | System | null |

notices: 1 · reactions: ['lock', 'eyes']

## S10 — https://gitlab.com/sartorijr/claude-athena/-/merge_requests/43

| time | status | origin | licenseNoticePostedAt |
|---|---|---|---|
| 21:35:52 | success | System | null |
| 21:38:04 | skipped | System | null |

notices: 0 · reactions: ['eyes']

## Log lines per org, 21:04–21:40Z (observability_logs_ts)

### github

- 2026-11-29T21:22:25.756Z warn User not licensed but company has licenses
- 2026-11-29T21:23:47.662Z warn User not licensed but company has licenses
- 2026-11-29T21:32:09.146Z warn User not licensed but company has licenses

### azure

- 2026-11-29T21:22:48.422Z warn User not licensed but company has licenses
- 2026-11-29T21:31:44.797Z warn User not licensed but company has licenses
- 2026-11-29T21:32:22.714Z warn User not licensed but company has licenses

### gitlab

- 2026-11-29T21:22:33.315Z warn User not licensed but company has licenses
- 2026-11-29T21:23:51.849Z warn User not licensed but company has licenses
- 2026-11-29T21:32:13.932Z warn User not licensed but company has licenses
- 2026-11-29T21:32:56.731Z warn User not licensed but company has licenses
- 2026-11-29T21:33:20.638Z warn User not licensed but company has licenses
- 2026-11-29T21:34:01.030Z info Auto-assigning license to user <gitlab-user-id>
- 2026-11-29T21:34:01.145Z info Proceeding with review after auto-assign check: ASSIGNED

### bitbucket

- 2026-11-29T21:05:34.476Z warn User not licensed but company has licenses
- 2026-11-29T21:07:35.945Z warn User not licensed but company has licenses
- 2026-11-29T21:08:27.252Z warn User not licensed but company has licenses
- 2026-11-29T21:09:15.940Z warn User not licensed but company has licenses
- 2026-11-29T21:09:43.273Z warn User not licensed but company has licenses

### forgejo

- 2026-11-29T21:05:47.206Z warn User not licensed but company has licenses
- 2026-11-29T21:07:51.072Z warn User not licensed but company has licenses
- 2026-11-29T21:08:33.901Z warn User not licensed but company has licenses

No `Provider failed to read kodus-config.yml` and no `Could not read kodus-config.yml` line in any org.