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
| 3 | Inhalte als Daten (`content/projects.*.json`, `skills.json`) | offen |
| 4 | Bilder/Videos web-tauglich (wueHans-Fotos, Poster, Screenshots der übrigen Spiele) | Tony Blob erledigt, Rest offen |
| 5 | Website bauen und veröffentlichen | offen, Technik und Hosting noch festlegen |

## Entscheidungen offen

- Schriftpaar A „Konsole“ (Chakra Petch / IBM Plex Sans / Press Start 2P) oder B „Studio“ (Bricolage Grotesque / Figtree / Silkscreen)
- Palette „Console Night“ so übernehmen?
- Technik und Hosting der Website (da kein Kundenprojekt: frei wählbar, z. B. statisch mit Astro oder reines HTML)
- Domain

## Von Yannik zu klären

- Skill-Level (aktuell Vorschläge aus den Jahresangaben der PDF)
- Porträtfoto, CV als PDF, Kontaktmail öffentlich ja/nein
- Tony Blob: Teamgröße (PDF verstümmelt: „Time size: 2“), Aufgabenteilung, Soundtrack komplett von ihm?
- wueHans: Auflösung (Wiki nennt 200×400), Freigabe der Fotos
- Screenshots/GIFs zu Batective Mitzi, Crocodile Invasion, Hungry Hungry Ant, Phoebus Cartell, Cityplan Masters

## Ordner

- `content/` Texte (Tony-Blob-Review)
- `media/tonyblob/` Showreel, Loops, Standbilder (Showcase-Aufnahmen, auf der Seite so kennzeichnen)
- `werkzeug/tonyblob-showcase/` Mod zum Rendern der Aufnahmen
- `design/` Design-Vorschau
- nicht im Repo: `TonyBlob_Build/`, `WueHans/` (Rohmaterial)
