# #2594 retest 3 harness: outcome per cell, merge 82125ec3f / parent a888fa96f (file says showStatusFeedback false, seatless author)


### read fails (merge / parent)

| status | GITHUB | GITLAB | BITBUCKET | BITBUCKET_DC | AZURE_REPOS | FORGEJO |
|---|---|---|---|---|---|---|
| 500 | held / notice | held / notice | held / notice | held / notice | held / notice | held / notice |
| 502 | held / notice | held / notice | held / notice | held / notice | held / notice | held / notice |
| 503 | held / notice | held / notice | held / notice | held / notice | held / notice | held / notice |
| 429 | held / notice | held / notice | held / notice | held / notice | held / notice | held / notice |
| 403rl | held / notice | held / notice | notice / notice | held / notice | held / notice | held / notice |
| 403ra | held / notice | held / notice | notice / notice | held / notice | held / notice | held / notice |
| reset | held / notice | notice / notice | held / notice | held / notice | held / notice | held / notice |
| 404 | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice |
| 401 | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice |
| 403 | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice |
| 400 | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice | notice / notice |

### lookup fails (merge / parent)

| status | GITHUB | GITLAB | BITBUCKET | BITBUCKET_DC | AZURE_REPOS | FORGEJO |
|---|---|---|---|---|---|---|
| 500 | held / notice | held / notice | held / silent | held / silent | held / notice | held / silent |
| 502 | held / notice | held / notice | held / silent | held / silent | held / notice | held / silent |
| 503 | held / notice | held / notice | held / silent | held / silent | held / notice | held / silent |
| 429 | held / notice | held / notice | held / silent | held / silent | held / notice | held / silent |
| 403rl | held / notice | held / notice | notice / silent | held / silent | held / notice | held / silent |
| 403ra | held / notice | held / notice | notice / silent | held / silent | held / notice | held / silent |
| reset | held / notice | notice / notice | held / silent | held / silent | held / notice | held / silent |
| 404 | notice / notice | notice / notice | notice / silent | notice / silent | notice / notice | notice / silent |
| 401 | notice / notice | notice / notice | notice / silent | notice / silent | notice / notice | notice / silent |
| 403 | notice / notice | notice / notice | notice / silent | notice / silent | notice / notice | notice / silent |
| 400 | notice / notice | notice / notice | notice / silent | notice / silent | notice / notice | notice / silent |

AZURE_REPOS-baseline-nofile NOTICE / NOTICE
AZURE_REPOS-baseline-ok SILENT / SILENT
BITBUCKET-baseline-nofile NOTICE / NOTICE
BITBUCKET-baseline-ok SILENT / SILENT
BITBUCKET_DC-baseline-nofile NOTICE / NOTICE
BITBUCKET_DC-baseline-ok SILENT / SILENT
FORGEJO-baseline-nofile NOTICE / NOTICE
FORGEJO-baseline-ok SILENT / SILENT
GITHUB-baseline-nofile NOTICE / NOTICE
GITHUB-baseline-ok SILENT / SILENT
GITLAB-baseline-nofile NOTICE / NOTICE
GITLAB-baseline-ok SILENT / SILENT
S7-arm-gate HELD / NOTICE
S7-gate-open-read-ok HELD / SILENT
