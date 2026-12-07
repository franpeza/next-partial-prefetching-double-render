#!/usr/bin/env bash
# Builds and measures the app with partialPrefetching on and off.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT=3200

for pp in true false; do
  echo
  echo "=== partialPrefetching: $pp"
  rm -rf .next
  PARTIAL_PREFETCHING=$pp npx next build > /dev/null
  PARTIAL_PREFETCHING=$pp npx next start -p $PORT > /dev/null 2>&1 &
  SERVER=$!
  until curl -s -o /dev/null "http://127.0.0.1:$PORT/shop/garden"; do sleep 0.5; done
  node scripts/measure.mjs $PORT "${SECONDS_PER_RUN:-10}"
  kill $SERVER
  wait $SERVER 2>/dev/null || true
done
