#!/usr/bin/env bash
# Runs on Ali's Mac. Uploads the source to the VPS and runs deploy.sh there. No git repo needed.
# Usage: sh deploy/push.sh   (SSH host alias: d2s-vps, see ~/.ssh/config)
set -euo pipefail
cd "$(dirname "$0")/.."
HOST="${HOST:-d2s-vps}"
APP=/var/www/aliaziz-design
ssh "$HOST" "mkdir -p $APP/repo"
rsync -az --delete \
  --exclude node_modules --exclude .next --exclude 'data/' --exclude '.env*' --exclude '!.env.example' \
  --exclude '.DS_Store' --exclude tsconfig.tsbuildinfo --exclude '.claude' --exclude '.git' \
  ./ "$HOST:$APP/repo/"
ssh "$HOST" "bash $APP/repo/deploy/deploy.sh"
