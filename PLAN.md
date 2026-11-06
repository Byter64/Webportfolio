# Portfolio-Website Yannik Stamm – Plan und Stand

Games-Portfolio für Yannik Stamm (Technical Game Designer, M.Sc. in Kopenhagen). Zielgruppe: Studios, die ihn
einstellen könnten. Kein Mersi-Studio-Kundenprojekt. Sprache EN + DE, Gamification dezent.

Konzept „Cartridge Shelf“: Die Seite ist wie ein Konsolen-Menü aufgebaut (Anlehnung an seine FPGA-Konsole wueHans).
Projekte sind Cartridges, Skills sind Charakter-Werte mit Belegen, Erkunden gibt XP, dazu kleine Achievements.

Design-Vorschau: https://claude.ai/artifact/7HtRjnSENYYk2DiszcptgB (Quelle: `design/styleguide.html`)

## Stand

| # | Schritt | Stand |
|---|---|---|
| 1 | Design-Vorschau: Farben, 2 Schriftpaare, Cartridge-Regal, Skill-Werte, Achievements, EN/DE | erledigt, **Entscheidung offen** |
| 2 | Tony Blob: Showcase-Aufnahmen (Mod) + Review EN/DE | erledigt, Review muss Yannik gegenlesen |
| 3 | Inhalte als Daten (`content/projects.json` EN/DE mit Reviews, Recherche in `content/research/`) | Projekte erledigt, `skills.json` offen |
| 4 | Bilder/Videos web-tauglich (wueHans-Fotos, Poster, Screenshots der übrigen Spiele) | Tony Blob erledigt, Rest offen |
| 5 | Website bauen und veröffentlichen | offen, Technik und Hosting noch festlegen |

## Entscheidungen

- Schrift: **Paar A „Konsole“** (Chakra Petch / IBM Plex Sans / Press Start 2P, Code in JetBrains Mono) – entschieden 2026-11-06
- Farben: **Palette „Console Night“** – entschieden 2026-11-06
- Technik/Hosting: erstmal nur lokal bauen, später evtl. Netlify
- Domain: offen
- Porträt: KI-Entwurf als Platzhalter (Prompt in `content/portrait-prompt.md`), später echtes Foto

## Von Yannik zu klären

- Skill-Level (aktuell Vorschläge aus den Jahresangaben der PDF)
- Porträtfoto, CV als PDF, Kontaktmail öffentlich ja/nein
- wueHans: Freigabe der Fotos
- Weitere Projekte aufnehmen? Code-Explorinator (Unity-Tool, UML via Roslyn), Lighthouse-Demos, Cloudland
- Zustimmung zum KI-Porträt als Platzhalter

## Geklärt (2026-11-07)

- „Cityplan Masters“ = „Traffic Manager“ = „Settlementplan Master“ (ein Spiel), Titel auf der Seite: Cityplan Masters
- Phoebus Cartell und Cityplan Masters: 2026
- Crocodile Invasion: kein Versus-Modus, nur Koop
- wueHans-Jam-Spiele: nur Cow Shooter ist von Yannik
- Teamkollegen werden namentlich genannt
- Die neue Seite ersetzt sein bestehendes WebPortfolio (byter64.github.io/WebPortfolio)
- wueHans-Auflösung: 400×240 (Wiki falsch)
- Screenshots/GIFs zu Batective Mitzi, Crocodile Invasion, Hungry Hungry Ant, Phoebus Cartell, Cityplan Masters

## Ordner

- `content/` Texte (Tony-Blob-Review)
- `media/tonyblob/` Showreel, Loops, Standbilder (Showcase-Aufnahmen, auf der Seite so kennzeichnen)
- `werkzeug/tonyblob-showcase/` Mod zum Rendern der Aufnahmen
- `design/` Design-Vorschau
- nicht im Repo: `TonyBlob_Build/`, `WueHans/` (Rohmaterial)
