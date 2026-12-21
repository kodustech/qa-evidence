# #2699 S4 — licenses page toggle and "Assign by git ID" for a Forgejo user (QA web)

Org jr-claude-forgejo (teams_byok, 1 seat), Settings → Billing → PR licenses, user `sartorijr` (Codeberg id 1663383). These paths go web server action → billing `assign-license` directly (not through #2927); they depend on the billing enum. Each write read back from `billing.user_licenses` right after:

| step | time (UTC) | UI action | row after (git_id / git_tool / licenseStatus / assignedAt) | page after reload |
|---|---|---|---|---|
| 1 | 15:13 | toggle off | 1663383 / forgejo / inactive / 15:05:47.986 | toggle off, Seats in use 0 of 1 ![](s4-1-off.png) |
| 2 | 15:15 | toggle on | 1663383 / forgejo / active / 15:15:31.937 | toggle on, 1 of 1 ![](s4-2-on.png) |
| 3 | 15:16 | toggle off | 1663383 / forgejo / inactive / 15:15:31.937 | toggle off |
| 4 | 15:17 | Assign by git ID `1663383` ![](s4-4-assign-modal.png) | 1663383 / forgejo / active / 15:17:58.654 | modal closed without an error, toggle on, 1 of 1 ![](s4-4-assign.png) |

No error toast or modal error on any step. "Assign by git ID" also records the id in `auto_license_assignment.manuallyAssignedIds` (`["1663383"]`), as designed for the revocation cron.
The red "OpenAI-compatible is rate limiting your key" banner is the org's BYOK health notice (the S2/S3 reviews on that key succeeded); unrelated to this change.
