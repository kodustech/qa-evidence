#!/bin/sh
# Builds bare repos repo-sha1.git and repo-sha256.git under $1/srv with main (3 commits), refs/pull/1/head, refs/merge-requests/1/head.
set -e
R=$1; rm -rf "$R/srv" "$R/work"; mkdir -p "$R/srv" "$R/work"
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_AUTHOR_NAME=qa GIT_AUTHOR_EMAIL=qa@example.com GIT_COMMITTER_NAME=qa GIT_COMMITTER_EMAIL=qa@example.com
for f in sha1 sha256; do
  git init -q --bare --object-format=$f "$R/srv/repo-$f.git"
  git -C "$R/srv/repo-$f.git" config uploadpack.allowAnySHA1InWant true
  git -C "$R/srv/repo-$f.git" config http.receivepack false
  w="$R/work/$f"; git init -q -b main --object-format=$f "$w"
  echo "export const a = 1;" > "$w/a.ts"; git -C "$w" add .; git -C "$w" commit -qm one
  echo "export const b = 2;" > "$w/b.ts"; git -C "$w" add .; git -C "$w" commit -qm two
  echo "export const c = 3;" > "$w/c.ts"; git -C "$w" add .; git -C "$w" commit -qm three
  git -C "$w" checkout -qb feature; echo "export const d = 4;" > "$w/d.ts"; git -C "$w" add .; git -C "$w" commit -qm pr
  git -C "$w" push -q "$R/srv/repo-$f.git" main:refs/heads/main feature:refs/pull/1/head feature:refs/merge-requests/1/head
  git -C "$R/srv/repo-$f.git" symbolic-ref HEAD refs/heads/main
  echo "$f main=$(git -C "$w" rev-parse main) pr=$(git -C "$w" rev-parse feature) mergebase=$(git -C "$w" rev-parse main~1)"
done
