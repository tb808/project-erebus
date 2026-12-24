import type { Game } from './state.ts'

// The third entry names a real person on the current surface. Voices from
// other locations use the radio and stay off camera.
type Cue = [string, string, string]
export const scenes: Record<string, Cue[]> = {
  voss: [
    [
      'Toma',
      'Das ist der Admiral beim Spind. Früher brachte er uns Post, solange er selbst noch flog.',
      'toma',
    ],
    ['Voss', 'Bei der Ausgabe stellen wir heute keine Fragen. Wer hungrig ist, stellt sich an.', 'opvoss'],
    [
      'Mara · Funk',
      'So hat er damals auch mich durch den Winter gebracht. Vergiss das nicht, wenn du mit ihm redest.',
      'opvoss',
    ],
  ],
  liv: [
    ['Liv', 'Post siebzehn an Süd. Ich bin hinter dem Flügel. Keine Bewegung mehr auf der Strasse.', 'liv'],
    ['Mara', 'Liv, drück die Hand auf die Wunde. Bleib am Gerät.', 'mara'],
    ['Liv', 'Mara? Ich habe dein Paket noch. Tut mir leid, dass es so lange dauert.', 'liv'],
  ],
  convoy: [
    [
      'Nelo · Kabinenfunk',
      'Wenn du zu schnell gehst, bleibe ich stehen. Im Tank schwappt das halbe Trinkwasser der Werft.',
      'escort0',
    ],
    ['Toma', 'Die erste Schicht wartet an der Rampe. Haltet die Strasse frei.', 'toma'],
  ],
  triage: [
    ['Ana', 'Lio, zähl mit mir die Fenster am Bus. Eins. Zwei. Hier fehlt eins.', 'optriage'],
    ['Lio', 'Das habe ich eingeschlagen. Damit du wieder Luft kriegst.', 'lio'],
    ['Juna', 'Der Weg zur Klinik ist frei. Ich bleibe am Tor, bis ihr durch seid.', 'juna'],
  ],
  enno: [
    [
      'Enno',
      'Als ihr geschossen habt, habe ich mich auf die Kiste gelegt. Ich wollte nur, dass die Ampullen heil bleiben.',
      'enno',
    ],
    ['Ana · Funk', 'Du Idiot. Die Ampullen kann ich ersetzen.', 'enno'],
  ],
  sefa: [
    ['Sefa', 'Das Licht da unten bewegt sich. Bitte schreib sie noch nicht ab.', 'sefa'],
    ['Mara · Funk', 'Sag ihr, dass wir im Hangar einen Platz für Hadi freihalten.', 'sefa'],
    ['Sefa', 'Eure Plätze kenne ich. Mein Name stand auch einmal auf einer Liste.', 'sefa'],
  ],
  alias: [
    [
      'Tarek',
      'Seit Monaten kommt keine Kontrolle. Heute wollen gleich zwei Prüfer an meine Waage.',
      'opalias',
    ],
    [
      'Salia · Funk',
      'Lass ihn reden. Wenn er die Dienstmarke sehen will, zeig ihm die Rückseite.',
      'opalias',
    ],
  ],
  refuge: [
    ['Hadi', 'Alle die Augen zu. Wer sie zuerst öffnet, muss dem Fahrer ein Lied vorsingen.', 'escort0'],
    [
      'Sefa',
      'Er spielt mit ihnen. Er hat mir als Kind auf dem Weg in den Schacht dasselbe erzählt.',
      'sarun',
    ],
    ['Hadi', 'Jetzt gehen wir. Bleibt hinter unserem Gast.', 'escort0'],
  ],
  clinic: [
    ['Nima', 'Der Rat lässt die Teller für die Vermissten nach drei Tagen abräumen.', 'nima'],
    ['Yli', 'Du könntest dem Rat sagen, dass du Besuch erwartest.', 'yli'],
    ['Nima', 'Ich erwarte ja Besuch. Jeden Abend.', 'nima'],
  ],
  table: [
    ['Ren · Klinik', 'Wenn ich vor dem Rat die Stimme verliere, liest du dann für mich weiter?', 'nima'],
    ['Nima', 'Ich lese mit dir. Du sagst die Namen, ich sage den Rest.', 'nima'],
  ],
  guest: [
    [
      'Sefa',
      'Vor meiner Abreise hat mir Hadi ein Stück Glas gegeben. Ich solle es hochhalten, wenn mir hier jemand sein Wort gibt.',
      'opguest',
    ],
    ['Nima', 'Dann wird er sehen, dass wir alle durch dasselbe Fenster schauen.', 'nima'],
  ],
  frost: [
    ['Edda', 'Siehst du die Spule? So viele Meter Plastik für sechs Minuten Angst.', 'edda'],
    ['Yrsa', 'Edda, komm nach Frostholm. Ich kann deinen Posten übernehmen.', 'yrsa'],
    ['Edda', 'Wenn du ihn übernimmst, wer hört uns dann von der anderen Seite?', 'edda'],
  ],
  safe: [
    ['Yrsa', 'Auf dem Band liegt der Befehl noch vor dem ersten Schuss.', 'yrsa'],
    ['Edda', 'Wir schicken eine Kopie an Juna. Das Original geht mit dir.', 'eddaPost'],
  ],
  inquiry: [
    ['Juna', 'Hier stand ich, als die Reserve abfuhr. Ich habe ihnen noch nachgewinkt.', 'juna'],
    [
      'Mara',
      'Juna, ich hätte den Wagen auch geschickt. Es stand der Name eines Kindes auf dem Zettel.',
      'mara',
    ],
    ['Juna', 'Dann müssen wir dafür sorgen, dass ein Name allein nie wieder reicht.', 'juna'],
  ],
  face: [
    ['Liv', 'Ich bin auf Empfang. Solange das rote Licht brennt, höre ich jedes Wort.', 'livHome'],
    ['Voss', 'Man hat mir gesagt, der Pilot vom Südhangar hätte Fragen. Ich habe auch eine.', 'opface'],
    ['Voss', 'Wie lange wartet man auf eine Landeerlaubnis, bevor man sie sich selbst erteilt?', 'opface'],
  ],
  shift: [
    ['Vika', 'Wenn ich die Augen schliesse, höre ich noch, wie der Ofen runterkühlt.', 'vika'],
    ['Kord', 'Dann hör genau hin. Das Klacken kommt von den Bolzen. Die kann man ersetzen.', 'kord'],
    ['Vika', 'Die Leute, die diese Bolzen gemacht haben, kann man nicht ersetzen.', 'vika'],
  ],
  recruit: [
    ['Ada', 'Hier ist die Liste der Freiwilligen. Neben jedem Namen steht noch einer.', 'oprecruit'],
    ['Vika', 'Der zweite Name ist die Person, die ihn nach der Landung suchen geht.', 'relay'],
  ],
  scribe: [
    [
      'Orin',
      'Ich habe das Tor vermint. Wenn ihr mich mitnehmt, zeige ich euch, wie man es aufkriegt.',
      'orin',
    ],
    [
      'Juna · Funk',
      'Du zeigst uns zuerst, wie du und die beiden anderen unverletzt hier rauskommen.',
      'orin',
    ],
  ],
  vossFinal: [
    ['Voss', 'Die Stimme der Lotsin. Ich dachte, sie hätte aufgelegt.', 'opvossFinal'],
    [
      'Vera · Tonband',
      'Morgenrot, hören Sie mich noch? Wir haben die Strasse geräumt. Mein Sohn hält die Lampe.',
      'opvossFinal',
    ],
    ['Kord · Funk', 'Ich stand im Regen, bis die Batterien leer waren. Ich war sieben.', 'opvossFinal'],
  ],
  archive: [
    ['Juna · Funk', 'Die Waffen sind unten. Ich habe den Admiral im Blick.', 'opvossFinal'],
    [
      'Voss',
      'Es gibt einen Augenblick, in dem niemand sonst am Schalter steht. Den fürchte ich seit Jahren.',
      'opvossFinal',
    ],
  ],
}

