# Prompt: Interaktive Simulation erstellen (Physik, NuT, Chemie, Mathe)

> **So geht's:**
> 1. **Einmalig:** In Claude unter **Einstellungen → Funktionen** „Code-Ausführung und Dateierstellung“ einschalten (je nach Version auch „Dateien erstellen und bearbeiten“).
> 2. Neuen Chat öffnen, alles ab der Linie unten hineinkopieren, die **eckigen Klammern** ausfüllen und abschicken.
>
> Für immer gleichen Stil: zusätzlich `simulation-erstellen.zip` von https://rs-goess.github.io/lehrkraefte/ in den Chat ziehen. Claude bietet dir dann am Ende an, die Arbeitsweise als Skill zu speichern – danach reicht „Mach mir eine Simulation zu …“.

---

Erstelle mir eine **interaktive Simulation** zum Thema **[Thema, z. B. Wirbelströme / Auftrieb / Reihen- und Parallelschaltung]** für **[Klasse, Zweig]** an einer bayerischen Realschule. Danach sollen die Schüler erklären können: **[ein bis zwei Sätze]**.

**Vorbilder** – sieh sie dir an und übernimm Stil, Aufbau und Bedienung:
- Wirbelströme / Wirbelstrombremse: https://rs-goess.github.io/p10/sim-2-4-wirbelstroeme.html
- Schwerkraft-Labor: https://rs-goess.github.io/schwerkraft/

**Anforderungen**
- **Eine einzige HTML-Datei** (CSS und JavaScript darin), läuft im Browser auf Handy, Tablet und am Beamer; kein Tracking, keine Anmeldung.
- Zwei Modi: **„Schritt für Schritt“** (4–8 Schritte mit kurzer Erklärung, am Ende die Erklärung wie im Hefteintrag als nummerierte Abfolge) und **„Selbst ausprobieren“** (höchstens 3–4 Regler/Schalter, Werte als kleine Chips, Pfeile für Kräfte/Bewegung, Legende).
- Optional **Messwerttabelle**, die sich beim Ausprobieren füllt.
- **„Beobachten und erklären“:** 3–5 Aufträge mit aufklappbarer Lösung, einer mit Alltagsbezug.
- Physik korrekt und mit Python nachgerechnet; Zeitlupe/Standbild und Vereinfachungen ausdrücklich nennen. Dezimalkomma, Einheiten, Formelzeichen wie im Unterricht.
- Mobil zuerst (Knöpfe ≥ 44 px, Ziehen mit Finger), Vollbild-Knopf, Dunkelmodus, Tastatur am PC.
- Teste die Seite (Desktop und Handy) und zeig sie mir als Artifact/Seite, sonst als HTML-Datei.

Stell mir vorher höchstens 3 kurze Rückfragen und zeig ein kurzes Drehbuch (Schritte + Regler), bevor du baust.

Ist `simulation-erstellen.zip` angehängt, entpacke sie und nimm Stil, Vorlage und Regeln daraus. Frag mich am Ende, ob ich das als Skill speichern möchte, damit künftig „Mach mir eine Simulation zu …“ reicht. Wenn ja: Gib mir den fertigen Skill so, dass ich ihn möglichst **mit einem Klick speichern** kann (Speichern-Knopf hier im Chat). Geht das nicht, gib mir eine ZIP-Datei (Ordner mit `SKILL.md` als oberste Ebene, Beschreibung höchstens 200 Zeichen) und erklär mir in drei kurzen Schritten, wo ich sie hochlade (in der Seitenleiste „Plugins“, früher „Anpassen“ → Skills → hochladen; die Bezeichnungen ändern sich manchmal – beschreib, wonach ich auf dem Bildschirm suchen muss).
