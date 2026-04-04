# Hardening

This page provides a security checklist and best practices for hardening your Homelab Orchestrator deployment.

## Security Checklist

Use this checklist to verify your deployment is properly secured:

- [ ] TLS enabled for all public-facing services
- [ ] Cloudflare Access policies configured
- [ ] Keycloak OIDC enabled (not bootstrap auth)
- [ ] MFA enabled for all admin accounts
- [ ] SSH key authentication only (password auth disabled)
- [ ] VMs on isolated network (`vmbr1`)
- [ ] Firewall rules configured on Proxmox
- [ ] Strong passwords (checked against HIBP)
- [ ] Refresh tokens hashed in database
- [ ] Encryption key securely stored
- [ ] Backup encryption enabled
- [ ] Regular backup schedule active
- [ ] Monitoring alerts configured

## TLS Everywhere

### Service-to-Service

All internal communication should use TLS:

| Connection | TLS Method |
|-----------|-----------|
| Client to Cloudflare | Cloudflare edge certificate |
| Cloudflare to Traefik | Tunnel encryption |
| Orchestrator to OpenBao | Self-signed TLS |
| Orchestrator to Keycloak | Traefik-terminated TLS |
| Orchestrator to Proxmox | Proxmox self-signed TLS |

### Certificate Management

- Cloudflare provides edge certificates automatically
- OpenBao uses self-signed certificates generated during provisioning
- For internal services, consider deploying a private CA through OpenBao's PKI engine

## SSH Hardening

### Disable Password Authentication

On all provisioned VMs:

```bash
# /etc/ssh/sshd_config
PasswordAuthentication no
ChallengeResponseAuthentication no
PermitRootLogin prohibit-password
```

::: tip
The Orchestrator's cloud-init templates already disable password authentication and inject SSH keys.
:::

### Use a Dedicated Deploy Key

Generate a separate SSH key for Terraform provisioning:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/terraform-deploy -N "" -C "terraform-deploy"
```

Do not reuse personal SSH keys for infrastructure automation.

### Limit SSH Access

Configure `AllowUsers` or `AllowGroups` to restrict SSH access:

```bash
# /etc/ssh/sshd_config
AllowUsers deploy
```

## Password Security

### HIBP Integration

The Orchestrator checks passwords against the [Have I Been Pwned](https://haveibeenpwned.com/) database during registration and password changes. This uses the k-anonymity API (only a SHA-1 prefix is sent, not the full password).

### Password Requirements

- Minimum 12 characters
- Must not appear in known data breaches
- Hashed with bcrypt (configurable rounds, default 12)

### Refresh Token Hashing

Refresh tokens are hashed with SHA-256 before being stored in the database. Even if the database is compromised, refresh tokens cannot be extracted and reused.

## Encryption

### Backup Encryption

All backups are encrypted with **AES-256-CBC** and verified with **SHA-256 checksums**:

```
plaintext backup data
        │
        ▼
AES-256-CBC encrypt (ENCRYPTION_KEY)
        │
        ▼
SHA-256 checksum
        │
        ▼
encrypted backup file + checksum file
```

### Secrets at Rest

Sensitive configuration values stored in the database are encrypted using the `ENCRYPTION_KEY` environment variable. This includes:

- Provider credentials (Proxmox API token)
- Cloudflare tokens
- Service credentials

::: danger
If you lose the `ENCRYPTION_KEY`, encrypted data in the database becomes unrecoverable. Store it securely (e.g., in a password manager or hardware security module).
:::

## Network Isolation

See [Network Security](/guide/network-security) for detailed network hardening.

Key principles:

- Services run on an isolated bridge (`vmbr1`) with no direct LAN access
- Only Traefik bridges the isolated and external networks
- The Proxmox host provides NAT for outbound internet access
- No inbound ports are opened on the router

## Rate Limiting

The API implements rate limiting to prevent brute-force attacks:

| Endpoint | Limit |
|----------|-------|
| `POST /auth/login` | 5 requests per minute |
| `POST /auth/register` | 3 requests per minute |
| `POST /auth/refresh` | 10 requests per minute |
| General API | 100 requests per minute |

Rate limits are enforced per IP address using Redis-backed counters.

## Audit Logging

The Orchestrator logs security-relevant events:

- Login attempts (success and failure)
- Service deployments and destructions
- Configuration changes
- Backup operations
- API key creation and revocation

Audit logs are stored in the database and can be viewed in the Settings page.

## Keeping Up to Date

### Dependency Updates

Regularly update dependencies to patch security vulnerabilities:

```bash
# Check for outdated packages
pnpm outdated

# Update packages
pnpm update

# Rebuild containers
docker compose build --no-cache
docker compose up -d
```

### OpenTofu Providers

Keep Terraform providers updated in `versions.json`:

```json
{
  "opentofu": "1.8.x",
  "proxmox-provider": "0.68.x",
  "openbao": "2.5.x"
}
```

## Next Steps

- [Network Security](/guide/network-security) — Firewall and isolation details
- [Authentication](/guide/authentication) — Auth configuration
- [Backup & Restore](/operations/backup-restore) — Backup procedures
