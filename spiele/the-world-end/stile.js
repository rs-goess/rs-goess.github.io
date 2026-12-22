// Fünf Stile für dieselben Zeichnungen. grafik.js zeichnet immer gleich, der Stil bestimmt, wie Flächen, Schnitte und Farben aussehen.
// Neuer Stil: Eintrag in STILE. rampe ersetzt alle Grautöne nach Helligkeit, satt verändert kräftige Farben.
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgbHex = a => '#' + a.map(v => Math.round(Phaser.Math.Clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mische = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); };
const hell = h => { const [r, g, b] = hexRgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
const grau = h => { const a = hexRgb(h), m = Math.max(...a); return !m || (m - Math.min(...a)) / m < .235; };
const verlauf = (stops, l) => { for (let i = 1; i < stops.length; i++) if (l <= stops[i][0]) { const [a, x] = stops[i - 1], [b, y] = stops[i]; return mische(x, y, (l - a) / (b - a)); } return stops.at(-1)[1]; };
const SCHRIFT = '"Trebuchet MS", "Avenir Next", Roboto, Arial, sans-serif';
const grenzen = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };

const STILE = {
  linol: {
    name: 'Linoldruck', zittern: 1, zombie: ['#E6E8D0', '#A9B39C'],
    text: { schrift: SCHRIFT, hell: '#E6E8D0', gelbText: '#F2C230', dunkelText: '#1D2423', schleier: 0x1D2423 }
  },
  stift: {
    name: 'Buntstift', zittern: 1.1, zombie: ['#BFE08F', '#6FA84F'],
    rampe: [[0, '#3A3E47'], [.14, '#444954'], [.2, '#737D8A'], [.26, '#9BA8B5'], [.33, '#C3CFD8'], [.42, '#CDD8DF'], [.55, '#DCE4E9'], [.7, '#EBF0F2'], [.9, '#FFFFFF'], [1, '#FFFFFF']],
    text: { schrift: '"Patrick Hand", "Chalkboard SE", "Comic Sans MS", sans-serif', hell: '#2C3038', gelbText: '#B5481A', dunkelText: '#2C3038', schleier: 0xFBFAF4, strich: 0xB5481A },
    flaeche(c, p, f, { rand = 2.2, a = .7, licht, dichte = 5 } = {}) {
      const r = rauh(p, a), [x0, y0, x1, y1] = grenzen(p), gross = Math.max(x1 - x0, y1 - y0) > 130, d = gross ? 4.6 : 2.5, dunkel = hell(f) < .36;
      pfad(c, r); c.fillStyle = fest(mische(f, '#FFFFFF', dunkel ? .3 : .58)); c.fill();
      c.save(); c.clip(); c.lineCap = 'round'; c.strokeStyle = fest(f); c.globalAlpha = dunkel ? .7 : .85; c.lineWidth = d * .6;
      const h = y1 - y0, n = rnd(.35, .75) * h; c.beginPath();
      for (let x = x0 - n; x < x1 + n; x += d * rnd(.8, 1.2)) { c.moveTo(x, y1 + 1); c.quadraticCurveTo(x + n * .5 + rnd(-2, 2), (y0 + y1) / 2, x + n, y0 - 1); }
      c.stroke();
      if (licht && !gross) { c.globalAlpha = .4; c.strokeStyle = fest(mische(f, '#20242C', .5)); c.lineWidth = 1; c.beginPath(); for (let y = y0; y < y1; y += dichte * .8) { c.moveTo(x0, y); c.lineTo(x0 + (x1 - x0) * rnd(.2, .4), y + 3); } c.stroke(); }
      c.restore();
      if (rand) { c.strokeStyle = fest('#3A3E47'); c.lineJoin = 'round'; for (const [w, al] of [[Math.min(1.3, rand * .7), .85], [.7, .5]]) { c.globalAlpha = al; c.lineWidth = w; pfad(c, rauh(p, a * .9 + .2)); c.stroke(); } c.globalAlpha = 1; }
      return r;
    },
    kerbe(c, x, y, u, v, d) { c.save(); c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.lineWidth = Math.min(1.5, .6 + d * .35); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2 + rnd(-1, 1), (y + v) / 2 + rnd(-1, 1), u, v); c.stroke(); c.restore(); },
    himmel(c, bunt) {        // kariertes Heftpapier mit Rand, Sonne und Krakelwolken
      c.fillStyle = fest(bunt ? '#FFF6DC' : '#FBFAF4'); c.fillRect(0, 0, 960, 760); c.fillStyle = fest('#C9DBE6'); for (let i = 0; i < 960; i += 20) { c.fillRect(i, 0, 1, 760); if (i < 760) c.fillRect(0, i, 960, 1); }
      flaeche(c, oval(610, 220, 60, 60, 26), '#F0B429', { rand: 1.5, a: 1.5 }); c.fillStyle = fest('#F0B429'); for (let i = 0; i < 18; i++) { const w = i / 18 * 6.283; kerbe(c, 610 + Math.cos(w) * 72, 220 + Math.sin(w) * 72, 610 + Math.cos(w) * rnd(95, 115), 220 + Math.sin(w) * rnd(95, 115), 3); }
      c.strokeStyle = fest('#7FA6C4'); c.lineWidth = 2; for (const [x, y] of [[180, 150], [420, 90], [800, 120]]) { c.beginPath(); for (let i = 0; i < 90; i++) c.lineTo(x + i * 1.1 + Math.cos(i * .9) * 13, y + Math.sin(i * .9) * 13 - Math.sin(i / 90 * 3.14) * 16); c.stroke(); }
    }
  },
  pixel: {
    name: 'Pixel', zittern: 0, pixel: 2, zombie: ['#B9E07E', '#7DB356'],
    rampe: [[0, '#14162B'], [.14, '#1B1E38'], [.22, '#2A3052'], [.3, '#38446B'], [.38, '#4A5C86'], [.46, '#6379A1'], [.56, '#8299BC'], [.7, '#AFC3D8'], [.9, '#F2F5EC'], [1, '#FFFFFF']],
    palette: ['#14162B', '#1B1E38', '#2A3052', '#38446B', '#4A5C86', '#6379A1', '#8299BC', '#AFC3D8', '#F2F5EC', '#B9E07E', '#7DB356', '#2459B8', '#5C8AD8', '#D2382B', '#EE7766', '#A32A20', '#7A4A25', '#A8733F', '#D9A77E', '#EFC9A6', '#F2C230', '#FFE38A', '#8E1F22', '#F08A4B', '#F7C27B', '#5D8A4E', '#3F7F8C', '#B9573F', '#F7E3A0', '#6B3A2A'],
    text: { schrift: '"Courier New", "Menlo", monospace', hell: '#F2F5EC', gelbText: '#F2C230', dunkelText: '#1B1E38', schleier: 0x14162B },
    flaeche(c, p, f, { rand = 2.2, licht, von = 'rechts' } = {}) {
      pfad(c, p); if (rand) { c.lineJoin = 'miter'; c.lineWidth = Math.max(3, rand * 1.8); c.strokeStyle = fest('#14162B'); c.stroke(); } c.fillStyle = fest(f); c.fill();
      if (licht) { const [x0, y0, x1, y1] = grenzen(p), b = Math.min((x1 - x0) * .3, 14); c.save(); c.clip(); c.fillStyle = fest(licht); c.fillRect(von === 'rechts' ? x1 - b : x0, y0, b, y1 - y0); c.restore(); }
      return p;
    },
    himmel(c, bunt) {
      const f = bunt ? ['#8299BC', '#AFC3D8', '#F7E3A0', '#F7C27B', '#F08A4B'] : ['#1B1E38', '#2A3052', '#38446B', '#4A5C86', '#6379A1'];
      for (let y = 0; y < 760; y += 2) for (let x = 0; x < 960; x += 480) { const s = Math.min(4, y / 110), i = Math.floor(s); c.fillStyle = fest(f[Math.min(4, s - i > .7 && y / 2 % 2 ? i + 1 : i)]); c.fillRect(x, y, 480, 2); }
      c.fillStyle = fest(bunt ? '#FFE38A' : '#F2F5EC'); pfad(c, oval(610, 200, 50, 50, 30)); c.fill(); c.fillStyle = fest(bunt ? '#F2C230' : '#AFC3D8'); for (const [x, y, r] of [[592, 186, 10], [628, 214, 14], [604, 228, 6]]) { pfad(c, oval(x, y, r, r, 12)); c.fill(); }
    }
  },
  neon: {
    name: 'Neon', zittern: 0, zombie: ['#B6FF3C', '#4F9A1E'],
    rampe: [[0, '#04060C'], [.14, '#0A1020'], [.25, '#122444'], [.33, '#17386A'], [.42, '#1C4E8C'], [.52, '#2380BC'], [.65, '#49C6E8'], [.9, '#E8FBFF'], [1, '#FFFFFF']],
    satt: h => { const c = Phaser.Display.Color.HexStringToColor(h), k = Phaser.Display.Color.RGBToHSV(c.red, c.green, c.blue), n = Phaser.Display.Color.HSVToRGB(k.h, Math.min(1, k.s * 1.15), 1); return rgbHex([n.r, n.g, n.b]); },
    text: { schrift: SCHRIFT, hell: '#E8FBFF', gelbText: '#FFE14D', dunkelText: '#E8FBFF', schleier: 0x04060C, zu: 0x2380BC, wand: 0x0A1020 },
    flaeche(c, p, f, { rand = 2.2, licht } = {}) {
      const dunkel = hell(f) < .5, linie = licht && hell(licht) > hell(f) && dunkel ? licht : dunkel ? mische(f, '#49C6E8', .35) : f;
      pfad(c, p); c.fillStyle = fest(mische(f, '#070B16', c.kulisse ? .8 : dunkel ? .55 : .62)); c.fill();
      c.lineJoin = 'round'; c.strokeStyle = fest(c.kulisse ? mische(linie, '#0A1020', rand ? .4 : .6) : linie); c.lineWidth = c.kulisse ? 1.5 : 1.8;
      if (!c.kulisse) { c.shadowColor = c.strokeStyle; c.shadowBlur = 9; } c.stroke(); c.shadowBlur = 0; return p;
    },
    kerbe(c, x, y, u, v, d) { c.save(); c.globalAlpha *= .55; c.strokeStyle = c.fillStyle; c.lineWidth = Math.min(1.6, d); c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.restore(); },
    himmel(c, bunt) {
      const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#04060C'); g.addColorStop(1, bunt ? '#3B1230' : '#0C2340'); c.fillStyle = g; c.fillRect(0, 0, 960, 760);
      c.strokeStyle = fest('#FF4F8B'); c.shadowColor = '#FF4F8B'; c.shadowBlur = 26; c.lineWidth = 4; pfad(c, oval(610, 220, 84, 84, 50)); c.stroke(); c.shadowBlur = 0; c.lineWidth = 3; c.globalAlpha = .6; for (let y = 200; y < 300; y += 15) { const b = Math.sqrt(Math.max(0, 84 * 84 - (y - 220) ** 2)); c.beginPath(); c.moveTo(610 - b, y); c.lineTo(610 + b, y); c.stroke(); } c.globalAlpha = 1;
    }
  },
  modern: {
    name: 'Modern', zittern: 0, zombie: ['#D6E6BC', '#93B27C'],
    rampe: [[0, '#0F2430'], [.14, '#173340'], [.24, '#214653'], [.32, '#2B5866'], [.4, '#3B6E7B'], [.5, '#5B8E95'], [.62, '#93B5AE'], [.75, '#D3D3B8'], [.9, '#FBF1DC'], [1, '#FFFFFF']],
    text: { schrift: '"Avenir Next", "Segoe UI", Roboto, Arial, sans-serif', hell: '#FBF1DC', gelbText: '#FFCB4D', dunkelText: '#173340', schleier: 0x0F2430 },
    flaeche(c, p, f, { rand = 2.2 } = {}) {
      const [x0, y0, x1, y1] = grenzen(p), g = c.createLinearGradient(x0, y0, x0 + (x1 - x0 > 700 ? 0 : (x1 - x0) * .7) + 1, y1); g.addColorStop(0, mische(f, '#FFF4DC', .2)); g.addColorStop(.5, f); g.addColorStop(1, mische(f, '#0F2430', .3));
      pfad(c, p); c.fillStyle = g; c.fill(); if (rand) { c.lineJoin = 'round'; c.lineWidth = c.kulisse ? 1 : 2; c.strokeStyle = g; c.stroke(); } return p;
    },
    kerbe(c, x, y, u, v, d) { c.save(); c.globalAlpha *= .5; c.strokeStyle = c.fillStyle; c.lineCap = 'round'; c.lineWidth = d; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.restore(); },
    himmel(c, bunt) {
      const g = c.createLinearGradient(0, 0, 0, 560); (bunt ? ['#6FB7C9', '#BFE0D4', '#FFE9B8'] : ['#3F7886', '#A9B79E', '#F3BE8B']).forEach((f, i) => g.addColorStop(i / 2, f)); c.fillStyle = g; c.fillRect(0, 0, 960, 760);
      for (const [r, a] of [[150, .12], [112, .18], [78, 1]]) { c.globalAlpha = a; c.fillStyle = fest('#FFE7B8'); pfad(c, oval(610, 220, r, r, 60)); c.fill(); } c.globalAlpha = .3; c.fillStyle = fest('#FFFFFF');
      for (const [x, y, b] of [[120, 150, 210], [360, 250, 160], [740, 120, 240]]) for (const [q, h, w] of [[0, 0, 1], [.18, -14, .5], [.3, 13, .7]]) { c.beginPath(); c.roundRect ? c.roundRect(x + b * q, y + h, b * w, 16, 8) : c.rect(x + b * q, y + h, b * w, 16); c.fill(); } c.globalAlpha = 1;
    }
  }
};

