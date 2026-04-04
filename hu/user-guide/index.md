# Felhasználói kézikönyv

Ez a fejezet a Homelab Orchestrator webes felületének napi használatát ismerteti. Akár új szolgáltatásokat telepítesz, akár az állapotot figyeled, akár mentéseket kezelsz, ez az útmutató végigvezet minden funkción.

## Navigáció

A webes felület oldalsáv navigációval rendelkezik:

| Szekció | Leírás |
|---------|--------|
| **Vezérlőpult** | Szerver statisztikák, legutóbbi feladatok, gyors műveletek |
| **Piactér** | Szolgáltatások böngészése és telepítése a katalógusból |
| **Szolgáltatások** | Telepített szolgáltatások kezelése |
| **Monitoring** | Állapotfigyelés, riasztások és metrikák |
| **Mentések** | Mentési ütemezések és előzmények |
| **Beállítások** | Platform konfiguráció |

## Nyelvváltás

A felhasználói felület több nyelvet támogat. A nyelv megváltoztatásához:

1. Kattints a nyelvválasztóra a felső navigációs sávban
2. Válaszd ki a kívánt nyelvet:
   - **English** (alapértelmezett)
   - **Magyar**

A nyelvi beállítás a böngészőben mentődik és azonnal érvényesül az összes felületi elemen.

## Téma

A felület világos és sötét témát támogat. A témát a **Beállítások > Megjelenés** menüben vagy a navigációs sávban lévő témaváltóval módosíthatod.

## Valós idejű frissítések

A felület WebSocket kapcsolatokat használ a valós idejű frissítésekhez:

- **Szolgáltatás állapot** változások azonnal megjelennek
- **Feladat folyamat** élőben közvetített
- **Állapotfigyelés** eredmények automatikusan frissülnek
- **Értesítések** az oldalsáv csengő ikonjában jelennek meg

Nem szükséges az oldalt frissíteni az állapotváltozások megtekintéséhez.

## Oldalak ebben a fejezetben

- [Beállítási varázsló](/hu/user-guide/setup-wizard) — Kezdeti platform konfiguráció
- [Piactér](/hu/user-guide/marketplace) — Új szolgáltatások telepítése
