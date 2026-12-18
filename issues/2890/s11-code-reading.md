# S11 code reading: Rule Generation row in By PR / By review views (#2890)

Code at the live commit 508bcf116 (contains merge 54b84406a). The page code below is unchanged by PR #2902 (it only relabels the task in task-meta.ts).

1. `apps/web/src/features/ee/token-usage/llm-tokens-tab.tsx:236-245` picks `data` by view: `overview.byPr` (By PR), `getTokenUsageByReview` (By review), by-developer, else `overview.daily`.
2. `llm-tokens-tab.tsx:279-281`: the model list passed to the client is `uniqueModels = new Set(data.map(d => d.model))`, so only models that appear in the rows of the current view. Pricing is fetched for those models only (`:290-312`).
3. `_hooks/seed-models.ts` + `_hooks/filter.hook.tsx:42`: with no `?models=` param, `selectedModels` = all of those models.
4. `_components/task-breakdown.tsx:202-203` ("Where tokens go"): every `byTaskArea` row whose model is not in `selectedModels` is skipped (`if (!selected.has(row.model)) continue;`).
5. `_components/page.client.tsx:130-147`: the cards use `summary.totals` / `summary.totalCost` (all spans of the range) when `selectedModels.length === models.length`, which is true by default.

Rule Generation spans carry no PR number (backend `by-pr` groups by PR; plan section 9), so in By PR / By review a model used only for Rule Generation is not in `models`. Result expected live:
- Rule Generation on its own model (S07 config: `taskOverrides.ruleGeneration` = model 2, reviews on model 1): By PR and By review drop the Rule Generation row from "Where tokens go", while the cards still count its tokens and cost. Daily view keeps it (daily rows include every span).
- Flat routing (Rule Generation and reviews on the same model): the row stays, because the model appears in PR rows.
- Trial onboarding learning on the managed model (`deepseek-v4-flash` on Fireworks) with BYOK reviews on `opencode_go/deepseek-v4.1-flash`, scope All: same drop for the managed model's Rule Generation spend.

Same at the first parent? The filtering code is identical at 710d0581d. At the parent, learning and upkeep ran on the `codeReview` slot, so with any BYOK routing their model was always a review model present in PR rows; the vanishing could only hit managed-model spend (then labelled Kody Rules Review / unrouted). PR #2902 makes Rule Generation follow its own override, which is what exposes the contradiction for BYOK orgs.

To check live (phase 2): after S07 (own override on model 2) and R1/R2, open Token Usage with one fixed range, scope All and BYOK, in Daily, By PR, By review, By developer; screenshot cards + "Where tokens go"; save the `overview`, `by-review` network answers. Then compare with the parent behaviour by reasoning above (parent cannot route learning to its own model).
