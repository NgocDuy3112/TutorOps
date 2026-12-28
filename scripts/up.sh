#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_NAME="${1:-prod}"
shift || true

case "$ENV_NAME" in
  prod)
    FILE=docker-compose.prod.yaml
    VOLUMES=(tutorops-postgresql tutorops-redis)
    ;;
  beta)
    FILE=docker-compose-beta.yaml
    VOLUMES=(tutorops-postgresql-beta tutorops-redis-beta)
    ;;
  *)
    echo "Cách dùng: $0 [prod|beta]" >&2
    exit 1
    ;;
esac

for volume in "${VOLUMES[@]}"; do
  if ! podman volume inspect "$volume" >/dev/null 2>&1; then
    podman volume create "$volume" >/dev/null
    echo "Đã tạo volume $volume"
  fi
done

if [ -f configs/.env ]; then
  podman compose -f "$FILE" --env-file configs/.env up -d --build --force-recreate "$@"
else
  podman compose -f "$FILE" up -d --build --force-recreate "$@"
fi
