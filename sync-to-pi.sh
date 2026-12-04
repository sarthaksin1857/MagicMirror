#!/bin/bash
set -euo pipefail

PI_HOST="sarsingh@pi.local"
LOCAL_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Syncing config/ to $PI_HOST..."
rsync -avz --exclude '.DS_Store' "$LOCAL_DIR/config/" "$PI_HOST:~/MagicMirror/config/"

echo "Validating config and restarting display on Pi..."
ssh "$PI_HOST" "cd ~/MagicMirror && npm run config:check && pkill -x cage || true"

echo "Done! Display will refresh in a few seconds."
