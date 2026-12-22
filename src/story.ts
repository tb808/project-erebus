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
  speech?: string
  action?: string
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
    'Mitten im Anflug hörst du eine Kinderstimme im Funk. Dann fallen beide Triebwerke aus. Zwischen den Trümmern winkt dir eine Sanitäterin zu. Gehe mit WASD zur goldenen Markierung und drücke E. Mit J liest du den Auftrag nach.',
    20,
    {
      target: 'mara',
      speech:
        '«Kurz vor dir ist Livs Postfähre runtergekommen. Sie hat noch gefunkt. Ich brauche einen trockenen Ort für die Verletzten. In deiner Fracht liegt ein kompletter Bausatz.»',
      action: 'Ich richte eine Krankenstation ein',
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
    'Drücke bei Liv E. Für dich selbst benutzt du Medikits mit 4. Fehlt eines, sammle 2 Biomasse und öffne I → Herstellen. Im Wrack liegt ausserdem ihr Flugschreiber. Sieh unter J bei den Nebenmissionen nach.',
    40,
    {
      target: 'liv',
      cost: { Medikit: 1 },
      part: 'Treibstoffpumpe',
      speech:
        '«Danke. Diese Stimme im Funk … das war meine kleine Schwester. Seit zwölf Jahren ist sie tot. Nimm die Pumpe aus meinem Schiff. Toma hat den passenden Regler, wenn du seine Werkstatt wieder ans Netz bringst.»',
      action: 'Liv verbinden und zur Station schicken',
    },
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
    52,
    {
      target: 'toma',
      cost: { Elektronik: 1 },
      part: 'Spannungsregler',
      speech:
        '«Hörst du das? Endlich läuft wieder Wasser. Der Regler gehört dir. Die letzte Zündspule hatte Enno im Gepäck. Frag Hauptfrau Juna in Lindenhafen, wieso sein Konvoi nie hier ankam.»',
      action: 'Elektronik einbauen und Regler nehmen',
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
      speech:
        '«Ich habe Enno geschickt, um die Stimme zu orten. Die Kralle hat ihn entführt. Sie wollen unser Funknetz gegen sein Leben tauschen. Ich habe bis Sonnenuntergang gezögert. Hol ihn da raus.»',
      action: 'Den Gefangenen befreien',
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
      speech:
        '«Die Banditen haben das Signal verkauft. An eine Mine auf Varkon. Diese Spule haben sie für Schrott gehalten. Bring sie zu deiner Fähre. Ich verrate Juna, wo sie den Sender versteckt haben.»',
      action: 'Enno losschneiden und Spule nehmen',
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
      speech:
        '«Enno hat es geschafft. Der Sender steht an unserer Forschungsstation. Wir helfen dir, seine Spur zu verfolgen. Wo sollen meine Leute die Panzerplatten verbauen?»',
    },
  ),
  task(
    'repair',
    1,
    0,
    'Baue alle drei Teile am Heck ein',
    'Pumpe, Regler und Spule liegen für dich bereit. Geh zum Heck der Fähre und drücke E. Unter Schiff kannst du später die Hülle reparieren, den Antrieb verbessern und die Flotte wechseln.',
    90,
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
    120,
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
      speech:
        '«Noch ein Atemzug. Und noch einer. Die Stimme kennt die Namen aller Verschütteten. Helix hat eine Aufnahme in der Mine zurückgelassen. Ich warte am Südtor von Qas Alur.»',
      action: 'Luftleitung anschliessen',
    },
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
    'sarun',
    2,
    1,
    'Teile die Aufnahmen mit Sefa',
    'Überlasse Sefa eine Kopie für die Angehörigen. Im Gegenzug öffnen die Sarun die Route nach Nyxis und verbessern den Luftverbrauch deines Anzugs. Halte Platz für den Filter im Rucksack frei.',
    90,
    {
      target: 'sarun',
      alliance: 'Sarun',
      gift: { Filter: 1 },
      speech:
        '«Zum ersten Mal wissen die Familien, was unter Tage passiert ist. Ich zeige dir den Weg nach Nyxis. Nimm meinen Filter mit. Und lass mich kurz an dein Atemventil.»',
      action: 'Aufnahmen teilen und Bündnis schliessen',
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
    'lyr',
    3,
    2,
    'Bring Nima zwei Heilkräuter nach Luma',
    'Im Ruf des Nachtseglers hört Nima die Stimme eines kranken Jungen. Sammle zwei Heilkräuter bei der Landestelle. In Luma will Nima damit die erste Dosis für ihre Patienten mischen.',
    110,
    {
      target: 'nima',
      cost: { Heilkraut: 2 },
      alliance: 'Lyr',
      gift: { Fasern: 2, Medikit: 2 },
      speech:
        '«Das Fieber sinkt. Ein Junge hat im Schlaf einen Ort im Eis gezeichnet. Boreas, auf Cryon. Wir geben dir Isolierfasern und rufen unsere Freunde auf Meridian. Sie schulden uns noch Titan.»',
      action: 'Den Lyr helfen und Bündnis schliessen',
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
      speech:
        '«Zwei Titanplatten für Nima. Hab mich schon gefragt, wer freiwillig nach Boreas fliegt. Der letzte Eiswanderer hat sein Funkgerät hier verkauft. Er konnte die Stimmen nicht mehr ertragen.»',
      action: '2 Titan für den Polaranzug annehmen',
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
      speech:
        '«Meine Finger … ich spüre sie wieder. Boreas hört drei Kanäle. Der tiefste ist das Eis. Der höchste ist der Wind. Dazwischen hörst du sie alle. Sag ihnen, dass wir noch hier sind.»',
      action: 'Edda behandeln',
    },
  ),
  task(
    'radar',
    4,
    3,
    'Stimme das Radar auf die Stimmen ab',
    'Eddas Hinweis für das Terminal von Boreas lautet «Das Eis liegt ganz unten, der Wind ganz oben. Dazwischen singen die Stimmen.» Nimm für den Hitzeschild 2 Kryokristalle von Cryon mit.',
    130,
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
    'reactor',
    5,
    4,
    'Starte den Reaktor mit einem Thermalkristall',
    'Die Leitung ist wieder frei. Berge in einer Lavahöhle einen Thermalkristall und setze ihn im Kraftwerk ein. Der erste Stromstoss weckt das Archiv. Livs Schwester meldet sich. «Ich konnte euch hören. Die ganze Zeit.»',
    170,
    { target: 'site', cost: { Thermalkristall: 1 } },
  ),
  task(
    'intercept',
    6,
    5,
    'Zerstöre den Abfangjäger im Orbit',
    'Helix hat einen Abfangjäger vor Erebus-6 geparkt. Fliege mit WASD, beschleunige mit Shift und feuere mit gedrückter linker Maustaste auf das rote Ziel. Unter Schiff kannst du an einem Handelsposten den Doppellaser kaufen.',
    180,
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
    'archive',
    6,
    5,
    'Öffne das Archiv',
    'Liv wartet am Funk. «Frag sie, wo sie leben will.» Die Stimme antwortet mit einer Gegenfrage. «Dürfen wir das selbst entscheiden?» Übergib am Terminal den Schlüssel.',
    400,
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
