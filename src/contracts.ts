import { expeditions, type Site } from './expeditions.ts'
import type { Game } from './state.ts'

type Action = 'scan' | 'collect' | 'repair' | 'free' | 'send'
type Stage = {
  action: Action
  label: string
  guards: string[]
  fit?: 'board' | 'pipe' | 'coil' | 'valve' | 'lens'
  boss: boolean
}
export type Contract = {
  id: string
  index: number
  client: string
  title: string
  brief: string
  thanks: string
  reward: number
  base: Site
  area: Site
  stages: Stage[]
  enemies: number
}

// Each row assigns one of the four outlying posts and a different combat site.
// The corner rotates between assignments from world to world.
type Brief = [number, string, string, string, string, string]
const briefs: Brief[][] = [
  [
    [
      1,
      'Ada Ried',
      'Die letzte Postkiste',
      'Ein Lastensegler ist abgestürzt. Lies sein Notsignal aus und bring mir die verschlossene Postkiste.',
      'Postkiste',
      'Drei Jahre lang hat meine Schwester jeden Sonntag geschrieben. Sie liegen alle hier drin.',
    ],
    [
      8,
      'Silas Kern',
      'Blindflug',
      'Die Kralle blendet unsere Landefähren. Tausche die Richtlinse und trenne die Störspule vom Netz.',
      'Richtlinse',
      'Die erste Fähre hat gerade die Piste gefunden.',
    ],
    [
      15,
      'Yara Dorn',
      'Zwei freie Sitze',
      'Zwei Sanitäter sitzen fest. Öffne das Sperrschloss und gib beiden die Route zum Rettungsboot.',
      'Ivo und Fen',
      'Die beiden sind an Bord. Jetzt kann ich mit der Nachtschicht anfangen.',
    ],
    [
      19,
      'Nils Arven',
      'Notkanal Sieben',
      'Im Tal ist der Funk tot. Starte das Relais, halte die Leitung und sende die Flutwarnung.',
      'Flutwarnung',
      'Alle drei Weiler haben geantwortet. Die Boote sind unterwegs.',
    ],
  ],
  [
    [
      9,
      'Reva Sol',
      'Unter rotem Sand',
      'Ein Frachter mit den Lohnlisten der Mine ist verschollen. Scanne das Wrack und sichere das versiegelte Register.',
      'Lohnregister',
      'Hier stehen sogar die unbezahlten Nachtschichten drin. Das wird teuer für die Gilde.',
    ],
    [
      16,
      'Jaro Venn',
      'Tote Frequenz',
      'Unser Brunnen empfängt fremde Steuerbefehle. Richte den Empfänger aus und ersetze seine Spule.',
      'Empfängerlinse',
      'Das Ventil gehorcht uns wieder. Die Zisternen füllen sich.',
    ],
    [
      18,
      'Suri Falk',
      'Kettenbruch',
      'Die Wachleute halten zwei Sprengmeister fest. Knacke den Zellenverschluss und zeig beiden den Fluchttunnel.',
      'Ari und Nel',
      'Sie haben den Tunnel hinter sich versiegelt. Die Wache kann ihnen nicht folgen.',
    ],
    [
      5,
      'Tarek Olt',
      'Staubfront',
      'Ein Sandsturm kommt über den Pass. Schalte die Bake ein und übermittle den Minenkonvois die neue Route.',
      'Konvoiroute',
      'Der letzte Raupenschlepper hat die Schlucht verlassen.',
    ],
  ],
  [
    [
      21,
      'Enya Ril',
      'Samen der Flut',
      'Spüre den abgestellten Kühlbehälter per Scan auf und berge die letzte Saat der Uferbäume.',
      'Saatkapsel',
      'Die Schale ist noch kalt. Wir können am alten Ufer neu pflanzen.',
    ],
    [
      19,
      'Oren Tal',
      'Schwarzes Wasser',
      'Die Wasserwacht hat den Filter abgeschaltet. Kalibriere die Prüflinse und setze die Pumpenspule ein.',
      'Prüflinse',
      'Das Wasser ist wieder klar. Siehst du die kleinen Fische am Steg?',
    ],
    [
      5,
      'Mika Nao',
      'Keine Antwort',
      'Zwei Pilzsammler wurden eingesperrt. Überbrücke das Schloss und rufe sie einzeln zum Boot.',
      'Uma und Teo',
      'Die beiden haben ihre Körbe mitgebracht. Zum ersten Mal seit Tagen gibt es Suppe.',
    ],
    [
      3,
      'Lio Sen',
      'Das grüne Leuchtfeuer',
      'Nimm den Notsender in Betrieb und halte die Stellung, bis du die Karte der sicheren Furten senden kannst.',
      'Furtenkarte',
      'Wir haben die Karte. Diesmal kommen die Kinder mit trockenen Füssen nach Hause.',
    ],
  ],
  [
    [
      19,
      'Kaja Eis',
      'Unter dem Eis',
      'Scanne die Spur des verlorenen Forschungsschiffs. Wir brauchen den Kernspeicher aus der Kältekammer.',
      'Kernspeicher',
      'Die Messreihe ist vollständig. Jetzt wissen wir, wann das Eis wieder trägt.',
    ],
    [
      1,
      'Bo Hagen',
      'Polarnacht',
      'Die Richtoptik ist vereist. Justiere die Linse und wechsle die Spule der Heizung.',
      'Enteisungslinse',
      'Die Fenster tauen schon auf. Ich hatte den Horizont fast vergessen.',
    ],
    [
      8,
      'Ilva Aro',
      'Weisser Atem',
      'Zwei Techniker sind im Frost eingeschlossen. Repariere den Türkontakt und schicke beide zur Wärmekapsel.',
      'Pia und Jon',
      'Beide sind warm und wach. Jon fragt schon nach seiner Schicht.',
    ],
    [
      15,
      'Mats Nord',
      'Eisbruch',
      'Halte den Funkposten gegen die Garde. Der Eisrand bricht. Die Warnung muss alle Aussenlager erreichen.',
      'Eiswarnung',
      'Alle Lager melden sich von der oberen Terrasse. Die alte steht schon unter Wasser.',
    ],
  ],
  [
    [
      1,
      'Dara Glut',
      'Das letzte Gussstück',
      'Scanne den abgestürzten Transporter und hole den einzigen Druckguss für den neuen Ofen zurück.',
      'Druckguss',
      'Keine Risse. Wir können den Ofen morgen anheizen.',
    ],
    [
      9,
      'Keno Stahl',
      'Überdruck',
      'Die Kühlung ist ausser Betrieb. Richte den Wärmesensor ein und montiere die Reservespule.',
      'Sensorlinse',
      'Der Druck sinkt. Wir können die Mannschaft wieder in die Halle lassen.',
    ],
    [
      16,
      'Ayla Rost',
      'Schichtende',
      'Die Garde hat zwei Schweisser als Geiseln genommen. Öffne die Sperre und gib ihnen das Evakuierungssignal.',
      'Kim und Noa',
      'Sie sind durch den Ascheregen gekommen. Die Schutzanzüge haben gehalten.',
    ],
    [
      23,
      'Rik Asche',
      'Glutregen',
      'Aktiviere die Notfrequenz und schütze den Sender. Die Schmelzer warten auf den Befehl zum Abzug.',
      'Räumungsbefehl',
      'Die letzte Lore ist draussen. Der Ofen kann abkühlen.',
    ],
  ],
  [
    [
      9,
      'Nia West',
      'Gelöschte Namen',
      'Scanne das Archivsignal und hole die Passagierliste. Die Namen der Evakuierten wurden aus dem Netz gelöscht.',
      'Passagierliste',
      'Sechs Familien haben ein Lebenszeichen. Ich rufe die nächste gleich an.',
    ],
    [
      15,
      'Emil Korr',
      'Falsche Sterne',
      'Der Störsender projiziert falsche Leitsterne. Korrigiere die Linse und ersetze die Feldspule.',
      'Projektorlinse',
      'Die Sterne stehen wieder richtig. Unser Pilot hat die Schleuse im Blick.',
    ],
    [
      23,
      'Tess Orlo',
      'Die letzten Lotsen',
      'Zwei Lotsen sind in Gewahrsam. Setze die Sperrplatine zurück und bring beide auf den Fluchtweg.',
      'Sol und Kai',
      'Die Lotsen sitzen am Pult. Der Korridor ist offen.',
    ],
    [
      1,
      'Val Rin',
      'Offener Himmel',
      'Schalte den Sender ein und halte ihn gegen die Leibwache. Übertrage die Freigabe an die zivile Flotte.',
      'Flugfreigabe',
      'Auf dem Radar drehen gerade hundert Schiffe nach Hause ab.',
    ],
  ],
]

