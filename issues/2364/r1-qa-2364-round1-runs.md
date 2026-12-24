# kodus-ai #2364, pre-merge QA round 1 on the Runo VM (PR #3211 head bb73977)

Every review ran on the VM through the GitHub webhook, worker and publishing, with BYOK on one OpenAI-compatible credential pointed at a local mock that answers 429 (or a cut-short reply) to chosen Heavy lenses and forwards everything else to the real model. The mock tells lenses apart by their assignment sentence, batches by "The diff above is batch N of M", and models by the request's model field. Its 429 body carries a marker (`QA-MOCK-429`); no PR comment or review warning contains it.

## S1 (DoD 1)

- Setup: PR 1, automatic Heavy review on open; 429 to text-that-ships, data-exposure, test-does-not-verify.
- Execution `e5d3778b-f2ef-4b43-9182-10041a41cfed`: status `success`, reviewMode `heavy`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/deepseek-v4.1-flash`, lensesFailed ['text-that-ships', 'test-does-not-verify', 'data-exposure'], lensesRan 6.
  - detail: "openai_compatible:opencode_go/deepseek-v4.1-flash: 3 of 9 specialist lenses failed, so their findings are missing. Failed: text-that-ships, test-does-not-verify, data-exposure."
- Stage `AgentReview::generalist` (success): Generalist Agent — 18 findings in 244s
- Stage `AgentReview::specialists` (partial_error): Specialist Agents — 6 of 9 ran · 12 findings
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8037746274): "Heavy review: 3 of 9 specialist lenses failed, so their findings are missing."

## S4 (DoD 4)

- Setup: PR 1, `@kody review --heavy --force`; every lens answered.
- Execution `31e50746-d1cf-4e26-aa3a-bfecd37c74ef`: status `success`, reviewMode `heavy`.
- No `HEAVY_LENSES_FAILED` in `dataExecution.reviewWarnings` (kinds: BAD_FIX_DOWNGRADED).
- Stage `AgentReview::specialists` (success): Specialist Agents — 9 ran · 1 finding
- Stage `AgentReview::generalist` (success): Generalist Agent — 6 findings in 212s
- Stage `Kody Review Finished` (success): Code review completed successfully
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8037998640): no specialist-lens line.

## S2 (DoD 2)

- Setup: PR 1, `@kody review --heavy --force`; 429 to every lens.
- Execution `c215e681-6d6a-4dff-a0ab-ffaa172ea721`: status `success`, reviewMode `heavy`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/deepseek-v4.1-flash`, lensesFailed ['says-one-thing-does-another', 'text-that-ships', 'invalid-state-and-concurrency', 'value-boundary-and-position', 'secret-and-identity', 'contract-not-followed', 'test-does-not-verify', 'data-exposure', 'changed-files-disagree'], lensesRan 0.
  - detail: "openai_compatible:opencode_go/deepseek-v4.1-flash: all 9 specialist lenses failed; the findings come from the generalist alone. Failed: says-one-thing-does-another, text-that-ships, invalid-state-and-concurrency, value-boundary-and-position, secret-and-identity, contract-not-followed, test-does-not-verify, data-exposure, changed-files-disagree."
- Stage `AgentReview::generalist` (success): Generalist Agent — 2 findings in 80s
- Stage `AgentReview::specialists` (error): Specialist Agents — 0 of 9 ran · 0 findings
- Stage `Kody Review Finished` (success): Code review completed successfully
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8038181919): "Heavy review: all 9 specialist lenses failed; the findings come from the generalist alone."

## S3 (DoD 3)

- Setup: PR 1, `@kody review --heavy --force`; 429 to contract-not-followed, changed-files-disagree cut short (finish_reason length).
- Execution `cf1b402f-0534-406b-8717-4894d950eec7`: status `success`, reviewMode `heavy`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/deepseek-v4.1-flash`, lensesFailed ['contract-not-followed'], lensesRan 8.
  - detail: "openai_compatible:opencode_go/deepseek-v4.1-flash: 1 of 9 specialist lenses failed, so their findings are missing. Failed: contract-not-followed."
- Stage `AgentReview::specialists` (partial_error): Specialist Agents — 7 of 9 ran · 0 findings
- Stage `AgentReview::generalist` (success): Generalist Agent — 2 findings in 140s
- Stage `Kody Review Finished` (success): Code review completed successfully
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8038306923): "Heavy review: 1 of 9 specialist lenses failed, so their findings are missing."

## S5a (DoD 5a)

- Setup: PR 2 (3 batches, model maxInputTokens 64000), automatic review; 429 to value-boundary-and-position in batch 1 only.
- Execution `2cb337ee-44e8-44c4-a921-cd5f6c643b48`: status `success`, reviewMode `heavy`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/deepseek-v4.1-flash`, lensesFailed ['value-boundary-and-position'], lensesRan 9.
  - detail: "openai_compatible:opencode_go/deepseek-v4.1-flash: 1 of 9 specialist lenses failed on part of the PR, so their findings there are missing. Failed: value-boundary-and-position."
