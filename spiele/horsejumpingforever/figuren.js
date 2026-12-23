// Alles Gezeichnete: Perspektive, Pferd mit Reiter, Hindernisse, Landschaft.

const STIL = {
  titel: 'Titel, Georgia, serif', text: 'Text, "Trebuchet MS", sans-serif',
  himmel: 0xa9d9e4, berg: 0x7fb3b5, huegel: 0x6fa36b, wiese: 0x86b85a, wald: 0x2f5d3a,
  sand: 0xd6b072, sandHell: 0xe2c28a, weiss: 0xfffaf0, tinte: 0x26352b,
  gefahr: 0xd23c2e, muenze: 0xf0a81c, linie: 0xfff35c, holz: 0x8a5a34, wasser: 0x3c8fc4
};
const css = f => '#' + f.toString(16).padStart(6, '0');

// Schräge Ansicht wie auf der Skizze. s = Strecke vor dem Pferd, z = Bahn (0 hinten, 2 vorn), h = Höhe.
const SICHT = { x: 235, y: 360, steigung: .12, bahnX: 60, bahnY: 84 };
const ort = (s, z, h = 0) => ({ x: SICHT.x + s + (z - 1) * SICHT.bahnX, y: SICHT.y + (z - 1) * SICHT.bahnY - s * SICHT.steigung - h });
const nah = (s, z, h = 0) => ({ x: s + z * SICHT.bahnX, y: z * SICHT.bahnY - s * SICHT.steigung - h });   // relativ zu einem Punkt

// ---------- Zeichenhilfen ----------
function rund(pts, n = 6) {                      // weiche geschlossene Form durch die Punkte
  const a = pts.length / 2, p = i => { i = (i + a) % a; return [pts[2 * i], pts[2 * i + 1]]; }, aus = [];
  for (let i = 0; i < a; i++) {
    const [A, B, C, D] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, f = j => .5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t ** 3);
      aus.push({ x: f(0), y: f(1) });
    }
  }
  return aus;
}
const form = (g, farbe, pts) => { g.fillStyle(farbe); g.fillPoints(rund(pts), true); };
const eck = (g, farbe, pts, a = 1) => { g.fillStyle(farbe, a); g.fillPoints(pts, true); };
function glied(g, farbe, x1, y1, r1, x2, y2, r2, kappen = true) {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
  g.gliedUmriss(farbe, d => {                      // d = Zugabe für den Umriss mancher Stile
    const a = r1 + d, b = r2 + d;
    if (!g.fertigeFarbe) g.fillStyle(farbe);
    g.fillPoints([{ x: x1 + nx * a, y: y1 + ny * a }, { x: x2 + nx * b, y: y2 + ny * b }, { x: x2 - nx * b, y: y2 - ny * b }, { x: x1 - nx * a, y: y1 - ny * a }], true);
    if (kappen) { g.fillCircle(x1, y1, a); g.fillCircle(x2, y2, b); }
  });
}
const mix = (a, b, t) => a + (b - a) * t;
const mixFarbe = (a, b, t) => [16, 8, 0].reduce((f, s) => f | Math.round(mix(a >> s & 255, b >> s & 255, t)) << s, 0);

// ---------- Pferde und Reiter ----------
const PFERDE = [
  { id: 'fuchs', name: 'Fuchs', preis: 0, kann: 'Treu und brav', fell: 0xb5622f, dunkel: 0x8c4722, hell: 0xcb7a43, strumpf: 0xfffaf0, blesse: true, maehne: 0xf0d9a6, decke: 0x2c6e8f, huf: 0x3a2a20, sprung: 330, hoch: 105, perfekt: 1, abwuerfe: 3 },
  { id: 'carousa', name: 'Carousa', preis: 2000, kann: 'Perfekt gelingt leichter', fell: 0xf6e3cf, dunkel: 0xd9bda6, hell: 0xfff4e6, maehne: 0xd8587e, decke: 0xd8587e, huf: 0xc79a2e, sprung: 330, hoch: 105, perfekt: 1.5, abwuerfe: 3 },
  { id: 'rappe', name: 'Rappe', preis: 12000, kann: 'Verzeiht einen Abwurf mehr', fell: 0x3b3a40, dunkel: 0x28272c, hell: 0x55545c, maehne: 0x17161a, decke: 0xc8a13a, huf: 0x111111, sprung: 330, hoch: 105, perfekt: 1, abwuerfe: 4 },
  { id: 'schimmel', name: 'Apfelschimmel', preis: 5000, kann: 'Zieht Münzen leicht an', fell: 0xb9c1c6, dunkel: 0x939da4, hell: 0xd8dee1, maehne: 0x6d767d, decke: 0x2e7d4f, huf: 0x3a3a3e, sprung: 330, hoch: 105, perfekt: 1, abwuerfe: 3, tupfen: 0xe6eaec, zug: true },
  { id: 'schecke', name: 'Schecke', preis: 8000, kann: 'Im Wettrennen schneller', fell: 0xfaf3e6, dunkel: 0xd9cdb8, hell: 0xffffff, maehne: 0x4a2f20, decke: 0xc8352b, huf: 0x3a2a20, sprung: 330, hoch: 105, perfekt: 1, abwuerfe: 3, flecken: 0x7a4a2c, flink: 1.02 },
  { id: 'einhorn', name: 'Einhorn', preis: 40000, kann: 'Mehr Punkte und Münzen je Serie', fell: 0xfff6fa, dunkel: 0xe6cfdc, hell: 0xffffff, maehne: 0x58b8b0, decke: 0x58b8b0, huf: 0xd9a520, sprung: 350, hoch: 110, perfekt: 1.1, abwuerfe: 3, horn: true, serieMax: 7, muenzMax: 4 },
  { id: 'pegasus', name: 'Pegasus', preis: 82000, kann: 'Springt weiter und höher', fell: 0xfffdf6, dunkel: 0xcfd8dc, hell: 0xffffff, maehne: 0xb9d6e6, decke: 0xf0a81c, huf: 0xd9a520, sprung: 430, hoch: 135, perfekt: 1.25, abwuerfe: 3, fluegel: true },
  { id: 'zebra', name: 'Zebra', erfolg: '12 Erfolge', kann: 'Hält sich für ein Pferd', fell: 0xfffaf0, dunkel: 0xd5d3c8, hell: 0xffffff, maehne: 0x26282c, decke: 0xe8792b, huf: 0x26282c, sprung: 350, hoch: 112, perfekt: 1.3, abwuerfe: 4, flink: 1.02, streifen: 0x26282c }
];
const REITER = [
  { id: 'rot', name: 'Rote Jacke', preis: 0, jacke: 0xc8352b, helm: 0x26352b, hose: 0xfffaf0, haar: 0x5a3a22 },
  { id: 'gruen', name: 'Grüne Jacke', preis: 1500, jacke: 0x2e7d4f, helm: 0x5a3a22, hose: 0xf1dcb0, haar: 0xe2b04a },
  { id: 'ritter', name: 'Ritter', preis: 6000, jacke: 0x9fb0b8, helm: 0xb9c7cd, hose: 0x7f9099, haar: 0xc8352b, visier: true },
  { id: 'blau', name: 'Blaue Jacke', preis: 1500, jacke: 0x2c6e8f, helm: 0xfffaf0, hose: 0xfffaf0, haar: 0x26201c },
  { id: 'cowboy', name: 'Cowboyhut', preis: 4000, jacke: 0xb98a4e, helm: 0x7a4a2c, hose: 0x3f5f86, haar: 0x8a5a34, hut: 'cowboy' },
  { id: 'zauber', name: 'Zauberhut', preis: 9000, jacke: 0x2b3f73, helm: 0x2b3f73, hose: 0x22304f, haar: 0xe9e3d2, hut: 'zauber' },
  { id: 'huhn', name: 'Huhn', erfolg: 'Geheimer Erfolg', huhn: true, jacke: 0xfffaf0 }
];
const DECKEN = [
  { id: 'eigen', name: 'Einfarbig', preis: 0 },
  { id: 'karo', name: 'Karodecke', preis: 800, f: [0xc8352b, 0xfffaf0] },
  { id: 'punkte', name: 'Tupfendecke', preis: 1200, f: [0x2c6e8f, 0xfffaf0] },
  { id: 'blumen', name: 'Blumenwiese', preis: 1800, f: [0x4c8a47, 0xe86a92] },
  { id: 'regenbogen', name: 'Regenbogen', preis: 3500, f: [0xd23c2e, 0xe8792b, 0xf6d047, 0x4c8a47, 0x3c8fc4] },
  { id: 'gold', name: 'Siegerdecke', preis: 10000, f: [0xe0a526, 0xfff0b8] },
  { id: 'schluepfer', name: 'Schlüpferdecke', erfolg: 'Geheimer Erfolg', f: [0x9fdcf0, 0xfffaf0, 0xe8647f] }
];
const SCHMUCK = [
  { id: 'ohne', name: 'Ohne', preis: 0 },
  { id: 'schleife', name: 'Schweifschleife', preis: 500 },
  { id: 'kranz', name: 'Blumenkranz', preis: 1500 },
  { id: 'feder', name: 'Federbusch', preis: 3000 },
  { id: 'krone', name: 'Krone', preis: 15000 },
  { id: 'bauhelm', name: 'Bauhelm', erfolg: 'Geheimer Erfolg' },
  { id: 'taucher', name: 'Taucherbrille', erfolg: 'Geheimer Erfolg' }
];
const HELFER = [
  { id: 'hufeisen', name: 'Glückshufeisen', preis: 300, kann: 'Ein Fehler wird verziehen' },
  { id: 'magnet', name: 'Münzmagnet', preis: 500, kann: 'Holt Münzen aus Nachbarbahnen' },
  { id: 'doppelt', name: 'Doppelbeutel', preis: 600, kann: 'Jede Münze zählt doppelt' },
  { id: 'buerste', name: 'Goldbürste', preis: 2500, kann: 'Putzt doppelt so schnell', fest: true },
  { id: 'futter', name: 'Kraftfutter', preis: 3500, kann: 'Satt für 6 statt 3 Rennen', fest: true }
];
// Gegner in den Wettrennen
const GEGNER = [
  { name: 'Donner', P: { fell: 0x5a3a28, dunkel: 0x432a1d, hell: 0x74503a, maehne: 0x1e1613, decke: 0xf0a81c, huf: 0x1e1613 }, R: { jacke: 0xf0a81c, helm: 0x26352b, hose: 0xfffaf0, haar: 0x26201c } },
  { name: 'Komet', P: { fell: 0xe2c48e, dunkel: 0xc2a26b, hell: 0xf0dcb4, maehne: 0xfffaf0, decke: 0x2c6e8f, huf: 0x5a4632 }, R: { jacke: 0x2c6e8f, helm: 0xfffaf0, hose: 0xfffaf0, haar: 0x8a4a2a } },
  { name: 'Sturm', P: { fell: 0x7d8790, dunkel: 0x5f6870, hell: 0x9aa4ac, maehne: 0x2e3338, decke: 0xb0506e, huf: 0x2e3338 }, R: { jacke: 0xb0506e, helm: 0x2e3338, hose: 0xf1dcb0, haar: 0xe2b04a } }
];

