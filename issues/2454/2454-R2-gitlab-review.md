# R2: GitLab claude-athena MR !53 (jr-claude-gitlab), review with retired keys only in the repository kodus-config.yml

Setup: root `kodus-config.yml` = `suggestionControl: {groupingMode: smart, limitationType: pr, maxSuggestions: 3, severityLevelFilter: critical, applyFiltersToKodyRules: true}`, prefer-file on, stored config clean. Kody Rule (low) on `qa2454/**`: no console.log. BYOK DeepSeek V4.1 Flash via LiteLLM, effort low. MR: https://gitlab.com/sartorijr/claude-athena/-/merge_requests/53

Provider: 1 inline comment (critical, security, SQL injection) + the "Code Review Completed" note.

Mongo `pullRequests` (number 53, claude-athena), 17 suggestions: {'None/sent': 1, 'discarded-by-severity/not_sent': 16}
No `discarded-by-quantity`, `discarded-by-clustering` or `prioritized-by-clustering`.
- critical / security / priorityStatus=None / delivery=sent / enrollment.service.ts:31 | SQL injection via string interpolation in findByStudentName query
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / enrollment.service.ts:18 | `courses.findOne` returns `null` when the courseId does not exist, and line 22 then dereferences `course.capac
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / enrollment.service.ts:21 | The capacity check uses `taken > course.capacity`, which only rejects once enrollments already exceed capacity
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / enrollment.service.ts:26 | `this.enrollments.save(enrollment)` is not awaited, so the method returns the entity before the insert complet
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / enrollment.service.ts:21 | The count-check and the subsequent insert are separate awaited calls with no transaction or lock, so two concu
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / enrollment.service.ts:44 | `withdraw` decrements `course.enrolledCount`, but `enroll` (lines 17-29) never increments it and the capacity 
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / enrollment.service.ts:4 | `./enrollment.entity` and `./course.entity` do not exist in the repo, so `Enrollment`, `Course`, `@InjectRepos
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / grades.controller.ts:10 | Pagination slices at `p * s` while `page` defaults to 1, so the first request (`page=1`) returns `slice(20, 40
- medium / performance / priorityStatus=discarded-by-severity / delivery=not_sent / grades.controller.ts:12 | `findAll()` loads every grade row into memory and only then slices in the controller, so each request material
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / grades.controller.ts:28 | When `grades` is empty, `total / grades.length` divides by zero and returns `NaN`, which is serialized as `{"a
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / grades.controller.ts:2 | `./grades.service` does not exist in the repo, so `GradesService` is an unresolved symbol: the controller fail
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / grades.controller.ts:20 | An out-of-range score returns `{ error: ... }` from a POST handler that answers 200 (via `@HttpCode(200)`), so
- low / kody_rules / priorityStatus=discarded-by-severity / delivery=not_sent / grades.controller.ts:19 | console.log used in grades controller instead of Nest Logger
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / tuition.service.ts:15 | `invoices.get(invoiceId)` returns `undefined` for an unknown invoice id, so `if (invoice.paid)` dereferences u
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / tuition.service.ts:19 | `balanceCents` is read into `current`, then updated after an awaited `setTimeout`, so two concurrent `pay` cal
- medium / bug / priorityStatus=discarded-by-severity / delivery=not_sent / tuition.service.ts:25 | `Math.max(siblings * 0.1, 0.3)` returns the larger value, so a single sibling yields a 30% discount and the re
- high / bug / priorityStatus=discarded-by-severity / delivery=not_sent / tuition.service.ts:14 | `amountCents` is never validated, so a negative or over-amount payment still adds to `balanceCents` while `inv

`observability_logs_ts`:
```
2026-12-05T17:06:09.365Z AgentReviewStage [AGENT] Post-classification severity filter: 16 suggestions below critical threshold removed (applyFiltersToKodyRules=true)
```
Window 17:01-17:12Z: 0 lines matching `Invalid code review settings|is not a function|Cannot read properties`; no error-level line for this org (warn only: DEDUP-GUARD embedding fallback, "No valid suggestions to aggregate").
