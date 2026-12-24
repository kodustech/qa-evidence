# Lens mock requests by scenario (#2364 QA round 1)

The mock stands in for the BYOK OpenAI-compatible endpoint. `429` = refused with a rate-limit error, `length` = a 200 reply cut short (`finish_reason: length`), `proxy` = forwarded to the real model.

| scenario | model | lens | batch | action | requests |
|---|---|---|---|---|---|
| setup | - | (generalist and other calls) | - | proxy | 2 |
| setup | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 2 |
| selftest | x | data-exposure | - | 429 | 1 |
| selftest | x | text-that-ships | - | length | 1 |
| S1 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | 429 | 4 |
| S1 | opencode_go/deepseek-v4.1-flash | data-exposure | - | 429 | 4 |
| S1 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | 429 | 4 |
| S1 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | proxy | 3 |
| S1 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 199 |
| S1 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S1 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | proxy | 3 |
| S1 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S1 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S1 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | data-exposure | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 96 |
| S4 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S4 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S2 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | data-exposure | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | 429 | 4 |
| S2 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 23 |
| S3 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | 429 | 4 |
| S3 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | length | 1 |
| S3 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S3 | opencode_go/deepseek-v4.1-flash | data-exposure | - | proxy | 3 |
| S3 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 69 |
| S3 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | proxy | 3 |
| S3 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | proxy | 3 |
| S3 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S3 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S3 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | 1 | 429 | 4 |
| S5a | opencode_go/deepseek-v4.1-flash | changed-files-disagree | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 119 |
| S5a | opencode_go/deepseek-v4.1-flash | data-exposure | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | test-does-not-verify | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | contract-not-followed | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | secret-and-identity | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | text-that-ships | 1 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | data-exposure | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | changed-files-disagree | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | test-does-not-verify | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | contract-not-followed | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | secret-and-identity | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | text-that-ships | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | 2 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | data-exposure | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | contract-not-followed | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | text-that-ships | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | secret-and-identity | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | changed-files-disagree | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | 3 | proxy | 3 |
| S5a | opencode_go/deepseek-v4.1-flash | test-does-not-verify | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | test-does-not-verify | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | text-that-ships | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | secret-and-identity | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | changed-files-disagree | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | contract-not-followed | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | data-exposure | 1 | 429 | 4 |
| S5b | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 97 |
| S5b | opencode_go/deepseek-v4.1-flash | changed-files-disagree | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | data-exposure | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | test-does-not-verify | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | contract-not-followed | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | secret-and-identity | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | text-that-ships | 2 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | data-exposure | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | secret-and-identity | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | test-does-not-verify | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | changed-files-disagree | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | contract-not-followed | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | text-that-ships | 3 | proxy | 3 |
| S5b | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | 3 | proxy | 3 |
| S5b | - | (generalist and other calls) | - | proxy | 1 |
| S6 | opencode_go/glm-5.3-flash | changed-files-disagree | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | invalid-state-and-concurrency | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | value-boundary-and-position | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | test-does-not-verify | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | contract-not-followed | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | says-one-thing-does-another | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | data-exposure | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | text-that-ships | - | 429 | 4 |
| S6 | opencode_go/glm-5.3-flash | secret-and-identity | - | 429 | 4 |
| S6 | cmd-deepseek-v4.1-flash | secret-and-identity | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | test-does-not-verify | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | contract-not-followed | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | changed-files-disagree | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | data-exposure | - | proxy | 1 |
| S6 | cmd-deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 2 |
| S6 | cmd-deepseek-v4.1-flash | text-that-ships | - | proxy | 1 |
| S6 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 68 |
| S6 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | data-exposure | - | proxy | 3 |
| S6 | opencode_go/glm-5.3-flash | (generalist and other calls) | - | proxy | 4 |
| S6 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | proxy | 3 |
| S6 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S6b | opencode_go/glm-5.3-flash | says-one-thing-does-another | - | 429 | 4 |
| S6b | opencode_go/glm-5.3-flash | invalid-state-and-concurrency | - | 429 | 4 |
| S6b | opencode_go/glm-5.3-flash | text-that-ships | - | 429 | 4 |
| S6b | opencode_go/glm-5.3-flash | test-does-not-verify | - | 429 | 4 |
| S6b | opencode_go/glm-5.3-flash | value-boundary-and-position | - | 429 | 4 |
| S6b | opencode_go/glm-5.3-flash | contract-not-followed | - | 429 | 3 |
| S6b | opencode_go/glm-5.3-flash | changed-files-disagree | - | 429 | 3 |
| S6b | opencode_go/glm-5.3-flash | data-exposure | - | 429 | 3 |
| S6b | opencode_go/glm-5.3-flash | secret-and-identity | - | 429 | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | contract-not-followed | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S6b | opencode_go/glm-5.3-flash | (generalist and other calls) | - | proxy | 4 |
| S6b | qa-alias/deepseek-v4.1-flash-b | data-exposure | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | data-exposure | - | proxy | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | (generalist and other calls) | - | proxy | 70 |
| S6b | qa-alias/deepseek-v4.1-flash-b | secret-and-identity | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 66 |
| S6b | qa-alias/deepseek-v4.1-flash-b | test-does-not-verify | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | proxy | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | value-boundary-and-position | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | text-that-ships | - | proxy | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | changed-files-disagree | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | proxy | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | text-that-ships | - | proxy | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | says-one-thing-does-another | - | proxy | 3 |
| S6b | qa-alias/deepseek-v4.1-flash-b | invalid-state-and-concurrency | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S6b | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S7 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | 429 | 4 |
| S7 | opencode_go/deepseek-v4.1-flash | data-exposure | - | 429 | 4 |
| S7 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | 429 | 4 |
| S7 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | proxy | 3 |
| S7 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S7 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 197 |
| S7 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S7 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | proxy | 3 |
| S7 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S7 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S8 | opencode_go/deepseek-v4.1-flash | text-that-ships | - | 429 | 4 |
| S8 | opencode_go/deepseek-v4.1-flash | test-does-not-verify | - | 429 | 4 |
| S8 | opencode_go/deepseek-v4.1-flash | data-exposure | - | 429 | 4 |
| S8 | opencode_go/deepseek-v4.1-flash | secret-and-identity | - | proxy | 3 |
| S8 | opencode_go/deepseek-v4.1-flash | says-one-thing-does-another | - | proxy | 3 |
| S8 | opencode_go/deepseek-v4.1-flash | value-boundary-and-position | - | proxy | 3 |
| S8 | opencode_go/deepseek-v4.1-flash | invalid-state-and-concurrency | - | proxy | 3 |
| S8 | opencode_go/deepseek-v4.1-flash | contract-not-followed | - | proxy | 3 |
| S8 | opencode_go/deepseek-v4.1-flash | (generalist and other calls) | - | proxy | 151 |
| S8 | opencode_go/deepseek-v4.1-flash | changed-files-disagree | - | proxy | 4 |
