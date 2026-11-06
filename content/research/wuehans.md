# wueHans – Recherche (Stand 2026-11-06)

## Quellen
- API und Raw-Dateien von github.com/Byter64/wueHans (README, Dateibaum, `HardwareDesign/Graphicsystem/GraphicSystem.sv`, `HardwareDesign/wueHans/wueHans.sv` + `CMakeLists.txt`, `cmake/hardware_targets.cmake`, `Software/readme.md`, `Software/CowShooter/README.md`, Contributors, Commits je Ordner). `Byter64/Hans2` leitet auf `wueHans` um (Repo wurde umbenannt).
- Wiki: raw.githubusercontent.com/wiki/Byter64/wueHans/ mit den Seiten Home, Building-wueHans, Hardware-Build-System, Graphic-System, Audio-System, Memory, Controller
- READMEs und Bäume von Hans2SoftwareTemplate, Halib, Hall, Hans2Playground, Hans (+ Wiki-Home), Riscv32, IHP
- Profile/Repos von jona250210 (hans_oxide, funk-jam) und LogoPoseidon

## Hardware (verifiziert)
- **Board:** ULX3S mit Lattice **ECP5 85F** (`nextpnr-ecp5 --85k --package CABGA381`)
- **Auflösung: 400×240.** Das steht so in `GraphicSystem.sv` (`SCREEN_WIDTH = 400`, `SCREEN_HEIGHT = 240`) und in Halls `Video.h`. Über HDMI gehen 800×480 raus, jedes Pixel wird verdoppelt. Die „200x400“ im Wiki stimmen nicht.
- **HDL:** SystemVerilog und Verilog. Die CPU ist VexRiscv (aus SpinalHDL/Scala generiert, `GenFullAXI.scala`) und hängt über einen eigenen AXI-Lite-Wrapper an einem AXI-Lite-Crossbar (verilog-axi). Der SDRAM-Controller baut auf dem fremden `core_sdram_axi4` auf.
- **Takte:** 25 MHz Eingang, PLL macht 50 MHz (System) und 130 MHz.
- **GPU:** kopiert Ausschnitte (Blitter/DMA-Prinzip), skaliert ganzzahlig und mit 1/x, spiegelt, kann Farbtabellen mit 2048 Einträgen (Indizes mit 1/2/4/8/16 Bit), Rechtecke in Konstantfarbe zeichnen und arbeitet mit zwei Framebuffern (Double Buffering). Farbformat R5G5B5A1.
- **Audio:** 8 Mono-Kanäle, frei zu Stereo-Paaren koppelbar, Lautstärke je Kanal und global, Loops, holt sich die Samples selbst aus dem Speicher, I2S-Ausgang. KiCad-Schaltplan für PCM5102A-DAC und PAM8403-Verstärker liegt in `Schematics/`.
- **Speicher:** 32 kB Fast RAM (BRAM, darin der Bootloader), 32 MB SDRAM, SD-Karte bis 2 GB (auf 0x80000000 eingeblendet), 2 SNES-Controller
- **Toolchain:** OSS-CAD-Suite (Yosys, nextpnr-ecp5, ecppack, Icarus Verilog, GTKWave, fujprog), eigenes CMake/Ninja-Buildsystem für die Hardware

## Software-Stack
- **Bootloader** (eigener Code, `Software/Bootloader`): lädt die erste `.elf` aus dem Wurzelverzeichnis der SD-Karte. Für FAT nehmen sie **FatFs von ChaN**, für ELF **elfload**, beides Fremdbibliotheken, dazu newlib. Ein eigener FAT-Treiber ist das also nicht, eigen ist die Integration.
- **Hall** (C++, Hardware-Abstraktion): ein Ziel `Hall` für wueHans und `Hall_Desktop`, das die Hardware mit **raylib** nachbildet
- **Halib** (C++, Spiele-Framework auf Hall): Entity-System, Sprites mit Animation, Kamera, Text/Fonts über freetype, BMP-/WAV-Laden, Audiosystem, Vektoren über GLM. In der README steht selbst: „big design issues … rather limiting“.
- **Hans2SoftwareTemplate** (GitHub-Template): Clang-Crosscompiler für RV32, CMake/Ninja. **Ja, Spiele laufen auch auf dem PC:** `-DDESKTOPBUILD=ON` baut eine Version für Windows/Linux/Mac, umschalten geht per `#ifdef WUEHANS` / `DESKTOP`.
- Wiki: Doku zu Registern und Memory-Map auf Englisch