// ---------- Bewegliches Pferd ----------
// Haltung h, alles darf fehlen: kopf = Hals senken (Radiant), nase = Kopf im Genick drehen, maul 0..1, kiefer = mahlen -1..1,
// ohr -1 (angelegt)..1 (gespitzt), zuck = Ohrzucken, blick 0..1 (schaut dich an), neig = Kopf schief, froh, lid 0..1 (Augen zu), nuester 0..1,
// lauf 0..1 (Galopp), schritt 0..1 mit gang (Radiant), eile 0..1, stauch = Körper senken, hufNr/hebt = Huf geben, scharren, steigen,
// ruhebein, atem -1..1, schlag = Schweif zur Seite, schuettel 0..1, jubel 0..1 (Arm des Reiters), zeit.
const weich = t => { t = Phaser.Math.Clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const stoss = (t, takt, dauer, ab = 0) => { const q = (t + ab) % takt; return q < dauer ? Math.sin(q / dauer * Math.PI) : 0; };   // kurzer Buckel alle takt Sekunden

function ruhe(t, nr = 0) {                       // was ein stehendes Pferd von selbst tut
  t += nr * 2.3;
  return {
    zeit: t, atem: Math.sin(t * 1.9), kopf: .05 * Math.sin(t * .8) + .03, nase: .05 * Math.sin(t * .8 + 1),
    lid: Math.max(stoss(t, 3.9, .22), stoss(t, 9.1, .2, 1.3)), zuck: stoss(t, 5.3, .3, 2) - stoss(t, 7.7, .35, 4),
    schlag: Math.sin(t * .9) * .15 + stoss(t, 6.1, .9, 1) - .8 * stoss(t, 6.1, .8, .2), ohr: .2, ruhebein: weich(Math.sin(t * .17 + nr) * 3)
  };
}
function rittHaltung(phase, u, eile, zeit) {      // Galopp und Sprung, für alle Pferde gleich
  const w = u === null ? 0 : Math.min(1, u * 7, (1 - u) * 7), nick = Math.sin(phase + 2.3) * (1 - w);
  const bogen = u === null ? 0 : w * (.42 * Math.sin(Math.PI * u) - .14 + (u > .75 ? -.5 * (u - .75) : 0));
  return { zeit, lauf: 1, eile, kopf: .1 * nick + .16 * eile + bogen, nase: -.07 * nick - .12 * eile - bogen * .7, ohr: mix(.4, -.75, eile) * (1 - w) + w, nuester: .4 + .6 * eile, maul: 0, lid: stoss(zeit, 4.3, .16) };
}
const naehern = (h, ziel, k) => { for (const s in ziel) h[s] = typeof ziel[s] === 'number' && s !== 'hufNr' && s !== 'gang' && s !== 'zeit' ? mix(h[s] || 0, ziel[s], k) : ziel[s]; return h; };

function straehne(g, farbe, pts, br) {             // Haarsträhne: Punkte entlang, Breite an jedem Punkt
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * br[i], ny = (bx - ax) / l * br[i];
    L.push(pts[i][0] + nx, pts[i][1] + ny); if (br[i]) R.unshift(pts[i][0] - nx, pts[i][1] - ny);
  }
  form(g, farbe, L.concat(R));
}
function beinWinkel(x, y, fx, fy, knick) {         // Gelenke so beugen, dass der Huf genau auf (fx, fy) steht
  const d = Phaser.Math.Clamp(Math.hypot(fx - x, fy - y), 8, 46.9), q = Math.acos(Phaser.Math.Clamp((576 + d * d - 529) / (48 * d), -1, 1));
  const a = Math.atan2(fx - x, fy - y) + knick * q;
  return [a, a - Math.atan2(fx - x - 24 * Math.sin(a), fy - y - 24 * Math.cos(a))];
}

// Augen und Nüstern: im Neonstil hell, sonst verschwänden sie im dunklen Fell
function tupf(g, farbe, x, y, r) { const alt = g.roh; if (ART.id === 'neon') { g.roh = true; farbe = farbe === STIL.tinte ? 0xe8f6ff : NACHT; } g.fillStyle(farbe); g.fillCircle(x, y, r); g.roh = alt; }

// Gesicht von vorn. T rechnet Gesichtspunkte (0,0 = Genick) auf den Bildschirm um.
function maleGesicht(g, P, h, X, Y, breit, schmuck) {
  const c = Math.cos(h.neig || 0), s = Math.sin(h.neig || 0), T = (a, b) => [X + (a * c - b * s) * breit * 1.12, Y + (a * s + b * c) * 1.12], TT = l => { const r = []; for (let i = 0; i < l.length; i += 2) r.push(...T(l[i], l[i + 1])); return r; };
  const f = (farbe, l) => form(g, farbe, TT(l)), e = (farbe, l) => eck(g, farbe, l.map(p => { const [x, y] = T(...p); return { x, y }; })), k = (farbe, a, b, r) => { g.fillStyle(farbe); g.fillCircle(...T(a, b), r); };
  const ln = (br, farbe, ...p) => { g.lineStyle(br, farbe); for (let i = 0; i + 1 < p.length; i++) g.lineBetween(...T(...p[i]), ...T(...p[i + 1])); };
  const bogen = (br, farbe, x, y, rx, ry) => ln(br, farbe, ...[0, 1, 2, 3, 4, 5, 6].map(i => [x - rx * Math.cos(i / 6 * Math.PI), y + ry * Math.sin(i / 6 * Math.PI)]));
  const maul = h.maul || 0, mahl = (h.kiefer || 0) * 2.2, froh = h.froh || 0;
  for (const v of [-1, 1]) {                       // Ohren
    const o = (h.ohr || 0) < 0 ? 5 * -h.ohr : 0, z = v > 0 ? (h.zuck || 0) * 4 : 0;
    f(P.fell, [v * 3, -5, v * (7.5 + o + z), -19 + o * 1.6, v * 10, -5]); f(P.dunkel, [v * 5, -6, v * (7.4 + o + z), -15 + o * 1.4, v * 8.6, -6]);
  }
  if (P.horn) e(0xe0a526, [[-3.2, -4], [3.2, -4], [0, -30]]);
  // Unterkiefer mahlt seitlich
  if (maul > .05 || Math.abs(mahl) > .1) { f(P.dunkel, [-6 + mahl, 23, 6 + mahl, 23, 5.5 + mahl, 30 + maul * 5, mahl, 32 + maul * 5, -5.5 + mahl, 30 + maul * 5]); f(0x7a2f38, [-4.5 + mahl * .5, 25, 4.5 + mahl * .5, 25, 3.5 + mahl * .6, 28 + maul * 4, -3.5 + mahl * .6, 28 + maul * 4]); }
  f(P.fell, [-9, -5, 0, -8, 9, -5, 11, 3, 8.6, 12, 7, 19, 8.6, 26, 5, 30.5, -5, 30.5, -8.6, 26, -7, 19, -8.6, 12, -11, 3]);
  if (P.flecken) f(P.flecken, [2, -6, 9, -5, 11, 3, 8, 10, 3, 6]);
  if (P.streifen) for (const [a, b, d] of [[9, -1, 3], [10, 6, 4], [8, 13, 3.5]]) for (const v of [-1, 1]) ln(1.8, P.streifen, [v * a, b], [v * d, b + 2]);
  if (P.blesse) f(STIL.weiss, [-1.8, -4, 1.8, -4, 2.6, 12, 3.6, 20, -3.6, 20, -2.6, 12]);
  f(P.hell, [-7.2, 20, 0, 17.5, 7.2, 20, 8.2, 26, 5, 30, -5, 30, -8.2, 26]);
  const nu = 1.3 + .8 * (h.nuester || 0); for (const v of [-1, 1]) tupf(g, STIL.tinte, ...T(v * 4.1, 23.5), nu);
  bogen(1.3, STIL.tinte, 0, 27, 3.4 + froh * 1.8, .4 + froh * 2);
  // Halfter
  ln(1.8, P.decke, [-7.8, 15.5], [0, 17], [7.8, 15.5]); ln(1.8, P.decke, [-10.6, 0], [-7.8, 15.5]); ln(1.8, P.decke, [10.6, 0], [7.8, 15.5]);
  for (const v of [-1, 1]) {                       // Augen: offen mit Glanz, fröhlich zugekniffen oder im Blinzeln
    const x = v * 7.6, y = 4.5;
    if (froh > .6) bogen(1.7, STIL.tinte, x, y + 1.2, 2.8, -3);
    else if ((h.lid || 0) > .55) ln(1.6, STIL.tinte, [x - 2.6, y + .6], [x + 2.6, y + .6]);
    else { tupf(g, STIL.tinte, ...T(x, y), 2.7); tupf(g, 0xffffff, ...T(x + .8, y - 1), .95); }
  }
  // Schopf
  const wh = Math.sin((h.zeit || 0) * 1.7) * .8 + (h.schuettel || 0) * 5 * Math.sin((h.zeit || 0) * 24);
  if (schmuck !== 'bauhelm') for (const [a, b, l] of [[-3.4, -3.4, 7], [2.6, 3, 8], [-.4, .4, 11]]) straehne(g, P.maehne, [T(a, -8), T(a * .9 + wh * .4, -3), T(b + wh, l - 5)], [2.6, 2.6, 0]);
  if (schmuck === 'kranz') for (let i = 0; i < 6; i++) { const a = -9 + i * 3.6, b = -4 - 4.5 * Math.sin(i / 5 * Math.PI); for (let q = 0; q < 4; q++) k(i % 2 ? STIL.weiss : 0xe86a92, a + 1.8 * Math.cos(q * 1.57), b + 1.8 * Math.sin(q * 1.57), 1.9); k(0xf6d047, a, b, 1.3); }
  if (schmuck === 'feder') { f(STIL.gefahr, [-1, -6, -5, -18, -4 + wh, -29, 0, -20]); f(STIL.weiss, [1, -6, 0, -19, 4 + wh, -28, 4, -17]); }
  if (schmuck === 'bauhelm') { f(0xf6c62f, [-10, -4, -9, -14, 0, -20, 9, -14, 10, -4, 0, -5]); ln(3.4, 0xf6c62f, [-13, -3.5], [13, -3.5]); ln(2, 0xc9961a, [0, -18], [0, -5]); }
  if (schmuck === 'krone') e(0xe0a526, [[-7, -5], [-9, -17], [-4, -11], [0, -20], [4, -11], [9, -17], [7, -5]]);
  if (schmuck === 'taucher') { for (const v of [-1, 1]) { k(0xf6c62f, v * 6.2, 4.5, 6); k(0x9fdcf0, v * 6.2, 4.5, 4.3); k(STIL.tinte, v * 6.4, 4.5, 2); } ln(3, 0xe8792b, [5, 27], [13, 24], [13, -20]); ln(3, STIL.weiss, [13, -15], [13, -21]); }
}

