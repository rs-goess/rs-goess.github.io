# Prompt: Lernspiel / interaktive Übung erstellen

> **So geht's:**
> 1. **Einmalig:** In Claude unter **Einstellungen → Funktionen** „Code-Ausführung und Dateierstellung“ einschalten (je nach Version auch „Dateien erstellen und bearbeiten“).
> 2. Neuen Chat öffnen, alles ab der Linie unten hineinkopieren, die **eckigen Klammern** ausfüllen und abschicken.
>
> Für immer gleichen Stil: zusätzlich `lernspiel-erstellen.zip` von https://rs-goess.github.io/lehrkraefte/ in den Chat ziehen. Claude bietet dir dann am Ende an, die Arbeitsweise als Skill zu speichern – danach reicht „Mach mir ein Lernspiel zu …“.

---

Erstelle mir ein **Lernspiel** für **[Klasse, Zweig, Fach]** an einer bayerischen Realschule, das genau eine Fertigkeit übt: **[z. B. Brüche vollständig kürzen / Formel U = R · I nach I umstellen / Fachbegriffe zuordnen]**. Spielform: **[Quiz / Eingabe-Trainer / Zuordnen / Rechenweg Schritt für Schritt / Zeit-Challenge]**.

**Vorbilder** – sieh sie dir an und übernimm Bedienung und Ton:
- Kürz-Meister: https://rs-goess.github.io/m6/kuerz-meister.html
- Formel-Umsteller: https://rs-goess.github.io/umstellen/
- Größen-Runner: https://rs-goess.github.io/groessen/

**Anforderungen**
- **Eine einzige HTML-Datei**, mobil zuerst (große Knöpfe, Ziffern-Tastatur bei Zahleneingabe, Enter bestätigt), Dunkelmodus, keine Anmeldung, kein Tracking, keine Namen.
- 3 Level von leicht bis knifflig, 8–12 Aufgaben pro Runde, Aufgaben möglichst **per Zufall mit Regeln erzeugt** (schöne Zahlen), jede Lösung nachgerechnet; Gleichwertiges wird akzeptiert.
- **Belohnen statt bestrafen:** Sterne, Serien-Bonus, freundliches Feedback. Bei Fehlern ein **gezielter Hinweis zum typischen Fehler** und „Nochmal“; **Tipp-Knopf** zeigt den nächsten Schritt, nicht die Lösung.
- Ablenker bei Auswahlfragen aus typischen Schülerfehlern, immer mindestens 3 Möglichkeiten.
- Ergebnis-Bildschirm mit Sternen und häufigstem Fehler; Fortschritt lokal auf dem Gerät speichern.
- Teste eine ganze Runde (richtig und mit Fehlern) auf Handy- und Desktopbreite und zeig mir das Spiel als Artifact/Seite, sonst als HTML-Datei.

Stell mir vorher höchstens 3 kurze Rückfragen.

Ist `lernspiel-erstellen.zip` angehängt, entpacke sie und nimm Stil, Vorlage und Regeln daraus. Frag mich am Ende, ob ich das als Skill speichern möchte, damit künftig „Mach mir ein Lernspiel zu …“ reicht. Wenn ja: Gib mir den fertigen Skill so, dass ich ihn möglichst **mit einem Klick speichern** kann (Speichern-Knopf hier im Chat). Geht das nicht, gib mir eine ZIP-Datei (Ordner mit `SKILL.md` als oberste Ebene, Beschreibung höchstens 200 Zeichen) und erklär mir in drei kurzen Schritten, wo ich sie hochlade (in der Seitenleiste „Plugins“, früher „Anpassen“ → Skills → hochladen; die Bezeichnungen ändern sich manchmal – beschreib, wonach ich auf dem Bildschirm suchen muss).
