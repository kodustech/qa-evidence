#!/bin/bash
# usage: render.sh <merge|parent> [extra helm args]  -> rabbitmq secret+sts+svc
w=$1; shift; cd "$(dirname "$0")/../wt-$w"
helm template kodus charts/kodus -n kodus -f charts/kodus/values-dev.yaml \
  --set rabbitmq.bundled.password=<local-throwaway> --set image.pullPolicy=IfNotPresent \
  --set rabbitmq.bundled.storage.storageClass=${SC:-qa-csi} "$@" \
  --show-only templates/datastores/datastore-secrets.yaml --show-only templates/datastores/bundled-rabbitmq.yaml
