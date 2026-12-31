# Backup and Disaster Recovery Guide

## 1. Backup Scope
1. **PostgreSQL 17 Database:** Source of truth for identity, expeditions, departures, customers, bookings, payments, refunds, invoices, CRM, CMS metadata, and immutable audit logs.
2. **Object Storage (`/app/storage-objects` or Cloudflare R2 / S3):** Uploaded media library assets and private participant travel documents.

## 2. Automated Database Backups
Use `scripts/backup-postgres.sh` (schedule via host cron or Kubernetes CronJob daily at `02:00 UTC`):
```bash
0 2 * * * BACKUP_DIR=/var/backups/travelinkedd RETENTION_DAYS=14 /opt/travelinkedd/scripts/backup-postgres.sh >> /var/log/travelinkedd-backup.log 2>&1
```
- Creates compressed `.sql.gz` logical backups via `pg_dump`.
- Verifies non-empty backup artifact before exiting `0`.
- Enforces automatic 14-day retention pruning (`RETENTION_DAYS`).
- Sync compressed backups off-host to encrypted S3/R2 cold storage.

## 3. Database Restore & Recovery Drill
Restore onto staging or recovery host using `scripts/restore-postgres.sh`:
```bash
./scripts/restore-postgres.sh /var/backups/travelinkedd/travelinkedd_travelinkedd_20261230T020000Z.sql.gz
```
**Important Note on Verification Status:**
Because a live PostgreSQL server and Docker daemon are not installed on this Windows development workstation, backup and restore execution has not yet been run against a live PostgreSQL container. Execute one full backup-and-restore drill in staging during infrastructure provisioning before go-live.
