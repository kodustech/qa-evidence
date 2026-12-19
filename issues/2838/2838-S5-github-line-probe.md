# S5: GitHub accepts the lines the clipped patch offers, refuses a merged-in line

PR https://github.com/kodus-olimpo/claude-2427-trial/pull/4, head B = 71f535c548, file src/qa2838/orders.ts, side RIGHT, `POST /repos/{o}/{r}/pulls/4/comments` with the gh login, 2026-12-19T15:03Z.

| line | what it is | in merge clipped patch (R2) | in first-parent patch | GitHub answer |
|---|---|---|---|---|
| 35 | context line of the PR hunk (`createdAt`), last line of the clipped hunk `@@ -24,12 +24,12 @@` | yes | yes | 201 (comment 4988438465, deleted right after) |
| 107 | `const line = order.lines[i + 1];`, added on main, brought in by the merge | no (hunk dropped) | yes (`@@ -109,7 +109,8 @@`) | 422 `pull_request_review_thread.line` "could not be resolved" |

Line 107 gives exactly the issue's 422. At the first parent it is inside the patch the out-of-diff guard checks, so a finding there would pass the guard and be refused by GitHub.
Kody's own R2 comment 4988430843 sits on line 34 (main's quantity clamp, a context line of the PR diff) and was accepted.
