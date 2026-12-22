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
  { id: 'einhorn', name: 'Einhorn', preis: 40000, kann: 'Serie zählt bis × 7', fell: 0xfff6fa, dunkel: 0xe6cfdc, hell: 0xffffff, maehne: 0x58b8b0, decke: 0x58b8b0, huf: 0xd9a520, sprung: 350, hoch: 110, perfekt: 1.1, abwuerfe: 3, horn: true, serieMax: 7 },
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
  { id: 'futter', name: 'Kraftfutter', preis: 3500, kann: 'Pferd bleibt länger satt', fest: true }
];
// Gegner in den Wettrennen
const GEGNER = [
  { name: 'Donner', P: { fell: 0x5a3a28, dunkel: 0x432a1d, hell: 0x74503a, maehne: 0x1e1613, decke: 0xf0a81c, huf: 0x1e1613 }, R: { jacke: 0xf0a81c, helm: 0x26352b, hose: 0xfffaf0, haar: 0x26201c } },
  { name: 'Komet', P: { fell: 0xe2c48e, dunkel: 0xc2a26b, hell: 0xf0dcb4, maehne: 0xfffaf0, decke: 0x2c6e8f, huf: 0x5a4632 }, R: { jacke: 0x2c6e8f, helm: 0xfffaf0, hose: 0xfffaf0, haar: 0x8a4a2a } },
  { name: 'Sturm', P: { fell: 0x7d8790, dunkel: 0x5f6870, hell: 0x9aa4ac, maehne: 0x2e3338, decke: 0xb0506e, huf: 0x2e3338 }, R: { jacke: 0xb0506e, helm: 0x2e3338, hose: 0xf1dcb0, haar: 0xe2b04a } }
];

