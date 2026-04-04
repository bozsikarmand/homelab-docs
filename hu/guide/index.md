# Bevezetés

A **Homelab Orchestrator** egy saját hosztolású infrastruktúra-kezelő platform, amely egy Proxmox szervert teljes értékű homelab környezetté alakít. Webes felületet biztosít virtuális gépek telepítéséhez, szolgáltatások kezeléséhez, állapotfigyeléshez és mentésekhez — mindezt infrastruktúra-mint-kód elvek alapján.

## Milyen problémát old meg?

A homelab kezelése általában SSH-zást, ad-hoc szkripteket, kézi konfigurációt és sok fejben tartott információt igényel. Az Orchestrator mindezt kiváltja:

- **Deklaratív infrastruktúra** — Minden VM és szolgáltatás Terraform/OpenTofu-ban definiált, így a telepítések reprodukálhatók és auditálhatók.
- **Központi kezelés** — Egyetlen vezérlőpult az összes szolgáltatáshoz, valós idejű állapottal, naplókkal és hitelesítő adatokkal.
- **Automatizált biztonság** — TLS tanúsítványok, titkos kulcsok kezelése, tűzfalszabályok és Cloudflare Access házirendek automatikusan konfigurálva.
- **Ütemezett műveletek** — Mentések, állapotfigyelés és riasztások konfigurálható ütemezéssel, kézi beavatkozás nélkül.

## Főbb funkciók

### VM kezelés
Oracle Linux 9 virtuális gépek létrehozása Proxmox-on cloud-init-tel, automatikus lemezméretezéssel, hálózati konfigurációval és SSH kulcs injektálással.

### Szolgáltatás piactér
Szolgáltatások telepítése beépített katalógusból:

- **OpenBao** — Titkos kulcsok kezelése (Vault-kompatibilis)
- **Traefik** — Fordított proxy automatikus TLS-sel
- **Keycloak** — Identitás- és hozzáférés-kezelés
- **Prometheus** — Metrikák és monitoring
- **Oracle APEX** — Low-code alkalmazásfejlesztési platform
- **Játékszerverek** — Minecraft, Valheim és mások

### Monitoring és riasztások
60 másodperces állapotfigyelési intervallumok HTTP és TCP próbákkal, Proxmox erőforrás-statisztikákkal, várólista-mélység figyeléssel, mentés-frissesség ellenőrzéssel és TLS tanúsítvány lejárat követéssel.

### Mentési rendszer
Automatizált mentések PostgreSQL dump-okhoz, Terraform állapotfájlokhoz, OpenBao pillanatképekhez és VM pillanatképekhez. Minden mentés AES-256-CBC titkosított SHA-256 ellenőrző összegekkel.

### Cloudflare integráció
Automatikus Cloudflare Tunnel létrehozás, DNS rekordkezelés és Zero Trust Access házirendek. Szolgáltatások biztonságos elérhetővé tétele portok megnyitása nélkül.

### Többnyelvűség
Teljes i18n támogatás angol és magyar fordításokkal a felhasználói felületen.

## Technológiai verem

| Réteg | Technológia |
|-------|------------|
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | Express v5, TypeScript, Prisma ORM |
| Adatbázis | PostgreSQL |
| Várólista | BullMQ + Redis |
| Infrastruktúra | OpenTofu/Terraform, Proxmox VE |
| Titkok | OpenBao (HashiCorp Vault fork) |
| Proxy | Traefik v3 |
| Hitelesítés | JWT (bootstrap) + Keycloak OIDC |
| Build | pnpm, Turborepo |
| Konténer | Docker, Docker Compose |

## Következő lépések

- [Architektúra](/hu/guide/architecture) — A rendszer felépítése
- [Telepítés](/hu/guide/installation) — A platform beüzemelése
- [Konfiguráció](/hu/guide/configuration) — Környezeti változók beállítása
