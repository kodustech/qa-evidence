# GitLab MR 3 (Heavy, negative case): notes Kody posted

The MR renames `Inventory.restock` to `release` in `orders/inventory.py` and adds `order_skus` at the end of `orders/checkout.py`. It removes no line in `orders/checkout.py`.

| created (UTC) | note type | resolvable | position (new_path:new_line) | title |
|---|---|---|---|---|
| 2026-12-24T00:10:48 | Note | False | none (general MR comment) | [Access your configuration settings here.](http://localhost:3000/settings/code-review/global/general) / </details> |
| 2026-12-24T00:12:17 | DiffNote | True | orders/inventory.py:23 | Renamed Inventory.restock leaves callers in checkout.py broken / `place_order` still calls `inventory.restock(...)`, so a PaymentFailed raises AttributeErr |



## Worker log, review of MR 3 (filtered to the routing, drop and delivery lines)

```
INFO [2026-12-24 00:12:00.350 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#3: 8 suggestions, 0 failures, 0 incomplete in 59149ms
INFO [2026-12-24 00:12:00.352 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Dropped out-of-diff suggestion for orders/checkout.py: lines 44-44 do not overlap any changed hunk
INFO [2026-12-24 00:12:00.353 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Dropped out-of-diff suggestion for orders/checkout.py: lines 44-45 do not overlap any changed hunk
INFO [2026-12-24 00:12:00.353 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Dropped out-of-diff suggestion for orders/checkout.py: lines 44-44 do not overlap any changed hunk
INFO [2026-12-24 00:12:08.679 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [DEDUP] PR#3: 5 → 1 (removed 4 duplicates, 1 groups merged)
INFO [2026-12-24 00:12:16.707 +0000]: SYS:[CreatePrLevelCommentsStage] info - CreatePrLevelCommentsStage - No PR-level suggestions to process for PR#3
INFO [2026-12-24 00:12:17.703 +0000]: SYS:[GitlabService] info - GitlabService - Created line comment for PR#3
INFO [2026-12-24 00:12:17.986 +0000]: SYS:[AggregateResultsStage] info - AggregateResultsStage - Aggregated 1 valid suggestions, 3 discarded suggestions
    heavy: true
routing-log-lines ("delivering it as a PR-level comment") in this window: 0
```

## Mongo pullRequests record for MR 3

```
PR 3 sartorijr/qa-2941-removal-only
prLevelSuggestions []
file orders/checkout.py [{"id":"e62fb16f-cc14-407e-b007-14de92b91a16","relevantLinesStart":44,"relevantLinesEnd":44,"deliveryStatus":"not_sent","priorityStatus":"discarded-by-code-diff","title":"The `inventory.restock(...)` call at line 44 references the old inventory API/name and is "},{"id":"0f6fd83f-5407-4e5a-ac7a-c2e3bbe06bb1","relevantLinesStart":44,"relevantLinesEnd":45,"deliveryStatus":"not_sent","priorityStatus":"discarded-by-code-diff","title":"Inventory.restock was renamed to Inventory.release (orders/inventory.py:23) but the paymen"},{"id":"f1d9c1e3-a905-4ff4-99ac-530f5b5ebd1a","relevantLinesStart":44,"relevantLinesEnd":44,"deliveryStatus":"not_sent","priorityStatus":"discarded-by-code-diff","title":"Line 44 still calls inventory.restock(...) after the function was renamed to release in or"}]
file orders/inventory.py [{"id":"31fe308c-43c6-4f14-8c48-518e4a518556","relevantLinesStart":23,"relevantLinesEnd":23,"deliveryStatus":"sent","implementationStatus":"not_implemented","title":"Renamed Inventory.restock leaves callers in checkout.py broken"}]
```
