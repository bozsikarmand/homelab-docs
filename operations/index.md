# Operations

This section covers operational tasks for maintaining and managing your Homelab Orchestrator deployment, including VM migration, backups, upgrades, and troubleshooting.

## Topics

- [VM Migration](/operations/migration) — Move the Orchestrator to a dedicated VM
- [Backup & Restore](/operations/backup-restore) — Manual and automated backup procedures
- [Upgrading](/operations/upgrading) — Update to new versions
- [Troubleshooting](/operations/troubleshooting) — Diagnose and fix common issues

## Operational Overview

### Regular Maintenance

| Task | Frequency | Description |
|------|-----------|-------------|
| Check backups | Daily | Verify backup jobs are completing successfully |
| Review alerts | Daily | Check for any triggered alerts |
| Update software | Weekly/Monthly | Pull latest changes and rebuild |
| Rotate secrets | Quarterly | Rotate API tokens, passwords, and keys |
| Review logs | As needed | Check API and service logs for anomalies |

### Health Indicators

A healthy Orchestrator deployment shows:

- All services in **Running** status
- Health checks returning **Healthy**
- Recent backup with **Success** status
- Job queue depth at **0** (no stuck jobs)
- TLS certificates with **14+ days** until expiry

### Emergency Procedures

If something goes wrong:

1. **Service down** — Check the service detail page for error logs, try restarting the VM
2. **Platform down** — Check Docker containers: `docker compose ps` and logs: `docker compose logs`
3. **Data loss** — Restore from the most recent backup (see [Backup & Restore](/operations/backup-restore))
4. **Compromised credentials** — Rotate all secrets, revoke API keys, change passwords
