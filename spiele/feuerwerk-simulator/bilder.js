// Kratzbild: dunkles Papier, darunter eine bunte Schicht. Jede Linie ist ein Kratzer, der Farbe freilegt.
// Alles Feste wird einmal in Texturen gemalt, damit es auf dem Tablet flüssig bleibt.

const MOND = { x: 800, y: 112 };
const BUNT = ['#c8566c', '#dd8f52', '#dcc765', '#74b27e', '#5a90c0', '#9478b8'];

function zufall(n) { return () => (n = (n * 16807) % 2147483647) / 2147483647; }   // immer gleiche Kratzer
function leinwand(sz, name, b, h, m, tu) {
  name = tx(name);
  if (sz.textures.exists(name)) return sz.textures.get(name);
  const t = sz.textures.createCanvas(name, Math.ceil(b * m), Math.ceil(h * m)), c = t.getContext();
  c.scale(m, m); c.lineCap = c.lineJoin = 'round'; tu(c, zufall(name.length * 7919 + b)); t.refresh();
  return t;
}
function bunt(c, b, h = 0) { const v = c.createLinearGradient(0, 0, b, h); BUNT.forEach((f, i) => v.addColorStop(i / 5, f)); return v; }
function strich(c, x1, y1, x2, y2, z, w = 1.5) {   // leicht krumm, wie von Hand
  c.beginPath(); c.moveTo(x1 + (z() - .5) * w, y1 + (z() - .5) * w);
  c.quadraticCurveTo((x1 + x2) / 2 + (z() - .5) * w * 2, (y1 + y2) / 2 + (z() - .5) * w * 2, x2 + (z() - .5) * w, y2 + (z() - .5) * w); c.stroke();
}
function zug(c, p, zu = true) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (zu) c.closePath(); }

const HIMMEL = { x: -112, y: -116, b: 1184, h: 772 }, ERDE = { x: -120, y: 320, b: 1272, h: 450 };
const KAMM = [[-112, 325], [-30, 350], [90, 270], [150, 312], [210, 345], [350, 250], [400, 290], [470, 330], [640, 262], [720, 318], [790, 350], [900, 290], [980, 338], [1072, 310]];

function bilderMalen(sz) {
  for (const k of sz.textures.getTextureKeys()) if (/^\w+:/.test(k) && !k.startsWith(STIL.id + ':')) sz.textures.remove(k);   // alter Stil räumt den Speicher
  leinwand(sz, 'erde', ERDE.b, ERDE.h, 1.25, () => {});
  if (STIL.id !== 'kratz') flachMalen(sz); else kratzMalen(sz);
  const [flaeche, schatten, gesicht] = MALART[STIL.id].mond, schein = MALART[STIL.id].schein;
  for (const boese of [false, true]) leinwand(sz, boese ? 'mondBoese' : 'mond', 84, 84, 2, (c, z) => {
    c.translate(42, 42); c.fillStyle = flaeche; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); if (schein) { c.shadowColor = c.strokeStyle = schatten; c.shadowBlur = 12; c.lineWidth = 3; c.stroke(); c.stroke(); } c.strokeStyle = schatten; c.lineWidth = 1.6; c.save(); c.clip();
    for (let i = 0; i < 34; i++) { const y = -30 + i * 1.9; strich(c, 14 + z() * 6 - Math.abs(y) * .2, y, 36, y + 5, z); }
    c.restore(); c.strokeStyle = gesicht; c.lineWidth = 3; c.fillStyle = gesicht;
    for (const x of [-13, 7]) { if (boese) { c.beginPath(); c.arc(x, -5, 3.5, 0, 7); c.fill(); strich(c, x - 7, x < 0 ? -15 : -9, x + 7, x < 0 ? -9 : -15, z, 0); } else { c.beginPath(); c.arc(x, -7, 5, .2, 2.9); c.stroke(); } }
    c.beginPath(); if (boese) c.arc(-3, 18, 8, 3.5, 5.9); else c.arc(-3, 5, 9, .4, 2.7); c.stroke();
  });
  leinwand(sz, 'rauch', 60, 60, 1.5, (c, z) => { if (STIL.id !== 'kratz') return fleck(c, 30, 30, 29, '#ffffff', .7, 0); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; for (let i = 0; i < 7; i++) { const a = z() * 6; c.beginPath(); c.arc(30 + z() * 16 - 8, 30 + z() * 16 - 8, 6 + z() * 10, a, a + 2.4); c.stroke(); } });
  leinwand(sz, 'schein', 128, 128, 1, c => { const v = c.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, .9], [.25, .45], [.6, .12], [1, 0]].forEach(([p, a]) => v.addColorStop(p, `rgba(255,255,255,${a})`)); c.fillStyle = v; c.fillRect(0, 0, 128, 128); });
  leinwand(sz, 'fels', 130, 260, 1.5, (c, z) => {   // Felswand am rechten Rand, daher kommt das Echo
    const p = [[8, 260], [6, 200], [12, 150], [4, 100], [10, 50], [30, 26], [52, 34], [80, 8], [130, 0], [130, 260]];
    zug(c, p); c.fillStyle = css(STIL.berg); c.fill(); c.save(); c.clip(); c.strokeStyle = css(STIL.kreide); c.globalAlpha = .3; c.lineWidth = 1.6; for (let i = 0; i < 70; i++) { const x = z() * 130, y = z() * 260; strich(c, x, y, x + 8 + z() * 14, y + 16 + z() * 16, z, 3); } c.restore();
    if (MALART[STIL.id].schein) { c.shadowColor = c.strokeStyle = '#25d9ff'; c.shadowBlur = 12; } else c.strokeStyle = css(STIL.kreide); c.lineWidth = 2.6; zug(c, p.slice(0, -1), false); c.stroke();
  });
  teileMalen(sz);
}

