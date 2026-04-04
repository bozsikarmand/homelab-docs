# Dashboard

The Dashboard is the home page of the Homelab Orchestrator. It provides an at-a-glance overview of your infrastructure, including server stats, service health, and recent activity.

## Server Stats

The top of the dashboard displays real-time Proxmox host statistics:

| Metric | Description |
|--------|-------------|
| **CPU Usage** | Current CPU utilization percentage |
| **Memory** | Used / Total RAM with utilization bar |
| **Storage** | Disk usage across storage pools |
| **Uptime** | Proxmox host uptime |
| **VMs Running** | Number of active VMs |

These stats are fetched from the Proxmox API and updated every 60 seconds.

## Service Overview

A summary of all deployed services with their current status:

| Status | Indicator | Meaning |
|--------|-----------|---------|
| Running | Green | Service is healthy |
| Deploying | Blue (animated) | Terraform apply in progress |
| Failed | Red | Deployment or health check failed |
| Stopped | Gray | VM is shut down |
| Destroying | Orange (animated) | Terraform destroy in progress |

Click on any service card to navigate to its detail page.

## Recent Jobs

A timeline of recent infrastructure jobs showing:

- **Job type** — Deploy, Destroy, Backup, Health Check
- **Service name** — Which service the job relates to
- **Status** — Queued, Running, Completed, Failed
- **Duration** — How long the job took
- **Timestamp** — When the job started

Failed jobs show an expandable error summary. Click on any job to view full logs.

## Quick Actions

The dashboard provides shortcuts to common actions:

- **Deploy Service** — Opens the Marketplace
- **Run Backup** — Triggers a manual backup
- **View Alerts** — Opens the Monitoring page filtered to active alerts

## Notifications

The notification bell in the sidebar shows unread notifications:

- Service status changes
- Alert triggers
- Backup completions or failures
- System warnings

Notifications are delivered in real-time via WebSocket. Click the bell to view the notification panel.

## Next Steps

- [Marketplace](/user-guide/marketplace) — Deploy new services
- [Services](/user-guide/services) — Manage running services
- [Monitoring](/user-guide/monitoring) — View health checks and alerts
