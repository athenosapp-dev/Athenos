# ATHENOS

Aplikacja webowa do planowania i świadomości sytuacyjnej (React + TypeScript + Vite + Tailwind CSS).

## Uruchomienie

Wymagany Node.js 22.12 lub nowszy.

```bash
npm install
npm run dev
```

## Status

- [x] Faza 1: szkielet, ciemny motyw, zegar UTC (Zulu), nawigacja do 4 modułów
- [x] Faza 2: interaktywna mapa taktyczna
- [x] Faza 3: rysowanie, pomiary, okręgi zasięgu
- [x] Faza 4: planowanie operacji (OPORD, fazy, zadania, eksport)
- [x] Faza 5: raporty SITREP / SALUTE / MEDEVAC
- [x] Faza 6: baza wiedzy, karty i samouczek
- [x] Faza 7: wsparcie (MEDEVAC, QRF, zaopatrzenie; bez CFF i CAS)
- [x] Faza 8: kalkulator okopów z trawersami (bez stanowisk ogniowych)
- [x] Faza 11: tryb red-light, starzenie danych, alerty stref zakazanych
- [x] Faza 12: odtwarzanie, eksport GeoJSON/KML/CoT, backup (bez grafu powiązań)
- [x] Faza 13: karta rannego, tablica medyka, ekwipunek
- [x] Faza 14: logistyka, pogoda i astronomia
- [x] Faza 15 (częściowo): ewidencja pól minowych, UXO i przejść (bez kalkulatora CBRN)
- [x] Faza 16 (częściowo): sieci radiowe, zakłócenia, korytarze dronów i ROZ (bez sektorów ognia)
- [x] Faza 18 (częściowo): synchronizacja zespołu paczkami różnicowymi
- [x] Faza 24: prognoza zużycia zapasów (Monte Carlo)
- [x] Faza 26: MIST, punkty CCP/HLZ i przekazanie do MEDEVAC
- [x] Testy obliczeń (`npm test`) i szyfrowanie backupu (AES-GCM)

## Build produkcyjny

```bash
npm run build
npm run preview
```

## Struktura

- `src/views` – mapa i jej panele
- `src/map` – współrzędne, symbole, geometria
- `src/features` – moduły (operacje, raporty, wsparcie, okopy, wiedza, odtwarzanie, dane, żołnierze)
- `src/utils` – eksport, import i backup

Dane są przechowywane lokalnie w przeglądarce (`localStorage`), bez szyfrowania.
