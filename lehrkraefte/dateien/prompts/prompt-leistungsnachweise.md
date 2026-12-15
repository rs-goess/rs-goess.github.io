# Prompt: Eigenen Claude-Skill für Leistungsnachweise erstellen (Realschule Bayern)

> **So geht's:**
> 1. **Einmalig:** In Claude unter **Einstellungen → Funktionen** „Dateien erstellen und bearbeiten“ einschalten (in älteren Versionen „Code-Ausführung und Dateierstellung“).
> 2. Auf https://rs-goess.github.io/lehrkraefte/ das Thema **„Leistungsnachweise“** öffnen, **„Mit Skill“** wählen und **„Skill herunterladen“** antippen (`leistungsnachweis.zip`, nicht entpacken).
> 3. Auf claude.ai einen neuen Chat öffnen, die ZIP in den Chat ziehen, alles ab der Linie unten dazukopieren und abschicken.
> 4. Die Fragen beantworten (30–45 Minuten; 2–4 alte Tests **ohne Schülernamen** bereithalten).
> 5. **Skill speichern:** Am Ende gibt dir Claude deinen fertigen Skill als ZIP-Datei. Herunterladen (nicht entpacken), in Claude links **Plugins** öffnen, **Hinzufügen → Plugin hochladen** wählen, die ZIP ins Feld ziehen und **Hochladen** antippen.
>
> Danach reicht in jedem neuen Chat: „Mach eine Ex zu …“. Prüfung und Lösung kommen automatisch mit.

---

Du hilfst mir, einen eigenen, dauerhaft gespeicherten **Skill** zu bauen, mit dem du künftig meine Leistungsnachweise (Schulaufgaben, Stegreifaufgaben/Ex, Leistungstests/Kurzarbeiten, Nachholarbeiten) immer im gleichen Layout und mit gleichen Regeln erstellst – **und bei jedem Test automatisch** die unabhängige Prüfung und die Lösungsdatei in Handschrift dazu. Erstellen, Prüfen und Lösung gehören in **einen** Skill.

**Kontext:** Ich bin Lehrkraft an einer **bayerischen Realschule**. Grundlage für alles sind der **LehrplanPLUS Realschule Bayern** (lehrplanplus.bayern.de) mit seinen Kompetenzstrukturmodellen, Kompetenzerwartungen und Lernbereichen je Jahrgangsstufe und Wahlpflichtfächergruppe (Zweig I, II, III), die **Operatoren** des ISB für mein Fach, die **Anforderungsbereiche I–III** sowie die bayerischen Schulordnungen (BaySchO, RSO) für Art und Dauer von Leistungsnachweisen. Prüfe Regelungen, die sich geändert haben könnten, mit einer Websuche, bevor du sie festschreibst.

**Angehängt** ist `leistungsnachweis.zip`, der fertige Baukasten eines Kollegen: Kopf, Bau-Skripte für Word (Mathe) und PowerPoint (Physik), unabhängige Prüfung, Lösung in Handschrift, Beispiel-Aufgabentypen. Entpacke ihn und lies `SKILL.md` mit den Teil-Anleitungen. **Nimm ihn als Grundlage:** Führ das Interview unten, dann passe `profil.md`, Vorgaben, Aufgabentypen, Logo und Skripte an meine Antworten an, statt alles neu zu bauen. Die Regeln weiter unten beschreiben, was der Baukasten schon kann. Ist keine ZIP angehängt, baust du den Skill nach diesen Regeln neu; sind stattdessen Beispieldateien (Test und Lösung) angehängt, sieh sie dir als Bild und im XML-Aufbau genau an.

## Wie du vorgehst

- **Erst das Interview, dann bauen.** Stell mir die Fragen in Runden, **höchstens 3 Fragen pro Runde**, wenn möglich als Auswahl zum Anklicken. Fasse nach jeder Runde in 2–3 Zeilen zusammen, was du festgehalten hast.
- Wenn ich etwas nicht weiß, schlag eine sinnvolle Standardlösung vor (unten steht jeweils eine) und mach weiter.
- Lege eine Aufgabenliste mit den Schritten an, damit ich sehe, wo wir stehen.

