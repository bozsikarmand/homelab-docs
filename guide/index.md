# Introduction

The **Homelab Orchestrator** is a self-hosted infrastructure orchestration platform that turns a Proxmox server into a fully managed homelab environment. It provides a web-based UI for deploying virtual machines, managing services, monitoring health, and handling backups — all backed by infrastructure-as-code principles.

## What Problem Does It Solve?

Managing a homelab typically involves SSH-ing into machines, writing ad-hoc scripts, manually configuring services, and hoping you remember how everything fits together. The Orchestrator replaces this with:

- **Declarative infrastructure** — Every VM and service is defined in Terraform/OpenTofu, making deployments reproducible and auditable.
- **Centralized management** — A single dashboard for all services, with real-time status, logs, and credentials.
- **Automated security** — TLS certificates, secret rotation, firewall rules, and Cloudflare Access policies are configured automatically.
- **Scheduled operations** — Backups, health checks, and alerts run on configurable schedules without manual intervention.

## Key Features

### VM Orchestration
Provision Oracle Linux 9 VMs on Proxmox with cloud-init, automatic disk sizing, network configuration, and SSH key injection. The platform manages the full VM lifecycle from creation to destruction.

### Service Marketplace
Deploy services from a built-in catalog:

- **OpenBao** — Secret management (Vault-compatible)
- **Traefik** — Reverse proxy with automatic TLS
- **Keycloak** — Identity and access management
- **Prometheus** — Metrics and monitoring
- **Oracle APEX** — Low-code application platform
- **Game Servers** — Minecraft, Valheim, and others

### Monitoring & Alerts
60-second health check intervals with HTTP and TCP probes, Proxmox resource stats, queue depth monitoring, backup freshness checks, and TLS certificate expiry tracking.

### Backup System
Automated backups for PostgreSQL dumps, Terraform state, OpenBao snapshots, and VM snapshots. All backups are AES-256-CBC encrypted with SHA-256 checksums, stored locally or on S3-compatible storage.

### Cloudflare Integration
Automatic Cloudflare Tunnel provisioning, DNS record management, and Zero Trust Access policies. Expose services securely without opening ports on your router.

### Internationalization
Full i18n support with English and Hungarian translations throughout the UI.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | Express v5, TypeScript, Prisma ORM |
| Database | PostgreSQL |
| Queue | BullMQ + Redis |
| Infrastructure | OpenTofu/Terraform, Proxmox VE |
| Secrets | OpenBao (HashiCorp Vault fork) |
| Proxy | Traefik v3 |
| Auth | JWT (bootstrap) + Keycloak OIDC |
| Build | pnpm, Turborepo |
| Container | Docker, Docker Compose |

## Next Steps

- [Architecture overview](/guide/architecture) — Understand how the pieces fit together
- [Installation](/guide/installation) — Set up the platform
- [Configuration](/guide/configuration) — Configure environment variables
- [First Deploy](/guide/first-deploy) — Deploy your first service
