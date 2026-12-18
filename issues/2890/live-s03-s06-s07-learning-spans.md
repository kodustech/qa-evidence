# S03 / S06 / S07 live: learning and rule creation spans

## Org A, L2 at 13:14 (BYOK rg-glm: Rule Generation on GLM; HTTP 500, GLM failed the quality schema) and L2b at 13:16 (BYOK cr-glm: Code Review on GLM, Rule Generation on the default DeepSeek; HTTP 201, 6 rules)

| span | tu.route | stamped route | model | isByok | prNumber | spans | tokens | first | last |
|---|---|---|---|---|---|---|---|---|---|
| CommentAnalysisService::commentIrrelevanceFilter | ruleGeneration | ruleGeneration | opencode_go/glm-5.3-flash | True | None | 1 | 2038 | 13:14:46 | 13:14:46 |
| CommentAnalysisService::generateKodyRules.generate | ruleGeneration | ruleGeneration | opencode_go/glm-5.3-flash | True | None | 2 | 40101 | 13:14:49 | 13:15:16 |
| CommentAnalysisService::generateKodyRules.quality | ruleGeneration | ruleGeneration | opencode_go/glm-5.3-flash | True | None | 2 | 5157 | 13:15:39 | 13:15:40 |
| CommentAnalysisService::commentIrrelevanceFilter | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 1 | 2915 | 13:16:03 | 13:16:03 |
| CommentAnalysisService::generateKodyRules.generate | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 1 | 22368 | 13:16:13 | 13:16:13 |
| CommentAnalysisService::generateKodyRules.quality | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 1 | 2299 | 13:16:44 | 13:16:44 |
| kody-rules.detector-compiler | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 6 | 13632 | 13:16:50 | 13:16:50 |
| kody-rules.reference-detection | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 6 | 5747 | 13:16:50 | 13:16:50 |

## Org B, manual rule created at 13:22 (BYOK rg-glm: Rule Generation on GLM)

| span | tu.route | stamped route | model | isByok | prNumber | spans | tokens | first | last |
|---|---|---|---|---|---|---|---|---|---|
| kody-rules.detector-compiler | ruleGeneration | ruleGeneration | opencode_go/glm-5.3-flash | True | None | 1 | 1686 | 13:22:20 | 13:22:20 |
| kody-rules.reference-detection | ruleGeneration | ruleGeneration | opencode_go/glm-5.3-flash | True | None | 1 | 931 | 13:22:20 | 13:22:20 |
