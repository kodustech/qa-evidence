# QA #2944 local harness: merge c65df68d5a vs first parent (c65df68d5a^1). Real code; only Mongo, the host API and the logger are stubbed.

## H3/H4 at merge
H3 implemented id=number: no hold (host reads 0)
H3 implemented id=string: no hold (host reads 0)
H3 Implemented id=number: no hold (host reads 0)
H3 Implemented id=string: no hold (host reads 0)
H3 IMPLEMENTED id=number: no hold (host reads 0)
H3 IMPLEMENTED id=string: no hold (host reads 0)
H3 partially_implemented id=number: Review findings remain unresolved. (host reads 1)
H3 partially_implemented id=string: Review findings remain unresolved. (host reads 1)
H3 not_implemented id=number: Review findings remain unresolved. (host reads 1)
H3 not_implemented id=string: Review findings remain unresolved. (host reads 1)
H3 missing id=number: Review findings remain unresolved. (host reads 1)
H3 missing id=string: Review findings remain unresolved. (host reads 1)
H3 unknown "done" id=number: Review findings remain unresolved. (host reads 1)
H3 unknown "done" id=string: Review findings remain unresolved. (host reads 1)
H3 implemented + open: Review findings remain unresolved.
H4 one resolved + one unlisted: approve=false approveCalls=0 logs=["Review comments found","Filtered review comments by delivered suggestions","Open findings missing from the host's review comments"]
H4 all implemented + empty host list: approve=true approveCalls=1 logs=["Review comments found","Filtered review comments by delivered suggestions","Is every review comment resolved"]
H4 all implemented + null host list: approve=true approveCalls=1 logs=["Review comments found","Filtered review comments by delivered suggestions","Is every review comment resolved"]
H4 one implemented + one open: approve=undefined approveCalls=0 logs=["Review comments found","Filtered review comments by delivered suggestions"]

## H3/H4 at parent
H3 implemented id=number: Review findings remain unresolved. (host reads 1)
H3 implemented id=string: Review findings remain unresolved. (host reads 1)
H3 Implemented id=number: Review findings remain unresolved. (host reads 1)
H3 Implemented id=string: Review findings remain unresolved. (host reads 1)
H3 IMPLEMENTED id=number: Review findings remain unresolved. (host reads 1)
H3 IMPLEMENTED id=string: Review findings remain unresolved. (host reads 1)
H3 partially_implemented id=number: Review findings remain unresolved. (host reads 1)
H3 partially_implemented id=string: Review findings remain unresolved. (host reads 1)
H3 not_implemented id=number: Review findings remain unresolved. (host reads 1)
H3 not_implemented id=string: Review findings remain unresolved. (host reads 1)
H3 missing id=number: Review findings remain unresolved. (host reads 1)
H3 missing id=string: Review findings remain unresolved. (host reads 1)
H3 unknown "done" id=number: Review findings remain unresolved. (host reads 1)
H3 unknown "done" id=string: Review findings remain unresolved. (host reads 1)
H3 implemented + open: Review findings remain unresolved.
H4 one resolved + one unlisted: approve=true approveCalls=1 logs=["Review comments found","Filtered review comments by delivered suggestions","Is every review comment resolved"]
H4 all implemented + empty host list: approve=false approveCalls=0 logs=["Review comments found"]
H4 all implemented + null host list: approve=false approveCalls=0 logs=["Review comments found"]
H4 one implemented + one open: approve=undefined approveCalls=0 logs=["Review comments found","Filtered review comments by delivered suggestions"]

## H2/H6 at merge
H2 mongo throws / named: approveCalls=0 decision={"kind":"hold","reason":"Review findings could not be verified."} posted=[["Review findings could not be verified.","hold"]]
H2 mongo throws / plain: approveCalls=0 decision=null posted=[]
H2 mongo returns a non-list / named: approveCalls=0 decision={"kind":"hold","reason":"Review findings could not be verified."} posted=[["Review findings could not be verified.","hold"]]
H2 mongo returns a non-list / plain: approveCalls=0 decision=null posted=[]
H2 host returns null / named: approveCalls=0 decision={"kind":"hold","reason":"Review findings could not be verified."} posted=[["Review findings could not be verified.","hold"]]
H2 host returns null / plain: approveCalls=0 decision=null posted=[]
H2 host throws / named: approveCalls=0 decision={"kind":"hold","reason":"Review findings could not be verified."} posted=[["Review findings could not be verified.","hold"]]
H2 host throws / plain: approveCalls=0 decision=null posted=[]
H6 nothing stored: mongoReads=1 hostThreadReads=0 approveCalls=1
H6 all implemented: mongoReads=1 hostThreadReads=0 approveCalls=1
H6 one open: mongoReads=1 hostThreadReads=1 approveCalls=0
H6 this run has new findings: mongoReads=0 hostThreadReads=0 approveCalls=0

