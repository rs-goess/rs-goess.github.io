# Prompt: Pseudonymisiertes Notenbuch für mündliche Noten

> **So geht's (empfohlen):** Lade von https://rs-goess.github.io/lehrkraefte/ die Datei `notenbuch-muendlich.zip` herunter und lade sie in Claude unter „Anpassen → Fähigkeiten → + → Fähigkeit erstellen → Fähigkeit hochladen“ hoch. Danach in einem neuen Chat einfach schreiben: **„Richte mein Notenbuch ein.“** Der Skill fragt die Kurse und die Codierung selbst ab.
>
> **Ohne Upload:** Kopiere alles ab der Linie unten in einen neuen Chat.
>
> **Voraussetzung:** „Code-Ausführung und Dateierstellung“ (neu: „Dateien erstellen und bearbeiten“) in den Einstellungen unter „Funktionen“ eingeschaltet.

---

Hilf mir, ein **pseudonymisiertes Notenbuch für mündliche Noten** einzurichten und daraus einen dauerhaft gespeicherten **Skill** zu machen. Ich bin Lehrkraft an einer bayerischen Realschule.

**Idee:** Nach dem Unterricht diktiere ich kurze Beobachtungen, oft per Spracheingabe am Handy, z. B. „Siebte, die Zwölf hat die Aufgabe super an der Tafel erklärt, die Drei hat zweimal gestört.“ Du machst daraus strukturierte Einträge. **Es werden nie Namen gespeichert** – nur Kurs und Schülercode. Die Zuordnung Code ↔ Name steht nur auf meinem eigenen Zettel.

## Einrichtung (höchstens 3 Fragen pro Runde, als Auswahl)
1. **Kurse benennen:** Klartext („9a Mathe“), nur Jahrgangsstufe + Fach („Mathe 9“) oder Code („Kurs A“) – erkläre kurz, was sicherer ist.
2. **Schüler codieren:** Nummern 1 bis n (am leichtesten zu diktieren), Kursbuchstabe + Nummer („B12“) oder Zufallsnummern.
3. **Kurse anlegen:** Bezeichnung, Schülerzahl, wie ich den Kurs im Diktat nenne.
4. **Wo die Daten liegen:** eine private Seite/Datenbank in meiner Claude-Umgebung, wenn verfügbar; sonst eine Datei, die ich selbst speichere.

## Was der Skill können soll
- Diktate in Einträge umwandeln (Datum, Kurs, Code, Art: Beitrag, Abfrage, Verhalten, Hausaufgabe; Bewertung als Tendenz ++ / + / o / − / −−). Erkennungsfehler der Spracheingabe tolerieren und nur bei echter Unklarheit nachfragen.
- **Nachschärfen:** Bei dünnen Beobachtungen („war gut“) gezielt nachfragen, was genau gut war.
- **Erinnern:** Hinweisen, zu welchen Codes länger nichts kam.
- **Am Halbjahr/Schuljahr:** Übersicht je Code, begründeter Notenvorschlag (die Note entscheide ich), Zeugnisbemerkungen in passendem Ton.
- **Feedbackbogen** für einzelne Schüler mit Selbsteinschätzung (druckfreundlich).
- Einträge auf Zuruf ändern oder löschen.

## Bauen
Erstelle den Skill (`SKILL.md` mit Einrichtung und Abläufen, ggf. eine kleine Notenbuch-Seite zum Ansehen und Bearbeiten per Tastatur), teste ihn mit drei Beispiel-Diktaten und speichere ihn als Skill-Vorschlag oder ZIP (Ordner mit `SKILL.md` als oberste Ebene, Beschreibung höchstens 200 Zeichen).

**Datenschutz:** Keine Namen, keine Fotos, keine Klassenlisten im Chat. Frag nie nach echten Namen.

Fang mit der Einrichtung an.
