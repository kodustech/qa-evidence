## S24: in-app notice for 7 unused pauses

- run: `{"organizationId":"org-7","evaluated":7,"paused":7,"failed":0,"skippedRules":{}}`
- emits: 1
- title: `7 Kody rules paused`
- body: `These rules were paused because they are ignored, downvoted or unused: Learned rule number 1, Learned rule number 2, Learned rule number 3, Learned rule number 4, Learned rule number 5 and 2 more. They are skipped on new reviews until you resume them.`
- ctaUrl: `/settings/code-review/global/kody-rules?autoPauseHistory=1`

Single-rule variant:
- title: `Kody rule paused: Learned rule number 1`
- body: `Unused: sent to reviews but flagged nothing in the last 40 days. It is skipped on new reviews until you resume it.`
- ctaUrl: `/settings/code-review/repo-a/kody-rules?rule=r-1`

## S25: weekly digest render

- pause run: `{"organizationId":"org-digest","evaluated":53,"paused":53,"failed":0,"skippedRules":{}}`
- digest sent: 53; a second digest 7 days later sent: 0
- subject: `53 Kody rules were paused since the last digest`
- groups: Ignored (1), Noisy (1), Unused (51)
- "and N more": and 1 more
- reasons: Ignored: 2 of 14 suggestions implemented in the last 30 days. | Noisy: 5 👎 and 1 👍 on 20 suggestions in the last 30 days. | Unused: sent to reviews but flagged nothing in the last 40 days.
- raw state codes visible as text: no
- distinct links (56), first and special ones:
  - `https://qa.web.kodus.io/settings/code-review/repo-a/kody-rules?rule=ign-1`
  - `https://qa.web.kodus.io/settings/code-review/global/kody-rules?rule=noisy-1`
  - `https://qa.web.kodus.io/settings/code-review/repo-a/kody-rules?rule=un-1`
  - `https://qa.web.kodus.io/settings/code-review/repo-a/kody-rules?rule=un-50`
  - `https://qa.web.kodus.io/settings/code-review/global/kody-rules?autoPauseHistory=1`
  - `https://qa.web.kodus.io/settings/code-review/global/kody-rules`
- rule un-51 linked: false
