import type { Mission, Objective } from './mission.ts'

// A speaker prefix introduces a new voice, ~ separates lines and § branches on the last local decision.
type Stage = [action: string, title: string, dialogue: string, answer?: number, options?: string[]]
function arc(after: string, chain: string, voice: string, x: number, z: number, steps: Stage[]) {
  return { after, chain, voice, x, z, steps }
}
export const episodes = [
  arc('mara', 'Die warme Seite', 'Mara', 2, 4, [
    [
      '@mara',
      'Hände frei',
      'Halte kurz die Tür. Spürst du, wie es zieht? Die Kleine hier heisst Min. Ihr Vater hat ihr etwas mit der Postfähre geschickt.~Du>Ich hatte eine Palette Wände geladen. Zeig mir, was zuerst ins Trockene muss.',
    ],
    [
      'K',
      'Decken ausladen',
      'Die grauen sind für uns. Die silberne gehört unter die Wanne, sonst verlieren wir Wärme durch den Boden.',
    ],
    [
      'X',
      'Nässe aufspüren',
      'Du>Da ist ein trockener Streifen. Hier stand vor dem Sturm schon ein Wohnmodul.~Gestern hat die Verwaltung es abgeholt. Angeblich brauchte man es für eine Übung.',
    ],
    [
      'N',
      'Notstrom teilen',
      'Die Batterie reicht für die Wanne und ein Licht. Lass das Aussenlicht an. An dem orientieren sich die Fahrer.',
    ],
    [
      'F',
      'Die Post rufen',
      'Liv>Post siebzehn an Süd. Habe Min einen Stoffwal mitgebracht. Ich sehe zwei Landelichter. Welches gehört zu euch?',
    ],
    [
      '@mara',
      'Min beruhigen',
      'Du>Ich habe Liv gehört. Sie hat etwas für Min dabei.~Sag ihr, sie soll dem festen Licht folgen. Und stell uns mit B das Wohnmodul auf. Ich bleibe bei Min.',
    ],
  ]),
  arc('shelter', 'Elf Sonnen', 'Toma', 25, -10, [
    [
      '@toma',
      'Schaden aufnehmen',
      'Stell dir vor, du willst nach Hause und auf dem Display stehen elf Sonnen. Genau so hat es angefangen. Noch vor dem Blitz.~Du>Dann war der Blitz nur der letzte Fehler.',
    ],
    [
      'A',
      'Wartungsbuch öffnen',
      'Bei der letzten Inspektion war ich drüben in der Werft. Da steht mein Name. Schau dir die Unterschrift an.',
    ],
    [
      'K',
      'Durchschlag bergen',
      'Du>Das Papier hat Rillen. Jemand hat auf dem Blatt darüber den Schichtplan ausgefüllt.',
    ],
    [
      'X',
      'Rillen abtasten',
      'Zwei Zeilen sind lesbar. Post siebzehn und Reglerwechsel. Was davon hatte ich bestellt?~Du>Wenn das im Wartungsbuch steht, finden wir die Rechnung.',
    ],
    [
      'B',
      'Ersatzteil zuordnen',
      'Bestellt war nur ein Regler. Was hat der Fremde zusätzlich ausgebaut?',
      2,
      ['Wassertank', 'Navigator', 'Triebwerk'],
    ],
    [
      '@toma',
      'Beleg sichern',
      'Den Durchschlag bewahre ich auf. Voss kommt gleich zur Ausgabe. Lass ihn erst reden, bevor du ihm etwas zeigst.',
    ],
  ]),
  arc('voss', 'Das zweite Licht', 'Juna', 12, -20, [
    [
      'F',
      'Torwache erreichen',
      'Du>Liv sieht zwei Lichter. Wie viele sendet der Hafen?~Eins. Ich habe den zweiten Mast vor einer Woche höchstpersönlich abgebaut.',
    ],
    [
      'X',
      'Blinkfolge messen',
      'Dreimal kurz, dann eine Pause. Das war früher das Lotsensignal für eine freie Gasse.',
    ],
    [
      'lens',
      'Blende einsetzen',
      'Schirm unser Licht zur Stadt ab. Wenn das zweite mit ausgeht, ist es nur ein Spiegelbild.',
    ],
    [
      'A',
      'Belichtungen vergleichen',
      'Du>Unser Licht ist weg. Das andere blinkt weiter. Es wandert nach Westen.',
    ],
    [
      'B',
      'Warnung absetzen',
      'Du kannst alle auf dem offenen Kanal warnen oder nur Liv rufen. Wer das zweite Licht steuert, hört wahrscheinlich mit.',
      0,
      ['Alle Piloten warnen', 'Nur die Post rufen'],
    ],
    [
      '@toma',
      'Westspur melden',
      'Drei Frachter drehen ab. Gut. Livs Sender ist leider schon verstummt.§Liv hat noch einmal mit dem Flügel gewackelt. Dann kam der Sturm.~Du>Ich gehe raus.~Frag zuerst Juna am Südtor. Ihre Leute haben das letzte Signal aufgezeichnet.',
    ],
  ]),
  arc('carry', 'Das Paket ohne Adresse', 'Liv', 7, 11, [
    [
      '@livHome',
      'Liv zuhören',
      'Hast du beim Gehen gemerkt, wie ich gezählt habe? Immer zwischen den Blitzen. Zu Hause habe ich das mit meinem Vater gemacht.~Du>Du hast uns damit genau zwischen zwei Salven durchgebracht.',
    ],
    [
      'K',
      'Den Wal suchen',
      'Unter dem Sitzbezug ist eine Tasche. Da ist der Wal. Der Knopf am Auge fehlt schon seit meiner ersten Tour.',
    ],
    [
      '@mara',
      'Min beschenken',
      'Da. Sieh nur, wie sich ihre Hand schliesst.~Du>Hat sich ihr Vater gemeldet?~Noch nicht. Er arbeitet unten im Berg auf Varkon. Hadi heisst er.',
    ],
    [
      'X',
      'Poststaub prüfen',
      'Nimm eine Probe von der Naht. Dieses weisse Salz klebt sonst nur an der Post aus Hadis Grube.',
    ],
    [
      'A',
      'Absender lesen',
      'Du>Der Peilsender war auf dieselbe Grube gebucht. Als Empfänger steht ein Amt, das es seit Jahren nicht mehr gibt.',
    ],
    [
      '@livHome',
      'Tasche versiegeln',
      'Die Marke lege ich in Maras Schrank. Den Regler hat Toma schon. Geh zum Lastverteiler, bevor du ihn einschaltest.',
    ],
  ]),
  arc('regulator', 'Die Wasserprobe', 'Toma', 37, 9, [
    [
      'N',
      'Prüflast verteilen',
      'Die Platine hält. Ich drehe den Hahn am Heck auf. Sag mir, ob die Leitung zum Brunnen dabei kalt bleibt.',
    ],
    [
      'X',
      'Rückfluss prüfen',
      'Du>Es drückt warmes Wasser in die Trinkleitung. Hat jemand den Rücklauf vertauscht?',
    ],
    [
      'valve',
      'Rücklauf absperren',
      'Das Ventil hat jemand mit Draht festgebunden. Genau so hat man früher heimlich Wasser in den Postwagen gefüllt.',
    ],
    [
      'K',
      'Draht einpacken',
      'Du>Eine Fahrkarte hängt dran. Für die Sonnenwerft, drei Personen. Das Datum ist heute.',
    ],
    [
      'F',
      'Rampe anfunken',
      'Elio>Bei mir warten zwei leere Betten und ein voller Kühlraum. Der dritte Fahrer schläft im Wagen. Kennt ihr Nelo?',
    ],
    [
      '@toma',
      'Reise vorbereiten',
      'Nelo ist hier. Der Tank ist sauber, du kannst ihn begleiten. Die Ersatzpumpe suchst du am besten unter der Ladefläche.',
    ],
  ]),
  arc('convoy', 'Der leere Sitz', 'Elio', 161, -143, [
    [
      'X',
      'Reifenspuren auslesen',
      'Der Tank ist schwer. Aber der kleine Wagen, der vor euch kam, war noch schwerer. Sieh dir die tiefen Rillen an.',
    ],
    [
      'K',
      'Sitzpolster anheben',
      'Du>Hier lag jemand. Ein Armverband, frisch gewechselt. Innen steht der Name Enno.',
    ],
    [
      'F',
      'Fahrerin anrufen',
      'Ana>Enno ist mein Kollege. Er hat die Medikamente selbst abgeholt. Hinter dem Depot ist er auf einen Wagen der Talwacht gestiegen.',
    ],
    ['A', 'Wachbuch prüfen', 'Du>Im Wachbuch ist kein Fahrzeug ausgefahren. Dafür fehlt die letzte Seite.'],
    [
      'B',
      'Fahrzeug erkennen',
      'Ana hat zwei helle Streifen am Heck gesehen. Unsere Sanitätswagen tragen einen, die Talwacht drei. Wer trägt zwei? Die Post.',
      3,
      ['Talwacht', 'Sanitätsdienst', 'Postdienst'],
    ],
    [
      '@elio',
      'Mantel übergeben',
      'Die Post hat ihre alten Wagen versteigert. Ich suche die Käuferliste. Für deine Pumpe brauche ich jetzt die gerissene Dichtung.',
    ],
  ]),
  arc('drive', 'Der Käufer', 'Liv', -35, -9, [
    [
      'F',
      'Werft abhören',
      'Elio>Los zwölf ging an einen Verein für Wetterbeobachtung. Bezahlt in bar. Die Unterschrift ist ein Krallenabdruck.',
    ],
    [
      'K',
      'Lackprobe sichern',
      'Du>Am Rand vom Hangar liegt ein abgebrochener Spiegel mit zwei hellen Streifen.',
    ],
    [
      'X',
      'Prüfstempel lesen',
      'Das ist meiner. Links unten hat der Ausbilder ein Loch gebohrt. Ich habe den Wagen vor drei Jahren abgegeben.',
    ],
    [
      'A',
      'Route zurückblättern',
      'Du>Der Käufer hat heute den Wettersender besucht. Dort endet jede Aufzeichnung um genau 08.42 Uhr.',
    ],
    ['N', 'Kamerastrom umlegen', 'Lass die Kamera am Tor an. Ich ziehe das letzte Bild aus dem Puffer.'],
    [
      '@livHome',
      'Aufnahme entwickeln',
      'Das ist Enno. Er zeigt mit drei Fingern zur Station. Ich bringe den Abzug zu Juna. Du hast einen Anruf von Voss.',
    ],
  ]),
  arc('silent', 'Regen ohne Wolken', 'Juna', -14, -55, [
    [
      'X',
      'Fussabdrücke trennen',
      'Du>Zwei Paar Stiefel. Eine Sohle schleift. Enno hatte doch einen Verband am Arm?~Ja. Die schleifende Spur gehört zu seinem Begleiter.',
    ],
    [
      'A',
      'Regenmesser prüfen',
      'Die Anlage meldet einen Wolkenbruch. Dabei ist der Behälter staubtrocken. Bei Regen wird die Aussenkamera automatisch abgeschaltet.',
    ],
    ['coil', 'Messspule ersetzen', 'Du>Ein Draht überbrückt den Schwimmer. Die Messspule ist durchgebrannt.'],
    [
      'N',
      'Kamera aufschalten',
      'Da bewegt sich etwas auf der Strasse nach Lindenhafen. Ich zähle zwei Busse. Der zweite fährt ohne Licht.',
    ],
    [
      'F',
      'Fahrer warnen',
      'Ana>Hier Linie vier. Mein Bruder hilft beim Einsteigen. Hinter uns ist kein Bus, das sind zwei Lastwagen!',
    ],
    [
      'B',
      'Toralarm wählen',
      'Ein lauter Alarm könnte die Leute auf die Strasse locken. Oder wir schicken Ana aufs stille Warnband.',
      0,
      ['Sirene am Tor', 'Stilles Warnband'],
    ],
  ]),
  arc('breach', 'Die vermisste Linie', 'Juna', -111, -54, [
    [
      'F',
      'Linie vier rufen',
      'Ana hat den Bus quer vor den Eingang gestellt. Damit hat sie den Schützen die Sicht genommen.~Du>Ich höre den Motor. Wo ist der Fahrerplatz?',
    ],
    ['X', 'Wärmebild prüfen', 'Du>Motor warm, Sitz kalt. Zwei warme Flecken unter dem Dach der Haltestelle.'],
    [
      'K',
      'Nothammer holen',
      'Der Griff ist voller roter Farbe. Ana hat damit die Stellen markiert, unter denen noch jemand liegt.',
    ],
    [
      'N',
      'Fahrleitung trennen',
      'Bevor du einen Träger anfasst, muss der Strom weg. Ich halte die Wache auf Abstand.',
    ],
    [
      'A',
      'Sitzliste abgleichen',
      'Mara>Auf meiner Liste fehlen noch Ana und ihr Bruder. Die anderen sind durch den Keller gekommen.',
    ],
    [
      'B',
      'Rettung einteilen',
      'Du>Die beiden Wärmequellen liegen unter demselben Träger. Wer übernimmt die Sicherung?',
      0,
      ['Juna stützt das Dach', 'Mara hält den Zugang frei'],
    ],
  ]),
  arc('stairs', 'Zwei Stimmen', 'Mara', -128, -51, [
    [
      'X',
      'Hohlraum prüfen',
      'Eine Hand kommt zwischen den Streben durch. Sprich langsam. Sie müssen wissen, dass jemand da ist.',
    ],
    [
      'F',
      'Busfunk koppeln',
      'Lio>Ich kann euch hören. Ana sagt, ihr sollt den roten Gurt abschneiden.~Du>Bleib bei ihr. Ich finde erst heraus, was er hält.',
    ],
    ['A', 'Gurtplan aufrufen', 'Der rote Gurt hält die Tür, der schwarze die Bank über Lios Fuss.'],
    [
      'B',
      'Gurt bestimmen',
      'Welchen Gurt lässt du stehen, damit die Bank oben bleibt?',
      1,
      ['Schwarz', 'Rot'],
    ],
    ['K', 'Schere holen', 'Du>Der rote ist durch. Lio zieht den Fuss zurück. Ich lege die Schere weg.'],
    [
      'pump',
      'Tür anheben',
      'Beide sind draussen. Ana versucht schon aufzustehen. Sprich mit ihr, während ich die Aufnahme vorbereite.',
    ],
  ]),
  arc('evac', 'Wer wird gezählt', 'Mara', 13, -4, [
    [
      '@mara',
      'Aufnahme abgleichen',
      'Neun Erwachsene, drei Kinder. Auf der Liste der Verwaltung stehen neun. Die Kinder bekommen dadurch heute kein Wasser.~Du>Dann ändern wir die Liste.',
    ],
    [
      'A',
      'Rationen nachzählen',
      'Der Drucker kennt nur Arbeitsnummern. Wer noch keine hat, bekommt auf dem Papier auch keinen Durst.',
    ],
    [
      'K',
      'Reserve öffnen',
      'Du>Vier versiegelte Flaschen. Eine riecht nach Kühlmittel. Die stelle ich beiseite.',
    ],
    [
      'X',
      'Flaschen prüfen',
      'Die anderen drei sind sauber. Die verunreinigte stammt aus dem Netz am Pumpenhaus.',
    ],
    [
      'B',
      'Ausgabe festlegen',
      'Wie regeln wir das morgen, wenn der Schalter wieder nach Nummern fragt?',
      0,
      ['Ausgabe pro Kopf', 'Ein gemeinsamer Vorrat'],
    ],
    [
      '@mara',
      'Becher verteilen',
      'Ana schreibt die Namen der Kinder selbst in die Liste.§Ana hat den Schlüssel für den Vorrat. Sie stellt einen Becher für jeden ans Fenster.~Bring uns Platten für die Leitung. Ich kümmere mich um die Flaschen.',
    ],
  ]),
  arc('water', 'Unter der Strasse', 'Toma', -96, -53, [
    [
      'X',
      'Leck orten',
      'Du>Das Rohr hält. Warum dreht sich das Rad noch?~Irgendwo zapft jemand Wasser ab. Folge den alten Markierungen.',
    ],
    [
      'valve',
      'Nebenarm öffnen',
      'Ein alter Löscharm. Hier hat mein Vater als Junge die Schläuche zum Trocknen aufgehängt.',
    ],
    [
      'N',
      'Keller entleeren',
      'Die Pumpe braucht die ganze Leitung für sich. Eine Minute, dann kannst du hinuntergreifen.',
    ],
    [
      'K',
      'Beutel herausziehen',
      'Du>Eine ölgetränkte Tasche. Darin liegen zwölf leere Hülsen und ein Schlüssel für die Bushalle.',
    ],
    [
      'A',
      'Schlüssel zuordnen',
      'Der Schlüssel ging laut Register an die Nachtwache. Für die Schicht steht hier nur ein Strich.',
    ],
    [
      '@juna',
      'Fund übergeben',
      'Ich war die Nachtwache. Voss schickte mich zur Übung und nahm meinen Schlüssel an sich. Das hier muss eine Kopie sein.',
    ],
  ]),
  arc('roof', 'Ein Bett am Fenster', 'Ana', -119, -39, [
    [
      'F',
      'Ana erreichen',
      'Ich bin noch bei Mara. Kannst du einen Platz am Fenster für Lio freihalten? Seit dem Einsturz muss er beim Aufwachen den Himmel sehen.',
    ],
    [
      'K',
      'Decken verteilen',
      'Du>Der Platz ist frei. Im letzten Stapel steckt eine Posttasche. Das Schloss ist aufgebrochen.',
    ],
    [
      'A',
      'Brief lesen',
      'Enno>«Ana, wenn ich bis abends fehle, such die Kiste mit der Neun. Das Insulin verdirbt sonst.»',
    ],
    [
      'X',
      'Kühlspur prüfen',
      'Du>Das Papier ist feucht und kalt. Die Tasche war bis eben noch in einem Kühlwagen.',
    ],
    [
      'F',
      'Kennzeichen melden',
      'Ana>Wir haben bei jedem Halt die letzten drei Ziffern gerufen. Ich höre Enno noch lachen. Null, eins, sieben.',
    ],
    [
      'B',
      'Suchauftrag erteilen',
      'Juna>Wir haben ein Fernglas und zwei Leute. Wo soll die erste Wache hin?',
      0,
      ['Zum Dach der Halle', 'An den alten Brunnen'],
    ],
  ]),
  arc('patrol', 'Mit Kreide', 'Juna', -198, -82, [
    [
      'X',
      'Markierung sichern',
      'Du>Eine Neun in weisser Kreide. Ein kleiner Strich links davon.~Ana sagte, Enno streicht die Seite an, auf der er aussteigt.',
    ],
    [
      'K',
      'Klammern lösen',
      'Die Klammern sind noch warm. Der Kühlwagen muss hier die Ladung aufgeteilt haben.',
    ],
    [
      'A',
      'Strichliste lesen',
      'Du>Sechs Kästen nach Westen, ein einzelner nach Süden. Im einzelnen steht «Kinder».',
    ],
    [
      'F',
      'Temperatur erfragen',
      'Mara>Wenn der Kompressor läuft, bleiben uns Stunden. Ohne Strom vielleicht noch zwanzig Minuten. Hörst du etwas?',
    ],
    [
      'coil',
      'Feldprüfer wickeln',
      'Du>Auf dem stillen Kanal höre ich das Schalten eines Thermostats. Die Batterie hält.',
    ],
    [
      'B',
      'Route eingrenzen',
      'Die sechs Attrappen sind leer. Wie viele echte Kühlkästen suchen wir?',
      1,
      ['Einen', 'Sechs', 'Sieben'],
    ],
  ]),
  arc('camp', 'Briefe aus dem Lager', 'Ana', -384, -127, [
    [
      'A',
      'Wachtabelle lesen',
      'Ich kenne die Fahrerkürzel. Ein Kreis ist eine Pause. Ein Kreuz bedeutet, dass jemand den Dienst übernommen hat.',
    ],
    [
      'X',
      'Übermaltes Kreuz lesen',
      'Du>Der Kreis unter Ennos Namen ist übermalt. Sein Ersatz fährt unter dem Kürzel V01.',
    ],
    [
      'K',
      'Schlüsselbund suchen',
      'An einem Schlüssel hängt ein kleiner Bus. Den habe ich ihm zu Weihnachten geschenkt.',
    ],
    ['N', 'Zeltlicht anschliessen', 'Du>Die Lampe blinkt. Jemand unterbricht die Leitung von innen.'],
    [
      'F',
      'Zeltleitung abhören',
      'Enno>Steht Ana am Gerät? Sag ihr, dass ich ihre Fahrkarten noch habe.~Ana>Du schuldest mir mindestens zwei ganze Wochenenden.',
    ],
    [
      'B',
      'Abholung vereinbaren',
      'Du>Ich sehe das Zelt. Wie soll ich mich bemerkbar machen?',
      0,
      ['Anas Busnummer rufen', 'Den Schlüssel zeigen'],
    ],
  ]),
  arc('watch', 'Die Rückseite', 'Enno', -109, -82, [
    [
      '@ennoHome',
      'Enno befragen',
      'Die haben mich nicht wegen der Medikamente mitgenommen. Sie brauchten meine Handschrift.~Du>Für die Lieferzettel?~Für die Empfangsbestätigungen.',
    ],
    [
      'K',
      'Stempelkissen holen',
      'Das schwarze ist meins. Das blaue kam aus dem Depot. Es färbt unter Wärmelicht ab.',
    ],
    [
      'X',
      'Unterschriften trennen',
      'Du>Schwarz auf der Vorderseite. Blau auf der Rückseite. Sie haben deine Quittung zweimal benutzt.',
    ],
    [
      'lens',
      'Lesegerät richten',
      'Leg die Blätter spiegelverkehrt auf. Ich habe die Nummern absichtlich dicht an den Rand gesetzt.',
    ],
    [
      'A',
      'Lieferschein entziffern',
      'Du>Depot neun bestätigt den Empfang eines Navigators. Der alte ist also noch da.',
    ],
    [
      '@juna',
      'Auftrag absprechen',
      'Ich schicke Enno ins Lazarett. Wir holen das Gerät. Am Feldfunk kannst du der Patrouille das Zeichen geben.',
    ],
  ]),
  arc('signal', 'Die erste Fracht', 'Liv', -226, -49, [
    [
      'K',
      'Transportschutz lösen',
      'Pass auf den dünnen Ring auf. Unter dem sitzt ein kleiner Speicher, der jeden Start mitloggt.',
    ],
    [
      'A',
      'Ersten Flug abspielen',
      'Voss>«Hier Frachter Morgenrot. Bitte um Einflug. Ich habe Insulin an Bord. Seit sechs Stunden kreisen wir hier.»',
    ],
    [
      'F',
      'Hafenband empfangen',
      'Lotsin>«Morgenrot, der zweite Rat hat noch nicht unterschrieben. Wenn Sie jetzt landen, verlieren Sie Ihre Lizenz.»',
    ],
    [
      'X',
      'Alter bestimmen',
      'Du>Die Aufnahme ist neunzehn Jahre alt. Voss war damals Pilot. Warum hat er die Datei aufgehoben?',
    ],
    [
      'B',
      'Kopie verwahren',
      'Ich kann das Band öffentlich ablegen oder versiegelt zu Juna bringen. Darauf stehen auch die Namen der Kranken.',
      0,
      ['Namen entfernen und senden', 'Versiegelt zu Juna'],
    ],
    [
      'N',
      'Speicher trennen',
      'Die Familien können die Aufnahme jetzt hören.§Juna hat den Umschlag quittiert.~Lass Toma die Linse prüfen. Diesmal setzen wir den Navigator selbst ein.',
    ],
  ]),
  arc('hunter', 'Post für Hadi', 'Mara', -15, -53, [
    [
      'F',
      'Süd erreichen',
      'Min hat heute nach dem Wal gegriffen. Wenn du Hadi findest, erzähl ihm das bitte zuerst.',
    ],
    [
      'X',
      'Staub lesen',
      'Du>Das Salz an der Posttasche passt zur weissen Kruste am Schacht. Hier hat jemand die Post umgeladen.',
    ],
    [
      'A',
      'Postliste prüfen',
      'Sie führen Hadi als abgereist. Er hat mir gestern noch geschrieben, seine Schicht sei eingeschlossen.',
    ],
    [
      'K',
      'Rückläufer öffnen',
      'Hadi>«Für Min. Den Knopf nähe ich selbst wieder an. Leg ihn so lange ins linke Ohr.»',
    ],
    [
      'N',
      'Rufanlage speisen',
      'Du>Die Leitung geht bis zum ersten Korb. Ich lasse sie für Nachrichten offen.',
    ],
    [
      'B',
      'Familienruf aufnehmen',
      'Was soll ich ihm vorspielen, wenn die Verbindung hält?',
      0,
      ['Mins erste Laute', 'Eine Nachricht von Liv'],
    ],
  ]),
  arc('sefa', 'Die Schicht darunter', 'Sefa', -5, -84, [
    [
      'X',
      'Schwingung messen',
      'Drei Schläge aus der Tiefe. Hier unten bedeutet das Luftnot. Ich weiss, im Hafen bedeutet es freie Fahrt.',
    ],
    [
      'pipe',
      'Luftschlauch legen',
      'Du>Der alte Schlauch ist zu kurz. Ich überbrücke die Strecke mit der Leitung für Druckwerkzeug.',
    ],
    ['N', 'Frischluft umleiten', 'Jetzt beschlägt die Scheibe von innen. Da unten atmet jemand.'],
    [
      'F',
      'Klopfzeichen beantworten',
      'Hadi>Wer immer das hört, die Käfige klemmen oben. Ich bin auf dem Weg zur Waage. Die Wache liest mit.',
    ],
    [
      'A',
      'Förderplan entfalten',
      'Du>Es gibt zwei Züge. Der linke trägt Erz, der rechte Menschen. Beide hängen am selben Motor.',
    ],
    [
      'B',
      'Gegengewicht auswählen',
      'Welcher Zug muss hinunter, wenn die Leute hoch sollen?',
      1,
      ['Erzzug', 'Personenzug'],
    ],
  ]),
  arc('mine', 'Der Preis des Salzes', 'Salia', -395, 128, [
    [
      'F',
      'Gilde anrufen',
      'Meine Prüfer dürfen in jeden Schacht. Die Miliz lässt neuerdings nur noch leere Wagen zurück. Bring mir eine Probe.',
    ],
    ['K', 'Salzsack auftrennen', 'Du>Im Sack liegt ein Stein aus Glas. So etwas wächst hier nicht.'],
    [
      'X',
      'Einschlüsse prüfen',
      'Siehst du die kleinen Blasen? Luft aus der Gussform. Das ist Ausschuss aus einer Werkstatt für Siegel.',
    ],
    [
      'crystal',
      'Prüfsplitter einsetzen',
      'Du>Unter Druck wird ein Vogel sichtbar. Ein Nachtsegler, wie auf den Marken von Nyxis.',
    ],
    [
      'A',
      'Exportbuch prüfen',
      'Nur eine Werkstatt arbeitet noch mit dieser Form. Sie hat für einen Ratsschreiber bestellt.',
    ],
    [
      '@salia',
      'Gilde um Hilfe bitten',
      'Ich leihe dir meine Prüfermarke. Wenn du vor Gericht sagst, was du hier gesehen hast, riskiere ich meinen Stand.~Du>Dann stehe ich neben dir.',
    ],
  ]),
  arc('minePower', 'Zwischen zwei Körben', 'Sefa', 12, -57, [
    [
      'N',
      'Bremse überbrücken',
      'Die alte Bremse greift sofort, wenn wir den Motor starten. Gib ihr einen eigenen Stromkreis.',
    ],
    ['X', 'Bremsbacken prüfen', 'Du>Der Bolzen ist abgesägt. Das war ein geplanter Stillstand.'],
    [
      'K',
      'Ersatzbolzen suchen',
      'In der Werkzeugtasche sind zwei. Der kurze hält die Wartungsklappe, der lange die Last.',
    ],
    [
      'B',
      'Bolzen wählen',
      'Du>Ich muss die Last sichern. Welchen setze ich ein?',
      2,
      ['Den kurzen', 'Den langen'],
    ],
    ['valve', 'Bremsdruck aufbauen', 'Das Zischen ist gut. Jetzt kann ich unten die Klinke ziehen.'],
    [
      'F',
      'Korb anrufen',
      'Bergfrau>Drei Menschen im Korb. Hadi hat uns seine Flasche dagelassen. Holt uns bitte einzeln raus.',
    ],
  ]),
  arc('minersHome', 'Heimkehr auf Papier', 'Sefa', 119, -77, [
    [
      '@sarun',
      'Namen aufnehmen',
      'Meine Schwester ist die Dritte. Ich habe ihr gestern einen Stein aufs Grab gelegt. Heute hat sie mich dafür ausgeschimpft.',
    ],
    [
      'A',
      'Totenscheine finden',
      'Du>Für alle drei liegt eine Bescheinigung vor. Der Betrieb hat sogar Entschädigung kassiert.',
    ],
    [
      'X',
      'Papier datieren',
      'Der Staub sitzt unter der Tinte. Gedruckt nach dem Einsturz, unterschrieben davor.',
    ],
    [
      'F',
      'Hadi suchen',
      'Hadi>Die Wachen bringen uns zur Kralle. Meine Kinder denken, wir machen einen Ausflug. Bitte lasst ihnen das noch.',
    ],
    [
      'K',
      'Prüfermantel bergen',
      'Du>In der Tasche ist Platz für eine grosse Marke. Wer hatte den Mantel zuletzt?',
    ],
    [
      'B',
      'Tarnung vereinbaren',
      'Salia>Ich kann dich als Aushilfe melden oder meine eigene Schicht abtreten. Die Dienstmarke liegt bei der Schleuse.',
      0,
      ['Als Aushilfe anmelden', 'Salias Schicht übernehmen'],
    ],
  ]),
  arc('ledger', 'Neun ohne Lohn', 'Salia', 151, -107, [
    [
      'A',
      'Nachtschicht laden',
      'Sechs Erwachsene und drei Kinder. Kein einziger Name auf der Lohnliste. Für jeden wurde trotzdem eine Mahlzeit berechnet.',
    ],
    [
      'K',
      'Marken zählen',
      'Du>Neun Essensmarken in einem Fach mit der Aufschrift «Sicherung». Die Wachen bekommen auch kein Geld.',
    ],
    [
      'F',
      'Ira erreichen',
      'Ira>Meine Leute stehen seit einem Monat ohne Lohn am Tor. Wenn du dafür Belege hast, bring sie mir mit leeren Händen.',
    ],
    [
      'X',
      'Kontobeleg prüfen',
      'Du>Der Lohn ging an eine Scheinfirma. Dieselbe Nummer wie auf der Rechnung für die Siegel.',
    ],
    [
      'board',
      'Belegdrucker flicken',
      'Nimm zwei Durchschläge. Einen für Ira und einen für die Kinder. Sie sollen ihre Namen behalten.',
    ],
    [
      'B',
      'Verhandlung vorbereiten',
      'Wie kannst du Ira zeigen, dass du reden willst? Steck mit H die Waffe weg, bevor du dich näherst.',
      2,
      ['Waffe anlegen', 'Waffe mit H senken'],
    ],
  ]),
  arc('refuge', 'Ein Knopf im Ohr', 'Hadi', 314, -46, [
    [
      'F',
      'Klinik verbinden',
      'Mara>Hadi? Hörst du mich? Ich habe Min auf dem Arm.~Hadi>Sie macht dasselbe Geräusch wie ihre Mutter, bevor sie niest.',
    ],
    [
      'K',
      'Brief abholen',
      'Du>Die Tasche ist trocken geblieben. Den Wal hat Min schon.~Hadi>Dann fehlt ihr nur noch meine Antwort.',
    ],
    [
      'A',
      'Namen eintragen',
      'Schreib auch die Kinder auf. Ich habe gesehen, was passiert, wenn man nur die Erwachsenen zählt.',
    ],
    ['N', 'Bus laden', 'Du>Die Heizung läuft. Der Bus kann los, sobald die Schleuse den Druck hält.'],
    [
      'X',
      'Siegel vergleichen',
      'Das hier ist das alte Original. Siehst du die Delle am Rand? Mein Grossvater hat einmal draufgebissen.',
    ],
    [
      'B',
      'Urkunde schützen',
      'Eine Kopie geht an Sefa. Wem vertraust du das Original an?',
      0,
      ['Der Salzgilde', 'Hadis Familie'],
    ],
  ]),
  arc('sarun', 'Ein Sitz am Tisch', 'Sefa', 97, -72, [
    [
      '@sarun',
      'Einladung annehmen',
      'Auch wenn wir uns über Titan streiten, will ich wissen, wer unsere Namen benutzt. Ich komme zum Rat nach Nyxis.~Du>Dann brauchst du eine unabhängige Überfahrt.',
    ],
    [
      'A',
      'Plätze prüfen',
      'Die Botschafterfähre ist voll. Auf einem Saatgutfrachter gibt es ein freies Bett. Er heisst Argo.',
    ],
    [
      'F',
      'Argo rufen',
      'Yli>Die Argo ist überfällig. Nima hält jeden Abend einen Teller für den Kapitän warm. Er ist ihr Bruder.',
    ],
    [
      'X',
      'Letzten Ruf filtern',
      'Du>Unter der Stimme klingt es wie Flügelschläge. Auf Varkon gibt es keine Tiere, die so rufen.',
    ],
    [
      'B',
      'Passage buchen',
      'Ich nehme die nächste Linienfähre. Als wen meldest du mich an?',
      0,
      ['Als Zeugin der Grube', 'Als Gesandte der Sarun'],
    ],
    [
      'K',
      'Beweiskoffer schliessen',
      'Die Zeugenliste liegt obenauf.§Mein Ratssiegel liegt obenauf.~Ich reise nach, wenn der Platz gesichert ist. Such auf Nyxis zuerst nach dem Tier aus der Aufnahme.',
    ],
  ]),
  arc('song', 'Die leere Schale', 'Nima', -89, -41, [
    [
      'X',
      'Flügelstaub lesen',
      'Der Segler trägt gelben Staub. Er fliegt nur über die Gärten am Hafen. Wo hast du seinen Ruf gehört?~Du>Im letzten Funkspruch der Argo.',
    ],
    [
      'F',
      'Ruf vorspielen',
      'Noch einmal. Hörst du, wie der Mann am Schluss Luft holt? So pfiff mein Bruder früher nach mir.',
    ],
    [
      'A',
      'Anflugzeit bestimmen',
      'Du>Die Aufnahme stammt aus der Stunde vor Sonnenaufgang. Da sind die Gärten noch geschlossen.',
    ],
    [
      'K',
      'Futterschale prüfen',
      'Der Gärtner stellt jeden Abend zwei Schalen raus. Heute war nur eine leer. Jemand hat die Tiere vertrieben.',
    ],
    [
      'B',
      'Flugbuch korrigieren',
      'Wenn die Nachtsegler nur am Hafen fressen, wo wurde die Stimme aufgenommen?',
      1,
      ['Über Luma', 'Über Varkon', 'Im freien All'],
    ],
    [
      '@nima',
      'Kapitän identifizieren',
      'Mein Bruder heisst Ren. Er hasst es, wenn man ihn Kapitän nennt. Wenn du ihn hörst, frag ihn nach der Suppe.',
    ],
  ]),
  arc('clinic', 'Der zweite Teller', 'Nima', -136, -62, [
    [
      'K',
      'Saatpaket bergen',
      'Ren hat die erste Probe jeder Ernte für mich aufbewahrt. Diese sollte schon vor einer Woche hier sein.',
    ],
    [
      'X',
      'Feuchte messen',
      'Du>Der Boden des Pakets ist gefroren. Die Ladung war im Schatten eines Himmelskörpers.',
    ],
    [
      'lens',
      'Lichtfalle richten',
      'Die Sporen speichern den letzten Lichteinfall. Yli hat mir gezeigt, wie man sie ausliest.',
    ],
    [
      'N',
      'Kühlfach anschliessen',
      'Du>Das Bild bleibt. Ich sehe den Rand eines dunklen Kreises und drei kleine Lichtpunkte.',
    ],
    [
      'A',
      'Hafenbilder vergleichen',
      'Auf den Bildern von gestern fehlt eine Lampe am Norddock. Ren könnte sie im Vorbeiflug gesehen haben.',
    ],
    [
      'F',
      'Yli vorwarnen',
      'Yli>Bring das Paket nach Kelua. Geh nicht über das Ratsbüro. Dort wollte heute jemand alle Saatproben beschlagnahmen.',
    ],
  ]),
  arc('pollen', 'Ein Garten als Zeuge', 'Yli', -305, -120, [
    [
      '@yli',
      'Gewächshaus öffnen',
      'Die Gilde kauft meine Samen. Der Rat bezahlt mich fürs Schweigen. Rate, von welchem Geld ich die Kinder ernähre.~Du>Du musst heute für niemanden lügen.',
    ],
    [
      'X',
      'Blätter abtasten',
      'Diese verbrannten Ränder kommen von den Triebwerken eines Frachters. Ein kleines Schiff hinterlässt nur Punkte.',
    ],
    [
      'K',
      'Blattprobe einlegen',
      'Du>Die Blattunterseite hat dasselbe Muster wie die gelbe Probe aus Rens Paket.',
    ],
    [
      'N',
      'Lichtzyklus starten',
      'Dreh den Tag zurück. Die dunkelste Stelle zeigt uns, wo das Triebwerk stand.',
    ],
    [
      'B',
      'Herkunft schützen',
      'Wenn ich öffentlich aussage, schliesst der Rat den Garten. Gibst du die Probe mit meinem Namen ab?',
      0,
      ['Namen versiegeln', 'Yli als Zeugin eintragen'],
    ],
    [
      'A',
      'Laborpass drucken',
      'Ich unterschreibe mit der Nummer des Gartenhauses.§Ich unterschreibe selbst. Wenn der Rat kommt, will ich wenigstens wissen, wofür.~Das Labor kann jetzt die ganze Spur lesen.',
    ],
  ]),
  arc('serum', 'Ein Rettungsfenster', 'Liv', 11, -77, [
    [
      'F',
      'Flugwache rufen',
      'Ren hat seine Maschine in den Schatten gestellt. Dort sieht man ihn erst, wenn die Sonne hinter dem Horizont auftaucht.',
    ],
    [
      'A',
      'Schattenkarte öffnen',
      'Du>Die Argo verliert bei jedem Umlauf etwas Höhe. Die Kapsel driftet in die andere Richtung.',
    ],
    [
      'X',
      'Schubspur messen',
      'Nur ein kurzer Stoss am rechten Triebwerk. Jemand hat es von Hand abgeschaltet.',
    ],
    [
      'board',
      'Kopplung testen',
      'Nimm den zweiten Stromkreis. Wenn die Bordbatterie leer ist, müssen wir über die Aussenleitung hinein.',
    ],
    [
      'B',
      'Anflug planen',
      'Oberhalb von zehn Metern pro Sekunde reisst die Kupplung. Wie schnell gehst du längsseits?',
      2,
      ['18 m/s', '6 m/s', '30 m/s'],
    ],
    [
      'K',
      'Rettungsgurt verladen',
      'Nima>Er antwortet auf die Frage nach der Suppe mit «zu salzig». Dann weisst du, dass es Ren ist.',
    ],
  ]),
  arc('table', 'Die Suppe', 'Ren', -99, -35, [
    [
      'F',
      'Krankenbett verbinden',
      'Du>Wie war die Suppe?~Zu salzig. Meine Schwester lässt mir seit dem Aufwachen keine Ruhe. Danke fürs Abholen.',
    ],
    [
      'K',
      'Flugjacke holen',
      'Im Ärmel ist eine Quittung. Ich habe sie dort eingenäht, als der Schreiber an Bord kam.',
    ],
    ['X', 'Klebstoff prüfen', 'Du>Auf dem Papier klebt Siegelglas. Derselbe Vogel wie in Salias Probe.'],
    [
      'A',
      'Passagiernummer lesen',
      'Er hat sich als Gast angemeldet und hatte trotzdem einen Schlüssel für die Brücke. Seine Nummer endet auf siebzehn.',
    ],
    [
      'B',
      'Aussage aufnehmen',
      'Ich kann vor dem Rat sprechen. Oder ihr spielt das Band. Meine Stimme zittert noch.',
      0,
      ['Ren selbst sprechen lassen', 'Eine Aufnahme vorlegen'],
    ],
    [
      '@nima',
      'Anhörung sichern',
      'Ich bleibe bei Ren, bis er fertig ist.§Ich behalte das Original bei mir. Der Rat bekommt eine Kopie.~Sefas Fähre hat gerade aufgesetzt. Hol sie am Landeplatz ab.',
    ],
  ]),
  arc('summit', 'Am Boden bleiben', 'Sefa', -126, -32, [
    [
      'F',
      'Ehrenwache rufen',
      'Ich bin hinter der Bank. Ein Splitter im Ärmel, mehr nicht. Sag Nima, sie soll Ren drinnen behalten.',
    ],
    [
      'X',
      'Hitzenester finden',
      'Du>Im Holz glimmt es noch. Das Metall unter der Bank ist viel heisser als oben auf dem Tisch.',
    ],
    [
      'valve',
      'Löschwasser öffnen',
      'Danke. Jetzt riecht man wieder den Garten. Eben war da nur dieser süsse Geruch nach Lack.',
    ],
    [
      'K',
      'Stoffrest sichern',
      'Du>Ein Stück Schärpe. Auf der Rückseite schimmert das Sarun-Zeichen falsch herum.',
    ],
    [
      'A',
      'Sitzplan öffnen',
      'Man hat mich erst heute Morgen auf diesen Platz gesetzt. Gestern sass hier der Ratsschreiber.',
    ],
    [
      'B',
      'Platz sperren',
      'Olo will den Platz reinigen. Was muss vorher gesichert werden, wenn die Hitze von unten kam?',
      2,
      ['Die Tischplatte', 'Die Unterseite der Bank'],
    ],
  ]),
  arc('witness', 'Sieben Minuten', 'Yli', -109, -51, [
    [
      'A',
      'Torzeiten sichern',
      'Olo hat zwei Uhren. Eine läuft nach dem Hafen, die andere nach dem Rat. Die Ratszeit geht sieben Minuten vor.',
    ],
    [
      'F',
      'Zeitzeichen holen',
      'Du>Am Hafen ist es neun Uhr. Was steht bei Olo?~Olo>Neun Uhr sieben. So geht das schon den ganzen Winter.',
    ],
    [
      'X',
      'Abdruck messen',
      'Der Abdruck auf dem Zünder nennt 08.42 Uhr nach Ratszeit. Wir müssen davon sieben Minuten abziehen.',
    ],
    [
      'B',
      'Hafenzeit wählen',
      'Du>Welche Zeit muss ich im Hafenarchiv suchen?',
      3,
      ['08.49 Uhr', '09.07 Uhr', '08.35 Uhr'],
    ],
    [
      'K',
      'Handschuh eintüten',
      'Innen klebt Wachs von einer Schreibtafel. Das Muster passt zum Wappen des Ratsbüros.',
    ],
    [
      '@nima',
      'Widerspruch erklären',
      'Sefa sass um diese Zeit noch in der Fähre. Das entlastet sie. Für eine Anklage brauchen wir den Namen auf dem Laborbild.',
    ],
  ]),
  arc('treaty', 'Die offene Tür', 'Nima', -112, -28, [
    [
      'N',
      'Notausgang öffnen',
      'Beim Anschlag blieb die Tür zum Garten zu. Ich will wissen, warum der Rat nur seine eigenen Leute rausgelassen hat.',
    ],
    [
      'A',
      'Türprotokoll prüfen',
      'Du>Freigabe nur für Amtsträger. Der Beschluss stammt aus dem Winter der Hungerroute.',
    ],
    [
      'F',
      'Olo befragen',
      'Olo>Ich habe den Türhebel festgehalten. Der Motor war stärker als meine Hand. Ihr könnt meinen Namen ins Protokoll schreiben.',
    ],
    [
      'K',
      'Keil beschaffen',
      'Du>Ein alter Pflanzkeil passt genau unter die Tür. Yli hat einen ganzen Sack davon gebracht.',
    ],
    [
      'B',
      'Wache einteilen',
      'Olo will seinen Posten abgeben. Soll er bleiben und die Gäste unterweisen oder vor dem Rat aussagen?',
      0,
      ['Olo schult die Wache', 'Olo geht vor den Rat'],
    ],
    [
      'board',
      'Türfreigabe ersetzen',
      'Olo zeigt allen den Handhebel.§Yli hat die Wache übernommen.~Am Labor brennt Papier. Ivens Helfer haben noch einen Schlüssel!',
    ],
  ]),
  arc('joint', 'Der kalte Kanal', 'Ren', 7, -63, [
    [
      'X',
      'Asche prüfen',
      'Auf der Argo haben wir Frachtbriefe auf hitzefeste Folie gedruckt. Schau unter dem weissen Staub nach den Rändern.',
    ],
    [
      'K',
      'Folien trennen',
      'Du>Auf der ersten steht Saatgut. Die zweite ist eine Karte mit drei blauen Linien.',
    ],
    [
      'F',
      'Edda anrufen',
      'Edda>Woher habt ihr die Karte? Die Linien führen zu uns nach Boreas. Nur die Flottenleitung kennt alle drei.',
    ],
    [
      'A',
      'Verteiler lesen',
      'Du>Ein Empfänger auf Aether hat jede Änderung der Karte bekommen. Die Kennung fehlt.',
    ],
    [
      'N',
      'Notkanal sichern',
      'Edda>Ich überspiele unser Funkbuch auf Band. Wenn das Licht ausgeht, findet ihr mich im Dorf Isfjord.',
    ],
    [
      '@nima',
      'Rat informieren',
      'Ren hat die beiden Folien an alle Delegationen verteilt. Die Argo darf wieder starten. Ich schulde dir noch eine Antwort auf die Bitte um Schiffe.',
    ],
  ]),
  arc('fall', 'Die Stimme im Wind', 'Edda', -22, -58, [
    [
      'F',
      'Isfjord erreichen',
      'Ich habe mein Mikrofon in einen Handschuh gesteckt. Sonst friert der Atem auf der Membran fest.~Du>Deine Karte kam an. Ich bin bei der Station.',
    ],
    [
      'X',
      'Eisrand prüfen',
      'Wie dick ist die Eisschicht auf den Antennen?~Du>Auf zweien handbreit. Eine ist ganz blank.',
    ],
    [
      'A',
      'Enteisung prüfen',
      'Die dritte Schüssel hat sich drei Minuten vor dem Angriff zum Empfang aufgeheizt. Jemand wusste, wann es losgeht.',
    ],
    [
      'K',
      'Bandhülle bergen',
      'Du>Leer. Auf dem Deckel ist eine Kinderzeichnung von einem Haus mit einem blauen Dach.',
    ],
    [
      'N',
      'Warnlicht speisen',
      'Das ist mein Haus. Ich lasse am Dorfplatz die blaue Lampe brennen. Der Weg ist vereist.',
    ],
    [
      'B',
      'Rückruf vereinbaren',
      'Wenn die Verbindung abbricht, wer soll meine Schwester benachrichtigen?',
      0,
      ['Juna auf Aether', 'Yrsa in Frostholm'],
    ],
  ]),
  arc('frost', 'Winterpost', 'Edda', -118, 161, [
    [
      '@edda',
      'Aufnahme besprechen',
      'Meine Schwester Yrsa will, dass ich den Posten räume. Aber wenn ich gehe, hat morgen keiner mehr Dienst.~Du>Dann machen wir eine Übergabe.',
    ],
    [
      'K',
      'Handkurbel holen',
      'Das Bandgerät gehörte meinem Vater. Er brachte damit im Winter Nachrichten von Haus zu Haus.',
    ],
    ['X', 'Rollen untersuchen', 'Du>Die innere Rolle hat einen Riss. Die äussere ist nur festgefroren.'],
    ['coil', 'Wicklung einsetzen', 'Wenig Strom. Die alte Isolierung wird klebrig, sobald sie heiss wird.'],
    [
      'A',
      'Bandlänge berechnen',
      'Du>Sechs Minuten sind bespielt. Die erste und letzte Minute sind Wetterberichte. Wie viel bleibt dazwischen?',
    ],
    [
      'B',
      'Ausschnitt festlegen',
      'Wir haben nur Platz für den Mittelteil. Wieviel Band spulen wir auf?',
      2,
      ['Zwei Minuten', 'Vier Minuten', 'Fünf Minuten'],
    ],
  ]),
  arc('runner', 'Das siebte Bett', 'Edda', -16, -64, [
    [
      'K',
      'Spind öffnen',
      'Da liegen sechs Paar Handschuhe. Wir waren zu siebt. Jemand ist ohne Mantel durch die Hintertür gegangen.',
    ],
    ['X', 'Tauwasser prüfen', 'Du>Abdrücke von einer Trage. Zwei schmale Rinnen führen zur Notleitung.'],
    [
      'valve',
      'Leitung entlüften',
      'Vorsicht. Der Druck treibt die Postkapseln bis nach Frostholm. Ich schicke Yrsa einen Zettel.',
    ],
    [
      'F',
      'Antwort empfangen',
      'Yrsa>Den siebten Mann haben wir hier. Er hat bis zuletzt die Schüssel beheizt. Er dachte, er führt einen Rettungsflug herein.',
    ],
    [
      'A',
      'Flugziel lesen',
      'Du>Die Flugnummer gehört zur Morgenrot. Die Maschine ist seit neunzehn Jahren ausser Dienst.',
    ],
    [
      'B',
      'Zeugen schützen',
      'Yrsa braucht eine Anweisung. Wo soll sie den Lotsen unterbringen?',
      0,
      ['In der Klinik', 'Bei der Funkgilde'],
    ],
  ]),
  arc('array', 'Der falsche Pilot', 'Yrsa', 125, -293, [
    [
      '@yrsa',
      'Lotsen anhören',
      'Er erkennt die Stimme. Vor neunzehn Jahren hat ihn genau dieser Pilot durch ein Eisfeld gebracht. Darum hat er gehorcht.',
    ],
    [
      'F',
      'Erinnerung vorspielen',
      'Lotse>Er hat immer vor dem Wort «bitte» Luft geholt. Gestern war der Atem zweimal genau gleich lang.',
    ],
    [
      'X',
      'Pausen vergleichen',
      'Du>Die Störgeräusche wiederholen sich bis ins kleinste Detail. Das war eine Aufnahme.',
    ],
    [
      'N',
      'Bandgeräte koppeln',
      'Lass das alte Band links und den Anflug rechts laufen. Hör auf das Kratzen am Schluss.',
    ],
    [
      'A',
      'Schnittliste lesen',
      'Du>Der Satz mit der Bitte stammt aus dem alten Notruf. Der Befehl an den Lotsen wurde später angehängt.',
    ],
    [
      'B',
      'Verfälschung belegen',
      'Welches Detail lässt sich beim freien Sprechen kaum zweimal genau wiederholen?',
      1,
      ['Der gleiche Kratzer im Atem', 'Die Flugnummer', 'Der Name des Piloten'],
    ],
  ]),
  arc('safe', 'Ein Befehl in zwei Teilen', 'Edda', 22, -81, [
    [
      'A',
      'Rückseite lesen',
      'VOSS-01 ist ein Dienstanschluss. Den benutzen auch seine Stellvertreter. Juna braucht mehr als eine Nummer.',
    ],
    [
      'K',
      'Quittung einsammeln',
      'Du>Der Abzug der Reserve wurde von Juna bestätigt. Das Feld für den Grund ist leer.',
    ],
    [
      'X',
      'Stiftdruck prüfen',
      'Hier wurde mit Bleistift radiert. Unter der Lampe erkenne ich noch «Schutz von Min».',
    ],
    [
      'F',
      'Mara anrufen',
      'Mara>Ich habe nie eine Wache angefordert. Min schlief und wir warteten auf die Post. Wer kennt ihren Namen?',
    ],
    [
      'B',
      'Zugriff eingrenzen',
      'Du>Nur einer hat vor mir den Schichtplan und Maras Liste gesehen. Wer hat mir sogar seine Ration angeboten?',
      3,
      ['Toma', 'Enno', 'Voss'],
    ],
    [
      'N',
      'Bandkopie senden',
      'Juna hat alles. Ich bleibe in Boreas und richte das Nachtprogramm ein. Bring für die Reise zur Schmelze unbedingt Kryokristalle mit.',
    ],
  ]),
  arc('ice', 'Der Preis der Wärme', 'Yrsa', -11, -54, [
    [
      'X',
      'Kühlmantel prüfen',
      'Zwei Kristalle nebeneinander können bei der Erwärmung springen. Trenne sie, bevor du startest.',
    ],
    [
      'K',
      'Filz holen',
      'Du>Auf dem Filz steht «Morgenrot». Wie viel von diesem Schiff ist hier noch im Umlauf?',
    ],
    [
      'A',
      'Versteigerung öffnen',
      'Fast alles. Die Krankenstation bekam die Sitze, die Schule den Projektor. Der Pilot behielt nur den Funkrekorder.',
    ],
    [
      'F',
      'Liv verständigen',
      'Liv>Voss hat mir erzählt, das Gerät sei verbrannt. Wenn es noch da ist, kann ich seine Abholquittung finden.',
    ],
    [
      'B',
      'Beweisweg sichern',
      'Du>Wer soll die ungekürzte Aufnahme aufbewahren, bis Juna entschieden hat?',
      0,
      ['Edda behält das Band', 'Yrsa übernimmt es'],
    ],
    [
      'N',
      'Archiv versiegeln',
      'Meine Schwester hat den Schlüssel am Handgelenk.§Ich lege es zu den Familienaufnahmen. Hier sucht es keiner.~Geh zu Juna. Sie hat die ganze Nacht auf deinen Rückruf gewartet.',
    ],
  ]),
  arc('inquiry', 'Meine Unterschrift', 'Juna', -111, -66, [
    [
      '@juna',
      'Juna anhören',
      'Ich habe den Befehl am Tor gelesen. Ein Kind in Gefahr. Ich habe die Reserve losgeschickt, bevor ich Mara gefragt habe.~Du>Er hat genau gewusst, wie du reagierst.',
    ],
    [
      'A',
      'Fahrzeit prüfen',
      'Der Wagen hat vier Minuten bis zum Hangar gebraucht. Als die Besatzung dort ankam, war der Angriff schon im Gang.',
    ],
    [
      'X',
      'Abrieb vergleichen',
      'Du>Die Kratzer auf deinem Schlüssel passen zum Abdruck auf der Kopie in der Bushalle.',
    ],
    [
      'K',
      'Ersatzschlüssel bergen',
      'Den Rohling habe ich Voss für den Notfall gegeben. Er wusste, wo wir bei Beschuss die Familien unterbringen.',
    ],
    [
      'F',
      'Ana zuschalten',
      'Ana>Du kannst dich morgen entschuldigen. Heute will ich wissen, ob mein Bruder wieder mit dem Bus zur Schule kann.',
    ],
    [
      'B',
      'Schutz festlegen',
      'Ich habe noch zwei freie Leute. Wo lässt du sie bis zur Anhörung wachen?',
      0,
      ['Auf der Buslinie', 'Vor der Klinik'],
    ],
  ]),
  arc('record', 'Unter vier Augen', 'Liv', -5, -46, [
    [
      'A',
      'Abholschein lesen',
      'Da steht mein Name als Absenderin. Ich habe für einen versiegelten Peilsender unterschrieben, nicht für Flottenschlüssel.',
    ],
    [
      'X',
      'Siegel ausleuchten',
      'Du>Im Rand sind sechs kleine Vertiefungen. Eine für jede Welt. Der Sender hat die Zugänge der Schiffe mitgeschrieben.',
    ],
    [
      'F',
      'Toma erreichen',
      'Toma>Beim Einbau des Navigators habe ich das Glas abgeklemmt. Bis dahin hat jedes Schiff in Reichweite seine Kennung gesendet.',
    ],
    [
      'N',
      'Fernzugriff kappen',
      'Gut. Jetzt kann er keine neuen Kennungen mehr holen. Die bisherigen liegen noch im Speicher der Station.',
    ],
    [
      'K',
      'Rekorder einstecken',
      'Du>Ich lasse das Gerät mitlaufen. Wenn Voss spricht, soll Juna jedes Wort hören.',
    ],
    [
      'B',
      'Rückendeckung wählen',
      'Ich kann die Aufnahme an Mara spiegeln oder direkt zur Wache leiten. Voss wartet in der Wetterstation.',
      0,
      ['Mara als Zeugin', 'Talwacht mithören lassen'],
    ],
  ]),
  arc('siege', 'Die stumme Schicht', 'Vika', 138, -105, [
    [
      'F',
      'Ofenfunk finden',
      'Hörst du das Klirren? Wir schlagen die Essenslöffel an die Rohre. Die Wache hat uns die Handgeräte abgenommen.',
    ],
    [
      'X',
      'Wandtemperatur messen',
      'Du>Die linke Wand ist kalt. Rechts dahinter glüht noch etwas.~Dann lebt der Ofen. Wir müssen zuerst den Druck ablassen.',
    ],
    [
      'valve',
      'Dampf abführen',
      'Langsam. Einmal habe ich das zu schnell gemacht. Seitdem trage ich links einen Handschuh mehr.',
    ],
    ['N', 'Laufsteg kühlen', 'Du>Der Dampf geht nach oben. Der Weg zu den Schlafplätzen ist frei.'],
    [
      'K',
      'Stiefel verteilen',
      'Die Wachen haben sogar die Sohlen eingesammelt. In dem Fach sind Ersatzpaare für die ganze Schicht.',
    ],
    [
      'A',
      'Schichtliste öffnen',
      'Alle da. Ich warte am Tor. Bevor ich dir irgendwohin folge, will ich wissen, wer über unsere Arbeit entscheidet.',
    ],
  ]),
  arc('staking', 'Das Fundament', 'Vika', 91, 27, [
    [
      'X',
      'Basalt abklopfen',
      'Im Norden klingt die Platte hohl. Wenn wir dort den Reaktor setzen, sitzt er morgen früh ein Stockwerk tiefer.',
    ],
    [
      'K',
      'Messleine ausrollen',
      'Du>Die Leine verschwindet sechs Meter in einer Ritze. Unten fliesst Wasser.',
    ],
    [
      'F',
      'Kord erreichen',
      'Kord>Das ist die alte Trinkwasserader. Das Dorf Esse lebt davon. Bitte bohrt westlich vom Riss.',
    ],
    [
      'A',
      'Bohrplan lesen',
      'Du>Der westliche Punkt liegt bei der tiefsten Basaltschicht. Die Kühlung müsste dort länger laufen.',
    ],
    [
      'B',
      'Baugrund entscheiden',
      'Wo liegt der tragende Fels ausserhalb der Wasserader?',
      2,
      ['Nordkante', 'Westlich der Ritze', 'Direkt am Riss'],
    ],
    [
      'pump',
      'Wasserwache einrichten',
      'Die Sonde meldet jeden Tropfen, bevor er heiss wird. Jetzt gebe ich den Bau der Geothermie frei.',
    ],
  ]),
  arc('reactor', 'Die kalte Giessform', 'Kord', 68, 20, [
    [
      'N',
      'Wärme auskoppeln',
      'Im Dorf liegen Kinder mit verbrannten Händen. Sie holen die warmen Steine selbst aus den Schloten. Können wir eine Leitung legen?',
    ],
    [
      'pipe',
      'Abzweig setzen',
      'Du>Ich lege ein zweites Rohr für den Rücklauf. So bleibt das Wasser in Bewegung.',
    ],
    ['X', 'Verlust messen', 'Am Ausgang sind es sechzig Grad, am Ende zwanzig. Fürs Bad reicht das schon.'],
    [
      'K',
      'Dämmung suchen',
      'Vika>Wir haben Matten für die Baracken bestellt. Eine Rolle kann ich entbehren.',
    ],
    [
      'B',
      'Matten verteilen',
      'Du>Wie teilen wir die erste Lieferung auf?',
      0,
      ['Dorfleitung zuerst dämmen', 'Schlafplätze zuerst dämmen'],
    ],
    [
      'F',
      'Esse anrufen',
      'Die Kinder bekommen heute ein warmes Bad.§Die erste Schicht hat warme Betten. Esse nimmt solange unser Restwasser.~Für die nächste Rolle brauchen wir ein richtiges Lager.',
    ],
  ]),
  arc('bunks', 'Zwölf Stunden', 'Vika', 81, -15, [
    [
      'A',
      'Ruhezeiten lesen',
      'Sie haben denselben Namen in zwei Schichten eingetragen. Wer hier morgens rausgeht, soll am Mittag schon wieder anfangen.',
    ],
    [
      'F',
      'Ada befragen',
      'Ada>Es war meine Idee. Ohne die Doppelschicht fehlen uns am Ende drei Platten. Was soll ich den Schiffen sagen?',
    ],
    [
      'K',
      'Altteile zählen',
      'Du>Drei verbogene Platten. Kord kann sie noch einmal walzen, wenn wir die Ränder abschneiden.',
    ],
    [
      'X',
      'Material testen',
      'Unter der Kruste ist genug Metall. Auf einer Platte erkenne ich den Namen eines alten Schleppers.',
    ],
    [
      'B',
      'Schichtplan ändern',
      'Was geben wir auf, damit die Leute heute schlafen können?',
      0,
      ['Neue Platten durch Altteile ersetzen', 'Die Flotte später ausrüsten'],
    ],
    [
      'N',
      'Stempeluhr umstellen',
      'Ada hat die Altteile markiert.§Juna verschiebt den Start. Zum ersten Mal hat die Flotte auf eine Schicht gewartet.~Zeig Kord das Zeichen auf dem Schlepper.',
    ],
  ]),
  arc('foundry', 'Die Namen im Stahl', 'Kord', 194, 174, [
    [
      '@kord',
      'Giessbuch aufschlagen',
      'Ich kenne das Zeichen. Mein Vater goss die Türen für die Morgenrot. Jede Tür bekam den Namen eines Menschen, der sie gebaut hatte.',
    ],
    ['K', 'Matrize bergen', 'Du>Unter dem Griff steht ein einzelner Buchstabe. V. Für Voss?'],
    [
      'X',
      'Buchstaben freilegen',
      'Vera. Meine Mutter. Sie war die Lotsin, die der Morgenrot die Landung verweigert hat.',
    ],
    [
      'A',
      'Aussage lesen',
      'Vera>«Ich hätte die Bahn aufmachen können. Aber zur gleichen Zeit kam ein vollbesetztes Wohnschiff ohne Bremsen herein.»',
    ],
    [
      'B',
      'Protokoll ergänzen',
      'Du>Warum hat Vera den Frachter warten lassen?',
      1,
      ['Eine Notlandung blockierte die Bahn', 'Die Ladung war verdorben', 'Sie kannte den Piloten'],
    ],
    [
      'F',
      'Vika benachrichtigen',
      'Gib Voss die ganze Aufnahme, wenn du ihn wiedersiehst. Ich bringe die Walzen ins Werk. Die Namen kommen mit.',
    ],
  ]),
  arc('tooling', 'Gelbe Westen', 'Ada', 107, 1, [
    [
      'K',
      'Westen auspacken',
      'Jede Weste hat zwei Taschen. Links für den Verband, rechts für die Liste mit den Leuten, die du zurückbringen sollst.',
    ],
    [
      'board',
      'Notlicht einsetzen',
      'Du>Die Lichter sind von beiden Seiten sichtbar. Auf einem Schlachtfeld fällt das auf.~Genau deshalb müssen wir sie abschalten können.',
    ],
    [
      'N',
      'Übungsnetz wählen',
      'Vika>Schalte den Werkhof vom Alarmkreis ab. Letzte Woche ist bei der Übung die ganze Stadt gekommen.',
    ],
    [
      'X',
      'Blindstelle suchen',
      'Du>Hinter der Kaserne kommt kein Licht an. Wer dort liegt, muss sich mit der Hand melden.',
    ],
    [
      'F',
      'Handzeichen abfragen',
      'Ada>Eine Faust heisst Halt. Eine offene Hand heisst Hilfe. Die offenen Hände gehen immer vor.',
    ],
    [
      'B',
      'Reihenfolge üben',
      'Zwei Leute winken. Einer zeigt die Faust, der andere die offene Hand. Wen suchst du zuerst?',
      2,
      ['Die Faust', 'Die offene Hand'],
    ],
  ]),
  arc('upgrade', 'Ein Platz im Bauch', 'Toma', 20, -5, [
    [
      'X',
      'Rumpf vermessen',
      'Kord hat die Platten so gewalzt, dass sie bei Wärme nach aussen arbeiten. Sieh nach, ob innen genug Platz für Tragen ist.',
    ],
    [
      'K',
      'Gurte holen',
      'Du>Im Frachtnetz sind vier Gurte. Für eine Trage brauche ich zwei. Ein leerer Platz bleibt für die Ausrüstung.',
    ],
    [
      'A',
      'Beladung prüfen',
      'Die Flotte hat dir nur Munition zugeteilt. Wenn du jemanden aufnehmen willst, musst du einen Teil zurücklassen.',
    ],
    [
      'B',
      'Reserve wählen',
      'Du>Was soll im Notfall sofort griffbereit sein?',
      0,
      ['Ein Medikit', 'Eine Sauerstoffflasche'],
    ],
    [
      'F',
      'Mara informieren',
      'Mara>Ich schicke ein Medikit mit der Post.§Die Flasche ist unterwegs. Prüfe vor dem Start den Druck.~Ich habe die Namen der Sanitäter. Bring sie zurück.',
    ],
    [
      'N',
      'Bordnetz prüfen',
      'Die Anzeige hält. Bring den zweiten Stromkreis zur Antenne. Wenn Voss die Fenster schliesst, bleibt uns nur das Gegenfeld.',
    ],
  ]),
  arc('rear', 'Zwischen zwei Pulsen', 'Vika', 100, -25, [
    [
      'X',
      'Antenne abtasten',
      'Das obere Segment hat einen Treffer. Wir können noch senden, aber die Rückmeldung geht im eigenen Feld verloren.',
    ],
    [
      'coil',
      'Empfang trennen',
      'Du>Ich führe den Empfang über eine zweite Spule. Jetzt kommen Antworten. Mehr als wir Schiffe haben.',
    ],
    [
      'F',
      'Zivilkanal öffnen',
      'Ana>Linie vier meldet sich. Wir fahren die Familien vom Hafen ins Tal. Wenn ihr alle Fenster auf einmal öffnet, stehen wir im Abgas.',
    ],
    [
      'A',
      'Zeitplan prüfen',
      'Du>Die Busse brauchen zwei Minuten. Die erste Welle kann währenddessen im Schatten der Monde warten.',
    ],
    [
      'B',
      'Abflug staffeln',
      'Juna>Entscheide, wer zuerst ins Fenster geht. Der zweite Verband deckt den Rückweg.',
      0,
      ['Rettungsschiffe zuerst', 'Schutzverband zuerst'],
    ],
    [
      'N',
      'Uhr synchronisieren',
      'Die Sanitäter markieren die Landestelle.§Die Eskorte hält die Bahn für die Tragen frei.~Ana gibt grünes Licht. Ruf die Flotte am grossen Sender zusammen.',
    ],
  ]),
  arc('beach', 'Weisse Fahnen', 'Juna', -173, 64, [
    [
      'F',
      'Rettungsband suchen',
      'Zwischen den Militärkanälen ruft ein ziviler Lotse. Er nennt sich Orin. Hör erst zu, bevor du antwortest.',
    ],
    [
      'A',
      'Anweisung lesen',
      'Orin>«Die weissen Fahnen am Tor sind Vermessungspunkte. Die Geschütze sind darauf eingeschossen.»',
    ],
    [
      'X',
      'Fahnen einmessen',
      'Du>Die Schusslinien kreuzen sich auf dem Platz. Hinter der niedrigen Mauer gibt es einen toten Winkel.',
    ],
    [
      'K',
      'Spiegel holen',
      'Nimm den Spiegel aus dem Werkzeugkasten. Damit können die Pioniere über die Mauer schauen, ohne den Kopf rauszustrecken.',
    ],
    [
      'lens',
      'Periskop bauen',
      'Du>Ich sehe einen Versorgungskanal und die Abdrücke einer Bahre. Kein Wachposten.',
    ],
    [
      'B',
      'Sammelort bestimmen',
      'Wo steht das Lazarett ausserhalb der vermessenen Schusslinien?',
      2,
      ['Zwischen den Fahnen', 'Im Schutz der Mauer'],
    ],
  ]),
  arc('forward', 'Eine Leitung für drei', 'Vika', -198, 59, [
    [
      'N',
      'Schleuse speisen',
      'Wir haben Luft für das Zelt. Jetzt brauche ich noch eine zweite Leitung für die Tragen.',
    ],
    [
      'pipe',
      'Anschluss legen',
      'Du>Die Kupplung passt zu den alten Grubenschläuchen.~Sefa>Natürlich. Wir haben die Anlage gebaut. Bezahlt hat uns niemand.',
    ],
    [
      'X',
      'Leitungsweg prüfen',
      'Die Leitung verschwindet unter dem Tor und kommt hinten beim Lager Kralle wieder raus.',
    ],
    [
      'F',
      'Gefangene erreichen',
      'Orin>Hier sind drei. Ich und zwei Sprengmeister. Die Wachen wollen, dass wir das Südtor sprengen, wenn ihr kommt.',
    ],
    [
      'B',
      'Antwort vereinbaren',
      'Du>Wie erkennt ihr uns, wenn wir das Lager erreichen?',
      0,
      ['Wir blinken zweimal', 'Wir rufen eure Namen'],
    ],
    [
      'K',
      'Erkennungszeichen packen',
      'Die Lampen sind geladen.§Ich habe die Namen auf die Westen geschrieben.~Orin hält die beiden von den Zündern fern. Ihr müsst die Wache ausschalten.',
    ],
  ]),
  arc('thieves', 'Der Bote', 'Orin', -126, -119, [
    [
      'X',
      'Zünder suchen',
      'Bleib rechts von den Kisten. Den Draht unter der Tür habe ich selbst gespannt, als die Wache zusah.',
    ],
    [
      'K',
      'Werkzeug sichern',
      'Du>Eine Zange und ein Pinsel. Wozu der Pinsel?~Um den Staub von den Farben zu bekommen. Hier sieht alles grau aus.',
    ],
    [
      'A',
      'Schaltbild lesen',
      'Die Lampe ist rot verdrahtet. Der eigentliche Kontakt sitzt auf einer blauen Platine unter der Klemme.',
    ],
    [
      'N',
      'Prüflast abkoppeln',
      'Du>Die Lampe brennt noch. Der Messstrom ist weg. Jetzt kann ich unter die Abdeckung greifen.',
    ],
    [
      'B',
      'Auslöser lokalisieren',
      'Was musst du aus dem Sockel lösen?',
      1,
      ['Die blaue Platine', 'Den roten Lampendraht'],
    ],
    [
      'F',
      'Lazarett vorbereiten',
      'Vika>Die Tragen stehen bereit. Orin hat noch Kraft genug, uns den Weg zu zeigen. Geh jetzt zu ihm.',
    ],
  ]),
  arc('stand', 'Mein letzter Botengang', 'Orin', -176, 51, [
    [
      'K',
      'Tasche öffnen',
      'Jahrelang habe ich versiegelte Anweisungen herumgetragen. Heute habe ich zum ersten Mal eine geöffnet. Ich kann sie nicht wieder zumachen.',
    ],
    [
      'A',
      'Anweisung lesen',
      'Voss>«Alle zivilen Zugänge schliessen. Ausnahme für das erste Schiff mit Insulin.»',
    ],
    [
      'F',
      'Mara erreichen',
      'Mara>Das erste Schiff ist leer. Wir haben das Insulin auf sechs kleine Fähren verteilt. Keine hat allein genug für ein Dorf.',
    ],
    [
      'X',
      'Siegel prüfen',
      'Du>Der Abdruck passt zu Hadis Urkunde. Voss hat mit dem falschen Siegel echte Befehle unterschrieben.',
    ],
    [
      'B',
      'Nachricht weitergeben',
      'Soll ich die Piloten schon warnen oder warten, bis die Wache am Relais fällt?',
      0,
      ['Piloten sofort warnen', 'Nur die Lotsen informieren'],
    ],
    [
      'N',
      'Rückkanal öffnen',
      'Die Fähren gehen auf Abstand.§Die Lotsen halten die Fähren im Schatten.~Der Wächter am Relais antwortet von selbst. Er hört auf keine Stimme mehr.',
    ],
  ]),
  arc('keeper', 'Die alte Mechanik', 'Sefa', -188, 48, [
    [
      'X',
      'Schlüssel abformen',
      'Diese Kerben kenne ich. Die letzte ist tiefer als alle anderen. Damit konnte man die Tür auch ohne Motor öffnen.',
    ],
    ['K', 'Handbuch bergen', 'Du>Auf dem Umschlag stehen die Namen von neun Lehrlingen. Einer ist Hadi.'],
    [
      'F',
      'Hadi anrufen',
      'Hadi>Wir haben die Türen nach einem Grubenbrand umgebaut. Wenn eine Hand am Griff bleibt, darf das Tor nie ganz zufallen.',
    ],
    [
      'valve',
      'Rückschlag sichern',
      'Du>Mein Griff hält jetzt auch ohne Hand. Sag den Pionieren, sie sollen sich bereitmachen.',
    ],
    [
      'B',
      'Notweg festlegen',
      'Sollen sie zuerst den Weg zur Luftzentrale oder den Rückweg zum Lazarett markieren?',
      0,
      ['Zur Luftzentrale', 'Zum Lazarett'],
    ],
    [
      'N',
      'Hydraulik vorladen',
      'Die Pioniere legen die erste Leine nach innen.§Die Leine zum Zelt liegt.~Geh zum Riegel am Südtor. Der Rest ist Handarbeit.',
    ],
  ]),
  arc('yard', 'Jeder Atemzug', 'Mara', -235, 4, [
    [
      'F',
      'Keller anrufen',
      'Eine Gruppe ziviler Arbeiter sitzt unter dem Depot. Ihre Luft geht in dieselbe Leitung wie die der Wachmannschaft.',
    ],
    [
      'X',
      'Druckabfall messen',
      'Du>Der Druck sinkt auch dort, wo niemand mehr ist. Eine Leitung bläst ins Freie.',
    ],
    [
      'A',
      'Ventilplan lesen',
      'Der rote Kreis versorgt das Depot. Der blaue endet an der gebrochenen Aussenwand.',
    ],
    [
      'B',
      'Leck isolieren',
      'Welchen Kreis trennst du, damit die Menschen im Keller weiter Luft bekommen?',
      2,
      ['Rot', 'Blau'],
    ],
    [
      'pump',
      'Notpumpe anwerfen',
      'Du>Unter der Luke klopft es dreimal.~Sefa>Ich kenne das Signal. Halte durch, wir sind gleich da.',
    ],
    [
      'K',
      'Masken ausgeben',
      'Die Masken reichen bis zur Umschaltung. Am Luftverteiler kannst du auch den Menschen auf der anderen Seite helfen.',
    ],
  ]),
  arc('supply', 'Die andere Seite', 'Juna', -166, -18, [
    [
      'A',
      'Dienstplan bergen',
      'Unter den Namen sind Rekruten aus der Mine. Sie glauben, wir seien hier, um ihnen die letzte Luft zu nehmen.',
    ],
    [
      'F',
      'Wachfunk öffnen',
      'Rekrut>Wer hat den Druck wieder aufgedreht? Unser Hauptmann sagt, ihr hättet das Ventil gesprengt.~Du>Sieh auf dein Manometer.',
    ],
    [
      'X',
      'Druck aufzeichnen',
      'Der Zeiger steht ruhig. Wenn ich das Bild weitergebe, legen vielleicht noch mehr Leute die Waffen nieder.',
    ],
    [
      'B',
      'Abzug anbieten',
      'Wie sollen die Unbewaffneten das Depot verlassen?',
      0,
      ['In kleinen Gruppen zum Tor', 'Mit der Sanitätskolonne'],
    ],
    [
      'N',
      'Gassen beleuchten',
      'Die Laternen bis zum Tor sind an.§Die gelben Westen sammeln sich bei der Schleuse.~Die Geschützmannschaft hat den Kanal gewechselt.',
    ],
    [
      'K',
      'Feuerplan sichern',
      'Du>Sie zielen auf die Fähren. Die Korrektur kommt aus der Batterie im Osten. Wir müssen zur Flanke.',
    ],
  ]),
  arc('guns', 'Was die Tür hört', 'Edda', -218, -84, [
    [
      'F',
      'Torfunk finden',
      'Auf dem Kanal läuft die Stimme von Voss in einer Schleife. Der Befehl wiederholt sich alle acht Sekunden.',
    ],
    [
      'X',
      'Hintergrund prüfen',
      'Du>Beim vierten Durchlauf ist ein Husten zu hören. Das gehört nicht zur Aufnahme.',
    ],
    [
      'A',
      'Wartungsliste lesen',
      'Hier arbeitet noch jemand. Ein Archivar hat die letzte Tür auf Handbetrieb gestellt.',
    ],
    [
      'coil',
      'Sprechanlage flicken',
      'Archivar>Im Westen ist der Reaktor. Wenn die Soldaten die Kühlung ausschalten, gehen die Namen im Zivilnetz verloren.',
    ],
    [
      'B',
      'Sicherung priorisieren',
      'Was soll ich zuerst auf mein Band ziehen?',
      0,
      ['Die Liste der Vermissten', 'Die Originalbefehle'],
    ],
    [
      'N',
      'Sicherung starten',
      'Die Familien bekommen ihre Namen zurück.§Für den Prozess haben wir jetzt Originale.~Das Band läuft. Ihr könnt in die innere Halle vorstossen.',
    ],
  ]),
  arc('copy', 'Sechs kleine Schiffe', 'Liv', -255, -113, [
    [
      'F',
      'Erste Fähre rufen',
      'Pilotin>Ich sehe eine grüne Spur. Dahinter warten noch fünf. Wenn ich jetzt durchgehe, sperrt ihr die anderen wieder aus?',
    ],
    [
      'A',
      'Fensterdauer lesen',
      'Du>Das Fenster reicht für zwei Maschinen nebeneinander. Wir brauchen drei Durchgänge für eure sechs Schiffe.',
    ],
    [
      'B',
      'Staffelung wählen',
      'Wie viele Paare muss ich auf dem Schirm halten?',
      3,
      ['Ein Paar', 'Zwei Paare', 'Drei Paare'],
    ],
    [
      'board',
      'Paaranzeige einbauen',
      'Jede Anzeige hat zwei Punkte. Wenn einer verschwindet, lasse ich den Partner am Rand warten.',
    ],
    [
      'X',
      'Letzte Kennung prüfen',
      'Du>Der sechste Punkt ist die Post siebzehn. Ich dachte, die Maschine liegt noch am Wrack.~Das ist jetzt die Kennung der Strecke. Sie gehört uns allen.',
    ],
    [
      'N',
      'Lotsen verbinden',
      'Die sechs hören einander. Jetzt fehlen ihnen nur noch die Freigaben aus dem Schlüsselarchiv.',
    ],
  ]),
  arc('last', 'Der fehlende Satz', 'Toma', -218, -181, [
    [
      'K',
      'Veras Band finden',
      'Kord hat es in meinem Werkzeugkasten versteckt. Ausgerechnet in dem Fach, das du mir immer leer zurückbringst.',
    ],
    [
      'A',
      'Schluss anhören',
      'Vera>«Morgenrot, ich kann Sie nicht neben das Wohnschiff setzen. Aber ich habe am Südtor eine Strasse frei gemacht. Können Sie dort landen?»',
    ],
    [
      'X',
      'Sendefehler suchen',
      'Du>Dieser Teil kam nie beim Piloten an. Die Anlage hat nach dem ersten abgelehnten Antrag abgeschaltet.',
    ],
    [
      'F',
      'Voss erreichen',
      'Voss>Ich kenne jedes Wort von diesem Tag.~Du>Dann sag mir, was Vera über das Südtor gesagt hat.~Voss>Was für ein Südtor?',
    ],
    [
      'B',
      'Antwort wählen',
      'Er hört dir zu. Was sagst du ihm, bevor ihr euch gegenübersteht?',
      0,
      ['Vera suchte eine zweite Landebahn', 'Du hast selbst andere ausgesperrt'],
    ],
    [
      'N',
      'Türen entriegeln',
      'Voss>Spielt mir den Rest vor. Ich will ihre Stimme hören.§Das weiss ich. Sag mir, wie du es besser machen willst.~Juna>Die Leibwache ist weg. Ich sichere hinter dir die Tür.',
    ],
  ]),
]

