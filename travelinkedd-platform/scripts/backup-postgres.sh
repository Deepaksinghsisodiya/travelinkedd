#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/travelinkedd}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
CONTAINER_NAME="${POSTGRES_CONTAINER:-postgres}"
PG_USER="${POSTGRES_USER:-travelinkedd_app}"
PG_DB="${POSTGRES_DB:-travelinkedd}"

mkdir -p "$BACKUP_DIR"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="$BACKUP_DIR/travelinkedd_${PG_DB}_${TIMESTAMP}.sql.gz"

echo "Starting PostgreSQL backup to $OUT_FILE ..."
docker exec -t "$CONTAINER_NAME" pg_dump -U "$PG_USER" -d "$PG_DB" --no-owner --no-acl | gzip -9 > "$OUT_FILE"

if [ ! -s "$OUT_FILE" ]; then
  echo "ERROR: Backup file is empty." >&2
  exit 1
fi

echo "Pruning backups older than $RETENTION_DAYS days ..."
find "$BACKUP_DIR" -type f -name "*.sql.gz" -mtime +"$RETENTION_DAYS" -delete
echo "Backup completed cleanly: $OUT_FILE"
