// Alles Gezeichnete: Bleistift und Kugelschreiber wie auf dem Bogen, Landschaft in flachen Druckfarben.
const F = {
  papier: '#EFE6D2', weiss: '#FBF6EA', stift: '#33302E', rot: '#D8434E', blau: '#3B3FA0', orange: '#E8912B',
  gruen: '#7D8C5C', ziegel: '#C07F62', gegner: '#A9A498', helm: '#B9C23A', licht: '#2F6BFF'
};
// Bild der Strecken: Himmel von oben nach unten, Fernsicht, Mitte, Boden, Gras, Strich
const LAND = {
  dorf: { himmel: ['#BFD6D2', '#D3E0D4', '#E4E6D3', '#EFE6D2'], fern: '#B9C6AE', mitte: '#9FB08A', boden: 0x7D8C5C, tief: 0x67764A, strich: 0x33302E, deko: ['haus', 'baum', 'zaun', 'baum', 'mast'] },
  feld: { himmel: ['#D9DDC4', '#EAD9A8', '#F1CF86', '#F3C06A'], himmel2: ['#39436B', '#8A5566', '#CC6A55', '#E8934F'], fern: '#C9A56B', mitte: '#B98C55', boden: 0xB8954F, tief: 0x967540, strich: 0x33302E, deko: ['ballen', 'baum', 'scheuche', 'zaun', 'ballen', 'mast'] },
  bruch: { himmel: ['#232B40', '#2B354C', '#364158', '#445066'], fern: '#3A4354', mitte: '#4A5160', boden: 0x74716E, tief: 0x5B5957, strich: 0xEFE6D2, deko: ['fels', 'bagger', 'fels', 'zaun', 'fels', 'mast'] }
};
function wuerfel(n) { return () => (n = (n * 16807 + 11) % 2147483647) / 2147483647; }
let zuf = wuerfel(7);

// Weg durch Punkte, weich gerundet. eckig = gerade Kanten
function weg(c, p, zu, eckig) {
  c.beginPath();
  if (eckig) { p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (zu) c.closePath(); return; }
  const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (zu) {
    c.moveTo(...m(p[n - 1], p[0]));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n]));
    c.closePath();
  } else {
    c.moveTo(...p[0]);
    for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...p[i], ...(i === n - 2 ? p[n - 1] : m(p[i], p[i + 1])));
    if (n === 2) c.lineTo(...p[1]);
  }
}
// Bleistiftstrich: zwei Durchgänge, leicht versetzt
function strich(c, p, b = 1.6, farbe = F.stift, { zu, eckig, mal = 2 } = {}) {
  farbe = ART.linie(farbe); c.strokeStyle = farbe; c.lineCap = c.lineJoin = 'round';
  if (ART !== STILE.gemalt) {                           // ein sauberer Strich, bei Neon mit Lichtschein
    c.globalAlpha = 1; c.lineWidth = ART.pixel ? Math.max(ART.pixel * 1.1, b) : ART === STILE.blaupause ? Math.min(1.6, .5 + b * .4) : b;
    if (ART === STILE.neon) { c.lineWidth = Math.min(2.4, .8 + b * .45); c.shadowColor = farbe; c.shadowBlur = 9; }
    weg(c, p, zu, eckig); c.stroke();
    if (ART === STILE.neon) { c.shadowBlur = 0; c.globalAlpha = .75; c.lineWidth *= .4; c.strokeStyle = '#FFFFFF'; c.stroke(); c.globalAlpha = 1; }
    return;
  }
  for (let k = 0; k < mal; k++) {
    const w = .25 + b * .12;
    c.globalAlpha = k ? .55 : .85; c.lineWidth = b * (k ? .7 : 1);
    weg(c, p.map(([x, y]) => [x + (zuf() - .5) * w * 2 * k, y + (zuf() - .5) * w * 2 * k]), zu, eckig); c.stroke();
  }
  c.globalAlpha = 1;
}
// Fläche mit Grundton, Schraffur und Rand
function flaeche(c, p, farbe, { hatch, winkel = .9, abstand = 2.4, dick = .8, rand = 1.5, randfarbe = F.stift, eckig } = {}) {
  weg(c, p, true, eckig); c.fillStyle = ART.fuell(farbe); c.fill();
  if (ART === STILE.neon) { if (rand) strich(c, p, rand, randfarbe === F.stift ? farbe : randfarbe, { zu: true, eckig }); return; }
  if (ART === STILE.blaupause) abstand *= 2.6;
  if (hatch && (ART === STILE.modern || ART.pixel)) {     // Licht von links oben statt Schraffur
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), b = x1 - x0, h = y1 - y0;
    c.save(); weg(c, p, true, eckig); c.clip(); c.fillStyle = ART.fuell(hatch); c.globalAlpha = .5;
    c.beginPath(); c.moveTo(x0 + b * .72, y0 - 1); c.lineTo(x1 + 1, y0 - 1); c.lineTo(x1 + 1, y1 + 1); c.lineTo(x0 - 1, y1 + 1); c.lineTo(x0 - 1, y0 + h * .74); c.quadraticCurveTo(x0 + b * .6, y0 + h * .8, x0 + b * .72, y0 - 1); c.fill(); c.restore();
    if (ART === STILE.modern) hatch = null;
  } else if (hatch) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    const r = Math.hypot(Math.max(...xs) - mx, Math.max(...ys) - my) + 3;
    c.save(); weg(c, p, true, eckig); c.clip(); c.translate(mx, my); c.rotate(winkel);
    c.strokeStyle = ART.linie(hatch); c.lineWidth = dick; c.globalAlpha = ART === STILE.blaupause ? .4 : .75; c.lineCap = 'round';
    for (let x = -r; x < r; x += abstand * (.7 + zuf() * .6)) { c.beginPath(); c.moveTo(x, -r + zuf() * 4); c.lineTo(x + (zuf() - .5) * 2, r - zuf() * 4); c.stroke(); }
    c.restore(); c.globalAlpha = 1;
  }
  if (rand && ART === STILE.modern) { c.globalAlpha = .9; c.strokeStyle = randfarbe === F.stift ? dunkler(ART.fuell(farbe), .55) : ART.linie(randfarbe); c.lineWidth = rand * .75; c.lineJoin = 'round'; weg(c, p, true, eckig); c.stroke(); c.globalAlpha = 1; return; }
  if (rand) strich(c, p, rand, randfarbe, { zu: true, eckig });
}
const kreis = (x, y, r, ry = r, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * r * 1.03, y + Math.sin(i / n * 6.283) * ry * 1.03]);
const kasten = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];

