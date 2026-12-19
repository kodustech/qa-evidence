# QA #2418 harness: merge a843229d43 vs first parent 504ba64db7

Real `SandboxLeaseManager`, `SandboxLeaseRepository` on a throwaway Mongo 7, `SandboxLeaseReaperService`, provider chosen by `selectSandboxProvider` with no `SANDBOX_PROVIDER` and no `API_E2B_KEY` (=> `LocalSandboxService`, the self-hosted default). Real git fetches of the GitLab test repository (MR 81 head d915ed81, CLI checkouts of main 2fd0630f / 6e0eaf9f). Parent run: the 6 production files of the PR swapped for `git show 504ba64db7:<file>`. Source: qa2418-harness.spec.ts. Raw output: qa2418-harness-merge.json (run 1), qa2418-harness-merge-run2.json (run 2), qa2418-harness-parent.json, qa2418-harness-merge-h10.json.

| scenario | joiner | merge run 1 | merge run 2 | first parent |
|---|---|---|---|---|
| H1 conversation joins a running review | conversation acquired | local wasCreated=False, same dir as creator | local wasCreated=False, same dir as creator | null wasCreated=False |
| H3 review joins a conversation | review acquired | local wasCreated=False, same dir as creator | local wasCreated=False, same dir as creator | null wasCreated=False |
| H4 second review on the same head | review 2 | local wasCreated=False, same dir as creator | local wasCreated=False, same dir as creator | null wasCreated=False |
| H5a CLI joiner, same commit and diff | a same sha + same diff: joiner | local wasCreated=False, same dir as creator | local wasCreated=False, same dir as creator | null wasCreated=False |
| H5b CLI joiner, other diff | b same sha + other diff: joiner | local wasCreated=True | local wasCreated=True | null wasCreated=False |
| H5c CLI joiner, other commit | c other sha + same diff: joiner | local wasCreated=True | local wasCreated=True | null wasCreated=False |
| H5d CLI joiner, no diff | d same sha + no diff: joiner | local wasCreated=True | local wasCreated=True | null wasCreated=False |
| H6a conversation joins a lease written without checkoutSha | a conversation | local wasCreated=False, same dir as creator | local wasCreated=False, same dir as creator | null wasCreated=False |
| H6b CLI review joins a lease written without checkoutSha | b cli review with checkoutSha | local wasCreated=True | local wasCreated=True | null wasCreated=False |
| H7 lease points at a missing directory | conversation | null wasCreated=False | null wasCreated=False | null wasCreated=False |

## Joiner reads (merge)

- H1H2 `conversation probe`: HEAD d915ed816c, readFile: has attendanceStatus, read tool: has attendanceStatus
  - parent: HEAD exit=1, readFile: ERROR No sandbox configured
- H3 `review probe after creator release`: HEAD d915ed816c, readFile: has attendanceStatus, read tool: has attendanceStatus
  - parent: HEAD exit=1, readFile: ERROR No sandbox configured
- H4 `review 2 probe`: HEAD d915ed816c, readFile: has attendanceStatus, read tool: has attendanceStatus
  - parent: HEAD exit=1, readFile: ERROR No sandbox configured

## Lifecycle (merge run 1)

- H1H2 after review acquire: dirs on disk 1, lease docs <org>:h1:81 leaseCount=1
- H1H2 both holding: dirs on disk 1, lease docs <org>:h1:81 leaseCount=2
- H1H2 after conversation release: dirs on disk 1, lease docs <org>:h1:81 leaseCount=1
- H1H2 after review release: dirs on disk 0, lease docs 
- H3 both holding: dirs on disk 1, lease docs <org>:h3:81 leaseCount=2
- H3 after conversation (creator) release: dirs on disk 1, lease docs <org>:h3:81 leaseCount=1
- H3 after review release via sandbox.cleanup: dirs on disk 0, lease docs 
- H4 both holding: dirs on disk 1, lease docs <org>:h4:81 leaseCount=2
- H4 after both released: dirs on disk 0, lease docs 

## H5 commit/diff gate (merge run 1)

