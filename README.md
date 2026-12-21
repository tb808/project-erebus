# Project Erebus

Deutschsprachige Einzelspieler-Alpha für den PC-Browser, orientiert am Game Design Document v1.0.

## Spielen

Spiele die Alpha direkt im Browser. [Project Erebus auf GitHub Pages](https://tb808.github.io/project-erebus/)

Für die Offline-Version erstelle einen Build und öffne `dist/index.html` per Doppelklick in Chrome oder Edge mit aktiviertem WebGL 2. Die Datei enthält das Spiel, Bilder, Schriftarten und Lizenztexte. Du kannst sie einzeln kopieren und ohne Internet oder Node.js abspielen.

Wähle **Neues Spiel**. Nach der Notlandung auf Aether siehst du links die Fähre und vor dir den Weg zur Station.

1. Drücke **B**, wähle beim Wohnmodul **Platzieren** und bestätige den blauen Umriss mit Linksklick. Drehe das Modul mit **R**. Bei roter Vorschau wechsle die Fläche.
2. Gehe zu den hellblauen und orangefarbenen Kristallen. Mit **E** sammelst du Eisen und Kupfer. Die Reparatur braucht vier Eisen und zwei Kupfer. Mit **Q** markierst du weitere Vorkommen.
3. Gehe ans Heck der Fähre und repariere sie mit **E**. Folge der gelben Markierung zur Forschungsstation im Norden. Das Terminal befindet sich vor dem Gebäude. Öffne mit **J** das Journal.
4. Kehre zur Fähre zurück und steige am Heck ein. Gehe im Schiff zum Cockpit und drücke **E**. Öffne im Orbit mit **M** die Sternenkarte. Wähle einen Planeten auf der 3D-Karte oder in der Liste und klicke auf **Sprung nach …**. Du kannst die Karte ziehen und mit dem Mausrad zoomen. **E** löst im Zielorbit die automatische Landung aus. Direkt an der Raumstation öffnet **E** den Handel.
5. Entdecke die sechs Welten. Im Journal kannst du unabhängig vom Hauptziel Aufträge annehmen und Belohnungen abholen. Die letzte Entscheidung schliesst die Geschichte ab. Du kannst danach weiterspielen.

## Steuerung

| Eingabe | Funktion |
| --- | --- |
| Maus, WASD | Blickrichtung und Bewegung |
| Shift, Leertaste, Strg | Sprint, Sprung, Ducken |
| Linksklick, Rechtsklick, R | Feuern, Zielen, Nachladen |
| E, F, Q | Interagieren, Licht, Scannen |
| 1, 2, 3 oder Mausrad | Waffe, Multitool, Waffenwechsel |
| 4, 5, H | Medikit, Sauerstoff, Waffe wegstecken |
| I, J, M, B | Inventar, Journal, Karte, Bauen |
| V | Rover mit aktiver Garage rufen oder verlassen |
| WASD, Shift, G im Orbit | Schub und Seitwärtsflug, Boost, Flugassistent zur Station |
| Esc oder P | Pause und weitere Menüs |

Falls der Browser den Mauszeiger freigibt, klicke auf **Weiterspielen**. Im Pausenmenü kannst du zur Fähre zurückkehren. Bewegst du dich zu langsam, prüfe das Traggewicht. Für schwächere Rechner senke Auflösung und Vegetationsdichte und schalte Schatten aus.

## Versorgung und Fortschritt

- **Basis** zeigt Verbrauch und Erzeugung. Solaranlagen liefern nachts keine Energie. Mit dem Pfeil verschiebst du ein Gebäude in der Prioritätsliste nach oben. Gebäudefunktionen sind bei ausreichender Energie auf Aether über die Menüs zugänglich.
- Für automatische Produktion brauchst du eine Lagerhalle. Förderturm, Gewächshaus, Medizinstation und Raffinerie arbeiten alle 30 Sekunden Spielzeit. Ein Techniker verbessert den Ertrag. Die Händlerin verkauft Platten im Handelszentrum.
- **Inventar → Herstellen** bietet einfache Rezepte überall und weitere mit aktiver Werkstatt. Unter **Ausrüstung** verteilst du Fähigkeitspunkte und kaufst an einem Handelsposten oder mit aktiver Waffenwerkstatt Modifikationen.
- Kälte und Hitze kosten Gesundheit. Nutze die Forschung auf Aether für Schutzkleidung und nimm Sauerstoff mit. Der Scanner erfasst Tiere in der Nähe automatisch im Lexikon.
- Spielstände liegen im jeweiligen Browserprofil. Es gibt einen automatischen und drei manuelle Plätze. **Spielstände → Export** sichert eine JSON-Datei. Der Import überschreibt Platz 3. Vor dem Wechsel von Browser, Dateipfad oder Webadresse empfiehlt sich ein Export. Einstellungen bleiben im lokalen Profil.

## Umfang dieser Alpha

Es gibt sechs kompakte Landegebiete mit gemeinsamen Grundstrukturen und eigenen Rohstoffen, Landmarken, Umweltbedingungen und Gegnern. Enthalten sind sechs Kapitel mit drei selbst ausgearbeiteten Schlussvarianten, sechs Nebenaufträge, sieben Waffen, vier Schiffvarianten und 15 Basismodule. Die Preise und Wege sind für kurze Expeditionen angepasst.

Die 3D-Welt nutzt stilisierte, prozedural erzeugte Geometrie. Die Abbildungen aus der PDF wurden nicht übernommen. Das generierte Titelbild ist eine Illustration. Landung, Start und Hyperraumsprung wechseln zwischen getrennten Szenen. Die Raumstation bietet Handel im Orbit. Schiffe teilen sich ein Innenraumlayout. Der Rover ist ein schneller Fahrmodus. Mitarbeiter werden über die Basisverwaltung simuliert. Die NPCs haben einfache Verhaltensmuster. Ausgedehnte Städte, begehbare Raumstationen, mehrere Landezonen pro Planet, komplexe Fraktionssimulation, weitere Fahrzeuge, frei kombinierbare Einzelwände, Leitern und mehrstöckige Konstruktionen gehören zum weiteren Ausbau.

## Entwicklung

Mit Node.js 22.18 oder neuer im Projektverzeichnis ausführen.

```sh
npm ci
npm run dev
npm test
npm run build
```

Der Build erzeugt **dist/index.html**. Bei einem Push auf `main` prüft GitHub Actions die Tests, baut das Spiel und veröffentlicht `dist` auf GitHub Pages.

Three.js übernimmt Darstellung und Strahlberechnungen. Die Spiellogik nutzt eigene Kollisions- und Bewegungsberechnungen. Spielstände verwenden IndexedDB mit localStorage als Ausweichmöglichkeit. Web Audio erzeugt Klang und Geräusche. Die eingebetteten Lizenzen stehen im HTML unter `licenses`.

- **src/data.ts**, **src/story.ts** und **src/state.ts** enthalten Spielwerte, Missionen und Wirtschaftsregeln.
- **src/world.ts**, **src/terrain.ts**, **src/models.ts**, **src/orbit.ts** und **src/landmarks.ts** erzeugen die 3D-Szenen.
- **src/engine.ts** verbindet Eingaben, Bewegung, Kämpfe, Zielverfolgung und HUD.
- **src/ui.ts**, **src/style.css**, **src/save.ts** und **src/audio.ts** enthalten Menüs, Speicherung und Audio.
- **tests/game.test.mjs** prüft sechs Kernbereiche mit Node. Die Kampagnenprüfung simuliert einzelne Interaktionen und ersetzt keinen durchgängigen menschlichen Spieldurchlauf.