function kratzMalen(sz) {
  leinwand(sz, 'himmel', HIMMEL.b, HIMMEL.h, 1.25, (c, z) => {
    c.translate(-HIMMEL.x, -HIMMEL.y); c.fillStyle = css(STIL.papier); c.fillRect(HIMMEL.x, HIMMEL.y, HIMMEL.b, HIMMEL.h);
    c.strokeStyle = bunt(c, 960, 300); c.lineWidth = 1.5;
    for (let i = 0; i < 2300; i++) {               // Himmel kreist um den Mond
      const x = HIMMEL.x + z() * HIMMEL.b, y = HIMMEL.y + z() * 480, a = Math.atan2(y - MOND.y, x - MOND.x) + Math.PI / 2, d = Math.hypot(x - MOND.x, y - MOND.y);
      if (d < 44) continue;
      const l = 7 + z() * 13; c.globalAlpha = .13 + .3 * Math.max(0, 1 - d / 260); strich(c, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, z);
    }
    c.globalAlpha = 1; c.fillStyle = '#201f2c'; zug(c, [...KAMM, [1072, 700], [-112, 700]]); c.fill();
    c.save(); c.clip(); c.lineWidth = 1.6; c.globalAlpha = .34; c.strokeStyle = bunt(c, 960);
    for (let i = 0; i < 900; i++) { const x = HIMMEL.x + z() * HIMMEL.b, y = 250 + z() * 180, l = 8 + z() * 16; strich(c, x, y, x + l * .45, y + l, z); }
    c.restore(); c.globalAlpha = .75; c.lineWidth = 2.4; c.strokeStyle = bunt(c, 960); zug(c, KAMM, false); c.stroke();
  });
  leinwand(sz, 'erdmuster', ERDE.b, ERDE.h, 1.25, (c, z) => {
    c.translate(-ERDE.x, -ERDE.y); c.fillStyle = '#262431'; c.fillRect(ERDE.x, ERDE.y, ERDE.b, ERDE.h);
    c.strokeStyle = bunt(c, 960); c.lineWidth = 1.8;
    for (let i = 0; i < 1100; i++) { const x = ERDE.x + z() * ERDE.b, y = 330 + z() * 440, l = 10 + z() * 24, s = Math.sin(x / 90 + y / 40) * 3; c.globalAlpha = .16 + .3 * z(); strich(c, x, y, x + l, y + s, z); }
    c.globalAlpha = .9; c.strokeStyle = css(STIL.kreide); c.lineWidth = 2; c.fillStyle = '#262431';
    for (let i = 0; i < 22; i++) { const x = 20 + z() * 1000, y = 452 + z() * 200, r = 4 + z() * 7; c.beginPath(); c.ellipse(x, y, r * 1.4, r, z(), 0, 7); c.fill(); c.globalAlpha = .45; c.stroke(); c.globalAlpha = .9; }
    c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * .34, r = 2 + i * .32; c.lineTo(330 + Math.cos(a) * r, 446 + Math.sin(a) * r); } c.stroke();   // Ammonit
    const kx = 590, ky = 448; c.lineWidth = 6; strich(c, kx, ky, kx + 34, ky - 5, z, 0); for (const [x, y] of [[-2, -4], [-2, 4], [36, -9], [36, -1]]) { c.beginPath(); c.arc(kx + x, ky + y, 4.5, 0, 7); c.fillStyle = css(STIL.kreide); c.fill(); }   // Knochen
  });
  leinwand(sz, 'wolke', 170, 60, 2, (c, z) => {
    c.strokeStyle = css(STIL.kreide); c.lineWidth = 2; c.globalAlpha = .5;
    for (const [x, y, r] of [[45, 34, 20], [80, 26, 24], [118, 34, 18]]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + z() * 3, y + z() * 3, r - i * 6, 3.3, 6.1); c.stroke(); }
    strich(c, 22, 44, 142, 44, z);
  });
}

