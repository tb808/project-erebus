import type { Stock } from './data.ts'
import type { Game } from './state.ts'

export const chapters = [
  'Zwei Abstürze',
  'Die Schuld der Talwacht',
  'Eine Stunde Luft',
  'Das Lied der Lyr',
  'Stimmen im Eis',
  'Der letzte Ofen',
  'Das Archiv der Stimmen',
  'Freier Flug',
]

type Objective = {
  target?: string
  cost?: Stock
  gift?: Stock
  part?: string
  alliance?: string
  defeat?: string[]
  build?: number
  scan?: boolean
  prepare?: number
  collect?: Stock
}
function task<Id extends string>(
  id: Id,
  chapter: number,
  planet: number,
  title: string,
  detail: string,
  credits: number,
  objective: Objective,
) {
  return { id, chapter, planet, title, detail, credits, ...objective }
}

export const guards = (camp: string) => [0, 1, 2, 3].map((i) => camp + 'guard' + i)
export const stationId = 6
export const story = [
  task(
    'mara',
    0,
    0,
    'Sprich mit Mara am Landeplatz',
    'Mitten im Anflug hörst du eine Kinderstimme im Funk. Dann fallen beide Triebwerke aus. Zwischen den Trümmern winkt dir eine Sanitäterin zu. Gehe mit WASD zur goldenen Markierung und drücke E. Mit der Leertaste führst du das Gespräch weiter.',
    20,
    {
      target: 'mara',
    },
  ),
  task(
    'shelter',
    0,
    0,
    'Baue ein Wohnmodul mit B',
    'Wähle Wohnmodul und Platzieren. Suche eine ebene Stelle, drehe mit R und bestätige den blauen Umriss mit Linksklick. Im Wohnmodul füllst du mit E Leben und Sauerstoff auf.',
    36,
    { build: 0 },
  ),
  task(
    'raider',
    0,
    0,
    'Vertreibe den Plünderer am Wrack',
    'Mara hat Liv westlich der Landestelle geortet. Ein Plünderer hält sie im Wrack fest. Ziehe mit 1 die Waffe, ziele mit Rechtsklick, schiesse mit Linksklick und lade mit R nach. Bleib hinter Felsen, bis dein Schild wieder lädt.',
    36,
    { defeat: ['0b'] },
  ),
  task(
    'liv',
    0,
    0,
    'Versorge Liv mit einem Medikit',
    'Drücke bei Liv E. Für dich selbst benutzt du Medikits mit 4. Fehlt eines, sammle 2 Biomasse und öffne I → Herstellen. Im Wrack liegt ausserdem ihr Flugschreiber. Du kannst ihn als Nebenauftrag bergen.',
    40,
    {
      target: 'liv',
      cost: { Medikit: 1 },
      part: 'Treibstoffpumpe',
    },
  ),
  task(
    'outage',
    0,
    0,
    'Frag Toma nach dem zweiten Ersatzteil',
    'Livs Pumpe passt in deine Fähre. Toma hat einen Regler, doch der Absturz hat auch das Stromnetz am Markt beschädigt. Suche ihn neben dem Händler auf.',
    16,
    { target: 'toma' },
  ),
  task(
    'power',
    0,
    0,
    'Baue eine Solaranlage',
    'Toma funkt vom Markt. «Wir brauchen erst Strom.» Markiere mit M die Moosgrotte. Schalte mit F das Licht ein und suche mit Q nach Silizium. Mit dem Multitool (2 und Linksklick) erhältst du zwei Stück pro Fund. Sammle auch 2 Kupfer im Freien und baue die Anlage mit B.',
    34,
    { build: 1 },
  ),
  task(
    'bench',
    0,
    0,
    'Baue die Werkstatt',
    'Sammle 4 Eisen und 2 Kupfer. Öffne B und platziere eine Werkstatt. Unter Basis siehst du, welche Module Strom erhalten. Solarstrom gibt es tagsüber. Eine Batterie speichert Überschüsse für die Nacht.',
    40,
    { build: 3 },
  ),
  task(
    'toma',
    0,
    0,
    'Liefere Toma ein Elektronikmodul',
    'Die Wasserpumpen am Markt stehen still. Verarbeite 2 Kupfer und 1 Silizium über I → Herstellen in der aktiven Werkstatt. Nachts kannst du Elektronik beim Händler neben Toma kaufen. Bring sie ihm mit E.',
    36,
    {
      target: 'toma',
      cost: { Elektronik: 1 },
      part: 'Spannungsregler',
    },
  ),
  task(
    'juna',
    1,
    0,
    'Triff Juna in Lindenhafen',
    'Mit M öffnest du die Karte. Die Lupe zeigt die Strassen der Stadt. Juna wartet am Südtor, auch nachts. In den Häusern findest du Schutz, blaue Ringe sind Lifte (E). Mit Shift sprintest du, mit Leertaste springst du.',
    34,
    {
      target: 'juna',
    },
  ),
  task(
    'camp',
    1,
    0,
    'Räume das Banditenlager Kralle',
    'Vier Wachen sichern das Lager westlich von Lindenhafen. Nutze die Zelte als Deckung. Unter Ausrüstung → Fähigkeiten verteilst du alle 300 XP einen Punkt. Mit I → Herstellen wird 1 Eisen zu 36 Schuss.',
    90,
    { defeat: guards('0town4') },
  ),
  task(
    'enno',
    1,
    0,
    'Befreie Enno im Lager',
    'Geh zu Enno am Lagerfeuer und löse mit E seine Fesseln. Mit H kannst du die Waffe wegstecken. Die Talwacht hat einen Fluchtweg für ihn freigehalten.',
    50,
    {
      target: 'enno',
      part: 'Zündspule',
    },
  ),
  task(
    'watch',
    1,
    0,
    'Schliesse ein Bündnis mit Juna',
    'Kehre zu Juna am Südtor zurück. Die Talwacht bietet dir dauerhaft stärkere Schilde oder eine verstärkte Schiffshülle an. Deine Wahl bleibt im Journal sichtbar.',
    70,
    {
      target: 'juna',
      alliance: 'Talwacht',
    },
  ),
  task(
    'seal',
    1,
    0,
    'Lass in der Sonnenwerft eine Dichtung fertigen',
    'Livs Treibstoffpumpe hat einen Riss am Anschluss. Elio wartet am Südtor der Sonnenwerft. Bring ihm ein Stück Kupfer für den Dichtring.',
    28,
    { target: 'elio', cost: { Kupfer: 1 } },
  ),
  task(
    'repair',
    1,
    0,
    'Baue alle drei Teile am Heck ein',
    'Pumpe, Regler und Spule liegen für dich bereit. Öffne mit E die Wartungsklappe am Heck. Führe jedes Teil in seine Fassung, gleiche mit R die Markierungen ab und halte E zum Verriegeln. Unter Schiff kannst du später die Hülle reparieren, den Antrieb verbessern und die Flotte wechseln.',
    62,
    { target: 'ship' },
  ),
  task(
    'signal',
    1,
    0,
    'Hole den Flugcode aus der Forschungsstation',
    'Die Fähre läuft. Die Drohne vor der Station bewacht den gestohlenen Sender. Lies mit E am Terminal den Zielcode aus. Die Stimme wiederholt drei Wörter. «Wir haben Durst.»',
    70,
    { target: 'site' },
  ),
  task(
    'air',
    1,
    0,
    'Packe 2 O₂-Flaschen für Varkon ein',
    'Auf Varkon gibt es keine Atemluft. Eine Flasche ist für die Vermissten bestimmt. Nimm zwei im Rucksack mit. Stelle sie mit je 1 Silizium unter I her oder kaufe sie am Markt. Die Taste 5 füllt deinen Tank auf.',
    20,
    { prepare: 1 },
  ),
  task(
    'hunter',
    2,
    1,
    'Besiege den Wüstenjäger',
    'Aus der Mine kommt ein zweiter Notruf. Steige am Heck mit E ein und starte am Cockpit mit E. Im All öffnet M die Sternenkarte. Wähle Anflug oder Sprung, lande im Orbit mit E. Auf Varkon bewacht der Wüstenjäger den Luftvorrat.',
    56,
    { defeat: ['1a'] },
  ),
  task(
    'sefa',
    2,
    1,
    'Gib Sefa eine O₂-Flasche',
    'Sefas Anzug ist beschädigt. Gib ihr mit E eine Flasche aus dem Rucksack. Am Handelsposten kannst du Ersatz kaufen. In Gebäuden, am Schiff und an Leuchtsignalen lädt dein Tank kostenlos.',
    90,
    {
      target: 'sefa',
      cost: { Sauerstoff: 1 },
    },
  ),
  task(
    'pit',
    2,
    1,
    'Befreie die Pumpstation im Lager Kralle',
    'Sefas Schicht sitzt in einem Luftschacht fest. Die Kralle hält den Zugang besetzt. Nutze die Häuser entlang der Strecke, um deinen Sauerstoff nachzufüllen.',
    42,
    { defeat: guards('1town4') },
  ),
  task(
    'miners',
    2,
    1,
    'Öffne mit Hadi den Notauslass',
    'Sprich am Feuer mit dem gefangenen Schichtleiter Hadi. Das Handrad öffnet den Fluchtweg für die Vermissten. Hadi hat den Zugangscode der Mine.',
    22,
    { target: 'hadi' },
  ),
  task(
    'mine',
    2,
    1,
    'Berge das Logbuch der Mine',
    'Am Terminal liegt der letzte Eintrag. «Tag 41. Das Kind singt dieselben Töne wie die Nachtsegler auf Nyxis. Der Konzern verlangt, dass wir die Aufnahmen löschen.»',
    64,
    { target: 'site' },
  ),
  task(
    'prism',
    2,
    1,
    'Bring Quarz zu Salia in Tazir',
    'Der Flugschreiber der Mine ist beschädigt. Salia braucht einen klaren Quarz aus einer Höhle, um die Tonspur durch ein Prisma zu lesen. Sie wartet am Südtor von Tazir.',
    32,
    { target: 'salia', cost: { Quarz: 1 } },
  ),
  task(
    'sarun',
    2,
    1,
    'Teile die Aufnahmen mit Sefa',
    'Überlasse Sefa eine Kopie für die Angehörigen. Im Gegenzug öffnen die Sarun die Route nach Nyxis und verbessern den Luftverbrauch deines Anzugs. Halte Platz für den Filter im Rucksack frei.',
    58,
    {
      target: 'sarun',
      alliance: 'Sarun',
      gift: { Filter: 1 },
    },
  ),
  task(
    'song',
    3,
    2,
    'Nimm den Ruf eines Nachtseglers auf',
    'Der Filter der Sarun wirkt im Rucksack. Die Lyr suchen ein Mittel gegen das Sumpffieber. Nähere dich einem Nachtsegler auf 25 m und drücke Q. Unter Lexikon findest du später alle entdeckten Arten.',
    70,
    { scan: true },
  ),
  task(
    'clinic',
    3,
    2,
    'Besprich die Aufnahme mit Nima in Luma',
    'Nima vergleicht den Ruf mit den Atemgeräuschen der Kranken. Sie wartet am Südtor von Luma.',
    16,
    { target: 'nima' },
  ),
  task(
    'pollen',
    3,
    2,
    'Bring einen Leuchtkristall nach Kelua',
    'Höhlenkristalle machen die giftigen Sporen sichtbar. Die Züchterin Yli wartet am Südtor von Kelua und fertigt daraus eine Filterlinse.',
    26,
    { target: 'yli', cost: { Leuchtkristall: 1 } },
  ),
  task(
    'serum',
    3,
    2,
    'Filtere die Sporen im Biolabor',
    'Öffne das Terminal von Helix. Setze Ylis Linse in den Strahlengang. Die Anlage trennt die Heilsporen von der giftigen Hülle.',
    26,
    { target: 'site' },
  ),
  task(
    'lyr',
    3,
    2,
    'Bring Nima zwei Heilkräuter nach Luma',
    'Im Ruf des Nachtseglers hört Nima die Stimme eines kranken Jungen. Sammle zwei Heilkräuter bei der Landestelle. In Luma will Nima damit die erste Dosis für ihre Patienten mischen.',
    42,
    {
      target: 'nima',
      cost: { Heilkraut: 2 },
      alliance: 'Lyr',
      gift: { Fasern: 2, Medikit: 2 },
    },
  ),
  task(
    'freight',
    3,
    stationId,
    'Hole das Titan im Freihandel ab',
    'Starte und drücke G im All. Docke bei Meridian mit E an. M zeigt den Basar. Im Freihandel liegt Nimas Lieferung. Dort bekommst du auch Erze von der Oberfläche. Die Werft repariert Schiffe, das Arsenal verkauft Waffen und Aufsätze.',
    50,
    {
      target: 'exchange',
      gift: { Titan: 2 },
    },
  ),
  task(
    'polar',
    3,
    0,
    'Erforsche auf Aether den Polaranzug',
    'Baue mit B das Modul Forschung (3 Silizium aus einer Höhle, 3 Eisen). Aktiviere es mit Solarstrom. Unter Forschung nutzt du 2 Fasern und 2 Titan für den Anzug. Schalte bei Strommangel unter Basis die Werkstatt aus. Packe auch Sauerstoff ein.',
    100,
    { prepare: 3 },
  ),
  task(
    'frost',
    4,
    3,
    'Rette Edda in Isfjord',
    'Eddas Heizung ist ausgefallen. Nimm ein Medikit mit zum südlichen Dorftor. Das Eis trägt dich. Mit einer aktiven Garage auf Aether rufst du mit V den Rover und steigst mit V wieder aus.',
    90,
    {
      target: 'edda',
      cost: { Medikit: 1 },
    },
  ),
  task(
    'heater',
    4,
    3,
    'Repariere Eddas Heizung mit Eisgas',
    'Ein Medikit hilft nur kurz. Hole eine Einheit Eisgas aus dem Freien und setze die Heizpatrone bei Edda in Isfjord ein.',
    34,
    { target: 'edda', cost: { Eisgas: 1 } },
  ),
  task(
    'array',
    4,
    3,
    'Bring Silizium zur Funkerei in Frostholm',
    'Der Empfänger von Boreas ist durchgebrannt. Hole ein Stück Silizium aus einem Eisstollen für die Funkerin Yrsa am Südtor von Frostholm.',
    32,
    { target: 'yrsa', cost: { Silizium: 1 } },
  ),
  task(
    'radar',
    4,
    3,
    'Stimme das Radar auf die Stimmen ab',
    'Eddas Hinweis für das Terminal von Boreas lautet «Das Eis liegt ganz unten, der Wind ganz oben. Dazwischen singen die Stimmen.» Nimm für den Hitzeschild 2 Kryokristalle von Cryon mit.',
    64,
    { target: 'site' },
  ),
  task(
    'ice',
    4,
    3,
    'Sichere 2 Kryokristalle für den Hitzeschild',
    'Boreas empfängt den Hilferuf eines Kraftwerks auf Ignaris. Bei 138 °C versagt dein Anzug. Gehe in eine Eishöhle, schalte mit F dein Licht ein und baue die hellblauen Kristalle ab und behalte zwei im Rucksack für die Forschung auf Aether.',
    50,
    { collect: { Kryokristall: 2 } },
  ),
  task(
    'heat',
    4,
    0,
    'Erforsche auf Aether den Hitzeschild',
    'Die Stimmen gehören Menschen, die ihre Körper im Sonnensturm verloren. Nur der Reaktor auf Ignaris hält ihr Archiv am Leben. Erforsche den Hitzeschild mit 2 Kryokristallen und einer Platte. Platten erhältst du beim Händler oder aus 3 Eisen in der Werkstatt. Weitere Kryokristalle findest du nur in Cryons Eishöhlen.',
    100,
    { prepare: 4 },
  ),
  task(
    'siege',
    5,
    4,
    'Befreie das Kraftwerk vom Syndikat',
    'Die Kralle erpresst die Schicht im Kraftwerk. Räume ihr Lager nordöstlich der Landestelle. Der Hitzeschild hält die Lufttemperatur aus. Überquere die Lava auf Basalt. Mit 3 oder Mausrad wechselst du die Waffe.',
    140,
    { defeat: guards('4town4') },
  ),
  task(
    'shift',
    5,
    4,
    'Hole die Schichtleiterin aus dem Lager',
    'Vika versteckt sich am Feuer der Kralle. Sie kennt die Ursache des Ausfalls und weiss, wer Ersatz für die geborstene Kühlleitung herstellen kann.',
    30,
    { target: 'vika' },
  ),
  task(
    'foundry',
    5,
    4,
    'Liefere 2 Wolfram nach Kupfergrat',
    'Nur Wolfram widersteht der Hitze im Reaktorkern. Sammle zwei Einheiten im Freien und bring sie zum Giesser Kord am Südtor von Kupfergrat.',
    40,
    { target: 'kord', cost: { Wolfram: 2 } },
  ),
  task(
    'reactor',
    5,
    4,
    'Starte den Reaktor mit einem Thermalkristall',
    'Kords neue Leitung liegt bereit. Berge in einer Lavahöhle einen Thermalkristall und setze ihn im Kraftwerk ein. Der erste Stromstoss weckt das Archiv. Livs Schwester meldet sich. «Ich konnte euch hören. Die ganze Zeit.»',
    100,
    { target: 'site', cost: { Thermalkristall: 1 } },
  ),
  task(
    'relay',
    5,
    4,
    'Leite die Energie in Schlackentor um',
    'Vika ist zum Südtor von Schlackentor zurückgekehrt. Nur sie darf den Strom vom Kraftwerk an die Relais im Orbit weiterleiten. Lass dir den Anflugcode geben.',
    36,
    { target: 'relay' },
  ),
  task(
    'intercept',
    6,
    5,
    'Zerstöre den Abfangjäger im Orbit',
    'Helix hat einen Abfangjäger vor Erebus-6 geparkt. Fliege mit WASD, beschleunige mit Shift und feuere mit gedrückter linker Maustaste auf das rote Ziel. Unter Schiff kannst du an einem Handelsposten den Doppellaser kaufen.',
    144,
    { defeat: ['5space'] },
  ),
  task(
    'warden',
    6,
    5,
    'Besiege den Archivwächter',
    'Lande mit E. Hinter dem Wächter warten Millionen Stimmen auf einen neuen Träger. Weiche den Salven seitlich aus. Seine zweite Salve kommt schneller, sobald sein Panzer bricht.',
    280,
    { defeat: ['warden'] },
  ),
  task(
    'keeper',
    6,
    5,
    'Suche die Archivarin in Helix',
    'Die Stadt Helix trägt noch den Namen ihrer Gründer. Dort wartet am Südtor Liael. Sie kennt die Schutzschaltung des Archivs.',
    32,
    { target: 'liael' },
  ),
  task(
    'thieves',
    6,
    5,
    'Erobere den gestohlenen Schlüssel zurück',
    'Ein Trupp der Kralle hat den Schlüsselboten auf dem Weg nach Nexus abgefangen. Schalte die Wachen aus, bevor du ihn befreist.',
    66,
    { defeat: guards('5town4') },
  ),
  task(
    'scribe',
    6,
    5,
    'Befreie den Boten am Feuer',
    'Finde Orin im Lager. Er trägt den einzigen Schlüssel zum Archiv und kennt den Ort der Sicherungskopie.',
    30,
    { target: 'orin' },
  ),
  task(
    'copy',
    6,
    5,
    'Sichere die Stimmen in Nexus',
    'Hole einen Energiekern aus einer Höhle. In Nexus erwartet dich die Technikerin Nevi am Südtor, um eine unabhängige Kopie der Stimmen anzulegen.',
    62,
    { target: 'nevi', cost: { Energiekern: 1 } },
  ),
  task(
    'archive',
    6,
    5,
    'Öffne das Archiv',
    'Liv wartet am Funk. «Frag sie, wo sie leben will.» Die Stimme antwortet mit einer Gegenfrage. «Dürfen wir das selbst entscheiden?» Übergib am Terminal den Schlüssel.',
    210,
    { target: 'site' },
  ),
  task(
    'free',
    7,
    0,
    'Erkunde das Erebus-System',
    'Alle Routen bleiben offen. Kehre zu deinen Verbündeten zurück, erfülle Nebenaufträge oder baue mit Lagerhalle, Förderturm, Gewächshaus und Personal deine Kolonie aus.',
    0,
    {},
  ),
]
export type MissionId = (typeof story)[number]['id']
export const stepOf = (id: MissionId) => story.findIndex((m) => m.id === id)
export const completed = (s: Game, id: MissionId) => s.step > stepOf(id)
export const finalStep = stepOf('free')
export const access = [0, 1, 2, 3, 4, 5].map((p) => story.findIndex((m) => m.planet === p))
export const blockaded = (s: Game, planet: number) =>
  story[s.step].id === 'intercept' && planet === story[s.step].planet