- Stage `AgentReview::generalist` (in_progress): Generalist Agent — batch 2/3 — starting (1 files)
- Stage `AgentReview::specialists` (partial_error): Specialist Agents — 8 of 9 ran · 7 findings
- Stage `AgentReview::generalist` (in_progress): Generalist Agent — batch 2/3 — 3 findings in 158s
- Stage `AgentReview::generalist` (in_progress): Generalist Agent — batch 3/3 — 0 findings in 28s
- Stage `Kody Review Finished` (success): Code review completed successfully
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/2#issuecomment-8038463264): "Heavy review: 1 of 9 specialist lenses failed on part of the PR, so their findings there are missing."

## S5b (DoD 5b)

- Setup: PR 2, `@kody review --heavy --force`; 429 to every lens in batch 1 only.
- Execution `7277d44a-6c2e-4959-8cbf-4fa60e43c74d`: status `success`, reviewMode `heavy`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/deepseek-v4.1-flash`, lensesFailed ['says-one-thing-does-another', 'text-that-ships', 'invalid-state-and-concurrency', 'value-boundary-and-position', 'secret-and-identity', 'contract-not-followed', 'test-does-not-verify', 'data-exposure', 'changed-files-disagree'], lensesRan 9.
  - detail: "openai_compatible:opencode_go/deepseek-v4.1-flash: 9 of 9 specialist lenses failed on part of the PR, so their findings there are missing. Failed: says-one-thing-does-another, text-that-ships, invalid-state-and-concurrency, value-boundary-and-position, secret-and-identity, contract-not-followed, test-does-not-verify, data-exposure, changed-files-disagree."
- Stage `AgentReview::generalist` (success): Generalist Agent — 1 findings in 173s
- Stage `AgentReview::specialists` (error): Specialist Agents — 0 of 9 ran · 1 finding
- Stage `AgentReview::generalist` (in_progress): Generalist Agent — batch 2/3 — 0 findings in 99s
- Stage `AgentReview::generalist` (success): Generalist Agent — 1 findings in 488s
- Stage `Kody Review Finished` (success): Code review completed successfully
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/2#issuecomment-8038669773): "Heavy review: 9 of 9 specialist lenses failed on part of the PR, so their findings there are missing."

## S6 run 1 (DoD 6)

- Setup: PR 1, `@kody review --ultra --force` on deepseek-v4.1-flash, glm-5.3-flash, cmd-deepseek-v4.1-flash; 429 to every lens of glm only (third model refused by the proxy, see below).
- Execution `df128290-25b5-41fd-9ca2-3b01cb20e232`: status `partial_error`, reviewMode `ultra`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/glm-5.3-flash`, lensesFailed ['says-one-thing-does-another', 'text-that-ships', 'invalid-state-and-concurrency', 'value-boundary-and-position', 'secret-and-identity', 'contract-not-followed', 'test-does-not-verify', 'data-exposure', 'changed-files-disagree'], lensesRan 0.
  - detail: "openai_compatible:opencode_go/glm-5.3-flash: all 9 specialist lenses failed; the findings come from the generalist alone. Failed: says-one-thing-does-another, text-that-ships, invalid-state-and-concurrency, value-boundary-and-position, secret-and-identity, contract-not-followed, test-does-not-verify, data-exposure, changed-files-disagree."
