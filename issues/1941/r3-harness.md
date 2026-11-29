# #1941 retest 3: local harness (`82125ec3f` HEAD vs `2c8be8ab2` first parent of #2796)

## H1 shipped specs at HEAD

```
Tests:       572 passed, 572 total
```

## H1 merge specs at parent

```
● GitLabMergeRequestHandler.handleComment — replies without @kody (#1946) › ignores a note whose `@kody` is inside a `>>>` quote, and forwards one written after it
  ● a mention after a quote (GitHub "Quote reply") › ends the quote after a table, a `===` heading or indented code it holds
  ● a mention after a quote (GitHub "Quote reply") › ends the quote where a heading, list or code block starts, as it renders
  ● a mention after a quote (GitHub "Quote reply") › keeps a line typed right under a quoted line inside the quote, as it renders
  ● a mention after a quote (GitHub "Quote reply") › reads a GitLab `>>>` quote as one block, mention inside or after it
  ● commandArgument › does not read Kody's own command text from a quote the comment opens with
FAIL libs/agents/business-validation/command.spec.ts
FAIL libs/common/utils/codeManagement/codeCommentMarkers.spec.ts
FAIL libs/platform/infrastructure/webhooks/gitlab/gitlabPullRequest.handler.comment-context.spec.ts
Tests:       6 failed, 119 passed, 125 total
```

## H1 mutant (#2777 loop at HEAD)

```
● GitLabMergeRequestHandler.handleComment — replies without @kody (#1946) › ignores a note whose `@kody` is inside a `>>>` quote, and forwards one written after it
  ● a mention after a quote (GitHub "Quote reply") › ends the quote after a table, a `===` heading or indented code it holds
  ● a mention after a quote (GitHub "Quote reply") › ends the quote where a heading, list or code block starts, as it renders
  ● a mention after a quote (GitHub "Quote reply") › keeps a line typed right under a quoted line inside the quote, as it renders
  ● a mention after a quote (GitHub "Quote reply") › reads a GitLab `>>>` quote as one block, mention inside or after it
  ● commandArgument › does not read Kody's own command text from a quote the comment opens with
FAIL libs/agents/business-validation/command.spec.ts
FAIL libs/common/utils/codeManagement/codeCommentMarkers.spec.ts
FAIL libs/platform/infrastructure/webhooks/gitlab/gitlabPullRequest.handler.comment-context.spec.ts
Tests:       6 failed, 120 passed, 126 total
```

## H2 matrix: gate at parent/HEAD vs GitHub / GitLab / Codeberg rendering

`out` = first block after the leading quote is the `@kody` mention; `IN` = `@kody` only inside a blockquote; `-` = neither.

