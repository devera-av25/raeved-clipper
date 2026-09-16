#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

./scripts/check-env.sh
npm install

cat <<'EOF'

Bootstrap complete.

Next:
  npm run check
  npm run plan
  npm run render:demo

Optional agent skill:
  npx skills add hypit-ai/hypit -g

The default runtime contains only local Hypit providers.
EOF
