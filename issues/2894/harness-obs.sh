#!/bin/bash
# obs.sh <label>  : state snapshot of kodus-rabbitmq-0
ns=kodus; p=kodus-rabbitmq-0
echo "### $1 @ $(date -u +%H:%M:%SZ)"
pv=$(kubectl get pvc -n $ns data-$p -o jsonpath='{.spec.volumeName}' 2>/dev/null)
dir=$(kubectl get pv $pv -o jsonpath='{.spec.local.path}{.spec.hostPath.path}' 2>/dev/null); h=$(kubectl get pv $pv -o jsonpath='{.spec.csi.volumeHandle}' 2>/dev/null); [ -n "$h" ] && dir=/var/lib/csi-hostpath-data/$h
echo "pvc uid=$(kubectl get pvc -n $ns data-$p -o jsonpath='{.metadata.uid}') pv=$pv"
echo "node stat (mode uid gid ctime name):"
docker exec qa2894-control-plane sh -c "stat -c '%a %u:%g %z %n' $dir $dir/.erlang.cookie $dir/canary 2>&1" | sed "s#$dir#<pv>#"
echo "pod: ready=$(kubectl -n $ns get pod $p -o jsonpath='{.status.containerStatuses[0].ready}') restarts=$(kubectl -n $ns get pod $p -o jsonpath='{.status.containerStatuses[0].restartCount}') uid=$(kubectl -n $ns get pod $p -o jsonpath='{.metadata.uid}') podSC=$(kubectl -n $ns get pod $p -o jsonpath='{.spec.securityContext}')"
echo "endpointslice ready: $(kubectl -n $ns get endpointslice -l kubernetes.io/service-name=kodus-rabbitmq -o jsonpath='{range .items[*].endpoints[*]}{.addresses[0]} ready={.conditions.ready}{"\n"}{end}')"
