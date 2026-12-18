# S15 / S16 live: onboarding skip and learning setting

## jr-claude-2889-skip: code_review_config versions, global `configs.kodyRulesGeneratorEnabled`

| version | active | createdAt (UTC) | value |
|---|---|---|---|
| 1 | f | 2026-12-18 13:07:15.992767 | false |
| 2 | f | 2026-12-18 13:11:25.23293 | (unset = default true) |
| 3 | f | 2026-12-18 13:11:31.256034 | false |
| 4 | t | 2026-12-18 13:11:34.555276 | false |

## jr-claude-2889: code_review_config versions, global `configs.kodyRulesGeneratorEnabled`

| version | active | createdAt (UTC) | value |
|---|---|---|---|
| 1 | f | 2026-12-18 13:07:06.478292 | false |
| 2 | f | 2026-12-18 13:08:28.812684 | (unset = default true) |
| 3 | f | 2026-12-18 13:08:32.323325 | (unset = default true) |
| 4 | f | 2026-12-18 13:16:50.864473 | (unset = default true) |
| 5 | f | 2026-12-18 13:39:17.052765 | (unset = default true) |
| 6 | f | 2026-12-18 14:24:53.243605 | (unset = default true) |
| 7 | f | 2026-12-18 14:26:34.155652 | (unset = default true) |
| 8 | f | 2026-12-18 14:38:56.544546 | (unset = default true) |
| 9 | t | 2026-12-18 14:44:06.14763 | (unset = default true) |

Org B steps (UI, 13:10-13:13Z): Skip with the save request blocked (toast "We couldn't save this choice. You can change it later in Settings.", flow moved on, no new row); Back; switch on + Continue (v2, unset = on); Back; Skip (v3 false); review-mode save (v4, keeps false); finish 13:13.

## Learning log after finish-onboarding

- 2026-12-18T13:09:56.303Z org A FinishOnboardingUseCase: Background Kody Rules generation failed after onboarding
- 2026-12-18T13:13:27.797Z org B GenerateKodyRulesUseCase: Kody Rules generation skipped: learning is off for every repository
