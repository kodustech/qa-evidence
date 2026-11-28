# #2423 retest, audit pass (harness only, merge 1f0cef92b vs first parent d11c45e07)

## C1: real #36 runs of the previous QA (x10-runs-pr37-full.json) fed to sameResult
```ts
import { sameResult } from '@libs/agents/business-validation/runs/run-mapping';
const fs = require('fs');
const runs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const toRun = (r: any) => ({ outcome: r.outcome, passed: r.passed, headSha: r.headSha, unseenFiles: r.unseen ?? [], references: [],
  attempts: (r.attempts ?? []).map((a: string) => ({ reference: a, tracker: 'Git Issues', status: 'found' })),
  tasks: r.tasks.map((t: any) => ({ tracker: 'Git Issues', id: t.id, passed: t.passed, textHash: t.textHash,
    requirements: t.reqs.map((q: any) => ({ requirement: q.req, source: q.src, state: q.state, evidence: [], confidence: 'high' })),
    outOfScope: t.oos.map((o: any) => ({ change: o.change, evidence: o.files.map((file: string) => ({ file })) })) })) });
for (let i = 1; i < runs.length; i++) console.log(`${runs[i - 1].createdAt} -> ${runs[i].createdAt} sameHead=${runs[i - 1].headSha === runs[i].headSha} oos ${runs[i - 1].tasks[0].oos.length}->${runs[i].tasks[0].oos.length} sameResult=${sameResult(toRun(runs[i - 1]), toRun(runs[i]))}`);
```
```
== m
2026-11-27T22:09:27.668Z -> 2026-11-27T22:25:03.602Z sameHead=false oos 1->3 sameResult=false
2026-11-27T22:25:03.602Z -> 2026-11-27T22:27:54.534Z sameHead=true oos 3->4 sameResult=false
2026-11-27T22:27:54.534Z -> 2026-11-27T22:50:35.502Z sameHead=true oos 4->4 sameResult=true
== p
2026-11-27T22:09:27.668Z -> 2026-11-27T22:25:03.602Z sameHead=false oos 1->3 sameResult=false
2026-11-27T22:25:03.602Z -> 2026-11-27T22:27:54.534Z sameHead=true oos 3->4 sameResult=false
2026-11-27T22:27:54.534Z -> 2026-11-27T22:50:35.502Z sameHead=true oos 4->4 sameResult=false
```

## C2: business-logic-publisher.service.spec.ts
Merge:
```
npm warn Unknown project config "node-linker". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
Test Suites: 1 passed, 1 total
Tests:       21 passed, 21 total
Snapshots:   0 total
Time:        2.143 s
Ran all test suites matching libs/platform/application/services/business-logic-publisher.service.spec.ts.
```
Mutant (`sameCommit: false` at business-logic-publisher.service.ts:336):
```
  ● BusinessLogicPublisher › carries an out-of-scope acceptance by its files only on the same commit
Tests:       1 failed, 20 passed, 21 total
```