// phase = Galopp in Radiant, u = Sprungfortschritt 0..1 oder null. Nullpunkt: Boden unter der Pferdemitte.
// A = { decke, schmuck, haltung } . Danach stehen in g.maul, g.kopf, g.hufe und g.haut die Stellen, an denen Pflege und Atem ansetzen.
function malePferd(g, P, R, phase, u = null, steht = false, A = {}) {
  g.clear();
  const h = A.haltung || (steht ? ruhe(phase) : rittHaltung(phase, u, 0, phase)), zeit = h.zeit || 0;
  const lauf = steht ? 0 : h.lauf ?? 1, eile = h.eile || 0, w = u === null ? 0 : Math.min(1, u * 7, (1 - u) * 7), steigen = h.steigen || 0, schuettel = h.schuettel || 0;
  const y = lauf * Math.sin(phase + .6) * 2.8 * (1 - w) + (h.stauch || 0) + (1 - lauf) * (1 + (h.schritt || 0) * .8 * Math.sin((h.gang || 0) * 2)), wippe = y;
  // ----- Beine: im Stand und Schritt steht der Huf fest am Boden, im Galopp schwingen die Winkel -----
  g.hufe = [];
  const bein = (nr, x, hy, p, vorn, farbe) => {
    let fx = x + (vorn ? 1 : 0), fy = 0;
    if (h.schritt) {                               // 60 % Stand, dann im Bogen nach vorn
      const q = (((h.gang + [0, 3.14, 1.57, 4.71][nr]) / 6.283) % 1 + 1) % 1;
      fx += h.schritt * 13 * (q < .6 ? 1 - q / .3 : -1 + (q - .6) / .2); fy -= h.schritt * (q < .6 ? 0 : 9 * Math.sin((q - .6) / .4 * Math.PI));
    }
    if (h.scharren && nr === 2) { const q = zeit * 1.7 % 1; fx += h.scharren * (q < .4 ? 17 * q / .4 : 17 - 24 * (q - .4)); fy -= h.scharren * (q < .5 ? 13 * Math.sin(q / .5 * Math.PI) : 0); }
    if (h.ruhebein && nr === 0) { fx += 7 * h.ruhebein; fy -= 3 * h.ruhebein; }
    if (h.hebt && nr === h.hufNr) { fx += h.hebt * (vorn ? -13 : -12); fy -= h.hebt * (vorn ? 21 : 19); }
    let [a, b] = beinWinkel(x, hy, fx, fy, vorn ? 1 : -1);
    if (lauf) {
      const m = .68 + .12 * eile;
      a = mix(a, (vorn ? .2 : .02) + m * Math.sin(p), lauf); b = mix(b, 1.25 * Math.max(0, Math.cos(p)) + (h.stauch || 0) * .05, lauf);
    }
    if (w) { a = mix(a, vorn ? mix(1.35, .75, u) : mix(-.95, -.1, u), w); b = mix(b, vorn ? mix(2.2, .15, u) : mix(.1, 1.7, u), w); }
    if (steigen && vorn) { const q = Math.sin(zeit * 9 + nr * 2); a = mix(a, 1.15 + .3 * q, steigen); b = mix(b, 1.75 + .35 * q, steigen); }
    if (steigen && !vorn) a += .22 * steigen;
    const kx = x + 24 * Math.sin(a), ky = hy + 24 * Math.cos(a), c = a - b;
    fx = kx + 23 * Math.sin(c); fy = ky + 23 * Math.cos(c);
    glied(g, farbe, x, hy, 8, kx, ky, 4.4);
    glied(g, farbe, kx, ky, 4.2, fx, fy, 3);
    if (P.strumpf) glied(g, P.strumpf, mix(kx, fx, .5), mix(ky, fy, .5), 3.7, fx, fy, 3.2);
    glied(g, P.huf, fx, fy, 3.6, fx + 3 * Math.sin(c + .6), fy + 3 * Math.cos(c + .6), 4);
    g.hufe[nr] = { x: fx + 1, y: fy + 1 };
  };
  const fluegel = (farbe, dx) => {
    const ruhig = 1 - lauf, k = Math.sin(phase * (w ? 1.6 : .5) + ruhig * zeit) * (w ? 26 : 5) - (w ? 14 : 0) - (h.froh || 0) * ruhig * 9 * Math.abs(Math.sin(zeit * 7)) - steigen * 22;
    form(g, farbe, [12 + dx, -60 + y, 2 + dx, -84 + y + k * .5, -24 + dx, -104 + y + k, -56 + dx, -108 + y + k, -44 + dx, -94 + y + k * .8, -46 + dx, -86 + y + k * .7, -28 + dx, -78 + y + k * .5, -26 + dx, -68 + y + k * .3, -8 + dx, -56 + y]);
  };
  // ----- Haut: Punkte an Hals und Kopf folgen den Gelenken, der Rumpf bleibt -----
  const n = lauf * Math.sin(phase + 1.4) * 2 * (1 - w), v = w * 5, blick = h.blick || 0, vorn = blick > .35;
  const kopf = (h.kopf || 0) + schuettel * .12 * Math.sin(zeit * 11), nase = (h.nase || 0) + schuettel * .22 * Math.sin(zeit * 22), flach = 1 - Math.min(.6, blick * 1.6);
  const K = (px, py, fest) => {                    // fest = gehört ganz zum Kopf
    const wh = fest ? 1 : py < -70 ? weich((px - 49) / 8) : 0, t = Math.max(wh, Phaser.Math.Clamp(((px - 30) * 22 - (py + 66) * 35) / 1709, 0, 1));
    if (!t) return [px, py + y];
    if (wh) { const q = nase * wh, dx = (px - 52) * mix(1, flach, wh), dy = py + 99; px = 52 + dx * Math.cos(q) - dy * Math.sin(q); py = -99 + dx * Math.sin(q) + dy * Math.cos(q); }
    const q = kopf * t, dx = px - 30, dy = py + 66;
    return [30 + dx * Math.cos(q) - dy * Math.sin(q) + v * t, -66 + dx * Math.sin(q) + dy * Math.cos(q) + y + n * t];
  };
  const KK = (l, fest) => { const r = []; for (let i = 0; i < l.length; i += 2) r.push(...K(l[i], l[i + 1], fest)); return r; };
  const haut = (farbe, l, fest) => form(g, farbe, KK(l, fest)), kante = (farbe, l) => eck(g, farbe, l.map(p => { const [x, y] = K(...p, true); return { x, y }; }));
  const linie = (a, b, c, d, fest) => g.lineBetween(...K(a, b, fest), ...K(c, d, fest)), punkt = (farbe, a, b, r, fest = true) => { g.fillStyle(farbe); g.fillCircle(...K(a, b, fest), r); }, stab = (farbe, a, b, r, c, d, q) => glied(g, farbe, ...K(a, b, true), r, ...K(c, d, true), q);
  g.haut = K; g.maul = (([x, y]) => ({ x, y }))(vorn ? K(54, -70, true) : K(75, -76, true)); g.kopf = (([x, y]) => ({ x, y }))(K(60, -88, true));
  const D = A.decke && A.decke.f, schmuck = A.schmuck && A.schmuck.id, s = Math.sin(phase * .9 + zeit * .6) * mix(2, 6, lauf);
  const luft = Math.min(1, lauf * (1 + .3 * eile) + (h.schritt || 0) * .12);          // wie stark der Fahrtwind an den Haaren zieht
  // hintere Seite
  if (P.fluegel) fluegel(P.dunkel, 12);
  bein(1, -30, -47 + y, phase + 2.6, false, P.dunkel);
  bein(3, 30, -46 + y, phase - .7, true, P.dunkel);
  // Schweif: drei Strähnen, jede hinkt der vorigen etwas nach
  const schlag = (h.schlag || 0) * 15;
  for (const k of [-1, 1, 0]) {
    const f = zeit * 2 + phase * .9 - k * .7, a = Math.sin(f) * mix(1.2, 5, lauf), b = Math.sin(f - 1.1) * mix(2.5, 9, lauf);
    straehne(g, P.maehne, [[-42, -62 + y], [mix(-54, -60, luft), mix(-65, -69, luft) + k * 1.5 + y], [mix(-60 + k * 2, -80, luft) - schlag * .5 + (1 - luft) * a, mix(-42, -62 + k * 6, luft) + y + luft * a], [mix(-56 + k * 5, -102 + Math.abs(k) * 9, luft) - schlag + (1 - luft) * b, mix(-12 - Math.abs(k) * 6, -50 + k * 11, luft) - Math.abs(schlag) * .35 + y + luft * b]], [4, 6, 5.5, 0]);
  }
  if (schmuck === 'schleife') { const x = -53, Y = -62 + y; eck(g, STIL.gefahr, [{ x, y: Y }, { x: x - 9, y: Y - 7 }, { x: x - 8, y: Y + 4 }]); eck(g, STIL.gefahr, [{ x, y: Y }, { x: x + 7, y: Y - 9 }, { x: x + 9, y: Y + 1 }]); glied(g, STIL.gefahr, x, Y, 2.6, x - 5 + s * .5, Y + 13, 1.6); }
  // Ohr der anderen Seite und Unterkiefer liegen hinter dem Kopf
  const ohr = (farbe, x, zuck) => { const q = -.12 + Math.min(0, h.ohr || 0) * 1.15 + Math.max(0, h.ohr || 0) * .22 + zuck * .5 + schuettel * .5 * Math.sin(zeit * 22 + x), O = (a, b) => [x + a * Math.cos(q) - b * Math.sin(q), -102 + a * Math.sin(q) + b * Math.cos(q)]; haut(farbe, [...O(-3.8, 1), ...O(-2.6, -8), ...O(1, -14), ...O(3.6, -6), ...O(3.8, 1.5)], true); };
  const maul = h.maul || 0;
  if (!vorn) {
    ohr(P.dunkel, 53, -(h.zuck || 0) * .6);
    if (maul > .04) {
      const q = maul * .55, kq = (h.kiefer || 0) * 1.2, O = (a, b) => [59 + (a - 59) * Math.cos(q) - (b + 83) * Math.sin(q) + kq, -83 + (a - 59) * Math.sin(q) + (b + 83) * Math.cos(q)];
      haut(0x7a2f38, [62, -84, 73, -77, ...O(71, -75), ...O(62, -80)], true);
      haut(P.dunkel, [...O(57, -84), ...O(67, -78.5), ...O(73, -76), ...O(73, -72.5), ...O(67, -72), ...O(58, -78)], true);
    }
  }
  // Rumpf, Hals, Kopf aus einem Guss
  const at = (h.atem || 0) * .9, unten = [46, -72, 42, -58, 36, -46, 20, -39 + at, -4, -37 + at, -24, -41 + at * .6, -40, -42, -49, -52];
  haut(P.fell, [-44, -63, -28, -68, -8, -63, 12, -65, 24, -74, 36, -92, 46, -104, ...(vorn ? [54, -103, 57, -94, 54, -84] : [54, -104, 62, -96, 74, -83, 76.5, -78, 75, -74.5, 70, -74, 60, -79, 52, -81]), ...unten]);
  haut(P.dunkel, [-42, -46, -24, -46, -4, -42, 20, -44, 38, -52, 36, -46, 20, -39 + at, -4, -37 + at, -24, -41 + at * .6, -40, -42]);
  haut(P.hell, [-43, -61, -28, -66, -18, -63, -26, -58, -38, -55]);
  haut(P.hell, [30, -80, 38, -91, 44, -93, 40, -78, 33, -68]);
  if (P.tupfen) for (const [a, b, q] of [[-38, -58, 2.6], [-30, -62, 2], [-33, -51, 2.4], [-24, -56, 2.8], [-20, -47, 2], [22, -62, 2.4], [28, -56, 2.6], [20, -50, 2], [33, -65, 2], [30, -48, 1.8]]) punkt(P.tupfen, a, b, q, false);
  if (P.flecken) { haut(P.flecken, [-45, -62, -30, -67, -20, -63, -24, -52, -34, -46, -46, -50]); haut(P.flecken, [22, -72, 33, -80, 40, -70, 36, -54, 24, -54]); if (!vorn) haut(P.flecken, [50, -103, 60, -96, 62, -86, 53, -84], true); }
  if (P.streifen) {
    g.lineStyle(3.2, P.streifen);
    for (const [a, b, c, d] of [[-43, -60, -45, -50], [-36, -64, -37, -46], [-28, -66, -28, -44], [-20, -63, -19, -42], [17, -64, 19, -43], [25, -70, 27, -46], [33, -68, 34, -50], [24, -75, 36, -73], [30, -84, 43, -76], [36, -92, 48, -84]]) linie(a, b, c, d);
    g.lineStyle(2, P.streifen); if (!vorn) for (const k of [0, 5, 10]) linie(60 + k, -94 + k * .9, 59 + k, -84 + k * .6, true);
  }
  // Mähne: Kamm auf dem Hals, darüber Strähnen, die hängen oder im Wind liegen
  haut(P.maehne, [50, -106, 42, -106, 32, -94, 20, -78, 13, -68, 21, -69, 32, -78, 41, -91]);
  [[22, -76], [28, -84], [34, -92], [40, -99], [46, -104]].forEach(([a, b], i) => {
    const [x, Y] = K(a, b), f = zeit * 1.8 + phase + i * .8, r = Math.sin(f) * mix(1, 4, lauf) + schuettel * 9 * Math.sin(zeit * 22 - i), lang = (15 + i % 2 * 3) * (1 - .3 * Math.max(0, kopf));
    straehne(g, P.maehne, [[x + 1, Y + 1], [x + mix(-3, -10, luft) + r * .4, Y + mix(7, 0, luft) + luft * r * .4], [x + mix(-3, -22, luft) + r * (1 - luft * .5), Y + mix(lang, 3, luft) + luft * r]], [4.6, 4, 0]);
  });
  if (vorn) maleGesicht(g, P, h, ...K(54, -97, true), .6 + .4 * weich((blick - .35) / .5), schmuck);
  else {
    if (P.blesse) haut(STIL.weiss, [60, -96.5, 66, -91, 73, -83, 70, -83, 63, -90], true);
    ohr(P.fell, 49.5, h.zuck || 0);
    if (schmuck !== 'bauhelm') { const r = schuettel * 5 * Math.sin(zeit * 22) + Math.sin(phase + zeit * 1.7) * mix(.6, 2, lauf); straehne(g, P.maehne, [K(50, -105, true), K(56, -101 - luft * 2, true), K(60 - luft * 12 + r * .4, -93 - luft * 10 + r, true)], [3, 3.2, 0]); }
    if (P.horn) { kante(0xe0a526, [[55, -102], [62, -96], [74, -122]]); g.lineStyle(1.4, 0xfff0b8); linie(59, -104.5, 64.5, -101, true); linie(64, -110, 68, -107.5, true); }
    if (schmuck === 'kranz') for (let i = 0; i < 6; i++) { const t = i / 5, x = mix(44, 58, t), Y = mix(-110, -99, t) - 3 * Math.sin(t * 3.14); for (let k = 0; k < 4; k++) punkt(i % 2 ? STIL.weiss : 0xe86a92, x + 1.8 * Math.cos(k * 1.57), Y + 1.8 * Math.sin(k * 1.57), 1.9); punkt(0xf6d047, x, Y, 1.3); }
    if (schmuck === 'feder') { haut(STIL.gefahr, [52, -106, 50, -120, 42 - s * .4, -130, 38 - s * .4, -124, 44, -116], true); haut(STIL.weiss, [52, -106, 54, -118, 51 - s * .4, -129, 46 - s * .4, -126, 48, -116], true); }
    if (schmuck === 'bauhelm') { haut(0xf6c62f, [42, -104, 43, -115, 51, -120, 59, -113, 61, -101, 52, -103], true); stab(0xf6c62f, 41, -104, 1.8, 66, -98, 1.8); g.lineStyle(2, 0xc9961a); linie(51, -119, 52, -104, true); }
    if (schmuck === 'krone') kante(0xe0a526, [[44, -109], [42, -121], [47.5, -115], [51, -123], [53.5, -114], [60, -117], [57, -105]]);
    // Auge, Nüster, Mundwinkel, Zaumzeug
    const froh = h.froh || 0, [ax, ay] = K(58.5, -92, true);
    if (froh > .6) { g.lineStyle(1.7, STIL.tinte); linie(55.6, -90.6, 57.2, -93.2, true); linie(57.2, -93.2, 59.6, -93.2, true); linie(59.6, -93.2, 61.4, -90.6, true); }
    else if ((h.lid || 0) > .55) { g.lineStyle(1.6, STIL.tinte); linie(56, -91.4, 61, -91, true); }
    else { tupf(g, STIL.tinte, ax, ay, 2.3); tupf(g, 0xffffff, ax + .7, ay - .8, .8); }
    tupf(g, STIL.tinte, ...K(73, -80, true), 1.1 + .7 * (h.nuester || 0));
    g.lineStyle(1.2, STIL.tinte); if (maul < .1) { linie(73.5, -76, 68, -77.5, true); if (froh > .3) linie(68, -77.5, 66.5, -80, true); }
    g.lineStyle(1.8, P.decke); linie(65, -94, 62.5, -79, true); linie(52, -102, 54, -82, true);
    if (schmuck === 'taucher') { g.lineStyle(3, STIL.tinte); linie(46, -95, 56, -92, true); punkt(0xf6c62f, 59, -92, 6.4); punkt(0x9fdcf0, 59, -92, 4.4); punkt(STIL.tinte, 59, -92, 1.8); stab(0xe8792b, 66, -75, 2, 50, -80, 2); stab(0xe8792b, 50, -80, 2, 46, -122, 2); stab(STIL.weiss, 46, -118, 2.3, 46, -124, 2.3); }
  }
  // vordere Beine
  bein(0, -37, -48 + y, phase + 3.2, false, P.fell);
  bein(2, 27, -46 + y, phase, true, P.fell);
  // Decke und Sattel
  form(g, D ? D[0] : P.decke, [-17, -66 + y, 12, -67 + y, 13, -48 + y, -15, -47 + y]);
  if (D) {
    const art = A.decke.id;
    if (art === 'karo') { g.lineStyle(2, D[1], .9); for (const k of [-10, -2, 6]) g.lineBetween(k, -65 + y, k, -48 + y); for (const k of [-60, -53]) g.lineBetween(-15, k + y, 12, k + y); }
    if (art === 'punkte') { g.fillStyle(D[1]); for (const [a, b] of [[-11, -59], [-4, -53], [3, -59], [9, -53], [-12, -51]]) g.fillCircle(a, b + y, 1.9); }
    if (art === 'blumen') for (const [a, b] of [[-10, -57], [-1, -52], [8, -57]]) { g.fillStyle(D[1]); for (let k = 0; k < 5; k++) g.fillCircle(a + 2 * Math.cos(k * 1.257), b + y + 2 * Math.sin(k * 1.257), 1.6); g.fillStyle(0xf6d047); g.fillCircle(a, b + y, 1.3); }
    if (art === 'regenbogen') D.forEach((f, i) => eck(g, f, [{ x: -15.5 + i * .2, y: -63 + i * 3 + y }, { x: 12.5, y: -63 + i * 3 + y }, { x: 12.5, y: -60 + i * 3 + y }, { x: -15.5, y: -60 + i * 3 + y }]));
    if (art === 'schluepfer') { eck(g, D[1], [[-9, -61], [6, -61], [6, -56], [1, -51], [-4, -51], [-9, -56]].map(([a, b]) => ({ x: a, y: b + y }))); g.fillStyle(D[2]); for (const [a, b] of [[-5, -58], [2, -58], [-1.5, -54]]) g.fillCircle(a, b + y, 1.3); }
    if (art === 'gold') { g.lineStyle(1.8, D[1]); g.lineBetween(-14, -50 + y, 12, -51 + y); g.fillStyle(D[1]); g.fillCircle(-1, -56.5 + y, 3.2); g.fillStyle(STIL.gefahr); g.fillCircle(-1, -56.5 + y, 1.6); }
  }
  form(g, STIL.holz, [-14, -68 + y, -4, -66 + y, 10, -70 + y, 9, -62 + y, -12, -62 + y]);
  // Reiter: geht beim Sprung aus dem Sattel nach vorn
  if (R && R.huhn) {                                // flattert beim Sprung
    const jubel = h.jubel || 0, Y = -72 + y - w * 9 - jubel * 5 * Math.abs(Math.sin(zeit * 9)), f = w || jubel ? Math.sin(phase * 3 + (u || 0) * 40 + jubel * zeit * 26) * 9 : 0;
    form(g, STIL.weiss, [-16, Y - 14, -12, Y - 3, 0, Y + 2, 10, Y - 4, 13, Y - 18, 12, Y - 30, 5, Y - 31, 2, Y - 20, -6, Y - 14]);
    form(g, 0xe3e6da, [-10, Y - 11 - f, 2, Y - 13, 5, Y - 7, -2, Y - 3, -10, Y - 5 - f * .6]);
    g.fillStyle(STIL.gefahr); for (const [a, b] of [[4, -32], [8, -34], [11, -31]]) g.fillCircle(a, Y + b, 2.8); g.fillCircle(14, Y - 20, 2.2);
    eck(g, 0xf0a81c, [{ x: 12, y: Y - 28 }, { x: 20, y: Y - 24.5 }, { x: 12, y: Y - 22.5 }]); g.fillStyle(STIL.tinte); g.fillCircle(9, Y - 27, 1.4);
    g.lineStyle(2, 0xf0a81c); g.lineBetween(-2, Y, -1, Y + 7); g.lineBetween(4, Y, 5, Y + 7);
  } else if (R) {
    // federt im Takt des Galopps, duckt sich bei hohem Tempo
    const feder = lauf * (1 - w), hx = -3 + w * 5 + eile * 2 * feder, hy = -71 + y - w * 7 - feder * (1.2 + 2 * Math.sin(phase + 1.9)) + (h.stauch || 0) * .5, sx = hx + 9 + w * 8 + eile * 5 * feder - steigen * 3, sy = hy - 25 + w * 5 + eile * 4 * feder, jubel = h.jubel || 0;
    const [zx, zy] = vorn ? K(54, -78, true) : K(63, -80, true);
    glied(g, R.haar, sx - 3, sy - 6, 3, sx - 14 - eile * 4 * feder, sy + 4 - lauf * 3 + s * .5, 1.5);
    glied(g, R.hose, hx, hy, 5.5, 10 + w * 2, -58 + y, 4.8);
    glied(g, STIL.tinte, 10 + w * 2, -58 + y, 4.4, 3, -42 + y, 3.6);
    glied(g, STIL.tinte, 3, -41 + y, 3, 9, -40 + y, 2.4);
    glied(g, R.jacke, hx, hy - 1, 6, sx, sy + 3, 7);
    g.lineStyle(1.5, STIL.tinte); g.lineBetween(26 + w * 6, -78 + y, zx, zy);
    // Arm am Zügel, beim Jubeln mit der Faust nach oben
    const jb = weich(jubel), wink = jb * 3 * Math.sin(zeit * 12), ex = mix(sx + 9, sx + 12, jb), ey = mix(sy + 14, sy - 6, jb), fx = mix(25 + w * 6, sx + 13 + wink, jb), fy = mix(-78 + y, sy - 24, jb);
    glied(g, R.jacke, sx + 1, sy + 4, 3.8, ex, ey, 3.2);
    glied(g, R.jacke, ex, ey, 3.2, fx, fy, 2.6);
    g.fillStyle(0xf0c3a0); g.fillCircle(sx + 4, sy - 9, 6.2); g.fillCircle(fx, fy, 2.8);
    if (R.hut === 'cowboy') { form(g, R.helm, [sx - 1, sy - 13, sx, sy - 22, sx + 4, sy - 20, sx + 9, sy - 22, sx + 10, sy - 13]); glied(g, R.helm, sx - 8, sy - 14, 1.6, sx + 17, sy - 12, 1.6); }
    else if (R.hut === 'zauber') { eck(g, R.helm, [{ x: sx - 3, y: sy - 12 }, { x: sx + 11, y: sy - 11 }, { x: sx - 7, y: sy - 36 }]); glied(g, 0xf6d047, sx - 6, sy - 12, 1.8, sx + 15, sy - 10.5, 1.8); g.fillStyle(0xf6d047); g.fillCircle(sx + 2, sy - 19, 1.6); g.fillCircle(sx - 2, sy - 26, 1.3); }
    else form(g, R.helm, [sx - 4, sy - 8, sx - 3, sy - 17, sx + 4, sy - 19, sx + 11, sy - 15, sx + 12, sy - 11, sx + 16, sy - 9, sx + 8, sy - 10]);
    if (R.visier) { eck(g, R.helm, [{ x: sx + 2, y: sy - 11 }, { x: sx + 12, y: sy - 11 }, { x: sx + 10, y: sy - 3 }, { x: sx, y: sy - 3 }]); g.lineStyle(1.4, STIL.tinte); g.lineBetween(sx + 4, sy - 8, sx + 11, sy - 8); form(g, R.haar, [sx + 3, sy - 18, sx - 2, sy - 27, sx - 12, sy - 24, sx - 6, sy - 20]); }
  }
  if (P.fluegel) fluegel(0xffffff, -2);
}

