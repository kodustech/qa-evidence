# QA #2205 retest harness (PR #2769)

Real `GeneralistAgentProvider.execute`, real planner (`context-fit-planner`), batch runner, prompt builders and finder tool registry. Stubbed: model resolution (fixed BYOK window), the agent loop (model boundary, records each batch's first-call system + user prompt) and the trace wrapper. `qa2205r-tok.py` counts each recorded first call (system + user + finder tool schemas) with DeepSeek V3.2's tokenizer (`real`), against the provider's own estimate and the 55% prompt budget.

Run at the merge `a69f5c89c` and its first parent `bfb75e08c`, same fixtures (same as the first QA round: 1-file PR, 5-file PR, 110 one-line files, the 10-file PR of GitHub #5, a 40-file 406K-char PR).

| case | parent | merge |
|---|---|---|
| 1 file, windows 8K-20K | refused (overhead 12,097) | runs, estimate 2,419, real 2,013 |
| 1 file, 22K-32K | runs, estimate 12,180 / 15,680 vs real 2,013 / 7,328 | estimate 2,419 / 7,670 |
| 110 one-line files at 32K | refused (overhead 17,777) | runs, estimate 15,154, real 14,926 (85% of budget) |
| GH #5 at 64K, 2 batches | real 30,023 / 24,105, estimate +8-11% | estimate within 1-2% |
| 40 files at 128K | batches real 82,247 / 80,321 vs budget 70,400 (114-117%) | 68,468 / 68,493 / 40,139 (97% max) |
| 40 files at 200K | 132,233 vs 110,000 (120%) | 107,237 / 62,565 (97% max) |
| window 2K-4K (unviable) | refused, log level error, text "at least 32K" | refused, log level warn, no "32K" |

Mutant (merge with `fileDiffTokens` back to 4 chars/token): 64K batch 125%, 128K 129%, 200K 133% of budget. The harness catches the regression.

Known gap (from the PR): the provider's chat-template text for tool definitions is not in `real` here.
