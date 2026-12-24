import { contacts } from './episodes.ts'
import { scriptFor } from './dialogue.ts'
import { transcript, filmIds } from './cinema.ts'
import { story, chapters, stepOf } from './story.ts'
import type { Game } from './state.ts'
import type { Mission } from './mission.ts'

const briefs: [string, string][] = [
  [
    'mara',
    'Deine Fähre ist auf Aether gestrandet. Mara braucht Strom für ein Kind, Toma untersucht den Schaden.',
  ],
  [
    'voss',
    'Im Wartungsbuch steht Tomas Name unter einer fremden Unterschrift. Liv steuert mit der Post auf ein zweites Landelicht zu.',
  ],
  ['carry', 'Liv hat einen Peilsender aus der Post geholt. Ihr Ersatzregler kann deine Fähre retten.'],
  [
    'breach',
    'Juna hat keine Reserve mehr. Die vermeintlichen Wetterbeobachter sind mit Lastwagen vor Lindenhafen aufgetaucht.',
  ],
  [
    'camp',
    'Ana hat die Familien aus dem Bus gerettet. Ihr Kollege Enno und eine Ladung Insulin fehlen. Die Spur führt zur Kralle.',
  ],
  [
    'repair',
    'Der Navigator wurde vor dem Unwetter ausgebaut. Die Kralle arbeitet für Obsidian. Ihre nächste Lieferung geht an Hadis Mine.',
  ],
  [
    'hunter',
    'In der Grube auf Varkon fehlt Maras Kontakt Hadi, der Vater der kleinen Min. Die Miliz kontrolliert die Schächte.',
  ],
  [
    'ledger',
    'Die Waage verrät, dass die Miliz Menschen als Fracht verbucht. Aufseherin Ira bewacht die Gefangenen.',
  ],
  [
    'song',
    'Sefas Gilde hat nie verkauft. Das Siegel wurde mit Glas von Nyxis kopiert. Eine Aufnahme enthält den Ruf eines Nachtseglers.',
  ],
  [
    'tow',
    'Nimas Bruder Ren ist mit der Argo verschwunden. Die Lichtspuren verorten sein Schiff im eigenen Orbit.',
  ],
  [
    'summit',
    'Ein Anschlag bedroht den Gipfel zwischen Sarun und Lyr. Bevor jemand Vergeltung übt, braucht Nima einen belastbaren Zeitablauf.',
  ],
  [
    'polar',
    'Ivens Helfer besassen eine geheime Karte von Boreas auf Cryon. Edda hat die letzte Schicht auf Band festgehalten.',
  ],
  [
    'inquiry',
    'Der Angriff wurde mit einem alten Notruf getarnt. Junas Abzugsbefehl stammt von Voss’ Anschluss. Liv kennt den Weg des Senders.',
  ],
  [
    'heat',
    'Voss ist mit den Flottenschlüsseln entkommen. Auf Ignaris können Vika und Kord ein Gegenfeld bauen.',
  ],
  [
    'foundry',
    'Die Schmelze läuft wieder. Kords Familie war am Tag des Notrufs auf der anderen Seite der Leitung.',
  ],
  [
    'intercept',
    'Die Flotte hat einen Versuch. Über Erebus-6 kann Voss allen sechs Welten die Versorgung abschneiden.',
  ],
  [
    'gate',
    'Orin kennt den Weg durch die Festung. Öffne die Versorgung, schalte die Geschütze aus und sichere das Zivilnetz.',
  ],
  [
    'vossFinal',
    'Die sechs Fähren warten auf freie Fahrt. Veras Band enthält den Satz, der Voss nie erreicht hat.',
  ],
  [
    'home',
    'Der Krieg ist vorbei. Kehre nach Lindenhafen zurück und sprich mit Juna über die ersten freien Fahrten.',
  ],
  ['free', 'Alle sechs Welten sind erreichbar. Die Aufbauhelfer warten an den Landeplätzen.'],
]

const lines = (s: Game, m: Mission) =>
  scriptFor(s, m.at?.[2] ?? contacts[m.target ?? ''] ?? 'Bordlog', m).lines
const entry = (l: { speaker: string; text: string }) => '<p><b>' + l.speaker + '</b>　' + l.text + '</p>'
export function recap(s: Game) {
  const summary = briefs.filter(([id]) => s.step >= stepOf(id)).at(-1)![1]
  const recent = story.slice(Math.max(0, s.step - 3), s.step)
  const last = recent.at(-1)
  return (
    '<div class="briefing recap"><strong>Bisher geschehen</strong><p>' +
    summary +
    '</p>' +
    (last
      ? '<details><summary>Letzte Meldungen</summary>' +
        recent.map((m) => '<h4>' + m.title + '</h4>' + lines(s, m).map(entry).join('')).join('') +
        '</details>'
      : '') +
    '</div>'
  )
}
export function history(s: Game) {
  return chapters
    .map((name, i) => {
      const list = story
        .slice(0, s.step)
        .filter((m) => m.chapter === i)
        .reverse()
      if (!list.length) return ''
      return (
        '<details><summary>' +
        name +
        '　·　' +
        list.length +
        '</summary>' +
        list
          .map((m) => {
            const film =
              filmIds.includes(m.id) && s.seen.includes(m.id) ? transcript(s, m.id).map(entry).join('') : ''
            const choice = m.options?.[s.decisions[m.id] - 1]
            return (
              '<details><summary>' +
              m.chain +
              '　/　' +
              m.title +
              '</summary>' +
              film +
              lines(s, m).map(entry).join('') +
              (choice ? '<p><b>Deine Wahl</b>　' + choice + '</p>' : '') +
              '</details>'
            )
          })
          .join('') +
        '</details>'
      )
    })
    .reverse()
    .join('')
}