// ---------- Hindernisse ----------
// stangen: [Höhe hinten, Höhe vorn, Art]. hoch = so hoch müssen die Hufe. weit = halbe Breite in Laufrichtung.
const HINDERNISSE = {
  stangen: { hoch: 50, weit: 0, pfosten: 60, stangen: [[14, 14, 'rot'], [33, 33, 'rot'], [52, 52, 'rot']] },
  kreuz: { hoch: 32, weit: 0, pfosten: 60, stangen: [[52, 8, 'rot'], [8, 52, 'rot']] },
  graben: { hoch: 0, weit: 38, pfosten: 0, stangen: [[15, 15, 'weiss']] },
  stroh: { hoch: 44, weit: 0, pfosten: 0, stangen: [[44, 44, 'weiss']] },
  stifte: { hoch: 50, weit: 0, pfosten: 60, stangen: [[14, 14, 0x3c8fc4], [33, 33, 0xf6d047], [52, 52, 0x3f8a3c]] },
  waesche: { hoch: 50, weit: 0, pfosten: 66, stangen: [[62, 62, 'leine']] },
  breit: { hoch: 0, weit: 78, pfosten: 0, stangen: [[15, 15, 'weiss']] },
  rolle: { hoch: 44, weit: 0, pfosten: 0, stangen: [] },
  mauer: { hoch: 46, weit: 0, pfosten: 0, stangen: [] },
  moehren: { hoch: 50, weit: 0, pfosten: 62, stangen: [[12, 12, 'moehre'], [31, 31, 'moehre'], [50, 50, 'moehre']] }
};

