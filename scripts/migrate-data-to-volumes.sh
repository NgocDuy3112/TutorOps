#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_NAME="${1:-prod}"
DATA_DIR="${DATA_DIR:-$PWD/data}"
HELPER_IMAGE="${HELPER_IMAGE:-alpine:3}"
FORCE="${FORCE:-0}"
if [ "${2:-}" = "--force" ]; then
  FORCE=1
fi

case "$ENV_NAME" in
  prod)
    PG_VOL=tutorops-postgresql
    REDIS_VOL=tutorops-redis
    ;;
  beta)
    PG_VOL=tutorops-postgresql-beta
    REDIS_VOL=tutorops-redis-beta
    ;;
  *)
    echo "Cách dùng: $0 [prod|beta] [--force]" >&2
    exit 1
    ;;
esac

ensure_volume() {
  local volume="$1"
  if ! podman volume inspect "$volume" >/dev/null 2>&1; then
    podman volume create "$volume" >/dev/null
    echo "Đã tạo volume $volume"
  fi
}

volume_is_empty() {
  local volume="$1"
  local first
  first="$(podman run --rm -v "$volume:/target" "$HELPER_IMAGE" sh -c 'ls -A /target 2>/dev/null | head -n 1')"
  [ -z "$first" ]
}

clear_volume() {
  local volume="$1"
  podman run --rm -v "$volume:/target" "$HELPER_IMAGE" sh -c 'find /target -mindepth 1 -maxdepth 1 -exec rm -rf {} +'
}

copy_dir_to_volume() {
  local source_dir="$1"
  local volume="$2"
  local label="$3"

  ensure_volume "$volume"

  if [ ! -d "$source_dir" ]; then
    echo "Bỏ qua $label: không tìm thấy $source_dir"
    return
  fi

  if [ -z "$(ls -A "$source_dir" 2>/dev/null)" ]; then
    echo "Bỏ qua $label: $source_dir trống"
    return
  fi

  if ! volume_is_empty "$volume"; then
    if [ "$FORCE" = "1" ]; then
      echo "Đang xoá dữ liệu cũ trong volume $volume..."
      clear_volume "$volume"
    else
      echo "Bỏ qua $label: volume $volume đã có dữ liệu (dùng --force để ghi đè)"
      return
    fi
  fi

  echo "Đang chép $source_dir -> $volume ($label)..."
  podman run --rm \
    -v "$source_dir:/source:ro" \
    -v "$volume:/target" \
    "$HELPER_IMAGE" \
    sh -c 'cp -a /source/. /target/'
  echo "Xong $label"
}

echo "Nguồn dữ liệu: $DATA_DIR"
echo "Đích: $ENV_NAME ($PG_VOL, $REDIS_VOL)"

PG_SRC="$DATA_DIR/postgresql"
if [ ! -d "$PG_SRC" ]; then
  PG_SRC="$DATA_DIR/postgres"
fi

copy_dir_to_volume "$PG_SRC" "$PG_VOL" "postgres"
copy_dir_to_volume "$DATA_DIR/redis" "$REDIS_VOL" "redis"

echo "Dữ liệu gốc trong $DATA_DIR vẫn được giữ nguyên."
echo "Kiểm tra volume xong có thể đổi tên hoặc xoá thư mục cũ để tránh nhầm lẫn."
echo "Sau đó chạy: ./scripts/up.sh $ENV_NAME"
