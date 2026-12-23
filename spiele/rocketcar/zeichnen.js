// Malwerkzeug. Im Stil Quartett gilt: Farbe sitzt leicht versetzt neben der Bleistiftlinie, Schatten sind Rasterpunkte.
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
// Zitterlinie für den gemalten Stil
function krakel(p, zu, saat, stark = 1.3) {
  const aus = [], n = zu ? p.length : p.length - 1; let z = saat;
  for (let i = 0; i < n; i++) {
    const [x, y] = p[i], [x2, y2] = p[(i + 1) % p.length], k = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / 26));
    for (let j = 0; j < k; j++) aus.push([x + (x2 - x) * j / k + (wuerfel(z++) - .5) * 2 * stark, y + (y2 - y) * j / k + (wuerfel(z++) - .5) * 2 * stark]);
  }
  if (!zu) aus.push(p.at(-1)); return aus;
}
// Fläche malen, so wie es der aktive Stil verlangt.
// raster: Anteil der Höhe (von unten) mit Schatten. strich 0 = ohne Kontur. farbe null = nur Linie in linie.
function druck(c, p, farbe, { raster = 0, strich = 3, linie = null } = {}) {
  c.lineJoin = c.lineCap = 'round';
  const art = S.art, zu = farbe !== null, ys = p.map(q => q[1]), xs = p.map(q => q[0]), o = Math.min(...ys), u = Math.max(...ys);
  const dick = !zu && strich > 8;                            // breite Linien (Kaktus) sind eigentlich Flächen
  if (zu) {
    const f = num(farbe), dx = art === 'druck' ? VERSATZ.x : 0, dy = art === 'druck' ? VERSATZ.y : 0;
    pfad(c, p, dx, dy);
    if (art === 'modern' && u - o > 6) {
      const v = c.createLinearGradient(0, o, 0, u), k = S.fl(f); v.addColorStop(0, hex(misch(k, 0xFFFFFF, .16))); v.addColorStop(1, hex(misch(k, 0x1D2440, raster ? .2 : .06))); c.fillStyle = v;
    } else c.fillStyle = hex(strich ? S.fl(f) : S.punkt(f));
    c.fill();
    if (art === 'gemalt' && u - o > 7) {                     // Buntstiftstriche schräg über die Fläche
      c.save(); pfad(c, p); c.clip(); c.strokeStyle = hex(f); const l = Math.min(...xs), r = Math.max(...xs), h = u - o; let z = l;
      for (const [abst, a, breit] of raster ? [[7, .36, 3.4], [11, .3, 2.6]] : [[8, .32, 3.4]]) {
        c.globalAlpha = a; c.lineWidth = breit; c.beginPath();
        for (let x = l - h * .7; x < r + 10; x += abst * (.8 + .4 * wuerfel(z++))) { const q = (wuerfel(z++) - .5) * 5; c.moveTo(x + q, u + 3); c.lineTo(x + h * .7 + q, o - 3); }
        c.stroke();
      }
      c.restore();
    }
    if (raster && art === 'druck') {
      c.save(); pfad(c, p, dx, dy); c.clip();
      const m = c.createPattern(punktmuster, 'repeat'); m.setTransform(new DOMMatrix().scale(.6));
      c.fillStyle = m; c.fillRect(-50, u - (u - o) * raster, 5000, (u - o) * raster + 10); c.restore();
    }
  }
  if (!strich || art === 'modern' && (zu || dick && !linie)) return;
  const farbeL = zu ? (linie ? L(linie) : L(farbe)) : dick ? (linie ? F(linie) : L(S.art === 'neon' ? 'gruen' : 'stift')) : linie ? (art === 'neon' ? L(linie) : art === 'blaupause' ? L('stift') : F(linie)) : L('stift');
  c.save(); c.strokeStyle = hex(farbeL); c.lineWidth = strich;
  if (art === 'gemalt' && !dick) {
    c.lineWidth = strich * .55; c.globalAlpha = .85;
    for (const z of [p[0][0] + strich, p[0][1] + 40]) { pfad(c, krakel(p, zu, z), 0, 0, zu); c.stroke(); }
  } else {
    if (art === 'neon') { c.shadowColor = hex(farbeL); c.shadowBlur = (EBENE > .5 ? 5 : 12) * R; c.lineWidth = Math.min(strich, dick ? strich : 2.6); }
    if (art === 'blaupause' && !dick) c.lineWidth = strich * .6;
    if (art === 'modern') c.globalAlpha = .55;
    pfad(c, p, 0, 0, zu); c.stroke();
  }
  c.restore();
}
// Himmel oder Wand
function grund(c, b, h, farbe) {
  const f = num(farbe), k = S.fl(f);
  if (S.art === 'modern') { const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, hex(misch(k, knallig(f), .25))); v.addColorStop(.8, hex(misch(k, 0xFFFFFF, .5))); c.fillStyle = v; }
  else if (S.art === 'neon') { const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#100D22'); v.addColorStop(.75, hex(misch(0x100D22, knallig(f), .22))); c.fillStyle = v; }
  else c.fillStyle = hex(S.art === 'gemalt' ? misch(f, 0xFFFFFF, .86) : S.art === 'blaupause' ? 0x1F4F90 : k);
  c.fillRect(0, 0, b, h);
  if (S.art === 'gemalt') { c.strokeStyle = hex(f); c.lineCap = 'round'; c.lineWidth = 5; c.globalAlpha = .3; for (let i = 0; i < h / 9; i++) { let x = -80 * wuerfel(i); while (x < b) { const l = 90 + 260 * wuerfel(i + x), y = i * 9 + 5 * wuerfel(x); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - 5 + 8 * wuerfel(l)); c.stroke(); x += l + 60 * wuerfel(l + 3); } } c.globalAlpha = 1; }
  if (S.art === 'blaupause') { c.strokeStyle = '#EAF3FC'; for (let x = 0; x < b; x += 20) { c.globalAlpha = x % 100 ? .07 : .17; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); if (x < h) { c.moveTo(0, x); c.lineTo(b, x); } c.stroke(); } c.globalAlpha = 1; }
}
const malEbene = (malen, e) => (...a) => { const alt = EBENE; EBENE = e; malen(...a); EBENE = alt; };
const kreis = (x, y, r, n = 22, ry = r) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * Math.PI * 2 / n), y + ry * Math.sin(i * Math.PI * 2 / n)]);
const kasten = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
function strecke(c, p, breite = 3, farbe = null) { druck(c, p, null, { strich: breite, linie: farbe }); }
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
function schrift(szene, x, y, t, groesse, farbe = S.ui.tinte) {
  return szene.add.text(x, y, t, { fontFamily: S.schrift, fontStyle: 'bold', fontSize: groesse, color: farbe, align: 'center' }).setResolution(R).setOrigin(.5);
}
// Bedienung: gedacht 960 breit, auf breiten Handys in der Mitte
const uiKamera = (szene, farbe) => { const c = szene.cameras.main.setOrigin(0, 0).setZoom(R).setScroll(-RX, 0); if (farbe !== undefined) c.setBackgroundColor(farbe); return c; };
const passend = (t, b) => t.setScale(Math.min(1, b / t.width));   // zu lange Texte schmaler machen
// Knopf mit versetzter Farbfläche. Reagiert beim Drücken, löst beim Loslassen aus.
function knopf(szene, x, y, b, h, text, farbe, tu, groesse = 30) {
  const g = szene.add.graphics(), t = schrift(szene, x, y, text, groesse, farbe === 'rot' || farbe === 'blau' ? S.ui.hell : farbe === 'gelb' ? S.ui.aufGelb : S.ui.tinte);
  const male = an => {
    const d = an ? 0 : 5; g.clear(); g.fillStyle(S.ui[farbe]).fillRect(x - b / 2 + d, y - h / 2 + d, b, h);
    g.lineStyle(3, S.ui.stift).strokeRect(x - b / 2, y - h / 2, b, h);
  };
  male(false);
  const z = szene.add.zone(x, y, b + 12, h + 12).setInteractive({ useHandCursor: true }), E = Phaser.Input.Events;
  z.on(E.GAMEOBJECT_POINTER_DOWN, () => male(true)).on(E.GAMEOBJECT_POINTER_OUT, () => male(false)).on(E.GAMEOBJECT_POINTER_UP, () => { male(false); tu(); });
  return { g, t, z };
}
