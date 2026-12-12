// #2157 retest harness: real resolveAddedLineAnchor + patch.ts copied from 5cf4a671a (merge) and 17a8495d6 (first parent).
// calculateCommentStartLine/EndLine copied from libs/common/utils/comment-builder.utils.ts (unchanged by #3008).
// GitLab newLine: merge = lineComment.line; parent = lineComment.start_line ?? lineComment.line (gitlab.service.ts createReviewComment).
import { readFileSync } from 'node:fs';
const variant = process.argv[2]; // merge | parent | mutant
const { resolveAddedLineAnchor } = await import(`./${variant}/resolve-added-line-anchor.ts`);

function norm(s: number, e: number) { return s > e ? { start: e, end: s } : { start: s, end: e }; }
function calcStart(s: number, e: number) { const n = norm(s, e); if (n.start === n.end) return undefined; return n.start + 15 > n.end ? n.start : undefined; }
function calcEnd(s: number, e: number) { const n = norm(s, e); if (n.start === n.end) return n.end; return n.start + 15 > n.end ? n.end : n.start; }
const newLineFor = (c: { start_line?: number; line: number }) =>
  variant === 'parent' ? (c.start_line ?? c.line) : c.line; // mutant keeps the merge's gitlab.service.ts

const changes = JSON.parse(readFileSync(new URL('./mr63-changes.json', import.meta.url), 'utf8'));
const patchOf = (p: string) => changes.find((c: any) => c.new_path === p).diff;
// synthetic: added 13 and 17, context 14-16 and 18-19
const synth = '@@ -10,8 +10,10 @@ export function f() {\n a\n b\n c\n+X13\n d\n e\n f\n+X17\n g\n h\n';
const cases: [string, string, string, number, number, number | null][] = [
  // id, desc, file, start, end, defect line
  ['i1', '!63 report 26-28 (round-1 Mongo range)', 'src/attendance/attendance-report.service.ts', 26, 28, 27],
  ['i2', '!63 at-risk 16-18', 'src/grades/at-risk.ts', 16, 18, 17],
  ['i3', '!63 notifier 19-26', 'src/notifications/guardian-notifier.ts', 19, 26, 25],
  ['i4', '!63 bulk-reassign 34-43', 'src/enrollment/bulk-reassign.ts', 34, 43, 34],
  ['i5', '!63 bulk-reassign 34-41 (GitHub #90 range)', 'src/enrollment/bulk-reassign.ts', 34, 41, 34],
  ['f', 'single line 34-34', 'src/enrollment/bulk-reassign.ts', 34, 34, 34],
  ['ii', 'summary: added start 14, context end 16', 'src/attendance/attendance-summary.ts', 14, 16, 14],
  ['iii', 'summary: context start 12, added end 14', 'src/attendance/attendance-summary.ts', 12, 14, 14],
  ['mid', 'summary: context 13-16 around added 14', 'src/attendance/attendance-summary.ts', 13, 16, 14],
  ['v', 'summary: span 15-17 has no added line', 'src/attendance/attendance-summary.ts', 15, 17, null],
  ['e', 'synthetic: added 13 and 17, range 13-18 (18 context)', 'SYNTH', 13, 18, 17],
  ['g14', 'report 21-35 (end-start=14, ranged)', 'src/attendance/attendance-report.service.ts', 21, 35, null],
  ['g15', 'report 21-36 (end-start=15, 16 lines)', 'src/attendance/attendance-report.service.ts', 21, 36, null],
];
console.log(`variant=${variant}`);
console.log('id | case | range | comment start_line-line | anchor result | GitLab new_line | defect | on defect');
for (const [id, desc, file, s, e, defect] of cases) {
  const patch = file === 'SYNTH' ? synth : patchOf(file);
  let start_line = calcStart(s, e), line = calcEnd(s, e)!;
  const a = resolveAddedLineAnchor(patch, file, { startLine: start_line, line });
  let res: string, nl: number | string;
  if (!a) { res = 'null (discarded-by-code-diff)'; nl = '-'; }
  else { start_line = a.startLine; line = a.line; res = `line=${a.line} startLine=${a.startLine} snapped=${a.snapped}`; nl = newLineFor({ start_line, line }); }
  console.log(`${id} | ${desc} | ${s}-${e} | ${calcStart(s, e)}-${calcEnd(s, e)} | ${res} | ${nl} | ${defect ?? '-'} | ${defect == null || nl === '-' ? '-' : nl === defect ? 'yes' : 'NO'}`);
}
