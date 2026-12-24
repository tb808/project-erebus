import type { Game } from './state.ts'
import { story } from './story.ts'
import type { Mission } from './mission.ts'
export type Line = { speaker: string; text: string }
export type Script = {
  lines: Line[]
  options?: string[]
  action?: string
  instrument?: 'F' | 'N'
  seed?: number
  title?: string
}

const exchanges: Record<string, string> = {
  mara: 'Du>Ich sollte nur Fracht abgeben. Was ist mit dem Hangar passiert?~Mara>Als der Blitz einschlug, fiel die Heizung aus. Der Inkubator läuft jetzt über meine Tasche. Siehst du die rote Lampe?~Du>Wie lange haben wir?~Mara>Solange meine Hand die Kurbel dreht.',
  voss: 'Du>Herr Admiral, warum steht Ihre Unterschrift auf der Materialausgabe?~Voss>Weil man einen leeren Teller von der Brücke aus so leicht übersieht.',
  juna: 'Du>Warum rufst du die Reserve nicht zurück?~Juna>Auf dem Papier ist sie schon hier. Die Leitstelle nimmt meine Anrufe nicht mehr an.',
  liv: 'Du>Ich habe die Postboje gefunden. Warum hast du die Fähre neben der Strasse aufgesetzt?~Liv>Auf der Strasse stand ein Bus. Ich hatte genau eine freie Hand und einen einzigen Versuch.~Du>Wer hat das zweite Licht eingeschaltet?',
  carry:
    'Liv>Ich gehe allein die letzten Schritte zu Mara. Gib mir nur kurz die Hand.~Du>Ich warte, bis du bei der Tür bist.',
  toma: 'Du>Der Name auf dem Beleg kann warten. Wie kriegen wir jetzt Wärme in die Wanne?~Toma>Wenn du mein Zittern siehst, nimm mir den Lötkolben weg. Ich habe seit gestern nichts gegessen.',
  dispatch:
    'Du>Ist die Strasse sicher?~Nelo>Ich kenne jede Kurve. Aber ein Stempel macht aus einem Postwagen noch lange keinen Freund.',
  triage:
    'Du>Dein Bruder ist hinter dir. Mara hört über mein Funkgerät mit.~Lio>Du hast gesagt, wir fahren die Strecke zusammen.~Du>Diesmal gehen wir sie zu Fuss. Ich bleibe vorne.',
  enno: 'Du>Ana wartet. Du hast ihr zwei Wochenenden versprochen.~Enno>Und eine Fahrkarte bis ans Meer. Ist sie verletzt?~Du>Sie hat zwölf Menschen aus dem Bus geholt. Jetzt bist du dran.',
  watch:
    'Enno>Hier sind die Ampullen. Bitte zähl nach, bevor du mir den Empfang bestätigst.~Juna>Diesmal liest du mit, was ich unterschreibe.',
  sefa: 'Du>Ich komme wegen Hadi. Seine Tochter ist bei Mara.~Sefa>Mein Bruder hat vor einem Jahr auch Hilfe beantragt. Zurück kam der Preis für einen neuen Förderkorb.',
  miners:
    'Du>Mara hat den Knopf gefunden. Der Wal ist bei Min.~Hadi>Sie hat ihn wirklich bekommen? Dann hat die Post es doch geschafft.',
  sarun:
    'Du>Der Abdruck von Hadis Familie ist älter als euer Vertrag. Wir können den Verkauf anfechten.~Sefa>Und wer sichert den Schacht, wenn der nächste Admiral kommt?',
  clinic:
    'Du>Ich bringe eine Aufnahme mit. Der Ruf im Hintergrund gehört zu euren Nachtseglern.~Nima>Meine Kollegen haben sein Bett schon weitergegeben. Ich weigere mich, dasselbe mit seinem Platz am Tisch zu tun.',
  freight:
    'Du>Ich schleuse die Kapsel ein. Wenn du mich hörst, klopf einmal.~Bordcomputer>Druckausgleich abgeschlossen. Ein Überlebender, unterkühlt. Funk zur Krankenstation von Luma steht.',
  guest:
    'Du>Wie war die Überfahrt?~Sefa>Vier Stunden neben einem Käfig mit brütenden Seglern. Sie haben mehr Angst vor uns als wir vor ihnen.',
  witness:
    'Du>Du hast den Schlüssel für den Ratssaal. Wer war noch vor dir unterwegs?~Olo>Jemand hat meine Uhr verstellt, sagen sie. Dabei verwechselt der Rat seit Jahren seine Zeit mit unserer.',
  treaty:
    'Du>Ich will, dass beide Delegationen hören, was ihr jetzt vereinbart.~Nima>Die Familien vor dem Tor sollen es auch hören. Lass die Türen offen.',
  frost:
    'Du>Ich habe deine Lampe gesehen. Du hättest im letzten Konvoi mitfahren können.~Edda>Ich habe den Konvoi gelenkt. Von dem Stuhl hier aus.',
  inquiry:
    'Du>Die Kennung reicht für einen Verdacht. Das Band belegt, wie die Stimme zusammengesetzt wurde.~Juna>Wir müssen erklären, warum so viele vernünftige Leute trotzdem gehorcht haben.',
  record:
    'Du>Der Lotse von Boreas hat einem alten Notruf vertraut. Was hast du damals mit der Postmarke gemacht?~Liv>Ich habe eine Quittung verlangt. Einmal im Leben war ich gründlich.',
  face: 'Du>Du hast Min als Vorwand benutzt. Hadi war mit deiner Dienstmarke als tot gemeldet. Wusstest du überhaupt, dass das seine Tochter ist?~Voss>Ich kannte den Namen jedes Menschen an Bord der Morgenrot.~Du>Und ihre Namen?~Voss>Ich habe aufgehört zu zählen. In der Nacht, als am anderen Ende keiner mehr antwortete.',
  shift:
    'Du>Wir müssen die Fenster öffnen, bevor der Sauerstoff ausgeht. Was brauchst du dafür?~Vika>Feste Schichten. Zugang zum Lager. Und das Recht, eine Maschine abzustellen, wenn sie einen Menschen gefährdet.',
  foundry:
    'Du>Aus den alten Platten lässt sich noch etwas machen. Erkennst du dieses Zeichen?~Kord>Das hat die Presse meines Vaters hinterlassen. Manchmal hält ein Abdruck länger als ein Schiff.',
  recruit:
    'Du>Ich kann niemanden gleichzeitig an zwei Stellen einsetzen. Wofür meldet ihr euch freiwillig?~Ada>Für den Rückweg. Jemand muss die Leute nach dem Kampf wiederfinden.',
  relay:
    'Vika · Funk>Die letzte Nacht war zum ersten Mal wieder dunkel. Kein brennender Ofen, keine Salven. Nur die Sterne.~Du>Haltet uns den Rückweg frei.',
  scribe:
    'Du>Orin, hier ist die Gruppe vom Lazarett. Was passiert, wenn ich den Deckel anhebe?~Orin>Erst einmal gar nichts. Lass die beiden hinter mir vorbeigehen.',
  vossFinal:
    'Du>Vera wollte dich am Südtor landen lassen. Dein eigener Empfänger hat den letzten Satz abgeschnitten.~Voss>Neunzehn Jahre habe ich auf eine Antwort gewartet. Und dann habe ich genau diese Anlage auf sechs Welten installieren lassen.~Du>Auf der anderen Bahn war ein Schiff voller Familien. Du hast nie nach ihnen gefragt.',
  archive:
    'Juna · Funk>Voss ist entwaffnet. Die sechs Piloten sind noch auf dem Kanal. Sie warten auf deine Entscheidung.~Du>Wenn ich jetzt gehe, wer hört dann den nächsten Notruf?~Edda · Funk>Ich. Und ich gebe die Schicht erst ab, wenn mir jemand antwortet.',
  home: 'Mara · Funk>Hadi hat den Knopf unter dem Ohr gefunden. Er wollte ihn wieder annähen.~Du>Und jetzt?~Mara · Funk>Jetzt hat der Wal ein aufgesticktes Auge. Hadi hält seit einer Stunde ihre Hand.',
}

