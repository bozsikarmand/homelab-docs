# Traefik Reverse Proxy

[Traefik](https://traefik.io/) is the reverse proxy and ingress controller used by the Homelab Orchestrator. It routes HTTP/HTTPS traffic to backend services and integrates with Cloudflare Tunnels for external access.

## Role in the Architecture

```
Internet ──▶ Cloudflare Tunnel ──▶ cloudflared ──▶ Traefik ──▶ Services
```

Traefik serves as the single entry point for all HTTP traffic to your homelab services. It handles:

- **HTTP Routing** — Route requests to the correct backend based on hostname
- **TLS Termination** — Terminate HTTPS at the proxy level
- **Middleware** — Rate limiting, headers, redirects
- **Service Discovery** — Automatically detect new services via the HTTP provider

## Automatic Deployment

Deploying Traefik through the Orchestrator provisions:

1. An OL9 VM on the isolated network
2. Traefik v3 installed as a systemd service
3. `cloudflared` configured as a systemd service
4. HTTP provider configured to receive dynamic configuration from the Orchestrator API

### Default Configuration

| Setting | Value |
|---------|-------|
| Traefik version | v3 (latest stable) |
| Entrypoints | `web` (80), `websecure` (443) |
| Providers | HTTP (dynamic config from API) |
| Dashboard | Enabled on port 8080 (internal only) |
| cloudflared | Tunnels all `*.your-domain.com` traffic |

## How Dynamic Routing Works

The Orchestrator uses Traefik's [HTTP provider](https://doc.traefik.io/traefik/providers/http/) to push routing configuration dynamically. When a service is deployed:

1. The Orchestrator generates a Traefik router/service configuration
2. The configuration is served at an API endpoint
3. Traefik polls this endpoint and applies the routing rules

This means no manual Traefik configuration is needed when deploying services through the marketplace.

### Example Dynamic Configuration

When you deploy Keycloak at `keycloak.your-domain.com`:

```yaml
http:
  routers:
    keycloak:
      rule: "Host(`keycloak.your-domain.com`)"
      service: keycloak
      entryPoints:
        - websecure
      tls: {}

  services:
    keycloak:
      loadBalancer:
        servers:
          - url: "http://192.168.100.150:8080"
```

## TLS Configuration

### With Cloudflare Tunnel

When using Cloudflare Tunnels, TLS is handled at two levels:

1. **Client to Cloudflare** — Cloudflare's edge terminates the public TLS connection
2. **Cloudflare to Traefik** — The tunnel provides encrypted transport

Traefik itself can serve traffic over HTTP internally since the tunnel encrypts the transit.

### Without Cloudflare

If you are not using Cloudflare, configure Traefik with Let's Encrypt:

```yaml
# Static configuration
certificatesResolvers:
  letsencrypt:
    acme:
      email: your-email@your-domain.com
      storage: /etc/traefik/acme.json
      httpChallenge:
        entryPoint: web
```

## cloudflared Integration

The `cloudflared` daemon runs alongside Traefik on the same VM. It creates an outbound connection to Cloudflare's edge network and routes incoming traffic to Traefik.

::: tip
The Orchestrator creates a manual systemd unit for `cloudflared` instead of using `cloudflared service install`, which hangs in non-interactive provisioning environments.
:::

### systemd Unit

```ini
[Unit]
Description=cloudflared tunnel
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=/usr/local/bin/cloudflared tunnel --config /etc/cloudflared/config.yml run
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

## Monitoring Traefik

Access the Traefik dashboard for debugging:

```bash
# SSH tunnel to the Traefik VM
ssh -L 8080:localhost:8080 deploy@traefik-ip

# Open http://localhost:8080/dashboard/ in your browser
```

The dashboard shows:

- Active routers and their rules
- Backend service health
- Middleware chain
- TLS certificate status

## Troubleshooting

### 404 Not Found

- Verify the service's router rule matches the hostname
- Check that Traefik can reach the backend service IP
- Inspect the Traefik dashboard for routing errors

### 502 Bad Gateway

- The backend service is not running or not listening on the expected port
- SSH into the service VM and check the service status

### Tunnel Errors

- Check `cloudflared` logs: `journalctl -u cloudflared -f`
- Verify the tunnel is connected in the Cloudflare dashboard
- Ensure the tunnel config points to the correct Traefik address

### Services Not Appearing

- Verify the HTTP provider URL is correct in Traefik's static config
- Check that the Orchestrator API is reachable from the Traefik VM
- Review Traefik logs: `journalctl -u traefik -f`

## Next Steps

- [Cloudflare Integration](/guide/cloudflare) — Configure tunnels and DNS
- [Network Security](/guide/network-security) — Firewall and isolation
- [Authentication](/guide/authentication) — Protect services with Keycloak