// Textur in Z-facher Auflösung. rand = heller Papierrand rundherum wie ausgeschnitten, dadurch überall gut zu sehen.
const eigene = new Set();                                // für den Stilwechsel: alles neu zeichnen
function bilderWeg(szene) { for (const k of eigene) szene.textures.remove(k); eigene.clear(); }
function bild(szene, key, b, h, ox, oy, malen, { Z = 3, rand = 0, weich } = {}) {
  if (szene.textures.exists(key)) return key;
  rand *= ART.rand; const pix = ART.pixel;
  if (pix) { Z = 1 / pix; rand = rand ? pix : 0; }       // Pixel: wirklich klein zeichnen, ohne Glättung vergrößern
  const B = Math.ceil(b * Z), H = Math.ceil(h * Z), neu = () => Object.assign(document.createElement('canvas'), { width: B, height: H });
  const a = neu(), c = a.getContext('2d');
  zuf = wuerfel(key.length * 997 + key.charCodeAt(0));
  c.setTransform(Z, 0, 0, Z, ox * Z, oy * Z); malen(c);
  const t = szene.textures.createCanvas(key, B, H), z = t.getContext();
  if (rand) {
    for (let i = 0; i < 16; i++) z.drawImage(a, Math.cos(i / 8 * Math.PI) * rand * Z, Math.sin(i / 8 * Math.PI) * rand * Z);
    z.globalCompositeOperation = 'source-in'; z.fillStyle = F.weiss; z.fillRect(0, 0, B, H); z.globalCompositeOperation = 'source-over';
  }
  z.drawImage(a, 0, 0);
  if (pix) {                                            // halbe Deckung gibt es nicht, Farben in groben Stufen
    const d = z.getImageData(0, 0, B, H), q = d.data;
    for (let i = 0; i < q.length; i += 4) { const an = q[i + 3] > (weich ? 0 : 95); if (!weich) q[i + 3] = an ? 255 : 0; for (let k = 0; k < 3; k++) q[i + k] = Math.min(255, Math.round(q[i + k] / 36) * 36); }
    z.putImageData(d, 0, 0);
  }
  t.refresh(); if (pix) t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  eigene.add(key);
  t.ursprung = [ox / b, oy / h, 1 / Z];
  return key;
}
const setze = (szene, key, x = 0, y = 0) => { const [ox, oy, s] = szene.textures.get(key).ursprung; return szene.add.image(x, y, key).setOrigin(ox, oy).setScale(s); };

