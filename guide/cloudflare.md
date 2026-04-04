# Cloudflare Integration

The Homelab Orchestrator integrates with Cloudflare for DNS management, tunnel-based ingress, and Zero Trust Access policies. This allows secure external access to your services without exposing any ports on your router.

## Overview

The integration provides three capabilities:

1. **DNS Management** — Automatically create and update DNS records for deployed services
2. **Cloudflare Tunnel** — Route external traffic through an encrypted tunnel to Traefik
3. **Cloudflare Access** — Protect services with Zero Trust authentication policies

## Create an API Token

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) > **My Profile** > **API Tokens**
2. Click **Create Token**
3. Use **Custom Token** with these permissions:

| Permission | Access Level | Scope |
|-----------|-------------|-------|
| Zone > DNS | Edit | Specific zone (your domain) |
| Account > Cloudflare Tunnel | Edit | Your account |
| Account > Access: Apps and Policies | Edit | Your account |

4. Click **Continue to summary** > **Create Token**
5. Copy the token value immediately — it will not be shown again

::: warning
Do not use a Global API Key. Always create a scoped API token with the minimum required permissions.
:::

## Find Your Zone and Account IDs

1. Go to the Cloudflare Dashboard
2. Select your domain
3. Scroll down on the **Overview** page
4. On the right sidebar, find:
   - **Zone ID** — Under the API section
   - **Account ID** — Under the API section

## Tunnel Setup

Cloudflare Tunnels create an outbound-only connection from your network to Cloudflare's edge, eliminating the need to open inbound ports.

### How It Works

```
User (Internet)
      │
      ▼
Cloudflare Edge (DNS + Access)
      │
      ▼ (encrypted tunnel)
cloudflared (runs on Traefik VM)
      │
      ▼
Traefik (reverse proxy)
      │
      ▼
Backend services (vmbr1 network)
```

### Automatic Tunnel Creation

When you deploy Traefik through the Orchestrator, a Cloudflare Tunnel is automatically created and configured. The `cloudflared` daemon is installed on the Traefik VM as a systemd service.

::: tip
The Orchestrator creates a systemd unit for `cloudflared` manually rather than using `cloudflared service install`, which can hang in non-interactive environments.
:::

### Manual Tunnel Configuration

If you need to create a tunnel manually:

```bash
# Install cloudflared
curl -fSL -o cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x cloudflared
sudo mv cloudflared /usr/local/bin/

# Authenticate (interactive)
cloudflared tunnel login

# Create tunnel
cloudflared tunnel create homelab

# Configure tunnel
cat > ~/.cloudflared/config.yml << 'EOF'
tunnel: YOUR_TUNNEL_ID
credentials-file: /root/.cloudflared/YOUR_TUNNEL_ID.json

ingress:
  - hostname: "*.your-domain.com"
    service: http://traefik-ip:80
  - service: http_status:404
EOF

# Route DNS
cloudflared tunnel route dns homelab "*.your-domain.com"
```

## DNS Configuration

The Orchestrator automatically manages DNS records when services are deployed:

- **CNAME records** are created pointing to the tunnel hostname
- Records are updated when services are redeployed
- Records are removed when services are destroyed

### Example DNS Layout

| Record | Type | Value |
|--------|------|-------|
| `orchestrator.your-domain.com` | CNAME | `tunnel-id.cfargotunnel.com` |
| `openbao.your-domain.com` | CNAME | `tunnel-id.cfargotunnel.com` |
| `keycloak.your-domain.com` | CNAME | `tunnel-id.cfargotunnel.com` |

## Cloudflare Access

Cloudflare Access adds an authentication layer in front of your services at the Cloudflare edge.

### Service Auth Tokens

For API-to-API communication (e.g., the Orchestrator calling service endpoints), configure Service Auth tokens:

1. Go to **Zero Trust** > **Access** > **Service Auth**
2. Click **Create Service Token**
3. Name it (e.g., `orchestrator-api`)
4. Copy the **Client ID** and **Client Secret**
5. Add them to your `.env`:
   ```bash
   CF_ACCESS_CLIENT_ID=your-client-id.access
   CF_ACCESS_CLIENT_SECRET=your-client-secret
   ```

### Access Policies

Create Access policies to protect your applications:

1. Go to **Zero Trust** > **Access** > **Applications**
2. Add a **Self-hosted** application
3. Configure:
   - **Application domain**: `orchestrator.your-domain.com`
   - **Session duration**: 24 hours
4. Add a policy:
   - **Allow** — Emails ending in `@your-domain.com`
   - Or use one-time PIN, GitHub SSO, etc.

::: tip
You can combine Cloudflare Access with Keycloak OIDC for defense in depth — Cloudflare Access protects the edge, while Keycloak handles application-level authentication.
:::

## Troubleshooting

### Tunnel Not Connecting

Check the cloudflared service status:

```bash
ssh deploy@traefik-ip
sudo systemctl status cloudflared
sudo journalctl -u cloudflared -f
```

### DNS Records Not Resolving

- Verify the tunnel is connected in the Cloudflare Dashboard
- Check that CNAME records point to `tunnel-id.cfargotunnel.com`
- DNS propagation can take up to 5 minutes

### 403 Forbidden with Access

- Ensure Service Auth headers are being sent:
  ```
  CF-Access-Client-Id: your-client-id
  CF-Access-Client-Secret: your-client-secret
  ```
- Verify the Access policy allows your authentication method

## Next Steps

- [Traefik Reverse Proxy](/guide/traefik) — Configure HTTP routing
- [Network Security](/guide/network-security) — Understand the security model
- [Authentication](/guide/authentication) — Set up Keycloak OIDC
