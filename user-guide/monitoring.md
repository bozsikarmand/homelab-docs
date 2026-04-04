# Monitoring

The Monitoring page provides visibility into the health of your services, configurable alerts, and integration with Prometheus for metrics collection.

## Health Checks

The Orchestrator runs health checks every **60 seconds** against all deployed services.

### Probe Types

| Probe | Description | Used For |
|-------|-------------|----------|
| **HTTP** | Send an HTTP request and check the response code | Web services, APIs |
| **TCP** | Attempt a TCP connection on a specific port | Databases, custom services |
| **Proxmox Stats** | Query Proxmox API for VM resource usage | All VMs |

### Health Check Dashboard

The monitoring page displays a table of all health checks:

| Column | Description |
|--------|-------------|
| **Service** | Service name and type |
| **Status** | Healthy / Unhealthy / Unknown |
| **Response Time** | Latency of the last probe |
| **Uptime** | Percentage uptime over the last 24h / 7d / 30d |
| **Last Check** | Timestamp of the most recent check |

Click on a service row to see detailed check history, including response times over time.

### Additional Checks

Beyond basic probes, the monitoring system tracks:

| Check | Description |
|-------|-------------|
| **Queue Depth** | BullMQ queue length (alerts if jobs are backing up) |
| **Backup Freshness** | Time since last successful backup |
| **TLS Certificate Expiry** | Days until certificates expire |
| **Disk Usage** | VM disk utilization percentage |

## Alert Rules

Alert rules define conditions that trigger notifications. The Orchestrator seeds six default alert rules (initially disabled):

| Rule | Condition | Default Threshold |
|------|-----------|-------------------|
| Service Down | Health check fails | 3 consecutive failures |
| High CPU | CPU usage exceeds threshold | 90% for 5 minutes |
| High Memory | Memory usage exceeds threshold | 90% for 5 minutes |
| Disk Full | Disk usage exceeds threshold | 85% |
| Backup Stale | No successful backup within window | 24 hours |
| TLS Expiring | Certificate expires within window | 14 days |

### Creating Alert Rules

1. Navigate to **Monitoring > Alert Rules**
2. Click **Create Rule**
3. Configure:
   - **Name** — Descriptive name
   - **Condition** — Metric, operator, threshold
   - **Duration** — How long the condition must persist
   - **Cooldown** — Minimum time between repeat alerts (default 5 minutes)
   - **Severity** — Info, Warning, Critical
   - **Notifiers** — Where to send alerts

### Editing and Disabling Rules

- Toggle the **Enabled** switch to activate or deactivate a rule
- Click **Edit** to modify thresholds and conditions
- Click **Delete** to remove a rule

## Notification Channels

Alerts can be sent through multiple channels:

### Email

Configure SMTP settings in your `.env` file to receive email alerts:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=homelab@your-domain.com
```

### Webhook

Send alerts to external services (Slack, Discord, PagerDuty, etc.) via webhooks:

1. Go to **Monitoring > Notification Channels**
2. Click **Add Webhook**
3. Enter the webhook URL
4. Optionally enable **HMAC signing** for payload verification

Webhook payloads are JSON:

```json
{
  "alert": "Service Down",
  "service": "keycloak",
  "severity": "critical",
  "message": "Health check failed 3 consecutive times",
  "timestamp": "2026-04-04T12:00:00Z"
}
```

### WebSocket

Active browser sessions receive alerts in real-time through the WebSocket connection. Alerts appear as:

- A notification badge on the sidebar bell icon
- A toast notification in the bottom-right corner

## Prometheus Integration

For advanced metrics and dashboards, deploy Prometheus from the Marketplace. The integration provides:

- **Metric scraping** — Prometheus scrapes `/metrics` endpoints from all services
- **Long-term storage** — Metrics are stored for configurable retention periods
- **PromQL** — Query metrics using Prometheus Query Language
- **Grafana** — Visualize metrics with dashboards

### Metrics Exposed

The Orchestrator API exposes Prometheus metrics at `/metrics`:

| Metric | Type | Description |
|--------|------|-------------|
| `orchestrator_services_total` | Gauge | Number of deployed services by status |
| `orchestrator_jobs_total` | Counter | Total jobs processed by type and result |
| `orchestrator_health_check_duration` | Histogram | Health check response times |
| `orchestrator_backup_last_success` | Gauge | Timestamp of last successful backup |

## Next Steps

- [Backups](/user-guide/backups) — Backup monitoring and management
- [Settings](/user-guide/settings) — Configure monitoring defaults
- [Troubleshooting](/operations/troubleshooting) — Debug monitoring issues
