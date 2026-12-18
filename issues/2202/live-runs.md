# #2202 live runs on QA (backend 508bcf116f), 2026-12-18

Throwaway orgs jr-claude-2202-bb (Bitbucket Cloud) and jr-claude-2202-az (Azure Repos), each with its own new repository claude-2202-cred. The stored Git token was replaced by a made-up value encrypted by the product itself (copied from a BYOK credential the org saved), i.e. a credential the host refuses with 401. Restored at 12:53Z.

| time (UTC) | org | event | automation_execution | pullRequests document | notice |
|---|---|---|---|---|---|
| 12:41:35 | bb | PR #1 opened | skipped: "Git Provider Rejected the Credential — Reconnect the integration in Settings → Git (Bitbucket answered HTTP 401 to the commit list)" | none (log `Failed to save pull request data for PR#1`) | email + in_app delivered to owner, lock 24 h |
| 12:48:28 | bb | PR #2 opened | skipped, same reason | none (`Failed to save pull request data for PR#2`) | none (`notified: false`) |
| 12:48:36 | bb | push to PR #1 | skipped, same reason; Bitbucket handler logs a warning `Error checking PR commits: Unauthorized` | none (`Failed to save pull request data for PR#1`) | none |
| 12:49:01 | az | PR #256 opened | skipped: "... (Azure Repos answered HTTP 401 to the commit list)" | none (`Failed to save pull request data for PR#256`) | email + in_app delivered to owner |
| 12:51 | both | /pull-requests | "No pull requests reviewed yet." while the counter says "Reviewed today 1" | | banner "Reviews stopped: … rejected the credential" with "Reconnect" |
| 12:54 | both | token restored, `@kody review` on bb #2 and az #256 | success (origin command) | created at 12:54 by the comment handler | |
| 12:59 | bb | /pull-requests | lists #2 only; #1 (two skipped runs) still missing | | |

Logs of both orgs between 12:40 and 12:54 (77 + 43 lines) contain neither the made-up token, nor its Basic form, nor the word "authorization".