export function callback(s: Game, id: string): Cue | undefined {
  const d = s.decisions
  if (id === 'liv')
    return [
      'Liv',
      d.voss_5 === 1
        ? 'Die drei Frachter haben die Warnung gehört. Ohne sie wäre ich in ihre Spur geraten.'
        : 'Deine Stimme kam noch durch. Ich wollte dir mit dem Flügel antworten.',
      'liv',
    ]
  if (id === 'triage')
    return [
      'Ana',
      d.silent_6 === 1
        ? 'Als die Sirene kam, habe ich den Bus quer gestellt.'
        : 'Die Warnung auf dem stillen Band hat uns gerade noch erreicht.',
      'optriage',
    ]
  if (id === 'inquiry')
    return [
      'Liv',
      d.liv === 1
        ? 'Ich darf wieder fliegen. Diesmal unterschreibe ich für dich.'
        : 'Mein Flugverbot gilt immer noch. Deshalb habe ich gerade Zeit, die Belege zu sortieren.',
      'livHome',
    ]
  if (id === 'archive')
    return [
      'Voss',
      d.vossFinal === 1
        ? 'Beim Tribunal wird man mich nach Vera fragen. Gib ihnen das ganze Band.'
        : 'Die Koalition holt mich ab. Kord soll das Band seiner Mutter zurückbekommen.',
      'opvossFinal',
    ]
  if (id === 'home')
    return [
      'Juna',
      [
        'Die erste Fähre ist ohne Erlaubnis gelandet. Der Fahrer hat trotzdem angerufen, um sich zu bedanken.',
        'Im Lotsenhaus brennt die ganze Nacht Licht. Die erste Treuhänderin hat ihre Schicht an Edda übergeben.',
        'Sechs Schlüssel, sechs Unterschriften. Der erste gemeinsame Beschluss war eine zusätzliche Postlinie.',
      ][s.ending] ?? 'Der letzte Bus ist da.',
      'juna',
    ]
}
