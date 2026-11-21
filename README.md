# Portfolio bearbeiten

Voraussetzung: Node.js ab 22.23.4 mit npm. Alle Befehle im Repository-Ordner ausführen.

## Einmalig einrichten

**`01_Einrichten.cmd` brauchst du nur beim ersten Mal**, nachdem du das Repository von GitHub heruntergeladen oder geklont hast. Danach erneut nur, wenn sich die Paketabhängigkeiten ändern. Alternativ im Repository-Ordner `npm ci` ausführen.

Vor einer erneuten Einrichtung alle laufenden Editor-, Vorschau- und Build-Fenster dieses Projekts mit Strg+C beenden.

## Inhalte bearbeiten

Für normale Inhaltsänderungen die Einrichtung überspringen:

1. **`02_Bearbeiten.cmd`** starten, Inhalte im Browser ändern und speichern. Der Editor öffnet sich unter http://127.0.0.1:8080/keystatic. Die Website unter http://127.0.0.1:8080/ beziehungsweise `/de/` kannst du in einem zweiten Tab ansehen und nach Änderungen neu laden.
2. Den Bearbeitungsserver im zugehörigen Befehlsfenster mit **Strg+C** beenden.
3. **`03_Bauen.cmd`** starten, um die Inhalte zu prüfen und die fertige Website im Ordner `site/` zu erzeugen.
4. Optional **`04_Vorschau.cmd`** starten, um diesen Build anzusehen. Auch die Vorschau beendest du im Befehlsfenster mit Strg+C.

**Veröffentlicht wird anschließend der Inhalt des Ordners `site/`.** Das Speichern im Editor allein veröffentlicht noch nichts. Git-Commits und Veröffentlichung erfolgen separat.

## Projekte und Medien

Unter **Projekte** neue Einträge anlegen. Die Projekt-ID ist dauerhaft und unabhängig vom sichtbaren Namen. Bestehende IDs nicht neu erzeugen. Die Position sortiert aufsteigend (10, 20, 30 …), bei Gleichstand nach ID. „Öffentlich auflisten“ ausschalten entfernt das Projekt aus Regal, Belegen, Highlight und XP; beide Direktlinks bleiben erreichbar und erhalten `noindex`. Löschen entfernt auch die Seiten. Ausblenden ist kein Zugriffsschutz.

Im Bereich **Medien** Bilder, Videos oder PDFs anlegen. Für Bestandsdateien „Vorhandene Datei“ wählen; neue Dateien hochladen. Dann im Projekt Cover, Hero und Galerie auswählen. Videos benötigen MP4 und ein Poster; WebM ist optional. Ein Medium kann mehrfach referenziert werden. Dateien nicht löschen, solange sie verwendet werden. Dateien in `public/` sind öffentlich; unbenutzte Dateien werden nicht automatisch gelöscht.

Abschnitte und Galerieeinträge lassen sich im Editor sortieren. Abschnitt-IDs stabil halten, da ihre Markdoc-Dateien daran hängen. Pro Projekt darf höchstens ein Abschnitt als Highlight-Text markiert sein. Das Highlight-Projekt selbst unter **Website** auswählen. Specs und Highlight-Bild sind optional. Primäre Projektlinks werden ausdrücklich markiert.

## Weitere Inhalte

**Website** enthält Profil, Kontakt, Social-Links, Porträt, PDF, SEO und Highlight. **Startseite und Oberfläche** enthält Startseitentexte und Beschriftungen. **Skills**, **Musik** und **Rechtliches** sind eigene Einstellungsseiten. Gemeinsam verwendete Identitäts- und Kontaktangaben stammen aus Website.

Englisch ist die Ausgangssprache; leeres Deutsch verwendet Englisch. Längere Texte liegen als Markdoc, Metadaten als YAML vor. Forschung unter `content/research/` ist keine veröffentlichte Datenquelle. Rechtliche Platzhalter und das gekennzeichnete KI-Porträt müssen vor einer Veröffentlichung geprüft beziehungsweise ersetzt werden.

## Technik und Prüfung

- `npm run check`: Astro-Typprüfung und Inhaltsvalidierung.
- `npm test`: Sprachfallback, Sortierung, Seitenzustände und Fortschrittsmigration.
- `npm run build`: Prüfung, statischer Build und lokale Linkkontrolle.
- `npm run dev`: Astro und ausschließlich lokal Keystatic/React.

Der Keystatic Reader verwendet dasselbe Schema wie der Editor. Keine synchronisierten Zweitdateien und keine zusätzliche Astro-Collection. Der Produktionsbuild enthält keine Editor-Routen und benötigt keinen Node-Server. Telemetrie ist für die Projektbefehle deaktiviert.

Bestehende Seiten- und Medien-URLs bleiben erhalten. Browserfortschritt wird aus `ys-progress-v1` nach `ys-progress-v2` übernommen. Ausgeblendete/entfernte Projekte zählen nicht; ihre Besuchshistorie bleibt für ein späteres Wiedereinblenden erhalten. Fortschritt ist an Browser und Origin gebunden und wird bei einem Domainwechsel nicht automatisch übertragen.

Browserprüfung: Den Bearbeitungsserver mit Strg+C beenden und nach dem Build mit `npm run preview` die Ausgabe auf Port 8080 starten. Dann in einem zweiten Fenster `npm run test:browser` ausführen. Unter Windows wird vorhandenes Google Chrome verwendet; bei Bedarf den ausführbaren Browserpfad über `CHROME_PATH` setzen. Aufnahmen landen im ignorierten Ordner `test-results/`.
