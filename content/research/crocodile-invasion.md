# Crocodile Invasion – Recherche

## Quellen
- https://api.github.com/repos/Byter64/GameLab3 (+ `/contents`, `/git/trees/master?recursive=1`)
- raw.githubusercontent.com/Byter64/GameLab3/master/…: `README.md`, `.gitmodules`, `code/CMakeLists.txt`, `builds/game_v0.2/Assets/Defines.txt`, `…/Dungeons/Dungeon_0.txt`, `code/engine/include/ECS/{ComponentArray,EntityManager,SystemManager,Entity}.h`, `code/game/src/Scenes/{01_TitleScreen,02_Game}.cpp`, `code/game/src/Systems/{Dungeon,KindredSpirit,Cuball,Duke,Assi,PlayerController,EnemyBehaviour}System.cpp`
- https://byter64.itch.io/crocodile-invasion → **HTTP 403**, nicht gelesen. Nur Suchmaschinen-Zusammenfassung (WebSearch).

## Fakten Spiel
- itch (nur Such-Snippet): Windows-Download, Action, lokal 2 Spieler, Xbox-/PlayStation-Controller, zwei Krokodile plündern einen 5 Level tiefen Dungeon, Ziel: möglichst viel Geld, Session ca. 30 min, Warnung zu Problemen unter Windows 11, Modding über den `Assets`-Ordner.
- Steuerung (Code): Linker Stick/D-Pad bewegen, A oder B schießen, Start/Back Pause. Tastatur (nur P1): WASD + Leertaste, Enter startet. Spieler 2 nur mit zweitem Gamepad.
- 5 Dungeons `Dungeon_0`–`Dungeon_4`; danach Szene GameWin. Alle Spieler tot → GameLost. Szenen: TitleScreen, Game, GameWin, GameLost.
- Gegner (Defines.txt + Systems):
  - **Hubertus** (100 P.): läuft, idlet, schießt in Zufallsintervallen.
  - **KindredSpirit** (300 P.): Paar, zweiter Geist gespiegelt (Position ×−1). Schaden nur, wenn beide innerhalb von 2 s getroffen werden.
  - **Assi** (400 P.): Treffer von vorn dreht/betäubt ihn nur; 4 s verwundbar von Seite/Rücken. Läuft direkt auf sichtbare Spieler zu.
  - **Cuball** (600 P.): Würfel kippt Feld für Feld und schießt in alle Nachbarrichtungen; zerstört → wird zur rollenden Kugel.
  - **Duke**: teleportiert, schießt, beschwört je nach Resthealth Hubertus/KindredSpirit/Assi/Cuball (Boss, vermutet).
- Getötete Gegner droppen Juwelen (Modell nach Wert). Punkte sinken mit Lebensdauer des Gegners (`Enemy_ScoreDecrease`, min. 1).
- Score: je Spieler eigener Score + Gesamtsumme in der HUD ("Both"). Highscore-Liste mit Teamnamen.
- Friendly Fire: Mitspieler-Kugeln betäuben nur, kein Schaden. Spieler: 1 HP, 3 s Stun, 5 s Respawn, max. 2 Kugeln gleichzeitig.

## Fakten Technik
- C++17, CMake ≥ 3.26 (Projektname `GL3Blockkurs`), Lizenz GPL-3.0. Repo erstellt 05.03.2024, letzter Push 23.06.2024.
- Libraries: GLFW, GLM, TinyGLTF (Submodule), glad, glText, a-star, StackWalker (Crash-Handler), stb_image (`stbi_load`).
- ECS (`Engine`): `Entity` = struct mit `uint32_t id`, `MAX_ENTITIES = 10000`, `Signature = std::bitset<MAX_COMPONENTS>`. `ComponentArray<T>`: festes `std::array<T, MAX_ENTITIES>`, dicht gepackt, Swap-Remove beim Entfernen, zwei `unordered_map`s Entity↔Index. `EntityManager`: Entity-Pool in `std::deque`, „Purgatory“-Set für verzögertes Löschen. `SystemManager`: Systeme per `typeid(T).name()`, mehrere Signaturen pro System.
- Engine-Module: InputSystem (InputAction, Button/Vec2, Gamepad), SceneManager, TimeManager, FileSystem, CrashHandler; Komponenten Animator, BoxCollider, TilemapCollider, MeshRenderer, Text, Transform; Systeme Animation, Collision, Render, TextRender, TransformParent.
- Pathfinding: A* ohne Diagonalen auf Knotengraph aus der Tilemap.
- Modding: `Assets/Defines.txt` (alle Balancing-Werte), `Assets/Dungeons/Dungeon_n.png` (Schwarz = Wand, Blau = zerstörbare Wand, transparent = leer) + `Dungeon_n.txt` (Skript: `SinglePlayer x y`, `TwoPlayers …`, `wait s`, `block`, `mirror`, Gegnername + x y). `Dungeon_x.*` wird beim Start bevorzugt geladen (Test-Level). Modelle als `.glb`, Shader als Dateien.

## Bilder/Medien
- Keine itch-Screenshots erreichbar (403). Repo: `documentation/`, `poster/`, `trailer/`, `report/` sind leer (`.empty`).
- Level-PNGs: `https://raw.githubusercontent.com/Byter64/GameLab3/master/builds/game_v0.2/Assets/Dungeons/Dungeon_0.png` (bis `_4`), Pixel-Maps, nur als Technik-Illustration.

## Review-Material
- Gegner zwingen zur Absprache: Geisterpaar gleichzeitig treffen, Assi von hinten flankieren. Allein geht's mit Timing.
- Gieriges Tempo: Punkte schmelzen, je länger ein Gegner lebt.
- Cuball als Zwei-Phasen-Gegner, Duke als Endgegner, der das ganze Bestiarium beschwört.
- Level = Bild + Textskript: modden mit Paint und Editor.
- Easter Egg: Highscores in `DefinitelyNotHighscore/LikeLiterallyNoHighscoresHere/…/YouHaveBeenWarned/`; daneben `Prüfer_Defines.txt` und `Richtige_Defines.txt`.

## Offen/unsicher
- **Versus-Modus im Repo-Code nicht gefunden.** Titelbildschirm hat kein Menü und zeigt "My Cool Game Lab III Game". Finale Version liegt vermutlich auf itch und nicht im Repo (vermutet). Repo endet im Juni 2024, das PDF nennt Juli 2024.
- Name „Crocodile Invasion“ kommt im Repo nicht vor. itch-Fakten nur aus dem Such-Snippet, bitte im Browser prüfen und Screenshots von dort holen.
- Lines of Code nicht gezählt. Linking/Plattform-Flags in Unter-CMakeLists nicht gelesen. `engine/CMakeLists.txt` ist laut Tree leer (0 Bytes, unklar).
