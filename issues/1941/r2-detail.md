# #1941 retest 2: scenario detail (2026-11-28)

Long form of the QA comment. Corrections after audit: every comment (all providers) was posted through the API; S8 is blocked by #2779; Git Issues also covers GitLab/Bitbucket/Forgejo (GitLab dispute not run: paid cap); GitLab `>>>` fenced quote FAIL in r2-ar2-*.

Deployed: PR #2777, merge `7b1c6fcf2` (first parent `4de195ecd`). Live tests ran on QA backend `5c13e3a39` (restart 2026-11-28 16:02:07Z), which contains #2777 and #2784 (`0dec26ae3`). #2784 changes only how a Git Issues task id is built (`git-issues.tracker.ts`, `custom-mcp.tracker.ts`, `task-finder.ts`, `task-resolver.ts`); it does not touch the webhook gates, `codeCommentMarkers.ts`, `chatWithKodyFromGit.use-case.ts`, `command.ts` or the replies service. So the routing results below come from #2777. The `#43` task id after a re-check comes from #2784. Model: DeepSeek V4.1 Flash via LiteLLM, effort low. Tracker: Git Issues on GitHub only (Bitbucket's issues API returns 410, and the other slot orgs have no tracker connected). Every comment was posted through the API.

**Tested**
1. Open item from the 2026-11-27 FAIL, a quote-first reply on GitHub. Issue #43 (3 ACs) and PR #44 `Closes #43`. The auto review posted the BL comment (MET / PARTIAL / MISSING AC 3 / 1 NOT IN TASK). I then posted the same comment that was dropped twice on 27/11: `> Only users with the teacher role can download the export`, blank line, `@kody this is done in the guard, see qa1941/roles.guard.ts`. Kody re-checked and replied "…AC 3 … still MISSING … The Business Logic comment above is updated". A new run was saved with `trigger: command` and task `#43`, and the BL comment's `updated_at` moved. Proof: `Receiving pull request review webhook for conversation` → `Extracted PR information` {claude-athena, 44} → `BusinessRulesValidation::replyClassifier`. At the first parent the gate is false for this body. The harness shows the classifier is reached only through the 4-word run of AC 3: with `sharesWords` removed, the comment goes to the chat.
2. A mention only inside the quote (`> @kody please check AC 3`, blank line, `thanks, looks fine`) stays silent on all five providers: a webhook arrives, but there is no `Receiving …`, no reply and no run.
3. `> …` followed by `@kody review` (GitHub) is neither a chat nor a review: no `start command detected`, and no new review comments.
4. Quoting Kody's footer, then `@kody -v business-logic` (GitHub): Kody re-checked against `#43`, taken from `Closes #43`, and replied "Business logic re-checked…". The run's only reference is `git_issue:43`, not an inline task made of the footer text. In the harness, `commandArgument` of this body is `undefined` at the merge and the footer tail at the first parent.
5. Gate and routing on the other providers. I posted `> what does this change do to the export?`, blank line, `@kody which files does this MR touch?` on each:
   - **GitLab** MR !23: answered with the MR's files. The 27/11 `files.map` / `commits is not iterable` errors did not appear (last seen 2026-11-27 19:25Z).
   - **Bitbucket** PR #23: answered.
   - **Azure** PR #223: answered. The body reached the gate with a raw `>`, so Azure does not send `&gt;`.
   - **Forgejo** PR #23: passed the gate (`Extracted PR information`) but got no answer. A plain `@kody` gets no answer either; see Observations.
   - On every provider the answer addresses the question after the quote.
6. Light regression on GitHub. The state-only dispute (`@kody AC 3 MISSING is wrong: …`) and `@kody` first with the quote below are both still handled as dispute re-checks, each with a `command` run and the BL comment edited. A plain `@kody which files does this PR touch?` reaches `Extracted PR information` and, as before, gets no chat answer in the Conversation tab: the GitHub chat answers only inside review threads.
7. Harness, `7b1c6fcf2` vs `4de195ecd`. The 4 changed specs: 131/131 at the merge; 5 fail at the first parent (all new #2777 cases). A mutant (`withoutLeadingQuote` = identity) fails the same 5. A 25-body matrix: CRLF, `>>`, indented `>`, `>x`, `>` empty lines inside the block, and tab before `>` are stripped at the merge only. Whole-body quote, quote → text → `@kody`, `&gt;` and empty bodies stay dropped. Quote then `@kody -v <agent>` passes the gate now but ends as UNKNOWN with no run and no answer, the same end result as before.

Evidence: [live logs](https://kodustech.github.io/qa-evidence/issues/1941/r2-live.md) · [harness](https://kodustech.github.io/qa-evidence/issues/1941/r2-harness.md) · [BL comment](https://kodustech.github.io/qa-evidence/issues/1941/r2-p1-bl-comment.md) · [runs PR #44](https://kodustech.github.io/qa-evidence/issues/1941/r2-s4-runs.json) · replies: [GitLab](https://kodustech.github.io/qa-evidence/issues/1941/r2-s5-reply.md), [Bitbucket](https://kodustech.github.io/qa-evidence/issues/1941/r2-s6-comments.md), [Azure](https://kodustech.github.io/qa-evidence/issues/1941/r2-s7-thread.md) · [Forgejo logs](https://kodustech.github.io/qa-evidence/issues/1941/r2-s8-fulllogs.json)

**Not exercised**
- A business-logic dispute on GitLab, Bitbucket, Azure and Forgejo: no tracker can be read there from the slot orgs. Those providers prove the gate and routing only.
- A comment produced by each UI's own "Quote reply": the comments were posted by API. On GitHub the body matches the 27/11 repro byte for byte.
- Langfuse: not used, because its keys point to production.

**Observations**
- Forgejo: Kody never answers a PR comment, quoted or not. `Unsupported platform type: FORGEJO` is logged 7 times and `Extracted PR information` shows `pullRequestNumber 0`, because `getPullRequestNumber` and `getCommentId` have no Forgejo case (`chatWithKodyFromGit.use-case.ts:1744-1772`, `:2066-2082`). It is the same at `4de195ecd`, so #2777 did not cause it. Tracked by #2779.
- Bitbucket: a reply that quotes a Kody answer carries the visible chip `kody|code-review`. `isKodyComment` (`reply-thread.ts:82-102`) then treats the reply as Kody's own and ignores it ("Comment made by Kody … Ignoring."). This predates #2777. Candidate issue.
- After the footer rerun, the reply said "the result changed" although the states and the task id were identical. Only the NOT IN TASK row was reworded by the model (`sameTaskVerdict`, `run-mapping.ts`). The 27/11 cause (task id `owner/repo#31` vs `#31`) is gone with #2784. `801abb56d` (#2788), deployed after this run, targets the rewording; not tested here.
- A lazy-continuation line (`> q` immediately followed by `@kody x`) is counted as a mention, although GitHub renders it inside the quote.

**QA state changed**
- `jr-claude-github`: Git Issues installed for the run, then removed (only Kodus MCP left, as before).
- `kodus-olimpo/claude-athena`: issue #43 and PR #44 created, then closed; branch deleted.
- Azure PR #223: reactivated for the run (no review was triggered), then abandoned again.
- Comments added on the closed GitLab !23, Bitbucket #23 and Forgejo #23.
- No setting, BYOK or license changed. Paid runs: 8 (1 review, 4 GitHub re-checks, 3 conversations).
