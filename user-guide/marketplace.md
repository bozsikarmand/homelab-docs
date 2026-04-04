# Marketplace

The Marketplace is where you browse and deploy services to your homelab. It provides a catalog of pre-configured services that can be deployed with a few clicks.

## Browsing the Catalog

The marketplace displays service cards in a grid layout. Each card shows:

- **Service icon** and name
- **Short description** of what the service does
- **Category** tag (Infrastructure, Monitoring, Database, Application, Game Server)
- **Status** — Available, Deployed, or Coming Soon

Use the category filter and search bar to find specific services.

## Available Services

### Infrastructure

| Service | Description |
|---------|-------------|
| **OpenBao** | Secret management — store, rotate, and manage secrets |
| **Traefik** | Reverse proxy with automatic TLS and Cloudflare tunnel |
| **Keycloak** | Identity and access management with SSO and MFA |

### Monitoring

| Service | Description |
|---------|-------------|
| **Prometheus** | Metrics collection and alerting |
| **Grafana** | Dashboard and visualization (via Prometheus) |

### Database

| Service | Description |
|---------|-------------|
| **Oracle APEX** | Low-code application development platform |

### Game Servers

| Service | Description |
|---------|-------------|
| **Minecraft** | Java or Bedrock edition server |
| **Valheim** | Dedicated Valheim server |

## Deploying a Service

### Step 1: Select a Service

Click on a service card to open the deployment dialog.

### Step 2: Basic Configuration

| Field | Description | Default |
|-------|-------------|---------|
| **Display Name** | Friendly name for the service | Service name |
| **IP Address** | Static IP on the VM network | Next available in subnet |

### Step 3: Resource Allocation

| Field | Description | Default |
|-------|-------------|---------|
| **CPU Cores** | Number of vCPUs | 2 |
| **Memory (MB)** | RAM allocation | 2048 |
| **Disk (GB)** | Storage size | 40 |
| **Storage Pool** | Proxmox storage pool | `local-lvm` |

::: warning
Oracle Linux 9 cloud images require at least **40 GB** of disk space. Allocating less will cause deployment failures.
:::

### Step 4: Advanced Settings

Each service has its own advanced configuration options. Examples:

**OpenBao:**
- TLS certificate options
- Storage backend type

**Keycloak:**
- Admin username and password
- Database type
- Realm name

**Prometheus:**
- Retention period
- Scrape interval

**Game Servers:**
- Server name
- Max players
- World seed
- Game-specific settings

### Step 5: Review and Deploy

Review the full configuration summary and click **Deploy**. The service will enter the deployment queue.

## Deployment Progress

After clicking Deploy:

1. A job is created and queued
2. You are redirected to the service detail page
3. Real-time logs stream as Terraform provisions the VM
4. The status changes from **Deploying** to **Running** when complete

::: tip
The first deployment in your environment takes longer because the cloud image template must be downloaded. Subsequent deployments use the cached template.
:::

## Service Dependencies

Some services have dependencies on other services:

| Service | Depends On |
|---------|-----------|
| Traefik (with tunnel) | Cloudflare configuration |
| Keycloak | Database (auto-provisioned) |
| APEX | Database (auto-provisioned) |

The marketplace shows dependency warnings and prevents deployment if prerequisites are not met.

## Next Steps

- [Services](/user-guide/services) — Manage your deployed services
- [Monitoring](/user-guide/monitoring) — Set up health checks
- [Settings](/user-guide/settings) — Configure defaults