- a same sha + same diff: creator: local wasCreated=True HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- a same sha + same diff: joiner: local wasCreated=False HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- a same sha + same diff: both holding: dirs 1; <org>:h5a:cli:qa-2418-cli lc=2 sha=2fd0630f71 diff=a3b29e5a5a35
- a same sha + same diff: creator probe while joiner holds: HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- a same sha + same diff: after creator release: dirs 1; <org>:h5a:cli:qa-2418-cli lc=1 sha=2fd0630f71 diff=a3b29e5a5a35
- a same sha + same diff: joiner probe after creator release: HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- a same sha + same diff: after joiner release: dirs 0; 
- b same sha + other diff: creator: local wasCreated=True HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- b same sha + other diff: joiner: local wasCreated=True HEAD 2fd0630f71 diff marker: QA2418 DIFF TWO
- b same sha + other diff: both holding: dirs 2; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:h5b:cli:qa-2418-cli lc=1 sha=2fd0630f71 diff=2be2c5f649d7
- b same sha + other diff: creator probe while joiner holds: HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- b same sha + other diff: after creator release: dirs 2; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:h5b:cli:qa-2418-cli lc=1 sha=2fd0630f71 diff=2be2c5f649d7
- b same sha + other diff: joiner probe after creator release: HEAD 2fd0630f71 diff marker: QA2418 DIFF TWO
- b same sha + other diff: after joiner release: dirs 1; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0
- c other sha + same diff: creator: local wasCreated=True HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- c other sha + same diff: joiner: local wasCreated=True HEAD 6e0eaf9f83 diff marker: QA2418 DIFF ONE
- c other sha + same diff: both holding: dirs 3; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0, <org>:h5c:cli:qa-2418-cli lc=1 sha=6e0eaf9f83 diff=a3b29e5a5a35
- c other sha + same diff: creator probe while joiner holds: HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- c other sha + same diff: after creator release: dirs 3; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0, <org>:h5c:cli:qa-2418-cli lc=1 sha=6e0eaf9f83 diff=a3b29e5a5a35
- c other sha + same diff: joiner probe after creator release: HEAD 6e0eaf9f83 diff marker: QA2418 DIFF ONE
- c other sha + same diff: after joiner release: dirs 2; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0
- d same sha + no diff: creator: local wasCreated=True HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- d same sha + no diff: joiner: local wasCreated=True HEAD 2fd0630f71 diff marker: ERROR ENOENT: no such file or directory,
- d same sha + no diff: both holding: dirs 4; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0, <org>:retired:$TMPDIR/kodus-sandbox-1taE lc=0, <org>:h5d:cli:qa-2418-cli lc=1 sha=2fd0630f71 diff=None
- d same sha + no diff: creator probe while joiner holds: HEAD 2fd0630f71 diff marker: QA2418 DIFF ONE
- d same sha + no diff: after creator release: dirs 4; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0, <org>:retired:$TMPDIR/kodus-sandbox-1taE lc=0, <org>:h5d:cli:qa-2418-cli lc=1 sha=2fd0630f71 diff=None
- d same sha + no diff: joiner probe after creator release: HEAD 2fd0630f71 diff marker: ERROR ENOENT: no such file or directory,
- d same sha + no diff: after joiner release: dirs 3; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0, <org>:retired:$TMPDIR/kodus-sandbox-1taE lc=0
- before idle-kill tick: dirs 3; <org>:retired:$TMPDIR/kodus-sandbox-JKOx lc=0, <org>:retired:$TMPDIR/kodus-sandbox-T3ia lc=0, <org>:retired:$TMPDIR/kodus-sandbox-1taE lc=0
- after killAt moved to the past + one idle-kill tick: dirs 0; 

## H8 reconnectSandbox inputs (merge)

- /etc: null
- $TMPDIR/../etc: null
- $TMPDIR/kodus-sandbox-x/../../etc: null
- symlink kodus-sandbox-link2418 -> /etc: null
- regular file kodus-sandbox-f2418: null
- $TMPDIR (root itself): null
- $TMPDIR/sub/kodus-sandbox-y (nested): null
- control: real kodus-sandbox dir: instance type=local (pwd $TMPDIR/kodus-sandbox-aywf8J)

## H9 release vs join race, 30 loops each

