// #2157 retest 3 harness (fix #3029, merge 3cbce2e1 vs first parent 3cbce2e1^1).
// Real code copied with `git show`: resolve-added-line-anchor.ts, patch.ts (both commits), gitlab-line-range.ts (merge only; absent at parent).
// Modelled from the merge source (not in the copied files):
//   - calculateCommentStartLine/EndLine (libs/common/utils/comment-builder.utils.ts, unchanged by #3029)
//   - stage loop create-file-comments.stage.ts:513-561 (anchor on the incremental patch, then resolveGitlabRange on the full MR patch)
//   - gate gitlab.service.ts:2974-2982 (start_line/line still equal the range ends + versions[0].head_commit_sha === commit.sha)
//   - retry ladder commentManager.service.ts:1848-1891 (attempt 2: start_line = line; attempt 3: line = start_line; gitlabRange kept in the spread)
// Variants: merge | parent | mA1 (stage resolves on the incremental patch) | mA2 (util: drop `end?.added`) | mA3 (gate without head check) | mB2 (util: `-` does not advance oldPos)
import { readFileSync } from 'node:fs';
const variant = process.argv[2];
const dir = { merge: 'merge', parent: 'parent', mA1: 'merge', mA2: 'mA2', mA3: 'merge', mB2: 'mB2' }[variant]!;
const { resolveAddedLineAnchor } = await import(`./${dir}/resolve-added-line-anchor.ts`);
const rangeUtil = variant === 'parent' ? null : await import(`./${dir}/gitlab-line-range.ts`);

function norm(s: number, e: number) { return s > e ? { start: e, end: s } : { start: s, end: e }; }
function calcStart(s: number, e: number) { const n = norm(s, e); if (n.start === n.end) return undefined; return n.start + 15 > n.end ? n.start : undefined; }
function calcEnd(s: number, e: number) { const n = norm(s, e); if (n.start === n.end) return n.end; return n.start + 15 > n.end ? n.end : n.start; }

const here = (p: string) => new URL(p, import.meta.url);
const mr63 = JSON.parse(readFileSync(here('./mr63-changes.json'), 'utf8'));
const mr65 = JSON.parse(readFileSync(here('./mr65-changes.json'), 'utf8'));
const p63 = (f: string) => mr63.find((c: any) => c.new_path === f).diff;
const p65 = (f: string) => mr65.find((c: any) => c.new_path === f).diff;
const syn = (f: string) => readFileSync(here(`./synth/${f}`), 'utf8');
const RPT = 'src/attendance/attendance-report.service.ts', ATR = 'src/grades/at-risk.ts', BLK = 'src/enrollment/bulk-reassign.ts', NTF = 'src/notifications/guardian-notifier.ts', SUM = 'src/attendance/attendance-summary.ts';
const renamed = '@@ -1,4 +1,6 @@\n export function grade(x: number) {\n-  return x;\n+  const y = x * 2;\n+  return y;\n+  // done\n }\n \n';

