#!/usr/bin/env sh
# Optional: Vite + HMR inside Docker (see docker-compose.dev-web-admin.yaml).
set -e
cd /workspace

corepack enable
corepack prepare pnpm@9.15.5 --activate 2>/dev/null || true

if [ ! -d node_modules ]; then
  echo "web-admin-dev: installing workspace dependencies (first run)…"
  pnpm install --ignore-scripts
fi

if [ ! -d packages/core/dist ]; then
  pnpm --filter @repo/core build
fi
if [ ! -d packages/shared/dist ]; then
  pnpm --filter @repo/shared build
fi
if [ ! -d packages/ui/dist ]; then
  pnpm --filter @repo/ui build
fi

exec pnpm --filter web-admin dev
