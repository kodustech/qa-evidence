# QA #2731 S1: requiresAppendOnlyHistory at merge 108b7edf61

Plan ids plus every Claude 5.x id the QA model picker lists (GET /organization-parameters/list-models on qa.api.kodus.io: open_router, google_vertex, amazon_bedrock; native anthropic needs a key). `+` = must be true, `-` = must be false.

```
+ "claude-opus-5-5"                                  true ok
+ "claude-sonnet-5-5"                                true ok
+ "claude-haiku-5-5"                                 true ok
+ "claude-fable-5-1"                                 true ok
+ "claude-fable-5-2"                                 true ok
+ "claude-mythos-5-2"                                true ok
+ "anthropic:claude-opus-5-5"                        true ok
+ "Claude-Opus-5-5"                                  true ok
+ "anthropic.claude-opus-5-5-v1:0"                   true ok
+ "us.anthropic.claude-opus-5-5-v1:0"                true ok
+ "global.anthropic.claude-fable-5-2-v1:0"           true ok
+ "claude-opus-5-5@20261101"                         true ok
+ "publishers/anthropic/models/claude-opus-5-5"      true ok
+ "anthropic/claude-opus-5.5"                        true ok
+ "anthropic/claude-opus-5.5:thinking"               true ok
+ "claude-opus-6"                                    true ok
+ "anthropic/claude-fable-5.2"                       true ok
+ "anthropic/claude-fable-5.2:batch"                 true ok
+ "anthropic/claude-mythos-5.2"                      true ok
+ "anthropic/claude-mythos-5.1"                      true ok
+ "anthropic/claude-haiku-5.5"                       true ok
+ "anthropic/claude-haiku-5.5:batch"                 true ok
+ "anthropic/claude-sonnet-5.5"                      true ok
+ "anthropic/claude-sonnet-5.5:batch"                true ok
+ "anthropic/claude-opus-5.5"                        true ok
+ "anthropic/claude-opus-5.5:batch"                  true ok
+ "anthropic/claude-fable-5.1"                       true ok
+ "anthropic/claude-fable-5.1:batch"                 true ok
+ "~anthropic/claude-fable-latest"                   false WRONG
+ "~anthropic/claude-haiku-latest"                   false WRONG
+ "~anthropic/claude-sonnet-latest"                  false WRONG
+ "~anthropic/claude-opus-latest"                    false WRONG
- "claude-opus-5"                                    false ok
- "claude-opus-5-20260101"                           false ok
- "claude-fable-5"                                   false ok
- "claude-sonnet-5"                                  false ok
- "claude-haiku-4-5"                                 false ok
- "claude-sonnet-4-6"                                false ok
- "claude-3-5-sonnet"                                false ok
- "opencode_go/deepseek-v4.1-flash"                  false ok
- "glm-5.3-flash"                                    false ok
- "gpt-5.5"                                          false ok
- ""                                                 false ok
- "undefined"                                        false ok
- "claude-opus-5"                                    false ok
- "claude-sonnet-5"                                  false ok
- "anthropic/claude-mythos-5"                        false ok
- "anthropic/claude-opus-5:batch"                    false ok
- "anthropic/claude-fable-5"                         false ok
- "us.anthropic.claude-sonnet-4-5-20250929-v1:0"     false ok
- "anthropic/claude-opus-4.8"                        false ok
- "claude-opus-4-8"                                  false ok
- "claude-opus-4-7"                                  false ok
wrong: 4
```

## Picker ids read from QA
```
{
 "anthropic": {
  "status": 400,
  "ids": [],
  "n": 5
 },
 "anthropic_compatible": {
  "status": 400,
  "ids": [],
  "n": 5
 },
 "google_vertex": {
  "status": 200,
  "ids": [
   "claude-opus-5",
   "claude-sonnet-5",
   "claude-opus-4-8",
   "claude-opus-4-7",
   "claude-sonnet-4-6",
   "claude-haiku-4-5"
  ],
  "n": 9
 },
 "open_router": {
  "status": 200,
  "ids": [
   "anthropic/claude-fable-5.2",
   "anthropic/claude-fable-5.2:batch",
   "anthropic/claude-mythos-5.2",
   "anthropic/claude-mythos-5",
   "anthropic/claude-mythos-5.1",
   "anthropic/claude-haiku-5.5",
   "anthropic/claude-haiku-5.5:batch",
   "anthropic/claude-sonnet-5.5",
   "anthropic/claude-sonnet-5.5:batch",
   "anthropic/claude-opus-5.5",
   "anthropic/claude-opus-5.5:batch",
   "anthropic/claude-fable-5.1",
   "anthropic/claude-fable-5.1:batch",
   "anthropic/claude-opus-5",
   "anthropic/claude-opus-5:batch",
   "anthropic/claude-sonnet-5",
   "anthropic/claude-sonnet-5:batch",
   "~anthropic/claude-fable-latest",
   "anthropic/claude-fable-5",
   "anthropic/claude-fable-5:batch",
   "anthropic/claude-opus-4.8",
   "anthropic/claude-opus-4.8:batch",
   "~anthropic/claude-haiku-latest",
   "~anthropic/claude-sonnet-latest",
   "~anthropic/claude-opus-latest",
   "anthropic/claude-opus-4.7",
   "anthropic/claude-opus-4.7:batch",
   "anthropic/claude-sonnet-4.6",
   "anthropic/claude-sonnet-4.6:batch",
   "anthropic/claude-opus-4.6",
   "anthropic/claude-opus-4.6:batch",
   "anthropic/claude-opus-4.5",
   "anthropic/claude-opus-4.5:batch",
   "anthropic/claude-haiku-4.5",
   "anthropic/claude-haiku-4.5:batch",
   "anthropic/claude-sonnet-4.5",
   "anthropic/claude-opus-4.1",
   "anthropic/claude-opus-4.1:batch"
  ],
  "n": 484
 },
 "amazon_bedrock": {
  "status": 200,
  "ids": [
   "us.anthropic.claude-sonnet-4-5-20250929-v1:0",
   "us.anthropic.claude-opus-4-1-20250805-v1:0",
   "us.anthropic.claude-opus-4-20250514-v1:0"
  ],
  "n": 3
 }
}```

## S10: env-declared / managed model (no BYOK slot)
```
{
 "resolved": {
  "finderAppendOnly": false,
  "keepTools": false,
  "step2Directive": [
   "submitResult"
  ],
  "verifierAppendOnly": false
 },
 "claude-opus-5-5": {
  "finderAppendOnly": true,
  "keepTools": true,
  "step2Directive": null,
  "verifierAppendOnly": true
 },
 "noSlotRunnerStep2ActiveTools": [
  "submitResult"
 ]
}
```

## Extra ids (dated snapshots, aliases)
```
claude-opus-5-5-20261101                      true
claude-haiku-5-5-20261015                     true
claude-fable-5-1-20260901                     true
claude-opus-5-5-latest                        true
claude-opus-latest                            false
anthropic.claude-opus-5-5-20261101-v1:0       true
claude-opus-5.5                               true
claude-opus-5-50                              true
claude-opus-55                                true
```
