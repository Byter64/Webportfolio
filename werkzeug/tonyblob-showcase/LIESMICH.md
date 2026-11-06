# Tony Blob Showcase

Rendert Kamerafahrten aus dem Tony-Blob-Build als Bildfolgen (1920×1080, 30 fps), ohne HUD.
Das Original in `TonyBlob_Build` bleibt unverändert. Gearbeitet wird immer in einer Kopie.

## Wie es funktioniert

Unity lädt alle Assemblies aus `IGUGameJam2023_Data/ScriptingAssemblies.json` und ruft die Methoden aus
`RuntimeInitializeOnLoads.json` auf. `build.ps1` kompiliert `ShowcaseDirector.dll` mit dem .NET-Framework-`csc`
gegen die DLLs des Spiels und trägt sie in beide Dateien ein. Ohne `-showcase-mode` verhält sich das Spiel normal.

## Ablauf

```powershell
Copy-Item -Recurse ..\..\TonyBlob_Build\Build <Arbeitsordner>\Build
.\build.ps1 -Build <Arbeitsordner>\Build
<Arbeitsordner>\Build\IGUGameJam2023.exe -screen-fullscreen 0 -screen-width 960 -screen-height 540 `
  -showcase-mode shoot -showcase-out <Ausgabeordner> [-showcase-shots title,orbit,chase,slowmo,plan,cannon]
```

`-showcase-mode probe` schreibt stattdessen Szenenaufbau und Klassen nach `probe.txt`.
Hinweis: In der Sandbox von Claude Code hängt Unity beim Start, der Aufruf braucht eine normale Shell.

## Einstellungen (Shoot.cs)

| Shot | Inhalt |
|---|---|
| `01_title` | Fahrt auf das Titel-Logo |
| `02_orbit` | Vogelperspektive im Käfig mit Tilt-Shift-Unschärfe, Tony hüpft eine gescriptete Route |
| `03_chase` | Verfolgerkamera auf derselben Route |
| `04_slowmo` | Zeitlupe vor dem Logo |
| `05_plan` | Senkrecht von oben |
| `06_cannon` | Echte Spielphysik: Kanone → Kanone quer durch den Raum, mit kurzem Schweif |

Danach Videos mit ffmpeg aus den JPG-Folgen bauen (Ergebnisse in `media/tonyblob/`).
