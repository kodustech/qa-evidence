# GitHub PR #84: S2, S8 and probe (logs from observability_logs_ts, attributes shown)

## automation_execution rows
```
ae74b325-d884-47ef-9aa1-0674f725656b | success |  | 2026-12-05 17:40:17.961835 | 9ea7bf4c826f4dfa850e977a45d5a232c173f1ec | qa2872/lower | a9f3e90456f57fa7144abdd7be15a166ec297c72 | 
fe705e11-f712-47e3-aa65-4c806f6053d5 | skipped | Rebase Without Changes (The rebase changed nothing since the last review) | 2026-12-05 17:44:08.494949 |  |  |  | {"interdiff": {"hunksKept": 0, "hunksDropped": 9, "partialFiles": 0, "filesToReview": 0, "revertedFiles": 0, "unchangedFiles": 9, "uncomparedFiles": 0, "previousDiffBase": "reviewed_sha"}, "previousSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "totalCommits": 2, "currentHeadSha": "fb5b34510fd35435af9c4f11f8dc3db92bb52fa8"}
60c70a3e-6fc4-480b-b19d-11c98a8b96cf | success |  | 2026-12-05 17:50:18.578184 | 0993600073efbdd55ed0750cd39c6a3ff44de517 | qa2872/lower | f33982c61de82ce5b567b2930c4dc5f3f16afbc9 | {"interdiff": {"hunksKept": 0, "hunksDropped": 1, "partialFiles": 0, "filesToReview": 239, "revertedFiles": 8, "unchangedFiles": 1, "uncomparedFiles": 0, "previousDiffBase": "reviewed_sha"}, "previousSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "totalCommits": 3, "currentHeadSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9"}
7a6e7d9a-fdf9-41e3-b2c4-60275195543d | skipped | Rebase Without Changes (The rebase changed nothing since the last review) | 2026-12-05 18:06:53.418281 |  |  |  | {"interdiff": {"hunksKept": 0, "hunksDropped": 9, "partialFiles": 0, "filesToReview": 0, "revertedFiles": 0, "unchangedFiles": 9, "uncomparedFiles": 0, "previousDiffBase": "reviewed_sha"}, "previousSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "totalCommits": 2, "currentHeadSha": "9a581177a57c0af4003e8370ec6e199e42dbfc60"}
```

