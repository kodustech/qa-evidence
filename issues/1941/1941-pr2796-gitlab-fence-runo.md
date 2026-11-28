# #1941 / PR #2796: GitLab `>>>` quote, live on runo

Env: own runo, self-hosted profile, code at `5ed19a5ab` (branch `fix/1941-gitlab-fence-quote`); worker restarted after its bundle rebuilt, bundle checked for the new reader (`quoteFenceClose`). GitLab token integration on a private test project (MR !3), GitHub token integration on a private test repo (PR #10, tracker Git Issues, task #9). Model DeepSeek V4 Flash (OpenAI-compatible, env). All notes posted through the API.

## GitLab, MR !3 (2026-11-28 UTC)

| # | Note | Expected | Result |
|---|------|----------|--------|
| A | `>>>` / `@kody please check AC 3` / `>>>` / blank / `thanks` (QA FAIL body, note 4346884122, 18:24:30Z) | silent | job completed, no `Receiving …`, no Kody note |
| C | `> Only users with the agent role can export tickets` / `@kody does the export check the role?` (no blank line: renders inside the quote; note 4346884562, 18:24:45Z) | silent | job completed, no `Receiving …`, no Kody note |
| B | `>>>` / `Only users with the agent role can export tickets` / `>>>` / blank / `@kody which endpoint in this MR does the export, and does it check the role?` (note 4346884957, 18:25:01Z) | answered | `Receiving …` 18:25:04Z, Kody note 4346885811 at 18:25:30Z: "The export is `export_ticket` in `tickets/views.py` … **No, it d…" |

Before the fix (same env, worker still on #2777's reader, 18:04:58Z), B was dropped: job completed with no `Receiving …`. A plain `@kody which endpoint …` note was answered (control).

## GitHub regression, PR #10 (last QA's open item)

`> Rows are sorted by date, then by student name.` / blank / `@kody the name tie-break comes from the data source …` (comment 7243845685, 18:30:45Z). Kody re-checked and replied at 18:31:14Z (comment 7243851922): "still PARTIAL … The Business Logic comment above is updated". `businessValidationRuns`: `{ door: 'command', trigger: 'command', outcome: 'validated', createdAt: 2026-11-28T18:31:13.793Z }`.

Two earlier GitHub tries are not counted: 18:26:11Z ran with the GitLab integration also active on the team, so Git Issues looked for #9 on GitLab (`task_not_found`); 18:28:44Z hit the MCP manager while it restarted ("No task-management MCP …"). Routing (`Receiving …` + `replyClassifier`) was correct in both.

## Worker log (UTC)

```
2026-11-28 18:24:31.047 +0000  WEBHOOK_PROCESSING job 1757aa31-f83c-42a6-8771-8932a9eb7e6b completed successfully
2026-11-28 18:24:49.158 +0000  WEBHOOK_PROCESSING job a199bc8f-2080-4586-a547-7126520f0d97 completed successfully
2026-11-28 18:25:04.274 +0000  Receiving pull request review webhook for conversation
2026-11-28 18:25:04.283 +0000  WEBHOOK_PROCESSING job 140eccce-18d4-4dfa-aee9-f88046d2e352 completed successfully
2026-11-28 18:25:31.076 +0000  Successfully executed conversation flow
2026-11-28 18:25:31.464 +0000  WEBHOOK_PROCESSING job cf8e32a9-183e-4c65-a19a-85405f2dd591 completed successfully
2026-11-28 18:26:13.605 +0000  Receiving pull request review webhook for conversation
2026-11-28 18:26:13.614 +0000  WEBHOOK_PROCESSING job 37c19453-b5d8-4622-b95a-8abdd7062672 completed successfully
2026-11-28 18:26:15.351 +0000  [TRACE] BusinessRulesValidation::replyClassifier
2026-11-28 18:28:49.831 +0000  Receiving pull request review webhook for conversation
2026-11-28 18:28:49.841 +0000  WEBHOOK_PROCESSING job b1376912-9fa1-48da-b02b-e4485b64e204 completed successfully
2026-11-28 18:28:51.083 +0000  [TRACE] BusinessRulesValidation::replyClassifier
2026-11-28 18:28:55.962 +0000  WEBHOOK_PROCESSING job 23f19f13-c4e8-4133-93c1-4f54f2a2b6fd completed successfully
2026-11-28 18:30:50.182 +0000  Receiving pull request review webhook for conversation
2026-11-28 18:30:50.247 +0000  WEBHOOK_PROCESSING job cdeae3d1-b420-4910-a727-0efa9379e699 completed successfully
2026-11-28 18:30:51.775 +0000  [TRACE] BusinessRulesValidation::replyClassifier
2026-11-28 18:31:14.341 +0000  WEBHOOK_PROCESSING job 95dfeeb5-7a17-469e-a389-d3d0567b1b98 completed successfully
2026-11-28 18:31:17.463 +0000  WEBHOOK_PROCESSING job de90a948-a06d-4784-bed8-e49e1c49f89a completed successfully
```

## Offline checks

- Compared against the CommonMark reference parser (commonmark.js 0.31.2) on 430k random quote-first comments built from paragraph, heading, list, code fence, HTML, indent, tab and CRLF pieces: 0 mismatches. Bodies with a `>>>` line are left out, since that fence is GitLab-only.
- Against comrak with GitLab multi-line quotes and GFM tables on (40k bodies): the 12 remaining mismatches are a list item followed by indented code, or a `>>>` line inside a `>` quote. In all of them Kody stays silent where the mention renders outside the quote. None of them answers a mention that renders inside the quote.
- 1 MB worst cases (fence pairs, nested fences, 250k quote lines, table rows, list items): ≤ 90 ms each. The first commit's fence search took ~12 s on 1 MB of `>>>` lines.
