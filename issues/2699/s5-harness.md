# #2699 S5 — local harness: real `libs/ee/license/license.service.ts` at merge `10887e8cf6` vs first parent `54b84406ad`

Only `AxiosLicenseService.post` (billing HTTP) and the logger are stubbed. Billing answers copied from kodus-service-billing `OrganizationLicenseService.assignLicensesToUsers` (201 `{successful: UserLicense[], failed: [{user: SeatRequest, error}]}`, `user` = the entry Kodus sent). Harness: [run.js](run.js).

| case | return (merge) | return same at first parent | request body same | warn at merge | warn at first parent |
|---|---|---|---|---|---|
| a assign, no free seat | `false` | True | True | `Billing refused the seat` | none |
| a2 assign, enum refusal text (pre-billing-#63 prod) | `false` | True | True | `Billing refused the seat` | none |
| a3 assign ok | `true` | True | True | none | none |
| b release, one already inactive | `{"revoked": ["111"], "failed": ["222"]}` | True | True | `Billing refused to release the seats` | none |
| c release all ok | `{"revoked": ["111", "222"], "failed": []}` | True | True | none | none |
| d1 assign, billing 500 | `false` | True | True | none | none |
| d2 release, billing 500 | `{"revoked": [], "failed": ["111"]}` | True | True | none | none |

## Log documents at merge

### a assign, no free seat
```json
[
 {
  "level": "warn",
  "message": "Billing refused the seat",
  "metadata": {
   "organizationId": "org-1",
   "teamId": "team-1",
   "integrationId": "conn-1",
   "userGitId": "1663383",
   "gitTool": "forgejo",
   "refusals": [
    {
     "gitId": "1663383",
     "reason": "Não há mais licenças disponíveis"
    }
   ]
  }
 }
]
```
### a2 assign, enum refusal text (pre-billing-#63 prod)
```json
[
 {
  "level": "warn",
  "message": "Billing refused the seat",
  "metadata": {
   "organizationId": "org-1",
   "teamId": "team-1",
   "integrationId": "conn-1",
   "userGitId": "1663383",
   "gitTool": "forgejo",
   "refusals": [
    {
     "gitId": "1663383",
     "reason": "invalid input value for enum billing.user_licenses_git_tool_enum: \"forgejo\""
    }
   ]
  }
 }
]
```
### a3 assign ok
```json
[]
```
### b release, one already inactive
```json
[
 {
  "level": "warn",
  "message": "Billing refused to release the seats",
  "metadata": {
   "organizationId": "org-1",
   "teamId": "team-1",
   "integrationId": "conn-1",
   "gitTool": "forgejo",
   "failedGitIds": [
    "222"
   ],
   "refusals": [
    {
     "gitId": "222",
     "reason": "Não é possível reativar uma licença que não está desativada"
    }
   ]
  }
 }
]
```
### c release all ok
```json
[]
```
### d1 assign, billing 500
```json
[
 {
  "level": "error",
  "message": "AssignLicense not working",
  "metadata": {
   "organizationId": "org-1",
   "teamId": "team-1",
   "integrationId": "conn-1",
   "userGitId": "1663383",
   "provider": "FORGEJO"
  }
 }
]
```
### d2 release, billing 500
```json
[
 {
  "level": "error",
  "message": "UnassignLicenses not working",
  "metadata": {
   "organizationId": "org-1",
   "teamId": "team-1",
   "integrationId": "conn-1",
   "userGitIds": [
    "111"
   ]
  }
 }
]
```

## Mutant (merge with `reason: entry?.error` removed)

refusals = `[{"gitId": "1663383"}]`: the reason disappears, so the harness can fail.
