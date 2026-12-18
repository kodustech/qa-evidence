# S13 bulk resume + S14 cross-org write, live

- Dates before: {"rule": [{"status": "paused", "ap": "unused"}], "hist": [{"resumedAt": null}]}
- S14: org jr-claude-2889-skip POST change-status on org A rule -> 500 {"statusCode": 500, "timestamp": "2026-12-18T13:51:20.980Z", "path": "/kody-rules/change-status-kody-rules", "error": "Internal Server Error", "message": "An unexpected error occurred"}
- Dates after the cross-org call: {"rule": [{"status": "paused", "ap": "unused"}], "hist": [{"resumedAt": null}]}
- S13: org jr-claude-2889 POST change-status active -> 201 {"data": [{"uuid": "7a305663-a491-42bb-85fe-8d4c16c46d71", "type": "standard", "title": "Return API Dates as ISO-8601 UTC Strings", "rule": "Dates crossing an API boundary must be serialized as ISO-8601 strings in UTC. Do not return Date objects cons
- Dates after the bulk resume: {"rule": [{"status": "active", "ap": null}], "hist": [{"resumedAt": "2026-12-18T13:51:24.230Z", "resumedBy": {"userId": "7e385580-124f-4db6-b136-491319ea6bc5"}}]}
2026-12-18T13:51:26Z bulk resumed Dates 7a305663 via change-status; cross-org attempt from skip org first
