# Tony Blob's Pro Bouncer – Playtest-Notes (Entwurf)

Grundlage: Build aus `TonyBlob_Build` (Unity 2022.3, IGU Game Jam 2023, Thema „Change“), eine angespielte Runde,
dazu Spieldaten und Spiellogik gelesen sowie Szenen mit dem Showcase-Werkzeug gerendert
(`werkzeug/tonyblob-showcase`). Rollenangaben stammen aus Yanniks Portfolio-PDF.
**Vor Veröffentlichung von Yannik gegenlesen lassen**, besonders die Punkte unter „Offen“.

---

## EN

**The menu is the tutorial.** There is no start button. You begin in a small title room, the controls are scribbled
on the floor (Space to jump, Shift to bounce), and the only way into the game is to bounce high enough to land in
the cage above. By the time the camera swoops over the level, you already know the one move the whole game is built on.

**Bounce mode is the hook.** Holding Shift turns Tony into a rubber ball. Just holding it does not get you far;
the height comes from letting go of Shift right after he bounces off the ground. That small timing window is what makes moving around
feel like a skill rather than a given. The level hands out more ways to use it: bouncy floors and slopes, a diving
board, and two cannons that chain together, one shooting Tony straight up into the next, which fires him across the
entire room.

**A toy box under time pressure.** The sandbox is a chain-link pen in an oversized living room: lamp, window, carpet,
a fish bowl, a calculator lying on the floor. Each round gives you 60 seconds and three tasks on a hand-drawn notepad,
drawn from a pool of about sixteen: reach a speed, jump ten times, fall a certain distance, stay in the air, hit a
bullseye with a cannon, push a fish into its bowl, press a button to free a caged star, solve “advanced math” on the
calculator. You will not finish everything, and that is the design: more tasks than time, so you keep making quick calls.

**Jam humour, done with a straight face.** “Featuring Dante from the Devil May Cry series” on the title, “& Knuckles”
under the logo, hidden goats, a task that asks you to “Press the Any Key”, and one that wants you to alt-tab out of
the game. The results screen sums it up: out of x tasks, you completed y.

**Credits:** programming and design by Yannik Stamm and Miklas Neely, art by Miklas Neely, music by Yannik Stamm.
Yannik designed the player movement and the bounce mode.

---

## DE

**Das Menü ist das Tutorial.** Es gibt keinen Start-Button. Man beginnt in einem kleinen Titelraum, die Steuerung ist
auf den Boden gekritzelt (Space springen, Shift bouncen), und ins Spiel kommt nur, wer hoch genug in den Käfig darüber
hüpft. Wenn die Kamera dann über das Level fliegt, kann man die eine Bewegung schon, auf der alles aufbaut.

**Der Bounce-Modus trägt das Spiel.** Mit gehaltenem Shift wird Tony zum Gummiball. Nur gedrückt halten bringt wenig,
die Höhe kommt, wenn man Shift direkt nach dem Abprallen loslässt. Dieses kleine Zeitfenster macht aus Fortbewegung eine Fähigkeit. Das Level
bietet viele Einsätze dafür: Trampolin-Böden und -Rampen, ein Sprungbrett und zwei Kanonen hintereinander. Die erste
schießt Tony senkrecht in die zweite, die ihn quer durch den ganzen Raum feuert.

**Spielzeugkiste unter Zeitdruck.** Der Sandkasten ist ein Drahtgehege in einem riesigen Wohnzimmer mit Lampe,
Fenster, Teppich, Fischglas und einem Taschenrechner am Boden. Jede Runde dauert 60 Sekunden und bringt drei Aufgaben
auf einem handgezeichneten Notizblock, gezogen aus rund sechzehn: Tempo erreichen, zehnmal springen, eine bestimmte
Strecke fallen, lange in der Luft bleiben, mit der Kanone ein Bullseye treffen, einen Fisch ins Glas schubsen, per
Knopf einen Stern aus dem Käfig holen, „Advanced Math“ am Taschenrechner lösen. Alles schafft man nicht, und genau das
ist die Idee: mehr Aufgaben als Zeit, also ständig schnelle Entscheidungen.

**Gamejam-Humor mit ernster Miene.** „Featuring Dante from the Devil May Cry Series“ auf dem Titel, „& Knuckles“ unter
dem Logo, versteckte Ziegen, eine Aufgabe „Press the Any Key“ und eine, die verlangt, per Alt+Tab aus dem Spiel zu gehen.
Der Ergebnisbildschirm bringt es auf den Punkt: Von x Aufgaben hast du y geschafft.

**Credits:** Programmierung und Design von Yannik Stamm und Miklas Neely, Art von Miklas Neely, Musik von Yannik Stamm.
Von Yannik stammen Spielerbewegung und Bounce-Modus.

---

## Bildunterschriften (EN / DE)

| Datei | EN | DE |
|---|---|---|
| `01_title` | The title room. The tutorial is drawn on the floor. | Der Titelraum. Das Tutorial steht auf dem Boden. |
| `02_orbit` | The sandbox: a chain-link pen in an oversized living room. | Der Sandkasten: ein Drahtgehege in einem riesigen Wohnzimmer. |
| `03_chase` | Bounce mode: timing the landing builds height. | Bounce-Modus: Wer die Landung timt, kommt höher. |
| `04_slowmo` | Squash and stretch in slow motion. | Squash & Stretch in Zeitlupe. |
| `05_plan` | Level layout from above. | Das Level von oben. |
| `06_cannon` | Two cannons in a row send Tony across the room. | Zwei Kanonen schicken Tony quer durch den Raum. |

## Offen (mit Yannik klären)

- Teamgröße 2 ist durch die itch-Credits belegt (Yannik Stamm, Miklas Neely). Miklas als Namen auf der Website nennen?
- Hinweis zu den Videos: Kamera und Tonys Hüpfroute in Orbit, Verfolger, Zeitlupe und Bauplan sind gescriptet
  (Showcase-Werkzeug). Die Kanonen-Szene nutzt die echte Spielphysik. Auf der Website als „Showcase-Aufnahmen“
  kennzeichnen, nicht als Gameplay.