## gh-s2-logs
```
2026-12-05T17:44:08.995Z info ValidateNewCommitsStage Found last analyzed commit: {"sha":"a9f3e90456f57fa7144abdd7be15a166ec297c72"}
2026-12-05T17:44:09.097Z warn GithubService Compare for PR#84 since a9f3e90456f57fa7144abdd7be15a166ec297c72 hit the 300-file cap
    {"baseSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "headSha": "fb5b34510fd35435af9c4f11f8dc3db92bb52fa8", "reason": "compare_file_cap"}
2026-12-05T17:44:09.274Z warn ValidateNewCommitsStage Orphaned base commit detected for PR#84
    {"orphanedSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "currentHeadSha": "fb5b34510fd35435af9c4f11f8dc3db92bb52fa8", "reason": "orphaned_base_commit"}
2026-12-05T17:44:09.814Z warn PullRequestHandlerService Diff of PR#84 since the last review was unreadable; reviewing its changes since then
    {"headSha": "fb5b34510fd35435af9c4f11f8dc3db92bb52fa8", "baseSha": "25d296f9b31aadb42bd425997cdc3ac59ff4c3bb", "fallback": "interdiff", "previousDiffBase": "reviewed_sha", "retargeted": false, "revertedFiles": 0, "revertedFileNames": [], "files": 0, "reason": "incremental_diff_unavailable"}
2026-12-05T17:44:10.056Z info ValidateNewCommitsStage Rebase of PR#84: 0 file(s) changed since the last review
    {"orphanedSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "currentHeadSha": "fb5b34510fd35435af9c4f11f8dc3db92bb52fa8", "interdiff": {"filesToReview": 0, "unchangedFiles": 9, "partialFiles": 0, "uncomparedFiles": 0, "revertedFiles": 0, "hunksKept": 0, "hunksDropped": 9, "previousDiffBase": "reviewed_sha"}, "reviewedBaseSha": "9ea7bf4c826f4dfa850e977a45d5a232c173f1ec", "unchangedFiles": ["qa2872/existing/enrollment.guard.ts", "qa2872/upper/attendance.util.ts", "qa2872/upper/grades.service.ts", "qa2872/upper/seeds/term-1.ts", "qa2872/upper/seeds/term-2.ts", "qa2872/upper/seeds/term-3.ts", "qa2872/upper/seeds/term-4.ts", "qa2872/upper/seeds/term-5.ts", "qa2872/upper/seeds/term-6.ts"], "partialFiles": [], "revertedFiles": [], "reason": "rebase_interdiff"}
errors (level=error, org): 0
```
## gh-s8-logs
```
2026-12-05T17:50:19.134Z info ValidateNewCommitsStage Found last analyzed commit: {"sha":"a9f3e90456f57fa7144abdd7be15a166ec297c72"}
2026-12-05T17:50:19.473Z warn ValidateNewCommitsStage Orphaned base commit detected for PR#84
    {"orphanedSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "currentHeadSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "reason": "orphaned_base_commit"}
2026-12-05T17:50:19.479Z warn GithubService Compare for PR#84 since a9f3e90456f57fa7144abdd7be15a166ec297c72 hit the 300-file cap
    {"baseSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "headSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "reason": "compare_file_cap"}
2026-12-05T17:50:22.817Z info ValidateNewCommitsStage Rebase of PR#84: 239 file(s) changed since the last review
    {"orphanedSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "currentHeadSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "interdiff": {"filesToReview": 239, "unchangedFiles": 1, "partialFiles": 0, "uncomparedFiles": 0, "revertedFiles": 8, "hunksKept": 0, "hunksDropped": 1, "previousDiffBase": "reviewed_sha"}, "reviewedBaseSha": "9ea7bf4c826f4dfa850e977a45d5a232c173f1ec", "unchangedFiles": ["qa2872/existing/enrollment.guard.ts"], "partialFiles": [], "revertedFiles": ["qa2872/upper/attendance.util.ts", "qa2872/upper/grades.service.ts", "qa2872/upper/seeds/term-1.ts", "qa2872/upper/seeds/term-2.ts", "qa2872/upper/seeds/term-3.ts", "qa2872/upper/seeds/term-4.ts", "qa2872/upper/seeds/term-5.ts", "qa2872/upper/seeds/term-6.ts"], "reason": "rebase_interdiff"}
2026-12-05T17:50:22.818Z info ValidateNewCommitsStage Processing 3 new commits for PR#84 (3 total)
2026-12-05T17:50:23.092Z warn PullRequestHandlerService Diff of PR#84 since the last review was unreadable; reviewing its changes since then
    {"headSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "baseSha": "0993600073efbdd55ed0750cd39c6a3ff44de517", "fallback": "interdiff", "previousDiffBase": "reviewed_sha", "retargeted": false, "revertedFiles": 8, "revertedFileNames": ["qa2872/upper/attendance.util.ts", "qa2872/upper/grades.service.ts", "qa2872/upper/seeds/term-1.ts", "qa2872/upper/seeds/term-2.ts", "qa2872/upper/seeds/term-3.ts", "qa2872/upper/seeds/term-4.ts", "qa2872/upper/seeds/term-5.ts", "qa2872/upper/seeds/term-6.ts"], "files": 269, "reason": "incremental_diff_unavailable"}
2026-12-05T17:50:26.994Z warn GithubService Compare for PR#84 since a9f3e90456f57fa7144abdd7be15a166ec297c72 hit the 300-file cap
    {"baseSha": "a9f3e90456f57fa7144abdd7be15a166ec297c72", "headSha": "12265936d87c9bdc33e3f698d9966070302e3879", "reason": "compare_file_cap"}
2026-12-05T17:50:27.617Z warn PullRequestHandlerService Diff of PR#84 since the last review was unreadable; reviewing its changes since then
    {"headSha": "12265936d87c9bdc33e3f698d9966070302e3879", "baseSha": "049fa045b8674812af95ba7d051693742fab10e0", "fallback": "interdiff", "previousDiffBase": "reviewed_sha", "retargeted": false, "revertedFiles": 0, "revertedFileNames": [], "files": 0, "reason": "incremental_diff_unavailable"}
2026-12-05T17:53:13.655Z warn GithubService Compare for PR#84 since f33982c61de82ce5b567b2930c4dc5f3f16afbc9 hit the 300-file cap
    {"baseSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "headSha": "12265936d87c9bdc33e3f698d9966070302e3879", "reason": "compare_file_cap"}
2026-12-05T17:53:13.985Z warn PullRequestHandlerService Diff of PR#84 since the last review was unreadable; reviewing its changes since then
    {"headSha": "12265936d87c9bdc33e3f698d9966070302e3879", "baseSha": "049fa045b8674812af95ba7d051693742fab10e0", "fallback": "interdiff", "previousDiffBase": "reviewed_sha", "retargeted": false, "revertedFiles": 0, "revertedFileNames": [], "files": 0, "reason": "incremental_diff_unavailable"}
errors (level=error, org): 0
```
## gh-probe-logs
```
2026-12-05T18:06:54.032Z info ValidateNewCommitsStage Found last analyzed commit: {"sha":"f33982c61de82ce5b567b2930c4dc5f3f16afbc9"}
2026-12-05T18:06:54.112Z warn GithubService Compare for PR#84 since f33982c61de82ce5b567b2930c4dc5f3f16afbc9 hit the 300-file cap
    {"baseSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "headSha": "9a581177a57c0af4003e8370ec6e199e42dbfc60", "reason": "compare_file_cap"}
2026-12-05T18:06:54.337Z warn ValidateNewCommitsStage Orphaned base commit detected for PR#84
    {"orphanedSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "currentHeadSha": "9a581177a57c0af4003e8370ec6e199e42dbfc60", "reason": "orphaned_base_commit"}
2026-12-05T18:06:54.862Z info ValidateNewCommitsStage Rebase of PR#84: 0 file(s) changed since the last review
    {"orphanedSha": "f33982c61de82ce5b567b2930c4dc5f3f16afbc9", "currentHeadSha": "9a581177a57c0af4003e8370ec6e199e42dbfc60", "interdiff": {"filesToReview": 0, "unchangedFiles": 9, "partialFiles": 0, "uncomparedFiles": 0, "revertedFiles": 0, "hunksKept": 0, "hunksDropped": 9, "previousDiffBase": "reviewed_sha"}, "reviewedBaseSha": "0993600073efbdd55ed0750cd39c6a3ff44de517", "unchangedFiles": ["qa2872/existing/enrollment.guard.ts", "qa2872/upper/attendance.util.ts", "qa2872/upper/grades.service.ts", "qa2872/upper/seeds/term-1.ts", "qa2872/upper/seeds/term-2.ts", "qa2872/upper/seeds/term-3.ts", "qa2872/upper/seeds/term-4.ts", "qa2872/upper/seeds/term-5.ts", "qa2872/upper/seeds/term-6.ts"], "partialFiles": [], "revertedFiles": [], "reason": "rebase_interdiff"}
2026-12-05T18:06:54.910Z warn PullRequestHandlerService Diff of PR#84 since the last review was unreadable; reviewing its changes since then
    {"headSha": "9a581177a57c0af4003e8370ec6e199e42dbfc60", "baseSha": "7bb60ff77eaf6e2556ad227955caf7c382a4f75b", "fallback": "interdiff", "previousDiffBase": "reviewed_sha", "retargeted": false, "revertedFiles": 0, "revertedFileNames": [], "files": 0, "reason": "incremental_diff_unavailable"}
errors (level=error, org): 0
```
## S8 extra lines (all components, same window)
```
17:50:25.903 GitHubPullRequestHandler  Code review job enqueued for asynchronous processing
17:50:26.132 AutomationCodeReviewService  Code review already being processed for PR#84, skipping   (push B, head 12265936)
17:53:08.429 ReviewOrchestratorService  [AGENT] generalist returned 0 suggestions in 148279ms
17:53:08.735 CreateFileCommentsStage  Saved PR#84 with 239 files and 1 discarded suggestions
```

