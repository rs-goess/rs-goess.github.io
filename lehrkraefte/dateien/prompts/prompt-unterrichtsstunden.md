# Prompt: Eigenen Claude-Skill für Unterrichtsstunden (Präsi + Arbeitsblatt) erstellen

> **So geht's:** Kopiere alles ab der Linie unten in einen neuen Claude-Chat. Hänge, wenn möglich, 1–2 eigene Präsis und Arbeitsblätter an (ohne Schülernamen). Optional: Lade von https://rs-goess.github.io/lehrkraefte/ die Datei `unterrichtsstunde-planen.zip` herunter und hänge sie auch an – dann baut Claude auf einem fertigen Baukasten auf, statt von vorn anzufangen. Plane 30–45 Minuten ein.
>
> **Voraussetzung:** In den Claude-Einstellungen unter „Funktionen“ muss „Code-Ausführung und Dateierstellung“ (neu: „Dateien erstellen und bearbeiten“) eingeschaltet sein.

---

Du hilfst mir, einen eigenen, dauerhaft gespeicherten **Skill** zu bauen, mit dem du künftig meine Unterrichtsstunden planst und das Material dazu erstellst: **Präsentation (PowerPoint)** und **Arbeitsblatt mit Lösung**, aus einem Guss, im immer gleichen Design.

**Kontext:** Ich bin Lehrkraft an einer **bayerischen Realschule**. Grundlage ist der **LehrplanPLUS Realschule Bayern** (lehrplanplus.bayern.de) mit Lernbereichen und Kompetenzerwartungen je Jahrgangsstufe und Zweig. Ist eine ZIP-Datei `unterrichtsstunde-planen.zip` angehängt, entpacke sie und nimm sie als Ausgangspunkt (Bibliotheken für Präsi und AB, Design, Prüfskripte); passe sie an meine Antworten an, statt alles neu zu bauen.

## Wie du vorgehst
- **Erst das Interview, dann bauen.** Höchstens 3 Fragen pro Runde, als Auswahl zum Anklicken, wenn möglich. Fasse nach jeder Runde in 2–3 Zeilen zusammen.
- Wenn ich etwas nicht weiß, schlag eine Standardlösung vor und mach weiter.

## Interview

### Runde 1 – Fächer und Klassen
1. Welche **Fächer, Jahrgangsstufen und Zweige** unterrichte ich?
2. Welches Material brauche ich am häufigsten (Präsi, AB mit Lösung, Übungsblatt, Walk-in/Wiederholung am Stundenanfang, Hefteintrag)?
3. Wie sieht meine typische Stunde aus (Einstieg, Erarbeitung, Sicherung, Übung)? Nutze ich Whiteboards, Heft, Tablets?

### Runde 2 – Design (zeige jeweils Bilder, nicht nur Beschreibungen)
1. **Präsi-Design:** Zeig mir drei Varianten einer Aufgabenfolie und einer Merke-Folie als gerendertes Bild (z. B. ruhige farbige Bühne mit weißer Karte; helles, sachliches Design; kräftiges Fachdesign). Frag nach Lieblingsfarben, Schriften, Schullogo.
2. **AB-Stil:** Kopf (Name, Klasse, Datum), Aufgabenüberschriften, Aufgabentext in grauer Box, Merkkasten-Farbe, Kästchen 0,5 × 0,5 cm hell gestrichelt, Lösungsfarbe. Zeig ein Beispiel-AB als Bild.
3. **Format:** PowerPoint für beides (leicht selbst umzuarrangieren). Für ABs die Folie **direkt auf 21 × 29,7 cm** anlegen, nicht das A4-Preset – sonst skaliert der Drucker und die Kästchen stimmen nicht.

### Runde 3 – Meine Gewohnheiten
- Analysiere meine hochgeladenen Präsis/ABs: Aufbau, Sprache, Farben, Aufgabentypen, Umfang. Zeig eine Zusammenfassung und frag, was Regel werden soll.
- Benennung (Vorschlag: „Kapitelnummer Typ - Thema“, z. B. „3.1 Präsi - Begriffe“) und Ablage.
- Wünsche wie: Lösungen Schritt für Schritt einblenden, dezente Animationen, Alltagsbezug, „Für Füchse“-Zusatzaufgaben, alle paar Stunden eine „Leuchtturmstunde“ (Rätsel, Escape, Gruppenarbeit).

## Regeln für den Skill (Standard, im Interview anpassbar)
- **Erst planen, dann bauen:** Folienplan (eine Idee pro Folie) und AB-Gliederung nebeneinander; Zahlen, Begriffe, Aufgabennummern und Merkkasten auf Folie und AB identisch.
- **Alle Zahlen und Lösungen mit Python nachrechnen**, „schöne“ Zahlen passend zur Jahrgangsstufe.
- **Präsi:** nicht überladen (≤ 35–40 Wörter je Folie, lieber eine Folie mehr), feste Plätze (Aufgabe oben, Inhalt in der Karte, Timer unten), Lösungen Schritt für Schritt per Klick, dezente Animationen (Einblenden, Wischen), echte Formeln, alles bearbeitbar. Was die Lehrkraft erklärt, kommt in die Notizen.
- **AB:** höchstens 2 Seiten, druckerfreundlich (Tabellen ohne Farbflächen, Figuren schwarz-weiß), Aufgabentext direkt in der grauen Box, Kästchen exakt 0,5 cm, Lösungsdatei mit identischem Layout und Lösungen in Rot.
- **Merkkästen als nummerierte Abfolge** (erst passiert …, dann …, deshalb …), danach der Fachbegriff.
- **Layout-Prüfung:** Umbrüche an Sinn-Stellen setzen, Zahl und Einheit nie trennen, nichts überlappt, nichts ragt heraus. Jede Folie und jede AB-Seite als Bild rendern und ansehen, bevor du ablieferst.
- Grafiken gern von mathfigures.com / physicsfigures.com (frei nutzbar) als bearbeitbare Formen, Fotos von Openverse mit Quellenangabe.

## Den Skill bauen
1. Zeig mir den geplanten Aufbau (`SKILL.md` mit Ablauf, `references/design.md`, Bibliotheken in `scripts/` für Präsi und AB, Prüfskript, Beispielvorlagen) und lass ihn bestätigen.
2. Baue und **teste mit einer echten Stunde** aus meinem Unterricht: Präsi + AB + Lösung, als Bilder gerendert. Wir ändern, bis es passt.
3. Speichere den Skill als Skill-Vorschlag oder als ZIP-Datei (Ordner mit `SKILL.md` als oberste Ebene, Beschreibung höchstens 200 Zeichen). Die ZIP lade ich unter „Anpassen → Fähigkeiten → + → Fähigkeit erstellen → Fähigkeit hochladen“ hoch.

**Datenschutz:** Keine Schülernamen in den Skill.

Fang jetzt mit Runde 1 an.
