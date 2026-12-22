// Jede Welt: Schwerkraft g (1 = Erde im Spiel), reibung am Boden, Schanzenform, Farben und Kulisse.
// himmel/fern/nah malen auf eine Fläche b × h, fern und nah wiederholen sich waagrecht.
const tanne = (c, x, y, h, f) => {
  strecke(c, [[x, y], [x, y - h * .2]], 4);
  druck(c, [[x - h * .27, y - h * .15], [x - h * .1, y - h * .45], [x - h * .19, y - h * .45], [x - h * .05, y - h * .72], [x - h * .11, y - h * .72], [x, y - h], [x + h * .11, y - h * .72], [x + h * .05, y - h * .72], [x + h * .19, y - h * .45], [x + h * .1, y - h * .45], [x + h * .27, y - h * .15]], f, { raster: .6 });
};
const wolke = (c, x, y, s, f = '#F8F6EE') => druck(c, [[-60, 0], [-66, -14], [-48, -26], [-34, -24], [-22, -44], [4, -48], [20, -34], [38, -38], [56, -22], [66, -8], [60, 0]].map(([a, b]) => [x + a * s, y + b * s]), f, { raster: .3, strich: 2.5 });

const WELTEN = [
  { name: 'Berge', g: 1, reibung: 1, einheit: 'm', welle: 1,
    schanze: [-900, 60, -560, 45, -260, 12, -60, 0, 120, 60, 420, 250, 760, 470, 1010, 610, 1190, 655, 1330, 640, 1450, 585],
    boden: 0x93B56F, tief: 0x6F9159, rampe: 0x93B56F, rampeTief: 0x6F9159, staub: 0x6F9159,
    himmel(c, b, h) { c.fillStyle = '#CBE2E4'; c.fillRect(0, 0, b, h); wolke(c, 180, h * .22, 1.1); wolke(c, 560, h * .14, .8); wolke(c, 850, h * .3, 1); },
    fern(c, b, h) {
      const ys = [.62, .3, .55, .38, .66, .22, .52, .44, .6, .33];
      const p = zug(c, b, h, ys, '#9FB8BF', { raster: .75 });
      ys.forEach((y, i) => { if (y < .4) { const [x, o] = p[i + 1], s = h * .09, k = b / ys.length; druck(c, [[x, o], [x + s * k / h * 4.2, o + s * 1.1], [x + 14, o + s * .8], [x + 2, o + s * 1.25], [x - 16, o + s * .8], [x - s * k / h * 4.2, o + s * 1.15]], '#F8F6EE', { strich: 2.5 }); } });
    },
    nah(c, b, h) { zug(c, b, h, [.74, .7, .76, .72, .78, .71], '#7E9F86', { raster: .5 }); for (let i = 0; i < 26; i++) tanne(c, 28 + i * (b - 56) / 25, h * (.79 + .05 * wuerfel(i)), 46 + 34 * wuerfel(i + 50), '#55796A'); },
    deko: [[90, 150, (c, b, h) => tanne(c, b / 2, h - 4, h - 12, '#4F7A5A')], [150, 90, (c, b, h) => {
      druck(c, kasten(20, h - 46, 100, 42), '#C98F55', { raster: .5 }); druck(c, [[8, h - 44], [70, 8], [132, h - 44]], '#D8432B', { raster: .4 }); druck(c, kasten(60, h - 32, 20, 28), '#F3EEDF'); }]],
    beweger: { b: 60, h: 70, male(c) { strecke(c, [[30, 0], [30, 24]]); druck(c, kasten(8, 24, 42, 36), '#D8432B', { raster: .4 }); druck(c, kasten(15, 30, 28, 14), '#BFD9DE', { strich: 2 }); },
      ort: (t, h) => ({ x: B + 60 - (t * 26) % (B + 160), y: h * .3 + ((t * 26) % (B + 160)) * .1 }) } },

  { name: 'Wüste', g: 1, reibung: 1.1, einheit: 'm', welle: 1.6,
    schanze: [-900, 40, -560, 30, -260, 8, -60, 0, 140, 70, 420, 300, 700, 520, 900, 625, 1060, 650, 1200, 610, 1330, 500],
    boden: 0xEBC27C, tief: 0xCB9657, rampe: 0xEBC27C, rampeTief: 0xCB9657, staub: 0xCB9657,
    himmel(c, b, h) { c.fillStyle = '#F6DDB0'; c.fillRect(0, 0, b, h); druck(c, kreis(690, h * .3, 74, 40), '#F0B429', { raster: .4 }); },
    fern(c, b, h) {
      zug(c, b, h, [.72, .7, .73, .71], '#E0A066', { strich: 2.5 });
      for (const [x, w, o] of [[120, 190, .4], [470, 110, .3], [760, 260, .48], [1180, 150, .36]]) {
        druck(c, [[x - w * .15, h * .74], [x, h * (o + .12)], [x + 6, h * o], [x + w - 8, h * o], [x + w, h * (o + .1)], [x + w * 1.16, h * .74]], '#CF7F4E', { raster: .55 });
        strecke(c, [[x + 4, h * (o + .06)], [x + w * .5, h * (o + .07)], [x + w - 4, h * (o + .055)]], 2);
      } },
    nah(c, b, h) { zug(c, b, h, [.8, .74, .78, .82, .75, .79], '#E6B26C', { raster: .4 }); },
    deko: [[90, 130, (c, b, h) => { const s = (p) => { strecke(c, p, 25); strecke(c, p, 19, '#5E8F6B'); }; s([[22, h - 74], [22, h - 48], [44, h - 44]]); s([[72, h - 90], [72, h - 62], [46, h - 58]]); s([[45, h + 6], [45, 20]]); strecke(c, [[45, h - 6], [45, 26]], 2); }],
      [120, 60, (c, b, h) => druck(c, [[6, h - 2], [18, h - 32], [44, h - 48], [70, h - 40], [90, h - 22], [112, h - 2]], '#B97A50', { raster: .5 })]],
    beweger: { b: 54, h: 54, male(c) { druck(c, kreis(27, 27, 22, 14), '#B98B52', { strich: 2.5 }); strecke(c, [[10, 20], [38, 42], [20, 8], [44, 30], [12, 36], [36, 10]], 2); },
      ort: (t, h) => ({ x: (t * 90) % (B + 200) - 60, y: h * .8 - Math.abs(Math.sin(t * 2.6)) * 46, w: t * 3.4 }) } },

  { name: 'Eis', g: 1, reibung: .28, einheit: 'm', welle: .5,
    schanze: [-900, 30, -500, 15, -60, 0, 200, 60, 600, 260, 1000, 455, 1300, 570, 1500, 605, 1680, 595, 1820, 555],
    boden: 0xF6FAFA, tief: 0xA5CDDF, rampe: 0xF6FAFA, rampeTief: 0xA5CDDF, staub: 0xFFFFFF,
    himmel(c, b, h) { c.fillStyle = '#D3E6EE'; c.fillRect(0, 0, b, h); druck(c, kreis(200, h * .34, 44, 30), '#F7E3A6', { strich: 2.5 }); wolke(c, 620, h * .18, 1.2); },
    fern(c, b, h) {
      c.fillStyle = '#7FB2CB'; c.fillRect(0, h * .66, b, h);
      for (const [x, w, o] of [[60, 230, .36], [420, 150, .5], [700, 280, .3], [1120, 210, .44]]) druck(c, [[x, h * .69], [x + w * .1, h * (o + .14)], [x + w * .32, h * (o + .05)], [x + w * .42, h * o], [x + w * .62, h * (o + .1)], [x + w * .8, h * (o + .08)], [x + w, h * .69]], '#EAF5F8', { raster: .5 });
      for (let i = 0; i < 9; i++) strecke(c, [[i * 160 + 20, h * (.72 + .03 * (i % 3))], [i * 160 + 90, h * (.72 + .03 * (i % 3))]], 2.5, '#F6FAFA');
    },
    nah(c, b, h) { zug(c, b, h, [.8, .82, .79, .83, .8], '#DCECF2', { raster: .3 }); },
    deko: [[70, 84, (c, b, h) => { druck(c, kreis(34, h - 36, 22, 20, 32), '#2E2F33'); druck(c, kreis(38, h - 32, 13, 18, 24), '#F3EEDF', { strich: 0 }); druck(c, [[50, h - 58], [66, h - 53], [50, h - 49]], '#F0B429', { strich: 2 }); druck(c, [[18, h - 3], [26, h - 9], [50, h - 9], [58, h - 3]], '#F0B429', { strich: 2 }); druck(c, kreis(44, h - 58, 3), '#F3EEDF', { strich: 0 }); }],
      [170, 100, (c, b, h) => { druck(c, Array.from({ length: 15 }, (_, i) => [80 - 72 * Math.cos(i * Math.PI / 14), h - 4 - 76 * Math.sin(i * Math.PI / 14)]), '#F6FAFA', { raster: .5 }); druck(c, [[104, h - 4], [106, h - 36], [124, h - 48], [146, h - 38], [150, h - 4]], '#7FA9BC'); strecke(c, [[14, h - 32], [104, h - 32]], 2); strecke(c, [[32, h - 58], [122, h - 58]], 2); }]],
    beweger: { b: 90, h: 50, male(c) { druck(c, [[4, 46], [18, 20], [44, 10], [66, 24], [84, 4], [80, 34], [66, 46]], '#4C7389', { raster: .5 }); },
      ort: (t, h) => ({ x: B - (t * 22) % (B + 200), y: h * .73 + Math.max(-26, 30 * Math.sin(t * .9)) }) } },

  { name: 'Mond', besonders: 1, g: .34, reibung: .9, einheit: 'm', welle: 1.3,
    schanze: [-900, 60, -560, 45, -260, 12, -60, 0, 120, 60, 420, 250, 760, 470, 1010, 610, 1190, 655, 1330, 640, 1450, 585],
    boden: 0xD2CEC2, tief: 0x9A978E, rampe: 0xD2CEC2, rampeTief: 0x9A978E, staub: 0xB9B6AA,
    himmel(c, b, h) {
      c.fillStyle = '#343B4F'; c.fillRect(0, 0, b, h);
      for (let i = 0; i < 46; i++) druck(c, kreis(wuerfel(i) * b, wuerfel(i + 99) * h * .7, 1 + 1.6 * wuerfel(i + 7), 6), '#F3EEDF', { strich: 0 });
      druck(c, kreis(720, h * .28, 66, 40), '#5B93B8', { raster: .5 });
      druck(c, [[672, h * .28 - 34], [700, h * .28 - 52], [724, h * .28 - 34], [708, h * .28 - 8], [716, h * .28 + 18], [698, h * .28 + 34], [682, h * .28 + 2]], '#7FA36A', { strich: 2 });
      druck(c, [[744, h * .28 - 30], [768, h * .28 - 26], [774, h * .28 + 6], [752, h * .28 + 20], [738, h * .28 - 4]], '#7FA36A', { strich: 2 });
    },
    fern(c, b, h) { zug(c, b, h, [.7, .56, .66, .6, .72, .52, .64, .69], '#626A7E', { raster: .7 }); },
    nah(c, b, h) { zug(c, b, h, [.8, .77, .81, .76, .8], '#8B8D92', { raster: .4 }); for (const [x, w] of [[160, 60], [520, 90], [980, 50], [1260, 76]]) druck(c, kreis(x, h * .87, w, 24, w * .2), '#74767C', { strich: 2.5 }); },
    deko: [[120, 34, (c, b, h) => { druck(c, kreis(60, h - 8, 52, 24, 9), '#77756E'); }], [110, 110, (c, b, h) => { strecke(c, [[20, h - 2], [36, h - 34], [74, h - 34], [90, h - 2]], 4); druck(c, [[26, h - 36], [32, h - 74], [78, h - 74], [84, h - 36]], '#F0B429', { raster: .5 }); druck(c, kreis(55, h - 56, 9), '#BFD9DE', { strich: 2.5 }); strecke(c, [[55, h - 74], [55, h - 100], [68, h - 104]], 2.5); }]],
    beweger: { b: 86, h: 50, male(c) { druck(c, kreis(43, 20, 20, 20, 16), '#BFD9DE'); druck(c, kreis(43, 30, 39, 26, 11), '#D8432B', { raster: .4 }); for (const x of [20, 43, 66]) druck(c, kreis(x, 31, 3.5, 10), '#F0B429', { strich: 1.5 }); },
      ort: (t, h) => ({ x: (t * 38) % (B + 300) - 100, y: h * .42 + 22 * Math.sin(t * 1.3), w: .12 * Math.sin(t * 1.3) }) } },

  { name: 'Kinderzimmer', besonders: 1, g: 1, reibung: 1.3, einheit: 'cm', welle: .35, brett: 1,   // Spielzeugmaßstab: 1 m wird 1 cm
    schanze: [-900, 0, -500, 0, -200, 0, -60, 4, 90, 60, 360, 270, 640, 490, 860, 610, 1030, 645, 1180, 615, 1310, 530],
    boden: 0x4F8C8B, tief: 0xB07A4A, rampe: 0xE5822E, rampeTief: 0xC2661C, staub: 0xF0B429,
    himmel(c, b, h) {
      c.fillStyle = '#F4D3C0'; c.fillRect(0, 0, b, h); c.fillStyle = '#EFC5AE'; for (let x = 0; x < b; x += 80) c.fillRect(x, 0, 40, h);
      const y = h * .1; druck(c, kasten(600, y, 220, 200), '#F8F6EE'); druck(c, kasten(616, y + 16, 188, 168), '#BFDDE6'); wolke(c, 720, y + 120, .8); strecke(c, [[710, y + 16], [710, y + 184]], 6, '#F8F6EE'); strecke(c, [[616, y + 98], [804, y + 98]], 6, '#F8F6EE');
      druck(c, [[570, y - 14], [640, y - 14], [628, y + 90], [582, y + 226], [560, y + 226]], '#3F63B5', { raster: .5 }); druck(c, [[780, y - 14], [850, y - 14], [862, y + 226], [838, y + 226], [792, y + 90]], '#3F63B5', { raster: .5 });
      druck(c, kasten(150, h * .16, 150, 110), '#F8F6EE'); druck(c, [[176, h * .16 + 88], [214, h * .16 + 28], [236, h * .16 + 60], [250, h * .16 + 44], [280, h * .16 + 88]], '#5E8F6B', { strich: 2.5 });
    },
    fern(c, b, h) {
      const y = h * .66; druck(c, kasten(-10, h * .74, b + 20, 24), '#F8F6EE');
      for (const x of [90, 860]) { druck(c, kasten(x, y - 14, 330, 16), '#C98F55'); let k = x + 14; ['#D8432B', '#3F63B5', '#F0B429', '#5E8F6B', '#E5822E', '#F3EEDF', '#3F63B5', '#D8432B'].forEach((f, i) => { const w = 18 + 16 * wuerfel(i + x), o = 60 + 44 * wuerfel(i * 3 + x); druck(c, kasten(k, y - 14 - o, w, o), f, { raster: .5, strich: 2.5 }); k += w; }); }
      const t = [640, h * .74]; druck(c, kreis(t[0], t[1] - 46, 48, 26, 50), '#B98B52', { raster: .4 }); for (const d of [-30, 30]) druck(c, kreis(t[0] + d, t[1] - 142, 16), '#B98B52'); druck(c, kreis(t[0], t[1] - 112, 38), '#C99C63', { raster: .3 }); druck(c, kreis(t[0], t[1] - 102, 15, 18, 11), '#F3EEDF', { strich: 2 }); for (const d of [-14, 14, 0]) druck(c, kreis(t[0] + d, t[1] - (d ? 122 : 106), 3.5, 10), '#2E2F33', { strich: 0 });
    },
    nah(c, b, h) { zug(c, b, h, [.84, .84], '#C98F55', { raster: .3 }); for (let i = 0; i < 9; i++) strecke(c, [[i * 160, h * .86], [i * 160 - 30, h]], 2); },
    deko: [[100, 100, (c, b, h) => { druck(c, kasten(10, h - 78, 74, 74), '#F0B429', { raster: .4 }); c.fillStyle = css('stift'); c.font = '700 56px Quartett'; c.textAlign = 'center'; c.fillText('A', 47, h - 22); }],
      [130, 124, (c, b, h) => { druck(c, kasten(8, h - 58, 54, 54), '#D8432B', { raster: .4 }); druck(c, kasten(66, h - 58, 54, 54), '#5E8F6B', { raster: .4 }); druck(c, [[34, h - 60], [64, h - 112], [94, h - 60]], '#3F63B5', { raster: .4 }); }]],
    beweger: { b: 150, h: 60, male(c) { for (const [x, f] of [[4, '#5E8F6B'], [52, '#F0B429']]) druck(c, kasten(x, 18, 42, 28), f, { raster: .4 }); druck(c, [[100, 46], [100, 8], [122, 8], [122, 24], [144, 24], [144, 46]], '#D8432B', { raster: .4 }); druck(c, kasten(132, 10, 7, 14), '#2E2F33'); for (const x of [14, 36, 62, 84, 110, 134]) druck(c, kreis(x, 49, 7, 12), '#F3EEDF', { strich: 2.5 }); },
      ort: (t, h) => ({ x: (t * 60) % (B + 400) - 160, y: h * .815 }) } }
];
let WELT = WELTEN[0];
const boden = x => WERTE.bodenY + WELT.welle * (14 * Math.sin(x / 310) + 8 * Math.sin(x / 127));

// Schanze als Tabelle nach Weglänge und nach x
let SCHANZE;
function setzeWelt(i) {
  WELT = WELTEN[i];
  const k = new Phaser.Curves.Spline(WELT.schanze), p = k.getSpacedPoints(500), L = k.getLength(), d = L / 500;
  const zwischen = (i, t) => ({ x: p[i].x + (p[i + 1].x - p[i].x) * t, y: p[i].y + (p[i + 1].y - p[i].y) * t });
  SCHANZE = { L, kante: p[500], start: p.findIndex(q => q.x > -230) * d,
    bei: s => { const i = grenze(Math.floor(s / d), 0, 499); return zwischen(i, s / d - i); },
    hoehe: x => { if (x <= p[0].x) return p[0].y; let a = 0, b = 500; while (b - a > 1) { const m = a + b >> 1; p[m].x <= x ? a = m : b = m; } return zwischen(a, grenze((x - p[a].x) / (p[b].x - p[a].x), 0, 1)).y; } };
}
