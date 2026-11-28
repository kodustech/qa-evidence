# #2628 retest 2 — S4: the use-after-release WARN is now false on a use that succeeds

Local harness. Real AgentReviewStage, ReviewOrchestratorService, CreateSandboxStage, SandboxLeaseManager and LocalSandboxService. The custom-agent `astGrep` (`useRules`, rule file read from the target branch with no sandbox command) runs through the finder registry. S1c goes further, through the real `CustomAgentProvider.execute` → `runAgentLoopViaCore` → `AiSdkAgentRunner`. The orchestrator or agent times out while the call is in its rule read. Times are ms from the stage start. cand = `2348b48c6` (the fix), ctrl = `ff1973999` (its first parent).

## What the logs show

| run | WARN `sandbox used after release` cand | WARN ctrl | late commands cand | late commands ctrl | `lastUseToReleaseMs` cand / ctrl |
|---|---|---|---|---|---|
| S1 run1 | 6004 | 6002 | ok, checkout present | `writeFile(rules.yml)` ENOENT | 5101 / 5101 |
| S1 run2 | 6002 | 6003 | ok | ENOENT | 5102 / 5100 |
| S1b run1 | 6028 | 6034 | ok | ENOENT | 5100 / 5099 |
| S1b run2 | 6056 | 6037 | ok | ENOENT | 5099 / 5097 |
| S1c (real provider) run1 | 12124 | 12260 | ok | ENOENT | 6536 / 6528 |
| S1c run2 | 12117 | 12247 | ok | ENOENT | 6543 / 6534 |
| S2 (rule read through sandbox git) | 6059 | 6079 | ok | ok (stamped command) | 5087 / 5087 |
| S5a / S5b (read or write fails at 7 s) | 7004 / 7004 | 7003 / 7004 | ok up to the injected failure | ENOENT | ~5100 / ~5100 |
| S3 (E2B stub, release at 1.2 s) | 2013 | 2021 | ok, idle-kill set 1012 ms after the last command | idle-kill set before the rules write | 1201 / 1201 |

## Reading
- **Not introduced by #2778.** The WARN and the `lastUseToReleaseMs` value were already there at ctrl. There the WARN is true: the late use fails with ENOENT because the checkout is gone. At cand the same line fires for a use that #2778 now protects and that succeeds. So #2778 turns an existing WARN into a false one and leaves it in place.
- **Mechanism, from the earlier #2628 design.** `release()` stamps `use.releasedAt` when it is called (`sandbox-lease-manager.service.ts:~681`). `stamped()` warns once per lease and stops stamping after that (`:~1765-1786`). `hold` (`:~1795-1802`) counts the call as running, but nothing tells the lease manager that the call's commands belong to the holder.
- **Usage.** `lastUseToReleaseMs` means "last stamped use before the call to release", by design. The held call's commands after the release are not counted as use. The value is not wrong; the post-release part of the held time is just invisible in the usage.
- **Reach.** It happens only when the orchestrator or agent times out, or an Ultra run releases, while a held call is between two commands. That is not only astGrep: finder tools that run more than one command can hit it too, if the release lands between their commands (`findFile`: `fd`, then `find`, then `listDir`; `grep`: `rg`, then its fallback; `readFile`: a failed read, then `listDir`). It is rare, and it is not a checkout loss.

Kept as a FAIL for the author to answer: the path the fix declares correct logs a WARN that reads like misuse.
