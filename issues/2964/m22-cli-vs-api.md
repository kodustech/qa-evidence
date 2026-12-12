# #2964 M22: released and unreleased CLI against QA (read-only, PoisonIvy owner)

Released CLI from npm (`npm view @kodus/cli version` = 0.4.22; the repo says 0.4.23 but it was never published). Unreleased CLI = `apps/cli/src` at 5afaa065f (the commit QA runs), bundled with esbuild, deps from the released package. Window 2026-09-01..2026-12-12, `KODUS_API_URL=https://qa.api.kodus.io`, legacy login with the existing QA account (no key created).

## Released 0.4.22, text (exit 0)
```
Cockpit · kodus-review · Poison Ivy - team · all repositories · 2026-09-01 → 2026-12-12
Suggestions: 385 sent, 26 implemented (6.8%)
Ignored criticals: 26
Feedback: 0 👍, 0 👎 (negative 0.0%) (0.0% vs previous period)
Reviews: 232 on 145 PRs — 84.0% ok, 8.0% error, 8.0% skipped
By category:
  bug: 7.0% of 253
  security: 14.0% of 59
  kody_rules: 2.0% of 50
  performance: 0.0% of 13
  custom_agent: 0.0% of 9
  deterministic: 0.0% of 1
Tables: repositories 1 rows, Kody Rules 8 rows. Use --json for every series.

```