## H2/H6 at parent
H2 mongo throws / named: approveCalls=1 decision={"kind":"approve","reason":"Approved by policy “All clean PRs”."} posted=[["Approved by policy “All clean PRs”.","approve"]]
H2 mongo throws / plain: approveCalls=1 decision=null posted=[]
H2 mongo returns a non-list / named: approveCalls=1 decision={"kind":"approve","reason":"Approved by policy “All clean PRs”."} posted=[["Approved by policy “All clean PRs”.","approve"]]
H2 mongo returns a non-list / plain: approveCalls=1 decision=null posted=[]
H2 host returns null / named: approveCalls=1 decision={"kind":"approve","reason":"Approved by policy “All clean PRs”."} posted=[["Approved by policy “All clean PRs”.","approve"]]
H2 host returns null / plain: approveCalls=1 decision=null posted=[]
H2 host throws / named: approveCalls=1 decision={"kind":"approve","reason":"Approved by policy “All clean PRs”."} posted=[["Approved by policy “All clean PRs”.","approve"]]
H2 host throws / plain: approveCalls=1 decision=null posted=[]
H6 nothing stored: mongoReads=0 hostThreadReads=0 approveCalls=1
H6 all implemented: mongoReads=0 hostThreadReads=0 approveCalls=1
H6 one open: mongoReads=0 hostThreadReads=0 approveCalls=1
H6 this run has new findings: mongoReads=0 hostThreadReads=0 approveCalls=0

## H5: the PR's specs. At merge:
FAIL apps/api/src/cron/__tests__/CheckIfPRCanBeApproved.cron.spec.ts
Tests:       11 failed, 383 passed, 394 total
(apps/api/src/cron/__tests__/CheckIfPRCanBeApproved.cron.spec.ts fails the same 11 tests at the first parent: 'Cannot read properties of undefined (reading pullRequestApprovalActive)' from a default config file outside the extracted tree; harness environment, not the PR.)

## H5/H1: the merge's new specs run against the first parent's code
FAIL libs/code-review/domain/approval/verify-delivered-review-findings.spec.ts
  ● deliveredReviewFindingsHoldReason › counts a finding the implementation check marked implemented as closed, thread open or not
  ● deliveredReviewFindingsHoldReason › reads a legacy spelling of implemented as implemented
  ● deliveredReviewFindingsHoldReason › does not read the host when every delivered finding is implemented
FAIL libs/code-review/pipeline/stages/finish-process-review.stage.spec.ts
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › reads every delivered finding of this PR, whatever its stored state
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › holds a policy approval while an earlier thread is open, dismissing Kody and saying why
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › withdraws an approval already on the PR instead of keeping it
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › does not approve a plain-approval PR with an open earlier thread, and posts nothing
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › holds when the stored findings cannot be read
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › holds when the stored findings read returns null
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › holds when the stored findings read returns undefined
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › holds when the stored findings read returns a PR without its findings list
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › holds when the host threads cannot be read
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › on GITHUB, holds on an open earlier finding and approves once it is resolved
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › on GITLAB, holds on an open earlier finding and approves once it is resolved
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › on BITBUCKET, holds on an open earlier finding and approves once it is resolved
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › on AZURE_REPOS, holds on an open earlier finding and approves once it is resolved
  ● RequestChangesOrApproveStage — review.auto_approved emit › findings from earlier reviews of the PR › on FORGEJO, holds on an open earlier finding and approves once it is resolved
FAIL libs/platform/infrastructure/adapters/services/bitbucket/bitbucket-data-center.review-comments-resolved.spec.ts
  ● BitbucketDataCenterService.getPullRequestReviewComments thread status › reads a comment resolved by a person as resolved: { state: 'OPEN', threadResolved: true }
FAIL libs/platform/infrastructure/adapters/services/azureRepos/azureRepos.review-comments-resolved.spec.ts
  ● AzureReposService.getPullRequestReviewComments thread status › reads a wontFix thread as resolved: true
  ● AzureReposService.getPullRequestReviewComments thread status › reads a byDesign thread as resolved: true
FAIL apps/api/src/cron/CheckIfPRCanBeApproved.cron.spec.ts
  ● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › shouldApprovePR › counts a finding the implementation check marked implemented as closed, even with its thread open
  ● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › shouldApprovePR › approves when every delivered finding was implemented, threads still open
  ● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › shouldApprovePR › holds while an open finding is missing from the host, even with an implemented one beside it
  ● CheckIfPRCanBeApprovedCronProvider (deterministic logic) › shouldApprovePR › approves when every delivered finding was implemented and the host lists no comments
Tests:       24 failed, 171 passed, 195 total
