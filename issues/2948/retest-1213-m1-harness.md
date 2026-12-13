# #2948 retest, M1: local harness at merge 0d7191975 vs first parent 3cbce2e1e

Source extracted with git archive into a scratch dir per commit, node_modules linked from another checkout (no install), Node v25.8.0.
Command: API_NODE_ENV=test NODE_OPTIONS=--experimental-vm-modules jest <specs>.

## 1. The 4 suites #3031 changed

At the merge:
total passed 117, failed 0

| suite | passed | failing |
|---|---|---|
| libs/core/infrastructure/pipeline/services/pipeline-executor.service.spec.ts | 14/14 | - |
| libs/code-review/domain/approval/approval-policies.spec.ts | 34/34 | - |
| libs/code-review/pipeline/stages/initial-comment.stage.spec.ts | 6/6 | - |
| apps/api/src/cron/CheckIfPRCanBeApproved.cron.spec.ts | 63/63 | - |

At the first parent, with the merge's 4 spec files copied in:
total passed 111, failed 6

| suite | passed | failing |
|---|---|---|
| libs/core/infrastructure/pipeline/services/pipeline-executor.service.spec.ts | 13/14 | logs the previous run's id, never its stored decisions or the model's text |
| libs/code-review/domain/approval/approval-policies.spec.ts | 33/34 | records the key the eligibility verdict was reached on, and keeps it out of the comment |
| libs/code-review/pipeline/stages/initial-comment.stage.spec.ts | 5/6 | logs where the previous comment is, never the run's eligibility text |
| apps/api/src/cron/CheckIfPRCanBeApproved.cron.spec.ts | 60/63 | same verdict, reworded rationale: must not rewrite; same evidence key, reworded: still no rewrite; a pass whose verdict did not change writes nothing, whatever the model said |

## 2. Replay of the real stored PR-A #3 row (QA run 39898e3e, the 12-12 FAIL) with the five real P6 wordings seen on 12-12

Harness block appended to a scratch copy of the cron spec (same buildDeps/buildProvider helpers), real `approvalRecheck` and `approvalPolicyEligibility` read from the QA Postgres row. Production `recordRecheck` and `approveByNamedPolicy` run unmodified; only the persistence service is a jest mock (its update calls are the write count).

- R1: first pass stores the real decision (P6 text 1, evidenceKey and reviewed* present), then 5 passes with the same verdict and P6 reworded (texts 2,3,4,5,1).
- R2: the row exactly as stored before the deploy (no reviewed*, no evidenceKey) as the starting point, then 3 reworded passes.
- R3: 5 cron passes through `approveByNamedPolicy` (eligibility write + recheck), stored map = the real map, each pass returns the real decision/map with P6 reworded.
- Chains (real `evaluateApprovalPolicies` with the C1 policy set and 7 note files, only the model judge stubbed, then `recordRecheck`): A = throw, text1, text2, placeholder, text3; B = text1, throw, text2; C = six rewords.

