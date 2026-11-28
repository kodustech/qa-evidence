#!/bin/bash
# Builds the local "origin" git repo used as clone URL by the fake E2B provider.
# Commits: F (base) -> I (merge 1: rename, delete, add) -> J (merge 2: disjoint add/modify). main starts at F.
set -e
D=$1; rm -rf "$D"; mkdir -p "$D/src"; cd "$D"
git init -q -b main; git config user.email qa@example.invalid; git config user.name qa
cat > src/unchanged.ts <<'X'
export function schoolTerm(): string {
    return '2026-1';
}
X
cat > src/students.ts <<'X'
import { schoolTerm } from './unchanged';
import { lateFee } from './billing';

export class StudentService {
    enroll(name: string): string {
        return `${schoolTerm()}:${name}`;
    }
    totalTuition(months: number): number {
        return months * 100 + lateFee(months);
    }
}
X
cat > src/billing.ts <<'X'
export function lateFee(months: number): number {
    return months > 3 ? 25 : 0;
}
X
cat > src/archive.ts <<'X'
import { StudentService } from './students';
export function archiveStudent(s: StudentService, name: string): string {
    return 'archived:' + s.enroll(name);
}
X
git add -A; git commit -qm F; git tag F
cat > src/students.ts <<'X'
import { schoolTerm } from './unchanged';
import { lateFee } from './billing';
import { applyScholarship } from './scholarship';

export class StudentService {
    enroll(name: string): string {
        return `${schoolTerm()}:${name}`;
    }
    tuitionDue(months: number): number {
        return applyScholarship(months * 100 + lateFee(months));
    }
}
X
cat > src/scholarship.ts <<'X'
export function applyScholarship(amount: number): number {
    return Math.round(amount * 0.8);
}
X
git rm -q src/archive.ts; git add -A; git commit -qm I; git tag I
cat > src/attendance.ts <<'X'
import { schoolTerm } from './unchanged';
export function markPresent(student: string): string {
    return `${schoolTerm()}:present:${student}`;
}
X
cat >> src/billing.ts <<'X'
export function invoiceTotal(items: number[]): number {
    return items.reduce((a, b) => a + b, 0);
}
X
git add -A; git commit -qm J; git tag J
git update-ref refs/heads/main F; git checkout -q main
git config receive.denyCurrentBranch ignore
echo "F=$(git rev-parse F) I=$(git rev-parse I) J=$(git rev-parse J)"
