# Piactér

A Piactér az a hely, ahol a homelab-hoz szolgáltatásokat böngészhetsz és telepíthetsz. Előre konfigurált szolgáltatások katalógusát kínálja, amelyeket néhány kattintással telepíthetsz.

## Katalógus böngészése

A piactér szolgáltatás kártyákat jelenít meg rácsszerű elrendezésben. Minden kártya tartalmazza:

- **Szolgáltatás ikon** és név
- **Rövid leírás** a szolgáltatás funkciójáról
- **Kategória** címke (Infrastruktúra, Monitoring, Adatbázis, Alkalmazás, Játékszerver)
- **Állapot** — Elérhető, Telepítve, vagy Hamarosan

Használd a kategória szűrőt és a keresősávot a szolgáltatások megtalálásához.

## Elérhető szolgáltatások

### Infrastruktúra

| Szolgáltatás | Leírás |
|-------------|--------|
| **OpenBao** | Titkos kulcsok kezelése — tárolás, rotálás és kezelés |
| **Traefik** | Fordított proxy automatikus TLS-sel és Cloudflare tunnellel |
| **Keycloak** | Identitás- és hozzáférés-kezelés SSO-val és MFA-val |

### Monitoring

| Szolgáltatás | Leírás |
|-------------|--------|
| **Prometheus** | Metrika gyűjtés és riasztás |

### Adatbázis

| Szolgáltatás | Leírás |
|-------------|--------|
| **Oracle APEX** | Low-code alkalmazásfejlesztési platform |

### Játékszerverek

| Szolgáltatás | Leírás |
|-------------|--------|
| **Minecraft** | Java vagy Bedrock kiadás szerver |
| **Valheim** | Dedikált Valheim szerver |

## Szolgáltatás telepítése

### 1. lépés: Szolgáltatás kiválasztása

Kattints egy szolgáltatás kártyára a telepítési párbeszédablak megnyitásához.

### 2. lépés: Alap konfiguráció

| Mező | Leírás | Alapértelmezett |
|------|--------|-----------------|
| **Megjelenítési név** | Barátságos név a szolgáltatásnak | Szolgáltatás neve |
| **IP cím** | Statikus IP a VM hálózaton | Következő elérhető az alhálózatban |

### 3. lépés: Erőforrás kiosztás

| Mező | Leírás | Alapértelmezett |
|------|--------|-----------------|
| **CPU magok** | Virtuális CPU-k száma | 2 |
| **Memória (MB)** | RAM kiosztás | 2048 |
| **Lemez (GB)** | Tárhely méret | 40 |
| **Tárolóhely** | Proxmox storage pool | `local-lvm` |

::: warning
Az Oracle Linux 9 cloud image-ekhez legalább **40 GB** lemezterület szükséges. Ennél kisebb terület telepítési hibákat okoz.
:::

### 4. lépés: Speciális beállítások

Minden szolgáltatásnak saját speciális konfigurációs lehetőségei vannak:

**OpenBao:**
- TLS tanúsítvány beállítások
- Tárolási backend típusa

**Keycloak:**
- Admin felhasználónév és jelszó
- Adatbázis típusa
- Realm név

**Játékszerverek:**
- Szerver név
- Maximum játékosok
- Világ seed
- Játék-specifikus beállítások

### 5. lépés: Áttekintés és telepítés

Tekintsd át a teljes konfigurációs összefoglalót és kattints a **Telepítés** gombra. A szolgáltatás bekerül a telepítési sorba.

## Telepítési folyamat

A Telepítés gomb megnyomása után:

1. Feladat létrehozása és sorba állítása
2. Átirányítás a szolgáltatás részletes oldalára
3. Valós idejű naplók közvetítése, miközben a Terraform kiépíti a VM-et
4. Az állapot **Telepítés alatt**-ról **Futó**-ra változik, ha kész

::: tip
Az első telepítés a környezetedben tovább tart, mert a cloud image sablont le kell tölteni. A további telepítések a gyorsítótárazott sablont használják.
:::

## Szolgáltatás függőségek

Egyes szolgáltatásoknak függőségei vannak más szolgáltatásoktól:

| Szolgáltatás | Függ |
|-------------|------|
| Traefik (tunnellel) | Cloudflare konfiguráció |
| Keycloak | Adatbázis (automatikusan kiépített) |
| APEX | Adatbázis (automatikusan kiépített) |

A piactér függőségi figyelmeztetéseket jelenít meg, és megakadályozza a telepítést, ha az előfeltételek nem teljesülnek.

## Következő lépések

- [Beállítási varázsló](/hu/user-guide/setup-wizard) — Kezdeti konfiguráció
- [Bevezetés](/hu/guide/) — Vissza az áttekintéshez
