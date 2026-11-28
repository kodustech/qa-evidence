# #2423 retest harness (merge 1f0cef92b vs first parent d11c45e07)

Real modules (`sameResult`, `replyFor`, `carryOver`) via ts-node, no LLM, no QA.

## Source h2423.ts
```ts
import { sameResult } from '@libs/agents/business-validation/runs/run-mapping';
import { replyFor } from '@libs/agents/business-validation/command';
import * as co from '@libs/agents/business-validation/carry-over';
const req = (requirement: string, state: string, source?: string) => ({ requirement, source, state, evidence: [], confidence: 'high' });
const task = (reqs: any[], extra: any = {}) => ({ tracker: 'Git Issues', id: '12', readAt: 'x', passed: reqs.every(r => r.state !== 'missing'), requirements: reqs, outOfScope: [], textHash: 'h1', ...extra });
const att = [{ reference: '#12', tracker: 'Git Issues', status: 'found' }];
const refs = [{ kind: 'number', id: '12' }];
const run = (tasks: any[], extra: any = {}) => ({ outcome: 'validated', passed: tasks.every(t => t.passed), tasks, unseenFiles: [], attempts: att, references: refs, ...extra });
const R = () => [req('Apply a 10% discount when the student enrolls before May', 'met', 'AC01'), req('Charge the full fee after May', 'met', 'AC02')];
const base = run([task(R())]);
const oos = (change: string, ...files: string[]) => ({ change, evidence: files.map(file => ({ file })) });
// texts modeled on the previous QA failure (#36 on b930556): same 4 files, wording differs
const A = [oos('Adds a Redis cache in front of refund lookups', 'src/refunds/cache.ts'), oos('Renames the logger helper to AuditLogger', 'src/common/logger.ts')];
const B = [oos('Caches refund lookups in Redis, which the task does not ask for', 'src/refunds/cache.ts'), oos('Renamed logging utility (AuditLogger)', 'src/common/logger.ts')];
const withOos = (o: any[], sha: string) => run([task(R(), { outOfScope: o })], { headSha: sha });
const cases: Array<[string, any, any, boolean]> = [
  ['identical', base, run([task(R())]), true],
  ['reworded requirement, same textHash', base, run([task([req('Apply a 10 % discount if the student enrolls before May.', 'met', 'AC01'), R()[1]])]), true],
  ['AC01 fixed, AC02 broken', run([task([{ ...R()[0], state: 'missing' }, R()[1]])]), run([task([R()[0], { ...R()[1], state: 'missing' }])]), false],
  ['acceptance added', base, run([task([{ ...R()[0], accepted: { by: 'dev', reason: 'ok', at: 't' } }, R()[1]])]), false],
  ['new out-of-scope change', base, run([task(R(), { outOfScope: [oos('Rewrote the CSV importer')] })]), false],
  ['description adds SHA-256', base, { ...base, references: [...refs, { kind: 'key', id: 'SHA-256' }] }, true],
  ['new commit (headSha differs)', { ...base, headSha: 'a' }, { ...base, headSha: 'b' }, true],
  ['FIX1 same commit, 2 oos reworded on the same files', withOos(A, 'b930556'), withOos(B, 'b930556'), true],
  ['FIX1b same commit, oos identical', withOos(A, 'b930556'), withOos(A, 'b930556'), true],
  ['FIX1c same commit, reworded, files listed in another order/duplicated', withOos([oos('X change', 'b.ts', 'a.ts')], 's'), withOos([oos('Y change', 'a.ts', 'b.ts', 'a.ts')], 's'), true],
  ['FIX2 different commits, same reworded oos -> changed (text only across commits)', withOos(A, 'aaa1111'), withOos(B, 'bbb2222'), false],
  ['FIX3 same commit, two reworded oos on ONE file -> changed (cannot tell)', withOos([oos('Adds cache', 'x.ts'), oos('Adds debug log', 'x.ts')], 's'), withOos([oos('Caches lookups', 'x.ts'), oos('Logs misses', 'x.ts')], 's'), false],
  ['FIX4 same commit, reworded oos now on another file -> changed', withOos([oos('Adds cache', 'x.ts')], 's'), withOos([oos('Caches lookups', 'y.ts')], 's'), false],
  ['FIX5 same commit, extra oos added -> changed', withOos(A, 's'), withOos([...B, oos('Bumps a package', 'package.json')], 's'), false],
  ['FIX6 same commit, reworded oos citing no file -> changed', withOos([oos('Adds cache')], 's'), withOos([oos('Caches lookups')], 's'), false],
  ['FIX7 same commit, acceptance lost on reworded change -> changed', withOos([{ ...A[0], accepted: { by: 'nina', reason: 'ok', at: 't' } }], 's'), withOos([B[0]], 's'), false],
  ['FIX8 previous run has no headSha (old run), reworded -> changed', withOos(A, undefined as any), withOos(B, 's'), false],
];
let fails = 0;
console.log('== sameResult');
for (const [name, a, b, exp] of cases) { let got: any; try { got = sameResult(a, b); } catch (e: any) { got = 'THROW ' + e.message; } if (got !== exp) fails++; console.log(`${got === exp ? 'OK  ' : 'DIFF'} ${name}: sameResult=${got} expected=${exp}`); }
console.log('== replyFor');
const out = (states: string[], passed: boolean, extra: any = {}) => ({ kind: 'validated', passed, checks: [{ task: { id: '#1' }, passed, verdict: { requirements: states.map((s, i) => ({ requirement: `AC${i + 1}`, state: s, evidence: [], confidence: 'high', ...(extra.acceptIdx === i ? { accepted: { by: 'nina' } } : {}) })) }, ...(extra.partOf ? { reference: { intent: 'part_of' } } : {}) }] }) as any;
const rows: Array<[string, any, any, any, RegExp, RegExp | null]> = [
  ['PARTIAL passing run, re-check changed (GitLab prev fail)', out(['met', 'met', 'partial'], true), 'updated', true, /the result changed, #1 has 1 partial requirement and none missing/, /\bmet\b/],
  ['2 PARTIAL, same result', out(['met', 'partial', 'partial'], true), 'updated', false, /same result as before, #1 has 2 partial requirements and none missing/, /\bmet\b/],
  ['all met', out(['met', 'met', 'met'], true), 'updated', false, /same result as before, #1 met/, null],
  ['partial accepted -> met', out(['met', 'partial'], true, { acceptIdx: 1 }), 'updated', false, /#1 met/, null],
  ['failed (missing) -> open requirements', out(['met', 'missing'], false), 'updated', true, /#1 has open requirements/, null],
  ['part_of passing with missing', out(['met', 'missing'], true, { partOf: true }), 'updated', true, /#1 has 1 missing requirement, not failed because the pull request is part of the task/, null],
  ['first run (created) with partial', out(['met', 'partial'], true), 'created', undefined, /Business logic checked/, null],
];
for (const [name, o, c, ch, must, mustNot] of rows) { const r = replyFor(o, c, ch); const ok = must.test(r) && !(mustNot && mustNot.test(r)); if (!ok) fails++; console.log(`${ok ? 'OK  ' : 'DIFF'} ${name}: "${r}"`); }
console.log('== carryOver acceptance');
const acc = { by: 'nina', reason: 'fair', at: 't' };
const outcomeWith = (o: any[]) => ({ kind: 'validated', passed: true, checks: [{ task: { id: '12', tracker: 'Git Issues' }, passed: true, verdict: { status: 'met', requirements: [], outOfScope: o } }] }) as any;
const prevT = [{ tracker: 'Git Issues', id: '12', readAt: 'x', passed: true, requirements: [], outOfScope: [{ ...A[0], accepted: acc }], textHash: 'h1' }] as any;
for (const sc of [true, false]) {
  let r: any; try { r = (co.carryOver as any)(outcomeWith([B[0]]), prevT, { sameCommit: sc }); } catch (e: any) { r = { err: e.message }; }
  const got = r?.checks?.[0]?.verdict?.outOfScope?.[0]?.accepted?.by;
  const exp = sc ? 'nina' : undefined; if (got !== exp) fails++;
  console.log(`${got === exp ? 'OK  ' : 'DIFF'} reworded accepted change, sameCommit=${sc}: accepted.by=${got} expected=${exp}`);
}
console.log('mismatches', fails);
```

