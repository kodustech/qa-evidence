# QA #2731 S2/S3/S12 on the REAL Anthropic API (owner OK, cap $3; spent below)

Same harness as the stub runs (real `buildHeavyLensPasses` / `buildVerifierAgentSpec` → `AiSdkAgentRunner` → `LLM.run` → native `anthropic` provider module, adaptive thinking, effort medium), base URL pointed at a local proxy that adds the key in-process, the `thinking-binding-controls-2026-08-01` beta header and `thinking.block_binding.prefix_mismatch_behavior: "error"` (enforcement forced on regardless of account, the method the PR used). Parent = the 6 changed source files at `9bab2da8b6`; merge = `108b7edf61`.

## Runs

| run | model | agent | appendOnlyHistory | status | steps | submitted / verdict | error |
|---|---|---|---|---|---|---|---|
| paid-parent-lens-haiku-1 | claude-haiku-5-5 | lens-text-that-ships | None | error | 1 | True | messages.1.content.0: Invalid `signature` in `thinking` block. The block is bound to a different conversation. Remove the block, or set `thinking.block_binding.prefix_mismatch_behavior` to "drop_block". The `tools` list differs fr |
| paid-parent-lens-haiku-1 | claude-haiku-5-5 | lens-says-one-thing-does-another | None | error | 1 | True | messages.1.content.0: Invalid `signature` in `thinking` block. The block is bound to a different conversation. Remove the block, or set `thinking.block_binding.prefix_mismatch_behavior` to "drop_block". The `tools` list differs fr |
| paid-parent-verify-haiku-1 | claude-haiku-5-5 | verify | None | completed | 2 | text |  |
| paid-merge-lens-haiku-1 | claude-haiku-5-5 | lens-text-that-ships | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-haiku-1 | claude-haiku-5-5 | lens-says-one-thing-does-another | True | completed | 2 | True |  |
| paid-merge-lens-haiku-2 | claude-haiku-5-5 | lens-text-that-ships | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-haiku-2 | claude-haiku-5-5 | lens-says-one-thing-does-another | True | completed | 2 | True |  |
| paid-merge-verify-haiku-1 | claude-haiku-5-5 | verify | True | completed | 2 | text |  |
| paid-merge-verify-haiku-2 | claude-haiku-5-5 | verify | True | completed | 2 | text |  |
| paid-merge-verify-haiku-3 | claude-haiku-5-5 | verify | True | completed | 2 | text |  |
| paid-parent-lens-opus-1 | claude-opus-5-5 | lens-text-that-ships | None | error | 1 | False | messages.1.content.0: Invalid `signature` in `thinking` block. The block is bound to a different conversation. Remove the block, or set `thinking.block_binding.prefix_mismatch_behavior` to "drop_block". The `tools` list differs fr |
| paid-parent-lens-opus-1 | claude-opus-5-5 | lens-says-one-thing-does-another | None | error | 1 | False | messages.1.content.0: Invalid `signature` in `thinking` block. The block is bound to a different conversation. Remove the block, or set `thinking.block_binding.prefix_mismatch_behavior` to "drop_block". The `tools` list differs fr |
| paid-parent-verify2-opus-1 | claude-opus-5-5 | verify | None | completed | 1 | text |  |
| paid-parent-verify-opus-1 | claude-opus-5-5 | verify | None | completed | 2 | text |  |
| paid-merge-lens-opus-1 | claude-opus-5-5 | lens-text-that-ships | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-opus-1 | claude-opus-5-5 | lens-says-one-thing-does-another | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-opus-2 | claude-opus-5-5 | lens-text-that-ships | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-opus-2 | claude-opus-5-5 | lens-says-one-thing-does-another | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-opus-3 | claude-opus-5-5 | lens-text-that-ships | True | budget-exhausted | 3 | True |  |
| paid-merge-lens-opus-3 | claude-opus-5-5 | lens-says-one-thing-does-another | True | budget-exhausted | 3 | True |  |
| paid-merge-verify-opus-1 | claude-opus-5-5 | verify | True | completed | 2 | text |  |
| paid-merge-verify-opus-2 | claude-opus-5-5 | verify | True | completed | 2 | text |  |

## Every API call (tool list, replayed thinking, usage, cost)

