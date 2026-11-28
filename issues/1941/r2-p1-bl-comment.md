<!-- id 7241932906 created 2026-11-28T16:02:51Z updated 2026-11-28T16:02:51Z -->
<!-- kody-business-logic -->
## Kody · Business Logic

**[#43 · Attendance CSV export](https://github.com/kodus-olimpo/claude-athena/issues/43)**
To fix: 1 missing requirement · also open: 1 partial · 1 change not in the task
<sub>Task read 2026-11-28 16:02 UTC · at `da7627f`</sub>

| | Requirement | In this PR |
|---|---|---|
| ✅ **MET** | AC 1: GET /attendance/export returns a CSV file with one row per student <sub>AC01</sub> | `qa1941/attendance.controller.ts:11`, `qa1941/attendance.controller.ts:14`, `qa1941/attendance.csv.ts:20` · The export route responds with text/csv and an attachment filename, and each attendance record becomes one CSV line. |
| 🟡 **PARTIAL** | AC 2: Each row includes the student name, the class code and the attendance date <sub>AC02</sub> | `qa1941/attendance.csv.ts:21`, `qa1941/attendance.csv.ts:25` · The CSV rows carry the student name and the date, but not the class code: the header is "student_name,date,present" and the row values skip the class code the record holds. · **Do:** Add the class code column to the header and to every row, for example "student_name,class_code,date,present" with record.classCode placed after the name. |
| ❌ **MISSING** | AC 3: Only users with the teacher role can download the export <sub>AC03</sub> | `qa1941/attendance.controller.ts:10` · The export route has no role check or guard, so any caller can download the file. · **Do:** Restrict the export route to users with the teacher role, using the authentication and role guard the application already relies on. |
| ➕ **NOT IN TASK** | Adds a health version endpoint that the task does not mention | `qa1941/health.controller.ts:4`, `qa1941/attendance.module.ts:9` · #43 doesn't ask for it. · Revert it, or reference the task that asks for it. |

<sub>Disagree with a line? Reply here and mention @kody. Fixed it? Comment `@kody -v business-logic` and this comment is updated.</sub>