function maleStange(g, a, b, art) {
  if (typeof art === 'number') {                   // Buntstift
    const P = t => [mix(a.x, b.x, t), mix(a.y, b.y, t)];
    glied(g, art, ...P(0), 5, ...P(.8), 5, false); glied(g, 0xf0cfa0, ...P(.8), 5, ...P(.94), 1.8, false); glied(g, art, ...P(.93), 2, ...P(1), .6);
    g.lineStyle(1.5, STIL.weiss, .6); g.lineBetween(P(0)[0] + 1.5, P(0)[1] - 1.5, P(.8)[0] + 1.5, P(.8)[1] - 1.5);
    return;
  }
  if (art === 'leine') {                           // Wäscheleine: Hemd, Socken, Hose
    const P = (t, r) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) + r + 6 * Math.sin(t * Math.PI) });
    const tuch = (f, t1, t2, l) => eck(g, f, [P(t1, 0), P(t2, 0), P(t2 - .01, l), P(t1 + .01, l)]);
    g.lineStyle(2.5, STIL.tinte);
    for (let i = 0; i < 8; i++) { const p = P(i / 8, 0), q = P((i + 1) / 8, 0); g.lineBetween(p.x, p.y, q.x, q.y); }
    tuch(0xe86a92, .08, .3, 30); tuch(STIL.weiss, .36, .44, 24); tuch(STIL.weiss, .48, .56, 24); tuch(0x3c8fc4, .62, .74, 36); tuch(0x347fae, .76, .9, 36);
    return;
  }
  if (art === 'moehre') {
    for (const [dx, dy] of [[-9, -9], [-1, -13], [7, -9]]) glied(g, 0x3f8a3c, a.x, a.y, 2.5, a.x + dx, a.y + dy, 2);
    glied(g, 0xe8792b, a.x, a.y, 8, b.x, b.y, 2.5);
    g.lineStyle(1.5, 0xb95518);
    for (const t of [.2, .4, .62]) { const x = mix(a.x, b.x, t), y = mix(a.y, b.y, t); g.lineBetween(x - 5 + t * 4, y - 1, x + 1, y + 1); }
    return;
  }
  const n = 5;
  for (let i = 0; i < n; i++) glied(g, art === 'rot' && i % 2 === 0 ? STIL.gefahr : i % 2 ? STIL.weiss : 0xe3e6da,
    mix(a.x, b.x, i / n), mix(a.y, b.y, i / n), 3.6, mix(a.x, b.x, (i + 1) / n), mix(a.y, b.y, (i + 1) / n), 3.6, i === 0 || i === n - 1);
}

