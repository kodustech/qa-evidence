<!-- note 4346778241 2026-11-28T17:33:34.106Z -->
I went looking for AC 3 so I could check against the actual text — it isn't in the PR description (`Adds the monthly attendance summary.`), the README, `AGENTS.md`, or anywhere else in the repo, so I can't confirm against the written criterion. If you paste AC 3 here I'll verify it line by line.

Meanwhile, here's what `src/attendance/monthly.ts` actually does, with the points most likely to be what AC 3 is about:

**1. `absent` counts everything that isn't `present` (line 15)**
`const absent = inMonth.length - present;` treats every non-present record as an absence — including future dates within the month, holidays, and excused/justified absences if those ever appear in the data. If AC 3 says anything like "only count recorded school days" or distinguishes justified absences, this fails. If the AC assumes records only exist for days already marked, it passes by construction — that's the ambiguity I'd need the AC text to resolve.

**2. `rate` is a percentage here, a ratio next door**
`monthlyAttendance` returns `rate` in `0..100` with one decimal (line 16), while `qa2671/attendance.ts:9` returns `attendanceRate` as `0..1`. Two functions named "rate" for the same domain concept with different units is a real trap for whoever consumes this. Same for the empty case: `qa2671` returns `0`, here `0` too — but `0%` and "no data" are different facts, and if AC 3 mentions the empty-month behavior, `0` may be wrong (should arguably be `null`/`N/A`).

**3. Month matching is string-prefix based (line 14)**
`r.date.startsWith(month + '-')` works for `"2026-11"` and silently returns an empty summary for `"2026-11-01"`, `"11/2026"`, or a zero-padded mismatch. No validation, so a bad call produces `{present: 0, absent: 0, rate: 0}` rather than an error — easy to misread as "no absences".

**4. No tests** — `AGENTS.md` asks for tests on changed behavior, and there's no `monthly.test.ts` in the PR.

Two things worth noting: the record shape differs from the existing `AttendanceRecord` in `qa2671/attendance.ts:2` (this one adds `date`), so you now have two incompatible `AttendanceRecord` interfaces in the repo; and the PR is still marked Draft.

Paste AC 3 and I'll give you a straight pass/fail per clause.

<!-- kody-codereview -->
<!-- kody-conversation -->

<!-- note 4346777356 2026-11-28T17:33:07.728Z -->
>>>
@kody please check AC 3
>>>

thanks

<!-- note 4346772371 2026-11-28T17:30:47.268Z -->
I checked the code, but I have to be upfront: **AC 3 isn't stated anywhere I can reach.** The PR description is just "Adds the monthly attendance summary," and the repo has no acceptance-criteria document (`README.md`, `AGENTS.md`, and `qa2671/` are the only non-source files, and none of them list ACs). So I can't confirm a pass/fail against AC 3's wording — I'd be guessing. If you paste the three criteria (or point me at the ticket for `qa2681`), I'll verify it line by line.

That said, here's what the diff actually does, and where I'd expect an AC for a "monthly attendance summary" to break:

`src/attendance/monthly.ts:14-19`
```ts
const inMonth = records.filter((r) => r.date.startsWith(month + '-'));
const present = inMonth.filter((r) => r.present).length;
const absent = inMonth.length - present;
const rate = inMonth.length === 0? 0: Math.round((present / inMonth.length) * 1000) / 10;
```

Candidate gaps, in the order I'd rank them as likely AC 3:

1. **It's not a per-student summary.** `AttendanceRecord` carries `studentId` (line 2) and the function never reads it — every record is pooled together. Any criterion of the form "for each student, show present/absent days and rate for the month" fails outright. This is the biggest one.
2. **`absent` counts records, not school days.** `inMonth.length - present` (line 17) only counts absences that have a row. If a student simply has no record for a day, that day is invisible and the rate is inflated. If AC 3 says "out of the month's school days," this is wrong.
3. **`rate` has two incompatible definitions in the same codebase.** Here it's a percentage with one decimal (`Math.round(x * 1000) / 10`), while `qa2671/attendance.ts:8-11` returns a 0–1 fraction. Whatever AC 3 specifies (95.2 vs 0.952 vs 0.95), one of the two is off.
4. **Empty month returns `rate: 0`**, which reads as 0% attendance rather than "no data." If the criterion distinguishes those, it should be `null`/`n/a`.
5. **Month matching is string-prefix only** (line 15) — no validation, so `2026-3` silently matches nothing instead of `2026-03`.
6. **No tests.** `AGENTS.md` requires tests for changed behavior; this adds none.

Note also that the PR is a Draft and shows as `closed` on GitLab, and `src/directory/guardian-phone.ts` is unrelated to attendance — worth confirming that's meant to ride along in this PR (`AGENTS.md`: "Keep each PR to one subject").

<!-- kody-codereview -->
<!-- kody-conversation -->

<!-- note 4346771326 2026-11-28T17:30:14.873Z -->
>>>
@kody please check AC 3
>>>

thanks