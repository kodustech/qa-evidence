# M15: released @kodus/cli 0.4.22 (npx) against qa.api.kodus.io, org jr-claude-azure, repo claude-athena (72cb04d0-...)
Agent list: [name, enabled, prConditions]

## run 1: kodus agents disable qa2974-control --repo <id>
before: [["qa2974 ticket", true, [{"field": "title-or-description", "values": ["QAT-"], "operator": "contains"}]], ["qa2974 branch", true, [{"field": "branch", "values": ["fix/"], "operator": "starts-with"}]], ["qa2974 label", true, [{"field": "label", "values": ["Bug", "hotfix"], "operator": "is-one-of"}]], ["qa2974 control", true, null]]
cli: qa2974 control turned off (claude-athena).
after: [["qa2974 ticket", true, null], ["qa2974 branch", true, null], ["qa2974 label", true, null], ["qa2974 control", false, null]]

## run 2 (conditions re-saved via API first): kodus agents update qa2974-control --repo <id> --instructions 'Report nothing.'
before: [["qa2974 ticket", true, [{"field": "title-or-description", "values": ["QAT-"], "operator": "contains"}]], ["qa2974 branch", true, [{"field": "branch", "values": ["fix/"], "operator": "starts-with"}]], ["qa2974 label", true, [{"field": "label", "values": ["Bug", "hotfix"], "operator": "is-one-of"}]], ["qa2974 control", true, null]]
cli: Agent qa2974 control updated (claude-athena).
after: [["qa2974 ticket", true, null], ["qa2974 branch", true, null], ["qa2974 label", true, null], ["qa2974 control", true, null]]

Cause: dist/services/custom-agents.service.js:355 prepareAgentForSave (0.4.22) whitelists fields without prConditions (and without runWhen); save (:642) sends the whole level list.
