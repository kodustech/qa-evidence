#!/bin/sh
# S4 pre-check: E2B create path after the sha256 refusal, then the git commands of syncE2BSandboxRepo for a second round.
H=$1; export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_TERMINAL_PROMPT=0 GIT_AUTHOR_NAME=qa GIT_AUTHOR_EMAIL=qa@example.com GIT_COMMITTER_NAME=qa GIT_COMMITTER_EMAIL=qa@example.com GIT_ADVICE=0
U=http://127.0.0.1:18960/v2/repo-sha256.git; R=$H/s4/repo; rm -rf $H/s4; mkdir -p $H/s4
echo "1st attempt (default format):"; (git init -q $R && cd $R && LC_ALL=C git fetch --depth=1 $U refs/pull/1/head:pr-head) 2>&1 | tail -1
rm -rf $R; (git init -q --object-format=sha256 $R && cd $R && LC_ALL=C git fetch -q --depth=1 $U refs/pull/1/head:pr-head && git checkout -q pr-head && git remote add origin $U && git remote set-url --push origin no-push-allowed) && echo "retry in sha256: format=$(git -C $R rev-parse --show-object-format) head_len=$(git -C $R rev-parse HEAD | tr -d '\n' | wc -c | tr -d ' ')"
w=$H/work/sha256; git -C $w checkout -q feature; echo "export const e = 5;" > $w/e.ts; git -C $w add .; git -C $w commit -qm round2; git -C $w push -q -f $H/srv/repo-sha256.git feature:refs/pull/1/head; NEW=$(git -C $w rev-parse feature)
(cd $R && git fetch -q --depth=1 $U refs/pull/1/head && git checkout -q -f FETCH_HEAD && git clean -fd -q); echo "sync (fetch FETCH_HEAD, checkout -f, clean -fd) exit=$? head_is_new_commit=$([ "$(git -C $R rev-parse HEAD)" = "$NEW" ] && echo yes || echo no) new_file_present=$(test -f $R/e.ts && echo yes || echo no)"
git -C $w reset -q --hard HEAD~1; git -C $w push -q -f $H/srv/repo-sha256.git feature:refs/pull/1/head
