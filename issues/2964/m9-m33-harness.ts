import { patchBetween, narrowPatchToLines, NEAR_SUGGESTION_LINES, PATCH_TIMEOUT_MS } from './patches.ts';
const out: any = { NEAR_SUGGESTION_LINES, PATCH_TIMEOUT_MS, cases: [] };
const lines = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i + 1));
const base = lines(1500, (i) => `  const v${i} = compute(${i}); // line ${i}`);
// review-time suggestions at 200 (H1) and 1200 (H2)
base[199] = '  if (user == null) return; // H1 loose equality';
base[1199] = '  items.sort(); // H2 mutates input';
// push: fix H1 in place, unrelated edit at 230 (base-branch noise within 40), append 300 lines at end
const after = [...base];
after[199] = '  if (user === null || user === undefined) return; // H1 fixed';
after[229] = '  const v230 = compute(230); // touched by main';
for (let i = 0; i < 300; i++) after.push(`  const extra${i} = ${i};`);
const p = patchBetween(base.join('\n'), after.join('\n'))!;
const hunks = p.split('\n').filter((l) => l.startsWith('@@'));
const nH1 = narrowPatchToLines(p, [{ start: 200 }]);
const nH2 = narrowPatchToLines(p, [{ start: 1200 }]);
const nBoth = narrowPatchToLines(p, [{ start: 200 }, { start: 1200 }]);
out.cases.push({
  name: 'M9 narrowing: fix at 200, noise at 230, append at end',
  hunks,
  narrowedForH1: nH1?.split('\n').filter((l) => l.startsWith('@@')),
  narrowedForH1HasFix: !!nH1?.includes('H1 fixed'),
  narrowedForH1HasAppend: !!nH1?.includes('extra0'),
  narrowedForH2: nH2, // expected null: no hunk within 40 lines of 1200 -> caller records diff_too_large
  narrowedForBoth: nBoth?.split('\n').filter((l) => l.startsWith('@@')),
});
// boundary: a hunk exactly 40 / 41 lines away
const b2 = [...base]; b2[239] = '  // edit at 240';
const p2 = patchBetween(base.join('\n'), b2.join('\n'))!;
const b3 = [...base]; b3[300] = '  // far edit 301';
const p3 = patchBetween(base.join('\n'), b2.join('\n') === '' ? '' : (() => { const x=[...b2]; x[1400]='  // far 1401'; return x.join('\n'); })())!;
out.cases.push({ name: 'boundary', p2hunks: p2.split('\n').filter((l)=>l.startsWith('@@')), near200_single_hunk_returns: narrowPatchToLines(p2, [{ start: 200 }]),
  p3hunks: p3.split('\n').filter((l)=>l.startsWith('@@')), near200_two_hunks: narrowPatchToLines(p3, [{ start: 200 }])?.split('\n').filter((l)=>l.startsWith('@@')) });
// added file (before ''), unchanged file, deletion-only
out.cases.push({ name: 'shapes', unchanged: patchBetween('a\nb\n', 'a\nb\n'), addedFileHeader: patchBetween('', 'x\ny\n')?.split('\n')[0], deletedAllHeader: patchBetween('x\ny\n', '')?.split('\n')[0] });
// M32/M33: whole-file re-indent of a 15k-line file, timeout behaviour
const big = lines(15000, (i) => `    if (a${i} > b${i}) { call${i}(a${i}, b${i}); }`);
const reind = big.map((l) => l.replace(/^    /, '  '));
for (const t of [PATCH_TIMEOUT_MS, 200]) {
  const t0 = Date.now(); const r = patchBetween(big.join('\n'), reind.join('\n'), t); const ms = Date.now() - t0;
  out.cases.push({ name: `15k-line reindent timeout=${t}`, result: r === undefined ? 'undefined (unreadable)' : r === null ? 'null' : `patch ${r.length} chars`, ms });
}
// interleaved edits (worst case for Myers): every other line changed, 6k lines
const alt = lines(6000, (i) => `l${i}`); const alt2 = alt.map((l, i) => (i % 2 ? l + 'x' : l));
{ const t0 = Date.now(); const r = patchBetween(alt.join('\n'), alt2.join('\n')); out.cases.push({ name: '6k interleaved edits default timeout', result: r === undefined ? 'undefined' : `patch ${r?.length}`, ms: Date.now() - t0 }); }
console.log(JSON.stringify(out, null, 1));
