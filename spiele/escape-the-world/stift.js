// Bleistift und Buntstift auf einer Leinwand. Gleiche Befehle wie Phaser-Graphics, damit jede Zeichenfunktion passt.
// Wie Linien und Flächen aussehen, bestimmt der gewählte Stil (stile.js).
// Gezeichnet wird nur, wenn sich etwas ändert; im Spiel sind es dann fertige Bilder (schnell auch auf dem Tablet).
// Pixel je Spieleinheit, passend zum Bildschirm: 1 bis 2. Schwächere Tablets rechnen so weniger.
const SCHARF = Math.min(2, Math.max(1, Math.ceil(Math.max(innerWidth, innerHeight) * devicePixelRatio / 960 * 2) / 2));
const dunkler = (f, k = .72) => [16, 8, 0].reduce((s, b) => s | Math.round((f >> b & 255) * k) << b, 0);

class Stift {
  constructor(ctx, samen = 1) { this.c = ctx; this.worte = []; this.r = samen * 7919 + 13; ctx.lineCap = ctx.lineJoin = 'round'; this.lineStyle(2, 0); this.fillStyle(0); }
  z() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647 - .5; }           // Zufall −.5 bis .5
  lineStyle(w, f, a = 1) { this.lw = w; this.lf = F(f); this.lr = f; this.la = a; return this; }
  fillStyle(f, a = 1) { this.ff = f; this.fa = a; return this; }
  bahn(p, zitter = 0, uebrig = 0) {                // Weg durch alle Punkte, wahlweise von Hand gezittert
    const c = this.c, k = zitter, zi = () => k ? this.z() * k : 0;
    c.beginPath();
    p.forEach(([x, y], i) => {
      if (!i) return c.moveTo(x + zi(), y + zi());
      const [u, v] = p[i - 1], n = k ? Math.max(1, Math.round(Math.hypot(x - u, y - v) / 18)) : 1;
      for (let j = 1; j <= n; j++) c.lineTo(u + (x - u) * j / n + zi(), v + (y - v) * j / n + zi());
    });
  }
  zug(p) {
    const c = this.c, w = this.lw, a = this.la, strich = (breite, deck, zitter) => { c.lineWidth = breite; c.globalAlpha = a * deck; this.bahn(p, zitter); c.stroke(); };
    c.strokeStyle = css(this.lf);
    if (stil.zug === 'stift') for (const [d, b] of [[.85, 1], [.4, .7]]) strich(w * b * (1 + this.z() * .25), d, Math.min(1.1, .45 + w * .2));
    if (stil.zug === 'glatt') strich(w, 1, 0);
    if (stil.zug === 'pixel') strich(Math.max(2, Math.round(w / 2) * 2), 1, 0);
    if (stil.zug === 'neon') { const blass = this.lr === STIL.blass ? .45 : 1; strich(w * 4.6, .09 * blass, 0); strich(w * 2.5, .2 * blass, 0); strich(w, blass, 0); if (blass === 1) { c.strokeStyle = '#ffffff'; strich(w * .35, .55, 0); } }
    if (stil.zug === 'kreide') { for (const [d, b, m] of [[.55, 1.15, [7, 1.2, 3, .8]], [.6, .8, [2, 1.4, 5, 1]], [.3, 1.7, [1, 2.5]]]) { c.setLineDash(m.map(v => v + this.z() * .8)); strich(w * b, d, .9); } c.setLineDash([]); }
    c.globalAlpha = 1; return this;
  }
  flaeche(p) {
    const c = this.c, f = this.ff, n = NAMENFARBE[f], ruhigeFlaeche = f === 0xffffff || n === 'papier' || n === 'karte', a = this.fa;
    c.save(); c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h = y1 - y0;
    if (stil.zug === 'stift') { c.fillStyle = css(F(f)); c.globalAlpha = a * (ruhigeFlaeche ? 1 : .86); }
    else c.fillStyle = css(stil.zug === 'pixel' ? pixelFarbe(misch(F(STIL.papier), F(f), a)) : misch(F(STIL.papier), F(f), a));
    c.fill();
    if (!ruhigeFlaeche) {
      c.clip();
      if (stil.zug === 'stift' || stil.zug === 'kreide') {              // Schraffur
        const kr = stil.zug === 'kreide';
        c.strokeStyle = css(kr ? misch(F(f), 0xffffff, .35) : dunkler(f)); c.lineWidth = kr ? 1.8 : 1.1; if (kr) c.setLineDash([5, 2, 2, 1.5]);
        for (let x = x0 - h; x < x1; x += kr ? 5.5 : 4.2) { c.globalAlpha = a * ((kr ? .22 : .2) + this.z() * .2); c.beginPath(); c.moveTo(x + this.z() * 2, y1); c.lineTo(x + h + this.z() * 2, y0); c.stroke(); }
      } else if (stil.zug !== 'neon' && x1 - x0 < 260) {                 // Schattenseite rechts
        c.globalAlpha = 1; c.fillStyle = css(stil.zug === 'pixel' ? pixelFarbe(dunkler(misch(F(STIL.papier), F(f), a), .78)) : misch(misch(F(STIL.papier), F(f), a), F(STIL.blei), .1));
        const u = x0 + (x1 - x0) * .68; c.beginPath(); c.moveTo(u + h * .12, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.lineTo(u - h * .12, y1); c.fill();
      }
    }
    c.restore(); return this;
  }
  oval(x, y, b, h, a0 = 0, a1 = Math.PI * 2, zu = false) {
    const n = Math.max(8, Math.round((b + h) / 5)), p = [];
    for (let i = 0; i <= n + (zu ? 1 : 0); i++) { const a = a0 + (a1 - a0) * i / n; p.push([x + Math.cos(a) * b / 2, y + Math.sin(a) * h / 2]); }
    return p;
  }
  eck(x, y, b, h) { return [[x, y], [x + b, y], [x + b, y + h], [x, y + h]]; }
  zuMachen(p) { return this.zug([...p, p[0]]); }
  lineBetween(a, b, c, d) { return this.zug([[a, b], [c, d]]); }
  strokeRect(...a) { return this.zuMachen(this.eck(...a)); }
  fillRect(...a) { return this.flaeche(this.eck(...a)); }
  strokeRoundedRect(x, y, b, h) { return this.zuMachen(this.rund(x, y, b, h)); }
  fillRoundedRect(x, y, b, h) { return this.flaeche(this.rund(x, y, b, h)); }
  rund(x, y, b, h) { const r = Math.min(b, h) * .25; return [[x + r, y], [x + b - r, y], [x + b, y + r], [x + b, y + h - r], [x + b - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]]; }
  strokeEllipse(x, y, b, h) { return this.zug(this.oval(x, y, b, h, 0, 6.5)); }
  fillEllipse(x, y, b, h) { return this.flaeche(this.oval(x, y, b, h)); }
  strokeCircle(x, y, r) { return this.strokeEllipse(x, y, r * 2, r * 2); }
  fillCircle(x, y, r) { return this.fillEllipse(x, y, r * 2, r * 2); }
  strokeTriangle(a, b, c, d, e, f) { return this.zuMachen([[a, b], [c, d], [e, f]]); }
  fillTriangle(a, b, c, d, e, f) { return this.flaeche([[a, b], [c, d], [e, f]]); }
  viel(p, rand = true) { this.flaeche(p); if (!rand) return this;
    if (stil.zug === 'neon' && !NAMENFARBE[this.ff] && this.lr !== STIL.kuli && this.ff !== 0xffffff) { const f = this.lf, r = this.lr; this.lf = stil.leucht(this.ff); this.lr = 0; if (r === STIL.blass) this.la *= .55; this.zuMachen(p); this.lf = f; if (r === STIL.blass) this.la /= .55; this.lr = r; return this; }
    return this.zuMachen(p); }           // Vieleck gefüllt und umrandet
  kasten(x, y, b, h) { return this.viel(this.eck(x, y, b, h)); }
  bogen(x, y, b, h, a0, a1) { return this.zug(this.oval(x, y, b, h, a0, a1)); }
  schrift(t, x, y, g = 20, f = STIL.blei) { this.worte.push([t, x, y, g, F(f)]); return this; }                 // kommt zum Schluss, damit sie scharf bleibt
  worteMalen(c) { c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, x, y, g, f] of this.worte) { c.fillStyle = css(f); c.font = `${g * stil.gr}px ${stil.schrift}, cursive`; c.fillText(t, x, y); } }
}