| id | gate parent | gate HEAD | mybot HEAD | cmdType HEAD | cmdArg HEAD | mentionsKody P→H | GitHub | GitLab | Forgejo | mismatch |
|---|---|---|---|---|---|---|---|---|---|---|
| B01 FAIL body LF (S1/S11) | True | False | False | unknown | None | True→False | out | IN | out | github: silent, mention renders first after quote; forgejo: silent, mention renders first after quote |
| B02 FAIL body CRLF | True | False | False | unknown | None | True→False | out | IN | out | github: silent, mention renders first after quote; forgejo: silent, mention renders first after quote |
| B03 unclosed fence (S2a) | True | False | False | unknown | None | True→False | out | IN | out | github: silent, mention renders first after quote; forgejo: silent, mention renders first after quote |
| B04 nested >>>> / >>> (S2b) | False | False | False | unknown | None | False→False | - | IN | - |  |
| B05 fence trailing spaces, mention inside | True | False | False | unknown | None | True→False | out | IN | out | github: silent, mention renders first after quote; forgejo: silent, mention renders first after quote |
| B06 fence trailing spaces, mention after | False | True | True | conversation | None | False→True | - | out | - |  |
| B07 fence 1-space indent, mention after | False | True | True | conversation | None | False→True | - | out | - |  |
| B08 fence 3-space indent, mention after | False | True | True | conversation | None | False→True | - | out | - |  |
| B09 fence 4-space indent (code), mention after | False | False | False | unknown | None | False→False | - | - | - |  |
| B10 >>> text on one line, mention after blank | True | True | True | conversation | None | True→True | out | out | out |  |
| B11 fence closed then @kody, no blank | False | True | True | conversation | None | False→True | - | out | - |  |
| B12 fence closed then blank then @kody | False | True | True | conversation | None | False→True | - | out | - |  |
| B13 lazy continuation > q / @kody | True | False | False | unknown | None | True→False | IN | IN | IN |  |
| B14 > q / > / @kody | True | True | True | conversation | None | True→True | out | out | out |  |
| B15 > q / blank / @kody (Quote reply) | True | True | True | conversation | None | True→True | out | out | out |  |
| B16 > q / - item / blank / @kody | False | False | False | unknown | None | False→False | - | - | - |  |
| B17 > q / # h / blank / @kody | False | False | False | unknown | None | False→False | - | - | - |  |
| B18 > ``` / > code / @kody | True | True | True | conversation | None | True→True | out | out | out |  |
| B19 quoted table then @kody | True | True | True | conversation | None | True→True | out | out | IN | forgejo: answered, mention renders quoted |
| B20 quoted setext === then @kody | True | True | True | conversation | None | True→True | out | out | out |  |
| B21 quoted indented code then @kody | True | True | True | conversation | None | True→True | out | out | out |  |
| B22 NBSP line then @kody | True | False | False | unknown | None | True→False | IN | IN | IN |  |
| B23 &gt; escaped quote | False | False | False | unknown | None | False→False | - | - | - |  |
| B24 quoted BL footer + -v business-logic | True | True | True | business_logic_validation | None | True→True | out | out | out |  |
| B25 > q / blank / 2-space @kody (trimStart) | True | True | True | conversation | None | False→True | out | out | out |  |
| B26 > q / blank / @kodus | False | False | False | conversation | None | True→True | - | - | - |  |
| B27 S3 fence then question | False | True | True | conversation | None | False→True | - | out | - |  |
| B28 S4 fence then BL dispute | False | True | True | conversation | None | False→True | - | out | - |  |
| B29 S7 mention only inside > | False | False | False | unknown | None | False→False | IN | IN | IN |  |
| B30 S6 GitHub lazy dispute | True | False | False | unknown | None | True→False | IN | IN | IN |  |
| B31 S6 GitLab lazy question | True | False | False | unknown | None | True→False | IN | IN | IN |  |
| B32 S8/S9/S10 quote then question | True | True | True | conversation | None | True→True | out | out | out |  |
| B33 S5 quote-first dispute | True | True | True | conversation | None | True→True | out | out | out |  |
| B34 plain mention | True | True | True | conversation | None | True→True | out | out | out |  |
| B35 @kody first then quote | True | True | True | conversation | None | True→True | out | out | out |  |
| B36 multi-paragraph > quote | True | True | True | conversation | None | True→True | out | out | out |  |
| B37 nested >> then > | True | True | True | conversation | None | True→True | out | out | out |  |
| B38 quote / text / @kody | False | False | False | unknown | None | False→False | - | - | - |  |
| B39 quote / *** rule / @kody | False | False | False | unknown | None | False→False | - | - | - |  |
| B40 > quote then fence then @kody | False | True | True | conversation | None | False→True | - | out | - |  |
| B41 fence holding code with >>> | False | False | False | unknown | None | False→False | - | - | - |  |
| B42 unclosed fence, mention after blank | False | False | False | unknown | None | False→False | - | IN | - |  |
| B43 fence then @kody -v business-logic | False | True | True | business_logic_validation | None | False→True | - | out | - |  |
| B44 fence then @kody review | False | False | False | conversation | None | False→True | - | - | - |  |
| B45 > q / blank / tab @kody | True | True | True | conversation | None | False→True | - | out | - |  |
| B46 CRLF > q / @kody lazy | True | False | False | unknown | None | True→False | IN | IN | IN |  |
| B47 > q / 4-space indented @kody (lazy) | True | False | False | unknown | None | False→False | IN | IN | IN |  |
| B48 >>> fence opened after text | False | False | False | unknown | None | False→False | - | IN | - |  |


## H3 timing at HEAD (ms)

```
QA1941R3T {"name":"\">\" x n (one line)","64KB":0.073833,"64KB_len":65536,"64KB_gate":false,"1MB":0.704916,"1MB_len":1048576,"1MB_gate":false}
QA1941R3T {"name":"\">\\n\" x n","64KB":6.088625,"64KB_len":65536,"64KB_gate":false,"1MB":89.719709,"1MB_len":1048576,"1MB_gate":false}
QA1941R3T {"name":"\"> a\\n\" x n + @kody","64KB":4.772625,"64KB_len":65536,"64KB_gate":true,"1MB":78.212125,"1MB_len":1048576,"1MB_gate":true}
QA1941R3T {"name":"\">>>\\n\" x n","64KB":1.200083,"64KB_len":65536,"64KB_gate":false,"1MB":24.963792,"1MB_len":1048576,"1MB_gate":false}
QA1941R3T {"name":"\">>>>\\n>>>\\n\" x n","64KB":0.906,"64KB_len":65529,"64KB_gate":false,"1MB":18.68,"1MB_len":1048572,"1MB_gate":false}
QA1941R3T {"name":"decreasing fences >{k}","64KB":0.034084,"64KB_len":67472,"64KB_gate":false,"1MB":0.514416,"1MB_len":1048729,"1MB_gate":false}
QA1941R3T {"name":"\"> |-\" + spaces + x","64KB":0.243833,"64KB_len":65557,"64KB_gate":true,"1MB":5.233542,"1MB_len":1048597,"1MB_gate":true}
QA1941R3T {"name":"\"> |-|\" + spaces + x","64KB":0.252292,"64KB_len":65558,"64KB_gate":true,"1MB":1.93025,"1MB_len":1048598,"1MB_gate":true}
QA1941R3T {"name":"\"> - \" x n","64KB":0.005291,"64KB_len":65536,"64KB_gate":false,"1MB":0.03525,"1MB_len":1048576,"1MB_gate":false}
QA1941R3T {"name":"\"> - \" x n (one line) + x","64KB":1.07825,"64KB_len":65549,"64KB_gate":true,"1MB":15.879083,"1MB_len":1048589,"1MB_gate":true}
QA1941R3T {"name":"\"> ```\\n\" x n","64KB":3.323916,"64KB_len":65532,"64KB_gate":false,"1MB":54.997875,"1MB_len":1048572,"1MB_gate":false}
QA1941R3T {"name":"\">\\t\" x n","64KB":0.382417,"64KB_len":65536,"64KB_gate":false,"1MB":6.285458,"1MB_len":1048576,"1MB_gate":false}
QA1941R3T {"name":"\"> > \" deep one line","64KB":0.43875,"64KB_len":65547,"64KB_gate":true,"1MB":7.027792,"1MB_len":1048587,"1MB_gate":true}
QA1941R3T {"name":"\">\" x n + spaces + x","64KB":0.533084,"64KB_len":65537,"64KB_gate":false,"1MB":8.195,"1MB_len":1048577,"1MB_gate":false}
QA1941R3T {"name":"\"> | a | b |\\n\" rows","64KB":1.63675,"64KB_len":65552,"64KB_gate":true,"1MB":24.474958,"1MB_len":1048592,"1MB_gate":true}
QA1941R3T {"name":"\"> a\\n> ===\\n\" x n","64KB":4.988167,"64KB_len":65529,"64KB_gate":true,"1MB":66.6585,"1MB_len":1048569,"1MB_gate":true}
QA1941R3T {"name":"\"> - a\\n>     b\\n\" x n","64KB":4.372,"64KB_len":65529,"64KB_gate":true,"1MB":59.215583,"1MB_len":1048567,"1MB_gate":true}
QA1941R3T {"name":"\"> |\" + \"-|\" x n","64KB":0.837833,"64KB_len":65555,"64KB_gate":true,"1MB":15.708917,"1MB_len":1048595,"1MB_gate":true}
QA1941R3T {"name":"\"> a\\nb\\n\" lazy x n","64KB":1.917208,"64KB_len":65539,"64KB_gate":true,"1MB":39.33325,"1MB_len":1048579,"1MB_gate":true}
Tests:       19 passed, 19 total
```

## H4 Business Logic replies at HEAD

```
QA1941R3BL {"id":"S4 fence dispute (B28)","classifyReplyCalled":true,"messageToClassifier":">>>\nOnly users with the teacher role can download the export\n>>>\n\n@kody this is done in the guard, see qa1941/roles.guard.ts","handled":false}
QA1941R3BL {"id":"S4 fence dispute CRLF","classifyReplyCalled":true,"messageToClassifier":">>>\r\nOnly users with the teacher role can download the export\r\n>>>\r\n\r\n@kody this is done in the guard, see qa1941/roles.guard.ts","handled":false}
QA1941R3BL {"id":"S5 > dispute (B33)","classifyReplyCalled":true,"messageToClassifier":"> Only users with the teacher role can download the export\n\n@kody this is done in the guard, see qa1941/roles.guard.ts","handled":false}
QA1941R3BL {"id":"fence, no AC words, done in guard","classifyReplyCalled":false,"messageToClassifier":null,"handled":false}
QA1941R3BL {"id":"S3 fence question (B27)","classifyReplyCalled":true,"messageToClassifier":">>>\nOnly users with the teacher role can download the export\n>>>\n\n@kody which files does this MR touch?","handled":false}
QA1941R3BL {"id":"plain question","classifyReplyCalled":false,"messageToClassifier":null,"handled":false}
Tests:       6 passed, 6 total
```

