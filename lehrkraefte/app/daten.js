/* Themen der Lehrkräfte-Seite.
   Neues Thema: Eintrag in THEMEN ergänzen – Pinnwand, Detailseite und Adresse (#id) entstehen automatisch.
   name = Titel auf Pinnwand und Themenseite, kurz = Zeile beim Aufklappen, satz = erster Satz der Themenseite, text = „Mehr dazu“
   motiv = Figur aus figuren.js, wer = Ansprechpartner (Vornamen), prompts = Einträge aus prompts.js
   zitat = [Satz, Vorname], steht auf der Pinnwand und auf der Themenseite. Nur mit Zustimmung der Person. */
import { PROMPTS as P } from './prompts.js';

export const GRUPPEN = {
  unterricht: { name: 'Unterricht', farbe: '#E0784F', grund: '#e4e9ee', tief: '#9A3D1B' },
  pruefen: { name: 'Prüfen', farbe: '#CF5A84', grund: '#e4e9ee', tief: '#8E2450' },
  interaktiv: { name: 'Interaktives', farbe: '#5B86DE', grund: '#e4e9ee', tief: '#2A4FA0' },
  organisieren: { name: 'Organisieren', farbe: '#3FA27B', grund: '#e4e9ee', tief: '#17664A' },
  effektiv: { name: 'KI effektiv nutzen', farbe: '#E3AE45', grund: '#e4e9ee', tief: '#80500A' },
};

/* Vorschläge unter „Erste Schritte“, in dieser Reihenfolge */
export const ERSTE_PROMPTS = [P.leistungstest, P.arbeitsblatt, P.eltern, P.verweis];
export const NACHHAKEN = ['Mach es halb so lang.', 'Formuliere es freundlicher.', 'Gib mir drei andere Varianten.', 'Erklär es so, dass es Fünftklässler verstehen.', 'Was fehlt noch? Stell mir Fragen.'];

/* Figur, Gruppe und Satz im Startbild */
export const BEISPIELE = [
  ['brief', 'organisieren', '„Schreib eine Nachricht an die Eltern.“'], ['blatt', 'unterricht', '„Erstelle ein Arbeitsblatt zu Brüchen.“'],
  ['bus', 'organisieren', '„Plane unsere Abschlussfahrt.“'], ['pad', 'interaktiv', '„Bau ein Quiz für die 8. Klasse.“'], ['test', 'pruefen', '„Mach eine Ex zur Trägheit.“'],
];

/* Pinnwand: [Thema, „Ich brauche …“] in der Reihenfolge der Blätter. Das Bild liegt in blaetter/gross, mittel und mini. */
export const FOLGE = [
  ['leistungsnachweise', 'eine Schulaufgabe.'], ['arbeitsblaetter', 'ein Arbeitsblatt.'], ['lernspiele', 'einen Escape Room.'],
  ['schulfahrt', 'eine Abschlussfahrt.'], ['simulationen', 'eine Simulation.'], ['nachrichten', 'einen Elternbrief.'],
  ['webseite', 'eine Webseite.'], ['sitzplan', 'einen Sitzplan.'], ['gutachten', 'ein Wortgutachten.'], ['unterricht', 'eine ganze Stunde.'],
  ['praesentationen', 'eine Präsentation.'], ['stundenbuch', 'einen Planer.'], ['muendlich', 'mündliche Noten.'], ['ideen', 'eine Idee.'],
  ['verteilen', 'einen Weg aufs iPad.'], ['projekte', 'ein Claude-Projekt.'], ['skills', 'einen eigenen Skill.'],
];

const CT = ['Caro', 'Thomas'];

