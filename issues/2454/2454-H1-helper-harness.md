# H1 harness: withoutRetiredSuggestionControl at b3436760c

```
== merge helper
PASS frozen input no throw 
PASS 4 keys removed {"severityLevelFilter":"medium","applyFiltersToKodyRules":true}
PASS kept severityLevelFilter+applyFiltersToKodyRules 
PASS other top-level kept 
PASS input not mutated 
PASS has() true on c1 
PASS has() false on result 
PASS only-retired -> suggestionControl absent {"x":1}
PASS only-retired keeps x 
PASS severityLimits-only case removed {"suggestionControl":{"severityLevelFilter":"high"}}
PASS sc=null same ref 
PASS has() false sc=null 
PASS sc="smart" same ref 
PASS has() false sc="smart" 
PASS sc=[] same ref 
PASS has() false sc=[] 
PASS config=undefined returned as-is 
PASS has(undefined) false 
PASS config=null returned as-is 
PASS has(null) false 
PASS config="str" returned as-is 
PASS has("str") false 
PASS config=5 returned as-is 
PASS has(5) false 
PASS config=[] returned as-is 
PASS has([]) false 
PASS nothing to remove -> same ref 
PASS no suggestionControl -> same ref 
PASS undefined-valued retired key removed 
TOTAL pass=29 fail=0
== mutant (severityLimits dropped from RETIRED_SUGGESTION_CONTROL_KEYS)
PASS frozen input no throw 
FAIL 4 keys removed {"severityLimits":{"low":0,"medium":0,"high":0,"critical":0},"severityLevelFilter":"medium","applyFiltersToKodyRules":true}
PASS kept severityLevelFilter+applyFiltersToKodyRules 
PASS other top-level kept 
PASS input not mutated 
PASS has() true on c1 
PASS has() false on result 
FAIL only-retired -> suggestionControl absent {"x":1,"suggestionControl":{"severityLimits":{"low":1,"medium":1,"high":1,"critical":1}}}
PASS only-retired keeps x 
FAIL severityLimits-only case removed {"suggestionControl":{"severityLimits":{"low":1},"severityLevelFilter":"high"}}
PASS sc=null same ref 
PASS has() false sc=null 
PASS sc="smart" same ref 
PASS has() false sc="smart" 
PASS sc=[] same ref 
PASS has() false sc=[] 
PASS config=undefined returned as-is 
PASS has(undefined) false 
PASS config=null returned as-is 
PASS has(null) false 
PASS config="str" returned as-is 
PASS has("str") false 
PASS config=5 returned as-is 
PASS has(5) false 
PASS config=[] returned as-is 
PASS has([]) false 
PASS nothing to remove -> same ref 
PASS no suggestionControl -> same ref 
PASS undefined-valued retired key removed 
TOTAL pass=26 fail=3
```

## Harness source (run.mts)
```ts
const file = process.argv[2];
const m = await import(file);
const { withoutRetiredSuggestionControl: w, hasRetiredSuggestionControl: has } = m;
let pass = 0, fail = 0;
const ok = (name, cond, info='') => { cond ? pass++ : fail++; console.log(`${cond?'PASS':'FAIL'} ${name} ${info}`); };
const deepFreeze = (o) => { Object.values(o).forEach(v => v && typeof v==='object' && deepFreeze(v)); return Object.freeze(o); };
const RET = ['groupingMode','limitationType','maxSuggestions','severityLimits'];
// 1 all four + kept keys
const c1 = deepFreeze({ ignorePaths:['a'], suggestionControl:{ groupingMode:'smart', limitationType:'pr', maxSuggestions:3, severityLimits:{low:0,medium:0,high:0,critical:0}, severityLevelFilter:'medium', applyFiltersToKodyRules:true }});
let r; try { r = w(c1); ok('frozen input no throw', true); } catch(e) { ok('frozen input no throw', false, e.message); }
ok('4 keys removed', r && RET.every(k => !(k in r.suggestionControl)), JSON.stringify(r?.suggestionControl));
ok('kept severityLevelFilter+applyFiltersToKodyRules', r?.suggestionControl?.severityLevelFilter==='medium' && r?.suggestionControl?.applyFiltersToKodyRules===true);
ok('other top-level kept', r?.ignorePaths?.[0]==='a');
ok('input not mutated', 'groupingMode' in c1.suggestionControl && 'severityLimits' in c1.suggestionControl);
ok('has() true on c1', has(c1)===true); ok('has() false on result', has(r)===false);
// 2 only retired
const c2 = { x:1, suggestionControl:{ maxSuggestions:2, limitationType:'severity', severityLimits:{low:1,medium:1,high:1,critical:1} } };
const r2 = w(c2);
ok('only-retired -> suggestionControl absent', !('suggestionControl' in r2), JSON.stringify(r2));
ok('only-retired keeps x', r2.x===1);
// only severityLimits
const c2b = { suggestionControl:{ severityLimits:{low:1} , severityLevelFilter:'high'} };
const r2b = w(c2b);
ok('severityLimits-only case removed', r2b.suggestionControl && !('severityLimits' in r2b.suggestionControl) && r2b.suggestionControl.severityLevelFilter==='high', JSON.stringify(r2b));
// 3 non-object suggestionControl
for (const v of [null, 'smart', []]) { const c = { suggestionControl: v }; const rr = w(c); ok(`sc=${JSON.stringify(v)} same ref`, rr===c); ok(`has() false sc=${JSON.stringify(v)}`, has(c)===false); }
// 4 config non-objects
for (const v of [undefined, null, 'str', 5, []]) { let rr, e; try { rr = w(v); } catch(x) { e = x; } ok(`config=${JSON.stringify(v)} returned as-is`, !e && rr===v, e?.message||''); ok(`has(${JSON.stringify(v)}) false`, has(v)===false); }
// 5 nothing to remove -> same ref
const c5 = { suggestionControl:{ severityLevelFilter:'low' } };
ok('nothing to remove -> same ref', w(c5)===c5);
ok('no suggestionControl -> same ref', (()=>{const c={a:1}; return w(c)===c;})());
// key present with undefined value
const c6 = { suggestionControl:{ groupingMode: undefined, severityLevelFilter:'low' } };
ok('undefined-valued retired key removed', !('groupingMode' in w(c6).suggestionControl));
console.log(`TOTAL pass=${pass} fail=${fail}`);
```
