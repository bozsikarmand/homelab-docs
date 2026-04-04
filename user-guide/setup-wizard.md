# Setup Wizard

The setup wizard guides you through the initial configuration of the Homelab Orchestrator. It appears automatically on first launch and must be completed before you can use the platform.

## Wizard Steps

The wizard consists of five steps. Each step validates your input before allowing you to proceed.

### Step 1: Welcome

An introduction to the platform with a brief overview of what will be configured. Click **Get Started** to begin.

### Step 2: Provider Configuration

Connect the Orchestrator to your Proxmox hypervisor.

**Fields:**

| Field | Description | Example |
|-------|-------------|---------|
| API URL | Proxmox API endpoint | `https://192.168.1.156:8006` |
| Node Name | Proxmox node identifier | `pve` |
| Token ID | API token in `user@realm!token` format | `terraform@pve!terraform-token` |
| Token Secret | API token value | `xxxxxxxx-xxxx-...` |

Click **Test Connection** to verify the credentials. The wizard checks:

- API endpoint is reachable
- Token is valid
- Node exists
- Storage pools are available

::: warning
If the connection test fails, verify your Proxmox setup. See [Proxmox Setup](/guide/proxmox) for detailed instructions.
:::

### Step 3: Admin Account

Create the administrator account for the platform.

**Fields:**

| Field | Description | Validation |
|-------|-------------|------------|
| Username | Admin username | 3-32 characters |
| Email | Admin email | Valid email format |
| Password | Admin password | Min 12 chars, HIBP check |
| Confirm Password | Password confirmation | Must match |

::: tip
The password is checked against the Have I Been Pwned database. If your password has appeared in a known breach, you will be asked to choose a different one.
:::

### Step 4: Cloudflare (Optional)

Configure Cloudflare integration for external access. This step can be skipped and configured later in Settings.

**Fields:**

| Field | Description |
|-------|-------------|
| API Token | Cloudflare API token with DNS and Tunnel permissions |
| Zone ID | Your domain's zone ID from the Cloudflare dashboard |
| Account ID | Your Cloudflare account ID |
| Domain | Your domain name (e.g., `your-domain.com`) |

Click **Test Connection** to verify the token permissions.

### Step 5: Core Services

Select which core services to deploy automatically after setup completes.

**Available services:**

| Service | Description | Recommended |
|---------|-------------|-------------|
| OpenBao | Secret management backend | Yes |
| Traefik | Reverse proxy with Cloudflare tunnel | Yes (if using CF) |

Select your desired services and configure their IP addresses on the VM network.

::: warning
Core services are deployed immediately after the wizard completes. Ensure your Proxmox host has sufficient resources (at least 2 GB RAM and 40 GB disk per service).
:::

## After the Wizard

Once the wizard completes:

1. You are redirected to the **Dashboard**
2. Core service deployments begin in the background
3. You can monitor deployment progress in the **Jobs** section
4. Once services are running, you can deploy additional services from the **Marketplace**

## Re-running the Wizard

The wizard only runs once. To modify settings configured during the wizard:

- **Provider** — Settings > Provider
- **Cloudflare** — Settings > Cloudflare
- **Network** — Settings > Network
- **Auth** — Settings > Authentication

## Next Steps

- [Dashboard](/user-guide/dashboard) — Monitor your homelab
- [Marketplace](/user-guide/marketplace) — Deploy more services
