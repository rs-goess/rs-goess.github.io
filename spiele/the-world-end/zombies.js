// Die Zombies. Jede Sorte hat einen eigenen Umriss, einen eigenen Gang und einen eigenen Kopf.
// Gezeichnet wird mit Füßen bei (0, 0), h = Höhe über der Straße, Blick nach rechts. 1 m = 90.
// Haut kommt aus dem Stil, Kleidung ist immer grau: Nur der Mensch ist bunt.
const KLEID = { dunkel: '#39433F', mittel: '#5C6A64', hell: '#93A096', weiss: '#C9CDB8' };
const hoch = p => p.map(([x, h]) => [x, -h]);
const ring = (x, h, rx, ry, n) => oval(x, -h, rx, ry, n);
function glied(c, punkte, von, bis, farbe, o) {               // Arm oder Bein: Linienzug mit Dicke
  const p = hoch(punkte), l = [], r = [];
  p.forEach(([x, y], i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = (von + (bis - von) * i / (p.length - 1)) / 2;
    l.push([x - (b[1] - a[1]) / n * d, y + (b[0] - a[0]) / n * d]); r.unshift([x + (b[1] - a[1]) / n * d, y - (b[0] - a[0]) / n * d]);
  });
  flaeche(c, [...l, ...r], farbe, o);
}
function hand(c, x, h, w, k = 1, o = {}) {                    // drei dicke Finger, w = Richtung
  const [H, S] = Art.zombie;
  for (const d of [-.55, 0, .55]) glied(c, [[x, h], [x + Math.cos(w + d) * 8 * k, h + Math.sin(w + d) * 8 * k]], 4.4 * k, 3 * k, H, { a: .2, rand: 1.6 });
  flaeche(c, ring(x, h, 4.4 * k, 4.2 * k, 9), H, { a: .2, rand: 0, licht: S, dichte: 3, ...o });
}
function auge(c, x, h, r, tot, dx = .3, dy = 0) {
  if (tot) { c.lineWidth = Math.max(1.8, r * .5); c.strokeStyle = TINTE; c.beginPath(); c.moveTo(x - r * .8, -h - r * .8); c.lineTo(x + r * .8, -h + r * .8); c.moveTo(x + r * .8, -h - r * .8); c.lineTo(x - r * .8, -h + r * .8); c.stroke(); return; }
  flaeche(c, ring(x, h, r, r, 14), '#FFFFFF', { rand: 1.3, a: .15 });
  c.fillStyle = TINTE; pfad(c, ring(x + r * dx, h + r * dy, Math.max(1.2, r * .36), Math.max(1.2, r * .36), 9)); c.fill();
}
function mund(c, punkte, zaehne = []) {                       // dunkles Loch mit einzelnen Zähnen: [x, h, breite, länge], Länge negativ = von unten
  c.fillStyle = TINTE; pfad(c, rauh(hoch(punkte), .25, 5)); c.fill();
  for (const [x, h, b, l] of zaehne) { c.fillStyle = '#FFFFFF'; pfad(c, hoch([[x, h], [x + b, h], [x + b * .85, h - l], [x + b * .15, h - l]])); c.fill(); }
}
const schoenheit = (c, x, h, l) => { c.fillStyle = TINTE; kerbe(c, x, -h, x + l, -h - 2, .8); for (const q of [.25, .5, .75]) kerbe(c, x + l * q, -h - 4, x + l * q + 1, -h + 3, .6); };   // genähte Narbe

const HAUT = (o = {}) => ({ a: .35, rand: 2, licht: Art.zombie[1], dichte: 3.8, dicke: 1, tiefe: .4, ...o });
const STOFF = (o = {}) => ({ a: .4, rand: 2, dichte: 4, dicke: .8, tiefe: .4, ...o });

