# S12 live: history total and outcomes

- 13:54:05Z delete paused rule Transaction cb75ea3f -> 200 {"data": true, "statusCode": 200, "type": "Boolean"}
2026-12-18T13:54:05Z deleted rule cb75ea3f (Transaction) for S12 200
- 13:51:24Z Dates resumed through bulk change-status; 13:57:09Z its rule `resumedAt` shifted to −31 d; trigger 13:57 re-paused it (history 3 → 4, outbox 1 → 2). Logger resumed in the UI at 13:50:26Z.

## API GET /kody-rules/auto-pause-history -> 200: total=4, firstPausedAt=2026-12-18T13:40:03.825Z, items=4

| title | pausedAt | outcome fields |
|---|---|---|
| Return API Dates as ISO-8601 UTC Strings | 2026-12-18T13:57:16.767Z | {"resumedAt": null} |
| Use NestJS Logger Instead of console.log | 2026-12-18T13:40:03.825Z | {"resumedAt": "2026-12-18T13:50:26.865Z"} |
| Wrap Multi-Table Writes in a Single Transaction | 2026-12-18T13:40:03.825Z | {"resumedAt": null} |
| Return API Dates as ISO-8601 UTC Strings | 2026-12-18T13:40:03.825Z | {"resumedAt": "2026-12-18T13:51:24.230Z"} |

## Mongo kodyRuleAutoPauses: 4 rows

| ruleId | title | pausedAt | resumedAt | rule still exists |
|---|---|---|---|---|
| 7a305663 | Return API Dates as ISO-8601 UTC Strings | 2026-12-18T13:57:16.767Z | None | True |
| 7a305663 | Return API Dates as ISO-8601 UTC Strings | 2026-12-18T13:40:03.825Z | 2026-12-18T13:51:24.230Z | True |
| cb75ea3f | Wrap Multi-Table Writes in a Single Transaction | 2026-12-18T13:40:03.825Z | None | True |
| 075d7f2e | Use NestJS Logger Instead of console.log | 2026-12-18T13:40:03.825Z | 2026-12-18T13:50:26.865Z | True |

API item keys: ['currentStatus', 'directoryId', 'id', 'implemented', 'pausedAt', 'rate', 'repositoryId', 'resumedAt', 'resumedBy', 'ruleExists', 'ruleId', 'ruleTitle', 'state', 'thumbsDown', 'thumbsUp', 'triggers', 'windowEnd', 'windowStart']

## Deleted rule state and API outcome fields

- Mongo rule cb75ea3f: {'status': 'deleted', 'autoPause': True, 'updatedAt': '2026-12-18T13:40:10.111Z'}
- API Return API Dates as ISO-8601 U paused 13:57:16: currentStatus=paused ruleExists=True resumedAt=None resumedBy=None
- API Use NestJS Logger Instead of c paused 13:40:03: currentStatus=active ruleExists=True resumedAt=2026-12-18T13:50:26.865Z resumedBy=set
- API Wrap Multi-Table Writes in a S paused 13:40:03: currentStatus=deleted ruleExists=False resumedAt=None resumedBy=None
- API Return API Dates as ISO-8601 U paused 13:40:03: currentStatus=paused ruleExists=True resumedAt=2026-12-18T13:51:24.230Z resumedBy=set
