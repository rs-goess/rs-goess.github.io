// Aussehen aller Dinge. Nullpunkt ist der Boden unter dem Ding. Blau = benutzbar, grau = erledigt.
function zeichneForm(g, art, x, y, r) {
  if (art === 'dreieck') g.strokeTriangle(x, y - r, x + r, y + r * .8, x - r, y + r * .8);
  if (art === 'kreis') g.strokeCircle(x, y, r * .95);
  if (art === 'quadrat') g.strokeRect(x - r * .85, y - r * .85, r * 1.7, r * 1.7);
  if (art === 'kreuz') g.lineBetween(x - r, y, x + r, y).lineBetween(x, y - r, x, y + r);
}
const hausForm = (x, y, b, h) => [[x - b / 2, y], [x - b / 2, y - h + b * .45], [x, y - h], [x + b / 2, y - h + b * .45], [x + b / 2, y]];
const zustand = d => [d.frage?.() != null, d.an?.(), d.tot?.(), d.leer, d.offen instanceof Function ? d.offen() : d.offen, d.sichtbar?.(), d.fest?.(), d.loch?.()].join();

const DINGE = {
  versteck(g, d) {
    const l = -d.b / 2, o = -d.h, n = Math.max(2, Math.round(d.h / 28)), rund = ['Fass', 'Korb', 'Mülltonne', 'Papierkorb'].includes(d.name);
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
  }
};
function maleDing(g, d) { g.lineStyle(2.5, d.frage?.() ? STIL.kuli : STIL.blass); DINGE[d.art](g, d); }
