#!/bin/bash
# ==============================================================================
# Installs nightly automated ERP backup job into Crontab
# Runs every night at 2:00 AM (0 2 * * *)
# ==============================================================================

BACKUP_SCRIPT="/home/subhash/mahi/scripts/backup_erp.sh"
CRON_JOB="0 2 * * * /bin/bash $BACKUP_SCRIPT >> /home/subhash/mahi/backend/logs/cron_backup.log 2>&1"

chmod +x "$BACKUP_SCRIPT"

# Check if cron job is already registered
if crontab -l 2>/dev/null | grep -Fq "$BACKUP_SCRIPT"; then
    echo "Nightly backup cron job is already installed in crontab."
else
    (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -
    echo "✓ Nightly backup cron job successfully registered for 2:00 AM daily!"
fi

echo "Active Crontab entries:"
crontab -l