// ---------- Moped (Mittelpunkt wie in fahrt.js, Räder bei ±44, 20) ----------
function rad(c, typ) {
  c.strokeStyle = ART.linie(F.stift);
  const R = 19.5, schlicht = ART.pixel;
  if (ART === STILE.neon) { c.shadowColor = c.strokeStyle; c.shadowBlur = 8; }
  if (typ === 'ziege') for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; strich(c, [[Math.cos(a) * 17, Math.sin(a) * 17], [Math.cos(a) * 21.5, Math.sin(a) * 21.5]], 2.6, F.stift, { mal: 1 }); }
  c.beginPath(); c.arc(0, 0, R - 2.5, 0, 7); c.fillStyle = ART === STILE.neon ? 'rgba(10,16,34,.7)' : ART === STILE.blaupause ? 'rgba(31,85,151,.8)' : 'rgba(251,246,234,.55)'; c.fill();
  for (const [r, b, a] of [[R - 2.6, 4.6, .9], [R - 1.2, 1.4, .7], [R - 4.6, 1.2, .6], [R - 6.2, .7, .5]]) {
    if (ART !== STILE.gemalt && b < 1.3) continue;
    if (ART === STILE.neon || ART === STILE.blaupause) { c.globalAlpha = 1; c.lineWidth = b > 3 ? 1.8 : 1.2; c.beginPath(); c.arc(0, 0, b > 3 ? r - 2 : r + .6, 0, 7); c.stroke(); continue; }
    c.globalAlpha = a; c.lineWidth = b; c.beginPath(); c.ellipse(zuf() * .6, zuf() * .6, r, r * (.98 + zuf() * .03), zuf() * 3, 0, 7); c.stroke();
  }
  c.globalAlpha = 1; c.shadowBlur = 0;
  const n = schlicht ? 3 : typ === 'falke' ? 5 : 14;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .1; strich(c, [[Math.cos(a) * 3, Math.sin(a) * 3], [Math.cos(a + .12) * 8, Math.sin(a + .12) * 8], [Math.cos(a) * 14, Math.sin(a) * 14]], n === 5 ? 2.2 : .8, F.stift, { mal: 1 }); }
  flaeche(c, kreis(0, 0, 3.6), '#6B6762', { hatch: F.stift, abstand: 1.2 });
}
function bogen(cx, cy, r, von, bis, n = 8) { return Array.from({ length: n + 1 }, (_, i) => { const a = von + (bis - von) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); }
const TANK = { flitzer: [F.weiss, '#B9B3A6'], ziege: ['#A9BC76', '#6F8443'], falke: ['#7C8CB0', '#46567E'], gegner: ['#C9C4B8', '#8F8A80'] };

function mopedbild(c, typ, tuning, gold) {
  const [hell, dunkel] = gold ? ['#F2CF63', '#B98A1E'] : TANK[typ], hoch = typ === 'ziege', flach = typ === 'falke';
  // Gabel und Federbein
  strich(c, [[37, -32], [44, 20]], 3.4); strich(c, [[34, -32], [41, 18]], 1.2, F.stift, { mal: 1 });
  const windung = []; for (let i = 0; i <= 14; i++) windung.push([-43 + (i % 2 ? 5 : -5) + i * .3, 14 - i * 2.2]);
  strich(c, windung, 1.4 + tuning.federung * .35, tuning.federung ? F.blau : F.stift);
  // Schwinge und Kettenkasten
  flaeche(c, [[-50, 18], [-40, 13], [-18, 14], [-9, 19], [-18, 25], [-40, 25]], '#D9D2C2', { hatch: '#8A8478', abstand: 3, rand: 1.2 });
  // Rahmen wie auf dem Bogen: das große V
  strich(c, [[-38, -22], [-8, 6]], 2.6, F.stift, { eckig: true }); strich(c, [[-8, 6], [38, -30]], 2.6, F.stift, { eckig: true });
  // Motor mit Kühlrippen
  flaeche(c, [[-12, 4], [6, -2], [16, 6], [14, 20], [-2, 25], [-12, 18]], '#CFC9BC', { hatch: '#7E796F', abstand: 2.6 });
  const m = tuning.motor;
  c.save(); c.translate(15, -3); c.rotate(.55);
  for (let i = 0; i < 5 + m; i++) flaeche(c, kasten(-8 - m, -8 - m * 2 + i * 3, 16 + m * 2, 1.8), m ? '#E9D7B4' : '#DAD4C6', { rand: .9, eckig: true });
  c.restore();
  // Seitendeckel mit Punkt
  flaeche(c, [[-8, -27], [2, -23], [3, -12], [-3, 0], [-13, -4], [-17, -14], [-15, -24]], hell, { hatch: dunkel, abstand: 4.5, dick: .7 });
  flaeche(c, kreis(-7, -16, 2.2, 2.6), '#6B6762', { rand: .8 });
  // Auspuff: lang und tief, bei der Bergziege hoch
  const rohr = 1 + m * .16;
  if (hoch) {
    strich(c, [[18, 2], [22, 12], [8, 10], [-14, -4], [-30, -8]], 4.5); strich(c, [[18, 2], [22, 12], [8, 10], [-14, -4], [-30, -8]], 2.4, '#DDD6C6', { mal: 1 });
    flaeche(c, [[-26, -9 - 3 * rohr], [-56, -17 - 3 * rohr], [-72, -20], [-73, -15], [-58, -9], [-28, -3]], '#DDD6C6', { hatch: '#8A8478', eckig: true });
  } else {
    strich(c, [[18, 4], [21, 18], [12, 27], [-8, 28]], 5.4); strich(c, [[18, 4], [21, 18], [12, 27], [-8, 28]], 3, '#DDD6C6', { mal: 1 });
    flaeche(c, [[-4, 25], [-12, 28 - 5 * rohr], [-54, 28 - 5 * rohr], [-62, 25.5], [-81, 26], [-81, 30.5], [-62, 31], [-54, 33], [-12, 33], [-4, 31]], '#E4DECF', { hatch: '#9A9488', abstand: 5, winkel: .2, eckig: true });
  }
  // Schutzbleche, dick schraffiert
  const vorn = bogen(44, 20, hoch ? 31 : 25, -2.75, -.35);
  strich(c, vorn, 5); strich(c, vorn, 1.6, '#8A8478', { mal: 1 });
  const hinten = bogen(-44, 20, 27, -3.25, -.95); strich(c, hinten, 4.4); strich(c, hinten, 1.3, '#8A8478', { mal: 1 });
  // Rücklicht
  strich(c, [[-58, -7], [-68, -10]], 1.6); flaeche(c, kasten(-76, -14, 8, 7), '#E9A79C', { rand: 1.2, eckig: true });
  // Sitz
  if (flach) flaeche(c, [[-58, -36], [-46, -36], [-34, -30], [-8, -30], [-8, -24], [-40, -22], [-56, -26]], '#5A5550', { hatch: F.stift });
  else flaeche(c, [[-62, -26], [-50, -31], [-26, -33], [-6, -31], [-5, -26], [-28, -22], [-56, -22]], '#F3ECDC', { hatch: '#A39D90', abstand: 4, winkel: 1.3 });
  // Tank
  flaeche(c, [[-7, -34], [6, -43], [28, -44], [37, -38], [35, -29], [14, -25], [-6, -27]], hell, { hatch: dunkel, abstand: 3.4, winkel: .7 });
  strich(c, [[8, -39], [28, -40]], 1, F.stift, { mal: 1 }); flaeche(c, kasten(11, -47, 8, 3.5), '#DDD6C6', { rand: 1.1, eckig: true });
  // Lampe, Lenker, Spiegel
  if (flach) { flaeche(c, kreis(47, -34, 7.5), F.weiss, { rand: 1.6 }); strich(c, [[45, -38], [49, -38], [47, -31]], 1.4); strich(c, [[37, -36], [32, -46], [24, -45]], 3); }
  else {
    flaeche(c, [[42, -40], [48, -42], [52, -39], [52, -31], [48, -28], [42, -31]], F.weiss, { rand: 1.6 }); strich(c, [[48.5, -41], [49.5, -29]], 1.2, F.stift, { mal: 1 });
    strich(c, [[38, -34], [33, -58]], 3); strich(c, [[33, -57], [28, -61], [22, -58]], 3.6);
    strich(c, [[31, -60], [27, -71]], 1.2); flaeche(c, kreis(26, -73, 3.4, 2.8), '#D7E3E4', { rand: 1 });
  }
  if (tuning.reifen) for (let i = 0; i < tuning.reifen; i++) strich(c, bogen(44, 20, 9 - i * 2, .4, 2), 1.6, F.blau, { mal: 1 });
}
// Decke mit Blümchen über dem getunten Motor: „Alles original, Herr Wachtmeister“
function decke(c) {
  flaeche(c, [[-24, -24], [4, -24], [28, -26], [30, -2], [26, 26], [6, 30], [-22, 28], [-26, 2]], '#E9DDC2', { rand: 1.6 });
  c.save(); weg(c, [[-24, -24], [4, -24], [28, -26], [30, -2], [26, 26], [6, 30], [-22, 28], [-26, 2]], true); c.clip();
  c.globalAlpha = ART === STILE.neon || ART === STILE.blaupause ? .25 : .5; c.fillStyle = ART.linie(F.gruen); for (let i = -24; i < 32; i += 12) { c.fillRect(i, -30, 5, 64); c.fillRect(-30, i, 64, 5); } c.restore();
  for (const [x, y] of [[-12, -8], [12, 4], [-6, 16], [18, -14]]) { for (let i = 0; i < 5; i++) flaeche(c, kreis(x + Math.cos(i * 1.257) * 3, y + Math.sin(i * 1.257) * 3, 2, 2, 6), F.weiss, { rand: .5 }); flaeche(c, kreis(x, y, 1.6, 1.6, 6), '#E3C04A', { rand: .5 }); }
}

// ---------- Figur ----------
const HAUT = ['#F3CDA6', '#E0AC7E', '#B57B4F', '#7B4F33'], HAARE = ['#33302E', '#C9973F', '#8A4B2A', '#B8B2A6'], STOFF = ['#D8434E', '#3B3FA0', '#7D8C5C', '#E3C04A', '#5A5550', '#EFE6D2'];
const NEUE_FIGUR = { name: '', haut: 0, frisur: 0, haar: 0, hemd: 0, hose: 1 };
const dunkler = (hex, f = .72) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');

function kopf(c, x, y, r, f, an) {
  const h = HAARE[f.haar], hd = dunkler(h, .7);
  c.save(); c.translate(x, y); c.scale(r / 10, r / 10);
  if (f.frisur === 2) flaeche(c, [[-9, -8], [2, -11], [2, 0], [-4, 10], [-8, 15], [-13, 12], [-12, 0]], h, { hatch: hd });
  flaeche(c, kreis(0, 0, 9.6, 10.2), HAUT[f.haut], { rand: 1.3 });
  strich(c, [[9.4, 0], [11.4, 2.4], [9, 3.4]], 1.1);
  // Augen und breites Lachen wie auf dem Bogen
  for (const ex of [1.4, 6.2]) { flaeche(c, kreis(ex, -1.8, 1.9, 2.4, 8), F.weiss, { rand: .8 }); c.fillStyle = ART.linie(F.stift); c.beginPath(); c.arc(ex + .7, -1.5, .9, 0, 7); c.fill(); }
  flaeche(c, [[-1.5, 3.4], [3.4, 5], [8, 3.6], [6.4, 7.6], [1.6, 7.6]], F.weiss, { rand: 1 });
  if (an.kopf !== 'helm') {
    if (f.frisur === 0) {                               // Strähnen mit roten Spitzen
      flaeche(c, [[-9.5, 0], [-9, -8], [-1, -12], [7, -9.5], [2, -7.5], [-5, -5]], h, { hatch: hd, rand: 0 });
      for (let i = 0; i < 11; i++) { const a = -9 + i * 1.6, l = 7 + zuf() * 3; strich(c, [[a, -8.5 + Math.abs(i - 5) * .4], [a - 3, -12], [a - 5 - zuf() * 2, -9 - l * .75]], 1.3, h, { mal: 1 }); strich(c, [[a - 3.6, -13.4], [a - 5.6, -10 - l * .8]], 1.2, F.rot, { mal: 1 }); }
    } else if (f.frisur === 1) flaeche(c, [[-10, 1], [-10, -8], [-2, -12.5], [7, -10.5], [9.5, -5], [3, -7], [-5, -6], [-6, 0]], h, { hatch: hd });
    else if (f.frisur === 2) flaeche(c, [[-10, 3], [-10.5, -8], [-2, -12.5], [7.5, -10.5], [9.8, -4], [2, -8], [-5, -5]], h, { hatch: hd });
    else for (const [lx, ly] of [[-9, 1], [-10, -4], [-8, -9], [-3, -12], [3, -12.5], [8, -9], [-5, -7], [1, -9]]) { flaeche(c, kreis(lx, ly, 3.6, 3.6, 7), h, { rand: 0 }); strich(c, bogen(lx, ly, 2.4, 0, 5), 1, hd, { mal: 1 }); }
  }
  if (an.kopf === 'cap') { flaeche(c, [[-10.4, -3], [-9, -10], [0, -13], [8, -10], [9.8, -4]], F.blau, { hatch: '#25286E' }); flaeche(c, [[7, -6.5], [17, -5], [16, -2.5], [6, -3.4]], F.blau, { rand: 1.2 }); }
  if (an.kopf === 'helm') {
    const hf = an.helmfarbe ?? F.orange;
    flaeche(c, [[-12, 6], [-13, -5], [-7, -13], [3, -14.5], [11, -9], [12.5, -5], [-1, -5.5], [-3, 6], [-7, 9]], hf, { hatch: dunkler(hf), abstand: 3.4 });
    strich(c, [[-4, 8], [1, 11], [6, 9.6]], 1.3); strich(c, [[-12, -5], [-2, -8], [11, -8.5]], 1.6, F.weiss, { mal: 1 });
  }
  if (an.kopf === 'topf') {
    flaeche(c, [[-13, -3], [-12, -16], [11, -16], [12, -3]], '#B9BDBD', { hatch: '#7F8586', eckig: true, winkel: 0, abstand: 3.4 });
    strich(c, [[-14, -3], [13, -3]], 2.6); strich(c, [[-13, -11], [-19, -12], [-19, -7], [-13, -7]], 2); strich(c, [[12, -12], [27, -14]], 3.4); strich(c, [[-8, -13], [-8, -6]], 1.2, F.weiss, { mal: 1 });
  }
  if (an.brille) { flaeche(c, [[-1, -4.4], [3.8, -4.4], [3.6, .6], [0, .8]], F.stift, { rand: 1 }); flaeche(c, [[4.8, -4.4], [9.6, -4.4], [9, .6], [5.4, .8]], F.stift, { rand: 1 }); strich(c, [[-1, -3.6], [-9, -3]], 1.2); strich(c, [[.6, -2.8], [2, -1]], .8, F.weiss, { mal: 1 }); }
  c.restore();
}
function hand(c, x, y, w, g = 1) {                       // gespreizte Hand
  for (let i = -2; i <= 2; i++) strich(c, [[x, y], [x + Math.cos(w + i * .45) * 8 * g, y + Math.sin(w + i * .45) * 8 * g]], 3.4 * g, F.stift, { mal: 1 });
  for (let i = -2; i <= 2; i++) strich(c, [[x, y], [x + Math.cos(w + i * .45) * 7.6 * g, y + Math.sin(w + i * .45) * 7.6 * g]], 1.9 * g, hand.haut, { mal: 1 });
}
function glied(c, p, b, farbe, hatch) {                   // Arm oder Bein als dicker Strich mit Rand
  strich(c, p, b + 2, F.stift, { mal: 1 }); strich(c, p, b, farbe, { mal: 1 });
  if (hatch) { c.save(); for (const v of [-.28, 0, .28]) strich(c, p.map(([x, y]) => [x + b * v, y + b * v * .4]), .9, hatch, { mal: 1 }); c.restore(); }
}
function fahrer(c, f, an, { jubel, flach } = {}) {
  const hemd = STOFF[f.hemd], hose = STOFF[f.hose], haut = hand.haut = HAUT[f.haut];
  glied(c, [[-24, -32], [2, -27], [8, -18], [2, 0], [-2, 12]], 8.5, hose, dunkler(hose));
  flaeche(c, [[-8, 11], [2, 10], [10, 13], [11, 17], [-8, 17]], F.weiss, { rand: 1.4 });
  const sx = flach ? 2 : -8, sy = flach ? -54 : -60;
  flaeche(c, [[-33, -34], [sx - 11, sy + 2], [sx, sy - 3], [sx + 8, sy + 3], [-10, -31], [-22, -27]], hemd, { hatch: dunkler(hemd), abstand: 2.2 });
  strich(c, [[sx - 6, sy + 13], [sx - 1, sy + 10], [sx - 1, sy + 15], [sx - 5, sy + 16]], 1.5, hemd === '#EFE6D2' ? F.rot : '#F5C9C6', { mal: 1 });
  const kx = sx + 7, ky = sy - 14;
  if (an.schal) { flaeche(c, [[kx - 10, ky + 8], [kx + 5, ky + 8], [kx + 6, ky + 13], [kx - 9, ky + 14]], '#E3C04A', { hatch: '#A8872A' }); flaeche(c, [[kx - 8, ky + 9], [kx - 24, ky + 4], [kx - 38, ky + 9], [kx - 37, ky + 14], [kx - 22, ky + 10], [kx - 8, ky + 14]], '#E3C04A', { hatch: '#A8872A' }); }
  kopf(c, kx, ky, 11, f, an);
  if (jubel) { glied(c, [[sx + 1, sy + 5], [sx + 14, sy - 6], [sx + 20, sy - 24]], 6, hemd, dunkler(hemd)); hand(c, sx + 21, sy - 28, -1.4); }
  else { const lx = flach ? 25 : 24, ly = flach ? -45 : -58; glied(c, [[sx, sy + 6], [sx + 12, sy + 17], [lx, ly + 1]], 6, hemd, dunkler(hemd)); flaeche(c, kreis(lx, ly, 3.6, 3.4, 8), haut, { rand: 1.2 }); }
}
function stehend(c, f, an) {                              // Füße bei y = 0, lange Beine wie auf dem Bogen
  const hemd = STOFF[f.hemd], hose = STOFF[f.hose], haut = hand.haut = HAUT[f.haut];
  for (const s of [-1, 1]) {
    flaeche(c, [[s * 4, -62], [s * 19, -62], [s * 17, -7], [s * 5, -7]], hose, { hatch: dunkler(hose), abstand: 2.2, winkel: 1.5, eckig: true });
    flaeche(c, [[s * 3, -9], [s * 17, -9], [s * 24, -4], [s * 24, 0], [s * 3, 0]], F.weiss, { rand: 1.6 }); strich(c, [[s * 9, -6], [s * 14, -5]], 1.6);
  }
  glied(c, [[-19, -106], [-36, -112], [-48, -124]], 6, haut); hand(c, -50, -127, -2.2, 1.2);
  glied(c, [[19, -106], [35, -98], [47, -90]], 6, haut); hand(c, 50, -88, .4, 1.2);
  flaeche(c, [[-15, -114], [0, -118], [15, -114], [24, -106], [20, -96], [21, -58], [0, -56], [-21, -58], [-20, -96], [-24, -106]], hemd, { hatch: dunkler(hemd), abstand: 2.3, winkel: .5 });
  strich(c, [[4, -104], [13, -108], [15, -100], [8, -97], [10, -103]], 1.8, hemd === '#EFE6D2' ? F.rot : '#F5C9C6', { mal: 1 });
  glied(c, [[0, -116], [0, -121]], 6, haut);
  if (an.schal) { flaeche(c, [[-12, -122], [12, -122], [13, -114], [-13, -114]], '#E3C04A', { hatch: '#A8872A' }); flaeche(c, [[-10, -115], [-2, -115], [-3, -84], [-12, -86]], '#E3C04A', { hatch: '#A8872A' }); }
  kopf(c, 0, -136, 17, f, an);
}

// ---------- Polizei, Gegner, Dinge ----------
function streifenwagen(c, links) {
  c.save(); if (links) c.scale(-1, 1);
  flaeche(c, [[-66, -4], [-64, -20], [-40, -25], [-26, -44], [20, -45], [36, -26], [62, -21], [66, -4], [60, 4], [-62, 4]], F.weiss, { rand: 2 });
  flaeche(c, [[-65, -14], [65, -14], [66, -3], [-66, -3]], '#8FA36B', { hatch: '#5F7440', eckig: true, rand: 1.2 });
  flaeche(c, [[-34, -26], [-23, -40], [-4, -41], [-4, -26]], '#C9DADB', { rand: 1.4, eckig: true }); flaeche(c, [[2, -26], [2, -41], [18, -41], [30, -26]], '#C9DADB', { rand: 1.4, eckig: true });
  flaeche(c, kreis(16, -31, 5.5), HAUT[0], { rand: 1.2 }); flaeche(c, [[9, -35], [11, -40], [21, -40], [23, -35]], '#5F7440', { rand: 1.2 });
  flaeche(c, kreis(62, -13, 4), '#F7E7A8', { rand: 1.2 });
  for (const x of [-40, 40]) { flaeche(c, kreis(x, 5, 14), '#5A5550', { hatch: F.stift, abstand: 1.8, rand: 2 }); flaeche(c, kreis(x, 5, 6), '#DDD6C6', { rand: 1.2 }); }
  c.restore();
  c.fillStyle = ART.linie(F.stift); c.font = schriftIn(11, 1); c.textAlign = 'center'; c.fillText('POLIZEI', links ? 8 : -8, -5);
}
function flasche(c) {
  flaeche(c, [[-4, -30], [4, -30], [4, -20], [9, -11], [9, 18], [-9, 18], [-9, -11], [-4, -20]], '#B9621C', { hatch: '#7C3D10', abstand: 3, winkel: .15, rand: 1.8 });
  flaeche(c, kasten(-5, -34, 10, 5), F.orange, { eckig: true, rand: 1.3 });
  flaeche(c, kasten(-9, -8, 18, 19), '#F8E3B4', { eckig: true, rand: 1.2 });
  c.fillStyle = ART.linie(F.stift); c.textAlign = 'center'; if (!ART.pixel) { c.font = schriftIn(4.4); c.fillText('Paulaner', 0, -2.4); c.font = schriftIn(6.6, 1); c.fillText('SPEZI', 0, 5); }
  strich(c, [[-6, -10], [-6, -14], [-2, -21]], 1.2, '#F3CB96', { mal: 1 });
}
function kanister(c) {
  flaeche(c, [[-17, -20], [9, -20], [17, -11], [17, 22], [-17, 22]], '#C8372F', { hatch: '#8A211C', abstand: 4, rand: 2.4 });
  strich(c, [[-11, -21], [-11, -29], [4, -29], [4, -21]], 3.4); flaeche(c, [[8, -21], [14, -29], [19, -25], [15, -14]], F.weiss, { eckig: true, rand: 1.5 });
  strich(c, [[-10, -10], [10, 14]], 2.6, F.weiss); strich(c, [[10, -10], [-10, 14]], 2.6, F.weiss);
}
const DEKO = {
  haus: [250, 210, c => {
    flaeche(c, kasten(-90, -150, 180, 150), F.ziegel, { eckig: true, rand: 2 });
    for (let y = -138, i = 0; y < 0; y += 12, i++) { strich(c, [[-89, y], [89, y]], .8, '#8E543B', { mal: 1 }); for (let x = -80 + i % 2 * 12; x < 88; x += 24) if (zuf() > .3) strich(c, [[x, y], [x, y - 11]], .8, '#8E543B', { mal: 1 }); }
    flaeche(c, kasten(48, -206, 18, 44), '#A06A54', { eckig: true, rand: 1.8 });
    flaeche(c, [[-104, -148], [0, -204], [104, -148]], '#8C5A4A', { hatch: '#5F3A30', eckig: true, winkel: 1.2, rand: 2 });
    for (const x of [-60, 24]) { flaeche(c, kasten(x, -112, 36, 38), '#DCE6E0', { eckig: true, rand: 1.8 }); strich(c, [[x + 18, -112], [x + 18, -74]], 1.4); strich(c, [[x, -94], [x + 36, -94]], 1.4); }
    flaeche(c, kasten(-18, -58, 36, 58), '#6F7F5A', { eckig: true, hatch: '#4C5A3B', winkel: 0, rand: 1.8 });
  }],
  baum: [150, 180, c => {
    flaeche(c, [[-9, 0], [-7, -60], [7, -60], [12, 0]], '#B79A78', { hatch: '#6E573C', winkel: 0, rand: 1.8 });
    flaeche(c, [[-56, -62], [-68, -88], [-48, -104], [-52, -136], [-20, -142], [2, -168], [28, -146], [56, -136], [52, -106], [68, -84], [50, -58], [18, -66], [-16, -56]], '#93A56D', { hatch: '#6A7C48', abstand: 5, rand: 2.2 });
    strich(c, bogen(-20, -100, 18, 3.4, 5.6), 1.4); strich(c, bogen(22, -112, 20, 3.6, 5.8), 1.4);
  }],
  zaun: [170, 50, c => { for (let x = -76; x <= 76; x += 25) flaeche(c, [[x - 4, 4], [x - 4, -34], [x, -40], [x + 4, -34], [x + 4, 4]], '#CDBB9A', { hatch: '#94805C', winkel: 0, eckig: true, rand: 1.4 }); for (const y of [-26, -12]) strich(c, [[-80, y], [0, y + 1], [80, y - 1]], 3.2, '#8A7654'); }],
  mast: [110, 220, c => { flaeche(c, [[-4, 4], [-3, -206], [3, -206], [4, 4]], '#A08B6C', { hatch: '#6E5A3E', winkel: 0, rand: 1.5 }); strich(c, [[-44, -186], [44, -188]], 4, '#6E5A3E'); for (const x of [-38, 0, 38]) flaeche(c, kreis(x, -193, 3.4), F.weiss, { rand: 1.1 }); }],
  ballen: [100, 84, c => { flaeche(c, kreis(0, -34, 40, 37, 14), '#DDB968', { hatch: '#A6803A', rand: 2 }); for (const r of [28, 18, 8]) strich(c, bogen(0, -34, r, .4, 5.6, 12), 1.3, '#8A6828'); }],
  scheuche: [110, 140, c => {
    strich(c, [[0, 4], [0, -92]], 5, '#8A7654'); strich(c, [[-42, -72], [42, -76]], 5, '#8A7654');
    flaeche(c, [[-40, -80], [40, -84], [38, -66], [18, -62], [22, -22], [-20, -20], [-17, -62], [-38, -64]], '#8391A0', { hatch: '#525F70', rand: 1.8 });
    flaeche(c, kreis(0, -98, 13), '#E5D2A2', { rand: 1.6 }); flaeche(c, [[-22, -106], [-11, -110], [-8, -126], [9, -127], [12, -110], [23, -108]], '#7A6248', { hatch: '#4C3A28', rand: 1.6 });
    strich(c, [[-5, -100], [-4, -97]], 2); strich(c, [[5, -100], [5, -97]], 2); strich(c, [[-6, -92], [0, -90], [7, -93]], 1.4);
  }],
  fels: [150, 96, c => { flaeche(c, [[-66, 6], [-58, -34], [-26, -50], [-12, -80], [24, -84], [44, -46], [66, -30], [70, 6]], '#8E8A86', { hatch: '#5F5C5A', abstand: 5, eckig: true, rand: 2 }); strich(c, [[-26, -50], [-8, -30], [-14, 2]], 1.6); strich(c, [[24, -84], [18, -44], [44, -46]], 1.6); }],
  bagger: [240, 150, c => {
    flaeche(c, kasten(-60, -18, 100, 20), '#5A5550', { hatch: F.stift }); flaeche(c, [[-56, -60], [-10, -60], [-6, -92], [30, -92], [36, -22], [-58, -22]], '#C9A23E', { hatch: '#8F6F20', abstand: 4, eckig: true, rand: 2 });
    flaeche(c, kasten(0, -86, 26, 28), '#C9DADB', { eckig: true, rand: 1.6 }); glied(c, [[30, -48], [66, -122], [84, -124]], 9, '#C9A23E'); glied(c, [[84, -124], [94, -60]], 7, '#C9A23E');
    flaeche(c, [[82, -62], [108, -58], [102, -30], [84, -32]], '#8E8A86', { hatch: '#5F5C5A', eckig: true, rand: 1.8 });
  }]
};
function dinge(szene) {
  for (const k in DEKO) { const [b, h, f] = DEKO[k]; bild(szene, k, b, h, b / 2, h - 8, f, { Z: 2, rand: 2 }); }
  bild(szene, 'flasche', 34, 66, 17, 40, flasche, { rand: 2.5 });
  warnschilder(szene);
  bild(szene, 'kanister', 48, 64, 24, 36, kanister, { rand: 2.5 });
  bild(szene, 'kanister-ballon', 60, 132, 30, 104, c => {     // hängt in der Luft
    strich(c, [[-8, -28], [-3, -46]], 1.3); strich(c, [[2, -28], [1, -46]], 1.3);
    flaeche(c, [[0, -48], [-19, -68], [-20, -84], [-10, -97], [6, -98], [18, -88], [19, -72]], F.orange, { hatch: '#B8661A', abstand: 5, rand: 2 }); strich(c, bogen(4, -80, 9, 4.6, 6), 1.6, F.weiss, { mal: 1 });
    kanister(c);
  }, { rand: 2.5 });
  bild(szene, 'rekord', 96, 130, 14, 122, c => { flaeche(c, kasten(-3, -112, 6, 116), '#CDBB9A', { eckig: true, rand: 1.4 }); flaeche(c, [[3, -110], [76, -104], [62, -88], [76, -70], [3, -74]], F.rot, { eckig: true, rand: 1.8 }); c.fillStyle = ART.fuell === neonFarbe ? '#fff' : F.weiss; c.font = schriftIn(18, 1); c.textAlign = 'center'; c.fillText('Rekord', 34, -84); }, { rand: 2 });
  for (const l of [false, true]) bild(szene, l ? 'polizei-links' : 'polizei', 146, 76, 73, 50, c => streifenwagen(c, l), { rand: 2.5 });
  bild(szene, 'decke', 76, 76, 34, 38, decke, { rand: 1 });
  bild(szene, 'kringel', 28, 28, 14, 14, c => { strich(c, bogen(0, 0, 9, 0, 6.2, 10), 2, F.stift); strich(c, bogen(1, 1, 5, 1, 5, 8), 1.3, F.stift); }, { Z: 2 });
  bild(szene, 'staub', 24, 24, 12, 12, c => { for (let i = 0; i < 9; i++) strich(c, [[zuf() * 18 - 9, zuf() * 18 - 9], [zuf() * 18 - 9, zuf() * 18 - 9]], 1.6, '#7A6A50', { mal: 1 }); }, { Z: 2 });
  bild(szene, 'flamme', 60, 26, 56, 13, c => { flaeche(c, [[0, -7], [-24, -10], [-52, 0], [-24, 10], [0, 7]], F.orange, { hatch: F.rot, winkel: 1.57, rand: 1.4 }); flaeche(c, [[0, -3.5], [-14, -4], [-28, 0], [-14, 4], [0, 3.5]], '#F8E3B4', { rand: 0 }); });
  bild(szene, 'zettel', 12, 12, 6, 6, c => flaeche(c, kasten(-4, -3, 8, 6), F.weiss, { eckig: true, rand: .8 }), { Z: 2 });
  bild(szene, 'fuchs', 60, 80, 8, 74, c => { strich(c, [[0, 0], [-2, -38], [-1, -66]], 1.6); flaeche(c, [[0, -66], [16, -62], [34, -48], [30, -40], [12, -50], [0, -58]], '#C8743A', { hatch: '#8A4A1E' }); flaeche(c, [[30, -49], [42, -38], [29, -40]], F.weiss, { rand: 1.1 }); }, { rand: 1 });
  bild(szene, 'zwerg', 44, 64, 22, 58, c => {
    flaeche(c, [[-10, 0], [-12, -14], [-6, -24], [6, -24], [12, -14], [10, 0]], '#4F6FA8', { hatch: '#33496F' }); for (const s of [-6, 6]) flaeche(c, kreis(s + 2, 1, 6, 3.4, 8), '#6B4A33', { rand: 1.2 });
    flaeche(c, kreis(0, -28, 8, 7.4), HAUT[0], { rand: 1.2 }); flaeche(c, [[-9, -28], [0, -24], [9, -28], [6, -13], [0, -8], [-6, -13]], F.weiss, { hatch: '#CFC9BC', rand: 1.2 });
    flaeche(c, [[-10, -31], [-7, -36], [-3, -54], [5, -37], [10, -31], [0, -33]], F.rot, { hatch: '#9E2A35' }); flaeche(c, kreis(2, -27, 2.4, 2, 7), '#E79A86', { rand: .8 });
    c.fillStyle = ART.linie(F.stift); for (const x of [-3, 5]) { c.beginPath(); c.arc(x, -30, 1.1, 0, 7); c.fill(); }
  }, { rand: 1.4 });
  bild(szene, 'blume', 44, 60, 14, 54, c => {
    strich(c, [[0, 0], [2, -16], [10, -30]], 2.2, '#5F7440'); flaeche(c, [[1, -14], [-9, -20], [-6, -11]], '#93A56D', { rand: 1 });
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; flaeche(c, kreis(12 + Math.cos(a) * 8.5, -36 + Math.sin(a) * 8.5, 3.6, 3.6, 6), '#EFC544', { rand: .9 }); } flaeche(c, kreis(12, -36, 6.4), '#7A4E2A', { hatch: '#4C2F18', abstand: 1.6, rand: 1.2 });
  }, { rand: 1.2 });
  for (let i = 0; i < 4; i++) { const f = [{ haut: 0, frisur: 2, haar: 1, hemd: 3, hose: 4 }, { haut: 2, frisur: 3, haar: 0, hemd: 2, hose: 1 }, { haut: 1, frisur: 1, haar: 2, hemd: 5, hose: 1 }, { haut: 3, frisur: 0, haar: 0, hemd: 1, hose: 5 }][i]; bild(szene, 'zuschauer' + i, 150, 190, 75, 182, c => stehend(c, f, { kopf: i === 1 ? 'cap' : null, schal: i === 2 }), { Z: 2, rand: 2 }); }
  bild(szene, 'schild', 60, 90, 30, 84, c => { flaeche(c, kasten(-2.5, -50, 5, 54), '#CDBB9A', { eckig: true, rand: 1.3 }); flaeche(c, [[0, -80], [24, -56], [0, -32], [-24, -56]], '#EFC544', { hatch: '#C79A1E', eckig: true, rand: 2 }); strich(c, [[-13, -48], [2, -52], [9, -64]], 3.4, F.stift, { eckig: true }); strich(c, [[2, -63], [9, -65], [12, -57]], 3, F.stift, { eckig: true }); }, { Z: 2, rand: 2 });
  bild(szene, 'glut', 16, 16, 8, 8, c => { c.fillStyle = '#F7E7A8'; c.globalAlpha = .35; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, 2.6, 0, 7); c.fill(); }, { Z: 2 });
  bild(szene, 'blatt', 16, 12, 8, 6, c => flaeche(c, [[-6, 0], [0, -4], [6, 0], [0, 4]], '#C9973F', { rand: .9 }), { Z: 2 });
  bild(szene, 'vogel', 40, 20, 20, 10, c => strich(c, [[-16, -4], [-8, -8], [0, 2], [8, -8], [16, -4]], 1.8), { Z: 2 });
  bild(szene, 'wolke', 200, 70, 100, 40, c => flaeche(c, [[-80, 14], [-92, 0], [-66, -12], [-50, -30], [-16, -24], [6, -36], [40, -26], [54, -10], [86, -4], [82, 14]], F.weiss, { hatch: '#D8D2C2', abstand: 7, rand: 1.6, randfarbe: '#8A8478' }), { Z: 2 });
  bild(szene, 'schatten', 150, 20, 75, 10, c => { c.globalAlpha = .28; c.fillStyle = ART === STILE.neon ? '#7FE9FF' : '#33302E'; c.beginPath(); c.ellipse(0, 0, 70, 7, 0, 0, 7); c.fill(); }, { Z: 1, weich: true });
  bild(szene, 'ziel', 150, 200, 16, 190, c => {
    for (const x of [0, 118]) flaeche(c, [[x - 4, 6], [x - 3, -170], [x + 3, -170], [x + 4, 6]], '#CDBB9A', { hatch: '#94805C', winkel: 0, rand: 1.6 });
    flaeche(c, [[-6, -172], [60, -166], [126, -172], [126, -128], [60, -122], [-6, -128]], F.orange, { hatch: '#B4661A', abstand: 5, rand: 2 });
    c.fillStyle = ART.linie(F.weiss); c.font = schriftIn(34, 1); c.textAlign = 'center'; c.fillText('ZIEL', 60, -135);
  }, { rand: 2.5 });
  bild(szene, 'korn', 256, 256, 0, 0, c => { if (ART.korn) for (let i = 0; i < 2600; i++) { c.fillStyle = zuf() > .5 ? 'rgba(51,48,46,.09)' : 'rgba(255,250,235,.12)'; c.fillRect(zuf() * 256, zuf() * 256, 1 + zuf() * 1.4, 1); } }, { Z: 1, weich: true });
}
// Himmel in flachen Druckstreifen mit unruhiger Kante
// Schild vor einer Kanister-Schanze: mit etwa diesem Tempo über die Kante
function tempoSchild(szene, kmh) {
  return bild(szene, 'tempo-' + kmh, 84, 128, 42, 122, c => {
    flaeche(c, kasten(-2.5, -58, 5, 62), '#CDBB9A', { eckig: true, rand: 1.3 }); flaeche(c, kasten(-34, -116, 68, 60), F.blau, { eckig: true, rand: 2 });
    c.fillStyle = ART === STILE.neon || ART === STILE.blaupause ? '#FFFFFF' : F.weiss; c.textAlign = 'center'; c.font = schriftIn(34, 1); c.fillText(kmh, 0, -80); c.font = schriftIn(15); c.fillText('km/h', 0, -63);
  }, { Z: 3, rand: 2 });
}
// Warnschilder: Kontrolle voraus, Schlagloch, Gegenwind
function warnschilder(szene) {
  const tafel = c => { flaeche(c, kasten(-2.5, -52, 5, 56), '#CDBB9A', { eckig: true, rand: 1.3 }); flaeche(c, [[0, -100], [30, -50], [-30, -50]], F.weiss, { eckig: true, rand: 2.4, randfarbe: F.rot }); };
  bild(szene, 'schild-loch', 72, 112, 36, 106, c => { tafel(c); strich(c, [[-15, -58], [-7, -58], [-3, -63], [0, -58], [4, -63], [8, -58], [15, -58]], 3); }, { rand: 2 });
  bild(szene, 'schild-polizei', 110, 128, 55, 122, c => { for (const x of [-34, 34]) flaeche(c, kasten(x - 2.5, -56, 5, 60), '#CDBB9A', { eckig: true, rand: 1.3 }); flaeche(c, kasten(-48, -108, 96, 54), F.licht, { eckig: true, rand: 2.4 }); c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.font = schriftIn(19, 1); c.fillText('Kontrolle', 0, -84); c.font = schriftIn(18); c.fillText('200 m', 0, -64); }, { rand: 2 });
  bild(szene, 'windsack', 110, 130, 20, 124, c => { flaeche(c, kasten(-3, -112, 6, 116), '#CDBB9A', { eckig: true, rand: 1.4 }); [[0, 20, 12], [20, 40, 10], [40, 60, 8]].forEach(([a, b, h], i) => flaeche(c, [[3 + a, -106 + i * 2 - h / 9], [3 + b, -104 + i * 2], [3 + b, -104 + i * 2 + h + 8], [3 + a, -106 + i * 2 + h + 12]], i % 2 ? F.weiss : F.orange, { eckig: true, rand: 1.5 })); }, { rand: 2 });
  bild(szene, 'huetchen', 34, 44, 17, 40, c => { flaeche(c, [[-4, -36], [4, -36], [11, -2], [-11, -2]], F.orange, { eckig: true, rand: 1.6 }); flaeche(c, [[-7, -22], [7, -22], [9, -13], [-9, -13]], F.weiss, { eckig: true, rand: 1 }); flaeche(c, kasten(-14, -3, 28, 5), F.orange, { eckig: true, rand: 1.4 }); }, { rand: 1.6 });
}
function himmel(szene, key, farben, mehr) {
  return bild(szene, key, 640, 480, 0, 0, c => {
    if (ART === STILE.modern || ART === STILE.neon) {
      const v = c.createLinearGradient(0, 0, 0, 400); farben.forEach((f, i) => v.addColorStop(i / (farben.length - 1), f)); c.fillStyle = v; c.fillRect(0, 0, 640, 480);
      if (ART === STILE.neon) { c.strokeStyle = 'rgba(127,233,255,.10)'; c.lineWidth = 1; for (let y = 24; y < 480; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(640, y); c.stroke(); } }
    } else if (ART === STILE.blaupause) {
      c.fillStyle = farben[0]; c.fillRect(0, 0, 640, 480);
      for (let i = 0; i <= 640; i += 8) { c.strokeStyle = i % 40 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.17)'; c.lineWidth = .7; c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 480); if (i <= 480) { c.moveTo(0, i); c.lineTo(640, i); } c.stroke(); }
      return;
    } else farben.forEach((f, i) => {
      const y = i * 480 / farben.length * .82; c.fillStyle = f;
      if (ART.pixel) { c.fillRect(0, y, 640, 480 - y); if (i) for (let k = 0; k < 3; k++) for (let x = (k % 2) * 4; x < 640; x += 8 * (k + 1)) c.fillRect(x, y - 6 - k * 6, 4, 4); return; }
      c.beginPath(); c.moveTo(0, 480);
      for (let x = 0; x <= 640; x += 8) c.lineTo(x, i ? y + Math.sin(x / 90 + i * 2) * 9 + Math.sin(x / 31 + i) * 3 + zuf() * 2 : 0);
      c.lineTo(640, 480); c.fill();
      if (i) for (let k = 0; k < 420; k++) { const x = zuf() * 640; c.fillRect(x, y + Math.sin(x / 90 + i * 2) * 9 - zuf() ** 2 * 34, 1.8, 1.8); }
    });
    mehr?.(c);
  }, { Z: 2 });
}
// Hügelkette, die sich nahtlos wiederholt (1200 breit)
function kette(szene, key, farbe, art, hoch) {
  return bild(szene, key, 1200, 300, 0, 0, c => {
    const w = 6.2832 / 1200, h = x => art === 'bruch' ? 110 - Math.round((Math.sin(x * w * 2 + hoch) + Math.sin(x * w * 5) * .5) * 2.4) * 26 - hoch * 12 : 110 - Math.sin(x * w * 2 + hoch) * 38 - Math.sin(x * w * 5 + 1) * 14 - hoch * 10;
    if (ART === STILE.neon || ART === STILE.blaupause) {  // nur die Umrisslinie
      const p = []; for (let x = 0; x <= 1200; x += 12) p.push([x, h(x)]);
      c.fillStyle = ART === STILE.neon ? (hoch ? '#0A0F22' : '#0D1330') : hoch ? 'rgba(20,66,126,.85)' : 'rgba(23,73,138,.6)'; weg(c, p); c.lineTo(1200, 300); c.lineTo(0, 300); c.fill();
      c.globalAlpha = hoch ? .8 : .5; c.strokeStyle = farbe; c.lineWidth = 1.8; if (ART === STILE.neon) { c.shadowColor = farbe; c.shadowBlur = 14; } else c.setLineDash([9, 6]);
      weg(c, p); c.stroke(); return;
    }
    c.fillStyle = farbe; c.beginPath(); c.moveTo(0, 300); for (let x = 0; x <= 1200; x += 4) c.lineTo(x, h(x)); c.lineTo(1200, 300); c.fill();
    const d = dunkler(farbe, .84); c.fillStyle = d;
    if (art !== 'bruch') for (let i = 0; i < (hoch ? 26 : 60); i++) { const x = 20 + zuf() * 1160, g = hoch ? 9 + zuf() * 9 : 4 + zuf() * 5; c.beginPath(); c.arc(x, h(x) - g * .7, g, 0, 7); c.arc(x + g, h(x) - g * .3, g * .7, 0, 7); c.fill(); }
    if (art === 'dorf' && hoch) for (const x of [300, 330, 366, 820, 850]) { const y = h(x); c.fillRect(x - 11, y - 14, 22, 18); c.beginPath(); c.moveTo(x - 14, y - 13); c.lineTo(x, y - 27); c.lineTo(x + 14, y - 13); c.fill(); if (x === 330) { c.fillRect(x + 12, y - 52, 10, 52); c.beginPath(); c.moveTo(x + 10, y - 50); c.lineTo(x + 17, y - 76); c.lineTo(x + 24, y - 50); c.fill(); } }
    if (ART.korn) for (let i = 0; i < 90; i++) { const x = zuf() * 1190, y = h(x) + 20 + zuf() * 150; strich(c, [[x, y], [x + 7, y + 9]], 1, d, { mal: 1 }); }
  }, { Z: 1.5 });
}
function landschaft(szene, s) {
  const L = landVon(s);
  himmel(szene, 'himmel-' + s, L.himmel, s === 'bruch' ? c => { for (let i = 0; i < 26; i++) { const x = zuf() * 640, y = zuf() * 210; strich(c, [[x - 2, y], [x + 2, y]], .8, '#CFC9BC', { mal: 1 }); strich(c, [[x, y - 2], [x, y + 2]], .8, '#CFC9BC', { mal: 1 }); } } : null);
  if (L.himmel2) himmel(szene, 'himmel2-' + s, L.himmel2);
  kette(szene, 'fern-' + s, L.fern, s, 0); kette(szene, 'mitte-' + s, L.mitte, s, 1.5);
  if (s === 'feld') bild(szene, 'sonne', 260, 260, 130, 130, c => { [[120, '#F6D58A'], [92, '#F3B65C'], [64, '#EC8A45'], [40, '#DE6040']].forEach(([r, f]) => {
      if (ART === STILE.blaupause || ART === STILE.neon) { flaeche(c, kreis(0, 0, r * .8, r * .8, 24), '#EC8A45', { rand: 2 }); return; }
      c.fillStyle = f; weg(c, kreis(0, 0, r, r, 20), true); c.fill(); }); }, { Z: 2 });
  if (s === 'bruch') bild(szene, 'mond', 120, 120, 60, 60, c => { flaeche(c, kreis(0, 0, 44, 44, 18), '#F2E9CF', { hatch: '#D3C8A8', abstand: 8, rand: 1.6 }); for (const [x, y, r] of [[-14, -10, 8], [12, 14, 11], [16, -16, 5]]) strich(c, bogen(x, y, r, .3, 5.8), 1.2, '#A89E80'); }, { Z: 2 });
}