At the merge:
```
R1 writes per reworded pass: [0,0,0,0,0] total=0 storedP6IsFirstText=true
R2 old-shape row then 3 reworded passes, writes: [1,0,0]
R3 writes per cron pass (eligibility+recheck), first pass on the stored map: [1,0,0,0,0]
chainA [{"step":"throw","wrote":1},{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"The PR conta…","wrote":0,"stored":"The PR evidence does"},{"step":"placeholder","wrote":1,"stored":"The model gave no ju"},{"step":"The supplied…","wrote":1,"stored":"The supplied evidenc"}]
chainB [{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"throw","wrote":1},{"step":"The PR conta…","wrote":1,"stored":"The PR contains no l"}]
chainC [{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"The PR conta…","wrote":0,"stored":"The PR evidence does"},{"step":"The supplied…","wrote":0,"stored":"The PR evidence does"},{"step":"The PR evide…","wrote":0,"stored":"The PR evidence does"},{"step":"The PR evide…","wrote":0,"stored":"The PR evidence does"},{"step":"The PR evide…","wrote":0,"stored":"The PR evidence does"}]
```
At the first parent:
```
R1 writes per reworded pass: [1,1,1,1,1] total=5 storedP6IsFirstText=true
R2 old-shape row then 3 reworded passes, writes: [1,1,1]
R3 writes per cron pass (eligibility+recheck), first pass on the stored map: [2,2,2,2,2]
chainA [{"step":"throw","wrote":1},{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"The PR conta…","wrote":1,"stored":"The PR contains no l"},{"step":"placeholder","wrote":1,"stored":"The model gave no ju"},{"step":"The supplied…","wrote":1,"stored":"The supplied evidenc"}]
chainB [{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"throw","wrote":1},{"step":"The PR conta…","wrote":1,"stored":"The PR contains no l"}]
chainC [{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"The PR conta…","wrote":1,"stored":"The PR contains no l"},{"step":"The supplied…","wrote":1,"stored":"The supplied evidenc"},{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"},{"step":"The PR evide…","wrote":1,"stored":"The PR evidence cont"},{"step":"The PR evide…","wrote":1,"stored":"The PR evidence does"}]
```
Reading: the first parent rewrites on every reword (R1 5/5, R3 2 writes per pass = eligibility + recheck), which is the 12-12 FAIL; the merge writes 0 after the first pass. R2: an old-shape row is rewritten once (fields added), then stable. Chains A/B: a justification that appears, goes away (failed call) or turns into the placeholder is written once each, as designed; plain rewords are not.

## 3. Mutants at the merge (one at a time, restored after each; 4 changed suites + the replay file, which also re-runs the original cron spec, so cron tests appear twice)

| mutant | file | verdict | failing tests |
|---|---|---|---|
| mu1 (A m1/B m1) recordRecheck back to plain isDeepStrictEqual(stored,next) | `CheckIfPRCanBeApproved.cron.ts` | KILLED | M1 mixed chain A: throw, reword A, reword B, placeholder, reword C; M1 mixed chain C: 6 rewords in a row, all five real texts; R1 recordRecheck: real PR-A #3 decision, P6 reworded with the 12-12 texts; R2 recordRecheck: the stored pre-deploy row as found (no reviewed*/evidenceKey), then rewords; R3 pass-level eligibility write + recheck over 5 cron passes with real map and texts; a pass whose verdict did not change writes nothing, whatever the model said; same evidence key, reworded: still no rewrite; same verdict, reworded rationale: must not rewrite |
| mu2 (A m2/B m2) pass-level eligibility guard dropped | `CheckIfPRCanBeApproved.cron.ts` | KILLED | R3 pass-level eligibility write + recheck over 5 cron passes with real map and texts; a pass whose verdict did not change writes nothing, whatever the model said; does not rewrite the run when a later pass reaches the same hold |
| mu3 (A m3) reviewed* dropped from next | `CheckIfPRCanBeApproved.cron.ts` | KILLED | same verdict on a changed PR: refreshes the justification |
| mu3b (B m5) only reviewedMetadataKey dropped from next | `CheckIfPRCanBeApproved.cron.ts` | SURVIVED | - |
| mu4 (A m4/B m4) placeholder mapped like any text (Boolean(v)) | `CheckIfPRCanBeApproved.cron.ts` | KILLED | M1 mixed chain A: throw, reword A, reword B, placeholder, reword C; a real justification replaces the "no justification" placeholder; the placeholder replacing a real justification is written too |
| mu5 (A m5) logSafePipelineMetadata returns metadata unchanged | `pipeline-executor.service.ts` | KILLED | logs the previous run's id, never its stored decisions or the model's text |
| mu6 (B m3) evidenceKey not stored on policy rows | `approval-policies.ts` | KILLED | records the key the eligibility verdict was reached on, and keeps it out of the comment |
| mu7 (extra) initial-comment logs the whole lastExecution again | `initial-comment.stage.ts` | KILLED | logs where the previous comment is, never the run's eligibility text |

mu3b survives: no spec checks `reviewedMetadataKey` alone. Effect is limited: a title/body/label edit also changes every instruction policy's `evidenceKey` (title, body and labels are in the key), which still forces the refresh; only a PR whose policies carry no instruction (so no justification to refresh) loses the reviewed-metadata refresh.
