import fs from 'node:fs';
const m = await import('./carry-merge.ts'), p = await import('./carry-parent.ts');
const runs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(r => r.outcome === 'validated');
const [r1, r2, r3] = runs;
const q = (r) => r.tasks[0].requirements.map(x => x.requirement);
const same = (a, b) => r1.tasks[0].textHash === r2.tasks[0].textHash;
console.log('# Round 3 replay on stored PR #80 strings (merge abc37ee2b vs parent 7b60885fd)\n');
console.log(`runs: ${r1.id} (labelled, filter missing) → ${r2.id} (issue unlabelled, dispute) → ${r3.id} (labelled again, fix pushed)`);
console.log(`textHash: ${r1.tasks[0].textHash.slice(0,12)} → ${r2.tasks[0].textHash.slice(0,12)} → ${r3.tasks[0].textHash.slice(0,12)} (each re-check is on an edited task: exact path only)\n`);
const disputed = r1.tasks[0].requirements.find(x => x.state === 'missing').requirement;
console.log('## S8 sameText(disputed text from run 1, each run-2 row) → which row gets `disputed`');
for (const [t, x] of [['merge', m], ['parent', p]]) console.log(`- ${t}: ${JSON.stringify(q(r2).filter(s => x.requirementKey(s) === x.requirementKey(disputed)))}`);
console.log('\n## S9 matchPrevious(run 3, run 2, {similar:false}) → previousState for the filter row');
for (const [t, x] of [['merge', m], ['parent', p]]) {
  const idx = x.matchPrevious(q(r3), q(r2), { similar: false });
  const fi = q(r3).findIndex(s => /turma/.test(s));
  console.log(`- ${t}: indexes ${JSON.stringify(idx)}; filter row prior = ${idx[fi] === undefined ? 'none → no previousState, all rows unmatched → reply would say result changed regardless' : JSON.stringify(r2.tasks[0].requirements[idx[fi]].state) + " → previousState 'missing'"}`);
}