- merge run 1: 3x type=local wasCreated=False sameDir=True dirExists=True read=ok; 27x type=local wasCreated=True sameDir=False dirExists=True read=ok
- merge run 2: 26x type=local wasCreated=True sameDir=False dirExists=True read=ok; 4x type=local wasCreated=False sameDir=True dirExists=True read=ok
- parent: 25x type=local wasCreated=True sameDir=False dirExists=True read=ok; 5x type=null wasCreated=False sameDir=False dirExists=False read=ERROR No sandbox configured

## H10 follow-up push while the creator holds (merge)

- {"label": "creator", "type": "local", "sandboxId": "kodus-sandbox-aA6iKz", "leaseSandboxId": "kodus-sandbox-aA6iKz", "wasCreated": true, "head": "d915ed816cb95c211123c7a02c3d57b2b00a76d6"}
- {"label": "after push", "pushedHead": "e56bbea43380cbc996357644c2e40cf3d065f512", "conversation": {"type": "local", "sandboxId": "kodus-sandbox-aA6iKz", "leaseSandboxId": "kodus-sandbox-aA6iKz", "wasCreated": false, "baseBranch": "main", "head": "d915ed816cb95c211123c7a02c3d57b2b00a76d6"}, "review2": {"type": "local", "sandboxId": "kodus-sandbox-aA6iKz", "leaseSandboxId": "kodus-sandbox-aA6iKz", "wasCreated": false, "baseBranch": "main", "head": "d915ed816cb95c211123c7a02c3d57b2b00a76d6"}}
- {"label": "fresh acquire after all released", "type": "local", "sandboxId": "kodus-sandbox-7fDtr0", "leaseSandboxId": "kodus-sandbox-7fDtr0", "wasCreated": true, "head": "e56bbea43380cbc996357644c2e40cf3d065f512"}
- {"label": "end", "dirs": [], "docs": []}

## Log lines added by the PR (merge run 1)

- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h1:81" consumer="conversation" leaseId="96bdc1d7-f08e-4a07-b731-f2d0978671cb"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h3:81" consumer="review" leaseId="c104d731-fea0-4722-a485-ba547fd31258"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h4:81" consumer="review" leaseId="dd1820fd-f206-4d2c-857b-a493deb8ccac"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h5a:cli:qa-2418-cli" consumer="review" leaseId="f72191b9-4e85-43db-ac4c-35dbc53ef697"
- warn: SandboxLeaseManager: local checkout commit does not match the requested one; creating an isolated sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h5b:cli:qa-2418-cli" consumer="review" leaseId="0e88e546-b9ba-4069-ac4b-7a209ca1f06a"
- warn: SandboxLeaseManager: local checkout commit does not match the requested one; creating an isolated sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h5c:cli:qa-2418-cli" consumer="review" leaseId="f09ccf2b-5d25-4914-97c7-256730479d95"
- warn: SandboxLeaseManager: local checkout commit does not match the requested one; creating an isolated sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h5d:cli:qa-2418-cli" consumer="review" leaseId="34b11e30-244e-4213-a5f8-f496e1ff68ed"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h6a:81" consumer="conversation" leaseId="1dca7f7f-670c-4c79-a85c-5bb67e528b1b"
- warn: SandboxLeaseManager: local checkout commit does not match the requested one; creating an isolated sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h6b:cli:qa-2418-cli" consumer="review" leaseId="58631243-a905-4706-8948-eca178c95cf1"
- warn: SandboxLeaseManager: existing local sandbox sandboxId="$TMPDIR/kodus-sandbox-missing2418" could not be reconnected prKey="2418aaaa-0000-4000-8000-000000002418:h7:81" consumer="conversation"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h9:81" consumer="conversation" leaseId="dc04d9a3-b4e1-4792-8c12-2bcb9af1fd18"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h9:81" consumer="conversation" leaseId="e47dd344-0576-491e-a957-5c54a2df4203"
- log: SandboxLeaseManager: connected to existing local sandbox prKey="2418aaaa-0000-4000-8000-000000002418:h9:81" consumer="conversation" leaseId="7d2e448b-5b90-418c-b6cd-215a5e7d9933"
