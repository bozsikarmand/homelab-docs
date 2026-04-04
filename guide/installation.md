# Installation

This guide covers setting up the Homelab Orchestrator from scratch, including prerequisites, initial configuration, and running the platform.

## Prerequisites

### Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| CPU | 4 cores | 8+ cores |
| RAM | 8 GB | 16+ GB |
| Storage | 100 GB | 500+ GB (SSD) |
| Network | 1 GbE | 1 GbE+ |

### Software Requirements

- **Proxmox VE 8.x** — Hypervisor (see [Proxmox Setup](/guide/proxmox))
- **Docker** and **Docker Compose** v2 — For running the platform
- **Git** — For cloning the repository

For development, you also need:

- **Node.js 20+** (via nvm)
- **pnpm 9+**
- **OpenTofu 1.8+**

## Quick Start with Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/bozsikarmand/homelab-orchestrator.git
cd homelab-orchestrator
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your configuration. See [Configuration](/guide/configuration) for all available variables.

At minimum, set:

```bash
# Database
DATABASE_URL=postgresql://homelab:your-secure-password@postgres:5432/homelab

# Redis
REDIS_URL=redis://redis:6379

# Security
JWT_SECRET=generate-a-random-64-char-string
ENCRYPTION_KEY=generate-a-random-32-byte-hex-string
```

::: tip Generating Secrets
```bash
# JWT secret
openssl rand -base64 48

# Encryption key (32 bytes hex)
openssl rand -hex 32
```
:::

### 3. Start the Platform

```bash
docker compose up -d
```

This starts four containers:

- `postgres` — Database (port 5432)
- `redis` — Job queue (port 6379)
- `api` — API server (port 4000)
- `web` — Web UI (port 3000)

### 4. Verify

```bash
# Check all containers are healthy
docker compose ps

# View API logs
docker compose logs api -f
```

Open `http://localhost:3000` in your browser. You should see the setup wizard.

## Migration to a Dedicated VM

For production use, run the Orchestrator inside a VM on your Proxmox host rather than directly on the host OS.

### Using migrate-to-vm.sh

The repository includes a migration script that automates VM creation:

```bash
./scripts/migrate-to-vm.sh
```

The script will:

1. Create an Oracle Linux 9 VM on Proxmox
2. Configure cloud-init with your SSH keys
3. Set up Docker and Docker Compose inside the VM
4. Copy the project files into the VM
5. Start the platform

::: warning
The migration script requires SSH access to your Proxmox host. Ensure your SSH key is configured:
```bash
ssh-copy-id root@your-proxmox-host
```
:::

### Manual VM Setup

If you prefer manual setup:

1. Create an OL9 VM on Proxmox (minimum 40 GB disk, 4 GB RAM, 2 vCPUs)
2. Install Docker:
   ```bash
   sudo dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
   sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
   sudo systemctl enable --now docker
   ```
3. Clone the repository and follow the Docker Compose steps above

::: danger Disk Size
Oracle Linux 9 cloud images require at least **40 GB** of disk space. A 20 GB disk will cause package installation failures.
:::

## Development Setup

For local development without Docker:

### 1. Install Dependencies

```bash
# Install Node.js via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
source ~/.nvm/nvm.sh
nvm install 20

# Install pnpm
npm install -g pnpm@9

# Install OpenTofu
# See https://opentofu.org/docs/intro/install/
```

### 2. Install Packages

```bash
pnpm install
```

### 3. Set Up Database

```bash
# Start PostgreSQL and Redis (or use local instances)
docker compose up postgres redis -d

# Run migrations
pnpm --filter @homelab/api prisma migrate deploy

# Seed default data
pnpm --filter @homelab/api prisma db seed
```

### 4. Start Development Servers

```bash
# Start all packages in development mode
pnpm dev

# Or start individually
pnpm --filter @homelab/api dev
pnpm --filter @homelab/web dev
```

The API runs on `http://localhost:4000` and the web UI on `http://localhost:3000`.

## Next Steps

- [Configuration](/guide/configuration) — Configure environment variables
- [Proxmox Setup](/guide/proxmox) — Prepare your hypervisor
- [First Deploy](/guide/first-deploy) — Deploy your first service
