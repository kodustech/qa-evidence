# S13 live: CLI `kodus usage tokens` (worktree build of 508bcf116) against QA, org jr-claude-2889-skip, 2026-12-18

## --by daily (exit 0)

```
Token usage · QA jr-claude-2889-skip - team · 2026-12-18 → 2026-12-18
Tokens: 112,955 (input 105,228, output 7,727)
Cost: $0.01
Active days: 1 · Pull requests: 1
By daily:
  2026-12-18: 110,338 tokens [opencode_go/deepseek-v4.1-flash]
  2026-12-18: 2,617 tokens [opencode_go/glm-5.3-flash]

```

## --by model (exit 0)

```
Token usage · QA jr-claude-2889-skip - team · 2026-12-18 → 2026-12-18
Tokens: 112,955 (input 105,228, output 7,727)
Cost: $0.01
Active days: 1 · Pull requests: 1
By model:
  opencode_go/deepseek-v4.1-flash: 110,338 tokens · $0.01
  opencode_go/glm-5.3-flash: 2,617 tokens · $0.00

```

## --by pr (exit 0)

```
Token usage · QA jr-claude-2889-skip - team · 2026-12-18 → 2026-12-18
Tokens: 112,955 (input 105,228, output 7,727)
Cost: $0.01
Active days: 1 · Pull requests: 1
By pr:
  PR #4: 96,802 tokens [opencode_go/deepseek-v4.1-flash]

```

## --by daily --json (exit 0)

JSON keys: ['team', 'range', 'filters', 'by', 'summary', 'previousPeriod', 'activeDays', 'pullRequests', 'rows', 'byTaskArea']; contains 'ruleGeneration': True

```
{"model": "opencode_go/glm-5.3-flash", "input": 2443, "output": 174, "total": 2617, "outputReasoning": 40, "cacheRead": 0, "cacheWrite": 0, "task": "ruleGeneration", "area": "kody_rules"}
```

