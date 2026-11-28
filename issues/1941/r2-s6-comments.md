<!-- comment 913713371 created 2026-11-28T16:41:32.643809+00:00 parent 913713368 -->
`kody|code-review` **Files touched by MR #23** — just one, and it's brand new:

- `src/attendance/monthly.ts` — added, 19 lines, 0 deletions

**What it does to the export**

The file adds three new exports, all local to `monthly.ts`:

- `AttendanceRecord` — interface: `studentId`, `date` (`YYYY-MM-DD`), `present`
- `MonthlyAttendance` — interface: `present`, `absent`, `rate`
- `monthlyAttendance(records, month)` — filters `records` by `r.date.startsWith(month + '-')`, counts present/absent, and returns `rate` as a percentage rounded to one decimal (`0` when there are no records in the month)

What it does *not* do is change any existing export surface: the diff modifies no other file, so no barrel/index file (e.g. `src/attendance/index.ts`) was updated. If the package's public entry point is an index that re-exports the attendance module, `monthlyAttendance` and its two types won't be reachable from that entry point until someone adds the re-export — consumers would have to import from the deep path `src/attendance/monthly`.

One caveat on that last point: I couldn't open the repository checkout in this conversation, so I only know what the MR diff shows. I couldn't verify whether an index file exists or how the package entry point is wired. If you confirm there's an `index.ts` under `src/attendance`, I can tell you exactly what line is missing — but the diff alone says nothing was touched outside `monthly.ts`.

<!-- comment 913713368 created 2026-11-28T16:41:29.553131+00:00 parent None -->
> what does this change do to the export?

@kody which files does this MR touch?