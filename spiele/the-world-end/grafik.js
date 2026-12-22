// Alle Bilder des Spiels in einem der Stile aus stile.js, einmal beim Start gezeichnet. Maße in Spielpixeln (1 m = 90).
// Q = Schärfe der Figuren, QB = Schärfe der Kulisse.
const Q = 2, QB = 1.5;
let wuerfel = new Phaser.Math.RandomDataGenerator(['lino']);
const rnd = (a, b) => wuerfel.realInRange(a, b);

// ---------- Werkzeug: Schneiden und Drucken ----------
function rauh(p, a = .8, schritt = 9) {                       // Kante in kurze, ungenaue Schnitte teilen
  const aus = []; a *= Art.zittern;
  p.forEach(([x, y], i) => {
    const [u, v] = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / schritt));
    for (let k = 0; k < n; k++) aus.push([x + (u - x) * k / n + rnd(-a, a), y + (v - y) * k / n + rnd(-a, a)]);
  });
  return aus;
}
const pfad = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx, y + Math.sin(i / n * 6.283) * ry]);
const kasten = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
function kerbe(c, x, y, u, v, d) {                            // ein Schnitt mit dem Hohleisen: in der Mitte breit, spitz an den Enden
  if (Art.kerbe) return Art.kerbe(c, x, y, u, v, d);
  const l = Math.hypot(u - x, v - y) || 1, nx = -(v - y) / l * d, ny = (u - x) / l * d, mx = x + (u - x) * .4, my = y + (v - y) * .4;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx + nx, my + ny, u, v); c.quadraticCurveTo(mx - nx, my - ny, x, y); c.fill();
}
function flaeche(c, p, farbe, o = {}) { return Art.flaeche ? Art.flaeche(c, p, F(farbe), o.licht ? { ...o, licht: F(o.licht) } : o) : druck(c, p, farbe, o); }
function druck(c, p, farbe, { rand = 2.2, a = .7, licht, von = 'rechts', dichte = 5, tiefe = .5, dicke = 1.2, schraeg = 2, roh } = {}) {
  const r = roh ? p : rauh(p, a);
  pfad(c, r);
  if (rand) { c.lineJoin = 'round'; c.lineWidth = rand * 2; c.strokeStyle = TINTE; c.stroke(); }
  c.fillStyle = farbe; c.fill();
  if (!licht) return r;
  c.save(); c.clip(); c.fillStyle = licht;
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (let y = y0 + dichte * .6; y < y1; y += dichte * rnd(.8, 1.2)) {
    const l = (x1 - x0) * tiefe * rnd(.5, 1.1);
    von === 'rechts' ? kerbe(c, x1 + 1, y, x1 - l, y + schraeg, dicke) : kerbe(c, x0 - 1, y, x0 + l, y + schraeg, dicke);
  }
  c.restore(); return r;
}
const css = n => '#' + n.toString(16).padStart(6, '0');
const TINTE = css(0x1D2423);
const SCHARF = {};
const gib = (s, x, y, name) => s.add.image(x, y, name).setScale(1 / SCHARF[name]);   // Bild in Spielgröße
function bild(s, name, b, h, malen, q = Q) {
  if (nurDiese && !nurDiese.has(name)) return;
  SCHARF[name] = q;
  if (s.textures.exists(name)) return;
  const t = s.textures.createCanvas(name, Math.ceil(b * q), Math.ceil(h * q)), c = t.getContext();
  stiftAnsetzen(c, q); c.save(); c.scale(q, q); malen(c); c.restore();
  if (Art.pixel) verpixeln(t.canvas ?? c.canvas, q, name === 'menschVorn' ? 1 : q === 6 ? 1.5 : Art.pixel);
  t.refresh();
}

