<!-- kody-business-logic -->
## Kody · Business Logic

**[#22 · Member check-in at the front desk](https://github.com/kodus-olimpo/claude-ares/issues/22)**
To fix: 1 missing requirement
<sub>Task read 2026-12-07 01:51 UTC · at `515f810`</sub>

| | Requirement | In this PR |
|---|---|---|
| ✅ **MET** | `POST /api/checkins` with a `memberId` records a check-in for that member, stamped with the current UTC time, and returns 201 with the new check-in. <sub>AC01</sub> | `src/Ares.Api/CheckIns/CheckInsController.cs:25`, `src/Ares.Api/CheckIns/CheckInsController.cs:45`, `src/Ares.Api/CheckIns/CheckInsController.cs:50` · The endpoint reads the current UTC time from the injected clock, saves the check-in for the given member with that timestamp, and returns 201 with the created check-in. |
| ✅ **MET** | When the member's membership has expired (its `EndsOn` date is before today), the check-in is refused with 403 and nothing is recorded. <sub>AC02</sub> | `src/Ares.Api/CheckIns/CheckInsController.cs:36`, `src/Ares.Api/CheckIns/CheckInsController.cs:38`, `src/Ares.Api/CheckIns/CheckInsController.cs:47` · The latest membership by `EndsOn` is checked against today's date before any check-in is created; an expired membership returns 403 and nothing is saved. |
| ❌ **MISSING** | A second check-in for the same member less than 30 minutes after the previous one is refused with 409, so a double scan at the turnstile does not count twice. <sub>AC03</sub> | `src/Ares.Api/CheckIns/CheckInsController.cs:41` · No evidence in this PR diff of any check of the member's previous check-in: the endpoint always saves a new check-in, so a double scan counts twice. · **Do:** Before saving, look up the member's most recent check-in and, if it happened less than 30 minutes ago, return 409 without recording a new one. |

<sub>Disagree with a line? Reply here and mention @kody. Fixed it? Comment `@kody -v business-logic` and this comment is updated.</sub>
