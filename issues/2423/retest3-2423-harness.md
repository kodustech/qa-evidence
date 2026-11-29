# #2423 retest 3: local harness (fix 82125ec3f = m, first parent b5b1b321f = p)

Real modules (`carry-over.ts`, `runs/run-mapping.ts`, `render.ts`), stored QA runs from the previous rounds.

## S1 GitLab !27 label toggle replay (m)
```
2026-11-28T20:59:00.304Z -> 2026-11-28T21:00:09.324Z sameHead=false sameResult=false
2026-11-28T21:00:09.324Z -> 2026-11-28T21:00:42.232Z sameHead=true sameResult=true
2026-11-28T21:00:42.232Z -> 2026-11-28T21:01:31.607Z sameHead=true sameResult=true
```

## S1 GitLab !27 label toggle replay (p)
```
2026-11-28T20:59:00.304Z -> 2026-11-28T21:00:09.324Z sameHead=false sameResult=false
2026-11-28T21:00:09.324Z -> 2026-11-28T21:00:42.232Z sameHead=true sameResult=false
2026-11-28T21:00:42.232Z -> 2026-11-28T21:01:31.607Z sameHead=true sameResult=false
```

## S2/S3 _was met_ and acceptance across label toggle (m)
```
== S2 real !27: run1 (2afc85a, "AC3: ..." met) -> run2 (7a95c01, "..." partial), sameCommit=false
OK   AC3 previousState: got="met" expected="met"
rendered AC3 line: | 🟡 **PARTIAL** | the guardian receives an email that names the late fee and the new invoice total <sub>AC03</sub> | _was met_ |
OK   AC3 line has _was met_: got=true expected=true
== S3 acceptance across label toggle
OK   labeled accepted -> unlabeled sameCommit=true: carried accepted.by: got="nina" expected="nina"
OK   labeled accepted -> unlabeled sameResult(prev, carried now) same head: got=true expected=true
OK   labeled accepted -> unlabeled sameCommit=false: carried accepted.by: got="nina" expected="nina"
OK   unlabeled accepted -> labeled sameCommit=true: carried accepted.by: got="nina" expected="nina"
OK   unlabeled accepted -> labeled sameResult(prev, carried now) same head: got=true expected=true
OK   unlabeled accepted -> labeled sameCommit=false: carried accepted.by: got="nina" expected="nina"
OK   mixed met->partial + label drop: previousState: got="met" expected="met"
OK   mixed met->partial + label drop: sameResult same head: got=false expected=false
OK   label toggle, acceptance lost (prev accepted, now not): sameResult: got=false expected=false
mismatches 0
```

## S2/S3 _was met_ and acceptance across label toggle (p)
```
== S2 real !27: run1 (2afc85a, "AC3: ..." met) -> run2 (7a95c01, "..." partial), sameCommit=false
DIFF AC3 previousState: got=undefined expected="met"
rendered AC3 line: | 🟡 **PARTIAL** | the guardian receives an email that names the late fee and the new invoice total <sub>AC03</sub> |  |
DIFF AC3 line has _was met_: got=false expected=true
== S3 acceptance across label toggle
DIFF labeled accepted -> unlabeled sameCommit=true: carried accepted.by: got=undefined expected="nina"
DIFF labeled accepted -> unlabeled sameResult(prev, carried now) same head: got=false expected=true
DIFF labeled accepted -> unlabeled sameCommit=false: carried accepted.by: got=undefined expected="nina"
DIFF unlabeled accepted -> labeled sameCommit=true: carried accepted.by: got=undefined expected="nina"
DIFF unlabeled accepted -> labeled sameResult(prev, carried now) same head: got=false expected=true
DIFF unlabeled accepted -> labeled sameCommit=false: carried accepted.by: got=undefined expected="nina"
DIFF mixed met->partial + label drop: previousState: got=undefined expected="met"
OK   mixed met->partial + label drop: sameResult same head: got=false expected=false
OK   label toggle, acceptance lost (prev accepted, now not): sameResult: got=false expected=false
mismatches 9
```

