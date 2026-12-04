# QA #2739 S10/S11: QA-wide before/after on DeepSeek, Token Usage surface

## S10 cut
Cut = first stats line in the new format (`read their leader`): 2026-12-02T14:38:00Z. Pre window 2026-11-28T00:00Z to the cut; post window the cut to 2026-12-04T18:15Z. `mine` = jr-claude-github (includes this QA's R1).

## Stats lines (observability_logs_ts, component KodyRulesShardedAgent)
```json
[
{
"t": "2026-11-28T20:17:39.792Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 10
}
},
{
"t": "2026-11-28T21:11:40.797Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 2,
"groups": 2,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 12
}
},
{
"t": "2026-11-28T21:11:53.369Z",
"new": false,
"org": "4c73f172-aa70-4ad5-87a3-819a915c23e2",
"a": {
"fileShards": 2,
"groups": 2,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 28
}
},
{
"t": "2026-11-28T21:17:12.812Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 12
}
},
{
"t": "2026-11-28T21:17:17.043Z",
"new": false,
"org": "4c73f172-aa70-4ad5-87a3-819a915c23e2",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 28
}
},
{
"t": "2026-11-28T21:17:26.843Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 13
}
},
{
"t": "2026-11-28T23:09:37.532Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 17
}
},
{
"t": "2026-11-28T23:14:12.014Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 17
}
},
{
"t": "2026-11-28T23:16:13.789Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 0
}
},
{
"t": "2026-11-28T23:17:36.595Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 0
}
},
{
"t": "2026-11-28T23:32:58.517Z",
"new": false,
"org": "a570f880-a17c-46d5-8ffd-7955455f20aa",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 236
}
},
{
"t": "2026-11-29T18:53:26.738Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 49
}
},
{
"t": "2026-11-29T18:53:55.668Z",
"new": false,
"org": "4c73f172-aa70-4ad5-87a3-819a915c23e2",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 37
}
},
{
"t": "2026-11-29T19:02:49.364Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 50
}
},
{
"t": "2026-11-29T19:18:21.766Z",
"new": false,
"org": "d1be5448-1918-44e7-8a52-363ad1ec07ed",
"a": {
"fileShards": 4,
"groups": 4,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 27
}
},
{
"t": "2026-11-29T19:27:35.249Z",
"new": false,
"org": "d1be5448-1918-44e7-8a52-363ad1ec07ed",
"a": {
"fileShards": 4,
"groups": 4,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 28
}
},
{
"t": "2026-11-29T19:28:22.603Z",
"new": false,
"org": "a570f880-a17c-46d5-8ffd-7955455f20aa",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 237
}
},
{
"t": "2026-11-29T19:34:11.971Z",
"new": false,
"org": "d1be5448-1918-44e7-8a52-363ad1ec07ed",
"a": {
"fileShards": 4,
"groups": 4,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 29
}
},
{
"t": "2026-11-29T20:38:50.600Z",
"new": false,
"org": "4c73f172-aa70-4ad5-87a3-819a915c23e2",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 1
}
},
{
"t": "2026-11-29T20:38:58.731Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 3,
"groups": 1,
"sharedGroups": 1,
"siblings": 2,
"after": 0,
"early": 2,
"pr": 19
}
},
{
"t": "2026-11-29T20:41:50.065Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 19
}
},
{
"t": "2026-11-29T20:43:33.930Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 4,
"groups": 1,
"sharedGroups": 1,
"siblings": 3,
"after": 0,
"early": 3,
"pr": 0
}
},
{
"t": "2026-11-29T21:53:03.116Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 3,
"groups": 2,
"sharedGroups": 1,
"siblings": 1,
"after": 0,
"early": 1,
"pr": 20
}
},
{
"t": "2026-11-29T21:53:11.213Z",
"new": false,
"org": "4c73f172-aa70-4ad5-87a3-819a915c23e2",
"a": {
"fileShards": 3,
"groups": 2,
"sharedGroups": 1,
"siblings": 1,
"after": 0,
"early": 1,
"pr": 44
}
},
{
"t": "2026-11-29T21:53:17.259Z",
"new": false,
"org": "2b4fdd21-4a09-4464-80bd-f4417ec8843a",
"a": {
"fileShards": 3,
"groups": 2,
"sharedGroups": 1,
"siblings": 1,
"after": 0,
"early": 1,
"pr": 39
}
},
{
"t": "2026-11-29T21:53:23.051Z",
"new": false,
"org": "a570f880-a17c-46d5-8ffd-7955455f20aa",
"a": {
"fileShards": 2,
"groups": 1,
"sharedGroups": 1,
"siblings": 1,
"after": 0,
"early": 1,
"pr": 240
}
},
{
"t": "2026-11-29T21:53:37.546Z",
"new": false,
"org": "d1be5448-1918-44e7-8a52-363ad1ec07ed",
"a": {
"fileShards": 3,
"groups": 2,
"sharedGroups": 1,
"siblings": 1,
"after": 0,
"early": 1,
"pr": 31
}
},
{
"t": "2026-11-29T21:57:10.298Z",
"new": false,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 2,
"groups": 2,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 20
}
},
{
"t": "2026-11-30T13:55:30.643Z",
"new": false,
"org": "a570f880-a17c-46d5-8ffd-7955455f20aa",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"pr": 241
}
},
{
"t": "2026-12-02T14:38:00.035Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 5,
"groups": 1,
"sharedGroups": 1,
"siblings": 4,
"after": 2,
"early": 0,
"idleWaits": 3,
"idleWaitMs": 279,
"rel": 0,
"hand": 2,
"pr": 46
}
},
{
"t": "2026-12-02T14:42:32.328Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 5,
"groups": 1,
"sharedGroups": 1,
"siblings": 4,
"after": 1,
"early": 3,
"idleWaits": 3,
"idleWaitMs": 15017,
"rel": 1,
"hand": 0,
"pr": 46
}
},
{
"t": "2026-12-02T14:46:40.949Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 5,
"groups": 1,
"sharedGroups": 1,
"siblings": 4,
"after": 1,
"early": 3,
"idleWaits": 3,
"idleWaitMs": 15017,
"rel": 1,
"hand": 0,
"pr": 47
}
},
{
"t": "2026-12-02T14:50:13.835Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 5,
"groups": 1,
"sharedGroups": 1,
"siblings": 4,
"after": 1,
"early": 3,
"idleWaits": 3,
"idleWaitMs": 15016,
"rel": 1,
"hand": 0,
"pr": 48
}
},
{
"t": "2026-12-02T14:52:50.509Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 5,
"groups": 1,
"sharedGroups": 1,
"siblings": 4,
"after": 2,
"early": 0,
"idleWaits": 3,
"idleWaitMs": 279,
"rel": 0,
"hand": 2,
"pr": 49
}
},
{
"t": "2026-12-02T15:12:20.183Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 0,
"hand": 0,
"pr": 50
}
},
{
"t": "2026-12-02T15:21:02.770Z",
"new": true,
"org": "458e859c-1514-496d-b39b-f1a8f677e2de",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 0,
"hand": 0,
"pr": 50
}
},
{
"t": "2026-12-02T20:22:13.702Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1053
}
},
{
"t": "2026-12-02T20:24:36.573Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1054
}
},
{
"t": "2026-12-02T20:27:01.953Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1055
}
},
{
"t": "2026-12-02T20:28:09.072Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 2,
"groups": 1,
"sharedGroups": 1,
"siblings": 1,
"after": 1,
"early": 0,
"idleWaits": 1,
"idleWaitMs": 2448,
"rel": 1,
"hand": 0,
"pr": 1056
}
},
{
"t": "2026-12-02T21:02:06.453Z",
"new": true,
"org": "43ba1748-5b1f-4770-8ef5-570b377ee998",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1631
}
},
{
"t": "2026-12-02T21:11:52.103Z",
"new": true,
"org": "4aae350c-c6bc-4c26-999f-88a24d06ea81",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1529
}
},
{
"t": "2026-12-02T21:23:33.918Z",
"new": true,
"org": "7bd1a43b-5468-46c9-a3c9-fd986b450028",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 2978
}
},
{
"t": "2026-12-03T02:00:22.728Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1057
}
},
{
"t": "2026-12-03T20:38:09.808Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1058
}
},
{
"t": "2026-12-03T20:40:37.573Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1059
}
},
{
"t": "2026-12-03T20:43:00.550Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1060
}
},
{
"t": "2026-12-03T20:44:28.375Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 2,
"groups": 1,
"sharedGroups": 1,
"siblings": 1,
"after": 1,
"early": 0,
"idleWaits": 1,
"idleWaitMs": 2247,
"rel": 1,
"hand": 0,
"pr": 1061
}
},
{
"t": "2026-12-03T21:22:20.826Z",
"new": true,
"org": "43ba1748-5b1f-4770-8ef5-570b377ee998",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1636
}
},
{
"t": "2026-12-03T21:33:11.354Z",
"new": true,
"org": "4aae350c-c6bc-4c26-999f-88a24d06ea81",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1533
}
},
{
"t": "2026-12-03T21:41:34.404Z",
"new": true,
"org": "7bd1a43b-5468-46c9-a3c9-fd986b450028",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 2997
}
},
{
"t": "2026-12-04T13:48:28.841Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1062
}
},
{
"t": "2026-12-04T13:51:34.073Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1063
}
},
{
"t": "2026-12-04T13:54:18.699Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1064
}
},
{
"t": "2026-12-04T13:55:36.271Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 2,
"groups": 1,
"sharedGroups": 1,
"siblings": 1,
"after": 1,
"early": 0,
"idleWaits": 1,
"idleWaitMs": 2847,
"rel": 1,
"hand": 0,
"pr": 1065
}
},
{
"t": "2026-12-04T13:59:42.099Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 2,
"groups": 1,
"sharedGroups": 1,
"siblings": 1,
"after": 1,
"early": 0,
"idleWaits": 1,
"idleWaitMs": 3169,
"rel": 1,
"hand": 0,
"pr": 1066
}
},
{
"t": "2026-12-04T14:37:03.502Z",
"new": true,
"org": "43ba1748-5b1f-4770-8ef5-570b377ee998",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1641
}
},
{
"t": "2026-12-04T14:45:19.986Z",
"new": true,
"org": "4aae350c-c6bc-4c26-999f-88a24d06ea81",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1537
}
},
{
"t": "2026-12-04T14:54:42.933Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1067
}
},
{
"t": "2026-12-04T14:57:45.180Z",
"new": true,
"org": "7bd1a43b-5468-46c9-a3c9-fd986b450028",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 3010
}
},
{
"t": "2026-12-04T14:58:09.032Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1068
}
},
{
"t": "2026-12-04T15:00:38.375Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1069
}
},
{
"t": "2026-12-04T15:02:09.239Z",
"new": true,
"org": "2cef0d18-d327-4506-b6ec-c7ce9aa5cbea",
"a": {
"fileShards": 2,
"groups": 1,
"sharedGroups": 1,
"siblings": 1,
"after": 1,
"early": 0,
"idleWaits": 1,
"idleWaitMs": 3322,
"rel": 1,
"hand": 0,
"pr": 1070
}
},
{
"t": "2026-12-04T15:37:35.842Z",
"new": true,
"org": "43ba1748-5b1f-4770-8ef5-570b377ee998",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1646
}
},
{
"t": "2026-12-04T15:47:57.314Z",
"new": true,
"org": "4aae350c-c6bc-4c26-999f-88a24d06ea81",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 1541
}
},
{
"t": "2026-12-04T15:57:37.280Z",
"new": true,
"org": "7bd1a43b-5468-46c9-a3c9-fd986b450028",
"a": {
"fileShards": 1,
"groups": 1,
"sharedGroups": 0,
"siblings": 0,
"after": 0,
"early": 0,
"idleWaits": 0,
"idleWaitMs": 0,
"rel": 1,
"hand": 0,
"pr": 3014
}
},
{
"t": "2026-12-04T17:59:16.510Z",
"new": true,
"org": "1376936a-961c-4267-862b-cbc19d309ce4",
"a": {
"fileShards": 9,
"groups": 3,
"sharedGroups": 2,
"siblings": 6,
"after": 5,
"early": 1,
"idleWaits": 1,
"idleWaitMs": 5000,
"rel": 3,
"hand": 0,
"pr": 65
}
}
]
```

## Span sums by period/name/route (observability_telemetry, tu.model = opencode_go/deepseek-v4.1-flash, tu.sys != true)
```json
[
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR_consolidation",
"route": "prSummary",
"mine": false
},
"n": 2,
"in": 2355,
"cr": 640,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-bug",
"route": "codeReview",
"mine": false
},
"n": 10,
"in": 158688,
"cr": 113536,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-security",
"route": "codeReview",
"mine": false
},
"n": 2,
"in": 32781,
"cr": 22784,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review::dedup",
"route": "codeReview",
"mine": false
},
"n": 25,
"in": 30553,
"cr": 768,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentAnalysisService::commentIrrelevanceFilter",
"route": "codeReview",
"mine": false
},
"n": 12,
"in": 5743,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "kody-rules.detector-compiler",
"route": "codeReview",
"mine": true
},
"n": 14,
"in": 22850,
"cr": 6272,
"cw": 0
},
{
"_id": {
"post": true,
"name": "severity-classifier",
"route": "codeReview",
"mine": true
},
"n": 6,
"in": 12588,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-generalist-recovery",
"route": "codeReview",
"mine": false
},
"n": 28,
"in": 28436,
"cr": 3456,
"cw": 0
},
{
"_id": {
"post": false,
"name": "severity-classifier",
"route": "codeReview",
"mine": true
},
"n": 21,
"in": 34307,
"cr": 11520,
"cw": 0
},
{
"_id": {
"post": true,
"name": "SuggestionLLMValidator::checkSuggestionSimplicity",
"route": "codeReview",
"mine": true
},
"n": 54,
"in": 25272,
"cr": 6912,
"cw": 0
},
{
"_id": {
"post": false,
"name": "KodyIssuesAnalysisService::resolveExistingIssues",
"route": "codeReview",
"mine": true
},
"n": 26,
"in": 172163,
"cr": 23296,
"cw": 0
},
{
"_id": {
"post": true,
"name": "CommentAnalysisService::commentIrrelevanceFilter",
"route": "codeReview",
"mine": false
},
"n": 9,
"in": 6044,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-enrich",
"route": "codeReview",
"mine": true
},
"n": 51,
"in": 76641,
"cr": 14336,
"cw": 0
},
{
"_id": {
"post": false,
"name": "BusinessRulesValidation::businessRulesAnalyzer",
"route": "businessValidation",
"mine": false
},
"n": 10,
"in": 49983,
"cr": 34816,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-custom-qa2671-token-guard-recovery",
"route": "customAgent",
"mine": true
},
"n": 1,
"in": 849,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "dedup-tiebreak",
"route": "codeReview",
"mine": false
},
"n": 11,
"in": 4994,
"cr": 2048,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-bug-verify",
"route": "codeReview",
"mine": false
},
"n": 35,
"in": 487578,
"cr": 390784,
"cw": 0
},
{
"_id": {
"post": false,
"name": "ConversationalAgent::conversationAgent",
"route": "conversation",
"mine": false
},
"n": 25,
"in": 1268385,
"cr": 634624,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-generalist",
"route": "codeReview",
"mine": true
},
"n": 57,
"in": 2269842,
"cr": 1736960,
"cw": 0
},
{
"_id": {
"post": false,
"name": "ChatWithKodyFromGitUseCase::classifyImplicitReply",
"route": "conversation",
"mine": true
},
"n": 3,
"in": 2922,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "detectExternalReferences",
"route": "codeReview",
"mine": true
},
"n": 14,
"in": 12626,
"cr": 3200,
"cw": 0
},
{
"_id": {
"post": true,
"name": "CommentManagerService::generateSummaryPR",
"route": "prSummary",
"mine": true
},
"n": 7,
"in": 17767,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-custom-qa2671-token-guard-convention-verify",
"route": "customAgent",
"mine": true
},
"n": 3,
"in": 19453,
"cr": 11392,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review::dedup",
"route": "codeReview",
"mine": true
},
"n": 7,
"in": 11921,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-kody-rule-evidence-verdict",
"route": "kodyRulesReview",
"mine": false
},
"n": 39,
"in": 72520,
"cr": 19072,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-generalist-verify",
"route": "codeReview",
"mine": true
},
"n": 86,
"in": 1519380,
"cr": 1091328,
"cw": 0
},
{
"_id": {
"post": true,
"name": "suggestion-formatter",
"route": "codeReview",
"mine": true
},
"n": 7,
"in": 18602,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": true,
"name": "severity-classifier",
"route": "codeReview",
"mine": false
},
"n": 56,
"in": 81166,
"cr": 4608,
"cw": 0
},
{
"_id": {
"post": true,
"name": "CommentManagerService::generateSummaryPR",
"route": "prSummary",
"mine": false
},
"n": 80,
"in": 67222,
"cr": 7168,
"cw": 0
},
{
"_id": {
"post": true,
"name": "suggestion-formatter",
"route": "codeReview",
"mine": false
},
"n": 56,
"in": 42410,
"cr": 5760,
"cw": 0
},
{
"_id": {
"post": true,
"name": "KodyIssuesAnalysisService::mergeSuggestionsIntoIssues",
"route": "codeReview",
"mine": false
},
"n": 17,
"in": 44271,
"cr": 3328,
"cw": 0
},
{
"_id": {
"post": true,
"name": "detectExternalReferences",
"route": "codeReview",
"mine": false
},
"n": 31,
"in": 29967,
"cr": 12800,
"cw": 0
},
{
"_id": {
"post": false,
"name": "SuggestionLLMValidator::checkSuggestionSimplicity",
"route": "codeReview",
"mine": true
},
"n": 58,
"in": 70663,
"cr": 8064,
"cw": 0
},
{
"_id": {
"post": false,
"name": "BusinessRulesValidation::businessRulesAnalyzer",
"route": "businessValidation",
"mine": true
},
"n": 11,
"in": 72463,
"cr": 27776,
"cw": 0
},
{
"_id": {
"post": false,
"name": "dedup-tiebreak",
"route": "codeReview",
"mine": true
},
"n": 3,
"in": 1351,
"cr": 256,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-generalist-recovery",
"route": "codeReview",
"mine": true
},
"n": 17,
"in": 24870,
"cr": 1664,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-kody-rule-verify",
"route": "kodyRulesReview",
"mine": false
},
"n": 47,
"in": 410924,
"cr": 286336,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR_chunk_2",
"route": "prSummary",
"mine": true
},
"n": 1,
"in": 20033,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": true,
"name": "dedup-tiebreak",
"route": "codeReview",
"mine": true
},
"n": 3,
"in": 1517,
"cr": 256,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-custom-qa-2628r3-astgrep",
"route": "customAgent",
"mine": true
},
"n": 5,
"in": 49265,
"cr": 22016,
"cw": 0
},
{
"_id": {
"post": false,
"name": "kody-rules.detector-compiler",
"route": "codeReview",
"mine": false
},
"n": 44,
"in": 72285,
"cr": 45952,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-generalist",
"route": "codeReview",
"mine": true
},
"n": 15,
"in": 2371318,
"cr": 1659136,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kodus-rules-review-agent.shard",
"route": "kodyRulesReview",
"mine": false
},
"n": 39,
"in": 70843,
"cr": 11520,
"cw": 0
},
{
"_id": {
"post": true,
"name": "KodyIssuesAnalysisService::resolveExistingIssues",
"route": "codeReview",
"mine": false
},
"n": 34,
"in": 84933,
"cr": 12032,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-enrich",
"route": "codeReview",
"mine": false
},
"n": 68,
"in": 101493,
"cr": 16384,
"cw": 0
},
{
"_id": {
"post": false,
"name": "KodyIssuesAnalysisService::resolveExistingIssues",
"route": "codeReview",
"mine": false
},
"n": 19,
"in": 43737,
"cr": 22528,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-security-verify",
"route": "codeReview",
"mine": false
},
"n": 3,
"in": 55404,
"cr": 46208,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-kody-rule-verify",
"route": "kodyRulesReview",
"mine": false
},
"n": 53,
"in": 380599,
"cr": 215040,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-kody-rule-evidence-verdict",
"route": "kodyRulesReview",
"mine": false
},
"n": 52,
"in": 78271,
"cr": 5120,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kodus-rules-review-agent.shard",
"route": "kodyRulesReview",
"mine": true
},
"n": 17,
"in": 84026,
"cr": 14208,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review::repeat-check",
"route": "codeReview",
"mine": true
},
"n": 5,
"in": 12693,
"cr": 768,
"cw": 0
},
{
"_id": {
"post": true,
"name": "detectExternalReferences",
"route": "codeReview",
"mine": true
},
"n": 8,
"in": 8487,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.atom-decomposition",
"route": "codeReview",
"mine": false
},
"n": 4,
"in": 2902,
"cr": 2560,
"cw": 0
},
{
"_id": {
"post": false,
"name": "detectExternalReferences",
"route": "codeReview",
"mine": false
},
"n": 47,
"in": 42324,
"cr": 26112,
"cw": 0
},
{
"_id": {
"post": false,
"name": "KodyIssuesAnalysisService::mergeSuggestionsIntoIssues",
"route": "codeReview",
"mine": false
},
"n": 5,
"in": 15458,
"cr": 5376,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.atom-verify",
"route": "codeReview",
"mine": true
},
"n": 8,
"in": 14128,
"cr": 384,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-generalist-verify",
"route": "codeReview",
"mine": false
},
"n": 138,
"in": 2132733,
"cr": 1648256,
"cw": 0
},
{
"_id": {
"post": true,
"name": "KodyIssuesAnalysisService::resolveExistingIssues",
"route": "codeReview",
"mine": true
},
"n": 4,
"in": 10503,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review::dedup",
"route": "codeReview",
"mine": false
},
"n": 34,
"in": 43058,
"cr": 6144,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-performance-recovery",
"route": "codeReview",
"mine": false
},
"n": 1,
"in": 642,
"cr": 256,
"cw": 0
},
{
"_id": {
"post": false,
"name": "suggestion-formatter",
"route": "codeReview",
"mine": true
},
"n": 21,
"in": 68387,
"cr": 2304,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-enrich",
"route": "codeReview",
"mine": true
},
"n": 49,
"in": 147678,
"cr": 7424,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-generalist",
"route": "codeReview",
"mine": false
},
"n": 162,
"in": 9422726,
"cr": 7672704,
"cw": 0
},
{
"_id": {
"post": true,
"name": "dedup-tiebreak",
"route": "codeReview",
"mine": false
},
"n": 11,
"in": 6148,
"cr": 256,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-kody-rule-evidence-verdict",
"route": "kodyRulesReview",
"mine": true
},
"n": 54,
"in": 114698,
"cr": 28288,
"cw": 0
},
{
"_id": {
"post": true,
"name": "DocumentationSearchExaService::documentationSearchExaFormat",
"route": "codeReview",
"mine": false
},
"n": 32,
"in": 464471,
"cr": 1024,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-generalist-verify",
"route": "codeReview",
"mine": false
},
"n": 101,
"in": 1680723,
"cr": 1133184,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.atom-verify",
"route": "codeReview",
"mine": false
},
"n": 4,
"in": 7382,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "BusinessRulesValidation::gapCheck",
"route": "businessValidation",
"mine": true
},
"n": 13,
"in": 118156,
"cr": 75904,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.atom-detector-compiler",
"route": "codeReview",
"mine": false
},
"n": 33,
"in": 56172,
"cr": 35328,
"cw": 0
},
{
"_id": {
"post": false,
"name": "KodyIssuesAnalysisService::mergeSuggestionsIntoIssues",
"route": "codeReview",
"mine": true
},
"n": 6,
"in": 62679,
"cr": 3328,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR",
"route": "prSummary",
"mine": false
},
"n": 42,
"in": 41001,
"cr": 5760,
"cw": 0
},
{
"_id": {
"post": true,
"name": "ConversationalAgent::conversationAgent",
"route": "conversation",
"mine": false
},
"n": 6,
"in": 51273,
"cr": 25088,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.atom-detector-compiler",
"route": "codeReview",
"mine": true
},
"n": 67,
"in": 113182,
"cr": 75264,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-performance-verify",
"route": "codeReview",
"mine": false
},
"n": 13,
"in": 159013,
"cr": 125184,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-kody-rule-verify",
"route": "kodyRulesReview",
"mine": true
},
"n": 29,
"in": 291238,
"cr": 198656,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-generalist-verify",
"route": "codeReview",
"mine": true
},
"n": 52,
"in": 1414205,
"cr": 858112,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review::dedup",
"route": "codeReview",
"mine": true
},
"n": 17,
"in": 21480,
"cr": 1536,
"cw": 0
},
{
"_id": {
"post": false,
"name": "gapCheck-tool-repair",
"route": "businessValidation",
"mine": true
},
"n": 1,
"in": 182,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.detector-compiler",
"route": "codeReview",
"mine": false
},
"n": 31,
"in": 52872,
"cr": 17280,
"cw": 0
},
{
"_id": {
"post": false,
"name": "ChatWithKodyFromGitUseCase::classifyImplicitReply",
"route": "conversation",
"mine": false
},
"n": 4,
"in": 3831,
"cr": 512,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR_chunk_1",
"route": "prSummary",
"mine": false
},
"n": 2,
"in": 136453,
"cr": 512,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-generalist-recovery",
"route": "codeReview",
"mine": true
},
"n": 1,
"in": 762,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR",
"route": "prSummary",
"mine": true
},
"n": 19,
"in": 70638,
"cr": 2944,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.detector-compiler",
"route": "codeReview",
"mine": true
},
"n": 8,
"in": 14403,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "suggestion-formatter",
"route": "codeReview",
"mine": false
},
"n": 40,
"in": 48451,
"cr": 9216,
"cw": 0
},
{
"_id": {
"post": false,
"name": "ConversationalAgent::conversationAgent",
"route": "conversation",
"mine": true
},
"n": 7,
"in": 265652,
"cr": 187136,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-custom-qa-2628-astgrep",
"route": "customAgent",
"mine": true
},
"n": 2,
"in": 38081,
"cr": 24704,
"cw": 0
},
{
"_id": {
"post": false,
"name": "kodus-rules-review-agent.shard",
"route": "kodyRulesReview",
"mine": false
},
"n": 39,
"in": 66830,
"cr": 18432,
"cw": 0
},
{
"_id": {
"post": false,
"name": "BusinessRulesValidation::replyClassifier",
"route": "businessValidation",
"mine": false
},
"n": 1,
"in": 828,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-generalist",
"route": "codeReview",
"mine": false
},
"n": 104,
"in": 5049142,
"cr": 4053632,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR_chunk_1",
"route": "prSummary",
"mine": true
},
"n": 1,
"in": 19789,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-performance",
"route": "codeReview",
"mine": false
},
"n": 6,
"in": 81921,
"cr": 58112,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-custom-qa2671-token-guard",
"route": "customAgent",
"mine": true
},
"n": 6,
"in": 100816,
"cr": 72192,
"cw": 0
},
{
"_id": {
"post": true,
"name": "ConversationalAgent::conversationAgent",
"route": "conversation",
"mine": true
},
"n": 1,
"in": 6490,
"cr": 1152,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR_consolidation",
"route": "prSummary",
"mine": true
},
"n": 1,
"in": 827,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": false,
"name": "severity-classifier",
"route": "codeReview",
"mine": false
},
"n": 39,
"in": 64956,
"cr": 27648,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review::repeat-check",
"route": "codeReview",
"mine": false
},
"n": 3,
"in": 6542,
"cr": 2304,
"cw": 0
},
{
"_id": {
"post": true,
"name": "kody-rules.atom-decomposition",
"route": "codeReview",
"mine": true
},
"n": 8,
"in": 5804,
"cr": 640,
"cw": 0
},
{
"_id": {
"post": false,
"name": "CommentManagerService::generateSummaryPR_chunk_2",
"route": "prSummary",
"mine": false
},
"n": 2,
"in": 55026,
"cr": 256,
"cw": 0
},
{
"_id": {
"post": true,
"name": "SuggestionLLMValidator::checkSuggestionSimplicity",
"route": "codeReview",
"mine": false
},
"n": 21,
"in": 9428,
"cr": 768,
"cw": 0
},
{
"_id": {
"post": false,
"name": "BusinessRulesValidation::gapCheck",
"route": "businessValidation",
"mine": false
},
"n": 11,
"in": 74429,
"cr": 43648,
"cw": 0
},
{
"_id": {
"post": false,
"name": "kodus-rules-review-agent.shard",
"route": "kodyRulesReview",
"mine": true
},
"n": 35,
"in": 73418,
"cr": 18816,
"cw": 0
},
{
"_id": {
"post": false,
"name": "BusinessRulesValidation::replyClassifier",
"route": "businessValidation",
"mine": true
},
"n": 4,
"in": 3033,
"cr": 0,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-kody-rule-verify",
"route": "kodyRulesReview",
"mine": true
},
"n": 54,
"in": 789980,
"cr": 475264,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-enrich",
"route": "codeReview",
"mine": false
},
"n": 134,
"in": 214108,
"cr": 49152,
"cw": 0
},
{
"_id": {
"post": true,
"name": "code-review-generalist-recovery",
"route": "codeReview",
"mine": false
},
"n": 99,
"in": 89614,
"cr": 9984,
"cw": 0
},
{
"_id": {
"post": false,
"name": "code-review-kody-rule-evidence-verdict",
"route": "kodyRulesReview",
"mine": true
},
"n": 31,
"in": 56556,
"cr": 14208,
"cw": 0
}
]
```

## S11: Token Usage API vs Mongo, jr-claude-github, 2026-12-04T17:50Z..18:01Z, byok=true
### GET /usage/tokens/by-area
```json
{
 "data": [
  {
   "model": "opencode_go/deepseek-v4.1-flash",
   "input": 789163,
   "output": 107166,
   "total": 896329,
   "outputReasoning": 46104,
   "cacheRead": 422400,
   "cacheWrite": 0,
   "area": "kody_rules"
  },
  {
   "model": "opencode_go/deepseek-v4.1-flash",
   "input": 437207,
   "output": 25183,
   "total": 462390,
   "outputReasoning": 14057,
   "cacheRead": 274560,
   "cacheWrite": 0,
   "area": "review"
  }
 ],
 "statusCode": 200,
 "type": "Array"
}
```
### GET /usage/tokens/summary
```json
{
 "data": {
  "totals": {
   "model": "",
   "input": 1226370,
   "output": 132349,
   "total": 1358719,
   "outputReasoning": 60161,
   "cacheRead": 696960,
   "cacheWrite": 0
  },
  "totalCost": {
   "input": 0.13529178432,
   "output": 0.16911025824,
   "cacheRead": 0.008905476096,
   "cacheWrite": 0,
   "total": 0.31330751865600004
  },
  "byModel": [
   {
    "model": "opencode_go/deepseek-v4.1-flash",
    "input": 1226370,
    "output": 132349,
    "total": 1358719,
    "outputReasoning": 60161,
    "cacheRead": 696960,
    "cacheWrite": 0,
    "cost": {
     "input": 0.13529178432,
     "output": 0.16911025824,
     "cacheRead": 0.008905476096,
     "cacheWrite": 0,
     "total": 0.31330751865600004
    },
    "pricingSource": "catalog"
   }
  ]
 },
 "statusCode": 200,
 "type": "Object"
}
```
### Mongo sum (same filter: org, window, tu.isByok true), by tu.area/tu.route
```json
[
 {
  "_id": {
   "area": "kody_rules",
   "route": "kodyRulesReview"
  },
  "n": 92,
  "input": 732624,
  "cacheRead": 379392,
  "cacheWrite": 0
 },
 {
  "_id": {
   "area": "kody_rules",
   "route": "codeReview"
  },
  "n": 34,
  "input": 56539,
  "cacheRead": 43008,
  "cacheWrite": 0
 },
 {
  "_id": {
   "area": "review",
   "route": "codeReview"
  },
  "n": 12,
  "input": 437207,
  "cacheRead": 274560,
  "cacheWrite": 0
 }
]
```