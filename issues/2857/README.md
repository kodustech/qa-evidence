# issues/2857

Synthetic PRs used to reproduce three review misses. Self-hosted, `BETA_FEATURES=true`, `SANDBOX_PROVIDER=local`, BYOK on an OpenAI-compatible route.

| File | PR | Finding | Badge posted |
|---|---|---|---|
| 01 | Python, single-bug PR | `auto_close.py:33` — eligibility predicate uses a negative test instead of an allow-list | Kody Rules / high |
| 02 | Python, single-bug PR | `resolution_sla.py:29` — reopen cutoff classifies transitions without reading the actor | State Transition Provenance / high |
| 03 | Python, single-bug PR | `priority-badge.md:30` — prose exception contradicts normative requirement A11Y-005 | **Bug / medium** |
| 04 | TypeScript, combined PR | `auto-close.ts:28` — same predicate defect | Kody Rules / high |
| 05 | TypeScript, combined PR | `enrollment-sla.ts:29` — same actor defect | State Transition Provenance / high |
| 06 | TypeScript, combined PR | `enrollment-status-chip.md:30` — same spec contradiction | **Bug / medium** |

03 and 06 are the evidence for this issue: a custom agent scoped to markdown found the contradiction, the generalist found it too, dedup kept the generalist's representative, and the custom agent's name is gone from the comment.