## S4 GitHub #37 split-by-file replay (m)
```
2026-11-27T22:09:27.668Z -> 2026-11-27T22:25:03.602Z sameHead=false oos 1->3 sameResult=false
2026-11-27T22:25:03.602Z -> 2026-11-27T22:27:54.534Z sameHead=true oos 3->4 sameResult=true
2026-11-27T22:27:54.534Z -> 2026-11-27T22:50:35.502Z sameHead=true oos 4->4 sameResult=true
```

## S4 GitHub #37 split-by-file replay (p)
```
2026-11-27T22:09:27.668Z -> 2026-11-27T22:25:03.602Z sameHead=false oos 1->3 sameResult=false
2026-11-27T22:25:03.602Z -> 2026-11-27T22:27:54.534Z sameHead=true oos 3->4 sameResult=false
2026-11-27T22:27:54.534Z -> 2026-11-27T22:50:35.502Z sameHead=true oos 4->4 sameResult=true
```

## S5 + X1 regrouping rules (m)
```
OK   (a) clean split, same head sameResult: got=true expected=true
OK   (b) clean merge, same head sameResult: got=true expected=true
OK   (c) same split after a push sameResult: got=false expected=false
OK   (d1) two parts on the same file (whole on 1 file -> 2 changes on it) sameResult: got=false expected=false
OK   (d2) parts share a file ({a},{a,b} from {a,b}) sameResult: got=false expected=false
OK   (e) a part cites a file outside the whole sameResult: got=false expected=false
OK   (f) change dropped on a file another change also cites sameResult: got=false expected=false
OK   (g) double count: {a,b},{c} -> a, b, {a,b,c} sameResult: got=false expected=false
OK   (h) split of accepted whole: parts accepted.by: got=["nina","nina"] expected=["nina","nina"]
OK   (h) sameResult accepted whole vs carried parts sameResult: got=true expected=true
OK   (h2) same split after a push: parts NOT accepted: got=[null,null] expected=[null,null]
OK   (i) merge of differently accepted parts: merged accepted: got=null expected=null
OK   (i) sameResult sameResult: got=false expected=false
OK   (i2) merge of parts with the SAME acceptance: merged accepted.by: got="nina" expected="nina"
OK   (i3) merge of one accepted + one not: merged accepted: got=null expected=null
OK   (j1) split where one part gains a new file sameResult: got=false expected=false
OK   (j2) clean split plus a new change on a new file sameResult: got=false expected=false
OK   (k) change with no cited file reworded sameResult: got=false expected=false
OK   (k2) split where the whole cites no file sameResult: got=false expected=false
matchRegrouped (a): [[0],[0]]
== X1 extra regrouping shapes
OK   (X1a) split + merge at once: {a},{b},{c,d} -> {a,b},{c},{d} sameResult: got=true expected=true
OK   (X1b) files swapped between changes: {a,b},{c,d} -> {a,c},{b,d} sameResult: got=false expected=false
OK   (X1c) overlapping wholes: {a,b},{b,c} -> {a},{b},{c} sameResult: got=false expected=false
OK   (X1d) split into 3 parts: {a,b,c} -> {a},{b},{c} sameResult: got=true expected=true
OK   (X1e) partial split {a,b,c} -> {a},{b} (c dropped) sameResult: got=false expected=false
OK   (X1f) split whose part carries an acceptance the whole lacked sameResult: got=false expected=false
mismatches 0
```