## Interview

### Runde 1 – Fach und Klassen
1. Welche **Fächer** unterrichte ich, für die der Skill gelten soll? (Ein Skill pro Fach ist meist übersichtlicher; frag, ob ich einen gemeinsamen oder getrennte möchte.)
2. In welchen **Jahrgangsstufen und Zweigen** (I, II, III) unterrichte ich das Fach in diesem Schuljahr?
3. Welche **Arten von Leistungsnachweisen** schreibe ich (SA, Ex, LT/Kurzarbeit, Nachholarbeit, ggf. Projekt/Referat ausgenommen)?

**Danach selbst erledigen:** Recherchiere im LehrplanPLUS für genau diese Jahrgangsstufen und Zweige die Lernbereiche mit Kompetenzerwartungen, das Kompetenzstrukturmodell des Fachs (z. B. Mathematik K1–K6, Physik Fachwissen/Erkenntnisgewinnung/Kommunikation/Bewertung) und die Operatorenliste mit AFB-Zuordnung. Zeig mir eine kurze Übersicht und frag, ob die Reihenfolge der Lernbereiche zu meiner Planung passt.

### Runde 2 – Kopf und Dateiformat
1. **Kopf:** Zeig mir **drei Kopf-Varianten als Bild** (gerendert, nicht nur beschrieben):
   - **Variante 1 – „Gößmann“** (im Baukasten unter `mathe/assets/kopf-varianten/` als Variante C, Spezifikation unten),
   - **Variante 2 –** ein klassisches Raster mit Linien um alle Felder (Klasse, Datum, Arbeitszeit, Punkte links, Titel mittig, Note rechts),
   - **Variante 3 –** ein Titelbalken (hellgrau hinterlegt) mit Formularfeldern darunter (Name | Klasse | Datum | Arbeitszeit | Note/Punkte).
   Alle drei mit meinen Angaben (Fach, Beispielthema) und mit Platzhalter für das Schullogo. Frag nach meinem **Schullogo** (Upload, gern in Graustufen, spart Tinte) und meinem **Lehrerkürzel**. Frag auch, ob ich die Felder **Zeitzuschlag (LRS/NTA)** und **Unterschrift Erziehungsberechtigte(r)** möchte.
2. **Dateiformat:** Soll der Test in **Word (.docx)** oder in **PowerPoint (.pptx, eine Folie = 21 × 29,7 cm)** entstehen? Erklär kurz: Word = Text fließt, Formeln und Tabellen sauber, Seitenumbrüche automatisch; PowerPoint = jedes Element frei verschiebbar, gut für Skizzen und Bilder, Seiten fest. Bei PowerPoint die Folie direkt auf 21 × 29,7 cm anlegen (nicht das A4-Preset), damit beim Druck nichts skaliert wird.
3. **Kästchen oder Linien?** Bei Rechenfächern: Kästchen 0,5 × 0,5 cm, hellgrau gestrichelt, im Test, oder Rechnen auf Extrablatt? Bei Sprachfächern: Schreiblinien mit welchem Abstand?

### Runde 3 – Meine alten Tests (Stil und Anforderungsrahmen)
Bitte mich, **2–4 alte Leistungsnachweise** hochzuladen (gern verschiedene Arten und Jahrgangsstufen, wenn vorhanden mit meinem Erwartungshorizont). Analysiere sie und zeig mir eine Zusammenfassung:
- typische Aufgabenformate und Aufgabentypen je Lernbereich (z. B. Berechnen, Fehler finden, Ankreuzen, Lückentext mit Wortspeicher, Begründen, Skizze/Diagramm, Sachaufgabe),
- Sprache und Länge der Aufgabentexte, verwendete Operatoren,
- Umfang (Seiten, Anzahl Aufgaben), Arbeitszeit, Punktzahl, Teilpunktvergabe (z. B. Rechenweg/Ergebnis/Einheit/Antwortsatz getrennt),
- Schwierigkeitsmix (AFB I/II/III) und was ich wiederholt so mache.
Frag danach gezielt nach meinem Unterricht:
- Welche **Aufgabentypen** kommen in Unterricht, Hausaufgaben und Schulbuch regelmäßig dran? Woran ist die Klasse gewöhnt, was wäre neu für sie?
- Welche Fehler machen meine Klassen oft, und was frage ich bewusst nicht ab?
- Was davon soll Regel werden, und was möchte ich künftig anders?