## Probe: GitHub PR files while only the lower branch is rewritten (no upper push)
```
probe: lower 049fa045b8674812af95ba7d051693742fab10e0->7bb60ff77eaf6e2556ad227955caf7c382a4f75b ; restacked upper (local only) 9a581177a57c0af4003e8370ec6e199e42dbfc60
18:05:23
t+1s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+2s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+3s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+4s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+5s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+6s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+8s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+10s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+15s files=3 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+20s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+30s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+45s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
t+60s files=308 nopatch=0 pr(base,changed_files)=7bb60ff7	308
upper pushed 18:06:46 9a581177a57c0af4003e8370ec6e199e42dbfc60
t+0s files=100 pr(head,changed_files)=9a581177	9
t+1s files=9 pr(head,changed_files)=9a581177	9
t+2s files=9 pr(head,changed_files)=9a581177	9
t+3s files=9 pr(head,changed_files)=9a581177	9
t+4s files=9 pr(head,changed_files)=9a581177	9
t+5s files=9 pr(head,changed_files)=9a581177	9
t+6s files=9 pr(head,changed_files)=9a581177	9
t+8s files=9 pr(head,changed_files)=9a581177	9
t+10s files=9 pr(head,changed_files)=9a581177	9
t+15s files=9 pr(head,changed_files)=9a581177	9
t+20s files=9 pr(head,changed_files)=9a581177	9
t+30s files=9 pr(head,changed_files)=9a581177	9
```
