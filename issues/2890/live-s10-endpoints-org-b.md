Org jr-claude-2889-skip, range 2026-12-18T00:00:00.000Z .. 2026-12-18T23:59:59.999Z, timezone UTC, byok=omitted

| source | HTTP | total tokens |
|---|---|---|
| /usage/tokens/summary | 200 | 112955 |
| /usage/tokens/overview | 200 | 112955 |
| /usage/tokens/daily | 200 | 112955 |
| /usage/tokens/by-pr | 200 | 96802 |
| /usage/tokens/by-review | 200 | 96802 |
| /usage/tokens/by-area | 200 | 112955 |
| /usage/tokens/by-developer | 200 | 96802 |
| overview.byTaskArea sum | - | 112955 |
| Mongo spans with tu (all) | - | 112955 |
| Mongo spans with a PR number | - | 96802 |

Mongo by tu.route: {"ruleGeneration": 2617, "codeReview": 95897, "prSummary": 1092, "kodyRulesReview": 13349}
Mongo spans without a PR number: {"kody-rules.reference-detection/ruleGeneration": 931, "suggestion-formatter/codeReview": 816, "code-review-generalist-recovery/codeReview": 763, "severity-classifier/codeReview": 1755, "code-review-kody-rule-verify/kodyRulesReview": 10202, "kody-rules.detector-compiler/ruleGeneration": 1686}
summary.totals: {"model": "", "input": 105228, "output": 7727, "total": 112955, "outputReasoning": 3075, "cacheRead": 79104, "cacheWrite": 0} totalCost: {'input': 0.005523949094999999, 'output': 0.00674767416, 'cacheRead': 0.0003495368448, 'cacheWrite': 0, 'total': 0.0126211600998}

Org jr-claude-2889-skip, range 2026-12-18T00:00:00.000Z .. 2026-12-18T23:59:59.999Z, timezone UTC, byok=true

| source | HTTP | total tokens |
|---|---|---|
| /usage/tokens/summary | 200 | 112955 |
| /usage/tokens/overview | 200 | 112955 |
| /usage/tokens/daily | 200 | 112955 |
| /usage/tokens/by-pr | 200 | 96802 |
| /usage/tokens/by-review | 200 | 96802 |
| /usage/tokens/by-area | 200 | 112955 |
| /usage/tokens/by-developer | 200 | 96802 |
| overview.byTaskArea sum | - | 112955 |
| Mongo spans with tu (all) | - | 112955 |
| Mongo spans with a PR number | - | 96802 |

Mongo by tu.route: {"codeReview": 95897, "ruleGeneration": 2617, "prSummary": 1092, "kodyRulesReview": 13349}
Mongo spans without a PR number: {"severity-classifier/codeReview": 1755, "kody-rules.detector-compiler/ruleGeneration": 1686, "suggestion-formatter/codeReview": 816, "code-review-generalist-recovery/codeReview": 763, "kody-rules.reference-detection/ruleGeneration": 931, "code-review-kody-rule-verify/kodyRulesReview": 10202}
summary.totals: {"model": "", "input": 105228, "output": 7727, "total": 112955, "outputReasoning": 3075, "cacheRead": 79104, "cacheWrite": 0} totalCost: {'input': 0.005523949094999999, 'output': 0.00674767416, 'cacheRead': 0.0003495368448, 'cacheWrite': 0, 'total': 0.0126211600998}

