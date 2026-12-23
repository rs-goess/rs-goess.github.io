// Feuerwerk Simulator: Stellschrauben, Farben, Stoffe, Aufträge und gemeinsames Zeichnen.
// Die Stoffe bestimmen hier nur die Farbe (Flammenfärbung). Rezepte gehören nicht ins Spiel.

const WERTE = {
  schall: 340,                                   // Meter je Sekunde, 1 Bildpunkt = 1 Meter
  schwere: 160,                                  // Fallbeschleunigung der Kugelbombe (Zeitraffer)
  hoehen: { flach: 130, mittel: 230, hoch: 330 },
  wucht: { rakete: 48, kugelbombe: 95, boeller: 75 },   // so weit fliegen Hausteile weg
  krater: { rakete: 14, kugelbombe: 44, boeller: 34 },
  teil: 24                                       // Kantenlänge eines Hausteils
};
const STIL = { schrift: 'Kratz, sans-serif', papier: 0x1b1a24, himmel: 0x23233a, berg: 0x2c2d49, boden: 0x37364a, kreide: 0xf4ead2, hell: '#f4ead2', blass: 0x8d8aa3, knopf: 0x3b3a57, wahl: 0xf7d23e, wasser: 0x3d6187 };

const STOFFE = [
  { id: 'Sr', name: 'Strontium', farbe: 0xe8413a, wort: 'rot', wissen: 'Benannt nach dem Dorf Strontian in Schottland.' },
  { id: 'Ca', name: 'Calcium', farbe: 0xf08a34, wort: 'orange', wissen: 'Steckt auch in Knochen, Milch und Kreide.' },
  { id: 'Na', name: 'Natrium', farbe: 0xf7d23e, wort: 'gelb', wissen: 'Steckt auch in Kochsalz. Leuchtet in alten Straßenlampen.' },
  { id: 'Ba', name: 'Barium', farbe: 0x5fc45a, wort: 'grün', wissen: 'Der Name kommt vom griechischen Wort für schwer.' },
  { id: 'Cu', name: 'Kupfer', farbe: 0x4b8fe0, wort: 'blau', wissen: 'Kennst du aus Stromkabeln. Blau gilt als schwierigste Farbe.' },
  { id: 'Mg', name: 'Magnesium', farbe: 0xf5f3ea, wort: 'weiß', wissen: 'Brennt grellweiß. Steckt auch in grünen Blättern.' }
];
const stoff = id => STOFFE.find(s => s.id === id);
const farbwort = ids => ids.map(i => stoff(i).wort).join(', ') || 'farblos, ganz ohne Stoff';
const TYPEN = { rakete: 'Rakete', kugelbombe: 'Kugelbombe', boeller: 'Böller' };
const FORMEN = { kugel: 'Kugel', ring: 'Ring', palme: 'Palme', herz: 'Herz', bild: 'Eigene' };
const HOEHEN = { flach: 'flach', mittel: 'mittel', hoch: 'hoch' };

