# Network Security

This page covers the network architecture, isolation strategy, and firewall configuration for the Homelab Orchestrator.

## Network Topology

```
┌─────────────────────────────────────────────────────────┐
│                     Internet                            │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│              Cloudflare Edge                            │
│  DNS + TLS + Access Policies + WAF + DDoS Protection   │
└────────────────────────┬────────────────────────────────┘
                         │ (encrypted tunnel, outbound only)
                         ▼
┌─────────────────────────────────────────────────────────┐
│  vmbr0 — LAN Bridge (192.168.1.0/24)                   │
│                                                         │
│  ┌──────────────────┐                                   │
│  │  Proxmox Host    │                                   │
│  │  192.168.1.156   │                                   │
│  └────────┬─────────┘                                   │
│           │ NAT                                         │
│           ▼                                             │
│  ┌─────────────────────────────────────────────────┐    │
│  │  vmbr1 — Isolated Bridge (192.168.100.0/24)     │    │
│  │                                                  │    │
│  │  Traefik + cloudflared  .... 192.168.100.120    │    │
│  │  OpenBao               .... 192.168.100.110    │    │
│  │  Keycloak              .... 192.168.100.150    │    │
│  │  Prometheus            .... 192.168.100.160    │    │
│  │  APEX DB               .... 192.168.100.130    │    │
│  │  APEX Web              .... 192.168.100.140    │    │
│  │                                                  │    │
│  └──────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

## Isolation Strategy

### Principle: No Direct LAN Access

Services run on `vmbr1`, an isolated bridge that is **not routable** from your LAN. This means:

- Devices on your LAN (192.168.1.0/24) cannot directly reach service VMs
- Service VMs cannot directly reach your LAN devices
- The only path from the internet to services is through Cloudflare Tunnel to Traefik
- The only path from the LAN to services is through the Proxmox host (SSH) or Traefik

### Why Isolation Matters

Even if a service VM is compromised:

- The attacker cannot pivot to your LAN devices
- The attacker cannot reach other services except through defined routes
- Network-level attacks (ARP spoofing, DHCP hijacking) are contained

## Firewall Rules

### Proxmox Host Firewall

Enable the Proxmox firewall and configure rules:

```bash
# /etc/pve/firewall/cluster.fw
[OPTIONS]
enable: 1
policy_in: DROP
policy_out: ACCEPT

[RULES]
# Allow SSH from LAN
IN ACCEPT -source 192.168.1.0/24 -p tcp -dport 22
# Allow Proxmox Web UI from LAN
IN ACCEPT -source 192.168.1.0/24 -p tcp -dport 8006
# Allow established connections
IN ACCEPT -match conntrack --ctstate RELATED,ESTABLISHED
# Drop everything else
IN DROP
```

### VM-Level Firewall

For each service VM, configure minimal inbound rules:

**Traefik VM:**
```
IN ACCEPT -p tcp -dport 80    # HTTP
IN ACCEPT -p tcp -dport 443   # HTTPS
IN ACCEPT -p tcp -dport 8080  # Dashboard (restrict to Orchestrator IP)
```

**OpenBao VM:**
```
IN ACCEPT -source 192.168.100.0/24 -p tcp -dport 8200  # API (internal only)
```

**Keycloak VM:**
```
IN ACCEPT -source 192.168.100.0/24 -p tcp -dport 8080  # HTTP (via Traefik)
```

::: tip
The Orchestrator can manage Proxmox firewall rules automatically when deploying services. You only need to set up the host-level rules manually.
:::

## Cloudflare as a Security Layer

Cloudflare provides multiple security layers before traffic reaches your network:

| Layer | Protection |
|-------|-----------|
| **DNS** | Proxied records hide your real IP |
| **WAF** | Web Application Firewall blocks common attacks |
| **DDoS** | Automatic DDoS mitigation |
| **Access** | Zero Trust authentication at the edge |
| **Tunnel** | No inbound ports required |

### Zero Trust Architecture

With Cloudflare Tunnels, the security model inverts:

- **Traditional**: Open ports, filter inbound traffic
- **Zero Trust**: No open ports, all connections are outbound

The `cloudflared` daemon initiates an outbound connection to Cloudflare. No inbound firewall rules are needed on your router.

## Inter-Service Communication

Services on `vmbr1` communicate directly using their static IPs:

| From | To | Protocol | Purpose |
|------|----|----------|---------|
| Orchestrator | Proxmox API | HTTPS/8006 | VM management |
| Orchestrator | OpenBao | HTTPS/8200 | Secret management |
| Orchestrator | All VMs | SSH/22 | Provisioning |
| Traefik | All services | HTTP | Reverse proxy |
| cloudflared | Traefik | HTTP/80 | Tunnel ingress |
| Keycloak | PostgreSQL | TCP/5432 | Database |
| Prometheus | All services | HTTP | Metrics scraping |

## DNS Security

### Internal DNS

Services reference each other by IP address on the isolated network. No internal DNS server is needed for `vmbr1`.

### External DNS

All external DNS is managed through Cloudflare:

- Records are proxied (orange cloud) to hide origin IPs
- DNSSEC is enabled at the zone level
- CAA records restrict certificate issuance

## Monitoring Network Security

The monitoring system includes network-relevant checks:

- **TCP probes** — Verify services are listening on expected ports
- **TLS certificate expiry** — Alert before certificates expire
- **Cloudflare tunnel status** — Detect disconnections
- **Failed SSH attempts** — Monitor auth.log for brute force

## Next Steps

- [Proxmox Setup](/guide/proxmox) — Configure host networking
- [Cloudflare Integration](/guide/cloudflare) — Set up tunnels and Access
- [Hardening](/guide/hardening) — Security checklist
