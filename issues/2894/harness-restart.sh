#!/bin/bash
# restart.sh <label> : write canary 0600, restart kubelet, wait 120s, snapshot
d=$(dirname "$0")
kubectl -n kodus exec kodus-rabbitmq-0 -c rabbitmq -- sh -c 'echo x > /var/lib/rabbitmq/canary && chmod 600 /var/lib/rabbitmq/canary' 2>&1
$d/obs.sh "$1 BEFORE kubelet restart"
T=$(date -u +%Y-%m-%dT%H:%M:%SZ); echo ">>> kubelet restart at $T"
docker exec qa2894-control-plane systemctl restart kubelet
sleep 120
$d/obs.sh "$1 AFTER kubelet restart (+120s)"
echo "events since restart:"; kubectl -n kodus get events --field-selector involvedObject.name=kodus-rabbitmq-0 -o custom-columns=LAST:.lastTimestamp,TYPE:.type,REASON:.reason,MSG:.message --sort-by=.lastTimestamp | awk -v t="$T" 'NR==1 || $1>=t' | cut -c1-260
echo "kubelet journal (volume setup / ownership) since restart:"
docker exec qa2894-control-plane sh -c "journalctl -u kubelet --since '$(date -u -j -f %Y-%m-%dT%H:%M:%SZ $T '+%Y-%m-%d %H:%M:%S') UTC' --no-pager | grep -E \"kodus-rabbitmq-0|ownership|volume_linux\" | grep -E \"SetUp|MountDevice|ownership|reconstruct|volume_linux|NodePublish\" | head -15" | cut -c1-300
