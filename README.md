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

### Abbrechen in Bearbeitungsfenstern

Jedes Bearbeitungsfenster hat **Cancel** und **Done**, auch „Edit item“ bei Listen (Galerie, Textabschnitte, Links, Beitragsfelder …). **Cancel** stellt den Eintrag so wieder her, wie er beim Öffnen war; **Done**, Escape und ein Klick daneben übernehmen die Änderungen. Keystatic bringt das bei „Edit item“ nicht mit: `scripts/patch-keystatic.mjs` ergänzt es nach `npm install` und bei jedem Start des Editors automatisch.

### Live-Vorschau beim Speichern

Hast du die Website (z. B. eine Projektseite) in einem zweiten Fenster oder auf einem zweiten Bildschirm offen, lädt sie sich nach jedem Speichern in Keystatic (**Save** bzw. Strg+S) nach etwa einer Viertelsekunde von selbst neu und bleibt an derselben Scrollposition. Das gilt nur für den Bearbeitungsserver (`02_Bearbeiten.cmd`), nicht für die fertige Website.

### Rückgängig und Wiederholen

Jede gespeicherte Änderung im Editor wird festgehalten: Texte, Einstellungen, neue und gelöschte Projekte, Medien und hochgeladene Dateien (alles in `content/` und `public/assets`). Mit **Strg+Z** machst du die letzte gespeicherte Änderung rückgängig, mit **Strg+Y** (oder Strg+Umschalt+Z) stellst du sie wieder her. Dasselbe geht über die Leiste unten rechts, die auch zeigt, was zuletzt geändert wurde. Nach dem Schritt lädt der Editor die Seite neu.

- Steht der Cursor in einem Textfeld, machen Strg+Z/Strg+Y wie gewohnt nur das Tippen in diesem Feld rückgängig.
- Hat das offene Formular ungespeicherte Änderungen („Unsaved“), wird der Verlauf nicht angefasst. Erst speichern oder verwerfen.
- Speicherst du nach einem Rückgängig etwas Neues, entfallen die Wiederholen-Schritte, wie in anderen Programmen.
- Der Verlauf (bis zu 300 Schritte) liegt in `.astro/editor-history` und bleibt auch nach einem Neustart des Editors erhalten. Änderungen, die ohne laufenden Editor gemacht wurden, werden beim nächsten Start als eigener Schritt aufgenommen.

## Projekte und Medien

Unter **Projektübersicht** Projekte anhand des Coverbilds auswählen oder neu anlegen. **Kennungen** gibt niemand ein: Der Editor bildet sie beim Anlegen aus dem Titel (Projektname, Name des Mediums, Überschrift eines Textabschnitts, Name eines Erfolgs), z. B. „Don't Candy Crush!“ → `dont-candy-crush`. Ist sie schon vergeben, kommt `-2` dazu. Danach bleibt sie fest, auch wenn du den Titel änderst, weil Webadresse, Ordner und Verweise daran hängen. „Reihenfolge“ sortiert aufsteigend: kleinere Zahlen erscheinen zuerst, bei Gleichstand nach Kennung. „Versteckt“ entfernt das Projekt aus Regal, Belegen und XP; beide Direktlinks bleiben erreichbar und erhalten `noindex`. Löschen entfernt auch die Seiten. Ausblenden ist kein Zugriffsschutz. Ein Projekt-Achievement wird nur bei Bedarf aktiviert; sein Zeichen kann ein einzelnes Symbol oder Emoji sein.

Unter **Medienübersicht** erkennst du Bilder und Videos anhand ihrer Vorschaubilder. Die Übersicht lässt sich nach Name oder Alternativtext durchsuchen; ein Klick öffnet das Medium zum Bearbeiten. Über „Neues Medium hinzufügen“ legst du Bilder, Videos oder PDFs an.

**Ein Medium enthält genau eine Datei.** Klicke auf „Datei auswählen“ und wähle die Datei von deinem Computer. Bei bestehenden Medien bleibt die gespeicherte Datei vorausgewählt; „Datei ersetzen“ tauscht sie beim Speichern aus. Der Typ wird automatisch an der Dateiendung erkannt: JPG/JPEG, PNG, WebP, GIF, AVIF oder SVG sind Bilder, MP4 und WebM sind Videos, PDF ist ein Dokument. Den Typ musst du nicht selbst einstellen. Ein anderes Videoformat ist ein eigenes Medium.

