# #2821 live blocker: QA MCP manager answers 502, so Business Logic finds no tracker

## businessValidationRuns record of the first check on test PR kodus-olimpo/claude-athena#64
```json
{
 "_id": "6b12f5df80fa8ffbfc96584a",
 "organizationId": "1376936a-961c-4267-862b-cbc19d309ce4",
 "teamId": "8aecb3fa-b4e5-46e4-99ea-cdcf7007363d",
 "repositoryId": "1468014267",
 "repositoryName": "claude-athena",
 "pullRequestNumber": 64,
 "pullRequestTitle": "qa-2821 Add grades CSV export and attendance report",
 "platformType": "GITHUB",
 "door": "auto",
 "trigger": "auto",
 "headSha": "060f79ed20e7ca127f2bc590d8a54f7914bd977b",
 "outcome": "skipped",
 "skipReason": "no_tracker",
 "references": [
  {
   "kind": "key",
   "id": "QA-2821",
   "raw": "qa-2821",
   "source": "title",
   "intent": "closes"
  },
  {
   "kind": "git_issue",
   "id": "61",
   "raw": "#61",
   "source": "body",
   "intent": "closes"
  },
  {
   "kind": "git_issue",
   "id": "62",
   "raw": "#62",
   "source": "body",
   "intent": "closes"
  }
 ],
 "attempts": [],
 "trackers": [],
 "tasks": [],
 "unseenFiles": [],
 "__v": 0,
 "createdAt": "2026-12-04T17:18:23.537Z",
 "updatedAt": "2026-12-04T17:18:23.537Z"
}
```

## Worker log (another org, same minute): MCP manager call fails with 502
```json
{
 "timestamp": "2026-12-04T17:18:47.209Z",
 "message": "Error creating Kodus MCP integration",
 "component": "MCPManagerService",
 "error": {
  "message": "Request failed with status code 502"
 }
}
```

## Probes 2026-12-04 ~17:28 UTC (org jr-claude-github)

/business-logic/task-sources 200 {"data": [], "statusCode": 200, "type": "Array"}
/business-logic/status 200 {"data": {"state": "working", "lastTaskRead": {"id": "#43", "tracker": "Git Issues", "at": "2026-11-29T20:58:54.795Z"}, "stats": {"pullRequestsChecked": 8, "metRate": 0.75, "agreedRate": 1, "couldntRead": 14, "couldntReadByReason": {"no_tracker": 11, "no_capable_tracker": 1, "too_large_for_model": 2}}}, "statusCode": 200, "type": "Object"}
web proxy /mcp/connections 502


Previous validated run in this org: 2026-11-29T20:59Z (Git Issues tracker, `lastTaskRead #43`). No `validated` run anywhere on QA since 2026-11-29T21:01Z.

Note: jr-claude-github also has no Git Issues (`kodus-issues-default`) connection today (`mcp-manager`.mcp_connections holds only its Kodus MCP row; the 11/29 one was removed after that run). Installing it goes through the MCP manager (`POST /mcp/kodusmcp/connect`), which answers 502, and the check reads connections from the same service, so a row written into the database would not be read either.

## Probe poll of the MCP manager through the web proxy (GET /api/proxy/mcp/mcp/connections, logged in as the org owner)
- 17:28:14 502
- 17:28:49 502
- 17:29:23 502
- 17:29:57 502
- 17:30:33 502
- 17:31:07 502
- 17:31:41 502
- 17:32:15 502
- 17:32:50 502
- 17:33:24 502
- 17:33:58 502
- 17:34:32 502
- 17:35:07 502
- 17:35:41 502
- 17:36:15 502
- 17:36:50 502
- 17:37:24 502
- 17:37:59 502
- 17:38:33 502
- 17:39:07 502
