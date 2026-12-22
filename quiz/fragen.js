/* Fragen für das Live-Quiz. Neues Quiz: weiteren Eintrag anlegen, es erscheint automatisch auf leiten.html.
   art 'wahl':      a = Antworten (2–4), r = Nummer der richtigen (0 = erste)
   art 'schaetzen': wert, einheit, spanne = so weit daneben gibt es 0 Punkte
                    log: true → Abstand zählt als Faktor (spanne 1 = zehnmal zu groß oder zu klein), für sehr große Bereiche
   zeit = Sekunden zum Antworten, info = Erklärung nach der Auflösung. {kJ|kg} ergibt einen Bruch, W_s einen Index. */
window.QUIZZE = {
  'p9-waerme': {
    klasse: 'Physik 9b', titel: 'Weihnachtsquiz Wärmelehre', text: 'Mischen, Schmelzen, Sieden',
    fragen: [
      { art: 'wahl', zeit: 20, f: 'Du mischst 200 g Wasser (20 °C) mit 200 g Wasser (80 °C). Wie warm wird die Mischung?',
        a: ['40 °C', '50 °C', '60 °C', '100 °C'], r: 1,
        info: 'Gleiche Massen vom gleichen Stoff: Die Mischungstemperatur liegt genau in der Mitte.' },
      { art: 'wahl', zeit: 25, f: 'Du gießt kalte Milch in heißen Kakao. Was passiert?',
        a: ['Kälte fließt von der Milch in den Kakao.', 'Wärme fließt von der Milch in den Kakao.', 'Wärme fließt vom Kakao in die Milch.', 'Es fließt gar keine Wärme.'], r: 2,
        info: 'Wärme geht immer vom wärmeren zum kälteren Körper, bis beide gleich warm sind.' },
      { art: 'schaetzen', zeit: 30, f: 'Schokolade schmilzt im Mund. Bei welcher Temperatur schmilzt sie ungefähr?',
        wert: 34, einheit: '°C', spanne: 30,
        info: 'Kakaobutter schmilzt bei etwa 34 °C, also knapp unter der Körpertemperatur.' },
      { art: 'wahl', zeit: 20, f: 'Ein Schneemann steht in der Sonne und schmilzt. Was macht die Temperatur des schmelzenden Schnees?',
        a: ['Sie steigt langsam.', 'Sie steigt schnell.', 'Sie sinkt.', 'Sie bleibt bei 0 °C.'], r: 3,
        info: 'Die Wärme löst beim Schmelzen die Teilchen voneinander. Die Temperatur bleibt gleich.' },
      { art: 'wahl', zeit: 45, f: 'Wie viel Wärme brauchst du, um 2 kg Eis (0 °C) zu schmelzen? (w_s = 334 {kJ|kg})',
        a: ['668 kJ', '334 kJ', '167 kJ', '336 kJ'], r: 0,
        info: 'W_s = w_s · *m* = 334 {kJ|kg} · 2 kg = 668 kJ' },
      { art: 'schaetzen', zeit: 40, f: 'Du willst einen Schneemann (50 kg, 0 °C) mit einem Wasserkocher schmelzen (2 kW). Wie viele Minuten muss der Wasserkocher laufen?',
        wert: 139, einheit: 'min', spanne: 1, log: true,
        info: '334 {kJ|kg} · 50 kg = 16 700 kJ. Bei 2 kJ pro Sekunde sind das 8350 s, also rund 2 Stunden und 20 Minuten.' },
      { art: 'wahl', zeit: 25, f: 'Warum kühlt ein Eiswürfel (0 °C) deinen Punsch stärker als gleich viel Wasser mit 0 °C?',
        a: ['Eis ist kälter als 0 °C.', 'Eis schwimmt oben.', 'Eis nimmt zum Schmelzen zusätzlich Wärme auf.', 'Eis gibt Kälte ab.'], r: 2,
        info: 'Zuerst nimmt das Eis die Schmelzwärme auf, danach muss das Schmelzwasser auch noch warm werden.' },
      { art: 'wahl', zeit: 25, f: 'Die Nudeln kochen schon. Du drehst den Herd auf die höchste Stufe. Was passiert mit dem Wasser?',
        a: ['Es wird heißer als 100 °C.', 'Es bleibt gleich heiß und verdampft schneller.', 'Es hört auf zu sieden.', 'Es bleibt gleich heiß und verdampft langsamer.'], r: 1,
        info: 'Beim Sieden bleibt die Temperatur gleich. Mehr Wärme bedeutet nur, dass mehr Wasser verdampft.' },
      { art: 'schaetzen', zeit: 30, f: 'Du kochst Tee auf dem Mont Blanc (4800 m). Bei wie viel Grad siedet das Wasser dort?',
        wert: 84, einheit: '°C', spanne: 25,
        info: 'Oben ist der Luftdruck kleiner. Deshalb siedet das Wasser schon bei etwa 84 °C.' },
      { art: 'wahl', zeit: 25, f: 'Im Schnellkochtopf wird das Essen schneller gar. Warum?',
        a: ['Der Druck ist höher, das Wasser siedet erst bei etwa 120 °C.', 'Der Druck ist kleiner, das Wasser siedet schon bei 70 °C.', 'Das Wasser siedet darin gar nicht.', 'Der Topf ist aus besonderem Metall.'], r: 0,
        info: 'Je größer der Druck, desto höher die Siedetemperatur.' },
      { art: 'wahl', zeit: 25, f: 'Dampf (100 °C) verbrüht die Haut viel schlimmer als Wasser (100 °C). Warum?',
        a: ['Dampf ist heißer.', 'Dampf hat mehr Masse.', 'Dampf bleibt an der Haut kleben.', 'Dampf gibt beim Kondensieren zusätzlich viel Wärme ab.'], r: 3,
        info: 'Beim Kondensieren wird die ganze Verdampfungswärme wieder frei: 2257 kJ bei 1 kg Dampf.' },
      { art: 'wahl', zeit: 30, f: 'Was braucht mehr Wärme: 1 kg Eis (0 °C) schmelzen oder 1 kg Wasser (100 °C) verdampfen?',
        a: ['Beides gleich viel', 'Schmelzen, fast 7-mal so viel', 'Verdampfen, fast 7-mal so viel', 'Verdampfen, doppelt so viel'], r: 2,
        info: 'Verdampfen: 2257 kJ. Schmelzen: 334 kJ. Das ist fast das 7-Fache.' },
      { art: 'schaetzen', zeit: 30, f: 'Wie heiß ist eine Kerzenflamme an ihrer heißesten Stelle?',
        wert: 1400, einheit: '°C', spanne: 1200,
        info: 'Am Rand der Flamme sind es bis zu etwa 1400 °C.' },
      { art: 'schaetzen', zeit: 30, f: '1 Liter Wasser verdampft vollständig (bei 100 °C). Wie viele Liter Wasserdampf entstehen?',
        wert: 1600, einheit: 'l', spanne: 1.5, log: true,
        info: 'Etwa 1600 Liter! Im Gas sind die Teilchen viel weiter voneinander entfernt.' }
    ]
  }
};
