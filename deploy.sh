#!/usr/bin/env bash
set -euo pipefail
cd /home/frids/frids
git pull --ff-only
pnpm install --frozen-lockfile
pnpm -C apps/web prisma migrate deploy
pnpm -C apps/web build
pm2 startOrReload /home/frids/frids/ecosystem.config.cjs
pm2 save
echo "Deploy complete."
