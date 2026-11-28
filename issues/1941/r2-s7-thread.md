<!-- thread 1418 comment 1 published 2026-11-28T16:58:50.45Z updated 2026-11-28T16:58:50.45Z -->
> what does this change do to the export?

@kody which files does this MR touch?

<!-- thread 1418 comment 2 published 2026-11-28T16:58:58.997Z updated 2026-11-28T16:59:09.457Z -->
PR #223 (`qa2681-prF` → `main`) touches **3 files**, all under `src/attendance/`:

| File | What's in it |
|---|---|
| `src/attendance/attendance.ts` | `AttendanceRecord` type and `attendanceRate(records)` |
| `src/attendance/attendance-alerts.ts` | `LOW_ATTENDANCE_THRESHOLD` (75%) and `studentsBelowThreshold(byStudent)` |
| `src/attendance/attendance.spec.ts` | Unit test asserting `attendanceRate` returns `50` for one present / one absent day |

There's no `index.ts` / barrel file in `src/attendance/` and nothing under `src/` re-exports it, so on the earlier question about the export: this change adds no export-surface changes beyond the symbols in those two source files — consumers would have to import from `src/attendance/attendance` and `src/attendance/attendance-alerts` directly.

<!-- kody-codereview -->
<!-- kody-conversation -->