let Art = STILE.linol;
const fertigeFarben = new Set(); const fest = h => { if (Art.rampe) fertigeFarben.add(h.toLowerCase()); return h; };          // schon umgerechnet, nicht noch einmal
const farbTopf = new Map();
function F(h) {              // Farbe im aktuellen Stil
  if (typeof h !== 'string' || h[0] !== '#' || !Art.rampe) return h;
  h = h.length === 4 ? '#' + [...h.slice(1)].map(z => z + z).join('') : h.toLowerCase();
  if (fertigeFarben.has(h) || Art.zombie.some(z => z.toLowerCase() === h)) return h;
  const k = Art.name + h; if (!farbTopf.has(k)) farbTopf.set(k, grau(h) ? verlauf(Art.rampe, hell(h)) : Art.satt ? Art.satt(h) : h);
  return farbTopf.get(k);
}
const FZ = n => parseInt(F(css(n)).slice(1), 16);             // dasselbe für Zahlenfarben
const nimmStil = a => { Art = a; fertigeFarben.clear(); };

function stiftAnsetzen(c, q) {                                // Farben beim Setzen umrechnen, damit grafik.js nichts vom Stil wissen muss
  c.kulisse = q < 2;
  for (const n of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, n); Object.defineProperty(c, n, { configurable: true, get() { return d.get.call(this); }, set(v) { v = F(v); d.set.call(this, v); if (Art.rampe && typeof v === 'string' && v[0] === '#') fertigeFarben.add(v.toLowerCase()); } }); }
}
function verpixeln(cv, q, px) {
  const b = Math.max(1, Math.round(cv.width / q / px)), h = Math.max(1, Math.round(cv.height / q / px)), k = document.createElement('canvas'); k.width = b; k.height = h;
  const c = k.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, b, h);
  const d = c.getImageData(0, 0, b, h), a = d.data, pal = Art.palette.map(hexRgb), topf = verpixeln.topf ??= new Map();
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] < 115) { a[i + 3] = 0; continue; }
    const s = a[i] >> 2 << 12 | a[i + 1] >> 2 << 6 | a[i + 2] >> 2; let f = topf.get(s);
    if (!f) { let m = 1e9; for (const p of pal) { const e = (p[0] - a[i]) ** 2 * .9 + (p[1] - a[i + 1]) ** 2 * 1.2 + (p[2] - a[i + 2]) ** 2; if (e < m) { m = e; f = p; } } topf.set(s, f); }
    a[i] = f[0]; a[i + 1] = f[1]; a[i + 2] = f[2]; a[i + 3] = 255;
  }
  c.putImageData(d, 0, 0); const z = cv.getContext('2d'); z.save(); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, cv.width, cv.height); z.imageSmoothingEnabled = false; z.drawImage(k, 0, 0, cv.width, cv.height); z.restore();
}