## Unreleased (5afaa065f), text (exit 0)
```
Cockpit · kodus-review · Poison Ivy - team · all repositories · 2026-09-01 → 2026-12-12
Suggestions: 385 sent, 26 implemented (6.8%), 359 not implemented, of which 0 with 👎
Ignored criticals: 26
Feedback: 0 👍, 0 👎 (negative 0.0%) (0.0% vs previous period)
Reviews: 232 on 145 PRs — 84.0% ok, 8.0% error, 8.0% skipped
By category:
  bug: 7.0% of 253
  security: 14.0% of 59
  kody_rules: 2.0% of 50
  performance: 0.0% of 13
  custom_agent: 0.0% of 9
  deterministic: 0.0% of 1
Custom agents:
  qa-conventions: 0.0% — 0/3 implemented, 0 not measured, 0 👍 0 👎
  qa2329rules: 0.0% — 0/2 implemented, 0 not measured, 0 👍 0 👎
  Architecture: 0.0% — 0/1 implemented, 0 not measured, 0 👍 0 👎
  qa-2384-rules: 0.0% — 0/1 implemented, 0 not measured, 0 👍 0 👎
  qa-astgrep: 0.0% — 0/1 implemented, 0 not measured, 0 👍 0 👎
  qa-guides: 0.0% — 0/1 implemented, 0 not measured, 0 👍 0 👎
Changes in this period:
  2026-10-27 [config] BYOK Main Configuration Added
      Added BYOK Main configuration (provider: openai_compatible, model: deepseek-ai/DeepSeek-V4.1-Flash)
  2026-10-28 [config] Kody Rule Created (poison_store)
      Created "Use Early Returns to Exclude Special Cases like days_supply 0"
  2026-10-30 [config] Kody Rule Created (poison_store)
      Created "Avoid Magic Numbers for Domain States"
  2026-10-31 [config] Kody Rule Created (poison_store)
      Created "Match Public Method and Module Names to the Requirement"
  2026-10-31 [config] Kody Rule Created (poison_store)
      Created "Verify Model Attributes Exist Before Reading Them"
  2026-11-02 [config] Kody Rule Created (poison_store)
      Created "Loyalty points are computed in the Customer model, never in controllers"
  2026-11-02 [config] BYOK Main API Key Updated
      Updated the API Key in BYOK Main configuration
  2026-11-02 [config] Configuration Updated (poison_store)
      Changed Business Logic from enabled to disabled
  2026-11-02 [config] Configuration Updated (poison_store)
      Changed Automated Code Review: disabled
  2026-11-02 [config] Configuration Updated (poison_store)
      Changed Automated Code Review: enabled
  2026-11-04 [config] BYOK Main Configuration Added
      Added BYOK Main configuration (provider: amazon_bedrock, model: us.anthropic.claude-sonnet-4-5-20250929-v1:0)
  2026-11-04 [config] Kody Rule clone (poison_store)
      Clone "Always sanitize user inputs"
  2026-11-04 [config] Kody Rule Deleted (poison_store)
      Deleted "Always sanitize user inputs"
  2026-11-04 [config] Kody Rule Created (poison_store)
      Created "QA 2347 probe rule"
  2026-11-04 [config] Kody Rule Edited (poison_store)
      Edited "QA 2347 probe rule"
  2026-11-04 [config] Kody Rule Edited (poison_store)
      Edited "QA 2347 probe rule"
  2026-11-04 [config] Kody Rule Edited (poison_store)
      Edited "QA 2347 probe rule"
  2026-11-04 [config] Configuration Updated (poison_store)
      Changed Ignored Title Keywords from none to qa2347-skip
  2026-11-04 [config] Configuration Updated (poison_store)
      Changed Ignored Title Keywords from qa2347-skip to none
  2026-11-04 [config] Kody Rule Created (poison_store)
      Created "QA 2347 skill rule"
  2026-11-04 [config] Kody Rule Edited (poison_store)
      Edited "QA 2347 skill rule"
  2026-11-04 [config] Kody Rule Edited (poison_store)
      Edited "QA 2347 skill rule"
  2026-11-04 [config] BYOK Main Model Updated
      Changed Model in BYOK Main from us.anthropic.claude-sonnet-4-5-20250929-v1:0 to us.anthropic.claude-opus-4-8
  2026-11-04 [config] BYOK Main Model Updated
      Changed Model in BYOK Main from us.anthropic.claude-opus-4-8 to us.anthropic.claude-sonnet-4-5-20250929-v1:0
  2026-11-05 [config] BYOK Main Model Updated
      Changed Model in BYOK Main from us.anthropic.claude-sonnet-4-5-20250929-v1:0 to deepseek.v3.2
  2026-11-05 [config] BYOK Main Model Updated
      Changed Model in BYOK Main from deepseek.v3.2 to moonshotai.kimi-k2.5
  2026-11-05 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main API Key Added
      Changed Provider in BYOK Main from amazon_bedrock to openai_compatible
      Changed Model in BYOK Main from moonshotai.kimi-k2.5 to qa-1687-model
      Changed Base URL in BYOK Main from not set to https://<ngrok-tunnel>.ngrok-free.app/v1
      Added the API Key in BYOK Main configuration
  2026-11-05 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main API Key Removed
      Changed Provider in BYOK Main from openai_compatible to amazon_bedrock
      Changed Model in BYOK Main from qa-1687-model to moonshotai.kimi-k2.5
      Changed Base URL in BYOK Main from https://<ngrok-tunnel>.ngrok-free.app/v1 to not set
      Removed the API Key in BYOK Main configuration
  2026-11-05 [config] BYOK Main Model Updated
      Changed Model in BYOK Main from moonshotai.kimi-k2.5 to us.anthropic.claude-sonnet-4-5-20250929-v1:0
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Review Mode from balanced to heavy
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Security from enabled to disabled
  2026-11-05 [config] Configuration Updated
      Changed Review Mode from balanced to heavy
  2026-11-05 [config] Configuration Updated
      Changed Review Mode from heavy to balanced
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Security from disabled to enabled
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Review Mode from heavy to balanced
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Review Mode from balanced to heavy
  2026-11-05 [config] Directory Configuration Removed (/billing)
      Removed configuration for directory "/billing" in repository "poison_store"
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Config File Overrides Web Preferences from disabled to enabled
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Config File Overrides Web Preferences from enabled to disabled
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Pull Request Approval from disabled to enabled
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Pull Request Approval from enabled to disabled
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Review Mode from balanced to heavy
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Review Mode from heavy to balanced
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Review Mode from balanced to heavy
  2026-11-05 [config] Directory Configuration Removed (/billing)
      Removed configuration for directory "/billing" in repository "poison_store"
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Config File Overrides Web Preferences from disabled to enabled
  2026-11-05 [config] Configuration Updated (poison_store)
      Changed Config File Overrides Web Preferences from enabled to disabled
  2026-11-05 [config] Configuration Updated
      Changed Review Mode from balanced to heavy
  2026-11-05 [config] Configuration Updated
      Changed Review Mode from heavy to balanced
  2026-11-11 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Added
      Changed Provider in BYOK Main from amazon_bedrock to openai
      Changed Model in BYOK Main from us.anthropic.claude-sonnet-4-5-20250929-v1:0 to gpt-6.1-sol
      Changed Reasoning Effort in BYOK Main from not set to low
      Added the API Key in BYOK Main configuration
  2026-11-11 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from openai to anthropic
      Changed Model in BYOK Main from gpt-6.1-sol to claude-haiku-5-5
      Changed Reasoning Effort in BYOK Main from low to not set
      Updated the API Key in BYOK Main configuration
  2026-11-11 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from anthropic to open_router
      Changed Model in BYOK Main from claude-haiku-5-5 to xiaomi/mimo-v2.6-pro
      Updated the API Key in BYOK Main configuration
  2026-11-11 [config] BYOK Main Model Updated, BYOK Main API Key Updated
      Changed Model in BYOK Main from xiaomi/mimo-v2.6-pro to nvidia/nemotron-3.5-super-vl:free
      Updated the API Key in BYOK Main configuration
  2026-11-11 [config] BYOK Main Model Updated, BYOK Main API Key Updated
      Changed Model in BYOK Main from nvidia/nemotron-3.5-super-vl:free to openrouter/auto
      Updated the API Key in BYOK Main configuration
  2026-11-11 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Reasoning Effort Updated, BYOK Main Max Input Tokens Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from open_router to openai
      Changed Model in BYOK Main from openrouter/auto to gpt-6.1-sol
      Changed Reasoning Effort in BYOK Main from not set to low
      Changed Max Input Tokens in BYOK Main from not set to 300000
      Updated the API Key in BYOK Main configuration
  2026-11-13 [config] Configuration Updated (poison_store)
      Changed Pull Request Approval from disabled to enabled
  2026-11-13 [method] Implementation check v1 (decides from what each suggestion asked)
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Added
      Changed Provider in BYOK Main from amazon_bedrock to openai_compatible
      Changed Model in BYOK Main from us.anthropic.claude-sonnet-4-5-20250929-v1:0 to accounts/fireworks/models/deepseek-v4p1-flash
      Changed Base URL in BYOK Main from not set to https://api.fireworks.ai/inference/v1
      Changed Reasoning Effort in BYOK Main from not set to medium
      Added the API Key in BYOK Main configuration
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed code review configuration
      Bug Detection: from enabled to disabled
      Performance: from enabled to disabled
      Security: from enabled to disabled
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed code review configuration
      Bug Detection: from disabled to enabled
      Performance: from disabled to enabled
      Security: from disabled to enabled
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed code review configuration
      Bug Detection: from enabled to disabled
      Performance: from enabled to disabled
      Security: from enabled to disabled
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed code review configuration
      Bug Detection: from disabled to enabled
      Performance: from disabled to enabled
      Security: from disabled to enabled
  2026-11-14 [config] Kody Rule Created (poison_store)
      Created "QA 2335: no literal 0 for totals"
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from openai_compatible to openai
      Changed Model in BYOK Main from accounts/fireworks/models/deepseek-v4p1-flash to gpt-6-sol
      Changed Base URL in BYOK Main from https://api.fireworks.ai/inference/v1 to not set
      Changed Reasoning Effort in BYOK Main from medium to not set
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from openai to anthropic
      Changed Model in BYOK Main from gpt-6-sol to claude-sonnet-5-5
      Changed Reasoning Effort in BYOK Main from not set to medium
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from anthropic to open_router
      Changed Model in BYOK Main from claude-sonnet-5-5 to moonshotai/kimi-k2.7-code
      Changed Reasoning Effort in BYOK Main from medium to not set
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] Repository Configuration Created (kody-external-ref-sandbox-md)
      Created configuration for repository "kody-external-ref-sandbox-md"
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from open_router to openai_compatible
      Changed Model in BYOK Main from moonshotai/kimi-k2.7-code to accounts/fireworks/models/deepseek-v4p1-flash
      Changed Base URL in BYOK Main from not set to https://api.fireworks.ai/inference/v1
      Changed Reasoning Effort in BYOK Main from not set to medium
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] BYOK Main API Key Updated
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] BYOK Main API Key Updated
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Base URL Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from openai_compatible to openai
      Changed Base URL in BYOK Main from https://api.fireworks.ai/inference/v1 to https://<ngrok-tunnel>.ngrok-free.app/fw/v1
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] BYOK Main Provider Updated, BYOK Main Base URL Updated, BYOK Main API Key Updated
      Changed Provider in BYOK Main from openai to openai_compatible
      Changed Base URL in BYOK Main from https://<ngrok-tunnel>.ngrok-free.app/fw/v1 to https://api.fireworks.ai/inference/v1
      Updated the API Key in BYOK Main configuration
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed Pull Request Approval from disabled to enabled
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed Pull Request Approval from enabled to disabled
  2026-11-14 [config] Configuration Updated (poison_store)
      Changed Pull Request Approval from disabled to enabled
  2026-11-14 [config] Kody Rule Deleted (poison_store)
      Deleted "QA 2335: no literal 0 for totals"
  2026-11-14 [config] Kody Rule Created (poison_store)
      Created "QA 2521: no console.log"
  2026-11-14 [config] Kody Rule Edited (poison_store)
      Edited "QA 2521: no console.log or console.debug"
  2026-11-14 [config] Kody Rule Deleted (poison_store)
      Deleted "QA 2521: no console.log or console.debug"
  2026-11-19 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Added
      Changed Provider in BYOK Main from amazon_bedrock to openai_compatible
      Changed Model in BYOK Main from us.anthropic.claude-sonnet-4-5-20250929-v1:0 to accounts/fireworks/models/deepseek-v4p1-flash
      Changed Base URL in BYOK Main from not set to https://api.fireworks.ai/inference/v1
      Changed Reasoning Effort in BYOK Main from not set to medium
      Added the API Key in BYOK Main configuration
  2026-11-19 [config] BYOK Main Provider Updated, BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Added
      Changed Provider in BYOK Main from amazon_bedrock to openai_compatible
      Changed Model in BYOK Main from us.anthropic.claude-sonnet-4-5-20250929-v1:0 to accounts/fireworks/models/deepseek-v4p1-flash
      Changed Base URL in BYOK Main from not set to https://api.fireworks.ai/inference/v1
      Changed Reasoning Effort in BYOK Main from not set to medium
      Added the API Key in BYOK Main configuration
  2026-11-19 [config] Kody Rule Created (poison_store)
      Created "QA-2509 Ruby debugging and dynamic code hygiene"
  2026-11-19 [config] Kody Rule Created (poison_store)
      Created "QA-2509 No HACK markers"
  2026-11-19 [config] Kody Rule Created (poison_store)
      Created "QA-2589 Do not duplicate an existing repository helper"
  2026-11-19 [config] Kody Rule Edited (poison_store)
      Edited "QA-2589 Do not duplicate an existing repository helper"
  2026-11-20 [config] Kody Rule Created (poison_store)
      Created "Clarify Fraction vs Percentage Parameter Units"
  2026-11-20 [config] Kody Rule Created (poison_store)
      Created "QA-2428 compiler A: no puts"
  2026-11-20 [config] Kody Rule Created (poison_store)
      Created "QA-2428 compiler B: no binding.pry"
  2026-11-20 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2428 compiler A: no puts"
  2026-11-20 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2428 compiler B: no binding.pry"
  2026-11-21 [config] Kody Rule Created (poison_store)
      Created "QA-2622 live: no sleep calls"
  2026-11-21 [config] Kody Rule Created (poison_store)
      Created "QA-2622 deleted: no puts statements"
  2026-11-21 [config] Kody Rule Created (poison_store)
      Created "QA-2622 rejected: no rand calls"
  2026-11-21 [config] Kody Rule Created (poison_store)
      Created "QA-2622 locked: no global variables"
  2026-11-21 [config] Kody Rule Created (poison_store)
      Created "QA-2622 locked: no eval"
  2026-11-21 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2622 deleted: no puts statements"
  2026-11-21 [config] Kody Rule Edited (poison_store)
      Edited "QA-2622 rejected: no rand calls"
  2026-11-21 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2622 live: no sleep calls"
  2026-11-21 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2622 rejected: no rand calls"
  2026-11-21 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2622 locked: no global variables"
  2026-11-21 [config] Kody Rule Deleted (poison_store)
      Deleted "QA-2622 locked: no eval"
  2026-11-27 [config] BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Model in BYOK Main from accounts/fireworks/models/deepseek-v4p1-flash to opencode_go/deepseek-v4.1-flash
      Changed Base URL in BYOK Main from https://api.fireworks.ai/inference/v1 to https://<litellm-host>/v1
      Changed Reasoning Effort in BYOK Main from medium to low
      Updated the API Key in BYOK Main configuration
  2026-11-27 [config] BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Model in BYOK Main from opencode_go/deepseek-v4.1-flash to accounts/fireworks/models/deepseek-v4p1-flash
      Changed Base URL in BYOK Main from https://<litellm-host>/v1 to https://api.fireworks.ai/inference/v1
      Changed Reasoning Effort in BYOK Main from low to medium
      Updated the API Key in BYOK Main configuration
  2026-11-27 [config] BYOK Main Model Updated, BYOK Main Base URL Updated, BYOK Main Reasoning Effort Updated, BYOK Main API Key Updated
      Changed Model in BYOK Main from accounts/fireworks/models/deepseek-v4p1-flash to opencode_go/deepseek-v4.1-flash
      Changed Base URL in BYOK Main from https://api.fireworks.ai/inference/v1 to https://<litellm-host>/v1
      Changed Reasoning Effort in BYOK Main from medium to low
      Updated the API Key in BYOK Main configuration
Tables: repositories 1 rows, Kody Rules 8 rows. Use --json for every series.

```

## Unreleased `--json` vs raw API (same window, same account), deep equality
```
{
 "implementationRateByCustomAgent": true,
 "timelineMarkers": true,
 "implementationRateWeekly": true,
 "implementationRateByCategory": true
}
errors: {} hidden: []
```