# Portfolio-Website Yannik Stamm – Plan und Stand

Games-Portfolio für Yannik Stamm (Technical Game Designer, M.Sc. in Kopenhagen). Zielgruppe: Studios, die ihn
einstellen könnten. Kein Mersi-Studio-Kundenprojekt. Sprache EN + DE, Gamification dezent.

Konzept „Cartridge Shelf“: Die Seite ist wie ein Konsolen-Menü aufgebaut (Anlehnung an seine FPGA-Konsole wueHans).
Projekte sind Cartridges, Skills sind Charakter-Werte mit Belegen, Erkunden gibt XP, dazu kleine Achievements.

## Lokal bauen und ansehen

```bash
node site-src/build.mjs                       # baut ./site (EN unter /, DE unter /de/)
cd site && python -m http.server 8137         # dann http://127.0.0.1:8137
```

Bilder neu erzeugen (nur nötig, wenn sich Rohmaterial ändert; braucht Pillow und die gitignorierten Rohordner):
`python site-src/prepare_media.py`

Für Netlify später: Build-Befehl `node site-src/build.mjs`, Publish-Ordner `site`.

## Stand (2026-11-07)

| # | Schritt | Stand |
|---|---|---|
| 1 | Design: Schriftpaar A, Palette Console Night | erledigt |
| 2 | Tony Blob: Showcase-Aufnahmen (Mod) + Review EN/DE | erledigt |
| 3 | Inhalte: `content/projects.json`, `content/skills.json` (EN/DE) | erledigt |
| 4 | Medien: alle 7 Projekte mit Bildern, Tony Blob mit Showreel | erledigt |
| 5 | Website lokal gebaut: Startseite, 7 Projektseiten, Impressum/Datenschutz, je EN + DE | erledigt |
| 6 | Veröffentlichen (Netlify, Domain) | später |

## Vor dem Veröffentlichen

- Impressum: Anschrift fehlt (Platzhalter in `site-src/build.mjs`, Funktion `legalPage`). Ob und welche Angaben nötig
  sind, bitte selbst klären – keine Rechtsberatung.
- Datenschutz-Text beschreibt nur, was die Seite technisch tut. Hosting-Angaben ergänzen, sobald das Hosting feststeht.
- Skill-Level sind Vorschläge (`content/skills.json`). Yannik kann sie direkt dort anpassen.
- Echtes Porträt nachreichen (Vorgabe in `content/portrait-prompt.md`), dann `portrait.webp` ersetzen und den
  Hinweis „KI-generierter Platzhalter“ in `build.mjs` entfernen.
- Domain festlegen.

## Entscheidungen

- Schrift: **Paar A „Konsole“** (Chakra Petch / IBM Plex Sans / Press Start 2P, Code in JetBrains Mono), lokal gehostet
- Farben: **Palette „Console Night“**, dunkel als Standard, heller Modus über die Systemeinstellung
- Technik: eigener Generator in Node ohne Abhängigkeiten, statische Seiten; Hosting erstmal lokal, später evtl. Netlify
- Porträt: KI-Bild als Platzhalter, von Yannik freigegeben, auf der Seite als KI-Platzhalter gekennzeichnet
- Nicht auf der Seite: Code-Explorinator, Lighthouse-Demos, Cloudland
- wueHans-Fotos: freigegeben

## Geklärt (2026-11-07)

- „Cityplan Masters“ = „Traffic Manager“ = „Settlementplan Master“ (ein Spiel), Titel auf der Seite: Cityplan Masters
- Phoebus Cartell und Cityplan Masters: 2026
- Crocodile Invasion: kein Versus-Modus, nur Koop
- wueHans-Jam-Spiele: nur Cow Shooter ist von Yannik
- Teamkollegen werden namentlich genannt
- Die neue Seite ersetzt sein bestehendes WebPortfolio (byter64.github.io/WebPortfolio)
- wueHans-Auflösung: 400×240 (Wiki falsch)

## Ordner

- `site-src/` Generator (`build.mjs`), `style.css`, `app.js`, optimierte Bilder und Schriften (`public/`)
- `content/` Projekt- und Skill-Daten, Tony-Blob-Review, Recherche, Porträt-Prompt
- `media/tonyblob/` Showreel, Loops, Standbilder (Showcase-Aufnahmen)
- `werkzeug/tonyblob-showcase/` Mod zum Rendern der Tony-Blob-Aufnahmen
- `design/` Design-Vorschau
- nicht im Repo: `site/` (Build), `media/raw/`, `TonyBlob_Build/`, `WueHans/`, Porträt-Rohdateien