**Wo die Dateien liegen:** Beim Speichern kopiert der Editor die Datei ins Projekt, nach `public/assets/media/<Kennung>/file/`. Webseite und Editor benutzen nur diese Kopie; das Original auf deinem Computer kannst du danach verschieben oder löschen. Damit die Datei auch auf GitHub landet, muss sie wie jede Änderung committet werden. Dateien über 95 MB nimmt der Editor nicht an, weil GitHub sie ablehnen würde.

Bilder werden direkt angezeigt, Videos erhalten einen Player und PDFs einen Link zum Öffnen. Der Name hilft beim Wiederfinden und lässt sich jederzeit ändern; die Kennung steht klein darüber und bleibt gleich. Über die **?-Symbole** lassen sich Erklärungen per Maus, Tastatur oder Tippen öffnen. Beschreibungen erklären den Inhalt für Menschen, die Bilder nicht sehen können; „Pixelgrafik“ ist nur für bewusst pixelige Bilder gedacht.

Im Projekt zeigen Cover, Hero und Galerie nach der Auswahl ebenfalls eine Vorschau. Mit „Medium auswählen“ öffnest du direkt am Feld die Medienauswahl mit Suche und Vorschau; eine zusätzliche Namensliste gibt es nicht. Ein Medium kann mehrfach referenziert werden. Dateien nicht löschen, solange sie verwendet werden. Dateien in `public/` sind öffentlich; unbenutzte Dateien werden nicht automatisch gelöscht.

Abschnitte lassen sich im Editor sortieren. Die **Galerie** ist eine Mehrfachauswahl: Ein Klick nimmt ein Medium auf, ein zweiter nimmt es heraus; die Zahl in der Ecke zeigt den Platz, die Reihenfolge ist die Klickreihenfolge. Bildunterschriften stehen darunter zum Aufklappen. Auf der Projektseite liegen die Medien als eingeklebte Fotos in einem Fotobuch, höchstens vier pro Seite; ab neun gibt es weitere Seiten zum Umblättern; ein Klick zeigt sie groß, dort blättert man mit Pfeiltasten, Mausrad, Wischen oder den Knöpfen. Specs sind optional. Primäre Projektlinks werden ausdrücklich markiert.

## Weitere Inhalte

Unter **Einstellungen → Fernsehsender** stehen die Videos, die der Fernseher auf den Projektseiten zeigt, wenn man auf der Fernbedienung den Sender wechselt. Sender 1 zeigt immer das Hero-Bild des jeweiligen Projekts; für jeden weiteren Eintrag wird eine eindeutige Sendernummer von 2 bis 10 vergeben. Freie Nummern zeigen „Kein Signal“. Jeder Sender hat ein Video aus der Medienübersicht, einen Sendernamen für die Vorlesefunktion und eine hinterlegte Quelle/Lizenz. Auf dem Fernsehbild wird kein Videoname eingeblendet. Nur Videos verwenden, die veröffentlicht werden dürfen (z. B. gemeinfrei).

Im **Projektformular** lassen sich unter **Kanal 2** und **Kanal 3** jeweils optional eigene Bilder oder Videos aus der Medienübersicht auswählen. „Medium auswählen“ öffnet die Vorschau und Suche. Sie ersetzen nur auf dieser Projektseite die jeweiligen Standardsender; ein eigenes Video startet beim Umschalten immer von vorn, während Standardsender mitten im „laufenden Programm“ einsteigen. **Kanal 1** ist immer das Hero und immer ein **Bild**; es wird im Feld **„Kanal 1 (Hero, immer ein Bild)“** gewählt. Videos zum Projekt gehören auf Kanal 2 oder 3. Auf der Fernbedienung sind Taste 1 und die Tasten dieser Kanäle in der Akzentfarbe des Projekts hervorgehoben, damit man sie von den übrigen Sendern unterscheidet. Leere Felder lassen die Standardansicht bestehen; andere Projekte bleiben unverändert. Neue Medien zuerst in der Medienübersicht anlegen. Bilder haben keinen Ton, Videos auf Kanal 2 und 3 werden erst beim Einschalten des Senders geladen.

