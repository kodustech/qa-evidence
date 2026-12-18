## S18: GenerateKodyRulesUseCase.keepRepositoriesWithLearningOn (real method)

| config | kept | expected |
|---|---|---|
| new team row, Skip for now saved (global false) | (none) | (none) |
| new team row, skip save failed (row as created) | (none) | (none) |
| Continue with learning on (global true) | repo-1, repo-2 | repo-1, repo-2 |
| global on, repo-2 off | repo-1 | repo-1 |
| global off, repo-1 on | repo-1 | repo-1 |
| team that predates opt-in: no global value (default file) | repo-1, repo-2 | repo-1, repo-2 |
