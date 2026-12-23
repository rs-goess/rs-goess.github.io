// Kapitel 2: Nach der Krone geht es weiter. Vier Orte nebeneinander, jeder ist 960 Spielpunkte breit.
// Idee aus dem Feedback der Schüler: mehr Maschinen, Füllspritze, Garten mit Samen und Obst.
const ORTE = {
  markt:  { x: -960, name: 'Markt', bild: 'kunde1' },
  kueche: { x: 0, name: 'Küche', bild: 'knoedel' },
  garten: { x: 960, name: 'Garten', bild: 'erdbeere' },
  schloss: { x: 1920, name: 'Schloss', bild: 'schloss-knoedel' }
};
const OBST = {
  erdbeere:  { name: 'Erdbeere', wert: 4, zeit: 22, menge: 10 },
  zwetschge: { name: 'Zwetschge', wert: 7, zeit: 32, menge: 10, braucht: 'zwetschge' },
  marille:   { name: 'Marille', wert: 12, zeit: 45, menge: 10, braucht: 'marille' }
};
const OBSTARTEN = Object.keys(OBST);
const WERTE2 = {
  graben: .5, samenChance: .4, giessen: .5, giessHilft: 2.5, spritzen: .5, spritzeMenge: 10, rollschuhe: 1.7,
  maehTakt: 3, maehMenge: 25, maehGrenze: 60, fresserTakt: 3.5,
  kundeAlle: 4, kundeGeduld: 40, kundeZahlt: 2, kanone: 2
};
// Festmahle im Schlosshof. knoedel sind die ohne Füllung. wunsch: so viele Sonderwünsche rufen die Gäste danach noch.
const FESTE = [
  { braucht: { knoedel: 60 }, taler: 120 },
  { braucht: { knoedel: 120, erdbeere: 20 }, taler: 300, kanone: true },
  { braucht: { erdbeere: 40, zwetschge: 40 }, taler: 700, wunsch: 2 },
  { braucht: { knoedel: 250, zwetschge: 50 }, taler: 1000, wunsch: 3 },
  { braucht: { erdbeere: 70, zwetschge: 70 }, taler: 1400, wunsch: 3 },
  { braucht: { knoedel: 300, marille: 50 }, taler: 1800, wunsch: 4 },
  { braucht: { knoedel: 300, erdbeere: 70, zwetschge: 70, marille: 70 }, taler: 0, wunsch: 5 }
];
const SPRITZE = 531, GRABEN = 1070, BEETE = [1225, 1345, 1465, 1585, 1705], STAENDE = [-750, -540, -330], KASSE = -108, TAFEL = 2400;
Object.assign(KAUF, {
  maeher:    { kapitel: 2, bild: 'maeher', gruppe: 0, preis: 250, name: 'Mähdrescher', text: 'erntet von selbst' },
  rohr:      { kapitel: 2, bild: 'rohr', gruppe: 0, preis: 600, name: 'Breirohr', text: 'Maschine doppelt so schnell, füllt den Ofen' },
  grossofen: { kapitel: 2, bild: 'ofen', gruppe: 0, preis: 900, name: 'Riesenofen', text: '30 Knödel auf einmal' },
  spritze:   { kapitel: 2, bild: 'spritze', gruppe: 1, preis: 40, name: 'Füllspritze', text: 'füllt Knödel mit Obst' },
  zwetschge: { kapitel: 2, bild: 'zwetschge', gruppe: 1, preis: 600, name: 'Zwetschgen', text: 'neue Samen, 7 Taler', braucht: 'garten' },
  marille:   { kapitel: 2, bild: 'marille', gruppe: 1, preis: 2600, name: 'Marillen', text: 'neue Samen, 12 Taler', braucht: 'zwetschge' },
  garten:    { kapitel: 2, bild: 'schaufel', gruppe: 2, preis: 60, name: 'Garten', text: 'nach Samen graben', braucht: 'spritze' },
  beete:     { kapitel: 2, bild: 'baum', gruppe: 2, preis: 900, name: 'Mehr Beete', text: '5 statt 3 Beete', braucht: 'garten' },
  sprenger:  { kapitel: 2, bild: 'sprenger', gruppe: 2, preis: 1700, name: 'Rasensprenger', text: 'Beete doppelt so schnell', braucht: 'garten' },
  markt:     { kapitel: 2, bild: 'kunde1', gruppe: 3, preis: 150, name: 'Marktstand', text: 'Kunden zahlen doppelt' },
  schuhe:    { kapitel: 2, bild: 'rollschuh', gruppe: 3, preis: 400, name: 'Rollschuhe', text: 'viel schneller unterwegs' },
  fresser:   { kapitel: 2, bild: 'fresser', gruppe: 3, preis: 900, name: 'Fliegenfresser', text: 'schnappt sich Fliegen' }
});
const GRUPPEN2 = ['Maschinen', 'Füllung', 'Garten', 'Draußen'];
// Alle Sprüche sind für dieses Spiel ausgedacht
const STREAMSPRUECHE = ['Hallo Chat, heute: Knödel!', 'Nur mal kurz probieren', 'Drei Sterne, etwas rund', 'Sponsor? Dieser Knödel', 'Chat, ist das Essen?', 'Ich hab gar keinen Hunger. Hapf.', 'Das ist kein Klauen, das ist Content', 'Kurze Pause, nur neun Stunden', 'Mein Mikro riecht nach Teig', 'Wer das liest, ist ein Knödel', 'Ich kann alles. Außer landen.', 'Chat, wo ist oben?', 'Profi-Tipp: Mund auf', 'Das war Lag, ich schwör', 'Ich bin nicht dick, ich bin HD', 'Heute lerne ich fliegen. Moment.', 'Knödel-Tasting, Folge 812', 'Mama, ich bin live!'];
const KLAUSPRUECHE = ['Der gehört jetzt dem Chat', 'Beweisstück, muss mit', 'Hapf. Zehn von zehn.', 'Ist nur geliehen!', 'Bin gleich wieder da. Nicht.', 'Schmeckt nach gratis'];
const ENDSPRUECHE = ['Stream offline!', 'War nur Lag!', 'Chat, Hilfe!', 'Autsch, Werbepause!', 'Verbindung weg!'];
const einer = l => l[Math.floor(Math.random() * l.length)];

