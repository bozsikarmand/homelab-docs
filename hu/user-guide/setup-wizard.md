# Beállítási varázsló

A beállítási varázsló végigvezet a Homelab Orchestrator kezdeti konfigurációján. Automatikusan megjelenik az első indításkor, és be kell fejezni a platform használata előtt.

## Varázsló lépések

A varázsló öt lépésből áll. Minden lépés ellenőrzi a bevitt adatokat, mielőtt továbblépnél.

### 1. lépés: Üdvözlés

A platform rövid bemutatása és a konfigurálandó elemek áttekintése. Kattints a **Kezdés** gombra az induláshoz.

### 2. lépés: Provider konfiguráció

Az Orchestrator összekapcsolása a Proxmox hypervisorral.

| Mező | Leírás | Példa |
|------|--------|-------|
| API URL | Proxmox API végpont | `https://192.168.1.156:8006` |
| Node név | Proxmox node azonosító | `pve` |
| Token ID | API token `user@realm!token` formátumban | `terraform@pve!terraform-token` |
| Token Secret | API token értéke | `xxxxxxxx-xxxx-...` |

Kattints a **Kapcsolat tesztelése** gombra az ellenőrzéshez. A varázsló ellenőrzi:

- Az API végpont elérhető
- A token érvényes
- A node létezik
- Tárolóhelyek elérhetők

::: warning
Ha a kapcsolati teszt sikertelen, ellenőrizd a Proxmox beállításaidat. Lásd a [Proxmox beállítás](/guide/proxmox) oldalt a részletekért.
:::

### 3. lépés: Rendszergazda fiók

A platform adminisztrátori fiókjának létrehozása.

| Mező | Leírás | Ellenőrzés |
|------|--------|------------|
| Felhasználónév | Admin felhasználónév | 3-32 karakter |
| Email | Admin email cím | Érvényes email formátum |
| Jelszó | Admin jelszó | Min. 12 karakter, HIBP ellenőrzés |
| Jelszó megerősítése | Jelszó megerősítés | Egyeznie kell |

::: tip
A jelszó ellenőrzésre kerül a Have I Been Pwned adatbázissal. Ha a jelszavad ismert adatszivárgásban szerepelt, másik jelszót kell választanod.
:::

### 4. lépés: Cloudflare (opcionális)

Cloudflare integráció konfigurálása a külső hozzáféréshez. Ez a lépés kihagyható és később a Beállításokban konfigurálható.

| Mező | Leírás |
|------|--------|
| API Token | Cloudflare API token DNS és Tunnel jogosultságokkal |
| Zone ID | A domained zóna azonosítója a Cloudflare vezérlőpultból |
| Account ID | A Cloudflare fiók azonosítód |
| Domain | A domain neved (pl. `your-domain.com`) |

### 5. lépés: Alapszolgáltatások

Válaszd ki, mely alapszolgáltatásokat telepítse automatikusan a beállítás után.

| Szolgáltatás | Leírás | Ajánlott |
|-------------|--------|----------|
| OpenBao | Titkos kulcsok kezelő backend | Igen |
| Traefik | Fordított proxy Cloudflare tunnellel | Igen (CF használata esetén) |

::: warning
Az alapszolgáltatások azonnal telepítésre kerülnek a varázsló befejezése után. Győződj meg róla, hogy a Proxmox gazdagépen elegendő erőforrás áll rendelkezésre (legalább 2 GB RAM és 40 GB lemez szolgáltatásonként).
:::

## A varázsló után

A varázsló befejezése után:

1. Átirányítás a **Vezérlőpultra**
2. Az alapszolgáltatások telepítése a háttérben megkezdődik
3. A telepítés folyamata a **Feladatok** szekcióban követhető
4. A szolgáltatások futása után további szolgáltatások telepíthetők a **Piactérről**

## A varázsló újrafuttatása

A varázsló csak egyszer fut le. A varázsló során konfigurált beállítások módosításához:

- **Provider** — Beállítások > Provider
- **Cloudflare** — Beállítások > Cloudflare
- **Hálózat** — Beállítások > Hálózat
- **Hitelesítés** — Beállítások > Hitelesítés

## Következő lépések

- [Piactér](/hu/user-guide/marketplace) — További szolgáltatások telepítése
