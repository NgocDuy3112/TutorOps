#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT_DIR="$PWD"

if [ ! -d "$ROOT_DIR/backend/node_modules" ]; then
  (cd "$ROOT_DIR/backend" && npm install)
fi
if [ ! -d "$ROOT_DIR/frontend/node_modules" ]; then
  (cd "$ROOT_DIR/frontend" && npm install)
fi

BACKEND_PORT="${PORT:-3000}"
echo "Backend: http://localhost:$BACKEND_PORT/api"
echo "Frontend: http://localhost:5173"

(
  cd "$ROOT_DIR/backend"
  PORT="$BACKEND_PORT" node src/server.ts
) &
BACKEND_PID=$!

cleanup() {
  kill "$BACKEND_PID" 2>/dev/null || true
  wait "$BACKEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

cd "$ROOT_DIR/frontend"
./node_modules/.bin/vite --host
