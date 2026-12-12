# M0 deploy (2026-12-12 14:40 UTC)

git merge-base --is-ancestor: 5cf4a671a and 95cafb379 are ancestors of 5afaa065f (origin/main head).
First parent of merge 5cf4a671a: 17a8495d6.

Backend: QA GitOps Deploy runs on main (newest first):
- 5afaa065f failure 2026-12-11T20:20:32Z https://github.com/kodustech/kodus-ai/actions/runs/48867768308
- 35be54895 failure 2026-12-11T20:02:53Z https://github.com/kodustech/kodus-ai/actions/runs/48864638590
- 5cf4a671a cancelled 2026-12-11T18:11:13Z https://github.com/kodustech/kodus-ai/actions/runs/48844504839
- 17a8495d6 failure 2026-12-11T14:44:14Z https://github.com/kodustech/kodus-ai/actions/runs/48805580312

Jobs of run 48867768308 (head 5afaa065f):
- Build/push backend images and open infra PR: success 2026-12-11T20:20:39Z -> 2026-12-11T20:40:01Z
- Detect engine-path change: success 2026-12-11T20:20:34Z -> 2026-12-11T20:20:45Z
- Wait for QA ECS rollout: success 2026-12-11T20:40:05Z -> 2026-12-11T20:40:14Z
- Notify Discord (build/deploy failure only): skipped 2026-12-11T20:40:02Z -> 2026-12-11T20:40:02Z
- Tier-0 model benchmark: skipped 2026-12-11T20:40:02Z -> 2026-12-11T20:40:02Z
- E2E matrix on QA cloud / cloud matrix (matrix/fast.yml): failure 2026-12-11T20:40:19Z -> 2026-12-11T21:53:56Z
- E2E matrix on QA cloud / Append run to e2e history: success 2026-12-11T21:53:58Z -> 2026-12-11T21:54:20Z
