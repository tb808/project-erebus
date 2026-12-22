# Project Erebus

Deutschsprachige Einzelspieler-Alpha für den PC-Browser, orientiert am Game Design Document v1.0.

## Spielen

Spiele die Alpha direkt im Browser. [Project Erebus auf GitHub Pages](https://tb808.github.io/project-erebus/)

Für die Offline-Version erstelle einen Build und öffne `dist/index.html` per Doppelklick in Chrome oder Edge mit aktiviertem WebGL 2. Die Datei enthält das Spiel, Bilder, Schriftarten und Lizenztexte. Du kannst sie einzeln kopieren und ohne Internet oder Node.js abspielen.

Wähle **Neues Spiel**. Nach der Notlandung auf Aether siehst du links die Fähre und vor dir den Weg zur Station.

1. Drücke **B**, wähle beim Wohnmodul **Platzieren** und bestätige den blauen Umriss mit Linksklick. Drehe das Modul mit **R**. Bei roter Vorschau wechsle die Fläche.
2. Gehe zu den hellblauen und orangefarbenen Kristallen. Mit **E** sammelst du Eisen und Kupfer. Die Reparatur braucht vier Eisen und zwei Kupfer. Mit **Q** markierst du weitere Vorkommen.
3. Gehe ans Heck der Fähre und repariere sie mit **E**. Folge der gelben Markierung zur Forschungsstation im Norden. Das Terminal befindet sich vor dem Gebäude. Öffne mit **J** das Journal.
4. Kehre zur Fähre zurück und steige am Heck ein. Gehe im Schiff zum Cockpit und drücke **E**. Alle sechs Planeten liegen im selben Raum, ihre Mittelpunkte sind zwischen 3,6 und 13,7 km voneinander entfernt. Fliege selbst oder öffne mit **M** die Sternenkarte. Wähle ein Ziel und klicke auf **Anflug** für den Flugassistenten oder **Sprung nach …** für die Abkürzung. Mit **E** landest du im Zielorbit. Erebus-6 bleibt bis zur Archivmission gesperrt.
5. Entdecke die sechs Welten. Im Journal kannst du unabhängig vom Hauptziel Aufträge annehmen und Belohnungen abholen. Die letzte Entscheidung schliesst die Geschichte ab. Du kannst danach weiterspielen.

## Handelsstation Meridian

Drücke im freien Flug **G** oder wähle **Meridian** auf der Sternenkarte. Mit **WASD** übernimmst du jederzeit die Steuerung. Sobald **Andocken** erscheint, bringt dich **E** in Hangar 01. Vor dir liegt der Basar. Wähle mit **M** einen der acht Stände auf dem Stationsplan und gehe zur Markierung. Mit **E** sprichst du die Händler an. In der Werft kannst du Schiffe wechseln und reparieren, im Freihandel Waren aus allen sechs Welten kaufen oder verkaufen. Zum Abflug gehst du zurück zum Heck deines Schiffes und drückst **E**.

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
| WASD, Shift, G im All | Schub und Seitwärtsflug, Boost, Meridian anfliegen oder Flugassistent ausschalten |
| Esc oder P | Pause und weitere Menüs |

Falls der Browser den Mauszeiger freigibt, klicke auf **Weiterspielen**. Im Pausenmenü kannst du zur Fähre zurückkehren. Bewegst du dich zu langsam, prüfe das Traggewicht. Für schwächere Rechner senke Auflösung und Vegetationsdichte und schalte Schatten aus.

## Versorgung und Fortschritt

- **Basis** zeigt Verbrauch und Erzeugung. Solaranlagen liefern nachts keine Energie. Mit dem Pfeil verschiebst du ein Gebäude in der Prioritätsliste nach oben. Gebäudefunktionen sind bei ausreichender Energie auf Aether über die Menüs zugänglich.
- Für automatische Produktion brauchst du eine Lagerhalle. Förderturm, Gewächshaus, Medizinstation und Raffinerie arbeiten alle 30 Sekunden Spielzeit. Ein Techniker verbessert den Ertrag. Die Händlerin verkauft Platten im Handelszentrum.
- **Inventar → Herstellen** bietet einfache Rezepte überall und weitere mit aktiver Werkstatt. Unter **Ausrüstung** verteilst du Fähigkeitspunkte und kaufst an einem Handelsposten oder mit aktiver Waffenwerkstatt Modifikationen.
- Klicke unter **Ausrüstung** oder im **Handel** auf eine Waffe, um sie in 3D anzusehen. Ziehen dreht das Modell, das Mausrad zoomt und **↺** setzt die Ansicht zurück. Unter **Modifikationen** kannst du Aufsätze kostenlos ein- und ausblenden und mit dem **Grundmodell** vergleichen. Erst der Klick auf den Preis kauft und montiert den jeweiligen Aufsatz dauerhaft.
- Kälte und Hitze kosten Gesundheit. Nutze die Forschung auf Aether für Schutzkleidung und nimm Sauerstoff mit. Der Scanner erfasst Tiere in der Nähe automatisch im Lexikon.
- Öffne auf der Oberfläche mit **M** die Geländekarte. Die Symbole zeigen den Ortstyp. Klicke ein Symbol oder einen Listeneintrag an, um einen Wegpunkt zu setzen. Die Lupe neben einer Siedlung oder einem Lager zeigt Gebäude und Wege im Detail. Mit dem Mausrad zoomst du und durch Ziehen verschiebst du die Karte. **Q** markiert unerkundete Signale im Umkreis von 180 Metern. Drücke **E** am Leuchtsignal, um den Ort zu erfassen und eine einmalige Belohnung zu erhalten. An diesen Signalen kannst du jederzeit Sauerstoff auffüllen. Mit **Hauptmission** auf der Karte kehrst du zur Missionsnavigation zurück.
- Spielstände liegen im jeweiligen Browserprofil. Es gibt einen automatischen und drei manuelle Plätze. **Spielstände → Export** sichert eine JSON-Datei. Der Import überschreibt Platz 3. Vor dem Wechsel von Browser, Dateipfad oder Webadresse empfiehlt sich ein Export. Einstellungen bleiben im lokalen Profil.

## Umfang dieser Alpha

Jeder der sechs Planeten hat ein zusammenhängendes, 1 296 × 1 296 Meter grosses Landegebiet. Im Zentrum liegen die Fähre, die Händler und das Missionsziel. In den 24 umliegenden Sektoren warten unter anderem Schutzhütten, Frachtwracks, Kristallhaine und bewachte Bohrfelder. Auf Aether kannst du auch ausserhalb des Zentrums auf ebenen Flächen bauen.

Zusätzlich gibt es pro Planet eine Stadt, drei Dörfer und drei Banditenlager. Mit **M** markierst du eine grüne Siedlung oder ein rotes Lager. In den Lagern patrouillieren je vier bewaffnete Banditen.

Alle 24 Stadthäuser und je sieben Häuser pro Dorf haben zwei offene Eingänge. In mehrstöckigen Häusern stellst du dich auf den **blauen Leuchtring** und drückst **E**. Der Lift bringt dich jeweils eine Etage höher und vom obersten Stockwerk zurück ins Erdgeschoss. Innen bist du vor dem Wetter geschützt und kannst Sauerstoff auffüllen.

Die Ortszeit steht oben rechts. Morgens gehen die Bewohner von zu Hause zur Arbeit, tagsüber erledigen sie Aufträge, mittags und nach der Arbeit treffen sie sich auf dem Platz. Nachts schlafen sie in ihren Wohnungen. Mit **E** sprichst du wache Bewohner an und handelst während der Marktzeit bei der Händlerin. Die freien Händler an der Landestelle bleiben rund um die Uhr erreichbar.

| Planet | Landschaft | Bevölkerung | Tier oder Maschine |
| --- | --- | --- | --- |
| Aether | Flusstal, Seen und bewaldete Berghänge | Talwacht | Sichelhirsch |
| Varkon | Dünen, Tafelberge und ein Canyon mit Oase | Sarun | Dünenläufer |
| Nyxis | Sumpfinseln, Dschungel und verzweigte Flussarme | Lyr | Nachtsegler |
| Cryon | Begehbare Eisfjorde und Gletschergrate | Eiswanderer | Frosthorn |
| Ignaris | Vulkanberge und Lavafelder mit Basaltübergängen | Schmiedebund | Glutjäger |
| Erebus-6 | Terrassen, Kanäle und Hochhausruinen | Resonanz | Speicherwächter |

Enthalten sind sechs Kapitel mit drei selbst ausgearbeiteten Schlussvarianten, sechs Nebenaufträge, sieben Waffen, vier Schiffvarianten und 15 Basismodule.

Die 3D-Welt nutzt stilisierte, prozedural erzeugte Geometrie. Die Abbildungen aus der PDF wurden nicht übernommen. Das generierte Titelbild ist eine Illustration. Der Flug zwischen den Planeten und Meridian ist durchgehend. Beim Landen, Andocken und Starten wechselt die Szene. Schiffe teilen sich ein Innenraumlayout. Der Rover ist ein schneller Fahrmodus. Mitarbeiter werden über die Basisverwaltung simuliert. Die NPCs haben einfache Verhaltensmuster. Ausgedehnte Städte, mehrere Landezonen pro Planet, komplexe Fraktionssimulation, weitere Fahrzeuge, frei kombinierbare Einzelwände, Leitern und mehrstöckige Konstruktionen gehören zum weiteren Ausbau.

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
- **src/world.ts**, **src/terrain.ts**, **src/buildings.ts**, **src/models.ts**, **src/orbit.ts** und **src/landmarks.ts** erzeugen die 3D-Szenen.
- **src/settlements.ts** legt Siedlungen und Lager an. **src/interiors.ts** richtet die Räume ein. **src/characters.ts** und **src/routines.ts** steuern Figuren, Berufe und Tagesabläufe.
- **src/engine.ts** verbindet Eingaben, Bewegung, Kämpfe, Zielverfolgung und HUD.
- **src/ui.ts**, **src/style.css**, **src/save.ts** und **src/audio.ts** enthalten Menüs, Speicherung und Audio.
- **tests/game.test.mjs** prüft unter anderem Modellabmessungen, begehbare Eingänge und die Kampagne mit Node. Die Kampagnenprüfung simuliert einzelne Interaktionen und ersetzt keinen durchgängigen menschlichen Spieldurchlauf.
