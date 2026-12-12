import * as S from './scope.ts';
import { withoutKodySummary as newWKS } from './kody-pr-summary.ts';
import { withoutKodySummary as oldWKS } from './old-summary.ts';

const START = '<!-- kody-pr-summary:start -->', END = '<!-- kody-pr-summary:end -->';
const c = (field: any, operator: any, values: any) => ({ field, operator, values });
type Case = [string, any, any, boolean];
const cases: Case[] = [
  ['pf vs "upfront fix" (title contains)', c('title','contains',['pf']), {title:'upfront fix'}, false],
  ['pf vs "(pf12)"', c('title','contains',['pf']), {title:'fix (pf12)'}, true],
  ['pf vs "pf-12"', c('title','contains',['pf']), {title:'pf-12 thing'}, true],
  ['pf vs "feat_pf-1" (underscore = word char)', c('title','contains',['pf']), {title:'feat_pf-1'}, false],
  ['PF (upper) vs "PFX-3" word start', c('title','contains',['PF']), {title:'PFX-3 x'}, true],
  ['#12 vs "abc#12" (punctuation-first matches anywhere)', c('title','contains',['#12']), {title:'abc#12'}, true],
  ['ação vs reação (unicode letter before)', c('title','contains',['ação']), {title:'reação'}, false],
  ['ação vs "a ação"', c('title','contains',['ação']), {title:'a ação'}, true],
  ['ÉPICO-1 vs épico-1 (case)', c('title','contains',['ÉPICO-1']), {title:'épico-1 entrega'}, true],
  ['ÇA- vs "ça-9"', c('title','contains',['ÇA-']), {title:'ça-9'}, true],
  ['starts-with with leading "\\n  "', c('description','starts-with',['qat-']), {body:'\n  QAT-1 body'}, true],
  ['starts-with on body starting with summary block', c('description','starts-with',['qat-']), {body:`${START}\nsummary\n${END}\n\nQAT-7 rest`}, true],
  ['value with outer spaces "  QAT- "', c('title','contains',['  QAT- ']), {title:'QAT-1 x'}, true],
  ['all-blank values ["  "] (not met)', c('title','contains',['  ']), {title:'anything'}, false],
  ['values [] (not met)', c('title','contains',[]), {title:'anything'}, false],
  ['label via tags strings', c('label','is-one-of',['Bug']), {tags:['  bug ']}, true],
  ['label via labels objects {name}', c('label','is-one-of',['HOTFIX']), {labels:[{name:'hotfix'}]}, true],
  ['label via labels strings', c('label','is-one-of',['qa 2974']), {labels:['QA 2974']}, true],
  ['label {name: undefined}', c('label','is-one-of',['bug']), {labels:[{name:undefined}]}, false],
  ['GitLab-shaped labels [{title}] with no tags (only tags carry GitLab labels)', c('label','is-one-of',['bug']), {labels:[{title:'bug'}]}, false],
  ['label partial "bu" not match', c('label','is-one-of',['bu']), {tags:['bug']}, false],
  ['branch refs/heads/fix/x starts-with fix/', c('branch','starts-with',['fix/']), {head:{ref:'refs/heads/fix/x'}}, true],
  ['branch contains fix (feature/fix-x)', c('branch','contains',['fix']), {head:{ref:'feature/fix-x'}}, true],
  ['unterminated summary start (text counted)', c('description','contains',['tailmarker']), {body:`a ${START} tailmarker`}, true],
  ['two summary blocks stripped', c('description','contains',['hidden']), {body:`a ${START}hidden${END} b ${START}hidden${END} c`}, false],
  ['text between two blocks kept', c('description','contains',['keep']), {body:`${START}x${END} keep ${START}y${END}`}, true],
  ['title-or-description: matched in description', c('title-or-description','contains',['QAT-']), {title:'none', body:'Closes QAT-1'}, true],
  ['title-or-description: only inside summary block', c('title-or-description','contains',['QAT-']), {title:'none', body:`${START}QAT-1${END}`}, false],
  ['pullRequest undefined', c('title','contains',['x']), undefined, false],
  ['empty title/body', c('title-or-description','contains',['x']), {title:'', body:''}, false],
];
let fail = 0;
for (const [name, cond, pr, exp] of cases) {
  const got = S.prConditionHolds(cond, pr);
  const ok = got === exp; if (!ok) fail++;
  console.log(`${ok?'PASS':'FAIL'} | ${name} | expected ${exp} got ${got}`);
}
// skip reasons
const agentMulti = { runWhen: undefined, prConditions: [c('title','contains',['QAT-']), c('label','is-one-of',['hotfix'])] };
const r1 = S.customAgentSkipReason(agentMulti as any, undefined, {title:'QAT-1 upfront', labels:[]});
const r2 = S.customAgentSkipReason(agentMulti as any, undefined, {title:'nothing'});
const r3 = S.customAgentSkipReason(agentMulti as any, undefined, {title:'nothing'}, 'some-slug');
const r4 = S.customAgentSkipReason({runWhen:'risk-found'} as any, {status:'disabled'} as any, {title:'x'});
const r5 = S.customAgentSkipReason({runWhen:'risk-found'} as any, {status:'assessed', riskIdentified:false} as any, {title:'x'});
const r6 = S.customAgentSkipReason({} as any, undefined, undefined);
const r7 = S.customAgentSkipReason({prConditions: []} as any, undefined, undefined);
const show = (n: string, v: any, exp: any) => { const ok = JSON.stringify(v)===JSON.stringify(exp); if(!ok) fail++; console.log(`${ok?'PASS':'FAIL'} | ${n} | ${JSON.stringify(v)}`); };
show('AND: title ok, label missing -> condition 2', r1, {status:'pr-condition-not-met', reason:'condition 2: label is-one-of'});
show('AND: both fail -> first failing (condition 1)', r2, {status:'pr-condition-not-met', reason:'condition 1: title contains'});
show('onlySlug bypass', r3, undefined);
show('risk-found, risk disabled', r4, {status:'risk-condition-not-met', reason:'risk-disabled'});
show('risk-found, assessed not found', r5, {status:'risk-condition-not-met', reason:'risk-not-found'});
show('no conditions, no PR', r6, undefined);
show('prConditions [] = every PR', r7, undefined);
// reason never echoes PR text / values
const secretTitle = 'SECRETTITLE tailmarker2974';
const r8 = S.customAgentSkipReason({prConditions:[c('title','contains',['zzz-value'])]} as any, undefined, {title: secretTitle});
show('reason has no PR text nor value', /SECRET|tailmarker|zzz/.test(JSON.stringify(r8)) ? 'LEAK' : 'clean', 'clean');
// selectCustomAgents end-to-end
const agents: any[] = [
  { name:'qa2974 ticket', enabled:true, prConditions:[c('title-or-description','contains',['QAT-'])] },
  { name:'qa2974 control', enabled:true },
  { name:'qa2974 disabled', enabled:false, prConditions:[c('title','contains',['QAT-'])] },
  { name:'qa2974 risk', enabled:true, runWhen:'risk-found' },
];
show('select on non-matching PR', S.selectCustomAgents(agents, undefined, {status:'disabled'} as any, {title:'Attendance'}).map(a=>a.name), ['qa2974 control']);
show('select on matching PR', S.selectCustomAgents(agents, undefined, {status:'disabled'} as any, {title:'QAT-9 x'}).map(a=>a.name), ['qa2974 ticket','qa2974 control']);
show('-v disabled agent with unmet condition runs', S.selectCustomAgents(agents, 'qa2974-disabled', undefined, {title:'x'}).map(a=>a.name), ['qa2974 disabled']);
// ignored-files gate depends on conditions
const ignored = [{filename:'qa2974-ignored/x.ts', status:'modified'}];
// performance: 65k-char body with 5k near-misses
const big = ('xqat- ').repeat(11000).slice(0, 65000);
const t0 = performance.now(); const hb = S.prConditionHolds(c('description','contains',['qat-']), {body: big}); const ms = performance.now()-t0;
show(`65k body, ~10k near-miss occurrences: ${ms.toFixed(1)} ms (<50)`, hb===false && ms<50, true);
// M20 old vs new withoutKodySummary
const bodies = ['', 'plain', `${START}x${END}`, `a${START}x${END}b`, `a${START}x`, `a${END}b${START}c${END}d`, `${START}${START}x${END}y${END}`, `a${START}x${END}b${START}y${END}c`, `x\n${START}\nQAT-1\n${END}\nCloses QAT-2`];
let same = bodies.every(b => newWKS(b) === oldWKS(b));
show(`M20: old (task-references.ts@first parent) vs new withoutKodySummary identical on ${bodies.length} bodies`, same, true);
console.log(fail ? `\n${fail} FAILED` : '\nALL PASS');
process.exitCode = fail ? 1 : 0;
