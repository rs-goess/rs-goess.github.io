/* Level: Tiefsee aus Lichtpunkten. Ein kleines U-Boot leuchtet ins Dunkel.
   Je länger es still ist, desto weiter reicht sein Scheinwerfer. */
(function () {
  'use strict';
  const { Form, rnd, mit, DICHTE, rgb, kurve } = Licht, PI2 = Math.PI * 2, z = (a, b) => a + rnd() * (b - a);
  const glocke = (x, m, b, h) => h * Math.exp(-((x - m) ** 2) / (2 * b * b));
  const grund = x => 958 + 14 * Math.sin(x / 120) + 8 * Math.sin(x / 41 + 2) - glocke(x, -60, 260, 130) - glocke(x, 1990, 300, 170) - glocke(x, 1180, 160, 22);
  const fern = x => 800 + 20 * Math.sin(x / 170 + 1) - glocke(x, 420, 240, 110) - glocke(x, 1480, 280, 130) - glocke(x, 2200, 200, 90);

  function szene() {
    const f = new Form(), n = q => Math.round(q * DICHTE);
    /* unscharfe Lichter ganz nah und ganz fern */
    for (let i = 0; i < 46; i++) f.punkt(z(-320, 2240), z(-200, 1000), i % 3 ? '#1f5f86' : '#2d7f7c', z(16, 46), { hell: z(.05, .13), wogt: 26 });
    /* Schimmer der Oberfläche weit oben */
    for (let i = 0; i < n(700); i++) { const y = -240 + 520 * rnd() ** 2.2; f.punkt(z(-345, 2265), y, '#4fa8d8', z(1.6, 3.6), { hell: .5 * (1 - (y + 240) / 560), wogt: 10 }); }
    /* ferner Rücken, dann der Meeresboden in Reihen */
    for (let i = 0; i < n(800); i++) { const x = z(-345, 2265), t = rnd() ** 1.8; f.punkt(x, fern(x) + t * 120, '#2a6d92', z(2, 3.4), { hell: .5 * (1 - t * .75) }); }
    for (let i = 0; i < n(3000); i++) { const x = z(-345, 2265), t = rnd() ** 1.5, y = grund(x) + t * 390; f.punkt(x, y + Math.sin(x / 26 + t * 30) * 4, i % 9 ? '#3d93a0' : '#e3c98a', z(2, 3.4) + t * 2.6, { hell: (i % 9 ? .62 : .7) * (1 - t * .45) }); }
    for (let i = 0; i < n(520); i++) { const x = -345 + 2610 * i / n(520); f.punkt(x, grund(x) + z(-2, 2), '#7fd6d0', z(2.4, 4), { hell: .8 }); }
    /* Fächerkorallen: verzweigen sich, wogen leicht */
    const zweig = (x, y, w, l, dick, farbe, tiefe) => { const x2 = x + Math.cos(w) * l, y2 = y + Math.sin(w) * l, m = Math.max(2, Math.round(l / 6 * DICHTE)); for (let i = 0; i < m; i++) f.punkt(x + (x2 - x) * i / m + z(-1.5, 1.5), y + (y2 - y) * i / m + z(-1.5, 1.5), farbe, dick, { hell: .85, wogt: (6 - tiefe) * 1.1 }); if (tiefe > 0) { const a = tiefe > 2 ? 3 : 2; for (let i = 0; i < a; i++) zweig(x2, y2, w + (i - (a - 1) / 2) * z(.42, .7) + z(-.1, .1), l * z(.68, .84), dick * .88, farbe, tiefe - 1); } else f.punkt(x2, y2, '#fff0d8', dick * 1.5, { hell: 1, wogt: 6 }); };
    zweig(150, grund(150) + 6, -1.5, 62, 4.6, '#ff6f91', 4); zweig(1796, grund(1796) + 10, -1.66, 66, 4.8, '#ff8a5c', 4); zweig(1940, grund(1940) + 14, -1.45, 48, 4.4, '#d98cff', 4); zweig(-120, grund(-120) + 10, -1.4, 56, 4.6, '#ffa95c', 4); zweig(890, grund(890) + 12, -1.6, 34, 3.8, '#c77dff', 3);
    /* Röhrenwürmer und Tang */
    [[330, 8], [1240, 9], [1620, 7]].forEach(([x0, a]) => { for (let i = 0; i < a; i++) { const x = x0 + (i - a / 2) * 17 + z(-5, 5), h = z(36, 84), y = grund(x) + 8; for (let k = 0; k < h / 5; k++) f.punkt(x + z(-2, 2), y - k * 5, '#f2e3c2', 3.2, { hell: .55, wogt: k * .12 }); for (let k = 0; k < 16; k++) { const w = -3.14 + k / 15 * 3.14; f.punkt(x + Math.cos(w) * 11, y - h + Math.sin(w) * 13, '#ff5c5c', 3.6, { hell: .95, wogt: 2.4 }); } } });
    [[520, 190, '#7fe08a'], [560, 150, '#5fcf9a'], [486, 130, '#5fcf9a'], [1420, 170, '#7fe08a'], [1456, 120, '#5fcf9a'], [2080, 260, '#7fe08a'], [40, 210, '#5fcf9a']].forEach(([x, h, c]) => { const m = Math.round(h / 3.2 * DICHTE); for (let k = 0; k < m; k++) { const t = k / m, s = k % 2 ? 1 : -1; f.punkt(x + Math.sin(t * 7) * 11 + s * (9 * (1 - t) + 1), grund(x) + 8 - t * h, c, 3.4 - t, { hell: .75, wogt: t * 17 }); } });
    /* Schwarzer Raucher */
    [[690, 92, 46], [752, 62, 36]].forEach(([x, h, b]) => { for (let i = 0; i < n(230); i++) { const t = rnd(), w = b * (1 - t * .55); f.punkt(x + z(-w, w), grund(x) + 14 - t * h, rnd() > .75 ? '#ffb45c' : '#8a6a78', z(2, 3.6), { hell: .62 }); } });
    return f;
  }

  /* ---------- Was sich immer bewegt: Blasen, Rauch und U-Boot ---------- */
  const steigt = (n, quellen) => { const p = Array.from({ length: Math.round(n * DICHTE) }, (_, i) => ({ q: quellen[i % quellen.length], a: rnd(), v: z(.05, .12), w: z(0, PI2), g: z(2, 5.5) })); return { n: p.length, schreibe(k, T, dt, setz) { for (const b of p) { b.a = (b.a + b.v * dt) % 1; const [x, y, h, c, weit] = b.q, t = b.a; setz(k, x + Math.sin(t * 9 + b.w) * weit * (.25 + t), y - t * h, b.g * (1 + t * .5), c[0] * (1 - t), c[1] * (1 - t), c[2] * (1 - t), b.w); k += 8; } return k; } }; };
  const boot = (() => {
    const f = new Form(), A = '#ffb547', H = '#ffe2a0', o = { zitter: 1.2 };
    const leib = [[-118, 4], [-96, -42], [-30, -60], [50, -56], [104, -28], [118, 6], [98, 40], [40, 56], [-40, 56], [-96, 36]];
    f.umriss(leib, 190, A, 4.4, o).flaeche(leib, 190, '#c9812e', 3, { hell: .42 }).linie([[-108, 14], [0, 24], [112, 18]], 60, H, 3, { zitter: 1 });
    f.umriss([[-34, -58], [-28, -92], [34, -92], [40, -58]], 60, A, 4, o).linie([[6, -92], [6, -124], [34, -124]], 26, H, 4, o);
    [[-48, -8, 19], [8, -10, 23], [62, -6, 17]].forEach(([x, y, r]) => { f.umriss(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * PI2) * r, y + Math.sin(i / 10 * PI2) * r]), 34, H, 4, { zitter: .6 }); if (r !== 23) for (let i = 0; i < 12; i++) f.punkt(x + z(-.6, .6) * r, y + z(-.6, .6) * r, '#fff4cf', 4.4, { hell: .62 }); });
    /* im großen Fenster schaut ein Fuchs heraus */
    f.linie([[-8, -16], [-8, -30], [1, -22], [15, -22], [24, -30], [24, -16], [8, 6], [-8, -16]], 60, '#ff6a2c', 3, { zitter: .2 }); [[1, -12], [15, -12], [8, 3]].forEach(([x, y]) => f.punkt(x, y, '#ffffff', 3));
    f.umriss([[-116, 0], [-142, -34], [-150, 4], [-142, 42]], 46, A, 3.8, o); for (let i = 0; i < 18; i++) f.punkt(-160, -36 + i * 4.4, H, 3.4, { teil: 1, u: i / 17 }); f.umriss([[100, 34], [120, 38], [126, 54], [108, 60], [94, 48]], 26, H, 4.4, o);
    const strahl = Array.from({ length: Math.round(620 * DICHTE) }, () => ({ t: rnd() ** .72, s: z(-1, 1), w: z(0, PI2), g: z(2, 4) })), S = { x: 1560, y: 300, voll: .25, ziel: .25, s: .84 }, W = rgb('#ffd98a');
    return { S, n: f.p.length + strahl.length, schreibe(k, T, dt, setz) {
      S.voll += (S.ziel - S.voll) * Math.min(1, dt * .8); const x0 = S.x + Math.sin(T * .07) * 70, y0 = S.y + Math.sin(T * .31) * 12, w = Math.sin(T * .31 + 1) * .03, s = S.s, setz2 = (x, y) => [x0 - (x * Math.cos(w) - y * Math.sin(w)) * s, y0 + (x * Math.sin(w) + y * Math.cos(w)) * s];
      for (const p of f.p) { const [x, y] = setz2(p.x, p.teil ? 4 + (p.y - 4) * Math.cos(T * 5) : p.y); setz(k, x, y, p.gr * s, p.f[0] * p.hell, p.f[1] * p.hell, p.f[2] * p.hell, p.x); k += 8; }
      const [lx, ly] = setz2(116, 52), r = 2.52 + Math.sin(T * .13) * .16, weit = 260 + 820 * S.voll;
      for (const p of strahl) { const t = (p.t + T * .012) % 1, d = t * weit, a = r + p.s * .21, h = (1 - t) ** 1.2 * (.2 + .5 * S.voll) * (1 - Math.abs(p.s) * .55); setz(k, lx + Math.cos(a) * d, ly + Math.sin(a) * d, p.g * (1 + t * 1.4), W[0] * h, W[1] * h, W[2] * h, p.w); k += 8; } return k;
    } };
  })();
  mit.push(steigt(150, [[690, grund(690) - 70, 420, rgb('#ff9a4a'), 34], [752, grund(752) - 42, 340, rgb('#ffb866'), 26]]), steigt(70, [[330, 880, 760, rgb('#9fdcf2'), 20], [1640, 860, 640, rgb('#9fdcf2'), 18], [1000, 950, 800, rgb('#9fdcf2'), 22]]), boot);

  window.Level.tiefsee = {
    landschaft() { return []; },
    fertig() { Licht.starte(szene()); },
    beginne() { boot.S.ziel = .25; },
    takt(dt, s) { boot.S.ziel = s.phase === 'laut' || s.laut ? Math.max(.04, boot.S.ziel - dt * .35) : Math.min(1, boot.S.ziel + dt / (s.abstand > 90 ? 240 : 60)); },
    tiere: [
      { art: 'laternenfische', platz: { x: 980, y: 500, blick: -1 } },
      { art: 'qualle', nr: 0, platz: { x: 360, y: 420, blick: 1 } },
      { art: 'seepferdchen', platz: { x: 560, y: 790, blick: 1 } },
      { art: 'schildkroete', platz: { x: 960, y: 300, blick: -1 } },
      { art: 'krake', platz: { x: 1690, y: 850, blick: -1 } },
      { art: 'dumbo', platz: { x: 820, y: 660, blick: 1 } },
      { art: 'manta', platz: { x: 620, y: 260, blick: 1 } },
      { art: 'anglerfisch', platz: { x: 1330, y: 700, blick: -1 } },
      { art: 'qualle', nr: 1, platz: { x: 1800, y: 560, blick: 1 } },
      { art: 'kalmar', platz: { x: 1040, y: 840, blick: 1 } },
      { art: 'pelikanaal', platz: { x: 300, y: 690, blick: 1 } },
      { art: 'pottwal', platz: { x: 1000, y: 420, blick: 1 }, selten: true },
      { art: 'qualle', nr: 2, platz: { x: 140, y: 560, blick: 1 } },
      { art: 'qualle', nr: 3, platz: { x: 760, y: 420, blick: -1 } },
      { art: 'qualle', nr: 4, platz: { x: 1470, y: 520, blick: 1 } },
      { art: 'laternenfische', platz: { x: 1500, y: 200, blick: -1 }, klein: .8, ton: '#ff9ad5' },
      { art: 'laternenfische', platz: { x: 480, y: 600, blick: 1 }, klein: .7, ton: '#9dff9a' },
      { art: 'seepferdchen', platz: { x: 1440, y: 830, blick: -1 }, klein: .8, ton: '#ff8fb0' },
      { art: 'seepferdchen', platz: { x: 60, y: 770, blick: 1 }, klein: .66, ton: '#8fe0ff' },
      { art: 'dumbo', platz: { x: 1640, y: 660, blick: -1 }, klein: .7, ton: '#ffd08a' },
      { art: 'kalmar', platz: { x: 1180, y: 590, blick: -1 }, klein: .8, ton: '#7db4ff' },
      { art: 'manta', platz: { x: 1260, y: 170, blick: -1 }, klein: .55, ton: '#8df0e0' },
      { art: 'schildkroete', platz: { x: 700, y: 520, blick: 1 }, klein: .6, ton: '#d8ff8a' },
      { art: 'anglerfisch', platz: { x: 1120, y: 740, blick: 1 }, klein: .6, ton: '#c79aff' },
      { art: 'krake', platz: { x: 250, y: 900, blick: 1 }, klein: .62, ton: '#d07bff' },
      { art: 'kugelfisch', platz: { x: 900, y: 780, blick: 1 } },
      { art: 'kugelfisch', platz: { x: 1560, y: 420, blick: -1 }, klein: .75, ton: '#8fd8ff' },
      { art: 'garnele', platz: { x: 700, y: 890, blick: 1 } },
      { art: 'garnele', platz: { x: 1250, y: 900, blick: -1 }, klein: .8 },
      { art: 'garnele', platz: { x: 420, y: 520, blick: 1 }, klein: .7, ton: '#ffe27a' },
      { art: 'seestern', platz: { x: 1010, y: 985, blick: 1 } },
      { art: 'seestern', platz: { x: 1560, y: 975, blick: -1 }, klein: .75, ton: '#ffd25c' },
      { art: 'nautilus', platz: { x: 1290, y: 450, blick: 1 } },
      { art: 'nautilus', platz: { x: 260, y: 230, blick: 1 }, klein: .7, ton: '#9ad0ff' },
      { art: 'riemenfisch', platz: { x: 960, y: 560, blick: 1 }, selten: true, geduld: [10, 30] }
    ]
  };
})();
