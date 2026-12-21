#!/bin/sh
set -eu

DB_PATH="${DATABASE_URL#file:}"
DB_DIR="$(dirname "$DB_PATH")"
mkdir -p "$DB_DIR" "${UPLOAD_DIR:-/data/uploads}"

echo "[entrypoint] 数据库文件：$DB_PATH"
echo "[entrypoint] 执行数据库迁移…"
node node_modules/prisma/build/index.js migrate deploy

if [ "${SEED_ON_START:-true}" = "true" ]; then
  echo "[entrypoint] 初始化种子数据（幂等）…"
  if node node_modules/prisma/build/index.js db seed; then
    echo "[entrypoint] 种子数据完成"
  else
    echo "[entrypoint] 种子数据已存在或执行失败，继续启动"
  fi
fi

exec "$@"
