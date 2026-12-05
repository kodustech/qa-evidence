# S11 local harness: rebaseInterdiff at merge 7b8be1795, first parent, and mutant

Sources: `git show <sha>:libs/code-review/infrastructure/adapters/services/rebase-interdiff.ts` at the merge and its first parent, the `@libs` type import removed, `diff` pointed at node_modules diff@9.0.0. Mutant = merge copy without `result.files.push(file); continue;` in the reverted branch. Inputs are real `git diff base...head` per-file patches (GitHub shape: header stripped to the first `@@`) from a throwaway repo built by build.sh; cases by cases.py. "parent stageOutcome" applies the first parent stage rule (any revertedFiles -> whole-PR review).

## Output
```

=== H1_stored upper own diff unchanged: True
previous files: existing/enrollment.guard.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":[],"revertedFiles":[],"partialFiles":[],"unchangedFiles":10,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Without Changes\""}
parent : {"files":[],"revertedFiles":[],"partialFiles":[],"unchangedFiles":10,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Without Changes\""}
mutant : {"files":[],"revertedFiles":[],"partialFiles":[],"unchangedFiles":10,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Without Changes\""}

=== H1_branch 
previous files: existing/enrollment.guard.ts, lower/report-card.dto.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":[],"revertedFiles":["lower/report-card.dto.ts"],"partialFiles":[],"unchangedFiles":10,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Only Removed Changes - The rebase took the reviewed changes to qa2872/lower/report-card.dto.ts out of the PR\""}
parent : {"files":[],"revertedFiles":["lower/report-card.dto.ts"],"partialFiles":[],"unchangedFiles":10,"uncomparedFiles":0,"stageOutcome":"whole-PR review (interdiff_cannot_represent_removals)"}
mutant : {"files":[],"revertedFiles":["lower/report-card.dto.ts"],"partialFiles":[],"unchangedFiles":10,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Only Removed Changes - The rebase took the reviewed changes to qa2872/lower/report-card.dto.ts out of the PR\""}

=== H2 
previous files: existing/enrollment.guard.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":["upper/grades.service.ts (whole)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"review 1 file(s)"}
parent : {"files":["upper/grades.service.ts (narrowed: +        return grades.length ? total / grades.length : 0;)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":["upper/grades.service.ts"],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"whole-PR review (interdiff_cannot_represent_removals)"}
mutant : {"files":["upper/grades.service.ts (narrowed: +        return grades.length ? total / grades.length : 0;)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":["upper/grades.service.ts"],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"review 1 file(s)"}

=== H3 
previous files: existing/enrollment.guard.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":["upper/attendance.util.ts (narrowed: + | +export function absences(present: number, total: number): number { | +    return Math.max(total - present, 0); | +})","upper/grades.service.ts (whole)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":["upper/attendance.util.ts"],"unchangedFiles":8,"uncomparedFiles":0,"stageOutcome":"review 2 file(s)"}
parent : {"files":["upper/attendance.util.ts (narrowed: + | +export function absences(present: number, total: number): number { | +    return Math.max(total - present, 0); | +})","upper/grades.service.ts (narrowed: +        return grades.length ? total / grades.length : 0;)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":["upper/attendance.util.ts","upper/grades.service.ts"],"unchangedFiles":8,"uncomparedFiles":0,"stageOutcome":"whole-PR review (interdiff_cannot_represent_removals)"}
mutant : {"files":["upper/attendance.util.ts (narrowed: + | +export function absences(present: number, total: number): number { | +    return Math.max(total - present, 0); | +})","upper/grades.service.ts (narrowed: +        return grades.length ? total / grades.length : 0;)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":["upper/attendance.util.ts","upper/grades.service.ts"],"unchangedFiles":8,"uncomparedFiles":0,"stageOutcome":"review 2 file(s)"}

=== H4 
previous files: existing/enrollment.guard.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":[],"revertedFiles":["existing/enrollment.guard.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Only Removed Changes - The rebase took the reviewed changes to qa2872/existing/enrollment.guard.ts out of the PR\""}
parent : {"files":[],"revertedFiles":["existing/enrollment.guard.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"whole-PR review (interdiff_cannot_represent_removals)"}
mutant : {"files":[],"revertedFiles":["existing/enrollment.guard.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Only Removed Changes - The rebase took the reviewed changes to qa2872/existing/enrollment.guard.ts out of the PR\""}

=== H5 
previous files: existing/enrollment.guard.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":["upper/grades2.service.ts (whole)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"review 1 file(s)"}
parent : {"files":["upper/grades2.service.ts (whole)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"whole-PR review (interdiff_cannot_represent_removals)"}
mutant : {"files":["upper/grades2.service.ts (whole)"],"revertedFiles":["upper/grades.service.ts"],"partialFiles":[],"unchangedFiles":9,"uncomparedFiles":0,"stageOutcome":"review 1 file(s)"}

=== H6 
previous files: existing/enrollment.guard.ts, upper/attendance.util.ts, upper/grades.service.ts, upper/seeds/term-1.ts, upper/seeds/term-2.ts, upper/seeds/term-3.ts, upper/seeds/term-4.ts, upper/seeds/term-5.ts, upper/seeds/term-6.ts, upper/seeds/term-7.ts
merge  : {"files":[],"revertedFiles":["upper/seeds/term-1.ts","upper/seeds/term-2.ts","upper/seeds/term-3.ts","upper/seeds/term-4.ts","upper/seeds/term-5.ts","upper/seeds/term-6.ts","upper/seeds/term-7.ts"],"partialFiles":[],"unchangedFiles":3,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Only Removed Changes - The rebase took the reviewed changes to qa2872/upper/seeds/term-1.ts, qa2872/upper/seeds/term-2.ts, qa2872/upper/seeds/term-3.ts, qa2872/upper/seeds/term-4.ts, qa2872/upper/seeds/term-5.ts and 2 more files out of the PR\""}
parent : {"files":[],"revertedFiles":["upper/seeds/term-1.ts","upper/seeds/term-2.ts","upper/seeds/term-3.ts","upper/seeds/term-4.ts","upper/seeds/term-5.ts","upper/seeds/term-6.ts","upper/seeds/term-7.ts"],"partialFiles":[],"unchangedFiles":3,"uncomparedFiles":0,"stageOutcome":"whole-PR review (interdiff_cannot_represent_removals)"}
mutant : {"files":[],"revertedFiles":["upper/seeds/term-1.ts","upper/seeds/term-2.ts","upper/seeds/term-3.ts","upper/seeds/term-4.ts","upper/seeds/term-5.ts","upper/seeds/term-6.ts","upper/seeds/term-7.ts"],"partialFiles":[],"unchangedFiles":3,"uncomparedFiles":0,"stageOutcome":"SKIPPED \"Rebase Only Removed Changes - The rebase took the reviewed changes to qa2872/upper/seeds/term-1.ts, qa2872/upper/seeds/term-2.ts, qa2872/upper/seeds/term-3.ts, qa2872/upper/seeds/term-4.ts, qa2872/upper/seeds/term-5.ts and 2 more files out of the PR\""}

=== H7 reviewedBaseOf
undefined -> undefined
{} -> undefined
{"reviewedBaseBranch":"","reviewedBaseSha":""} -> undefined
{"reviewedBaseBranch":"qa2872/lower"} -> {"branch":"qa2872/lower"}
{"reviewedBaseSha":"abc123"} -> {"sha":"abc123"}
{"reviewedBaseBranch":"qa2872/lower","reviewedBaseSha":"abc123"} -> {"branch":"qa2872/lower","sha":"abc123"}
```