## S5 + X1 regrouping rules (p)
```
DIFF (a) clean split, same head sameResult: got=false expected=true
DIFF (b) clean merge, same head sameResult: got=false expected=true
OK   (c) same split after a push sameResult: got=false expected=false
OK   (d1) two parts on the same file (whole on 1 file -> 2 changes on it) sameResult: got=false expected=false
OK   (d2) parts share a file ({a},{a,b} from {a,b}) sameResult: got=false expected=false
OK   (e) a part cites a file outside the whole sameResult: got=false expected=false
OK   (f) change dropped on a file another change also cites sameResult: got=false expected=false
OK   (g) double count: {a,b},{c} -> a, b, {a,b,c} sameResult: got=false expected=false
DIFF (h) split of accepted whole: parts accepted.by: got=[null,null] expected=["nina","nina"]
DIFF (h) sameResult accepted whole vs carried parts sameResult: got=false expected=true
OK   (h2) same split after a push: parts NOT accepted: got=[null,null] expected=[null,null]
OK   (i) merge of differently accepted parts: merged accepted: got=null expected=null
OK   (i) sameResult sameResult: got=false expected=false
DIFF (i2) merge of parts with the SAME acceptance: merged accepted.by: got=null expected="nina"
OK   (i3) merge of one accepted + one not: merged accepted: got=null expected=null
OK   (j1) split where one part gains a new file sameResult: got=false expected=false
OK   (j2) clean split plus a new change on a new file sameResult: got=false expected=false
OK   (k) change with no cited file reworded sameResult: got=false expected=false
OK   (k2) split where the whole cites no file sameResult: got=false expected=false
matchRegrouped (a): absent at this commit
== X1 extra regrouping shapes
DIFF (X1a) split + merge at once: {a},{b},{c,d} -> {a,b},{c},{d} sameResult: got=false expected=true
OK   (X1b) files swapped between changes: {a,b},{c,d} -> {a,c},{b,d} sameResult: got=false expected=false
OK   (X1c) overlapping wholes: {a,b},{b,c} -> {a},{b},{c} sameResult: got=false expected=false
DIFF (X1d) split into 3 parts: {a,b,c} -> {a},{b},{c} sameResult: got=false expected=true
OK   (X1e) partial split {a,b,c} -> {a},{b} (c dropped) sameResult: got=false expected=false
OK   (X1f) split whose part carries an acceptance the whole lacked sameResult: got=false expected=false
mismatches 7
```

## S8 label grammar (m)
```
== stripped (labeled vs plain must match, exact key and similar=false)
OK   strip "AC1: ": got=true expected=true
OK   strip "AC-2 – ": got=true expected=true
OK   strip "[AC1] ": got=true expected=true
OK   strip "(2) ": got=true expected=true
OK   strip "1. ": got=true expected=true
OK   strip "2) ": got=true expected=true
OK   strip "R2 ": got=true expected=true
OK   strip "Requirement 4. ": got=true expected=true
OK   strip "**AC1:** ": got=true expected=true
OK   strip "`AC1`: ": got=true expected=true
OK   strip "- [ ] AC1: ": got=true expected=true
OK   strip "> AC1: ": got=true expected=true
OK   strip "CA1: ": got=true expected=true
OK   strip "RF01: ": got=true expected=true
OK   strip "Critério de aceite 1: ": got=true expected=true
OK   strip "Scenario 1: ": got=true expected=true
OK   strip "Cenário 2: ": got=true expected=true
OK   strip "AC1. ": got=true expected=true
OK   strip "ac 3: ": got=true expected=true
OK   strip "• AC1: ": got=true expected=true
OK   strip "- [x] AC2 - ": got=true expected=true
OK   strip "Acceptance criterion 3: ": got=true expected=true
OK   strip "AC1.2: ": got=true expected=true
== kept (must NOT be stripped)
OK   key("10 items per page") unchanged: got=10 items per page expected=10 items per page
OK   key("1.5 s timeout") unchanged: got=1.5 s timeout expected=1.5 s timeout
OK   key("AC 220 volts") unchanged: got=ac 220 volts expected=ac 220 volts
== must not match
OK   "AC 220 volts" vs "AC 110 volts" similar=true: got=false expected=false
OK   "AC1: count > 10" vs "AC1: count < 10" similar=true: got=false expected=false
OK   "AC1: count > 10" vs "count < 10" similar=true: got=false expected=false
OK   "AC1: must export the CSV" vs "must not export the CSV" similar=true: got=false expected=false
OK   "AC1: retry 3 times" vs "AC1: retry 5 times" similar=true: got=false expected=false
OK   "1. retry 3 times" vs "retry 5 times" similar=true: got=false expected=false
OK   "AC2: page size is 20" vs "AC2: page size is 50" similar=true: got=false expected=false
== probes (report class)
PROBE "AC 12 volts" vs "AC 24 volts": match(similar=false)=true match(similar=true)=true keyA="volts" keyB="volts"
PROBE "R2 bucket stores uploads" vs "R3 bucket stores uploads": match(similar=false)=true match(similar=true)=true keyA="bucket stores uploads" keyB="bucket stores uploads"
PROBE "Step 1: the fee is added once" vs "the fee is added once": match(similar=false)=false match(similar=true)=false keyA="step 1: the fee is added once" keyB="the fee is added once"
PROBE "2. 3 retries max" vs "3 retries max": match(similar=false)=true match(similar=true)=true keyA="3 retries max" keyB="3 retries max"
PROBE "AC1: 3 retries max" vs "AC1: 5 retries max": match(similar=false)=false match(similar=true)=false keyA="3 retries max" keyB="5 retries max"
PROBE "12) items are sorted" vs "items are sorted": match(similar=false)=true match(similar=true)=true keyA="items are sorted" keyB="items are sorted"
PROBE "1.5. the timeout is shown" vs "the timeout is shown": match(similar=false)=true match(similar=true)=true keyA="the timeout is shown" keyB="the timeout is shown"
mismatches 0
```

