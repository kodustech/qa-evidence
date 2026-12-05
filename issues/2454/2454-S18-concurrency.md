# S18: concurrent writers on a re-seeded old-team repo (jr-claude-azure, claude-athena), QA 2026-12-05

Each round: re-seed (repo `{groupingMode:full, limitationType:file, maxSuggestions:5, severityLevelFilter:medium}`), wait out the 60 s parameters cache, then in parallel threads: web route `POST /parameters/create-or-update-code-review {repositoryId:athena, configValue:{ignorePaths:[qa2454/rN/**]}}` (owner token) and team-key `PATCH /cli/config/repositories/athena/settings` with `baseBranchPatterns:[release/rN/*]`. Row read from Postgres after both returned.
```
round 1: web 201 [17:37:09.995-17:37:10.768] cli 200 [17:37:10.004-17:37:10.777]
  repo ignorePaths None baseBranches ['release/r1/*'] sc null retired in repo []
round 2: web 201 [17:38:19.643-17:38:20.419] cli 200 [17:38:19.644-17:38:20.448]
  repo ignorePaths None baseBranches ['release/r2/*'] sc null retired in repo []
round 3: web 201 [17:39:29.012-17:39:29.783] cli 200 [17:39:29.018-17:39:29.782]
  repo ignorePaths ['qa2454/r3/**'] baseBranches None sc null retired in repo []

```
No retired key survives any round and both writers answer 2xx. Each round loses one writer's field (rounds 1-2 keep only baseBranches, round 3 only ignorePaths): last-writer-wins on the whole row, both use cases read-modify-write the config without a version check. `severityLevelFilter: medium` disappears because it equals the inherited value (delta normalisation).