// Köpfe: Mitte bei (0, 0). Auch einzeln, wenn sie davonrollen.
const KOPF = {
  wanker(c, tot) {           // Schlurfer: schläfrig, ein Riesenauge, zwei Zähne, drei Haare
    c.strokeStyle = TINTE; c.lineWidth = 1.8; for (const [x, u] of [[-3, -8], [0, -3], [3, 4]]) { c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + u * .3, -16, x + u, -18); c.stroke(); }
    flaeche(c, ring(-11, 0, 3.2, 4.4, 9), Art.zombie[0], HAUT({ rand: 1.6, licht: 0 }));
    flaeche(c, hoch([[-11, 3], [-8, 10], [0, 12.5], [8, 10.5], [12, 4], [11.5, -3], [12, -9], [6, -13], [-3, -12], [-9, -7]]), Art.zombie[0], HAUT({ von: 'links' }));
    auge(c, 1.5, 3, 5.4, tot, .35, -.3); auge(c, 10, 4, 3.4, tot, .3, -.3);
    if (!tot) flaeche(c, hoch([[-4.4, 4], [-3, 8], [1.5, 9], [6, 8], [7.2, 4.4]]), Art.zombie[1], { rand: 1.3, a: .2 });
    mund(c, [[0, -4], [11, -4.6], [10.6, -9.6], [6, -10.6], [2, -9]], [[2.6, -4.2, 2.6, 3], [7.4, -7.4, 2.4, 2.4]]);
  },
  huepfer(c, tot) {          // Sackhüpfer: spitzer Kopf, Schielaugen, Zunge fliegt
    flaeche(c, hoch([[-9, -3], [-8, 5], [-3, 13], [2, 16], [6, 11], [9, 4], [10, -5], [5, -10], [-4, -10]]), Art.zombie[0], HAUT({ von: 'links' }));
    auge(c, 0, 4.5, 4.4, tot, .5, .1); auge(c, 8, 4.5, 4.4, tot, -.5, .1);
    mund(c, [[-3, -1.5], [10, -1.2], [9, -6.6], [3, -8.4], [-1, -6]], [[-.6, -1.4, 2.6, 2.6], [5.6, -1.2, 2.6, 2.6]]);
  },
  brocken(c, tot) {          // Brocken: winziger Kopf, Kochtopf als Helm
    flaeche(c, hoch([[-9, 4], [9, 4], [11, -4], [7, -9.5], [-6, -9.5], [-10.5, -4]]), Art.zombie[0], HAUT({ von: 'links' }));
    auge(c, 1, .4, 2.8, tot, .3); auge(c, 7.4, .4, 2.8, tot, .3);
    mund(c, [[-1, -4.4], [10, -4.4], [9.4, -8], [0, -8]], [[.6, -8, 2.4, -3], [6.4, -8, 2.4, -3]]);
    glied(c, [[-10, 9], [-20, 12]], 4, 3.4, KLEID.dunkel, { a: .2, rand: 1.6 });
    flaeche(c, hoch([[-11, 3.5], [-11.5, 15], [11.5, 15], [11, 3.5]]), KLEID.hell, STOFF({ licht: KLEID.weiss, tiefe: .3 }));
    flaeche(c, hoch([[-13, 2.6], [13, 2.6], [13, 5.6], [-13, 5.6]]), KLEID.mittel, STOFF({ rand: 1.6 }));
  },
  werfer(c, tot) {           // Schuhwerfer: langes Kinn, Kappe falsch herum, freches Grinsen
    flaeche(c, hoch([[-9.5, 8], [8, 8], [10, 2], [12, -5], [11, -13], [4, -14.5], [-3, -9], [-9, -4]]), Art.zombie[0], HAUT({ von: 'links' }));
    auge(c, 1, 2, 3.6, tot, .4, .1); auge(c, 8.6, 2.4, 4.4, tot, .3, .1);
    if (!tot) { c.fillStyle = TINTE; kerbe(c, -3, -8, 4.5, -5, 1.6); kerbe(c, 13, -9.5, 6, -6, 1.6); }
    mund(c, [[-1, -5], [12, -4], [10, -9.5], [3, -9]], [[1.4, -5, 2.4, 2.4], [4.8, -4.8, 2.4, 2.6], [8.4, -4.4, 2.2, 2.4]]);
    flaeche(c, hoch([[-8, 5], [-22, 3], [-22, 6.6], [-9, 10]]), KLEID.dunkel, STOFF({ rand: 1.8 }));
    flaeche(c, hoch([[-11, 5], [-9.5, 13], [-3, 17], [5, 16], [9.5, 11], [10, 6]]), KLEID.mittel, STOFF({ licht: KLEID.hell, von: 'links' }));
  },
  gully(c, tot) {            // Gullytaucher: runder Kopf, Schnorchel, Deckel als Hut
    glied(c, [[-9, -6], [-14, 0], [-14, 17]], 4.6, 4.6, KLEID.dunkel, { a: .2, rand: 1.6 }); flaeche(c, hoch([[-17, 13], [-11, 13], [-11, 19], [-17, 19]]), KLEID.weiss, STOFF({ rand: 1.5 }));
    flaeche(c, ring(0, -1, 12, 11, 15), Art.zombie[0], HAUT({ von: 'links' }));
    flaeche(c, hoch([[-4, 7], [12.5, 7], [13, -2], [6, -1], [3.5, -4], [-4, -2]]), KLEID.dunkel, STOFF({ rand: 1.4 }));
    auge(c, .6, 2.4, 3.6, tot, .3); auge(c, 9, 2.6, 3.4, tot, .3);
    mund(c, [[-1, -5.4], [9, -5.4], [7, -9.4], [1, -9.4]], [[3, -9.2, 2.8, -2.6]]);
  },
  boss(c, tot) {             // Dreimeterzombie: Unterkiefer wie eine Schublade, Bürokrat mit Resthaar
    flaeche(c, ring(-30, 4, 8, 12, 12), Art.zombie[0], HAUT({ rand: 2.4 }));
    flaeche(c, hoch([[-31, 6], [-27, 24], [-14, 34], [6, 35], [22, 27], [28, 12], [28, -6], [-28, -8]]), Art.zombie[0], HAUT({ rand: 2.8, von: 'links', dichte: 5, dicke: 1.8 }));
    flaeche(c, hoch([[-29, -4], [-31, -22], [-20, -36], [8, -39], [32, -34], [39, -20], [38, -6], [26, -11], [4, -12]]), Art.zombie[0], HAUT({ rand: 2.8, von: 'links', dichte: 5, dicke: 1.8 }));
    mund(c, [[-12, -7], [28, -5], [38, -7], [30, -21], [4, -22]]);
    for (const [x, h, b, l] of [[-4, -6, 8, 9], [14, -5, 7, 7], [2, -21, 8, -11], [17, -21, 9, -13], [30, -17, 6, -10]]) flaeche(c, hoch([[x, h], [x + b, h], [x + b * .85, h - l], [x + b * .1, h - l]]), '#FFFFFF', { rand: 1.4, a: .3 });
    auge(c, -2, 13, 11.5, tot, .35, -.1); auge(c, 21, 14, 7, tot, .3, -.1);
    if (!tot) { flaeche(c, hoch([[-16, 24], [-13, 28.5], [11, 20], [11, 15]]), TINTE, { rand: 0, a: .6 }); flaeche(c, hoch([[31, 26], [31, 22], [14, 17.5], [14, 21]]), TINTE, { rand: 0, a: .6 }); }
    schoenheit(c, -24, 19, 14);
    c.strokeStyle = TINTE; c.lineWidth = 2.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-26 + i * 2, -22 - i * 2); c.quadraticCurveTo(-6 + i * 2, -46 - i, 20 + i * 2, -30 - i * 1.6); c.stroke(); }   // quer über die Glatze gekämmt
  }
};
const KOPFMASS = { wanker: [15, 1], huepfer: [16, 1], brocken: [15, 1.05], werfer: [15, 1], gully: [16, 1], boss: [42, 1] };

