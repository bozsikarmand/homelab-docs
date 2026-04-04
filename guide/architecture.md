# Architecture

This page describes the system architecture of the Homelab Orchestrator, including the monorepo structure, data flow, and how components interact.

## Monorepo Structure

The project is organized as a **pnpm monorepo** managed by **Turborepo**:

```
homelab-orchestrator/
├── packages/
│   ├── api/              # Express v5 REST API
│   │   ├── src/
│   │   │   ├── routes/   # API endpoints
│   │   │   ├── jobs/     # BullMQ job handlers
│   │   │   ├── services/ # Business logic
│   │   │   └── middleware/
│   │   ├── prisma/       # Database schema & migrations
│   │   └── Dockerfile
│   ├── web/              # React SPA
│   │   ├── src/
│   │   │   ├── pages/    # Route pages
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── i18n/     # Translations (en, hu)
│   │   └── Dockerfile
│   └── services/         # Terraform modules
│       ├── openbao/
│       ├── traefik/
│       ├── keycloak/
│       ├── prometheus/
│       ├── apex/
│       ├── _shared/      # Shared Terraform variables
│       └── versions.json # Centralized software versions
├── homelab-core/         # Shared Terraform modules
│   └── modules/
│       └── cloud-init-base/
├── docker-compose.yml
├── pnpm-workspace.yaml
└── turbo.json
```

## Component Overview

### API Server (`@homelab/api`)

The API server is the orchestration engine. It handles:

- **REST API** — CRUD operations for services, providers, backups, and settings
- **Job Queue** — BullMQ workers that execute Terraform operations asynchronously
- **Health Checks** — Periodic probes against managed services
- **WebSocket** — Real-time status updates and notifications

Key libraries:
- **Express v5** — HTTP framework
- **Prisma** — PostgreSQL ORM with typed queries
- **BullMQ** — Redis-backed job queue for async operations
- **node-pty** — Terminal emulation for SSH access

### Web UI (`@homelab/web`)

The React single-page application provides:

- **Setup Wizard** — Guided initial configuration
- **Dashboard** — Server stats, recent jobs, service health
- **Marketplace** — Browse and deploy services
- **Service Management** — View details, credentials, logs, terminal
- **Monitoring** — Health check status, alert rules, notifications
- **Settings** — Provider, network, security, and appearance configuration

### Services (`@homelab/services`)

Each service has its own directory containing:

- `main.tf` — Terraform resources (VM, cloud-init, provisioners)
- `variables.tf` — Service-specific variables
- `outputs.tf` — Exported values (IP, credentials, URLs)
- `cloud-init.yml` — Cloud-init user data template

Shared infrastructure variables are defined in `_shared/infra-variables.tf`, and software versions are centralized in `versions.json`.

## Data Flow

### Service Deployment Flow

```
User clicks "Deploy" in UI
        │
        ▼
  Web UI (React) ──POST──▶ API Server (Express)
                                │
                                ▼
                          Create DB record
                          (status: QUEUING)
                                │
                                ▼
                          Enqueue BullMQ job
                          (status: DEPLOYING)
                                │
                                ▼
                          Job Handler executes:
                          1. Generate variables
                          2. tofu init
                          3. tofu apply
                                │
                                ▼
                          OpenTofu provisions:
                          1. Proxmox VM (cloud-init)
                          2. SSH provisioners
                          3. Service configuration
                                │
                                ▼
                          Update DB record
                          (status: RUNNING)
                                │
                                ▼
                          WebSocket broadcast
                          ──▶ UI updates in real-time
```

### Job Processing

All infrastructure operations run through BullMQ to avoid blocking the API:

| Job Type | Description |
|----------|-------------|
| `deploy` | Run `tofu apply` to create a service |
| `destroy` | Run `tofu destroy` to remove a service |
| `backup` | Execute backup for a specific target |
| `health-check` | Run health probes against services |

The shared job handler (`jobs/handlers/shared.ts`) provides:

- `initServiceJob()` — Common setup for service jobs
- `createInfraProvider()` — Configure Terraform provider
- `updateServiceStatus()` — Update database and broadcast status

### Database Schema

The Prisma schema includes these core models:

- **Service** — Deployed services with status, config, and Terraform state
- **Provider** — Proxmox connection details and credentials
- **User** — Admin accounts with hashed passwords
- **Backup** / **BackupSchedule** / **BackupTarget** — Backup system
- **HealthCheck** / **AlertRule** — Monitoring system
- **Setting** — Key-value configuration store

## Network Architecture

```
Internet
    │
    ▼
Cloudflare (DNS + Access)
    │
    ▼ (Cloudflare Tunnel)
Traefik VM (192.168.100.x)
    │
    ▼ (HTTP routing)
┌─────────────────────────────┐
│    Isolated Network (vmbr1) │
│                             │
│  OpenBao   Keycloak   APEX  │
│  Prometheus   Game Servers  │
└─────────────────────────────┘
    │
    ▼ (API calls)
Proxmox Host (vmbr0)
```

Services run on an **isolated bridge** (`vmbr1`) that is not directly reachable from the LAN. Only Traefik and the Orchestrator itself bridge the gap between the isolated network and external access via Cloudflare Tunnels.

## Container Architecture

In production, the platform runs as Docker containers:

| Container | Image | Purpose |
|-----------|-------|---------|
| `api` | Node.js + OpenTofu + SSH + pg_dump | API server and job workers |
| `web` | Nginx | Serves the React SPA |
| `postgres` | PostgreSQL 16 | Primary database |
| `redis` | Redis 7 | Job queue and caching |

The `homelab-core` directory is bind-mounted into the API container at `/homelab-core:ro` to provide shared Terraform modules.

## Next Steps

- [Installation](/guide/installation) — Set up the platform
- [Proxmox Setup](/guide/proxmox) — Configure your hypervisor
- [Network Security](/guide/network-security) — Understand network isolation