## S8 label grammar (p)
```
== stripped (labeled vs plain must match, exact key and similar=false)
DIFF strip "AC1: ": got=false expected=true
DIFF strip "AC-2 – ": got=false expected=true
DIFF strip "[AC1] ": got=false expected=true
DIFF strip "(2) ": got=false expected=true
DIFF strip "1. ": got=false expected=true
DIFF strip "2) ": got=false expected=true
DIFF strip "R2 ": got=false expected=true
DIFF strip "Requirement 4. ": got=false expected=true
DIFF strip "**AC1:** ": got=false expected=true
DIFF strip "`AC1`: ": got=false expected=true
DIFF strip "- [ ] AC1: ": got=false expected=true
DIFF strip "> AC1: ": got=false expected=true
DIFF strip "CA1: ": got=false expected=true
DIFF strip "RF01: ": got=false expected=true
DIFF strip "Critério de aceite 1: ": got=false expected=true
DIFF strip "Scenario 1: ": got=false expected=true
DIFF strip "Cenário 2: ": got=false expected=true
DIFF strip "AC1. ": got=false expected=true
DIFF strip "ac 3: ": got=false expected=true
DIFF strip "• AC1: ": got=false expected=true
DIFF strip "- [x] AC2 - ": got=false expected=true
DIFF strip "Acceptance criterion 3: ": got=false expected=true
DIFF strip "AC1.2: ": got=false expected=true
== kept (must NOT be stripped)
OK   key("10 items per page") unchanged: got=10 items per page expected=10 items per page
OK   key("1.5 s timeout") unchanged: got=1.5 s timeout expected=1.5 s timeout
OK   key("AC 220 volts") unchanged: got=ac 220 volts expected=ac 220 volts
== must not match
OK   "AC 220 volts" vs "AC 110 volts" similar=true: got=false expected=false
OK   "AC1: count > 10" vs "AC1: count < 10" similar=true: got=false expected=false
OK   "AC1: count > 10" vs "count < 10" similar=true: got=false expected=false
OK   "AC1: must export the CSV" vs "must not export the CSV" similar=true: got=false expected=false
OK   "AC1: retry 3 times" vs "AC1: retry 5 times" similar=true: got=false expected=false
OK   "1. retry 3 times" vs "retry 5 times" similar=true: got=false expected=false
OK   "AC2: page size is 20" vs "AC2: page size is 50" similar=true: got=false expected=false
== probes (report class)
PROBE "AC 12 volts" vs "AC 24 volts": match(similar=false)=false match(similar=true)=false keyA="ac 12 volts" keyB="ac 24 volts"
PROBE "R2 bucket stores uploads" vs "R3 bucket stores uploads": match(similar=false)=false match(similar=true)=false keyA="r2 bucket stores uploads" keyB="r3 bucket stores uploads"
PROBE "Step 1: the fee is added once" vs "the fee is added once": match(similar=false)=false match(similar=true)=false keyA="step 1: the fee is added once" keyB="the fee is added once"
PROBE "2. 3 retries max" vs "3 retries max": match(similar=false)=false match(similar=true)=false keyA="2. 3 retries max" keyB="3 retries max"
PROBE "AC1: 3 retries max" vs "AC1: 5 retries max": match(similar=false)=false match(similar=true)=false keyA="ac1: 3 retries max" keyB="ac1: 5 retries max"
PROBE "12) items are sorted" vs "items are sorted": match(similar=false)=false match(similar=true)=false keyA="12) items are sorted" keyB="items are sorted"
PROBE "1.5. the timeout is shown" vs "the timeout is shown": match(similar=false)=false match(similar=true)=false keyA="1.5. the timeout is shown" keyB="the timeout is shown"
mismatches 23
```