// ---------- Geschnittene Schrift: Züge auf einem Raster, 10 hoch ----------
const o_ = [[1.5, 4], [3.5, 4], [5, 5.5], [5, 8.5], [3.5, 10], [1.5, 10], [0, 8.5], [0, 5.5], [1.5, 4]];
const SCHNITT = {
  T: [7, [[0, 1], [7, 1]], [[3.5, 1], [3.5, 10]]], h: [4.5, [[0, 0], [0, 10]], [[0, 6], [2, 4.4], [4.5, 5.2], [4.5, 10]]],
  e: [5, [[0, 7], [5, 7], [5, 5.4], [3.5, 4], [1.5, 4], [0, 5.5], [0, 8.5], [1.5, 10], [5, 9.6]]], w: [7, [[0, 4], [1.7, 9.6], [3.5, 5.5], [5.3, 9.6], [7, 4]]],
  o: [5, o_], r: [3.6, [[0, 4], [0, 10]], [[0, 6.2], [1.8, 4.5], [3.8, 4.6]]], l: [0, [[0, 0], [0, 10]]],
  d: [5, [[5, 0], [5, 10]], [[5, 5.2], [3.5, 4], [1.5, 4], [0, 5.5], [0, 8.5], [1.5, 10], [3.5, 10], [5, 9]]],
  E: [5.6, [[5.8, 1], [0, 1], [0, 9.4], [5.8, 9.4]], [[0, 5.2], [5, 5.2]]], n: [4.5, [[0, 4], [0, 10]], [[0, 6], [2, 4.4], [4.5, 5.2], [4.5, 10]]],
  m: [6.8, [[0, 4], [0, 10]], [[0, 5.8], [1.8, 4.4], [3.4, 5.2], [3.4, 10]], [[3.4, 5.8], [5.2, 4.4], [6.8, 5.2], [6.8, 10]]],
  D: [5.5, [[0, 1], [3.5, 1], [5.5, 2.6], [5.5, 7.8], [3.5, 9.4], [0, 9.4], [0, .2]]], M: [7, [[0, 10], [0, 1], [3.5, 6], [7, 1], [7, 10]]],
  s: [4.8, [[4.8, 4.4], [1.5, 4.1], [.2, 5.1], [.6, 6.5], [4.3, 7.3], [4.8, 8.8], [3.4, 9.8], [0, 9.5]]], c: [4.6, [[4.8, 4.6], [3.5, 4], [1.5, 4], [0, 5.5], [0, 8.5], [1.5, 10], [4.8, 9.4]]],
  i: [0, [[0, 4], [0, 10]], [[0, .8], [0, 2.6]]], t: [3.8, [[1.5, 1], [1.5, 8.6], [2.6, 9.8], [4.2, 9.6]], [[-.4, 4.2], [4, 4.2]]], '.': [0, [[0, 8.2], [0, 10]]], '!': [0, [[0, 0], [0, 6.4]], [[0, 8.2], [0, 10]]],
  G: [5.6, [[5.5, 2], [4, .8], [1.7, .8], [0, 2.6], [0, 7.8], [1.7, 9.6], [4, 9.6], [5.6, 8.2], [5.6, 5.6], [3, 5.6]]], a: [5, [[.4, 4.4], [3.5, 4.1], [5, 5.4], [5, 10]], [[5, 7], [1.4, 7], [0, 8.3], [1.4, 9.8], [5, 9]]],
  f: [3.6, [[4, .8], [2.6, .8], [1.5, 2], [1.5, 10]], [[-.4, 4.2], [4, 4.2]]], ' ': [1.6],
  0: [5, [[1.5, .8], [3.5, .8], [5, 2.4], [5, 7.8], [3.5, 9.4], [1.5, 9.4], [0, 7.8], [0, 2.4], [1.5, .8]]], 1: [2.8, [[0, 3], [2.6, 1], [2.6, 10]]], 2: [5, [[0, 2.8], [1.5, .8], [3.6, .8], [5, 2.2], [5, 4], [.4, 9.3], [5.6, 9.3]]],
  3: [5, [[0, 1], [5, 1], [2.3, 4.5], [4, 4.8], [5, 6.2], [5, 8], [3.5, 9.5], [1.2, 9.5], [-.2, 8.2]]], 4: [5.4, [[3.8, 10], [3.8, 1], [.2, 7], [5.8, 7]]], 5: [5, [[5, 1], [.4, 1], [.1, 4.8], [3, 4.4], [5, 5.8], [5, 8], [3.4, 9.5], [-.2, 9.2]]],
  6: [5, [[4.6, .8], [1.5, 2], [0, 5], [0, 8], [1.5, 9.5], [3.5, 9.5], [5, 8], [5, 6.2], [3.5, 4.8], [.3, 5.6]]], 7: [5, [[-.2, 1], [5, 1], [1.8, 10]]],
  8: [5, [[1.6, .9], [3.4, .9], [4.6, 2], [4.4, 3.8], [.4, 5.8], [0, 7.8], [1.5, 9.4], [3.5, 9.4], [5, 7.8], [4.6, 5.8], [.6, 3.8], [.4, 2], [1.6, .9]]], 9: [5, [[4.7, 4.6], [1.5, 5.4], [0, 4], [0, 2.2], [1.5, .8], [3.5, .8], [5, 2.2], [5, 5.2], [3.5, 8.3], [.6, 9.5]]]
};
function schrift(s, name, text, k, farbe = '#F2C230') {        // liefert die Breite, Bildhöhe = 13 * k
  const breite = [...text].reduce((b, z) => b + (SCHNITT[z][0] + 3.3) * k, k * 1.5);
  bild(s, name, breite, 13 * k, c => {
    let x = 1.9 * k; c.lineJoin = 'miter'; c.miterLimit = 3; c.lineCap = 'butt';
    for (const dick of [3.1, 2]) {
      x = 1.9 * k; wuerfel.sow([name]); c.lineWidth = dick * k; c.strokeStyle = dick > 3 ? TINTE : farbe; if (Art === STILE.neon) { c.shadowColor = farbe; c.shadowBlur = dick > 3 ? 0 : 14; }
      for (const z of text) {
        const [b, ...zuege] = SCHNITT[z], kipp = rnd(-.25, .25) * Art.zittern;
        for (const g of zuege) {
          c.beginPath();
          g.forEach(([u, v], i) => { const X = x + (u + rnd(-.16, .16) * Art.zittern) * k, Y = (v + 1.4 + kipp + rnd(-.16, .16) * Art.zittern) * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
          c.stroke();
        }
        x += (b + 3.3) * k;
      }
    }
    c.shadowBlur = 0; if (!Art.zittern) return;
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = TINTE;      // fehlende Farbe im Druck
    for (let i = 0; i < breite * k / 16; i++) { const X = rnd(0, breite), Y = rnd(0, 13 * k); kerbe(c, X, Y, X + rnd(3, 9), Y + rnd(-1, 1), rnd(.3, .8)); }
  });
  return breite;
}

// ---------- Figuren ----------
const M = { blau: '#2459B8', blauL: '#5C8AD8', rot: '#D2382B', rotL: '#EE7766', rotD: '#A32A20', braun: '#7A4A25', braunL: '#A8733F', haut: '#D9A77E', hautL: '#EFC9A6' };

function menschVorn(s) {     // genau nach dem Bogen: kein Gesicht, langer Hals, Pumphose, klobige Schuhe
  bild(s, 'menschVorn', 80, 98, c => {
    c.translate(4, 4); const K = { a: .35, rand: 1.1, dichte: 2.6, dicke: .55 };
    for (const r of [-1, 1]) {
      const X = x => 36 + r * x;
      flaeche(c, [[X(5), 76], [X(10), 76], [X(10), 84], [X(5), 84]], M.haut, K);
      flaeche(c, oval(X(9), 86, 9, 4.6), M.braun, { ...K, licht: M.braunL });
      flaeche(c, [[X(17), 26], [X(23), 30], [X(27), 53], [X(20), 54], [X(16), 38]], M.haut, { ...K, licht: r > 0 ? M.hautL : 0 });
    }
    flaeche(c, [[24, 45], [48, 45], [52, 62], [53, 74], [48, 79], [40, 78], [37, 54], [35, 54], [32, 78], [24, 79], [19, 74], [20, 62]], M.rot, { ...K, licht: M.rotL, tiefe: .3 });
    flaeche(c, [[32, 13], [40, 13], [44, 24], [28, 24]], M.haut, K);
    flaeche(c, [[28, 21], [32, 25], [40, 25], [44, 21], [55, 24], [61, 40], [53, 42], [49, 34], [48, 47], [24, 47], [23, 34], [19, 42], [11, 40], [17, 24]], M.blau, { ...K, licht: M.blauL, tiefe: .35 });
    flaeche(c, oval(36, 8, 10, 8.6), M.haut, { ...K, licht: M.hautL, tiefe: .4 });
  }, 6);
}

function menschSeite(s) {
  const bein = (c, h, k, hell) => {          // h, k = Winkel von Hüfte und Knie
    const x0 = 40, y0 = 49, x1 = x0 + Math.sin(h) * 16, y1 = y0 + Math.cos(h) * 16, x2 = x1 + Math.sin(h - k) * 15, y2 = y1 + Math.cos(h - k) * 15;
    const nx = Math.cos(h - k), ny = -Math.sin(h - k), ax = x2 + Math.sin(h - k) * 8, ay = y2 + Math.cos(h - k) * 8, f = -k * .5;
    flaeche(c, [[x2 - 2.5 * nx, y2 - 2.5 * ny], [x2 + 2.5 * nx, y2 + 2.5 * ny], [ax + 2.5 * nx, ay + 2.5 * ny], [ax - 2.5 * nx, ay - 2.5 * ny]], M.haut, { a: .2, rand: 1.6 });
    flaeche(c, oval(0, 0, 9.5, 4.8).map(([x, y]) => [ax + 3 + x * Math.cos(f) - y * Math.sin(f) * -1, ay + 1 + y * Math.cos(f) + x * Math.sin(f) * -1]), M.braun, { a: .3, rand: 1.8, licht: hell ? M.braunL : 0, dichte: 3, dicke: .7 });
    flaeche(c, [[x0 - 8, y0 - 4], [x0 + 8, y0 - 4], [x1 + 9, y1], [x2 + 8.5 * nx, y2 - 3 + 8.5 * ny], [x2 + 5 * nx, y2 + 2 + 5 * ny], [x2 - 5 * nx, y2 + 2 - 5 * ny], [x2 - 8.5 * nx, y2 - 3 - 8.5 * ny], [x1 - 9, y1]], hell ? M.rot : M.rotD, { a: .4, rand: 1.8, licht: hell ? M.rotL : 0, von: 'links', tiefe: .4, dichte: 4, dicke: .9 });
  };
  const figur = (name, h1, k1, h2, k2, hoch = 0, neig = 0) => bild(s, name, 80, 100, c => {
    wuerfel.sow(['mensch']); c.translate(0, hoch);
    bein(c, h2, k2, false); bein(c, h1, k1, true);
    c.translate(40, 49); c.rotate(neig); c.translate(-40, -49);
    flaeche(c, [[36, 19], [43, 19], [45, 30], [34, 30]], M.haut, { a: .3, rand: 1.8 });
    flaeche(c, [[33, 27], [46, 27], [50, 33], [48, 50], [32, 50], [30, 33]], M.blau, { a: .4, rand: 1.8, licht: M.blauL, von: 'links', dichte: 4, dicke: .9, tiefe: .45 });
    flaeche(c, oval(41, 13.5, 10.5, 8.8), M.haut, { a: .3, rand: 1.8, licht: M.hautL, von: 'links', dichte: 3.4, dicke: .7, tiefe: .35 });
    c.fillStyle = TINTE; pfad(c, oval(46.5, 12.5, 1.3, 1.8, 8)); c.fill();
  });
  figur('steht0', .1, .12, -.12, .05); figur('steht1', .1, .12, -.12, .05, .8);
  for (let i = 0; i < 8; i++) {
    const p = i / 8 * 6.283, knie = q => .15 + Math.max(0, Math.cos(q)) * 1.15;
    figur('lauf' + i, Math.sin(p) * .75, knie(p), Math.sin(p + 3.14) * .75, knie(p + 3.14), 2.5 - Math.abs(Math.sin(p)) * 1, .1);
  }
  figur('springt', .75, 1.2, -.35, .5, 0, .08); figur('faellt', .35, .3, -.45, .7, 0, -.05);
}

function waffen(s) {         // Lauf nach rechts, Schulter bei (14, 12). Arm und Waffe sind ein Bild.
  const W = '#39433F', L = '#93A096', K = { a: .3, rand: 1.6, licht: L, dichte: 3.2, dicke: .6, tiefe: .6 };
  const formen = {
    pistole: (c, x, y) => { flaeche(c, [[x, y], [x + 25, y], [x + 25, y + 8], [x + 11, y + 8], [x + 9, y + 18], [x + 1, y + 18]], W, K); },
    ratsche: (c, x, y) => { flaeche(c, [[x + 7, y + 8], [x + 14, y + 8], [x + 14, y + 25], [x + 8, y + 25]], W, K); flaeche(c, kasten(x + 24, y + 2, 9, 4), W, K); flaeche(c, kasten(x - 4, y - 2, 28, 11), W, K); },
    langrohr: (c, x, y) => {  // die gezeichnete Waffe: Klotz an der Mündung, großes gebogenes Magazin, Kolben wird breiter
      flaeche(c, [[x + 9, y + 7], [x + 18, y + 7], [x + 21, y + 16], [x + 29, y + 24], [x + 23, y + 28], [x + 14, y + 22], [x + 10, y + 14]], W, K);
      c.lineWidth = 2; c.strokeStyle = TINTE; c.beginPath(); c.arc(x + 3, y + 9, 4, 0, 6.3); c.stroke();
      flaeche(c, [[x - 24, y - 2], [x - 3, y], [x - 3, y + 7], [x - 24, y + 12]], M.braun, { ...K, licht: M.braunL });
      flaeche(c, kasten(x + 22, y + .5, 26, 5), W, K); flaeche(c, kasten(x + 43, y - 5, 6, 8), W, K); flaeche(c, kasten(x - 3, y - 2, 26, 10), W, K);
    }
  };
  const wo = { pistole: [36, 13], ratsche: [35, 14], langrohr: [30, 12] };
  for (const [n, f] of Object.entries(formen)) {
    bild(s, 'arm_' + n, 96, 48, c => {
      const [x, y] = wo[n], A = { a: .3, rand: 1.6, dichte: 3.4, dicke: .7 };
      if (n === 'langrohr') flaeche(c, [[14, 13], [44, 17], [44, 22], [12, 19]], M.haut, A);
      f(c, x, y);
      flaeche(c, [[20, 11], [x + 5, y + 5], [x + 6, y + 11], [18, 19]], M.haut, { ...A, licht: M.hautL });
      flaeche(c, [[9, 8], [19, 8], [26, 11], [24, 20], [12, 19]], M.blau, { ...A, licht: M.blauL, von: 'links' });
    });
    bild(s, n, 84, 44, c => f(c, { pistole: 28, ratsche: 26, langrohr: 28 }[n], 14), 3);
  }
}

function zombies(s, arten) { // runder Kopf, langer Hals, eine Schulter hoch, Körper spitz auf einem kleinen Fuß
  const [H, S] = Art.zombie, T = TINTE;
  for (const [name, a] of Object.entries(arten)) {
    [[1, 1], [1.12, .9], [.92, 1.07]].forEach(([sx, sy], i) => bild(s, name + i, 110, 110, c => {
      wuerfel.sow([name]); c.translate(55, 100); c.scale(sx, sy); const k = a.breit, X = (x, y) => [x * k, y - 100], K = { a: .5, rand: 2.2 };
      flaeche(c, oval(1.5, -4.5, 7.5 * Math.sqrt(k), 4.6), H, { ...K, licht: S, dichte: 3 });
      flaeche(c, [[-5, 29], [5, 29], [8, 42], [-7, 42]].map(p => X(...p)), H, { ...K, licht: S, dichte: 4 });
      flaeche(c, [[-16, 44], [-9, 39], [4, 39], [14, 32], [21, 34], [22, 50], [14, 68], [8, 94], [-3, 94], [-9, 70], [-15, 56]].map(p => X(...p)), H, { ...K, licht: S, dichte: 4.5, tiefe: .55, dicke: 1.5, schraeg: 5 });
      c.fillStyle = T;                                         // Risse
      kerbe(c, ...X(-6, 50), ...X(3, 56), 1); kerbe(c, ...X(3, 56), ...X(-2, 66), 1);
      if (name === 'brocken') { kerbe(c, ...X(-12, 52), ...X(-4, 70), 1.4); kerbe(c, ...X(8, 42), ...X(4, 58), 1.4); }
      const kr = name === 'brocken' ? 12.5 : 10.5; c.translate(1, -80);
      flaeche(c, oval(0, 0, kr, kr * .95), H, { ...K, licht: S, von: 'links', dichte: 3.6, tiefe: .4, dicke: 1 });
      c.fillStyle = T;
      pfad(c, rauh(oval(2, -2, 2.6, 3.2, 8), .3)); c.fill(); pfad(c, rauh(oval(8, -2, 2, 2.8, 8), .3)); c.fill();
      if (name === 'huepfer') { kerbe(c, 0, 4, 9, 3, 2.4); }
      else if (name === 'brocken') { pfad(c, rauh(kasten(0, 5, 10, 3), .4)); c.fill(); kerbe(c, -2, -7, 5, -4, 1.4); kerbe(c, 11, -7, 6, -4, 1.4); }
      else { pfad(c, rauh(oval(5, 5.5, 3, 2.4, 8), .3)); c.fill(); }
      kerbe(c, -7, -7, -2, -4, .8);
    }));
  }
}

function kleinteile(s) {
  bild(s, 'huelse', 9, 5, c => flaeche(c, kasten(1, 1, 6, 2.6), '#F2C230', { rand: .8, a: .2 }));
  bild(s, 'staub', 22, 18, c => { c.fillStyle = '#7C8A80'; pfad(c, rauh(oval(11, 9, 8, 6, 9), 1.2)); c.fill(); });
  bild(s, 'flocke', 8, 8, c => { c.fillStyle = '#C9CDB8'; pfad(c, rauh(oval(4, 4, 2.6, 1.8, 6), .5)); c.fill(); });
  for (const n of Object.keys(ARTEN)) bild(s, 'kopf_' + n, 34, 34, c => { const [H, S] = Art.zombie, k = n === 'brocken' ? 12.5 : 10.5; flaeche(c, oval(17, 17, k, k * .95), H, { a: .5, rand: 2, licht: S, von: 'links', dichte: 3.6, tiefe: .4, dicke: 1 }); c.lineWidth = 1.8; c.strokeStyle = TINTE; for (const x of [18.5, 25]) { c.beginPath(); c.moveTo(x - 2, 13); c.lineTo(x + 2, 17); c.moveTo(x + 2, 13); c.lineTo(x - 2, 17); c.stroke(); } c.fillStyle = TINTE; pfad(c, oval(21, 23, 3, 1.8, 8)); c.fill(); });
  bild(s, 'schuss', 22, 6, c => { c.fillStyle = '#F2C230'; kerbe(c, 22, 3, 0, 3, 4); }, 2);
  bild(s, 'scherbe', 10, 10, c => { flaeche(c, [[1, 3], [6, 1], [9, 6], [3, 9]], Art.zombie[0], { rand: .8, a: .3 }); });
  bild(s, 'tropfen', 8, 8, c => { c.fillStyle = '#8E1F22'; pfad(c, rauh(oval(4, 4, 3.4, 3), .4, 3)); c.fill(); });
  bild(s, 'fleck', 50, 10, c => { c.fillStyle = '#8E1F22'; pfad(c, rauh(oval(24, 5, 19, 3), 1)); c.fill(); kerbe(c, 36, 5, 50, 4, 1.5); });
  bild(s, 'blitz', 34, 26, c => { flaeche(c, [[0, 13], [10, 9], [9, 1], [17, 8], [33, 12], [18, 17], [11, 25], [10, 17]], '#F2C230', { rand: 1.6, a: .3 }); pfad(c, [[4, 13], [12, 11], [20, 12.5], [12, 15]]); c.fillStyle = '#FFF6D0'; c.fill(); });
  bild(s, 'papier', 16, 12, c => { flaeche(c, [[1, 3], [14, 1], [15, 9], [3, 11]], '#C9CDB8', { rand: .8, a: .4 }); c.fillStyle = '#5C6A64'; for (const y of [4, 6, 8]) kerbe(c, 4, y, 12, y - 1, .5); });
  bild(s, 'rauch', 60, 44, c => { c.fillStyle = '#69776F'; pfad(c, rauh([[6, 26], [10, 14], [24, 6], [40, 8], [54, 18], [52, 32], [34, 40], [16, 38]], 2)); c.fill(); c.fillStyle = '#7E8C82'; for (let i = 0; i < 5; i++) kerbe(c, 14 + i * 2, 15 + i * 4, 44, 17 + i * 4, 1); }, 1);
  const kraehe = (n, f) => bild(s, n, 44, 34, c => { flaeche(c, [[8, 20], [16, 13], [26, 12], [30, 8], [35, 9], [40, 12], [34, 14], [30, 21], [20, 24], [2, 25]], TINTE, { rand: 0, a: .4, licht: '#5C6A64', dichte: 4, dicke: .5 }); f(c); c.fillStyle = '#E6E8D0'; c.fillRect(32, 10, 1.6, 1.6); }, 2);
  kraehe('kraehe0', c => { c.strokeStyle = TINTE; c.lineWidth = 1.4; c.beginPath(); c.moveTo(22, 23); c.lineTo(22, 31); c.moveTo(26, 22); c.lineTo(26, 31); c.stroke(); });
  kraehe('kraehe1', c => flaeche(c, [[14, 15], [26, 14], [16, 0], [8, 2]], TINTE, { rand: 0 })); kraehe('kraehe2', c => flaeche(c, [[14, 18], [26, 18], [14, 33], [8, 30]], TINTE, { rand: 0 }));
}

function knoepfe(s) {
  const knopf = (name, r, zeichen, voll) => bild(s, name, r * 2 + 8, r * 2 + 8, c => {
    c.translate(r + 4, r + 4); flaeche(c, oval(0, 0, r, r, 26), TINTE, { rand: 0, a: 1 });
    c.lineWidth = 3.5; c.strokeStyle = voll ? '#F2C230' : '#E6E8D0'; pfad(c, rauh(oval(0, 0, r - 6, r - 6, 26), .7)); c.stroke();
    c.fillStyle = c.strokeStyle; c.lineWidth = 7; c.lineJoin = 'miter'; zeichen(c);
  });
  const viel = (c, p) => { pfad(c, rauh(p, .5)); c.fill(); }, lp = [[-14, -7], [-6, -7], [3, -15], [3, 15], [-6, 7], [-14, 7]];
  knopf('kLinks', 56, c => viel(c, [[-30, 0], [2, -28], [2, -12], [26, -12], [26, 12], [2, 12], [2, 28]]));
  knopf('kRechts', 56, c => viel(c, [[30, 0], [-2, -28], [-2, -12], [-26, -12], [-26, 12], [-2, 12], [-2, 28]]));
  knopf('kSprung', 52, c => viel(c, [[0, -30], [27, -2], [11, -2], [11, 24], [-11, 24], [-11, -2], [-27, -2]]));
  knopf('kFeuer', 66, c => viel(c, [[-36, 0], [-14, -9], [-17, -30], [2, -14], [40, -4], [6, 8], [-10, 30], [-13, 9]]), true);
  knopf('kPause', 27, c => { viel(c, kasten(-10, -11, 7, 22)); viel(c, kasten(3, -11, 7, 22)); }); knopf('kWeiter', 27, c => viel(c, [[-7, -12], [13, 0], [-7, 12]]));
  knopf('kTon', 27, c => { viel(c, lp.map(([x, y]) => [x * .8, y * .8])); c.lineWidth = 3; c.beginPath(); c.arc(3, 0, 9, -.8, .8); c.stroke(); });
  knopf('kStumm', 27, c => { viel(c, lp.map(([x, y]) => [x * .8, y * .8])); c.lineWidth = 3; c.beginPath(); c.moveTo(7, -5); c.lineTo(15, 5); c.moveTo(15, -5); c.lineTo(7, 5); c.stroke(); });
  knopf('kZurueck', 30, c => viel(c, [[-15, 0], [1, -14], [1, -5], [14, -5], [14, 5], [1, 5], [1, 14]]));
  knopf('kVoll', 27, c => { c.lineWidth = 4; for (const x of [-1, 1]) for (const y of [-1, 1]) { c.beginPath(); c.moveTo(x * 12, y * 4); c.lineTo(x * 12, y * 11); c.lineTo(x * 5, y * 11); c.stroke(); } });
  bild(s, 'tafel', 372, 78, c => { flaeche(c, [[3, 5], [368, 2], [366, 74], [5, 76]], '#4A5752', { rand: 1.5, a: 1.2 }); c.fillStyle = '#3F4B46'; for (let y = 14; y < 74; y += 13) { c.fillRect(8, y, 354, 1.6); for (let x = 10 + y % 2 * 16; x < 360; x += 33) c.fillRect(x, y - 12, 1.6, 12); } });
  for (const [n, f] of [['feld', '#8E9A8C'], ['feldAn', '#E6E8D0']]) bild(s, n, 112, 66, c => flaeche(c, [[4, 4], [108, 3], [109, 62], [3, 63]], f, { rand: n === 'feld' ? 1.5 : 3, a: .9 }));
}

// ---------- Kulisse ----------
const GRAU = { himmel: '#7E8C82', himmelL: '#8E9B8E', sonne: '#A3AE9C', fern: '#6F7E77', fernL: '#7E8C82', haeuser: ['#5C6A64', '#51605A', '#64716A'], l: '#73817A', d: '#414E49', tuer: '#333E3A', glas: '#38433F' };
const BUNT = { himmel: '#F2D48A', himmelL: '#F8E6B4', sonne: '#F08A4B', fern: '#D9A468', fernL: '#E9BE84', haeuser: ['#B9573F', '#3F7F8C', '#5D8A4E'], l: '#F0D9A8', d: '#33403C', tuer: '#6B3A2A', glas: '#F7E3A0' };

const KINO = new Set();                 // Mitte der Kinofenster, für den Erfolg „Kinoabend“
function stadtTeil(c, P, B, W) {      // ganze Häuserreihe, wird je Teilbild verschoben gemalt
  wuerfel.sow(['stadt']); const z = wuerfel, bunt = P === BUNT, schilder = ['KINO', 'BROT', 'RADIO', 'HOTEL']; let nr = 0;
  for (let x = -30, i = 0; x < W + 40; i++) {
    const b = z.between(270, 370), y = z.between(-60, 110), art = z.pick(['zinne', 'giebel', 'kaputt', 'flach']), f = P.haeuser[i % 3], e = x + b;
    const dach = { zinne: [[x, y], [x + b * .3, y], [x + b * .3, y - 26], [x + b * .7, y - 26], [x + b * .7, y], [e, y]], giebel: [[x, y + 14], [x + b / 2, y - 66], [e, y + 14]], kaputt: [[x, y - 14], [x + b * .35, y - 10], [x + b * .42, y + 26], [x + b * .55, y + 14], [x + b * .63, y + 58], [x + b * .78, y + 44], [e, y + 90]], flach: [[x - 6, y], [e + 6, y]] }[art];
    flaeche(c, [...dach, [e, B + 4], [x, B + 4]], f, { rand: 2.5, a: 1.6, licht: P.l, dichte: 15, tiefe: .1, dicke: 1.6 });
    c.fillStyle = P.d;
    for (let n = 0; n < 16; n++) { const X = z.between(x + 12, e - 40), Y = z.between(y + 60, B - 40), v = z.between(0, 2); for (let r = 0; r <= v; r++) c.fillRect(X + r % 2 * 9, Y + r * 7, 15, 2), c.fillRect(X + 18 + r % 2 * 9, Y + r * 7, 13, 2); }
    const oben = y + (art === 'kaputt' ? 100 : 34);
    for (let fy = oben; fy < B - 262; fy += 104) {
      c.fillStyle = P.d; kerbe(c, x + 4, fy + 84, e - 4, fy + 84, 2.5);
      for (let fx = x + 26; fx < e - 62; fx += 82) {
        const w = z.frac(); if (w < .1) continue;
        flaeche(c, kasten(fx, fy, 46, 66), P.l, { rand: 1.5, a: .8 }); flaeche(c, kasten(fx + 5, fy + 5, 36, 56), P.glas, { rand: 0, a: .6 });
        c.fillStyle = P.l;
        if (w < .3) for (const q of [14, 32, 48]) flaeche(c, [[fx - 3, fy + q + z.between(-4, 4)], [fx + 49, fy + q - 4], [fx + 49, fy + q + 6], [fx - 3, fy + q + 12]], bunt ? P.tuer : f, { rand: 1.2, a: .6, licht: P.l, dichte: 4, dicke: .5 });
        else { c.fillRect(fx + 21, fy + 4, 3.5, 58); c.fillRect(fx + 5, fy + 28, 36, 3.5); if (w > .75 && !bunt) { kerbe(c, fx + 7, fy + 50, fx + 19, fy + 36, 3); kerbe(c, fx + 27, fy + 24, fx + 38, fy + 9, 3); } if (w > .5) kerbe(c, fx + 8, fy + 22, fx + 18, fy + 9, 1.6); }
        flaeche(c, kasten(fx - 4, fy + 66, 54, 6), P.l, { rand: 1.2, a: .5 });
      }
    }
    // Erdgeschoss: Tür 2 m hoch, Klinke auf 1 m, also auf Kopfhöhe des Menschen. Daneben Laden oder Bretter
    const t = x + b * (i % 2 ? .62 : .2), T = B - 180;
    c.fillStyle = P.d; kerbe(c, x + 2, B - 206, e - 2, B - 204, 4);
    flaeche(c, kasten(t - 7, T - 9, 98, 189), P.l, { rand: 1.8, a: .9 }); flaeche(c, kasten(t, T, 84, 180), P.tuer, { rand: 1, a: .7 });
    for (const [q, h] of [[12, 62], [86, 78]]) for (const u of [10, 47]) { pfad(c, rauh(kasten(t + u, T + q, 27, h), .6)); c.lineWidth = 2; c.strokeStyle = P.d; c.stroke(); }
    c.fillStyle = P.l; pfad(c, oval(t + 77, B - 90, 3, 3, 8)); c.fill();
    const lx = i % 2 ? x + 22 : t + 112, lb = (i % 2 ? t - 24 : e - 20) - lx;
    if (lb > 80) {
      flaeche(c, kasten(lx, B - 138, lb, 100), P.glas, { rand: 2, a: 1 });
      if (i % 3) { c.fillStyle = P.l; for (let q = 0; q < 5; q++) { const X = lx + z.frac() * lb * .8; kerbe(c, X, B - 60, X + 30, B - 120, 2); } }
      else for (let q = 0; q < 5; q++) flaeche(c, kasten(lx - 4, B - 136 + q * 20 + z.between(-2, 2), lb + 8, 13), f, { rand: 1.4, a: .9, licht: P.l, dichte: 4, dicke: .6 });
      const zahl = Math.ceil(lb / 22); for (let q = 0; q < zahl; q++) flaeche(c, [[lx + q * lb / zahl, B - 168], [lx + (q + 1) * lb / zahl, B - 168], [lx + (q + 1) * lb / zahl + 3, B - 134], [lx + q * lb / zahl + 1, B - 134 + (z.frac() > .75 && !bunt ? 14 : 0)]], q % 2 ? P.l : f, { rand: 1.2, a: .6 });
      if (lb > 100) { const w = schilder[nr++ % 4]; if (w === 'KINO' && !nurDiese) KINO.add(Math.round(lx + lb / 2)); c.font = '900 25px "Trebuchet MS",Arial,sans-serif'; c.textAlign = 'center'; c.fillStyle = P.l; c.fillText(w, lx + lb / 2, B - 177); }
    }
    x = e + z.pick([0, 0, 44]);
  }
}

function kulisse(s, bunt) {
  const P = bunt ? BUNT : GRAU, n = bunt ? 'b' : 'g', B = WERTE.boden, W = WERTE.breite;
  bild(s, 'himmel' + n, 960, 760, c => {
    wuerfel.sow(['himmel']); if (Art.himmel) return Art.himmel(c, bunt);
    c.fillStyle = P.himmel; c.fillRect(0, 0, 960, 760);
    c.fillStyle = P.himmelL; for (let y = 6; y < 760; y += 9) for (let x = rnd(-60, 0); x < 960; x += rnd(90, 260)) if (rnd(0, 1) > .25) kerbe(c, x, y + rnd(-2, 2), x + rnd(50, 170), y + rnd(-2, 2), rnd(1, 2.2));
    flaeche(c, oval(610, 220, 82, 82, 34), P.sonne, { rand: 0, a: 1.5 }); c.fillStyle = P.himmel; for (let y = 176; y < 302; y += 15) kerbe(c, 520, y, 705, y + rnd(-3, 3), (y - 160) / 45);
    c.fillStyle = P.sonne; for (let i = 0; i < 40; i++) { const w = i / 40 * 6.283, r = 96 + i % 2 * 9; kerbe(c, 610 + Math.cos(w) * r, 220 + Math.sin(w) * r, 610 + Math.cos(w) * (r + rnd(20, 60)), 220 + Math.sin(w) * (r + rnd(20, 60)), 2); }
  }, Art.pixel ? 1.5 : 1);
  for (let t = 0; t < 2; t++) bild(s, 'fern' + n + t, 800, 560, c => {
    wuerfel.sow(['fern']); c.translate(-t * 800, 90); const z = wuerfel;
    for (let x = -20; x < 1620;) {
      const b = z.between(80, 170), y = z.between(30, 220), e = x + b, w = z.frac();
      flaeche(c, [...(w < .3 ? [[x, y], [x + b * .4, y + 12], [x + b * .5, y + 44], [x + b * .7, y + 30], [e, y + 70]] : w < .5 ? [[x, y + 20], [x + b / 2, y - 24], [e, y + 20]] : [[x, y], [e, y]]), [e, B], [x, B]], P.fern, { rand: 0, a: 1.6, licht: P.fernL, dichte: 13, tiefe: .3, dicke: 1.4 });
      if (w > .8) { flaeche(c, kasten(x + b * .3, y - 64, 15, 66), P.fern, { rand: 0 }); }
      if (w > .5 && w < .65) { flaeche(c, kasten(x + 24, y - 46, 38, 30), P.fern, { rand: 0 }); c.fillStyle = P.fern; for (const q of [28, 54]) c.fillRect(x + q, y - 18, 4, 20); }
      x += b + z.between(-4, 26);
    }
  }, 1);
  for (let t = 0; t < (bunt ? 2 : 3); t++) {
    bild(s, 'stadt' + n + t, 800, 680, c => { c.translate(-t * 800, 200); stadtTeil(c, P, B, W); }, QB);
    bild(s, 'strasse' + t, 800, 290, c => {
      wuerfel.sow(['strasse' + t]); if (Art === STILE.linol) { c.fillStyle = TINTE; c.fillRect(0, 8, 800, 290); pfad(c, rauh(kasten(-20, 4, 840, 20), 1.6)); c.fill(); } else flaeche(c, kasten(-20, 5, 840, 310), TINTE, { rand: 2, a: 1.2 });
      c.fillStyle = '#56635D'; for (let x = 0; x < 800; x += 62) kerbe(c, x + 3, 11, x + 58, 11 + rnd(-1, 1), 2.2);
      c.fillStyle = '#35403C'; for (let i = 0; i < 120; i++) { const x = rnd(0, 780), y = rnd(24, 285); kerbe(c, x, y, x + rnd(20, 90), y + rnd(-2, 2), rnd(.6, 1.6)); }
      for (let x = 20; x < 800; x += 160) flaeche(c, kasten(x, 44, 84, 8), '#56635D', { rand: 0, a: 1.4 });
      for (const [x, y, r] of [[230 + t * 90, 96, 46], [610 - t * 60, 130, 62]]) { flaeche(c, oval(x, y, r, r * .2, 22), '#46554F', { rand: 0, a: 1.4 }); c.fillStyle = '#7E8C82'; for (let q = 0; q < 4; q++) kerbe(c, x - r * .6 + q * 9, y - 4 + q * 3, x + r * .4 + q * 6, y - 4 + q * 3, .9); }
      flaeche(c, oval(430 + t * 40, 82, 26, 7, 18), '#46554F', { rand: 0, a: .4 }); c.fillStyle = TINTE; for (let q = -2; q < 3; q++) kerbe(c, 430 + t * 40 + q * 9, 78, 430 + t * 40 + q * 9, 87, 1.6);
      c.fillStyle = '#56635D'; for (let i = 0; i < 5; i++) { const x = rnd(0, 800); for (let q = -2; q < 3; q++) kerbe(c, x + q * 2, 9, x + q * 5, rnd(-4, 2) + 2, 1.2); }
    }, QB);
  }
}

function requisiten(s) {
  const D = '#36413D', L = '#7C8A80', F = '#4C5954';
  bild(s, 'auto', 380, 136, c => {     // Dach und Haube passen zu den Trefferflächen: 360 breit, 70 und 117 hoch
    c.translate(10, 14);
    flaeche(c, [[92, 48], [112, 1], [252, 1], [270, 48]], F, { rand: 3, licht: L, dichte: 7, tiefe: .12 });
    flaeche(c, [[108, 45], [122, 10], [172, 10], [172, 45]], D, { rand: 1.5 }); flaeche(c, [[182, 45], [182, 10], [243, 10], [256, 45]], D, { rand: 1.5 });
    c.fillStyle = L; kerbe(c, 120, 40, 138, 14, 2.4); kerbe(c, 196, 38, 220, 26, 2); kerbe(c, 220, 26, 214, 14, 2); kerbe(c, 220, 26, 246, 40, 2);
    flaeche(c, [[2, 54], [90, 48], [272, 48], [354, 54], [358, 104], [2, 104]], F, { rand: 3, licht: L, dichte: 6, tiefe: .22, dicke: 1.6 });
    c.lineWidth = 2; c.strokeStyle = D; for (const x of [106, 178, 262]) { c.beginPath(); c.moveTo(x, 52); c.lineTo(x + 2, 100); c.stroke(); }
    c.fillStyle = D; kerbe(c, 20, 72, 70, 80, 3); kerbe(c, 190, 66, 206, 66, 2.4); kerbe(c, 290, 88, 330, 74, 3);
    flaeche(c, oval(346, 68, 7, 8), L, { rand: 1.6 });
    for (const x of [70, 290]) { flaeche(c, oval(x, 100, 27, 20), TINTE, { rand: 1 }); flaeche(c, oval(x, 101, 11, 9), L, { rand: 0 }); c.fillStyle = D; kerbe(c, x - 9, 101, x + 9, 101, 2); }
  });
  bild(s, 'container', 250, 124, c => {
    c.translate(10, 16); flaeche(c, [[0, 0], [230, 0], [224, 98], [6, 98]], D, { rand: 3 });
    for (let x = 12; x < 222; x += 21) flaeche(c, kasten(x, 14, 11, 78), F, { rand: 0, a: .8, licht: L, dichte: 8, dicke: .9 });
    flaeche(c, kasten(-3, 0, 236, 11), F, { rand: 2.4, licht: L, dichte: 3, tiefe: .3 }); for (const x of [24, 204]) flaeche(c, oval(x, 101, 8, 6), TINTE, { rand: 0 });
  });
  bild(s, 'sperre', 70, 96, c => {
    for (const x of [18, 46]) flaeche(c, kasten(x, 12, 7, 82), D, { rand: 1.8, licht: L, dichte: 6, dicke: .6 });
    for (const y of [16, 48]) { const r = flaeche(c, [[4, y], [66, y + 2], [66, y + 19], [4, y + 17]], '#A9B39C', { rand: 2 }); c.save(); pfad(c, r); c.clip(); c.fillStyle = D; for (let x = -4; x < 70; x += 20) { pfad(c, [[x, y + 20], [x + 10, y + 20], [x + 20, y - 2], [x + 10, y - 2]]); c.fill(); } c.restore(); }
  });
  bild(s, 'laterne', 90, 370, c => {    // 4 m
    flaeche(c, [[14, 8], [22, 8], [23, 340], [28, 366], [8, 366], [13, 340]], D, { rand: 1.5, licht: L, dichte: 13, tiefe: .5 });
    flaeche(c, [[14, 6], [70, 10], [70, 16], [20, 16]], D, { rand: 1.5 }); flaeche(c, [[52, 14], [82, 14], [76, 28], [58, 28]], F, { rand: 1.8 }); c.fillStyle = L; kerbe(c, 58, 24, 74, 18, 1.6);
  });
  bild(s, 'schild', 60, 62, c => { c.strokeStyle = TINTE; c.lineWidth = 2; c.beginPath(); c.moveTo(12, 0); c.lineTo(12, 16); c.moveTo(48, 0); c.lineTo(46, 16); c.stroke(); flaeche(c, [[4, 16], [56, 14], [55, 58], [5, 59]], '#8E9A8C', { rand: 2, a: 1 }); c.fillStyle = TINTE; for (const [a, b] of [[14, 24], [30, 38]]) kerbe(c, a, 26, b, 48, 2); kerbe(c, 40, 48, 46, 26, 2); });
}

function bilderBauen(s) {
  if (s.textures.exists('menschVorn')) return;
  menschVorn(s); menschSeite(s); waffen(s); zombies(s, ARTEN); kleinteile(s); knoepfe(s); kulisse(s, false); requisiten(s);
  for (let i = 0; i < 10; i++) schrift(s, 'z' + i, String(i), 4.4);
  schrift(s, 'titel1', 'The world End', 5.7); schrift(s, 'einMeter', '1 m', 3, STIL.hell); schrift(s, 'tot', 'Der Mensch ist tot.', 4.2); schrift(s, 'geschafft', 'Geschafft!', 6);
  s.anims.create({ key: 'laufen', frames: Array.from({ length: 8 }, (_, i) => ({ key: 'lauf' + i })), frameRate: 17, repeat: -1 });
  s.anims.create({ key: 'stehen', frames: [{ key: 'steht0' }, { key: 'steht1' }], frameRate: 2, repeat: -1 });
}
