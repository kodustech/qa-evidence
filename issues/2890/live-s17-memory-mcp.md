# S17 live: memory resolution is billed as Rule Generation

Path: `@kody remember` on https://github.com/kodus-olimpo/claude-2889-a/pull/7 at 14:10:52Z produced no webhook (Kody posts as the same GitHub user as the test account, so the comment is treated as Kody's own). Used the MCP tool `KODUS_CREATE_MEMORY` instead, which goes through the same `createOrUpdateMemory` → `evaluateMemoryActionViaLLM` path (origin `mcp_agent`). Org jr-claude-2889, BYOK flat (DeepSeek default), team CLI key with `kodyRules:manage`.

1. 14:18:10Z memory 'Attendance route params use ParseUUIDPipe' → created (no existing memory, so no LLM call).
2. 14:18:22Z a similar memory → the LLM merged it into the first one: action `updated`, rule text now includes sessionId.

Spans since 14:17:30Z:

| span | tu.route | stamped route | model | isByok | prNumber | spans | tokens | first | last |
|---|---|---|---|---|---|---|---|---|---|
| kodyMemoryResolution | ruleGeneration | ruleGeneration | opencode_go/deepseek-v4.1-flash | True | None | 1 | 1107 | 14:18:16 | 14:18:16 |
