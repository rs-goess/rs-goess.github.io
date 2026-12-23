// Aussehen aller Dinge. Nullpunkt ist der Boden unter dem Ding. Blau = benutzbar, grau = erledigt.
function zeichneForm(g, art, x, y, r) {
  if (art === 'dreieck') g.strokeTriangle(x, y - r, x + r, y + r * .8, x - r, y + r * .8);
  if (art === 'kreis') g.strokeCircle(x, y, r * .95);
  if (art === 'quadrat') g.strokeRect(x - r * .85, y - r * .85, r * 1.7, r * 1.7);
  if (art === 'kreuz') g.lineBetween(x - r, y, x + r, y).lineBetween(x, y - r, x, y + r);
  if (art === 'stern') g.zuMachen(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r * 1.1; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
  if (art === 'mond') g.zuMachen([...g.oval(x, y, r * 2, r * 2, .7, 5.6), ...g.oval(x + r * .55, y, r * 1.5, r * 1.6, 5.2, 1.05)]);
  if (art === 'blitz') g.zuMachen([[x + r * .3, y - r], [x - r * .7, y + r * .15], [x - r * .05, y + r * .15], [x - r * .3, y + r], [x + r * .7, y - r * .2], [x + r * .05, y - r * .2]]);
  if (art === 'herz') g.zuMachen([[x, y + r], [x - r * .9, y], [x - r, y - r * .5], [x - r * .55, y - r * .85], [x, y - r * .4], [x + r * .55, y - r * .85], [x + r, y - r * .5], [x + r * .9, y]]);
}
const hausForm = (x, y, b, h) => [[x - b / 2, y], [x - b / 2, y - h + b * .45], [x, y - h], [x + b / 2, y - h + b * .45], [x + b / 2, y]];
const zustand = d => [d.frage?.() != null, d.an?.(), d.tot?.(), d.leer, d.offen instanceof Function ? d.offen() : d.offen, d.sichtbar?.(), d.fest?.(), d.loch?.()].join();

const DINGE = {
  versteck(g, d) {
    const l = -d.b / 2, o = -d.h, n = Math.max(2, Math.round(d.h / 28)), rund = ['Fass', 'Korb', 'Mülltonne', 'Papierkorb', 'Eimer', 'Vase', 'Bottich', 'Kessel'].includes(d.name);
    if (d.voll && !d.offen) g.fillStyle(STIL.marker).viel([[-l - 6, o + 6], [-l + 13, o - 7], [-l + 15, o + 6], [-l + 2, o + 16]]).lineBetween(-l + 4, o + 3, -l + 11, o);      // ein Zipfel schaut heraus
    g.fillStyle(d.leer || d.offen ? 0xe4dfd0 : 0xd9b98a);
    if (rund) g.viel([[l, o], [-l, o], [-l - 5, 0], [l + 5, 0]]); else g.kasten(l, o, d.b, d.h);
    for (let i = 0; i < n; i++) { const y = o + (i + .5) * d.h / n; if (i) g.lineBetween(l + (rund ? 3 : 0), o + i * d.h / n, -l - (rund ? 3 : 0), o + i * d.h / n); if (!rund) g.lineBetween(-6, y, 6, y); }
    if (d.name === 'Blumenkasten') for (const x of [-26, -8, 10, 28]) g.lineBetween(x, o, x, o - 14).fillStyle(0xc98f7f).fillCircle(x, o - 18, 6).strokeCircle(x, o - 18, 6);
    if (d.leer) g.lineStyle(3, STIL.blass).lineBetween(l - 5, o - 5, -l + 5, 2).lineBetween(l - 5, 2, -l + 5, o - 5);
  },
  lampe(g, d) {
    if (d.an()) g.fillStyle(STIL.marker, .4).viel([[0, -152], [72, -196], [72, -112]], false).fillStyle(STIL.marker).fillCircle(8, -136, 9);
    g.fillStyle(0xc98f7f).viel([[-20, -130], [20, -130], [10, -160], [-10, -160]]).lineBetween(0, 0, 0, -130).lineBetween(-17, -1, 17, -1);
  },
  bild(g, d) {
    const da = d.sichtbar();
    g.lineStyle(2.5, da ? STIL.kuli : STIL.blass).fillStyle(da ? 0xfffdf6 : 0xb5b0a4).kasten(-62, -188, 124, 66);
    if (da) { g.lineStyle(1.8, STIL.blei); d.formen.forEach((f, z) => { for (let i = 0; i < d.zahl[f]; i++) zeichneForm(g, FORMEN[f], -45 + i * 18, -169 + z * 29, 7); }); }
  },
  hebel(g, d) {
    const an = d.an(), f = d.tot?.() ? STIL.blass : an ? STIL.blei : STIL.kuli;
    g.lineStyle(2.5, f).fillStyle(an ? 0xe4dfd0 : 0xb7c0cf).kasten(-15, -62, 30, 40).lineBetween(-3, -22, -3, 0).lineBetween(3, -22, 3, 0);
    g.lineStyle(5, f).lineBetween(0, -42, an ? 15 : -15, -74).fillStyle(f).fillCircle(an ? 15 : -15, -75, 5);
    if (d.form) { g.lineStyle(2.5, STIL.blei); zeichneForm(g, d.form, 0, -128, 11); }
  },
  rad(g) { g.fillStyle(0xb7c0cf).fillCircle(0, -52, 17).strokeCircle(0, -52, 17).lineBetween(-12, -64, 12, -40).lineBetween(12, -64, -12, -40).strokeCircle(0, -52, 4).lineBetween(-3, -35, -3, 0).lineBetween(3, -35, 3, 0); },
  spind(g, d) {
    g.fillStyle(0xa9b7a0).kasten(-26, -118, 52, 118).strokeCircle(14, -58, 4); for (let i = 0; i < 3; i++) g.lineBetween(-12, -104 + i * 8, 12, -104 + i * 8);
    if (d.offen()) g.fillStyle(0x6f7a6a).kasten(-20, -112, 40, 106).fillStyle(0xfffdf6).kasten(-10, -80, 20, 26).fillStyle(0xa9b7a0).viel([[-26, -118], [-44, -106], [-44, -8], [-26, 0]]);
  },
  platte(g, d) { const h = d.an() ? 4 : 9; g.lineStyle(3, d.an() ? STIL.blei : STIL.kuli).fillStyle(d.an() ? STIL.marker : 0xb7c0cf).kasten(-36, -h, 72, h); },
  kiste(g, d) { g.lineStyle(3, d.fest() ? STIL.blass : STIL.kuli).fillStyle(0xcfa873).kasten(-28, -58, 56, 54).lineBetween(-28, -58, 28, -4).lineBetween(28, -58, -28, -4).strokeRect(-21, -51, 42, 40); },
  tafel(g, d) { g.fillStyle(0xb7c0cf).kasten(-40, -102, 80, 52); for (let i = 0; i < 4; i++) g.fillStyle(d.an() || i % 2 ? STIL.marker : 0x8f8f8c).fillCircle(-28 + i * 18.6, -76, 7).strokeCircle(-28 + i * 18.6, -76, 7); g.lineBetween(-4, -50, -4, 0).lineBetween(4, -50, 4, 0); },
  feld(g, d) { g.lineStyle(2.5, d.tot() ? STIL.blass : d.an() ? STIL.blei : STIL.kuli).fillStyle(0xb7c0cf).kasten(-34, -108, 68, 68); for (let i = 0; i < 9; i++) g.fillStyle(!d.tot() && (d.an() || i % 4) ? STIL.marker : 0x8f8f8c).fillCircle(-20 + i % 3 * 20, -94 + Math.floor(i / 3) * 20, 7).strokeCircle(-20 + i % 3 * 20, -94 + Math.floor(i / 3) * 20, 7); g.lineBetween(-4, -40, -4, 0).lineBetween(4, -40, 4, 0); },
  strom(g, d) { g.fillStyle(0xa9b7a0).kasten(-30, -106, 60, 74).lineBetween(-4, -32, -4, 0).lineBetween(4, -32, 4, 0).fillStyle(STIL.marker).viel([[4, -98], [-12, -68], [-1, -68], [-6, -44], [13, -76], [2, -76]]); if (d.an()) g.lineStyle(2.5, STIL.blei).lineBetween(16, -46, 21, -40).lineBetween(21, -40, 28, -52); },
  haus(g, d) {
    const da = d.sichtbar();
    g.lineStyle(2.5, STIL.blei).fillStyle(0xd9c3a5).viel(hausForm(0, 0, 56, d.h)).fillStyle(0x9a7d5c).kasten(-9, -26, 18, 26);
    g.lineStyle(2.5, da ? STIL.kuli : STIL.blass).fillStyle(da ? 0xfffdf6 : 0x8f8f8c).kasten(-13, -54 - (d.h > 90 ? 12 : 0), 26, 24);
    if (da) g.schrift(d.nr, 0, -41 - (d.h > 90 ? 12 : 0), 22);
  },
  karte(g) { g.fillStyle(0xe6d29a).viel([[-24, -98], [22, -94], [26, -52], [-20, -56]]).lineStyle(2, STIL.rot).lineBetween(4, -82, 14, -70).lineBetween(14, -82, 4, -70).lineStyle(2, STIL.kuli).lineBetween(-14, -64, -8, -72).lineBetween(-4, -74, 0, -78).lineBetween(-3, -52, -3, 0).lineBetween(3, -52, 3, 0); },
  huegel(g, d) {
    if (d.loch()) return g.fillStyle(0x8a6f58).fillEllipse(0, -5, 56, 12).strokeEllipse(0, -5, 56, 12);
    g.fillStyle(0xddbb74).viel([[-34, 0], [-20, -20], [-4, -29], [12, -25], [26, -12], [34, 0]]);
    if (d.muschel) g.fillStyle(0xe8b3a0).viel([[-10, -28], [-12, -42], [0, -50], [12, -42], [10, -28]]).lineBetween(0, -28, 0, -50).lineBetween(-3, -28, -8, -45).lineBetween(3, -28, 8, -45);
  },
  trommeln(g) { for (const [x, h] of [[-42, 30], [-14, 42], [14, 36], [42, 48]]) g.fillStyle(0xb9785a).viel([[x - 12, -h], [x + 12, -h], [x + 9, 0], [x - 9, 0]]).fillStyle(0xf1ead8).fillEllipse(x, -h, 25, 9).strokeEllipse(x, -h, 25, 9).lineBetween(x - 11, -h + 6, x + 4, -4).lineBetween(x + 11, -h + 6, x - 4, -4); },
  waage(g, d) { const k = d.an() ? 0 : -9; g.lineStyle(3, d.an() ? STIL.blei : STIL.kuli).lineBetween(0, 0, 0, -104).lineBetween(-20, 0, 20, 0).lineBetween(-44, -100 - k, 44, -100 + k).fillStyle(STIL.marker); for (const [x, y] of [[-44, -100 - k], [44, -100 + k]]) g.lineStyle(2, STIL.kuli).lineBetween(x, y, x - 16, y + 38).lineBetween(x, y, x + 16, y + 38).fillStyle(0xd9b45f).viel([[x - 20, y + 38], [x + 20, y + 38], [x + 11, y + 48], [x - 11, y + 48]]); },
  staffelei(g, d) { g.lineBetween(-22, 0, -4, -150).lineBetween(22, 0, 4, -150).lineBetween(0, -40, 0, -6).fillStyle(0xfffdf6).kasten(-38, -138, 76, 84).lineStyle(2, d.an() ? STIL.blei : STIL.blass).strokeRect(-18, -92, 36, 28).lineBetween(-18, -92, 0, -114); if (d.an()) g.lineBetween(18, -92, 0, -114).fillStyle(STIL.marker).fillRect(-6, -84, 12, 14).strokeRect(-6, -84, 12, 14); },
  tuer(g, d, schloss) {
    const offen = d.offen();
    g.lineStyle(3, STIL.kuli).fillStyle(offen ? 0xffffff : 0xb98f63).kasten(-32, -128, 64, 128);
    if (offen) g.fillStyle(0x9a7d5c).viel([[-32, -128], [-46, -116], [-46, 6], [-32, 0]]).fillStyle(STIL.marker).viel([[-14, -84], [-14, -44], [18, -64]], false);
    else { g.lineStyle(2, STIL.blei).strokeRect(-23, -118, 46, schloss ? 34 : 44).strokeRect(-23, -48, 46, 40).fillStyle(STIL.marker).fillCircle(22, -60, 4).strokeCircle(22, -60, 4); if (schloss) for (let i = 0; i < 4; i++) g.lineStyle(2, STIL.kuli).fillStyle(0xfffdf6).kasten(-22 + i * 11.3, -80, 10, 16); }
  },
  schlosstuer(g, d) { DINGE.tuer(g, d, true); },
  floss(g, d) {
    g.lineStyle(3, STIL.kuli).fillStyle(0xb98f63); for (let i = 0; i < 4; i++) g.kasten(-48, -8 - i * 6, 96, 7);
    g.fillStyle(0x9a7d5c).kasten(-3, -142, 6, 112).fillStyle(0xf1ead8).viel([[4, -138], [44, -60], [4, -52]]);
    if (d.offen()) g.fillStyle(STIL.marker).viel([[12, -104], [12, -72], [32, -78]], false); else g.lineStyle(2.5, 0x9a7d5c).lineBetween(-48, -20, -66, -60).lineBetween(-66, -60, -66, -204);
  },
  riss(g, d) {
    const p = [[-26, 0], [-18, -26], [-30, -48], [-14, -74], [-24, -98], [-4, -126], [14, -100], [6, -80], [26, -52], [16, -30], [30, 0]];
    if (d.offen()) { g.fillStyle(0x8d7b63).viel(p).fillStyle(STIL.marker).viel([[-8, -70], [-8, -36], [16, -53]], false); g.lineStyle(4, 0xffffff).zug(p); g.lineStyle(2, STIL.kuli).zug(p.map(([x, y]) => [x * 1.15, y * 1.03])); }
    else g.lineStyle(2.5, STIL.kuli).zug([[4, -128], [-6, -104], [8, -84], [-4, -58], [8, -34], [-2, 0]]);
  },
  // --- Level 6 bis 15 ---
  klecks(g, i) { const p = i ? 4 : 0; g.lineStyle(2.5, STIL.blei).fillStyle(0x35406e).viel([[-30 - p, 0], [-26, -16], [-15, -30 + p], [0, -36 + p], [16, -29 + p], [27, -14], [31 + p, 0]]); for (const x of [-4, 12]) g.fillStyle(0xffffff).fillEllipse(x, -20 + p, 10, 12).strokeEllipse(x, -20 + p, 10, 12).fillStyle(STIL.blei).fillCircle(x + 2, -19 + p, 2); g.lineBetween(-10, -29 + p, 0, -26 + p).lineBetween(18, -29 + p, 8, -26 + p); },
  karren(g, d) { const b = d.b / 2; g.lineStyle(3, STIL.kuli).fillStyle(0xb98f63).kasten(-b, 0, d.b, 9); for (const x of [-b + 16, b - 16]) g.fillStyle(0x5a5a5e).fillCircle(x, 16, 7).strokeCircle(x, 16, 7); },
  dampf(g) { g.lineStyle(2.5, STIL.blass).fillStyle(0xdfe6e4); for (let i = 0; i < 7; i++) g.viel(g.oval((i % 2 ? 5 : -5), 188 - i * 28, 24 + (i % 3) * 4, 32)); g.fillStyle(0x8f8f8c).kasten(-13, 194, 26, 9); },
  hammer(g) { g.lineStyle(3, STIL.blei).fillStyle(0xb7c0cf).kasten(-5, 0, 10, 150).fillStyle(0x8f8f8c).kasten(-17, 148, 34, 52).lineStyle(2, STIL.marker).lineBetween(-15, 172, 15, 160).lineBetween(-15, 186, 15, 174); },
  laser(g) { g.lineStyle(3, STIL.rot); for (const x of [-9, 0, 9]) g.lineBetween(x, 6, x, 198); g.lineStyle(2.5, STIL.blei).fillStyle(0x8f8f8c).kasten(-16, 0, 32, 9).kasten(-16, 194, 32, 9); },
  fang(g, d) {
    const y = -d.hoehe; g.lineStyle(2.5, STIL.kuli);
    if (d.was === 'feder') return verschoben(g, 0, y + 16, () => maleFeder(g, 1.1));
    if (d.was === 'zahnrad') return maleZahnrad(g, 0, y, 14, 0xd9b45f);
    if (d.was === 'schnipsel') return void g.fillStyle(0xe6d29a).viel([[-15, y - 9], [12, y - 11], [16, y + 7], [2, y + 4], [-4, y + 11], [-14, y + 7]]).lineBetween(-8, y - 3, 6, y - 4).lineBetween(-7, y + 3, 1, y + 2);
    if (d.was === 'luft') return void g.fillStyle(0x9fd0dc).viel(g.rund(-9, y - 15, 18, 32)).fillStyle(0x8f8f8c).kasten(-4, y - 21, 8, 6);
    if (d.was === 'foto') return void g.fillStyle(0xfffdf6).kasten(-14, y - 14, 28, 28).strokeCircle(0, y - 3, 6).lineBetween(-7, y + 9, 7, y + 9);
  },
  zusatz(g, d) {
    const f = d.k, an = d.an(); if (!an) g.lineStyle(2.5, STIL.kuli);
    if (f === 'tempo') g.fillStyle(0xb7c0cf).kasten(-14, -34, 28, 34).fillStyle(an ? STIL.marker : STIL.rot).fillCircle(0, -40, 10).strokeCircle(0, -40, 10);
    if (f === 'kraft') g.fillStyle(0x9a7d5c).kasten(-24, -46, 48, 46).lineBetween(-24, -30, 24, -30).lineStyle(4, STIL.blei).lineBetween(-28, -40, 28, -14);
    if (f === 'nase') { g.lineStyle(2.5, STIL.marker); for (const x of [-14, 0, 14]) g.zug([[x, -6], [x + 6, -18], [x - 4, -30], [x + 4, -44]]); }
    if (f === 'geduld') { g.lineStyle(3, 0x4f8f3f).lineBetween(0, 0, 0, -44).lineBetween(0, -16, 14, -26).lineStyle(2.5, STIL.kuli).fillStyle(0xe88fa0); if (an) for (let a = 0; a < 6.2; a += 1.05) g.viel(g.oval(Math.cos(a) * 13, -56 + Math.sin(a) * 13, 14, 14)); else g.viel([[-9, -44], [-8, -60], [0, -72], [8, -60], [9, -44]]); }
    if (f === 'auge') { g.lineStyle(1.3, STIL.kuli); for (let i = 0; i < 4; i++) g.zug(Array.from({ length: 9 }, (_, k) => [-18 + k * 4.5, -104 + i * 6 + (k % 2 ? 1.5 : -1.5)])); }
    if (f === 'zeichnen') { g.lineStyle(2.2, STIL.kuli); const p = [[-24, 0], [-24, -90], [24, -90], [24, 0]]; if (an) g.fillStyle(0xd9b98a).viel(p); else for (let i = 0; i < 3; i++) for (let t = 0; t < 1; t += .16) { const [a, b] = p[i], [c, d2] = p[i + 1]; g.lineBetween(a + (c - a) * t, b + (d2 - b) * t, a + (c - a) * (t + .09), b + (d2 - b) * (t + .09)); } }
    if (f === 'leise') { g.lineStyle(2.5, STIL.blei).fillStyle(0x35406e).viel([[-20, 0], [-17, -11], [0, -20], [17, -11], [20, 0]]).lineStyle(2, 0xffffff).lineBetween(-8, -9, -2, -9).lineBetween(5, -9, 11, -9); if (!an) g.schrift('z z', 24, -30, 20, STIL.blei); }
    if (!an) verschoben(g, f === 'kraft' ? 6 : 22, f === 'geduld' ? -6 : -52, () => maleFeder(g, .55));
  },
  truhe(g, d) { const o = d.offen(); g.fillStyle(0xb98f63).kasten(-26, -30, 52, 30).fillStyle(0x9a7d5c); if (o) { g.viel([[-26, -30], [26, -30], [30, -54], [-22, -54]]); verschoben(g, 4, -30, () => maleFeder(g, .7)); } else g.viel([[-28, -30], [28, -30], [24, -44], [-24, -44]]); g.fillStyle(STIL.marker).kasten(-5, -28, 10, 10); },
  fackel(g, d) { g.fillStyle(0x9a7d5c).viel([[-6, -78], [6, -78], [3, -34], [-3, -34]]).kasten(-10, -84, 20, 8); if (d.an()) g.lineStyle(2, STIL.rot).fillStyle(STIL.marker).viel([[-10, -84], [-13, -100], [-4, -108], [0, -124], [6, -108], [13, -98], [10, -84]]); },
  runen(g, d) { g.fillStyle(0xa8a39a).viel([[-34, 0], [-30, -86], [-10, -104], [18, -98], [32, -70], [34, 0]]).lineStyle(2.5, d.an() ? STIL.marker : STIL.kuli); zeichneForm(g, 'mond', -12, -68, 9); zeichneForm(g, 'stern', 12, -56, 9); zeichneForm(g, 'blitz', -8, -30, 9); },
  roboter(g, d) { g.fillStyle(0xb7c0cf).kasten(-30, -52, 60, 40).kasten(-16, -84, 32, 28).fillStyle(d.an() ? STIL.marker : 0x8f8f8c).fillCircle(-6, -70, 4).strokeCircle(-6, -70, 4).fillCircle(7, -70, 4).strokeCircle(7, -70, 4).lineBetween(0, -84, 0, -96).strokeCircle(0, -99, 3).fillStyle(0x5a5a5e); for (const x of [-18, 0, 18]) g.fillCircle(x, -7, 7).strokeCircle(x, -7, 7); g.lineBetween(30, -40, 42, -58).lineBetween(42, -58, 36, -66).lineBetween(42, -58, 48, -66); },
  terminal(g, d) { const f = d.tot?.() ? 0x8f8f8c : d.an() ? 0xcfe0b0 : 0xc9e2f0; g.fillStyle(0xb7c0cf).kasten(-32, -106, 64, 50).fillStyle(f).kasten(-25, -100, 50, 38).lineBetween(-5, -56, -5, 0).lineBetween(5, -56, 5, 0).lineBetween(-16, 0, 16, 0).schrift(d.zeichen ?? '?', 0, -80, 24, STIL.blei); },
  projektor(g, d) { g.fillStyle(0xb7c0cf).kasten(-24, -72, 42, 28).fillStyle(d.an() ? STIL.rot : 0xc9dbe0).viel([[18, -68], [30, -74], [30, -42], [18, -48]]).lineBetween(-4, -44, -18, 0).lineBetween(-4, -44, 12, 0); },
  gemaelde(g, d) { g.fillStyle(0xd9b45f).kasten(-40, -132, 80, 74).fillStyle(0xc9e2f0).kasten(-32, -124, 64, 58); if (d.an()) maleLandschaft(g, -32, -124, 64, 58); else { g.fillStyle(0xe4dfd0); for (let i = 0; i < 9; i++) if (i !== 4) g.kasten(-32 + i % 3 * 21.3, -124 + Math.floor(i / 3) * 19.3, 21.3, 19.3); } },
  tresor(g, d) { g.fillStyle(0x8f9aa8).kasten(-32, -72, 64, 68).strokeCircle(4, -38, 13).lineBetween(4, -51, 4, -25).lineBetween(-9, -38, 17, -38).kasten(-26, -4, 10, 4).kasten(16, -4, 10, 4); if (d.an()) g.fillStyle(STIL.marker).fillCircle(4, -38, 6); },
  standuhr(g, d) { g.fillStyle(0xb98f63).kasten(-22, -138, 44, 138).fillStyle(0xfffdf6).fillCircle(0, -112, 17).strokeCircle(0, -112, 17).lineBetween(0, -112, 0, -124).lineBetween(0, -112, 9, -108).lineBetween(0, -78, d.an() ? 6 : 0, -36).fillStyle(STIL.marker).fillCircle(d.an() ? 6 : 0, -30, 7).strokeCircle(d.an() ? 6 : 0, -30, 7); },
  brett(g) { g.fillStyle(0x3f4048).kasten(-40, -126, 80, 62).lineStyle(2, STIL.marker); for (let i = 0; i < 4; i++) g.lineBetween(-32, -114 + i * 13, -8, -114 + i * 13).lineBetween(4, -114 + i * 13, 30, -114 + i * 13); g.lineStyle(2.5, STIL.kuli).lineBetween(-20, -64, -20, 0).lineBetween(20, -64, 20, 0); },
  zug(g, d) { g.lineStyle(2.5, STIL.blei).fillStyle([0xc98f7f, 0x86a06c, 0x7f93ad, 0xd9b45f][d.nr]).viel([[-32, -10], [-32, -58], [16, -58], [32, -34], [32, -10]]).fillStyle(0xc9dbe0).kasten(-26, -52, 16, 14).fillStyle(0x5a5a5e); for (const x of [-18, 16]) g.fillCircle(x, -7, 7).strokeCircle(x, -7, 7); zeichneForm(g, FORMEN[d.nr], 3, -42, 8); g.fillStyle(0xfffdf6).kasten(-10, -32, 24, 20).schrift(d.zahl, 2, -21, 21, STIL.kuli); },
  kolben(g, d) { g.fillStyle(0xb98f63).kasten(-40, -40, 80, 7).lineBetween(-34, -33, -34, 0).lineBetween(34, -33, 34, 0); for (const [x, h, f] of [[-24, 44, 0x7fa8e8], [2, 34, 0x9cc46a], [24, 24, 0xf08c7a]]) g.fillStyle(0xffffff).kasten(x - 9, -40 - h, 18, h).fillStyle(f).fillRect(x - 8, -40 - h * (d.an() ? .8 : .4), 16, h * (d.an() ? .8 : .4)); },
  formeln(g) { g.fillStyle(0x4f8a70).kasten(-44, -140, 88, 72).lineStyle(2.2, 0xffffff); for (let i = 0; i < 3; i++) { zeichneForm(g, FORMEN[i], -28, -126 + i * 23, 7); zeichneForm(g, FORMEN[(i + 1) % 3], -4, -126 + i * 23, 7); g.lineBetween(14, -128 + i * 23, 24, -128 + i * 23).lineBetween(14, -123 + i * 23, 24, -123 + i * 23); } },
  portal(g, d) { g.fillStyle(0x6f5a8a).viel([[-26, 0], [-26, -92], [-14, -110], [14, -110], [26, -92], [26, 0]]).fillStyle(0x3f3550).viel([[-18, -2], [-18, -84], [18, -84], [18, -2]], false).lineStyle(2.5, STIL.marker); zeichneForm(g, FORMEN[d.form], 0, -48, 13); g.fillStyle(STIL.marker).fillCircle(18, -30, 3); },
  buch(g, d) { g.fillStyle(0xb98f63).viel([[-22, -44], [22, -44], [6, -36], [4, 0], [-4, 0], [-6, -36]]).fillStyle(d.an() ? 0xfffdf6 : 0x8f6aa8).viel([[-28, -62], [0, -54], [28, -62], [28, -46], [0, -40], [-28, -46]]).lineBetween(0, -54, 0, -40); },
  winde(g, d) { g.lineBetween(0, -50, 0, -204).fillStyle(0xb98f63).kasten(-18, -50, 36, 50).strokeCircle(0, -28, 11).lineBetween(0, -28, 13, -40).fillStyle(d.an() ? STIL.marker : 0x8f8f8c); for (const x of [-34, -17, 0, 17, 34]) g.fillCircle(x, -166 - (Math.abs(x) > 20 ? 6 : 0), 6).strokeCircle(x, -166 - (Math.abs(x) > 20 ? 6 : 0), 6); g.lineBetween(-34, -178, 34, -178); },
  geist(g, d) { g.fillStyle(0xf1ead8).viel([[-22, -30], [-22, -84], [-12, -102], [12, -102], [22, -84], [22, -30], [12, -40], [4, -30], [-6, -40], [-14, -30]]).fillStyle(STIL.blei).fillCircle(-7, -82, 3).fillCircle(8, -82, 3); if (d.an()) g.lineBetween(-7, -68, 8, -68).lineBetween(-7, -68, 0, -62).lineBetween(8, -68, 0, -62); else g.strokeEllipse(0, -66, 7, 9); },
  banner(g, d) {
    const an = d.an(), tot = d.tot?.(); g.lineStyle(3, tot ? STIL.blass : an ? STIL.blei : STIL.kuli).lineBetween(-18, -132, 18, -132).lineBetween(0, -132, 0, -144);
    g.fillStyle([0xc98f7f, 0x86a06c, 0x7f93ad, 0xd9b45f][d.farbe]).viel(an ? [[-16, -132], [16, -132], [16, -112], [0, -104], [-16, -112]] : [[-16, -132], [16, -132], [16, -74], [0, -60], [-16, -74]]).lineStyle(2.5, STIL.blei); if (!an) zeichneForm(g, d.form, 0, -100, 10); g.lineBetween(19, -132, 19, -60).strokeCircle(19, -56, 4);
  },
  katapult(g, d) { g.fillStyle(0xb98f63).viel([[-40, -14], [40, -14], [34, -26], [-34, -26]]).lineBetween(-10, -26, 6, -60).lineBetween(20, -26, 6, -60); for (const x of [-26, 26]) g.fillStyle(0x9a7d5c).fillCircle(x, -9, 9).strokeCircle(x, -9, 9); g.lineStyle(4, d.an() ? STIL.blei : STIL.kuli); if (d.an()) g.lineBetween(-28, -26, 26, -100); else g.lineBetween(28, -26, -40, -72).fillStyle(0xa8a39a).fillCircle(-42, -80, 9); },
  pult(g, d) { g.fillStyle(0xb7c0cf).viel([[-36, 0], [-30, -48], [30, -48], [36, 0]]).fillStyle(d.tot?.() ? 0x8f8f8c : d.an() ? 0x9cc46a : 0x7fa8e8).kasten(-24, -92, 48, 36).fillStyle(STIL.rot).fillCircle(-14, -26, 5).strokeCircle(-14, -26, 5).fillStyle(STIL.marker).fillCircle(4, -26, 5).strokeCircle(4, -26, 5).lineBetween(16, -22, 22, -38); },
  segel(g, d) { g.lineBetween(0, 0, 0, -70).lineBetween(-14, 0, 14, 0).fillStyle(d.an() ? STIL.marker : 0x7f93ad).viel([[-40, -74], [30, -112], [40, -90], [-30, -52]]).lineBetween(-16, -86, -6, -64).lineBetween(8, -100, 18, -78).lineBetween(-35, -63, 35, -101); },
  raeder(g, d) { for (const [x, y, r] of [[-22, -30, 18], [10, -58, 22], [34, -24, 12]]) maleZahnrad(g, x, y, r, d.an() ? 0xd9b45f : 0xb7c0cf); },
  glocken(g, d) { g.lineBetween(-44, 0, -44, -96).lineBetween(44, 0, 44, -96).lineBetween(-50, -96, 50, -96).fillStyle(d.tot?.() ? 0x8f8f8c : 0xd9b45f); for (const [x, m] of [[-30, 1.2], [-9, 1], [11, .85], [29, .7]]) g.viel([[x - 10 * m, -96 + 30 * m], [x - 6 * m, -96 + 8 * m], [x + 6 * m, -96 + 8 * m], [x + 10 * m, -96 + 30 * m]]).lineBetween(x, -96 + 30 * m, x, -96 + 35 * m); },
  rahmen(g, d) { g.fillStyle(0xd9b45f).kasten(-34, -134, 68, 84).fillStyle(0xfffdf6).kasten(-26, -126, 52, 68); if (d.an()) zeichneFigur(g, 0, -62, stand.look, { m: .5 }); else g.lineBetween(-26, -100, 26, -92).lineBetween(-4, -126, 4, -58).schrift('?', -13, -78, 24, STIL.blei); },
  zeichentuer(g, d) {
    if (d.offen()) return DINGE.tuer(g, d); const tot = d.tot(); g.lineStyle(2.5, tot ? STIL.blass : STIL.kuli);
    for (const [a, b, c, e] of [[-30, 0, -30, -124], [-30, -124, 30, -124], [30, -124, 30, 0]]) for (let t = 0; t < 1; t += .125) g.lineBetween(a + (c - a) * t, b + (e - b) * t, a + (c - a) * (t + .07), b + (e - b) * (t + .07));
  }
};
function maleDing(g, d) { g.lineStyle(2.5, d.frage?.() ? STIL.kuli : STIL.blass); DINGE[d.art](g, d); }

function maleFeder(g, m = 1) { g.lineStyle(2 * Math.max(.8, m), 0x9a7d2c).fillStyle(STIL.marker).viel([[-4, 0], [-11, -14], [-9, -28], [2, -40], [8, -44], [9, -28], [6, -12], [0, -2]].map(([x, y]) => [x * m, y * m])).lineBetween(-6 * m, 8 * m, 5 * m, -34 * m).lineBetween(-2 * m, -8 * m, -9 * m, -16 * m).lineBetween(1 * m, -18 * m, -7 * m, -26 * m); }
function maleZahnrad(g, x, y, r, f, dreh = 0) { const n = Math.max(6, Math.round(r / 2.6)); g.fillStyle(f).viel(Array.from({ length: n * 4 }, (_, i) => { const a = dreh + i / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r + 3 : r - 3; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })).strokeCircle(x, y, Math.max(3, r * .28)); }
function maleLandschaft(g, x, y, b, h) {               // Bild für das Schiebepuzzle im Museum
  const X = a => x + a * b, Y = a => y + a * h; g.lineStyle(2, STIL.blei).fillStyle(0xc9e2f0).fillRect(x, y, b, h).fillStyle(STIL.marker).fillCircle(X(.78), Y(.22), b * .09).strokeCircle(X(.78), Y(.22), b * .09);
  g.fillStyle(0xa8a69c).viel([[X(0), Y(.72)], [X(.28), Y(.26)], [X(.5), Y(.6)], [X(.66), Y(.4)], [X(1), Y(.72)]]).fillStyle(0xffffff).viel([[X(.2), Y(.4)], [X(.28), Y(.26)], [X(.36), Y(.4)]]).fillStyle(0x9cc46a).fillRect(x, Y(.7), b, h * .3).lineBetween(x, Y(.7), x + b, Y(.7));
  g.fillStyle(0xd8362f).viel([[X(.12), Y(.72)], [X(.24), Y(.6)], [X(.36), Y(.72)]]).fillStyle(0xf6c8b0).kasten(X(.15), Y(.72), b * .18, h * .16).fillStyle(0x4f8f3f).viel([[X(.62), Y(.9)], [X(.72), Y(.52)], [X(.82), Y(.9)]]);
}
