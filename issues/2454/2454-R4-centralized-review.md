# R4: review on a centralized-covered repo whose config file carries the retired keys (GitLab claude-athena MR !54, jr-claude-gitlab), QA 2026-12-05

Config repo main (claude-qa-2454-config) athena file: `suggestionControl: {groupingMode: smart, limitationType: pr, maxSuggestions: 3, severityLevelFilter: high}` + baseBranches/ignorePaths. Before the review the athena config had been removed from the DB by the S15 delete (isSelected false, configs {}). MR: https://gitlab.com/sartorijr/claude-athena/-/merge_requests/54
```
row v 48 athena True {"ignorePaths": ["qa2454/tmp/**"], "baseBranches": ["main", "develop"], "suggestionControl": {"severityLevelFilter": "high"}, "kodusConfigFileOverridesWebPreferences": true} retired anywhere []
sugs 8 {'None/sent': 2, 'discarded-by-schema/not_sent': 4, 'discarded-by-severity/not_sent': 2}
  high security None sent 9 SQL injection via interpolated studentId in transcript query
  high bug None sent 22 archive() does not await the UPDATE query before returning success
  medium bug discarded-by-schema not_sent None The loop starts at i=1, skipping the first transcript row and producing a wrong GPA.
  medium bug discarded-by-schema not_sent None Division by zero occurs when credits=0 or there are no rows, producing NaN/Infinity.
  medium security discarded-by-schema not_sent None studentId is directly interpolated into SQL, enabling SQL injection.
  medium bug discarded-by-schema not_sent None archive() is missing await/return on the UPDATE, so success is reported before the write c
  medium bug discarded-by-severity not_sent 14 The loop starts at `i = 1`, so the first transcript row is excluded from both `points` and
  medium bug discarded-by-severity not_sent 18 `points / credits` divides by zero when the student has no qualifying rows or when all cre
2026-12-05T17:48:40.985Z info PipelineExecutor Starting pipeline: CodeReviewPipeline (ID: 8b07a962-7da5-4198-9d20-389434de8eaf)
2026-12-05T17:48:41.717Z info CentralizedConfigSyncUseCase Starting centralized config sync
2026-12-05T17:48:43.561Z info CentralizedConfigService Kody rules synchronized successfully. Synced: 1, Failed: 0
2026-12-05T17:50:39.150Z info PipelineExecutor Finished pipeline: CodeReviewPipeline (ID: 8b07a962-7da5-4198-9d20-389434de8eaf)
```
The review-triggered sync (17:48:41Z) rebuilt athena from the file with no retired key; the review finished (17:50:39Z) and applied threshold high (2 high posted, 2 medium discarded-by-severity; 4 lineless duplicates discarded-by-schema).
