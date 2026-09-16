#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

./scripts/check-env.sh
npm install

echo
echo "Installing Hypit's pinned HyperFrames runtime package..."
npm run prepare:hyperframes

echo
echo "Preparing the local HyperFrames managed browser/runtime..."
npm run programs:up

cat <<'EOF'

Bootstrap complete.

Next:
  npm run check
  npm run plan
  npm run render:demo

Useful diagnostics:
  npm run doctor
  npx hypit programs status --endpoint hyperframes.local --runtime ./hypit.runtime.json

Optional agent skill:
  npx skills add hypit-ai/hypit -g

The default runtime contains only local Hypit providers.
EOF
