#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required for source database}"
: "${RESTORE_DATABASE_URL:?RESTORE_DATABASE_URL is required for restore target}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

BACKUP_DIR="$TMP_DIR" scripts/backup-postgres.sh
BACKUP_FILE="$(ls -1 "$TMP_DIR"/*.dump | tail -1)"
DATABASE_URL="$RESTORE_DATABASE_URL" CONFIRM_RESTORE=YES scripts/restore-postgres.sh "$BACKUP_FILE"

echo "Backup/restore verification passed."