## build.sh
```
#!/bin/bash
# Builds the Setup stack in a throwaway repo and writes GitHub-shaped per-file patches for each case.
set -e
D=$1; rm -rf $D; mkdir -p $D; cd $D; git init -q -b main .
git config user.email qa@example.invalid; git config user.name qa
export GIT_COMMITTER_DATE="2026-12-05T10:00:00Z" GIT_AUTHOR_DATE="2026-12-05T10:00:00Z"
mkdir -p qa2872/existing qa2872/lower qa2872/upper/seeds
cat > qa2872/existing/enrollment.guard.ts <<'T'
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class EnrollmentGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return false;
        }
        return user.enrolled === true;
    }
}
T
git add -A; git commit -qm "main: enrollment guard"
git checkout -qb qa2872/lower
cat > qa2872/lower/report-card.dto.ts <<'T'
export class ReportCardDto {
    studentId: string;
    term: string;
    grades: Record<string, number>;
    comments?: string;
}
T
git add -A; git commit -qm "lower: report card dto"
git checkout -qb qa2872/upper
cat > qa2872/upper/grades.service.ts <<'T'
import { Injectable } from '@nestjs/common';

@Injectable()
export class GradesService {
    average(grades: number[]): number {
        const total = grades.reduce((sum, grade) => sum + grade, 0);
        return total / grades.length;
    }

    highest(grades: number[]): number {
        return Math.max(...grades);
    }

    passed(grades: number[], minimum: number): boolean {
        return this.average(grades) >= minimum;
    }
}
T
cat > qa2872/upper/attendance.util.ts <<'T'
export function attendanceRate(present: number, total: number): number {
    if (total === 0) {
        return 0;
    }
    return present / total;
}

export function isAtRisk(rate: number): boolean {
    return rate < 0.75;
}
T
python3 - <<'P'
p='qa2872/existing/enrollment.guard.ts'; s=open(p).read()
s=s.replace("        return user.enrolled === true;","        if (!user.roles?.includes('student')) {\n            return false;\n        }\n        return user.enrolled === true;")
open(p,'w').write(s)
P
git add -A; git commit -qm "U1: grades, attendance, guard role check"
for i in 1 2 3 4 5 6 7; do printf "export const TERM_$i = { id: 'term-$i', weeks: 12 };\n" > qa2872/upper/seeds/term-$i.ts; done
git add -A; git commit -qm "U2: seeds"
git tag oldLower qa2872/lower; git tag oldUpper qa2872/upper
```

