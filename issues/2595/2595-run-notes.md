# QA #2595 (PR #2841): run notes

Merge `69d55c4f7`, "Web: QA Deploy" run 47194235363 (built that sha, success). Browser: Playwright (Chromium) against https://qa.web.kodus.io. Org `qa-2595-gitlab` = new org on a real Stripe test-mode Teams purchase (3 seats), GitLab repo `claude-qa-2595`. Emails, git names and IDs masked.

## S6: raw bytes (members export)

```
first 16 bytes: ef bb bf 4e 61 6d 65 2c 45 6d 61 69 6c 2c 52 6f
record bytes (email masked): "Conceição, Mária ""Má""",[email],Contributor,Pending
name field hex: 22 43 6f 6e 63 65 69 c3 a7 c3 a3 6f 2c 20 4d c3 a1 72 69 61 20 22 22 4d c3 a1 22 22 22
licenses first 16 bytes: ef bb bf 47 69 74 20 49 44 2c 4e 61 6d 65 2c 54 | records end CRLF: 4 CRLF, bare LF: 0
```

Plain `utf-8` read: first character U+FEFF (BOM kept in the file). `utf-8-sig` + Python `csv`: 4 fields per record, Name = `Conceição, Mária "Má"`.

## S16: server action requests (one per export)

Captured with `page.on('request')`, header `Next-Action` present, POST to `/settings/subscription`:

```
[{"table":"pr_licenses","teamId":"[team]","rowCount":3,"membersComplete":false}]    (partial list, S15)
[{"table":"pr_licenses","teamId":"[team]","rowCount":3,"membersComplete":true}]     (complete list, S3)
[{"table":"workspace_members","teamId":"[team]","rowCount":6,"membersComplete":"$undefined"}]
```

No names, emails or git IDs. The download fired before the request (the file was saved by the download event in every case).

## S12: export right after a change, no reload

(a) Seat switch of the second GitLab account turned on (settled 0.5 s): exports at 3.2 s, 10.7 s, 28.3 s all read `Assigned`; seats 3 of 3.

(b) Role select, "Role updated" toast at 0.3 s:

| change | export time after the click | table shows | file row |
|---|---|---|---|
| Contributor -> Repo Admin | ~2.5 s | Repo Admin | Contributor (old) |
| Repo Admin -> Contributor | 2.9 s | Contributor | Repo Admin (old) |
| same | 5.9 s | Contributor | Contributor |
| same | 18.5 s / 41 s / after reload | Contributor | Contributor |

## S4: seats

| source | Assigned |
|---|---|
| CSV (S3) | 2 (GitLab id A, typo id) |
| Plan sheet "Seats in use" | 2 of 3 |
| `billing.user_licenses` (active) | 2: same two git_ids |

## S11: workspace boundary

`qa-2595-gitlab` vs `jr-claude-gitlab` exports: member emails intersection 0; every `qa-2595-gitlab` member email is a `qa-2595-*` address, the other org's file only its owner. Git IDs: only the token owner's GitLab id is in both licenses files (that account owns both repos, so it is a member of both); the two ids that exist only in `qa-2595-gitlab` do not appear in the other org's file.

## S17: phone widths (both tabs)

| width | tab | page scrollWidth | Export CSV box (left-right) | tap 3 px from right edge |
|---|---|---|---|---|
| 320 | licenses | 320 | 156-288 | downloaded |
| 320 | members | 320 | 156-288 | downloaded |
| 375 | licenses | 375 | 211-343 | downloaded |
| 375 | members | 375 | 211-343 | downloaded |
| 390 | licenses | 390 | 226-358 | downloaded |
| 390 | members | 390 | 226-358 | downloaded |
| 1440 | licenses | 1440 | 1276-1408 (one row with Assign / Release / Refresh) | downloaded |
| 1440 | members | 1440 | 1276-1408 | downloaded |

At phone widths the licenses toolbar buttons stack right-aligned, one per line.

## S13 / S15 setup facts

- S15: fresh repo with no stored PRs -> `OrganizationMemberListService` warn "Unable to fetch pull request authors from code integration" (error "No pull requests stored yet for the configured GitLab repositories"); `GET /code-management/organization-members` -> `complete:false`.
- After one MR by the token owner (Kody answered "BYOK Configuration Required", no review ran; MR closed): `complete:true`, `absentSeatHolderIds:["[typo id]"]`.
- S13: second GitLab account removed from the repo (GitLab API 204), "Refresh members" in the UI -> row shows the "Removed from organization" badge; file row `Assigned,Removed`.
