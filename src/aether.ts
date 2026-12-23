import { chain, guards } from './mission.ts'
const first = chain(0, 0, 'Schichtwechsel')
const current = chain(0, 0, 'Strom für die Nacht')
const road = chain(0, 0, 'Die letzte Post')
const alarm = chain(1, 0, 'Notkanal neun')
const build = chain(1, 0, 'Ein Dach für Lindenhafen')
const raid = chain(1, 0, 'Der doppelte Boden')
export const aether = [
  first(
    'mara',
    'Melde dich bei Mara',
    'Deine Kestrel bleibt am Boden. Toma hat drei Baugruppen abgeklemmt. Geh mit WASD zum Sanitätsposten und sprich Mara mit E an.',
    {
      target: 'mara',
      speech:
        'Noch ein Aegis-Overall. Gut. Kannst du Wände aufstellen? Die Station darf den Inkubator keine Nacht mehr im Regen lassen.',
    },
  ),
  first(
    'shelter',
    'Baue eine Notunterkunft',
    'Öffne B, wähle Wohnmodul und platziere es auf freiem Boden ausserhalb des Hangars. E füllt dort Leben und Luft auf.',
    { build: 0 },
  ),
  first(
    'voss',
    'Hol den Schichtplan beim Admiral',
    'Am Markt koordiniert Voss die Hilfe für die Randkolonien.',
    {
      at: [37, 2, 'Admiral Voss', 'person'],
      speech:
        'Hab selbst mal Kisten getragen. Hier, nimm meine letzte Ration. Und lass die zweite Ausfertigung des Schichtplans weg. Zwei Listen bringen nur Streit.',
      gift: { Medikit: 1 },
    },
  ),
  first(
    'juna',
    'Triff die Kommandantin am Südtor',
    'Lindenhafen liegt im Nordwesten. Juna führt die Talwacht. Auf M kannst du ihren Posten markieren.',
    {
      target: 'juna',
      speech:
        'Voss hat die Reserve abgezogen. Jetzt fehlt mir Liv, die Monteurin der Postfähre. Ihr letztes Signal kam vom Wrack.',
    },
  ),
  first(
    'track',
    'Suche die abgerissene Funkboje',
    'Folge der Spur vom Südtor zum Hang. Eine orange Boje sendet auf Livs Frequenz.',
    {
      traces: [
        [-110, -64, 'Radspuren', 'Tiefes Profil. Die Postfähre hat vor dem Start einen Wagen gestreift.'],
        [
          -76,
          -42,
          'Gelber Lack',
          'Die Farbreste passen zu Livs Werkzeugkasten. Ihre Funkboje muss in der Nähe sein.',
        ],
      ],
      at: [-64, -38, 'Postboje 17', 'crate'],
      speech:
        'Kratzer am Verschluss. Eine Schleifspur führt zum Wrack. Hinter der Tragfläche bewegt sich jemand.',
    },
  ),
  first(
    'raider',
    'Gib Liv Deckung am Wrack',
    'Ein Plünderer durchsucht die Post. Ziele mit Rechtsklick, feuere links und lade mit R nach.',
    { defeat: ['0b'] },
  ),
  first(
    'liv',
    'Löse Livs Gurt',
    'Verbrauche ein Medikit am Wrack. Liv hat dienstliche Post geöffnet. Entscheide, wem du ihren Fehler meldest.',
    {
      target: 'liv',
      cost: { Medikit: 1 },
      speech:
        'Eine versiegelte Kiste hat getickt. Ich hab sie aufgebrochen. Nur ein Peilsender, aber dafür nehmen sie mir die Lizenz.',
      options: ['Ich stehe für dich ein.', 'Ich muss den Bruch melden.'],
    },
  ),
  first(
    'carry',
    'Bring Liv zur Sanitätsstation',
    'Führe Liv am Schutt vorbei. Bleib bei ihr und melde euch gemeinsam am Zelt.',
    {
      escort: [-47, -28, 'Liv', 1],
      at: [-1, 14, 'Aufnahme Süd'],
      speech: 'Mara übernimmt Liv. Im Werkzeugkoffer steckt der Ersatzregler der Postfähre.',
    },
  ),
  current(
    'outage',
    'Prüfe die ausgefallene Umspannstation',
    'Der Inkubator hängt am Marktstrom. Öffne den Sicherungskasten am Westflügel.',
    {
      at: [31, -4, 'Lastverteiler'],
      speech:
        'Alle Kontakte sind verschweisst. Zum Nachbau braucht Toma eine Werkstatt mit eigener Stromversorgung.',
    },
  ),
  current(
    'power',
    'Versorge deine Basis mit Solarstrom',
    'In der Moosgrotte liegt Silizium. Mit F Licht einschalten, 2 wählen und mit Linksklick abbauen. Kupfer liegt an der Oberfläche. Baue mit B eine Solaranlage.',
    { build: 1 },
  ),
  current(
    'bench',
    'Baue die Werkstatt',
    'Baue Eisen und Kupfer ab. Q ortet nahe Vorkommen. Platziere über B eine Werkstatt am eigenen Netz.',
    { build: 3 },
  ),
  current(
    'wire',
    'Fertige die Steuerelektronik',
    'Stelle in I unter Herstellen aus zwei Kupfer und einem Silizium Elektronik her. Bei Nacht gibt es am Verteiler eine Hilfsbatterie.',
    { craft: 'Elektronik', hint: 'I · Herstellen · Elektronik' },
  ),
  current(
    'toma',
    'Bestücke Tomas Verteiler',
    'Bring Toma eine Platine. Schiebe sie in die Fassung, drehe mit R und halte E zum Verriegeln.',
    {
      target: 'toma',
      cost: { Elektronik: 1 },
      speech:
        'Ich halte die Leitung. Du setzt die Platine. Wenn die Fenster leuchten, kriegt der Kleine wieder warme Luft.',
    },
  ),
  current(
    'regulator',
    'Montiere den Regler an Backbord',
    'Öffne die seitliche Wartungsklappe der Kestrel. Livs Regler braucht die zweite Platine.',
    {
      at: [-14.6, 5, 'Backbord · Netz'],
      cost: { Elektronik: 1 },
      fit: 'board',
      part: 'Bordnetz',
      speech: 'Toma · Das breite Ende zeigt zum Heck. Jetzt können wir wenigstens die Fehler auslesen.',
    },
  ),
  road(
    'dispatch',
    'Übernimm den Wassertransport',
    'Hol die Fracht am Markt ab. Der Wagen darf das Tal nur mit Eskorte verlassen.',
    {
      at: [34, 5, 'Fahrer Nelo', 'person'],
      speech:
        'Im Tank schwimmt sauberes Wasser für die Sonnenwerft. Ich bleibe in deiner Spur. Bring uns zur Rampe vor dem Südtor.',
    },
  ),
  road(
    'convoy',
    'Eskortiere den Tankwagen zur Sonnenwerft',
    'Führe Nelo und seinen Begleitschutz über das Hochland zur Werft. Nimm breite Kurven und bleib in der Nähe.',
    {
      escort: [34, 5, 'Konvoi', 3],
      at: [170, -150, 'Werftrampe'],
      speech: 'Die Schläuche sitzen. Unter dem leeren Tank lag eine alte Fährpumpe.',
    },
  ),
  road(
    'seal',
    'Presse einen neuen Dichtring',
    'Elio kann das gerissene Gehäuse retten. Gib ihm Kupfer für die Presse.',
    {
      target: 'elio',
      cost: { Kupfer: 1 },
      fit: 'valve',
      speech:
        'In der Werft sagt man, kein Schiff fährt ohne ein Stück von seinem Vorgänger. Jetzt gilt das auch für deins.',
    },
  ),
  road(
    'drive',
    'Kopple die Treibstoffpumpe an',
    'Setze die abgedichtete Pumpe steuerbord ein. Die Navigation bleibt gesperrt.',
    {
      at: [-5.4, 5, 'Steuerbord · Antrieb'],
      fit: 'pump',
      part: 'Antrieb',
      speech:
        'Toma · Langsam Druck geben. Kein Tropfen. Aber den alten Flugrechner kannst du höchstens noch als Türstopper brauchen.',
    },
  ),
  road(
    'silent',
    'Erkunde die verlassene Forschungsstation',
    'Voss bittet um eine Routinekontrolle. Schalte die automatische Wache vor der Station aus.',
    { defeat: ['0a'] },
  ),
  road(
    'meteo',
    'Lies den Windmesser ab',
    'Die Messreihe endet immer um 03:17. Zieh den Speicher aus der Anlage.',
    {
      target: 'site',
      speech: 'Windstille. Auf dem Tonkanal klopft jemand dreimal. Dann reisst der Wetterbericht ab.',
    },
  ),
  alarm(
    'breach',
    'Entsetze das Südtor',
    'Notruf aus Lindenhafen! Verstärke die Soldaten zwischen Tor und Pumpenhaus. Die roten Markierungen zeigen den Vorstoss.',
    { battle: [-110, -43, 6] },
  ),
  alarm(
    'stairs',
    'Hebe den Sturz der Bushalle',
    'Die Fahrgäste sind unter dem Vordach eingeschlossen. Setze den Wagenheber an.',
    {
      at: [-122, -47, 'Verbogener Träger'],
      fit: 'pipe',
      speech: 'Hinter dem Träger klopft es. Zwei Menschen drängen sich ans Licht.',
    },
  ),
  alarm(
    'triage',
    'Versorge die Busfahrerin',
    'Eine Scherbe steckt in Anas Bein. Verbinde sie vor dem Weg zur Station.',
    {
      at: [-120, -47, 'Ana', 'person'],
      cost: { Medikit: 1 },
      speech: 'Ich kann laufen. Aber wir gehen erst, wenn mein Bruder auch raus ist.',
    },
  ),
  alarm(
    'evac',
    'Führe die Geschwister zu Mara',
    'Bring beide zum Sanitätsposten am Hangar. Folge der Strasse am Wrack vorbei.',
    {
      at: [-1, 14, 'Aufnahme Süd'],
      escort: [-120, -47, 'Ana und Lio', 2],
      speech:
        'Mara · Ana behält das Bein. Jetzt brauchen wir sauberes Wasser. Der Treffer hat das Pumpenhaus aufgerissen.',
    },
  ),
  build(
    'sheet',
    'Walze Ersatzbleche',
    'Verarbeite drei Eisen in deiner Werkstatt zu Platten. Am Markt steht ein Notstromanschluss.',
    { craft: 'Platten', hint: 'I · Herstellen · Platten' },
  ),
  build('water', 'Schliesse die Wasserleitung', 'Setze ein Stück Blech am aufgerissenen Pumpenhaus ein.', {
    at: [-98, -48, 'Druckrohr'],
    fit: 'pipe',
    cost: { Platten: 1 },
    speech: 'Das Manometer steigt. Unter der Strasse füllen sich die Löschleitungen.',
  }),
  build(
    'roof',
    'Stütze die Bushalle ab',
    'Setze eine Platte als Querträger ein. Die Halle wird zur Unterkunft.',
    {
      at: [-122, -48, 'Bushalle'],
      fit: 'board',
      cost: { Platten: 1 },
      speech: 'Ana · Stell die Bänke an die Wand. Heute Nacht schlafen hier zwölf Familien.',
    },
  ),
  build(
    'tower',
    'Errichte den Wachturm',
    'Spanne eine Spule aus Kupfer in den Richtantrieb. Der Turm deckt den Südhang.',
    {
      at: [-106, -40, 'Fundament Süd'],
      cost: { Kupfer: 2, Eisen: 2 },
      fit: 'coil',
      speech: 'Juna · Der Sucher erfasst einen zweiten Trupp. Er hat unsere eigenen Kisten dabei.',
    },
  ),
  build(
    'patrol',
    'Patrouilliere mit der Talwacht',
    'Führe die Späher vom Turm nach Westen. Untersuche die verlorene Kiste.',
    {
      at: [-179, -87, 'Kiste 09', 'crate'],
      escort: [-106, -40, 'Talwacht', 2],
      speech: 'Die Plombe trägt das Zeichen der Kralle. Im Deckel stehen die Koordinaten ihres Lagers.',
    },
  ),
  raid(
    'camp',
    'Sichere das Lager Kralle',
    'Befreie den Zugang zu Ennos Zelt. Deine Patrouille unterstützt dich.',
    { defeat: guards('0town4') },
  ),
  raid(
    'enno',
    'Befreie Enno',
    'Der gefangene Kurier kann das Zahlenschloss von innen öffnen. Repariere das Handrad.',
    {
      target: 'enno',
      fit: 'valve',
      speech:
        'Sie haben meine Fracht aufgeteilt. Die Medikamente sind hier. Der Rest ist im Aussenposten weiter südlich.',
    },
  ),
  raid('manifest', 'Durchsuche das Magazin', 'Berge die gestohlenen Kisten neben dem Zelt.', {
    traces: [
      [
        -383,
        -108,
        'Siegelabdruck',
        'Die Kisten lagen zuerst hier. Die Abdrücke im Sand führen zum Westzelt.',
      ],
      [-395, -116, 'Kühlmittel', 'Blaue Tropfen. Der Behälter ist noch kalt.'],
    ],
    at: [-396, -109, 'Kühlkiste', 'crate'],
    speech: 'Zwölf versiegelte Ampullen. Der Beipackzettel enthält Lieferzeiten der Aegis.',
  }),
  raid(
    'watch',
    'Bringe Enno und die Medizin zurück',
    'Geh mit Enno zurück zum Südtor und übergib die Medikamente der Kommandantin.',
    {
      target: 'juna',
      at: [-110, -72, 'Juna · Übergabe', 'person'],
      escort: [-390, -111, 'Enno', 1],
      alliance: 'Talwacht',
      speech: 'Die Kinder kriegen heute ihre Dosis. Meine Leute stehen zu dir. Was soll Toma verstärken?',
      options: ['Anzugschild +20', 'Schiffshülle +40'],
    },
  ),
  raid('rally', 'Markiere den Anmarschweg', 'Stecke am Vorposten die Landezone für Junas Reserven ab.', {
    at: [-125, -40, 'Feldfunk'],
    speech: 'Juna · Wir folgen der alten Wasserleitung. Gib das Zeichen, sobald du die rote Antenne siehst.',
  }),
  raid(
    'assault',
    'Stürme das Nachschubdepot',
    'Rücke mit der Talwacht vor. Hinter dem ersten Wall stehen die Reserven der Banditen.',
    { battle: [-224, -55, 8] },
  ),
  raid(
    'signal',
    'Öffne den Tresor der Zahlmeister',
    'Entnimm den fehlenden Navigator und lies die Frachtverträge unter dem Einsatz aus.',
    {
      at: [-224, -55, 'Tresor', 'crate'],
      fit: 'coil',
      speech:
        'Die Seriennummer stimmt mit deiner Kestrel überein. Jemand hat den Navigator schon vor dem Blitzschlag ausgetauscht.',
    },
  ),
  raid(
    'repair',
    'Setze den Navigator am Bug ein',
    'Baue das letzte Modul am vorderen Wartungsschacht ein. Toma gleicht es mit den Daten der Wetterstation ab.',
    {
      at: [-10, -4, 'Bug · Navigation'],
      part: 'Navigation',
      fit: 'lens',
      speech:
        'Toma · Das Peilsignal steckt im Glas. Dreh die Linse, bis es verschwindet. Damit fliegst du zum ersten Mal wieder allein.',
    },
  ),
  raid(
    'air',
    'Packe zwei Flaschen Sauerstoff ein',
    'Besorge am Markt oder über I zwei Sauerstoffflaschen. Steige am Heck ein und starte mit E am Cockpit.',
    { prepare: 1 },
  ),
]
