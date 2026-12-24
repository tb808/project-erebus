import { rewards } from './economy.ts'
import { chain, guards } from './mission.ts'
const dust = chain(2, 1, 'Unter dem Salz')
const cover = chain(2, 1, 'Schicht ohne Namen')
const vote = chain(2, 1, 'Der Preis des Lichts')
const port = chain(3, 2, 'Zwei Unterschriften')
const rescue = chain(3, 2, 'Die stumme Argo')
const evidence = chain(3, 2, 'Das zweite Siegel')
const ice = chain(4, 3, 'Drei Schläge')
const back = chain(4, 0, 'Die zweite Liste')
export const coalition = [
  dust(
    'hunter',
    'Öffne den Zugang zur Mine',
    'Starte im Cockpit. Wähle auf M Varkon, lande mit E. Die Miliz stört die Notfrequenz der Mine. Vertreibe den Wüstenjäger.',
    { defeat: ['1a'] },
  ),
  dust(
    'sefa',
    'Teile deine Luft mit Sefa',
    'Die Frau an der Schleuse trägt die Abzeichen der Sarun. Schliess deine Reserve an.',
    {
      target: 'sefa',
      cost: { Sauerstoff: 1 },
      speech:
        'Erst verkauft Aegis unsere Schürfrechte, dann schickt sie eine einzige Flasche Luft. Wenn du helfen willst, bring die Förderkörbe wieder hoch.',
    },
  ),
  dust(
    'mine',
    'Lies das verlassene Schichtbuch',
    'Prüfe die Konsole der Mine Kestrel. Vergleiche die Ausfahrten mit den bezahlten Schichten.',
    {
      traces: [
        [-7, -63, 'Schichttafel', 'Vier Chips im Schacht. Die Lampe für die Ausfahrt ist dunkel.'],
        [5, -73, 'Lastzähler', 'Seit einer Woche hängt die Lastanzeige bei drei Personen.'],
      ],
      target: 'site',
      speech:
        'Vier Einfahrten. Keine Rückfahrt. Lohn bereits an Obsidian ausbezahlt. Die Aufzugsteuerung meldet Glasbruch.',
    },
  ),
  dust(
    'prism',
    'Schleife ein Schaltprisma',
    'In den Höhlen wächst Quarz. Salia in Tazir kann daraus einen Lichtleiter für die Mine schneiden.',
    {
      target: 'salia',
      cost: { Quarz: 1 },
      fit: 'crystal',
      speech:
        'Nimm das matte Ende. Durchs klare sehen sie dich vom Wachturm aus. Wenn jemand fragt, du bist heute Prüfer der Salzgilde.',
    },
  ),
  dust(
    'minePower',
    'Schliesse den Schacht ans Netz an',
    'Bringe das Prisma zum Transformator am Eingang. Sobald das Licht angeht, kannst du den Förderkorb bewegen.',
    {
      at: [-11, -67, 'Schachtstrom'],
      fit: 'lens',
      cost: { Aluminium: 1 },
      speech: 'Eine Lampe nach der anderen geht an. Jemand ruft aus dem Schacht nach Hadi.',
    },
  ),
  dust(
    'cage',
    'Entriegle die Notbremse',
    'Das Seil steht unter Spannung. Justiere das Ventil am Förderturm.',
    {
      at: [6, -68, 'Förderkorb'],
      fit: 'valve',
      speech: 'Sefa · Alle drei sind draussen. Die Miliz hat Hadi abgeführt. Geh vor bis zur Schleuse, ich sichere den Rückweg.',
    },
  ),
  dust(
    'minersHome',
    'Bringe die Schicht nach Qas Alur',
    'Bleib mit Sefa und den drei Bergleuten zusammen und begleite sie bis zur Luftschleuse.',
    {
      escort: [6, -68, 'Bergungstrupp', 4],
      at: [116, -80, 'Sammelschleuse'],
      speech:
        'Sefa · Jetzt höre ich dir zu. Hadi sitzt in der Kralle. Unter falschem Namen kommst du an die Wachpläne.',
    },
  ),
  cover(
    'badge',
    'Übernimm die Tarnidentität',
    'Hol die Prüfmarke aus dem Depot der Gilde. Merke dir die Schicht und den Zweck der Kontrolle.',
    {
      at: [109, -80, 'Dienstmarke', 'crate'],
      speech:
        'Prüferin 17. Nachtschicht. Leergewicht der Erzwagen ermitteln. Die Marke öffnet ausschliesslich die Waage.',
    },
  ),
  cover(
    'alias',
    'Täusche den Zollaufseher',
    'Nenne den Auftrag auf der Prüfmarke. Bei einer falschen Antwort bleibt die Waage verriegelt.',
    {
      at: [141, -97, 'Aufseher Tarek', 'person'],
      speech: 'Dich kenne ich nicht. Was willst du um diese Uhrzeit an meinen Wagen?',
      options: ['Treibstoff der Frühschicht.', 'Leergewicht der Nachtwagen.', 'Gefangene übernehmen.'],
      answer: 2,
      hint: 'Dienstmarke · nachts leere Wagen wiegen',
    },
  ),
  cover(
    'ledger',
    'Kopiere die Frachtwaage',
    'Die Wartungsklappe der Waage ist offen. Lies beide Gewichtsspalten.',
    {
      at: [147, -92, 'Frachtwaage'],
      speech:
        'Die Differenz entspricht genau neun Personen. Das Direktorat kauft die Fabriken nach jeder erzwungenen Insolvenz.',
    },
  ),
  cover(
    'pit',
    'Öffne einen Fluchtweg aus der Kralle',
    'Die Eskorte der Miliz hält das Tor. Befreie den Weg zum Zellenblock.',
    {
      defeat: guards('1town4'),
      parley: [366, -100, 'Wachleiterin Ira', 'person'],
      options: ['Lohnbetrug belegen und freien Abzug gewähren', 'Hadi mit Gewalt befreien'],
      hint: 'Waffenruhe mit H · sprich mit Ira oder schalte die Wache aus',
    },
  ),
  cover('miners', 'Öffne Hadis Zelle', 'Drehe die Notentriegelung am Gefangenenlager.', {
    target: 'hadi',
    speech: 'Den Kindern habe ich erzählt, das sei eine Reise. Kannst du so tun, als würdest du uns abholen?',
  }),
  cover(
    'refuge',
    'Schleuse die Familien aus',
    'Führe Hadi und seine Familie zum gesicherten Bus am Rand der Dünen.',
    {
      escort: [389, -101, 'Familie Hadi', 3],
      at: [310, -53, 'Evakuierungsbus', 'pad'],
      speech:
        'Hadi · Hier ist die Originalurkunde. Die Gilde hat nie verkauft. Jemand hat das Siegel kopiert.',
    },
  ),
  vote(
    'sarun',
    'Verhandle den Minenvertrag',
    'Sprich in Qas Alur mit Sefa. Autonomie gewinnt Arbeiter und Soldaten. Eine Barzahlung bewahrt die Neutralität der Sarun.',
    {
      target: 'sarun',
      alliance: 'Sarun',
      options: ['Selbstverwaltung und Beistand', 'Nur Durchflug und ' + rewards.neutrality + ' CR'],
      speech:
        'Ihr braucht Titan. Wir brauchen die Gewissheit, dass wir morgen noch darüber verfügen. Was setzt du unter den Vertrag?',
      gift: { Filter: 1, Sauerstoff: 2 },
    },
  ),
  port(
    'song',
    'Prüfe die Anflugschneise von Luma',
    'Die Fälschung stammt von Nyxis. Scanne mit Q einen Nachtsegler innerhalb von 25 Metern. Die Lyr legen ihre Flugverbote nach seinen Rufen fest.',
    { scan: true },
  ),
  port(
    'clinic',
    'Höre Nimas Bedingungen',
    'Die Lyr kontrollieren die reichsten Docks des Systems. Nima in Luma hat eine Blockade beantragt.',
    {
      target: 'nima',
      speech:
        'Mein Bruder flog den Frachter Argo. Letzte Nachricht aus einem Sarun-Korridor. Ohne seine Stimme kein Gipfel.',
    },
  ),
  port(
    'pollen',
    'Fertige eine Linse für Yli',
    'Bring der zweiten Delegierten einen Leuchtkristall aus der Sporengrotte. Ihre Züchter brauchen freie Häfen.',
    {
      target: 'yli',
      cost: { Leuchtkristall: 1 },
      fit: 'lens',
      speech:
        'Ich verdiene mein Geld mit Saatgut. Bei geschlossenen Docks verrottet es. Bring die Linse ins Labor. Sie trennt Lichtspuren vom Sporenstaub.',
    },
  ),
  port(
    'serum',
    'Rekonstruiere die Flugspur',
    'Setze die Linse im Biolabor ein. Das Spektrum verrät den Kurs des vermissten Frachters.',
    {
      target: 'site',
      speech: 'Der letzte Reflex kam aus dem eigenen Orbit. Die Argo hat Nyxis nie verlassen.',
    },
  ),
  rescue(
    'tow',
    'Finde die Argo im Orbit von Nyxis',
    'Starte am Cockpit. Fliege manuell zur goldenen Markierung im Orbit, bremse und kopple mit E am Frachter an.',
    {
      orbit: true,
      target: 'argo',
      fit: 'pipe',
      speech:
        'Die Schleuse ist verschweisst. Im Wartungsschacht blinkt ein Notsender. Lege eine Brücke zur Bordbatterie.',
    },
  ),
  rescue(
    'freight',
    'Berge die Rettungskapsel',
    'Fliege zur abgetriebenen Kapsel hinter dem Bug und nimm sie mit E an Bord.',
    {
      orbit: true,
      target: 'lifeboat',
      speech:
        'Eine Stimme aus dem Lautsprecher. «Sagt meiner Schwester, der Schreiber hat mich selbst vom Kurs abgebracht.»',
    },
  ),
  port(
    'table',
    'Errichte den neutralen Verhandlungstisch',
    'Lande wieder auf Nyxis. Spanne zwei Fasermatten als schalldichte Wand am Südtor auf.',
    {
      at: [-115, -37, 'Gipfelplatz', 'pad'],
      cost: { Fasern: 2 },
      fit: 'board',
      speech: 'Nima · Er lebt. Dafür hast du meine Stimme. Um die des Rats wirst du kämpfen müssen.',
    },
  ),
  port(
    'guest',
    'Empfange die Delegation',
    'Sefa wartet am Landeplatz. Versprich der Delegation sicheres Geleit.',
    {
      at: [-1, 14, 'Sefa', 'person'],
      speech:
        'Unsere Gastgeber haben Scharfschützen aufgestellt. Wenn ich mich ducke, zieh mich wieder hoch.',
    },
  ),
  port('walk', 'Begleite Sefa zum Gipfel', 'Geh mit der Gesandten bis vor den Verhandlungstisch.', {
    escort: [-1, 14, 'Sefa', 1],
    at: [-115, -34, 'Ehrenwache', 'person'],
    speech: 'Die Wachposten salutieren. Unter der Bank klickt etwas.',
  }),
  evidence(
    'summit',
    'Sichere den Anschlagsort',
    'Halte die Angreifer von der Diplomatin fern. Schütze beide Delegationen.',
    { battle: [-115, -27, 5] },
  ),
  evidence('shard', 'Untersuche den Zünder', 'Berge den Splitter vor dem zerstörten Tisch.', {
    traces: [
      [
        -111,
        -35,
        'Brandspur',
        'Sprengstoff auf der Innenseite der Absperrung. Der Täter gehörte zum Protokoll.',
      ],
      [
        -119,
        -38,
        'Abdruck im Harz',
        'Ein zweites Siegel unter dem Tisch. Das Original ist aus Metall, diese Kopie aus Harz.',
      ],
    ],
    at: [-116, -36, 'Zünder', 'crate'],
    speech: 'Sarun-Wappen. Der Lack ist warm. In der Gravur steht eine Uhrzeit, 08:42.',
  }),
  evidence('witness', 'Befrage den Türhüter', 'Der Türhüter hat die Ausgabe der Siegel überwacht.', {
    at: [-121, -41, 'Türhüter Olo', 'person'],
    speech:
      'Die Gilde kam um neun. Vorher war nur Iven da, um das Protokoll zu schreiben. Er trug Handschuhe.',
  }),
  evidence(
    'audit',
    'Vergleiche die Bordaufnahmen',
    'Die Argo hat den Zünder im Frachtraum gefilmt. Wer hatte vor neun Zugriff?',
    {
      target: 'site',
      speech: '08:42. Eine Regierungsmarke spiegelt sich im Messing. Wessen Zugang sollen wir prüfen?',
      options: ['Sefas Delegation', 'Nimas Bruder', 'Ratsschreiber Iven'],
      answer: 3,
    },
  ),
  evidence(
    'treaty',
    'Vermittle einen Waffenstillstand',
    'Lege die Beweise beiden Seiten vor. Bestimme, wer das gemeinsame Geschwader führt.',
    {
      at: [-115, -35, 'Nima', 'person'],
      speech:
        'Die Waffen schweigen. Aber mein Rat braucht eine Antwort. Wer gibt im Ernstfall den ersten Befehl?',
      options: ['Lyr sichern die Flanke', 'Aegis koordiniert das Feuer'],
    },
  ),
  evidence(
    'joint',
    'Befreie die Funkstation mit den Lyr',
    'Ivens Helfer verbrennen die letzten Akten am Labor. Nimm die Antenne zusammen mit der Hafenwache ein.',
    { battle: [0, -56, 6] },
  ),
  evidence(
    'lyr',
    'Besiegle das Hafenbündnis',
    'Bring Nima die Frequenzlisten der Angreifer. Die Docks öffnen eine Versorgungsstelle.',
    {
      target: 'nima',
      alliance: 'Lyr',
      speech:
        'Wir schicken Schiffe. Aber lies das hier. Jemand hat die Lage eures geheimen Horchpostens auf Cryon mitgeschickt.',
      gift: { Titan: 2, Fasern: 2, Sauerstoff: 3 },
    },
  ),
  ice(
    'polar',
    'Isoliere deinen Anzug',
    'Erforsche den Polaranzug auf Aether oder im Bordlabor. Sorge für eine Flasche Sauerstoff. Die Lyr liefern Fasern und Titan.',
    { planet: 0, prepare: 3 },
  ),
  ice(
    'fall',
    'Verteidige den Horchposten Boreas',
    'Das Direktorat hat alle drei verschlüsselten Landekorridore benutzt. Schlage den ersten Trupp zurück.',
    { battle: [0, -55, 6] },
  ),
  ice(
    'frost',
    'Finde die Funkerin in Isfjord',
    'Edda ist mit einer Splitterwunde geflohen. Versorge sie mit einem Medikit.',
    {
      target: 'edda',
      cost: { Medikit: 1 },
      speech:
        'Sie kannten sogar den Schichtwechsel. Ich habe das Originalband im Dorf versteckt. Ohne Heizung kriegst du es nicht von der Spule.',
    },
  ),
  ice('heater', 'Taue den Bandspeicher auf', 'Fülle Eisgas in die Wärmepatrone neben Eddas Unterschlupf.', {
    at: [-125, 154, 'Heizmantel'],
    cost: { Eisgas: 1 },
    speech: 'Auf der Aufnahme klopft jemand dreimal. Dasselbe Signal wie an der Wetterstation.',
  }),
  ice(
    'runner',
    'Eskortiere Edda nach Boreas',
    'Bring Edda mitsamt Band zum Peilsender und decke ihren Weg.',
    {
      escort: [-125, 151, 'Edda', 1],
      at: [-6, -69, 'Empfangsstation'],
      speech: 'Edda · Ich filtere den Wind. Yrsa hat noch eine Vergleichsaufnahme in Frostholm.',
    },
  ),
  ice(
    'array',
    'Rekonstruiere den Absender',
    'Bring Yrsa Silizium aus dem Eisstollen. Verstärke den alten Kristallempfänger.',
    {
      target: 'yrsa',
      cost: { Silizium: 1 },
      fit: 'crystal',
      speech: 'Wind bei 41. Eis bei 45. Das Klopfen liegt genau dazwischen. Und es kam von Aether.',
    },
  ),
  ice('radar', 'Isoliere das Klopfsignal', 'Stelle die Frequenz in Boreas genau zwischen Wind und Eis ein.', {
    target: 'site',
    speech: 'Trägerwelle wählen. Wind 41, Eis 45.',
    options: ['41 MHz', '43 MHz', '45 MHz'],
    answer: 2,
  }),
  ice(
    'safe',
    'Hole die zweite Liste',
    'Die ausgewertete Welle öffnet das Archiv neben Boreas. Berge die unzensierten Empfangszeiten.',
    {
      traces: [
        [
          -9,
          -67,
          'Abhörklemme',
          'Der Draht führt zur Reserveantenne. Das Signal kam aus der eigenen Zentrale.',
        ],
        [8, -68, 'Kabelrest', 'Nur Admiräle haben Zugriff auf die ungekürzten Listen.'],
      ],
      at: [11, -70, 'Archivschacht', 'crate'],
      speech: 'Befehl zum Abzug der Reserve. Unterzeichnet drei Minuten vor dem Angriff. Kennung VOSS-01.',
    },
  ),
  ice(
    'ice',
    'Sichere Kältespeicher für die Werft',
    'Vor dem Rückflug brauchen wir zwei Kryokristalle für den Hitzeschild. Die Schmelze auf Ignaris hat unsere Werft angefordert.',
    { collect: { Kryokristall: 2 } },
  ),
  back(
    'inquiry',
    'Befrage Juna im Lazarettviertel',
    'Kehre nach Aether zurück. Die Talwacht betreut jetzt Kriegsflüchtlinge. Entscheide, wer von Voss erfährt.',
    {
      target: 'juna',
      speech:
        'Ich habe seinen Befehl ausgeführt. Wer die ganze Liste sendet, verrät auch die Namen meiner Informanten. Dann muss ich meine Truppe zum Schutz abstellen.',
      options: ['Namen schwärzen. Juna bleibt.', 'Alles senden. Zeugen schützen.'],
    },
  ),
  back('record', 'Lass Liv das Band prüfen', 'Liv hat Voss schon vor dem ersten Angriff gehört.', {
    target: 'livHome',
    speech:
      'Er hat den Peilsender damals persönlich abgeholt. Er wartet in der Wetterstation. Nimm meine Aufnahme mit.',
  }),
  back('face', 'Stelle Voss zur Rede', 'Spiele dem Admiral die beiden Bänder vor.', {
    at: [-2, -69, 'Admiral Voss', 'person'],
    speech:
      'Drei Schläge. Unser altes Zeichen für freie Bahn. Ich hätte wissen müssen, dass Edda noch mit Band arbeitet.',
  }),
  back(
    'betrayal',
    'Durchbrich die Nachhut',
    'Voss flieht mit den Flottenschlüsseln. Befreie die Funkstation, bevor seine Nachhut den Sender zerstört.',
    { battle: [0, -55, 8] },
  ),
  back(
    'heat',
    'Erforsche den Hitzeschild',
    'Nutze die Kryokristalle und eine Platte im Forschungslabor. Die Flotte sammelt sich auf Ignaris.',
    { prepare: 4 },
  ),
]
