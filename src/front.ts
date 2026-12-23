import { halls } from './citadel.ts'
import { chain, guards } from './mission.ts'
const steel = chain(5, 4, 'Eine Handbreit Basalt')
const host = chain(5, 4, 'Die freie Werft')
const fleet = chain(5, 4, 'Das Gegenfeld')
const landing = chain(6, 5, 'Brückenkopf')
const wall = chain(6, 5, 'Die drei Ringe')
const vault = chain(6, 5, 'Freie Fahrt')
export const front = [
  steel(
    'siege',
    'Brich den Belagerungsring',
    'Die Ofenmannschaft sitzt im Lager Kralle fest. Nimm mit deinen Verbündeten die Wachposten ein.',
    { defeat: guards('4town4') },
  ),
  steel(
    'shift',
    'Hole Vika aus der Gefangenschaft',
    'Lass dir von der Schichtleiterin das Baugelände zeigen.',
    {
      target: 'vika',
      speech:
        'Ich giesse keine Geschütze für Admiräle. Aber ein Dach für meine Schicht kriege ich hin. Zeig mir, dass hier alle mit anpacken.',
    },
  ),
  steel(
    'staking',
    'Vermesse den eigenen Stützpunkt',
    'Geleite Vika zum Basaltplateau. Verankere die erste Säule im Fels.',
    {
      escort: [128, -117, 'Vika', 1],
      at: [95, 22, 'Vermessungspunkt', 'pad'],
      fit: 'pipe',
      speech: 'Basalt bis in zwölf Meter Tiefe. Hier hält ein ganzer Flottenhof.',
    },
  ),
  steel(
    'reactor',
    'Baue den Geothermiegenerator',
    'Hol einen Thermalkristall in der Glutröhre. Montiere Kühlkreis und Kern am westlichen Bauplatz.',
    {
      at: [75, 12, 'Energiefundament', 'pad'],
      cost: { Thermalkristall: 1 },
      speech:
        'Die Wärme reicht für die ganze Siedlung. Dreh den Kreislauf auf, bevor du den Kristall einsetzt.',
    },
  ),
  steel(
    'stores',
    'Stelle das Materiallager auf',
    'Bringe zwei Titanträger zum Fundament. Der Lastenkran versorgt später die Fertigung.',
    {
      at: [115, 12, 'Lagerplatz', 'pad'],
      fit: 'board',
      cost: { Titan: 2 },
      speech: 'Die Rollen greifen. Jetzt können die Lastzüge direkt in die Halle fahren.',
    },
  ),
  steel(
    'bunks',
    'Richte die Kaserne ein',
    'Richte den Luftfilter mit einem Stück Wolfram aus. Der Wohnblock dient auch als Druckschleuse.',
    {
      at: [75, -4, 'Wohnplatz', 'pad'],
      cost: { Wolfram: 1 },
      fit: 'valve',
      speech:
        'Vika · Zwei Stockbetten für jede Schicht. Zum ersten Mal seit Wochen schlafen wir unter Druck.',
    },
  ),
  host(
    'foundry',
    'Giesse die Walzen der Fabrik',
    'Liefere Kord in Kupfergrat zwei Wolframblöcke. Er fertigt die Presswalzen für die Allianz.',
    {
      target: 'kord',
      cost: { Wolfram: 2 },
      speech:
        'Mein Vater hat auf diese Walzen seinen Namen geprägt. Ich setze heute die Namen der Gefallenen daneben.',
    },
  ),
  host(
    'forge',
    'Setze die Produktionslinie in Gang',
    'Setze die Walzen an der Ostseite ein und betanke die Presse.',
    {
      at: [115, -4, 'Walzwerk', 'pad'],
      fit: 'pump',
      cost: { Brennstoff: 1 },
      speech: 'Die erste Panzerplatte verlässt die Presse.',
      gift: { Platten: 2 },
    },
  ),
  host(
    'tooling',
    'Rüste die Fertigung auf',
    'Kopple eine zweite Spindel für die Serienfertigung an. Sie versorgt die Truppe mit Munition.',
    {
      at: [108, -7, 'Werkzeugaufnahme'],
      fit: 'coil',
      cost: { Titan: 1 },
      speech: 'Vika · Die erste Kiste gehört dir. Die zweite stellen wir am Lager bereit.',
      gift: { Munition: 72 },
    },
  ),
  host(
    'recruit',
    'Wirb die Freiwilligen an',
    'Die Schichtversammlung entscheidet über den Einsatz. Wähle eine Ausbildung für die erste Gruppe.',
    {
      at: [80, -1, 'Sprecherin Ada', 'person'],
      options: ['Feldsanitäter', 'Sturmtrupp'],
      alliance: 'Schmiedebund',
      speech: 'Wir haben zwölf Stunden nach Schichtende. Was sollen wir üben?',
    },
  ),
  host('arm', 'Rüste deine Einheit aus', 'Übergib den Rekruten zwei Panzerplatten am Appellplatz.', {
    at: [94, 3, 'Quartiermeister', 'person'],
    cost: { Platten: 2 },
    speech: 'Zwei Lagen mit Luft dazwischen. Genau wie Kord es uns gezeigt hat.',
  }),
  host(
    'upgrade',
    'Verstärke die Schiffshülle',
    'Montiere eine Titanstrebe an der Heckrampe deines aktiven Schiffs. Eine bereits verstärkte Hülle wird instand gesetzt.',
    {
      target: 'ship',
      cost: { Titan: 2 },
      fit: 'pipe',
      speech:
        'Toma · Der Träger verteilt die Last. Dein Schiff hält jetzt auch den ersten Treffer im Sprung aus.',
    },
  ),
  fleet(
    'lab',
    'Baue die Versuchshalle',
    'Montiere die Antenne am Nordende. Sie fängt Voss’ geheime Steuerimpulse ab.',
    {
      at: [95, -17, 'Antennenfuss', 'pad'],
      cost: { Wolfram: 1 },
      fit: 'coil',
      speech:
        'Die Oszillatoren laufen im Gleichklang. Die Gegenwelle muss die halbe Periode versetzt eintreffen.',
    },
  ),
  fleet(
    'phase',
    'Entwickle ein Gegenfeld',
    'Miss die Periode am Kraftwerk. Wähle den Versatz, bei dem sich beide Signale auslöschen.',
    {
      target: 'site',
      options: ['2 ms', '4 ms', '8 ms'],
      answer: 2,
      speech: 'Periodendauer 8 Millisekunden. Bei welchem Versatz trifft der Wellenberg auf das Tal?',
      hint: 'Gegenphase · halbe Periodendauer',
    },
  ),
  fleet(
    'hold',
    'Verteidige die Produktionslinie',
    'Das Experiment hat eure Position verraten. Halte die Angreifer vom Magazin fern.',
    { battle: [95, 23, 8] },
  ),
  fleet(
    'rear',
    'Stoppe den Durchbruch am Labor',
    'Ein zweites Landungsschiff setzt hinter der Kaserne auf. Schütze die Antenne.',
    { battle: [94, -26, 6] },
  ),
  fleet(
    'relay',
    'Sende den gemeinsamen Einsatzbefehl',
    'Lade den Gegenimpuls in die Kommandoantenne. Erst dann kann die Flotte durch das Minenfeld.',
    {
      at: [95, -16, 'Flottenfunk'],
      fit: 'board',
      speech: 'Alle antworten auf derselben Frequenz. Der Kurs zur Festung steht.',
      gift: { Sauerstoff: 4, Munition: 108, Medikit: 3 },
    },
  ),
  landing(
    'intercept',
    'Öffne den Anflugkorridor',
    'Fliege nach Erebus-6 und zerstöre den Abfangjäger im Orbit. Mit Linksklick feuern und mit WASD ausweichen.',
    { orbit: true, defeat: ['5space'] },
  ),
  landing(
    'beach',
    'Erkunde den Hang vor der Festung',
    'Lande und suche den Beobachtungspunkt westlich des Landeplatzes. Vermesse die drei Ringe.',
    {
      traces: [
        [-144, 42, 'Ostbastion', 'Keine Öffnung im Ostwall. Dahinter liegt das Waffenhaus.'],
        [-177, 43, 'Abfluss', 'Das Kühlrohr kreuzt den südlichen Kontrollpunkt.'],
      ],
      at: [-155, 47, 'Vermessungsoptik'],
      fit: 'lens',
      speech: 'Zwei Eingänge liegen unter Kreuzfeuer. Am Südtor gibt es ein altes Versorgungsrohr.',
    },
  ),
  landing(
    'forward',
    'Baue ein vorgeschobenes Lager',
    'Verankere die Druckzelte auf der Basaltplatte. Die Legierung liegt an der Oberfläche.',
    {
      at: [-192, 56, 'Pionierplatz', 'pad'],
      cost: { Legierung: 2 },
      fit: 'pipe',
      speech: 'Die Luftschleuse steht. Ein abgeschnittener Trupp meldet sich über die Notfrequenz.',
    },
  ),
  landing(
    'thieves',
    'Entsetze den Pioniertrupp',
    'Die Kralle hält Orin und zwei Sprengmeister hinter der Festung gefangen. Sichere den Lagerzugang.',
    { defeat: guards('5town4') },
  ),
  landing(
    'scribe',
    'Löse die Sprengfesseln',
    'Orin kennt den Wartungseingang. Unterbrich vorsichtig den Zündkreis.',
    {
      target: 'orin',
      fit: 'board',
      speech: 'Nimm die blaue Platine heraus. Der rote Draht ist nur für die Lampe.',
    },
  ),
  landing(
    'rescue',
    'Führe die Pioniere zum Feldlager',
    'Umgehe die Festung im Osten und bringe den Trupp zurück zu den Zelten.',
    {
      escort: [-132, -129, 'Pioniere', 3],
      at: [-190, 54, 'Feldlazarett'],
      speech: 'Orin · Der Zufluss liegt unter der Hauptantenne. Der Wächter hält den Schlüssel.',
    },
  ),
  landing(
    'stand',
    'Halte den Brückenkopf',
    'Der Feind fällt dem Lazarett in den Rücken. Verteidige die Evakuierungszone.',
    { battle: [-178, 48, 8] },
  ),
  landing(
    'warden',
    'Zerstöre den Torwächter',
    'Der Wächter an der Relaisstation blockiert den Zufluss. Weiche seinen Salven seitlich aus.',
    { defeat: ['warden'] },
  ),
  landing(
    'keeper',
    'Berge den Wartungsschlüssel',
    'Entnimm dem abgeschalteten Relais den Schlüssel für das Südtor.',
    { target: 'site', speech: 'Ein mechanischer Schlüssel. Voss hat die alten Türen nie ersetzen lassen.' },
  ),
  wall(
    'gate',
    'Öffne das Südtor',
    'Bringe die Hydraulik zwischen den beiden Türmen in Gang. Deine Verbündeten rücken mit dir vor.',
    {
      at: [-192, 37, 'Torhydraulik'],
      fit: 'valve',
      speech: 'Der Riegel ist frei. Die erste Gruppe geht links in die Versorgungshalle.',
    },
  ),
  wall(
    'yard',
    'Nimm den äusseren Hof',
    'Rücke mit der Allianz durch das Tor vor. Schalte die Wachen zwischen den Depots aus.',
    { battle: [-192, 4, 40] },
  ),
  wall(
    'supply',
    'Besetze die Versorgungshalle',
    'Gehe durch das südliche Schott ins westliche Depot. Stelle die Luftversorgung auf das Lager um.',
    {
      at: [halls.supply[0], halls.supply[1], 'Luftverteiler'],
      fit: 'pipe',
      speech: 'Die Druckanzeigen werden grün. Über die offene Leitung hört man Voss Befehle geben.',
    },
  ),
  wall(
    'flank',
    'Breche die Ostwache',
    'Die Geschütze am zweiten Ring drehen sich zur Flotte. Sichere die Feuerleitung.',
    { battle: [-127, -18, 40] },
  ),
  wall(
    'guns',
    'Deaktiviere die Geschütze',
    'Öffne den Sicherungskasten im östlichen Waffenhaus und ziehe die Zündspule.',
    {
      at: [halls.guns[0], halls.guns[1], 'Feuerleitung'],
      fit: 'coil',
      speech: 'Die Geschütze sinken. Im Westen fährt das zweite Schott hoch.',
    },
  ),
  wall(
    'inner',
    'Erobere den inneren Ring',
    'Durchquere das Industrieschott im Nordwesten. Halte die Kreuzung zwischen Reaktor und Archiv.',
    { battle: [-222, -108, 44] },
  ),
  wall(
    'copy',
    'Überbrücke die Notabschaltung',
    'Ein Energiekern aus der Krypta hält die zivilen Routen offen, wenn der Reaktor fällt. Setze ihn in der Westhalle ein.',
    {
      at: [halls.copy[0], halls.copy[1], 'Zivilnetz'],
      cost: { Energiekern: 1 },
      speech: 'Die erste Fähre meldet freie Fahrt. Noch fehlt die Freigabe für die äusseren Kolonien.',
    },
  ),
  wall(
    'codes',
    'Übernimm das Zugangsarchiv',
    'Schalte in der östlichen Halle die Verriegelung der Zentrale ab.',
    {
      at: [halls.codes[0], halls.codes[1], 'Schlüsselarchiv'],
      fit: 'board',
      speech:
        'Der letzte Ring öffnet sich. Auf allen Kanälen funkt Voss denselben Befehl. Niemand antwortet.',
    },
  ),
  vault(
    'last',
    'Sichere den Kommandovorplatz',
    'Die Leibwache verteidigt den Eingang zur Kommandozentrale. Führe deine Einheiten durch den letzten Kontrollpunkt.',
    { battle: [-222, -177, 48] },
  ),
  vault(
    'vossFinal',
    'Konfrontiere Voss in der Zentrale',
    'Betritt die Kommandohalle im Norden. Entscheide, wer über Voss richten wird.',
    {
      at: [halls.archive[0] - 3, halls.archive[1] + 1, 'Admiral Voss', 'person'],
      speech:
        'Du stehst jetzt an meinem Platz. Wenn zwei Schiffe um das letzte Fenster bitten, welchem verweigerst du die Fahrt?',
      options: ['Öffentliches Tribunal', 'Übergabe an die Koalition'],
    },
  ),
  vault(
    'archive',
    'Entscheide über EREBUS',
    'Der Hauptschalter verbindet alle Handelsrouten. Wähle das künftige Verfahren.',
    {
      at: [halls.archive[0], halls.archive[1] - 3, 'Leitstand EREBUS'],
      fit: 'crystal',
      speech: 'Die zivilen Kanäle stehen. Wer soll die Sprungfenster verwalten?',
      options: [
        'Den Schalter zerstören',
        'Zivile Treuhand einrichten',
        'Schlüssel auf alle Welten verteilen',
      ],
    },
  ),
  vault(
    'home',
    'Kehre nach Lindenhafen zurück',
    'Fliege nach Aether und melde dich bei Juna. Die erste zivile Fähre ist schon da.',
    {
      planet: 0,
      target: 'juna',
      speech:
        'Wir haben die Wache am Südtor aufgelöst. Jetzt fehlt uns jemand, der Fahrpläne lesen kann. Wie wärs?',
    },
  ),
  chain(7, 0, 'Wiederaufbau')(
    'free',
    'Freier Flug',
    'Alle Routen sind offen. Versorge die Aufbauhelfer an jedem Landeplatz, erledige Nebenmissionen und erweitere deine Basis.',
    {},
    0,
  ),
]
