<!-- note 4346647284 2026-11-28T16:35:34.947Z -->
MR #23 touches two files, both newly added (no existing files modified):

**1. `src/attendance/monthly.ts`** (+19 lines)
- Declares `AttendanceRecord` (`studentId`, `date` as `YYYY-MM-DD`, `present`) and `MonthlyAttendance` (`present`, `absent`, `rate`).
- `monthlyAttendance(records, month)` filters records by `date.startsWith(month + '-')`, counts present/absent, and computes `rate` as a percentage rounded to one decimal (`Math.round(present / total * 1000) / 10`), returning `0` when the month has no records.

**2. `src/directory/guardian-phone.ts`** (+5 lines)
- `formatGuardianPhone(digits)` strips non-digits and formats 11-digit numbers as `(XX) XXXXX-XXXX`; anything else is returned as the bare digits.

To your original question about the export: this diff doesn't touch any export code — both files are new modules with no changes to existing export/reporting paths. So the summary is available to be called, but nothing in this MR wires it into an export. If you want, I can check `main` for where exports are assembled to confirm whether these helpers are meant to be picked up there.

No offer to persist anything — this was a read-only question.

<!-- kody-codereview -->
<!-- kody-conversation -->

<!-- note 4346646895 2026-11-28T16:35:23.160Z -->
> what does this change do to the export?

@kody which files does this MR touch?