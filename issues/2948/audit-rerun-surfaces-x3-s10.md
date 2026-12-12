# Surfaces side by side: X3 (PR-A #3) and S10 (PR-E #4)

## X3: PR-A #3 after the push at 15:25:34 (automatic review off, newest run `skipped`)
- Decision comment, edited by the cron at 2026-12-12T15:28:03Z (from the GitHub edit history; the executor read the same text at ~15:30 but did not save it):
```
<!-- kodus-conditional-approval -->
**Automatic approval held**

Kody's assessment:
> The latest review did not complete.
```
- Card at ~15:30 (`s6-pra-card-after-push-2.png`):
```
APPROVAL DECISION
No policy matched
No approval policy matched.
23 minutes ago
Hide details

This decision is for commit 55f900e. The PR is now at 31517be. Run a new review to update it.

From an earlier review. The latest finished review stored no decision.

Docs title rule
Not matched
The eligibility instruction did not match.
```
- Decision API at 15:30:10 (`s6-pra-decision-api-nameonly.json`): `decision.kind` = out-of-scope (the 15:24 recheck of run 39898e3e), `isLatestRun` = false, `currentHeadSha` = 31517be. PR list: no chip for PR #3 (the chip renders only approve/hold, and the stored current decision is out-of-scope). Note: the `list` field in that file came from a probe that read the wrong field name (`currentApprovalDecision`, always null); the correct field `approvalDecision` was read from 15:36 on (`s8-pra-decision-api.json`).

## S10: PR-E #4 after the push at 15:41:21 (already approved by Kody at 15:39:03)
- GitHub reviews now: [('sartorijr', 'APPROVED', '2026-12-12T15:39:03Z', '98b0cda')]
- Decision comment (unchanged since 2026-12-12T15:39:06Z, read again now):
```
<!-- kodus-conditional-approval -->
**Automatic approval completed**

Kody's assessment:
> Approved by policy `Docs title rule`.
```
- Card at ~15:43 (`s10-pre-card.png`):
```
APPROVAL DECISION
Held
The PR already has an approval, so Kody did not approve again.
1 minute ago
Hide details
Docs title rule
Matched

The PR title starts with the required exact prefix [docs].

Tin
```
- PR list row #4 at ~16:00 (`s11-pr-list.png`, second row): chip **Approval held**, status Success.
