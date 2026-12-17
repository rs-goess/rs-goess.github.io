/* Prompts zum Kopieren. Jeder Prompt fragt zuerst nach den fehlenden Angaben (fragt = Kurzfassung für die Seite).
   Die Fachprompts prüfen danach LehrplanPLUS und ISB (Baustein quellen) und planen, bevor sie etwas bauen. */
const ZUERST = 'Frag mich zuerst in einer einzigen Nachricht nach:';
const WARTE = 'Warte auf meine Antwort, bevor du loslegst. Fehlt eine Angabe, schlag etwas Sinnvolles vor und mach weiter.';

/* Recherche im amtlichen Material: wo gesucht und worauf geachtet wird */
const quellen = (worauf) => `Such dann im Internet nach dem amtlichen Material:
- LehrplanPLUS Realschule (lehrplanplus.bayern.de): Kompetenzerwartungen und Inhalte für genau diese Jahrgangsstufe und diesen Zweig, dazu die Materialien im Serviceteil
- ISB Realschule (isb.bayern.de), Fachseite und Bereich „Leistungserhebungen“: Beispielaufgaben, Jahrgangsstufentests, Grundwissentests, Abschlussprüfungen und Handreichungen
Achte auf ${worauf}. Nenn mir in höchstens fünf Zeilen, was du gefunden hast und was du daraus übernimmst, jeweils mit Link. Findest du nichts Passendes oder kannst du nicht suchen, sag das offen und bitte mich um eine Datei. Erfinde keine Quelle und kein Lehrplanzitat.`;

const AB_INHALT = `Vorgaben für den Inhalt:
- von leicht nach schwer, mindestens drei verschiedene Aufgabentypen, eine Aufgabe mit Alltagsbezug, eine Zusatzaufgabe für Schnelle
- jede Aufgabe beginnt mit einem klaren Auftrag (Berechne, Beschreibe, Begründe …)`;