## S9 200k-char timing (m)
```
OK   200k tabs: requirementKey 1.0 ms, matchPrevious(similar) 3.7 ms
OK   "ac" + 200k spaces: requirementKey 0.5 ms, matchPrevious(similar) 2.0 ms
OK   "x" + 200k "!" + "y": requirementKey 2.0 ms, matchPrevious(similar) 8.6 ms
OK   200k "1.": requirementKey 5.8 ms, matchPrevious(similar) 13.4 ms
OK   "- " x 100k: requirementKey 6.7 ms, matchPrevious(similar) 23.4 ms
OK   "[ ] " x 50k: requirementKey 4.7 ms, matchPrevious(similar) 21.2 ms
OK   "AC" + 200k "-": requirementKey 2.6 ms, matchPrevious(similar) 8.1 ms
OK   "*" x 200k + AC1:: requirementKey 1.8 ms, matchPrevious(similar) 10.6 ms
OK   "( " x 100k: requirementKey 4.4 ms, matchPrevious(similar) 20.9 ms
OK   "ac 1 " x 40k: requirementKey 3.8 ms, matchPrevious(similar) 21.4 ms
```

## S9 200k-char timing (p)
```
OK   200k tabs: requirementKey 0.7 ms, matchPrevious(similar) 1.5 ms
OK   "ac" + 200k spaces: requirementKey 0.2 ms, matchPrevious(similar) 2.3 ms
SLOW "x" + 200k "!" + "y": requirementKey 23641.4 ms, matchPrevious(similar) 80170.1 ms
OK   200k "1.": requirementKey 0.9 ms, matchPrevious(similar) 37.2 ms
OK   "- " x 100k: requirementKey 1.9 ms, matchPrevious(similar) 7.6 ms
OK   "[ ] " x 50k: requirementKey 1.8 ms, matchPrevious(similar) 7.8 ms
SLOW "AC" + 200k "-": requirementKey 0.3 ms, matchPrevious(similar) 46564.3 ms
OK   "*" x 200k + AC1:: requirementKey 0.6 ms, matchPrevious(similar) 1.5 ms
OK   "( " x 100k: requirementKey 6.5 ms, matchPrevious(similar) 9.2 ms
OK   "ac 1 " x 40k: requirementKey 2.1 ms, matchPrevious(similar) 15.6 ms
```

## S10 other readers (m)
```
dispute sameText("AC3: X", "X") = true
dispute sameText("AC3: X.", "**AC3:** X") = true
dispute sameText("AC1: X", "AC2: X") (two labels, same text) = true
acceptedChanges: "1. Adds a Redis cache for refunds" (accepted) -> "Adds a Redis cache for refunds" sameCommit=true: accepted.by=nina
acceptedChanges: "1. Adds a Redis cache for refunds" (accepted) -> "Adds a Redis cache for refunds" sameCommit=false: accepted.by=nina
acceptedChanges by text, other file, new commit ("2. ..." on z.ts): accepted.by=nina (text key is commit/file independent, same as before #2804)
```

## S10 other readers (p)
```
dispute sameText("AC3: X", "X") = false
dispute sameText("AC3: X.", "**AC3:** X") = false
dispute sameText("AC1: X", "AC2: X") (two labels, same text) = false
acceptedChanges: "1. Adds a Redis cache for refunds" (accepted) -> "Adds a Redis cache for refunds" sameCommit=true: accepted.by=nina
acceptedChanges: "1. Adds a Redis cache for refunds" (accepted) -> "Adds a Redis cache for refunds" sameCommit=false: accepted.by=undefined
acceptedChanges by text, other file, new commit ("2. ..." on z.ts): accepted.by=undefined (text key is commit/file independent, same as before #2804)
```

