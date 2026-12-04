import fs from 'node:fs';
const m = await import('./carry-merge.ts'), p = await import('./carry-parent.ts');
const runs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(r => r.outcome === 'validated');
const before = runs.find(r => r.trigger === 'accepted').tasks[0].requirements;
const now = runs.at(-1).tasks[0].requirements;
const B = before.map(r => r.requirement), N = now.map(r => r.requirement);
console.log('## Replay of stored live strings: accepted run', runs.find(r=>r.trigger==='accepted').id, 'vs edited-command run', runs.at(-1).id);
console.log('textHash before', runs.find(r=>r.trigger==='accepted').tasks[0].textHash.slice(0,12), 'now', runs.at(-1).tasks[0].textHash.slice(0,12), '-> task edited, exact match only (similar:false)\n');
for (const [tag, x] of [['merge abc37ee2b', m], ['parent 7b60885fd', p]]) {
  const idx = x.matchPrevious(N, B, { similar: false });
  console.log(`### ${tag}`);
  N.forEach((t, i) => {
    const prior = idx[i] === undefined ? undefined : before[idx[i]];
    const accepted = prior?.accepted && now[i].state !== 'met' ? 'ACCEPTED carried' : '-';
    console.log(`- "${t}" <- ${prior ? `"${prior.requirement}"` : 'NO MATCH'} | ${accepted}`);
  });
  const lost = before.filter(r => r.accepted).length - N.filter((t,i)=> idx[i]!==undefined && before[idx[i]].accepted).length;
  console.log(`  acceptances lost: ${lost}; unmatched rows: ${idx.filter(v=>v===undefined).length}\n`);
}
console.log('### S8 (dispute sameText = requirementKey(a) === requirementKey(b)) on stored strings');
const d = 'O relatório pode ser filtrado por turma', l = 'Requisito Funcional 001: O relatório pode ser filtrado por turma';
console.log(`merge: ${m.requirementKey(d) === m.requirementKey(l)} | parent: ${p.requirementKey(d) === p.requirementKey(l)}`);
console.log('\n### S9 ("_was missing_" previousState) on stored strings: labelled row missing before, unlabelled row met now');
for (const [tag, x] of [['merge', m], ['parent', p]]) {
  const i = x.matchPrevious([d], [l], { similar: false })[0];
  console.log(`${tag}: ${i === undefined ? 'no prior -> no previousState, no note' : "prior state 'missing' -> previousState: 'missing' -> _was missing_"}`);
}
