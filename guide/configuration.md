# Configuration

The Homelab Orchestrator is configured through environment variables defined in a `.env` file. This page documents all available variables.

## Core Settings

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment mode | `development` | No |
| `PORT` | API server port | `4000` | No |
| `WEB_PORT` | Web UI port | `3000` | No |
| `CORS_ORIGIN` | Allowed CORS origins | `http://localhost:3000` | Yes |

::: tip
In production with Traefik, set `CORS_ORIGIN` to your domain:
```bash
CORS_ORIGIN=https://orchestrator.your-domain.com
```
:::

## Database

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/homelab` |

## Redis

| Variable | Description | Example |
|----------|-------------|---------|
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |

## Security

| Variable | Description | Notes |
|----------|-------------|-------|
| `JWT_SECRET` | Secret for signing JWT tokens | Min 32 characters, use `openssl rand -base64 48` |
| `ENCRYPTION_KEY` | AES-256 key for encrypting backups and secrets | 32-byte hex string, use `openssl rand -hex 32` |
| `BCRYPT_ROUNDS` | Password hashing rounds | Default: `12` |

::: danger
Never commit your `.env` file to version control. The repository includes `.env.example` as a template.
:::

## Proxmox

These can also be configured through the Settings UI after initial setup.

| Variable | Description | Example |
|----------|-------------|---------|
| `PVE_HOST` | Proxmox API URL | `https://192.168.1.156:8006` |
| `PVE_NODE` | Proxmox node name | `tir` |
| `PVE_TOKEN_ID` | API token ID | `terraform@pve!terraform-token` |
| `PVE_TOKEN_SECRET` | API token secret | `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` |
| `PVE_SSH_HOST` | SSH host for provisioning | `192.168.1.156` |
| `PVE_SSH_USER` | SSH user | `root` |
| `PVE_SSH_KEY_PATH` | Path to SSH private key | `~/.ssh/terraform-deploy` |

## Networking

| Variable | Description | Default |
|----------|-------------|---------|
| `VM_BRIDGE` | Proxmox bridge for VMs | `vmbr1` |
| `VM_GATEWAY` | Gateway for VM network | `192.168.100.1` |
| `VM_SUBNET` | Subnet CIDR for VMs | `192.168.100.0/24` |
| `VM_DNS` | DNS servers for VMs | `1.1.1.1,8.8.8.8` |

## Traefik

| Variable | Description | Example |
|----------|-------------|---------|
| `TRAEFIK_DOMAIN` | Primary domain for Traefik routing | `your-domain.com` |
| `TRAEFIK_API_URL` | Traefik HTTP provider URL | `http://192.168.100.120:8080` |

## Cloudflare

| Variable | Description | Notes |
|----------|-------------|-------|
| `CF_API_TOKEN` | Cloudflare API token | Requires Zone:DNS:Edit, Account:Tunnel:Edit |
| `CF_ZONE_ID` | DNS zone ID | Found in Cloudflare dashboard |
| `CF_ACCOUNT_ID` | Account ID | Found in Cloudflare dashboard |
| `CF_TUNNEL_SECRET` | Tunnel credential secret | Generated during tunnel creation |
| `CF_ACCESS_CLIENT_ID` | Service Auth client ID | For API-to-API authentication |
| `CF_ACCESS_CLIENT_SECRET` | Service Auth client secret | For API-to-API authentication |

## OpenBao

| Variable | Description | Example |
|----------|-------------|---------|
| `OPENBAO_ADDR` | OpenBao server URL | `https://192.168.100.110:8200` |
| `OPENBAO_TOKEN` | Root or admin token | Used for secret management |
| `OPENBAO_SKIP_VERIFY` | Skip TLS verification | `true` for self-signed certs |

## Keycloak

| Variable | Description | Example |
|----------|-------------|---------|
| `KEYCLOAK_URL` | Keycloak base URL | `https://keycloak.your-domain.com` |
| `KEYCLOAK_REALM` | OIDC realm name | `homelab` |
| `KEYCLOAK_CLIENT_ID` | OIDC client ID | `orchestrator` |
| `KEYCLOAK_CLIENT_SECRET` | OIDC client secret | From Keycloak admin console |

## Backup Storage

| Variable | Description | Example |
|----------|-------------|---------|
| `BACKUP_LOCAL_PATH` | Local backup directory | `/var/backups/homelab` |
| `S3_ENDPOINT` | S3-compatible endpoint | `https://s3.us-west-000.backblazeb2.com` |
| `S3_BUCKET` | Bucket name | `homelab-backups` |
| `S3_ACCESS_KEY` | S3 access key | |
| `S3_SECRET_KEY` | S3 secret key | |
| `S3_REGION` | S3 region | `us-west-000` |

## Monitoring

| Variable | Description | Default |
|----------|-------------|---------|
| `HEALTH_CHECK_INTERVAL` | Health check interval in seconds | `60` |
| `ALERT_COOLDOWN` | Minimum seconds between repeat alerts | `300` |

## Email Notifications

| Variable | Description | Example |
|----------|-------------|---------|
| `SMTP_HOST` | SMTP server | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_USER` | SMTP username | |
| `SMTP_PASS` | SMTP password | |
| `SMTP_FROM` | Sender address | `homelab@your-domain.com` |

## Example .env File

```bash
# Core
NODE_ENV=production
PORT=4000
CORS_ORIGIN=https://orchestrator.your-domain.com

# Database
DATABASE_URL=postgresql://homelab:secure-password@postgres:5432/homelab

# Redis
REDIS_URL=redis://redis:6379

# Security
JWT_SECRET=your-64-character-random-string-here
ENCRYPTION_KEY=your-32-byte-hex-string-here

# Proxmox
PVE_HOST=https://192.168.1.156:8006
PVE_NODE=pve
PVE_TOKEN_ID=terraform@pve!terraform-token
PVE_TOKEN_SECRET=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# Networking
VM_BRIDGE=vmbr1
VM_GATEWAY=192.168.100.1

# Domain
TRAEFIK_DOMAIN=your-domain.com
```

## Next Steps

- [First Deploy](/guide/first-deploy) — Use the setup wizard
- [Proxmox Setup](/guide/proxmox) — Configure Proxmox API access
- [Cloudflare Integration](/guide/cloudflare) — Set up Cloudflare tokens