| run | id | conv | model | step | status | tools sent | replayed thinking | response | note | cache read | cache write | input | output | USD | running USD |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| paid-parent-lens-haiku-1 | 1 | a4d19f349c | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] |  | 0 | 4137 | 4 | 784 | 0.00091 | 0.00091 |
| paid-parent-lens-haiku-1 | 2 | 15f6a9659c | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] |  | 0 | 3846 | 4 | 949 | 0.00096 | 0.00187 |
| paid-parent-lens-haiku-1 | 4 | 15f6a9659c | claude-haiku-5-5 | 2 | 400 | submitResult | 1 | "drop_block". The `tools` list differs from the one this block was created with. | You are at the final step. Call submitResult  |  |  |  |  |  |  |
| paid-parent-lens-haiku-1 | 3 | a4d19f349c | claude-haiku-5-5 | 2 | 400 | submitResult | 1 | "drop_block". The `tools` list differs from the one this block was created with. | You are at the final step. Call submitResult  |  |  |  |  |  |  |
| paid-parent-verify-haiku-1 | 5 | 799836c314 | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 0 | 2294 | 4 | 179 | 0.00038 | 0.00224 |
| paid-parent-verify-haiku-1 | 6 | 799836c314 | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 467 | 0.00039 | 0.00263 |
| paid-merge-lens-haiku-1 | 8 | f47d25943b | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 3846 | 0 | 54 | 362 | 0.00022 | 0.00286 |
| paid-merge-lens-haiku-1 | 7 | 9f391f63cb | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 4137 | 0 | 54 | 941 | 0.00052 | 0.00337 |
| paid-merge-lens-haiku-1 | 9 | f47d25943b | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 2 of 3. Call submitResult wit | 3846 | 0 | 517 | 527 | 0.00035 | 0.00373 |
| paid-merge-lens-haiku-1 | 11 | f47d25943b | claude-haiku-5-5 | 3 | 200 | readFile, grep, submitResult | 2 | ['thinking', 'tool_use'] | You are on step 3 of 3. Call submitResult now | 3846 | 0 | 1105 | 360 | 0.00033 | 0.00406 |
| paid-merge-lens-haiku-1 | 10 | 9f391f63cb | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'text'] | You are on step 2 of 3. Call submitResult wit | 4137 | 0 | 1063 | 459 | 0.00038 | 0.00443 |
| paid-merge-lens-haiku-2 | 13 | f47d25943b | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 3846 | 0 | 54 | 463 | 0.00028 | 0.00471 |
| paid-merge-lens-haiku-2 | 12 | 9f391f63cb | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 4137 | 0 | 54 | 1239 | 0.00067 | 0.00538 |
| paid-merge-lens-haiku-2 | 14 | f47d25943b | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 2 of 3. Call submitResult wit | 3846 | 0 | 618 | 560 | 0.00038 | 0.00576 |
| paid-merge-lens-haiku-2 | 16 | f47d25943b | claude-haiku-5-5 | 3 | 200 | readFile, grep, submitResult | 2 | ['thinking', 'text'] | You are on step 3 of 3. Call submitResult now | 3846 | 0 | 1239 | 229 | 0.00028 | 0.00603 |
| paid-merge-lens-haiku-2 | 15 | 9f391f63cb | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'text'] | You are on step 2 of 3. Call submitResult wit | 4137 | 0 | 1361 | 462 | 0.00041 | 0.00644 |
| paid-merge-verify-haiku-1 | 17 | 799836c314 | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 2294 | 0 | 4 | 179 | 0.00011 | 0.00655 |
| paid-merge-verify-haiku-1 | 18 | 799836c314 | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 523 | 0.00042 | 0.00697 |
| paid-merge-verify-haiku-2 | 19 | 799836c314 | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 2294 | 0 | 4 | 179 | 0.00011 | 0.00709 |
| paid-merge-verify-haiku-2 | 20 | 799836c314 | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 462 | 0.00039 | 0.00747 |
| paid-merge-verify-haiku-3 | 21 | 799836c314 | claude-haiku-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 2294 | 0 | 4 | 179 | 0.00011 | 0.00759 |
| paid-merge-verify-haiku-3 | 22 | 799836c314 | claude-haiku-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 469 | 0.00039 | 0.00798 |
| paid-parent-lens-opus-1 | 23 | a4d19f349c | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] |  | 0 | 4137 | 4 | 181 | 0.02432 | 0.0323 |
| paid-parent-lens-opus-1 | 24 | 15f6a9659c | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] |  | 0 | 3846 | 4 | 194 | 0.02313 | 0.05543 |
| paid-parent-lens-opus-1 | 26 | 15f6a9659c | claude-opus-5-5 | 2 | 400 | submitResult | 1 | "drop_block". The `tools` list differs from the one this block was created with. | You are at the final step. Call submitResult  |  |  |  |  |  |  |
| paid-parent-lens-opus-1 | 25 | a4d19f349c | claude-opus-5-5 | 2 | 400 | submitResult | 1 | "drop_block". The `tools` list differs from the one this block was created with. | You are at the final step. Call submitResult  |  |  |  |  |  |  |
| paid-parent-verify2-opus-1 | 27 | 500a5395a3 | claude-opus-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | File: apps/api/src/enrollment/enrollment.serv | 0 | 2294 | 53 | 400 | 0.01968 | 0.07511 |
| paid-parent-verify-opus-1 | 28 | 799836c314 | claude-opus-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 2294 | 0 | 4 | 179 | 0.00405 | 0.07916 |
| paid-parent-verify-opus-1 | 29 | 799836c314 | claude-opus-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 440 | 0.01463 | 0.0938 |
| paid-merge-lens-opus-1 | 31 | f47d25943b | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 3846 | 0 | 54 | 203 | 0.00505 | 0.09884 |
| paid-merge-lens-opus-1 | 32 | f47d25943b | claude-opus-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['tool_use'] | You are on step 2 of 3. Call submitResult wit | 3846 | 0 | 321 | 323 | 0.00851 | 0.10736 |
| paid-merge-lens-opus-1 | 30 | 9f391f63cb | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 4137 | 0 | 54 | 797 | 0.01698 | 0.12434 |
| paid-merge-lens-opus-1 | 33 | f47d25943b | claude-opus-5-5 | 3 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'text'] | You are on step 3 of 3. Call submitResult now | 3846 | 0 | 705 | 304 | 0.00967 | 0.13401 |
| paid-merge-lens-opus-1 | 34 | 9f391f63cb | claude-opus-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 2 of 3. Call submitResult wit | 4137 | 0 | 924 | 642 | 0.01736 | 0.15137 |
| paid-merge-lens-opus-1 | 35 | 9f391f63cb | claude-opus-5-5 | 3 | 200 | readFile, grep, submitResult | 2 | ['tool_use'] | You are on step 3 of 3. Call submitResult now | 4137 | 0 | 1627 | 626 | 0.01986 | 0.17123 |
| paid-merge-lens-opus-2 | 37 | f47d25943b | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 3846 | 0 | 54 | 191 | 0.00481 | 0.17603 |
| paid-merge-lens-opus-2 | 36 | 9f391f63cb | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 4137 | 0 | 54 | 684 | 0.01472 | 0.19076 |
| paid-merge-lens-opus-2 | 38 | f47d25943b | claude-opus-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 2 of 3. Call submitResult wit | 3846 | 0 | 421 | 369 | 0.00983 | 0.20059 |
| paid-merge-lens-opus-2 | 40 | f47d25943b | claude-opus-5-5 | 3 | 200 | readFile, grep, submitResult | 2 | ['thinking', 'text'] | You are on step 3 of 3. Call submitResult now | 3846 | 0 | 851 | 330 | 0.01077 | 0.21136 |
| paid-merge-lens-opus-2 | 39 | 9f391f63cb | claude-opus-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 2 of 3. Call submitResult wit | 4137 | 0 | 811 | 573 | 0.01553 | 0.22689 |
| paid-merge-lens-opus-2 | 41 | 9f391f63cb | claude-opus-5-5 | 3 | 200 | readFile, grep, submitResult | 2 | ['tool_use'] | You are on step 3 of 3. Call submitResult now | 4137 | 0 | 1445 | 557 | 0.01775 | 0.24464 |
| paid-merge-lens-opus-3 | 42 | 9f391f63cb | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 4137 | 0 | 54 | 186 | 0.00476 | 0.2494 |
| paid-merge-lens-opus-3 | 43 | f47d25943b | claude-opus-5-5 | 1 | 200 | readFile, grep, submitResult | 0 | ['thinking', 'tool_use'] | <Diffs>
--- apps/api/src/enrollment/enrollmen | 3846 | 0 | 54 | 235 | 0.00569 | 0.25509 |
| paid-merge-lens-opus-3 | 45 | f47d25943b | claude-opus-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['tool_use'] | You are on step 2 of 3. Call submitResult wit | 3846 | 0 | 390 | 292 | 0.00817 | 0.26326 |
| paid-merge-lens-opus-3 | 44 | 9f391f63cb | claude-opus-5-5 | 2 | 200 | readFile, grep, submitResult | 1 | ['tool_use'] | You are on step 2 of 3. Call submitResult wit | 4137 | 0 | 986 | 537 | 0.01551 | 0.27877 |
| paid-merge-lens-opus-3 | 46 | f47d25943b | claude-opus-5-5 | 3 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 3 of 3. Call submitResult now | 3846 | 0 | 743 | 245 | 0.00864 | 0.28741 |
| paid-merge-lens-opus-3 | 47 | 9f391f63cb | claude-opus-5-5 | 3 | 200 | readFile, grep, submitResult | 1 | ['thinking', 'tool_use'] | You are on step 3 of 3. Call submitResult now | 4137 | 0 | 1593 | 565 | 0.0185 | 0.30591 |
| paid-merge-verify-opus-1 | 48 | 799836c314 | claude-opus-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 2294 | 0 | 4 | 179 | 0.00405 | 0.30997 |
| paid-merge-verify-opus-1 | 49 | 799836c314 | claude-opus-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 409 | 0.01401 | 0.32398 |
| paid-merge-verify-opus-2 | 50 | 799836c314 | claude-opus-5-5 | 1 | 200 | readFile, grep, submitVerdict | 0 | ['tool_use', 'tool_use', 'tool_use'] | File: apps/api/src/enrollment/enrollment.serv | 2294 | 0 | 4 | 179 | 0.00405 | 0.32804 |
| paid-merge-verify-opus-2 | 51 | 799836c314 | claude-opus-5-5 | 2 | 200 | readFile, grep, submitVerdict | 0 | ['thinking', 'text'] | You are on step 1 of 3. Give your final JSON  | 2294 | 0 | 1344 | 387 | 0.01357 | 0.34161 |

Total spend: US$0.3416 (prices per MTok: Haiku 5.5 0.10 in / 0.125 cache write / 0.01 cache read / 0.50 out; Opus 5.5 4 / 5 / 0.20 / 20).