function kopf(c, name, x, h, drehung = 0, k = 1) { c.save(); c.translate(x, -h); c.rotate(drehung); c.scale(k, k); KOPF[name](c, false); c.restore(); }
function deckel(c, x, h, k = 1) {                             // Gullydeckel von der Seite
  flaeche(c, hoch([[x - 19 * k, h], [x + 19 * k, h], [x + 18 * k, h + 6 * k], [x - 18 * k, h + 6 * k]]), KLEID.dunkel, STOFF({ rand: 1.8, licht: KLEID.hell, dichte: 3, tiefe: .3 }));
  c.fillStyle = KLEID.hell; for (let i = -2; i < 3; i++) c.fillRect(x + i * 7 * k - 1.5, -h - 5 * k, 3, 3.4 * k);
}
function schuh(c, k = 1) {                                    // Turnschuh, Mitte bei (0, 0)
  c.save(); c.scale(k, k); flaeche(c, [[-9, -7], [-2, -7], [2, -2], [9, 0], [11, 4], [-9, 4]], KLEID.weiss, STOFF({ rand: 1.6, licht: '#FFFFFF' })); flaeche(c, [[-10, 3], [11, 3], [11, 6], [-10, 6]], KLEID.dunkel, STOFF({ rand: 1.4 }));
  c.fillStyle = TINTE; kerbe(c, -1, -4, 3, -5.5, .9); kerbe(c, 2, -2, 6, -3.5, .9); c.restore();
}