function maleOrte(s) {
  const T = (n, b, h, f) => teil(s, n, b, h, f), F = FARBE;
  const punkt = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const augen = (c, x, y, d, r = 5) => { for (const q of [-1, 1]) { c.strokeStyle = F.tinte; c.lineWidth = 1.5; punkt(c, x + q * d, y, r, '#fff'); c.stroke(); punkt(c, x + q * d + 1, y + 1, r * .45, '#2b2a33'); } };
  // --- Obst und Pflanzen
  T('erdbeere', 26, 28, c => { pappe(c, [[2, 9], [8, 5], [18, 5], [24, 9], [22, 18], [13, 27], [4, 18]], F.feuer, { rand: 1.6, schatten: .5 }); pappe(c, [[5, 8], [8, 2], [13, 5], [18, 2], [21, 8], [13, 10]], '#5f9a45', { rand: .8, schatten: 0 }); for (const [x, y] of [[8, 14], [17, 14], [13, 20]]) punkt(c, x, y, 1.2, '#ffe9a8'); });
  T('zwetschge', 26, 28, c => { pappe(c, oval(13, 15, 9.5, 12, 14), '#5b4a94', { rand: 1.6, schatten: .5 }); linie(c, [[13, 5], [12, 26]], '#3d3069', 1.6); linie(c, [[13, 4], [17, 0]], '#7a5533', 2); });
  T('marille', 26, 28, c => { pappe(c, oval(13, 15, 11.5, 11.5, 14), '#f39a3a', { rand: 1.6, schatten: .5 }); linie(c, [[13, 5], [11, 15], [13, 25]], '#c86f1d', 1.6); pappe(c, [[13, 4], [22, 0], [20, 6]], '#5f9a45', { rand: .6, schatten: 0 }); });
  T('samen', 26, 28, c => { pappe(c, eck(3, 2, 20, 25), F.hell, { rand: 1.6, schatten: .5 }); pappe(c, oval(13, 16, 4, 6, 8), F.knoedel, { rand: 0, schatten: 0 }); linie(c, [[5, 7], [21, 7]], F.feuer, 2.5); });
  for (const [n, f] of [['erdbeere', '#e0452a'], ['zwetschge', '#5b4a94'], ['marille', '#f39a3a']]) T('knoedel-' + n, 26, 26, c => { pappe(c, oval(13, 13, 12, 11.5, 12), F.brei, { rand: 1.6, schatten: .5 }); pappe(c, oval(13, 14, 6, 5.5, 9), f, { rand: .6, schatten: 0 }); });
  T('keim', 30, 34, c => { linie(c, [[15, 34], [15, 14]], '#5f9a45', 3.5); pappe(c, [[15, 18], [2, 10], [5, 3], [14, 8]], '#7db45c', { rand: 1.2, schatten: .3 }); pappe(c, [[15, 14], [27, 8], [26, 1], [16, 5]], '#7db45c', { rand: 1.2, schatten: .3 }); });
  T('busch', 84, 54, c => { for (const [x, y, r] of [[20, 34, 18], [62, 34, 19], [41, 26, 23]]) pappe(c, oval(x, y, r, r * .85, 11), '#6fa84e', { rand: 2, schatten: .4 }); });
  T('baum', 92, 112, c => { pappe(c, eck(39, 60, 13, 52), '#8a6238', { rand: 2 }); for (const [x, y, r] of [[25, 50, 22], [67, 50, 22], [46, 30, 28]]) pappe(c, oval(x, y, r, r * .9, 13), '#6fa84e', { rand: 2, schatten: .5 }); });
  T('beet', 108, 34, c => { pappe(c, oval(54, 18, 53, 15, 18), '#7a5230', { rand: 3 }); for (let x = 18; x < 98; x += 16) linie(c, [[x, 14], [x + 8, 22]], 'rgba(40,20,5,.35)', 2); });
  T('grabhuegel', 160, 62, c => { pappe(c, [[0, 62], [14, 36], [42, 16], [76, 6], [112, 18], [144, 38], [160, 62]], '#7a5230', { rand: 3 }); for (const [x, y] of [[44, 34], [80, 24], [112, 42], [66, 50]]) pappe(c, oval(x, y, 6, 4, 7), '#a98a68', { rand: .8, schatten: 0 }); });
  T('zaun', 250, 74, c => { pappe(c, eck(0, 26, 250, 9), F.holz, { rand: 2 }); pappe(c, eck(0, 52, 250, 9), F.holz, { rand: 2 }); for (let x = 8; x < 245; x += 31) pappe(c, [[x, 12], [x + 9, 0], [x + 18, 12], [x + 18, 74], [x, 74]], F.hell, { rand: 2, schatten: .5 }); });
  T('schuppen', 140, 150, c => { pappe(c, eck(10, 50, 120, 100), F.holz, { rand: 3 }); for (let x = 30; x < 128; x += 20) linie(c, [[x, 54], [x, 148]], 'rgba(70,38,12,.3)', 2); pappe(c, [[0, 56], [70, 0], [140, 56]], F.feuer, { rand: 3 }); pappe(c, eck(46, 82, 44, 68), '#7d5230', { rand: 2, schatten: .4 }); klammer(c, 82, 116, 3); });
  T('sprenger', 44, 40, c => { pappe(c, eck(17, 14, 10, 26), F.grau, { rand: 2 }); pappe(c, eck(4, 6, 36, 10), F.dia, { rand: 2 }); for (const x of [4, 40]) punkt(c, x, 4, 2.5, F.dia); });
  // --- Werkzeuge
  T('schaufel', 36, 92, c => { pappe(c, eck(15, 0, 6, 62, .5), '#8a6238', { rand: 1.5 }); pappe(c, [[4, 58], [32, 58], [31, 78], [18, 91], [5, 78]], F.grau, { rand: 2 }); });
  T('kanne', 64, 60, c => { pappe(c, [[36, 34], [58, 14], [63, 20], [42, 48]], F.dia, { rand: 1.6 }); pappe(c, eck(8, 24, 32, 34), F.dia, { rand: 2 }); c.strokeStyle = tint(F.dia); c.lineWidth = 5; c.beginPath(); c.arc(24, 20, 14, Math.PI, 0); c.stroke(); });
  // --- Maschinen
  T('spritze', 70, 140, c => { pappe(c, eck(6, 122, 58, 16), F.holz, { rand: 2.5 }); pappe(c, eck(27, 84, 16, 40), F.grau, { rand: 2 }); pappe(c, eck(17, 34, 36, 58), F.hell, { rand: 3 }); pappe(c, eck(21, 58, 28, 31), F.feuer, { rand: 0, schatten: 0 }); for (let y = 44; y < 88; y += 10) linie(c, [[42, y], [50, y]], F.tinte, 1.6); pappe(c, [[53, 78], [69, 82], [69, 85], [53, 88]], F.grau, { rand: 1.2 }); });
  T('kolben', 46, 44, c => { pappe(c, eck(19, 4, 8, 40), F.grau, { rand: 1.5 }); pappe(c, eck(3, 0, 40, 9), F.tinte, { rand: 2 }); });
  T('rohr', 124, 52, c => { pappe(c, [[0, 52], [0, 16], [14, 0], [110, 0], [124, 16], [124, 52], [104, 52], [104, 22], [20, 22], [20, 52]], F.gold, { rand: 2.5 }); klammer(c, 12, 14, 3); klammer(c, 112, 14, 3); });
  T('maeher', 116, 76, c => { pappe(c, eck(32, 14, 66, 38), F.feuer, { rand: 3 }); pappe(c, eck(50, 0, 32, 26), F.dia, { rand: 2.5 }); pappe(c, eck(0, 40, 38, 14), F.gold, { rand: 2 }); for (let x = 4; x < 36; x += 8) linie(c, [[x, 54], [x - 3, 66]], F.tinte, 2.5); for (const [x, r] of [[46, 11], [86, 16]]) { pappe(c, oval(x, 74 - r, r, r, 14), F.tinte, { rand: 2 }); klammer(c, x, 74 - r, 4); } });
  T('fresser', 60, 92, c => { linie(c, [[30, 70], [26, 50], [32, 34]], '#5f9a45', 6); pappe(c, [[4, 30], [10, 10], [30, 2], [50, 10], [57, 28], [44, 22], [38, 30], [30, 22], [22, 30], [15, 22]], '#d95f86', { rand: 2 }); pappe(c, [[6, 34], [15, 28], [22, 36], [30, 28], [38, 36], [46, 28], [56, 32], [46, 46], [30, 50], [14, 46]], '#8cc152', { rand: 2 }); augen(c, 30, 13, 8, 4); pappe(c, [[10, 66], [50, 66], [44, 92], [16, 92]], F.ziegel, { rand: 2.5 }); });
  T('kanone', 84, 54, c => { pappe(c, [[10, 34], [58, 2], [72, 20], [26, 50]], F.tinte, { rand: 2.5, striche: .15 }); pappe(c, oval(28, 40, 13), F.holz, { rand: 2.5 }); klammer(c, 28, 40, 4); });
  T('rollschuh', 60, 56, c => { pappe(c, [[8, 2], [30, 2], [30, 20], [52, 26], [54, 38], [8, 38]], F.feuer, { rand: 2.5 }); pappe(c, eck(6, 36, 50, 6), F.grau, { rand: 1 }); for (const x of [16, 46]) pappe(c, oval(x, 48, 7), F.gold, { rand: 1.6 }); });
  // --- Markt: Häuser, Stand, Kundschaft
  T('haus1', 180, 210, c => { pappe(c, eck(12, 74, 156, 136), F.brei, { rand: 3 }); pappe(c, [[0, 80], [90, 0], [180, 80]], F.ziegel, { rand: 3 }); for (const [x, y] of [[34, 96], [106, 96], [34, 152]]) { pappe(c, eck(x, y, 38, 34), F.dia, { rand: 2.5, schatten: .4 }); linie(c, [[x + 19, y], [x + 19, y + 34]], F.hell, 2.5); } pappe(c, eck(104, 146, 40, 64), F.holz, { rand: 2.5, schatten: .4 }); for (const [a, b] of [[[12, 142], [168, 142]], [[90, 74], [90, 142]]]) linie(c, [a, b], '#8a5f38', 5); });
  T('haus2', 160, 240, c => { pappe(c, eck(10, 84, 140, 156), '#a9c9a0', { rand: 3 }); pappe(c, [[0, 90], [20, 36], [80, 0], [140, 36], [160, 90]], F.knoedel, { rand: 3 }); for (const [x, y] of [[28, 104], [94, 104], [28, 164], [94, 164]]) { pappe(c, eck(x, y, 36, 40), F.hell, { rand: 2, schatten: .4 }); linie(c, [[x, y + 20], [x + 36, y + 20]], F.tinte, 2); } });
  T('marktstand', 700, 200, c => { for (const x of [6, 682]) pappe(c, eck(x, 44, 12, 156), F.holz, { rand: 2 }); for (let i = 0; i < 14; i++) pappe(c, [[i * 50, 0], [i * 50 + 50, 0], [i * 50 + 50, 40], [i * 50 + 25, 54], [i * 50, 40]], i % 2 ? F.hell : F.shirt, { rand: 1.6, schatten: .6 }); });
  T('verkaufstisch', 200, 64, c => { pappe(c, eck(12, 12, 14, 52), F.holz, { rand: 2 }); pappe(c, eck(174, 12, 14, 52), F.holz, { rand: 2 }); pappe(c, eck(4, 10, 192, 40), F.shirt, { rand: 2.5 }); pappe(c, eck(0, 0, 200, 14), '#dba56b', { rand: 3 }); });
  T('theke', 700, 90, c => { pappe(c, eck(6, 8, 688, 82), F.holz, { rand: 3 }); pappe(c, eck(0, 0, 700, 13), '#dba56b', { rand: 3 }); pappe(c, eck(262, 28, 176, 36), F.hell, { rand: 2, schatten: .5 }); wort(c, 'Frische Knödel', 350, 47, 17); });
  const kunde = (i, f, haar, extra) => T('kunde' + i, 76, 160, c => { pappe(c, [[14, 66], [62, 66], [72, 160], [4, 160]], f, { rand: 3 }); pappe(c, eck(30, 54, 16, 16), F.haut, { rand: 1.5, schatten: .4 }); pappe(c, oval(38, 36, 22, 25), F.haut, { rand: 2.5 }); haar(c); augen(c, 38, 34, 9); linie(c, [[30, 48], [38, 52], [47, 47]], F.tinte, 2.4); extra?.(c); for (const y of [90, 112, 134]) klammer(c, 38, y, 3); });
  kunde(0, F.feuer, c => pappe(c, [[14, 34], [16, 12], [38, 2], [60, 12], [62, 34], [54, 20], [22, 20]], '#7a4a2b', { rand: 1.5 }), c => pappe(c, [[22, 70], [38, 78], [54, 70], [54, 84], [38, 80], [22, 84]], F.gold, { rand: 1.5, schatten: .4 }));
  kunde(1, '#5f9a6b', c => { pappe(c, eck(16, 0, 44, 20), F.tinte, { rand: 2 }); pappe(c, eck(4, 17, 68, 8), F.tinte, { rand: 2 }); }, c => pappe(c, [[20, 44], [38, 42], [56, 44], [50, 52], [38, 47], [26, 52]], '#b9b4ab', { rand: 1, schatten: .3 }));
  kunde(2, '#c77ba0', c => { pappe(c, oval(38, 6, 11), '#c9c4bb', { rand: 1.5 }); pappe(c, [[14, 36], [18, 12], [38, 6], [58, 12], [62, 36], [50, 20], [26, 20]], '#c9c4bb', { rand: 1.5 }); }, c => { c.strokeStyle = tint(F.tinte); c.lineWidth = 2; for (const x of [28, 48]) { c.beginPath(); c.arc(x, 34, 8, 0, 7); c.stroke(); } });
  kunde(3, F.dia, c => { pappe(c, [[14, 22], [20, 6], [38, 0], [56, 6], [62, 22]], F.gold, { rand: 2 }); pappe(c, eck(50, 18, 24, 6), F.gold, { rand: 1.5 }); });
  kunde(4, '#8a6fb5', c => { for (const x of [10, 66]) pappe(c, [[x - 6, 28], [x + 6, 28], [x + 7, 64], [x, 72], [x - 7, 64]], '#c4502f', { rand: 1.5 }); pappe(c, [[15, 32], [18, 10], [38, 4], [58, 10], [61, 32], [38, 16]], '#c4502f', { rand: 1.5 }); });
  // --- Schlosshof
  T('hofmauer', 980, 190, c => { const p = [[0, 190], [0, 40]]; for (let x = 0; x < 980; x += 70) p.push([x, 40], [x, 16], [x + 35, 16], [x + 35, 40]); p.push([980, 40], [980, 190]); pappe(c, p, F.brei, { rand: 3 }); for (let y = 66, r = 0; y < 188; y += 26, r++) for (let x = r % 2 ? 30 : 0; x < 970; x += 62) linie(c, [[x + 6, y], [x + 46, y]], 'rgba(130,95,45,.22)', 2); });
  T('hofturm', 130, 330, c => { pappe(c, eck(14, 90, 102, 240), F.brei, { rand: 3 }); pappe(c, [[0, 96], [65, 0], [130, 96]], F.shirt, { rand: 3 }); for (const y of [130, 200]) { c.fillStyle = F.knoedel; c.fillRect(54, y, 22, 40); } });
  T('banner', 60, 130, c => { pappe(c, [[0, 0], [60, 0], [60, 130], [30, 106], [0, 130]], F.feuer, { rand: 2.5 }); pappe(c, oval(30, 50, 19, 18), F.knoedel, { rand: 1.6, schatten: .4 }); });
  T('tafel', 660, 92, c => { pappe(c, eck(20, 14, 16, 78), F.holz, { rand: 2 }); pappe(c, eck(624, 14, 16, 78), F.holz, { rand: 2 }); pappe(c, [[0, 0], [660, 0], [660, 40], ...Array.from({ length: 22 }, (_, i) => [660 - (i + .5) * 30, i % 2 ? 40 : 54]), [0, 40]], '#fffdf6', { rand: 3 }); });
  T('teller', 54, 16, c => pappe(c, oval(27, 8, 26, 7, 16), F.hell, { rand: 1.6, schatten: .5 }));
  T('kaiserkrone', 130, 100, c => { pappe(c, [[10, 98], [0, 36], [30, 60], [44, 14], [65, 50], [86, 14], [100, 60], [130, 36], [120, 98]], F.gold, { rand: 3.5 }); pappe(c, eck(10, 80, 110, 18), F.feuer, { rand: 1.5, schatten: .4 }); pappe(c, oval(65, 18, 17), F.knoedel, { rand: 2 }); for (const [x, f] of [[34, '#e0452a'], [65, '#5b4a94'], [96, '#f39a3a']]) pappe(c, oval(x, 89, 6, 6, 9), f, { rand: 1, schatten: 0 }); });
  T('wegweiser', 124, 104, c => { pappe(c, eck(56, 30, 11, 74), F.holz, { rand: 2 }); pappe(c, [[4, 4], [96, 4], [120, 24], [96, 44], [4, 44]], F.gold, { rand: 3 }); });
  // --- Streamfliege: frei erfunden. Pappfliege mit Kopfhörern, wuscheligem Haar, Kastenbart und dickem Mikrofon
  T('streamfliege', 104, 92, c => {
    pappe(c, oval(76, 58, 26, 17), F.tinte, { rand: 2, striche: .2 }); for (const x of [74, 88]) linie(c, [[x, 44], [x + 1, 72]], 'rgba(255,248,230,.55)', 3);
    for (const x of [56, 68, 80]) linie(c, [[x, 72], [x - 4, 88]], F.tinte, 2.5);
    linie(c, [[26, 14], [18, 1]], F.tinte, 2.5); linie(c, [[46, 12], [54, 0]], F.tinte, 2.5);
    const haar = '#a8823f';
    pappe(c, [[8, 40], [2, 26], [10, 26], [9, 14], [19, 18], [24, 7], [33, 15], [43, 6], [47, 16], [58, 13], [57, 24], [67, 28], [60, 42]], haar, { rand: 2 });
    pappe(c, oval(34, 44, 25, 25, 16), F.haut, { rand: 2 });
    pappe(c, [[8, 46], [16, 56], [34, 54], [52, 56], [60, 46], [59, 76], [48, 88], [40, 80], [34, 90], [27, 80], [18, 88], [9, 74]], haar, { rand: 1.8, schatten: .4 });
    pappe(c, [[12, 32], [20, 20], [30, 28], [40, 19], [50, 28], [57, 32], [34, 25]], haar, { rand: 0, schatten: 0 });
    for (const [x, r] of [[23, 9], [45, 7.5]]) { punkt(c, x, 40, r, '#fff'); c.strokeStyle = '#2b2a33'; c.lineWidth = 1.6; c.stroke(); punkt(c, x - 2, 42, 3, '#2b2a33'); c.fillStyle = '#d9a577'; c.fillRect(x - r, 40 - r, r * 2, r * .7); }
    pappe(c, oval(33, 50, 8, 6.5, 10), '#f08a7a', { rand: 1, schatten: .3 });
    c.fillStyle = '#5a1f1a'; c.beginPath(); c.ellipse(34, 66, 9, 5, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(29, 61.5, 5, 3.4); c.fillRect(35, 61.5, 4, 3);
    c.strokeStyle = tint('#4fae8f'); c.lineWidth = 6; c.beginPath(); c.arc(34, 38, 31, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    pappe(c, eck(-1, 32, 12, 24), '#4fae8f', { rand: 1.6 }); pappe(c, eck(57, 32, 12, 24), '#4fae8f', { rand: 1.6 });
    // skeptischer Blick: eine Braue hoch, eine tief
    linie(c, [[13, 27], [30, 32]], '#6f5222', 4.5); linie(c, [[38, 27], [46, 21], [55, 25]], '#6f5222', 4.5);
    linie(c, [[2, 91], [12, 82]], F.tinte, 4); pappe(c, [[8, 76], [18, 68], [27, 77], [17, 87]], F.tinte, { rand: 1.6, schatten: .3 });
  });
  T('live', 52, 22, c => { pappe(c, eck(0, 0, 52, 22), F.feuer, { rand: 2 }); punkt(c, 11, 11, 4, '#fff'); wort(c, 'LIVE', 31, 12, 11.5, '#ffffff'); });
  // --- neue Teile zum Anziehen
  T('h-kranz', 60, 24, c => { pappe(c, eck(4, 10, 52, 8), '#5f9a45', { rand: 1.5 }); [F.feuer, F.gold, '#c77ba0', F.dia, F.gold].forEach((f, i) => { pappe(c, zacken(8 + i * 11, 12 + (i % 2) * 3, 4, 8, 6), f, { rand: .8, schatten: .4 }); punkt(c, 8 + i * 11, 12 + (i % 2) * 3, 2.2, '#fff'); }); });
  T('h-stiefel', 62, 56, c => { pappe(c, [[14, 0], [38, 0], [38, 30], [58, 38], [61, 52], [14, 52]], '#6f5a44', { rand: 2.5 }); pappe(c, eck(12, 48, 50, 7), F.tinte, { rand: 1 }); for (const y of [8, 16, 24]) linie(c, [[26, y], [37, y + 2]], F.hell, 2); });
  T('h-kopfhoerer', 66, 56, c => { c.strokeStyle = tint('#4fae8f'); c.lineWidth = 6; c.beginPath(); c.arc(33, 34, 27, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); for (const x of [0, 54]) pappe(c, eck(x, 28, 12, 24), '#4fae8f', { rand: 1.6 }); });
  T('a-schleife', 40, 22, c => { pappe(c, [[0, 1], [18, 8], [18, 14], [0, 21]], F.feuer, { rand: 1.5 }); pappe(c, [[40, 1], [22, 8], [22, 14], [40, 21]], F.feuer, { rand: 1.5 }); pappe(c, eck(15, 6, 10, 10), F.gold, { rand: 1 }); });
  T('umhang', 116, 104, c => { pappe(c, [[34, 0], [82, 0], [116, 98], [88, 90], [58, 102], [28, 90], [0, 98]], F.feuer, { rand: 3 }); pappe(c, eck(28, 0, 60, 13), '#fff', { rand: 1.5, schatten: .4 }); for (const x of [38, 52, 66, 80]) punkt(c, x, 6, 2, '#2b2a33'); });
}

const kapitel1 = Object.keys(KAUF).filter(k => !KAUF[k].kapitel), kapitel2 = Object.keys(KAUF).filter(k => KAUF[k].kapitel === 2);
const kingStand = () => ({ hat: [...kapitel1], king: true });

Object.assign(Spiel.prototype, {
  waren() { return SEITEN[this.ladenSeite - 1][0]; },
  darf(k) { return (!(KAUF[k].kapitel > 2) || !!this.s.kaiser) && (!KAUF[k].legende || !!this.s.legende) && (!KAUF[k].braucht || this.hat(KAUF[k].braucht)); },
  ort(x = this.figur.x) { return x < 0 ? 'markt' : x < 960 ? 'kueche' : x < 1920 ? 'garten' : x < 2880 ? 'schloss' : 'fabrik'; },
  arten() { return OBSTARTEN.filter(a => !OBST[a].braucht || this.hat(OBST[a].braucht)); },
  beetzahl() { return this.hat('beete') ? 5 : 3; },
  // Alle Orte kann man von Anfang an besuchen. Garten und Marktstand sind bis zum Kauf nur leere Plätze.
  grenzen() { return [-905, this.s.kaiser ? 3790 : 2830]; },

  richteStandEin() {   // ältere Spielstände kennen die neuen Felder nicht
    const s = this.s;
    if (kapitel1.every(k => s.hat.includes(k))) s.king = true;
    s.obst = { erdbeere: 0, zwetschge: 0, marille: 0, ...s.obst };
    s.samen = { erdbeere: 0, zwetschge: 0, marille: 0, ...s.samen };
    s.gefuellt = { erdbeere: 0, zwetschge: 0, marille: 0, ...s.gefuellt };
    s.beete = Array.from({ length: 5 }, (_, i) => s.beete?.[i] ?? null);
    s.fest ??= 0; s.festDa ??= {};
    s.ladungen ??= s.hat.length || s.king ? WERTE.ersteLadungen : 0; s.gepumpt ??= 0;
    // Früher gab es fünf Festmahle, jetzt sieben: Wer fertig war, bleibt Kaiser; angefangene Gaben vom alten letzten Mahl kommen zurück
    if (!s.festStand) { s.festStand = 2; if (s.fest >= 5) s.kaiser = true; else if (s.fest === 4) { for (const [a, n] of Object.entries(s.festDa)) this.nimm(a, -n); s.festDa = {}; } }
    if (s.kaiser) s.fest = FESTE.length;
    this.richteImperium(); this.richteAusbau();
    Object.assign(this, { laufZiel: null, maehZeit: 0, maehWeg: 0, fresserZeit: 0, kundeZeit: 0, kunden: [null, null, null], festVoll: 0 });
  },

  baueOrte() {
    const b = MASS.boden, g = this.gartenTeile = [], m = [], add = (l, o) => { l.push(o); return o; };
    for (const i of [-1, 1, 2, 3]) {   // Kante zur Küche hin abschneiden, sonst sieht man eine Naht im Boden
      const o = bild(this, 'boden', 480 + i * 960, b, 500, 0), weg_ = (RAND + 14) * K;
      o.setCrop(i > 0 ? weg_ : 0, 0, o.width - weg_, o.height);
    }
    // Küche
    this.spritze = [bild(this, 'kolben', SPRITZE, b - 88, 23, 44).setDepth(12), bild(this, 'spritze', SPRITZE, b + 14, 35, 138).setDepth(12)];
    this.rohr = bild(this, 'rohr', 170, b - 150, 62, 48).setDepth(4);
    this.riese = this.add.container(ORT.ofen + 46, b - 128, [bild(this, schild(this, 58, 28, 'gold'), 0, 0), gross(this, 0, 0, 'XXL', 16)]).setAngle(-8);
    this.maeher = bild(this, 'maeher', 700, b + 26, 58, 74).setDepth(21);
    this.fresser = bild(this, 'fresser', 30, MASS.tisch + 2, 30, 90).setDepth(33);
    this.zunge = this.add.rectangle(0, 0, 10, 6, 0xd95f86).setOrigin(0, .5).setDepth(34).setVisible(false);
    this.kanone = bild(this, 'kanone', -232, b + 26, 28, 52).setDepth(19);
    // Garten
    for (let x = 985; x < 1900; x += 236) add(g, bild(this, 'zaun', x, b + 8, 0, 74));
    add(g, bild(this, 'schuppen', 1838, b + 10, 70, 150)); add(g, bild(this, 'grabhuegel', GRABEN, b + 34, 80, 62)).setDepth(12);
    this.sprenger = [1285, 1645].map(x => bild(this, 'sprenger', x, b + 34, 22, 40).setDepth(12));
    this.beetBilder = BEETE.map(x => ({ erde: bild(this, 'beet', x, b + 26).setDepth(11), pflanze: bild(this, 'keim', x, b + 24, 15, 34).setDepth(12), fruechte: Array.from({ length: 4 }, () => bild(this, 'erdbeere', x, b).setDepth(13)), bildName: '' }));
    this.wiese = this.add.container(1440, b - 218, [bild(this, schild(this, 400, 46, 'hell'), 0, 0), schrift(this, 0, 0, 'Hier könnte dein Garten stehen, kauf ihn im Laden', 20)]);
    // Markt
    const p = []; this.leererPlatz = this.add.container(-480, b - 218, [bild(this, schild(this, 400, 46, 'hell'), 0, 0), schrift(this, 0, 0, 'Platz frei für deinen Stand, kauf ihn im Laden', 20)]).setDepth(8);
    add(p, bild(this, 'haus1', -850, b + 6, 90, 210)); add(p, bild(this, 'haus2', -640, b + 6, 80, 240)); add(p, bild(this, 'haus1', -330, b + 6, 90, 210)); add(p, bild(this, 'haus2', -110, b + 6, 80, 240));
    add(m, bild(this, 'marktstand', -540, b + 26, 350, 200)).setDepth(9); add(m, bild(this, 'theke', -540, b - 26, 350, 0)).setDepth(18);
    this.marktTeile = m;
    // Verkaufstisch: links Knödel ohne Füllung, rechts die gefüllten
    bild(this, 'verkaufstisch', KASSE, b + 30, 100, 62).setDepth(23); bild(this, 'kasse', KASSE, b - 30, 36, 56).setDepth(22);
    this.tischWort = [[-52, 'Knödel'], [50, 'Gefüllte']].map(([dx, t]) => this.add.container(KASSE + dx, b + 2, [bild(this, schild(this, 88, 24, 'hell'), 0, 0), schrift(this, 0, 0, t, 15)]).setDepth(24));
    // Schlosshof
    bild(this, 'hofmauer', 2400, b + 8, 490, 190); bild(this, 'hofturm', 2010, b + 10, 65, 330); bild(this, 'hofturm', 2790, b + 10, 65, 330);
    for (const x of [2130, 2400, 2670]) bild(this, 'banner', x, b - 150, 30, 0);
    this.gaeste = [2190, 2295, 2400, 2505, 2610].map((x, i) => bild(this, 'kunde' + (i * 2 + 1) % 5, x, b + 20, 38, 160).setDepth(11));
    bild(this, 'tafel', TAFEL, b - 38, 330, 0).setDepth(12);
    this.teller = this.gaeste.map(q => bild(this, 'teller', q.x, b - 40).setDepth(13)); this.mahl = this.gaeste.flatMap(q => [-13, 13, 0].map((d, i) => bild(this, 'knoedel', q.x + d, b - (i > 1 ? 68 : 50)).setDepth(13)));
    this.festSchild = this.add.container(TAFEL, b - 222, [bild(this, schild(this, 620, 62, 'hell'), 0, 0), schrift(this, 0, 0, '', 21)]).setDepth(14);
    // Wegweiser: antippen reicht, dann läuft er hin. Zum Markt führt nur der Knopf oben, sein Schild stünde vor der Maschine
    this.weiser = [[905, 'garten', 1], [1010, 'kueche', -1], [1880, 'schloss', 1], [1965, 'garten', -1],].map(([x, ziel, r]) => { const c = this.add.container(x, b - 6, [bild(this, 'wegweiser', 0, 0, 62, 104).gr(r * .8, .8), gross(this, -r * 4, -64, ORTE[ziel].name, 14)]).setDepth(ziel === 'garten' && r > 0 ? 22 : 3); c.ziel = ziel; return c; });
    this.weiser.push(Object.assign(this.add.container(405, MASS.tisch + 2, [bild(this, 'wegweiser', 0, 0, 62, 104).gr(-.8, .8), gross(this, 4, -64, 'Markt', 14)]).setDepth(32), { ziel: 'markt' }));   // steht auf dem Tisch
    this.nascher = bild(this, 'streamfliege', 744, 70, 52, 46).gr(.34).setDepth(99);
    this.baueFabrik(); this.baueAusbau(); this.baueLeisten();
  },
  baueLeisten() {
    // links: Vorräte, rechts: Orte
    this.vorrat = [['knoedel', () => this.s.tisch], ['samen', () => Object.values(this.s.samen).reduce((a, n) => a + n, 0)], ...OBSTARTEN.map(a => [a, () => this.s.obst[a], a]), ...MACHBAR.map(a => [a, () => this.s.zutaten[a], null, a]), ...OBSTARTEN.map(a => ['knoedel-' + a, () => this.s.gefuellt[a], a])].map(([n, zahl_, art, zutat]) => {
      const c = this.add.container(0, 92, [bild(this, schild(this, 62, 36, 'hell'), 0, 0), bild(this, n, -16, 0).gr(.85), gross(this, 13, 0, '', 15)]).setDepth(98); return Object.assign(c, { zahl_, art, zutat, obst: n === art, pur: n === 'knoedel' }); });
    this.klein = Math.min(innerWidth / 960, innerHeight / MASS.hoehe) < .9;   // Handy: Zähler größer und zweizeilig
    // darunter: wie weit es bis zum nächsten Titel ist
    this.zielBild = this.add.container(144, 131, [bild(this, schild(this, 270, 30, 'hell'), 0, 0), this.zielBalken = this.add.rectangle(-132, 0, 264, 24, zahl(FARBE.gold)).setOrigin(0, .5), this.zielText = gross(this, 0, 0, '', 15)]).setDepth(97);
    this.zweitBild = this.add.container(432, 131, [bild(this, schild(this, 290, 30, 'gold'), 0, 0), this.zweitText = gross(this, 0, 0, '', 14.5)]).setDepth(97).setVisible(false);
    if (this.klein) for (const o of [this.zielBild, this.zweitBild]) o.setPosition(745, 131).setScale(1.2);
    this.ortKnoepfe = Object.keys(ORTE).map((o, i) => {
      const c = this.add.container(604 + i * 100, 94, [bild(this, schild(this, 94, 42, 'hell'), 0, 0), bild(this, schild(this, 94, 42, 'gold'), 0, 0), gross(this, 0, 0, ORTE[o].name, this.klein ? 18 : 14.5)]).setDepth(98);
      return Object.assign(c, { ort: o });
    });
  },
  zeigeOrte() {
    const s = this.s, garten = this.hat('garten');
    this.spritze.forEach(o => o.setVisible(this.hat('spritze'))); this.rohr.setVisible(this.hat('rohr')); this.riese.setVisible(this.hat('grossofen')); this.maeher.setVisible(this.hat('maeher'));
    this.fresser.setVisible(this.hat('fresser')); this.kanone.setVisible(s.fest >= 2); this.gartenTeile.forEach(o => o.setVisible(garten)); this.wiese.setVisible(!garten);
    this.sprenger.forEach((o, i) => o.setVisible(this.hat('sprenger') && (i === 0 || this.beetzahl() > 3))); this.marktTeile.forEach(o => o.setVisible(this.hat('markt'))); this.leererPlatz.setVisible(!this.hat('markt'));
    this.gaeste.forEach((q, i) => { const da = i < Math.min(5, s.fest + 1); q.setVisible(da); this.teller[i].setVisible(da); });
    this.legeVorrat(); this.zeigeFabrik(); this.zeigeAusbau2();
  },
  tippeOrt(x, y) {   // Bildschirmpunkt: Ortsknopf oder Wegweiser?
    const k = this.ortKnoepfe.find(k => k.visible && Math.abs(x - k.x) < 50 && Math.abs(y - k.y) < 24);
    const w = this.weiser.find(w => w.visible && Math.abs(x + this.cameras.main.scrollX - w.x) < 52 && Math.abs(y - (w.y - 64)) < 26);
    if (!k && !w) return false;
    this.geheZu(k?.ort ?? w.ziel); return true;
  },
  geheZu(o) {
    const jetzt = this.ort(), ziel = { markt: KASSE - 52, kueche: this.figur.x < 0 ? 90 : 780, garten: this.figur.x > 1920 ? 1780 : GRABEN, schloss: this.figur.x > 2880 ? 2720 : 2080, fabrik: STATION.fuellung }[o];
    if (jetzt !== o && this.hat('rohrpost')) { this.puste(this.figur.x, MASS.boden - 60, .8, 1.8, 60); this.figur.x = ziel; this.laufZiel = null; this.handy(false); this.puste(ziel, MASS.boden - 60, .8, 1.8, 60); return ton({ von: 200, bis: 1400, dauer: .3, laut: .07 }); }
    if (jetzt !== o) { this.laufZiel = ziel; this.handy(false); ton({ von: 420, bis: 640, dauer: .1 }); }
  },
  zeigenOrt(px) {   // wohin der Finger außerhalb der Küche schickt
    const o = this.ort();
    if (o === 'garten' && this.hat('garten')) { if (px < 1155) return GRABEN; const b = BEETE.slice(0, this.beetzahl()), n = b.reduce((a, x) => Math.abs(x - px) < Math.abs(a - px) ? x : a); return Math.abs(n - px) < 70 ? n : px; }
    if (o === 'markt' && px > -225) return px < KASSE ? KASSE - 52 : KASSE + 50;
    if (o === 'markt' && this.hat('markt')) return STAENDE.reduce((a, x) => Math.abs(x - px) < Math.abs(a - px) ? x : a);
    if (o === 'fabrik' && this.hat('fabrik')) return Object.values(STATION).reduce((a, x) => Math.abs(x - px) < Math.abs(a - px) ? x : a);
    if (o === 'schloss' && this.s.wunschRest && Math.abs(px - TAFEL) < 340) return this.gaeste.reduce((a, g) => Math.abs(g.x - px) < Math.abs(a - px) ? g.x : a, 1e9);
    if (o === 'schloss' && Math.abs(px - TAFEL) < 340) return TAFEL;
    return px;
  },

  ortMoeglich(x) {
    const s = this.s, o = this.ort(x);
    if (o === 'fabrik') return this.fabrikMoeglich(x);
    if (o === 'kueche') {   // Füllspritze
      const obst = this.besteFrucht(s.obst);
      if (!obst) return [this.hat('garten') ? 'erst Obst ernten' : 'braucht Obst, kauf den Garten'];
      if (!s.tisch) return ['keine Knödel zum Füllen'];
      return ['Knödel füllen', () => this.fuelle(obst), WERTE2.spritzen];
    }
    if (o === 'garten') {
      if (!this.hat('garten')) return null;
      if (Math.abs(x - GRABEN) < 85) return ['nach Samen graben', () => this.grabe(), WERTE2.graben];
      const i = BEETE.slice(0, this.beetzahl()).findIndex(b => Math.abs(b - x) < 58), beet = s.beete[i];
      if (i < 0) return null;
      if (!beet) { const art = this.besteFrucht(s.samen); return art ? [`${OBST[art].name} pflanzen`, () => { s.samen[art]--; s.beete[i] = { art, rest: OBST[art].zeit }; this.griff(); ton({ von: 200, bis: 420, dauer: .15 }); this.konfetti(BEETE[i], MASS.boden + 10, 4, 40); }, WERTE.griff] : ['erst Samen ausgraben']; }
      if (beet.rest <= 0) return ['ernten', () => this.ernte(i), WERTE.griff];
      return [`gießen, noch ${Math.ceil(beet.rest / (this.hat('sprenger') ? 2 : 1))} s`, () => { beet.rest -= WERTE2.giessHilft; this.schwung = 1; this.art = 'giessen'; ton({ form: 'rauschen', dauer: .3, laut: .05 }); this.tropfen(BEETE[i]); }, WERTE2.giessen];
    }
    if (o === 'markt') {
      if (x > -222) {
        const voll = x > KASSE;
        if (voll ? !this.besteFrucht(s.gefuellt) && !this.freieGerichte() : !s.tisch) return [voll ? 'keine gefüllten Knödel' : 'keine Knödel dabei'];
        return [voll ? this.freieGerichte() ? 'Gefüllte und Gerichte' : 'gefüllte verkaufen' : 'Knödel verkaufen', () => this.verkaufe(voll), WERTE.griff];
      }
      if (!this.hat('markt')) return null;
      const i = STAENDE.findIndex(q => Math.abs(q - x) < 95), k = this.kunden[i];
      if (i < 0) return null;
      if (!k) return ['gleich kommt jemand'];
      return this.vorratVon(k.art) >= k.menge ? ['bedienen', () => this.bediene(i), WERTE.griff] : [`dir fehlen noch ${k.menge - this.vorratVon(k.art)}`];
    }
    if (Math.abs(x - TAFEL) > 340) return null;
    if (!s.king) return ['erst Knödel King werden'];
    if (this.proviantOffen().includes('schloss')) return ['Siegel stempeln', () => { this.griff(); this.konfetti(TAFEL, MASS.boden - 60, 4, 60); ton({ von: 140, bis: 70, dauer: .12 }); this.packeProviant('schloss'); }, WERTE.griff];
    if (s.wunschRest) return this.wunschMoeglich(x);
    if (s.fest >= FESTE.length) return ['alle sind satt'];
    return Object.keys(this.fehlt()).some(a => this.vorratVon(a) > 0) ? ['auftischen', () => this.tischeAuf(), WERTE.griff] : ['nichts dabei, was fehlt'];
  },
  besteFrucht(von) { return [...OBSTARTEN].reverse().find(a => von[a] > 0); },
  vorratVon(a) { return a === 'knoedel' ? this.s.tisch : this.s.gefuellt[a]; },
  nimm(a, n) { if (a === 'knoedel') this.s.tisch -= n; else this.s.gefuellt[a] -= n; },

  fuelle(art) {
    const s = this.s, n = Math.min(s.tisch, s.obst[art], WERTE2.spritzeMenge);
    s.tisch -= n; s.obst[art] -= n; s.gefuellt[art] += n;
    this.schwung = 1; this.art = 'kneten'; this.druck = 1;
    ton({ von: 180, bis: 520, dauer: .25, form: 'square', laut: .05 }); ton({ form: 'rauschen', dauer: .2, laut: .05 });
    this.plus(SPRITZE, MASS.boden - 190, `+${n} gefüllt`);
  },
  grabe() {
    const s = this.s, z = Math.random(), y = MASS.boden - 190;
    this.schwung = 1; this.art = 'hacken';
    this.packeProviant('garten');
    ton({ form: 'rauschen', dauer: .14, laut: .11 }); this.konfetti(GRABEN, MASS.boden + 5, 4, 60);
    if (z < WERTE2.samenChance) {
      const f = this.arten().filter(q => this.fehlt()[q]), a = f.length && Math.random() < .5 ? f : this.arten(), art = a[Math.floor(Math.random() * a.length)];
      s.samen[art]++; this.fund(art); this.plus(GRABEN, y, `Samen: ${OBST[art].name}`); ton({ von: 600, bis: 900, dauer: .15 });
    } else if (z < WERTE2.samenChance + .06) { s.taler += 10; this.plus(GRABEN, y, 'Alter Schatz: +10'); this.muenzen(4, GRABEN, MASS.boden - 20); }
    else if (z < WERTE2.samenChance + .10) this.plus(GRABEN, y, 'Regenwurm sagt Hallo');
    else if (z > .98) { this.plus(GRABEN, y, 'Ein alter Stiefel!'); Orden.gib(this, 'stiefel'); }
  },
  fund(n) { const o = bild(this, n, GRABEN, MASS.boden - 10).setDepth(40); this.tweens.add({ targets: o, y: MASS.boden - 130, angle: 200, alpha: { from: 1, to: .2 }, duration: 700, ease: 'Quad.easeOut', onComplete: () => o.destroy() }); },
  ernte(i) {
    const s = this.s, { art } = s.beete[i], n = OBST[art].menge;
    s.beete[i] = null; s.obst[art] += n; this.griff();
    for (let j = 0; j < 5; j++) { const o = bild(this, art, BEETE[i] + (j - 2) * 16, MASS.boden - 40).setDepth(41); this.tweens.add({ targets: o, x: this.figur.x, y: MASS.boden - 70, alpha: { from: 1, to: .3 }, duration: 380, delay: j * 45, ease: 'Quad.easeIn', onComplete: () => { o.destroy(); ton({ von: 500 + j * 90, dauer: .09, laut: .1 }); } }); }
    this.plus(BEETE[i], MASS.boden - 190, `+${n} ${art === 'erdbeere' ? 'Erdbeeren' : OBST[art].name + 'n'}`);
    Orden.zaehle(this, 'gaertner', n);
  },
  tropfen(x) { for (let i = 0; i < 5; i++) { const t = this.add.circle(x + (Math.random() - .5) * 50, MASS.boden - 50, 3, 0x3f93d2).setDepth(41); this.tweens.add({ targets: t, y: MASS.boden + 22, alpha: .2, duration: 280 + Math.random() * 160, onComplete: () => t.destroy() }); } },
  muenzen(n, x, y) {   // fliegen aus jedem Ort in die Kasse oben links
    for (let i = 0; i < Math.min(n, 10); i++) {
      const m = bild(this, 'taler', x - this.cameras.main.scrollX, y).setDepth(120).setScrollFactor(0);
      this.tweens.add({ targets: m, x: 32, y: 27, duration: 520, delay: i * 55, ease: 'Quad.easeIn', onComplete: () => { m.destroy(); ton({ von: 600 + i * 70, dauer: .12 }); } });
    }
  },

  // ---------- Markt ----------
  verkaufe(voll) {   // nur hier auf dem Markt, damit es nie aus Versehen passiert
    const s = this.s; let geld = 0, extra = 0;
    const zaubert = () => { const z = this.hat('zauber') && Math.random() < WERTE.chance; extra += z ? 1 : 0; return z; };
    if (voll) for (const a of OBSTARTEN) for (; s.gefuellt[a] > 0; s.gefuellt[a]--) geld += OBST[a].wert * (zaubert() ? 2 : 1);
    else for (; s.tisch > 0; s.tisch--) geld += zaubert() ? WERTE.bonusTaler : 1;
    if (s.fest >= 2) { geld *= WERTE2.kanone; this.schiesse(geld); }
    if (voll) geld += this.verkaufeGerichte();
    s.taler += geld; this.griff(); this.packeProviant('markt');
    Orden.gib(this, 'erster'); if (s.taler >= 300) Orden.gib(this, 'reich');
    this.muenzen(geld, KASSE, MASS.boden - 50);
    for (let i = 0; i < Math.min(extra, 4); i++) { const z = bild(this, 'stern', KASSE - 45 + i * 30, MASS.boden - 50).setDepth(121); this.tweens.add({ targets: z, y: '-=110', angle: 200, alpha: 0, duration: 900, onComplete: () => z.destroy() }); }
    this.plus(this.figur.x, MASS.boden - 190, `+${geld} Taler`);
    this.speichern();
  },
  neuerKunde(i) {
    const arten = ['knoedel', ...OBSTARTEN.filter(a => this.arten().includes(a) && this.hat('garten'))], art = arten[Math.floor(Math.random() * arten.length)];
    const menge = art === 'knoedel' ? 10 + 5 * Math.floor(Math.random() * 5) : 4 + 2 * Math.floor(Math.random() * 4), preis = Math.round(menge * (art === 'knoedel' ? 1 : OBST[art].wert) * WERTE2.kundeZahlt);
    const x = STAENDE[i] + 72, b = MASS.boden, wer = Math.floor(Math.random() * 5);
    const c = this.add.container(x, b + 10, [bild(this, 'kunde' + wer, 0, 0, 38, 160)]).setDepth(14);
    const karte = this.add.container(x, b - 228, [bild(this, schild(this, 150, 50, 'hell'), 0, 0), bild(this, art === 'knoedel' ? 'knoedel' : 'knoedel-' + art, -48, -4), gross(this, 14, -5, `${menge} für ${preis}`, 15), this.add.rectangle(-62, 17, 124, 4, zahl(FARBE.gruen)).setOrigin(0, .5)]).setDepth(24);
    this.tweens.add({ targets: c, x: { from: x + (Math.random() < .5 ? -180 : 180), to: x }, alpha: { from: 0, to: 1 }, duration: 500 }); this.tweens.add({ targets: karte, scale: { from: 0, to: 1 }, delay: 400, duration: 250, ease: 'Back.easeOut' });
    this.kunden[i] = { art, menge, preis, geduld: WERTE2.kundeGeduld, c, karte };
  },
  kundeGeht(i, froh) {
    const { c, karte } = this.kunden[i]; this.kunden[i] = null; this.kundeZeit = 0; karte.destroy();
    this.tweens.add({ targets: c, y: froh ? '-=26' : '+=0', yoyo: true, repeat: froh ? 1 : 0, duration: 130, onComplete: () => this.tweens.add({ targets: c, x: '+=220', alpha: 0, duration: 600, onComplete: () => c.destroy() }) });
  },
  bediene(i) {
    const k = this.kunden[i], z = this.hat('zauber') && Math.random() < WERTE.chance ? 2 : 1;
    this.nimm(k.art, k.menge); this.s.taler += k.preis * z; this.griff(); this.packeProviant('markt');
    this.muenzen(8, STAENDE[i], MASS.boden - 60); this.plus(STAENDE[i], MASS.boden - 215, `+${k.preis * z} Taler${z > 1 ? ', verzaubert!' : ''}`);
    this.kundeGeht(i, true); Orden.zaehle(this, 'kunden'); this.speichern();
  },

  // ---------- Schloss ----------
  fehlt() { const f = FESTE[this.s.fest]?.braucht ?? {}, r = {}; for (const a in f) { const n = f[a] - (this.s.festDa[a] ?? 0); if (n > 0) r[a] = n; } return r; },
  tischeAuf() {
    const s = this.s;
    for (const [a, n] of Object.entries(this.fehlt())) { const g = Math.min(n, this.vorratVon(a)); if (g) { this.nimm(a, g); s.festDa[a] = (s.festDa[a] ?? 0) + g; } }
    this.griff(); [330, 392, 494].forEach((f, i) => this.time.delayedCall(i * 70, () => ton({ von: f, dauer: .15 })));
    this.konfetti(TAFEL, MASS.boden - 60, 10, 260);
    if (!Object.keys(this.fehlt()).length) {
      s.wunschRest = FESTE[s.fest].wunsch ?? 0;
      if (s.wunschRest) this.melde('Sonderwünsche!', `Bring ${s.wunschRest} Gästen, was sie rufen`, 'teller'); else this.festFertig();
    }
    this.speichern();
  },
  festFertig() {
    const s = this.s, f = FESTE[s.fest]; s.fest++; s.festDa = {}; s.wunschRest = 0; s.taler += f.taler;
    this.gaeste.forEach(q => this.tweens.add({ targets: q, y: '-=22', yoyo: true, repeat: 2, duration: 140, delay: Math.random() * 120 }));
    if (s.fest >= FESTE.length) { this.zeigeOrte(); return this.werdeKaiser(); }
    this.muenzen(10, TAFEL, MASS.boden - 60);
    this.melde(`Festmahl ${s.fest} geschafft!`, f.kanone ? 'Geschenk: Kanone, Verkaufen bringt doppelt' : `Der Hof schenkt dir ${f.taler} Taler`, f.kanone ? 'kanone' : 'schloss-knoedel');
    this.zeigeOrte();
  },
  melde(titel, text, b) { Orden.schlange.push({ titel, text, bild: b }); Orden.zeige(this); },
  werdeKaiser() {
    this.s.kaiser = true; this.speichern(); this.fertig = true;
    const alt = speicher.lesen(KAISERZEIT), neu = !alt || this.s.zeit < alt; if (neu) speicher.schreiben(KAISERZEIT, this.s.zeit);
    this.time.delayedCall(1100, () => vorhang(this, true, () => this.scene.start('Ende', { zeit: this.s.zeit, geklaut: this.s.geklaut, neu, kaiser: true })));
  },

  // ---------- jeder Schritt ----------
  orteSchritt(dt) {
    const s = this.s, doppelt = this.hat('sprenger') ? 2 : 1;
    s.beete.forEach((b, i) => { if (b && b.rest > 0 && (b.rest -= dt * doppelt) <= 0) { b.rest = 0; ton({ von: 880, dauer: .2, laut: .05 }); } });
    if (this.hat('maeher')) {
      this.maehWeg += dt;
      if ((this.maehZeit += dt) > WERTE2.maehTakt) { this.maehZeit = 0; if (s.inMaschine + s.brei < WERTE2.maehGrenze + this.ofenPlatz() * 2) s.inMaschine += WERTE2.maehMenge * (this.hat('vulkan') ? 2 : 1); }
    }
    if (this.hat('rohr') && !s.imOfen && s.brei) this.fuelleOfen();
    this.imperiumSchritt(dt);
    if (this.hat('fresser') && !this.hat('sofa') && (this.fresserZeit += dt) > WERTE2.fresserTakt) { const f = this.fliegen.find(f => f.y > MASS.boden - 130); if (f) { this.fresserZeit = 0; this.schnappe(f); } }
    if (this.ort() === 'markt' && this.hat('markt')) {
      if ((this.kundeZeit -= dt) <= 0) { const i = this.kunden.findIndex(k => !k); if (i >= 0) this.neuerKunde(i); this.kundeZeit = this.kunden.some(k => !k) ? .5 : WERTE2.kundeAlle; }
      this.kunden.forEach((k, i) => { if (k && (k.geduld -= dt) <= 0) this.kundeGeht(i, false); });
    }
  },
  schnappe(f) {
    const x = this.fresser.x, y = MASS.tisch - 56, d = Math.hypot(f.x - x, f.y - y);
    this.zunge.setPosition(x, y).setRotation(Math.atan2(f.y - y, f.x - x)).setVisible(true).setSize(d, 6).setScale(1, 1);
    this.s.tisch += f.beute; this.fliegen.splice(this.fliegen.indexOf(f), 1); f.faden.destroy(); f.blase?.destroy(); Orden.zaehle(this, 'fliegen'); if (f.stream) Orden.zaehle(this, 'stream');
    ton({ von: 300, bis: 90, dauer: .18, form: 'square', laut: .07 });
    this.tweens.add({ targets: this.zunge, scaleX: 0, duration: 260, onComplete: () => this.zunge.setVisible(false) }); this.tweens.add({ targets: f, x, y, scale: .2, duration: 260, onComplete: () => f.destroy() });
  },
  neueStreamfliege() {
    const fl = [-1, 1].map(r => bild(this, 'fluegel', 26 + r * 8, -4, 9, 31).gr(1.5)), k = bild(this, 'streamfliege', 0, 0), frueh = this.s.hat.length < 3, ladung = (frueh ? [0] : [-1, 1]).map(r => bild(this, 'knoedel', r * 12, 50).setVisible(false));
    const f = this.add.container(Math.random() < .5 ? -60 : 580, 130, [...fl, k, ...ladung]).setDepth(41);
    f.faden = this.add.rectangle(f.x, 0, 1.5, 10, STIL.faden).setOrigin(.5, 0).setDepth(39);
    if (!this.fliegen.some(q => q.blase)) f.blase = this.add.container(f.x, 0, [bild(this, schild(this, 280, 34, 'hell'), 30, 0), bild(this, 'live', -134, -2), schrift(this, 34, 0, einer(STREAMSPRUECHE), 17)]).setDepth(42);
    Object.assign(f, { leben: frueh ? 3 : 4, tempo: 105, gross: true, stream: true, sitzt: -1.5, beute: 0, ladung, fluegel: fl, ziel: Phaser.Math.Between(110, 330), takt: Math.random() * 6 });
    this.fliegen.push(f);
  },

  // ---------- Bild ----------
  kameraFolgt(dt) {
    const c = this.cameras.main, ziel = ORTE[this.ort()].x, d = ziel - c.scrollX;
    c.scrollX = Math.abs(d) < 1 ? ziel : c.scrollX + d * Math.min(1, dt * 7);
  },
  ortWerkzeug(x) { const o = this.ort(x); return o !== 'garten' || !this.hat('garten') ? 'hand' : x < 1160 ? 'schaufel' : BEETE.some((b, i) => i < this.beetzahl() && Math.abs(b - x) < 58 && this.s.beete[i]?.rest > 0) ? 'kanne' : 'hand'; },
  zeichneOrte(t) {
    const s = this.s, b = MASS.boden;
    this.zeichneFabrik(t);
    this.nascher.setVisible(this.ort() !== 'kueche' && this.fliegen.some(f => f.y > MASS.tisch - 130)).setAngle(Math.sin(t * 14) * 12);   // hier wird gerade genascht
    if (s.tisch && !s.marktHinweis) { s.marktHinweis = true; this.melde('Knödel fertig!', 'Verkaufen kannst du sie auf dem Markt', 'taler'); }
    this.tischWort[1].setVisible(this.hat('spritze'));
    this.vorrat.forEach(v => v.visible && v.list[2].setText(v.zahl_()));
    const hier = this.ort(); this.ortKnoepfe.forEach(k => k.list[1].setVisible(k.ort === hier));
    this.druck = Math.max(0, (this.druck ?? 0) - .05); this.spritze[0].y = b - 88 + Math.sin(this.druck * Math.PI) * 18;
    if (this.hat('maeher')) { const w = this.maehWeg * 55 % 560, hin = w < 280; this.maeher.x = 640 + (hin ? w : 560 - w); this.maeher.gr(hin ? -1 : 1, 1); this.maeher.y = b + 26 + Math.sin(t * 30) * .8; for (const h of this.halme) if (!h.weg && Math.abs(h.x - this.maeher.x) < 26) { h.weg = 1; h.seite = hin ? 1 : -1; } }
    this.fresser.setAngle(Math.sin(t * 2.2) * 4);
    this.beetBilder.forEach((q, i) => {
      const da = this.hat('garten') && i < this.beetzahl(), beet = s.beete[i]; q.erde.setVisible(da); q.pflanze.setVisible(da && !!beet);
      const reif = da && beet && beet.rest <= 0; q.fruechte.forEach(f => f.setVisible(!!reif));
      if (!da || !beet) return;
      const wuchs = 1 - Math.max(0, beet.rest) / OBST[beet.art].zeit, name = wuchs < .3 ? 'keim' : beet.art === 'erdbeere' ? 'busch' : 'baum', [px, py] = { keim: [15, 34], busch: [42, 52], baum: [46, 112] }[name];
      if (q.bildName !== name + beet.art) { q.bildName = name + beet.art; q.pflanze.setTexture(name).setOrigin((px + RAND) * K / q.pflanze.width, (py + RAND) * K / q.pflanze.height); q.fruechte.forEach((f, j) => { f.setTexture(beet.art); f.setPosition(BEETE[i] + [-24, 22, -4, 14][j], b + 24 - (beet.art === 'erdbeere' ? [22, 24, 38, 12][j] : [58, 62, 86, 40][j])).gr(.85); }); }
      const g = name === 'keim' ? .7 + wuchs * 2 : .45 + wuchs * .55; q.pflanze.gr(g, g * (1 + .02 * Math.sin(t * 2 + i))).setRotation(Math.sin(t * 1.3 + i) * .03);
    });
    this.sprenger.forEach((o, i) => { o.gr(Math.cos(t * 5), 1); if (o.visible && hier === 'garten' && Math.random() < .12) this.tropfen(o.x + (Math.random() - .5) * 220); });
    this.kunden.forEach(k => { if (k) { k.c.rotation = Math.sin(t * 3 + k.c.x) * .02; k.karte.list[3].setScale(Math.max(0, k.geduld / WERTE2.kundeGeduld), 1); } });
    this.gaeste.forEach((q, i) => q.setRotation(Math.sin(t * 2 + i * 1.7) * .025));
    const f = FESTE[s.fest], f2 = this.fehlt(), voll = f ? 1 - Object.values(f2).reduce((a, n) => a + n, 0) / Object.values(f.braucht).reduce((a, n) => a + n, 0) : 1, platz = this.mahl.length * Math.min(5, s.fest + 1) / 5;
    this.mahl.forEach((m, i) => m.setVisible(i < platz * voll));
    this.festSchild.list[1].setText(!s.king ? 'Festmahl nur beim Knödel King. Kauf erst alles von Ladenseite 1!' : s.wunschRest ? `Festmahl ${s.fest + 1} von ${FESTE.length}: noch ${s.wunschRest} Sonderwünsche. Geh zu dem Gast, der ruft` : f ? `Festmahl ${s.fest + 1} von ${FESTE.length}. Es fehlen: ` + Object.entries(f2).map(([a, n]) => a === 'knoedel' ? `${n} ohne Füllung` : `${n} mit ${OBST[a].name}`).join(', ') : 'Alle sind satt. Weiter geht es rechts in der Fabrik!').setFontSize((Object.keys(f2).length > 2 ? 14.5 : s.wunschRest ? 17.5 : 19) * STIL.groesser);
  },
  schiesse(n) {   // Kanone schießt verkaufte Knödel zum Schloss auf dem Hügel
    ton({ von: 120, bis: 40, dauer: .3, form: 'square', laut: .12 });
    for (let i = 0; i < Math.min(n, 7); i++) { const k = bild(this, 'knoedel', -190, MASS.boden - 24).setDepth(35), a = { t: 0 }, zx = -480 + Math.random() * 40, zy = MASS.boden - 120 - Math.random() * 50; this.tweens.add({ targets: a, t: 1, duration: 650, delay: i * 50, onUpdate: () => k.active && k.setPosition(-190 + (zx + 190) * a.t, MASS.boden - 24 + (zy - MASS.boden + 24) * a.t - 150 * Math.sin(a.t * Math.PI)).gr(1 - a.t * .6), onComplete: () => k.destroy() }); }
  }
});