Vergleiche meine Tests danach mit dem **amtlichen Material** (Internetsuche): Materialien im Serviceteil des LehrplanPLUS, Fachseite des ISB (isb.bayern.de/schularten/realschule/faecher/), Jahrgangsstufentests, Grundwissentests und Abschlussprüfungen (isb.bayern.de/schularten/realschule/leistungserhebungen/). Zeig mir mit Link, welche Aufgabentypen und Kompetenzen bei mir selten vorkommen, und schlag je Lernbereich zwei bis drei Ergänzungen vor. Findest du nichts, sag es offen. Diese Typen kommen als **Aufgabentypsammlung** je Jahrgangsstufe und Lernbereich in den Skill (Zahlen und Kontexte werden bei jedem Test neu gesetzt).

### Runde 4 – Punkte und Notenschlüssel
1. Gibt es je Art eine **feste Arbeitszeit und Zielpunktzahl** (z. B. Ex 20 min / 15 P, LT 30 min / 30 P, SA 45 min / 30–36 P)?
2. Welcher **Notenschlüssel**?
   - **linear** (sechs gleich breite Stufen; Gesamtpunktzahl dann durch 3, besser durch 6 teilbar, damit die Grenzen auf halbe Punkte aufgehen),
   - **40-%-Schlüssel** (Note 4 ab 40 %, darüber gleich breite Stufen: 3 ab 55 %, 2 ab 70 %, 1 ab 85 %; Note 5 ab 20 %),
   - **eigene Grenzen** (in Prozent oder Punkten),
   - ggf. je Jahrgangsstufe unterschiedlich (z. B. 5–7: 40 %, 8–10: linear).
   Grenzen auf den nächsten halben Punkt runden. Der Schlüssel steht **nur in der Lehrerfassung**, nie auf dem Schülerblatt.
3. Halbe Punkte erlaubt? Punkte nur je Aufgabe auf dem Blatt (Standard) oder auch je Teilaufgabe?

### Runde 5 – Weitere Wünsche (Standard vorschlagen, ich bestätige oder ändere)
- **Hinweistext** unter dem Kopf (Standard: „Achte auf saubere Arbeitsweise und deutliche Schrift. Tintenkiller und Tipp-Ex sind nicht erlaubt. Der Rechenweg muss nachvollziehbar sein.“ ab Jgst. 8 ggf. „Runde, wenn nicht anders angegeben, auf zwei Nachkommastellen.“).
- **Schrift** (Standard Calibri 11 pt, Jgst. 5/6 12 pt), Aufgabenkopf „1. Aufgabe:“ fett unterstrichen, Titel daneben, Punkte „/4P“ rechtsbündig; Fußzeile „Kurztitel · Seite x von y“.
- **Hilfsmittel** je Klasse (Taschenrechner, Formelsammlung, Wörterbuch, Teil A ohne Taschenrechner?).
- **Jgst. 5/6:** am Ende Notizfeld, „Viel Erfolg!“ und ein kleines Ausmalbild (geometrische Strichzeichnung)?
- Gibt es Abschlussprüfungs-Bezug (z. B. Klasse 10: Aufgaben im Stil der Abschlussprüfung)?
- **Ablage und Dateinamen** (Standard: „<n>. SA - <Thema>.docx“ und „<n>. SA - <Thema> Lösung.docx“).

## Regeln, die in den Skill gehören (als Standard; im Interview anpassbar)

