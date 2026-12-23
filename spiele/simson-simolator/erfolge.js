// Erfolge. wann(r) wird im Rennen (r = laufendes Rennen) und in der Garage (r = null) geprüft.
// geld oder ding = Belohnung. geheim = Name und Aufgabe bleiben verborgen, zu sehen ist nur der Tipp.
const Z = () => Stand.zaehler;
const ERFOLGE = {
  ziel: { name: 'Erste Zielfahne', text: 'Gewinne ein Rennen', geld: 50, wann: () => summe(Stand.siege) > 0 },
  salto: { name: 'Kopfüber', text: 'Lande einen Salto', geld: 50, wann: r => r?.saltos > 0 },
  salto3: { name: 'Waschmaschine', text: '3 Saltos in einem Rennen', geld: 150, wann: r => r?.saltos >= 3 },
  flug: { name: 'Flugschein', text: 'Bleib 1,4 Sekunden in der Luft', geld: 120, wann: r => r?.werte.flug >= 1.4 },
  tempo: { name: 'Geblitzt', text: 'Fahr 110 km/h', geld: 100, wann: r => r?.werte.tempo >= 110 },
  einrad: { name: 'Einradfahrer', text: 'Fahr 2 Sekunden nur auf dem Hinterrad', geld: 120, wann: r => r?.werte.einrad >= 2 },
  original: { name: 'Alles original', text: 'Besteh 3 Polizeikontrollen', geld: 80, wann: () => Z().kontrollen >= 3 },
  flucht: { name: 'Rücklicht', text: 'Häng die Polizei 5 mal ab', geld: 100, wann: () => Z().abgehaengt >= 5 },
  spezi: { name: 'Spezi-Kenner', text: 'Sammle 100 Flaschen', geld: 150, wann: () => Z().flaschen >= 100 },
  voll: { name: 'Schrauber', text: 'Tune ein Moped komplett', geld: 100, wann: () => Object.values(Stand.mopeds).some(t => summe(t) >= 9) },
  meister: { name: 'Landesmeister', text: 'Gewinne auf allen drei Strecken', geld: 200, wann: () => Object.values(Stand.siege).every(n => n > 0) },
  sammler: { name: 'Volle Garage', text: 'Besitz alle drei Mopeds', geld: 200, wann: () => Object.keys(MOPEDS).every(k => Stand.mopeds[k]) },
  stile: { name: 'Modenschau', text: 'Fahr je ein Rennen in allen 5 Stilen', geld: 100, wann: () => Object.keys(STILE).every(k => Stand.stile[k]) },
  tour1: { name: 'Landpartie', text: '1000 m auf der Endlostour', geld: 80, wann: r => r?.endlos && r.meter >= 1000 },
  tour3: { name: 'Fernfahrer', text: '3000 m auf der Endlostour', geld: 250, wann: r => r?.endlos && r.meter >= 3000 },
  tankwart: { name: 'Tankwart', text: 'Hol 25 Kanister', geld: 120, wann: () => Z().kanister >= 25 },
  gold: { name: 'Goldlack', text: 'Schaff alle anderen offenen Erfolge', ding: 'gold', wann: () => Object.entries(ERFOLGE).every(([k, e]) => e.geheim || k === 'gold' || Stand.erfolge[k]) },
  // Geheime
  falsch: { geheim: 1, name: 'Falsche Richtung', text: 'Bis ans Ende der Welt zurückgefahren', tipp: 'Wo geht es eigentlich nach links hin?', ding: 'zwerg', wann: r => r?.werte.rueckwaerts },
  kuckuck: { geheim: 1, name: 'Kuckuck!', text: 'Das Tuning 8 mal in einem Rennen versteckt', tipp: 'Decke drauf, Decke runter, Decke drauf ...', geld: 70, wann: r => r?.werte.decken >= 8 },
  picknick: { geheim: 1, name: 'Picknick', text: 'Mitten im Rennen 12 Sekunden Pause gemacht', tipp: 'Wozu die Eile? Schöne Aussicht hier.', geld: 70, wann: r => r?.werte.steht >= 12 },
  topf: { geheim: 1, name: 'Dickschädel', text: '10 mal überschlagen', tipp: 'Aua. Aua. Aua. Aua ...', ding: 'topf', wann: () => Z().stuerze >= 10 },
  blume: { geheim: 1, name: 'Unschuldslamm', text: 'Mit verstecktem Tuning gewonnen', tipp: 'Gewinnen kann man auch ganz brav.', ding: 'blume', wann: r => r?.status === 'sieg' && r.getarnt },
  pleite: { geheim: 1, name: 'Nackten in die Tasche gefasst', text: 'Mit 0 € von der Polizei erwischt', tipp: 'Was will die Polizei kassieren, wenn nichts da ist?', geld: 40, wann: r => r?.status === 'polizei' && r.warPleite },
  schnell: { geheim: 1, name: 'Rekordverdächtig', text: 'In den ersten 10 Sekunden überschlagen', tipp: 'Das war kurz.', geld: 30, wann: r => r?.status === 'ueberschlag' && r.zeit < 10 },
  tropfen: { geheim: 1, name: 'Auf dem letzten Tropfen', text: 'Ohne Ausdauer ins Ziel gerollt', tipp: 'Durst! Aber das Ziel ist doch gleich da vorn.', geld: 120, wann: r => (r?.status === 'sieg' || r?.status === 'zweiter') && r.ausdauer <= 0 },
  reserve: { geheim: 1, name: 'Auf Reserve', text: 'Mit fast leerem Tank einen Kanister erwischt', tipp: 'Tanken? Das reicht schon noch.', geld: 100, wann: r => r?.werte.reserve },
  flummi: { geheim: 1, name: 'Flummi', text: '30 mal auf einer Tour gesprungen', tipp: 'Boing. Boing. Boing. Boing ...', geld: 70, wann: r => r?.werte.huepfer >= 30 },
  schleuder: { geheim: 1, name: 'Zu viel des Guten', text: '6 Saltos in einem Rennen', tipp: 'Nach drei Saltos ist noch lange nicht Schluss.', geld: 200, wann: r => r?.saltos >= 6 }
};
const summe = o => Object.values(o).reduce((a, b) => a + b, 0);
// Prüft alle offenen Erfolge, schreibt Belohnungen gut und liefert die neu geschafften
function erfolgePruefen(r = null) {
  const neu = [];
  for (const k in ERFOLGE) {
    const e = ERFOLGE[k];
    if (Stand.erfolge[k] || !e.wann(r)) continue;
    Stand.erfolge[k] = 1; Stand.geld += e.geld ?? 0;
    if (e.ding && !Stand.besitz.includes(e.ding)) Stand.besitz.push(e.ding);
    neu.push({ ...e, lohn: lohnText(e) });
  }
  if (neu.length) sichern();
  return neu;
}
const lohnText = e => e.ding ? ZUBEHOER[e.ding].name : `${e.geld} €`;
