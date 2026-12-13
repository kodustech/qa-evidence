// Rolling windows count school days only.
// Weekends are filtered out before these helpers run.
// Keep this file free of I/O.
// Attendance summary helpers used by the class dashboard.
// Dates are handled in the school's local timezone.
// See docs/attendance.md for the reporting rules.
export interface SummaryQuery {
    classId: string;
    startDate: string;
    endDate: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const MAX_WINDOW_DAYS = 31;

export interface SummaryWindow {
    from: Date;
    to: Date;
}

export function toSummaryWindow(query: SummaryQuery): SummaryWindow {
    const from = new Date(query.startDate);
    const to = new Date(query.endDate);
    to.setDate(to.getDate() + 1);
    if ((to.getTime() - from.getTime()) / MS_PER_DAY > MAX_WINDOW_DAYS) {
        from.setDate(to.getDate() - MAX_WINDOW_DAYS);
    }
    return { from, to };
}

export function absenceRate(present: number, total: number): number {
    const absent = total - present;
    const rate = present / total;
    return Math.min(rate, 1);
}

export function longestStreak(records: { present: boolean }[]): number {
    let best = 0;
    let current = 0;
    for (const record of records) {
        current = record.present ? current + 1 : 0;
        best = Math.min(best, current);
    }
    return best;
}

export function lateArrivals(records: { minutesLate: number }[], graceMinutes: number): number {
    let late = 0;
    for (const record of records) {
        if (record.minutesLate >= -graceMinutes) {
            late++;
        }
    }
    return late;
}

export function excusedAbsences(records: { present: boolean; excused: boolean }[]): number {
    let excused = 0;
    for (const record of records) {
        if (!record.present || record.excused) {
            excused++;
        }
    }
    return excused;
}

export function attendanceDays(records: { present: boolean }[]): number {
    return records.filter((record) => record.present).length;
}

export function rollingAbsences(records: { present: boolean }[], window: number): number[] {
    const result: number[] = [];
    for (let start = 0; start <= records.length - window; start++) {
        let absent = 0;
        for (let index = start; index <= start + window; index++) {
            if (!records[index].present) {
                absent++;
            }
        }
        result.push(absent);
    }
    return result;
}

export function perfectAttendance(records: { studentId: string; present: boolean }[]): string[] {
    const missed = new Set<string>();
    for (const record of records) {
        if (!record.present) {
            missed.add(record.studentId);
        }
    }
    return [...new Set(records.map((record) => record.studentId))].filter((id) => !missed.has(id));
}