Die Tonspuren der Fernsehsender sind auf etwa −16 LUFS mit Spitzen unter −1,5 dBTP abgestimmt. Neue Sendervideos sollten auf dieselbe Lautheit gebracht werden.

Unter **About & Contact** stehen die Keystatic-Seiten **Profil und Kontakt** für gemeinsame Angaben, Porträt, Social-Links und PDF sowie **Skills und Stärken** für Skillgruppen und Perks. **Seitentexte und Oberfläche** enthält die Überschriften und Beschreibungen der Startseite, der About-&-Contact-Seite und weiterer Ansichten. **Rechtliches** ist eine eigene Einstellungsseite. Musik wird wie jedes andere Projekt in der **Projektübersicht** bearbeitet.

Das Projektformular hat drei Reiter in der Reihenfolge der Webseite: **Projektkarte** für Titel, Cover, Stichwörter, Kurzinfos und Sichtbarkeit; **Fernseher & Fernbedienung** für Hero, Sender, Projektangaben, „Mein Beitrag“ und Links; **Projekttext & Galerie** für Textabschnitte, Specs, Credits und Bilder. Die Projektkennung steht immer über den Reitern. Ein Reiterwechsel verwirft keine ungespeicherten Eingaben.

Im Projektformular stehen **Kurzinfos** für die kurze Einordnung des Projekts. **Stichwörter** werden direkt in zwei Textfelder geschrieben, ein Stichwort pro Zeile für Englisch und Deutsch. Sie beschriften das Spielmodul neben dem Cover, erscheinen in seiner Vorschau und stehen über dem Titel der Projektseite. Die Kurzinfos stehen dort in den Projektangaben. **Technologien** werden unabhängig davon auf der Projektseite angezeigt. **Mein Beitrag** sind bis zu vier Felder mit je einer kurzen Überschrift und einem Satz dazu, was du selbst am Projekt gemacht hast; sie stehen als Notiz im Stil eines Spielhandbuchs neben dem Fernseher. **Deine Rolle** (optional, z. B. „Game Designer“) klebt als Aufkleber oben rechts auf dieser Notiz. Angezeigt werden genau die eingetragenen Felder; ohne Felder entfällt die Notiz. **Links** sind die Tasten der Fernbedienung: Sie hat immer vier Linktasten, damit sie auf jeder Projektseite gleich groß ist. Die ersten vier Links erscheinen dort, ungenutzte Tasten bleiben leer. Weitere Links stehen unter „Weitere Links“ neben dem Projekttext (die Prüfung weist darauf hin). Lange Beschriftungen werden gekürzt und erscheinen beim Darüberfahren ganz.

**Cover und Hero:** Das **Coverbild** (Reiter Projektkarte) ist das Bild auf dem Spielmodul, das **Hero** (Feld „Kanal 1 (Hero, immer ein Bild)“ im Reiter Fernseher & Fernbedienung) das, was der Fernseher auf der Projektseite zeigt. Bei einem **neuen** Projekt wird das allererste gewählte Coverbild auch als Hero eingetragen, solange dort noch nichts gewählt ist; spätere Änderungen am Cover lassen das Hero in Ruhe.

**Pflichtangaben:** Ein Projekt braucht einen **Projektnamen** (daraus entsteht seine Adresse), eine **englische Zusammenfassung**, ein **Coverbild** und ein **Hero**-Bild. Fehlt etwas, speichert der Editor nicht und zeigt über den Reitern eine Liste der fehlenden Felder mit ihrem Reiter; ein Klick darauf springt zum Feld, die Reiter zeigen die Zahl ihrer Fehler.

**Credits** schreibst du als Markdown ins Textfeld, für kleine Teams nach Personen, für große nach Rollen:

```
Yannik Stamm:              Programmierung:
- Programmierung           - Yannik Stamm
- Musik                    - Miklas Neely
```

Die Zeile mit Doppelpunkt wird zur kleinen Überschrift, die Liste darunter zu Schildchen. Eingerückte Listen funktionieren auch; Zeilen ohne Liste bleiben einzelne Zeilen. **Fett**, *kursiv* und Links sind möglich.

