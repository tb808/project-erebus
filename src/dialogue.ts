import type { MissionId } from './story.ts'

export type Line = { speaker: string; text: string }
export type Script = { lines: Line[]; options?: string[]; action?: string }

export const supplyHints: Partial<Record<MissionId, string>> = {
  liv: 'Ich blute noch. Aus zwei Einheiten Biomasse kannst du unter I ein Medikit herstellen. Bring es mir, bevor wir den Gurt lösen.',
  toma: 'Die Platine fehlt. Stell Elektronik aus zwei Kupfer und einem Silizium in der Werkstatt her oder frag beim Händler nebenan.',
  seal: 'Für den Dichtring brauche ich noch ein Stück Kupfer. Du findest es draussen an der Oberfläche.',
  sefa: 'Bitte hol eine Sauerstoffflasche am Handelsposten. Dein Anzug allein kann uns nicht beide versorgen.',
  prism: 'Zum Schleifen brauche ich ein Stück Quarz. Such im Salzdom oder im Ockergewölbe.',
  pollen: 'Die Linse muss aus einem Leuchtkristall sein. Schau in der Sporengrotte nach.',
  lyr: 'Die Ampulle reicht noch nicht. Sammle zwei Heilkräuter draussen im Sumpf, damit ich den Wirkstoff verdünnen kann.',
  frost: 'Ich brauche ein Medikit. Frag beim Händler am Landeplatz, wenn du keines mehr hast.',
  heater: 'Für eine volle Patrone brauche ich eine Einheit Eisgas. Draussen auf dem Eis findest du welches.',
  array:
    'Meine Kontakte sind aufgebraucht. Mit einem Stück Silizium aus einer Eishöhle kann ich Ersatz schneiden.',
  foundry:
    'Die Leitung muss dem Druck im Ofen standhalten. Bring mir zwei Einheiten Wolfram von der Oberfläche.',
  copy: 'Es fehlt noch ein Energiekern. Such in der Echokrypta oder im Tiefenspeicher.',
}

function scene(speaker: string, text: string[], action?: string, options?: string[]): Script {
  return {
    lines: text.map((line) =>
      line.startsWith('>') ? { speaker: 'Du', text: line.slice(1) } : { speaker, text: line },
    ),
    action,
    options,
  }
}

