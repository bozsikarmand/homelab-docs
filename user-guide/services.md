# Services

The Services page shows all deployed services and provides tools for managing them, including viewing details, accessing credentials, opening a terminal, and destroying services.

## Service List

The main services page displays a table of all deployed services:

| Column | Description |
|--------|-------------|
| **Name** | Service display name |
| **Type** | Service type (OpenBao, Traefik, etc.) |
| **Status** | Current status with color indicator |
| **IP Address** | Static IP on the VM network |
| **Uptime** | Time since last deployment |
| **Actions** | Quick action buttons |

### Status Indicators

| Status | Color | Description |
|--------|-------|-------------|
| Running | Green | Healthy and operational |
| Deploying | Blue | Terraform apply in progress |
| Destroying | Orange | Terraform destroy in progress |
| Failed | Red | Deployment failed or health check failing |
| Stopped | Gray | VM is powered off |
| Unknown | Yellow | Health check has not run yet |

## Service Detail Page

Click on a service to open its detail page with the following sections:

### Overview

- Service type, status, and uptime
- VM resource allocation (CPU, RAM, disk)
- IP address and hostname
- Deployment timestamp and last health check

### Resources

Live resource usage from the Proxmox API:

- **CPU** — Current utilization
- **Memory** — Used vs. allocated
- **Disk** — Storage consumption
- **Network** — Inbound/outbound throughput

### Credentials

Auto-generated credentials for the service:

- **Admin URL** — Link to the service's web interface
- **Username** — Admin username
- **Password** — Admin password (click to reveal)
- **API Token** — If applicable

::: warning
Credentials are encrypted at rest and decrypted on demand when you view them. Copy them to a password manager rather than relying on this page.
:::

### Terminal

An in-browser SSH terminal that connects to the service VM:

- Full terminal emulation (xterm.js)
- Automatic authentication using the deploy key
- Support for common terminal operations

Click **Open Terminal** to start an SSH session directly from the browser.

### Jobs

A history of all jobs related to this service:

- Deployment logs with full Terraform output
- Destroy operations
- Health check results

Click on any job to view detailed logs.

### Danger Zone

Destructive operations are grouped in a red-bordered section:

- **Stop VM** — Power off the VM (data is preserved)
- **Restart VM** — Reboot the VM
- **Destroy Service** — Delete the VM and all associated data

::: danger
Destroying a service runs `tofu destroy`, which permanently deletes the VM and all its data. Ensure you have backups before proceeding. This action cannot be undone.
:::

## Destroying a Service

To destroy a service:

1. Navigate to the service detail page
2. Scroll to the **Danger Zone** section
3. Click **Destroy Service**
4. Type the service name to confirm
5. Click **Confirm Destroy**

The destruction process:

1. Runs `tofu destroy` to remove the VM
2. Cleans up DNS records (if Cloudflare is configured)
3. Removes Traefik routing rules
4. Deletes the service record from the database
5. Optionally removes stored secrets from OpenBao

## Bulk Operations

Select multiple services from the list to perform bulk operations:

- **Stop Selected** — Power off multiple VMs
- **Restart Selected** — Reboot multiple VMs

::: warning
Bulk destroy is intentionally not available to prevent accidental data loss.
:::

## Next Steps

- [Monitoring](/user-guide/monitoring) — Track service health
- [Backups](/user-guide/backups) — Protect your data
- [Dashboard](/user-guide/dashboard) — Return to overview
