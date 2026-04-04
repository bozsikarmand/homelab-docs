# Konfiguráció

A Homelab Orchestrator konfigurálása környezeti változókon keresztül történik, amelyeket a `.env` fájlban definiálunk.

## Alapbeállítások

| Változó | Leírás | Alapértelmezett | Kötelező |
|---------|--------|-----------------|----------|
| `NODE_ENV` | Környezeti mód | `development` | Nem |
| `PORT` | API szerver port | `4000` | Nem |
| `CORS_ORIGIN` | Engedélyezett CORS origin-ek | `http://localhost:3000` | Igen |

::: tip
Éles környezetben Traefik-kel állítsd a `CORS_ORIGIN`-t a domainedre:
```bash
CORS_ORIGIN=https://orchestrator.your-domain.com
```
:::

## Adatbázis

| Változó | Leírás | Példa |
|---------|--------|-------|
| `DATABASE_URL` | PostgreSQL kapcsolati string | `postgresql://user:pass@localhost:5432/homelab` |

## Redis

| Változó | Leírás | Példa |
|---------|--------|-------|
| `REDIS_URL` | Redis kapcsolati string | `redis://localhost:6379` |

## Biztonság

| Változó | Leírás | Megjegyzés |
|---------|--------|------------|
| `JWT_SECRET` | JWT token aláíró kulcs | Min. 32 karakter |
| `ENCRYPTION_KEY` | AES-256 kulcs mentések és titkok titkosításához | 32 bájtos hex string |
| `BCRYPT_ROUNDS` | Jelszó hashelési körök | Alapértelmezett: `12` |

::: danger
Soha ne commitold a `.env` fájlt a verziókezelőbe. A repository `.env.example` sablont tartalmaz.
:::

## Proxmox

| Változó | Leírás | Példa |
|---------|--------|-------|
| `PVE_HOST` | Proxmox API URL | `https://192.168.1.156:8006` |
| `PVE_NODE` | Proxmox node név | `tir` |
| `PVE_TOKEN_ID` | API token ID | `terraform@pve!terraform-token` |
| `PVE_TOKEN_SECRET` | API token secret | `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` |
| `PVE_SSH_HOST` | SSH host provisionáláshoz | `192.168.1.156` |
| `PVE_SSH_USER` | SSH felhasználó | `root` |
| `PVE_SSH_KEY_PATH` | SSH privát kulcs útvonala | `~/.ssh/terraform-deploy` |

## Hálózat

| Változó | Leírás | Alapértelmezett |
|---------|--------|-----------------|
| `VM_BRIDGE` | Proxmox bridge a VM-ekhez | `vmbr1` |
| `VM_GATEWAY` | VM hálózat gateway | `192.168.100.1` |
| `VM_SUBNET` | VM alhálózat CIDR | `192.168.100.0/24` |
| `VM_DNS` | DNS szerverek | `1.1.1.1,8.8.8.8` |

## Traefik

| Változó | Leírás | Példa |
|---------|--------|-------|
| `TRAEFIK_DOMAIN` | Elsődleges domain Traefik routinghoz | `your-domain.com` |
| `TRAEFIK_API_URL` | Traefik HTTP provider URL | `http://192.168.100.120:8080` |

## Cloudflare

| Változó | Leírás | Megjegyzés |
|---------|--------|------------|
| `CF_API_TOKEN` | Cloudflare API token | Zone:DNS:Edit, Account:Tunnel:Edit jogosultságok |
| `CF_ZONE_ID` | DNS zóna azonosító | Cloudflare vezérlőpultból |
| `CF_ACCOUNT_ID` | Fiók azonosító | Cloudflare vezérlőpultból |

## OpenBao

| Változó | Leírás | Példa |
|---------|--------|-------|
| `OPENBAO_ADDR` | OpenBao szerver URL | `https://192.168.100.110:8200` |
| `OPENBAO_TOKEN` | Root vagy admin token | Titkok kezeléséhez |

## Keycloak

| Változó | Leírás | Példa |
|---------|--------|-------|
| `KEYCLOAK_URL` | Keycloak alap URL | `https://keycloak.your-domain.com` |
| `KEYCLOAK_REALM` | OIDC realm név | `homelab` |
| `KEYCLOAK_CLIENT_ID` | OIDC kliens azonosító | `orchestrator` |
| `KEYCLOAK_CLIENT_SECRET` | OIDC kliens secret | Keycloak admin konzolból |

## Mentés tárolás

| Változó | Leírás | Példa |
|---------|--------|-------|
| `BACKUP_LOCAL_PATH` | Helyi mentés könyvtár | `/var/backups/homelab` |
| `S3_ENDPOINT` | S3-kompatibilis végpont | `https://s3.us-west-000.backblazeb2.com` |
| `S3_BUCKET` | Bucket név | `homelab-backups` |
| `S3_ACCESS_KEY` | S3 hozzáférési kulcs | |
| `S3_SECRET_KEY` | S3 titkos kulcs | |

## Példa .env fájl

```bash
# Alap
NODE_ENV=production
PORT=4000
CORS_ORIGIN=https://orchestrator.your-domain.com

# Adatbázis
DATABASE_URL=postgresql://homelab:biztonsagos-jelszo@postgres:5432/homelab

# Redis
REDIS_URL=redis://redis:6379

# Biztonság
JWT_SECRET=64-karakteres-random-string
ENCRYPTION_KEY=32-bajt-hex-string

# Proxmox
PVE_HOST=https://192.168.1.156:8006
PVE_NODE=pve
PVE_TOKEN_ID=terraform@pve!terraform-token
PVE_TOKEN_SECRET=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# Hálózat
VM_BRIDGE=vmbr1
VM_GATEWAY=192.168.100.1

# Domain
TRAEFIK_DOMAIN=your-domain.com
```

## Következő lépések

- [Beállítási varázsló](/hu/user-guide/setup-wizard) — Első indítás lépései
- [Piactér](/hu/user-guide/marketplace) — Szolgáltatások telepítése
