# QA #2731 retest — env model id matrix (S4) and strict tools (S12)

Spec flags of a slotless run (modelId `'resolved'`, as `core-agent-loop.adapter.ts:223` passes it) under each env config, merge `aad6ffcf48` vs parent `a8d842c493`. Ids in group 2 are every id the real Anthropic `GET /v1/models` returned on 2026-12-21. Script: [harness-t2-flags.ts](retest-harness-t2-flags.ts).

| group | env model id | env kind (resolveEnvProvider) | merge finder/verifier appendOnly | parent finder/verifier appendOnly | strict (merge=parent) |
|---|---|---|---|---|---|
| 1 declared anthropic | `claude-opus-5-5` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-sonnet-5-5` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-haiku-5-5` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-fable-5-1` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-mythos-5-1` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-fable-5-2` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-mythos-5-2` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-opus-5-5-20260401` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 1 declared anthropic | `claude-haiku-5-5-20260601` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-sonnet-5-6` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-5-6` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-fable-5-2` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-haiku-5-5` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-sonnet-5-5` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-5-5` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-fable-5-1` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-5` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-sonnet-5` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-fable-5` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-4-8` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-4-7` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-sonnet-4-6` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-4-6` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-opus-4-5-20251101` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 2 GET /v1/models (declared anthropic) | `claude-haiku-4-5-20251001` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 3 declared anthropic_compatible | `anthropic/claude-opus-5-5` | anthropic_compat/anthropic_compatible | True/True | False/False | False=False [false]=[false] |
| 3 declared anthropic_compatible | `claude-opus-5.5` | anthropic_compat/anthropic_compatible | True/True | False/False | False=False [false]=[false] |
| 3 declared anthropic_compatible | `claude-opus-5-5:thinking` | anthropic_compat/anthropic_compatible | True/True | False/False | False=False [false]=[false] |
| 3 declared anthropic_compatible | `kodus-opus` | anthropic_compat/anthropic_compatible | False/False | False/False | False=False [false]=[false] |
| 4 declared google_vertex | `claude-opus-5-5 (keyless ADC)` | vertex_adc/google_vertex | True/True | False/False | False=False [false]=[false] |
| 4 declared google_vertex | `claude-opus-5-5 (SA key)` | claude_vertex/google_vertex | True/True | False/False | False=False [false]=[false] |
| 4 declared google_vertex | `claude-opus-5-5@20260401 (keyless ADC)` | vertex_adc/google_vertex | True/True | False/False | False=False [false]=[false] |
| 4 declared google_vertex | `claude-opus-5-5@20260401 (SA key)` | claude_vertex/google_vertex | True/True | False/False | False=False [false]=[false] |
| 4 inferred vertex ADC | `claude-opus-5-5 (inferred, keyless ADC)` | vertex_adc/google_vertex | True/True | False/False | False=False [false]=[false] |
| 4 inferred vertex key | `claude-opus-5-5 (inferred, Vertex SA key)` | claude_vertex/google_vertex | True/True | False/False | False=False [false]=[false] |
| 3b inferred anthropic | `claude-opus-5-5 (inferred, native key)` | claude_anthropic/anthropic | True/True | False/False | False=False [false]=[false] |
| 3b inferred via proxy | `claude-opus-5-5 (inferred, proxy base URL)` | openai_compat/openai_compatible | True/True | False/False | False=False [false]=[false] |
| 5 negatives (declared anthropic) | `claude-opus-5` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 5 negatives (declared anthropic) | `claude-sonnet-5` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 5 negatives (declared anthropic) | `claude-haiku-4-5` | claude_anthropic/anthropic | False/False | False/False | False=False [false]=[false] |
| 5 negatives | `(cloud: env unset)` | None | False/False | False/False | False=False [false]=[false] |
| 5 negatives | `auto` | None | False/False | False/False | False=False [false]=[false] |
| 5 negatives | `claude-opus-5-5 + API_LLM_BASE_URL (invalid config)` | invalid/invalid | False/False | False/False | False=False [false]=[false] |

## S12
```
-- merge
{'id': 'gemini-3.5-pro', 'group': 'S12 declared google_gemini', 'envKind': 'gemini_studio/google_ai_studio', 'descModel': 'gemini-3.5-pro', 'finderAppendOnly': False, 'verifierAppendOnly': False, 'strictForRun': False, 'finderStrictTool': '[false]'}
{'id': 'gemini-3.5-pro (inferred AI Studio)', 'group': 'S12 inferred gemini', 'envKind': 'gemini_studio/google_ai_studio', 'descModel': 'gemini-3.5-pro', 'finderAppendOnly': False, 'verifierAppendOnly': False, 'strictForRun': False, 'finderStrictTool': '[false]'}
{'id': 'claude-opus-5-5', 'group': 'S12 declared anthropic', 'envKind': 'claude_anthropic/anthropic', 'descModel': 'claude-opus-5-5', 'finderAppendOnly': True, 'verifierAppendOnly': True, 'strictForRun': False, 'finderStrictTool': '[false]'}
-- parent
{'id': 'gemini-3.5-pro', 'group': 'S12 declared google_gemini', 'envKind': 'gemini_studio/google_ai_studio', 'descModel': 'gemini-3.5-pro', 'finderAppendOnly': False, 'verifierAppendOnly': False, 'strictForRun': False, 'finderStrictTool': '[false]'}
{'id': 'gemini-3.5-pro (inferred AI Studio)', 'group': 'S12 inferred gemini', 'envKind': 'gemini_studio/google_ai_studio', 'descModel': 'gemini-3.5-pro', 'finderAppendOnly': False, 'verifierAppendOnly': False, 'strictForRun': False, 'finderStrictTool': '[false]'}
{'id': 'claude-opus-5-5', 'group': 'S12 declared anthropic', 'envKind': 'claude_anthropic/anthropic', 'descModel': 'claude-opus-5-5', 'finderAppendOnly': False, 'verifierAppendOnly': False, 'strictForRun': False, 'finderStrictTool': '[false]'}
```
