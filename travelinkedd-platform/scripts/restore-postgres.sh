#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <path-to-backup.sql.gz>" >&2
  exit 1
fi

BACKUP_FILE="$1"
CONTAINER_NAME="${POSTGRES_CONTAINER:-postgres}"
PG_USER="${POSTGRES_USER:-travelinkedd_app}"
PG_DB="${POSTGRES_DB:-travelinkedd}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "ERROR: Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

echo "Restoring $BACKUP_FILE into PostgreSQL database $PG_DB ..."
gunzip -c "$BACKUP_FILE" | docker exec -i "$CONTAINER_NAME" psql -U "$PG_USER" -d "$PG_DB" --set ON_ERROR_STOP=on
echo "Database restore completed successfully."
