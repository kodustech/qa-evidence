# #3165 S15 / R1 — cloud regression: Kody Issues on QA (jr-claude-2889)

QA backend `ff10e161e7` (`/health` at 14:00Z and 14:14Z). Org `jr-claude-2889` (trial, BYOK: openai_compatible via LiteLLM, default model DeepSeek V4.1 Flash effort low, model id `bc4d5d46…`, credential `122ca38a…`; no repository model override; Kody Issues auto-create on).

1. 14:02:29Z opened https://github.com/kodus-olimpo/claude-2889-a/pull/11 (new `src/guardians/guardian-contact.service.ts`: `guardians.find((g) => g.isPrimary)` dereferenced without a check).
2. 14:04Z Kody posted 2 findings: "Dereference of undefined primary guardian crashes invoice notification" (high, line 27) and "notifyInvoiceIssued has no callers, so invoice emails are never sent" (medium, line 36).
3. 14:09:00Z closed the PR unmerged.

## Logs (`observability_logs_ts`, org 21094b8d-…)
```
2026-12-21T14:09:03.203Z info KodyIssuesManagementService Starting issue processing for closed PR#11
2026-12-21T14:09:17.112Z info KodyIssuesManagementService Cache cleared for organization 21094b8d-8ee0-49bd-9ce3-f09f72e732c8
```

## Issues written (Mongo `issues`)
| id | created | updated | status | severity | title | PR |
|---|---|---|---|---|---|---|
| 6b2932ff18ca5a25ebf730aa | 14:09:03.213Z | 14:09:03.213Z | open | high | Dereference of undefined primary guardian crashes invoice notification | 11 |
| 6b2932ff18ca5a25ebf730ab | 14:09:03.214Z | 14:09:17.103Z | resolved | medium | notifyInvoiceIssued has no callers, so invoice emails are never sent | 11 |

New file, no earlier open issue: both suggestions became issues directly (no merge call). The resolve step then checked them against the closed PR's code with one model call and marked the second resolved.

## The model call (`observability_telemetry`, span KodyIssuesAnalysisService::resolveExistingIssues, 2026-12-21T14:09:03.245Z, 13856 ms, status ok)
```json
{
 "serviceName": "kodus-worker",
 "prNumber": 11,
 "type": "byok",
 "organizationId": "21094b8d-8ee0-49bd-9ce3-f09f72e732c8",
 "gen_ai.response.model": "openai_compatible:opencode_go/deepseek-v4.1-flash",
 "byokModelId": "bc4d5d46-6f1e-46f4-8c37-345117e2cc53",
 "credentialId": "122ca38a-74cc-45e6-a93e-380b6318c1c9",
 "route": "codeReview",
 "usedFallback": false,
 "gen_ai.run.name": "KodyIssuesAnalysisService::resolveExistingIssues",
 "gen_ai.usage.input_tokens": 2464,
 "gen_ai.usage.output_tokens": 1778,
 "tu": {
  "isByok": true,
  "sys": false,
  "model": "opencode_go/deepseek-v4.1-flash",
  "credentialId": "122ca38a-74cc-45e6-a93e-380b6318c1c9",
  "input": 2464,
  "output": 1778,
  "total": 4242,
  "reasoning": 1425,
  "cacheRead": 0,
  "cacheWrite": 0,
  "area": "other",
  "route": "codeReview"
 }
}
```
It ran on the org's own BYOK model and credential (route `codeReview`, `isByok: true`), as before the PR on cloud: the cloud gate already returned the trial org's slot.