// Bild an (x, y), dessen Inhalt malen(stift, fassung) zeichnet. (ax, ay) ist der Nullpunkt im Bild.
let blattNr = 0;
const PIXEL = 2;                                  // Kantenlänge eines Pixels im Pixelstil, in Spieleinheiten
let klein = null;                                 // gemeinsame kleine Leinwand für den Pixelstil
function male(c, b, h, ax, ay, malen, i) {
  const pix = stil.zug === 'pixel';
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  if (!pix) { c.setTransform(SCHARF, 0, 0, SCHARF, ax * SCHARF, ay * SCHARF); const g = new Stift(c, i + 1); malen(g, i); return g.worteMalen(c); }
  const kb = Math.ceil(b / PIXEL), kh = Math.ceil(h / PIXEL);
  klein ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  klein.canvas.width = kb; klein.canvas.height = kh; klein.setTransform(1 / PIXEL, 0, 0, 1 / PIXEL, ax / PIXEL, ay / PIXEL);
  const g = new Stift(klein, i + 1); malen(g, i);
  const d = klein.getImageData(0, 0, kb, kh), p = d.data;                // jeder Punkt ganz oder gar nicht, nur Palettenfarben
  for (let k = 0; k < p.length; k += 4) { if (p[k + 3] < 120) { p[k + 3] = 0; continue; } const f = pixelFarbe((p[k] & 248) << 16 | (p[k + 1] & 248) << 8 | p[k + 2] & 248); p[k] = f >> 16; p[k + 1] = f >> 8 & 255; p[k + 2] = f & 255; p[k + 3] = 255; }
  klein.setTransform(1, 0, 0, 1, 0, 0); klein.putImageData(d, 0, 0);
  c.imageSmoothingEnabled = false; c.drawImage(klein.canvas, 0, 0, kb * PIXEL * SCHARF, kh * PIXEL * SCHARF);
  c.setTransform(SCHARF, 0, 0, SCHARF, ax * SCHARF, ay * SCHARF); g.worteMalen(c);
}
function blatt(s, x, y, b, h, malen, { ax = 0, ay = 0, fassungen = 1 } = {}) {
  const namen = Array.from({ length: fassungen }, () => 'blatt' + blattNr++);
  const flaechen = namen.map(n => s.textures.createCanvas(n, Math.ceil(b * SCHARF), Math.ceil(h * SCHARF)));
  const o = {
    neu() {
      flaechen.forEach((t, i) => {
        male(t.context, b, h, ax, ay, malen, i); t.refresh();
      });
      return o;
    },
    zeig(i) { if (o.i !== i) { o.i = i; o.bild.setTexture(namen[i]); } },
    weg() { if (!o.bild) return; o.bild.destroy(); o.bild = null; namen.forEach(n => s.textures.remove(n)); }
  };
  o.neu();
  o.bild = s.add.image(x - ax, y - ay, namen[0]).setOrigin(0).setScale(1 / SCHARF);
  s.events.once(Phaser.Scenes.Events.SHUTDOWN, () => o.weg());
  return o;
}
