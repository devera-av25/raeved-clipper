#!/usr/bin/env bash
set -euo pipefail

fail=0

check_cmd() {
  if command -v "$1" >/dev/null 2>&1; then
    printf "OK   %-10s %s\n" "$1" "$(command -v "$1")"
  else
    printf "MISS %-10s not found\n" "$1"
    fail=1
  fi
}

check_cmd node
check_cmd npm
check_cmd ffmpeg
check_cmd ffprobe

if command -v node >/dev/null 2>&1; then
  node -e '
    const [maj,min] = process.versions.node.split(".").map(Number);
    if (maj < 22 || (maj === 22 && min < 15)) {
      console.error("MISS node version: need >=22.15.0, found " + process.versions.node);
      process.exit(1);
    }
    console.log("OK   node version " + process.versions.node);
  ' || fail=1
fi

if [ "$fail" -ne 0 ]; then
  echo
  echo "Install missing host tools before continuing."
  echo "On macOS, FFmpeg + FFprobe are provided by: brew install ffmpeg"
  exit 1
fi

echo "Environment baseline looks good."
