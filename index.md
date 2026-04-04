---
layout: home

hero:
  name: Homelab Orchestrator
  text: Self-Hosted Infrastructure Platform
  tagline: Deploy, manage, and monitor your entire homelab from a single dashboard. Powered by Proxmox, OpenTofu, and modern web technologies.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/
    - theme: alt
      text: View on GitHub
      link: https://github.com/bozsikarmand/homelab-orchestrator

features:
  - icon: 🖥️
    title: VM Orchestration
    details: Provision and manage virtual machines on Proxmox with OpenTofu. Cloud-init templates, automated networking, and full lifecycle management.
  - icon: 🛒
    title: Service Marketplace
    details: Deploy services from a curated catalog — OpenBao, Traefik, Keycloak, Prometheus, game servers, Oracle APEX, and more — with a single click.
  - icon: 🔒
    title: Security First
    details: End-to-end TLS, Cloudflare Access integration, OpenBao secret management, Keycloak OIDC authentication, and network isolation out of the box.
  - icon: 📊
    title: Monitoring & Alerts
    details: Built-in health checks, Prometheus integration, configurable alert rules, and real-time notifications via WebSocket, email, or webhooks.
  - icon: 💾
    title: Automated Backups
    details: Scheduled backups for databases, Terraform state, OpenBao snapshots, and VM snapshots. AES-256 encryption with S3-compatible storage support.
  - icon: 🌐
    title: Cloudflare Integration
    details: Automatic tunnel provisioning, DNS management, and Zero Trust Access policies for secure external access without exposing ports.
---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/bozsikarmand/homelab-orchestrator.git
cd homelab-orchestrator

# Copy environment template
cp .env.example .env

# Start with Docker Compose
docker compose up -d
```

Then open `http://localhost:3000` and follow the [setup wizard](/user-guide/setup-wizard).

## Architecture at a Glance

The Homelab Orchestrator is a **pnpm monorepo** with three packages:

| Package | Description |
|---------|-------------|
| `@homelab/api` | Express v5 REST API — orchestration engine, job queue, Terraform runner |
| `@homelab/web` | React SPA — dashboard, marketplace, monitoring UI |
| `@homelab/services` | Terraform modules and cloud-init templates for each service |

All infrastructure provisioning flows through **OpenTofu** (Terraform-compatible), targeting a **Proxmox VE** hypervisor. Secrets are managed by **OpenBao**, traffic is routed through **Traefik**, and external access is secured via **Cloudflare Tunnels**.

[Learn more about the architecture](/guide/architecture)
