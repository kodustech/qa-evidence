## S24 backfill-tu on local Mongo (merge 54b84406a code at 508bcf116)

- seeded 65 spans (15 rule-generation run names + 5 controls, x3 shapes, + 4 real QA spans, + 1 wrapper)
- first run: scanned=65 stamped=64; second run: stamped=0

| run name | variant | backfill tu.route | merge deriveTu.route | parent deriveTu.route | area | equal backfill=deriveTu |
|---|---|---|---|---|---|---|
| commentIrrelevanceFilter | managed | ruleGeneration | ruleGeneration |  | other | yes |
| commentIrrelevanceFilter | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | other | yes |
| commentIrrelevanceFilter | byok-parent | codeReview | codeReview | codeReview | other | yes |
| commentCategorizer | managed | ruleGeneration | ruleGeneration |  | other | yes |
| commentCategorizer | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | other | yes |
| commentCategorizer | byok-parent | codeReview | codeReview | codeReview | other | yes |
| generateKodyRules.generate | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| generateKodyRules.generate | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| generateKodyRules.generate | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| generateKodyRules.dedupe | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| generateKodyRules.dedupe | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| generateKodyRules.dedupe | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| generateKodyRules.quality | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| generateKodyRules.quality | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| generateKodyRules.quality | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.summary-generation | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kody-rules.summary-generation | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.summary-generation | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.atom-decomposition | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kody-rules.atom-decomposition | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.atom-decomposition | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.atom-verify | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kody-rules.atom-verify | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.atom-verify | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.atom-detector-compiler | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kody-rules.atom-detector-compiler | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.atom-detector-compiler | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.detector-compiler | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kody-rules.detector-compiler | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.detector-compiler | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.reference-detection | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kody-rules.reference-detection | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.reference-detection | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| KodyRulesSyncService::kodyRulesFileToRules | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| KodyRulesSyncService::kodyRulesFileToRules | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| KodyRulesSyncService::kodyRulesFileToRules | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kodyRulesFileToRulesRaw | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kodyRulesFileToRulesRaw | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kodyRulesFileToRulesRaw | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| kodyMemoryResolution | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| kodyMemoryResolution | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kodyMemoryResolution | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| KodyRulesService::kodyRulesRecommendationFromSuggestions | managed | ruleGeneration | ruleGeneration | kodyRulesReview | kody_rules | yes |
| KodyRulesService::kodyRulesRecommendationFromSuggestions | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| KodyRulesService::kodyRulesRecommendationFromSuggestions | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| detectExternalReferences | managed |  |  |  | other | yes |
| detectExternalReferences | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | other | yes |
| detectExternalReferences | byok-parent | codeReview | codeReview | codeReview | other | yes |
| code-review-generalist | managed | codeReview | codeReview | codeReview | review | yes |
| code-review-generalist | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | review | yes |
| code-review-generalist | byok-parent | codeReview | codeReview | codeReview | review | yes |
| kodyRulesAnalyzer | managed | kodyRulesReview | kodyRulesReview | kodyRulesReview | kody_rules | yes |
| kodyRulesAnalyzer | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kodyRulesAnalyzer | byok-parent | codeReview | codeReview | codeReview | kody_rules | yes |
| conversationAgent | managed | conversation | conversation | conversation | conversation | yes |
| conversationAgent | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | conversation | yes |
| conversationAgent | byok-parent | codeReview | codeReview | codeReview | conversation | yes |
| generateSummaryPR | managed | prSummary | prSummary | prSummary | summary | yes |
| generateSummaryPR | byok-merge | ruleGeneration | ruleGeneration | ruleGeneration | summary | yes |
| generateSummaryPR | byok-parent | codeReview | codeReview | codeReview | summary | yes |
| kody-rules.detector-compiler | real-qa | codeReview | codeReview | codeReview | kody_rules | yes |
| kody-rules.detector-compiler | real-qa | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| kody-rules.reference-detection | real-qa | ruleGeneration | ruleGeneration | ruleGeneration | kody_rules | yes |
| detectExternalReferences | real-qa | codeReview | codeReview | codeReview | other | yes |

- mismatches backfill vs deriveTu: 0; wrapper stamped: false

## S25 mutant: remove one run name from RULE_GENERATION_RUN_NAMES

| removed run name | managed span route (normal -> mutant) | real-QA-shaped BYOK span route (normal -> mutant) | managed flagged |
|---|---|---|---|
| kody-rules.detector-compiler | ruleGeneration -> kodyRulesReview | ruleGeneration -> ruleGeneration | yes |
| kody-rules.reference-detection | ruleGeneration -> kodyRulesReview | ruleGeneration -> ruleGeneration | yes |
| generateKodyRules.generate | ruleGeneration -> kodyRulesReview | ruleGeneration -> ruleGeneration | yes |
| commentIrrelevanceFilter | ruleGeneration -> '' | ruleGeneration -> ruleGeneration | yes |
| kodyMemoryResolution | ruleGeneration -> kodyRulesReview | ruleGeneration -> ruleGeneration | yes |

## S19 recommendations run name

- KodyRulesService::kodyRulesRecommendationFromSuggestions: merge managed=ruleGeneration, merge BYOK=ruleGeneration; parent managed=kodyRulesReview, parent BYOK=codeReview