// Was außer den Stoffen in die Fächer passt. Jedes Stück ändert, wie es am Himmel aussieht und klingt.
const EFFEKTE = {
  dumbum: { name: 'Dum Bum', text: 'Dum Bum: Es knallt zweimal, und zwar kräftiger.' }, knistern: { name: 'Knistern', text: 'Knistern: Die Funken zerspringen am Ende noch einmal.' },
  heuler: { name: 'Heuler', text: 'Heuler: Die Funken drehen Kurven und pfeifen.' }, glitzer: { name: 'Glitzer', text: 'Glitzer: Die Funken blinken und leuchten länger.' },
  goldregen: { name: 'Goldregen', kurz: 'Gold-\nregen', text: 'Goldregen: Die Funken werden golden und rieseln lange herunter.', kauf: true },
  tochter: { name: 'Tochtersterne', kurz: 'Tochter-\nsterne', text: 'Tochtersterne: Aus den Funken platzen viele kleine Sterne.', kauf: true }
};
const WUNDER = {
  drache: { name: 'Drachenei', kurz: 'Drachen-\nei', text: 'Drachenei: Ein Funkendrache schlüpft und fegt durchs Dorf.', farbe: 0x9ad06a },
  loch: { name: 'Schwarzes Loch', kurz: 'Schwarzes\nLoch', text: 'Schwarzes Loch: saugt Häuser an und spuckt sie wieder aus.', farbe: 0x9a86d6 },
  meteore: { name: 'Meteorregen', kurz: 'Meteor-\nregen', text: 'Meteorregen: Zwölf Brocken fallen vom Himmel.', farbe: 0xf08a34 }
};
const UPGRADES = [
  { id: 'malbrett', name: 'Malbrett', preis: 300, text: 'Mal eigene Formen, zum Beispiel einen Smiley.' },
  { id: 'faecher', name: 'Größere Hülle', preis: 400, text: 'Zwei Fächer mehr in Rakete und Kugelbombe.' },
  { id: 'goldregen', name: 'Goldregen', preis: 450, text: 'Effekt: Goldene Funken rieseln bis ins Dorf.' },
  { id: 'tochter', name: 'Tochtersterne', preis: 500, text: 'Effekt: Aus einem Stern werden viele.' },
  { id: 'drache', name: 'Drachenei', preis: 600, text: 'Fantasie! Ein Funkendrache fegt durchs Dorf.' },
  { id: 'loch', name: 'Schwarzes Loch', preis: 800, text: 'Fantasie! Saugt Häuser an und spuckt sie aus.' },
  { id: 'meteore', name: 'Meteorregen', preis: 1000, text: 'Fantasie! Zwölf Brocken, zwölf Krater.' }
];
const LOHN = { auftrag: 100, meister: 150, wunsch: 60, haus: 5, schuss: 2 };
const faecher = typ => ({ rakete: 4, kugelbombe: 6, boeller: 2 })[typ] + (typ !== 'boeller' && Stand.kauf.faecher ? 2 : 0);

// Smiley als Startbild auf dem Malbrett. Ein Bild ist eine Liste von Strichen, Punkte von -1 bis 1.
const bogen = (x, y, r, a, b, n) => Array.from({ length: n }, (_, i) => { const w = a + (b - a) * i / (n - 1); return { x: x + r * Math.cos(w), y: y + r * Math.sin(w) }; });
const SMILEY = [bogen(0, 0, .95, 0, 6.1, 34), bogen(-.35, -.28, .1, 0, 5, 5), bogen(.35, -.28, .1, 0, 5, 5), bogen(0, .05, .52, .35, 2.8, 14)];

const neuesSpiel = () => ({
  typ: 'rakete', auftrag: 0, schuesse: 0, haeuser: 0, krater: 0, taler: 0, bekannt: {}, kauf: {}, bild: SMILEY, bilder: [], platz: 0, wunsch: null, wuensche: 0, showBest: 0, erfolge: {}, hut: 'ohne',
  werk: {
    rakete: { fuellung: ['Na'], form: 'kugel', hoehe: 'mittel' },
    kugelbombe: { fuellung: ['Mg', 'dumbum'], form: 'kugel', hoehe: 'hoch' },
    boeller: { fuellung: ['Mg'], form: 'kugel', hoehe: 'flach' }
  },
  show: Array.from({ length: 5 }, (_, i) => ({ typ: 'rakete', fuellung: ['Na'], form: 'kugel', hoehe: 'mittel', x: 180 + i * 170, t: i * 1.5 }))   // x = Ort, t = Zündzeit in Sekunden
});
const STAND_KEY = 'spiel-feuerwerk-simulator-stand';
let Stand = neuesSpiel();
try { Object.assign(Stand, JSON.parse(localStorage.getItem(STAND_KEY)) || {}); } catch { /* neuer Stand */ }
const sichern = () => { try { localStorage.setItem(STAND_KEY, JSON.stringify(Stand)); } catch { /* ohne Speichern weiter */ } };
addEventListener('pagehide', sichern); document.addEventListener('visibilitychange', () => document.hidden && sichern());   // am Handy kommt oft nur das zweite
Spielstand.einrichten({ spiel: 'feuerwerk-simulator', titel: 'Feuerwerk Simulator', schluessel: [STAND_KEY, 'spiel-feuerwerk-simulator-stil'],
  lohnt: d => JSON.parse(d[STAND_KEY]).schuesse > 0, kurz: d => { const s = JSON.parse(d[STAND_KEY]); const n = Object.keys(s.erfolge ?? {}).length; return `${s.taler} Taler, ${n} ${n === 1 ? 'Erfolg' : 'Erfolge'}`; }, vorher: () => sichern(),
  farben: { flaeche: '#262438', text: '#f4ead2', knopf: '#3a3858', haupt: '#ffd23f', hauptText: '#1b1a24', rand: '#f4ead2', schrift: 'Kratz, sans-serif' } });