// Fahrzeug aus Einzelbildern. Schlüssel aus dem Aussehen, damit nichts doppelt gemalt wird.
function baueMoped(szene, { typ, tuning = { motor: 0, reifen: 0, federung: 0 }, figur, an = {}, name = 'ich', ohneFahrer }) {
  const mk = `moped-${typ}-${tuning.motor}${tuning.reifen}${tuning.federung}${an.gold ? 'g' : ''}`, fk = `fahrer-${name}-${JSON.stringify([figur, an])}-${typ === 'falke'}`, flach = typ === 'falke';
  bild(szene, 'rad-' + typ, 48, 48, 24, 24, c => rad(c, typ), { Z: 4, rand: 1.6 });
  bild(szene, mk, 156, 130, 90, 86, c => mopedbild(c, typ, tuning, an.gold), { Z: 4, rand: 1.6 });
  const c = szene.add.container(0, 0);
  c.raeder = [-44, 44].map(x => setze(szene, 'rad-' + typ, x, 20));
  c.fuchs = an.fuchs ? setze(szene, 'fuchs', -58, -12) : null;
  c.zwerg = an.zwerg ? setze(szene, 'zwerg', -52, -26) : null; c.blume = an.blume ? setze(szene, 'blume', 40, typ === 'falke' ? -38 : -44) : null;
  c.moped = setze(szene, mk); c.decke = setze(szene, 'decke').setVisible(false); c.flamme = setze(szene, 'flamme', -78, typ === 'ziege' ? -16 : 28).setVisible(false);
  c.add([c.flamme, ...(c.fuchs ? [c.fuchs] : []), ...(c.blume ? [c.blume] : []), ...c.raeder, c.moped, ...(c.zwerg ? [c.zwerg] : []), c.decke]);
  if (!ohneFahrer) {
    bild(szene, fk, 130, 150, 66, 124, x => fahrer(x, figur, an, { flach }), { Z: 4, rand: 1.6 });
    bild(szene, fk + 'j', 130, 150, 66, 124, x => fahrer(x, figur, an, { flach, jubel: true }), { Z: 4, rand: 1.6 });
    c.fahrer = setze(szene, fk); c.jubel = setze(szene, fk + 'j').setVisible(false); c.add([c.fahrer, c.jubel]);
  }
  return c;
}

