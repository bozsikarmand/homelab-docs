# First Deploy

This guide walks you through deploying your first service using the Homelab Orchestrator, from initial setup to a running service.

## Prerequisites

Before your first deploy, ensure you have:

- [ ] The platform running (see [Installation](/guide/installation))
- [ ] A Proxmox host with API access (see [Proxmox Setup](/guide/proxmox))
- [ ] An SSH key for VM provisioning
- [ ] (Optional) A Cloudflare account for external access

## Step 1: Complete the Setup Wizard

When you first open the web UI, you will be redirected to the setup wizard. The wizard guides you through five steps:

### 1.1 Provider Configuration

Connect to your Proxmox host:

- **API URL** — `https://your-proxmox-ip:8006`
- **Node name** — The Proxmox node (e.g., `pve`)
- **API Token ID** — `terraform@pve!terraform-token`
- **API Token Secret** — The token value

Click **Test Connection** to verify. The wizard validates that the credentials work and the node is reachable.

### 1.2 Admin Account

Create your administrator account:

- **Username** — Your admin username
- **Password** — Minimum 12 characters
- **Email** — For notifications

::: tip
The password is checked against the Have I Been Pwned (HIBP) database to ensure it hasn't appeared in known data breaches.
:::

### 1.3 Network Configuration

Configure the VM network:

- **Bridge** — `vmbr1` (isolated network recommended)
- **Gateway** — `192.168.100.1`
- **Subnet** — `192.168.100.0/24`
- **DNS Servers** — `1.1.1.1, 8.8.8.8`

### 1.4 Cloudflare (Optional)

If you want external access:

- **API Token** — With Zone:DNS:Edit and Account:Tunnel:Edit permissions
- **Zone ID** — Your domain's zone ID
- **Account ID** — Your Cloudflare account ID

See [Cloudflare Integration](/guide/cloudflare) for detailed token setup.

### 1.5 Core Services

Select which core services to deploy automatically:

- **OpenBao** — Secret management (recommended)
- **Traefik** — Reverse proxy (recommended if using Cloudflare)

## Step 2: Deploy a Core Service

After completing the wizard, the platform will begin deploying your selected core services. You can monitor progress on the **Dashboard**.

Each service goes through these stages:

1. **QUEUING** — Job created and waiting for a worker
2. **DEPLOYING** — Terraform is running
3. **RUNNING** — Service is healthy and operational

::: warning
The first deployment takes longer because it needs to download the OL9 cloud image template. Subsequent deployments use the cached template.
:::

## Step 3: Deploy from the Marketplace

Once core services are running, navigate to the **Marketplace** to deploy additional services.

1. Browse the service catalog
2. Click on a service card to see details
3. Click **Deploy**
4. Configure service-specific settings:
   - **Name** — Display name for the service
   - **IP Address** — Static IP on your VM network
   - **Resources** — CPU, RAM, disk allocation
   - **Advanced** — Service-specific configuration
5. Click **Confirm Deploy**

## Step 4: Verify the Deployment

After deployment completes:

1. Go to **Services** in the sidebar
2. Click on your new service
3. Check the **Status** indicator — it should show green (Running)
4. View **Credentials** — Auto-generated passwords and access URLs
5. Try the **Terminal** — SSH into the VM directly from the browser

## Step 5: Set Up Monitoring

Navigate to **Monitoring** to verify health checks are running:

1. Your service should appear in the health check list
2. Verify that probes are returning healthy status
3. Review the default alert rules and adjust thresholds if needed

## Step 6: Configure Backups

Go to **Settings > Backups** to set up automated backups:

1. Configure a backup target (local or S3)
2. Enable the default backup schedules
3. Run a manual backup to verify the pipeline works

## Common First-Deploy Issues

### Terraform Timeout

If deployment takes more than 10 minutes, check:

- Proxmox host has sufficient resources
- The cloud image template is accessible
- Network connectivity between the Orchestrator and Proxmox

### SSH Connection Failed

Ensure:

- The SSH key is correctly configured in your `.env`
- The Proxmox host allows SSH from the Orchestrator
- The VM network (`vmbr1`) is configured on the Proxmox host

### Service Shows FAILED

Check the job logs in the service detail page. Common causes:

- Insufficient disk space (use 40 GB minimum for OL9)
- Missing cloud-init template
- Conflicting IP address

## Next Steps

- [Marketplace](/user-guide/marketplace) — Explore available services
- [Monitoring](/user-guide/monitoring) — Set up alerts
- [Backups](/user-guide/backups) — Configure automated backups
