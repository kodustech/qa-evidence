# S16 — the new "whole PR-level call failed" save path (merge 80aadfdfe)

`create-pr-level-comments.stage.ts:199-205` (merge): when the PR-level comment call throws, every PR-level suggestion is now saved as `{comment:{type:'pr_level',suggestion}, deliveryStatus:'failed'}` and stamped with the execution id.

## Plain node: the real `transformCommentResultsToPrLevelSuggestions` (sliced verbatim from `suggestion.service.ts` at the merge) on that input
```
{
 "count": 1,
 "id": "s1",
 "label": "kody_rules",
 "priorityStatus": "prioritized",
 "deliveryStatus": "failed",
 "hasComment": false,
 "brokenKodyRulesIds": [
  "r2"
 ]
}
logger.error calls: 0 []
stamped executionId: exec-1
```

Result: one entry, `deliveryStatus: failed`, `priorityStatus: prioritized` (PR-level default), no `comment`, no "PR-level suggestion has no comment id" error log. For the reuse gate, `needsAnotherRun` returns true for `deliveryStatus: failed` (S17), so a retry runs the rules (`undelivered_findings`).

## Readers of `prLevelSuggestions` at the merge

| reader | handling of a `failed` entry with no `comment` | verdict |
|---|---|---|
| `libs/code-review/application/use-cases/pullRequests/get-pull-request-suggestions.use-case.ts:91` (PR page / API, feeds `apps/web/.../try-port/adapt.ts`) | filters `deliveryStatus === SENT` | hidden, OK |
| `libs/code-review/infrastructure/adapters/services/pr-decision-store.service.ts:139-153` (repeat-check history) | reads `findPrLevelSuggestionsByPR(..., SENT)` | not counted as history, OK |
| `libs/platformData/infrastructure/adapters/repositories/pullRequests.repository.ts:1787-1800` | `$filter` on `deliveryStatus` = requested status | OK |
| `pullRequests.repository.ts:1914-1931` (suggestions by rule id) | `$match deliveryStatus: SENT` | OK |
| `libs/platformData/infrastructure/adapters/repositories/custom-agent-findings.pipelines.ts:63-110` | only entries with `customAgent.id`; grouped by delivery status | counted as failed, correct |
| `libs/platform/application/use-cases/codeManagement/chatWithKodyFromGit.use-case.ts:2436-2441` | matches by `comment.id`; entry has none | never matched, OK |
| `apps/api/src/doctor/self-hosted-doctor.service.ts:491` / `:600-615` | `sent` filter / counts `failed` as `deliveryFailed` | correct |
| `libs/platformData/domain/pullRequests/entities/pullRequests.entity.ts:67` | copies the array | OK |

No reader treats the new entries as delivered or as repeat history.
