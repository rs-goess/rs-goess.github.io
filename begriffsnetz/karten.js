/* Karten für das Begriffsnetz. Mathe und Physik ergänzen hier, netz.js bleibt unberührt.

   kennung: {
     klasse:    'm5' | 'm6' | 'm10' | 'p7' | 'p8' | 'p9' | 'p10' (mehrere mit Leerzeichen),
     titel, frage,                     kurzer Name und Rätselfrage über dem Netz
     typ:       'netz' | 'wirkung'     wirkung = Pfeile dürfen + oder − tragen, Wirkung lässt sich testen
     bedingung: 'gilt bei …'           steht fest unter der Frage (freiwillig)
     ab:        'JJJJ-MM-TT'           ab diesem Tag in der Liste der Klasse; ohne Datum nur mit ?lehrer=1
     start:     'id'                   dieser Begriff liegt am Anfang im Feld
     begriffe:  { id: 'Text' }         Formeln zwischen $…$
     verben:    ['…']                  Vorschläge für die Pfeile
     muster:    [[von, nach, 'Verb', '+' | '-' | '']]
     lage:      { id: [Spalte, Zeile] } Anordnung der Musterlösung
     deutung:   'Was man daran sieht'  erscheint am Ende der Musterlösung
   } */
window.KARTEN = {

  'zaun': {
    klasse: 'm10', titel: 'Zaun und Fläche', typ: 'wirkung', ab: '2027-01-25',
    frage: 'Wird die Fläche immer größer, wenn das Rechteck länger wird?',
    bedingung: '20 m Zaun, der Umfang bleibt also gleich.',
    start: 'l',
    begriffe: { l: 'Länge $x$', b: 'Breite', a: 'Flächeninhalt' },
    verben: ['vergrößert', 'verkleinert'],
    muster: [['l', 'b', 'verkleinert', '-'], ['l', 'a', 'vergrößert', '+'], ['b', 'a', 'vergrößert', '+']],
    lage: { l: [0, 0], b: [1.3, 1], a: [0, 2] },
    deutung: 'Die Länge zieht die Fläche nach oben, die kürzere Breite zieht sie nach unten. Wer gewinnt, hängt von $x$ ab: $A(x) = x \\cdot (10 - x)$ wächst bis $x = 5$ und fällt danach. Deshalb gibt es ein Maximum, hier 25 m².'
  },

  'diskriminante': {
    klasse: 'm10', titel: 'Parabel und Gerade', typ: 'netz', ab: '2027-02-01',
    frage: 'Was hat die Diskriminante mit der Tangente zu tun?',
    start: 'd',
    begriffe: { d: 'Diskriminante $D$', gs: 'Gleichsetzen', gl: 'quadratische Gleichung', lf: 'Lösungsformel', al: 'Anzahl der Lösungen', sp: 'Anzahl gemeinsamer Punkte', se: 'Sekante', ta: 'Tangente', pa: 'Passante' },
    verben: ['führt zu', 'löst man mit', 'enthält', 'entscheidet über', 'ist gleich der', 'bei zwei:', 'bei einem:', 'bei keinem:'],
    muster: [['gs', 'gl', 'führt zu'], ['gl', 'lf', 'löst man mit'], ['lf', 'd', 'enthält'], ['d', 'al', 'entscheidet über'], ['al', 'sp', 'ist gleich der'],
      ['sp', 'se', 'bei zwei:'], ['sp', 'ta', 'bei einem:'], ['sp', 'pa', 'bei keinem:']],
    lage: { gs: [0, 0], gl: [0, 1], lf: [0, 2], d: [1.7, 2], al: [1.7, 1], sp: [1.7, 0], se: [3.1, 0], ta: [3.1, 1], pa: [3.1, 2] },
    deutung: 'Ist $D = 0$, dann hat die Gleichung genau eine Lösung. Gerade und Parabel haben also genau einen gemeinsamen Punkt, und die Gerade ist eine Tangente.'
  },

  'vierecke': {
    klasse: 'm6', titel: 'Familie der Vierecke', typ: 'netz', ab: '2027-02-05',
    frage: 'Was hat das Quadrat mit dem Drachenviereck zu tun?',
    start: 'q',
    begriffe: { q: 'Quadrat', ra: 'Raute', re: 'Rechteck', dr: 'Drachenviereck', tr: 'gleichschenkliges Trapez', ec: 'Achse durch zwei Ecken', mi: 'Achse durch keine Ecke' },
    verben: ['ist eine besondere', 'ist ein besonderes', 'hat mindestens eine'],
    muster: [['q', 'ra', 'ist eine besondere'], ['q', 're', 'ist ein besonderes'], ['ra', 'dr', 'ist ein besonderes'], ['re', 'tr', 'ist ein besonderes'],
      ['dr', 'ec', 'hat mindestens eine'], ['tr', 'mi', 'hat mindestens eine']],
    lage: { q: [1, 0], ra: [0, 1], re: [2, 1], dr: [0, 2], tr: [2, 2], ec: [0, 3], mi: [2, 3] },
    deutung: 'Jedes Quadrat ist eine Raute, und jede Raute ist ein Drachenviereck. Also ist das Quadrat auch ein besonderes Drachenviereck. Umgekehrt stimmt das nicht.'
  },

  'minus': {
    klasse: 'm5', titel: 'Minus und Gegenzahl', typ: 'netz', ab: '2027-02-15',
    frage: 'Was hat Subtrahieren mit der Gegenzahl zu tun?',
    start: 's',
    begriffe: { s: 'Subtrahieren', a: 'Addieren', g: 'Gegenzahl', v: 'Vorzeichen', b: 'Betrag', n: 'Abstand zur 0' },
    verben: ['wird zum', 'hat', 'hat den gleichen', 'hat das andere', 'ist der', 'mit der'],
    muster: [['s', 'a', 'wird zum'], ['a', 'g', 'mit der'], ['g', 'v', 'hat das andere'], ['g', 'b', 'hat den gleichen'], ['b', 'n', 'ist der']],
    lage: { s: [0, 0], a: [0, 1], g: [1.2, 1], v: [2.4, 0], b: [2.4, 2], n: [1.2, 2] },
    deutung: 'Lies den Weg vor: Subtrahieren wird zum Addieren mit der Gegenzahl. Beispiel: $3 - (-5) = 3 + 5 = 8$.'
  },

  'dreiviertel': {
    klasse: 'm6', titel: 'Bruch, Dezimalzahl, Prozent', typ: 'netz',
    frage: 'Was hat $\\frac{3}{4}$ mit 75 % zu tun?',
    start: 'b',
    begriffe: { b: '$\\frac{3}{4}$', h: '$\\frac{75}{100}$', d: '0,75', p: '75 %', t: '3 : 4' },
    verben: ['erweitert mit 25:', 'bedeutet', 'ergibt', 'schreibt man als'],
    muster: [['b', 'h', 'erweitert mit 25:'], ['h', 'p', 'schreibt man als'], ['h', 'd', 'schreibt man als'], ['b', 't', 'bedeutet'], ['t', 'd', 'ergibt'], ['d', 'p', 'schreibt man als']],
    lage: { b: [0, 0], h: [1.4, 0], t: [0, 1.4], d: [1.4, 1.4], p: [2.8, 0.7] },
    deutung: 'Alle fünf stehen für dieselbe Zahl. Zum Umwandeln gibt es zwei Wege: auf Hundertstel erweitern oder dividieren.'
  },

  'kegel': {
    klasse: 'm10', titel: 'Kegel mit fester Mantellinie', typ: 'wirkung',
    frage: 'Wird der Kegel immer größer, wenn der Radius wächst?',
    bedingung: 'Die Mantellinie $s$ bleibt gleich lang.',
    start: 'r',
    begriffe: { r: 'Radius $r$', h: 'Höhe $h$', g: 'Grundfläche $G$', v: 'Volumen $V$' },
    verben: ['vergrößert', 'verkleinert'],
    muster: [['r', 'g', 'vergrößert', '+'], ['r', 'h', 'verkleinert', '-'], ['g', 'v', 'vergrößert', '+'], ['h', 'v', 'vergrößert', '+']],
    lage: { r: [1, 0], g: [0, 1], h: [2, 1], v: [1, 2] },
    deutung: 'Die Grundfläche wächst, aber die Höhe schrumpft: $r^2 + h^2 = s^2$. Beides wirkt gegeneinander auf $V = \\frac{1}{3} \\cdot G \\cdot h$, deshalb gibt es einen Radius mit dem größten Volumen.'
  },

  /* ---------- Physik (Inhalte aus dem Physik-Projekt, 2.1.2027) ---------- */
  'dichte': {
    klasse: 'p7 p8', titel: 'Cola-Dosen und Dichte', typ: 'wirkung',
    frage: 'Was hat Zucker mit dem Untergehen zu tun?',
    bedingung: 'Es ändert sich immer nur eine Größe, alles andere bleibt gleich.',
    start: 'z',
    begriffe: { z: 'Zuckermenge', g: 'Gasraum in der Dose', m: 'Masse der Dose', v: 'Volumen der Dose', d: 'Dichte der Dose', s: 'Schwimmen oder Sinken' },
    verben: ['erhöht', 'verringert', 'entscheidet über'],
    muster: [['z', 'm', 'erhöht', '+'], ['g', 'm', 'verringert', '-'], ['m', 'd', 'erhöht', '+'], ['v', 'd', 'verringert', '-'], ['d', 's', 'entscheidet über', '']],
    lage: { z: [0, 0], g: [1.2, 0], m: [0.6, 1], v: [1.9, 1], d: [1.2, 2], s: [1.2, 3] },
    deutung: 'Mehr Zucker heißt mehr Masse bei gleichem Volumen, also größere Dichte. Ob die Dose sinkt, zeigt erst der Vergleich mit der Dichte von Wasser.'
  },

  'verdunsten': {
    klasse: 'p9', titel: 'Verdunsten kühlt', typ: 'wirkung',
    frage: 'Was hat der Ventilator mit dem Schwitzen zu tun?',
    bedingung: 'Es ändert sich immer nur eine Größe, alles andere bleibt gleich.',
    start: 'l',
    begriffe: { l: 'Luftbewegung', o: 'Oberfläche', f: 'Luftfeuchtigkeit', v: 'Verdunstung', w: 'entzogene Wärme', t: 'Temperatur des Wassers' },
    verben: ['fördert', 'hemmt', 'erhöht', 'senkt'],
    muster: [['l', 'v', 'fördert', '+'], ['o', 'v', 'fördert', '+'], ['f', 'v', 'hemmt', '-'], ['v', 'w', 'erhöht', '+'], ['w', 't', 'senkt', '-'], ['t', 'v', 'fördert', '+']],
    lage: { l: [0, 0], o: [1.2, 0], f: [2.4, 0], v: [1.2, 1], w: [0.3, 2.1], t: [2.1, 2.1] },
    deutung: 'Der Ventilator verstärkt die Verdunstung, und die entzieht Wärme. Kühleres Wasser verdunstet wieder langsamer: Der Kreis bremst sich selbst.'
  },

  'hochspannung': {
    klasse: 'p10', titel: 'Strom über weite Wege', typ: 'wirkung',
    frage: 'Was hat Hochspannung mit einer kühlen Leitung zu tun?',
    bedingung: 'Die übertragene Leistung bleibt gleich.',
    start: 'u',
    begriffe: { u: 'Spannung', i: 'Stromstärke', r: 'Widerstand der Leitung', w: 'Wärme in der Leitung', e: 'nutzbare Energie am Ziel' },
    verben: ['erhöht', 'verringert'],
    muster: [['u', 'i', 'verringert', '-'], ['i', 'w', 'erhöht', '+'], ['r', 'w', 'erhöht', '+'], ['w', 'e', 'verringert', '-']],
    lage: { u: [0, 0], i: [0, 1], r: [1.5, 1], w: [0.75, 2], e: [0.75, 3] },
    deutung: 'Höhere Spannung, kleinere Stromstärke, weniger Wärme in der Leitung: Am Ziel kommt mehr Energie an.'
  }
};
