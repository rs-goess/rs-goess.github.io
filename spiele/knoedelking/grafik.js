// Papptheater: jedes Teil wird einmal als bemalte, ausgeschnittene Pappe in eine Textur gezeichnet.
const K = window.SCHAERFE ?? Math.min(2, Math.max(1, Math.ceil(innerWidth * devicePixelRatio / 240) / 4));   // Schärfe: Bildpunkte je Spielpunkt
const RAND = 10;
let zufall = 7;
const z01 = () => (zufall = zufall * 16807 % 2147483647) / 2147483647;   // immer gleicher Zufall, damit Teile gleich aussehen
const wackel = n => { const z = z01(); return STILE[STIL.art].glatt ? 0 : (z - .5) * 2 * n; };

// Umrisse: leicht krumm, wie mit der Schere
const eck = (x, y, b, h, r = 1.2) => [[x, y], [x + b * .5, y], [x + b, y], [x + b, y + h * .5], [x + b, y + h], [x + b * .5, y + h], [x, y + h], [x, y + h * .5]].map(([a, c]) => [a + wackel(r), c + wackel(r)]);
const oval = (x, y, rx, ry = rx, n = 16) => Object.assign(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + wackel(.025); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }), { rund: true });
const zacken = (x, y, r1, r2, n) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI - Math.PI / 2, r = i % 2 ? r1 : r2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
function weg(c, p) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }

