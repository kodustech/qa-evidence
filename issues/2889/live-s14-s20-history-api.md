| case | caller org | query | status | body |
|---|---|---|---|---|
| S20 default | jr-claude-2889 | `` | 200 | {'total': 3, 'items': 3, 'nextCursor': False, 'outcomes': ['paused', 'paused', 'paused']} |
| S20 repo | jr-claude-2889 | `?repositoryId=1502042495` | 200 | {'total': 3, 'items': 3, 'nextCursor': False, 'outcomes': ['paused', 'paused', 'paused']} |
| S20 limit=1 | jr-claude-2889 | `?limit=1` | 200 | {'total': 3, 'items': 1, 'nextCursor': True, 'outcomes': ['paused']} |
| S20 limit=100 | jr-claude-2889 | `?limit=100` | 200 | {'total': 3, 'items': 3, 'nextCursor': False, 'outcomes': ['paused', 'paused', 'paused']} |
| S20 limit=0 | jr-claude-2889 | `?limit=0` | 400 | {"statusCode": 400, "timestamp": "2026-12-18T13:46:17.880Z", "path": "/kody-rules/auto-pause-history?limit=0", "error": "Bad Request", "message": "limit must be a positive number"} |
| S20 limit=101 | jr-claude-2889 | `?limit=101` | 400 | {"statusCode": 400, "timestamp": "2026-12-18T13:46:18.460Z", "path": "/kody-rules/auto-pause-history?limit=101", "error": "Bad Request", "message": "limit must not be greater than 100"} |
| S20 limit=abc | jr-claude-2889 | `?limit=abc` | 400 | {"statusCode": 400, "timestamp": "2026-12-18T13:46:19.010Z", "path": "/kody-rules/auto-pause-history?limit=abc", "error": "Bad Request", "message": "limit must not be greater than 100, limit must be a positive number, limit must be an integer number"} |
| S20 bad cursor | jr-claude-2889 | `?cursor=not-a-cursor` | 400 | {"statusCode": 400, "timestamp": "2026-12-18T13:46:19.608Z", "path": "/kody-rules/auto-pause-history?cursor=not-a-cursor", "error": "Bad Request", "message": "Invalid cursor"} |
| S20 bad cursor b64 | jr-claude-2889 | `?cursor=eyJ4IjoxfQ` | 400 | {"statusCode": 400, "timestamp": "2026-12-18T13:46:20.162Z", "path": "/kody-rules/auto-pause-history?cursor=eyJ4IjoxfQ", "error": "Bad Request", "message": "Invalid cursor"} |
| S14 other org repo | jr-claude-2889-skip | `?repositoryId=1502042495` | 200 | {'total': 0, 'items': 0, 'nextCursor': False, 'outcomes': []} |
| S14 other org global | jr-claude-2889-skip | `` | 200 | {'total': 0, 'items': 0, 'nextCursor': False, 'outcomes': []} |

S20 paging limit=1: pages=3, titles=['Use NestJS Logger Instead of console.log', 'Wrap Multi-Table Writes in a Single Transaction', 'Return API Dates as ISO-8601 UTC Strings'], distinct=3

S14 unauthenticated: 401