export const lockReason = (p: number) => 'Freischaltung nach «' + story[access[p] - 1].title + '»'
export function contactLine(s: Game, id: string) {
  switch (id) {
    case 'mara':
      return completed(s, 'liv')
        ? 'Liv schläft endlich wieder. Danke, dass du sie geholt hast.'
        : 'Die Postfähre liegt westlich von hier. Ich halte das Verbandszeug bereit.'
    case 'liv':
      return 'Da draussen ist noch jemand. Ich traue mich nicht raus.'
    case 'livHome':
      return (
        [
          'Heute Morgen hat meine Schwester die ganze Stadt wachgesungen.',
          'Helix hat meinen Besuch wieder verschoben. Ich warte weiter.',
          'Jeden Abend um acht ruft sie mich an. Manchmal schweigen wir einfach.',
        ][s.ending] ?? 'Falls du meine Schwester hörst, sag ihr, ich habe ihr Lied noch im Kopf.'
      )
    case 'toma':
      return completed(s, 'toma')
        ? 'Die Pumpen laufen. Beim Händler nebenan bekommst du Ersatzteile.'
        : 'Siehst du das trockene Flussbett? Meine Pumpen brauchen Elektronik.'
    case 'juna':
      return completed(s, 'watch')
        ? 'Die Talwacht steht zu ihrem Wort. Unser Südtor bleibt für dich offen.'
        : 'Ennos letzte Meldung kam aus dem Westen.'
    case 'enno':
      return 'Die Wachen haben den Schlüssel. Bitte beeil dich.'
    case 'ennoHome':
      return 'Mein nächster Konvoi fährt mit Begleitschutz. Das habe ich Juna versprochen.'
    case 'sefa':
      return 'Der Jäger hält die Mine besetzt. Ich kriege kaum noch Luft.'
    case 'sarun':
      return completed(s, 'sarun')
        ? 'Dein Ventil hält. Du verbrauchst jetzt weniger Luft.'
        : 'Die Familien brauchen das Logbuch aus der Mine.'
    case 'nima':
      return completed(s, 'lyr')
        ? 'Der Junge ist wieder auf den Beinen. Er fragt nach dir.'
        : 'Hör den Nachtseglern zu. Ihr Ruf verändert sich, wenn das Fieber steigt.'
    case 'edda':
      return completed(s, 'frost')
        ? 'Zwischen Eis und Wind. Dort findest du ihre Stimmen.'
        : 'Meine Heizung ist ausgefallen.'
    case 'elio':
      return completed(s, 'seal')
        ? 'Der Ring hält. Du kannst die Pumpe am Heck einsetzen.'
        : 'Wir flicken Segel, aber mit einer Kupferpresse lässt sich fast alles reparieren.'
    case 'hadi':
      return 'Die Wachen hören jedes Wort. Solange sie da sind, bleibt das Schott zu.'
    case 'salia':
      return completed(s, 'prism')
        ? 'Ich habe die Aufnahme noch im Ohr. Wie viele von ihnen mögen da draussen sein?'
        : 'Für ein gutes Prisma brauchst du Quarz aus den Höhlen. Die Körner im Sand sind zu klein.'
    case 'yli':
      return 'Die hellsten Sporen haben die giftigste Hülle. Im Labor kann man sie voneinander trennen.'
    case 'yrsa':
      return completed(s, 'array')
        ? 'Der Kontakt hält. Zwischen Eis und Wind ist der Empfang jetzt klar.'
        : 'Seit dem Ausfall in Boreas lausche ich jede Nacht dem Rauschen.'
    case 'vika':
      return 'Sie haben die Schicht aus dem Kraftwerk getrieben. Hilf uns, die Wachen loszuwerden.'
    case 'kord':
      return 'Wir giessen hier Ersatzteile für den Ofen. Für die heissesten Stellen nehmen wir Wolfram.'
    case 'relay':
      return completed(s, 'relay')
        ? 'Die Leitung steht. Jetzt können die Stimmen selbst senden.'
        : 'Ich halte die Verbindung offen. Ohne die Wärme aus dem Ofen bleibt das Relais stumm.'
    case 'liael':
      return completed(s, 'copy')
        ? 'Seit der Sicherung kann ich zum ersten Mal wieder schlafen.'
        : 'Wir bewahren die Namen der Menschen, die im Sonnensturm geblieben sind.'
    case 'orin':
      return 'Die Wachen wollen wissen, wo ich den Schlüssel versteckt habe. Halt sie von mir fern.'
    case 'nevi':
      return completed(s, 'copy')
        ? 'Die zweite Kopie läuft unabhängig vom Archiv. Hier ist sie sicher.'
        : 'Unser Speicher braucht eine eigene Energiequelle. In den Krypten liegen noch passende Kerne.'
  }
}
export const endings = [
  [
    'Frontier Alliance',
    'Du verteilst die Stimmen auf die Kolonien. Jedes Wohnmodul wird zur Heimat einer Erinnerung. In Lindenhafen singt Liv das Lied ihrer Kindheit. Aus dem Lautsprecher kommt die zweite Stimme.',
  ],
  [
    'Helix Industries',
    'Helix verspricht neue Körper. Liv sieht ihre Schwester hinter Laborglas. Sie darf die Scheibe berühren, aber die Tür bleibt zu. Du erhältst eine Gewinnbeteiligung von 1 000 CR.',
  ],
  [
    'Orion Research Division',
    'Orion errichtet ein unabhängiges Schutzarchiv. Livs Schwester bekommt die erste eigene Funkfrequenz. Jetzt entscheidet sie selbst, wann sie antwortet. Du erhältst das Forschungsgewehr Echo ∞.',
  ],
]
export const jobs: [string, number, string, number, number][] = [
  ['Letzte Fracht', 0, 'Berge Livs Flugschreiber aus dem Wrack westlich der Station.', 150, 0],
  [
    'Sand im Getriebe',
    1,
    'Finde mit M ein Frachtwrack auf Varkon. Schalte den Plünderer dort aus und sichere mit E am Signal die Fracht. Q markiert Signale im Umkreis von 180 m.',
    240,
    3,
  ],
  [
    'Nimas Saatgut',
    2,
    'Nimm Fasern von Nyxis mit. Baue auf Aether eine Lagerhalle und ein Gewächshaus. Lass bei aktiver Stromversorgung 2 Heilkraut im Lager wachsen. Alle 30 Sekunden gibt es Nachschub. Personal stellst du unter Basis ein.',
    190,
    2,
  ],
  ['Kühlkette', 3, 'Liefere zwei Kryokristalle beim Händler auf Aether ab.', 320, 5],
  ['Glut der Tiefe', 4, 'Verkaufe drei Thermalkristalle an Helix über das Journal.', 440, 1],
  [
    'Ein Licht für Liv',
    5,
    'Berge in den Höhlen von Erebus-6 einen Energiekern und lagere ihn über Schiff → Frachtraum ein. Übergib ihn Liv beim Wohnplatz auf Aether über das Journal. Sie baut damit eine Funkstation für die Stimmen.',
    500,
    0,
  ],
]