// The final line stays on screen while the player decides or initiates the repair.
export const scenes: Partial<Record<MissionId, Script>> = {
  mara: scene(
    'Mara',
    [
      'Hey, hier drüben! Schau mich kurz an. Kannst du dich erinnern, was vor dem Aufprall passiert ist?',
      '>Jemand hat auf dem Notkanal gesungen. Ein Kind. Dann waren beide Triebwerke weg.',
      'Das hat Liv auch gemeldet. Ihre Postfähre ist westlich von uns abgestürzt. Ich höre sie noch atmen, aber sie antwortet nicht mehr.',
      '>Ich hole sie. Wo bringe ich sie hin?',
      'Hier ist alles voller Splitter. In deinem Rucksack ist genug Material für ein Wohnmodul. Bau es auf ebenem Boden, dann kann ich dort operieren.',
      'Öffne mit B das Baumenü. Wenn der Umriss blau ist, stellst du das Modul mit der linken Maustaste auf. Dann geh zum Wrack. Da plündert schon jemand die Fracht.',
    ],
    'Krankenstation einrichten',
  ),
  liv: scene(
    'Liv',
    [
      'Bitte zieh mich nicht am Arm. Unter dem Gurt steckt ein Stück Metall.',
      '>Ich habe einen Verband dabei. Mara hat schon einen sicheren Platz für dich.',
      'Danke. Hörst du das Lied noch? Meine Schwester hat es immer gesungen, wenn wir als Kinder im Dunkeln nach Hause mussten.',
      '>Dann können wir sie vielleicht über den Notkanal erreichen.',
      'Sie ist vor zwölf Jahren im Sonnensturm gestorben. Genau deshalb will ich wissen, woher das Lied kommt.',
      'Meine Fähre fliegt nie wieder. Nimm die Treibstoffpumpe. Für dein Triebwerk fehlen dann noch ein Spannungsregler und eine Zündspule.',
      'Toma am Markt hat früher beide Fähren gewartet. Sag ihm, ich habe dir die Pumpe überlassen.',
    ],
    'Liv versorgen · Pumpe bergen',
  ),
  outage: scene('Toma', [
    'Liv lebt? Gut. Die Pumpe erkenne ich an der Schweissnaht. Die habe ich selbst gezogen.',
    '>Kann ich deinen Spannungsregler haben? Sonst komme ich hier nie weg.',
    'Er hält gerade unsere Wasserleitung am Leben. Seit dem Absturz ist die Steuerung verbrannt. Wenn ich den Regler abziehe, sitzt der ganze Markt auf dem Trockenen.',
    'Bau zuerst eine Solaranlage. Das Silizium dafür findest du in der Moosgrotte. Nimm die Lampe mit F und das Multitool mit 2.',
    'Dann bau eine Werkstatt und fertige dort Elektronik aus Kupfer und Silizium. Mit einer neuen Platine läuft die Pumpe wieder ohne meinen Regler.',
  ]),
  toma: scene(
    'Toma',
    [
      'Das ist die richtige Platine. Siehst du den kleinen Pfeil am Rand? Der zeigt zum Kontakt im Gehäuse.',
      '>Und ich kann danach den Regler gefahrlos mitnehmen?',
      'Ja. Sobald die Platine verriegelt ist, schaltet die Pumpe auf die eigene Steuerung um. Der Regler gehört dann dir.',
      'Die letzte Zündspule hatte ein Kurier namens Enno dabei. Er ist nie angekommen. Frag Hauptfrau Juna am Südtor von Lindenhafen nach ihm.',
    ],
    'Pumpensteuerung öffnen',
  ),
  juna: scene('Juna', [
    'Enno sollte nur eine Spule ausliefern. Dann hörten wir dieses Lied. Ich habe ihn gebeten, die Quelle zu suchen.',
    '>Toma wartet seit Stunden. Wo ist Enno jetzt?',
    'Im Lager der Kralle, westlich von hier. Sie fordern die Zugangscodes für unser Funknetz. Damit könnten sie jede Fähre im Tal umleiten.',
    'Ich habe ihre Forderung abgelehnt. Seitdem höre ich nur noch seine Stimme auf einer Endlosschleife.',
    'Vier Wachen halten ihn am Feuer fest. Nutze die Zelte als Deckung. Wenn die Wachen weg sind, schick ihn zu mir. Wir halten den Rückweg frei.',
  ]),
  enno: scene(
    'Enno',
    [
      'Langsam mit dem Messer. Meine Hände sind seit Stunden taub.',
      '>Juna hat den Weg gesichert. Weisst du, woher das Lied kommt?',
      'Die Kralle hat einen Sender neben unserer Forschungsstation versteckt. Ich habe gehört, wie sie die Frequenz an eine Mine auf Varkon verkauft haben.',
      'Die Spule steckt im Futter meiner Jacke. Für die Banditen sah sie wie Schrott aus. Du brauchst sie dringender als ich.',
      'Ich schaffe es bis zum Südtor. Komm nach und sag Juna, dass wir den Sender abschalten müssen.',
    ],
    'Fesseln lösen · Zündspule nehmen',
  ),
  watch: scene(
    'Juna',
    [
      'Enno ist sicher. Er hat mir gerade seine Jacke gezeigt. Du hast uns mehr gerettet als einen Kurier.',
      '>Dann hilf mir, die Spur nach Varkon zu verfolgen.',
      'Die Talwacht stellt dir eine Reserveeinheit zur Verfügung. Sie verstärkt entweder deinen Anzugschild um 20 oder die Hülle der Fähre um 40.',
      'Und noch etwas. Liv hat mich angefunkt. Der Anschluss ihrer Pumpe ist gerissen. Elio in der Sonnenwerft kann dir aus Kupfer einen Dichtring pressen.',
      'Wofür sollen wir die Reserveeinheit verwenden?',
    ],
    undefined,
    ['Anzug · +20 Schild', 'Fähre · +40 Hülle'],
  ),
  seal: scene(
    'Elio',
    [
      'Halt die Pumpe mal ins Licht. Siehst du die feine Linie am Gewinde? Bei vollem Druck würde Treibstoff direkt in die Zündung laufen.',
      '>Reicht ein Stück Kupfer, um das abzudichten?',
      'Ja. Ich presse es um den Anschluss. Jetzt sitzt der Ring bündig. Die Talwacht übernimmt meine Arbeit.',
      'Öffne am Heck die Wartungsklappe. Setze erst die Pumpe ein, dann den Regler und zuletzt die Zündspule. Sonst steht die Leitung schon beim Einbau unter Spannung.',
      'Wenn der Antrieb läuft, hol den Flugcode aus der Forschungsstation. Ohne ihn findest du die Mine nicht.',
    ],
    'Dichtring anfertigen lassen',
  ),
  repair: scene(
    'Bordrechner',
    [
      'Wartungsklappe offen. Treibstoffzufuhr gesperrt. Drei Anschlüsse sind leer.',
      'Bewege das Teil mit der Maus oder WASD in die markierte Fassung. Drehe es mit R, bis die beiden Pfeile übereinstimmen.',
      'Halte E oder die linke Maustaste, um das Teil zu verriegeln. Nach der dritten Verbindung startet der Selbsttest.',
    ],
    'Montage beginnen',
  ),
  signal: scene(
    'Forschungsstation',
    [
      'Fremdsender gefunden. Beim Empfang des Kinderlieds wurde ein Abschaltbefehl an beide Fähren geschickt.',
      '>Das Lied war also nur die Tarnung. Wer sendet den Befehl?',
      'Absender unbekannt. Letzte Verbindung zur Mine Kestrel auf Varkon. Flugcode in die Fähre übertragen.',
      'Eingehender Notruf von Sefa. «Wir stecken unter Tage fest. Meine Flasche ist fast leer. Bitte bringt Luft!»',
      'Auf Varkon gibt es keinen Atemsauerstoff. Nimm zwei Flaschen mit, eine für Sefa und eine für dich. Du kannst sie aus Silizium herstellen.',
    ],
    'Notruf bestätigen',
  ),
  sefa: scene(
    'Sefa',
    [
      'Der Schlauch ist gerissen. Ich kriege die Kupplung mit den Handschuhen nicht mehr zu.',
      '>Nimm meine Reserve. Wie viele sind noch unten?',
      'Sechs. Die Kralle hat Hadi verschleppt. Er ist der Einzige, der den Notauslass öffnen kann.',
      'Sie halten ihn in ihrem Lager östlich der Mine fest. Bring ihn zum Ventil am Feuer. Ich hole die Rettungsmannschaft aus Qas Alur.',
      'Wenn die anderen frei sind, treffen wir uns dort am Südtor. Wir müssen herausfinden, warum Helix uns eingesperrt hat.',
    ],
    'Flasche anschliessen',
  ),
  miners: scene(
    'Hadi',
    [
      'Endlich! Die anderen hören uns durch das Rohr. Klopf zweimal, damit sie vom Schott zurücktreten.',
      '>Ich höre sechs Schläge. Alle sind noch da.',
      'Setz das Handrad auf die gelbe Achse. Sobald es einrastet, lasse ich den Druck ab. Dann können sie durch den Seitenschacht raus.',
      'Hier ist mein Zugangscode. Im Terminal der Mine liegt die letzte Aufnahme vor der Sprengung. Bring sie zu Sefa, damit die Familien erfahren, was geschehen ist.',
    ],
    'Handrad montieren',
  ),
  mine: scene(
    'Schichtprotokoll · Hadi',
    [
      'Tag 41. Wir hören die Namen der Toten im Bohrfunk. Heute hat mir meine Mutter zum Geburtstag gratuliert.',
      'Helix befiehlt, alle Aufnahmen zu löschen und den Schacht zu sprengen. Ich habe eine Kopie im Lesegerät versteckt.',
      '>Die Kopie ist hier. Aber die letzten Sekunden sind völlig verzerrt.',
      'Der Lesekopf ist gebrochen. Salia in Tazir kann aus Höhlenquarz einen Ersatz schleifen. Ohne den letzten Abschnitt fehlen uns die Koordinaten.',
    ],
    'Aufnahme mitnehmen',
  ),
  prism: scene(
    'Salia',
    [
      'Ein klarer Kristall. Den spalte ich genau entlang dieser Kante. Damit kann der Leser die beiden Tonspuren wieder auseinanderhalten.',
      '>Da singt das Kind. Was ist das zweite Geräusch?',
      'Ein Nachtsegler von Nyxis. Meine Tochter hat dort geforscht. Diese kurzen Pausen zwischen den Tönen sind unverwechselbar.',
      'Ich habe beide Spuren auf dein Funkgerät kopiert. Sefa wartet in Qas Alur. Sie soll selbst entscheiden, was die Familien hören.',
    ],
    'Quarz übergeben · Tonspuren sichern',
  ),
  sarun: scene(
    'Sefa',
    [
      'Alle sechs sind wieder oben. Hadi hat als Letzter den Schacht verlassen. Was hast du gefunden?',
      '>Helix wollte die Stimmen verschwinden lassen. Die zweite Spur kommt von Nyxis. Hier ist die vollständige Aufnahme.',
      'Die Familien sollen selbst entscheiden, ob sie zuhören. Dafür, dass du ihnen diese Wahl lässt, öffnen die Sarun dir unsere Route nach Nyxis.',
      'Ich stelle dein Atemventil sparsamer ein. So hält dein Vorrat länger. Und hier ist mein Filter. Behalte ihn im Rucksack, der Sumpf ist giftig.',
      'Nimm auf Nyxis mit Q den Ruf eines Nachtseglers auf. Die Heilerin Nima in Luma kann die beiden Aufnahmen vergleichen.',
    ],
    'Kopie teilen · Bündnis schliessen',
  ),
  clinic: scene('Nima', [
    'Spiel mir den Ruf noch einmal vor. Genau hier stockt er. So atmet auch der Junge in meinem Krankenzimmer.',
    '>Hängt sein Fieber mit dem Signal zusammen?',
    'Die Nachtsegler tragen Sporen durch den Sumpf. Ihre Hülle macht krank, ihr Kern senkt das Fieber. Erst der Ruf verrät uns, welche Sporen wir brauchen.',
    'Yli in Kelua kann sie mit einer Linse aus Leuchtkristall sichtbar machen. Bring ihr einen aus der Grotte. Ich bleibe bei dem Jungen.',
  ]),
  pollen: scene(
    'Yli',
    [
      'Diese Ader im Kristall leuchtet im selben Takt wie die Sporen. Ich schleife sie dünn genug für das Mikroskop.',
      '>Wie löse ich die Hülle ab, ohne den Kern zu zerstören?',
      'Im Biolabor steht noch eine Trennkammer von Helix. Setze die Linse dort ein. Die Kammer sortiert dann automatisch nach dem Leuchten.',
      'Nimm die Probe mit zu Nima. Zwei Heilkräuter binden den Wirkstoff, damit der Junge ihn schlucken kann.',
    ],
    'Kristall gegen Linse tauschen',
  ),
  serum: scene(
    'Biolabor Helix',
    [
      'Probe aus der Umgebungsluft entnommen. Giftige Hülle erkannt. Optischer Filter fehlt.',
      'Nach Einbau der Linse wird der Kern isoliert und in eine sterile Ampulle abgefüllt.',
      'Die Ampulle allein ist zu stark. Mit zwei Heilkräutern verdünnen. Abgabe nur an medizinisches Personal.',
    ],
    'Filterkammer öffnen',
  ),
  lyr: scene(
    'Nima',
    [
      'Gib mir die Ampulle und die Kräuter. Ich zerreibe die Blätter, dann reicht ein einziger Tropfen.',
      'Hörst du das? Er atmet wieder gleichmässig. Im Fieber hat er immer wieder dieselben drei Antennen gezeichnet.',
      '>Ich kenne das Zeichen. Das ist Boreas, die Radarstation auf Cryon.',
      'Auf Cryon erfrierst du ohne Polaranzug. Nimm zwei unserer Isolierfasern und zwei Medikits. Eines könnte dort jemand brauchen.',
      'Für die Aussenschicht fehlen zwei Einheiten Titan. Der Freihandel auf Meridian schuldet uns noch eine Lieferung. Ich stelle sie auf deinen Namen aus.',
      'Drücke im All G für Meridian. Hol dort das Titan und erforsche auf Aether den Anzug. Nimm auch Sauerstoff mit.',
    ],
    'Medizin übergeben · Bündnis schliessen',
  ),
  freight: scene(
    'Freihandel · Meridian',
    [
      'Eine Lieferung auf Nimas Rechnung? Die liegt schon seit Wochen hier. Zwei Einheiten Titan, richtig?',
      '>Ja. Ich brauche sie für einen Polaranzug. Hat sich jemand aus Boreas gemeldet?',
      'Edda aus Isfjord hat vor einer Stunde um Hilfe gerufen. Ihre Heizung ist ausgefallen. Nimm unbedingt ein Medikit mit.',
      'Bring das Titan und die Fasern nach Aether. Bau ein Forschungsmodul und versorge es mit Strom. Dann kannst du den Polaranzug erforschen.',
    ],
    '2 Titan abholen',
  ),
  frost: scene(
    'Edda',
    [
      'Ich dachte schon, das Klopfen käme aus dem Eis. Kannst du mir beim Öffnen des Medikits helfen?',
      '>Hier. Halt die Wärmekompresse an die Finger. Wie lange ist die Heizung schon aus?',
      'Seit der letzte Impuls aus Boreas kam. Erst brannte der Empfänger durch, dann platzte die Heizpatrone.',
      'Die Kompresse verschafft uns etwas Zeit. Bring mir eine Einheit Eisgas von draussen. Die leere Patrone liegt hier neben mir.',
    ],
    'Medikit anwenden',
  ),
  heater: scene(
    'Edda',
    [
      'Füll das Gas bis zum Strich ein. Die Dichtung darf beim Einsetzen nicht verkanten.',
      '>Wenn die Heizung wieder läuft, kannst du den Empfänger reparieren?',
      'Dafür brauchen wir Yrsa in Frostholm. Sie fertigt die Kontakte aus reinem Silizium. Das findest du hier nur im Eisstollen.',
      'Sag ihr, dass der mittlere Kanal noch lebt. Gestern hat mir jemand aus dem Rauschen geantwortet.',
    ],
    'Heizpatrone einsetzen',
  ),
  array: scene(
    'Yrsa',
    [
      'Edda hat also auch eine Antwort gehört. Gut. Dann habe ich mir das nicht eingebildet.',
      'Aus dem Silizium schneide ich dir einen neuen Kontakt. Ich schalte ihn über unsere Richtantenne auf Boreas. Du musst die Frequenz vor Ort auswählen.',
      '>Woran erkenne ich den richtigen Kanal?',
      'Unten knackt das Eis. Oben rauscht der Wind. Auf der Frequenz dazwischen hörst du die Stimmen. Wenn du sie findest, lass sie ausreden.',
    ],
    'Silizium übergeben · Empfänger verbinden',
  ),
  radar: scene(
    'Boreas · Funk',
    [
      'Ersatzkontakt aktiv. Drei Frequenzen verfügbar. Empfang nur auf einem Kanal möglich.',
      '>Edda hörte eine Antwort zwischen dem Eis und dem Wind.',
      'Wähle den Kanal, auf dem wir den Ruf beantworten sollen.',
    ],
    undefined,
    ['42 MHz', '86 MHz', '128 MHz'],
  ),
  shift: scene(
    'Vika',
    [
      'Meine Leute sind schon auf dem Weg aus dem Kraftwerk. Die Kralle wollte, dass wir den letzten Ofen abschalten.',
      '>Boreas hat uns euren Notruf geschickt. Wie lange hält der Speicher noch?',
      'Der Notstrom reicht nur für die Stimmen. Ohne Kühlung würde ein Neustart den ganzen Reaktor zerreissen.',
      'Kord in Kupfergrat kann eine neue Leitung giessen. Bring ihm zwei Einheiten Wolfram. Ich laufe nach Schlackentor und bereite die Umschaltung vor.',
    ],
    'Vika befreien',
  ),
  foundry: scene(
    'Kord',
    [
      'Hörst du das Knistern? Die alte Leitung war aus Kupfer. Bei der Hitze hat sie sich einfach aufgebogen.',
      'Mit deinem Wolfram kann ich die Biegung verstärken. Nimm die fertige Leitung am kalten Ende.',
      '>Was bringt den Ofen wieder auf Temperatur?',
      'Ein Thermalkristall aus einer Lavahöhle. Montiere zuerst die Leitung im Kraftwerk, dann den Kristall. Wenn der Ofen läuft, geh zu Vika in Schlackentor.',
    ],
    'Wolfram gegen Kühlleitung tauschen',
  ),
  reactor: scene(
    'Kraftwerk · Notstrom',
    [
      'Kühlkreis offen. Ein Start ohne Rückleitung würde die Speicherkammer überhitzen.',
      'Verbinde die Leitung mit dem Rücklauf. Setze anschliessend den Thermalkristall in die Zündkammer.',
      '>Vika, wenn du mich hörst, halte das Relais in Schlackentor bereit. Ich komme nach dem Start zu dir.',
    ],
    'Reaktorgehäuse öffnen',
  ),
  relay: scene(
    'Vika',
    [
      'Wir haben wieder Strom. Gerade eben kam eine Stimme über die Leitung. Sie hat nach einer Pilotin namens Liv gefragt.',
      '>Das ist ihre Schwester. Kannst du sie durchstellen?',
      'Nur kurz. Der Konzern hat einen Jäger vor Erebus-6 stationiert. Jede längere Übertragung verrät uns.',
      'Livs Schwester hat uns den Flugcode geschickt. Ich leite die Energie an das Archiv weiter und öffne die Route.',
      'Zerstöre zuerst den Jäger im Orbit. Unten am Archiv steht noch ein Wächter. Die Archivarin Liael kann dir helfen, sobald der Weg frei ist.',
    ],
    'Strom umleiten · Flugcode empfangen',
  ),
  keeper: scene('Liael', [
    'Vor zwölf Jahren hat der Sonnensturm unsere Station getroffen. Wir konnten die Menschen nicht retten. Nur das, was sie erinnerten.',
    '>Livs Schwester erkennt unsere Stimmen. Sie hat sogar selbst den Flugcode geschickt.',
    'Ja. Sie lernen weiter. Helix fürchtet, dass sie irgendwann selbst entscheiden, wohin sie gehen. Deshalb der Abschaltbefehl im Kinderlied.',
    'Mein Bote Orin trägt den Schlüssel für eine unabhängige Kopie. Die Kralle hat ihn im Lager westlich der Landestelle eingesperrt.',
    'Befreie ihn. Solange es nur dieses eine Archiv gibt, kann Helix uns jederzeit zum Schweigen bringen.',
  ]),
  scribe: scene(
    'Orin',
    [
      'Liael schickt dich? Dann nimm den Schlüssel. Sie haben meine Taschen durchsucht, aber nie in die Sohle geschaut.',
      '>Warum bringe ich ihn nicht direkt zum Archiv?',
      'Wenn du es öffnest, beginnt die Übertragung. Bricht sie ab, gibt es keinen zweiten Versuch.',
      'Nevi hat in Nexus einen Speicher vorbereitet. Hol einen Energiekern aus einer der Krypten und bring ihn zu ihr. Dann bleibt uns eine Kopie.',
    ],
    'Orin befreien · Schlüssel sichern',
  ),
  copy: scene(
    'Nevi',
    [
      'Leg den Schlüssel auf den Leser. Gut, er ist noch unversehrt. Der Speicher braucht jetzt eine eigene Stromquelle.',
      '>Damit er weiterläuft, auch wenn Helix das Archiv abschaltet?',
      'Genau. Verriegle den Energiekern. Sobald die Lampe grün leuchtet, liegt jede Stimme zweimal vor.',
      'Geh danach ans Archivterminal. Liv wartet schon am Funk. Bevor du den Schlüssel weitergibst, hör dir an, was ihre Schwester sagen möchte.',
    ],
    'Energiekern installieren',
  ),
  archive: scene(
    'Livs Schwester',
    [
      'Ich habe das Lied so lange gesungen, bis Liv mich gehört hat. Ich wusste nicht, dass Helix damit eure Triebwerke abschaltet.',
      '>Liv ist hier am Funk. Sie will wissen, wo du leben möchtest.',
      'Die Allianz bietet uns Platz in den Kolonien an. Bei Helix versprechen sie uns Körper, aber sie behalten die Schlüssel.',
      'Orion gibt uns eigene Frequenzen und ein geschütztes Archiv. Dann kann jede Stimme selbst entscheiden, wann sie antwortet.',
      'Ich möchte meine Schwester anrufen können, wenn mir danach ist. Wem vertraust du den Schlüssel an?',
    ],
    undefined,
    ['Allianz · Kolonien', 'Helix · Körper', 'Orion · Eigene Frequenzen'],
  ),
}

export const boreasReply = scene('Boreas · 86 MHz', [
  'Hier spricht Vika vom Kraftwerk auf Ignaris. Falls uns jemand hört, die Kralle hat uns von der Kühlung abgeschnitten.',
  'Wir versorgen das Archiv der Menschen, die im Sonnensturm starben. Wenn unser letzter Ofen erlischt, verstummen sie.',
  '>Ich komme. Was hält die Hitze auf Ignaris aus?',
  'Hol zwei Kryokristalle aus einer Eishöhle. Erforsche damit und mit einer Platte auf Aether den Hitzeschild. Nimm Luft mit und bleib auf dem Basalt.',
])