## cases.py
```
#!/usr/bin/env python3
"""Builds each S11 case from the stack in ./repo and writes cases.json with GitHub-shaped file lists."""
import subprocess, json, os, re, sys
R = sys.argv[1]
def g(*a, env=None):
    e = dict(os.environ, GIT_COMMITTER_DATE='2026-12-05T11:00:00Z', GIT_AUTHOR_DATE='2026-12-05T11:00:00Z')
    if env: e.update(env)
    return subprocess.run(['git', '-C', R, *a], capture_output=True, text=True, check=True, env=e).stdout
def files(base, head):
    out = []
    for line in g('diff', '--name-status', '-M', f'{base}...{head}').splitlines():
        parts = line.split('\t'); st = parts[0]
        if st.startswith('R'):
            prev, name = parts[1], parts[2]
        else:
            prev, name = None, parts[1]
        paths = [name] + ([prev] if prev else [])
        raw = g('diff', '-M', '--no-color', f'{base}...{head}', '--', *paths)
        i = raw.find('\n@@'); patch = raw[i+1:] if i >= 0 else ''
        if patch.endswith('\n'): patch = patch[:-1]
        status = {'A': 'added', 'M': 'modified', 'D': 'removed'}.get(st[0], 'renamed')
        f = {'filename': name, 'status': status, 'patch': patch,
             'additions': sum(1 for l in patch.split('\n') if l.startswith('+')),
             'deletions': sum(1 for l in patch.split('\n') if l.startswith('-'))}
        if prev: f['previous_filename'] = prev
        out.append(f)
    return out
def reset():
    g('checkout', '-q', '-f', 'oldUpper'); g('branch', '-f', 'qa2872/lower', 'oldLower'); g('branch', '-f', 'qa2872/upper', 'oldUpper')
def amend_u1(edit, drop_u2=False):
    """Rewrite U1 with edit(), replay U2 unless dropped. Returns new upper sha."""
    reset(); g('checkout', '-q', 'oldUpper~1'); edit(); g('add', '-A'); g('commit', '-q', '--amend', '--no-edit')
    if not drop_u2: g('cherry-pick', 'oldUpper', env={'GIT_COMMITTER_DATE': '2026-12-05T11:00:01Z'})
    return g('rev-parse', 'HEAD').strip()
def sub(path, old, new):
    p = os.path.join(R, path); s = open(p).read(); assert old in s, (path, old); open(p, 'w').write(s.replace(old, new))
cases = {}
prev_stored = files('oldLower', 'oldUpper')
# H1: identical rewrite of lower, restack upper.
reset(); g('checkout', '-q', 'oldLower'); g('commit', '-q', '--amend', '--no-edit', env={'GIT_COMMITTER_DATE': '2026-12-05T12:00:00Z'})
newLower = g('rev-parse', 'HEAD').strip()
g('checkout', '-q', 'oldUpper'); g('rebase', '-q', '--onto', newLower, 'oldLower', env={'GIT_COMMITTER_DATE': '2026-12-05T12:00:01Z'})
newUpper = g('rev-parse', 'HEAD').strip()
cases['H1_stored'] = {'current': files(newLower, newUpper), 'previous': prev_stored,
    'note': f'upper own diff unchanged: {g("diff", f"{newLower}..{newUpper}") == g("diff", "oldLower..oldUpper")}'}
cases['H1_branch'] = {'current': files(newLower, newUpper), 'previous': files(newLower, 'oldUpper')}
# H2: amend edits one reviewed line of grades.service.ts.
fix = lambda: sub('qa2872/upper/grades.service.ts', '        return total / grades.length;', '        return grades.length ? total / grades.length : 0;')
h = amend_u1(fix); cases['H2'] = {'current': files('oldLower', h), 'previous': prev_stored}
# H3: H2 plus a new exported function appended to attendance.util.ts.
def fix3():
    fix(); p = os.path.join(R, 'qa2872/upper/attendance.util.ts'); open(p, 'a').write('\nexport function absences(present: number, total: number): number {\n    return Math.max(total - present, 0);\n}\n')
h = amend_u1(fix3); cases['H3'] = {'current': files('oldLower', h), 'previous': prev_stored}
# H4: guard back to its main content.
def fix4(): g('checkout', 'main', '--', 'qa2872/existing/enrollment.guard.ts')
h = amend_u1(fix4); cases['H4'] = {'current': files('oldLower', h), 'previous': prev_stored}
# H5: rename the added grades.service.ts.
def fix5(): g('mv', 'qa2872/upper/grades.service.ts', 'qa2872/upper/grades2.service.ts')
h = amend_u1(fix5); cases['H5'] = {'current': files('oldLower', h), 'previous': prev_stored}
# H6: drop U2 (7 seed files).
reset(); h = g('rev-parse', 'oldUpper~1').strip(); cases['H6'] = {'current': files('oldLower', h), 'previous': prev_stored}
reset()
json.dump(cases, open(sys.argv[2], 'w'), indent=1)
for k, v in cases.items(): print(k, [f['filename'] + ':' + f['status'] for f in v['current']], v.get('note', ''))
```

