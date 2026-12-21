# Billing -> kodus-ai callbacks not observed on QA (read 2026-12-21T21:49:45Z, backend 39671509ee)

Org B (trial; activity log readable). Two seat changes sent through the web's billing proxy (`POST /api/proxy/billing/assign-license`, same body the Licenses toggle's server action sends):
- 21:45:46.688Z gitId 17408306 inactive, userName sartorijr92 -> billing 201, successful[0] licenseStatus inactive, createdAt 21:45:46.788Z
- 21:47:58.785Z gitId 16609107 inactive, userName sartorijr -> billing 201, successful[0] licenseStatus inactive, createdAt 21:47:58.884Z

Activity log of org B via `POST /user-log/code-review-settings/search` (owner B), read at 21:45:54Z, 21:46:50Z, 21:47:30Z, 21:49:30Z: total stays 2, no "User Disabled" entry:
[
 {
  "createdAt": "2026-12-21T21:09:22.075Z",
  "action": [
   "BYOK Main Configuration Added"
  ]
 },
 {
  "createdAt": "2026-12-21T21:09:18.670Z",
  "action": [
   "Integration Created"
  ]
 }
]

Org A: credit pack bought (Stripe sandbox) at 21:42:45Z, balance $20.00 shown at 21:43:12Z. Owner in-app notifications (`GET /notifications`, credits.purchased has in_app default on for owner): total 0 at 21:43:30Z, 21:45:15Z and now.
2026-12-21T22:11:17Z 39671509ee B log total 2
A owner notifications 0
