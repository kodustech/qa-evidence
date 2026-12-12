#!/bin/bash
# store.sh <postgres|mongodb> <merge|parent> <label>: install fresh, wait Ready, canary, kubelet restart, wait 120s, stat
s=$1; w=$2; L=$3; d=$(dirname "$0"); ns=kodus; p=kodus-$s-0
if [ $s = postgres ]; then root=/var/lib/postgresql/data; extra="$root/pgdata"; else root=/data/db; extra="$root/WiredTiger"; fi
kubectl -n $ns delete sts kodus-$s --ignore-not-found --wait=true >/dev/null; kubectl -n $ns delete pvc data-$p --ignore-not-found --wait=true >/dev/null
(cd $d/../wt-$w && helm template kodus charts/kodus -n kodus -f charts/kodus/values-dev.yaml --set image.pullPolicy=IfNotPresent \
  --set postgres.bundled.password=<local-throwaway> --set mongodb.bundled.password=<local-throwaway> --set $s.bundled.storage.storageClass=qa-csi \
  --show-only templates/datastores/datastore-secrets.yaml --show-only templates/datastores/bundled-$s.yaml) | kubectl -n $ns apply -f - >/dev/null
until [ "$(kubectl -n $ns get pod $p -o jsonpath='{.status.containerStatuses[0].ready}' 2>/dev/null)" = true ]; do sleep 5; done
st(){ pv=$(kubectl -n $ns get pvc data-$p -o jsonpath='{.spec.volumeName}'); h=$(kubectl get pv $pv -o jsonpath='{.spec.csi.volumeHandle}'); D=/var/lib/csi-hostpath-data/$h
  echo "### $L $1 @ $(date -u +%H:%M:%SZ)"; docker exec qa2894-control-plane sh -c "stat -c '%a %u:%g %z %n' $D $D/${extra#$root/} $D/canary 2>&1" | sed "s#$D#<vol root=$root>#"
  echo "pod ready=$(kubectl -n $ns get pod $p -o jsonpath='{.status.containerStatuses[0].ready}') restarts=$(kubectl -n $ns get pod $p -o jsonpath='{.status.containerStatuses[0].restartCount}') podSC=$(kubectl -n $ns get pod $p -o jsonpath='{.spec.securityContext}')"; }
kubectl -n $ns exec $p -- sh -c "echo x > $root/canary && chmod 600 $root/canary"
st "BEFORE kubelet restart"
echo ">>> kubelet restart at $(date -u +%H:%M:%SZ)"; docker exec qa2894-control-plane systemctl restart kubelet; sleep 120
st "AFTER kubelet restart (+120s)"
