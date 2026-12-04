# QA #2106 R1-R3 (S3, S5, S6, S35) raw output

Org qa-2106-multi; connections A=a1cc0c59 (GitHub kodus-olimpo, GITHUB token owner sartorijr92), B=170881a8 "kodus-qa org" (GitHub kodus-qa, token owner sartorijr), C=23e20942 "gitlab sartorijr" (GitLab).

## automation_execution rows (uuid, status, repositoryId, PR, createdAt UTC, platform, dataExecution integrationId)
    4693bd2c-e37f-4cc3-9e00-5035d0dcc530 | success | 1483929704 | 1 | 19:57:29 | GITHUB | a1cc0c59-9355-4e1e-874b-559b7088598d | 
    7652c94e-dbd8-4463-98e6-f0616ce49796 | success | 1483929993 | 1 | 19:57:39 | GITHUB | 170881a8-07f6-416d-a190-df5a7df919f9 | 
    5e2ccac6-c709-4307-96fc-01eeb1892f27 | success | 89884269 | 1 | 19:57:44 | GITLAB | 23e20942-0c77-4a5d-b315-a02938239ccf

## R1 https://github.com/kodus-olimpo/claude-2106-a/pull/1: 4 comments (author | first line)
    sartorijr92 |  | ## Code Review Completed! 🔥
    sartorijr92 | Kody Rules | **Exported averageGrade lacks required JSDoc comment**
    sartorijr92 | Bug | **Loop bound `i <= students.length` reads past end of array**
    sartorijr92 | Bug | **findByName uses assignment instead of comparison in predicate**

## R2 https://github.com/kodus-qa/claude-2106-b/pull/1: 3 comments (author | first line)
    sartorijr |  | ## Code Review Completed! 🔥
    sartorijr | Bug | **Loop condition iterates past end and dereferences undefined**
    sartorijr | Bug | **findByName uses assignment instead of comparison, always truthy and mutates data**

## R3 https://gitlab.com/sartorijr/claude-2106-c/-/merge_requests/1: 3 comments (author | first line)
    sartorijr | Bug | **findByName predicate uses assignment instead of comparison**
    sartorijr | Bug | **Loop bound `i <= students.length` reads past array end and throws**
    sartorijr |  | ## Code Review Completed! 🔥

## PR descriptions (S5: claude-2106-a has generatePRSummary=false at repo level; claude-2106-b on workspace default)
R1 body: "Adds small helpers to compute the average grade and find a student by name."
R2 body (first 200): "<!-- kody-pr-summary:start -->\n## Summary\nAdds a new `qa2106/grades.ts` helper module for working with `Student` records:\n- `averageGrade(students)` computes the mean `gradeLevel` across the provided "

## Kody Rules of the org (S6)
[{"uuid": "70116f47-6a6a-45dc-9565-ef6658f737bf", "title": "QA2106-A: exported functions need JSDoc", "repositoryId": "1483929704", "path": "qa2106/**"}]
GET rules filter repositoryId=1483929704 (A claude-2106-a): 200 ["QA2106-A: exported functions need JSDoc"]
GET rules filter repositoryId=1483929993 (B claude-2106-b): 200 []

## Trial credits after R1-R3 (S35)
{"subscriptionStatus": "trial", "planType": "teams_managed", "totalLicenses": "0", "assignedLicenses": "0", "trialEnd": "2026-12-18 19:34:14.164", "trialReviewCreditsTotal": "10", "trialReviewCreditsUsed": "0", "trialReviewCreditsRemaining": "10", "primaryConnectionId": "a1cc0c59-9355-4e1e-874b-559b7088598d", "updatedAt": "2026-12-04 20:00:11.110", "id": "729a5bb9-9689-4729-b1a1-c5a6b49ac57d"}
connection_licenses: []