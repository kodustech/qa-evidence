# S23 live: learning model log and cross-org usage

## Log "Kody Rules learning model resolved" for our two orgs (attributes)

- 13:09:55 org A: keys ['byokModelId', 'component', 'model', 'organizationId', 'originalCorrelationId', 'provider', 'source', 'task', 'teamId']; {"task": "ruleGeneration", "source": "trial", "provider": null, "model": "accounts/fireworks/models/deepseek-v4p1-flash"}; byokModelId present=False; key-material hits: none
- 13:14:46 org A: keys ['byokModelId', 'component', 'model', 'organizationId', 'originalCorrelationId', 'provider', 'source', 'task', 'teamId']; {"task": "ruleGeneration", "source": "byok", "provider": "openai_compatible", "model": "opencode_go/glm-5.3-flash"}; byokModelId present=True; key-material hits: none
- 13:16:02 org A: keys ['byokModelId', 'component', 'model', 'organizationId', 'originalCorrelationId', 'provider', 'source', 'task', 'teamId']; {"task": "ruleGeneration", "source": "byok", "provider": "openai_compatible", "model": "opencode_go/deepseek-v4.1-flash"}; byokModelId present=True; key-material hits: none
- 13:13:27 org B: keys ['byokModelId', 'component', 'model', 'organizationId', 'originalCorrelationId', 'provider', 'source', 'task', 'teamId']; {"task": "ruleGeneration", "source": "trial", "provider": null, "model": "accounts/fireworks/models/deepseek-v4p1-flash"}; byokModelId present=False; key-material hits: none

## Cross-org usage: each org token reads only its own spans

- jr-claude-2889-skip: API summary total 112955 (HTTP 200); Mongo spans of this org 112955
- jr-claude-2889: API summary total 853596 (HTTP 200); Mongo spans of this org 853596