export const PROMPTS = {
  eltern: {
    motiv: 'brief', titel: 'Nachricht an die Eltern', sub: 'Freundlich, klar und in der richtigen Länge',
    fragt: ['Anlass und Vorgeschichte', 'was du erreichen willst', 'Ton und Weg'],
    text: `Du hilfst mir, eine Nachricht an Eltern zu formulieren. Ich bin Lehrkraft an einer bayerischen Realschule.

${ZUERST}
1. Worum geht es? (Stichpunkte reichen)
2. Was ist dazu schon passiert? (Gespräch mit dem Kind, frühere Nachrichten, Absprachen)
3. Was möchte ich erreichen? (informieren, um ein Gespräch bitten, um Unterstützung bitten, loben)
4. Welcher Ton passt, und geht die Nachricht an eine Familie oder an die ganze Klasse? Über welchen Weg? (Schulmanager, E-Mail, Brief)
${WARTE}

Schreib dann zwei Fassungen, jeweils mit Betreff:
- eine kurze mit höchstens 80 Wörtern,
- eine ausführlichere mit höchstens 160 Wörtern.

Regeln:
- Das Anliegen steht im ersten oder zweiten Satz, der konkrete nächste Schritt am Ende (wer macht was bis wann).
- Beschreibe nur, was ich dir gesagt habe. Erfinde keine Einzelheiten.
- Keine Vorwürfe und keine Vermutungen über die Familie.
- Einfache, kurze Sätze ohne Fachwörter, damit auch Eltern mit wenig Deutsch alles verstehen.
- Verwende Platzhalter wie [Name des Kindes] und [Termin]. Ich nenne dir keine echten Namen.

Lies die Nachricht zum Schluss einmal aus Sicht der Eltern und sag mir, welche Stelle falsch ankommen könnte. Frag mich dann, ob etwas kürzer, freundlicher oder deutlicher werden soll.`,
  },
  verweis: {
    motiv: 'stift', titel: 'Verweis', sub: 'Sachlich beschrieben, ohne Wertung',
    fragt: ['grober Hergang', 'wann und wo es war', 'frühere Maßnahmen und Sicht des Kindes'],
    text: `Du hilfst mir, den Text für einen schriftlichen Verweis zu formulieren. Ich bin Lehrkraft an einer bayerischen Realschule.

${ZUERST}
1. Was ist passiert? (grober Hergang in Stichpunkten)
2. Wann und wo war das? (Datum, Stunde, Ort)
3. Was habe ich selbst gesehen oder gehört, was wurde mir nur berichtet?
4. Gab es vorher schon Ermahnungen oder andere Maßnahmen?
5. Konnte sich das Kind schon dazu äußern? Was kam dabei heraus?
${WARTE}

Schreib dann:
- die Begründung für den Verweis in zwei bis vier Sätzen,
- eine zweite, noch knappere Fassung,
- ein bis zwei Sätze, die ich den Eltern zusätzlich schreiben kann, mit einem Gesprächsangebot.

Regeln:
- Nur beobachtbares Verhalten, sachlich und in der Vergangenheit. Keine Wertungen wie „frech“ oder „respektlos“ und keine Vermutungen über Absichten.
- Was mir nur berichtet wurde, kennzeichnest du als Bericht.
- Erfinde nichts dazu, auch kein Datum und keinen Ort. Wenn eine wichtige Angabe fehlt, setz einen Platzhalter und weise mich darauf hin.
- Andere Kinder kommen im Text nicht mit Namen vor. Verwende den Platzhalter [Name]. Ich nenne dir keine echten Namen.

Erinnere mich zum Schluss kurz an das Verfahren nach Art. 86 und 88 BayEUG: Das Kind wird vor der Entscheidung angehört, die Eltern werden unterrichtet, und der Verweis wird nicht in elektronischer Form erteilt. Sag mir auch, ob aus deiner Sicht eine mildere Maßnahme denkbar wäre. Die Entscheidung treffe ich.`,
  },
  arbeitsblatt: {
    motiv: 'blatt', titel: 'Arbeitsblatt', sub: 'Aufgaben von leicht bis schwer, mit Lösung',
    fragt: ['Fach, Jahrgangsstufe und Thema', 'was die Klasse schon kann', 'gewohnte Aufgabentypen'],
    text: `Du hilfst mir, ein Arbeitsblatt für meine Klasse an einer bayerischen Realschule zu erstellen.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema der Stunde und was die Klasse schon kann
3. Wofür ist das Blatt: zum Erarbeiten, Üben, Wiederholen oder als Hausaufgabe? Wie viele Minuten? (Vorschlag: 20)
4. Welche Aufgabentypen kennt die Klasse schon, und womit tut sie sich schwer?
5. Besonderheiten, zum Beispiel einfache Sprache oder zwei Niveaustufen
Frag auch, ob ich dir einen Hefteintrag oder ein altes Blatt ohne Schülernamen zeigen kann.
${WARTE}

${quellen('passende Aufgabentypen, die Kompetenzen dahinter und das übliche Niveau')}

Zeig mir zuerst einen kurzen Plan: je Aufgabe Inhalt, Aufgabentyp und Schwierigkeit. Frag, ob er passt.

Erstelle danach das Arbeitsblatt:
- Überschrift und eine Zeile für Name, Klasse und Datum
- vier bis sechs Aufgaben, von leicht nach schwer; jede beginnt mit einem klaren Auftrag (Berechne, Beschreibe, Begründe …)
- mindestens drei verschiedene Aufgabentypen, zum Beispiel Zuordnen, Rechnen, Fehler finden, Begründen, Skizze oder Tabelle
- die erste Aufgabe schaffen alle, eine Aufgabe hat Bezug zum Alltag, eine Zusatzaufgabe ist für Schnelle
- kurze Sätze, passend zum Alter, Begriffe und Schreibweisen wie in meinem Unterricht

Schreib danach, deutlich getrennt, die Lösung mit kurzen Erklärungen und dem typischen Fehler je Aufgabe. Rechne alle Ergebnisse nach und sag mir, wenn du dir bei einer Tatsache nicht sicher bist.

Frag mich zum Schluss, ob du etwas ändern oder das Blatt als Word-Datei ausgeben sollst.`,
  },
  leistungstest: {
    motiv: 'test', titel: 'Leistungsnachweis', sub: 'Ex, Leistungstest oder Schulaufgabe mit Lösung',
    fragt: ['Ex, Leistungstest oder Schulaufgabe', 'Stoff, Zeit und Punkte', 'Aufgabentypen aus dem Unterricht'],
    text: `Du hilfst mir, einen Leistungsnachweis für meine Klasse an einer bayerischen Realschule zu erstellen. Geh in Schritten vor und warte bei jeder Frage auf meine Antwort. Fehlt eine Angabe, schlag etwas Sinnvolles vor.

Schritt 1: Rahmen. Frag mich in einer einzigen Nachricht:
1. Was soll es werden: Stegreifaufgabe (Ex), Leistungstest, Kurzarbeit, Schulaufgabe oder Nachholarbeit?
2. Fach, Jahrgangsstufe und Zweig
3. Welcher Stoff kommt dran, und aus welchen Stunden stammt er?
4. Arbeitszeit, Punkte, Hilfsmittel und Notenschlüssel (mach mir dazu einen Vorschlag, der zur Art passt)
Gleiche meine Angaben mit der Realschulordnung ab (§§ 18 und 19 RSO, aktuelle Fassung auf gesetze-bayern.de) und sag mir, wenn etwas nicht passt. Zur Orientierung: Eine Ex ist nicht angekündigt, dauert höchstens 20 Minuten und umfasst nur die letzte Stunde oder Doppelstunde und Grundkenntnisse. Eine Kurzarbeit soll in höchstens 30 Minuten zu schaffen sein und umfasst höchstens die letzten sechs Stunden und Grundkenntnisse. Eine Schulaufgabe dauert höchstens 60 Minuten, bei Aufsätzen länger.

Schritt 2: Unterricht. Frag mich danach in einer zweiten Nachricht:
1. Welche Aufgabentypen kamen im Unterricht und in den Hausaufgaben dran? Woran ist die Klasse gewöhnt?
2. Was war besonders wichtig, und was soll auf keinen Fall vorkommen?
3. Was kann die Klasse sicher, und welche Fehler macht sie oft?
4. Kann ich dir ein Arbeitsblatt, einen Hefteintrag oder einen alten Test ohne Schülernamen zeigen?

Schritt 3: Amtliches Material. ${quellen('Aufgabentypen, die Kompetenzen, die damit geprüft werden, die Operatoren des Fachs und die Vielfalt der Aufgaben')} Übernimm Ideen und Formate, aber keine Aufgabe wörtlich, denn die Klasse könnte sie im Netz finden.

Schritt 4: Plan. Zeig mir eine Tabelle mit Aufgabe, Kompetenz aus dem LehrplanPLUS, Aufgabentyp, Anforderungsbereich (I, II, III), Punkten und geschätzten Minuten. Prüfe sie selbst:
- Keine Kompetenz wird zweimal auf dieselbe Art abgefragt.
- Die Aufgabentypen sind gemischt und der Klasse bekannt. Höchstens einer ist neu, und den nennst du mir.
- Mindestens eine Aufgabe verlangt eine Begründung. Bei Schulaufgabe und Leistungstest kommen eine Darstellung (Skizze, Tabelle, Diagramm) und eine Aufgabe mit Alltagsbezug dazu, wenn es zum Fach passt.
- Als Richtwert sind 40 Prozent der Punkte Grundwissen (I), 40 Prozent Anwendung (II) und 20 Prozent Transfer (III). Bei einer Ex darf es mehr Grundwissen sein.
- Wer eine Teilaufgabe nicht schafft, kann trotzdem weiterarbeiten. Dafür gibst du ein Ersatzergebnis an, das vom richtigen abweicht.
Frag mich, ob der Plan passt, bevor du weitermachst.

Schritt 5: Erstellen.
- Der Test mit Punkten je Aufgabe. Jeder Auftrag beginnt mit einem Operator und steht in einer eigenen Zeile. Ankreuzaufgaben haben mindestens drei Möglichkeiten, die falschen stammen aus typischen Fehlern.
- Getrennt davon die Musterlösung mit Teilpunkten und der Notenschlüssel.

Schritt 6: Prüfen. Löse den Test noch einmal selbst, ohne in die Musterlösung zu schauen, und rechne alles nach. Melde mir Fehler, unklare Formulierungen, ob die Punkte aufgehen und ob die Zeit für die meisten in der Klasse reicht. Biete mir dann eine Word-Datei und eine Nachholarbeit mit anderen Zahlen an.`,
  },
  ideen: {
    titel: 'Ideen für eine Stunde', fragt: ['Fach, Jahrgangsstufe und Thema', 'Stand der Klasse', 'was dir wichtig ist'],
    text: `Du bist mein Sparringspartner für Unterrichtsideen an einer bayerischen Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema der Stunde und was davor und danach kommt
3. Wie ist die Klasse (Größe, Stimmung, was sie gern macht), und was habe ich in letzter Zeit schon oft gemacht?
4. Was ist mir wichtig (zum Beispiel Bewegung, Gruppenarbeit, Experiment, wenig Vorbereitung), und was gibt es im Raum?
${WARTE}

${quellen('die Kompetenz, um die es in der Stunde geht, und auf Aufgabenideen dazu')}

Gib mir dann zehn Ideen als nummerierte Liste, je zwei Sätze: was passiert und was die Klasse dabei lernt. Mische Einstiege, Erarbeitungen und Übungen. Drei Ideen kommen ohne Vorbereitung aus, zwei dürfen ungewöhnlich sein. Sag mir, welche zwei du an meiner Stelle nehmen würdest und warum.

Frag mich danach, welche Idee du ausarbeiten sollst. Arbeite sie mit Ablauf, Minuten, Material, genauen Arbeitsaufträgen und möglichen Stolperstellen aus.`,
  },
  stunde: {
    titel: 'Stundenverlauf planen', fragt: ['Fach, Klasse und Thema', 'Stand der Klasse', 'Stundenlänge und Material'],
    text: `Plane mit mir eine Unterrichtsstunde an einer bayerischen Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema der Stunde: Was sollen alle am Ende können?
3. Was kam in der letzten Stunde dran, was kann die Klasse schon und wo hakt es?
4. Länge der Stunde und wie die Klasse gern arbeitet (allein, zu zweit, in Gruppen)
5. Verfügbares Material (Beamer, Tablets, Versuche, Buchseite)
${WARTE}

${quellen('die Kompetenzerwartungen zum Thema, typische Aufgaben und Hinweise zum Niveau')}

Erstelle dann eine Tabelle mit Phase, Minuten, was ich tue, was die Klasse tut, Sozialform und Material. Achte darauf:
- Über der Tabelle steht das Ziel der Stunde in einem Satz, dazu die Kompetenz aus dem LehrplanPLUS.
- Der Einstieg holt Vorwissen ab, und am Ende zeigt eine kurze Aufgabe, ob das Ziel erreicht ist.
- Die Klasse ist mindestens die halbe Zeit selbst aktiv.
- Fünf Minuten sind Puffer. Nenn mir, was ich weglassen kann, wenn die Zeit knapp wird, und was Schnelle zusätzlich tun.
- Zu jeder wichtigen Frage an die Klasse stehen die erwartete Antwort und ein typischer Fehler.

Biete mir danach an, Tafelbild, Arbeitsblatt oder Folien dazu zu erstellen.`,
  },
  abWord: {
    titel: 'Arbeitsblatt für Word', fragt: ['Fach, Jahrgangsstufe und Thema', 'Umfang und Zweck', 'gewohnte Aufgabentypen'],
    text: `Erstelle mir ein Arbeitsblatt als Word-Datei (.docx) für eine bayerische Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema, Lernziel und was die Klasse schon kann
3. Umfang (eine oder zwei Seiten), Bearbeitungszeit und Zweck (erarbeiten, üben, wiederholen)
4. Welche Aufgabentypen kennt die Klasse, und welche sollen vorkommen?
5. Gibt es ein altes Blatt ohne Schülernamen, an dessen Aussehen du dich halten sollst?
${WARTE}

${quellen('passende Aufgabentypen, die Kompetenzen dahinter und das übliche Niveau')}

Zeig mir zuerst eine kurze Gliederung: je Aufgabe Inhalt, Aufgabentyp und Schwierigkeit. Frag, ob sie passt. Baue erst danach die Datei.

${AB_INHALT}

Vorgaben für die Datei:
- DIN A4, Ränder 2 cm, gut lesbare Schrift in 11 pt (Jahrgangsstufe 5 und 6: 12 pt)
- Kopfzeile mit Name, Klasse, Datum
- Aufgaben nummeriert, mit genug Platz zum Schreiben oder Rechnen
- Formeln als echte Word-Formeln, Dezimalkomma
- keine Aufgabe wird durch einen Seitenumbruch zerteilt

Erstelle dazu eine zweite Datei mit der Lösung im gleichen Layout. Rechne alles nach. Sieh dir die Seiten vor der Abgabe als Bild an und korrigiere Überlappungen.`,
  },
  abPowerpoint: {
    titel: 'Arbeitsblatt für PowerPoint', fragt: ['Fach, Jahrgangsstufe und Thema', 'Skizzen und Bilder', 'gewohnte Aufgabentypen'],
    text: `Erstelle mir ein Arbeitsblatt als PowerPoint-Datei (.pptx) für eine bayerische Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema, Lernziel und was die Klasse schon kann
3. Umfang, Bearbeitungszeit und welche Skizzen, Bilder oder Tabellen gebraucht werden
4. Welche Aufgabentypen kennt die Klasse, und welche sollen vorkommen?
5. Gibt es ein altes Blatt ohne Schülernamen, an dessen Aussehen du dich halten sollst?
${WARTE}

${quellen('passende Aufgabentypen, die Kompetenzen dahinter und das übliche Niveau')}

Zeig mir zuerst eine kurze Gliederung: je Aufgabe Inhalt, Aufgabentyp, Schwierigkeit und Skizze. Frag, ob sie passt. Baue erst danach die Datei.

${AB_INHALT}

Vorgaben für die Datei:
- Foliengröße genau 21 × 29,7 cm hochkant, nicht die A4-Voreinstellung, damit beim Druck nichts verkleinert wird
- jede Aufgabe ist eine eigene Gruppe, die ich verschieben kann
- Rechenkästchen 0,5 × 0,5 cm in Hellgrau, wo gerechnet wird
- Texte, Formeln und Skizzen bleiben bearbeitbar, keine Screenshots
- druckt auch in Schwarz-Weiß gut

Erstelle dazu eine zweite Datei mit der Lösung in Rot, gleiches Layout. Rechne alles nach und prüfe die Seiten als Bild.`,
  },
  abCanva: {
    titel: 'Arbeitsblatt für Canva', fragt: ['Fach, Jahrgangsstufe und Thema', 'Stil der Vorlage', 'gewohnte Aufgabentypen'],
    text: `Ich gestalte ein Arbeitsblatt in Canva und brauche von dir die fertigen Inhalte zum Einsetzen.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema, Lernziel und was die Klasse schon kann
3. Welche Aufgabentypen kennt die Klasse, und welche sollen vorkommen?
4. Welchen Stil hat die Vorlage (schlicht, bunt, Comic …), und wie viel Platz gibt es?
${WARTE}

${quellen('passende Aufgabentypen, die Kompetenzen dahinter und das übliche Niveau')}

Gib mir die Inhalte in Blöcken, die ich einzeln kopieren kann:
- Überschrift (höchstens sechs Wörter) und ein Einleitungssatz
- vier bis sechs Aufgaben von leicht nach schwer mit mindestens drei verschiedenen Aufgabentypen, jede in einem eigenen Block mit höchstens 40 Wörtern
- ein Merkkasten mit höchstens 30 Wörtern
- drei Suchbegriffe für passende Grafiken in Canva
- ein Vorschlag, was auf der Seite wo stehen soll

Schreib die Lösung getrennt darunter. Rechne alles nach.`,
  },
  praesiPowerpoint: {
    titel: 'Präsentation für PowerPoint', fragt: ['Fach, Jahrgangsstufe und Ziel', 'Dauer und Arbeitsweise', 'Stil oder eigene Vorlage'],
    text: `Erstelle mir eine PowerPoint-Präsentation (.pptx) für eine Unterrichtsstunde an einer bayerischen Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema, Ziel der Stunde und was die Klasse schon kann
3. Dauer und wie die Klasse arbeiten soll (Heft, Arbeitsblatt, Gruppen)
4. Gibt es einen Hefteintrag oder ein Arbeitsblatt, zu dem die Folien passen müssen?
5. Gewünschter Stil und Farben, oder eine eigene Präsentation als Vorlage
${WARTE}

${quellen('die Kompetenzerwartungen zum Thema und auf Aufgaben, die sich auf Folien gemeinsam lösen lassen')}

Zeig mir zuerst einen Folienplan als Tabelle: Nummer, Inhalt, was die Klasse dabei tut, Minuten. Frag, ob er passt. Baue erst danach die Datei.

Vorgaben:
- Aufbau: Einstieg mit einer Frage oder einem Problem, Erarbeitung, Sicherung zum Abschreiben, Übung
- eine Idee pro Folie, höchstens 35 Wörter, Schrift mindestens 24 pt
- spätestens auf jeder dritten Folie tut die Klasse selbst etwas
- Lösungen erscheinen Schritt für Schritt per Klick
- jede Farbe hat eine feste Bedeutung, zum Beispiel für Aufgabe, Ergebnis und Merksatz
- starker Kontrast, damit man es auch im hellen Raum lesen kann
- was ich dazu sage, steht in den Notizen
- alles bleibt bearbeitbar, Formeln sind echte Formeln

Rechne alle Beispiele nach. Sieh dir jede Folie als Bild an, bevor du mir die Datei gibst, und korrigiere Überlappungen.`,
  },
  praesiCanva: {
    titel: 'Präsentation für Canva', fragt: ['Fach, Jahrgangsstufe und Ziel', 'Stand der Klasse', 'Anzahl der Folien'],
    text: `Ich gestalte eine Präsentation in Canva und brauche von dir die Inhalte, Folie für Folie.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema, Ziel der Stunde und was die Klasse schon kann
3. Wie soll die Klasse arbeiten, und gibt es einen Hefteintrag dazu?
4. Ungefähre Anzahl der Folien
${WARTE}

${quellen('die Kompetenzerwartungen zum Thema und auf Aufgaben, die sich auf Folien gemeinsam lösen lassen')}

Zeig mir zuerst eine Liste der Folien mit einem Satz je Folie und frag, ob sie passt. Gib mir dann für jede Folie einen eigenen Block:
- Überschrift mit höchstens sechs Wörtern
- Text mit höchstens 25 Wörtern
- Bildidee und ein Suchbegriff für Canva
- ein Satz für meine Notizen

Spätestens auf jeder dritten Folie tut die Klasse selbst etwas. Die letzte Folie fasst das Wichtigste in drei Sätzen zusammen. Rechne alle Beispiele nach.`,
  },
  quiz: {
    titel: 'Quiz bauen', fragt: ['Fach, Jahrgangsstufe und Thema', 'typische Fehler der Klasse', 'Anzahl und Einsatz'],
    text: `Baue mir ein interaktives Quiz als eine einzige HTML-Datei für eine Klasse an einer bayerischen Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Thema und was genau geübt werden soll
3. Welche Aufgabentypen kennt die Klasse, und welche Fehler macht sie oft?
4. Anzahl der Fragen (Vorschlag: 10) und wo gespielt wird (Handy, iPad oder Beamer)
${WARTE}

${quellen('Aufgabentypen und Fragen, die genau diese Kompetenz prüfen')}

Vorgaben für die Fragen:
- von leicht nach schwer, gemischte Formate: Auswahl, Eingabe, Zuordnen, Fehler finden
- bei Auswahlfragen mindestens drei Möglichkeiten; die falschen Antworten stammen aus typischen Fehlern
- bei einer falschen Antwort ein Hinweis, der genau diesen Fehler erklärt, und ein zweiter Versuch
- bei Zahlen gelten auch gleichwertige Eingaben, Komma und Punkt sind erlaubt

Vorgaben für die Datei:
- eine Datei, läuft ohne Internet und ohne Anmeldung, fragt keine Namen ab
- große Knöpfe, auf dem Handy mit dem Daumen bedienbar, gut lesbar am Beamer
- die Antworten stehen bei jedem Durchgang in einer anderen Reihenfolge
- am Ende eine Übersicht, was sitzt und was noch geübt werden sollte

Zeig mir die Fragen mit Lösungen zuerst als Liste, damit ich sie prüfen kann. Baue danach die Datei und spiel sie einmal richtig und einmal mit Fehlern durch, bevor du sie mir gibst.`,
  },
  escape: {
    titel: 'Escape Room bauen', fragt: ['Fach, Jahrgangsstufe und Stoff', 'gewohnte Aufgabentypen', 'Dauer und Geschichte'],
    text: `Baue mir einen digitalen Escape Room als eine einzige HTML-Datei für eine Klasse an einer bayerischen Realschule.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Welcher Stoff wird geübt, und welche Aufgabentypen kennt die Klasse dazu?
3. Dauer (Vorschlag: 30 Minuten), Gruppengröße und Geräte
4. Idee für die Geschichte oder „überrasch mich“
${WARTE}

${quellen('Aufgabentypen und Kompetenzen zum Stoff, damit jedes Rätsel wirklich etwas übt')}

Vorgaben:
- vier bis sechs Rätsel, die aufeinander aufbauen; jedes übt Stoff, verwendet einen anderen Aufgabentyp und liefert einen Teil des Codes
- das erste Rätsel gelingt jeder Gruppe in drei Minuten, das schwerste kommt als vorletztes
- zu jedem Rätsel zwei gestufte Tipps, damit keine Gruppe hängen bleibt
- jede Aufgabe hat genau eine richtige Lösung, und der Code lässt sich nicht durch Probieren finden
- eine Datei, läuft ohne Internet und ohne Anmeldung, fragt keine Namen ab, der Stand bleibt beim Neuladen erhalten
- gut lesbar am Handy und am Tablet

Zeig mir zuerst Geschichte, Rätsel und Lösungen zum Prüfen. Baue danach die Datei, spiel sie einmal ganz durch und gib mir ein Lösungsblatt mit allen Codes für die Aufsicht.`,
  },
  trainer: {
    titel: 'Übungstrainer bauen', fragt: ['Fach, Jahrgangsstufe und Fertigkeit', 'typische Fehler der Klasse', 'Level und Rundenlänge'],
    text: `Baue mir einen Übungstrainer als eine einzige HTML-Datei für eine Klasse an einer bayerischen Realschule. Er stellt immer neue Aufgaben zu genau einer Fertigkeit.

${ZUERST}
1. Fach, Jahrgangsstufe und Zweig
2. Welche eine Fertigkeit wird geübt? (zum Beispiel Brüche kürzen, eine Formel umstellen, Verben ins Präteritum setzen)
3. Wie sehen die Aufgaben dazu im Unterricht aus, und welche Fehler macht die Klasse oft?
4. Wie viele Level und wie viele Aufgaben je Runde? (Vorschlag: 3 Level, 10 Aufgaben)
${WARTE}

${quellen('Aufgabentypen und das Niveau zu genau dieser Fertigkeit')}

Vorgaben für die Aufgaben:
- sie entstehen per Zufall nach festen Regeln, damit die Zahlen schön bleiben und jede Runde neu ist; wo das nicht geht, nimm einen Vorrat von mindestens der dreifachen Rundenlänge
- von leicht nach schwer, jede Lösung wird im Programm nachgerechnet, gleichwertige Eingaben zählen (3/4 und 0,75, Komma und Punkt)
- bei einem Fehler ein Hinweis, der genau diesen Fehler benennt, und ein zweiter Versuch; ein Tipp-Knopf zeigt den nächsten Schritt, nicht die Lösung

Vorgaben für die Datei:
- eine Datei, läuft ohne Internet und ohne Anmeldung, fragt keine Namen ab, der Fortschritt bleibt nur auf dem Gerät
- mobil zuerst: große Knöpfe, Zahlentastatur bei Zahlen, gut lesbar
- Sterne für gelungene Runden, keine Strafen; am Ende steht, was sitzt und welcher Fehler am häufigsten war

Zeig mir zuerst je Level drei Beispielaufgaben mit Lösung und den Regeln dahinter. Baue nach meinem Okay die Datei, erzeuge zur Probe 30 Aufgaben, prüfe sie und spiel eine Runde richtig und eine mit Fehlern durch.`,
  },
  simulation: {
    titel: 'Simulation bauen', fragt: ['Fach, Jahrgangsstufe und Thema', 'was die Klasse danach erklären kann', 'Beamer oder eigene Geräte'],
    text: `Baue mir eine interaktive Simulation als eine einzige HTML-Datei für eine Klasse an einer bayerischen Realschule. Sie soll zeigen, was man im Versuch nicht sieht.

${ZUERST}
1. Fach, Jahrgangsstufe, Zweig und Thema
2. Was soll die Klasse danach in ein bis zwei Sätzen erklären können?
3. Welche falsche Vorstellung gibt es dazu oft?
4. Läuft sie am Beamer, auf den Geräten der Klasse oder zu Hause?
5. Wie stehen Begriffe und Formelzeichen im Hefteintrag?
${WARTE}

${quellen('Fachbegriffe, Formelzeichen und wie tief das Thema in dieser Jahrgangsstufe geht')}

Zeig mir zuerst ein kurzes Drehbuch: die Schritte der Erklärung, höchstens vier Regler oder Schalter, die angezeigten Werte und drei Beobachtungsaufträge mit Lösung. Frag, ob es passt. Baue erst danach die Datei.

Vorgaben:
- zwei Modi: „Schritt für Schritt“ mit vier bis acht kurzen Erklärungen und „Selbst ausprobieren“ mit Reglern
- die Werte stimmen fachlich; rechne die Formeln vorher nach und vergleiche die Anzeige damit
- Vereinfachungen und Zeitlupe stehen sichtbar dabei
- eine Datei, läuft ohne Internet und ohne Anmeldung, bedienbar mit Finger, Maus und Tastatur, gut lesbar am Beamer und am Handy
- Knopf für Vollbild, Einheiten mit Dezimalkomma

Teste jeden Schritt und jeden Regler in Handy- und Beamergröße, bevor du mir die Datei gibst. Sag mir zum Schluss, was vereinfacht ist und wie ich die Simulation mit dem echten Versuch verbinden kann.`,
  },
  webseite: {
    titel: 'Webseite bauen', fragt: ['wofür und für wen die Seite ist', 'welche Inhalte du schon hast', 'wie sie aussehen und wo sie stehen soll'],
    text: `Baue mir eine Webseite. Ich bin Lehrkraft an einer bayerischen Realschule und kann nicht programmieren. Erklär mir alles so, dass ich es ohne Vorwissen nachmachen kann.

${ZUERST}
1. Wofür ist die Seite und wer soll sie nutzen? (eine Klasse, Eltern, Kollegium, alle)
2. Was soll man dort als Erstes tun oder finden?
3. Welche Inhalte habe ich schon? (Texte, Bilder, Dateien, Links)
4. Wie soll sie wirken, zum Beispiel ruhig, bunt oder sachlich? Gibt es eine Seite, die mir gefällt, oder Schulfarben?
5. Wo soll sie stehen: als Datei in meinem ByCS-Kurs, öffentlich über GitHub Pages oder erst einmal nur auf meinem Rechner?
${WARTE}

Zeig mir zuerst einen kurzen Plan: die Abschnitte der Seite mit je einem Satz, zwei Vorschläge für Farben und Schrift und was mir noch fehlt. Frag, ob es passt. Baue erst danach.

Vorgaben:
- eine einzige Datei mit dem Namen index.html; Bilder, Stil und Schriften stecken in der Datei, damit sie auch ohne Internet und in ByCS funktioniert
- nichts von fremden Servern laden, also keine Google Fonts, keine Karten, keine Zählprogramme und keine Cookies
- zuerst für das Handy gedacht, gut lesbar auch am PC und Beamer, bedienbar mit Finger, Maus und Tastatur
- starke Kontraste, klare Überschriften, kurze Texte, beschriftete Knöpfe
- Platzhalter statt echter Schülernamen, keine Noten, keine Fotos von Kindern, keine Schulbuchseiten; nutze nur Bilder, die ich dir gebe oder die du selbst zeichnest
- Soll die Seite öffentlich sein, leg Platz für Impressum und Datenschutzhinweise an. Erfinde die Angaben nicht, sondern sag mir, was ich mit der Schulleitung klären muss.

Öffne die Seite selbst in Handy- und PC-Größe, klick jeden Link und jeden Knopf an und behebe Fehler, bevor du sie mir gibst.

Gib mir dann die Datei und eine Anleitung in höchstens sechs Schritten für den Weg, den ich bei Frage 5 gewählt habe. Sag mir zum Schluss, wie ich später Texte ändere, ohne dass etwas kaputtgeht.`,
  },
  gutachtenStil: {
    titel: 'Einmalig: deinen Schreibstil festhalten', fragt: ['fünf bis zehn eigene Wortgutachten', 'Korrekturzeichen und Fehlerschlüssel', 'was dir wichtig ist'],
    text: `Ich schreibe Wortgutachten zu Deutsch-Schulaufgaben an einer bayerischen Realschule. Lerne meinen Schreibstil, damit du mir später Gutachten in meinem Ton vorschlagen kannst.

${ZUERST}
1. Fünf bis zehn meiner eigenen Gutachten als Text oder Foto, möglichst zu verschiedenen Noten. Erinnere mich daran, Namen, Klasse und Schule vorher zu schwärzen.
2. Jahrgangsstufen und Textsorten, um die es geht
3. Meine Korrekturzeichen am Rand (zum Beispiel R, Z, Gr, A) und der Fehlerschlüssel der Fachschaft, falls es einen gibt
4. Was mir bei Gutachten wichtig ist und was nie darin stehen soll
Warte auf meine Antwort und die Beispiele, bevor du loslegst.

Werte die Gutachten dann aus und zeig mir ein Stilprofil:
- Aufbau: Reihenfolge der Abschnitte, Länge, Anrede, erster und letzter Satz
- Ton: wie ich lobe, wie ich Kritik formuliere, wie ich Tipps gebe
- typische Wendungen, getrennt nach guten, mittleren und schwachen Arbeiten
- wie ich Inhalt, Sprache und Rechtschreibung gewichte, soweit man das erkennen kann
- Unterschiede zwischen den Beispielen, bei denen du mich fragen musst
Belege jeden Punkt mit einer kurzen Stelle aus meinen Texten. Was du nur vermutest, kennzeichnest du.

Vergleiche das Profil mit den Kriterien im LehrplanPLUS Deutsch Realschule (lehrplanplus.bayern.de) und der ISB-Handreichung zu Leistungserhebungen im Fach Deutsch (isb.bayern.de). Nenn mir mit Link, was bei mir fehlt. Findest du nichts, sag es offen.

Lass mich das Profil verbessern. Schreib danach zur Probe ein Gutachten zu einer erfundenen Arbeit und frag mich, ob es nach mir klingt.

Gib mir zum Schluss das fertige Stilprofil als Text zum Speichern. Biete mir auch an, daraus einen Claude-Skill als ZIP-Datei zu bauen: ein Ordner mit SKILL.md, Beschreibung höchstens 200 Zeichen, ohne Namen und ohne meine Beispiele im Wortlaut.`,
  },
  gutachtenScan: {
    titel: 'Wortgutachten aus dem Scan', fragt: ['Aufgabe, Textsorte und Jahrgangsstufe', 'Note und dein Stilprofil', 'Scan der korrigierten Arbeit'],
    text: `Schreib mir ein Wortgutachten zu einer Deutsch-Schulaufgabe an einer bayerischen Realschule. Grundlage ist der Scan der Arbeit mit meiner Korrektur.

${ZUERST}
1. Aufgabenstellung, Textsorte und Jahrgangsstufe
2. Mein Stilprofil, falls ich eins habe. Sonst zwei bis drei eigene Gutachten als Muster.
3. Die Note mit Tendenz, falls sie schon feststeht, und die Gewichtung von Inhalt, Sprache und Rechtschreibung
4. Meine Korrekturzeichen und der Fehlerschlüssel
5. Ob ein Nachteilsausgleich oder Notenschutz gilt, ohne Angabe von Gründen
6. Der Scan. Erinnere mich daran, Namen, Klasse und Schule vorher abzukleben.
Warte auf meine Antwort und den Scan, bevor du loslegst. Siehst du auf dem Scan doch einen Namen, weise mich darauf hin und verwende ihn nicht.

Schritt 1: Lies die Arbeit und zeig mir in Stichpunkten:
- meine Randbemerkungen, wörtlich und mit Seite
- die Korrekturzeichen nach Art gezählt und die zwei wichtigsten Fehlerschwerpunkte mit Beispiel
- Stärken im Schülertext mit einer kurzen Textstelle
- was du nicht sicher lesen konntest
Frag mich, ob das stimmt, bevor du weitermachst.

Schritt 2: Schreib das Gutachten:
- in meinem Stil, in Du-Form, mit dem Platzhalter [Vorname], etwa 150 bis 220 Wörter
- Reihenfolge: Inhalt und Aufbau, Sprache, Rechtschreibung und Zeichensetzung, Gesamturteil
- jede Aussage passt zu einer Randbemerkung oder einer Textstelle; alle meine inhaltlichen Randbemerkungen kommen vor
- Lob und Kritik sind konkret und beziehen sich auf genau diesen Text, dazu ein bis zwei machbare Tipps für das nächste Mal
- der Ton passt zur Note

Schritt 3: Schreib darunter kurz, auf welche Stellen du dich stützt und wo du unsicher bist. Fehlt die Note, schlag eine mit Begründung vor. Die Entscheidung treffe ich.

Bei der nächsten Arbeit schicke ich nur noch den Scan und die Note. Behandle jede Arbeit für sich und übernimm keine Sätze aus dem vorigen Gutachten.`,
  },
  gutachtenReferat: {
    titel: 'Wortgutachten zu einem Referat', fragt: ['Fach, Thema und Jahrgangsstufe', 'deine Kriterien und die Note', 'Stichpunkte vom Zuhören'],
    text: `Schreib mir ein Wortgutachten zu einem Referat an einer bayerischen Realschule. Grundlage sind meine Stichpunkte vom Zuhören.

${ZUERST}
1. Fach, Thema und Jahrgangsstufe, Einzelreferat oder Gruppe
2. Was war die Aufgabe? (Dauer, Handout, Plakat oder Präsentation, erlaubte Hilfen)
3. Nach welchen Kriterien bewerte ich, und wie stark zählt jedes? Wenn ich keine habe, schlag mir Inhalt, Aufbau, Vortrag, Material und Umgang mit Fragen vor.
4. Meine Stichpunkte zu jedem Kriterium: was gut war, was gefehlt hat, gern mit einem Beispiel
5. Die Note mit Tendenz, falls sie schon feststeht
6. Wie lang soll das Gutachten sein, und habe ich eins, an dem du dich beim Ton orientieren kannst?
Warte auf meine Antwort, bevor du loslegst. Nenne ich aus Versehen einen Namen, weise mich darauf hin und verwende ihn nicht.

Schreib dann das Gutachten:
- in Du-Form mit dem Platzhalter [Vorname], etwa 120 bis 180 Wörter
- zuerst das, was gelungen ist, dann was gefehlt hat, zum Schluss ein bis zwei Tipps für das nächste Referat
- jede Aussage stützt sich auf einen meiner Stichpunkte; erfinde keine Beobachtungen
- bei Nervosität, Aussprache oder Auftreten besonders behutsam: beschreib, was zu sehen oder zu hören war, und nicht die Person
- der Ton passt zur Note

Gib mir danach eine kleine Tabelle mit Kriterium, Beobachtung und Einschätzung. Fehlt die Note, schlag eine mit Begründung vor. Die Entscheidung treffe ich.

Bei Gruppen: Trenn klar, was für alle gilt und was für jede einzelne Person.

Sag mir zum Schluss, zu welchem Kriterium meine Stichpunkte dünn sind. Beim nächsten Referat schicke ich nur noch Stichpunkte und Note.`,
  },
  fahrt: {
    titel: 'Programm und Kosten', fragt: ['Ziel, Zeitraum und Gruppe', 'Budget pro Kopf', 'was schon feststeht'],
    text: `Hilf mir, eine Klassen- oder Abschlussfahrt für eine bayerische Realschule zu planen.

${ZUERST}
1. Ziel oder zwei bis drei Wunschziele, Zeitraum und Abfahrtsort
2. Jahrgangsstufe, Anzahl der Schülerinnen und Schüler und der Begleitpersonen
3. Budget pro Kopf und was darin enthalten sein soll
4. Schwerpunkte (Kultur, Sport, Natur, Teamaufgaben) und wie viel freie Zeit es geben soll
5. Was steht schon fest (Unterkunft, Bus, Termine), und was gibt die Schule vor?
6. Besonderheiten, nur als Anzahl und ohne Namen (zum Beispiel Barrierefreiheit, Essen, Nichtschwimmer)
${WARTE}

Such dann im Internet nach aktuellen Preisen, Öffnungszeiten und Gruppenangeboten und nach den geltenden bayerischen Vorgaben für Schülerfahrten. Gib zu jeder Angabe den Link an. Was du nicht findest, kennzeichnest du deutlich als Schätzung. Erfinde keine Angebote.

Erstelle dann:
- ein Tagesprogramm mit Uhrzeiten, Wegen, Treffpunkten und einer Alternative bei Regen; plane Pausen und Wege so, dass eine ganze Klasse sie schafft
- eine Kostentabelle pro Kopf mit zehn Prozent Puffer, Begleitpersonen und Freiplätze eingerechnet
- eine Liste, was ich bis wann buchen, klären und einsammeln muss, vom Reisetag rückwärts gerechnet
- offene Fragen, die ich mit der Schulleitung oder den Anbietern klären sollte, auch zu Stornierung, Aufsicht und Unterstützung für Familien mit wenig Geld

Rechne die Summen am Ende noch einmal nach und frag mich, wo ich kürzen oder tauschen möchte.`,
  },
  fahrtBrief: {
    titel: 'Elternbrief und Packliste', fragt: ['Eckdaten der Fahrt', 'Kosten und Fristen', 'besondere Regeln'],
    text: `Schreib mir einen Elternbrief und eine Packliste für eine Schulfahrt an einer bayerischen Realschule.

${ZUERST}
1. Ziel, Datum, Abfahrt und Rückkehr mit Treffpunkt
2. Jahrgangsstufe und Unterkunft (Bettwäsche, Verpflegung)
3. Kosten, Zahlungsweg, Fristen und was bei einer Absage gilt
4. Programm in Stichpunkten, vor allem Schwimmen, Klettern oder Ähnliches
5. Besondere Regeln (Handy, Taschengeld, freie Zeit) und wie Eltern uns erreichen
${WARTE}

Erstelle dann:
- einen Elternbrief auf einer Seite, freundlich und übersichtlich; die wichtigsten Daten stehen in einem Kasten ganz oben
- einen Rücklaufzettel zum Abtrennen: Teilnahme, Allergien, Medikamente, Notfallnummer, Einwilligungen passend zum Programm, Unterschrift
- eine Packliste für die Klasse zum Abhaken, passend zu Jahreszeit und Programm, mit einem Abschnitt „Bleibt zu Hause“
- eine kurze Fassung für den Schulmanager mit höchstens 80 Wörtern

Schreib in einfachen, kurzen Sätzen. Verwende Platzhalter, wo Angaben fehlen, und liste sie am Ende auf. Die ausgefüllten Zettel bleiben auf Papier und kommen nicht in diesen Chat.`,
  },
  antwort: {
    titel: 'Antwort auf eine schwierige Nachricht', fragt: ['worum es geht', 'deine Sicht und die Vorgeschichte', 'was danach passieren soll'],
    text: `Ich habe eine schwierige Nachricht von Eltern bekommen und möchte ruhig und professionell antworten. Ich bin Lehrkraft an einer bayerischen Realschule.

${ZUERST}
1. Worum geht es in der Nachricht? (zusammengefasst, ohne Namen)
2. Was stimmt aus meiner Sicht, was nicht, und was weiß ich noch nicht sicher?
3. Was ist vorher schon passiert? (Gespräche, Absprachen, wer noch beteiligt ist)
4. Was soll nach der Antwort passieren? (klären, Gespräch, abschließen)
${WARTE}

Sag mir zuerst in zwei Sätzen, welches Anliegen vermutlich dahintersteckt. Schreib dann eine Antwort mit höchstens 120 Wörtern: Anliegen aufgreifen, meine Sicht sachlich darstellen, nächsten Schritt anbieten.

Regeln:
- Keine Rechtfertigungen, keine Gegenvorwürfe, keine Ironie. Habe ich einen Fehler gemacht, steht er in einem klaren Satz da.
- Versprich nichts, was ich dir nicht gesagt habe, und triff keine rechtlichen Aussagen.
- Nichts über andere Kinder oder über Kolleginnen und Kollegen.

Prüfe die Antwort danach aus Sicht der Eltern: Welcher Satz könnte den Streit verlängern? Verbessere ihn. Weise mich darauf hin, wenn ein Telefonat besser wäre als eine schriftliche Antwort oder wenn ich zuerst die Schulleitung einbeziehen sollte.`,
  },
  sitzplan: {
    titel: 'Sitzplan erstellen', fragt: ['Raum', 'Klassengröße', 'feste Plätze', 'Regeln für Nachbarn'],
    text: `Hilf mir, einen Sitzplan für eine Klasse an einer bayerischen Realschule zu erstellen. Wir arbeiten nur mit Nummern: Jede Schülerin und jeder Schüler hat bei mir auf Papier eine Nummer. Frag mich nie nach Namen oder nach Gründen für eine Regel. Schreibe ich doch einen Namen, wiederhole ihn nicht und rate mir, diesem Kind eine andere Nummer zu geben und den Chat am Ende zu löschen.

${ZUERST}
1. Wie viele Schülerinnen und Schüler sind es, und wie sieht der Raum aus: Reihen, Zweiertische oder Gruppentische, Plätze je Reihe, Lage von Tafel, Tür, Fenster und Pult (links und rechts von der Klasse aus gesehen)? Eine Skizze oder ein Foto vom leeren Raum reicht.
2. Wofür ist der Plan gedacht: ruhiges Arbeiten, Partnerarbeit, Gruppenarbeit oder ein Test mit Abstand?
3. Welche Nummern brauchen einen bestimmten Platz, zum Beispiel vorne, am Rand oder nah an der Tür?
4. Welche Nummern sollen nicht nebeneinander sitzen, und welche arbeiten gut zusammen?
5. Welche dieser Regeln müssen auf jeden Fall gelten, und welche sind nur ein Wunsch?
6. Soll ich den Plan als Word-Datei, als PowerPoint-Folie oder als HTML-Datei zum Ausfüllen bekommen?
${WARTE}

Fass danach die Regeln in einer kurzen Liste zusammen. Widersprechen sich zwei Regeln oder reichen die Plätze nicht, frag mich und warte auf meine Antwort, bevor du planst.

Erstelle dann zwei verschiedene Sitzpläne als Tabelle hier im Chat, aus Sicht der Lehrkraft am Pult, mit Tafel und Tür eingezeichnet. „Nebeneinander“ heißt: am selben Tisch oder direkt daneben in derselben Reihe, auch über den Gang hinweg. Wer getrennt sitzen soll, sitzt möglichst auch nicht direkt hintereinander.

Prüfe jeden Plan, bevor du ihn zeigst:
- Jede Nummer kommt genau einmal vor, kein Platz ist doppelt belegt.
- Geh jede Regel einzeln durch und schreib dahinter, ob sie erfüllt ist. Nur Wünsche dürfen offenbleiben, dann sag mir, welche und warum.

Ich wähle einen Plan aus und sage dir, wen du tauschen sollst. Prüfe dann alle Regeln noch einmal und zeig mir den neuen Plan. Verletzt ein Tausch eine feste Regel, frag mich vorher und schlag einen anderen Tausch vor.

Baue zum Schluss die Datei, eine Seite A4 quer zum Ausdrucken, ebenfalls aus Sicht vom Pult. Unter jeder Nummer ist Platz für den Namen, den ich selbst eintrage. Bei einer HTML-Datei kann ich die Namen direkt hineinschreiben und ausdrucken. Sie kommt ohne Internet aus, schickt nichts weiter und speichert die Namen nicht: Nach dem Schließen sind sie weg, darum erinnert mich ein Hinweis ans Ausdrucken. Biete mir danach an, den Plan für einen Wechsel nach einigen Wochen so zu drehen, dass möglichst alle neue Nachbarn bekommen und die festen Regeln weiter gelten.`,
  },
  projekt: {
    titel: 'Anweisungen für dein Projekt', fragt: ['wofür das Projekt ist', 'wie du arbeitest', 'welche Dateien du hast'],
    text: `Ich möchte ein Projekt anlegen, also einen festen Arbeitsbereich mit eigenen Anweisungen und Dateien. Hilf mir, die Anweisungen dafür zu schreiben. Ich bin Lehrkraft an einer bayerischen Realschule.

${ZUERST}
1. Wofür ist das Projekt: eine Klasse, ein Fach, eine Fahrt oder etwas anderes?
2. Was soll dort am Ende entstehen, zum Beispiel Arbeitsblätter, Tests, Elternbriefe oder Ideen?
3. Was soll immer gelten: Fach, Jahrgangsstufe, Zweig, Schulbuch, gewohnte Aufgabentypen, Dateiformat, Ton?
4. Was hat mich an bisherigen Antworten gestört?
5. Welche Dateien habe ich schon, zum Beispiel Stoffverteilung, Vorlagen oder gute Arbeitsblätter?
${WARTE}

Gib mir dann:
1. einen kurzen Namen für das Projekt
2. den fertigen Anweisungstext zum Einfügen, höchstens 1500 Zeichen, in klaren Sätzen. Er sagt, worum es geht, was immer gilt, wie die Ergebnisse aussehen sollen und wann du nachfragst, statt zu raten.
3. eine Liste der Dateien, die ich hochladen sollte, die wichtigste zuerst, und was davon besser draußen bleibt
4. drei Aufgaben, mit denen ich das Projekt gleich ausprobieren kann

Regeln:
- In die Anweisungen und Dateien gehören keine Schülernamen, keine Noten und keine Schulbuchseiten. Nimm das als festen Satz in den Anweisungstext auf.
- Geht es um Unterricht oder Leistungsnachweise, nimm auch auf: zuerst im LehrplanPLUS Realschule (lehrplanplus.bayern.de) und beim ISB (isb.bayern.de) nachsehen, Fundstellen verlinken und nichts erfinden.
- Merkst du, dass ich eine einzelne Aufgabe beschreibe, die immer gleich abläuft, sag mir, dass dafür ein Skill besser passt.

Frag mich zum Schluss, was am Anweisungstext noch nicht nach mir klingt, und verbessere ihn.`,
  },
  skill: {
    titel: 'Eigenen Skill bauen', fragt: ['welche Aufgabe', 'wie du sie bisher löst', 'ein gutes Beispiel'],
    text: `Ich möchte einen eigenen Skill für Claude erstellen und hier im Chat als Plugin speichern: eine feste Anleitung, mit der du eine wiederkehrende Aufgabe immer nach meinen Regeln erledigst. Ich bin Lehrkraft an einer bayerischen Realschule.

Führ zuerst ein Interview mit mir, höchstens drei Fragen pro Runde. Fass nach jeder Runde kurz zusammen, was du verstanden hast:
- Welche Aufgabe soll der Skill übernehmen, wann nutze ich ihn und mit welchem Satz rufe ich ihn auf?
- Wie erledige ich sie bisher? Bitte mich um ein bis zwei gute Beispiele ohne Schülernamen und sag mir, welches Muster du darin erkennst.
- Was muss immer gleich sein (Aufbau, Layout, Ton) und was ändert sich jedes Mal?
- Was soll mich der Skill bei jedem Einsatz fragen, und was darf er selbst entscheiden?
- Woran erkenne ich, dass das Ergebnis gut ist? Welche Fehler darf er nie machen?

Geht es um Unterricht oder Leistungsnachweise, bau zwei feste Schritte ein: Der Skill fragt, welche Aufgabentypen die Klasse kennt, und er sucht vor dem Erstellen im LehrplanPLUS Realschule (lehrplanplus.bayern.de) und beim ISB (isb.bayern.de) nach Kompetenzen und Beispielaufgaben. Findet er nichts, sagt er das offen.

Fass danach die Regeln zusammen und lass sie mich bestätigen. Baue dann den Skill:
- kurze, klare Anweisungen in der richtigen Reihenfolge
- ein gutes Beispiel und eine Prüfliste, die der Skill vor jeder Abgabe durchgeht
- keine Schülernamen und keine Noten

Teste ihn mit einer echten Aufgabe von mir und vergleiche das Ergebnis mit meinem Beispiel. Wir ändern, bis es passt.

Wenn alles passt, gib mir den Skill als Plugin, das ich direkt in Claude speichern kann:
- Erstelle genau eine Datei mit der Endung .plugin und zeig sie mir als Datei hier im Chat, damit ich daran die Schaltfläche „Plugin speichern“ bekomme.
- Darin liegen .claude-plugin/plugin.json und skills/<name>/SKILL.md, dazu alle Dateien, die der Skill braucht. Der Name besteht nur aus Kleinbuchstaben, Ziffern und Bindestrichen, die Beschreibung hat höchstens 200 Zeichen.
- Prüf vorher selbst, ob die Datei vollständig ist und sich öffnen lässt.
- Gib mir keine einzelne SKILL.md, keine ZIP-Datei und keinen Quelltext im Chat.

Sag mir danach nur noch zwei Dinge: dass ich auf „Plugin speichern“ klicken soll und mit welchem Satz ich den Skill in einem neuen Chat aufrufe. Nur wenn ich dir schreibe, dass die Schaltfläche fehlt, erklär mir, wie ich die Datei über Plugins, Hinzufügen und Plugin hochladen selbst einfüge.`,
  },
};
