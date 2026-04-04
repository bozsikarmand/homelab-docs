# Backups

The Orchestrator provides automated, encrypted backups for your homelab data. This page covers backup types, scheduling, storage, and restoration.

## Backup Types

| Type | Description | Data Included |
|------|-------------|---------------|
| **POSTGRES_DUMP** | PostgreSQL database backup | All Orchestrator data (services, settings, users) |
| **TF_STATE** | Terraform state files | Infrastructure state for all services |
| **OPENBAO_SNAPSHOT** | OpenBao Raft snapshot | All secrets and configuration |
| **VM_SNAPSHOT** | Proxmox VM snapshot | Full VM disk and memory state |

## Backup Pipeline

```
Trigger (schedule or manual)
        │
        ▼
BullMQ job queued
        │
        ▼
Data export (pg_dump / tofu state pull / bao snapshot / qm snapshot)
        │
        ▼
AES-256-CBC encryption
        │
        ▼
SHA-256 checksum generation
        │
        ▼
Store to target (local filesystem or S3)
        │
        ▼
Record in database + notify
```

## Encryption

All backups are encrypted before storage:

- **Algorithm**: AES-256-CBC
- **Key**: Derived from the `ENCRYPTION_KEY` environment variable
- **Verification**: SHA-256 checksum stored alongside each backup

::: danger
If you lose the `ENCRYPTION_KEY`, existing backups cannot be decrypted. Store this key securely outside of the Orchestrator (e.g., in a password manager or printed in a safe).
:::

## Scheduling

### Default Schedules

The Orchestrator seeds default backup schedules (initially **disabled**):

| Schedule | Type | Frequency |
|----------|------|-----------|
| Daily DB Backup | POSTGRES_DUMP | Every day at 02:00 |
| Daily TF State | TF_STATE | Every day at 02:30 |
| Weekly OpenBao | OPENBAO_SNAPSHOT | Sunday at 03:00 |
| Weekly VM Snapshot | VM_SNAPSHOT | Sunday at 04:00 |

### Managing Schedules

1. Navigate to **Backups > Schedules**
2. Toggle **Enabled** to activate a schedule
3. Click **Edit** to modify:
   - **Cron expression** — Standard cron format
   - **Backup type** — What to back up
   - **Target** — Where to store the backup
   - **Retention** — Number of backups to keep

### Custom Schedules

Click **Create Schedule** to add a new backup schedule:

```
┌───── minute (0-59)
│ ┌───── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌───── month (1-12)
│ │ │ │ ┌───── day of week (0-6, Sunday=0)
│ │ │ │ │
* * * * *
```

Example cron expressions:

| Expression | Schedule |
|-----------|----------|
| `0 2 * * *` | Every day at 02:00 |
| `0 */6 * * *` | Every 6 hours |
| `0 3 * * 0` | Every Sunday at 03:00 |
| `0 2 1 * *` | First day of month at 02:00 |

## Storage Targets

### Local Storage

Store backups on the local filesystem:

```bash
BACKUP_LOCAL_PATH=/var/backups/homelab
```

::: warning
Local backups are on the same machine as the Orchestrator. For disaster recovery, always configure an offsite target as well.
:::

### S3-Compatible Storage

Store backups on any S3-compatible service:

- **Backblaze B2** — Cost-effective object storage
- **Cloudflare R2** — Zero egress fees
- **MinIO** — Self-hosted S3
- **AWS S3** — Amazon's object storage

Configure in your `.env`:

```bash
S3_ENDPOINT=https://s3.us-west-000.backblazeb2.com
S3_BUCKET=homelab-backups
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
S3_REGION=us-west-000
```

## Manual Backups

To run a backup immediately:

1. Navigate to **Backups**
2. Click **Run Backup**
3. Select the backup type
4. Select the storage target
5. Click **Start**

The backup job appears in the job list with real-time progress.

## Backup History

The backup history page shows:

| Column | Description |
|--------|-------------|
| **Type** | Backup type |
| **Status** | Success / Failed / In Progress |
| **Size** | Compressed and encrypted file size |
| **Duration** | How long the backup took |
| **Target** | Storage location |
| **Timestamp** | When the backup was created |

Click on a backup entry to see details including the checksum.

## Restoring from Backup

See [Backup & Restore Operations](/operations/backup-restore) for detailed restore procedures.

Quick overview:

1. Navigate to **Backups > History**
2. Find the backup you want to restore
3. Click **Restore**
4. Confirm the restoration

::: danger
Restoring a backup overwrites current data. For database restores, the current database contents will be replaced. Ensure you understand the implications before proceeding.
:::

## Retention

Configure how many backups to keep per schedule:

- **Count-based** — Keep the last N backups
- Older backups are automatically deleted when new backups exceed the retention count

## Monitoring Backup Health

The monitoring system tracks backup freshness:

- An alert fires if no successful backup has completed within the configured window (default: 24 hours)
- Failed backups trigger notifications immediately
- Backup status is visible on the Dashboard

## Next Steps

- [Backup & Restore Operations](/operations/backup-restore) — Detailed restore procedures
- [Monitoring](/user-guide/monitoring) — Track backup health
- [Settings](/user-guide/settings) — Configure storage targets