**Aufgaben**
- **Amtliches Material ist Pflicht:** Vor jedem Test im LehrplanPLUS und beim ISB nach Kompetenzerwartungen, Aufgabentypen, Operatoren und Niveau sehen und die Funde in höchstens fünf Zeilen mit Link nennen. Formate und Ideen übernehmen, nie eine Aufgabe wörtlich. Ohne Fund oder ohne Internetsuche offen sagen, nichts erfinden.
- **Nur gewohnte Aufgabentypen:** Bei jedem Test fragen, welche Typen im Unterricht dran waren. Höchstens ein neuer Typ je Test, und der wird mir genannt.
- Jede (Teil-)Aufgabe beginnt mit einem **Operator** aus der ISB-Liste, passend zum AFB. Keine Fragen ohne Operator („Hat Lena recht? Begründe.“). Nach einem Kontext steht der **Arbeitsauftrag in einer eigenen, letzten Zeile**. „Gib an“ verlangt nur das Ergebnis und bringt wenig Punkte; „Berechne/Bestimme/Begründe“ verlangen einen Weg.
- **Vor dem ersten Aufgabentext ein Kompetenzplan** als Tabelle: Aufgabe | Inhalt (Kompetenzerwartung) | Format | Kompetenzbereich | AFB | Punkte. Prüfen:
  - keine Kompetenz zweimal auf dieselbe Art (gleicher Inhalt nur in anderem Format oder anderer Richtung),
  - vielseitige Formate: mindestens eine Begründungsaufgabe; in SA/LT auch „Fehler finden und verbessern“, eine Darstellungsaufgabe (Skizze, Diagramm, Tabelle) und eine Alltags-/Sachaufgabe,
  - **Ankreuzaufgaben mit mindestens 3 Möglichkeiten**, keine 50:50-Fragen; Ablenker aus typischen Schülerfehlern,
  - **Definitionen nicht als reine Abfrage**, sondern mit Wortspeicher, als Lückentext oder als Fehlertext,
  - **Mischung:** einige leichte Grundwissensaufgaben, mit denen man sicher auf eine 5 kommt, plus Transfer-/Denkaufgaben (AFB III), ohne die keine 1 möglich ist (Richtwert AFB I ca. 40 %, II ca. 40 %, III ca. 20 %; Ex mehr AFB I),
  - eine lange Kontextaufgabe nicht überladen; daneben steht immer eine unabhängige Aufgabe mit anderer Fähigkeit.
- **Keine Teilergebnisse angeben** (sonst nicht mehr bepunktbar). Folgeaufgaben bekommen stattdessen ein **Alternativergebnis** in grauer Schrift („Falls du … nicht berechnen konntest, rechne mit … weiter.“), das vom echten Ergebnis abweicht.
- Jede Lösung mit **Python nachrechnen**; Zahlen so wählen, dass glatte bzw. gut rundbare Ergebnisse entstehen.
- **Nachholarbeit:** gleiche Aufgabentypen, Punkte, Teilpunkte und Schlüssel, nur neue Zahlen bzw. Kontexte.

**Layout (Word)**
- A4, Ränder links 2,0 / rechts 1,5 / oben 1,1 / unten 1,2 cm → Satzspiegel 17,5 cm = genau 35 Kästchen.
- Jede Aufgabe ist **eine unsichtbare Tabelle** (Spalten: Marke 2,4 cm | Inhalt 13,2 cm | Punkte 1,9 cm), damit man eine Aufgabe als Ganzes verschieben oder löschen kann. Aufgabenkopf und Text bleiben beim Seitenumbruch zusammen.
- **Kästchen exakt 0,5 × 0,5 cm**: Tabellenraster mit festen Spaltenbreiten 283/284 Twips und Zeilenhöhe „genau“ 283 Twips, Rahmen grau gestrichelt ¼ pt. Faustregel: eine Zeile pro Rechenschritt plus 2.
- Formeln als echte Word-Formeln (OMML), Dezimalkomma, Einheiten aufrecht.
- **PowerPoint:** Folie 21 × 29,7 cm, jede Aufgabe als eigene Gruppe, Kästchen ebenfalls exakt 0,5 cm, echte PowerPoint-Formeln.