- Stage `AgentReview::generalist::ultra-1` (success): Generalist Agent — 0 findings in 163s · openai_compatible:opencode_go/deepseek-v4.1-flash
- Stage `AgentReview::specialists::ultra-1` (success): Specialist Agents — 9 ran · 0 findings · openai_compatible:opencode_go/deepseek-v4.1-flash
- Stage `AgentReview::generalist::ultra-2` (success): Generalist Agent — 0 findings in 27s · openai_compatible:opencode_go/glm-5.3-flash
- Stage `AgentReview::generalist::ultra-3` (error): Generalist Agent — failed in 4s — The provider (openai_compatible) refused the request for this model: litellm.BadRequestError: Unmapped LLM provider for this endpoint. You passed model=deepseek/deepseek-v4.1-flash, cust
- Stage `AgentReview::specialists::ultra-2` (error): Specialist Agents — 0 of 9 ran · 0 findings · openai_compatible:opencode_go/glm-5.3-flash
- Stage `AgentReview::specialists::ultra-3` (skipped): Specialist Agents — stopped because the Generalist Agent failed · openai_compatible:cmd-deepseek-v4.1-flash
- Stage `Kody Review Finished` (partial_error): Code review completed with issues: Ultra review did not run as configured (openai_compatible:cmd-deepseek-v4.1-flash: The provider (openai_compatible) refused the request for this model: litellm.…
- Kody's final comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8038968146): "Ultra review: on openai_compatible:opencode_go/glm-5.3-flash, all 9 specialist lenses failed; that model's findings come from its generalist alone." (once). The separate "Ultra review did not run as configured" comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8039049760) names the third model's provider refusal and has no specialist-lens line. This run was repeated as run 2 with a third model the proxy accepts.

## S6 run 2 (DoD 6)

- Setup: PR 1, `@kody review --ultra --force` on deepseek-v4.1-flash, glm-5.3-flash, a third model name served by deepseek-v4.1-flash; 429 to every lens of glm only.
- Execution `159dc76d-fd80-4e7f-8200-b2d98ee1fb8b`: status `success`, reviewMode `ultra`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/glm-5.3-flash`, lensesFailed ['says-one-thing-does-another', 'text-that-ships', 'invalid-state-and-concurrency', 'value-boundary-and-position', 'secret-and-identity', 'contract-not-followed', 'test-does-not-verify', 'data-exposure', 'changed-files-disagree'], lensesRan 0.
  - detail: "openai_compatible:opencode_go/glm-5.3-flash: all 9 specialist lenses failed; the findings come from the generalist alone. Failed: says-one-thing-does-another, text-that-ships, invalid-state-and-concurrency, value-boundary-and-position, secret-and-identity, contract-not-followed, test-does-not-verify, data-exposure, changed-files-disagree."
- Stage `AgentReview::generalist::ultra-3` (success): Generalist Agent — 0 findings in 142s · openai_compatible:qa-alias/deepseek-v4.1-flash-b
- Stage `AgentReview::generalist::ultra-2` (success): Generalist Agent — 0 findings in 27s · openai_compatible:opencode_go/glm-5.3-flash
- Stage `AgentReview::generalist::ultra-1` (success): Generalist Agent — 0 findings in 158s · openai_compatible:opencode_go/deepseek-v4.1-flash
- Stage `AgentReview::specialists::ultra-1` (success): Specialist Agents — 9 ran · 0 findings · openai_compatible:opencode_go/deepseek-v4.1-flash
- Stage `AgentReview::specialists::ultra-2` (error): Specialist Agents — 0 of 9 ran · 0 findings · openai_compatible:opencode_go/glm-5.3-flash
- Stage `AgentReview::specialists::ultra-3` (success): Specialist Agents — 9 ran · 0 findings · openai_compatible:qa-alias/deepseek-v4.1-flash-b
- Stage `Kody Review Finished` (success): Code review completed successfully
- Ultra record: outcome `success`, runs `openai_compatible:opencode_go/deepseek-v4.1-flash` completed, `openai_compatible:opencode_go/glm-5.3-flash` completed, `openai_compatible:qa-alias/deepseek-v4.1-flash-b` completed.
- Kody's latest top-level comment (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/1#issuecomment-8039101013): "Ultra review: on openai_compatible:opencode_go/glm-5.3-flash, all 9 specialist lenses failed; that model's findings come from its generalist alone."

## S7 (DoD 7)

- Setup: PR 3, final comment (endReviewMessage) OFF, automatic review; S1 rules.
- Execution `3d3ca1ef-eafe-433b-8c8d-cbb0c8b4d7bb`: status `success`, reviewMode `heavy`.
- `HEAVY_LENSES_FAILED`: modelName `openai_compatible:opencode_go/deepseek-v4.1-flash`, lensesFailed ['text-that-ships', 'test-does-not-verify', 'data-exposure'], lensesRan 6.
  - detail: "openai_compatible:opencode_go/deepseek-v4.1-flash: 3 of 9 specialist lenses failed, so their findings are missing. Failed: text-that-ships, test-does-not-verify, data-exposure."
- Stage `AgentReview::generalist` (success): Generalist Agent — 18 findings in 255s
- Stage `AgentReview::specialists` (partial_error): Specialist Agents — 6 of 9 ran · 12 findings
- Stage `Kody Review Finished` (success): Code review completed successfully
- PR 3 has one top-level comment from Kody, the PR summary with "Code Review Started" (https://github.com/kodus-qa/qa-2364-heavy-lenses/pull/3#issuecomment-8039250172), and no final comment; no comment on PR 3 contains a specialist-lens line. 17 line comments were posted.

## S8 (DoD 8)

- `kodus --format json -o cli-result.json review --heavy` (CLI built from apps/cli at the PR head, team CLI key, API on the VM), S1 rules on the mock, working-tree change of S1.
- Terminal (spinner output):

```
- Checking authentication...
✔ Review complete!
⚠ Heavy review: 3 of 9 specialist lenses failed, so their findings are missing.

Output saved to /tmp/qa2364/cli-result.json
exit 0
```

- JSON `notices`: ["Heavy review: 3 of 9 specialist lenses failed, so their findings are missing."]; Found 29 issues in 5 files.

## S9 (DoD 9)

- The VM api runs in cloud mode, where the doctor listener is off. For this check only, the generated build-time flag (`libs/ee/configs/environment/environment.ts`, gitignored) was set to `API_CLOUD_MODE: false`, kodus_api restarted, and the doctor client the installer runs (`node scripts/doctor/doctor-client.mjs`) was run inside kodus_api. The flag was restored afterwards.
- `--format text`:

```
Reviews: RUNNING, DEGRADED
! 1   ? 1   i 10   ✔ 21   (Kodus local)

! 8 of 10 reviews ran Heavy mode with some specialist lenses failing. [qa-2364-runo-github-OWHDZRZRmGP8ozSm/qa-2364-runo-github - team]
    Impact: The findings of the failed lenses are missing from those reviews.
    Fix: Check the BYOK provider's rate limit and concurrency (user menu > BYOK); the review timeline names the failed lenses.
? Could not tell which Kodus version this is (local).
    Fix: Compare RELEASE_VERSION with https://github.com/kodustech/kodus-ai/releases.
i The web app is not running in self-hosted mode.
    Impact: Settings pages behave as in Kodus Cloud: some self-hosted options are hidden and the update banner is off. Reviews are not affected.
    Fix: Set WEB_NODE_ENV=self-hosted (now "development") and restart the web service.
i Duplicate suggestions are compared by the review model, not by embeddings.
    Impact: Each likely duplicate costs one extra call to the review model.
    Fix: Optional: set API_OPEN_AI_API_KEY (used for embeddings).
i Running the Community Edition (no license key).
    Impact: Only the first 10 Kody Rules are applied during reviews, custom agents do not run, and analytics, SSO and seat management are off.
    Fix: Optional: set KODUS_LICENSE_KEY.
i 2 of 10 reviews left tests, docs and styles out to fit the pull request. [qa-2364-runo-github-OWHDZRZRmGP8ozSm/qa-2364-runo-github - team]
    Impact: Findings in those files were not looked for.
    Fix: Expected on very large pull requests: split them, or use a model with a larger context window.
i 1 of 10 reviews dropped findings that named a file outside the pull request. [qa-2364-runo-github-OWHDZRZRmGP8ozSm/qa-2364-runo-github - team]
    Impact: Those findings never reached the pull request.
    Fix: Not a setting: report it to Kodus with the pull request numbers.
i 1 of 10 reviews finished with issues: a step around the review failed. [qa-2364-runo-github-OWHDZRZRmGP8ozSm/qa-2364-runo-github - team]
    Impact: Part of those reviews may be missing, for example the summary or the pull-request-level comments.
    Fix: Open the review timeline of those pull requests in the dashboard to see which step failed.
i 1 of 10 reviews had an agent stop before it finished (time or step limit, or an error). [qa-2364-runo-github-OWHDZRZRmGP8ozSm/qa-2364-runo-github - team]
    Impact: Part of those pull requests was not reviewed.
    Fix: Check the review timeline of those pull requests in the dashboard; a slow model or a very large pull request causes it.
i 4 of 10 reviews posted a finding without its code fix, because the fix was unusable. [qa-2364-runo-github-OWHDZRZRmGP8ozSm/qa-2364-runo-github - team]
    Impact: Those findings came as plain comments.
    Fix: Nothing to configure; a stronger review model produces fewer of them.
i Last 7 days: 45 finding(s) posted, 128 held back by design (severity filter, verification, outside the diff, limit per pull request), 0 implemented. [qa-2364-runo-github-OWHDZRZRmGP8ozSm]
i Kody's comments whose reactions were synced in the last 7 days have 0 👍 and 0 👎 in total. [qa-2364-runo-github-OWHDZRZRmGP8ozSm]
✔ 21 check(s) passed (--verbose to list them).

✘ reviews do not run   ! reviews run degraded   ? could not verify   i optional feature off   - skipped by your settings
```

- No `reviews.other_losses` row in either format.

## Worker log excerpt

```
INFO [2026-12-24 15:23:53.165 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
WARN [2026-12-24 15:24:22.144 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 15:24:22.146 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 15:24:22.146 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
INFO [2026-12-24 15:27:56.977 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 30 suggestions, 0 failures, 0 incomplete in 243813ms
INFO [2026-12-24 15:27:56.982 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: HEAVY_LENSES_FAILED
INFO [2026-12-24 15:33:16.261 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
INFO [2026-12-24 15:36:48.487 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 7 suggestions, 0 failures, 0 incomplete in 212226ms
INFO [2026-12-24 15:40:01.770 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
WARN [2026-12-24 15:40:17.855 +0000]: SYS:[finder] warn - finder - Heavy lens lens-says-one-thing-does-another failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.856 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.856 +0000]: SYS:[finder] warn - finder - Heavy lens lens-invalid-state-and-concurrency failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.856 +0000]: SYS:[finder] warn - finder - Heavy lens lens-value-boundary-and-position failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.857 +0000]: SYS:[finder] warn - finder - Heavy lens lens-secret-and-identity failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.857 +0000]: SYS:[finder] warn - finder - Heavy lens lens-contract-not-followed failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.860 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.861 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
WARN [2026-12-24 15:40:17.861 +0000]: SYS:[finder] warn - finder - Heavy lens lens-changed-files-disagree failed; the review goes on without its findings
INFO [2026-12-24 15:41:22.102 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 2 suggestions, 0 failures, 0 incomplete in 80332ms
INFO [2026-12-24 15:41:22.103 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: HEAVY_LENSES_FAILED
INFO [2026-12-24 15:45:09.043 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
WARN [2026-12-24 15:45:44.266 +0000]: SYS:[finder] warn - finder - Heavy lens lens-contract-not-followed failed; the review goes on without its findings
INFO [2026-12-24 15:47:29.455 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 2 suggestions, 0 failures, 0 incomplete in 140412ms
INFO [2026-12-24 15:47:29.457 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: HEAVY_LENSES_FAILED
INFO [2026-12-24 15:50:54.031 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#2: generalist
INFO [2026-12-24 15:50:54.131 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent PR#2: reviewing 3 files in 3 batch(es)
INFO [2026-12-24 15:50:54.131 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 1/3 starting: 1 files
WARN [2026-12-24 15:51:19.102 +0000]: SYS:[finder] warn - finder - Heavy lens lens-value-boundary-and-position failed; the review goes on without its findings
INFO [2026-12-24 15:52:21.140 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 1/3 completed: 5 findings
INFO [2026-12-24 15:52:21.141 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 2/3 starting: 1 files
INFO [2026-12-24 15:54:59.267 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 2/3 completed: 7 findings
INFO [2026-12-24 15:54:59.267 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 3/3 starting: 1 files
INFO [2026-12-24 15:55:27.602 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 3/3 completed: 0 findings
INFO [2026-12-24 15:55:27.603 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#2: 12 suggestions, 0 failures, 0 incomplete in 273572ms
INFO [2026-12-24 15:55:27.604 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: LOW_SIGNAL_FILES_DROPPED, HEAVY_LENSES_FAILED
INFO [2026-12-24 15:58:32.628 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#2: generalist
INFO [2026-12-24 15:58:32.650 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent PR#2: reviewing 3 files in 3 batch(es)
INFO [2026-12-24 15:58:32.653 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 1/3 starting: 1 files
WARN [2026-12-24 15:58:48.365 +0000]: SYS:[finder] warn - finder - Heavy lens lens-says-one-thing-does-another failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.366 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.367 +0000]: SYS:[finder] warn - finder - Heavy lens lens-invalid-state-and-concurrency failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.368 +0000]: SYS:[finder] warn - finder - Heavy lens lens-value-boundary-and-position failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.368 +0000]: SYS:[finder] warn - finder - Heavy lens lens-secret-and-identity failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.369 +0000]: SYS:[finder] warn - finder - Heavy lens lens-contract-not-followed failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.369 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.370 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
WARN [2026-12-24 15:58:48.371 +0000]: SYS:[finder] warn - finder - Heavy lens lens-changed-files-disagree failed; the review goes on without its findings
INFO [2026-12-24 16:01:25.535 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 1/3 completed: 1 findings
INFO [2026-12-24 16:01:25.536 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 2/3 starting: 1 files
INFO [2026-12-24 16:03:04.731 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 2/3 completed: 1 findings
INFO [2026-12-24 16:03:04.731 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 3/3 starting: 1 files
INFO [2026-12-24 16:06:40.319 +0000]: SYS:[CodeReviewAgent] info - kodus-generalist-review-agent - [AGENT] kodus-generalist-review-agent batch 3/3 completed: 0 findings
INFO [2026-12-24 16:06:40.322 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#2: 2 suggestions, 0 failures, 0 incomplete in 487695ms
INFO [2026-12-24 16:06:40.324 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: LOW_SIGNAL_FILES_DROPPED, SUGGESTIONS_DROPPED_PATH_MISMATCH, HEAVY_LENSES_FAILED
INFO [2026-12-24 16:09:20.682 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: reviewing on openai_compatible:opencode_go/deepseek-v4.1-flash, openai_compatible:opencode_go/glm-5.3-flash, openai_compatible:cmd-deepseek-v4.1-flash; fallback none; me
INFO [2026-12-24 16:09:29.287 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
INFO [2026-12-24 16:09:29.453 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
INFO [2026-12-24 16:09:29.535 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
WARN [2026-12-24 16:09:33.433 +0000]: SYS:[finder] warn - finder - Heavy lens lens-says-one-thing-does-another failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.434 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.434 +0000]: SYS:[finder] warn - finder - Heavy lens lens-invalid-state-and-concurrency failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.435 +0000]: SYS:[finder] warn - finder - Heavy lens lens-value-boundary-and-position failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.436 +0000]: SYS:[finder] warn - finder - Heavy lens lens-secret-and-identity failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.437 +0000]: SYS:[finder] warn - finder - Heavy lens lens-contract-not-followed failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.437 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.438 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
WARN [2026-12-24 16:09:33.439 +0000]: SYS:[finder] warn - finder - Heavy lens lens-changed-files-disagree failed; the review goes on without its findings
INFO [2026-12-24 16:09:33.445 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 1 failures, 0 incomplete in 3910ms
INFO [2026-12-24 16:09:33.451 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: openai_compatible:cmd-deepseek-v4.1-flash failed with 0 findings
WARN [2026-12-24 16:09:45.124 +0000]: SYS:[finder] warn - finder - Heavy lens lens-says-one-thing-does-another failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.125 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.125 +0000]: SYS:[finder] warn - finder - Heavy lens lens-invalid-state-and-concurrency failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.126 +0000]: SYS:[finder] warn - finder - Heavy lens lens-value-boundary-and-position failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.126 +0000]: SYS:[finder] warn - finder - Heavy lens lens-secret-and-identity failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.127 +0000]: SYS:[finder] warn - finder - Heavy lens lens-contract-not-followed failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.127 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.128 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
WARN [2026-12-24 16:09:45.128 +0000]: SYS:[finder] warn - finder - Heavy lens lens-changed-files-disagree failed; the review goes on without its findings
INFO [2026-12-24 16:09:56.672 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 0 failures, 0 incomplete in 27219ms
INFO [2026-12-24 16:09:56.673 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: HEAVY_LENSES_FAILED
INFO [2026-12-24 16:09:56.675 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: openai_compatible:opencode_go/glm-5.3-flash completed with 0 findings
INFO [2026-12-24 16:12:12.319 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 0 failures, 0 incomplete in 163032ms
INFO [2026-12-24 16:12:12.325 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: openai_compatible:opencode_go/deepseek-v4.1-flash completed with 0 findings
INFO [2026-12-24 16:12:12.356 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: degraded; 2 runs completed; merge success (0 → 0)
INFO [2026-12-24 16:14:09.027 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: reviewing on openai_compatible:opencode_go/deepseek-v4.1-flash, openai_compatible:opencode_go/glm-5.3-flash, openai_compatible:qa-alias/deepseek-v4.1-flash-b; fallback n
INFO [2026-12-24 16:14:25.907 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
INFO [2026-12-24 16:14:25.998 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
INFO [2026-12-24 16:14:26.088 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#1: generalist
WARN [2026-12-24 16:14:41.794 +0000]: SYS:[finder] warn - finder - Heavy lens lens-says-one-thing-does-another failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.795 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.796 +0000]: SYS:[finder] warn - finder - Heavy lens lens-invalid-state-and-concurrency failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.798 +0000]: SYS:[finder] warn - finder - Heavy lens lens-value-boundary-and-position failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.800 +0000]: SYS:[finder] warn - finder - Heavy lens lens-secret-and-identity failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.801 +0000]: SYS:[finder] warn - finder - Heavy lens lens-contract-not-followed failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.803 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.804 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
WARN [2026-12-24 16:14:41.806 +0000]: SYS:[finder] warn - finder - Heavy lens lens-changed-files-disagree failed; the review goes on without its findings
INFO [2026-12-24 16:14:53.579 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 0 failures, 0 incomplete in 27491ms
INFO [2026-12-24 16:14:53.580 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: HEAVY_LENSES_FAILED
INFO [2026-12-24 16:14:53.583 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: openai_compatible:opencode_go/glm-5.3-flash completed with 0 findings
INFO [2026-12-24 16:16:48.125 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 0 failures, 0 incomplete in 142218ms
INFO [2026-12-24 16:16:48.128 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: openai_compatible:qa-alias/deepseek-v4.1-flash-b completed with 0 findings
INFO [2026-12-24 16:17:03.802 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#1: 0 suggestions, 0 failures, 0 incomplete in 157804ms
INFO [2026-12-24 16:17:03.806 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: openai_compatible:opencode_go/deepseek-v4.1-flash completed with 0 findings
INFO [2026-12-24 16:17:03.852 +0000]: SYS:[UltraReview] info - UltraReview - [ULTRA] PR#1: success; 3 runs completed; merge success (0 → 0)
INFO [2026-12-24 16:19:55.597 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#3: generalist
WARN [2026-12-24 16:20:24.981 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 16:20:24.982 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 16:20:24.982 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
INFO [2026-12-24 16:24:11.046 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#3: 30 suggestions, 0 failures, 0 incomplete in 255449ms
INFO [2026-12-24 16:24:11.047 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: HEAVY_LENSES_FAILED
INFO [2026-12-24 16:28:31.471 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Dispatching 1 agents in parallel for PR#0: generalist
WARN [2026-12-24 16:31:40.059 +0000]: SYS:[finder] warn - finder - Heavy lens lens-text-that-ships failed; the review goes on without its findings
WARN [2026-12-24 16:31:40.061 +0000]: SYS:[finder] warn - finder - Heavy lens lens-test-does-not-verify failed; the review goes on without its findings
WARN [2026-12-24 16:31:40.062 +0000]: SYS:[finder] warn - finder - Heavy lens lens-data-exposure failed; the review goes on without its findings
INFO [2026-12-24 16:34:39.314 +0000]: SYS:[ReviewOrchestratorService] info - ReviewOrchestratorService - [AGENT] Orchestrator completed for PR#0: 29 suggestions, 0 failures, 0 incomplete in 367842ms
INFO [2026-12-24 16:34:39.314 +0000]: SYS:[AgentReviewStage] info - AgentReviewStage - [AGENT] Review fidelity warnings: SANDBOX_UNAVAILABLE, HEAVY_LENSES_FAILED
INFO [2026-12-24 16:34:39.928 +0000]: SYS:[ExecuteCliReviewUseCase] info - ExecuteCliReviewUseCase - CLI review completed successfully
```
