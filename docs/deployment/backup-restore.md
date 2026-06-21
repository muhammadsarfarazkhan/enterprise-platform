# Backup and Restore

## Create a backup

```bash
DATABASE_URL=postgresql://... BACKUP_DIR=./backups pnpm db:backup
```

The backup script creates:

- A custom-format PostgreSQL dump.
- A SHA-256 checksum file.
- Retention cleanup based on `BACKUP_RETENTION_DAYS`.

## Restore a backup

```bash
DATABASE_URL=postgresql://restore-target \
CONFIRM_RESTORE=YES \
pnpm db:restore -- ./backups/enterprise-platform-YYYYMMDDTHHMMSSZ.dump
```

## Verify restore

```bash
DATABASE_URL=postgresql://source \
RESTORE_DATABASE_URL=postgresql://restore-target \
scripts/verify-backup-restore.sh
```

## Production policy

- Keep daily backups for at least 14 days.
- Keep weekly backups for at least 8 weeks.
- Test restore monthly.
- Store backups encrypted at rest.
- Restrict restore permissions to production operators only.