**Bilder und Videos im Projekttext:** Im Textfeld eines Textabschnitts fügst du über das **+**-Menü der Werkzeugleiste den Baustein **„Bild oder Video“** ein. Darin wählst du ein Medium aus der Medienübersicht, schreibst optional eine Bildunterschrift und wählst die **Anordnung**: *breit über den Text*, *rechts* oder *links neben dem Text* (der Text fließt dann daran vorbei). Bilder sehen aus wie eingeklebte Fotos mit einem Klebestreifen in der Akzentfarbe des Projekts; neben dem Text werden sie beim Darüberfahren größer, ohne Text zu verdecken, Videos laufen stumm in Schleife. Auf dem Handy stehen alle Bilder breit. Der Alternativtext kommt aus dem Medium, englischer und deutscher Text können unterschiedliche Bilder haben.

Englisch ist die Ausgangssprache; leeres Deutsch verwendet Englisch. Längere Texte liegen als Markdoc, Metadaten als YAML vor. Forschung unter `content/research/` ist keine veröffentlichte Datenquelle. Rechtliche Platzhalter und das gekennzeichnete KI-Porträt müssen vor einer Veröffentlichung geprüft beziehungsweise ersetzt werden.

## Technik und Prüfung

- `npm run check`: Astro-Typprüfung und Inhaltsvalidierung.
- `npm test`: Sprachfallback, Sortierung, Seitenzustände und Fortschrittsmigration.
- `npm run build`: Prüfung, statischer Build und lokale Linkkontrolle.
- `npm run dev`: Astro und ausschließlich lokal Keystatic/React.
- `node tests/editor-media.mjs`: Vorschauen und visuelle Medienauswahl im laufenden lokalen Editor prüfen; Teständerungen werden anschließend zurückgesetzt.
- `node tests/editor-media-form.mjs`: Ein-Datei-Formular, automatische Dateitypen und Hilfetexte im laufenden Editor prüfen; das eigens angelegte Testmedium wird wieder entfernt.

Der Keystatic Reader verwendet dasselbe Schema wie der Editor. Keine synchronisierten Zweitdateien und keine zusätzliche Astro-Collection. Der Produktionsbuild enthält keine Editor-Routen und benötigt keinen Node-Server. Telemetrie ist für die Projektbefehle deaktiviert.

Im Hauptmenü folgen auf Projekte die Platzhalterseite „Portfolio World“ (`/portfolio-world.html` und `/de/portfolio-world.html`) und „About & Contact“/„Über mich & Kontakt“. Titel und Hinweistexte der neuen Seite sind unter **Seitentexte und Oberfläche** in Keystatic bearbeitbar. Ob die spätere 3D-Welt mit WebGL, Godot oder einem DS-Emulator entsteht, ist noch offen. Musik ist ein reguläres Projekt mit eigenem Spielmodul und den Seiten `/projects/music.html` und `/de/projects/music.html`. Der frühere Startseitenanker `#music` entfällt.

Profil, Skills und Kontakt stehen gemeinsam auf `/stats.html` beziehungsweise `/de/stats.html`. Die bestehenden Seitenadressen bleiben erhalten; alte Startseitenlinks mit `#stats` oder `#contact` leiten mit JavaScript zur passenden Stelle weiter. Die übrigen Seiten- und Medien-URLs bleiben erhalten. Browserfortschritt wird aus `ys-progress-v1` nach `ys-progress-v2` übernommen. Ausgeblendete/entfernte Projekte zählen nicht; ihre Besuchshistorie bleibt für ein späteres Wiedereinblenden erhalten. Fortschritt ist an Browser und Origin gebunden und wird bei einem Domainwechsel nicht automatisch übertragen.

Browserprüfung: Den Bearbeitungsserver mit Strg+C beenden und nach dem Build mit `npm run preview` die Ausgabe auf Port 8080 starten. Dann in einem zweiten Fenster `npm run test:browser` ausführen. Unter Windows wird vorhandenes Google Chrome verwendet; bei Bedarf den ausführbaren Browserpfad über `CHROME_PATH` setzen. Aufnahmen landen im ignorierten Ordner `test-results/`.