## Mutants at m (reverted)
M1 withoutLabel returns text → S1:
```
2026-11-28T20:59:00.304Z -> 2026-11-28T21:00:09.324Z sameHead=false sameResult=false
2026-11-28T21:00:09.324Z -> 2026-11-28T21:00:42.232Z sameHead=true sameResult=false
2026-11-28T21:00:42.232Z -> 2026-11-28T21:01:31.607Z sameHead=true sameResult=false
```
M2 matchRegrouped returns all undefined → S4:
```
2026-11-27T22:09:27.668Z -> 2026-11-27T22:25:03.602Z sameHead=false oos 1->3 sameResult=false
2026-11-27T22:25:03.602Z -> 2026-11-27T22:27:54.534Z sameHead=true oos 3->4 sameResult=false
2026-11-27T22:27:54.534Z -> 2026-11-27T22:50:35.502Z sameHead=true oos 4->4 sameResult=true
```
M3 drop accountedFor check → S5:
```
DIFF (f) change dropped on a file another change also cites sameResult: got=true expected=false
mismatches 1
```

## S11 jest at m
```
Test Suites: 36 passed, 36 total
Tests:       619 passed, 619 total
```
h2423 (previous retest rows):
```
== sameResult
OK   identical: sameResult=true expected=true
OK   reworded requirement, same textHash: sameResult=true expected=true
OK   AC01 fixed, AC02 broken: sameResult=false expected=false
OK   acceptance added: sameResult=false expected=false
OK   new out-of-scope change: sameResult=false expected=false
OK   description adds SHA-256: sameResult=true expected=true
OK   new commit (headSha differs): sameResult=true expected=true
OK   FIX1 same commit, 2 oos reworded on the same files: sameResult=true expected=true
OK   FIX1b same commit, oos identical: sameResult=true expected=true
OK   FIX1c same commit, reworded, files listed in another order/duplicated: sameResult=true expected=true
OK   FIX2 different commits, same reworded oos -> changed (text only across commits): sameResult=false expected=false
OK   FIX3 same commit, two reworded oos on ONE file -> changed (cannot tell): sameResult=false expected=false
OK   FIX4 same commit, reworded oos now on another file -> changed: sameResult=false expected=false
OK   FIX5 same commit, extra oos added -> changed: sameResult=false expected=false
OK   FIX6 same commit, reworded oos citing no file -> changed: sameResult=false expected=false
OK   FIX7 same commit, acceptance lost on reworded change -> changed: sameResult=false expected=false
OK   FIX8 previous run has no headSha (old run), reworded -> changed: sameResult=false expected=false
== replyFor
OK   PARTIAL passing run, re-check changed (GitLab prev fail): "Business logic re-checked: the result changed, #1 has 1 partial requirement and none missing. The Kody · Business Logic comment on this pull request is updated."
OK   2 PARTIAL, same result: "Business logic re-checked: same result as before, #1 has 2 partial requirements and none missing. The Kody · Business Logic comment on this pull request shows it."
OK   all met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   partial accepted -> met: "Business logic re-checked: same result as before, #1 met. The Kody · Business Logic comment on this pull request shows it."
OK   failed (missing) -> open requirements: "Business logic re-checked: the result changed, #1 has open requirements. The Kody · Business Logic comment on this pull request is updated."
OK   part_of passing with missing: "Business logic re-checked: the result changed, #1 has 1 missing requirement, not failed because the pull request is part of the task. The Kody · Business Logic comment on this pull request is updated."
OK   first run (created) with partial: "Business logic checked. The result is in the Kody · Business Logic comment on this pull request."
== carryOver acceptance
OK   reworded accepted change, sameCommit=true: accepted.by=nina expected=nina
OK   reworded accepted change, sameCommit=false: accepted.by=undefined expected=undefined
mismatches 0
```
