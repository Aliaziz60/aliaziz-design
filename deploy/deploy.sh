#!/usr/bin/env bash
# Runs ON the VPS. Builds a new release and swaps the `current` symlink (instant rollback: point it back).
set -euo pipefail
APP=/var/www/aliaziz-design
REL=$APP/releases/$(date +%Y%m%d%H%M%S)
mkdir -p "$APP/releases" "${DATA_DIR:-/var/lib/aliaziz-design}"
# With a git repo: pull main. Without one (deploy/push.sh rsyncs the source into $APP/repo): build what's there.
if [ -d "$APP/repo/.git" ]; then
  git -C "$APP/repo" fetch --depth 1 origin main && git -C "$APP/repo" reset --hard origin/main
fi
cd "$APP/repo"
export DATA_DIR="${DATA_DIR:-/var/lib/aliaziz-design}"   # the build prerenders pages from the live content in site.db
npm ci
npm run build
mkdir -p "$REL"
cp -r .next/standalone/. "$REL/"
mkdir -p "$REL/.next" && cp -r .next/static "$REL/.next/static"
mkdir -p "$REL/public" && cp -r public/. "$REL/public/"   # merge: standalone may already have public/
ln -sfn "$APP/.env" "$REL/.env"   # Next standalone server reads .env from its folder
ln -sfn "$REL" "$APP/current"
pm2 startOrReload "$APP/repo/deploy/ecosystem.config.cjs" --update-env
pm2 save
# keep the 5 most recent releases
ls -1dt "$APP"/releases/* | tail -n +6 | xargs -r rm -rf
echo "Deployed $REL"
