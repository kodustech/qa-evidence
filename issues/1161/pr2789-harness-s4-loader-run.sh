#!/usr/bin/env bash
# usage: run.sh <script-with-load_config_file> <config> ; prints JSON of loader result and of bash `source` reference
src=$1; cfg=$2
eval "$(sed -n '/^load_config_file() {/,/^}/p' "$src")"
keys=$(grep -oE '^[A-Z_][A-Z0-9_]*' "$cfg" | tr '\n' ' ')
export API_LLM_PROVIDER=caller-preset
load_config_file "$cfg"
loader=$(for k in $keys; do printf '%s\0%s\0' "$k" "${!k}"; done | base64)
ref=$(env -i PATH=/usr/bin:/bin bash -c 'set -a; . "$1"; set +a; export API_LLM_PROVIDER=caller-preset; for k in $2; do printf "%s\0%s\0" "$k" "${!k}"; done' _ "$cfg" "$keys" | base64)
echo "bash $BASH_VERSION"
echo "LOADER $loader" | tr -d '\n'; echo
echo "REF $ref" | tr -d '\n'; echo