## Spiele & Gamejam
- Im Repo liegt nur **CowShooter** (`Software/CowShooter`), committet unter Yanniks Namen. Gameplay-Video: https://www.youtube.com/watch?v=B-wMZS0atJ4
- Von **Hans Tennis** und **Hans Tower Defence** gibt es nur Screenshots in `Promomaterial/`, von **Hans The Gatherer** habe ich gar nichts gefunden. Wer die Spiele gemacht hat, ist offen.
- In `Promomaterial/` liegen ein Gamejam-Poster und ein QR-Code zum Template, das Gamejam selbst ist also belegt.

## Team & Anteile
- **Yannik Stamm (Byter64, auch als „Yannik“/„Byter“):** etwa 590 von 718 Commits in wueHans (gezählt mit anonymen Autoren). Fast alles an GPU, Audio, SDRAM-Anbindung und Bootloader stammt von ihm, ebenso der Großteil von Hall, Halib und Template.
- **Timo Grundheber (LogoPoseidon):** etwa 89 Commits, vor allem am Prozessor (VexRiscv-Einbindung), etwas Controller und GPU
- **Jonathan Hager (jona250210):** 34 Commits, CMake-Toolchain und Linux-Setup, Beiträge zu Hall/Template; daneben `hans_oxide` (wueHans-Entwicklungsumgebung in Rust)
- Laut Wiki: „three students from Würzburg“

## Bilder/Medien
- Architekturdiagramm: https://github.com/user-attachments/assets/5cf2bf53-6547-41bf-ba8c-bd232c331a11
- Erklärgrafiken zur GPU: https://github.com/user-attachments/assets/02bca9f7-4682-47d4-8c1b-1af1bee5a9f3 , …/7b255be4-2039-4d8b-b6ab-6e4ed5011856
- Unter `https://raw.githubusercontent.com/Byter64/wueHans/HEAD/Promomaterial/`: `Hans_Tennis_gameplay.png`, `Htd_gameplay.png`, `Expo Posterv5_final.png`, `Gamejam Poster.png`, `hans_logo_with_name.svg`, Fotos `Bilder/_DSC5592–5607.JPG`, `_DSC5607_Cutout.png`
- `Präsentationen/wueHans_Overview.pdf`, `WueHANS RISC-V Summit.pptx`
- Vortrag zum Vorgänger Hans: https://youtu.be/dkJon9cb8J8

## Weitere Hardware-Projekte
- **Hans (2023–2024, Vorgänger):** eigener Prozessor, eigener Assembler und Linker in Verilog auf dem ULX3S 85F, programmiert wurde nur in Assembly. Die meisten Commits sind von Moreolo und Timo. README: „ES FUNKTIONIERT!!!“ (05/2024), dann „Wir geben auf…“ (06/2024).
- **Riscv32 (11/2025):** eigene RV32-CPU in SystemVerilog, 3-stufige Pipeline nach dem Vorschlag von Martin Schoeberl. Sehr früh (Decoder, Opcodes, 3 Commits), eigenständig.
- **IHP:** unveränderter Fork des LibreLane-Templates von IHP-GmbH für SG13G2 (0 Commits voraus). Hängt aber mit wueHans zusammen: Das Wiki hat einen Abschnitt „(WIP) Building wueHans for the IHP's SG13CMOS process“, wueHans soll also als echter Chip laufen (vermutet: Tapeout ist geplant, nicht erledigt).

## Offen/unsicher
- Wer Hans Tennis, Tower Defence und The Gatherer gemacht hat, und ob es dazu Repos gibt
- Ob „RISC-V Summit“ ein Vortrag auf dem echten RISC-V Summit war (vermutet, nicht geprüft)
- Die Commit-Anteile sind grob: Namen/E-Mails sind gemischt, die Zählung pro Ordner zählt Autor und Committer doppelt
- Das Wiki sagt „4 to 8 channels“, Halls README sagt „4 stereo channels“. Das passt zusammen (8 mono = 4 stereo).
- Ob die Hans2Playground-Commits von InnocentusLime (2026) zum Team gehören (vermutet: nein, externer Beitrag)
