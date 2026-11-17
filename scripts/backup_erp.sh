#!/bin/bash
# ==============================================================================
# Karishma Footwear ERP - Automated Backup Script
# Backs up MariaDB Database, Frappe Site Config, and Uploaded Files
# ==============================================================================

set -euo pipefail

BENCH_DIR="/home/subhash/mahi/backend"
SITE_NAME="mahi.local"
BACKUP_DEST="/home/subhash/mahi/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

mkdir -p "$BACKUP_DEST"

echo "[$(date)] Starting backup for $SITE_NAME..."

cd "$BENCH_DIR"
/home/subhash/.local/bin/bench --site "$SITE_NAME" backup --with-files --backup-path "$BACKUP_DEST"

echo "[$(date)] Backup completed successfully in $BACKUP_DEST"

# Retain last 7 daily backups, delete older ones
find "$BACKUP_DEST" -type f -name "*$SITE_NAME*" -mtime +7 -delete || true

echo "[$(date)] Housekeeping: purged backups older than 7 days."
