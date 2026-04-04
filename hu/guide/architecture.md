# Architektúra

Ez az oldal bemutatja a Homelab Orchestrator rendszerarchitektúráját, beleértve a monorepo felépítését, az adatfolyamot és a komponensek közötti kapcsolatot.

## Monorepo struktúra

A projekt **pnpm monorepo**-ként van szervezve, **Turborepo** kezelésével:

```
homelab-orchestrator/
├── packages/
│   ├── api/              # Express v5 REST API
│   │   ├── src/
│   │   │   ├── routes/   # API végpontok
│   │   │   ├── jobs/     # BullMQ job kezelők
│   │   │   ├── services/ # Üzleti logika
│   │   │   └── middleware/
│   │   ├── prisma/       # Adatbázis séma és migrációk
│   │   └── Dockerfile
│   ├── web/              # React SPA
│   │   ├── src/
│   │   │   ├── pages/    # Útvonal oldalak
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── i18n/     # Fordítások (en, hu)
│   │   └── Dockerfile
│   └── services/         # Terraform modulok
│       ├── openbao/
│       ├── traefik/
│       ├── keycloak/
│       ├── _shared/      # Megosztott Terraform változók
│       └── versions.json # Központi szoftver verziók
├── homelab-core/         # Megosztott Terraform modulok
├── docker-compose.yml
├── pnpm-workspace.yaml
└── turbo.json
```

## Komponens áttekintés

### API szerver (`@homelab/api`)

Az API szerver az orchesztrációs motor. Feladatai:

- **REST API** — CRUD műveletek szolgáltatásokhoz, providerekhez, mentésekhez és beállításokhoz
- **Job várólista** — BullMQ workerek, amelyek aszinkron módon hajtják végre a Terraform műveleteket
- **Állapotfigyelés** — Periodikus próbák a kezelt szolgáltatások ellen
- **WebSocket** — Valós idejű állapotfrissítések és értesítések

### Web UI (`@homelab/web`)

A React egyoldalas alkalmazás biztosítja:

- **Beállítási varázsló** — Irányított kezdeti konfiguráció
- **Vezérlőpult** — Szerver statisztikák, legutóbbi feladatok, szolgáltatás állapot
- **Piactér** — Szolgáltatások böngészése és telepítése
- **Szolgáltatás kezelés** — Részletek, hitelesítő adatok, naplók, terminál megtekintése
- **Monitoring** — Állapotfigyelés, riasztási szabályok, értesítések
- **Beállítások** — Provider, hálózat, biztonság és megjelenés konfiguráció

### Szolgáltatások (`@homelab/services`)

Minden szolgáltatásnak saját könyvtára van:

- `main.tf` — Terraform erőforrások (VM, cloud-init, provisionerek)
- `variables.tf` — Szolgáltatás-specifikus változók
- `outputs.tf` — Exportált értékek (IP, hitelesítő adatok, URL-ek)
- `cloud-init.yml` — Cloud-init felhasználói adat sablon

## Adatfolyam

### Szolgáltatás telepítési folyamat

```
Felhasználó a "Telepítés"-re kattint
        │
        ▼
  Web UI (React) ──POST──▶ API szerver (Express)
                                │
                                ▼
                          DB rekord létrehozás
                          (állapot: QUEUING)
                                │
                                ▼
                          BullMQ job sorba állítás
                          (állapot: DEPLOYING)
                                │
                                ▼
                          Job Handler végrehajtás:
                          1. Változók generálása
                          2. tofu init
                          3. tofu apply
                                │
                                ▼
                          OpenTofu kiépítés:
                          1. Proxmox VM (cloud-init)
                          2. SSH provisionerek
                          3. Szolgáltatás konfiguráció
                                │
                                ▼
                          DB rekord frissítése
                          (állapot: RUNNING)
                                │
                                ▼
                          WebSocket broadcast
                          ──▶ UI valós időben frissül
```

## Hálózati architektúra

```
Internet
    │
    ▼
Cloudflare (DNS + Access)
    │
    ▼ (Cloudflare Tunnel)
Traefik VM (192.168.100.x)
    │
    ▼ (HTTP routing)
┌─────────────────────────────┐
│   Izolált hálózat (vmbr1)   │
│                             │
│  OpenBao   Keycloak   APEX  │
│  Prometheus   Játékszerverek│
└─────────────────────────────┘
    │
    ▼ (API hívások)
Proxmox Host (vmbr0)
```

A szolgáltatások egy **izolált bridge**-en (`vmbr1`) futnak, amely nem érhető el közvetlenül a LAN-ról.

## Konténer architektúra

Éles környezetben a platform Docker konténerként fut:

| Konténer | Kép | Cél |
|----------|-----|-----|
| `api` | Node.js + OpenTofu + SSH + pg_dump | API szerver és job workerek |
| `web` | Nginx | React SPA kiszolgálás |
| `postgres` | PostgreSQL 16 | Elsődleges adatbázis |
| `redis` | Redis 7 | Job várólista és gyorsítótár |

## Következő lépések

- [Telepítés](/hu/guide/installation) — A platform beüzemelése
- [Konfiguráció](/hu/guide/configuration) — Környezeti változók beállítása