## merge
```
== sameResult
OK   identical: sameResult=true expected=true
OK   reworded requirement, same textHash: sameResult=true expected=true
OK   AC01 fixed, AC02 broken: sameResult=false expected=false
OK   acceptance added: sameResult=false expected=false
OK   new out-of-scope change: sameResult=false expected=false
OK   description adds SHA-256: sameResult=true expected=true
OK   new commit (headSha differs): sameResult=true expected=true
OK   FIX1 same commit, 2 oos reworded on the same files: sameResult=true expected=true
OK   FIX1b same commit, oos identical: sameResult=true expected=true
OK   FIX1c same commit, reworded, files listed in another order/duplicated: sameResult=true expected=true
OK   FIX2 different commits, same reworded oos -> changed (text only across commits): sameResult=false expected=false
OK   FIX3 same commit, two reworded oos on ONE file -> changed (cannot tell): sameResult=false expected=false
OK   FIX4 same commit, reworded oos now on another file -> changed: sameResult=false expected=false
OK   FIX5 same commit, extra oos added -> changed: sameResult=false expected=false
OK   FIX6 same commit, reworded oos citing no file -> changed: sameResult=false expected=false
OK   FIX7 same commit, acceptance lost on reworded change -> changed: sameResult=false expected=false
OK   FIX8 previous run has no headSha (old run), reworded -> changed: sameResult=false expected=false
== replyFor
OK   PARTIAL passing run, re-check changed (GitLab prev fail): "Business logic re-checked: the result changed, #1 has 1 partial requirement and none missing. The Kody · Business Logic comment on this pull request is updated."
OK   2 PARTIAL, same result: "Business logic re-checked: same result as before, #1 has 2 partial requirements and none missing. The Kody · Business Logic comment on this pull request shows it."
OK   all met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   partial accepted -> met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   failed (missing) -> open requirements: "Business logic re-checked: the result changed, #1 has open requirements. The Kody · Business Logic comment on this pull request is updated."
OK   part_of passing with missing: "Business logic re-checked: the result changed, #1 has 1 missing requirement, not failed because the pull request is part of the task. The Kody · Business Logic comment on this pull request is updated."
OK   first run (created) with partial: "Business logic checked. The result is in the Kody · Business Logic comment on this pull request."
== carryOver acceptance
OK   reworded accepted change, sameCommit=true: accepted.by=nina expected=nina
OK   reworded accepted change, sameCommit=false: accepted.by=undefined expected=undefined
mismatches 0
```

