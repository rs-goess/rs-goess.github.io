// Druck-Look: Farbe sitzt leicht versetzt neben der Bleistiftlinie, Schatten sind Rasterpunkte.
const VERSATZ = { x: 2.6, y: 2 };
const grenze = Phaser.Math.Clamp, zufall = Phaser.Math.FloatBetween;
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dreh = (x, y, w) => ({ x: x * Math.cos(w) - y * Math.sin(w), y: x * Math.sin(w) + y * Math.cos(w) });
const wuerfel = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };   // immer gleiche "Zufalls"zahl

const punktmuster = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 14;
  const k = c.getContext('2d'); k.fillStyle = 'rgba(46,47,51,.2)';
  for (const [x, y] of [[3.5, 3.5], [10.5, 10.5]]) { k.beginPath(); k.arc(x, y, 2.3, 0, 7); k.fill(); }
  return c;
})();
function pfad(c, p, dx = 0, dy = 0, zu = true) {
  c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)); if (zu) c.closePath();
}
// Fläche drucken. raster: Anteil der Höhe (von unten) mit Schattenpunkten. strich 0 = ohne Kontur.
function druck(c, p, farbe, { raster = 0, strich = 3, linie = css('stift') } = {}) {
  c.lineJoin = c.lineCap = 'round';
  if (farbe !== null) {
    c.fillStyle = typeof farbe === 'string' && farbe[0] === '#' ? farbe : css(farbe);
    pfad(c, p, VERSATZ.x, VERSATZ.y); c.fill();
    if (raster) {
      const y = p.map(q => q[1]), o = Math.min(...y), u = Math.max(...y);
      c.save(); pfad(c, p, VERSATZ.x, VERSATZ.y); c.clip();
      const m = c.createPattern(punktmuster, 'repeat'); m.setTransform(new DOMMatrix().scale(.6));
      c.fillStyle = m; c.fillRect(-50, u - (u - o) * raster, 5000, (u - o) * raster + 10); c.restore();
    }
  }
  if (strich) { c.strokeStyle = linie; c.lineWidth = strich; pfad(c, p, 0, 0, farbe !== null); c.stroke(); }
}
const kreis = (x, y, r, n = 22, ry = r) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * Math.PI * 2 / n), y + ry * Math.sin(i * Math.PI * 2 / n)]);
const kasten = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
function strecke(c, p, breite = 3, farbe = css('stift')) { druck(c, p, null, { strich: breite, linie: farbe }); }
// Höhenzug, der sich nahtlos wiederholt. ys: Höhen als Anteil von h
function zug(c, b, h, ys, farbe, opt) {
  const n = ys.length, p = [[-30, h + 80], ...Array.from({ length: n + 3 }, (_, i) => [(i - 1) * b / n, ys[(i - 1 + n) % n] * h]), [b + b / n + 30, h + 80]];
  druck(c, p, farbe, opt); return p.slice(1, -1);
}

// Einmal malen, dann als Bild benutzen
function textur(szene, name, b, h, malen, q = R) {
  if (!szene.textures.exists(name)) {
    const t = szene.textures.createCanvas(name, Math.ceil(b * q), Math.ceil(h * q)), c = t.getContext();
    c.scale(q, q); malen(c, b, h); t.refresh();
  }
  return name;
}
function schrift(szene, x, y, t, groesse, farbe = STIL.hell) {
  return szene.add.text(x, y, t, { fontFamily: STIL.schrift, fontStyle: 'bold', fontSize: groesse, color: farbe, align: 'center' }).setResolution(R).setOrigin(.5);
}
// Knopf mit versetzter Farbfläche. Reagiert beim Drücken, löst beim Loslassen aus.
function knopf(szene, x, y, b, h, text, farbe, tu, groesse = 30) {
  const g = szene.add.graphics(), t = schrift(szene, x, y, text, groesse, farbe === 'rot' || farbe === 'blau' ? '#F3EEDF' : STIL.hell);
  const male = an => {
    const d = an ? 0 : 5; g.clear(); g.fillStyle(STIL[farbe]).fillRect(x - b / 2 + d, y - h / 2 + d, b, h);
    g.lineStyle(3, STIL.stift).strokeRect(x - b / 2, y - h / 2, b, h);
  };
  male(false);
  const z = szene.add.zone(x, y, b + 12, h + 12).setInteractive({ useHandCursor: true }), E = Phaser.Input.Events;
  z.on(E.GAMEOBJECT_POINTER_DOWN, () => male(true)).on(E.GAMEOBJECT_POINTER_OUT, () => male(false)).on(E.GAMEOBJECT_POINTER_UP, () => { male(false); tu(); });
  return { g, t, z };
}