## run.ts
```
// Runs the real rebaseInterdiff (merge, first parent, mutant) on the git-derived cases.
import { readFileSync } from 'node:fs';
import { rebaseInterdiff as merge } from './ri-merge.ts';
import { rebaseInterdiff as parent } from './ri-parent.ts';
import { rebaseInterdiff as mutant } from './ri-mutant.ts';
import { reviewedBaseOf } from './reviewed-commit.ts';

const cases = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const listFiles = (names: string[], shown = 5) =>
    names.length > shown ? `${names.slice(0, shown).join(', ')} and ${names.length - shown} more files` : names.join(', ');
const short = (n: string) => n.replace('qa2872/', '');
function summary(r: any, current: any[]) {
    const byName = new Map(current.map((f) => [f.filename, f]));
    return {
        files: r.files.map((f: any) => `${short(f.filename)}${f.patch === byName.get(f.filename)?.patch ? ' (whole)' : ' (narrowed: ' + f.patch.split('\n').filter((l: string) => /^[+-]/.test(l)).join(' | ') + ')'}`),
        revertedFiles: r.revertedFiles.map(short),
        partialFiles: r.partialFiles.map(short),
        unchangedFiles: r.unchangedFiles.length,
        uncomparedFiles: r.uncomparedFiles.length,
        stageOutcome: r.files.length ? `review ${r.files.length} file(s)` : r.revertedFiles.length ? `SKIPPED "Rebase Only Removed Changes - The rebase took the reviewed changes to ${listFiles(r.revertedFiles)} out of the PR"` : 'SKIPPED "Rebase Without Changes"',
    };
}
for (const [name, c] of Object.entries<any>(cases)) {
    console.log(`\n=== ${name} ${c.note ?? ''}`);
    console.log('previous files:', c.previous.map((f: any) => short(f.filename)).join(', '));
    console.log('merge  :', JSON.stringify(summary(merge(c.current, c.previous), c.current)));
    const p = parent(c.current, c.previous);
    console.log('parent :', JSON.stringify({ ...summary(p, c.current), stageOutcome: p.revertedFiles.length ? 'whole-PR review (interdiff_cannot_represent_removals)' : summary(p, c.current).stageOutcome }));
    console.log('mutant :', JSON.stringify(summary(mutant(c.current, c.previous), c.current)));
}
console.log('\n=== H7 reviewedBaseOf');
for (const v of [undefined, {}, { reviewedBaseBranch: '' , reviewedBaseSha: '' }, { reviewedBaseBranch: 'qa2872/lower' }, { reviewedBaseSha: 'abc123' }, { reviewedBaseBranch: 'qa2872/lower', reviewedBaseSha: 'abc123' }])
    console.log(JSON.stringify(v), '->', JSON.stringify(reviewedBaseOf(v as any)));
```
