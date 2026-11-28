# #2628 retest 2 — S4: false `sandbox used after release` WARN and stale usage on the fixed path

Local harness at `2348b48c6` (the fix): real AgentReviewStage + ReviewOrchestratorService + CreateSandboxStage + SandboxLeaseManager + LocalSandboxService,
custom-agent `astGrep` (`useRules`, rule file on the target branch) executed through the finder registry (`buildFinderToolRegistry`, so inside `hold`),
rule read takes 6 s with no sandbox command, orchestrator hardTimeout 100 ms. Times are ms from the stage start.

## Steps
1. Agent calls `astGrep {useRules:true}`: `writeFile(sgconfig.yml)` at ~8 ms, then the 6 s rule read.
2. The orchestrator gives up; the stage releases the lease at ~5.1 s while the held call is running (`running: 1`).
3. The call goes on: `writeFile(rules.yml)` ~6.00 s, `ast-grep scan` ~6.01-6.07 s, `removeDir` ~6.07 s. The release drains and gives back at ~7.1 s (this part is the fix and works).

## Expected
The commands of a call that holds the sandbox and started before the release are the holder's legitimate use: no WARN, and the usage reports the call's last command.

## Actual (every cand run)
| run | release (stage end) | WARN `sandbox used after release` | last command end | `released` metadata `lastUseToReleaseMs` | `usage.lastUsedAt` |
|---|---|---|---|---|---|
| S1 run1 | 5105 | 6004 (level warn) | 6073 | 5101 | sgconfig write at ~2 ms |
| S1 run2 | 5107 | 6002 | 6075 | 5102 | sgconfig write |
| S1b (real buildCustomAgentTools + finderRunEnvironment) run1 | 5132 | 6028 | 6073 | 5100 | config write / version probe |
| S1b run2 | 5179 | 6056 | 6097 | 5099 | same |
| S2 (rule read via sandbox git, 6 s) | 5130 | 6059 | 6097 | 5087 | same |
| S5a / S5b (read or write fails at 7 s) | 5104 | 7004 | 7010 | 5100 | same |
| S3 (E2B stub, release at 1.2 s) | 1214 | 2013 | 2065 | (setKillAt 1012 ms after last command: correct) | n/a |

Why (code at 2348b48c6): `release()` stamps `use.releasedAt` when it is called (`sandbox-lease-manager.service.ts:~666`), before the drain. `stamped()` (`:~1760-1790`) then treats every command started after that instant as a use after release: it logs the WARN once and stops stamping `lastUsedAt`. `hold` (`:~1795`) counts the call as running but does not mark its commands as the holder's, so the path the fix declares correct emits a WARN and `lastUseToReleaseMs`/`lastUsedAt` describe the first command of the call (the config write), not the last.

Impact: every orchestrator timeout during a custom-agent `astGrep` rule read (the X5 scenario) logs a WARN on QA/prod that reads like a misuse, and the usage metric added by #2628 (`lastUseToReleaseMs`, `stopAt` minus last use) under-reports the held time. Reproduced on 7 of 7 cand runs; not a checkout deletion (the fix's main goal holds).