// t = Sekunden seit dem Abwurf, null = steht
function maleHindernis(hinten, vorn, art, t, zufall, dreh = 0) {
  const H = HINDERNISSE[art], R = .42;
  hinten.clear(); vorn.clear();
  const nass = art === 'graben' || art === 'breit';
  if (!nass) eck(hinten, STIL.tinte, [nah(3, -R), nah(H.hoch * .75, -R + .04), nah(H.hoch * .75, R + .1), nah(3, R + .04)], .16);   // Schlagschatten
  if (nass) {
    const w = art === 'breit' ? 96 : 50;
    eck(hinten, 0x7a5a3a, [nah(-w - 8, -.48), nah(w + 8, -.48), nah(w + 8, .48), nah(-w - 8, .48)]);
    eck(hinten, STIL.wasser, [nah(-w, -.42), nah(w, -.42), nah(w, .42), nah(-w, .42)]);
    hinten.lineStyle(2.5, 0xbfe3f2);
    for (const [s, z] of (art === 'breit' ? [[-70, -.2], [-20, .05], [40, -.25], [52, .2], [-52, .3]] : [[-24, -.2], [14, 0], [-8, .25]])) { const a = nah(s, z), b = nah(s + 22, z); hinten.lineBetween(a.x, a.y, b.x, b.y); }
  }
  if (art === 'mauer') for (let lage = 0; lage < 2; lage++) for (let i = 0; i < 3; i++) {
    const z = (i - 1) * .29, w = zufall[i], f = t !== null && lage ? Math.min(t, .5) : 0, u = Math.max(0, lage * 24 - 300 * f * f), s = f * (50 + 110 * w), d = .14;
    const farbe = (lage + i) % 2 ? [0xd9826a, 0xb9573f, 0xa44a35] : [0xe3957c, 0xc4634a, 0xad5039];
    eck(hinten, farbe[0], [nah(s - 13, z - d, u + 24), nah(s + 13, z - d, u + 24), nah(s + 13, z + d, u + 24), nah(s - 13, z + d, u + 24)]);
    eck(hinten, farbe[1], [nah(s - 13, z - d, u + 24), nah(s - 13, z + d, u + 24), nah(s - 13, z + d, u), nah(s - 13, z - d, u)]);
    eck(hinten, farbe[2], [nah(s - 13, z + d, u + 24), nah(s + 13, z + d, u + 24), nah(s + 13, z + d, u), nah(s - 13, z + d, u)]);
    hinten.lineStyle(1.6, 0xf0c9b4, .8); hinten.strokePoints([nah(s - 13, z - d, u + 24), nah(s - 13, z + d, u + 24), nah(s - 13, z + d, u), nah(s - 13, z - d, u)], true);
  }
  if (art === 'stroh') for (const z of [-.24, .24]) {
    const kipp = t === null ? 0 : Math.min(1, t * 4) * (z < 0 ? 26 : 12), d = .22, h = 36;
    eck(hinten, 0xf0cf6a, [nah(-18 + kipp, z - d, h), nah(18 + kipp, z - d, h), nah(18 + kipp, z + d, h), nah(-18 + kipp, z + d, h)]);
    eck(hinten, 0xd9ab3f, [nah(-18 + kipp, z - d, h), nah(-18 + kipp, z + d, h), nah(-18 + kipp, z + d), nah(-18 + kipp, z - d)]);
    eck(hinten, 0xc4952f, [nah(-18 + kipp, z + d, h), nah(18 + kipp, z + d, h), nah(18 + kipp, z + d), nah(-18 + kipp, z + d)]);
    hinten.lineStyle(2, STIL.gefahr);
    for (const k of [-7, 7]) { const a = nah(k + kipp, z - d, h), b = nah(k + kipp, z + d, h), c = nah(k + kipp, z + d); hinten.lineBetween(a.x, a.y, b.x, b.y); hinten.lineBetween(b.x, b.y, c.x, c.y); }
  }
  if (art === 'rolle') {                           // runder Ballen, liegt quer und rollt einem entgegen
    const R2 = 22, weg = t === null ? 0 : Math.min(t, .6) * 90, a = nah(weg, -.3, R2), b = nah(weg, .3, R2);
    glied(hinten, 0xd9ab3f, a.x, a.y, R2, b.x, b.y, R2);
    hinten.fillStyle(0xf0cf6a); hinten.fillCircle(b.x, b.y, R2 - 1);
    hinten.lineStyle(2.4, 0xb98527);
    let v = null; for (let i = 0; i <= 26; i++) { const q = dreh + (t || 0) * 9 + i * .55, r = 2 + i * .7, p = { x: b.x + r * Math.cos(q), y: b.y + r * Math.sin(q) }; if (v) hinten.lineBetween(v.x, v.y, p.x, p.y); v = p; }
    hinten.lineStyle(2, STIL.gefahr); for (const z of [-.12, .1]) { const c = nah(weg, z, R2); hinten.beginPath(); hinten.arc(c.x, c.y, R2 + .5, -1.9, 1.1); hinten.strokePath(); }
  }
  const pfosten = (g, z) => {
    const u = nah(0, z), o = nah(0, z, H.pfosten), f1 = nah(-11, z), f2 = nah(11, z);
    glied(g, 0x6b4527, f1.x, f1.y, 3, f2.x, f2.y, 3);
    glied(g, STIL.weiss, u.x, u.y, 5, o.x, o.y, 5);
    g.fillStyle(STIL.gefahr); g.fillCircle(o.x, o.y - 2, 6);
  };
  if (H.pfosten) pfosten(hinten, -R - .04);
  H.stangen.forEach(([h1, h2, was], i) => {
    let s1 = 0, s2 = 0;
    if (t !== null) {
      const z = zufall[i], fall = (h, v) => Math.max(4, h + v * t - 420 * t * t), weg = Math.min(t, .55);
      h1 = fall(h1, 70 * z); h2 = fall(h2, 110 * (1 - z)); s1 = weg * (30 + 130 * z); s2 = weg * (150 - 140 * z);
    }
    maleStange(hinten, nah(s1, -R, h1), nah(s2, R, h2), was);
  });
  if (H.pfosten) pfosten(vorn, R + .04);
}

