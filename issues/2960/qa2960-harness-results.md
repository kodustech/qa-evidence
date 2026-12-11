# #2960 / PR #2972 local harness, git 2.54.0, merge 2d5330c7fe vs first parent

Sequences replayed: first-parent local checkout (`before`), merge local / E2B (throws on non-zero, and `e2bReturns` variant) / runtime shell strings, plus mutants (`refusedObjectFormat` forced to undefined). Helper module = `git-object-format.ts` verbatim from the merge commit. Servers: Node -> git-http-backend bridge forwarding Git-Protocol (v2), same without it (v0), and file://. Fixtures: bare sha1 and sha256 repos with main, refs/pull/1/head, refs/merge-requests/1/head. Sources: qa2960-run.mts, qa2960-server.mjs, qa2960-fixtures.sh.

| id | case | ok | git inits | format | HEAD len | warn / error |
|---|---|---|---|---|---|---|
| S7 | v2 remote=sha256 before | NO | 1 |  |  | fatal: mismatched algorithms: client sha1; server sha256 |
| S7 | v2 remote=sha256 local | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format |
| S7 | v2 remote=sha256 e2b | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S7 | v2 remote=sha256 e2bReturns | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S7 | v2 remote=sha256 runtime | yes | 2 | sha256 | 64 |  |
| S7 | v2 remote=sha256 mutantLocal | NO | 1 |  |  | fatal: mismatched algorithms: client sha1; server sha256; tempDirRemoved=True |
| S7 | v2 remote=sha256 mutantE2B | NO | 1 |  |  | fatal: mismatched algorithms: client sha1; server sha256 |
| S7/S5-sha1 | v2 remote=sha1 before | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v2 remote=sha1 local | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v2 remote=sha1 e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7/S5-sha1 | v2 remote=sha1 e2bReturns | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7/S5-sha1 | v2 remote=sha1 runtime | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v2 remote=sha1 mutantLocal | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v2 remote=sha1 mutantE2B | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7 | v0 remote=sha256 before | NO | 1 |  |  | fatal: Server does not support this repository's object format / fatal: the remote end hung up unexpectedly |
| S7 | v0 remote=sha256 local | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format |
| S7 | v0 remote=sha256 e2b | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S7 | v0 remote=sha256 e2bReturns | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S7 | v0 remote=sha256 runtime | yes | 2 | sha256 | 64 |  |
| S7 | v0 remote=sha256 mutantLocal | NO | 1 |  |  | fatal: Server does not support this repository's object format / fatal: the remote end hung up unexpectedly; tempDirRemoved=True |
| S7 | v0 remote=sha256 mutantE2B | NO | 1 |  |  | fatal: Server does not support this repository's object format / fatal: the remote end hung up unexpectedly |
| S7/S5-sha1 | v0 remote=sha1 before | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v0 remote=sha1 local | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v0 remote=sha1 e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7/S5-sha1 | v0 remote=sha1 e2bReturns | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7/S5-sha1 | v0 remote=sha1 runtime | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v0 remote=sha1 mutantLocal | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | v0 remote=sha1 mutantE2B | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7 | file remote=sha256 before | NO | 1 |  |  | fatal: mismatched algorithms: client sha1; server sha256 |
| S7 | file remote=sha256 local | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format |
| S7 | file remote=sha256 e2b | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S7 | file remote=sha256 e2bReturns | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S7 | file remote=sha256 runtime | yes | 2 | sha256 | 64 |  |
| S7 | file remote=sha256 mutantLocal | NO | 1 |  |  | fatal: mismatched algorithms: client sha1; server sha256; tempDirRemoved=True |
| S7 | file remote=sha256 mutantE2B | NO | 1 |  |  | fatal: mismatched algorithms: client sha1; server sha256 |
| S7/S5-sha1 | file remote=sha1 before | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | file remote=sha1 local | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | file remote=sha1 e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7/S5-sha1 | file remote=sha1 e2bReturns | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S7/S5-sha1 | file remote=sha1 runtime | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | file remote=sha1 mutantLocal | yes | 1 | sha1 | 40 |  |
| S7/S5-sha1 | file remote=sha1 mutantE2B | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S11/helper | v2 sha1->sha256 | | | sha256 | | readClientFormat asked: 0 |
| S11/helper | v2 sha256->sha1 | | | sha1 | | readClientFormat asked: 0 |
| S11/helper | v2 CRLF | | | sha256 | | readClientFormat asked: 0 |
| S11/helper | same format named | | | None | | readClientFormat asked: 0 |
| S11/helper | relayed by remote | | | None | | readClientFormat asked: 0 |
| S11/helper | indented | | | None | | readClientFormat asked: 0 |
| S11/helper | unknown algo | | | None | | readClientFormat asked: 0 |
| S11/helper | v0, default client | | | sha256 | | readClientFormat asked: 1 |
| S11/helper | v0, started sha256 started=sha256 | | | sha1 | | readClientFormat asked: 0 |
| S11/helper | v0 relayed | | | None | | readClientFormat asked: 0 |
| S11/helper | german (no LC_ALL) | | | None | | readClientFormat asked: 0 |
| S11/helper | 401 | | | None | | readClientFormat asked: 0 |
| S11/helper | missing ref | | | None | | readClientFormat asked: 0 |
| S11/helper | empty | | | None | | readClientFormat asked: 0 |
| S13/helper | commitIdObjectFormat(64chars) | | | sha256 | | readClientFormat asked: - |
| S13/helper | commitIdObjectFormat(64chars) | | | sha256 | | readClientFormat asked: - |
| S13/helper | commitIdObjectFormat(40chars) | | | None | | readClientFormat asked: - |
| S13/helper | commitIdObjectFormat(64chars) | | | None | | readClientFormat asked: - |
| S13/helper | commitIdObjectFormat(63chars) | | | None | | readClientFormat asked: - |
| S13/helper | commitIdObjectFormat(undefined) | | | None | | readClientFormat asked: - |
| S8 | v2 client-default=sha256 remote=sha1 before | NO | 1 |  |  | fatal: mismatched algorithms: client sha256; server sha1 |
| S8 | v2 client-default=sha256 remote=sha1 local | yes | 2 | sha1 | 40 | [SANDBOX] Remote uses sha1 objects; checking out again in that format |
| S8 | v2 client-default=sha256 remote=sha1 e2b | yes | 2 | sha1 | 40 | [SANDBOX] Remote uses sha1 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S8 | v2 client-default=sha256 remote=sha1 runtime | yes | 2 | sha1 | 40 |  |
| S8 | v2 client-default=sha256 remote=sha1 mutantLocal | NO | 1 |  |  | fatal: mismatched algorithms: client sha256; server sha1; tempDirRemoved=True |
| S8 | v2 client-default=sha256 remote=sha256 before | yes | 1 | sha256 | 64 |  |
| S8 | v2 client-default=sha256 remote=sha256 local | yes | 1 | sha256 | 64 |  |
| S8 | v2 client-default=sha256 remote=sha256 e2b | yes | 1 | sha256 | 64 | Git clone finished: exitCode=0 |
| S8 | v2 client-default=sha256 remote=sha256 runtime | yes | 1 | sha256 | 64 |  |
| S8 | v2 client-default=sha256 remote=sha256 mutantLocal | yes | 1 | sha256 | 64 |  |
| S8 | v0 client-default=sha256 remote=sha1 before | NO | 1 |  |  | fatal: Server does not support this repository's object format / fatal: the remote end hung up unexpectedly |
| S8 | v0 client-default=sha256 remote=sha1 local | yes | 2 | sha1 | 40 | [SANDBOX] Remote uses sha1 objects; checking out again in that format |
| S8 | v0 client-default=sha256 remote=sha1 e2b | yes | 2 | sha1 | 40 | [SANDBOX] Remote uses sha1 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S8 | v0 client-default=sha256 remote=sha1 runtime | yes | 2 | sha1 | 40 |  |
| S8 | v0 client-default=sha256 remote=sha1 mutantLocal | NO | 1 |  |  | fatal: Server does not support this repository's object format / fatal: the remote end hung up unexpectedly; tempDirRemoved=True |
| S8 | v0 client-default=sha256 remote=sha256 before | yes | 1 | sha256 | 64 |  |
| S8 | v0 client-default=sha256 remote=sha256 local | yes | 1 | sha256 | 64 |  |
| S8 | v0 client-default=sha256 remote=sha256 e2b | yes | 1 | sha256 | 64 | Git clone finished: exitCode=0 |
| S8 | v0 client-default=sha256 remote=sha256 runtime | yes | 1 | sha256 | 64 |  |
| S8 | v0 client-default=sha256 remote=sha256 mutantLocal | yes | 1 | sha256 | 64 |  |
| S8 | file client-default=sha256 remote=sha1 before | NO | 1 |  |  | fatal: mismatched algorithms: client sha256; server sha1 |
| S8 | file client-default=sha256 remote=sha1 local | yes | 2 | sha1 | 40 | [SANDBOX] Remote uses sha1 objects; checking out again in that format |
| S8 | file client-default=sha256 remote=sha1 e2b | yes | 2 | sha1 | 40 | [SANDBOX] Remote uses sha1 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S8 | file client-default=sha256 remote=sha1 runtime | yes | 2 | sha1 | 40 |  |
| S8 | file client-default=sha256 remote=sha1 mutantLocal | NO | 1 |  |  | fatal: mismatched algorithms: client sha256; server sha1; tempDirRemoved=True |
| S8 | file client-default=sha256 remote=sha256 before | yes | 1 | sha256 | 64 |  |
| S8 | file client-default=sha256 remote=sha256 local | yes | 1 | sha256 | 64 |  |
| S8 | file client-default=sha256 remote=sha256 e2b | yes | 1 | sha256 | 64 | Git clone finished: exitCode=0 |
| S8 | file client-default=sha256 remote=sha256 runtime | yes | 1 | sha256 | 64 |  |
| S8 | file client-default=sha256 remote=sha256 mutantLocal | yes | 1 | sha256 | 64 |  |
| S13 | v2 remote=sha256 cli mergebase(64hex) before | NO | 1 |  |  | fatal: couldn't find remote ref 5bde462a85b1498a82fb5b409e6c5d697f17b9edd6e2f66084d8cde7179fe0a6 |
| S13 | v2 remote=sha256 cli mergebase(64hex) local | yes | 1 | sha256 | 64 |  |
| S13 | v2 remote=sha256 cli mergebase(64hex) e2b | yes | 1 | sha256 | 64 | Git clone finished: exitCode=0 |
| S13 | v2 remote=sha256 cli mergebase(64hex) runtime | yes | 1 | sha256 | 64 |  |
| S13 | v2 remote=sha256 cli mergebase(64hex) local WITHOUT commitIdObjectFormat hint | NO | 1 |  |  | fatal: couldn't find remote ref 5bde462a85b1498a82fb5b409e6c5d697f17b9edd6e2f66084d8cde7179fe0a6; tempDirRemoved=True |
| S13 | v2 remote=sha1 cli mergebase(40hex) before | yes | 1 | sha1 | 40 |  |
| S13 | v2 remote=sha1 cli mergebase(40hex) local | yes | 1 | sha1 | 40 |  |
| S13 | v2 remote=sha1 cli mergebase(40hex) e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S13 | v2 remote=sha1 cli mergebase(40hex) runtime | yes | 1 | sha1 | 40 |  |
| S13 | v2 remote=sha1 cli mergebase(40hex) local WITHOUT commitIdObjectFormat hint | yes | 1 | sha1 | 40 |  |
| S13 | v0 remote=sha256 cli mergebase(64hex) before | NO | 1 |  |  | fatal: couldn't find remote ref 5bde462a85b1498a82fb5b409e6c5d697f17b9edd6e2f66084d8cde7179fe0a6 |
| S13 | v0 remote=sha256 cli mergebase(64hex) local | yes | 1 | sha256 | 64 |  |
| S13 | v0 remote=sha256 cli mergebase(64hex) e2b | yes | 1 | sha256 | 64 | Git clone finished: exitCode=0 |
| S13 | v0 remote=sha256 cli mergebase(64hex) runtime | yes | 1 | sha256 | 64 |  |
| S13 | v0 remote=sha256 cli mergebase(64hex) local WITHOUT commitIdObjectFormat hint | NO | 1 |  |  | fatal: couldn't find remote ref 5bde462a85b1498a82fb5b409e6c5d697f17b9edd6e2f66084d8cde7179fe0a6; tempDirRemoved=True |
| S13 | v0 remote=sha1 cli mergebase(40hex) before | yes | 1 | sha1 | 40 |  |
| S13 | v0 remote=sha1 cli mergebase(40hex) local | yes | 1 | sha1 | 40 |  |
| S13 | v0 remote=sha1 cli mergebase(40hex) e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S13 | v0 remote=sha1 cli mergebase(40hex) runtime | yes | 1 | sha1 | 40 |  |
| S13 | v0 remote=sha1 cli mergebase(40hex) local WITHOUT commitIdObjectFormat hint | yes | 1 | sha1 | 40 |  |
| S13 | file remote=sha256 cli mergebase(64hex) before | NO | 1 |  |  | fatal: couldn't find remote ref 5bde462a85b1498a82fb5b409e6c5d697f17b9edd6e2f66084d8cde7179fe0a6 |
| S13 | file remote=sha256 cli mergebase(64hex) local | yes | 1 | sha256 | 64 |  |
| S13 | file remote=sha256 cli mergebase(64hex) e2b | yes | 1 | sha256 | 64 | Git clone finished: exitCode=0 |
| S13 | file remote=sha256 cli mergebase(64hex) runtime | yes | 1 | sha256 | 64 |  |
| S13 | file remote=sha256 cli mergebase(64hex) local WITHOUT commitIdObjectFormat hint | NO | 1 |  |  | fatal: couldn't find remote ref 5bde462a85b1498a82fb5b409e6c5d697f17b9edd6e2f66084d8cde7179fe0a6; tempDirRemoved=True |
| S13 | file remote=sha1 cli mergebase(40hex) before | yes | 1 | sha1 | 40 |  |
| S13 | file remote=sha1 cli mergebase(40hex) local | yes | 1 | sha1 | 40 |  |
| S13 | file remote=sha1 cli mergebase(40hex) e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S13 | file remote=sha1 cli mergebase(40hex) runtime | yes | 1 | sha1 | 40 |  |
| S13 | file remote=sha1 cli mergebase(40hex) local WITHOUT commitIdObjectFormat hint | yes | 1 | sha1 | 40 |  |
| S14 | v2 remote=sha256 local depth=2 + base main | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; depth=2 baseRefLen=64 |
| S14 | v2 remote=sha256 e2b depth=2 | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0; depth=2 baseRefLen=0 |
| S14 | v2 remote=sha1 local depth=2 + base main | yes | 1 | sha1 | 40 | ; depth=2 baseRefLen=40 |
| S14 | v2 remote=sha1 e2b depth=2 | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0; depth=2 baseRefLen=0 |
| S14 | v0 remote=sha256 local depth=2 + base main | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; depth=2 baseRefLen=64 |
| S14 | v0 remote=sha256 e2b depth=2 | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0; depth=2 baseRefLen=0 |
| S14 | v0 remote=sha1 local depth=2 + base main | yes | 1 | sha1 | 40 | ; depth=2 baseRefLen=40 |
| S14 | v0 remote=sha1 e2b depth=2 | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0; depth=2 baseRefLen=0 |
| S14 | file remote=sha256 local depth=2 + base main | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; depth=2 baseRefLen=64 |
| S14 | file remote=sha256 e2b depth=2 | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0; depth=2 baseRefLen=0 |
| S14 | file remote=sha1 local depth=2 + base main | yes | 1 | sha1 | 40 | ; depth=2 baseRefLen=40 |
| S14 | file remote=sha1 e2b depth=2 | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0; depth=2 baseRefLen=0 |
| S11 | auth remote=sha256 wrong token local | NO | 1 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled; tempDirRemoved=True |
| S11 | auth remote=sha256 right token local | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format |
| S11 | auth remote=sha256 wrong token e2b | NO | 1 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled |
| S11 | auth remote=sha256 right token e2b | yes | 2 | sha256 | 64 | [SANDBOX] Remote uses sha256 objects; checking out again in that format; Git clone finished: exitCode=0 |
| S11 | auth remote=sha256 wrong token runtime | NO | 1 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled |
| S11 | auth remote=sha256 right token runtime | yes | 2 | sha256 | 64 |  |
| S11 | v2 remote=sha256 missing ref refs/pull/999/head local | NO | 1 |  |  | fatal: couldn't find remote ref refs/pull/999/head; tempDirRemoved=True |
| S11 | v2 remote=sha256 missing ref refs/pull/999/head e2b | NO | 1 |  |  | fatal: couldn't find remote ref refs/pull/999/head |
| S11 | v2 remote=sha256 missing ref refs/pull/999/head runtime | NO | 1 |  |  | fatal: couldn't find remote ref refs/pull/999/head |
| S11 | auth remote=sha1 wrong token local | NO | 1 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled; tempDirRemoved=True |
| S11 | auth remote=sha1 right token local | yes | 1 | sha1 | 40 |  |
| S11 | auth remote=sha1 wrong token e2b | NO | 1 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled |
| S11 | auth remote=sha1 right token e2b | yes | 1 | sha1 | 40 | Git clone finished: exitCode=0 |
| S11 | auth remote=sha1 wrong token runtime | NO | 1 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled |
| S11 | auth remote=sha1 right token runtime | yes | 1 | sha1 | 40 |  |
| S11 | v2 remote=sha1 missing ref refs/pull/999/head local | NO | 1 |  |  | fatal: couldn't find remote ref refs/pull/999/head; tempDirRemoved=True |
| S11 | v2 remote=sha1 missing ref refs/pull/999/head e2b | NO | 1 |  |  | fatal: couldn't find remote ref refs/pull/999/head |
| S11 | v2 remote=sha1 missing ref refs/pull/999/head runtime | NO | 1 |  |  | fatal: couldn't find remote ref refs/pull/999/head |
| S11 | closed port local | NO | 1 |  |  | fatal: unable to access 'http://127.0.0.1:1/v2/repo-sha256.git/': Failed to connect to 127.0.0.1 port 1 after 0 ms: Couldn't connect to server; tempDirRemoved=True |
| S11 | closed port e2b | NO | 1 |  |  | fatal: unable to access 'http://127.0.0.1:1/v2/repo-sha256.git/': Failed to connect to 127.0.0.1 port 1 after 0 ms: Couldn't connect to server |
| S11 | closed port runtime | NO | 1 |  |  | fatal: unable to access 'http://127.0.0.1:1/v2/repo-sha256.git/': Failed to connect to 127.0.0.1 port 1 after 0 ms: Couldn't connect to server |
| S12 | flaky (2nd info/refs = 401) remote=sha256 local | NO | 2 |  |  | [SANDBOX] Remote uses sha256 objects; checking out again in that format; tempDirRemoved=True |
| S12 | flaky (2nd info/refs = 401) remote=sha256 e2b | NO | 2 |  |  | [SANDBOX] Remote uses sha256 objects; checking out again in that format |
| S12 | flaky (2nd info/refs = 401) remote=sha256 runtime | NO | 2 |  |  | fatal: could not read Username for 'http://127.0.0.1:18960': terminal prompts disabled |

## S4 pre-check (syncE2BSandboxRepo commands on the re-initialized sha256 repo)

```
1st attempt (default format):
fatal: mismatched algorithms: client sha1; server sha256
retry in sha256: format=sha256 head_len=64
sync (fetch FETCH_HEAD, checkout -f, clean -fd) exit=0 head_is_new_commit=yes new_file_present=yes
```

## S9/S10: git v2.39.5 source (fetch-pack.c) and German translation (po/de.po)

```
1195:		die(_("Server does not support this repository's object format"));
1337:			die(_("mismatched algorithms: client %s; server %s"),
msgid "Server does not support this repository's object format"
msgstr "Server unterstützt das Objekt-Format dieses Repositories nicht"
--
msgid "mismatched algorithms: client %s; server %s"
msgstr "Algorithmen stimmen nicht überein: Client %s; Server %s"
```

