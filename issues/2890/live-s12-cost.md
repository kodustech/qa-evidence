# S12 live: cost for org jr-claude-2889-skip

- GET /usage/cost-estimate -> 200: {"estimatedMonthlyCost": 0.02, "costPerDeveloper": 0.02, "developerCount": 1, "tokenUsage": {"inputTokens": 90688, "outputTokens": 6114, "reasoningTokens": 2816, "totalTokens": 96802, "cacheReadTokens": 72192, "cacheWriteTokens": 0}, "periodDays": 14, "projectionDays": 30}
- GET /usage/tokens/summary 2026-12-18 (byok omitted) -> 200: total 112955 tokens, totalCost 0.012621; byModel: [["opencode_go/deepseek-v4.1-flash", 110338, 0.012256], ["opencode_go/glm-5.3-flash", 2617, 0.000365]]
- GET /usage/tokens/summary 2026-12-18&byok=true -> 200: total 112955 tokens, totalCost 0.012621; byModel: [["opencode_go/deepseek-v4.1-flash", 110338, 0.012256], ["opencode_go/glm-5.3-flash", 2617, 0.000365]]
