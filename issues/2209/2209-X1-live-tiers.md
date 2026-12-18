# X1: tiers from the call graph reach a live review prompt (legacy path)

PR: https://github.com/kodus-olimpo/claude-2889-a/pull/9 (250 commits, 7 files: hub src/billing/price.ts +4/-1, 4 callers +291 each, spec, README). Org jr-claude-2889, BYOK DeepSeek V4.1 Flash low, maxInputTokens 64000, through a local recording proxy. Backend 5320f814611b (contains merge 392803395d).

## observability_logs_ts
2026-12-18T20:48:18.634Z info  GraphContextService  org=unknown [KODUS-GRAPH] generateContextLegacy called: changedFiles=7, baseBranch=main, sandboxType=e2b
2026-12-18T20:48:31.258Z info  GraphContextService  org=unknown [KODUS-GRAPH] Diff written to sandbox: 53029 chars, 7 files
2026-12-18T20:48:31.569Z info  GraphContextService  org=unknown [KODUS-GRAPH] buildBaseGraphFromGit: base graph built from 5/7 files on origin/main
2026-12-18T20:48:31.998Z info  GraphContextService  org=unknown [KODUS-GRAPH] Context generated: 8864 chars for 7 changed files (baseGraph=yes)
2026-12-18T20:48:32.092Z info  CodeReviewAgent      org=21094b8d-8ee0-49bd-9ce3-f09f72e732c8 [AGENT] kodus-generalist-review-agent context window: 64000 tokens for openai_compatible:opencode_go/deepseek-v4.1-flash
2026-12-18T20:48:32.148Z info  CodeReviewAgent      org=unknown [AGENT] kodus-generalist-review-agent large-PR aggressive filter dropped 2 low-signal files (tests/md/css): 39847 → 39480 prompt tokens
2026-12-18T20:48:32.174Z info  CodeReviewAgent      org=unknown [AGENT] kodus-generalist-review-agent chunker would return 1 chunk for 5 files; running single batch directly (overhead, not diff size, is the constraint)
2026-12-18T20:51:06.660Z info  AgentReviewStage     org=unknown [DEDUP-DEBUG] PR#9: input=2, groups=0, unique=2
2026-12-18T20:51:19.182Z info  AgentReviewStage     org=21094b8d-8ee0-49bd-9ce3-f09f72e732c8 [AGENT] Reclassified severity for 2 suggestions (0 left unclassified, default kept)
2026-12-18T20:51:28.031Z info  AgentReviewStage     org=21094b8d-8ee0-49bd-9ce3-f09f72e732c8 [ENRICH] PR#9: enriched 2, failed 0, skipped 0
2026-12-18T20:51:28.032Z info  AgentReviewStage     org=21094b8d-8ee0-49bd-9ce3-f09f72e732c8 [AGENT] Titled 2 suggestions (from summary 2, from body 0, over the ceiling 0, empty 0)
2026-12-18T20:51:30.604Z info  AgentReviewStage     org=21094b8d-8ee0-49bd-9ce3-f09f72e732c8 [AGENT] Formatted 2/2 suggestion contents
2026-12-18T20:51:30.604Z info  AgentReviewStage     org=21094b8d-8ee0-49bd-9ce3-f09f72e732c8 [AGENT] Shaped 2 suggestion bodies (fences removed 0, title repeat dropped 0, capped 0, titles rewritten 0, titles cut 0)

## First main-loop request the backend sent to the model (captured by the proxy), CoverageContract section
(commit lines in the same prompt: 250)
```
<CoverageContract>
    Below are the changed hunks. Go DEEP on the ones that can hide a bug — trace callers, read the surrounding logic, challenge each with adversarial questions. SKIP trivial hunks (renames, formatting, comments, config/lockfiles). You do NOT need to read every hunk: fully reasoning about the few suspicious ones beats skimming all of them. Depth of analysis over breadth of reading.
CRITICAL files (5) — every hunk listed must be readFile-covered before finalizing:
- src/billing/price.ts (changed lines 5-12, 34-39)
- src/discounts/sibling-discount.service.ts (changed lines 8-303)
- src/enrollment/enrollment.service.ts (changed lines 8-303)
- src/invoices/invoice.controller.ts (changed lines 8-303)
- src/invoices/invoice.service.ts (changed lines 8-303)

Finalization rule: ALL critical files must be fully hunk-covered, AND total coverage must reach >= 70%. Warm/optional contribute to the total.
Hunk-covered = every line range listed for the file has been inside a readFile range. Reading the first hunk of a multi-hunk file does NOT cover the rest.

  </CoverageContract>
```

## What the first parent would have produced for the same files
Real computeFileScores/assignFileTiers at 392803395d, graph = kodus-graph 0.3.0 `parse --files` on the same 7 files (78 nodes, 199 edges), spec and README dropped first:
- src/billing/price.ts: with graph 1.631 critical; without graph (first parent, callGraphJson never set) 0.815 optional
- src/discounts/sibling-discount.service.ts: with graph 1.5 critical; without graph (first parent, callGraphJson never set) 1.5 critical
- src/enrollment/enrollment.service.ts: with graph 1.5 critical; without graph (first parent, callGraphJson never set) 1.5 critical
- src/invoices/invoice.controller.ts: with graph 1.5 critical; without graph (first parent, callGraphJson never set) 1.5 critical
- src/invoices/invoice.service.ts: with graph 1.5 critical; without graph (first parent, callGraphJson never set) 1.5 critical

Without the graph the hub would sit in "OPTIONAL files — hunk headers only"; the live prompt lists it under CRITICAL, and the agent read it (`readFile src/billing/price.ts 1-45`).
