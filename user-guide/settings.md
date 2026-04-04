# Settings

The Settings page provides centralized configuration for all aspects of the Homelab Orchestrator. Changes take effect immediately unless a restart is noted.

## Provider

Configure the connection to your Proxmox hypervisor.

| Setting | Description |
|---------|-------------|
| **API URL** | Proxmox API endpoint (e.g., `https://192.168.1.156:8006`) |
| **Node Name** | Proxmox node identifier |
| **Token ID** | API token in `user@realm!token` format |
| **Token Secret** | API token value |
| **SSH Host** | Proxmox SSH address for provisioning |
| **SSH User** | SSH username (typically `root`) |
| **SSH Key Path** | Path to the private key for SSH |
| **Storage Pool** | Default storage pool for VM disks |

Click **Test Connection** to verify credentials after making changes.

## Network

Configure the network settings for deployed VMs.

| Setting | Description | Default |
|---------|-------------|---------|
| **Bridge** | Proxmox bridge for VMs | `vmbr1` |
| **Gateway** | Network gateway | `192.168.100.1` |
| **Subnet** | CIDR notation | `192.168.100.0/24` |
| **DNS Servers** | Comma-separated DNS servers | `1.1.1.1, 8.8.8.8` |

::: warning
Changing network settings does not affect already-deployed VMs. Only new deployments will use the updated configuration.
:::

## Cloudflare

Configure Cloudflare integration for DNS and tunnel management.

| Setting | Description |
|---------|-------------|
| **API Token** | Cloudflare API token |
| **Zone ID** | DNS zone identifier |
| **Account ID** | Cloudflare account ID |
| **Domain** | Your domain name |
| **Tunnel ID** | Active tunnel identifier (auto-configured) |

See [Cloudflare Integration](/guide/cloudflare) for token creation instructions.

## Authentication

Switch between authentication modes and configure auth settings.

### Bootstrap Mode

- **JWT Secret** — The signing key for JWT tokens (set via `.env`)
- **Token Expiry** — Access token lifetime
- **Refresh Token Expiry** — Refresh token lifetime

### Keycloak OIDC Mode

| Setting | Description |
|---------|-------------|
| **Keycloak URL** | Base URL of the Keycloak instance |
| **Realm** | OIDC realm name |
| **Client ID** | OIDC client identifier |
| **Client Secret** | OIDC client secret |

Toggle between Bootstrap and Keycloak authentication. See [Authentication](/guide/authentication) for setup details.

## Secrets Backend

Configure the OpenBao connection for secret management.

| Setting | Description |
|---------|-------------|
| **OpenBao Address** | Server URL (e.g., `https://192.168.100.110:8200`) |
| **Token** | Authentication token |
| **Skip TLS Verify** | Bypass TLS certificate validation |

## Backup Targets

Configure where backups are stored.

### Local

| Setting | Description |
|---------|-------------|
| **Path** | Local filesystem path for backups |

### S3

| Setting | Description |
|---------|-------------|
| **Endpoint** | S3-compatible endpoint URL |
| **Bucket** | Bucket name |
| **Access Key** | S3 access key |
| **Secret Key** | S3 secret key |
| **Region** | S3 region |

Click **Test Connection** to verify S3 access.

## Appearance

Customize the UI appearance.

| Setting | Description |
|---------|-------------|
| **Theme** | Light or Dark mode |
| **Language** | UI language (English, Hungarian) |

## API Keys

Manage API keys for programmatic access.

| Column | Description |
|--------|-------------|
| **Name** | Key description |
| **Created** | Creation date |
| **Last Used** | Last API call timestamp |
| **Expires** | Expiration date (optional) |
| **Actions** | Revoke key |

### Creating an API Key

1. Click **Create Key**
2. Enter a descriptive name
3. Optionally set an expiry date
4. Click **Create**
5. Copy the key immediately — it will not be shown again

::: warning
API keys have full admin access. Treat them like passwords and rotate them regularly.
:::

## Next Steps

- [Configuration](/guide/configuration) — Environment variable reference
- [Authentication](/guide/authentication) — Auth mode details
- [Cloudflare Integration](/guide/cloudflare) — Token setup