export function linesFor(s: Game, m: Mission, source: string, voice: string, radio = false): Line[] {
  return source.split('~').map((part) => {
    const i = part.indexOf('>')
    const name = i < 0 ? voice : part.slice(0, i)
    const variants = part.slice(i + 1).split('§')
    return {
      speaker: radio && name !== 'Du' && !name.includes('·') ? name + ' · Funk' : name,
      text: variants[s.decisions[m.field?.branch ?? ''] === 2 ? 1 : 0] ?? variants[0],
    }
  })
}

// Some choices come back in a later chapter, outside the current conversation.
const responses: Record<string, [string, string, string, string]> = {
  stairs: [
    'breach_6',
    'Ana',
    'Ich habe Junas Hände unter dem Dach gesehen. Erst da habe ich mich getraut, den Kopf zu heben.',
    'Mara hat die Gasse frei gehalten. Durch den Spalt konnte ich endlich den Himmel sehen.',
  ],
  patrol: [
    'roof_6',
    'Juna · Funk',
    'Vom Dach aus konnte die Wache dem Kühlwagen bis zur Abzweigung folgen.',
    'Die Wache am Brunnen hat weisse Kreide am Rand der Strasse entdeckt.',
  ],
  enno: [
    'camp_6',
    'Enno',
    'Linie vier! Die fährt hier doch gar nicht. Ana hat dich geschickt!',
    'Den kleinen Bus am Schlüssel hätte ich sogar im Dunkeln erkannt. Ana lebt also!',
  ],
  miners: [
    'hunter_6',
    'Hadi',
    'Mara hat mir Min vorgespielt. Das halbe Lager hat mitgehört. Danach war es hier zum ersten Mal ganz still.',
    'Liv hat mir ihren Bericht vorgelesen. Sie hat das Paket bis zuletzt festgehalten.',
  ],
  alias: [
    'minersHome_6',
    'Tarek',
    'Eine Aushilfe? Du trägst jedenfalls schon mal die richtige Farbe.',
    'Salia hat also ihre Schicht abgegeben. Die hat in elf Jahren noch nie gefehlt.',
  ],
  sarun: [
    'refuge_6',
    'Sefa',
    'Salia hat die Urkunde ins Gildenbuch eingenäht. Jetzt muss der ganze Rat unterschreiben, um sie herauszubekommen.',
    'Hadi verwahrt das Original. Die Kinder lernen gerade, ihre Namen darauf zu lesen.',
  ],
  frost: [
    'fall_6',
    'Edda',
    'Juna hat den Rückruf übernommen. Meine Schwester hat zum ersten Mal eine Nacht durchgeschlafen.',
    'Yrsa hat alle zehn Minuten angerufen. Als ich endlich abnahm, hat sie nur leise gelacht.',
  ],
  array: [
    'runner_6',
    'Yrsa',
    'Der Lotse ist in der Klinik. Die Ärzte lassen uns nur über Funk mit ihm sprechen.',
    'Der Lotse ist in der Gilde. Wir haben den Raum für seine Aussage abgeschirmt.',
  ],
  record: [
    'inquiry_6',
    'Liv',
    'Ana fährt wieder. Zwei von Junas Leuten sitzen jeden Morgen in der ersten Reihe.',
    'Die beiden vor der Klinik lassen nur Mara und die Familien durch. Endlich kann Min schlafen.',
  ],
  face: [
    'record_6',
    'Du',
    'Mara hört uns, Admiral. Erklär ihr selbst, warum ihr Notruf im Wachbuch steht.',
    'Die Talwacht hört mit. Sag ihnen, warum deine Befehle vor dem Angriff eingingen.',
  ],
}
export function scriptFor(s: Game, speaker: string, m = story[s.step]): Script {
  const f = m.field
  if (f) {
    const lines = linesFor(s, m, m.speech!, f.voice, !f.action.startsWith('@'))
    const instrument = f.action === 'F' || f.action === 'N' ? f.action : undefined
    return {
      title: m.chain,
      lines,
      options: m.options,
      action: m.fit ? 'Montage beginnen' : undefined,
      instrument,
      seed: m.id.split('').reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0),
    }
  }
  let text = m.speech ?? m.detail
  if (m.id === 'record')
    text +=
      s.decisions.liv === 1
        ? ' Du hast für mich gebürgt. Ich fliege mit der Staffel, wenn es so weit ist.'
        : ' Meine Lizenz bleibt gesperrt. Ich übernehme die Bodenleitung.'
  if (m.id === 'home')
    text +=
      s.decisions.vossFinal === 1
        ? ' Morgen beginnt das öffentliche Tribunal.'
        : ' Die Koalition hat Voss abgeholt.'
  if (m.id === 'recruit' && s.decisions.sarun === 1) text += ' Hadis Schicht übernimmt solange die Öfen.'
  const lines = linesFor(s, m, exchanges[m.id] ?? '', speaker).filter((l) => l.text)
  if (m.id === 'home') {
    const d = s.decisions
    if (d.pit === 1)
      lines.push({
        speaker: 'Hadi · Funk',
        text: 'Ira trug heute ihren ersten Lohn zur Gilde. Auf der Rückseite des Belegs stand immer noch Mins Name. Sie hat ihn mir ausgeschnitten.',
      })
    if (d.guns_5)
      lines.push({
        speaker: 'Edda · Funk',
        text:
          d.guns_5 === 1
            ? 'Die Liste der Vermissten läuft auf allen Kanälen. Zwei Stimmen haben sich schon selbst von der Liste streichen lassen.'
            : 'Ich habe Veras Band neben die Originalbefehle gelegt. Morgen hören die Familien beide Seiten der Leitung.',
      })
    lines.push({
      speaker: 'Liv · Funk',
      text:
        d.liv === 1
          ? 'Post siebzehn im Anflug. Nur ein Licht. Ich kann bis zum Hangar sehen.'
          : 'Bodenleitung an Post siebzehn. Ich lasse das Licht an, bis auch die letzte Maschine steht.',
    })
  }
  const reply = responses[m.id]
  if (reply && s.decisions[reply[0]])
    lines.unshift({ speaker: reply[1], text: reply[s.decisions[reply[0]] === 1 ? 2 : 3] })
  const prefix = text.match(/^([\p{L} ]+) · /u)
  const who = prefix ? prefix[1] + ' · Funk' : speaker
  lines.push(
    ...text
      .slice(prefix?.[0].length ?? 0)
      .split(/(?<=\.) (?=.{60})/)
      .map((text) => ({ speaker: who, text })),
  )
  return { title: m.chain, lines, options: m.options, action: m.fit ? 'Montage beginnen' : undefined }
}