function maleLinie(g, abstand) {
  g.clear(); g.roh = true;                         // in jedem Stil gut zu sehen
  const [aussen, innen] = ART.absprung || [STIL.linie, 0xffffff];
  for (const [breite, alpha, farbe] of [[24, .28, aussen], [14, .6, aussen], [6, 1, innen]])
    for (let i = 0; i < 5; i++) {
      const a = nah(abstand, -.47 + i * .2), b = nah(abstand, -.47 + i * .2 + .13);
      g.lineStyle(breite, farbe, alpha); g.lineBetween(a.x, a.y, b.x, b.y);
    }
}

// ---------- Landschaften ----------
// Alle WERTE.landWechsel Reihen kommt die nächste. Bäume und Büsche tauschen sich aus, sobald sie links aus dem Bild sind.
const LAENDER = [
  { name: 'Sommerwiese', himmel: 0xa9d9e4, hinten: 0x7cb052, vorn: 0x6ea548, baum: ['laubbaum', 'tanne', 'birke'], busch: ['busch', 'zuschauer', 'blumen'], blume: ['blumen', 'busch'], gras: 'gras' },
  { name: 'Herbstwald', himmel: 0xf3dcae, hinten: 0xb7a54a, vorn: 0xa3963f, baum: ['ahorn', 'buche', 'tanne', 'birkeGelb'], busch: ['buschRot', 'zuschauer', 'pilze'], blume: ['pilze', 'buschRot'], gras: 'grasGelb', flocken: [0xd9662b, 0xe8a531, 0xb5442a] },
  { name: 'Küste', himmel: 0x9fdcf0, hinten: 0xe8d9a4, vorn: 0xdcc88c, baum: ['kiefer', 'strandkorb', 'kiefer'], busch: ['duenengras', 'zuschauer', 'duenengras'], blume: ['duenengras', 'blumen'], gras: 'grasGelb' },
  { name: 'Winter', himmel: 0xc9dfe8, hinten: 0xeef4f5, vorn: 0xe3edef, baum: ['tanneSchnee', 'kahl', 'tanneSchnee'], busch: ['buschSchnee', 'zuschauer', 'schneemann'], blume: ['buschSchnee', 'schneemann'], gras: 'grasGrau', flocken: [0xffffff] }
];

