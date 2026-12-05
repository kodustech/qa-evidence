# S0 — the merge is live on QA

- Backend: QA GitOps Deploy run 47515884689 (head ed4591883, contains 80aadfdfe), created 2026-12-05T11:43:04Z.
- Service restarts from observability_logs_ts ('Nest application successfully started'): 2026-12-05T11:57:41Z, 11:57:45Z, 11:58:03Z, 12:00:07Z (previous: 2026-12-04T20:30Z).
- First `[kody-rules-reuse]` log on QA: 2026-12-05T12:03:03Z. Between 2026-12-04T21:10Z and 17:00Z (before these tests) there are 8 decisions (7 `ran (not_command)`, 1 `ran (previous_not_error)`), 7 marks, 0 `reused`: no pre-deploy failed execution was reused.

## Raw: KodyRulesReuseService logs 2026-12-04T21:10Z → 2026-12-05T17:00Z
```json
[
  {
    "timestamp": "2026-12-05T12:03:03.388Z",
    "message": "[kody-rules-reuse] decision for PR#1078: ran (not_command)",
    "attributes": {
      "executionUuid": "efaf10ce-7384-4c3e-8702-f90d2a5c386e",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T12:04:16.161Z",
    "message": "[kody-rules-reuse] mark written for PR#1078",
    "attributes": {
      "executionUuid": "efaf10ce-7384-4c3e-8702-f90d2a5c386e",
      "ruleFindings": 0
    }
  },
  {
    "timestamp": "2026-12-05T12:05:56.475Z",
    "message": "[kody-rules-reuse] decision for PR#1079: ran (previous_not_error)",
    "attributes": {
      "executionUuid": "2a5b1197-61c0-4c5f-ad1e-9ace7a918828",
      "reason": "previous_not_error",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T12:06:29.679Z",
    "message": "[kody-rules-reuse] mark written for PR#1079",
    "attributes": {
      "executionUuid": "2a5b1197-61c0-4c5f-ad1e-9ace7a918828",
      "ruleFindings": 0
    }
  },
  {
    "timestamp": "2026-12-05T12:07:46.622Z",
    "message": "[kody-rules-reuse] decision for PR#1080: ran (not_command)",
    "attributes": {
      "executionUuid": "2a43cac1-b718-4edf-bba0-63ccfcb4eb49",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T12:08:14.967Z",
    "message": "[kody-rules-reuse] mark written for PR#1080",
    "attributes": {
      "executionUuid": "2a43cac1-b718-4edf-bba0-63ccfcb4eb49",
      "ruleFindings": 3
    }
  },
  {
    "timestamp": "2026-12-05T12:09:06.820Z",
    "message": "[kody-rules-reuse] decision for PR#1081: ran (not_command)",
    "attributes": {
      "executionUuid": "8db88bed-c571-4cd8-8ca7-f66f3d3e874a",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T12:10:10.898Z",
    "message": "[kody-rules-reuse] mark written for PR#1081",
    "attributes": {
      "executionUuid": "8db88bed-c571-4cd8-8ca7-f66f3d3e874a",
      "ruleFindings": 0
    }
  },
  {
    "timestamp": "2026-12-05T12:43:08.634Z",
    "message": "[kody-rules-reuse] decision for PR#1655: ran (not_command)",
    "attributes": {
      "executionUuid": "2745f4c1-3276-465f-afba-dc72dbf58cec",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T12:43:44.794Z",
    "message": "[kody-rules-reuse] mark written for PR#1655",
    "attributes": {
      "executionUuid": "2745f4c1-3276-465f-afba-dc72dbf58cec",
      "ruleFindings": 3
    }
  },
  {
    "timestamp": "2026-12-05T12:52:17.765Z",
    "message": "[kody-rules-reuse] decision for PR#1545: ran (not_command)",
    "attributes": {
      "executionUuid": "b59a5559-98b1-4f94-9957-0401f2166404",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T12:52:44.411Z",
    "message": "[kody-rules-reuse] mark written for PR#1545",
    "attributes": {
      "executionUuid": "b59a5559-98b1-4f94-9957-0401f2166404",
      "ruleFindings": 3
    }
  },
  {
    "timestamp": "2026-12-05T13:01:20.687Z",
    "message": "[kody-rules-reuse] decision for PR#3022: ran (not_command)",
    "attributes": {
      "executionUuid": "b1c70e00-370b-4f9c-8f6f-45689d744f39",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  },
  {
    "timestamp": "2026-12-05T13:01:49.811Z",
    "message": "[kody-rules-reuse] mark written for PR#3022",
    "attributes": {
      "executionUuid": "b1c70e00-370b-4f9c-8f6f-45689d744f39",
      "ruleFindings": 3
    }
  },
  {
    "timestamp": "2026-12-05T13:14:22.759Z",
    "message": "[kody-rules-reuse] decision for PR#1049: ran (not_command)",
    "attributes": {
      "executionUuid": "e729d43f-6029-4414-9cf2-b4d970974351",
      "reason": "not_command",
      "previousExecutionUuid": null
    }
  }
]
```