// Aus der Füllung wird der Effekt: Stoffe sind Farbschichten von außen nach innen, alles andere sind Zutaten
function inhalt(w) {
  const lagen = w.fuellung.filter(stoff);
  return { lagen, farben: [...new Set(lagen)], effekte: [...new Set(w.fuellung.filter(i => EFFEKTE[i]))], wunder: w.fuellung.find(i => WUNDER[i]) };
}
const stueckFarbe = i => stoff(i)?.farbe ?? WUNDER[i]?.farbe ?? STIL.blass;
const huelle = w => { const f = inhalt(w).farben.map(i => stoff(i).farbe); return f.length ? f : [STIL.blass]; };

const TEICH = { l: 802, r: 892 };

// ---------- Bildgröße (Muster aus HorseJumpingForever): Mitte 480/270, Ränder l r o u ----------
const BILD = {};
let schaerfe = 1;
function messen() {
  const w = innerWidth || 960, h = innerHeight || 540, a = Math.min(2.17, Math.max(1.25, w / h));
  const B = a > 16 / 9 ? 540 * a : 960, H = B / a;
  const f = Math.max(1, Math.min(2, Math.min(w / B, h / H) * (devicePixelRatio || 1)) * schaerfe);
  Object.assign(BILD, { B, H, f, px: Math.min(w / B, h / H), k: Math.min(1.2, B / 960), l: 480 - B / 2, r: 480 + B / 2, o: 270 - H / 2, u: 270 + H / 2 });
}
messen();
const FINGER = matchMedia('(pointer: coarse)').matches;
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = f => '#' + f.toString(16).padStart(6, '0');
const komma = (n, s = 1) => n.toFixed(s).replace('.', ',');

const bx = x => 480 + (x - 480) * BILD.k, bw = b => Math.round(b * BILD.k);   // breite Handys: Menüs auseinanderziehen
const groesse = gr => Math.max(gr * STIL.mass, 14 / BILD.px);                 // auf dem Bildschirm nie kleiner als 14 px
const kamera = sz => sz.cameras.main.setSize(sz.scale.width, sz.scale.height).setZoom(BILD.f).centerOn(480, 270);
const schrift = (sz, x, y, t, gr, farbe = STIL.kreide, extra = {}) =>
  sz.add.text(x, y, t, { fontFamily: STIL.schrift, fontSize: groesse(gr), color: css(farbe), padding: { x: 4, y: 3 }, align: 'center', ...extra }).setOrigin(.5).setResolution(BILD.f);