export const contacts: Record<string, string> = {
  mara: 'Mara',
  juna: 'Juna',
  liv: 'Liv',
  livHome: 'Liv',
  toma: 'Toma',
  elio: 'Elio',
  enno: 'Enno',
  ennoHome: 'Enno',
  eddaPost: 'Edda',
  relay: 'Vika',
  hadi: 'Hadi',
  sefa: 'Sefa',
  sarun: 'Sefa',
  salia: 'Salia',
  nima: 'Nima',
  yli: 'Yli',
  edda: 'Edda',
  yrsa: 'Yrsa',
  vika: 'Vika',
  kord: 'Kord',
  orin: 'Orin',
}
export const devices: Record<string, string> = {
  K: 'Transportkiste',
  X: 'Spur',
  A: 'Aufzeichnung',
  B: 'Einsatzplan',
  N: 'Verteiler',
  F: 'Funkmast',
  pipe: 'Rohranschluss',
  lens: 'Optik',
  board: 'Schaltkasten',
  coil: 'Spule',
  crystal: 'Prüfgerät',
  pump: 'Pumpe',
  valve: 'Ventil',
}
export function expand(original: Mission[]) {
  const byId = new Map(episodes.map((e) => [e.after, e]))
  return original.flatMap((m) => {
    const e = byId.get(m.id)
    if (!e) return [m]
    let branch = ''
    return [
      m,
      ...e.steps.map(([action, title, speech, answer, options], i): Mission => {
        const id = m.id + '_' + (i + 1),
          contact = action.startsWith('@')
        const target = contact ? action.slice(1) : 'field_' + id
        const fit = !contact && action.length > 1 ? (action as Objective['fit']) : undefined
        const voice = contact ? contacts[target] : e.voice
        const hint = contact
          ? 'E · Mit ' + voice + ' sprechen'
          : action === 'X'
            ? 'Q · Aus höchstens 6 m scannen'
            : action === 'F'
              ? 'E · Funksignal abstimmen'
              : action === 'N'
                ? 'E · Leitung verbinden'
                : fit
                  ? 'E · Bauteil montieren'
                  : answer
                    ? 'E · Hinweise auswerten'
                    : options
                      ? 'E · Entscheidung treffen'
                      : 'E · ' + title
        const local = { voice, action, x: e.x, z: e.z, index: i, branch }
        if (answer === 0) branch = id
        return {
          id,
          title,
          chain: e.chain,
          planet: m.planet,
          chapter: m.chapter,
          credits: 100,
          target,
          detail: contact ? 'Sprich mit ' + voice + ' am markierten Ort.' : devices[action] + ' · ' + hint,
          hint,
          speech,
          options,
          answer: answer || undefined,
          fit,
          field: local,
        }
      }),
    ]
  })
}
