// Bleistift und Buntstift auf einer Leinwand. Gleiche Befehle wie Phaser-Graphics, damit jede Zeichenfunktion passt.
// Gezeichnet wird nur, wenn sich etwas ändert; im Spiel sind es dann fertige Bilder (schnell auch auf dem Tablet).
// Pixel je Spieleinheit, passend zum Bildschirm: 1 bis 2. Schwächere Tablets rechnen so weniger.
const SCHARF = Math.min(2, Math.max(1, Math.ceil(Math.max(innerWidth, innerHeight) * devicePixelRatio / 960 * 2) / 2));
const css = f => '#' + f.toString(16).padStart(6, '0');
const dunkler = (f, k = .72) => [16, 8, 0].reduce((s, b) => s | Math.round((f >> b & 255) * k) << b, 0);

class Stift {
  constructor(ctx, samen = 1) { this.c = ctx; this.r = samen * 7919 + 13; ctx.lineCap = ctx.lineJoin = 'round'; this.lineStyle(2, 0); this.fillStyle(0); }
  z() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647 - .5; }           // Zufall −.5 bis .5
  lineStyle(w, f, a = 1) { this.lw = w; this.lf = css(f); this.la = a; return this; }
  fillStyle(f, a = 1) { this.ff = f; this.fa = a; return this; }
  zug(p) {                                         // Linienzug in zwei leicht versetzten Durchgängen
    const c = this.c, k = Math.min(1.1, .45 + this.lw * .2);
    c.strokeStyle = this.lf;
    for (const [a, b] of [[.85, 1], [.4, .7]]) {
      c.globalAlpha = this.la * a; c.lineWidth = this.lw * b * (1 + this.z() * .25); c.beginPath();
      p.forEach(([x, y], i) => {
        if (!i) return c.moveTo(x + this.z() * k, y + this.z() * k);
        const [u, v] = p[i - 1], n = Math.max(1, Math.round(Math.hypot(x - u, y - v) / 18));
        for (let j = 1; j <= n; j++) c.lineTo(u + (x - u) * j / n + this.z() * k, v + (y - v) * j / n + this.z() * k);
      });
      c.stroke();
    }
    c.globalAlpha = 1; return this;
  }
  flaeche(p) {                                     // Farbe mit Buntstift-Schraffur; Papierweiß bleibt glatt
    const c = this.c, glatt = [0xf4efe2, 0xffffff, 0xfffdf6].includes(this.ff);
    c.save(); c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
    c.fillStyle = css(this.ff); c.globalAlpha = this.fa * (glatt ? 1 : .86); c.fill();
    if (!glatt) {
      c.clip();
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h = y1 - y0;
      c.strokeStyle = css(dunkler(this.ff)); c.lineWidth = 1.1;
      for (let x = x0 - h; x < x1; x += 4.2) { c.globalAlpha = this.fa * (.2 + this.z() * .2); c.beginPath(); c.moveTo(x + this.z() * 2, y1); c.lineTo(x + h + this.z() * 2, y0); c.stroke(); }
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
  viel(p, rand = true) { this.flaeche(p); return rand ? this.zuMachen(p) : this; }           // Vieleck gefüllt und umrandet
  kasten(x, y, b, h) { return this.viel(this.eck(x, y, b, h)); }
  bogen(x, y, b, h, a0, a1) { return this.zug(this.oval(x, y, b, h, a0, a1)); }
  schrift(t, x, y, g = 20, f = STIL.blei) { const c = this.c; c.globalAlpha = 1; c.fillStyle = css(f); c.font = `${g}px ${STIL.schrift}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); return this; }
}

// Bild an (x, y), dessen Inhalt malen(stift, fassung) zeichnet. (ax, ay) ist der Nullpunkt im Bild.
let blattNr = 0;
function blatt(s, x, y, b, h, malen, { ax = 0, ay = 0, fassungen = 1 } = {}) {
  const namen = Array.from({ length: fassungen }, () => 'blatt' + blattNr++);
  const flaechen = namen.map(n => s.textures.createCanvas(n, Math.ceil(b * SCHARF), Math.ceil(h * SCHARF)));
  const o = {
    neu() {
      flaechen.forEach((t, i) => {
        const c = t.context;
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height); c.setTransform(SCHARF, 0, 0, SCHARF, ax * SCHARF, ay * SCHARF);
        malen(new Stift(c, i + 1), i); t.refresh();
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