const FIGUR = {
  // Die Form vom Bogen: langer Hals, eine Schulter hoch, unten spitz auf einem kleinen Fuß. Er zieht sich mit den Armen voran.
  wanker(c, i) {
    const s = Math.sin(i * 1.571), k = Math.cos(i * 1.571), H = Art.zombie[0];
    glied(c, [[15, 60], [25 + s * 2, 50], [35 + s * 5, 53 + k * 3]], 7, 5.4, Art.zombie[1], HAUT({ licht: 0 })); hand(c, 36 + s * 5, 53 + k * 3, -.7);
    const f = 3 + s * 3;     // Hasenpantoffel
    for (const d of [0, 5]) flaeche(c, hoch([[f + 3 + d, 7], [f - 1 + d, 17 + k], [f + 3 + d, 18 + k], [f + 7 + d, 8]]), KLEID.weiss, STOFF({ rand: 1.5 }));
    flaeche(c, hoch([[f - 9, 0], [f - 9, 6], [f - 2, 9], [f + 8, 9], [f + 14, 5], [f + 13, 0]]), KLEID.weiss, STOFF({ rand: 1.8 })); c.fillStyle = TINTE; pfad(c, ring(f + 9, 5.6, 1.3, 1.5, 7)); c.fill();
    c.save(); c.rotate(s * .05);
    flaeche(c, hoch([[-9, 34], [15, 34], [9 + s, 8], [-2 + s, 8]]), KLEID.dunkel, STOFF({ licht: KLEID.mittel, dichte: 5 }));
    glied(c, [[-1, 58], [1, 74]], 10, 9, H, HAUT());
    flaeche(c, hoch([[-17, 56], [-9, 62], [4, 61], [13, 69], [21, 67], [23, 50], [18, 31], [14, 36], [9, 29], [4, 35], [-1, 28], [-6, 34], [-11, 30], [-16, 44]]), KLEID.hell, STOFF({ licht: KLEID.weiss, dichte: 5 }));
    flaeche(c, hoch([[1, 60], [6, 61], [8, 44], [4, 38], [1, 44]]), KLEID.dunkel, STOFF({ rand: 1.2 }));
    flaeche(c, hoch([[-10, 46], [-4, 48], [-5, 40], [-11, 40]]), H, HAUT({ rand: 1.3 }));
    kopf(c, 'wanker', 2, 83, s * .12); c.restore();
    glied(c, [[-13, 56], [-6 - s * 2, 41], [8 - s * 7, 37 - k * 3]], 8, 6, H, HAUT()); hand(c, 10 - s * 7, 37 - k * 3, -.9);
  },
  huepfer(c, i) {            // 0 im Flug abwärts, 1 gestaucht, 2 gestreckt
    const st = [0, -9, 7][i], H = Art.zombie[0], b = [0, 4, -2][i];
    const zunge = [[[4, -4], [16, 2], [23, 11]], [[4, -4], [13, -8], [17, -17]], [[4, -4], [9, -14], [5, -25]]][i];
    c.save(); c.translate(2, -(62 + st)); KOPF.huepfer(c, false); glied(c, zunge.map(([x, h]) => [x, h]), 5.5, 6.5, '#C8573F', { rand: 1.5, a: .2 }); c.restore();
    flaeche(c, hoch([[-17 - b, 1], [-20 - b, 5], [-15 - b, 22], [-14, 46 + st], [-9, 50 + st], [1, 47 + st], [11, 51 + st], [16, 46 + st], [16 + b, 22], [21 + b, 6], [18 + b, 1], [6, 3], [-6, 0]]), KLEID.hell, STOFF({ licht: KLEID.weiss, dichte: 5, tiefe: .5, dicke: 1.2 }));
    c.strokeStyle = TINTE; c.lineWidth = 1.3; for (const x of [-7, 3, 11]) { c.beginPath(); c.moveTo(x, -(44 + st)); c.quadraticCurveTo(x + 2, -28, x + (x > 0 ? 3 : -3), -8); c.stroke(); }
    flaeche(c, hoch([[-6, 17], [6, 19], [7, 30], [-5, 28]]), KLEID.mittel, STOFF({ rand: 1.2 })); c.fillStyle = TINTE; for (const q of [0, 4, 8]) { kerbe(c, -8, -19 - q, -4, -19 - q, .7); kerbe(c, 5, -20 - q, 9, -20 - q, .7); }
    for (const x of [-10, 13]) { flaeche(c, ring(x, 48 + st, 5.4, 4.8, 10), H, HAUT({ rand: 1.8, licht: 0 })); c.strokeStyle = TINTE; c.lineWidth = 1; for (const q of [-1.6, 1.6]) { c.beginPath(); c.moveTo(x + q, -(47 + st)); c.lineTo(x + q, -(44 + st)); c.stroke(); } }
  },
  brocken(c, i) {            // Riesenbauch auf Stummelbeinen, i = 4: rutscht auf dem Bauch
    const H = Art.zombie[0];
    if (i === 4) {
      glied(c, [[-30, 20], [-50, 24]], 13, 10, KLEID.dunkel, STOFF()); flaeche(c, ring(-51, 26, 6, 9, 10), KLEID.mittel, STOFF());
      flaeche(c, hoch([[-38, 6], [-36, 28], [-16, 40], [10, 38], [30, 26], [34, 8], [22, 1], [-26, 1]]), H, HAUT({ dichte: 5, dicke: 1.4 }));
      flaeche(c, hoch([[-22, 38], [-6, 41], [12, 38], [31, 26], [33, 14], [6, 18], [-14, 22]]), KLEID.mittel, STOFF({ licht: KLEID.hell }));
      kopf(c, 'brocken', 38, 27, .1); glied(c, [[20, 26], [36, 14], [50, 16]], 11, 8, H, HAUT()); hand(c, 50, 16, .1, 1.1); return;
    }
    const s = Math.sin(i * 1.571), k = Math.cos(i * 1.571);
    for (const r of [-1, 1]) { const f = r * 11 + s * r * 5, hh = Math.max(0, k * r) * 5; glied(c, [[r * 11, 24], [f, 6 + hh]], 15, 12, KLEID.dunkel, STOFF()); flaeche(c, hoch([[f - 9, hh], [f - 8, 8 + hh], [f + 5, 8 + hh], [f + 13, 3 + hh], [f + 13, hh]]), KLEID.mittel, STOFF({ rand: 1.8 })); }
    glied(c, [[20, 58], [37 + s * 2, 46], [41 + s * 3, 30]], 12, 9, Art.zombie[1], HAUT({ licht: 0 })); hand(c, 42 + s * 3, 29, -1.4, 1.15);
    flaeche(c, ring(1, 38 + Math.abs(s) * 1.5, 34, 24, 22), H, HAUT({ dichte: 5, dicke: 1.7 }));
    c.fillStyle = TINTE; pfad(c, ring(14, 27, 2.2, 2.6, 8)); c.fill(); schoenheit(c, -14, 26, 15);
    flaeche(c, hoch([[-28, 52], [-20, 66], [-8, 71], [12, 71], [24, 64], [33, 48], [34, 40], [20, 36], [2, 38], [-16, 36], [-32, 40]]), KLEID.mittel, STOFF({ licht: KLEID.hell, dichte: 5, tiefe: .45 }));
    kopf(c, 'brocken', 6, 79, s * .08);
    glied(c, [[-22, 60], [-36 - s * 2, 45], [-30 - s * 4, 28]], 14, 10, H, HAUT()); hand(c, -30 - s * 4, 27, -1.2, 1.2);
  },
  werfer(c, i) {             // dürr, lange Beine, Schuhbeutel. 4 = holt aus, 5 = wirft
    const H = Art.zombie[0], s = i > 3 ? .6 : Math.sin(i * 1.571), k = i > 3 ? 0 : Math.cos(i * 1.571), wurf = i > 3;
    for (const r of [-1, 1]) {
      const f = r * s * 13 + 1, hh = wurf ? 0 : Math.max(0, k * r) * 7, socke = r < 0;
      glied(c, [[r * 3, 38], [(r * 3 + f) / 2 + 5, 21 + hh], [f, 5 + hh]], 9, 6, KLEID.dunkel, STOFF({ licht: r > 0 ? KLEID.mittel : 0 }));
      if (socke) flaeche(c, hoch([[f - 4, hh], [f - 4, 7 + hh], [f + 4, 7 + hh], [f + 11, 3 + hh], [f + 11, hh]]), H, HAUT({ rand: 1.7, licht: 0 })); else { c.save(); c.translate(f + 3, -4 - hh); schuh(c, .9); c.restore(); }
    }
    flaeche(c, hoch([[-14, 54], [-30, 50], [-34, 36], [-28, 25], [-16, 26], [-11, 38]]), KLEID.weiss, STOFF({ licht: '#FFFFFF', dichte: 5 }));   // Beutel
    c.save(); c.translate(-26, -53); c.rotate(-1.1); schuh(c, .7); c.restore();
    if (!wurf) { glied(c, [[8, 60], [18, 48], [28, 55 + s * 2]], 7, 5.6, Art.zombie[1], HAUT({ licht: 0 })); c.save(); c.translate(30, -60 - s * 2); c.rotate(-.5); schuh(c, .85); c.restore(); }
    const n = i === 4 ? -.14 : i === 5 ? .2 : .06; c.save(); c.translate(0, -38); c.rotate(n); c.translate(0, 38);
    glied(c, [[0, 62], [2, 73]], 8, 8, H, HAUT());
    flaeche(c, hoch([[-10, 63], [0, 66], [10, 63], [12, 48], [9, 34], [-9, 34], [-12, 48]]), KLEID.mittel, STOFF({ licht: KLEID.hell }));
    c.fillStyle = KLEID.weiss; for (const h of [55, 47, 40]) kerbe(c, -11, -h, 11, -h - 1, 1.6);
    kopf(c, 'werfer', 4, 81, 0);
    glied(c, [[-9, 62], [6, 36]], 3, 3, KLEID.dunkel, { rand: 1, a: .2 });
    if (i === 4) { glied(c, [[-7, 59], [-22, 68], [-28, 84]], 8, 6, H, HAUT()); hand(c, -29, 85, 1.9); c.save(); c.translate(-32, -93); c.rotate(-.7); schuh(c, 1); c.restore(); glied(c, [[8, 58], [20, 62], [31, 66]], 7, 5.4, H, HAUT()); hand(c, 32, 66, .2); }
    else if (i === 5) { glied(c, [[-5, 60], [16, 63], [32, 54]], 8, 6, H, HAUT()); hand(c, 33, 53, -.5); }
    else { glied(c, [[-8, 59], [-13 - s * 4, 46], [-3 - s * 8, 38]], 7.4, 5.6, H, HAUT()); hand(c, -2 - s * 8, 37, -.8); }
    c.restore();
  },
  gully(c, i, mitDeckel = i < 4) {     // 4 bis 7 ohne Deckel, tropfnass, Schwimmring mit Entenkopf, Taucherbrille
    const s = Math.sin(i * 1.571), k = Math.cos(i * 1.571), H = Art.zombie[0];
    for (const r of [-1, 1]) { const f = r * 7 + s * r * 6, hh = Math.max(0, k * r) * 6; glied(c, [[r * 6, 30], [f, 5 + hh]], 9, 7, H, HAUT({ licht: r > 0 ? Art.zombie[1] : 0 })); flaeche(c, hoch([[f - 5, hh], [f - 4, 6 + hh], [f + 4, 6 + hh], [f + 18, 1.5 + hh], [f + 18, hh]]), KLEID.dunkel, STOFF({ rand: 1.6, licht: KLEID.hell, dichte: 3 })); }   // Schwimmflossen
    glied(c, [[10, 54], [22, 57 + s * 3], [30, 66 + s * 4]], 7.6, 5.6, Art.zombie[1], HAUT({ licht: 0 })); hand(c, 31, 67 + s * 4, .8);
    flaeche(c, hoch([[-11, 58], [11, 58], [14, 40], [12, 26], [-12, 26], [-14, 42]]), H, HAUT({ dichte: 5 }));
    flaeche(c, hoch([[-13, 34], [13, 34], [12, 24], [4, 26], [-4, 26], [-12, 24]]), KLEID.dunkel, STOFF({ rand: 1.6 })); c.fillStyle = KLEID.weiss; for (const x of [-7, 1, 8]) { pfad(c, ring(x, 30, 1.7, 1.7, 7)); c.fill(); }
    glied(c, [[20, 42], [26, 52], [27, 57]], 11, 10, KLEID.weiss, STOFF({ rand: 1.8 }));
    flaeche(c, ring(0, 41, 25, 8.6, 20), KLEID.weiss, STOFF({ licht: '#FFFFFF', dichte: 4 }));
    flaeche(c, ring(27, 58, 7, 6.4, 12), KLEID.weiss, STOFF({ rand: 1.8 })); flaeche(c, hoch([[32, 60], [41, 57], [32, 54.5]]), KLEID.mittel, STOFF({ rand: 1.4 })); c.fillStyle = TINTE; pfad(c, ring(28.6, 59.6, 1.4, 1.6, 7)); c.fill();
    kopf(c, 'gully', 2, 69, s * .06);
    glied(c, [[-10, 55], [-22, 60 - s * 3], [-28, 71 - s * 4]], 8, 6, H, HAUT()); hand(c, -29, 72 - s * 4, 2.2);
    if (mitDeckel) deckel(c, 1 + s, 79 + Math.abs(s) * 2, .95);
  },
  // 3 m hoch. 0 bis 3 geht, 4 holt aus, 5 hat zugeschlagen, 6 springt
  boss(c, i) {
    const H = Art.zombie[0], geht = i < 4, s = geht ? Math.sin(i * 1.571) : 0, k = geht ? Math.cos(i * 1.571) : 0, tief = [0, 0, 0, 0, 6, 26, 0][i], D = { rand: 2.8, dichte: 7, dicke: 2 };
    const schild = (x, h, w) => { c.save(); c.translate(x, -h); c.rotate(w); flaeche(c, kasten(-4, -150, 8, 190), KLEID.hell, STOFF({ rand: 2.4, licht: KLEID.weiss, dichte: 6, tiefe: .4 })); flaeche(c, kasten(6, -96, 34, 40), KLEID.weiss, STOFF({ rand: 2.2 })); c.fillStyle = KLEID.mittel; for (let q = 0; q < 5; q++) c.fillRect(11, -90 + q * 7, 24 - q % 2 * 8, 2.6); flaeche(c, oval(0, -152, 33, 33, 26), KLEID.weiss, STOFF({ rand: 3, licht: '#FFFFFF' })); c.lineWidth = 4; c.strokeStyle = KLEID.dunkel; pfad(c, oval(0, -152, 26, 26, 26)); c.stroke(); c.fillStyle = TINTE; c.fillRect(-13, -167, 7, 30); c.fillRect(6, -167, 7, 30); c.fillRect(-8, -156, 16, 7); flaeche(c, oval(0, 42, 15, 9, 12), KLEID.mittel, STOFF({ rand: 2.4 })); c.restore(); };
    for (const r of [-1, 1]) {
      const f = i === 6 ? r * 20 - 14 : r * 26 + s * r * 15, hh = i === 6 ? 26 : Math.max(0, k * r) * 13, knie = i === 6 ? 24 : 6;
      glied(c, [[r * 20, 100 - tief], [(r * 20 + f) / 2 + knie, 52 + hh * .6 - tief * .4], [f, 13 + hh]], 40, 29, KLEID.dunkel, STOFF({ ...D, licht: KLEID.mittel }));
      flaeche(c, hoch([[f - 18, hh], [f - 18, 16 + hh], [f + 8, 19 + hh], [f + 33, 9 + hh], [f + 33, hh]]), r > 0 ? H : KLEID.mittel, r > 0 ? HAUT({ rand: 2.8 }) : STOFF(D));
      if (r > 0) { c.fillStyle = TINTE; for (const q of [20, 26]) kerbe(c, f + q, -7 - hh, f + q + 2, -1 - hh, 1); }
    }
    c.save(); c.translate(0, tief); const neig = [0, 0, 0, 0, -.12, .3, .12][i] + s * .02; c.translate(0, -96); c.rotate(neig); c.translate(0, 96);
    // hinterer Arm hängt bis zum Knie
    glied(c, [[52, 186], [80 + s * 5, 140], [84 + s * 9, 96]], 38, 28, KLEID.dunkel, STOFF({ ...D, licht: KLEID.mittel })); glied(c, [[84 + s * 9, 98], [86 + s * 10, 80]], 24, 22, Art.zombie[1], HAUT({ licht: 0, rand: 2.6 })); hand(c, 87 + s * 10, 72, -1.5, 2.6);
    flaeche(c, hoch([[-46, 92], [-60, 140], [-70, 184], [-50, 212], [-10, 218], [40, 212], [66, 192], [62, 140], [48, 92]]), KLEID.mittel, STOFF({ ...D, licht: KLEID.hell, tiefe: .3 }));
    flaeche(c, hoch([[0, 212], [44, 206], [52, 160], [40, 104], [20, 96], [6, 150]]), KLEID.weiss, STOFF({ rand: 2.2, licht: '#FFFFFF', dichte: 8 }));
    flaeche(c, hoch([[24, 204], [38, 203], [48, 142], [38, 124], [26, 142]]), KLEID.dunkel, STOFF({ rand: 2 })); flaeche(c, hoch([[4, 126], [15, 128], [20, 108], [9, 104]]), H, HAUT({ rand: 1.8 }));
    c.fillStyle = TINTE; for (const h of [150, 122]) { pfad(c, ring(-2, h, 3.4, 3.4, 9)); c.fill(); } kerbe(c, -50, -118, -30, -122, 1.6);
    kopf(c, 'boss', 30, 221, i === 5 ? .1 : -.04);
    const A = i === 4 ? [[-56, 194], [-84, 226], [-66, 262]] : i === 5 ? [[-50, 190], [2, 160], [54, 126]] : [[-58, 192], [-92, 150], [-78 - s * 6, 108]];
    const [hx, hh] = A[2]; schild(hx, hh, i === 4 ? -.75 : i === 5 ? 1.42 : -.32 + s * .04);
    flaeche(c, ring(A[0][0], A[0][1] - 4, 25, 25, 16), KLEID.mittel, STOFF(D)); glied(c, A, 42, 30, KLEID.mittel, STOFF({ ...D, licht: KLEID.hell })); flaeche(c, ring(A[0][0] + 2, A[0][1] - 4, 21, 21, 16), KLEID.mittel, STOFF({ rand: 0 })); flaeche(c, ring(hx, hh, 19, 17, 14), H, HAUT({ rand: 2.8, dichte: 5 }));
    c.strokeStyle = TINTE; c.lineWidth = 2; for (const q of [-6, 0, 6]) { c.beginPath(); c.moveTo(hx + 4, -hh + q); c.lineTo(hx + 16, -hh + q); c.stroke(); }
    c.restore();
  }
};
const BILDER = { wanker: 4, huepfer: 3, brocken: 5, werfer: 6, gully: 8, boss: 7 };
// Hutmitte über der Sprite-Mitte (h über der Straße minus 45) für die Partyhüte
const HUTPLATZ = { wanker: [2, 40], huepfer: [2, 21], brocken: [6, 49], werfer: [4, 42], gully: [2, 40], boss: [30, 128] };

function zombies(s, arten = BILDER) {
  for (const name of Object.keys(BILDER)) for (let i = 0; i < BILDER[name]; i++) {
    const boss = name === 'boss';
    bild(s, name + i, boss ? 560 : 130, boss ? 400 : 124, c => { wuerfel.sow([name]); c.translate(boss ? 270 : 65, boss ? 390 : 114); FIGUR[name](c, i); });
  }
  for (const n of Object.keys(KOPF)) bild(s, 'kopf_' + n, n === 'boss' ? 110 : 52, n === 'boss' ? 110 : 52, c => { wuerfel.sow([n]); const m = n === 'boss' ? 55 : 26; c.translate(m, m); KOPF[n](c, true); });
  bild(s, 'schuh', 30, 24, c => { c.translate(14, 12); schuh(c); });
  bild(s, 'deckel', 44, 12, c => { c.translate(22, 10); deckel(c, 0, 1); });
}
