// S1/S2: candidate lists through the real retrieveForShard at merge vs parent.
// The lookup records every exists() call and answers false, so the slice lists every candidate in order.
const path = require('path');
const RULE = [{ uuid: 'r', contextNeed: { need: 'sibling-file' } }];
async function candidates(label, filename) {
  const { retrieveForShard } = require(path.join(__dirname, 'build', label, 'rule-context.retriever.js'));
  const asked = [];
  const lookup = { available: true, stats: { grep: 0, read: 0, exists: 0, failures: 0 },
    async exists(p) { asked.push(p); return false; }, async grep() { throw new Error('no grep'); }, async read() { throw new Error('no read'); } };
  const ctx = await retrieveForShard({ file: { filename, status: 'modified', patch: '@@ -1,1 +1,1 @@\n-a\n+b' }, rules: RULE, lookup, changedFilenames: [] });
  return { asked, slices: ctx.slices.length, unmet: ctx.unmet.length };
}
const S1 = ['app/main.py', 'qa2313/mirror2313.py', 'main.py', 'a/b/c.py', '/app/main.py', 'src/contests/x.py', 'tests/helpers.py', 'app/tests/util.py', 'app/main.ts', 'app/main'];
const S2 = ['tests/test_main.py', 'app/test_main.py', 'test_main.py', 'app/conftest.py', 'conftest.py', 'app/latest_main.py', 'app/contest_main.py', 'app/test_main.pyi'];
(async () => {
  const out = { S1: {}, S2: {} };
  for (const [sec, list] of [['S1', S1], ['S2', S2]]) for (const f of list) {
    const m = await candidates('merge', f), p = await candidates('parent', f);
    out[sec][f] = { merge: m.asked, parent: p.asked, mergeSlices: m.slices, parentSlices: p.slices, unmet: m.unmet + p.unmet };
  }
  console.log(JSON.stringify(out, null, 1));
})();
