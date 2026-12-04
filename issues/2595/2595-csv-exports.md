# QA #2595: parsed CSV exports (masked)

Each file was saved from the real download (Playwright `download` event) and parsed with Python `csv` (`encoding="utf-8-sig"`). Emails, git names and git IDs are masked; masked IDs keep their shape (digits, uuid without braces, `aad.`/`svc.` descriptors). `bom` = first 3 bytes; `crlf` = every record ends with CRLF and there is no bare LF.

## jr-claude-gitlab-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `1` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |

## jr-claude-gitlab-members -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `1` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| jr-claude-gitlab | [org owner email] | Owner | Active |

## s15-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Not assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Not listed |

## s2-owner-members -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s8-members-search -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s8-licenses-search -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Not assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Not listed |

## s9-members-sorted -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s10-bm-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Not assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Not listed |

## s10-bm-members -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s12b-after-role-change -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s12b-Contributor-t317 -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ct | [email of qa-2595-ct] | Repo Admin | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s12b-Contributor-t5879 -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s12b-Contributor-reload -> kodus-workspace-members-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `6` · fields per record `[4]`

| Name | Email | Role | Status |
|---|---|---|---|
| QA 2595 Owner | [email of qa-2595-gitlab] | Owner | Active |
| qa-2595-ra | [email of qa-2595-ra] | Repo Admin | Active |
| qa-2595-bm | [email of qa-2595-bm] | Billing Manager | Active |
| qa-2595-ct | [email of qa-2595-ct] | Contributor | Active |
| Conceição, Mária "Má" | [email of qa-2595-nm] | Contributor | Pending |
| qa-2595-pd | [email of qa-2595-pd] | Contributor | Pending |

## s3-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Not assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Removed |

## s12a-t25730 -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Removed |

## s12a-t547 -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Removed |

## s12a-t8161 -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | QA git user | User | Assigned | Member |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Removed |

## s13 -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `3` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitLab id A: token owner, 7 digits] | QA git user | User | Assigned | Member |
| [GitLab id B: second QA account, 8 digits] | [GitLab id B: second QA account, 8 digits] | User | Assigned | Removed |
| [id B + "0" (typo, 404 on GitLab)] | [id B + "0" (typo, 404 on GitLab)] | User | Assigned | Removed |

## jr-claude-github-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `1` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [GitHub numeric id = gh api users/LOGIN .id] | [github login] | User | Assigned | Member |

## jr-claude-bitbucket-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `4` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| [uuid #1, 36 chars, no braces] | [team member 1] | User | Assigned | Member |
| [uuid #2, 36 chars, no braces] | [team member 1] | User | Assigned | Member |
| [uuid #3, 36 chars, no braces] | QA git user | User | Assigned | Member |
| [uuid #4, 36 chars, no braces] | [team member 2] | User | Assigned | Member |

## jr-claude-azure-licenses -> kodus-pr-licenses-2026-12-04.csv

bom `efbbbf` · crlf `True` · records `7` · fields per record `[5]`

| Git ID | Name | Type | PR license | Git organization |
|---|---|---|---|---|
| aad.[descriptor #5, 48 chars] | [team member 1] | User | Assigned | Member |
| aad.[descriptor #6, 48 chars] | [team member 3] | User | Assigned | Member |
| aad.[descriptor #7, 48 chars] | QA git user | User | Assigned | Member |
| svc.[descriptor #8, 106 chars] | Kodus QA Build Service (kodus) | Bot | Assigned | Member |
| svc.[descriptor #9, 106 chars] | Kodus_DEV Build Service (kodus) | Bot | Assigned | Member |
| svc.[descriptor #10, 106 chars] | Project Collection Build Service (kodus) | Bot | Assigned | Member |
| aad.[descriptor #11, 48 chars] | [team member 2] | User | Assigned | Member |
