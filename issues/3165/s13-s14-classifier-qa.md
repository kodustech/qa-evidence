# #3165 S13/S14 — QA analytics worker: boot and PR-type classifier runs

Source: QA Mongo `observability_logs_ts`, component `KodusApp` (Nest Logger lines of the worker), read 2026-12-21 ~14:05Z.
QA backend restarts: 2026-12-21T11:01Z (weekday scale-up, image of the first parent `6117b1d8f0`, deployed 12-20) and 2026-12-21T11:50:53Z (merge `ff10e161e7`, `/health` version `ff10e161e7549541d2e615728b3c8074e5efd001`).

## Analytics worker role boot after the merge deploy

```
2026-12-21T11:51:08.021Z info Initializing Worker (role=analytics)...
2026-12-21T11:51:08.078Z info analytics ingestion done: source=pull_requests mode=incremental status=ok scanned=1 prs=1 ...
2026-12-21T11:51:08.091Z info feedback ingestion done — {"scanned":0,...}
2026-12-21T11:51:08.123Z info review operational ingestion done — {"scanned":0,...}
```
No log line matching `resolve dependencies|UnknownDependencies` between 11:45Z and 13:58Z.

## Classifier cron runs (`analytics classifier done` summary lines), 2026-12-19 → 2026-12-21

Every run before and after the deploy: 100 scanned, 4 batches of 25, every batch fails with the same managed-key error.

```
2026-12-19T13:30:04.216Z info analytics classifier done in 3888ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":3888}
2026-12-19T14:00:01.013Z info analytics classifier done in 701ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":701}
2026-12-19T14:30:00.850Z info analytics classifier done in 579ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":579}
2026-12-19T15:00:00.862Z info analytics classifier done in 560ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":560}
2026-12-19T15:30:00.766Z info analytics classifier done in 581ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":581}
2026-12-19T16:00:01.119Z info analytics classifier done in 771ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":771}
2026-12-19T16:30:00.537Z info analytics classifier done in 311ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":311}
2026-12-19T17:00:00.516Z info analytics classifier done in 314ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":314}
2026-12-19T17:30:00.751Z info analytics classifier done in 360ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":360}
2026-12-19T18:00:00.749Z info analytics classifier done in 508ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":508}
2026-12-19T18:30:00.634Z info analytics classifier done in 372ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":372}
2026-12-19T19:00:04.807Z info analytics classifier done in 4313ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":4313}
2026-12-19T19:30:00.707Z info analytics classifier done in 469ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":469}
2026-12-19T20:00:00.831Z info analytics classifier done in 557ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":557}
2026-12-19T20:30:00.762Z info analytics classifier done in 479ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":479}
2026-12-19T21:00:00.764Z info analytics classifier done in 490ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":490}
2026-12-19T21:30:00.585Z info analytics classifier done in 319ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":319}
2026-12-19T22:00:00.628Z info analytics classifier done in 442ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":442}
2026-12-19T22:30:00.722Z info analytics classifier done in 672ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":672}
2026-12-19T23:00:00.846Z info analytics classifier done in 577ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":577}
2026-12-19T23:30:00.727Z info analytics classifier done in 489ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":489}
2026-12-20T00:00:00.877Z info analytics classifier done in 602ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":602}
2026-12-20T00:30:00.756Z info analytics classifier done in 543ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":543}
2026-12-20T01:00:00.823Z info analytics classifier done in 584ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":584}
2026-12-20T01:30:00.744Z info analytics classifier done in 486ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":486}
2026-12-20T02:00:00.628Z info analytics classifier done in 285ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":285}
2026-12-21T11:30:04.632Z info analytics classifier done in 4309ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":4308}
2026-12-21T12:00:05.246Z info analytics classifier done in 4935ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":4935}
2026-12-21T12:30:00.607Z info analytics classifier done in 567ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":562}
2026-12-21T13:00:01.207Z info analytics classifier done in 929ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":929}
2026-12-21T13:30:00.900Z info analytics classifier done in 515ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":515}
2026-12-21T14:00:01.132Z info analytics classifier done in 642ms — {"scanned":100,"classified":0,"failed":100,"batches":4,"durationMs":642}
```

Per-batch line, same text on both sides: `classifier batch failed (size=25): The API key you provided is invalid.`
