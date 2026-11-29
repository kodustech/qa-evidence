# #2423 retest 3: A1 padded labels (harness on real carry-over.ts / run-mapping.ts)

fix = 82125ec3f (deployed main, contains #2804), first parent = b5b1b321f, tag = 2.2.18. Rows: previous run '<label> X' PARTIAL with an acceptance, re-check on the SAME head returns 'X' PARTIAL; and '<label> X' MET → 'X' PARTIAL across a push.

## fix
```
== A1 padded labels: "<label> X" (partial, accepted) -> "X" (partial), same head
"RF001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"REQ-001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"AC-001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"RNF003 -": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"RF01:": matchPrevious(similar)=true acceptance carried=true previousState(met->partial, push)=met sameResult(label drop, same head, with carried acceptance)=true
"AC1:": matchPrevious(similar)=true acceptance carried=true previousState(met->partial, push)=met sameResult(label drop, same head, with carried acceptance)=true
== A2 split/merge keeping one part's exact text, same head
```

## first-parent
```
== A1 padded labels: "<label> X" (partial, accepted) -> "X" (partial), same head
"RF001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"REQ-001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"AC-001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"RNF003 -": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"RF01:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
"AC1:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=false
== A2 split/merge keeping one part's exact text, same head
```

## 2.2.18
```
== A1 padded labels: "<label> X" (partial, accepted) -> "X" (partial), same head
"RF001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=n/a (no sameResult at this commit)
"REQ-001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=n/a (no sameResult at this commit)
"AC-001:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=n/a (no sameResult at this commit)
"RNF003 -": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=n/a (no sameResult at this commit)
"RF01:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=n/a (no sameResult at this commit)
"AC1:": matchPrevious(similar)=false acceptance carried=false previousState(met->partial, push)=none sameResult(label drop, same head, with carried acceptance)=n/a (no sameResult at this commit)
== A2 split/merge keeping one part's exact text, same head
```

## Harness source
```ts
// Audit A1 (padded labels) + A2 (split/merge keeping one part's exact text)
const co = require('@libs/agents/business-validation/carry-over');
let rm: any = {}; try { rm = require('@libs/agents/business-validation/runs/run-mapping'); } catch {}
const sameResult = rm.sameResult;
const X = 'the guardian receives an email that names the late fee and the new invoice total';
const acc = { by: 'nina', reason: 'ok', at: 't' };
const req = (requirement: string, state: string, accepted?: any) => ({ requirement, source: 'AC3', state, evidence: [], confidence: 'high', ...(accepted ? { accepted } : {}) });
const task = (reqs: any[], o: any[] = []) => ({ tracker: 'the command', id: 'Task in the command', passed: true, textHash: 'h1', requirements: reqs, outOfScope: o });
const run = (t: any, sha = 'h') => ({ outcome: 'validated', passed: true, headSha: sha, attempts: [], references: [], unseenFiles: [], tasks: [t] });
const outcome = (t: any) => ({ kind: 'validated', passed: true, thinTasks: [], unseenFiles: [], checks: [{ task: { id: t.id, tracker: t.tracker }, textHash: 'h1', passed: true, verdict: { status: 'partial', requirements: t.requirements, outOfScope: t.outOfScope } }] });
const carry = (now: any, prev: any, sc: boolean) => co.carryOver(outcome(now), [prev], { sameCommit: sc }).checks[0].verdict;
const sr = (a: any, b: any) => sameResult ? String(sameResult(run(a), run(b))) : 'n/a (no sameResult at this commit)';
console.log('== A1 padded labels: "<label> X" (partial, accepted) -> "X" (partial), same head');
for (const L of ['RF001: ', 'REQ-001: ', 'AC-001: ', 'RNF003 - ', 'RF01: ', 'AC1: ']) {
  const prev = task([req(L + X, 'partial', acc)]); const now = task([req(X, 'partial')]);
  const v = carry(now, prev, true).requirements[0];
  const prevMet = task([req(L + X, 'met')]);
  const v2 = carry(now, prevMet, false).requirements[0];
  console.log(`"${L.trim()}": matchPrevious(similar)=${co.matchPrevious([X], [L + X], { similar: true })[0] === 0} acceptance carried=${v.accepted?.by === 'nina'} previousState(met->partial, push)=${v2.previousState ?? 'none'} sameResult(label drop, same head, with carried acceptance)=${sr(task([req(L + X, 'partial', acc)]), task([req(X, 'partial', v.accepted)]))}`);
}
console.log('== A2 split/merge keeping one part\'s exact text, same head');
const oos = (change: string, files: string[], accepted?: any) => ({ change, evidence: files.map(file => ({ file })), ...(accepted ? { accepted } : {}) });
const T = 'Adds a students fixture';
const cases: Array<[string, any[], any[]]> = [
  ['split, part keeps text', [oos(T, ['a.json', 'b.ts'], acc)], [oos(T, ['a.json']), oos('Adds a loader', ['b.ts'])]],
  ['merge, whole keeps a part\'s text', [oos(T, ['a.json'], acc), oos('Adds a loader', ['b.ts'], acc)], [oos(T, ['a.json', 'b.ts'])]],
  ['control: split, both reworded', [oos(T, ['a.json', 'b.ts'], acc)], [oos('Adds a 12-student JSON fixture', ['a.json']), oos('Adds a loader', ['b.ts'])]],
];
for (const [name, before, now] of cases) {
  const v = carry(task([], now), task([], before), true);
  const carried = v.outOfScope.map((c: any) => c.accepted?.by ?? null);
  console.log(`${name}: carried acceptances=${JSON.stringify(carried)} sameResult(before, carried now)=${sr(task([], before), task([], v.outOfScope))} sameResult(no acceptance at all)=${sr(task([], before.map((c: any) => ({ ...c, accepted: undefined }))), task([], now))}`);
}
```
