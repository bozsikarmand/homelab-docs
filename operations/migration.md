# VM Migration

This guide covers migrating the Homelab Orchestrator from a local development environment to a dedicated VM on your Proxmox host.

## Why Run in a VM?

Running the Orchestrator in a VM provides:

- **Isolation** — Separate from your workstation or Proxmox host OS
- **Reproducibility** — Can be rebuilt from scratch if needed
- **Backup** — VM snapshots capture the entire platform state
- **Resource control** — Dedicated CPU, RAM, and disk allocation

## Using migrate-to-vm.sh

The repository includes an automated migration script:

```bash
./scripts/migrate-to-vm.sh
```

### Prerequisites

- SSH access to the Proxmox host
- An OL9 cloud image template (see [Proxmox Setup](/guide/proxmox))
- Sufficient resources on the Proxmox host

### What the Script Does

1. **Creates a VM** from the OL9 cloud template
   - 4 vCPUs, 4 GB RAM, 80 GB disk (configurable)
   - Static IP on `vmbr0` (LAN network, not `vmbr1`)
   - Cloud-init with your SSH key
2. **Waits for VM boot** and SSH availability
3. **Installs Docker** and Docker Compose
4. **Copies project files** via rsync
5. **Starts the platform** with `docker compose up -d`
6. **Runs database migrations**

### Script Options

```bash
# Custom VM configuration
./scripts/migrate-to-vm.sh \
  --vmid 200 \
  --name orchestrator \
  --ip 192.168.1.200/24 \
  --gateway 192.168.1.1 \
  --cores 4 \
  --memory 4096 \
  --disk 80G \
  --ssh-key ~/.ssh/terraform-deploy.pub
```

### Post-Migration Steps

After the script completes:

1. Update your DNS or bookmark to point to the new VM IP
2. Update `CORS_ORIGIN` in `.env` to match the new URL
3. If using Cloudflare, update the tunnel configuration
4. Verify all services are accessible through the new endpoint

## Manual Migration

If you prefer to migrate manually:

### 1. Create the VM

```bash
# On the Proxmox host
qm clone 9000 200 --name orchestrator --full
qm set 200 --cores 4 --memory 4096
qm resize 200 scsi0 80G
qm set 200 --ipconfig0 ip=192.168.1.200/24,gw=192.168.1.1
qm set 200 --sshkeys /tmp/authorized_keys
qm start 200
```

### 2. Install Docker

```bash
ssh deploy@192.168.1.200

sudo dnf config-manager --add-repo \
  https://download.docker.com/linux/centos/docker-ce.repo
sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
```

### 3. Transfer Files

```bash
# From your workstation
rsync -avz --exclude node_modules --exclude .git \
  ./homelab-orchestrator/ deploy@192.168.1.200:~/homelab-orchestrator/
```

### 4. Start the Platform

```bash
ssh deploy@192.168.1.200
cd ~/homelab-orchestrator
cp .env.example .env
# Edit .env with your configuration
docker compose up -d
```

## VM Management

### Accessing the VM

```bash
# SSH
ssh deploy@192.168.1.200

# Proxmox console (if SSH is unavailable)
# Use the Proxmox web UI: Node > VM > Console
```

### Resource Monitoring

Check VM resource usage:

```bash
# Inside the VM
free -h          # Memory
df -h            # Disk
top              # CPU and processes
docker stats     # Container resource usage
```

### VM Snapshots

Create a snapshot before major changes:

```bash
# On the Proxmox host
qm snapshot 200 pre-upgrade --description "Before v2.0 upgrade"

# Rollback if needed
qm rollback 200 pre-upgrade
```

## Next Steps

- [Upgrading](/operations/upgrading) — Update the platform
- [Backup & Restore](/operations/backup-restore) — Configure automated backups
- [Troubleshooting](/operations/troubleshooting) — Debug common issues
