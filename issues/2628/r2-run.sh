#!/bin/bash
# run.sh <rev> <spec> <name-filter> <outtag>
R=~/.kodus-qa-runs/2026-11-28/2628-retest2
rev=$1; spec=$2; filt=$3; tag=$4
WT=$R/wt/$rev
mkdir -p $WT/qa-h; cp $R/h/$spec $WT/qa-h/
export H_REV=$rev H_OUT=$R/exec/$tag.jsonl H_SG_LOG=$R/exec/$tag.sg.log PATH=$R/h/bin:$PATH API_NODE_ENV=test
rm -f $H_OUT $H_SG_LOG
cd $WT && NODE_OPTIONS=--max-old-space-size=4096 node_modules/.bin/jest --config jest.config.ts --runInBand --forceExit --no-coverage qa-h/$spec -t "$filt" > $R/exec/$tag.log 2>&1
echo "exit=$?"; grep -E "✓|✕|Tests:|○" $R/exec/$tag.log | grep -v "○" | head -40
