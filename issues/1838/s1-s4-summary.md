# #1838 S1-S4: the 15:00Z 2026-12-18 reconciliation run on QA

Backend live at the tick: restart 13:13Z (deploy run of 8755b27ab7, contains merge 45b80e11cd). Read-only queries on `observability_logs_ts` and `pullRequests`; provider reads with the QA test tokens.

## Finished line
```
2026-12-18T15:01:30.213Z info PullRequestStateReconciliationCronProvider "Pull request state reconciliation finished" teams 522, checked 1246, closed 479, merged 15, unreachable 358, unknown 0, mismatched 0, teamsFailed 0
```
Only finished line since 2026-12-16 (03:00Z tick: QA off). No `run failed`, `Failed to acquire/release`, `failed for team` lines.

## S1: log lines vs docs vs provider

- `Pull request stored open was closed on the provider` lines: 479; docs with stateCheckedAt in 15:00:01-15:00:46Z: 1246 (95 orgs); closed among them: 485 (6 closed later by webhooks at 15:30-16:04Z, jr-claude-2946 test PRs).
- log `attributes` (merged, closedAt) vs doc: 0 differences over 479.
- closedAt equal to the run time: 0; empty: 0.
- Provider read of every closed doc (status, merged, closedAt to the second):

| host | result | n |
|---|---|---|
| bitbucket.org | match | 109 |
| bitbucket.org | unreadable 404 | 2 |
| dev.azure.com | unreadable 401 | 202 |
| github.com | match | 89 |
| github.com | unreadable 404 | 56 |
| gitlab.com | match | 3 |
| gitlab.com | unreadable 404 | 18 |
| v15.next.forgejo.org | match | 6 |

Azure rows are in an Azure org the QA PAT cannot read (401); 404 = private repos the QA tokens cannot read.

Sample rows (Kodus-owned repos):

| PR | stored status, merged, closedAt | provider state, merged, close/merge date |
|---|---|---|
| https://github.com/ai-code-review-benchmark/sentry/pull/696 | closed, False, 2026-04-19T13:40:54Z | closed, False, 2026-04-19T13:40:54Z |
| https://github.com/ai-code-review-benchmark/discourse-cursor/pull/700 | closed, False, 2026-04-19T13:40:59Z | closed, False, 2026-04-19T13:40:59Z |
| https://github.com/ai-code-review-benchmark/grafana-codex/pull/707 | closed, False, 2026-04-19T13:44:54Z | closed, False, 2026-04-19T13:44:54Z |
| https://github.com/ai-code-review-benchmark/discourse-cursor/pull/704 | closed, False, 2026-04-19T13:49:54Z | closed, False, 2026-04-19T13:49:54Z |
| https://github.com/ai-code-review-benchmark/cal.com/pull/708 | closed, False, 2026-04-19T13:49:56Z | closed, False, 2026-04-19T13:49:56Z |
| https://github.com/ai-code-review-benchmark/sentry/pull/700 | closed, False, 2026-04-19T14:02:14Z | closed, False, 2026-04-19T14:02:14Z |
| https://github.com/ai-code-review-benchmark/grafana-codex/pull/713 | closed, False, 2026-04-19T14:02:15Z | closed, False, 2026-04-19T14:02:15Z |
| https://github.com/ai-code-review-benchmark/cal.com/pull/704 | closed, False, 2026-04-19T13:41:00Z | closed, False, 2026-04-19T13:41:00Z |
| https://github.com/ai-code-review-benchmark/grafana-codex/pull/706 | closed, False, 2026-04-19T13:44:55Z | closed, False, 2026-04-19T13:44:55Z |
| https://github.com/ai-code-review-benchmark/keycloak/pull/694 | closed, False, 2026-04-19T13:45:02Z | closed, False, 2026-04-19T13:45:02Z |
| https://github.com/ai-code-review-benchmark/grafana-codex/pull/709 | closed, False, 2026-04-19T13:49:51Z | closed, False, 2026-04-19T13:49:51Z |
| https://github.com/ai-code-review-benchmark/discourse-cursor/pull/705 | closed, False, 2026-04-19T13:49:53Z | closed, False, 2026-04-19T13:49:53Z |
| https://github.com/ai-code-review-benchmark/cal.com/pull/707 | closed, False, 2026-04-19T13:49:57Z | closed, False, 2026-04-19T13:49:57Z |
| https://github.com/ai-code-review-benchmark/grafana-codex/pull/712 | closed, False, 2026-04-19T14:02:16Z | closed, False, 2026-04-19T14:02:16Z |

## S2: arrays on the 479 cron-closed docs
- commits>0: 479; files>0: 473 (1409 files); file suggestions: 514 on 277 docs; prLevelSuggestions>0: 5. The 6 docs with 0 files are legacy rows (provider empty, created 2026-06-12/19).
- `closeReconciledPullRequest` sets only status, merged, closedAt, stateCheckedAt (pullRequests.repository.ts, `$set`).

## S3: per-org checks
- max checked per org: 200, 200, 111, 108, 92 (limit 200). SmokePaidAzure still has 772 open never-checked docs: first in line next run.
- run duration: first stateCheckedAt 15:00:01.406Z, finished line 15:01:30.213Z.

## S4: error/warn lines 15:00:00-15:01:31Z

| n | component | level | message prefix |
|---|---|---|---|
| 330 | GithubService | error | Error retrieving pull request details for PR |
| 60 | GithubService | warn | GitHub primary rate limit — failing fast  |
| 18 | GitlabService getPullRequestDetails | error | Error retrieving pull request details for  |
| 9 | AzureReposService | error | Error getting pull request details for  |
| 4 | KodusApp | warn | classifier batch failed  |
| 4 | ModelFailover | warn | [LLM-ERROR] analytics.pr-type-classifier: "managed-default" failed  |
| 3 | gitlab-request-handler | warn | GitLab  |
| 2 | GithubService | warn | GitHub App installation is uninstalled or suspended; skipping it for an hour |
| 1 | ForgejoService | warn | Forgejo API error getting pull request |
| 1 | GithubService approvePullRequest | error | Error to approve pull request  |
| 1 | CheckIfPRCanBeApprovedCronProvider | warn | The provider refused the automatic approval |

Adapter error causes: Bad credentials 246, GitHub rate limit (shared e2e token, user 291530252) 60, GitHub 404 22, GitLab invalid_token 13, Azure 404 9, GitLab 429 5 = 355 (+3 Forgejo/other) vs unreachable 358.

Still-open checked docs read with the QA tokens:

| result | n |
|---|---|
| provider says open / no error | 195 |
| not readable by QA token | 472 |
| provider says CLOSED / adapter error: Bad credentials - https://docs.github.co | 10 |
| provider says CLOSED / adapter error: invalid_token | 1 |
| provider says open / adapter error | 74 |
| provider says CLOSED / adapter error: API rate limit exceeded for user ID 2915 | 9 |

Every doc the provider reports closed but the run left open has its org's own token failing at 15:00 (Bad credentials, rate limit, invalid_token).

## S4b: Azure
- jr-claude-azure: 43 docs, 0 stored open; 32 abandoned stored closed/merged:false; 11 completed (2026-11-24..30, before the merge) stored closed/merged:**false**: not touched by the cron (it only moves open to closed).
- QA-wide stored-open Azure docs: 797 (772 SmokePaidAzure, never checked yet).