function pappe(c, p, farbe, { rand = 2.5, schatten = 1, striche = .07 } = {}) {
  const stil = STILE[STIL.art];
  if (stil.male) return stil.male(c, p, farbe, { rand, schatten });
  c.save();
  c.lineJoin = 'round';
  if (schatten) { c.shadowColor = 'rgba(50,32,14,.38)'; c.shadowOffsetX = 2 * K * schatten; c.shadowOffsetY = 3 * K * schatten; c.shadowBlur = 3 * K; }
  weg(c, p);
  c.fillStyle = c.strokeStyle = FARBE.kante; c.lineWidth = rand * 2;
  if (rand) c.stroke();
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = farbe; c.fill(); c.clip();
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (let i = 0, n = Math.min(70, 6 + (x1 - x0) * (y1 - y0) / 900); i < n; i++) {   // Pinselstriche
    const y = y0 + z01() * (y1 - y0), x = x0 + z01() * (x1 - x0) * .7, l = (x1 - x0) * (.25 + z01() * .5);
    c.strokeStyle = i % 2 ? `rgba(255,255,255,${striche * 1.6})` : `rgba(40,20,0,${striche})`; c.lineWidth = 2 + z01() * 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + wackel(4)); c.stroke();
  }
  c.restore();
}
function klammer(c, x, y, r = 3.4) {   // Musterklammer als Gelenk
  c.fillStyle = '#a87a1f'; c.beginPath(); c.arc(x + .6, y + .9, r, 0, 7); c.fill();
  c.fillStyle = '#f2cf6b'; c.beginPath(); c.arc(x, y, r * .85, 0, 7); c.fill();
  c.strokeStyle = '#8a641a'; c.lineWidth = .9; c.beginPath(); c.moveTo(x - r * .5, y); c.lineTo(x + r * .5, y); c.stroke();
}
const tint = f => STILE[STIL.art].schriftfarbe?.(f) ?? f;
function linie(c, p, farbe = FARBE.tinte, dicke = 2) { c.strokeStyle = tint(farbe); c.lineWidth = STIL.art === 'pixel' && dicke > 1.6 ? Math.max(PIXEL, dicke) : dicke; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
function wort(c, t, x, y, g, farbe = FARBE.tinte) {
  const los = c => { c.font = `${g * STIL.groesser}px ${STIL.titel}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tint(farbe); if (STILE[STIL.art].nacht) { c.shadowColor = tint(farbe); c.shadowBlur = 4 * K; } c.fillText(t, x, y); c.shadowBlur = 0; };
  c.spaeter ? c.spaeter.push(los) : los(c);   // im Pixel-Stil kommt Schrift erst nach dem Vergrößern, sonst ist sie unlesbar
}
function herz(c, x, y, r) { c.fillStyle = FARBE.feuer; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * .3, x - r * .9, y - r * 1.5, x, y - r * .5); c.bezierCurveTo(x + r * .9, y - r * 1.5, x + r * 2, y - r * .3, x, y + r); c.fill(); }

// Ein Teil auf eine Leinwand malen. In male() gelten Spielpunkte, (0,0) ist die linke obere Ecke des Teils.
function leinwand(b, h, male) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = Math.ceil((b + RAND * 2) * K); cv.height = Math.ceil((h + RAND * 2) * K);
  const richte = (c, k) => { c.scale(k, k); c.translate(RAND, RAND); };
  if (!STILE[STIL.art].pixel) { richte(c, K); male(c); return cv; }
  const klein = document.createElement('canvas'), d = klein.getContext('2d', { willReadFrequently: true });
  klein.width = Math.ceil((b + RAND * 2) / PIXEL); klein.height = Math.ceil((h + RAND * 2) / PIXEL);
  richte(d, 1 / PIXEL); d.spaeter = []; male(d);
  const p = d.getImageData(0, 0, klein.width, klein.height), a = p.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0;
  d.putImageData(p, 0, 0);
  c.imageSmoothingEnabled = false; c.drawImage(klein, 0, 0, klein.width * PIXEL * K, klein.height * PIXEL * K);
  richte(c, K); d.spaeter.forEach(f => f(c));
  return cv;
}
function teil(szene, name, b, h, male) {
  if (szene.textures.exists(name)) return;
  TEILE[name] = [b, h, male];
  szene.textures.addCanvas(name, leinwand(b, h, male));
}
// Bild hinstellen. (px, py) ist der Drehpunkt in Spielpunkten des Teils, ohne Angabe die Mitte. gr(x, y) ändert die Größe.
function bild(szene, name, x, y, px, py) {
  const i = szene.add.image(x, y, name), b = i.width / K, h = i.height / K;
  if (px !== undefined) i.setOrigin((px + RAND) / b, (py + RAND) / h);
  i.gr = (sx, sy = sx) => i.setScale(sx / K, sy / K);
  return i.gr(1);
}
function schild(szene, b, h, farbe = 'gold') {
  const n = `schild-${b}-${h}-${farbe}`;
  teil(szene, n, b, h, c => pappe(c, eck(0, 0, b, h, 1.8), FARBE[farbe], { rand: 3 }));
  return n;
}

function maleAlles(s) {
  const T = (n, b, h, f) => teil(s, n, b, h, f), F = FARBE;
  // --- Bäcker: Rechtecke, Zackenpony, schiefer Mund, zu kurzes Shirt
  T('kopf', 46, 66, c => {
    pappe(c, eck(16, 50, 14, 15), F.haut);
    pappe(c, oval(23, 32, 20, 26), F.haut);
    pappe(c, [[2, 27], [4, 10], [14, 1], [30, 0], [42, 9], [44, 27], [36, 17], [29, 29], [21, 16], [13, 28], [9, 17]], F.gold, { rand: 1.5, schatten: .5 });
    for (const [x, r] of [[14, 6.5], [32, 7.2]]) { c.fillStyle = '#fff'; c.strokeStyle = F.tinte; c.lineWidth = 1.8; c.beginPath(); c.arc(x, 35, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = F.tinte; c.beginPath(); c.arc(x + 1.5, 36, 2.6, 0, 7); c.fill(); }
    c.fillStyle = F.feuer; c.strokeStyle = F.tinte; c.lineWidth = 1.5; weg(c, [[13, 47], [34, 44], [30, 52], [19, 53]]); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(20, 46.4, 8, 2.6);
  });
  for (const [n, f] of [['rumpf', F.shirt], ['rumpf-rot', '#e8705a'], ['rumpf-gold', '#f4c93f']]) T(n, 50, 58, c => {
    pappe(c, [[0, 1], [25, 0], [50, 1], [49, 30], [50, 57], [38, 52], [25, 50], [12, 52], [0, 57]], f);
    wort(c, 'I', 16, 20, 15); herz(c, 31, 20, 6.5); wort(c, 'Knödel', 25, 39, 10.5);
  });
  T('bauch', 46, 34, c => { pappe(c, oval(23, 16, 22, 15), F.haut); c.fillStyle = F.tinte; c.beginPath(); c.arc(23, 21, 1.7, 0, 7); c.fill(); });
  T('huefte', 44, 18, c => pappe(c, eck(0, 0, 44, 18), F.tinte, { striche: .15 }));
  T('oberarm', 18, 34, c => { pappe(c, eck(3, 10, 12, 24), F.haut); pappe(c, eck(0, 0, 18, 22), F.shirt); klammer(c, 9, 7); });
  T('unterarm', 16, 36, c => { pappe(c, eck(2, 0, 12, 26), F.haut); pappe(c, oval(8, 29, 7.5), F.haut, { schatten: .5 }); klammer(c, 8, 4, 2.8); });
  T('oberbein', 20, 34, c => { pappe(c, eck(0, 0, 20, 34), F.tinte, { striche: .15 }); klammer(c, 10, 6); });
  T('unterbein', 32, 36, c => { pappe(c, eck(2, 0, 17, 30), F.tinte, { striche: .15 }); pappe(c, [[0, 27], [20, 27], [31, 32], [31, 36], [0, 36]], '#7d6a58', { schatten: .5 }); klammer(c, 10, 5, 2.8); });
  // --- Werkzeuge, Griff oben bei (…, 4)
  const stiel = (c, x, l) => pappe(c, eck(x - 3, 0, 6, l, .5), '#8a6238', { rand: 1.5 });
  const hacke = (n, f) => T(n, 44, 74, c => { stiel(c, 12, 66); pappe(c, [[6, 54], [18, 53], [32, 57], [43, 70], [30, 69], [16, 66], [6, 66]], f, { rand: 2 }); });
  hacke('anfang', F.grau); hacke('gold', F.gold); hacke('dia', F.dia);
  T('sichel', 96, 124, c => { stiel(c, 12, 104); pappe(c, [[6, 96], [22, 94], [50, 97], [74, 78], [86, 48], [90, 26], [95, 54], [88, 88], [66, 112], [40, 120], [6, 110]], F.grau, { rand: 2 }); });
  T('klatsche', 38, 92, c => { stiel(c, 19, 56); pappe(c, [[4, 54], [19, 50], [34, 54], [37, 74], [30, 90], [8, 90], [1, 74]], F.feuer); for (let i = 8; i < 36; i += 7) { linie(c, [[i, 56], [i, 87]], F.kante, 1.3); linie(c, [[4, 49 + i], [34, 49 + i]], F.kante, 1.3); } });
  T('laser', 26, 128, c => { pappe(c, eck(8, 28, 10, 100, .6), F.laser, { rand: 2 }); linie(c, [[13, 34], [13, 122]], '#d8f7dc', 3); pappe(c, eck(6, 0, 14, 28), F.tinte); pappe(c, eck(1, 24, 24, 8), F.grau); });
  // --- Bühne
  T('himmelbild', 980, 760, c => STILE[STIL.art].himmel(c, 980, 760));
  T('rauch', 34, 30, c => pappe(c, oval(17, 15, 15, 13, 10), '#eef1f1', { rand: 1.5, schatten: .3 }));
  // Knödelschloss: neun Stücke, für jeden Kauf eines
  T('schloss-mauer', 150, 44, c => { pappe(c, [[0, 8], [12, 8], [12, 0], [26, 0], [26, 8], [44, 8], [44, 0], [58, 0], [58, 8], [92, 8], [92, 0], [106, 0], [106, 8], [124, 8], [124, 0], [138, 0], [138, 8], [150, 8], [150, 44], [0, 44]], F.brei, { schatten: .5 }); for (const x of [22, 48, 104, 128]) { c.fillStyle = F.knoedel; c.fillRect(x - 3, 20, 7, 12); } });
  T('schloss-tor', 30, 34, c => { pappe(c, [[0, 34], [0, 14], [5, 4], [15, 0], [25, 4], [30, 14], [30, 34]], F.holz, { schatten: .4 }); linie(c, [[15, 3], [15, 33]], F.knoedel, 2); });
  T('schloss-turm', 34, 84, c => { pappe(c, eck(4, 10, 26, 74), F.brei, { schatten: .5 }); pappe(c, [[0, 12], [0, 2], [8, 2], [8, 6], [13, 6], [13, 2], [21, 2], [21, 6], [26, 6], [26, 2], [34, 2], [34, 12]], F.brei, { rand: 2, schatten: .4 }); c.fillStyle = F.knoedel; c.fillRect(14, 30, 7, 13); });
  T('schloss-haupt', 54, 116, c => { pappe(c, eck(4, 12, 46, 104), F.brei, { schatten: .5 }); pappe(c, [[0, 14], [0, 2], [10, 2], [10, 7], [21, 7], [21, 2], [33, 2], [33, 7], [44, 7], [44, 2], [54, 2], [54, 14]], F.brei, { rand: 2, schatten: .4 }); c.fillStyle = F.knoedel; for (const [x, y] of [[14, 34], [33, 34], [23, 60]]) c.fillRect(x, y, 8, 15); });
  T('schloss-dach', 40, 30, c => pappe(c, [[0, 30], [20, 0], [40, 30]], F.shirt, { schatten: .4 }));
  T('schloss-knoedel', 54, 50, c => { pappe(c, oval(27, 25, 25, 23), F.knoedel, { schatten: .5 }); linie(c, [[14, 15], [25, 8]], '#c98d5b', 4); });
  T('schloss-fahne', 40, 44, c => { linie(c, [[4, 44], [4, 2]], F.tinte, 2.5); pappe(c, [[5, 2], [38, 8], [28, 14], [38, 22], [5, 22]], F.feuer, { rand: 1.5, schatten: .4 }); });
  T('sonne', 120, 120, c => { pappe(c, zacken(60, 60, 44, 59, 14), F.gold, { rand: 3 }); pappe(c, oval(60, 60, 36), '#f6cf62', { rand: 1.5, schatten: .5 }); });
  T('wolke', 150, 54, c => pappe(c, [...oval(40, 34, 38, 18, 12).slice(1, 8), ...oval(66, 24, 32, 23, 14).slice(7, 14), ...oval(112, 32, 36, 20, 14).slice(9), ...oval(112, 32, 36, 20, 14).slice(0, 4)], '#fbfdfb', { rand: 2 }));
  T('huegel1', 1000, 150, c => pappe(c, [[0, 160], [0, 70], [90, 40], [200, 22], [310, 48], [420, 84], [540, 52], [670, 20], [800, 34], [900, 62], [1000, 48], [1000, 160]], '#c3d6b4', { rand: 3 }));
  T('huegel2', 1000, 120, c => pappe(c, [[0, 130], [0, 58], [120, 76], [260, 58], [390, 26], [500, 14], [610, 36], [740, 66], [860, 48], [1000, 22], [1000, 130]], F.gruen, { rand: 3 }));
  T('boden', 1000, 330, c => { pappe(c, [[0, 0], ...Array.from({ length: 24 }, (_, i) => [i * 43.5, wackel(2.5)]), [1000, 330], [0, 330]], F.pappe, { rand: 3, striche: .05 }); for (let y = 18; y < 330; y += 9) linie(c, [[0, y], [1000, y]], 'rgba(120,80,40,.10)', 1.5); });
  T('leiste', 980, 74, c => pappe(c, [[0, 0], [980, 0], [980, 54], ...Array.from({ length: 49 }, (_, i) => [980 - i * 20, i % 2 ? 72 : 56]), [0, 54]], F.shirt, { rand: 3 }));
  T('vorhang', 500, 760, c => {
    pappe(c, eck(0, 0, 500, 760, 0), F.shirt, { rand: 0 });
    for (let x = 0; x < 500; x += 50) { const g = c.createLinearGradient(x, 0, x + 50, 0); g.addColorStop(0, 'rgba(20,50,80,.34)'); g.addColorStop(.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(20,50,80,.34)'); c.fillStyle = g; c.fillRect(x, 0, 50, 760); }
    for (let y = 40; y < 760; y += 90) for (let x = 25; x < 500; x += 100) { c.fillStyle = F.knoedel; c.globalAlpha = .85; c.beginPath(); c.arc(x + (y / 90 % 2 > 1 ? 50 : 0), y, 11, 0, 7); c.fill(); } c.globalAlpha = 1;
  });
  // --- Maschine
  T('maschine', 130, 150, c => {
    pappe(c, eck(0, 0, 130, 150, 2), F.grau, { rand: 3 });
    pappe(c, eck(14, 12, 102, 26), F.hell, { rand: 1, schatten: .4 }); wort(c, 'Maschine', 65, 26, 15);
    for (const [x, y] of [[8, 8], [122, 8], [8, 142], [122, 142]]) klammer(c, x, y, 3);
    c.fillStyle = F.tinte; c.beginPath(); c.arc(65, 78, 31, 0, 7); c.fill();
    pappe(c, eck(94, 122, 36, 14), F.tinte, { rand: 1.5, schatten: .4 });
  });
  T('trichter', 110, 46, c => pappe(c, [[0, 0], [110, 0], [72, 45], [38, 45]], '#8ea1a4', { rand: 3 }));
  T('zahnrad', 58, 58, c => { pappe(c, zacken(29, 29, 19, 28, 9), F.gold, { rand: 1.5, schatten: .5 }); klammer(c, 29, 29, 5); });
  T('ruehrer', 60, 40, c => { pappe(c, eck(26, 0, 8, 34), F.holz, { rand: 1.5 }); pappe(c, oval(30, 32, 28, 8), F.brei, { rand: 2 }); });
  // --- Ofen
  T('ofen', 160, 176, c => {
    pappe(c, eck(104, 0, 26, 40), F.ziegel, { rand: 3 });
    pappe(c, eck(0, 26, 160, 150, 2), F.ziegel, { rand: 3 });
    for (let y = 40, r = 0; y < 172; y += 15, r++) { linie(c, [[4, y], [156, y]], 'rgba(90,45,20,.28)', 1.5); for (let x = r % 2 ? 14 : 30; x < 156; x += 32) linie(c, [[x, y], [x, y + 15]], 'rgba(90,45,20,.28)', 1.5); }
    const bogen = (r, u) => [[80 - r, u], ...Array.from({ length: 13 }, (_, i) => [80 - Math.cos(i / 12 * Math.PI) * r, 90 - Math.sin(i / 12 * Math.PI) * r]), [80 + r, u]];
    pappe(c, bogen(58, 134), '#8f5a38', { rand: 2, schatten: .4 });
    c.fillStyle = F.tinte; weg(c, bogen(49, 130)); c.fill();
    pappe(c, eck(28, 143, 104, 25), '#5d3d29', { rand: 2, schatten: .4 });
    for (let x = 36; x < 122; x += 15) linie(c, [[x, 164], [x + 11, 147]], '#c08a5c', 3);
  });
  const flamme = (n, f, h, zahl) => T(n, 92, h, c => { const p = [[0, h]]; for (let i = 0; i <= zahl * 2; i++) p.push([i * 92 / zahl / 2, i % 2 ? h * (.12 + .5 * Math.abs(i / zahl - 1) ** 1.6) : h * (.5 + .3 * Math.abs(i / zahl - 1))]); p.push([92, h]); pappe(c, p, f, { rand: 0, schatten: .4 }); });
  flamme('flamme1', F.feuer, 84, 5); flamme('flamme2', F.gold, 58, 6); flamme('flamme3', '#f9e7a4', 30, 7);
  T('flammensymbol', 50, 56, c => { pappe(c, [[6, 56], [0, 34], [12, 40], [14, 16], [24, 26], [30, 0], [38, 26], [46, 20], [50, 42], [42, 56]], F.feuer); pappe(c, [[15, 56], [14, 42], [21, 46], [27, 28], [32, 44], [38, 40], [35, 56]], F.gold, { rand: 0, schatten: 0 }); });
  T('blasebalg', 84, 46, c => { pappe(c, eck(0, 26, 26, 8), F.grau, { rand: 2 }); pappe(c, [[20, 30], [34, 12], [74, 4], [74, 42], [34, 40]], F.feuer, { rand: 2.5 }); for (const x of [44, 54, 64]) linie(c, [[x, 11], [x, 39]], F.tinte, 1.5); pappe(c, [[30, 12], [82, 0], [83, 7], [32, 18]], F.holz, { rand: 2 }); pappe(c, [[30, 36], [82, 40], [83, 46], [32, 42]], F.holz, { rand: 2 }); });
  T('platz', 88, 20, c => { pappe(c, eck(0, 0, 88, 20), F.hell, { rand: 1.5 }); for (let i = 0; i < 5; i++) pappe(c, oval(14 + i * 15, 10, 6), F.knoedel, { rand: 0, schatten: 0 }); });
  T('stern', 50, 50, c => pappe(c, zacken(25, 26, 11, 24, 5), F.gold, { rand: 2.5 }));
  // --- Tisch, Kasse, Feld
  T('tisch', 420, 320, c => {
    pappe(c, eck(10, 10, 400, 320, 2), F.holz, { rand: 3 });
    for (let x = 60; x < 400; x += 58) linie(c, [[x, 14], [x + wackel(3), 320]], 'rgba(70,38,12,.28)', 2);
    pappe(c, eck(0, 0, 420, 15), '#dba56b', { rand: 3 });
    pappe(c, eck(232, 26, 160, 28), F.hell, { rand: 1.5, schatten: .5 }); wort(c, 'Fertige Knödel', 312, 41, 14);
  });
  T('kasse', 72, 56, c => { pappe(c, eck(8, 0, 56, 22), F.hell); wort(c, 'Kasse', 36, 12, 13); pappe(c, eck(0, 20, 72, 36), F.gold, { rand: 3 }); for (let i = 0; i < 8; i++) { c.fillStyle = tint(F.tinte); c.fillRect(12 + i % 4 * 13, 28 + (i > 3 ? 12 : 0), 8, 7); } });
  T('halm', 18, 78, c => { linie(c, [[9, 78], [9, 24]], '#c08f34', 3); for (let i = 0; i < 4; i++) for (const r of [-1, 1]) pappe(c, oval(9 + r * 4, 10 + i * 8, 4, 6.5, 8), F.gold, { rand: .8, schatten: .3 }); pappe(c, oval(9, 4, 3.4, 6, 8), F.gold, { rand: .8, schatten: .3 }); });
  T('acker', 372, 34, c => { pappe(c, [[0, 6], ...Array.from({ length: 19 }, (_, i) => [i * 20.6, i % 2 ? 0 : 7]), [372, 34], [0, 34]], '#8a6238', { rand: 3 }); });
  // --- Fliegen am Faden
  const fliege = (n, m, f) => T(n, 62 * m, 40 * m, c => {
    c.scale(m, m);
    for (const x of [22, 32, 42]) linie(c, [[x, 28], [x - 3, 39]], F.tinte, 2);
    pappe(c, oval(36, 20, 24, 14), f, { striche: .2, rand: 2 }); for (const x of [38, 47]) linie(c, [[x, 9], [x + 1, 31]], 'rgba(255,248,230,.5)', 2.5);
    pappe(c, oval(13, 18, 12), F.tinte, { rand: 2 }); c.fillStyle = F.feuer; c.beginPath(); c.arc(8, 15, 5, 0, 7); c.arc(17, 14, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(7, 13.5, 1.5, 0, 7); c.arc(16, 12.5, 1.5, 0, 7); c.fill();
  });
  fliege('fliege', 1, F.tinte); fliege('brummer', 1.6, '#4a3340');
  T('fluegel', 18, 34, c => { c.globalAlpha = .85; pappe(c, oval(9, 16, 8.5, 16), '#f4fafa', { rand: 1, schatten: .4 }); linie(c, [[9, 31], [9, 8]], '#a9bcc0', 1); });
  // --- Kleinkram
  T('knoedel', 26, 26, c => { pappe(c, oval(13, 13, 12, 11.5, 12), F.knoedel, { rand: 1.6, schatten: .5 }); linie(c, [[8, 8], [13, 6]], '#c98d5b', 2.4); });
  T('knoedelgesicht', 92, 88, c => { pappe(c, oval(46, 44, 44, 42, 18), F.knoedel, { rand: 3 }); linie(c, [[20, 22], [38, 12]], '#c98d5b', 5); for (const x of [32, 60]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 40, 9, 0, 7); c.fill(); c.fillStyle = F.tinte; c.beginPath(); c.arc(x + 2, 42, 4, 0, 7); c.fill(); } linie(c, [[34, 62], [46, 66], [60, 60]], F.tinte, 3.5); });
  T('teig', 60, 44, c => pappe(c, oval(30, 24, 28, 19), F.brei, { rand: 2.5 }));
  T('taler', 32, 32, c => { pappe(c, oval(16, 16, 15), F.gold, { rand: 1.5, schatten: .5 }); c.strokeStyle = '#a87a1f'; c.lineWidth = 1.5; c.beginPath(); c.arc(16, 16, 11.5, 0, 7); c.stroke(); wort(c, '$', 16, 17, 15, '#6d4a10'); });
  T('krone', 110, 74, c => { pappe(c, [[8, 72], [0, 16], [28, 42], [55, 0], [82, 42], [110, 16], [102, 72]], F.gold, { rand: 3.5 }); for (const [x, y] of [[24, 60], [55, 58], [86, 60]]) pappe(c, oval(x, y, 7, 7, 10), F.knoedel, { rand: 1, schatten: .4 }); });
  T('fetzen', 12, 9, c => pappe(c, [[0, 2], [6, 0], [12, 4], [8, 9], [2, 8]], F.kante, { rand: 0 }));
  for (const [n, p] of [['pfeil', [[40, 4], [40, 46], [6, 25]]], ['hand', [[8, 50], [4, 26], [10, 22], [13, 30], [13, 6], [20, 5], [22, 24], [24, 1], [31, 1], [31, 24], [35, 5], [41, 7], [39, 28], [45, 18], [50, 22], [42, 42], [38, 50]]]]) T(n, 50, 50, c => { pappe(c, p, n === 'hand' ? F.haut : F.tinte, { rand: 2, schatten: .4 }); if (n === 'hand') for (const l of [[[13, 28], [14, 36]], [[22, 22], [22, 33]], [[31, 22], [30, 33]], [[39, 27], [36, 35]]]) linie(c, l, '#a8683a', 1.7); });
  T('rundknopf', 112, 112, c => pappe(c, oval(56, 56, 54, 54, 22), F.hell, { rand: 4 }));
  T('ton', 30, 26, c => { c.fillStyle = tint(F.tinte); weg(c, [[0, 8], [7, 8], [15, 1], [15, 25], [7, 18], [0, 18]]); c.fill(); for (const r of [5, 10]) { c.strokeStyle = tint(F.tinte); c.lineWidth = STIL.art === 'pixel' ? 3 : 2.5; c.beginPath(); c.arc(16, 13, r, -.9, .9); c.stroke(); } });
  // --- Handy
  T('handy', 340, 500, c => { pappe(c, eck(0, 0, 340, 500, 2), F.tinte, { rand: 4, striche: .15 }); pappe(c, oval(170, 484, 9), '#55525f', { rand: 0, schatten: 0 }); });
  T('clipgrund', 304, 436, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 304, 436); });
  T('treppe', 240, 130, c => pappe(c, [[0, 0], [60, 0], [60, 32], [120, 32], [120, 64], [180, 64], [180, 96], [240, 96], [240, 130], [0, 130]], F.holz));
  T('uhr', 90, 90, c => { pappe(c, oval(45, 45, 43), F.hell, { rand: 4 }); linie(c, [[45, 45], [45, 18]], F.tinte, 5); linie(c, [[45, 45], [62, 54]], F.tinte, 5); });
  T('wand', 36, 220, c => { pappe(c, eck(0, 0, 36, 220), F.ziegel); for (let y = 20; y < 215; y += 20) linie(c, [[2, y], [34, y]], 'rgba(90,45,20,.4)', 2); });
  T('minihandy', 110, 170, c => { pappe(c, eck(0, 0, 110, 170), F.tinte, { rand: 3 }); pappe(c, eck(10, 12, 90, 142), '#9ccfd8', { rand: 0, schatten: 0 }); pappe(c, oval(55, 78, 24), F.knoedel, { rand: 2 }); });
  // --- Titel: jeder Buchstabe ein ausgeschnittenes Stück Pappe
  [...'KnödelKing'].forEach((b, i) => T('buchstabe' + i, 96, 118, c => {
    pappe(c, [[6 + wackel(5), 8 + wackel(6)], [90 + wackel(5), 4 + wackel(5)], [92 + wackel(4), 110 + wackel(6)], [4 + wackel(4), 112 + wackel(5)]], [F.knoedel, F.gold, F.shirt, F.hell, F.feuer][[0, 1, 3, 2, 0, 1, 4, 3, 2, 1][i]], { rand: 4 });
    wort(c, b, 48, 62, 76, [0, 4, 6].includes(i) ? F.hell : F.tinte);
  }));
}