## first parent
```
== sameResult
OK   identical: sameResult=true expected=true
OK   reworded requirement, same textHash: sameResult=true expected=true
OK   AC01 fixed, AC02 broken: sameResult=false expected=false
OK   acceptance added: sameResult=false expected=false
OK   new out-of-scope change: sameResult=false expected=false
OK   description adds SHA-256: sameResult=true expected=true
OK   new commit (headSha differs): sameResult=true expected=true
DIFF FIX1 same commit, 2 oos reworded on the same files: sameResult=false expected=true
OK   FIX1b same commit, oos identical: sameResult=true expected=true
DIFF FIX1c same commit, reworded, files listed in another order/duplicated: sameResult=false expected=true
OK   FIX2 different commits, same reworded oos -> changed (text only across commits): sameResult=false expected=false
OK   FIX3 same commit, two reworded oos on ONE file -> changed (cannot tell): sameResult=false expected=false
OK   FIX4 same commit, reworded oos now on another file -> changed: sameResult=false expected=false
OK   FIX5 same commit, extra oos added -> changed: sameResult=false expected=false
OK   FIX6 same commit, reworded oos citing no file -> changed: sameResult=false expected=false
OK   FIX7 same commit, acceptance lost on reworded change -> changed: sameResult=false expected=false
OK   FIX8 previous run has no headSha (old run), reworded -> changed: sameResult=false expected=false
== replyFor
DIFF PARTIAL passing run, re-check changed (GitLab prev fail): "Business logic re-checked: the result changed, #1 met. The Kody · Business Logic comment on this pull request is updated."
DIFF 2 PARTIAL, same result: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   all met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   partial accepted -> met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   failed (missing) -> open requirements: "Business logic re-checked: the result changed, #1 has open requirements. The Kody · Business Logic comment on this pull request is updated."
DIFF part_of passing with missing: "Business logic re-checked: the result changed, #1 met. The Kody · Business Logic comment on this pull request is updated."
OK   first run (created) with partial: "Business logic checked. The result is in the Kody · Business Logic comment on this pull request."
== carryOver acceptance
DIFF reworded accepted change, sameCommit=true: accepted.by=undefined expected=nina
OK   reworded accepted change, sameCommit=false: accepted.by=undefined expected=undefined
mismatches 6
```

