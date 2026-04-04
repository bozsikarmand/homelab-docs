# Troubleshooting

This page covers common issues and their solutions when running the Homelab Orchestrator.

## Platform Issues

### Containers Not Starting

**Symptom:** `docker compose ps` shows containers in `Restarting` or `Exit` state.

**Diagnosis:**
```bash
docker compose logs api --tail=100
docker compose logs postgres --tail=100
```

**Common causes:**

| Cause | Solution |
|-------|----------|
| Missing `.env` file | Copy `.env.example` to `.env` and configure |
| Invalid `DATABASE_URL` | Check PostgreSQL host, port, credentials |
| Port conflict | Check if ports 3000, 4000, 5432, 6379 are in use |
| Insufficient memory | Ensure at least 2 GB RAM available for containers |

### Web UI Returns 404

**Symptom:** Navigating to `http://localhost:3000` returns a 404 or blank page.

**Solutions:**

1. Verify the web container is running:
   ```bash
   docker compose ps web
   ```
2. Check if the build succeeded:
   ```bash
   docker compose logs web
   ```
3. Ensure `CORS_ORIGIN` in `.env` matches your access URL
4. Clear browser cache and try again

### API Returns 500

**Symptom:** API calls return HTTP 500 Internal Server Error.

**Diagnosis:**
```bash
docker compose logs api --tail=200 | grep -i error
```

**Common causes:**

| Cause | Solution |
|-------|----------|
| Database connection failed | Check `DATABASE_URL` and PostgreSQL container |
| Redis connection failed | Check `REDIS_URL` and Redis container |
| Missing migration | Run `docker compose run --rm api npx prisma migrate deploy` |
| Invalid JWT_SECRET | Ensure it is set and at least 32 characters |

## Deployment Issues

### Terraform Apply Fails

**Symptom:** Service deployment fails with a Terraform error.

**Check the job logs:**
1. Navigate to the service detail page
2. Click on the failed job
3. Read the Terraform output

**Common errors:**

#### "Authentication failed"
```
Error: 401 Unauthorized
```
- Verify Proxmox API token is correct
- Ensure the token has `privsep=0`
- Check that the user has sufficient permissions

#### "Could not find node"
```
Error: node 'xxx' not found
```
- Verify `PVE_NODE` matches your Proxmox node name exactly (case-sensitive)

#### "Not enough resources"
```
Error: not enough resources on node
```
- Check available RAM and CPU on the Proxmox host
- Reduce the VM resource allocation

#### "Disk too small"
```
Error: No space left on device
```
- OL9 requires at least 40 GB disk
- Increase the disk size in the deployment configuration

### SSH Connection Failed

**Symptom:** Terraform provisioner fails with SSH timeout.

**Diagnosis:**
```bash
# Test SSH from the API container
docker compose exec api ssh -i /path/to/key -o ConnectTimeout=5 deploy@vm-ip echo "OK"
```

**Solutions:**

1. Verify the SSH key path in `.env` is correct
2. Check that the key is mounted into the container (see `docker-compose.yml` volumes)
3. Ensure the VM has booted and cloud-init has completed
4. Check that the VM network is reachable from the API container:
   ```bash
   docker compose exec api ping -c 3 vm-ip
   ```

### Cloud-Init Not Running

**Symptom:** VM is created but services are not installed.

**Diagnosis:**
```bash
# SSH into the VM
ssh deploy@vm-ip

# Check cloud-init status
cloud-init status
cat /var/log/cloud-init-output.log
```

**Solutions:**
- Ensure the cloud-init drive is attached to the VM
- Verify the template has cloud-init support
- Check that the cloud-init YAML is valid

## Cloudflare Issues

### Tunnel Not Connecting

**Symptom:** External access via domain does not work.

**Diagnosis:**
```bash
# SSH into the Traefik VM
ssh deploy@traefik-ip

# Check cloudflared status
sudo systemctl status cloudflared
sudo journalctl -u cloudflared --since "1 hour ago"
```

**Solutions:**

| Issue | Solution |
|-------|----------|
| `cloudflared` not running | `sudo systemctl start cloudflared` |
| Invalid credentials | Re-create the tunnel and update configuration |
| DNS not resolving | Verify CNAME records in Cloudflare dashboard |
| Tunnel disconnecting | Check network stability; add `--retries 5` to config |

### SSL/TLS Errors

**Symptom:** Browser shows SSL errors when accessing services.

**Solutions:**
- Ensure Cloudflare SSL/TLS mode is set to **Full** (not Flexible)
- If using self-signed certs internally, set mode to **Full** (not Full Strict)
- Verify the tunnel config points to the correct origin

## Database Issues

### Migration Failed

**Symptom:** `prisma migrate deploy` fails.

```bash
# Check migration status
docker compose run --rm api npx prisma migrate status

# Reset if needed (WARNING: destroys data)
docker compose run --rm api npx prisma migrate reset
```

::: danger
`prisma migrate reset` drops all tables and re-creates them. Only use this on a fresh installation or after restoring from backup.
:::

### Connection Pool Exhausted

**Symptom:** Database queries timeout intermittently.

**Solution:** Increase the connection pool size in `DATABASE_URL`:
```bash
DATABASE_URL=postgresql://user:pass@postgres:5432/homelab?connection_limit=20
```

## Monitoring Issues

### Health Checks Failing

**Symptom:** Services show as unhealthy despite being accessible.

**Diagnosis:**
- Check the health check probe configuration (correct port, path)
- Verify network connectivity between the API container and service VMs
- Check if the service has a health endpoint

### Alerts Not Firing

**Symptom:** Conditions are met but no alerts are sent.

**Check:**
1. Alert rules are **enabled** (not just created)
2. Notification channels are configured (email SMTP or webhook URL)
3. The alert cooldown period has elapsed since the last alert
4. The condition has persisted for the required duration

## Backup Issues

### Backup Fails with Permission Denied

**Solution:**
```bash
# Ensure the backup directory exists and is writable
mkdir -p /var/backups/homelab
chmod 755 /var/backups/homelab
```

### S3 Upload Fails

**Check:**
- S3 endpoint URL is correct
- Access key and secret key are valid
- Bucket exists and the credentials have write access
- Region matches the bucket's region

### Cannot Decrypt Backup

- Verify you are using the same `ENCRYPTION_KEY` that was used when the backup was created
- The key is a 32-byte hex string — ensure it was not truncated

## Getting Help

If you cannot resolve an issue:

1. Check the API logs: `docker compose logs api --tail=500`
2. Check the Proxmox logs: `journalctl -u pvedaemon`
3. Review Terraform output in the failed job logs
4. Open an issue on [GitHub](https://github.com/bozsikarmand/homelab-orchestrator/issues) with:
   - Steps to reproduce
   - Relevant log output (redact secrets)
   - Platform version (`git log --oneline -1`)