// Einmal in doppelter Auflösung in Texturen gemalt
function maleTexturen(szene) {
  if (szene.textures.exists('muenze')) return;
  const bild = (name, w, h, f) => { TEXTUREN.push(name); const g = szene.make.graphics({}, false); g.roh = name.startsWith('muenze'); g.scaleCanvas(2, 2); f(g); g.generateTexture(name, w * 2, h * 2); g.destroy(); };
  const T = Math.PI * 2, STAMM = 0x6b4527;
  bild('regen', 6, 44, g => { g.fillStyle(0xdcecf7); g.fillRect(1, 0, 3, 42); });
  const kamm = (g, farbe, H, f) => { const p = [{ x: 0, y: H }]; for (let x = 0; x <= 960; x += 8) p.push({ x, y: f(x / 960 * T) }); p.push({ x: 960, y: H }); umrissAus++; eck(g, farbe, p); umrissAus--; if (ART.strich) for (const [b, c, a] of ART.strich(farbe)) { g.roh = true; g.lineStyle(b, c, a); g.strokePoints(p.slice(1, -1)); g.roh = false; } };
  const fern = a => 62 - 26 * Math.sin(a + 1) - 22 * Math.sin(3 * a) - 7 * Math.sin(7 * a), mittel = a => 98 - 20 * Math.sin(2 * a) - 14 * Math.sin(5 * a + 2);
  const huegel = a => 52 - 20 * Math.sin(2 * a + 1) - 8 * Math.sin(3 * a);

  [[0x9cc9cb, 0x7fb3b5], [0xe2bd8a, 0xcf9d68]].forEach(([a, b], i) => bild('berge' + i, 960, 190, g => { kamm(g, a, 190, fern); kamm(g, b, 190, mittel); }));
  bild('berge2', 960, 190, g => {                  // Meer mit Segelbooten und Leuchtturm
    g.fillStyle(0x3f93bd); g.fillRect(0, 74, 960, 116);
    g.lineStyle(2, 0x8cc6de); for (let i = 0; i < 44; i++) { const x = i * 211 % 930, y = 82 + i * 37 % 60; g.lineBetween(x, y, x + 12 + y / 6, y); }
    for (const [x, m, f] of [[150, 1, STIL.weiss], [420, .7, 0xf6d047], [560, .55, STIL.weiss]]) {
      eck(g, f, [{ x, y: 76 - 30 * m }, { x: x + 18 * m, y: 76 }, { x, y: 76 }]); eck(g, STIL.gefahr, [{ x: x - 3 * m, y: 76 - 22 * m }, { x: x - 3 * m, y: 76 }, { x: x - 13 * m, y: 76 }]);
      eck(g, STIL.tinte, [{ x: x - 16 * m, y: 78 }, { x: x + 22 * m, y: 78 }, { x: x + 15 * m, y: 78 + 7 * m }, { x: x - 11 * m, y: 78 + 7 * m }]);
    }
    form(g, 0x7f9f78, [690, 92, 720, 70, 790, 58, 850, 64, 900, 84, 910, 96, 800, 100]);
    [0, 1, 2, 3].forEach(i => glied(g, i % 2 ? STIL.weiss : STIL.gefahr, 800, 60 - i * 11, 7 - i * .7, 800, 49 - i * 11, 6.3 - i * .7, false));
    g.fillStyle(0xf6d047); g.fillRect(796, 9, 8, 7); eck(g, STIL.gefahr, [{ x: 794, y: 9 }, { x: 800, y: 2 }, { x: 806, y: 9 }]);
  });
  bild('berge3', 960, 190, g => {
    kamm(g, 0xa9c3d0, 190, fern);
    kamm(g, STIL.weiss, 190, a => Math.min(fern(a) + 2, 200)); kamm(g, 0xa9c3d0, 190, a => Math.max(fern(a), 50 + 9 * Math.sin(17 * a) + 5 * Math.sin(29 * a)));
    kamm(g, 0xcfe0e6, 190, mittel);
  });
  const wald = [[0x6fa36b, 0x4c8353, 0x86b85a], [0xc98f45, 0xb0612f, 0xc2ab50], null, [0xdbe8ec, 0x6f9088, 0xf2f7f7]];
  wald.forEach((f, n) => bild('huegel' + n, 960, 170, g => {
    if (!f) { kamm(g, 0xf0e3b8, 170, a => 112 - 10 * Math.sin(2 * a + 1) - 6 * Math.sin(5 * a)); kamm(g, 0xe8d9a4, 170, a => 128 - 8 * Math.sin(a) - 6 * Math.sin(4 * a + 1)); return; }
    kamm(g, f[0], 170, huegel);
    for (let i = 0; i < 26; i++) {
      const x = 30 + i * 35 + (i * 37 % 19), y = huegel(x / 960 * T);
      if (i % 7 < 4) n === 3 ? eck(g, f[1], [{ x, y: y - 24 - i % 5 * 2 }, { x: x + 10, y: y + 6 }, { x: x - 10, y: y + 6 }]) : (g.fillStyle(i % 3 ? f[1] : mixFarbe(f[1], f[0], .4)), g.fillEllipse(x, y - 4, 26 + i * 7 % 12, 26 + i * 5 % 14));
      if (i % 9 === 5) { eck(g, STIL.weiss, [{ x: x - 9, y: y + 8 }, { x: x + 9, y: y + 8 }, { x: x + 9, y: y - 3 }, { x: x - 9, y: y - 3 }]); eck(g, 0xb9573f, [{ x: x - 12, y: y - 3 }, { x: x + 12, y: y - 3 }, { x: x + 6, y: y - 12 }, { x: x - 6, y: y - 12 }]); }
    }
    kamm(g, f[2], 170, a => 96 - 12 * Math.sin(a) - 9 * Math.sin(3 * a + 1));
  }));
  bild('wolke', 150, 50, g => { g.fillStyle(STIL.weiss); g.fillEllipse(75, 36, 140, 24); g.fillEllipse(56, 26, 60, 38); g.fillEllipse(92, 28, 50, 28); });

  const boden = (g, x, y, b) => { g.fillStyle(STIL.tinte, .16); g.fillEllipse(x, y, b, 9); };
  const laub = (name, dunkel, hell, licht) => bild(name, 110, 150, g => {
    boden(g, 62, 145, 84);
    glied(g, STAMM, 55, 148, 7, 55, 80, 5); glied(g, STAMM, 55, 104, 3.5, 74, 84, 2.5);
    form(g, dunkel, [55, 6, 88, 22, 104, 56, 90, 94, 55, 106, 20, 94, 6, 58, 24, 22]);
    form(g, hell, [50, 10, 78, 22, 88, 48, 70, 70, 40, 76, 16, 62, 24, 26]);
    form(g, licht, [44, 16, 62, 20, 66, 34, 46, 40, 28, 38, 30, 24]);
  });
  laub('laubbaum', 0x2f5d3a, 0x4c8a47, 0x68a557); laub('ahorn', 0x9c3b22, 0xc9552b, 0xe07a3a); laub('buche', 0xb06a1e, 0xdb9230, 0xf0b550);
  const tanne = (name, f, schnee) => bild(name, 80, 160, g => {
    boden(g, 46, 155, 62);
    glied(g, STAMM, 40, 158, 5, 40, 130, 5);
    [[132, 38], [98, 30], [64, 22]].forEach(([y, b], i) => {
      eck(g, f[i], [{ x: 40, y: y - 60 }, { x: 40 + b, y: y + 6 }, { x: 40 - b, y: y + 6 }]);
      if (schnee) eck(g, STIL.weiss, [{ x: 40, y: y - 60 }, { x: 40 + b * .62, y: y - 19 }, { x: 40 + b * .3, y: y - 26 }, { x: 40, y: y - 16 }, { x: 40 - b * .35, y: y - 27 }, { x: 40 - b * .62, y: y - 19 }]);
    });
  });
  tanne('tanne', [0x24492f, 0x2f5d3a, 0x3c7148]); tanne('tanneSchnee', [0x3b6058, 0x46716a, 0x55827a], true);
  const birke = (name, f) => bild(name, 70, 150, g => {
    boden(g, 40, 145, 46);
    glied(g, STIL.weiss, 35, 148, 4.5, 35, 40, 3);
    g.fillStyle(STIL.tinte); for (const y of [136, 122, 104]) g.fillRect(32, y, 5, 2);
    form(g, f, [35, 4, 56, 28, 60, 66, 48, 96, 24, 98, 10, 70, 14, 28]);
    form(g, mixFarbe(f, 0xffffff, .22), [32, 12, 46, 30, 46, 52, 28, 60, 18, 46, 20, 28]);
  });
  birke('birke', 0xa9c44f); birke('birkeGelb', 0xe6bb3c);
  bild('kahl', 110, 150, g => {
    const ast = (x, y, a, l, r) => { const X = x + l * Math.sin(a), Y = y - l * Math.cos(a); glied(g, 0x5b4636, x, y, r, X, Y, r * .6); if (l > 11) { ast(X, Y, a - .5, l * .7, r * .6); ast(X, Y, a + .42, l * .72, r * .6); } };
    ast(55, 148, 0, 48, 6);
  });
  bild('kiefer', 120, 150, g => {
    glied(g, 0x8a5a34, 50, 148, 6, 62, 60, 4); glied(g, 0x8a5a34, 58, 84, 3, 84, 62, 2.5);
    form(g, 0x3b6b45, [8, 50, 24, 30, 54, 16, 90, 22, 114, 46, 96, 62, 60, 56, 26, 62]); form(g, 0x55885a, [22, 42, 40, 26, 66, 22, 86, 34, 58, 42]);
  });
  bild('strandkorb', 64, 74, g => {
    form(g, STIL.weiss, [6, 72, 6, 30, 12, 8, 34, 2, 54, 10, 58, 34, 58, 72]);
    [0, 1, 2, 3].forEach(i => eck(g, i % 2 ? STIL.weiss : 0x3c8fc4, [{ x: 12 + i * 10, y: 14 }, { x: 22 + i * 10, y: 14 }, { x: 22 + i * 10, y: 50 }, { x: 12 + i * 10, y: 50 }]));
    eck(g, 0xb98f52, [{ x: 8, y: 50 }, { x: 56, y: 50 }, { x: 56, y: 70 }, { x: 8, y: 70 }]);
  });
  const busch = (name, a, b) => bild(name, 90, 50, g => { form(g, a, [6, 46, 10, 24, 28, 12, 48, 6, 70, 16, 84, 32, 84, 47]); form(g, b, [18, 34, 26, 18, 48, 11, 64, 22, 50, 34]); });
  busch('busch', 0x2f5d3a, 0x4c8a47); busch('buschRot', 0x9c3b22, 0xd06a2f); busch('buschSchnee', 0x5d7f78, STIL.weiss);
  bild('blumen', 60, 34, g => {
    [[8, 16, 0xfffaf0], [20, 8, 0xe86a92], [32, 15, 0xfffaf0], [44, 7, 0xe86a92], [53, 17, 0xfffaf0]].forEach(([x, y, f]) => {
      glied(g, 0x3f7a3b, x, 33, 1.3, x, y, 1); g.fillStyle(f); for (let i = 0; i < 5; i++) g.fillCircle(x + 3.6 * Math.cos(i * T / 5), y + 3.6 * Math.sin(i * T / 5), 2.8); g.fillStyle(0xf6d047); g.fillCircle(x, y, 2.2);
    });
  });
  bild('pilze', 54, 34, g => { for (const [x, m] of [[16, 1], [36, .7]]) { glied(g, STIL.weiss, x, 33, 4 * m, x, 18 + 6 * (1 - m) * 2, 3.4 * m); const y = 33 - 15 * m; form(g, STIL.gefahr, [x - 14 * m, y, x - 9 * m, y - 11 * m, x, y - 15 * m, x + 9 * m, y - 11 * m, x + 14 * m, y, x, y + 2 * m]); g.fillStyle(STIL.weiss); g.fillCircle(x - 5 * m, y - 5 * m, 2 * m); g.fillCircle(x + 4 * m, y - 8 * m, 2.2 * m); } });
  bild('schneemann', 50, 66, g => {
    g.fillStyle(0xcddde3); g.fillCircle(26, 48, 17); g.fillCircle(26, 24, 12); g.fillStyle(STIL.weiss); g.fillCircle(24, 47, 16); g.fillCircle(24, 23, 11);
    g.fillStyle(STIL.tinte); g.fillCircle(21, 20, 1.6); g.fillCircle(28, 20, 1.6); g.fillCircle(24, 42, 1.8); g.fillCircle(24, 50, 1.8); g.fillRect(13, 10, 22, 3); g.fillRect(17, 0, 14, 11);
    glied(g, 0xe8792b, 25, 25, 2.4, 37, 27, .5); glied(g, STIL.gefahr, 15, 32, 2.6, 34, 32, 2.6);
  });
  const halme = (name, f, w, h, n) => bild(name, w, h, g => { for (let i = 0; i < n; i++) { const x = w * (.25 + .5 * i / (n - 1)); glied(g, f, x, h - 1, 1.8, x + (i / (n - 1) - .5) * w * .5, 3 + i % 2 * 3, .6); } });
  halme('gras', 0x5d9447, 26, 16, 4); halme('grasGelb', 0x8f8438, 26, 16, 4); halme('grasGrau', 0xa9bcc0, 26, 16, 4); halme('duenengras', 0x9aa552, 64, 42, 11);
  bild('zuschauer', 110, 52, g => {                // Publikum am Zaun mit Fähnchen
    [[14, 0xc8352b, 0x5a3a22], [38, 0xf0a81c, 0x26352b], [62, 0x3c8fc4, 0xe2b04a], [90, 0x2e7d4f, 0x8a4a2a]].forEach(([x, jacke, haar], i) => {
      const y = 20 + i * 5 % 7;
      form(g, jacke, [x - 11, 52, x - 9, y + 12, x, y + 7, x + 9, y + 12, x + 11, 52]);
      g.fillStyle(haar); g.fillCircle(x, y - 1.5, 7.6); g.fillStyle([0xf0c3a0, 0xb97a50, 0xf3cfae, 0xd9a27a][i]); g.fillCircle(x + 1, y + 1, 6.2);
      if (i % 2) { glied(g, jacke, x + 7, y + 14, 2.6, x + 13, y, 2.2); g.lineStyle(1.5, STIL.tinte); g.lineBetween(x + 13, y, x + 13, y - 17); eck(g, STIL.gefahr, [{ x: x + 13, y: y - 17 }, { x: x + 2, y: y - 13 }, { x: x + 13, y: y - 9 }]); }
    });
  });
  bild('ballon', 90, 130, g => {                   // Heißluftballon in Turnierfarben
    g.lineStyle(1.8, 0x6b4527); g.lineBetween(31, 82, 37, 108); g.lineBetween(59, 82, 53, 108);
    form(g, STIL.gefahr, [45, 4, 72, 14, 84, 40, 76, 66, 58, 86, 32, 86, 14, 66, 6, 40, 18, 14]);
    form(g, STIL.weiss, [45, 4, 57, 16, 64, 42, 60, 66, 52, 86, 38, 86, 30, 66, 26, 42, 33, 16]);
    form(g, STIL.muenze, [45, 4, 50, 18, 53, 42, 51, 66, 48, 86, 42, 86, 39, 66, 37, 42, 40, 18]);
    eck(g, 0x8a5a34, [{ x: 36, y: 107 }, { x: 54, y: 107 }, { x: 52, y: 122 }, { x: 38, y: 122 }]);
  });
  bild('spur', 24, 8, g => { g.fillStyle(0xb98f52); g.fillEllipse(6, 4, 9, 5); g.fillEllipse(18, 4, 7, 4); });
  // je Bahn eine Farbe: hinten türkis, Mitte gold, vorn pink
  [['muenze0', 0x146a70, 0x2fb5b5, 0xd5fbf4], ['muenze1', 0xb8740e, STIL.muenze, 0xfff0b8], ['muenze2', 0x9c2c56, 0xe8649a, 0xffe3ee], ['muenze', 0xb8740e, STIL.muenze, 0xfff0b8]].forEach(([name, rand, mitte, licht]) => bild(name, 34, 34, g => {
    g.fillStyle(rand); g.fillCircle(17, 17, 16); g.fillStyle(mitte); g.fillCircle(17, 17, 13.5);
    g.lineStyle(3, licht); g.beginPath(); g.arc(17, 17, 6.5, .8, T - .8); g.strokePath(); g.lineBetween(20, 6, 14, 28);
  }));
  bild('herz', 24, 22, g => form(g, 0xe8647f, [12, 21, 3, 12, 2, 5, 7, 2, 12, 6, 17, 2, 22, 5, 21, 12]));
  bild('punkt', 12, 12, g => { g.fillStyle(0xffffff); g.fillCircle(6, 6, 6); });
}