function setzeStil(id) {
  nimmStil(STILE[id] ?? STILE.linol); Object.assign(STIL, { strich: STIL.gelb, zu: FZ(0x35403C), wand: FZ(0x4A5752) }, Art.text, { tinte: FZ(0x1D2423) });
  document.documentElement.style.background = document.body.style.background = F(TINTE);
}
function neuDrucken(szene, id) {                              // alle Bilder verwerfen und im neuen Stil zeichnen
  Stand.stil = id; (Stand.stile ??= {})[id] = 1; sichern();
  const spiel = szene.game; szene.scene.start('Laden', { wechsel: true });
  return spiel;
}
function bilderWegwerfen(s) {
  for (const n of Object.keys(SCHARF)) if (s.textures.exists(n)) s.textures.remove(n);
  for (const a of ['laufen', 'stehen']) if (s.anims.exists(a)) s.anims.remove(a);
  KINO.clear();
}

// ---------- Auswahl ----------
let nurDiese = null;         // für Vorschaubilder: nur diese Bilder zeichnen
function vorschau(s, id) {
  const name = 'vorschau_' + id; if (s.textures.exists(name)) return;
  const vorher = Art, topf = {}, falsch = { textures: { exists: () => false, createCanvas(n, b, h) { const k = document.createElement('canvas'); k.width = b; k.height = h; topf[n] = k; return { getContext: () => k.getContext('2d'), refresh() {}, canvas: k }; } } };
  nimmStil(STILE[id]); nurDiese = new Set(['himmelg', 'stadtg0', 'strasse0', 'lauf1', 'arm_langrohr', 'wanker0', 'huepfer2']);
  const scharf = { ...SCHARF }; menschSeite(falsch); waffen(falsch); zombies(falsch, ARTEN); kulisse(falsch, false);
  nurDiese = null; nimmStil(vorher); Object.assign(SCHARF, scharf);
  const t = s.textures.createCanvas(name, 340, 480), c = t.getContext(), z = (n, x, y, b, h) => c.drawImage(topf[n], x, y, b, h);
  c.scale(2, 2); z('himmelg', -500, -70, 960, 760); z('stadtg0', -330, -235, 640, 544); z('strasse0', -200, 180, 800, 290);
  z('lauf1', 14, 93, 80, 100); z('arm_langrohr', 42, 116, 96, 48); z('wanker0', 74, 84, 110, 110); t.refresh();
}
class Stilwahl extends Phaser.Scene {
  constructor() { super('Stilwahl'); }
  create() {
    kamera(this); this.add.rectangle(480, 270, 960, 1200, STIL.wand);
    schreibe(this, 480, 40, 'In welchem Stil willst du spielen?', 30, STIL.gelbText);
    const zu = gib(this, 916, 38, 'kZurueck').setInteractive(); zu.on('pointerup', () => this.scene.start('Titel'));
    this.input.keyboard?.on('keydown', e => { if (e.code === 'Escape') this.scene.start('Titel'); const i = Number(e.key) - 1, id = Object.keys(STILE)[i]; if (id) neuDrucken(this, id); });
    Object.entries(STILE).forEach(([id, st], i) => {
      const x = 104 + i * 188, y = 235, an = STILE[id] === Art, warte = schreibe(this, x, y, '…', 40);
      this.add.rectangle(x, y, 178, 248, an ? STIL.gelb : FZ(0x1D2423));
      this.time.delayedCall(40 + i * 60, () => { vorschau(this, id); warte.destroy(); this.add.image(x, y, 'vorschau_' + id).setScale(.5); });
      schreibe(this, x, 384, st.name, 21, an ? STIL.gelbText : STIL.hell); if (an) schreibe(this, x, 410, 'gerade an', 15);
      this.add.zone(x, 260, 180, 330).setInteractive().on('pointerup', () => { ton({ von: 160, bis: 90, dauer: .07, laut: .12 }); an ? this.scene.start('Titel') : neuDrucken(this, id); });
    });
    schreibe(this, 480, 462, 'Das Spiel bleibt gleich, nur die Zeichnungen ändern sich.', 18);
  }
}
