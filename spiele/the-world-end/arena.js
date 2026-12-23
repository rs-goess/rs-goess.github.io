// Zweite Arena: U-Bahn-Station „Weltende“. Dazu alles, was in beiden Arenen vom Himmel fällt oder am Boden rollt.
// Die Steige sind Hindernisse wie die Autos, der Zug fährt hinter ihnen auf dem Gleis.
const STEIGE = [[430, 520], [1430, 540]], AUTOMATEN = [1560];
function ubahnWand(c, t) {
  wuerfel.sow(['ubahn' + t]); const P = GRAU, z = wuerfel;
  c.fillStyle = P.d; c.fillRect(0, -200, 800, 900);
  flaeche(c, kasten(-10, 60, 820, 420), P.haeuser[0], { rand: 0 });
  c.fillStyle = P.d; for (let y = 84; y < 470; y += 24) { c.fillRect(0, y, 800, 1.6); for (let x = (y / 24 | 0) % 2 * 24; x < 800; x += 48) c.fillRect(x, y - 24, 1.6, 24); }                     // Fliesen
  for (let i = 0; i < 26; i++) { const x = Math.floor(z.frac() * 16) * 48, y = 60 + Math.floor(z.frac() * 16) * 24; c.fillStyle = z.frac() < .4 ? P.glas : P.haeuser[2]; c.fillRect(x + 2, y + 2, 44, 21); }
  flaeche(c, kasten(-10, 104, 820, 58), P.d, { rand: 2 }); flaeche(c, kasten(-10, 110, 820, 46), P.l, { rand: 0 });
  c.font = '900 34px "Linolschnitt","Trebuchet MS",Arial,sans-serif'; c.textAlign = 'center'; c.fillStyle = P.tuer; c.fillText('Weltende', 400, 145); c.font = '900 19px "Linolschnitt","Trebuchet MS",Arial,sans-serif'; c.fillText(['Endstation', 'Bitte alle aussteigen', 'Kein Ausgang'][t], 120, 141); c.fillText(['Ersatzverkehr mit Särgen', 'Umsteigen zwecklos', 'Endstation'][t], 665, 141);
  // Gewölbe mit Rohren und Lampen
  flaeche(c, kasten(-10, -210, 820, 268), P.glas, { rand: 2.5 }); c.fillStyle = P.d; for (let x = 0; x < 800; x += 100) { c.fillRect(x, -210, 5, 266); }
  for (const [y, h] of [[-20, 15], [6, 9], [26, 18]]) flaeche(c, kasten(-10, y, 820, h), P.haeuser[1], { rand: 2, licht: P.l, von: 'links', dichte: 4, tiefe: .02 });
  for (const x of [200, 600]) { flaeche(c, kasten(x - 74, 52, 148, 15), z.frac() < .35 ? P.haeuser[0] : '#E6E8D0', { rand: 2 }); }
  // Plakate
  const plakate = [['Zombie-', 'Zumba', 'jeden Di'], ['Hirn', 'to go', 'nur heute'], ['Suche', 'Bein', 'links'], ['Zahnarzt?', 'Zu spät!', '1 Zahn frei'], ['Tanztee', '1000', 'Tote'], ['Bitte', 'nicht', 'beißen']];
  [[70, 0], [560, 1]].forEach(([x, k]) => {
    const p = plakate[t * 2 + k], w = z.realInRange(-.03, .03); c.save(); c.translate(x + 75, 270); c.rotate(w);
    flaeche(c, kasten(-72, -86, 144, 176), P.sonne, { rand: 2.5, a: 1 }); flaeche(c, kasten(-62, 20, 124, 58), P.fern, { rand: 0 }); c.fillStyle = P.tuer; c.font = '900 29px "Linolschnitt","Trebuchet MS",Arial'; c.fillText(p[0], 0, -48); c.fillText(p[1], 0, -12); c.font = '900 21px "Linolschnitt","Trebuchet MS",Arial'; c.fillText(p[2], 0, 57);
    c.restore();
  });
  // Pfeiler
  for (const x of [330, 728]) { flaeche(c, kasten(x, 56, 44, 424), P.haeuser[1], { rand: 2.5, licht: P.l, dichte: 13, tiefe: .3 }); flaeche(c, kasten(x - 9, 56, 62, 20), P.haeuser[2], { rand: 2 }); flaeche(c, kasten(x - 6, 446, 56, 30), P.haeuser[2], { rand: 2 }); }
  c.fillStyle = P.d; for (let i = 0; i < 7; i++) { const x = z.between(0, 780), y = z.between(170, 440); kerbe(c, x, y, x + z.between(10, 40), y + z.between(14, 50), 2); }
  flaeche(c, kasten(-10, 440, 820, 50), P.tuer, { rand: 2 });   // Graben hinter dem Gleis
}
function arenaBilder(s) {
  const D = '#36413D', L = '#7C8A80', F_ = '#4C5954';
  for (let t = 0; t < 3; t++) {
    bild(s, 'ubahn' + t, 800, 680, c => { c.translate(0, 200); ubahnWand(c, t); }, QB);
    bild(s, 'gleis' + t, 800, 290, c => {
      wuerfel.sow(['gleis' + t]); c.fillStyle = TINTE; c.fillRect(0, 8, 800, 290); c.fillStyle = '#46554F'; for (let i = 0; i < 210; i++) { pfad(c, oval(rnd(0, 800), rnd(26, 285), rnd(2, 6), rnd(1.5, 3.5), 6)); c.fill(); }
      for (let x = 10; x < 800; x += 50) flaeche(c, kasten(x, 13, 30, 9), F_, { rand: 1.4, a: .8 }); flaeche(c, kasten(-10, 5, 820, 6), '#93A096', { rand: 1.8 });
      for (let x = -10; x < 800; x += 80) flaeche(c, [[x, 62], [x + 44, 62], [x + 40, 74], [x - 6, 74]], '#46554F', { rand: 1.4, a: .8 }); flaeche(c, kasten(-10, 52, 820, 7), L, { rand: 1.8 });
    }, QB);
  }
  for (const [i, [, b]] of STEIGE.entries()) bild(s, 'steig' + i, b + 20, 96, c => {
    c.translate(10, 10); flaeche(c, kasten(6, 14, b - 12, 62), F_, { rand: 2.5, licht: L, dichte: 9, tiefe: .06 }); c.fillStyle = D; for (let x = 40; x < b - 20; x += 64) c.fillRect(x, 18, 3, 54);
    flaeche(c, kasten(0, 0, b, 15), '#A9B39C', { rand: 2.5 }); c.fillStyle = D; for (let x = 8; x < b - 8; x += 22) c.fillRect(x, 4, 12, 3.4);
  }, QB);
  bild(s, 'automat', 84, 112, c => { c.translate(6, 6); flaeche(c, kasten(0, 0, 70, 100), F_, { rand: 3, licht: L, dichte: 7, tiefe: .12 }); flaeche(c, kasten(7, 20, 38, 58), '#C9CDB8', { rand: 2 }); c.fillStyle = D; for (let y = 34; y < 78; y += 15) { c.fillRect(8, y, 36, 2.4); for (const x of [12, 22, 32]) c.fillRect(x, y - 10, 6, 9); } c.fillRect(51, 26, 12, 16); c.fillRect(10, 85, 32, 8); c.font = '900 14px "Linolschnitt",Arial'; c.textAlign = 'center'; c.fillStyle = '#E6E8D0'; c.fillText('HIRN', 35, 15); });
  bild(s, 'zug', 1260, 236, c => {
    c.translate(10, 10); flaeche(c, [[0, 30], [22, 6], [1190, 6], [1226, 40], [1238, 120], [1238, 196], [0, 196]], '#8E9A8C', { rand: 3.5, licht: '#C9CDB8', dichte: 12, tiefe: .03 });
    flaeche(c, kasten(0, 134, 1238, 26), D, { rand: 2 }); for (let x = 30; x < 1080; x += 106) flaeche(c, kasten(x, 34, 82, 78), (x / 106 | 0) % 4 === 2 ? D : '#E6E8D0', { rand: 3 }); flaeche(c, [[1140, 32], [1188, 32], [1214, 60], [1220, 112], [1140, 112]], '#E6E8D0', { rand: 3 });
    for (const x of [348, 772]) { c.fillStyle = TINTE; c.fillRect(x, 20, 3, 176); c.fillRect(x + 62, 20, 3, 176); }
    for (let x = 80; x < 1230; x += 190) { flaeche(c, oval(x, 200, 25, 20), TINTE, { rand: 1 }); flaeche(c, oval(x, 200, 11, 9), L, { rand: 0 }); } flaeche(c, oval(1224, 172, 13, 12), '#F2C230', { rand: 2.5 });
    c.font = '900 30px "Linolschnitt","Trebuchet MS",Arial'; c.textAlign = 'center'; c.fillStyle = '#E6E8D0'; c.fillText('Dieser Zug hält nicht', 560, 158);
  }, QB);
  for (const [n, f] of [['signal', '#51605A'], ['signalRot', '#E4452F']]) bild(s, n, 44, 180, c => { flaeche(c, kasten(18, 40, 8, 134), D, { rand: 2 }); flaeche(c, kasten(7, 4, 30, 54), D, { rand: 2.4 }); flaeche(c, oval(22, 18, 9, 9), f, { rand: 1.6 }); flaeche(c, oval(22, 43, 9, 9), n === 'signal' ? '#C9CDB8' : '#51605A', { rand: 1.6 }); });
  // Fundstücke, Kiste, Druckwelle
  const R = '#E4452F', G = '#F2C230';
  bild(s, 'herz', 40, 38, c => { flaeche(c, [[20, 34], [5, 19], [4, 10], [11, 4], [20, 10], [29, 4], [36, 10], [35, 19]], R, { rand: 2.4, licht: '#FF9A80', dichte: 4 }); }, 3);
  bild(s, 'blitzfund', 40, 40, c => { flaeche(c, oval(20, 20, 17, 17, 18), TINTE, { rand: 1 }); flaeche(c, [[23, 4], [9, 22], [18, 22], [15, 36], [31, 16], [21, 16]], G, { rand: 1.6, licht: '#FFE38A', dichte: 4 }); }, 3);
  bild(s, 'kiste', 58, 46, c => { flaeche(c, kasten(4, 6, 50, 36), '#A8733F', { rand: 2.6, licht: '#D9B68A', dichte: 6 }); for (const y of [16, 30]) flaeche(c, kasten(4, y, 50, 2), '#7A4A25', { rand: 0 }); flaeche(c, [[4, 6], [13, 6], [54, 42], [45, 42]], '#7A4A25', { rand: 1.6 }); flaeche(c, oval(29, 24, 11, 11, 14), G, { rand: 2 }); c.fillStyle = TINTE; c.fillRect(27, 17, 4, 9); c.fillRect(27, 28, 4, 3.6); }, 3);
  bild(s, 'schirm', 84, 64, c => { c.strokeStyle = TINTE; c.lineWidth = 1.6; for (const x of [6, 30, 54, 78]) { c.beginPath(); c.moveTo(x, 30); c.lineTo(42, 62); c.stroke(); } flaeche(c, [[4, 32], [10, 16], [26, 5], [42, 3], [58, 5], [74, 16], [80, 32], [66, 28], [54, 32], [42, 28], [30, 32], [18, 28]], '#C9CDB8', { rand: 2.4, licht: '#FFFFFF', dichte: 5 }); }, 2);
  bild(s, 'druckwelle', 56, 40, c => { flaeche(c, [[2, 36], [14, 24], [22, 28], [28, 10], [38, 2], [50, 8], [46, 14], [53, 24], [50, 36]], '#E6E8D0', { rand: 2.4, licht: '#A9B39C', dichte: 4 }); });
  bild(s, 'schatten', 190, 18, c => { c.fillStyle = '#E4452F'; pfad(c, rauh(oval(95, 9, 88, 6.5, 24), 1)); c.fill(); c.fillStyle = TINTE; pfad(c, rauh(oval(95, 9, 72, 4, 24), 1)); c.fill(); });
}
function ubahn(s) {
  s.himmel = s.add.rectangle(480, 270, 960, 1400, FZ(0x1D2423)).setScrollFactor(0);
  for (let t = 0; t < 3; t++) { gib(s, t * 800, -200, 'ubahn' + t).setOrigin(0); gib(s, t * 800, B - 8, 'gleis' + t).setOrigin(0); }
}
