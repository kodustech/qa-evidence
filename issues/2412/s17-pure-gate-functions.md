# S17 — pure gate functions at merge 80aadfdfe (plain node, types stripped)

Functions sliced verbatim from `git show 80aadfdfe:libs/code-review/pipeline/services/kody-rules-reuse.service.ts` (kodyRulesCheckedCount, parseMark, needsAnotherRun, reviewedHeadSha) and `libs/code-review/utils/reviewed-commit.ts`; enums from the merge. Node v25.8.0.

Note: the plan wrote priority statuses with underscores; the real enum values use hyphens (`prioritized-by-clustering`, `discarded-by-severity`), which the cases use.

## Merge
| case | got | expected | ok |
|---|---|---|---|
| baseline 3 findings 0 errored | 3 | 3 | PASS |
| shardsErrored 1 | undefined | undefined | PASS |
| shardsErrored undefined | undefined | undefined | PASS |
| evidenceSkipped 2 | undefined | undefined | PASS |
| warning RULE_CONTEXT_UNAVAILABLE | undefined | undefined | PASS |
| warning KODY_RULES_PARTIAL | undefined | undefined | PASS |
| hitHardLimit | undefined | undefined | PASS |
| failures [{agentName:'kody-rules'}] | undefined | undefined | PASS |
| incomplete [{agentName:'kody-rules'}] | undefined | undefined | PASS |
| 0 shards 0 errors 0 findings | 0 | 0 | PASS |
| no rules agent result | undefined | undefined | PASS |
| mark without baseRef | undefined | undefined | PASS |
| mark ruleFindings '3' (string) | undefined | undefined | PASS |
| mark full + reusedFrom | "{\"headSha\":\"x\",\"baseRef\":\"main\",\"ruleFindings\":2,\"reusedFrom\":\"u1\"}" | "{\"headSha\":\"x\",\"baseRef\":\"main\",\"ruleFindings\":2,\"reusedFrom\":\"u1\"}" | PASS |
| mark reusedFrom empty string dropped | "{\"headSha\":\"x\",\"baseRef\":\"main\",\"ruleFindings\":0}" | "{\"headSha\":\"x\",\"baseRef\":\"main\",\"ruleFindings\":0}" | PASS |
| {priorityStatus:'prioritized-by-clustering', deliveryStatus:'not_sent'} | true | true | PASS |
| {priorityStatus:'prioritized', deliveryStatus:'sent'} | false | false | PASS |
| inline {deliveryStatus:'failed_lines_mismatch'} | true | true | PASS |
| inline {deliveryStatus:'failed'} | true | true | PASS |
| {priorityStatus:'discarded-by-severity'} | false | false | PASS |
| {priorityStatus:'withheld-by-repeat-check'} | true | true | PASS |
| {priorityStatus:'discarded-by-verify-error'} | true | true | PASS |
| inline {deliveryStatus:'sent'} no priority | false | false | PASS |
| head 12-char vs list with full SHA | "abc1234def560000000000000000000000000000" | "abc1234def560000000000000000000000000000" | PASS |
| head not in list -> last commit | "2222222222222222222222222222222222222222" | "2222222222222222222222222222222222222222" | PASS |
| no commits -> head | "ffffffffffffffffffffffffffffffffffffffff" | "ffffffffffffffffffffffffffffffffffffffff" | PASS |
| no commits no head -> undefined | undefined | undefined | PASS |

27/27 pass

## Mutant: `rules.shardsErrored !== 0` -> `(rules.shardsErrored ?? 0) > 0` (shows the harness can fail)
| shardsErrored undefined | 3 | undefined | FAIL |
26/27 pass