// ---------- Hausteile: in Grautönen gemalt, die Hausfarbe kommt als Tönung dazu ----------
function teileMalen(sz) {
  const G = 24, A = MALART[STIL.id], hell = A.linie, roh = STIL.id === 'kratz', mal = (name, tu) => leinwand(sz, 't-' + name, G, G, 3.5, (c, z) => { if (A.schein) { c.shadowColor = '#ffffff'; c.shadowBlur = A.schein; } tu(c, z); });
  const schraffur = (c, z, a = .5) => { c.save(); c.globalAlpha = a; c.strokeStyle = hell; c.lineWidth = .8; for (let i = -G; i < G; i += 3.2) strich(c, i + z() * 2, G, i + G + z() * 2, 0, z, 1); c.restore(); };
  const block = (c, z, fuellung = A.haus) => { zug(c, [[0, 0], [G, 0], [G, G], [0, G]]); c.fillStyle = fuellung; c.fill(); if (roh) { c.save(); c.clip(); schraffur(c, z, .28); c.restore(); } else if (STIL.id === 'gemalt') { for (let i = 0; i < 5; i++) fleck(c, z() * G, z() * G, 4 + z() * 7, i % 2 ? '#ffffff' : '#a08c94', .22); } else if (STIL.id === 'pixel') { c.fillStyle = '#a6a6a6'; c.fillRect(G - 5, 0, 5, G); c.fillRect(0, G - 4, G, 4); } c.strokeStyle = hell; c.lineWidth = A.dick; c.globalAlpha = .6; strich(c, .6, .6, G - .6, .6, z, .6); strich(c, .6, G - .6, G - .6, G - .6, z, .6); strich(c, .6, .6, .6, G, z, .6); strich(c, G - .6, .6, G - .6, G, z, .6); c.globalAlpha = 1; };
  const kasten = (c, z, x, y, b, h, f) => { c.fillStyle = f; c.fillRect(x, y, b, h); c.strokeStyle = hell; c.lineWidth = 1.2; strich(c, x, y, x + b, y, z, .5); strich(c, x, y + h, x + b, y + h, z, .5); strich(c, x, y, x, y + h, z, .5); strich(c, x + b, y, x + b, y + h, z, .5); };
  mal('wand', (c, z) => { block(c, z); c.strokeStyle = hell; c.lineWidth = 1.2; c.globalAlpha = .7; strich(c, 4, 9, 13, 9, z); strich(c, 11, 16, 20, 16, z); });
  mal('balken', (c, z) => { block(c, z); c.strokeStyle = hell; c.lineWidth = 2; strich(c, 2, 22, 22, 2, z); strich(c, 2, 2, 22, 22, z); });
  mal('fenster', (c, z) => { block(c, z); kasten(c, z, 6, 5, 12, 14, A.glas); c.strokeStyle = '#3a3a3a'; strich(c, 12, 5, 12, 19, z, 0); strich(c, 6, 12, 18, 12, z, 0); });
  mal('tuer', (c, z) => { block(c, z); kasten(c, z, 5, 4, 14, 20, A.tuer); c.strokeStyle = hell; c.lineWidth = .9; strich(c, 10, 6, 10, 23, z); strich(c, 14, 6, 14, 23, z); c.fillStyle = hell; c.beginPath(); c.arc(16.5, 15, 1.2, 0, 7); c.fill(); });
  mal('tor', (c, z) => { block(c, z); kasten(c, z, 2, 4, 20, 20, A.tuer); c.lineWidth = 1; for (const y of [8, 12, 16, 20]) strich(c, 2, y, 22, y, z); });
  const schild = (name, tu) => mal(name, (c, z) => { block(c, z); c.fillStyle = A.schild; c.beginPath(); c.arc(12, 12, 9.5, 0, 7); c.fill(); c.strokeStyle = hell; c.lineWidth = 1.4; c.stroke(); tu(c, z); });
  schild('uhr', (c, z) => { strich(c, 12, 12, 12, 5, z, 0); strich(c, 12, 12, 16, 14, z, 0); });
  schild('brezel', c => { c.lineWidth = 2.2; c.beginPath(); c.moveTo(8, 16); c.bezierCurveTo(20, 10, 18, 3, 12, 9); c.bezierCurveTo(6, 3, 4, 10, 16, 16); c.stroke(); });
  schild('kaese', c => { zug(c, [[5, 14], [18, 8], [18, 16], [5, 16]]); c.fillStyle = hell; c.fill(); c.fillStyle = A.schild; for (const [x, y] of [[10, 14.2], [15, 12]]) { c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill(); } });
  schild('anker', (c, z) => { strich(c, 12, 5, 12, 18, z, 0); strich(c, 9, 8, 15, 8, z, 0); c.beginPath(); c.arc(12, 12, 6, .3, 2.84); c.stroke(); });
  schild('glocke', c => { c.beginPath(); c.moveTo(7, 16); c.quadraticCurveTo(9, 14, 9, 10); c.arc(12, 10, 3, Math.PI, 0); c.quadraticCurveTo(15, 14, 17, 16); c.closePath(); c.fillStyle = hell; c.fill(); });
  const dach = (name, p) => mal(name, (c, z) => { zug(c, p); c.fillStyle = A.dach; c.fill(); c.save(); c.clip(); c.strokeStyle = hell; c.lineWidth = .9; c.globalAlpha = .55; for (let r = 0; r < 4; r++) for (let i = -1; i < 5; i++) { c.beginPath(); c.arc(i * 6 + (r % 2) * 3 + 3, r * 6 + 1, 3, 0, Math.PI); c.stroke(); } c.restore(); c.strokeStyle = hell; c.lineWidth = 1.4; zug(c, p); c.stroke(); });
  dach('dach', [[0, 1], [G, 1], [G, G - 1], [0, G - 1]]); dach('dachL', [[1, G - 1], [G, 1], [G, G - 1]]); dach('dachR', [[0, 1], [G - 1, G - 1], [0, G - 1]]); dach('spitze', [[1, G - 1], [G / 2, 8], [G - 1, G - 1]]);
  mal('stamm', (c, z) => { c.fillStyle = '#4a4038'; c.fillRect(9, 0, 6, G); c.strokeStyle = '#d9b98c'; c.lineWidth = 1.2; for (const x of [9.5, 12, 14.5]) strich(c, x, 0, x, G, z); });
  mal('krone', (c, z) => { c.fillStyle = A.baum; c.beginPath(); c.arc(12, 12, 11, 0, 7); c.fill(); c.strokeStyle = A.blatt; c.lineWidth = roh ? .8 : 1.6; for (let i = 0; i < 60; i++) { const a = z() * 7, r = Math.sqrt(z()) * 9; const x = 12 + Math.cos(a) * r, y = 12 + Math.sin(a) * r; strich(c, x, y, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, z, .5); } });
  mal('laterne', (c, z) => { c.strokeStyle = css(STIL.kreide); c.lineWidth = 1.6; strich(c, 12, 24, 12, 9, z, 0); c.fillStyle = '#ffe08a'; zug(c, [[8, 9], [16, 9], [14.5, 2], [9.5, 2]]); c.fill(); c.stroke(); });
  mal('zwerg', c => { c.strokeStyle = css(STIL.kreide); c.lineWidth = 1; const f = (farbe, p) => { zug(c, p); c.fillStyle = farbe; c.fill(); c.stroke(); }; f('#4b8fe0', [[6, 23], [18, 23], [16, 14], [8, 14]]); c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(12, 11.5, 4, 0, 7); c.fill(); f('#f5f3ea', [[8, 12], [16, 12], [12, 20]]); f('#e8413a', [[7, 10], [17, 10], [13, 0]]); });
}

