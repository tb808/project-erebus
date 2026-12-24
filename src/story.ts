import { payout, rewards } from './economy.ts'
import type { Game } from './state.ts'
import { aether } from './aether.ts'
import { coalition } from './coalition.ts'
import { expand } from './episodes.ts'
import { front } from './front.ts'
export { guards, stationId } from './mission.ts'
export const chapters = [
  'I · Gestrandet',
  'II · Unter Belagerung',
  'III · Die verlorene Kolonie',
  'IV · Ein zerbrechliches Bündnis',
  'V · Der Verrat',
  'VI · Vorbereitung auf den Krieg',
  'VII · Der letzte Planet',
  'Epilog · Nach dem Krieg',
]
export const originalStory = [...aether, ...coalition, ...front]
export const story = expand(originalStory)
export type MissionId = string
const index = new Map(story.map((m, i) => [m.id, i]))
export function stepOf(id: string) {
  const step = index.get(id)
  if (step === undefined) throw Error('Unbekanntes Ziel ' + id)
  return step
}
export const completed = (s: Game, id: string) => s.step > stepOf(id)
export const finalStep = stepOf('free')
export const access = [0, 1, 2, 3, 4, 5].map((p) => story.findIndex((m) => m.planet === p))
export const blockaded = (s: Game, p: number) => p === 5 && story[s.step].id === 'intercept'
export const lockReason = (p: number) => 'Freischaltung nach «' + story[access[p] - 1].title + '»'
export function contactLine(s: Game, id: string) {
  const lines: Record<string, string> = {
    hadiHome:
      'Min schläft, wenn ich ihr die Haltestellen der Post vorlese. Seit heute reicht die Liste bis zum Meer.',
    opvoss: 'Eine warme Mahlzeit pro Schicht. Stell dich bei Toma an, er hat die Liste.',
    opdispatch: 'Ich prüfe noch die Bremsen. Ruf mich, wenn der Tank dicht ist.',
    opalias: 'An der Waage brauche ich eine Dienstmarke. Die Gilde gibt sie aus.',
    opguest: 'Ich bleibe am Landeplatz, bis der Rat uns einen sicheren Weg zum Saal garantiert.',
    opwalk: 'Für die Delegationen halten wir den Eingang jederzeit frei.',
    opwitness: 'Alle Ankünfte sind mit Ortszeit eingetragen. Die Uhr am Tor geht nach dem Stand der Sonne.',
    opface: 'Bring mir das Original. Kopien habe ich hier selbst genug.',
    oprecruit: 'Meine Leute brauchen eine verlässliche Einteilung für die nächste Schicht.',
    oparm: 'Zähl die Kisten, bevor ihr abfliegt. Auf der anderen Seite gibt es keinen Nachschub.',
    opvossFinal: completed(s, 'vossFinal')
      ? 'Ich bleibe hier, bis die Wache mich mitnimmt.'
      : 'Ich will den Rest der Aufnahme hören.',
    eddaPost: 'Ich nehme die Nachtschicht. Wenn wir am Ende der Schicht schweigen, ruft Yrsa sofort zurück.',
    mara: completed(s, 'evac')
      ? 'Ana geht ohne Krücken. Sie will wieder fahren.'
      : 'Der Inkubator darf keine Minute ohne Strom bleiben.',
    juna: completed(s, 'inquiry')
      ? s.decisions.inquiry === 2
        ? 'Meine Leute bewachen jetzt die Zeugen.'
        : 'Deine Diskretion hat meine Leute gerettet.'
      : completed(s, 'watch')
        ? 'Am Südtor steht wieder eine Wache.'
        : 'Voss hat jede zweite Streife gestrichen.',
    livHome:
      s.decisions.liv === 1
        ? 'Du hast damals für mich gebürgt. Wenn du mich brauchst, komme ich.'
        : 'Die Untersuchung läuft noch. Ich darf nicht mehr fliegen.',
    toma: completed(s, 'repair')
      ? 'Die Pumpe klingt wie ein alter Bus. Das ist ein Kompliment.'
      : 'Strom, Schub, Kurs. Immer in dieser Reihenfolge.',
    sarun: !completed(s, 'sarun')
      ? 'Ich bleibe bei meiner Schwester an der Schleuse, bis wir über die Zukunft der Grube entscheiden.'
      : s.decisions.sarun === 1
        ? 'Unsere Schicht baut jetzt für die Flotte.'
        : 'Unsere Gruben bleiben unabhängig.',
    nima: completed(s, 'lyr')
      ? 'In Luma weht jetzt auch eure Flagge.'
      : 'Der Rat will Frieden. Aber um welchen Preis?',
    ennoHome: 'Wieder auf Tour. Diesmal schaue ich auch unter die Kisten.',
    relay: 'Das Werk läuft. In der zweiten Schicht stehen wir Wache.',
  }
  if (s.ending >= 0 && id === 'juna')
    return s.decisions.vossFinal === 1
      ? 'Der Prozess wird auf allen sechs Welten übertragen.'
      : 'Voss sitzt unter Bewachung der Koalition.'
  return (
    lines[id] ??
    (s.ending >= 0
      ? endings[s.ending][1]
      : 'Auf dem öffentlichen Kanal hörst du nur die Hälfte der Geschichte.')
  )
}
export const endings = [
  [
    'Freie Fahrt',
    'Der Schalter schmilzt. Die erste freie Fähre startet ohne Erlaubnis. Die Häfen koordinieren ihre Fahrten jetzt per Funk.',
  ],
  [
    'Treuhand',
    'Die zivilen Lotsen übernehmen die Zentrale. Der erste Frachter bringt Medikamente und ' +
      rewards.trusteeship +
      ' CR Bergelohn.',
  ],
  [
    'Sechs Schlüssel',
    'Jede Welt erhält eine Stimme. Kein einzelner Admiral kann die Wege schliessen. Die Techniker überlassen dir das Forschungsgewehr Echo ∞.',
  ],
]
export const jobs: [string, number, string, number, number][] = [
  ['Letzte Fracht', 0, 'Berge Livs Flugschreiber aus dem Wrack westlich der Station.', payout(150), 0],
  [
    'Sand im Getriebe',
    1,
    'Finde mit M ein Frachtwrack auf Varkon. Schalte den Plünderer dort aus und sichere mit E am Signal die Fracht. Q markiert Signale im Umkreis von 180 m.',
    payout(240),
    3,
  ],
  [
    'Nimas Saatgut',
    2,
    'Nimm Fasern von Nyxis mit. Baue auf Aether eine Lagerhalle und ein Gewächshaus. Lass bei aktiver Stromversorgung 2 Heilkraut im Lager wachsen. Alle 30 Sekunden gibt es Nachschub. Personal stellst du unter Basis ein.',
    payout(190),
    2,
  ],
  ['Kühlkette', 3, 'Liefere zwei Kryokristalle beim Händler auf Aether ab.', payout(320), 5],
  ['Glut der Tiefe', 4, 'Verkaufe drei Thermalkristalle an Helix über das Journal.', payout(440), 1],
  [
    'Ein Licht für Liv',
    5,
    'Berge in den Höhlen von Erebus-6 einen Energiekern und lagere ihn über Schiff → Frachtraum ein. Übergib ihn Liv beim Wohnplatz auf Aether über das Journal. Sie baut damit eine zivile Funkstation.',
    payout(500),
    0,
  ],
]
