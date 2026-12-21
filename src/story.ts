export const chapters = [
  'Gestrandet',
  'Das Signal',
  'Verborgene Interessen',
  'Die verlorene Forschung',
  'Die verschwundene Zivilisation',
  'Die Entscheidung',
  'Freier Flug',
]
export const story: [number, number, string, string, number][] = [
  [
    0,
    0,
    'Errichte ein Wohnmodul mit B',
    'Ein Signal hat deine Systeme gestört. Du hast die Notlandung überlebt. Wähle mit B das Wohnmodul, richte den Blick auf eine freie Fläche und bestätige mit der linken Maustaste.',
    200,
  ],
  [
    0,
    0,
    'Sammle 4 Eisen und 2 Kupfer',
    'Gehe zu den markierten Vorkommen. Nutze E oder das Multitool (2). Ein Scan mit Q zeigt weitere Rohstoffe.',
    250,
  ],
  [
    0,
    0,
    'Repariere die Fähre',
    'Die Treibstoffleitung ist gerissen. Bringe das Material zum Heck der Kestrel und drücke E.',
    500,
  ],
  [
    1,
    0,
    'Untersuche die Forschungsstation',
    'Der Empfänger pulsiert wieder. Die Quelle liegt nördlich der Landestelle. Finde das Artefakt am leuchtenden Terminal.',
    1500,
  ],
  [
    2,
    1,
    'Besiege den Wüstenjäger und berge das Logbuch',
    'Im Artefakt sind Koordinaten gespeichert. Helix Industries hat auf Varkon heimlich eine Expedition ausgerüstet. Starte mit der Fähre und wähle Varkon auf der Sternenkarte (M).',
    1200,
  ],
  [
    3,
    2,
    'Scanne einen Nachtsegler mit Q und besuche das Biolabor',
    'Logbuch, Tag 41. «Die Stimmen stammen aus Pflanzenzellen. Orion hat Proben auf Nyxis isoliert. Morgen bringen wir die erste Erinnerung zurück.»',
    1450,
  ],
  [
    3,
    3,
    'Entschlüssle das Radarecho',
    'Die Zellkerne enthalten menschlich wirkende Erinnerungen, Jahrtausende alt. Folge dem Echo nach Cryon. Ein Polaranzug oder Medikits schützen auf dem Weg zum Radar.',
    1800,
  ],
  [
    4,
    4,
    'Sammle 1 Thermalkristall für das Kraftwerk',
    'Aufzeichnung aus dem Eis. «Als die Sonne aufbrach, verliessen wir unsere Körper. Das Archiv hält uns am Leben. Weckt den Reaktor auf Ignaris.»',
    2000,
  ],
  [
    4,
    5,
    'Besiege den Archivwächter',
    'Das Signal ist ein Notruf. Millionen Bewusstseine sind in einer sterbenden Maschine gefangen. Öffne den Weg zum Archiv auf Erebus-6. Weiche den Salven aus und ziele auf den Kern.',
    2800,
  ],
  [
    5,
    5,
    'Öffne das Archiv',
    'Die Stimmen möchten einen neuen Träger. Wer soll den Schlüssel zu dieser Technologie erhalten? Deine Entscheidung verändert deinen Ruf und die Zukunft der Kolonien.',
    3500,
  ],
  [
    6,
    0,
    'Erkunde das Erebus-System',
    'Baue deine Kolonie aus, entdecke neue Arten oder nimm Aufträge an.',
    0,
  ],
]
export const endings = [
  [
    'Frontier Alliance',
    'Du verteilst die Stimmen auf die Kolonien. Jedes Wohnmodul wird zur Heimat einer Erinnerung. Die Allianz öffnet ihr Handelsnetz.',
  ],
  [
    'Helix Industries',
    'Helix verspricht neue Körper. Der erste erwacht in einem verschlossenen Labor. Du erhältst eine Gewinnbeteiligung von 5 000 CR.',
  ],
  [
    'Orion Research Division',
    'Orion errichtet ein unabhängiges Schutzarchiv. Erstmals seit Jahrhunderten antwortet eine Stimme mit ihrem Namen. Du erhältst das Forschungsgewehr Echo ∞.',
  ],
]
export const jobs: [string, number, string, number, number][] = [
  ['Letzte Fracht', 0, 'Berge Livs Flugschreiber aus dem Wrack westlich der Station.', 750, 0],
  ['Der Wüstenjäger', 1, 'Besiege den Piratenführer vor der Mine.', 2800, 3],
  ['Unbekannte Lebensformen', 2, 'Scanne einen Nachtsegler mit Q aus der Nähe.', 950, 2],
  ['Kühlkette', 3, 'Liefere zwei Kryokristalle beim Händler auf Aether ab.', 1600, 5],
  ['Glut der Tiefe', 4, 'Verkaufe drei Thermalkristalle an Helix über das Journal.', 2200, 1],
  ['Schwarzer Orbit', 5, 'Zerstöre den Abfangjäger im Orbit von Erebus-6.', 2500, 4],
]
