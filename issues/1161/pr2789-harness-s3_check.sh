#!/bin/bash
# usage: s3_check.sh <home> ; sources config in a clean bash and dumps values as JSON
H=$1
env -i HOME="$H" PATH=/usr/bin:/bin bash -c 'cd "$HOME"; set -a; . "$HOME/.kodus-dev/config"; set +a; python3 -c "import os,json;print(json.dumps({k:os.environ.get(k) for k in [\"DIGITALOCEAN_TOKEN\",\"SH_LICENSE_KEY\",\"GH_DEV_TOKEN\",\"API_LLM_PROVIDER\",\"API_LLM_PROVIDER_MODEL\",\"API_LLM_API_KEY\",\"API_LLM_BASE_URL\",\"API_OPEN_AI_API_KEY\",\"KODUS_INSTALLER_PATH\"]}))"' 2>&1
