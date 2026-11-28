# #1941 retest 2: local harness (`7b1c6fcf2` vs `4de195ecd`)

## r2-h1-shipped-merge.txt

```
Tests:       131 passed, 131 total

```

## r2-h1-shipped-parent.txt

```
FAIL libs/agents/business-validation/command.spec.ts
FAIL libs/common/utils/codeManagement/codeCommentMarkers.spec.ts
FAIL libs/platform/application/use-cases/codeManagement/chatWithKodyFromGit.use-case.spec.ts
FAIL libs/platform/infrastructure/webhooks/github/githubPullRequest.handler.spec.ts
Tests:       5 failed, 126 passed, 131 total
  ● ChatWithKodyFromGitUseCase › hands a quote reply to the Business Logic replies, the mention after the quote
  ● GitHubPullRequestHandler › `@kody -v <agent>` comments › hands a quote reply that mentions Kody after the quote to the chat
  ● a mention after a quote (GitHub "Quote reply") › leaves a comment that does not open with a quote as it is
  ● a mention after a quote (GitHub "Quote reply") › reads the mention that follows the quote block
  ● commandArgument › does not read Kody's own command text from a quote the comment opens with

```

## r2-h1-mutant.txt

```
  ● ChatWithKodyFromGitUseCase › hands a quote reply to the Business Logic replies, the mention after the quote
  ● GitHubPullRequestHandler › `@kody -v <agent>` comments › hands a quote reply that mentions Kody after the quote to the chat
  ● a mention after a quote (GitHub "Quote reply") › leaves a comment that does not open with a quote as it is
  ● a mention after a quote (GitHub "Quote reply") › reads the mention that follows the quote block
  ● commandArgument › does not read Kody's own command text from a quote the comment opens with
Tests:       5 failed, 126 passed, 131 total

```

## r2-h1-replies.txt

```
QA1941R2LIVE | S1 | classifyReply called: true
QA1941R2LIVE | S10 | classifyReply called: true
QA1941R2LIVE | S11 | classifyReply called: true
QA1941R2LIVE | S12 | classifyReply called: false
Tests:       22 passed, 22 total
-- mutant: sharesWords removed
QA1941R2LIVE | S1 | classifyReply called: false
QA1941R2LIVE | S10 | classifyReply called: true
QA1941R2LIVE | S11 | classifyReply called: false
QA1941R2LIVE | S12 | classifyReply called: false
Tests:       1 failed, 21 passed, 22 total

```

## r2-h1-matrix-merge.txt

```
QA1941R2GATE {"id":"S1 quote-first dispute","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S2 mention only inside quote","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S3 quote then @kody review","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S4 quoted footer then command","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S5 quote then question","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S11 @kody first then quote","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S12 plain mention","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 CRLF","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 nested >>","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 indented   > x","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 >x no space","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 > empty lines inside block","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 tab before >","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 whole body a quote","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 quote, text, then @kody","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 empty body","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 whitespace body","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 Azure &gt; escaped","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 lazy continuation no blank","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 leading blank lines then @kody","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 @kodus mention after quote","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 quote then @kody start-review","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S16 quote then @kody -v custom","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S16 plain @kody -v custom","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":"my-agent","commandArgument":null}
QA1941R2GATE {"id":"S4b plain footer quote no blank","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2ROUTE {"id":"S1 quote-first dispute","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S2 mention only inside quote","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S3 quote then @kody review","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S4 quoted footer then command","commandType":"business_logic_validation","blValidateCalled":true,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S5 quote then question","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S11 @kody first then quote","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S12 plain mention","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 CRLF","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 nested >>","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 indented   > x","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 >x no space","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 > empty lines inside block","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 tab before >","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 whole body a quote","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 quote, text, then @kody","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 empty body","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 whitespace body","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 Azure &gt; escaped","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 lazy continuation no blank","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 leading blank lines then @kody","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 @kodus mention after quote","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 quote then @kody start-review","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S16 quote then @kody -v custom","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S16 plain @kody -v custom","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S4b plain footer quote no blank","commandType":"business_logic_validation","blValidateCalled":true,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
Tests:       50 passed, 50 total

```

## r2-h1-matrix-parent.txt

```
QA1941R2GATE {"id":"S1 quote-first dispute","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S2 mention only inside quote","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S3 quote then @kody review","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S4 quoted footer then command","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":"` and this comment is updated.\n\n@kody -v business-logic"}
QA1941R2GATE {"id":"S5 quote then question","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S11 @kody first then quote","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S12 plain mention","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 CRLF","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 nested >>","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 indented   > x","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 >x no space","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 > empty lines inside block","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 tab before >","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 whole body a quote","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 quote, text, then @kody","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 empty body","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 whitespace body","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 Azure &gt; escaped","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 lazy continuation no blank","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 leading blank lines then @kody","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 @kodus mention after quote","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S13 quote then @kody start-review","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S16 quote then @kody -v custom","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":null}
QA1941R2GATE {"id":"S16 plain @kody -v custom","isKodyMentionNonReview":true,"gitlabBot_mybot":true,"isReviewCommand":false,"parseCustomAgentCommand":"my-agent","commandArgument":null}
QA1941R2GATE {"id":"S4b plain footer quote no blank","isKodyMentionNonReview":false,"gitlabBot_mybot":false,"isReviewCommand":false,"parseCustomAgentCommand":null,"commandArgument":"` and this comment is updated.\n@kody -v business-logic"}
QA1941R2ROUTE {"id":"S1 quote-first dispute","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S2 mention only inside quote","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S3 quote then @kody review","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S4 quoted footer then command","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S5 quote then question","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S11 @kody first then quote","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S12 plain mention","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 CRLF","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 nested >>","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 indented   > x","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 >x no space","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 > empty lines inside block","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 tab before >","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 whole body a quote","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 quote, text, then @kody","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 empty body","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 whitespace body","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 Azure &gt; escaped","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 lazy continuation no blank","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 leading blank lines then @kody","commandType":"conversation","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":true,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 @kodus mention after quote","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S13 quote then @kody start-review","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S16 quote then @kody -v custom","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S16 plain @kody -v custom","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
QA1941R2ROUTE {"id":"S4b plain footer quote no blank","commandType":"unknown","blValidateCalled":false,"blTaskInput":null,"blRepliesCalled":false,"chatCalled":false}
Tests:       50 passed, 50 total

```

Scratch specs: [r2-qa1941r2-matrix.spec.ts](r2-qa1941r2-matrix.spec.ts), [r2-qa1941r2-replies.spec.ts](r2-qa1941r2-replies.spec.ts)