# #1844 retest 3: harness H1-H8 (local, 0 paid calls)

Harness: `src/h.spec.ts`, run as plain Node (`src/run-node.ts`, one realm) by `run.sh <m|p> <out> [QA_ONLY]`. Real `UpdateCommentsAndGenerateSummaryStage` -> real `CommentManagerService` (real `generateSummaryPR`, `LLM.run`, BYOK transport, 2-attempt retry, chunking; real `updateOverallComment` / `createComment` / `processEndReviewMessageTemplate` / finish markdown with the real `MessageTemplateProcessor`). Failures come from the real producer: black-holed `https://192.0.2.1/v1` (real undici connect timeout, ~21 s per run) or a local OpenAI-compatible server on 127.0.0.1 (`API_ALLOWED_PRIVATE_HOSTS`) answering 401 / 429 insufficient_quota / `{description:"..."}` / prose (NoObjectGenerated); managed model = Fireworks env pointed at the same server. Only the code host is a fake that captures the posted body and description writes. Worktrees at `82125ec3f` and `e059391b4` were created and removed.

| id | verdict | evidence |
|---|---|---|
| H1 | pass | `H1-82125ec3f.txt`: 36 cells (cto/401/quota x default/template/create x clean/findings/partial/failed), all end with `> PR summary: not generated, so the description was left as it was. <cause>`; failed shape keeps `**Reason:**`. 0 description writes. |
| H2 | pass | `H2-82125ec3f.txt`: placeholder managed, placeholder BYOK, NoObjectGenerated (default + template), chunked 2/2 rejected by connect timeout -> line exactly `> PR summary: not generated, so the description was left as it was.`, 0 "Unexpected error"; control single-call cto names the timeout. |
| H3 | pass | `H3-82125ec3f.txt`: collect (PR read 403; REPLACE `getChangedFilesMetadata` 403) -> `…since the pull request could not be read.`; publish (host 403; risk "PR changed") -> `…generated, but it could not be written…`; confirm (read-back 403 after write) -> no line. No cause on any. |
| H4 | pass | `H4-82125ec3f.txt`: summary written / generatePRSummary false / commit NONE / custom-agent-only on ignored files -> no line (model never called in the last three); end OFF / INACTIVE / ONLY_WHEN_OPENED on commit run -> no final comment (by design). |
| H5 | pass | `H5-82125ec3f.txt`: Ultra line, blank line, summary line, once each (default + template); end-only and start+end template with every comment refused -> "Code Review Completed, but its comments could not be posted" + summary line. |
| H6 | pass (harness can fail) | parent `e059391b4`: 59 rows, 0 summary lines (`H6-parent-e059391b4.txt`). M1 (template branch passes `ultraInfoLine`): 14 template rows lose the line (`H6-M1.*`). M2 (UNKNOWN guard removed): 5 H2 rows show "Unexpected error while running the code review" (`H6-M2.*`). |
| H7 | pass | `H7-specs.txt`: 6 suites, 207/207 at `82125ec3f`. |
| H8 | C2 (known, not a fail) | `H8-82125ec3f.txt`: pt-BR body "Revisão da Kody Concluída…" + English summary line. |

Known items reproduced (not new): failed review with a non-LLM critical error shows `**Reason:** Couldn't connect … 192.0.2.1:443 …` (the summary's cause) — C3: `git show 2.2.18:libs/code-review/pipeline/stages/finish-comments.stage.ts` lines 472-478 fill `lastReviewError` from the summary classification and line 499 renders it as the failed reason. Same cause printed twice on that failed comment (Reason + summary line) — C2.

Key line (H1 cto default clean): `> PR summary: not generated, so the description was left as it was. Couldn't connect to the provider (openai_compatible): the connection to 192.0.2.1:443 timed out after 10 s. If it keeps failing, check the base URL.`
