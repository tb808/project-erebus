export type Line = { speaker: string; text: string }
export type Script = { lines: Line[]; options?: string[]; action?: string }

import type { Game } from './state.ts'
import { story } from './story.ts'
export function scriptFor(s: Game, speaker: string): Script {
  const m = story[s.step]
  let text = m.speech ?? m.detail
  if (m.id === 'record')
    text +=
      s.decisions.liv === 1
        ? ' Du hast mir geglaubt. Diesmal fliege ich mit dir.'
        : ' Meine Lizenz bleibt gesperrt. Mehr als das Band kann ich dir nicht geben.'
  if (m.id === 'home')
    text +=
      s.decisions.vossFinal === 1
        ? ' Morgen beginnt das öffentliche Tribunal.'
        : ' Die Koalition hat Voss abgeholt.'
  if (m.id === 'recruit' && s.decisions.sarun === 1) text += ' Hadis Schicht übernimmt solange die Öfen.'
  return {
    lines: text.split(/(?<=\.) (?=.{44})/).map((text) => ({ speaker, text })),
    options: m.options,
    action: m.fit ? 'Montage beginnen' : undefined,
  }
}