type Case = { id: string; desc: string; path: string; incr: string; full: string | null; s: number; e: number; defect: number | null; head?: boolean; attempt?: 1 | 2 | 3 };
const cases: Case[] = [
  // stored ranges from 2026-12-12 (Mongo relevantLinesStart/End of !64/!66/!65 and round-1 !63 headers); full = incremental = the MR diff (first review)
  { id: 'r64a', desc: '!64 report 26-30', path: RPT, incr: p63(RPT), full: p63(RPT), s: 26, e: 30, defect: 27 },
  { id: 'r64b', desc: '!64 bulk-reassign 34-43', path: BLK, incr: p63(BLK), full: p63(BLK), s: 34, e: 43, defect: 34 },
  { id: 'r64c', desc: '!64 at-risk 15-18', path: ATR, incr: p63(ATR), full: p63(ATR), s: 15, e: 18, defect: 17 },
  { id: 'r64d', desc: '!64 notifier parentEmail 25 (single)', path: NTF, incr: p63(NTF), full: p63(NTF), s: 25, e: 25, defect: 25 },
  { id: 'r64e', desc: '!64 notifier swallowed failure 23-31', path: NTF, incr: p63(NTF), full: p63(NTF), s: 23, e: 31, defect: null },
  { id: 'r66a', desc: '!66 at-risk 16-18', path: ATR, incr: p63(ATR), full: p63(ATR), s: 16, e: 18, defect: 17 },
  { id: 'r63a', desc: '!63 report 26-28 (round 1)', path: RPT, incr: p63(RPT), full: p63(RPT), s: 26, e: 28, defect: 27 },
  { id: 'r63b', desc: '!63 notifier 19-26 (round 1)', path: NTF, incr: p63(NTF), full: p63(NTF), s: 19, e: 26, defect: 25 },
  { id: 'r65a', desc: '!65 summary 14-15 (end on context 15)', path: SUM, incr: p65(SUM), full: p65(SUM), s: 14, e: 15, defect: 14 },
  { id: 'r65b', desc: '!65 summary 23 (single)', path: SUM, incr: p65(SUM), full: p65(SUM), s: 23, e: 23, defect: 23 },
  // synthetic shapes
  { id: 's1', desc: 'context start 12 + added end 14, deleted line before 14', path: SUM, incr: p65(SUM), full: p65(SUM), s: 12, e: 14, defect: 14 },
  { id: 's2', desc: 'context start 20 + added end 23, deleted line before 23', path: SUM, incr: p65(SUM), full: p65(SUM), s: 20, e: 23, defect: 23 },
  { id: 's3', desc: 'context 13-16 around added 14 (end on context)', path: SUM, incr: p65(SUM), full: p65(SUM), s: 13, e: 16, defect: 14 },
  { id: 's4', desc: 'start 5 above hunk @@ -11,7 (end added 14)', path: SUM, incr: p65(SUM), full: p65(SUM), s: 5, e: 14, defect: 14 },
  { id: 's5', desc: 'range across two hunks 14..23 (gap 18-19 not in diff)', path: SUM, incr: p65(SUM), full: p65(SUM), s: 14, e: 23, defect: null },
  { id: 's6', desc: 'two hunks, synthetic full_B 7..17', path: SUM, incr: syn('full_B.patch'), full: syn('full_B.patch'), s: 7, e: 17, defect: null },
  { id: 's7', desc: 'no-newline marker inside hunk, range 3-5', path: 'nn.ts', incr: syn('nonewline.patch'), full: syn('nonewline.patch'), s: 3, e: 5, defect: null },
  { id: 's8', desc: 'header without counts @@ -1 +1,3 @@, range 1-3', path: 'h.ts', incr: '@@ -1 +1,3 @@\n-a\n+x\n+y\n+z\n', full: '@@ -1 +1,3 @@\n-a\n+x\n+y\n+z\n', s: 1, e: 3, defect: null },
  { id: 's9', desc: 'renamed file (new path), context start 1 + added end 4 after a deleted line', path: 'src/grades/grade-new-name.ts', incr: renamed, full: renamed, s: 1, e: 4, defect: null },
  { id: 's10', desc: '16 lines 21-36 (cap)', path: RPT, incr: p63(RPT), full: p63(RPT), s: 21, e: 36, defect: null },
  { id: 's11', desc: '15 lines 21-35', path: RPT, incr: p63(RPT), full: p63(RPT), s: 21, e: 35, defect: null },
  { id: 's12', desc: 'INCREMENTAL: anchor on A..B patch, range on base..B patch, 30-33 (old shift 3)', path: SUM, incr: syn('incr_AB.patch'), full: syn('full_B.patch'), s: 30, e: 33, defect: 32 },
  { id: 's13', desc: 'INCREMENTAL without full diff (fetch failed -> undefined)', path: SUM, incr: syn('incr_AB.patch'), full: null, s: 30, e: 33, defect: 32 },
  { id: 's14', desc: 'revert: line added in incremental but context in full (end 4)', path: 'rv.ts', incr: '@@ -1,3 +1,4 @@\n a\n b\n c\n+d\n', full: '@@ -1,4 +1,4 @@\n a\n b\n c\n d\n', s: 2, e: 4, defect: null },
  { id: 's15', desc: 'attempt 2 of the ladder (start_line = line)', path: RPT, incr: p63(RPT), full: p63(RPT), s: 26, e: 30, defect: 27, attempt: 2 },
  { id: 's16', desc: 'attempt 3 of the ladder (line = start_line)', path: RPT, incr: p63(RPT), full: p63(RPT), s: 26, e: 30, defect: 27, attempt: 3 },
  { id: 's17', desc: 'head mismatch (push during review)', path: RPT, incr: p63(RPT), full: p63(RPT), s: 26, e: 30, defect: 27, head: false },
];

const out: any[] = [];
for (const c of cases) {
  let startLine = calcStart(c.s, c.e), line = calcEnd(c.s, c.e)!;
  const a = resolveAddedLineAnchor(c.incr, c.path, { startLine, line });
  if (!a) { out.push({ id: c.id, desc: c.desc, range: `${c.s}-${c.e}`, discarded: true }); continue; }
  startLine = a.startLine; line = a.line;
  let gitlabRange: any;
  if (rangeUtil) {
    const src = variant === 'mA1' ? c.incr : (c.full ?? '');
    gitlabRange = rangeUtil.resolveGitlabRange(src, { startLine, line });
  }
  // retry ladder
  let lc: any = { path: c.path, start_line: startLine, line, ...(gitlabRange && { gitlabRange }) };
  if (c.attempt === 2) lc = { ...lc, start_line: lc.line };
  if (c.attempt === 3) lc = { ...lc, line: lc.start_line };
  const headOk = c.head !== false;
  const r = lc.gitlabRange;
  const gate = variant === 'mA3'
    ? r && lc.start_line === r.start.line && lc.line === r.end.line
    : r && lc.start_line === r.start.line && lc.line === r.end.line && headOk;
  const lineRange = gate ? rangeUtil!.buildGitlabLineRange(lc.path, r) : undefined;
  const newLine = lc.line;
  const inside = c.defect == null ? null : lineRange ? lineRange.start.newLine <= c.defect && c.defect <= lineRange.end.newLine : newLine === c.defect;
  out.push({ id: c.id, desc: c.desc, range: `${c.s}-${c.e}`, sent: `${lc.start_line ?? '-'}..${lc.line}`, snapped: a.snapped, newLine, lineRange: lineRange ?? null, defect: c.defect, defectCovered: inside });
}
console.log(JSON.stringify({ variant, cases: out }));