export const THEMEN = [
  {
    id: 'ideen', gruppe: 'unterricht', motiv: 'idee', wer: CT,
    name: 'Unterrichtsideen', satz: 'Nenn dein Thema und such dir aus zehn Ideen eine aus.',
    kurz: 'Einstiege, Methoden und Alltagsbezug',
    text: 'Gib der KI dein Thema und lass dir zehn Ideen auf einmal zeigen. Such dir eine aus und frag bei dieser einen weiter nach. Die Auswahl bleibt bei dir, aber du startest nicht mehr bei null.',
    prompts: [P.ideen], weiter: ['unterricht', 'lernspiele'],
  },
  {
    id: 'unterricht', gruppe: 'unterricht', motiv: 'uhr', wer: CT,
    zitat: ['Die ganze Fleißarbeit wird abgenommen. Endlich habe ich Zeit für die kreativen Sachen, die ich mir schon immer überlegt habe.', 'Thomas'],
    name: 'Unterrichtsstunden', satz: 'Aus einem Thema wird eine ganze Stunde mit Präsentation, Arbeitsblatt und Lösung.',
    kurz: 'Vom Thema zur fertigen Stunde',
    text: 'Mit diesem Skill plant Claude eine ganze Stunde: Präsentation und Arbeitsblatt mit Lösung, im selben Design und mit denselben Zahlen. Beim Einrichten entwickelst du dein eigenes Design mit festem Farbcode.',
    punkte: ['Folienplan und Gliederung zuerst, dann wird gebaut', 'PowerPoint mit echten Formeln, alles bleibt bearbeitbar', 'Arbeitsblatt auf 21 × 29,7 cm, Kästchen bleiben beim Druck 0,5 cm', 'Automatische Prüfung auf Überlappungen und Umbrüche'],
    bild: ['vorschau-unterricht.webp', 'Folienübersicht einer Beispiel-Präsentation'],
    skill: { zip: 'unterrichtsstunde-planen.zip', prompt: 'prompt-unterrichtsstunden.md', dauer: '30 bis 45 Minuten', fragt: 'Fächer, Klassen, Gewohnheiten und dein Design', zusatz: 'Leg gern ein bis zwei eigene Präsentationen oder Arbeitsblätter ohne Schülernamen dazu.', danach: 'Plane meine nächste Stunde zu …' },
    prompts: [P.stunde], weiter: ['arbeitsblaetter', 'praesentationen'],
  },
  {
    id: 'arbeitsblaetter', gruppe: 'unterricht', motiv: 'blatt', wer: CT,
    name: 'Arbeitsblätter', satz: 'Aufgaben von leicht bis schwer, passend zu dem Programm, mit dem du arbeitest.',
    kurz: 'Für Word, PowerPoint oder Canva',
    text: 'Word passt gut, wenn viel Text fließt. In PowerPoint verschiebst du Bilder und Skizzen frei. Für Canva bekommst du fertige Texte zum Einsetzen in eine Vorlage. Nimm den Prompt für dein Programm.',
    prompts: [P.abWord, P.abPowerpoint, P.abCanva], weiter: ['unterricht', 'praesentationen'],
  },
  {
    id: 'praesentationen', gruppe: 'unterricht', motiv: 'folie', wer: CT,
    name: 'Präsentationen', satz: 'Erst zeigt dir die KI einen Folienplan, dann baut sie die Folien.',
    kurz: 'Für PowerPoint oder Canva',
    text: 'Lass dir immer zuerst einen Folienplan zeigen und erst danach die Datei bauen. Das spart die meisten Korrekturen. Eine Idee pro Folie reicht.',
    prompts: [P.praesiPowerpoint, P.praesiCanva], weiter: ['unterricht', 'arbeitsblaetter'],
  },
  {
    id: 'leistungsnachweise', gruppe: 'pruefen', motiv: 'test', wer: ['Johannes'],
    name: 'Leistungsnachweise', satz: 'Schulaufgabe, Ex oder Test in deinem Layout, mit Musterlösung und Punkten.',
    kurz: 'Schulaufgabe, Ex und Test mit Lösung',
    text: 'Der Skill erstellt Schulaufgaben, Leistungstests, Exen und Nachholarbeiten in deinem Layout. Ein zweiter Durchgang löst jeden Test ohne Musterlösung und meldet Fehler und Zeitprobleme. Die Lösung kommt in Handschrift mit Punkten dazu.',
    punkte: ['Immer derselbe Kopf mit Note, Punkten, Arbeitszeit und Zeitzuschlag', 'Aufgabentypen und Kompetenzen nach LehrplanPLUS und ISB, abgestimmt auf deinen Unterricht', 'Word oder PowerPoint, wie du es lieber hast', 'Notenschlüssel mit 40 Prozent, linear oder nach deinen Grenzen'],
    bild: ['vorschau-leistungsnachweis.webp', 'Ausschnitt aus einem Leistungstest mit Musterlösung in Handschrift'],
    skill: { zip: 'leistungsnachweis.zip', prompt: 'prompt-leistungsnachweise.md', dauer: '30 bis 45 Minuten', fragt: 'Fach, Klassen, gewohnte Aufgabentypen, Kopf, Dateiformat und Notenschlüssel', zusatz: 'Halte zwei bis vier alte Tests ohne Schülernamen bereit.', danach: 'Mach eine Ex zu …' },
    links: [['Mathe-Test', 'dateien/beispiele/beispiel-lt-mathe-8.docx', 'datei'], ['Lösung zum Mathe-Test', 'dateien/beispiele/beispiel-lt-mathe-8-loesung.docx', 'datei'], ['Physik-Ex', 'dateien/beispiele/beispiel-ex-physik-8.pptx', 'datei'], ['Lösung zur Physik-Ex', 'dateien/beispiele/beispiel-ex-physik-8-loesung.pptx', 'datei']],
    prompts: [P.leistungstest], weiter: ['muendlich', 'gutachten'],
  },
  {
    id: 'muendlich', gruppe: 'pruefen', motiv: 'mikro', wer: ['Thomas'],
    name: 'Mündliche Noten', satz: 'Du diktierst nach der Stunde, was dir aufgefallen ist. Daraus werden Notenvorschläge und Feedbackbögen.',
    kurz: 'Beobachtungen diktieren statt notieren',
    text: 'Du diktierst nach der Stunde kurz deine Beobachtungen. Der Skill sammelt sie pseudonymisiert und fragt gezielt nach. Daraus entstehen Notenvorschläge, Feedbackbögen und Formulierungen für Zeugnisbemerkungen.',
    hinweisTitel: 'Diesen Skill gibt es auf Nachfrage',
    hinweis: 'Weil es um Noten geht, steht der Skill (in Claude auch Plugin genannt) hier nicht zum Herunterladen. Sprich Thomas an, dann richtet ihr ihn gemeinsam ein.',
    weiter: ['leistungsnachweise', 'gutachten'],
  },
  {
    id: 'gutachten', gruppe: 'pruefen', motiv: 'stift', wer: ['Michi', 'Thomas'],
    zitat: ['Das nimmt mir echt viel Arbeit ab.', 'Sarah'],
    name: 'Wortgutachten', satz: 'Für Deutsch-Schulaufgaben und Referate, in deinem eigenen Stil.',
    kurz: 'Für Deutsch-Schulaufgaben und Referate',
    text: 'Die Gutachten-Werkstatt setzt Wortgutachten für Deutsch-Schulaufgaben der Jahrgangsstufen 5 bis 10 aus Satzbausteinen zusammen. Sie läuft ohne Anmeldung im Browser, die Daten bleiben auf deinem Gerät. Der zweite Weg ist persönlicher: Die KI lernt deinen Schreibstil und schreibt zu jeder korrigierten Arbeit ein eigenes Wortgutachten.',
    punkte: ['40 Vorlagen nach Textsorte und Jahrgangsstufe', 'Je Kriterium sechs Satzbausteine in Du-Form, frei umformulierbar', 'Notenvorschlag mit Gewichtung, die Note legst du fest', 'Druck, Notenspiegel und Sicherung als Datei'],
    bild: ['vorschau-gutachten.webp', 'Gutachten-Werkstatt mit Beispieldaten'],
    links: [['Gutachten-Werkstatt öffnen', 'material/gutachten-werkstatt-deutsch.html', 'haupt'], ['Als Datei speichern', 'material/gutachten-werkstatt-deutsch.html', 'datei']],
    prompts: [P.gutachtenStil, P.gutachtenScan, P.gutachtenReferat],
    /* Zwei gleichwertige Wege: Werkzeug im Browser oder KI mit Scan */
    werkzeug: {
      name: 'Deutsch mit Bausteinen', sub: 'Sätze auswählen, ganz ohne KI',
      schritte: ['Öffne die Gutachten-Werkstatt und leg deine Schulaufgabe an.', 'Wähl je Kriterium den Baustein, der passt, und ändere ihn bei Bedarf.', 'Prüf den Notenvorschlag und druck die Wortgutachten aus.'],
      hinweisTitel: 'Sicherung nicht vergessen', hinweis: 'Die Daten liegen nur in diesem Browser auf diesem Gerät. Exportiere unter „Einstellungen“ regelmäßig eine Sicherung. Sie enthält Schülernamen, speichere sie deshalb nur auf einem dienstlichen Gerät.',
    },
    promptWeg: {
      name: 'Deutsch aus dem Scan', sub: 'Die KI schreibt in deinem Stil', prompts: [0, 1],
      schritte: ['Kleb Namen, Klasse und Schule ab und scanne die korrigierte Arbeit.', 'Beim ersten Mal: Lass die KI mit fünf bis zehn eigenen Wortgutachten deinen Schreibstil lernen.', 'Kopier dann den zweiten Prompt, häng den Scan an und prüf das Wortgutachten.'],
      hinweisTitel: 'Vorher klären', hinweis: 'Auch ohne Namen ist eine Schülerarbeit persönlich, schon wegen der Handschrift. Frag deshalb zuerst bei der Schulleitung oder beim Datenschutz nach, ob und mit welchem Programm du Arbeiten hochladen darfst.',
    },
    weitereWege: [{
      name: 'Für Referate', sub: 'Aus deinen Stichpunkten vom Zuhören', prompts: [2],
      schritte: ['Mach dir beim Referat Stichpunkte, am besten gleich nach Inhalt, Vortrag und Material.', 'Kopier den Prompt, schick ihn ab und gib deine Stichpunkte ein.', 'Prüf das Wortgutachten und setz den Namen selbst ein.'],
    }],
    weiter: ['leistungsnachweise', 'nachrichten'],
  },
  {
    id: 'lernspiele', gruppe: 'interaktiv', motiv: 'pad', wer: [...CT, 'Michi'],
    name: 'Quiz und Escape Room', satz: 'Die KI baut dir ein Spiel oder einen Übungstrainer, der auf jedem Handy läuft.',
    kurz: 'Interaktive Aufgaben als HTML-Datei',
    text: 'Die KI baut dir eine einzelne HTML-Datei, die auf jedem Handy läuft: Quiz, Escape Room, Zuordnen oder ein Trainer mit Tipps. Ohne Anmeldung und ohne Konto für die Klasse.',
    punkte: ['Aufgaben per Zufall, also immer neue Zahlen', 'Die Rückmeldung benennt den typischen Fehler', 'Der Fortschritt bleibt auf dem Gerät, ohne Namen'],
    bild: ['vorschau-lernspiel.webp', 'Startseite des Spiels Kürz-Meister'],
    prompts: [P.quiz, P.escape, P.trainer],
    links: [['Kürz-Meister', '../m6/kuerz-meister.html', 'seite'], ['Formel-Umsteller', '../umstellen/', 'seite'], ['Größen-Runner', '../groessen/', 'seite']],
    weiter: ['verteilen', 'simulationen', 'skills'],
  },
  {
    id: 'simulationen', gruppe: 'interaktiv', motiv: 'welle', wer: CT,
    name: 'Simulationen', satz: 'Zeigt Kräfte, Felder und Abläufe mit Reglern und Zeitlupe.',
    kurz: 'Zeigen, was man im Versuch nicht sieht',
    text: 'Eine Simulation macht Kräfte, Felder oder Abläufe greifbar: mit Reglern, Zeitlupe und Messwerten. Ein Modus erklärt Schritt für Schritt am Beamer, im anderen probiert die Klasse selbst aus.',
    punkte: ['Schritt für Schritt erklären oder frei ausprobieren', 'Aufträge zum Beobachten mit aufklappbarer Lösung', 'Eine einzige HTML-Datei, per Link oder QR-Code verteilt'],
    bild: ['vorschau-simulation.webp', 'Simulation zu Wirbelströmen in einer Metallplatte'],
    skill: { zip: 'simulation-erstellen.zip', danach: 'Mach mir eine Simulation zum Auftrieb für die 9. Klasse.' },
    prompts: [P.simulation],
    links: [['Wirbelstrombremse', '../p10/sim-2-4-wirbelstroeme.html', 'seite'], ['Schwerkraft-Labor', '../schwerkraft/', 'seite'], ['Generator', '../p10/sim-2-5-generator.html', 'seite']],
    weiter: ['verteilen', 'lernspiele'],
  },
  {
    id: 'verteilen', gruppe: 'interaktiv', motiv: 'handy', wer: CT,
    name: 'Dateien verteilen', satz: 'So kommen Quiz, Spiel und Simulation auf die Geräte deiner Klasse.',
    kurz: 'Schulmanager, ByCS und iPad',
    text: 'Quiz, Lernspiel und Simulation sind jeweils eine HTML-Datei. Sie läuft im Browser, du musst sie nur auf die Geräte der Klasse bringen. Dafür gibt es zwei Wege.',
    vorlage: 'vorlage-verteilen', weiter: ['lernspiele', 'simulationen', 'webseite'],
  },
  {
    id: 'webseite', gruppe: 'interaktiv', motiv: 'fenster', wer: ['Thomas', 'Johannes'],
    name: 'Webseite gestalten', satz: 'Die KI baut dir eine eigene Seite. Ob sie öffentlich ist oder nur dein Kurs sie sieht, entscheidest du.',
    kurz: 'Mit GitHub ins Netz oder über ByCS in den Kurs',
    text: 'Eine Webseite lohnt sich, wenn du etwas immer wieder brauchst: Übungen für deine Klassen, Infos zu einem Projekt oder eine Sammlung von Lernspielen. Für einen ersten Blick reicht die Datei auf deinem Rechner. Ins Netz stellst du sie erst, wenn sie dir gefällt.',
    punkte: ['Nur für deinen Kurs: ByCS, denn dort melden sich die Schüler ohnehin an', 'Für alle und mit eigener Adresse: GitHub, kostenlos und dauerhaft', 'Nur zum Herzeigen: In Claude kannst du die fertige Seite auch als Link teilen. Wer den Link hat, kann sie öffnen.'],
    prompts: [P.webseite],
    links: [['Beispiel: unsere Übungsseiten', '../', 'seite'], ['GitHub', 'https://github.com/', 'seite']],
    wegListe: [{
      name: 'Seite bauen', sub: 'Mit einem Prompt, ganz ohne Programmieren', prompts: [0],
      schritte: ['Kopier den Prompt und schick ihn in Claude ab.', 'Beantworte die Rückfragen. Du bekommst zuerst einen Plan und dann die fertige Datei <b>index.html</b>.', 'Öffne sie mit einem Doppelklick und sag im Chat, was anders werden soll.'],
    }, {
      name: 'Über ByCS', sub: 'Nur dein Kurs sieht die Seite',
      schritte: ['Öffne deinen Kurs in der <b>ByCS-Lernplattform</b> und schalte oben den <b>Bearbeitungsmodus</b> ein.', 'Klick auf das <b>Plus</b>, dann auf <b>Aktivität oder Material</b> und wähle <b>Datei</b>.', 'Gib der Seite einen Namen und zieh die HTML-Datei ins Feld <b>Dateien auswählen</b>.', 'Klick auf <b>Speichern und zum Kurs</b>.', 'Ob sich die Seite im Kurs oder in einem eigenen Fenster öffnet, stellst du in den Einstellungen der Datei unter <b>Darstellung</b> bei <b>Anzeigen</b> ein. Probier es einmal in der Schüleransicht aus.'],
      hinweisTitel: 'Alles in einer Datei', hinweis: 'Am einfachsten klappt es, wenn Bilder und Schriften schon in der HTML-Datei stecken. Der Prompt achtet darauf.',
    }, {
      name: 'Mit GitHub', sub: 'Öffentlich, kostenlos und mit eigener Adresse',
      schritte: ['Leg auf <b>github.com</b> ein kostenloses Konto an. Dein Benutzername steht später in der Adresse.', 'Klick oben rechts auf das <b>Plus</b> und auf <b>New repository</b>. Nenn es <b>benutzername.github.io</b> mit deinem Benutzernamen und wähle <b>Public</b>.', 'Klick auf <b>Add file</b> und <b>Upload files</b>, zieh deine <b>index.html</b> hinein und bestätige mit dem grünen Knopf.', 'Öffne <b>Settings</b> und <b>Pages</b>. Bei <b>Source</b> steht <b>Deploy from a branch</b>, darunter wählst du den Branch <b>main</b> und <b>/(root)</b>. Dann <b>Save</b>.', 'Nach spätestens zehn Minuten ist die Seite unter <b>https://benutzername.github.io</b> erreichbar. Für Änderungen lädst du die Datei unter demselben Namen neu hoch.'],
      hinweisTitel: 'Alles ist öffentlich', hinweis: 'Jeder kann die Seite und die hochgeladenen Dateien sehen. Schülernamen, Noten, Schülerfotos und Schulbuchseiten gehören nicht hinein. Klär vorher mit der Schulleitung, ob du die Seite für die Schule nutzen darfst, und plane Impressum und Datenschutzhinweise ein.',
    }],
    weiter: ['verteilen', 'lernspiele', 'skills'],
  },
  {
    id: 'schulfahrt', gruppe: 'organisieren', motiv: 'bus', wer: ['Bernhard', 'Michi'],
    zitat: ['Endlich arbeitet jemand anderes im Lehrer-Reisebüro. Und stöhnt nicht mal, wenn ich zum dritten Mal umplane.', 'Bernhard'],
    name: 'Schulfahrten', satz: 'Programm, Kosten pro Kopf, Elternbrief und Packliste.',
    kurz: 'Programm, Kosten und Elternbrief',
    text: 'Von der ersten Idee bis zum Elternbrief: Die KI stellt dir Programme zusammen, rechnet Kosten pro Kopf durch und schreibt die Listen. Preise, Öffnungszeiten und Verbindungen prüfst du noch einmal beim Anbieter.',
    prompts: [P.fahrt, P.fahrtBrief], weiter: ['nachrichten', 'stundenbuch'],
  },
  {
    id: 'nachrichten', gruppe: 'organisieren', motiv: 'brief', wer: ['Michi'],
    name: 'Elternbriefe und Verweise', satz: 'Du schreibst Stichpunkte, die KI findet den richtigen Ton.',
    kurz: 'Formulierungshilfe für heikle Texte',
    text: 'Gerade wenn es schnell gehen muss oder der Ton schwierig ist, hilft ein zweiter Blick. Schreib der KI in Stichpunkten, was war, und nimm statt echter Namen Platzhalter.',
    prompts: [P.eltern, P.verweis, P.antwort], weiter: ['schulfahrt', 'gutachten'],
  },
  {
    id: 'sitzplan', gruppe: 'organisieren', motiv: 'sitzplan', wer: ['Michi'],
    name: 'Sitzpläne', satz: 'Du nennst Raum und Regeln, die KI verteilt die Plätze und prüft jede Regel nach.',
    kurz: 'Plätze verteilen nach deinen Regeln',
    prompts: [P.sitzplan], weiter: ['nachrichten', 'stundenbuch'],
    hinweisTitel: 'Nummern statt Namen',
    hinweis: 'Gib jedem Kind auf Papier eine Nummer und nenn der KI nur diese Nummern. Auch Gründe wie Streit oder eine Sehschwäche bleiben bei dir. Die Namen trägst du erst in den fertigen Plan ein.',
  },
  {
    id: 'stundenbuch', gruppe: 'organisieren', motiv: 'kalender', wer: ['Thomas'],
    name: 'Unterrichtsorganizer', satz: 'Dein Planer mit Stundenplan, Lehrplanstand und Checklisten.',
    kurz: 'Mit Lehrplan, Fortschritt und Checklisten',
    text: 'Dein Planer als eigene Claude-Seite für PC und Handy: Agenda, Wochenplan, Checklisten und der Stand im LehrplanPLUS. Du schreibst einfach „Die 9b fällt am Mittwoch aus“ und Claude trägt es ein.',
    punkte: ['Agenda der nächsten Schultage mit Themen und Tests', 'Checklisten zum Drucken, Hochladen und Korrigieren, Überfälliges zuerst', 'Fortschritt je Lernbereich mit Hochrechnung, ob du gut in der Zeit liegst', 'Ferien, Ausfall und Vertretung sind berücksichtigt'],
    bild: ['vorschau-stundenbuch.webp', 'Agenda des Planers mit Beispieldaten'],
    skill: { zip: 'stundenbuch.zip', prompt: 'prompt-stundenbuch.md', fragt: 'Schuljahr, Ferien, Kurse und Stundenplan', zusatz: 'Ein Foto vom Stundenplan reicht.', danach: 'Was steht morgen an?' },
    hinweisTitel: 'Ohne Schülerdaten',
    hinweis: 'Der Planer ist für Stunden, Themen und Termine da. Schülernamen und Noten gehören nicht hinein.',
    weiter: ['unterricht', 'skills'],
  },
  {
    id: 'skills', gruppe: 'effektiv', motiv: 'baustein', wer: ['Thomas'],
    name: 'Eigene Skills', satz: 'Erklär der KI eine Aufgabe einmal, danach arbeitet sie immer nach deinen Regeln. Claude nennt Skills inzwischen auch Plugins.',
    kurz: 'Einmal erklären, immer wieder nutzen',
    text: 'Ein Skill ist eine feste Anleitung für die KI. Sie arbeitet dann jedes Mal nach deinen Regeln und in deinem Layout, ohne dass du alles neu erklärst. Das lohnt sich für jede Aufgabe, die immer wiederkommt. In Claude findest du deine Skills links unter „Plugins“: Ein Plugin ist die Verpackung, in der ein Skill steckt.',
    prompts: [P.skill], promptWahl: {
      name: 'Eigenen Skill bauen', sub: 'Claude fragt dich aus und baut ihn für dich',
      schritte: ['Nur beim ersten Mal: Schalte in Claude unter <b>Einstellungen, Funktionen</b> den Punkt „Dateien erstellen und bearbeiten“ ein.', 'Kopier den Prompt und schick ihn in einem neuen Chat in Claude ab.', 'Beantworte die Rückfragen und teste den Skill gleich mit einer echten Aufgabe.', 'Klick am Ende auf <b>Plugin speichern</b>. Danach steht dein Skill links unter <b>Plugins</b>.'],
    },
    fertige: ['leistungsnachweise', 'unterricht', 'stundenbuch', 'simulationen'],
    hochladen: true, weiter: ['projekte', 'stundenbuch'],
  },
  {
    id: 'projekte', gruppe: 'effektiv', motiv: 'mappe', wer: ['Thomas', 'Michi'],
    name: 'Projekte in Claude', satz: 'Einmal einrichten, dann kennt Claude in jedem neuen Chat deine Anweisungen und Dateien.',
    kurz: 'Einmal einrichten, in jedem Chat nutzen',
    text: 'Ein Projekt ist ein eigener Bereich in Claude. Ohne Projekt beginnt jeder Chat bei null. Im Projekt gelten deine Anweisungen und Dateien für jeden neuen Chat. Der Unterschied zum Skill: Ein Skill weiß, wie eine Aufgabe geht. Ein Projekt weiß, worum es geht.',
    punkte: ['Für Arbeitsblätter: deine Vorlage, gute Beispiele und feste Regeln', 'Für eine Klasse: Stoffverteilung und gewohnte Aufgabentypen', 'Für eine Fahrt: Programm, Angebote und Fristen'],
    links: [['Projekte in Claude öffnen', 'https://claude.ai/projects', 'haupt']],
    werkzeug: {
      name: 'Projekt anlegen', sub: 'In wenigen Minuten, auch kostenlos',
      schritte: ['Öffne in Claude links <b>Projekte</b> und klick oben rechts auf <b>Neues Projekt</b>.', 'Gib ihm einen klaren Namen, zum Beispiel „Mathe 8. Klasse“.', 'Füg bei <b>Projektanweisungen festlegen</b> deine Anweisungen ein. Den Text dafür schreibt dir die KI, wenn du den anderen Weg auf dieser Seite nimmst.', 'Lade rechts über das Plus passende Dateien hoch, ohne Schülernamen und Noten.', 'Starte neue Chats zu diesem Thema immer im Projekt.'],
      hinweisTitel: 'Gut zu wissen',
      hinweis: 'Im kostenlosen Claude sind bis zu fünf Projekte möglich. Was in einem Chat entsteht und wichtig bleibt, lädst du am besten als Datei ins Projekt. ChatGPT hat ebenfalls Projekte, in Gemini heißt etwas Ähnliches „Gems“.',
    },
    promptWeg: {
      name: 'Anweisungen schreiben lassen', sub: 'Die KI fragt dich aus und formuliert sie',
      schritte: ['Kopier den Prompt und schick ihn in einem neuen Chat ab.', 'Beantworte die Rückfragen in Stichpunkten.', 'Kopier den fertigen Text in die Projektanweisungen.'],
    },
    prompts: [P.projekt], weiter: ['skills', 'unterricht'],
  },
];
