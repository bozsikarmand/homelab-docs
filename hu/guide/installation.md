# Telepítés

Ez az útmutató bemutatja a Homelab Orchestrator beüzemelését az alapoktól, beleértve az előfeltételeket, a kezdeti konfigurációt és a platform futtatását.

## Előfeltételek

### Hardver követelmények

| Komponens | Minimum | Ajánlott |
|-----------|---------|----------|
| CPU | 4 mag | 8+ mag |
| RAM | 8 GB | 16+ GB |
| Tárhely | 100 GB | 500+ GB (SSD) |
| Hálózat | 1 GbE | 1 GbE+ |

### Szoftver követelmények

- **Proxmox VE 8.x** — Hypervisor (lásd [Proxmox beállítás](/guide/proxmox))
- **Docker** és **Docker Compose** v2 — A platform futtatásához
- **Git** — A repository klónozásához

## Gyors indítás Docker Compose-zal

### 1. Repository klónozása

```bash
git clone https://github.com/bozsikarmand/homelab-orchestrator.git
cd homelab-orchestrator
```

### 2. Környezet konfigurálása

```bash
cp .env.example .env
```

Szerkeszd a `.env` fájlt a konfigurációddal. Lásd [Konfiguráció](/hu/guide/configuration) az összes elérhető változóért.

Minimálisan állítsd be:

```bash
# Adatbázis
DATABASE_URL=postgresql://homelab:biztonsagos-jelszo@postgres:5432/homelab

# Redis
REDIS_URL=redis://redis:6379

# Biztonság
JWT_SECRET=generalj-egy-random-64-karakter-stringet
ENCRYPTION_KEY=generalj-egy-random-32-bajt-hex-stringet
```

::: tip Titkok generálása
```bash
# JWT titok
openssl rand -base64 48

# Titkosítási kulcs (32 bájt hex)
openssl rand -hex 32
```
:::

### 3. Platform indítása

```bash
docker compose up -d
```

Ez négy konténert indít:

- `postgres` — Adatbázis (5432-es port)
- `redis` — Job várólista (6379-es port)
- `api` — API szerver (4000-es port)
- `web` — Webes felület (3000-as port)

### 4. Ellenőrzés

```bash
# Ellenőrizd, hogy minden konténer egészséges
docker compose ps

# API naplók megtekintése
docker compose logs api -f
```

Nyisd meg a `http://localhost:3000` címet a böngészőben. A beállítási varázslónak kell megjelennie.

## Áttelepítés dedikált VM-be

Éles használathoz futtasd az Orchestratort egy VM-ben a Proxmox gazdagépen, nem közvetlenül a gazdagép operációs rendszerén.

### A migrate-to-vm.sh használata

A repository tartalmaz egy automatizált migrációs szkriptet:

```bash
./scripts/migrate-to-vm.sh
```

A szkript:

1. Létrehoz egy Oracle Linux 9 VM-et a Proxmox-on
2. Cloud-init-et konfigurál az SSH kulcsoddal
3. Telepíti a Dockert és a Docker Compose-t a VM-ben
4. Átmásolja a projekt fájlokat a VM-be
5. Elindítja a platformot

::: warning
A migrációs szkript SSH hozzáférést igényel a Proxmox gazdagéphez. Győződj meg róla, hogy az SSH kulcsod konfigurálva van:
```bash
ssh-copy-id root@proxmox-gazdagep
```
:::

::: danger Lemezméret
Az Oracle Linux 9 cloud image-ekhez legalább **40 GB** lemezterület szükséges. 20 GB-os lemezzel a csomagtelepítések csendben meghiúsulnak.
:::

## Fejlesztői telepítés

Helyi fejlesztéshez Docker nélkül:

```bash
# Node.js telepítése nvm-mel
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
source ~/.nvm/nvm.sh
nvm install 20

# pnpm telepítése
npm install -g pnpm@9

# Csomagok telepítése
pnpm install

# Adatbázis beállítása
docker compose up postgres redis -d
pnpm --filter @homelab/api prisma migrate deploy

# Fejlesztői szerverek indítása
pnpm dev
```

## Következő lépések

- [Konfiguráció](/hu/guide/configuration) — Környezeti változók beállítása
- [Beállítási varázsló](/hu/user-guide/setup-wizard) — Az első indítás lépései
