# kodus-service-billing#71, S4: seat decrease below assigned seats (QA, Stripe test mode)

Test org `claude-qa-71-usd` (USD Teams subscription). The org has no git connection, so its three seats were inserted straight into QA Postgres (`billing.user_licenses`, fake git ids, `assignedAt` 1 minute apart). Every other step went through the product: the Stripe Customer Portal opened from Kodus "Manage billing", and the Stripe webhook updated billing.

## Seats (`billing.user_licenses`, ordered by `assignedAt`)

| git_id | before run 1 | after run 1 (6 -> 2 seats) | after run 2 (3 -> 1 seat) |
|---|---|---|---|
| qa71-seat-a (oldest) | active | active | active |
| qa71-seat-b | active | active | inactive |
| qa71-seat-c (newest) | active | inactive | inactive |

`billing.organization_licenses`: `totalLicenses`/`assignedLicenses` were 6/3 before run 1, 2/2 after it, then 3/2 after the S3 increase, and 1/1 after run 2. The newest seats are released first and the oldest one stays, as the issue asks. The Kodus billing page showed "2 of 3", then "1 of 1" (see the S4 video).

## Activity log

`codeReviewSettingsLog` (QA Mongo) has 0 entries for this org after both runs. QA has 0 "User Enabled"/"User Disabled" entries for any org at all, so the billing -> kodus-ai `/user-log/status-change` callback writes nothing on QA, including for ordinary seat assignment. The audit gate (`shouldLimitResources`) only limits `free` plans, so `teams_byok` is not what blocks it. Billing logs aren't reachable from QA tooling, so the reason (the callback URL or the signing secret on QA billing) wasn't confirmed. In the web app, the Activity logs page is also locked for this Teams org ("Unlock activity logs").