**Kopf „Variante 1 – Gößmann“ (genau so nachbauen, Vorbild ist Variante C im Baukasten bzw. die Beispieldatei)**
- Tabelle über die volle Breite, Spalten 3,8 cm (Logo) | 10,2 cm (Titel/Felder) | 3,5 cm (Bewertung). **Keine senkrechten Linien.**
- Oberste Linie und unterste Linie schwarz, kräftig (1,5 pt); Trennlinien dazwischen hellgrau (`A6A6A6`, ½ pt).
- Zeile 1: Logo (grau, ca. 3,3 cm breit) | Titel „<n>. Schulaufgabe im Fach <Fach>“ fett 14 pt, darunter das Thema in 10 pt grau | rechts hellgrau hinterlegte Zelle (`F2F2F2`) mit „Note:“.
- Zeile 2: „Name:“ über Logo- und Titelspalte | rechts (grau hinterlegt, über zwei Zeilen verbunden) „Punkte:“ und darunter rechtsbündig „_____ / 30 P“.
- Zeile 3: „Klasse: ______    Datum: …    Arbeitszeit: **45 min**    Hilfsmittel: …“ (Arbeitszeit ist Pflicht).
- Zeile 4 über die volle Breite: „☐ Zeitzuschlag gewährt (LRS/NTA)  ☐ nicht genutzt“ · „Unterschrift Erziehungsberechtigte(r): ____________“ · rechts „LK: <Kürzel>“ (7 pt). Keine Schülerunterschrift.
- Beschriftungen 8 pt grau (`595959`), Werte 10 pt schwarz. Darunter der Hinweistext zentriert, 8 pt dunkelgrau.
- Die Beschriftungen „Name:“, „Punkte:“ (mit „_____ / n P“ im selben Absatz) und „Note:“ fest beibehalten, weil das Lösungsskript sie findet.

**Lösungsdatei in Handschrift (zu jedem Test eine eigene Datei)**
- Die Lösung ist **die Schülerfassung selbst**, ausgefüllt wie von einer sehr guten Schülerin: Schrift **„Ink Free“** (bei Windows dabei), **Blau `2349B8`**, 16 pt, auch die Formeln in Ink Free (nicht kursiv). Die Zeilen liegen in unsichtbaren Textfeldern genau auf dem Kästchenraster, Zeilenabstand 1 cm (= 2 Kästchen).
- **Roter Haken** (`D60000`) direkt hinter dem Schritt, der den Punkt bringt = 1 Punkt; **Haken mit Querstrich** = ½ Punkt. Die Haken als kleine Bilder (PNG mit transparentem Hintergrund) erzeugen.
- **Hinweis am Haken nur, wenn nötig:** rot, tiefgestellt, 1–2 Wörter, z. B. ✓<sub>Ansatz</sub>, ✓<sub>Einheit</sub>, ✓<sub>Antwortsatz</sub>, ✓<sub>geg./ges.</sub> – vor allem wenn eine Zeile mehrere Punkte trägt oder ein Punkt für etwas anderes als das Ergebnis vergeben wird. Nicht an jeden Haken.
- Im Aufgabenkopf die erreichten Punkte rot vor „/3P“ (z. B. „3 /3P“). Im Kopf: Name „Musterlösung“ (blau), Gesamtpunkte rot unterstrichen, Note rot „1“.
- Ankreuzen: blaues Kreuz ins Kästchen. Zeichnungen und Graphen: blaue Linien (1,5–2 pt) über die vorhandene Grafik.
- Keine Erklärungen an die Lehrkraft im Blatt – Hinweise nur als Index am Haken.
- **Pflichtprüfung:** Die Haken einer Aufgabe ergeben genau ihre Punktzahl, alle zusammen die Gesamtpunkte. Das Skript bricht sonst ab.
- Hinten an die Lösungsdatei kommt ein **Lehrerteil**: Notenschlüssel, Kompetenzplan mit AFB-Verteilung und Erwartungshorizont mit Teilpunkten.

## Den Skill bauen