function knopf(sz, x, y, b, h, text, tun, gr = 24) {
  const k = sz.add.container(x, y);
  k.flaeche = sz.add.rectangle(0, 0, b, h, STIL.knopf);
  const rand = `knopf-${b}-${h}`;                  // gekratzter Rand, ein Bild je Größe
  leinwand(sz, rand, b + 8, h + 8, 2, (c, z) => {
    c.strokeStyle = css(STIL.kreide); c.lineWidth = 2;
    if (STIL.id === 'neon') { c.strokeStyle = c.shadowColor = '#25d9ff'; c.shadowBlur = 8; c.lineWidth = 2.4; c.strokeRect(5, 5, b - 2, h - 2); return c.strokeRect(5, 5, b - 2, h - 2); }
    if (STIL.id === 'pixel') { c.fillStyle = css(STIL.papier); c.fillRect(4, 4, b, 4); c.fillRect(4, h, b, 4); c.fillRect(4, 4, 4, h); c.fillRect(b, 4, 4, h); c.fillStyle = css(STIL.kreide); c.fillRect(8, 0, b - 8, 4); c.fillRect(8, h + 4, b - 8, 4); c.fillRect(0, 8, 4, h - 8); return c.fillRect(b + 4, 8, 4, h - 8); }
    if (STIL.id === 'gemalt') { c.lineWidth = 4; c.globalAlpha = .9; strich(c, 3, 4, b + 5, 4, z, 3); strich(c, b + 4, 3, b + 4, h + 5, z, 3); strich(c, b + 5, h + 4, 3, h + 4, z, 3); return strich(c, 4, h + 5, 4, 3, z, 3); }
    for (const d of [3, 5]) { strich(c, 1, d, b + 7, d, z, 2); strich(c, 1, h + 8 - d, b + 7, h + 8 - d, z, 2); strich(c, d, 1, d, h + 7, z, 2); strich(c, b + 8 - d, 1, b + 8 - d, h + 7, z, 2); } });
  k.rand = sz.add.image(0, 0, tx(rand)).setScale(.5);
  k.text = schrift(sz, 0, 0, text, gr);
  k.add([k.flaeche, k.rand, k.text]);
  k.waehlen = an => { k.flaeche.setFillStyle(an ? STIL.wahl : STIL.knopf); k.text.setColor(css(an ? STIL.papier : STIL.kreide)); return k; };
  k.flaeche.setInteractive({ useHandCursor: true }).on('pointerdown', () => { k.setScale(.95); tun(); }).on('pointerup', () => k.setScale(1)).on('pointerout', () => k.setScale(1));
  return k;
}

// Richtungen der Funken im Einheitskreis, für Explosion, Vorschau und Knopfbilder
function sterne(form, n) {
  const s = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    if (form === 'ring') s.push({ x: Math.cos(a), y: Math.sin(a) * .55 });
    else if (form === 'herz') s.push({ x: Math.sin(a) ** 3, y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 });
    else if (form === 'palme') { const w = Math.floor(a / (Math.PI * 2) * 9) / 9 * Math.PI * 2 + .2, l = .55 + (i * 7 % 9) / 20; s.push({ x: Math.cos(w) * l, y: Math.sin(w) * l - .25 }); }
    else { const z = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - z * z), w = i * 2.39996; s.push({ x: r * Math.cos(w), y: r * Math.sin(w) }); }
  }
  return s;
}
const maleBild = (g, x, y, r, bild, farben, b = 2) => bild.forEach((s, i) => { g.lineStyle(b, farben[i % farben.length]); g.strokePoints(s.map(p => ({ x: x + p.x * r, y: y + p.y * r }))); });
const lagenRadius = (i, n) => 1 - i / n * .72;
// Standbild des Effekts: jede Lage ein Kranz, die erste außen
function maleStern(g, x, y, r, form, farben, n = 40) {
  if (form === 'bild') return maleBild(g, x, y, r * .9, Stand.bild, farben);
  farben.forEach((f, i) => {
    const m = lagenRadius(i, farben.length);
    g.lineStyle(2, f);
    for (const s of sterne(form, Math.ceil(n * (.4 + .6 * m)))) g.lineBetween(x + s.x * r * m * .78, y + s.y * r * m * .78, x + s.x * r * m, y + s.y * r * m);
  });
}
// Die drei Werkstücke. m = Maßstab, Mitte bei (x, y)
function maleWerk(g, x, y, m, typ, farben) {
  const f1 = farben[0], f2 = farben[1] ?? f1, l = Math.max(1.5, 2 * m);
  g.lineStyle(l, STIL.kreide);
  if (typ === 'rakete') {
    g.lineBetween(x + 6 * m, y, x + 6 * m, y + 48 * m);
    g.fillStyle(f1); g.fillRect(x - 9 * m, y - 22 * m, 18 * m, 22 * m);
    g.fillStyle(f2); g.fillRect(x - 9 * m, y, 18 * m, 20 * m);
    g.strokeRect(x - 9 * m, y - 22 * m, 18 * m, 42 * m);
    g.fillStyle(STIL.kreide); g.fillTriangle(x - 13 * m, y - 22 * m, x + 13 * m, y - 22 * m, x, y - 44 * m);
  } else if (typ === 'kugelbombe') {
    g.fillStyle(f1); g.fillCircle(x, y, 26 * m); g.fillStyle(f2); g.fillRect(x - 25 * m, y - 6 * m, 50 * m, 12 * m);
    g.strokeCircle(x, y, 26 * m); g.lineBetween(x, y - 26 * m, x + 8 * m, y - 38 * m);
  } else {
    g.fillStyle(f1); g.fillRect(x - 28 * m, y - 12 * m, 56 * m, 24 * m); g.strokeRect(x - 28 * m, y - 12 * m, 56 * m, 24 * m);
    g.lineBetween(x + 28 * m, y, x + 40 * m, y - 10 * m);
  }
}

