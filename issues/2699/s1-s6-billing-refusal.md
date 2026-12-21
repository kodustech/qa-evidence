# #2699 S1 + S6 — Billing refusal logged on QA (jr-claude-forgejo, Forgejo/Codeberg)

Backend `/health` `ff10e161e7` (contains merge `10887e8cf6`). License L1: `active` / `teams_byok` / 0 seats (set 14:44:36Z, PR opened 15:02:32Z after the 15-min billing cache). Auto-assign enabled.

- PR: https://codeberg.org/kodus/claude-athena/pulls/51 (author `sartorijr`, Codeberg id 1663383)
- `automation_execution` `e2b261b2-…`: `skipped`, PR 51, 15:02:39Z, `User Not Licensed — Assign seat to user`
- Kody's comment on PR 51 at 15:02:41Z: `## Kodus license not found` (no-license notice) and a 👎 reaction on the PR
- `billing.user_licenses` for the org licence: no row (seat not written)

## Sequence (observability_logs_ts, org d1be5448-…)

| timestamp | component | message |
|---|---|---|
| 2026-12-21T15:02:40.074Z | PermissionValidationService | User not licensed |
| 2026-12-21T15:02:40.814Z | AutoAssignLicenseUseCase | Auto-assigning license to user 1663383 |
| 2026-12-21T15:02:40.867Z | LicenseService assignLicense | Billing refused the seat |
| 2026-12-21T15:02:40.868Z | ValidatePrerequisitesStage | User not licensed but company has licenses |

## S6: the full `Billing refused the seat` document (UUIDs shortened)

Attribute keys: `component, gitTool, integrationId, organizationId, organizationName, originalCorrelationId, refusals, teamId, userGitId`. No email, no `editedBy`, no token, no billing `user` object: only ids, `gitTool` and `refusals[{gitId, reason}]`.

```json
{
 "timestamp": "2026-12-21T15:02:40.867Z",
 "level": "warn",
 "message": "Billing refused the seat",
 "component": "LicenseService assignLicense",
 "correlationId": "153d659f-…",
 "correlationIdSynthetic": true,
 "tenantId": "d1be5448-…",
 "executionId": null,
 "sessionId": null,
 "metadata": {
  "component": "LicenseService assignLicense",
  "level": "warn",
  "organizationId": "d1be5448-…",
  "teamId": "dd476ab6-…",
  "tenantId": "d1be5448-…"
 },
 "attributes": {
  "teamId": "dd476ab6-…",
  "integrationId": "366419b0-…",
  "organizationId": "d1be5448-…",
  "organizationName": "jr-claude-forgejo",
  "userGitId": "1663383",
  "gitTool": "forgejo",
  "refusals": [
   {
    "gitId": "1663383",
    "reason": "Não há mais licenças disponíveis"
   }
  ],
  "component": "LicenseService assignLicense",
  "originalCorrelationId": null
 },
 "error": null,
 "createdAt": "2026-12-21T15:02:40.867Z"
}
```

## Other documents of the run

```json
[
 {
  "timestamp": "2026-12-21T15:02:40.074Z",
  "level": "warn",
  "message": "User not licensed",
  "component": "PermissionValidationService",
  "correlationId": "94ad388d-…",
  "correlationIdSynthetic": true,
  "tenantId": "d1be5448-…",
  "executionId": null,
  "sessionId": null,
  "metadata": {
   "component": "PermissionValidationService",
   "level": "warn",
   "organizationId": "d1be5448-…",
   "teamId": "dd476ab6-…",
   "tenantId": "d1be5448-…"
  },
  "attributes": {
   "organizationAndTeamData": {
    "teamId": "dd476ab6-…",
    "integrationId": "366419b0-…",
    "organizationId": "d1be5448-…",
    "organizationName": "jr-claude-forgejo"
   },
   "userGitId": "1663383",
   "component": "PermissionValidationService",
   "organizationId": "d1be5448-…",
   "teamId": "dd476ab6-…",
   "originalCorrelationId": null
  },
  "error": null,
  "createdAt": "2026-12-21T15:02:40.074Z"
 },
 {
  "timestamp": "2026-12-21T15:02:40.814Z",
  "level": "info",
  "message": "Auto-assigning license to user 1663383",
  "component": "AutoAssignLicenseUseCase",
  "correlationId": "35f136e3-…",
  "correlationIdSynthetic": true,
  "tenantId": "d1be5448-…",
  "executionId": null,
  "sessionId": null,
  "metadata": {
   "component": "AutoAssignLicenseUseCase",
   "level": "info",
   "organizationId": "d1be5448-…",
   "teamId": "dd476ab6-…",
   "tenantId": "d1be5448-…"
  },
  "attributes": {
   "teamId": "dd476ab6-…",
   "integrationId": "366419b0-…",
   "organizationId": "d1be5448-…",
   "organizationName": "jr-claude-forgejo",
   "userGitId": "1663383",
   "prCount": 2,
   "component": "AutoAssignLicenseUseCase",
   "originalCorrelationId": null
  },
  "error": null,
  "createdAt": "2026-12-21T15:02:40.814Z"
 },
 {
  "timestamp": "2026-12-21T15:02:40.868Z",
  "level": "warn",
  "message": "User not licensed but company has licenses",
  "component": "ValidatePrerequisitesStage",
  "correlationId": "2bbcf1f1-…",
  "correlationIdSynthetic": true,
  "tenantId": "d1be5448-…",
  "executionId": null,
  "sessionId": null,
  "metadata": {
   "component": "ValidatePrerequisitesStage",
   "level": "warn",
   "organizationId": "d1be5448-…",
   "teamId": "dd476ab6-…",
   "tenantId": "d1be5448-…"
  },
  "attributes": {
   "organizationAndTeamData": {
    "teamId": "dd476ab6-…",
    "integrationId": "366419b0-…",
    "organizationId": "d1be5448-…",
    "organizationName": "jr-claude-forgejo"
   },
   "prNumber": 51,
   "userGitId": "1663383",
   "autoAssignReason": "ASSIGNMENT_FAILED",
   "repository": {
    "id": "2929808",
    "name": "kodus/claude-athena",
    "(rest)": "omitted: provider repository object"
   }
  },
  "error": null,
  "createdAt": "2026-12-21T15:02:40.868Z"
 }
]
```