// Kleines Vorschaubild für die Stilauswahl
const vorschauBilder = {};
function vorschau(k) {
  if (vorschauBilder[k]) return vorschauBilder[k];
  const alt = ART; ART = STILE[k]; const L = landVon('dorf'), Z = ART.pixel ? .5 : 2, a = Object.assign(document.createElement('canvas'), { width: 200 * Z, height: 160 * Z }), c = a.getContext('2d');
  c.scale(Z, Z); L.himmel.forEach((f, i) => { c.fillStyle = f; c.fillRect(0, i * 32, 260, 160); });
  if (k === 'blaupause') { c.strokeStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 260; i += 13) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 160); c.moveTo(0, i); c.lineTo(260, i); c.stroke(); } }
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  c.fillStyle = hex(L.boden); c.fillRect(0, 130, 260, 40); c.fillStyle = hex(L.strich); c.fillRect(0, 127, 260, k === 'modern' ? 6 : 3);
  const b = (x, y, f) => { c.save(); c.translate(x, y); f(c); c.restore(); };
  c.save(); c.translate(104, 98); c.scale(.8, .8);
  for (const x of [-44, 44]) b(x, 20, q => rad(q, 'flitzer')); mopedbild(c, 'flitzer', ohneTuning()); fahrer(c, NEUE_FIGUR, {}); c.restore();
  ART = alt; return vorschauBilder[k] = a.toDataURL();
}
