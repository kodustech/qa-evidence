#!/bin/bash
# usage: run_setup.sh <tree m|p> <casename> <answers-file> [preconfig-file|-] [args...]
ROOT=<run>
tree=$1; name=$2; answers=$3; pre=$4; shift 4
H=$ROOT/harness/scratch/$tree-$name
rm -rf "$H"; mkdir -p "$H/.kodus-dev"
if [ -n "$pre" ] && [ "$pre" != "-" ]; then cp "$pre" "$H/.kodus-dev/config"; echo "--- config BEFORE"; cat "$H/.kodus-dev/config"; fi
echo "--- run ($tree) setup.sh $*"
env -i HOME="$H" PATH=/usr/bin:/bin:/usr/sbin:/sbin TERM=dumb /bin/bash "$ROOT/$tree/scripts/selfhosted/setup.sh" "$@" < "$answers" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | sed "s|$ROOT|<run>|g"
echo "--- exit=${PIPESTATUS[0]}"
if [ -f "$H/.kodus-dev/config" ]; then echo "--- config AFTER"; grep -v '^#' "$H/.kodus-dev/config" | grep -v '^$'; else echo "--- no config file"; fi