export const contracts: Contract[] = briefs.flatMap((planet, p) =>
  planet.map(([destination, client, title, brief, item, thanks], type) => {
    const index = p * 4 + type,
      id = 'contract' + index
    const stages: Stage[] = []
    const stage = (
      action: Action,
      label: string,
      count: number,
      fit?: Stage['fit'],
      boss = false,
    ): Stage => ({
      action,
      label,
      fit,
      boss,
      guards: Array.from({ length: count }, (_, i) => id + 'wave' + stages.length + 'guard' + i),
    })
    if (type === 0) {
      stages.push(stage('scan', 'Peilsignal', 4))
      stages.push(stage('collect', item, 5))
    } else if (type === 1) {
      stages.push(stage('repair', item, 5, 'lens'))
      stages.push(stage('repair', 'Feldspule', 6, 'coil'))
    } else if (type === 2) {
      stages.push(stage('repair', 'Sperrplatine', 4, 'board'))
      for (const name of item.split(' und ')) stages.push(stage('free', name, 4))
    } else {
      stages.push(stage('send', 'Notsender starten', 4))
      stages.push(stage('repair', 'Signalverstärker', 5, 'board'))
      stages.push(stage('send', item + ' senden', 6, undefined, true))
    }
    const corner = [0, 4, 20, 24][(type + p) % 4]
    return {
      id,
      index,
      client,
      title,
      brief,
      thanks,
      reward: [500, 650, 800, 1000][type],
      base: expeditions[p][corner]!,
      area: expeditions[p][destination]!,
      stages,
      enemies: stages.reduce((n, a) => n + a.guards.length, 0),
    }
  }),
)
export const localContracts = (p: number) => contracts.slice(p * 4, p * 4 + 4)
export const trackedContract = (s: Game) =>
  s.mode === 'land' && s.waypoint.startsWith('contract')
    ? contracts.find((c) => c.id === s.waypoint && Math.floor(c.index / 4) === s.p)
    : undefined