// ---------- Bewegliches ----------
const HUETE = { ohne: 0, zylinder: 4, party: 8, topf: 12, krone: 18 };   // so viele Erfolge braucht der Hut
function maleHut(g, x, y, hut) {                   // y = Oberkante des Kopfes
  g.lineStyle(2, STIL.kreide);
  const f = (farbe, p) => { const q = p.map(([a, b]) => ({ x: x + a, y: y + b })); g.fillStyle(farbe); g.fillPoints(q, true); g.strokePoints(q, true); };
  if (hut === 'zylinder') { f(STIL.papier, [[-9, 0], [-9, -21], [9, -21], [9, 0]]); f(0xe8413a, [[-9, -1], [-9, -6], [9, -6], [9, -1]]); f(STIL.papier, [[-15, 2], [-15, -1], [15, -1], [15, 2]]); }
  if (hut === 'party') { f(0x5fc45a, [[-10, 2], [10, 2], [2, -26]]); g.fillStyle(0xf7d23e); g.fillCircle(x + 2, y - 27, 4); g.fillCircle(x - 2, y - 5, 2); g.fillCircle(x + 3, y - 12, 2); }
  if (hut === 'topf') { f(0x8d8aa3, [[-13, 2], [-13, -14], [13, -14], [13, 2]]); g.lineStyle(3, STIL.kreide); g.lineBetween(x + 13, y - 9, x + 28, y - 12); }
  if (hut === 'krone') f(0xf7d23e, [[-12, 2], [-14, -14], [-6, -7], [0, -18], [6, -7], [14, -14], [12, 2]]);
}
function maleEule(g, x, y, hut, auf = 1, zu = false) {
  g.fillStyle(STIL.tier); g.lineStyle(2.5, STIL.kreide); g.fillEllipse(x, y, 36, 44); g.strokeEllipse(x, y, 36, 44);
  g.lineStyle(1.5, 0xdd8f52); for (let r = 0; r < 3; r++) for (let i = -1; i < 2; i++) { const a = x + i * 8 + (r % 2) * 3, b = y + 7 + r * 4; g.lineBetween(a - 3, b - 2, a, b + 1); g.lineBetween(a, b + 1, a + 3, b - 2); }
  g.lineStyle(2.5, STIL.kreide); for (const s of [-1, 1]) { g.lineBetween(x + s * 15, y - 13, x + s * 16, y - 28); g.lineBetween(x + s * 16, y - 28, x + s * 5, y - 21); }
  for (const d of [-8, 8]) if (zu) g.lineBetween(x + d - 5, y - 7, x + d + 5, y - 7); else { g.fillStyle(STIL.kreide); g.fillCircle(x + d, y - 7, 6.5 * auf); g.fillStyle(STIL.papier); g.fillCircle(x + d, y - 7, 2.8); }
  g.fillStyle(STIL.wahl); g.fillTriangle(x - 3, y - 1, x + 3, y - 1, x, y + 6);
  maleHut(g, x, y - 20, hut);
}
function maleEnte(g, x, y, k) {
  g.fillStyle(0xf7d23e); g.lineStyle(2, STIL.kreide); g.fillEllipse(x, y, 22, 12); g.strokeEllipse(x, y, 22, 12); g.fillCircle(x + 8, y - 9 - k, 6); g.strokeCircle(x + 8, y - 9 - k, 6);
  g.fillStyle(0xf08a34); g.fillTriangle(x + 13, y - 11 - k, x + 13, y - 6 - k, x + 20, y - 8 - k); g.fillStyle(STIL.papier); g.fillCircle(x + 9, y - 10 - k, 1.6);
}
