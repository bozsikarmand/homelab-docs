# OpenBao Secrets

[OpenBao](https://openbao.org/) is a community-driven fork of HashiCorp Vault that provides secret management, encryption as a service, and identity-based access. The Homelab Orchestrator uses OpenBao as its secrets backend.

## What OpenBao Provides

| Feature | Description |
|---------|-------------|
| **KV Secrets** | Store and retrieve key-value secrets (passwords, API keys, tokens) |
| **Transit Encryption** | Encrypt and decrypt data without exposing keys |
| **Dynamic Secrets** | Generate short-lived credentials on demand |
| **PKI** | Issue TLS certificates from a private CA |

## Automatic Deployment

When you deploy OpenBao through the Orchestrator (either via the setup wizard or marketplace), the following is automated:

1. **VM Creation** — OL9 VM on the isolated network
2. **Podman Installation** — OpenBao runs as a rootless container
3. **TLS Bootstrap** — Self-signed certificates generated during provisioning
4. **Initialization** — Vault is initialized with a single unseal key
5. **Configuration** — KV v2 and Transit engines are enabled

### Deployed Configuration

| Setting | Value |
|---------|-------|
| Container runtime | Podman (rootless) |
| Listen address | `0.0.0.0:8200` (TLS) |
| Storage backend | File (persistent volume) |
| Default secret engines | KV v2, Transit |

## How the Orchestrator Uses OpenBao

### Secret Storage

The Orchestrator stores sensitive values in OpenBao's KV v2 engine:

- Service credentials (database passwords, admin tokens)
- Cloudflare API tokens
- SSH private keys
- TLS certificate material

Secrets are organized by path:

```
secret/
├── services/
│   ├── openbao/    # OpenBao's own credentials
│   ├── traefik/    # Traefik config
│   ├── keycloak/   # Keycloak admin credentials
│   └── apex/       # APEX admin/DB credentials
├── providers/
│   └── proxmox/    # PVE API token
└── cloudflare/     # CF API token and tunnel secrets
```

### Transit Encryption

The Transit engine provides encryption-as-a-service for:

- **Backup encryption** — Backup files are encrypted with AES-256-CBC, with the key wrapped by Transit
- **Credential encryption** — Service credentials displayed in the UI are decrypted on demand
- **Token hashing** — Refresh tokens are hashed before storage

### API Integration

The API server communicates with OpenBao using the HTTP API:

```typescript
// Example: Reading a secret
const secret = await openbao.read('secret/data/services/keycloak');
const password = secret.data.data.admin_password;

// Example: Encrypting data
const encrypted = await openbao.write('transit/encrypt/backup-key', {
  plaintext: Buffer.from(data).toString('base64'),
});
```

## Manual Operations

### Check OpenBao Status

```bash
# SSH into the OpenBao VM
ssh deploy@openbao-ip

# Check container status
podman ps

# Check seal status
export BAO_ADDR=https://localhost:8200
export BAO_SKIP_VERIFY=true
bao status
```

### Unseal After Restart

If the OpenBao VM is restarted, the vault will be sealed. Unseal it:

```bash
bao operator unseal YOUR_UNSEAL_KEY
```

::: danger
Store your unseal key securely. If you lose it and the vault is sealed, your secrets are permanently inaccessible. The Orchestrator stores the unseal key in its database (encrypted), but this is a bootstrap problem — if both are lost, recovery is not possible.
:::

### Rotate the Root Token

```bash
# Generate a new root token
bao token create -policy=root -ttl=0

# Update the token in the Orchestrator settings
# Settings > Secrets Backend > OpenBao Token
```

## TLS Configuration

OpenBao is deployed with TLS enabled using self-signed certificates generated during provisioning. The Orchestrator connects with `OPENBAO_SKIP_VERIFY=true` since the certificates are not signed by a public CA.

For production environments, you can replace the certificates with ones issued by your own PKI or Let's Encrypt:

```bash
# Copy certificates to the OpenBao VM
scp fullchain.pem key.pem deploy@openbao-ip:/opt/openbao/tls/

# Restart the container
ssh deploy@openbao-ip "podman restart openbao"
```

## Troubleshooting

### Connection Refused

- Verify the container is running: `podman ps`
- Check the listener address: `podman logs openbao`
- Ensure firewall allows port 8200

### Permission Denied

- The token may have expired — generate a new one
- Check the policy attached to the token

### Sealed After Crash

OpenBao seals itself on restart as a security measure. Use the unseal key to restore access.

## Next Steps

- [Traefik Reverse Proxy](/guide/traefik) — Route traffic to services
- [Authentication](/guide/authentication) — Keycloak integration
- [Hardening](/guide/hardening) — Security best practices
