| config | parent task | parent model / effort | merge task | merge model / effort | route stamp at merge |
|---|---|---|---|---|---|
| flat (no override) | codeReview | opencode_go/deepseek-v4.1-flash / low | ruleGeneration | opencode_go/deepseek-v4.1-flash / low | ruleGeneration |
| Code Review override only | codeReview | opencode_go/glm-5.3-flash / medium | ruleGeneration | opencode_go/deepseek-v4.1-flash / low | ruleGeneration |
| Rule Generation override only | codeReview | opencode_go/deepseek-v4.1-flash / low | ruleGeneration | opencode_go/glm-5.3-flash / medium | ruleGeneration |
| both overrides | codeReview | opencode_go/glm-5.3-flash / medium | ruleGeneration | opencode_go/deepseek-v4.1-flash / low | ruleGeneration |
