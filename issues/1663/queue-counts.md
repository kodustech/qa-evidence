# QA RabbitMQ queue counts, 2026-12-06 (CloudWatch, Cluster=kodus-qa-rabbitmq, 60s period, Maximum, UTC)

Read by the DEVOPS bot from CloudWatch (management panel down). One sample per minute, so 5s/20s waits may not appear.

Baseline 15:30-16:35 UTC: all 15 kodus.retry.wait.* exist; ready/unacked/consumers 0. No queue with "delayed" in its name.

Test window 20:30-21:52 UTC:

| queue | ready by minute | unacked | consumers |
|---|---|---|---|
| kodus.retry.wait.3600000 | 0 until 20:40; 1 at 20:41-20:42; 2 at 20:43-21:40; 1 at 21:41-21:42; 0 from 21:43 | 0 | 0 |
| kodus.retry.wait.60000 | 1 at 21:44 only | 0 | 0 |
| kodus.retry.wait.10000 | 1 at 21:43 only | 0 | 0 |
| kodus.retry.wait.20000 | 0 (20s wait between samples) | 0 | 0 |
| kodus.retry.wait.5000 | 0 (5s wait between samples) | 0 | 0 |
| other 10 wait queues (1000, 2000, 30000, 120000, 300000, 600000, 900000, 1200000, 1800000, 2700000) | max 0 | - | - |
| workflow.jobs.code_review.queue | 0 | 1 at 21:40-21:41 (PR #1 retried review running); other blips are unrelated jobs | 1 |
| workflow.jobs.dlq | 0 until 21:44; 1 from 21:45 to 21:52 | 0 | 0 |

After 21:45 only workflow.jobs.dlq holds a message (PR #2's exhausted job). All wait queues back to 0.

Log timeline for the same window (Mongo observability_logs_ts):
- 20:39:57 gate remaining=119 → retry (1/5) PR #1, delayMs 3495592, bucketMs 3600000
- 20:42:40 gate remaining=109 → retry (1/5) PR #2, delayMs 3332433, bucketMs 3600000
- 21:39:57 PR #1 job restarted (60 min later), review posted, job COMPLETED 21:41:20
- 21:42:40 PR #2 back (payload emptied on purpose) → (2/5) 5000 → (3/5) 10000 at 21:42:45 → (4/5) 20000 at 21:42:55 → (5/5) 60000 at 21:43:16 → DLQ 21:44:16 (workflow.exchange.dlx)

Consumers 20:15-21:53 UTC (minimum per minute): workflow.jobs.webhook / code_review / cli_code_review / check_implementation / ast_graph_build / ast_graph_incremental / security_scan queues, workflow.events.ast and workflow.events.stage.completed: min 1, last 1, ready max 0. codeReviewFeedback.syncCodeReviewReactions.queue: consumers 3. DLQs have no consumers by design. orchestrator.dlq holds 10 messages unchanged since at least 08:00 UTC (nothing added during the test).