// phase = Galopp in Radiant, u = Sprungfortschritt 0..1 oder null. Nullpunkt: Boden unter der Pferdemitte.
// A = { decke, schmuck } aus dem Shop
function malePferd(g, P, R, phase, u = null, steht = false, A = {}) {
  g.clear();
  const w = u === null ? 0 : Math.min(1, u * 7, (1 - u) * 7);
  const wippe = steht ? 0 : Math.sin(phase + .6) * 2.5 * (1 - w);
  const bein = (x, y, p, vorn, farbe) => {
    let a = steht ? .03 : (vorn ? .2 : .02) + .68 * Math.sin(p), b = steht ? .06 : 1.25 * Math.max(0, Math.cos(p));
    if (w) {
      const t = u;
      a = mix(a, vorn ? mix(1.35, .75, t) : mix(-.95, -.1, t), w);
      b = mix(b, vorn ? mix(2.2, .15, t) : mix(.1, 1.7, t), w);
    }
    const kx = x + 24 * Math.sin(a), ky = y + 24 * Math.cos(a), c = a - b;
    const fx = kx + 23 * Math.sin(c), fy = ky + 23 * Math.cos(c);
    glied(g, farbe, x, y, 8, kx, ky, 4.4);
    glied(g, farbe, kx, ky, 4.2, fx, fy, 3);
    if (P.strumpf) glied(g, P.strumpf, mix(kx, fx, .5), mix(ky, fy, .5), 3.7, fx, fy, 3.2);
    glied(g, P.huf, fx, fy, 3.6, fx + 3 * Math.sin(c + .6), fy + 3 * Math.cos(c + .6), 4);
  };
  const fluegel = (farbe, dx) => {
    const k = Math.sin(phase * (w ? 1.6 : .5)) * (w ? 26 : 5) - (w ? 14 : 0), y = wippe;
    form(g, farbe, [12 + dx, -60 + y, 2 + dx, -84 + y + k * .5, -24 + dx, -104 + y + k, -56 + dx, -108 + y + k, -44 + dx, -94 + y + k * .8, -46 + dx, -86 + y + k * .7, -28 + dx, -78 + y + k * .5, -26 + dx, -68 + y + k * .3, -8 + dx, -56 + y]);
  };
  const y = wippe;
  const D = A.decke && A.decke.f, schmuck = A.schmuck && A.schmuck.id;
  // hintere Seite
  if (P.fluegel) fluegel(P.dunkel, 12);
  bein(-30, -47 + y, phase + 2.6, false, P.dunkel);
  bein(30, -46 + y, phase - .7, true, P.dunkel);
  // Schweif
  const s = Math.sin(phase * .9) * (steht ? 2 : 6), zug = steht ? 0 : 1;
  form(g, P.maehne, [-42, -64 + y, -56, -66 + y, mix(-60, -76, zug), mix(-44, -60, zug) + y + s, mix(-58, -94, zug), mix(-14, -44, zug) + y + s * 1.4, mix(-50, -78, zug), mix(-22, -44, zug) + y + s, -50, -52 + y]);
  if (schmuck === 'schleife') { const x = -53, Y = -62 + y; eck(g, STIL.gefahr, [{ x, y: Y }, { x: x - 9, y: Y - 7 }, { x: x - 8, y: Y + 4 }]); eck(g, STIL.gefahr, [{ x, y: Y }, { x: x + 7, y: Y - 9 }, { x: x + 9, y: Y + 1 }]); glied(g, STIL.gefahr, x, Y, 2.6, x - 5, Y + 13, 1.6); }
  // Rumpf, Hals, Kopf aus einem Guss
  const n = y + (steht ? 0 : Math.sin(phase + 1.4) * 2 * (1 - w)), v = w * 5;
  form(g, P.fell, [-44, -63 + y, -28, -68 + y, -8, -63 + y, 12, -65 + y, 24, -74 + y, 36 + v, -92 + n, 46 + v, -104 + n, 54 + v, -104 + n, 62 + v, -96 + n, 74 + v, -83 + n, 76 + v, -76 + n, 70 + v, -73 + n, 60 + v, -79 + n, 52 + v, -81 + n, 46 + v, -72 + n, 42, -58 + y, 36, -46 + y, 20, -39 + y, -4, -37 + y, -24, -41 + y, -40, -42 + y, -49, -52 + y]);
  form(g, P.dunkel, [-42, -46 + y, -24, -46 + y, -4, -42 + y, 20, -44 + y, 38, -52 + y, 36, -46 + y, 20, -39 + y, -4, -37 + y, -24, -41 + y, -40, -42 + y]);
  form(g, P.hell, [-43, -61 + y, -28, -66 + y, -18, -63 + y, -26, -58 + y, -38, -55 + y]);
  form(g, P.hell, [30, -80 + y, 38 + v, -91 + n, 44 + v, -93 + n, 40 + v, -78 + n, 33, -68 + y]);
  if (P.tupfen) { g.fillStyle(P.tupfen); for (const [a, b, q] of [[-38, -58, 2.6], [-30, -62, 2], [-33, -51, 2.4], [-24, -56, 2.8], [-20, -47, 2], [22, -62, 2.4], [28, -56, 2.6], [20, -50, 2], [33, -65, 2], [30, -48, 1.8]]) g.fillCircle(a, b + y, q); }
  if (P.flecken) { form(g, P.flecken, [-45, -62 + y, -30, -67 + y, -20, -63 + y, -24, -52 + y, -34, -46 + y, -46, -50 + y]); form(g, P.flecken, [22, -72 + y, 33, -80 + y, 40, -70 + y, 36, -54 + y, 24, -54 + y]); form(g, P.flecken, [50 + v, -103 + n, 60 + v, -96 + n, 62 + v, -86 + n, 53 + v, -84 + n]); }
  if (P.streifen) {
    g.lineStyle(3.2, P.streifen);
    for (const [a, b, c, d] of [[-43, -60, -45, -50], [-36, -64, -37, -46], [-28, -66, -28, -44], [-20, -63, -19, -42], [17, -64, 19, -43], [25, -70, 27, -46], [33, -68, 34, -50], [24, -75, 36, -73], [30, -84, 43, -76], [36, -92, 48, -84]]) g.lineBetween(a, b + y, c, d + y);
    g.lineStyle(2, P.streifen); for (const k of [0, 5, 10]) g.lineBetween(60 + k + v, -94 + k * .9 + n, 59 + k + v, -84 + k * .6 + n);
  }
  if (P.blesse) form(g, STIL.weiss, [60 + v, -96.5 + n, 66 + v, -91 + n, 73 + v, -83 + n, 70 + v, -83 + n, 63 + v, -90 + n]);
  form(g, P.fell, [45 + v, -101 + n, 47 + v, -114 + n, 53 + v, -102 + n]);
  // Mähne
  form(g, P.maehne, [50 + v, -106 + n, 42 + v, -106 + n, 32 + v, -94 + n, 20, -78 + y, 12 - s * .5, -68 + y, 22, -68 + y, 32, -76 + y, 40 + v, -90 + n]);
  form(g, P.maehne, [49 + v, -107 + n, 58 + v, -101 + n, 60 + v, -93 + n, 54 + v, -98 + n]);
  if (P.horn) { eck(g, 0xe0a526, [{ x: 55 + v, y: -102 + n }, { x: 62 + v, y: -96 + n }, { x: 74 + v, y: -122 + n }]); g.lineStyle(1.4, 0xfff0b8); g.lineBetween(59 + v, -104.5 + n, 64.5 + v, -101 + n); g.lineBetween(64 + v, -110 + n, 68 + v, -107.5 + n); }
  if (schmuck === 'kranz') for (let i = 0; i < 6; i++) { const t = i / 5, x = mix(44, 58, t) + v, Y = mix(-110, -99, t) + n - 3 * Math.sin(t * 3.14); g.fillStyle(i % 2 ? STIL.weiss : 0xe86a92); for (let k = 0; k < 4; k++) g.fillCircle(x + 1.8 * Math.cos(k * 1.57), Y + 1.8 * Math.sin(k * 1.57), 1.9); g.fillStyle(0xf6d047); g.fillCircle(x, Y, 1.3); }
  if (schmuck === 'feder') { form(g, STIL.gefahr, [52 + v, -106 + n, 50 + v, -120 + n, 42 + v - s * .4, -130 + n, 38 + v - s * .4, -124 + n, 44 + v, -116 + n]); form(g, STIL.weiss, [52 + v, -106 + n, 54 + v, -118 + n, 51 + v - s * .4, -129 + n, 46 + v - s * .4, -126 + n, 48 + v, -116 + n]); }
  if (schmuck === 'bauhelm') { form(g, 0xf6c62f, [42 + v, -104 + n, 43 + v, -115 + n, 51 + v, -120 + n, 59 + v, -113 + n, 61 + v, -101 + n, 52 + v, -103 + n]); glied(g, 0xf6c62f, 41 + v, -104 + n, 1.8, 66 + v, -98 + n, 1.8); g.lineStyle(2, 0xc9961a); g.lineBetween(51 + v, -119 + n, 52 + v, -104 + n); }
  if (schmuck === 'krone') eck(g, 0xe0a526, [[44, -109], [42, -121], [47.5, -115], [51, -123], [53.5, -114], [60, -117], [57, -105]].map(([a, b]) => ({ x: a + v, y: b + n })));
  // Auge, Nüster, Zaumzeug
  g.fillStyle(STIL.tinte); g.fillCircle(58 + v, -92 + n, 1.8); g.fillCircle(72.5 + v, -79 + n, 1.2);
  g.lineStyle(1.8, P.decke); g.lineBetween(64 + v, -94 + n, 61 + v, -79 + n); g.lineBetween(52 + v, -102 + n, 54 + v, -82 + n);
  if (schmuck === 'taucher') { g.lineStyle(3, STIL.tinte); g.lineBetween(46 + v, -95 + n, 56 + v, -92 + n); g.fillStyle(0xf6c62f); g.fillCircle(59 + v, -92 + n, 6.4); g.fillStyle(0x9fdcf0); g.fillCircle(59 + v, -92 + n, 4.4); g.fillStyle(STIL.tinte); g.fillCircle(59 + v, -92 + n, 1.8); glied(g, 0xe8792b, 66 + v, -75 + n, 2, 50 + v, -80 + n, 2); glied(g, 0xe8792b, 50 + v, -80 + n, 2, 46 + v, -122 + n, 2); glied(g, STIL.weiss, 46 + v, -118 + n, 2.3, 46 + v, -124 + n, 2.3); }
  // vordere Beine
  bein(-37, -48 + y, phase + 3.2, false, P.fell);
  bein(27, -46 + y, phase, true, P.fell);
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
    const Y = -72 + y - w * 9, f = w ? Math.sin(phase * 3 + (u || 0) * 40) * 9 : 0;
    form(g, STIL.weiss, [-16, Y - 14, -12, Y - 3, 0, Y + 2, 10, Y - 4, 13, Y - 18, 12, Y - 30, 5, Y - 31, 2, Y - 20, -6, Y - 14]);
    form(g, 0xe3e6da, [-10, Y - 11 - f, 2, Y - 13, 5, Y - 7, -2, Y - 3, -10, Y - 5 - f * .6]);
    g.fillStyle(STIL.gefahr); for (const [a, b] of [[4, -32], [8, -34], [11, -31]]) g.fillCircle(a, Y + b, 2.8); g.fillCircle(14, Y - 20, 2.2);
    eck(g, 0xf0a81c, [{ x: 12, y: Y - 28 }, { x: 20, y: Y - 24.5 }, { x: 12, y: Y - 22.5 }]); g.fillStyle(STIL.tinte); g.fillCircle(9, Y - 27, 1.4);
    g.lineStyle(2, 0xf0a81c); g.lineBetween(-2, Y, -1, Y + 7); g.lineBetween(4, Y, 5, Y + 7);
  } else if (R) {
    const hx = -3 + w * 5, hy = -71 + y - w * 7, sx = hx + 9 + w * 8, sy = hy - 25 + w * 5;
    glied(g, R.haar, sx - 3, sy - 6, 3, sx - 14, sy + 4 + s * .5, 1.5);
    glied(g, R.hose, hx, hy, 5.5, 10 + w * 2, -58 + y, 4.8);
    glied(g, STIL.tinte, 10 + w * 2, -58 + y, 4.4, 3, -42 + y, 3.6);
    glied(g, STIL.tinte, 3, -41 + y, 3, 9, -40 + y, 2.4);
    glied(g, R.jacke, hx, hy - 1, 6, sx, sy + 3, 7);
    g.lineStyle(1.5, STIL.tinte); g.lineBetween(26 + w * 6, -78 + y, 62 + v, -80 + n);
    glied(g, R.jacke, sx + 1, sy + 4, 3.8, sx + 9, sy + 14, 3.2);
    glied(g, R.jacke, sx + 9, sy + 14, 3.2, 25 + w * 6, -78 + y, 2.6);
    g.fillStyle(0xf0c3a0); g.fillCircle(sx + 4, sy - 9, 6.2); g.fillCircle(25 + w * 6, -78 + y, 2.8);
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
function maleHindernis(hinten, vorn, art, t, zufall) {
  const H = HINDERNISSE[art], R = .42;
  hinten.clear(); vorn.clear();
  if (art !== 'graben') eck(hinten, STIL.tinte, [nah(3, -R), nah(H.hoch * .75, -R + .04), nah(H.hoch * .75, R + .1), nah(3, R + .04)], .16);   // Schlagschatten
  if (art === 'graben') {
    eck(hinten, 0x7a5a3a, [nah(-58, -.48), nah(58, -.48), nah(58, .48), nah(-58, .48)]);
    eck(hinten, STIL.wasser, [nah(-50, -.42), nah(50, -.42), nah(50, .42), nah(-50, .42)]);
    hinten.lineStyle(2.5, 0xbfe3f2);
    for (const [s, z] of [[-24, -.2], [14, 0], [-8, .25]]) { const a = nah(s, z), b = nah(s + 22, z); hinten.lineBetween(a.x, a.y, b.x, b.y); }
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