Wenn das Interview fertig ist:
1. Zeig mir den geplanten Aufbau des Skills und lass ihn mich bestätigen (mit Baukasten: nur, was du daran änderst):
   - `SKILL.md` mit dem Ablauf (siehe unten), knapp und als Anweisung an dich formuliert,
   - `references/vorgaben.md` (Rahmen je Art, Kopf, Schlüssel, Layout, Inhaltsregeln),
   - `references/kompetenzen.md` und `references/operatoren.md` (aus dem LehrplanPLUS für meine Jahrgangsstufen),
   - `references/aufgabentypen.md` (aus meinen alten Tests und dem Lehrplan, je Jahrgangsstufe und Lernbereich),
   - `scripts/` mit einem Bau-Skript für den Test (python-docx bzw. python-pptx; Kopf, Kästchen, Aufgabentabellen, Notenschlüssel und Punktprüfung fest eingebaut) und einem Skript für die Handschrift-Lösung,
   - `assets/` mit Logo, Haken-Bildern und ggf. Ausmalbildern.
2. Bau die Skripte und **teste sie mit einer kurzen Probe-Ex** aus einem meiner Lernbereiche. Render alle Seiten als Bild, sieh sie dir selbst an (Kästchenmaß, Umbrüche, nichts überlappt) und zeig sie mir. Wir ändern, bis es passt.
3. Gib mir den fertigen Skill als **ZIP-Datei** zum Herunterladen: Ordner mit `SKILL.md` als oberste Ebene und **allen** Skripten, Vorlagen, Schriften und Bildern, Beschreibung höchstens 200 Zeichen. Nicht als Speichern-Knopf im Chat – der übernimmt nur den Text der `SKILL.md`, die übrigen Dateien gingen verloren. Sag mir dann genau, was ich tun muss: ZIP herunterladen (nicht entpacken), in Claude links in der Seitenleiste **Plugins** öffnen, **Hinzufügen → Plugin hochladen** wählen, die ZIP ins Feld ziehen und **Hochladen** antippen. Habe ich schon eine ältere Fassung dieses Skills, entferne ich sie vorher (in der Plugin-Liste beim Skill auf „…“). Ändern sich die Bezeichnungen, beschreib, wonach ich auf dem Bildschirm suchen muss.

**Ablauf, den der fertige Skill bei jedem neuen Leistungsnachweis befolgt:**
1. **Rahmen klären:** Art (Ex, LT/Kurzarbeit, SA oder Nachholarbeit; immer fragen, wenn sie nicht genannt ist), Klasse/Zweig, Stoff, Termin; Rahmenwerte aus den Vorgaben übernehmen und mit §§ 18 und 19 RSO abgleichen. Dazu fragen, welche Aufgabentypen im Unterricht dran waren und was besonders wichtig war. Alles in **einer** Nachricht, höchstens 4 Fragen, nur was nicht schon feststeht.
2. **Amtliches Material prüfen** (LehrplanPLUS, ISB), dann **Kompetenzplan** (Tabelle, siehe oben) zeigen und gegen die Vielfaltsregeln prüfen.
3. **Aufgaben und Lösung** formulieren, mit Python nachrechnen.
4. **Bauen** mit dem Skript (Kopf, Hinweis, Layout nie von Hand ändern).
5. **Vorschau** aller Seiten als Bild ansehen: keine Umbrüche zwischen Aufgabenkopf und Text, genug Kästchen, nichts überlappt.
6. **Unabhängig prüfen:** Ein frischer Agent (wenn verfügbar, sonst ein eigener zweiter Durchgang ohne Blick auf die Lösung) löst alle Aufgaben nur mit dem Schülerblatt, schätzt die Bearbeitungszeit und meldet Unklarheiten; danach Abgleich mit der Musterlösung, Punkten und Schlüssel.
7. **Lösungsdatei in Handschrift** mit Lehrerteil erstellen.
8. **Ablage** mit festen Dateinamen; kurze Schlussnachricht: was entstanden ist, Punkte · Arbeitszeit · Notenschlüssel in einer Zeile, Kompetenz-/AFB-Verteilung, Befunde der Prüfung, Hinweis „einmal in Word bzw. PowerPoint öffnen“ (Ink Free und Formeln sieht man nur dort richtig).

**Datenschutz:** Keine Schülernamen oder Noten einzelner Schüler in den Skill übernehmen. Alte Tests nur als Vorlage für Stil und Aufgabentypen nutzen.

Fang jetzt an: Sieh dir den Baukasten (bzw. die Beispieldateien) an, dann Runde 1.