## mutant (sameResult with sameCommit = false)
```
== sameResult
OK   identical: sameResult=true expected=true
OK   reworded requirement, same textHash: sameResult=true expected=true
OK   AC01 fixed, AC02 broken: sameResult=false expected=false
OK   acceptance added: sameResult=false expected=false
OK   new out-of-scope change: sameResult=false expected=false
OK   description adds SHA-256: sameResult=true expected=true
OK   new commit (headSha differs): sameResult=true expected=true
DIFF FIX1 same commit, 2 oos reworded on the same files: sameResult=false expected=true
OK   FIX1b same commit, oos identical: sameResult=true expected=true
DIFF FIX1c same commit, reworded, files listed in another order/duplicated: sameResult=false expected=true
OK   FIX2 different commits, same reworded oos -> changed (text only across commits): sameResult=false expected=false
OK   FIX3 same commit, two reworded oos on ONE file -> changed (cannot tell): sameResult=false expected=false
OK   FIX4 same commit, reworded oos now on another file -> changed: sameResult=false expected=false
OK   FIX5 same commit, extra oos added -> changed: sameResult=false expected=false
OK   FIX6 same commit, reworded oos citing no file -> changed: sameResult=false expected=false
OK   FIX7 same commit, acceptance lost on reworded change -> changed: sameResult=false expected=false
OK   FIX8 previous run has no headSha (old run), reworded -> changed: sameResult=false expected=false
== replyFor
OK   PARTIAL passing run, re-check changed (GitLab prev fail): "Business logic re-checked: the result changed, #1 has 1 partial requirement and none missing. The Kody · Business Logic comment on this pull request is updated."
OK   2 PARTIAL, same result: "Business logic re-checked: same result as before, #1 has 2 partial requirements and none missing. The Kody · Business Logic comment on this pull request shows it."
OK   all met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   partial accepted -> met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   failed (missing) -> open requirements: "Business logic re-checked: the result changed, #1 has open requirements. The Kody · Business Logic comment on this pull request is updated."
OK   part_of passing with missing: "Business logic re-checked: the result changed, #1 has 1 missing requirement, not failed because the pull request is part of the task. The Kody · Business Logic comment on this pull request is updated."
OK   first run (created) with partial: "Business logic checked. The result is in the Kody · Business Logic comment on this pull request."
== carryOver acceptance
OK   reworded accepted change, sameCommit=true: accepted.by=nina expected=nina
OK   reworded accepted change, sameCommit=false: accepted.by=undefined expected=undefined
mismatches 2
```

## real QA runs fed to sameResult (h-real.ts)
```ts
import { sameResult } from '@libs/agents/business-validation/runs/run-mapping';
const fs = require('fs');
const runs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((r: any) => r.outcome === 'validated');
const toRun = (r: any) => ({ outcome: r.outcome, passed: r.passed, headSha: r.headSha, attempts: r.attempts, references: [], unseenFiles: [],
  tasks: r.tasks.map((t: any) => ({ tracker: t.tracker, id: t.id, passed: t.passed, textHash: t.textHash, requirements: t.reqs.map((q: any) => ({ ...q, evidence: [], confidence: 'high' })), outOfScope: t.outOfScope.map((o: any) => ({ change: o.change, evidence: o.files.map((file: string) => ({ file })), ...(o.accepted ? { accepted: o.accepted } : {}) })) })) });
for (let i = 1; i < runs.length; i++) console.log(`${runs[i - 1].createdAt} -> ${runs[i].createdAt} sameHead=${runs[i - 1].headSha === runs[i].headSha} sameResult=${sameResult(toRun(runs[i - 1]), toRun(runs[i]))}`);
```
GitHub PR #11:
```
== m
2026-11-28T20:56:54.006Z -> 2026-11-28T20:57:25.242Z sameHead=true sameResult=true
== p
2026-11-28T20:56:54.006Z -> 2026-11-28T20:57:25.242Z sameHead=true sameResult=false
```
GitLab MR !27:
```
== m
2026-11-28T20:59:00.304Z -> 2026-11-28T21:00:09.324Z sameHead=false sameResult=false
2026-11-28T21:00:09.324Z -> 2026-11-28T21:00:42.232Z sameHead=true sameResult=false
2026-11-28T21:00:42.232Z -> 2026-11-28T21:01:31.607Z sameHead=true sameResult=false
== p
2026-11-28T20:59:00.304Z -> 2026-11-28T21:00:09.324Z sameHead=false sameResult=false
2026-11-28T21:00:09.324Z -> 2026-11-28T21:00:42.232Z sameHead=true sameResult=false
2026-11-28T21:00:42.232Z -> 2026-11-28T21:01:31.607Z sameHead=true sameResult=false
```