export const phase = (s: Game, c: Contract) => s.contracts[c.index]
export const stageOf = (s: Game, c: Contract) => c.stages[phase(s, c) - 1]
export const returning = (s: Game, c: Contract) => phase(s, c) === c.stages.length + 1
export const paid = (s: Game, c: Contract) => phase(s, c) === c.stages.length + 2
export const actionId = (s: Game, c: Contract) => c.id + 'action' + phase(s, c)
export const remaining = (s: Game, c: Contract) =>
  stageOf(s, c)?.guards.filter((id) => !s.dead.includes(id)) ?? []
export function contractTarget(s: Game, c: Contract) {
  if (!stageOf(s, c)) return c.id
  return remaining(s, c)[0] ?? actionId(s, c)
}
export function instruction(s: Game, c: Contract) {
  if (paid(s, c)) return 'Abgeschlossen'
  if (returning(s, c)) return 'Belohnung abholen · ' + c.client
  const stage = stageOf(s, c)
  if (!stage) return 'Mit ' + c.client + ' sprechen'
  const left = remaining(s, c).length
  return (
    'Welle ' +
    phase(s, c) +
    '/' +
    c.stages.length +
    ' · ' +
    (left
      ? 'Noch ' + left + ' Gegner'
      : (stage.action === 'scan' ? 'Q · Scan · ' : stage.action === 'free' ? 'E · Befreie ' : 'E · ') +
        stage.label)
  )
}
