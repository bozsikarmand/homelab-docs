# Upgrading

This guide covers updating the Homelab Orchestrator to new versions, including code updates, database migrations, and container rebuilds.

## Update Procedure

### 1. Back Up First

Before upgrading, create backups of critical data:

```bash
# Database backup
docker compose exec api pg_dump \
  -h postgres -U homelab -d homelab \
  --format=custom \
  --file=/tmp/pre-upgrade-$(date +%Y%m%d).dump

# Copy backup out of container
docker compose cp api:/tmp/pre-upgrade-$(date +%Y%m%d).dump ./backups/

# VM snapshot (on Proxmox host, if running in a VM)
qm snapshot 200 pre-upgrade-$(date +%Y%m%d)
```

### 2. Pull Latest Changes

```bash
cd ~/homelab-orchestrator
git pull origin main
```

Review the changelog for any breaking changes or new environment variables.

### 3. Update Environment Variables

Check if new variables have been added to `.env.example`:

```bash
diff .env .env.example
```

Add any new required variables to your `.env` file.

### 4. Rebuild Containers

```bash
docker compose build --no-cache
```

### 5. Run Database Migrations

```bash
docker compose run --rm api npx prisma migrate deploy
```

### 6. Restart Services

```bash
docker compose up -d
```

### 7. Verify

```bash
# Check all containers are healthy
docker compose ps

# Check API logs for errors
docker compose logs api --tail=50

# Test the web UI
curl -s http://localhost:3000 | head -5
```

## Zero-Downtime Upgrade

For minimal disruption, use a rolling restart approach:

```bash
# Pull and build new images
git pull origin main
docker compose build

# Restart containers one at a time
docker compose up -d --no-deps postgres
docker compose up -d --no-deps redis

# Run migrations before restarting the API
docker compose run --rm api npx prisma migrate deploy

# Restart API (brief downtime for API calls)
docker compose up -d --no-deps api

# Restart web (brief downtime for UI)
docker compose up -d --no-deps web
```

::: tip
During the API restart, in-flight jobs will be interrupted but BullMQ will retry them automatically when the API comes back online.
:::

## Development Upgrade

If running in development mode (without Docker):

```bash
# Pull latest
git pull origin main

# Install any new dependencies
pnpm install

# Run migrations
pnpm --filter @homelab/api prisma migrate deploy

# Rebuild all packages
pnpm build

# Restart development servers
pnpm dev
```

## Upgrading Service Versions

Software versions for deployed services are centralized in `packages/services/versions.json`. To update a service version:

1. Edit `versions.json` with the new version number
2. Redeploy the service from the UI (Services > select service > Redeploy)

The redeployment will provision a new VM with the updated software version and tear down the old one.

::: warning
Redeployment creates a new VM. Ensure you have backups of any data stored in the service before redeploying.
:::

## Rollback

If an upgrade causes issues:

### Rollback Code

```bash
# Find the previous commit
git log --oneline -10

# Revert to previous version
git checkout <previous-commit-hash>

# Rebuild and restart
docker compose build --no-cache
docker compose up -d
```

### Rollback Database

If a migration caused issues:

```bash
# Restore the pre-upgrade backup
docker compose stop api
docker compose exec -T postgres pg_restore \
  -U homelab -d homelab --clean --if-exists \
  < ./backups/pre-upgrade-20260404.dump
docker compose start api
```

### Rollback VM

If running in a VM with a pre-upgrade snapshot:

```bash
# On the Proxmox host
qm rollback 200 pre-upgrade-20260404
qm start 200
```

## Checking Current Version

```bash
# View the current commit
git log --oneline -1

# View the API version
curl -s http://localhost:4000/health | jq .version
```

## Next Steps

- [Backup & Restore](/operations/backup-restore) — Backup before upgrading
- [Troubleshooting](/operations/troubleshooting) — Fix upgrade issues
