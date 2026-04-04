# Backup & Restore

This guide covers backup and restore procedures for the Homelab Orchestrator, including manual operations, automated schedules, and disaster recovery.

## Backup Strategy

A robust backup strategy covers all critical data:

| Data | Backup Type | Frequency | Priority |
|------|------------|-----------|----------|
| Orchestrator database | POSTGRES_DUMP | Daily | Critical |
| Terraform state | TF_STATE | Daily | High |
| OpenBao secrets | OPENBAO_SNAPSHOT | Weekly | Critical |
| Service VMs | VM_SNAPSHOT | Weekly | Medium |
| `.env` file | Manual | After changes | Critical |

::: danger
The `.env` file contains your `ENCRYPTION_KEY` and `JWT_SECRET`. Without these, encrypted backups cannot be decrypted and existing sessions become invalid. Back up this file separately and store it securely.
:::

## Manual Backup via UI

1. Navigate to **Backups**
2. Click **Run Backup**
3. Select:
   - **Type** — Which data to back up
   - **Target** — Local or S3 storage
4. Click **Start**
5. Monitor progress in the job list

## Manual Backup via CLI

### PostgreSQL Dump

```bash
# Inside the API container
docker compose exec api pg_dump \
  -h postgres -U homelab -d homelab \
  --format=custom \
  --file=/tmp/homelab-$(date +%Y%m%d).dump

# Copy out of container
docker compose cp api:/tmp/homelab-$(date +%Y%m%d).dump ./backups/
```

### Terraform State

```bash
# For each service
cd packages/services/openbao
tofu state pull > /tmp/openbao-state-$(date +%Y%m%d).json
```

### OpenBao Snapshot

```bash
# SSH into the OpenBao VM
ssh deploy@openbao-ip

export BAO_ADDR=https://localhost:8200
export BAO_SKIP_VERIFY=true
export BAO_TOKEN=your-token

bao operator raft snapshot save /tmp/openbao-snapshot-$(date +%Y%m%d).snap
```

### VM Snapshot

```bash
# On the Proxmox host
qm snapshot 110 backup-$(date +%Y%m%d) --description "Scheduled backup"
```

## Automated Schedules

Configure automated backups through the UI or API. See [Backups User Guide](/user-guide/backups) for schedule management.

### Recommended Schedule

```
# Daily at 02:00 — Database
0 2 * * *    POSTGRES_DUMP

# Daily at 02:30 — Terraform state
30 2 * * *   TF_STATE

# Sunday at 03:00 — OpenBao
0 3 * * 0    OPENBAO_SNAPSHOT

# Sunday at 04:00 — VM snapshots
0 4 * * 0    VM_SNAPSHOT
```

## Restore Procedures

### Restore PostgreSQL Database

**Via UI:**
1. Navigate to **Backups > History**
2. Find the database backup
3. Click **Restore**
4. Confirm the operation

**Via CLI:**

```bash
# Stop the API to prevent writes during restore
docker compose stop api

# Restore the dump
docker compose exec -T postgres pg_restore \
  -h localhost -U homelab -d homelab \
  --clean --if-exists \
  < ./backups/homelab-20260404.dump

# Run any pending migrations
docker compose run api npx prisma migrate deploy

# Restart the API
docker compose start api
```

::: warning
Database restore replaces all current data. If you need to merge data rather than replace it, consider restoring to a temporary database first.
:::

### Restore Terraform State

```bash
# Navigate to the service directory
cd packages/services/openbao

# Push the state file
tofu state push /path/to/openbao-state-20260404.json
```

::: warning
Restoring Terraform state can cause drift between the state file and actual infrastructure. Run `tofu plan` after restoring to verify consistency.
:::

### Restore OpenBao Snapshot

```bash
# SSH into the OpenBao VM
ssh deploy@openbao-ip

export BAO_ADDR=https://localhost:8200
export BAO_SKIP_VERIFY=true
export BAO_TOKEN=your-token

bao operator raft snapshot restore /path/to/openbao-snapshot-20260404.snap
```

::: danger
OpenBao snapshot restore replaces all secrets. The vault will be sealed after restore — you will need to unseal it.
:::

### Restore VM Snapshot

```bash
# On the Proxmox host
# List available snapshots
qm listsnapshot 110

# Rollback to a snapshot
qm rollback 110 backup-20260404

# Start the VM
qm start 110
```

## Disaster Recovery

If you need to rebuild the entire platform from scratch:

1. **Set up a fresh Orchestrator** — Follow the [Installation](/guide/installation) guide
2. **Restore .env** — Copy your backed-up `.env` file (critical for `ENCRYPTION_KEY`)
3. **Restore database** — Restore the PostgreSQL dump
4. **Restore OpenBao** — Restore the snapshot and unseal
5. **Verify Terraform state** — Run `tofu plan` for each service to check for drift
6. **Reconfigure Cloudflare** — Update tunnel configuration if the Orchestrator IP changed

## Verifying Backups

Periodically verify that your backups can actually be restored:

```bash
# Create a temporary database
docker compose exec postgres createdb -U homelab homelab_test

# Restore into it
docker compose exec -T postgres pg_restore \
  -U homelab -d homelab_test \
  < ./backups/homelab-latest.dump

# Verify record counts
docker compose exec postgres psql -U homelab -d homelab_test \
  -c "SELECT 'services', count(*) FROM \"Service\" UNION ALL SELECT 'users', count(*) FROM \"User\";"

# Clean up
docker compose exec postgres dropdb -U homelab homelab_test
```

## Next Steps

- [Upgrading](/operations/upgrading) — Update the platform
- [Troubleshooting](/operations/troubleshooting) — Debug backup issues
- [Backups User Guide](/user-guide/backups) — UI-based backup management
