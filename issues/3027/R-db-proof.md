# DB proof read 2026-12-21T23:18:18Z, backend 39671509ee

## Mongo codeReviewSettingsLog user-status docs for org A since 21:00Z: 6
- 2026-12-21T23:05:14.707Z User Disabled gitId=17408306 status=inactive userName='sartorijr92' teamId=<teamA> level=global actor={'userId': '<ownerA>', 'userEmail': '<email>'} | User <email> disabled license for user "sartorijr92" (17408306)
- 2026-12-21T23:05:39.379Z User Enabled gitId=17408306 status=active userName='sartorijr92' teamId=<teamA> level=global actor={'userId': '<ownerA>', 'userEmail': '<email>'} | User <email> enabled license for user "sartorijr92" (17408306)
- 2026-12-21T23:06:05.555Z User Enabled gitId=2 status=active userName='2' teamId=<teamA> level=global actor={'userId': '<ownerA>', 'userEmail': '<email>'} | User <email> enabled license for user "2" (2)
- 2026-12-21T23:07:00.839Z User Disabled gitId=4 status=inactive userName='4' teamId=<teamA> level=global actor={'userId': '<ownerA>', 'userEmail': '<email>'} | User <email> disabled license for user "4" (4)
- 2026-12-21T23:07:20.250Z User Enabled gitId=4 status=active userName='4' teamId=<teamA> level=global actor={'userId': '<ownerA>', 'userEmail': '<email>'} | User <email> enabled license for user "4" (4)
- 2026-12-21T23:08:12.499Z User Disabled gitId=4 status=inactive userName='Stripe seat change' teamId=<teamA> level=global actor={'userId': '', 'userEmail': 'system@kodus.ai'} | User system@kodus.ai disabled license for user "Stripe seat change" (4)

## Mongo codeReviewSettingsLog user-status docs for org B since 21:00Z: 1
- 2026-12-21T23:04:35.561Z User Disabled gitId=583231 status=inactive userName='octocat' teamId=<teamB> level=global actor={'userId': '<ownerB>', 'userEmail': '<email>'} | User <email> disabled license for user "octocat" (583231)

User-status docs of any other org since 17:44Z: 0

## billing.user_licenses org A
- ['583231', 'active', '2026-12-21 21:20:18.979', '2026-12-21 21:20:18.980805']
- ['1', 'active', '2026-12-21 21:23:21.358', '2026-12-21 21:23:21.3594']
- ['16609107', 'active', '2026-12-21 21:25:59.272', '2026-12-21 21:25:59.273387']
- ['3', 'inactive', '2026-12-21 21:30:42.073', '2026-12-21 21:24:14.754813']
- ['17408306', 'active', '2026-12-21 23:05:39.344', '2026-12-21 21:18:57.092121']
- ['2', 'active', '2026-12-21 23:06:05.516', '2026-12-21 21:23:47.502777']
- ['4', 'inactive', '2026-12-21 23:07:20.217', '2026-12-21 21:24:40.697888']
organization_licenses: [['active', 'teams_byok', '5', '5', '70.000000']]

## billing.user_licenses org B
- ['17408306', 'inactive', '2026-12-21 21:45:46.787', '2026-12-21 21:45:46.788594']
- ['16609107', 'inactive', '2026-12-21 21:47:58.884', '2026-12-21 21:47:58.885035']
- ['583231', 'inactive', '2026-12-21 23:04:35.524', '2026-12-21 23:04:35.526147']
organization_licenses: [['trial', 'teams_managed', '0', '0', '0.000000']]

## notification_deliveries billing/credits since 17:44Z (all orgs)
- 2026-12-21 23:16:58.705184 | credits.purchased | email | owner | delivered | 0 |  | <orgA>
- 2026-12-21 23:16:58.796228 | credits.purchased | in_app | owner | delivered | 0 |  | <orgA>

## observability: plan-changed sync for org A (last 150 min)
[
{
"t": "2026-12-21T23:08:12.508Z",
"level": "info",
"component": "SyncRulesOnPlanChangeUseCase",
"org": "<orgA>",
"team": "unknown",
"message": "Kody Rules synced after billing plan-changed webhook"
}
]
## observability: Rejected a billing callback (any org, last 150 min)
[
{
"t": "2026-12-21T21:26:04.082Z",
"level": "warn",
"component": "BillingSignatureGuard",
"org": "<orgA>",
"team": "unknown",
"message": "Rejected a billing callback: missing or stale timestamp"
}
]
## observability: AuditLogListener user status errors (any org, last 150 min)
[]