## Harness cases
```js
const mod = await import(process.argv[2]);
const { kodyRulesCheckedCount: k, parseMark, needsAnotherRun, reviewedHeadSha } = mod;
const A='kodus-rules-review-agent';
const ok = (extra={}) => ({ agentResults:[{agentName:A, suggestions:[{},{},{}], shardsRun:3, shardsErrored:0, ...extra}] });
const full='abc1234def56'+'0'.repeat(28);
const cases = [
 ['baseline 3 findings 0 errored', ()=>k(ok()), 3],
 ['shardsErrored 1', ()=>k(ok({shardsErrored:1})), undefined],
 ['shardsErrored undefined', ()=>k(ok({shardsErrored:undefined})), undefined],
 ['evidenceSkipped 2', ()=>k(ok({evidenceSkipped:2})), undefined],
 ['warning RULE_CONTEXT_UNAVAILABLE', ()=>k(ok({warnings:[{kind:'RULE_CONTEXT_UNAVAILABLE'}]})), undefined],
 ['warning KODY_RULES_PARTIAL', ()=>k(ok({warnings:[{kind:'KODY_RULES_PARTIAL'}]})), undefined],
 ['hitHardLimit', ()=>k(ok({hitHardLimit:true})), undefined],
 ["failures [{agentName:'kody-rules'}]", ()=>k({...ok(), failures:[{agentName:'kody-rules'}]}), undefined],
 ["incomplete [{agentName:'kody-rules'}]", ()=>k({...ok(), incomplete:[{agentName:'kody-rules'}]}), undefined],
 ['0 shards 0 errors 0 findings', ()=>k({agentResults:[{agentName:A,suggestions:[],shardsRun:0,shardsErrored:0}]}), 0],
 ['no rules agent result', ()=>k({agentResults:[]}), undefined],
 ['mark without baseRef', ()=>parseMark({headSha:'x',ruleFindings:2}), undefined],
 ["mark ruleFindings '3' (string)", ()=>parseMark({headSha:'x',baseRef:'main',ruleFindings:'3'}), undefined],
 ['mark full + reusedFrom', ()=>JSON.stringify(parseMark({headSha:'x',baseRef:'main',ruleFindings:2,reusedFrom:'u1',extra:1})), JSON.stringify({headSha:'x',baseRef:'main',ruleFindings:2,reusedFrom:'u1'})],
 ['mark reusedFrom empty string dropped', ()=>JSON.stringify(parseMark({headSha:'x',baseRef:'main',ruleFindings:0,reusedFrom:''})), JSON.stringify({headSha:'x',baseRef:'main',ruleFindings:0})],
 ["{priorityStatus:'prioritized-by-clustering', deliveryStatus:'not_sent'}", ()=>needsAnotherRun({priorityStatus:'prioritized-by-clustering',deliveryStatus:'not_sent'}), true],
 ["{priorityStatus:'prioritized', deliveryStatus:'sent'}", ()=>needsAnotherRun({priorityStatus:'prioritized',deliveryStatus:'sent'}), false],
 ["inline {deliveryStatus:'failed_lines_mismatch'}", ()=>needsAnotherRun({deliveryStatus:'failed_lines_mismatch'}), true],
 ["inline {deliveryStatus:'failed'}", ()=>needsAnotherRun({deliveryStatus:'failed'}), true],
 ["{priorityStatus:'discarded-by-severity'}", ()=>needsAnotherRun({priorityStatus:'discarded-by-severity'}), false],
 ["{priorityStatus:'withheld-by-repeat-check'}", ()=>needsAnotherRun({priorityStatus:'withheld-by-repeat-check'}), true],
 ["{priorityStatus:'discarded-by-verify-error'}", ()=>needsAnotherRun({priorityStatus:'discarded-by-verify-error'}), true],
 ["inline {deliveryStatus:'sent'} no priority", ()=>needsAnotherRun({deliveryStatus:'sent'}), false],
 ['head 12-char vs list with full SHA', ()=>reviewedHeadSha({prAllCommits:[{sha:'1'.repeat(40)},{sha:full}], pullRequest:{head:{sha:'abc1234def56'}}}), full],
 ['head not in list -> last commit', ()=>reviewedHeadSha({prAllCommits:[{sha:'1'.repeat(40)},{sha:'2'.repeat(40)}], pullRequest:{head:{sha:'f'.repeat(40)}}}), '2'.repeat(40)],
 ['no commits -> head', ()=>reviewedHeadSha({prAllCommits:[], pullRequest:{head:{sha:'f'.repeat(40)}}}), 'f'.repeat(40)],
 ['no commits no head -> undefined', ()=>reviewedHeadSha({prAllCommits:[], pullRequest:{head:{sha:''}}}), undefined],
];
let fails=0;
console.log('| case | got | expected | ok |\n|---|---|---|---|');
for (const [n,f,e] of cases){ const g=f(); const p=g===e; if(!p) fails++; console.log(`| ${n} | ${JSON.stringify(g)} | ${JSON.stringify(e)} | ${p?'PASS':'FAIL'} |`); }
console.log(`\n${cases.length-fails}/${cases.length} pass`);
```

## Builder
```python
import sys,re
d=sys.argv[1]; mutant=len(sys.argv)>2
svc=open(d+'/svc.ts.txt').read()
start=svc.index('/** The rule dropped') if '/** The rule dropped' in svc else svc.index('/** The rules agent as the orchestrator')
end=svc.index('/**\n * Whether a plain')
body=svc[start:end]
body=body.replace("import type","//")
# enums: convert to const objects (enums not supported by strip-types)
def enum2obj(t):
    t=re.sub(r'export enum (\w+) \{', r'const \1 = {', t)
    t=re.sub(r"(\w+) = ('[^']*'),", r"\1: \2,", t)
    return t.rstrip().rstrip('}')+'};\n'
pre=enum2obj(open(d+'/ds.ts.txt').read())+enum2obj(open(d+'/ps.ts.txt').read())
rc=open(d+'/rc.ts.txt').read()
pre+=rc
pre+="type OrchestratorOutput=any; type CodeReviewPipelineContext=any;\n"
if mutant:
    assert 'rules.shardsErrored !== 0' in body
    body=body.replace('rules.shardsErrored !== 0','(rules.shardsErrored ?? 0) > 0')
open(d+('/h_mut.ts' if mutant else '/h.ts'),'w').write(pre+body+"\nexport { parseMark, needsAnotherRun };\n")
```