const KNALL = {
  wumm: v => { ton({ von: 75, bis: 24, dauer: 1.1, form: 'sine', laut: .55 * v }); ton({ form: 'rauschen', dauer: .7, laut: .1 * v }); },
  nach: v => { for (let i = 0; i < 14; i++) setTimeout(() => ton({ form: 'rauschen', dauer: .03, laut: .09 * v }), 1300 + i * 70 + Math.random() * 60); },
  goldregen: v => { for (let i = 0; i < 12; i++) setTimeout(() => ton({ von: 2600 - i * 90, bis: 1800 - i * 60, dauer: .16, form: 'sine', laut: .02 * v }), 500 + i * 140); },
  tochter: v => { for (let i = 0; i < 7; i++) setTimeout(() => ton({ von: 210, bis: 70, dauer: .13, form: 'sine', laut: .2 * v }), 800 + i * 60 + Math.random() * 50); },
  echo: v => { ton({ von: 105, bis: 38, dauer: .5, form: 'sine', laut: .2 * v }); ton({ form: 'rauschen', dauer: .3, laut: .035 * v }); },
  applaus: v => { for (let i = 0; i < 60 * v; i++) setTimeout(() => ton({ form: 'rauschen', dauer: .03 + Math.random() * .03, laut: .05 + Math.random() * .05 }), Math.random() * 2200); },
  knall: v => { ton({ von: 130, bis: 42, dauer: .4, form: 'sine', laut: .4 * v }); ton({ form: 'rauschen', dauer: .22, laut: .16 * v }); },
  dumbum: v => setTimeout(() => ton({ von: 90, bis: 28, dauer: .65, form: 'sine', laut: .5 * v }), 210),
  knistern: v => { for (let i = 0; i < 16; i++) setTimeout(() => ton({ form: 'rauschen', dauer: .03, laut: .18 * v }), 350 + i * 55 + Math.random() * 40); },
  heuler: v => [0, 130, 260].forEach((ms, i) => setTimeout(() => ton({ von: 1500 + i * 150, bis: 700, dauer: .4, form: 'sine', laut: .07 * v }), ms)),
  glitzer: v => [0, 90, 170, 280].forEach((ms, i) => setTimeout(() => ton({ von: 2100 + i % 3 * 300, dauer: .12, form: 'sine', laut: .035 * v }), 200 + ms)),
  drache: v => [0, 160].forEach(ms => setTimeout(() => ton({ von: 160, bis: 420, dauer: .5, form: 'sawtooth', laut: .1 * v }), ms)),
  loch: v => ton({ von: 300, bis: 35, dauer: 1.8, form: 'sine', laut: .3 * v }),
  meteore: v => ton({ von: 900, bis: 90, dauer: 1.1, form: 'triangle', laut: .12 * v }),
  start: v => ton({ von: 500, bis: 1300, dauer: .5, form: 'sine', laut: .06 * v }),
  plopp: v => ton({ von: 170, bis: 70, dauer: .15, form: 'sine', laut: .3 * v })
};
