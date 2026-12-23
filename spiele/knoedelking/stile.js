// Fünf Stile für dasselbe Spiel. Jeder Stil bringt Farben, Schriften und eine eigene Art mit, ein Teil zu malen.
// Alles im Spiel wird aus Umrissen gemalt (grafik.js), darum reicht hier ein anderer Pinsel.
const GRUNDFARBEN = {
  himmel: '#dce9ea', shirt: '#7cc4e8', gold: '#edb93c', knoedel: '#9a5b2e', tinte: '#2b2a33',
  feuer: '#d9482b', pappe: '#c9a77c', kante: '#efdcb6', haut: '#f0c49c', brei: '#f3e3b8',
  grau: '#a3b4b6', ziegel: '#bd8256', holz: '#b07a48', dia: '#3f93d2', gruen: '#9dba7f', hell: '#fff8e6', laser: '#46c56f'
};
const FARBE = { ...GRUNDFARBEN };
const STIL = {};
const PIXEL = 3;   // Spielpunkte je Pixel im Pixel-Stil

function hsl(hex) {
  const n = parseInt(hex.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16), [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : max === r ? (g - b) / d % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
}
const leucht = f => { if (f[0] !== '#') return f; const [h, s, l] = hsl(f); return s < 14 || l > 93 ? '#e9f3ff' : `hsl(${h} ${Math.max(85, s)}% ${Math.max(62, Math.min(l, 72))}%)`; };
const dunkel = f => { if (f === FARBE.haut) return '#c98a5e'; const [h, s, l] = hsl(f); return s < 14 || l > 93 ? '#1b2230' : `hsl(${h} ${Math.min(65, s)}% ${10 + l * .11}%)`; };
const heller = (f, d) => { if (f[0] !== '#') return f; const [h, s, l] = hsl(f); return `hsl(${h} ${s}% ${Math.max(0, Math.min(100, l + d))}%)`; };
const grenzen = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
function karo(c, b, h) { c.strokeStyle = 'rgba(90,130,190,.30)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= b; x += 20) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = 0; y <= h; y += 20) { c.moveTo(0, y); c.lineTo(b, y); } c.stroke(); }

const STILE = {
  pappe: {
    name: 'Papptheater', titel: 'Titel', text: 'Text', farben: {}, faden: 0x6d5a44, grund: '#c9a77c',
    himmel(c, b, h) { c.fillStyle = FARBE.himmel; c.fillRect(0, 0, b, h); for (let i = 0; i < 90; i++) { const x = z01() * b, y = z01() * h; c.strokeStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(120,165,175,.10)'; c.lineWidth = 8 + z01() * 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120 + z01() * 200, y + wackel(6)); c.stroke(); } }
  },
  gemalt: {
    name: 'Buntstift', titel: 'Hand', text: 'Hand', groesser: 1.12, farben: { himmel: '#fbfcfd', shirt: '#5fb2e6', gold: '#f0b21c', tinte: '#3a4152', hell: '#fffef9', brei: '#efd99a', pappe: '#d0a873', feuer: '#e0452a', gruen: '#7fb35c' }, faden: 0x7d8fae, grund: '#fbfcfd',
    himmel(c, b, h) { c.fillStyle = '#fbfcfd'; c.fillRect(0, 0, b, h); karo(c, b, h); for (let i = 0; i < 260; i++) { const x = z01() * b, y = z01() * h * .7; c.strokeStyle = 'rgba(110,185,235,.16)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y - 34 + wackel(5)); c.stroke(); } },
    male(c, p, farbe, { rand = 2.5 }) {   // schraffiert wie mit Buntstift, Umriss in blauer Tinte wie auf dem Bogen
      const [x0, y0, x1, y1] = grenzen(p), h = y1 - y0, eng = Math.max(2.4, Math.min(5, Math.hypot(x1 - x0, h) / 40)), schraeg = h * .55;
      c.save(); weg(c, p); c.fillStyle = '#fffefa'; c.fill(); c.globalAlpha = .34; c.fillStyle = farbe; c.fill(); c.globalAlpha = 1; c.clip();
      c.strokeStyle = farbe; c.lineCap = 'round';
      for (let x = x0 - schraeg; x < x1 + 2; x += eng) { c.globalAlpha = .5 + z01() * .35; c.lineWidth = eng * (.55 + z01() * .3); c.beginPath(); c.moveTo(x + wackel(1), y1 + 2); c.quadraticCurveTo(x + schraeg / 2 + wackel(2), y0 + h / 2, x + schraeg + wackel(1), y0 - 2); c.stroke(); }
      c.restore();
      if (rand) for (let i = 0; i < 2; i++) { weg(c, p.map(([a, b]) => [a + wackel(.7), b + wackel(.7)])); c.strokeStyle = '#2b63a8'; c.globalAlpha = i ? .45 : .95; c.lineWidth = i ? 1 : Math.min(2, .8 + rand * .45); c.lineJoin = 'round'; c.stroke(); }
      c.globalAlpha = 1;
    }
  },
  modern: {
    name: 'Modern', titel: 'Modern', text: 'Modern', glatt: true, farben: { himmel: '#cfeefa', shirt: '#4fb4ee', gold: '#ffc23d', knoedel: '#a65f31', tinte: '#23304a', feuer: '#ff5b45', pappe: '#e6c79f', kante: '#ffffff', haut: '#ffcfa6', brei: '#fff0cc', grau: '#a9bccb', ziegel: '#e58d60', holz: '#cf9057', dia: '#2f9bf0', gruen: '#94d38b', hell: '#ffffff', laser: '#33d17a' }, faden: 0x9db7c4, grund: '#e6c79f',
    himmel(c, b, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fdcf5'); g.addColorStop(.75, '#e9f8fb'); c.fillStyle = g; c.fillRect(0, 0, b, h); },
    male(c, p, farbe, { rand = 2.5, schatten = 1 }) {   // glatte Flächen, runde Ecken, weicher Verlauf
      const [, y0, , y1] = grenzen(p), g = c.createLinearGradient(0, y0, 0, y1), n = p.length;
      g.addColorStop(0, heller(farbe, 5)); g.addColorStop(1, heller(farbe, -6));
      const bogen = (v, a, b) => {   // spitze Ecken bleiben spitz, sonst zerfließen Flammen und Finger
        const l = Math.hypot(a[0] - v[0], a[1] - v[1]), k = Math.hypot(a[0] - b[0], a[1] - b[1]), w = Math.acos(Math.max(-1, Math.min(1, ((v[0] - a[0]) * (b[0] - a[0]) + (v[1] - a[1]) * (b[1] - a[1])) / (l * k || 1))));
        return Math.min(5, Math.min(l, k) * .45 * Math.tan(w / 2));
      };
      const mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      c.save(); c.beginPath(); c.moveTo(...mitte(p[n - 1], p[0]));
      p.forEach((a, i) => { const b = p[(i + 1) % n], m = mitte(a, b); if (p.rund) c.quadraticCurveTo(...a, ...m); else { const v = p[(i + n - 1) % n]; c.arcTo(...a, ...m, bogen(v, a, b)); c.lineTo(...m); } });
      c.closePath();
      if (schatten && rand) { c.shadowColor = 'rgba(35,48,74,.22)'; c.shadowOffsetY = 3 * K * schatten; c.shadowBlur = 6 * K; }
      c.fillStyle = g; c.fill(); c.restore();
    }
  },
  neon: {
    name: 'Neon', titel: 'Neon', text: 'Neon', nacht: true, schriftfarbe: leucht, farben: { himmel: '#0d1420', hell: '#8fa3b8', brei: '#d9c27a', pappe: '#a8804c', kante: '#ffffff', shirt: '#3fb6ff' }, faden: 0x4a5a70, grund: '#111a28',
    himmel(c, b, h) { c.fillStyle = '#0d1420'; c.fillRect(0, 0, b, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(220,235,255,${.15 + z01() * .5})`; const r = .7 + z01() * 1.3; c.beginPath(); c.arc(z01() * b, z01() * h * .7, r, 0, 7); c.fill(); } },
    male(c, p, farbe, { rand = 2.5 }) {   // dunkles Glas mit Leuchtröhre am Rand
      const l = leucht(farbe);
      c.save(); c.lineJoin = 'round'; weg(c, p); c.fillStyle = dunkel(farbe); c.fill();
      c.shadowColor = l; c.shadowBlur = 7 * K; c.strokeStyle = l; c.lineWidth = rand ? 1.4 + rand * .35 : 1.2; c.stroke(); c.shadowBlur = 2 * K; c.stroke();
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .7; c.stroke(); c.restore();
    }
  },
  pixel: {
    name: 'Pixel', titel: 'Pixel', text: 'Pixel', groesser: 1.18, glatt: true, pixel: true, farben: { himmel: '#8fd3ff', shirt: '#3aa7f0', gold: '#ffc825', knoedel: '#8f4e24', tinte: '#22203a', feuer: '#e5392f', pappe: '#d9a066', haut: '#ffc48f', brei: '#ffe9b0', grau: '#9badb7', ziegel: '#c0653f', holz: '#a8683a', gruen: '#6abe30', hell: '#fffbe8', laser: '#37e06b' }, faden: 0x5a7f9c, grund: '#d9a066',
    himmel(c, b, h) { ['#6fc0f5', '#86cffa', '#9edcff', '#b9e7ff', '#d3f1ff'].forEach((f, i) => { c.fillStyle = f; c.fillRect(0, i * h / 6, b, h); }); },
    male(c, p, farbe, { rand = 2.5 }) {   // grobe Pixel mit dunklem Rand, Licht oben, Schatten unten
      const [x0, y0, x1, y1] = grenzen(p);
      c.save(); weg(c, p); c.lineJoin = 'miter';
      if (rand >= 1.5) { c.strokeStyle = '#22203a'; c.lineWidth = PIXEL * 1.5; c.stroke(); }
      c.fillStyle = farbe; c.fill(); c.clip();
      if (x1 - x0 > 14 && y1 - y0 > 14) { c.fillStyle = heller(farbe, 10); c.fillRect(x0, y0, x1 - x0, PIXEL * 1.6); c.fillStyle = heller(farbe, -12); c.fillRect(x0, y1 - PIXEL * 1.8, x1 - x0, PIXEL * 2); c.fillRect(x1 - PIXEL * 1.2, y0, PIXEL * 1.2, y1 - y0); }
      c.restore();
    }
  }
};
const STILBRETT = 'knoedelking-stil';
function stilWerte(k) {
  const s = STILE[k];
  Object.assign(FARBE, GRUNDFARBEN, s.farben);
  Object.assign(STIL, { art: k, titel: `${s.titel}, sans-serif`, schrift: `${s.text}, sans-serif`, groesser: s.groesser ?? 1, faden: s.faden, grund: s.grund,
    dunkel: s.nacht ? '#eef5ff' : FARBE.tinte, hell: s.nacht ? '#0d1420' : FARBE.hell, rahmen: s.nacht ? 0xffffff : 0x2b2a33, schatten: s.nacht ? 0x7f8ea3 : 0x4a4038 });
}
const TEILE = {};   // Name → [Breite, Höhe, Malfunktion], damit ein Stilwechsel alles neu malen kann
function setzeStil(szene, k) {
  stilWerte(k);
  for (const n in TEILE) { szene.textures.remove(n); delete TEILE[n]; }
  maleAlles(szene); maleOrte(szene); maleImperium(szene); maleAusbau(szene); maleOrden(szene);
  speicher.schreiben(STILBRETT, k);
}
// Kleine Szene in jedem Stil als Vorschau. Wird einmal beim Start gemalt.
function maleVorschau(szene) {
  const b = 172, h = 250, jetzt = STIL.art;
  for (const k in STILE) {
    if (szene.textures.exists('vorschau-' + k)) continue;
    stilWerte(k);
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = b * K; cv.height = h * K;
    const setz = (n, x, y, g = 1) => { const [tb, th, m] = TEILE[n]; c.drawImage(leinwand(tb, th, m), (x - RAND * g) * K, (y - RAND * g) * K, (tb + 20) * g * K, (th + 20) * g * K); };
    setz('himmelbild', 0, 0); setz('sonne', 108, 14, .5); setz('huegel2', -330, 120); setz('boden', -300, 190); setz('ofen', 4, 88, .72); setz('flamme1', 4 + 34 * .72, 88 + 46 * .72, .72);
    for (const [n, x, y] of [['oberbein', 105, 170], ['oberbein', 127, 170], ['unterbein', 105, 193], ['unterbein', 127, 193], ['oberarm', 83, 111], ['oberarm', 145, 111], ['unterarm', 84, 133], ['unterarm', 146, 133], ['huefte', 104, 164], ['bauch', 103, 152], ['kopf', 103, 54], ['rumpf', 101, 110], ['h-koch', 96, 26], ['knoedel', 20, 222], ['knoedel', 44, 222], ['knoedel', 32, 204]]) setz(n, x, y);
    szene.textures.addCanvas('vorschau-' + k, cv);
  }
  stilWerte(jetzt);
}

class StilSzene extends Phaser.Scene {
  constructor() { super('Stil'); }
  create() {
    const h = MASS.hoehe, o = (h - 540) / 2;
    kamera(this); this.cameras.main.setBackgroundColor(STIL.grund);
    bild(this, 'leiste', 480, 0, 490, 2); gross(this, 370, 27, 'Welcher Stil?', 26);
    const weg = () => { ton({ von: 500, bis: 300 }); this.scene.start('Titel'); };
    knopf(this, 868, 28, 160, 48, 'Fertig', weg, 'gold', 21);
    this.input.keyboard?.once(Phaser.Input.Keyboard.Events.KEY_DOWN + 'ESC', weg);
    Object.entries(STILE).forEach(([k, s], i) => {
      const x = 98 + i * 191, y = 250 + o, an = k === STIL.art;
      if (an) this.add.rectangle(x, y, 188, 266, parseInt(leucht(FARBE.gold)[0] === '#' ? leucht(FARBE.gold).slice(1) : 'ffc825', 16));
      const v = this.add.image(x, y, 'vorschau-' + k).setScale(1 / K).setInteractive({ useHandCursor: true });
      v.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { if (this.malt) return; this.malt = true; ton({ von: 420, bis: 840, dauer: .15 }); t.setText('malt ...'); this.time.delayedCall(60, () => this.scene.start('Laden', { stil: k, weiter: 'Stil' })); });
      const t = gross(this, x, y + 160, s.name, 20);
    });
    this.malt = false;
    schrift(this, 480, h - 34, 'Tipp auf ein Bild. Dein Spielstand und deine Orden bleiben.', 19);
  }
}
