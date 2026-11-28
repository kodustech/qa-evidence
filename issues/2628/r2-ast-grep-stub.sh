#!/bin/bash
# QA stub for ast-grep (no binary on this machine). Records the call; fails like
# ast-grep when the config or rule file is missing; otherwise prints one stream
# match per changed file that contains "Math.max".
log="${H_SG_LOG:-/dev/null}"
now=$(python3 -c 'import time;print(int(time.time()*1000))')
echo "{\"t\":$now,\"cwdExists\":$([ -d "$PWD" ] && echo true || echo false),\"args\":\"$*\"}" >> "$log"
if [ "$1" = "--version" ]; then echo "ast-grep 0.0.0-qa-stub"; exit 0; fi
cfg=""; rule=""; files=(); after=0
for a in "$@"; do
  if [ $after = 1 ]; then files+=("$a"); continue; fi
  case "$a" in --config=*) cfg="${a#--config=}";; --rule=*) rule="${a#--rule=}";; --) after=1;; esac
done
[ -n "$cfg" ] && [ ! -f "$cfg" ] && { echo "Error: Cannot read configuration file $cfg" >&2; exit 2; }
[ -n "$rule" ] && [ ! -f "$rule" ] && { echo "Error: Cannot read rule file $rule" >&2; exit 2; }
n=0
for f in "${files[@]}"; do
  if grep -q "Math.max" "$f" 2>/dev/null; then
    echo "{\"file\":\"$f\",\"range\":{\"start\":{\"line\":0,\"column\":0}},\"text\":\"Math.max(0, c + e)\",\"ruleId\":\"no-max\",\"message\":\"no Math.max\"}"; n=$((n+1))
  fi
done
[ $n -gt 0 ] && exit 0 || exit 1
