# Review comments Kody posted on the test PR (kodus-qa/qa-3176-trailing-deletion PR 1)

All four came from the first review (PR opened, commit b8208642). The incremental review of commit 25973960 posted no new inline comment.

| created (UTC) | file | line (at b8208642) | side | type | title |
|---|---|---|---|---|---|
| 2026-12-23T21:21:23Z | payments/charge.py | 45 | RIGHT | Bug | Failed capture falls through and raises UnboundLocalError |
| 2026-12-23T21:21:25Z | payments/payout.py | 18 | RIGHT | Bug | Swallowed PayoutFailed causes UnboundLocalError on return |
| 2026-12-23T21:21:28Z | payments/refund.py | 14 | RIGHT | Kody Rules | RefundFailed is swallowed instead of re-raised, hiding gateway failures from the caller |
| 2026-12-23T21:21:31Z | payments/refund.py | 15 | RIGHT | Bug | Swallowed RefundFailed leaves refund_id unbound and aborts batch |

Line 45 of payments/charge.py is the context line right after the removed `raise` (the trailing deletion-only hunk); line 18 of payout.py is the same for the removal-only file; lines 14 and 15 of refund.py sit around its removed `raise`. No comment landed on an added line it does not describe.
