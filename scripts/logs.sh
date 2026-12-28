#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_NAME="${1:-prod}"
shift || true

case "$ENV_NAME" in
  prod) FILE=docker-compose.prod.yaml ;;
  beta) FILE=docker-compose-beta.yaml ;;
  *)
    echo "Cách dùng: $0 [prod|beta] [service]" >&2
    exit 1
    ;;
esac

if [ -f configs/.env ]; then
  podman compose -f "$FILE" --env-file configs/.env logs -f --tail=100 "$@"
else
  podman compose -f "$FILE" logs -f --tail=100 "$@"
fi
