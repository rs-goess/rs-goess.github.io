/* Level: unser Klassenzimmer am Abend, in Wachsmalkreide. Ein Rundblick ohne Anfang und Ende.
   x läuft im Kreis: 0 Fensterseite · 1750 Tafelwand · 3400 Waschbecken und Tür · 4900 Garderobenwand · 6600 = 0 */
(function () {
  'use strict';
  const { Blatt, eckig, STRICH } = Wachs, P = Papier, RUND = 6600;
  const F = { limette: '#b3cc3c', limetteDunkel: '#8ba52b', boden: '#a3bd3f', beton: '#b9b4a2', decke: '#f3ecdb', sims: '#7d6253', nacht: '#27336f', weiss: '#f6f0e1', grau: '#8f9196', dunkel: '#3d3b4a', holz: '#e2bf86', holzDunkel: '#b98d52', rot: '#cf3f35', orange: '#ea9a35', tuer: '#6b4536', tafel: '#3e4a47', gruen: '#4f8a3f', gruenHell: '#7fae4a' };

  /* ---------- Raum: Decke und Boden wölben sich wie in einem Rundblick, in den Ecken ist der Raum am weitesten weg. ---------- */
  const ECKEN = [0, 1750, 3400, 4900, RUND];
  const nah = x => { x = Math.max(0, Math.min(RUND - .01, x)); const i = ECKEN.findIndex((e, k) => x >= e && x < ECKEN[k + 1]), a = ECKEN[i], b = ECKEN[i + 1]; return Math.sin((x - a) / (b - a) * Math.PI); };
  const decke = x => 122 - 64 * nah(x), kante = x => 742 + 34 * nah(x);
  const bogen = (f, a, b, n) => Array.from({ length: (n || 12) + 1 }, (_, i) => { const x = a + (b - a) * i / (n || 12); return [x, f(Math.min(x, b - .02))]; });

  function raum(b, a, e) {
    const o = bogen(decke, a, e), u = bogen(kante, a, e), weit = l => [[a - 8, l[0][1]], ...l.slice(1, -1), [e + 8, l[l.length - 1][1]]];
    b.flaeche([[a - 8, -250], [e + 8, -250], ...weit(o).reverse()], F.decke, { strich: null, breit: 22, druck: .34, winkel: -.1, unter: .7 });
    b.flaeche([...weit(o), ...weit(u).reverse()], F.beton, { strich: null, breit: 18, druck: .5, winkel: -.9, unter: .62 });
    b.flaeche([...weit(u), [e + 8, 1330], [a - 8, 1330]], F.boden, { strich: null, breit: 20, druck: .66, winkel: -.14, unter: .66 });
    /* Deckenplatten: Fugen laufen auf die Blickmitte zu */
    const m = (a + e) / 2; for (let i = -3; i <= 3; i++) { const x = m + i * (e - a) / 7; b.linie([[x + i * 190, -240], [x, decke(x)]], '#b9b0a0', 2.6, { weich: false, druck: .7 }); }
    [-30, -150].forEach((y, i) => b.linie(bogen(x => y - 26 * nah(x) * (i + 1), a, e), '#b9b0a0', 2.4, { druck: .6 }));
    b.linie(o, STRICH, 3.6); b.linie(u, STRICH, 3.4);
    b.linie(bogen(x => kante(x) - 13, a, e), F.limetteDunkel, 9, { druck: .9 });
    b.linie([[a, decke(a)], [a, kante(a)]], STRICH, 4, { weich: false });
    /* Glanz auf dem Boden */
    [[.25, 860, 120], [.62, 960, 170], [.85, 850, 90]].forEach(([q, y, w]) => { const x = a + (e - a) * q; b.linie([[x - w, y], [x + w, y - 6]], '#d9e58c', 16, { druck: .46 }); b.linie([[x - w * .5, y + 24], [x + w * .7, y + 20]], '#d9e58c', 12, { druck: .4 }); });
  }
  const lampe = (b, x, y, w, schief) => b.flaeche([[x - w, y], [x + w, y], [x + w * 1.25 + schief, y - 60], [x - w * 1.25 + schief, y - 60]], '#fff3a8', { dick: 3, breit: 10, druck: .5 });
  const luefter = (b, x, y) => { b.rund(x, y, 66, 24, '#e9e2d0', { dick: 2.6, druck: .4 }); for (let i = 0; i < 18; i++) { const w = i / 18 * 6.283; b.linie([[x + Math.cos(w) * 28, y + Math.sin(w) * 10], [x + Math.cos(w) * 58, y + Math.sin(w) * 21]], F.dunkel, 4, { weich: false }); } };
  const lautsprecher = (b, x, y) => { b.kasten(x - 30, y - 52, 60, 100, '#ece7da', { druck: .4 }); b.rund(x, y + 12, 18, 18, '#cfcabf', { dick: 2.4 }); b.rund(x, y - 28, 8, 8, '#cfcabf', { dick: 2 }); };
  /* Ein langes, überhängendes Blatt */
  const halm = (b, x, y, laenge, w, farbe, dick) => { const ex = x + Math.cos(w) * laenge, ey = y + Math.sin(w) * laenge + laenge * .5 * Math.abs(Math.cos(w)); b.linie([[x, y], [x + (ex - x) * .55, Math.min(y, ey) - laenge * .3], [ex, ey]], farbe, dick || 6); };
  const topf = (b, x, y, w, h, farbe) => b.flaeche([[x - w, y - h], [x + w, y - h], [x + w * .74, y], [x - w * .74, y]], farbe, { breit: 6 });

  /* ---------- Wand 1: Fenster bei Nacht ---------- */
  const FENSTER = [[70, 360], [455, 140], [620, 360], [1005, 130], [1160, 215], [1398, 100]], SIMS = 575;
  function nacht() {
    const b = new Blatt(21, [30, 130, 1530, 590]), r = P.zufall(8);
    b.kasten(30, 130, 1500, 460, F.nacht, { strich: null, breit: 16, druck: .8, lagen: 2, unter: .8 });
    for (let i = 0; i < 70; i++) { const x = 60 + r() * 1440, y = 150 + r() * 250, g = 3 + r() * 5; b.linie([[x - g, y], [x + g, y]], '#fffbe0', 3, { weich: false }); b.linie([[x, y - g], [x, y + g]], '#fffbe0', 3, { weich: false }); }
    b.rund(760, 275, 50, 50, '#ffe483', { strich: '#f3c94b', breit: 7, druck: .95 }); b.rund(778, 262, 9, 8, '#f3c94b', { strich: null }); b.rund(744, 292, 12, 9, '#f3c94b', { strich: null });
    /* draußen: Hecke und Nachbarhaus mit zwei hellen Fenstern */
    b.kasten(1010, 300, 470, 220, '#3b3a63', { strich: '#1d2450', breit: 12 }); b.flaeche([[990, 302], [1060, 236], [1440, 236], [1500, 302]], '#5a3550', { strich: '#1d2450', breit: 12 });
    [[1060, 1], [1200, 0], [1270, 1], [1420, 0]].forEach(([x, an]) => b.kasten(x, 345, 46, 62, an ? '#ffd35c' : '#262c5c', { strich: '#1d2450', dick: 3, breit: 7 }));
    b.flaeche([[150, 490], [190, 330], [240, 300], [300, 330], [330, 490]], '#2a5348', { weich: true, strich: '#1b3a3a', breit: 12 });
    b.flaeche([[20, 470], [120, 440], [260, 462], [420, 436], [600, 466], [760, 440], [960, 470], [1200, 446], [1540, 476], [1540, 600], [20, 600]], '#2d5a4a', { strich: '#1b3a3a', breit: 13 });
    for (let y = 176; y < 560; y += 24) b.linie([[40, y], [1520, y + 1]], '#a9add0', 2, { druck: .42, weich: false });
    return b;
  }
  const saeule = (b, x, e) => {
    b.flaeche([[x, 96], [e, 116], [e, 748], [x, 768]], F.limette, { breit: 10 }); const m = (x + e) / 2;
    [190, 290].forEach(y => { b.rund(m, y, 28, 32, '#93a93a', { dick: 2.8 }); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283; b.linie([[m + Math.cos(w) * 15, y + Math.sin(w) * 17], [m + Math.cos(w) * 16, y + Math.sin(w) * 18]], '#4c5c18', 5, { weich: false }); } });
    b.linie([[x, 362], [e, 358]], '#6d8322', 3); b.linie([[x, 600], [e, 598]], '#6d8322', 3);
  };
  function fensterwand() {
    const b = new Blatt(11, [0, -240, 1750, 1320]); raum(b, 0, 1750);
    lampe(b, 470, 10, 95, -40); lampe(b, 1250, 10, 95, 40); luefter(b, 860, -10);
    b.kasten(34, 132, 1492, 450, F.weiss, { druck: .3 });
    FENSTER.forEach(([x, w]) => b.loch(eckig(x, 166, w, 380)));
    FENSTER.forEach(([x, w]) => { b.linie([[x, 166], [x + w, 166], [x + w, 546], [x, 546], [x, 166]], STRICH, 3.4, { weich: false }); b.linie([[x - 12, 154], [x + w + 12, 154], [x + w + 12, 558], [x - 12, 558], [x - 12, 154]], '#bdb5a6', 2.6, { weich: false }); });
    [602, 1142, 1506].forEach(x => { b.linie([[x, 372], [x, 420]], F.grau, 9, { weich: false }); b.rund(x, 366, 8, 8, F.grau, { dick: 2.4 }); });
    b.kasten(10, SIMS, 1540, 26, F.sims, { breit: 7, druck: .9, winkel: 0 });
    /* Heizkörper */
    [[90, 400], [1040, 330]].forEach(([x, w]) => { b.kasten(x, 634, w, 118, '#f1ebdc', { druck: .3 }); for (let a = x + 18; a < x + w - 4; a += 20) b.linie([[a, 644], [a, 742]], '#a8a192', 3, { weich: false }); });
    /* Vorhang */
    b.flaeche([[1546, 96], [1640, 92], [1636, 400], [1644, 752], [1598, 762], [1552, 750], [1556, 420]], '#8da52e', { breit: 9, winkel: 1.5 }); [1566, 1584, 1604, 1624].forEach((x, i) => b.linie([[x, 104], [x + (i % 2 ? 4 : -4), 400], [x + 2, 748]], '#5f7420', 3.4));
    saeule(b, 1660, 1756); return b;
  }

  /* ---------- Wand 2: Uhr, Display, Tafel ---------- */
  const UHR = [1996, 236, 60], DISPLAY = [2072, 296, 500, 286], TAFEL = { x: 2760, y: 196, b: 580, h: 306 };
  function tafelwand() {
    const b = new Blatt(12, [1750, -240, 3400, 1320]); raum(b, 1750, 3400);
    lampe(b, 2200, 4, 95, -40); lampe(b, 2960, 4, 95, 40); luefter(b, 2580, -16);
    b.flaeche([[1744, 116], [1790, 106], [1790, 762], [1744, 748]], F.limetteDunkel, { breit: 9 });
    lautsprecher(b, 1870, 176); lautsprecher(b, 2668, 176);
    [2150, 2300, 2470].forEach((x, i) => b.kasten(x, i === 1 ? 120 : 150, 36, i === 1 ? 640 : 616, '#c5c4bd', { druck: .5 }));
    /* Lineal und Geodreieck hängen an ihrem Brett, der Zirkel ist verdächtig oft verschwunden. */
    b.kasten(1930, 590, 206, 168, '#dcdccb', { druck: .35 }); b.kasten(1942, 600, 26, 150, '#fbf7ea', { breit: 5 }); for (let i = 0; i < 10; i++) b.linie([[1942, 607 + i * 15], [1954 + (i % 2) * 6, 607 + i * 15]], i % 2 ? STRICH : F.rot, 3, { weich: false });
    b.flaeche([[1984, 604], [2070, 604], [1984, 676]], '#f5cf52', { dick: 3, breit: 5 }); b.flaeche([[2000, 616], [2034, 616], [2000, 644]], '#dcdccb', { dick: 2.4, breit: 5 });
    /* Display */
    const [x, y, w, h] = DISPLAY; b.kasten(x, y, w, h, '#2c2b38', { breit: 9, druck: .95, dick: 4 }); b.kasten(x + 14, y + 13, w - 28, h - 36, '#4b5577', { strich: '#1f2030', breit: 12, druck: .75 }); b.linie([[x + 40, y + 190], [x + 170, y + 40]], '#8d99bd', 12, { druck: .5 }); b.linie([[x + 74, y + 196], [x + 190, y + 60]], '#8d99bd', 7, { druck: .45 });
    b.linie([[x + w + 6, y + h - 10], [x + w + 22, y + h + 60], [x + w + 8, y + h + 90], [x + w + 26, y + h + 70], [x + w + 12, y + h + 40]], F.dunkel, 5);
    /* Tafel */
    const t = TAFEL; b.kasten(t.x - 22, 170, 18, 596, '#c5c4bd', { druck: .5 }); b.kasten(t.x + t.b + 4, 170, 18, 590, '#c5c4bd', { druck: .5 });
    b.kasten(t.x, t.y, t.b, t.h, F.tafel, { breit: 15, druck: .78, lagen: 2, dick: 4.4, unter: .85 }); b.linie([[t.x + 10, t.y + 10], [t.x + t.b - 10, t.y + 10], [t.x + t.b - 10, t.y + t.h - 8], [t.x + 10, t.y + t.h - 8], [t.x + 10, t.y + 10]], '#8d8f88', 3, { weich: false });
    b.linie([[t.x + 130, t.y + 250], [t.x + 330, t.y + 220]], '#7b8781', 34, { druck: .34 }); b.linie([[t.x + 300, t.y + 60], [t.x + 520, t.y + 90]], '#7b8781', 30, { druck: .3 });
    /* Timer und Ampel kleben oben links auf der Tafel */
    b.kasten(t.x + 18, t.y + 18, 62, 66, '#f7f3e6', { dick: 3, druck: .3 }); b.rund(t.x + 49, t.y + 51, 22, 22, '#f7f3e6', { dick: 2.4 }); b.rund(t.x + 49, t.y + 51, 7, 7, '#79b4d8', { dick: 2 });
    b.kasten(t.x + 22, t.y + 96, 54, 130, '#fbf8ee', { dick: 3, druck: .25 });
    return b;
  }
  const ablage = () => new Blatt(15).kasten(TAFEL.x - 6, TAFEL.y + TAFEL.h - 2, TAFEL.b + 12, 17, '#d7d3cb', { dick: 3.4, breit: 6, winkel: 0 });

  /* ---------- Wand 3: Waschbecken, Tür, Whiteboard ---------- */
  function tuerwand() {
    const b = new Blatt(13, [3400, -240, 4900, 1320]); raum(b, 3400, 4900);
    lampe(b, 3800, 4, 90, -30); lampe(b, 4560, 4, 90, 30); luefter(b, 4190, -14);
    b.kasten(3470, 82, 470, 686, F.limette, { breit: 12 }); b.kasten(3470, 300, 470, 250, '#4a4656', { breit: 11 }); b.linie([[3706, 88], [3706, 296]], STRICH, 3.2); [[3688, 276], [3724, 276]].forEach(([x, y]) => b.rund(x, y, 6, 6, '#d9d4c6', { dick: 2 }));
    /* Spiegel: darin die dunklen Fenster */
    b.kasten(3592, 316, 336, 196, '#bfd2cf', { breit: 11, druck: .45 }); [[3618, 90], [3726, 74], [3818, 88]].forEach(([x, w]) => b.kasten(x, 342, w, 80, F.nacht, { strich: '#f3eedf', dick: 5, breit: 9 })); b.kasten(3596, 452, 328, 56, '#a9bf6a', { strich: null, breit: 9, druck: .6 }); b.linie([[3610, 500], [3676, 330]], '#f4f7ee', 9, { druck: .5 });
    b.kasten(3500, 430, 34, 62, '#f7f3e6', { druck: .2 }); b.kasten(3546, 440, 26, 52, '#cfe0ef', { druck: .5 });
    b.kasten(3458, 548, 494, 20, '#4a4656', { breit: 6 }); b.linie([[3706, 572], [3706, 762]], STRICH, 3.2); [[3688, 640], [3724, 640]].forEach(([x, y]) => b.rund(x, y, 7, 7, '#d9d4c6', { dick: 2 }));
    /* offene Tür zum orangen Gang */
    b.kasten(4010, 138, 268, 636, F.tuer, { breit: 9, dick: 4 }); b.kasten(4026, 154, 236, 620, '#f0b152', { breit: 13, druck: .6, strich: null }); b.flaeche([[4026, 154], [4070, 210], [4070, 690], [4026, 774]], F.orange, { breit: 10, dick: 2.8 }); b.flaeche([[4026, 774], [4070, 690], [4262, 690], [4262, 774]], '#f3c069', { breit: 10, dick: 2.8, winkel: 0 }); b.kasten(4070, 600, 192, 40, F.tuer, { breit: 8, dick: 2.8 }); b.kasten(4168, 240, 34, 250, '#5d4a6b', { breit: 7, dick: 3 });
    b.kasten(3966, 452, 26, 40, '#fbf8ee', { dick: 2.8, druck: .2 });
    /* Whiteboard mit Aushängen */
    b.kasten(4420, 214, 440, 296, '#fffdf6', { druck: .12, dick: 4.2 });
    [[4436, 232, 60, 82, '#cfe0ef'], [4436, 326, 60, 70, '#f2d9c0'], [4436, 408, 60, 84, '#dfe9c3']].forEach(([x, y, w, h, f]) => { b.kasten(x, y, w, h, f, { dick: 2.4, druck: .5 }); for (let i = 1; i < 5; i++) b.linie([[x + 9, y + h * i / 5], [x + w - 9 - (i % 2) * 12, y + h * i / 5]], '#6f6a80', 2.6, { weich: false, druck: .7 }); });
    return b;
  }
  /* Das Türblatt liegt vor dem Wichtel, der sich dahinter versteckt. */
  function tuerblatt() { const b = new Blatt(16); b.flaeche([[4262, 150], [4372, 122], [4372, 826], [4262, 776]], F.tuer, { breit: 10, druck: .9, winkel: 1.45, dick: 4 }); b.linie([[4290, 170], [4290, 780]], '#8d6450', 4, { druck: .6 }); b.linie([[4330, 150], [4330, 800]], '#8d6450', 4, { druck: .6 }); b.linie([[4284, 500], [4318, 502]], '#d7d3cb', 9); b.rund(4284, 500, 8, 8, '#d7d3cb', { dick: 2.2 }); return b; }
  const boardablage = () => new Blatt(17).kasten(4412, 508, 456, 14, '#c5c4bd', { dick: 3 });

  /* ---------- Wand 4: Garderobe, Regal, Sessel ---------- */
  const LOCH = [5330, 6210];
  function garderobenwand() {
    const b = new Blatt(14, [4900, -240, RUND, 1320]); raum(b, 4900, RUND);
    lampe(b, 5350, 4, 95, -40); lampe(b, 6110, 4, 95, 40); luefter(b, 5740, -16);
    b.kasten(4960, 236, 310, 250, '#fffdf6', { druck: .12, dick: 4 }); b.kasten(4954, 484, 322, 13, '#c5c4bd', { dick: 3 });
    b.flaeche([[LOCH[0], 78], [LOCH[1], 78], [LOCH[1], 772], [LOCH[0], 772]], F.limette, { breit: 15, dick: 4 }); b.linie([[LOCH[0], 340], [LOCH[1], 338]], '#7f9728', 3); b.linie([[LOCH[0], 560], [LOCH[1], 560]], '#7f9728', 3);
    for (let y = 104; y < 760; y += 22) for (let x = LOCH[0] + 22; x < LOCH[1] - 12; x += 22) b.linie([[x, y], [x + 1.5, y]], '#7f9728', 3.6, { weich: false, druck: .8 });
    for (let x = 5372; x < 6180; x += 74) { b.kasten(x - 7, 276, 14, 24, '#d7d3cb', { dick: 2.4 }); b.linie([[x, 282], [x + 10, 250]], F.grau, 7, { weich: false }); }
    b.kasten(6280, 236, 250, 250, '#fffdf6', { druck: .12, dick: 4 }); b.kasten(6274, 484, 262, 13, '#c5c4bd', { dick: 3 });
    return b;
  }

  /* ---------- Möbel ---------- */
  /* Schultisch, schräg von oben gesehen */
  function tisch(saat, x, y, w) {
    const b = new Blatt(saat); [x + 34, x + w - 46].forEach(a => { b.kasten(a, y + 8, 15, 150, F.grau, { breit: 6, dick: 3 }); b.flaeche([[a - 34, y + 156], [a + 46, y + 156], [a + 52, y + 168], [a - 40, y + 168]], F.dunkel, { dick: 3, breit: 5 }); });
    b.flaeche([[x + 46, y - 58], [x + w - 46, y - 58], [x + w, y], [x, y]], '#f8f3e6', { druck: .18, dick: 3.8 }); b.kasten(x, y, w, 13, '#d8d0bd', { dick: 3, breit: 5 }); b.linie([[x + w * .5, y - 56], [x + w * .5, y - 2]], '#b9b0a0', 2.6); return b;
  }
  /* Schwarzer Schulstuhl von hinten, mit dem Loch in der Lehne */
  function stuhl(saat, x, y) {
    const b = new Blatt(saat); b.linie([[x - 40, y - 60], [x - 62, y - 4], [x + 10, y - 2]], F.grau, 8); b.linie([[x + 40, y - 60], [x + 62, y - 4], [x - 10, y - 2]], F.grau, 8);
    b.flaeche([[x - 62, y - 78], [x + 62, y - 78], [x + 70, y - 56], [x, y - 48], [x - 70, y - 56]], '#35333f', { weich: true, breit: 7 });
    b.flaeche([[x - 58, y - 206], [x, y - 216], [x + 58, y - 206], [x + 62, y - 160], [x + 44, y - 96], [x + 34, y - 70], [x - 34, y - 70], [x - 44, y - 96], [x - 62, y - 160]], '#3d3b4a', { weich: true, breit: 9, druck: .9, dick: 4 });
    b.rund(x, y - 168, 21, 13, '#c9d48a', { dick: 3, druck: .35 }); b.linie([[x - 40, y - 190], [x - 46, y - 150]], '#77758a', 6, { druck: .6 }); return b;
  }
  function pult() {
    const b = new Blatt(31), x = 1480, y = 816; b.kasten(x + 20, y, 380, 112, '#d9d4c4', { druck: .35 }); b.kasten(x + 20, y, 130, 112, F.limetteDunkel, { breit: 9 }); b.rund(x + 130, y + 30, 7, 7, '#e9e2d0', { dick: 2 });
    b.flaeche([[x + 30, y - 52], [x + 420, y - 52], [x + 452, y], [x, y]], '#f8f3e6', { druck: .18, dick: 3.8 }); b.kasten(x, y, 452, 13, '#d8d0bd', { dick: 3, breit: 5 });
    /* Bildschirm, Pflanzen hinter der grünen Blende, Stiftehalter, Dokumentenkamera */
    b.linie([[x + 220, y - 76], [x + 220, y - 36]], '#35333f', 12); b.linie([[x + 190, y - 34], [x + 252, y - 34]], '#35333f', 9); b.kasten(x + 160, y - 160, 120, 88, '#35333f', { breit: 8 }); b.linie([[x + 176, y - 96], [x + 214, y - 148]], '#77758a', 7, { druck: .55 });
    for (let i = 0; i < 11; i++) halm(b, x + 44, y - 60, 46 + (i % 3) * 10, -2.9 + i * .27, i % 2 ? '#8c5a3c' : F.gruen, 9);
    for (let i = 0; i < 9; i++) { const a = -2.8 + i * .31, l = 32 + (i % 3) * 14, px = x + 112 + Math.cos(a) * l, py = y - 60 + Math.sin(a) * l; b.linie([[x + 112, y - 60], [px, py]], F.gruen, 3); b.rund(px, py, 11, 10, F.gruenHell, { dick: 2.4, breit: 5 }); }
    b.kasten(x + 12, y - 62, 140, 30, F.limette, { breit: 7 });
    [[306, F.rot], [318, '#3f7fc4'], [330, F.gruen]].forEach(([a, f]) => b.linie([[x + a, y - 50], [x + a + 5, y - 92]], f, 8, { weich: false })); b.kasten(x + 300, y - 62, 46, 34, F.holz, { breit: 6 });
    b.linie([[x + 404, y - 30], [x + 410, y - 92], [x + 388, y - 122]], '#d7d3cb', 11); b.kasten(x + 366, y - 34, 66, 18, '#ece7da', { druck: .3 }); b.flaeche([[x + 320, y - 136], [x + 402, y - 138], [x + 402, y - 114], [x + 344, y - 110], [x + 342, y - 98], [x + 324, y - 100]], '#ece7da', { druck: .3 }); return b;
  }
  function jacke() {
    const b = new Blatt(41), x = 6112, o = { weich: true, breit: 9, druck: .95, dick: 4 }, S = '#34323f', H = '#77758a';
    b.flaeche([[x - 34, 330], [x - 52, 352], [x - 74, 440], [x - 82, 520], [x - 52, 526], [x - 38, 450]], S, o); b.flaeche([[x + 34, 330], [x + 52, 352], [x + 72, 440], [x + 78, 516], [x + 50, 522], [x + 38, 450]], S, o);
    b.flaeche([[x - 14, 298], [x - 44, 334], [x - 46, 440], [x - 52, 556], [x, 564], [x + 52, 556], [x + 46, 440], [x + 44, 334], [x + 14, 298]], S, o);
    b.flaeche([[x - 22, 322], [x - 18, 290], [x, 278], [x + 18, 290], [x + 22, 322], [x, 338]], '#4a4759', o); b.linie([[x, 338], [x + 2, 440], [x, 556]], H, 4, { druck: .8 });
    b.linie([[x - 34, 480], [x - 18, 500]], H, 4); b.linie([[x + 34, 480], [x + 18, 500]], H, 4); b.linie([[x + 16, 372], [x + 34, 370]], '#f3eedf', 7); b.linie([[x - 80, 508], [x - 54, 514]], H, 4); b.linie([[x + 76, 504], [x + 52, 510]], H, 4); return b;
  }
  const REGAL = { x: 5630, b: 290, boden: [316, 432, 548, 664] };
  function regal() {
    const b = new Blatt(42), { x, b: w } = REGAL, h = F.holz; b.linie([[x + 14, 560], [x + w - 8, 440]], '#8d8577', 4, { weich: false }); b.linie([[x + 14, 440], [x + w - 8, 560]], '#8d8577', 4, { weich: false });
    REGAL.boden.forEach(y => b.flaeche([[x, y], [x + w, y], [x + w + 12, y + 13], [x - 10, y + 13]], h, { breit: 6, winkel: 0 })); [x - 16, x + w + 4].forEach(a => b.kasten(a, 250, 22, 548, h, { breit: 7, winkel: 1.5 })); for (let y = 270; y < 780; y += 26) [x - 5, x + w + 15].forEach(a => b.linie([[a, y], [a + 1, y]], F.holzDunkel, 5, { weich: false }));
    const buch = (a, u, bb, hh, f, s) => b.flaeche([[a + (s || 0), u - hh], [a + bb + (s || 0), u - hh], [a + bb, u], [a, u]], f, { breit: 6, dick: 3 });
    [[14, 22, 70, '#5b3a66'], [37, 20, 64, '#7d2e5c'], [58, 18, 60, '#f1ebdc']].forEach(([a, c, d, f]) => buch(x + a, 316, c, d, f)); [[12, 18, 74, '#cfe0ef'], [31, 16, 80, '#f5cf52'], [48, 20, 82, '#3f7fc4'], [69, 18, 70, '#f1ebdc'], [88, 14, 72, '#35333f'], [103, 14, 76, '#e07a33', -8]].forEach(([a, c, d, f, s]) => buch(x + a, 432, c, d, f, s));
    b.kasten(x + 140, 344, 74, 86, '#2f9a94', { breit: 7 }); b.kasten(x + 152, 356, 50, 62, '#fffdf6', { dick: 2.6, druck: .12 });
    b.kasten(x + 10, 494, 74, 52, '#3b7fc9', { breit: 7 }); b.kasten(x + 92, 476, 62, 70, '#f7f3e6', { druck: .2 }); [[104, '#3f7fc4'], [122, '#7a4fa0']].forEach(([a, f]) => b.linie([[x + a, 530], [x + a + 8, 506], [x + a + 16, 530]], f, 5, { weich: false }));
    for (let i = 0; i < 15; i++) halm(b, x + 116, 284, 60 + (i % 4) * 10, -3.05 + i * .21, i % 3 ? F.gruen : F.gruenHell, 7); topf(b, x + 116, 314, 40, 34, '#b5603f');
    for (let i = 0; i < 13; i++) halm(b, x + 188, 274, 84 + (i % 4) * 14, -2.75 + i * .2, i % 2 ? F.gruenHell : F.gruen, 6); topf(b, x + 188, 314, 26, 44, '#b5603f'); topf(b, x + 250, 314, 34, 52, '#f1ebdc');
    topf(b, x + 248, 430, 24, 40, '#a33a3f'); for (let i = 0; i < 8; i++) halm(b, x + 240, 494, 40 + (i % 3) * 12, -2.9 + i * .34, '#4b6a44', 8); topf(b, x + 240, 546, 34, 56, '#c9664f'); return b;
  }
  /* Ranke der Hängepflanze rechts am Regal: daran schaukelt ein Wichtel */
  const RANKE = [REGAL.x + REGAL.b + 40, 262];
  function ranke() { const b = new Blatt(45), [x, y] = RANKE; b.linie([[x - 64, y + 4], [x - 30, y - 16], [x, y], [x + 8, y + 90], [x - 6, y + 180], [x + 4, y + 250]], '#5d4a6b', 5); for (let i = 0; i < 9; i++) { const a = y + 10 + i * 27, v = i % 2 ? 1 : -1, c = x + Math.sin(i) * 6; b.flaeche([[c, a], [c + v * 16, a - 9], [c + v * 32, a + 5], [c + v * 14, a + 10]], i % 3 ? '#4b6a44' : '#6b4a72', { weich: true, dick: 2.6, breit: 5 }); } return b; }
  /* Der Sessel steht links vom Regal, die Jacke hängt rechts davon */
  const SESSEL = 5474;
  function sessel(teil) {
    const b = new Blatt(teil === 'hinten' ? 43 : 44), x = SESSEL, R = F.rot, D = '#a52c2c';
    if (teil === 'hinten') { b.flaeche([[x - 96, 610], [x - 84, 536], [x - 30, 516], [x + 30, 516], [x + 84, 536], [x + 96, 610], [x + 92, 730], [x - 92, 730]], R, { weich: true, breit: 11, druck: .92, dick: 4.2, lagen: 2 }); b.linie([[x - 2, 534], [x, 620], [x - 2, 690]], D, 4); [[-42, 590], [42, 590], [0, 570]].forEach(([a, y]) => b.rund(x + a, y, 5, 5, D, { dick: 2.4 })); return b; }
    b.flaeche([[x - 86, 704], [x, 690], [x + 86, 704], [x + 88, 744], [x - 88, 744]], '#de554a', { weich: true, breit: 9, druck: .9 }); b.kasten(x - 92, 738, 184, 70, R, { breit: 11, druck: .92, lagen: 2 });
    [-1, 1].forEach(v => { b.linie([[x + v * 104, 808], [x + v * 104, 832]], F.holzDunkel, 12, { weich: false }); b.flaeche([[x + v * 84, 668], [x + v * 138, 668], [x + v * 138, 812], [x + v * 84, 814]], R, { breit: 10, druck: .92, dick: 4.2 }); b.rund(x + v * 111, 666, 29, 24, '#de554a', { dick: 3.4 }); }); return b;
  }
  const kleintopf = (saat, x, farbe, art) => { const b = new Blatt(saat); if (art === 'zwiebel') { b.linie([[x, SIMS - 44], [x + 2, SIMS - 92]], F.gruenHell, 13); b.linie([[x - 8, SIMS - 44], [x - 14, SIMS - 74]], F.gruen, 8); } else for (let i = 0; i < 11; i++) halm(b, x, SIMS - 44, (art === 'klein' ? 22 : 40) + (i % 3) * 9, -2.95 + i * .28, i % 2 ? F.gruen : F.gruenHell, 6); topf(b, x, SIMS + 2, art === 'klein' ? 24 : 34, art === 'klein' ? 42 : 56, farbe); return b; };
  function gesichtstopf() { const b = kleintopf(51, 262, '#efe0bd'); [[250, 541], [276, 541]].forEach(([x, y]) => { b.rund(x, y, 8, 8, '#fffdf6', { dick: 2.2 }); b.linie([[x + 2, y], [x + 3, y]], STRICH, 5, { weich: false }); }); b.linie([[250, 557], [263, 564], [278, 557]], STRICH, 3); return b; }
  const BECKEN = { x: 3790, y: 548 };
  function becken() { const b = new Blatt(53), { x } = BECKEN; b.flaeche([[x - 96, 544], [x + 96, 544], [x + 84, 590], [x + 50, 602], [x - 50, 602], [x - 84, 590]], '#dcd9d0', { druck: .4, dick: 4 }); b.linie([[x - 84, 556], [x + 84, 556]], '#9c988d', 4); return b; }
  function hahn() { const b = new Blatt(55), x = BECKEN.x + 60; b.linie([[x, 546], [x, 506], [x - 8, 492], [x - 30, 492], [x - 34, 510]], STRICH, 15); b.linie([[x, 546], [x, 506], [x - 8, 492], [x - 30, 492], [x - 34, 510]], '#d7d3cb', 10); b.linie([[x + 12, 488], [x - 8, 484]], '#d7d3cb', 7); return b; }

  /* Drehstuhl am Pult: Fuß bleibt stehen, Sitz und Lehne drehen sich */
  const STUHL = { x: 2050, y: 872, sitz: 788 };
  function stuhlfuss() { const b = new Blatt(57), { x, y } = STUHL; b.linie([[x, y - 70], [x, y - 22]], F.grau, 11, { weich: false }); [[-58, -4], [-30, 8], [30, 8], [58, -4]].forEach(([a, c]) => { b.linie([[x, y - 24], [x + a, y + c - 6]], F.grau, 9, { weich: false }); b.rund(x + a, y + c, 8, 8, F.dunkel, { dick: 2.4 }); }); return b; }
  const stuhlsitz = () => new Blatt(58).flaeche([[STUHL.x - 58, STUHL.sitz], [STUHL.x + 58, STUHL.sitz], [STUHL.x + 52, STUHL.sitz + 18], [STUHL.x - 52, STUHL.sitz + 18]], '#3d3b4a', { weich: true, breit: 6, druck: .92 });
  const stuhllehne = () => { const b = new Blatt(59), { x, sitz: y } = STUHL; b.linie([[x - 48, y + 4], [x - 62, y - 30]], F.dunkel, 10); b.flaeche([[x - 66, y - 104], [x - 42, y - 110], [x - 38, y - 24], [x - 60, y - 20]], '#3d3b4a', { weich: true, breit: 7, druck: .92 }); return b; };

  /* ---------- Was die Wichtel verstellen: Zifferblatt, Ampel ---------- */
  function uhr() { const [x, y, r] = UHR, b = new Blatt(61); b.rund(x, y, r, r, '#fffdf6', { dick: 8, druck: .12, strich: '#2c2b38' }); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283, a = i % 3 ? .78 : .68; b.linie([[x + Math.cos(w) * r * a, y + Math.sin(w) * r * a], [x + Math.cos(w) * r * .86, y + Math.sin(w) * r * .86]], STRICH, i % 3 ? 3.4 : 5.5, { weich: false }); } return b; }
  const zeiger = (l, d, s) => { const [x, y] = UHR, b = new Blatt(s); b.linie([[x, y + 10], [x, y - l]], '#2c2b38', d, { weich: false }); b.rund(x, y, 5, 5, '#2c2b38', { dick: 2 }); return b; };
  const ampel = (i, an) => { const t = TAFEL, f = [['#f0b7ae', '#ea3b2c'], ['#f4dfae', '#f7b416'], ['#c3d9b4', '#37a546']][i][an ? 1 : 0], b = new Blatt(66 + i * 2 + (an ? 1 : 0)); b.rund(t.x + 49, t.y + 120 + i * 41, 16, 16, f, { dick: 2.8, druck: an ? .98 : .4, breit: 5, lagen: an ? 2 : 1 }); return b; };

  /* ---------- Blumen auf der Fensterbank: wachsen und blühen, solange es leise ist, und ziehen sich bei Lärm zurück ----------
     Jede Blume: Fußpunkt im Topf, Neigung, Höhe, Art, Farbe, Vorsprung (wer zuerst aufgeht) */
  const BLUMEN = [[1000, 534, -3, 262, 'sonne', '#f7c22e', 0], [988, 534, -19, 150, 'stern', '#f08a4b', .16], [1014, 534, 17, 176, 'stern', '#f6f1ff', .1], [1330, 542, 0, 182, 'tulpe', '#e2468c', .04], [1318, 542, -17, 138, 'tulpe', '#f2b92f', .14], [1342, 542, 18, 146, 'tulpe', '#8f5fc4', .2]];
  function stiel(i) {
    const [x, y, , h, art] = BLUMEN[i], b = new Blatt(120 + i), d = art === 'sonne' ? 9 : 7; b.linie([[x, y], [x + 3, y - h * .5], [x, y - h]], STRICH, d + 5); b.linie([[x, y], [x + 3, y - h * .5], [x, y - h]], '#4c8f3a', d);
    [[.3, 1], [.52, -1]].forEach(([q, v]) => { const g = art === 'sonne' ? 1.25 : .9, a = y - h * q; b.flaeche([[x + 2, a], [x + v * 20 * g, a - 22 * g], [x + v * 46 * g, a - 20 * g], [x + v * 28 * g, a - 2]], '#63a844', { weich: true, dick: 3, breit: 5 }); }); return b;
  }
  function bluete(i) {
    const [x, y, , h, art, farbe] = BLUMEN[i], b = new Blatt(130 + i), v = y - h;
    if (art === 'tulpe') { b.flaeche([[x - 20, v - 40], [x - 8, v - 26], [x, v - 46], [x + 8, v - 26], [x + 20, v - 40], [x + 22, v - 10], [x, v + 6], [x - 22, v - 10]], farbe, { dick: 3.6, breit: 6, lagen: 2 }); return b; }
    const n = art === 'sonne' ? 12 : 6, r = art === 'sonne' ? 50 : 29, w = art === 'sonne' ? 11 : 12;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, c = Math.cos(a), s = Math.sin(a); b.flaeche([[x + c * 8, v + s * 8], [x + c * r * .6 - s * w, v + s * r * .6 + c * w], [x + c * r, v + s * r], [x + c * r * .6 + s * w, v + s * r * .6 - c * w]], farbe, { weich: true, dick: 3, breit: 5 }); }
    b.rund(x, v, r * .42, r * .42, art === 'sonne' ? '#7a4a24' : '#f3bd2e', { dick: 3.4, breit: 5, lagen: 2 }); return b;
  }
  const garten = {
    w: 0, ziel: 0,
    leer() { this.w = this.ziel = 0; },
    hoere(dt, s) { const laut = s.laut || s.phase === 'laut'; this.ziel = Math.max(0, Math.min(1, this.ziel + (laut ? -dt / 9 : dt / 150))); },
    zeichne(zeit, d) {
      this.w += (this.ziel - this.w) * Math.min(1, d * 2.2); const glatt = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      BLUMEN.forEach(([, , neigung, h, , , vor], i) => {
        const q = (this.w - vor) / (1 - vor), hoch = .06 + .94 * glatt(q / .72), auf = glatt((q - .55) / .4), wiegt = Figur.RUHIG ? 0 : Math.sin(zeit * .9 + i * 1.7) * 2.2 * hoch, n = (neigung + wiegt) * Math.PI / 180;
        gsap.set(Buehne.lagen['stiel' + i], { scaleY: hoch, scaleX: .5 + .5 * hoch, rotation: neigung + wiegt });
        gsap.set(Buehne.lagen['bluete' + i], { x: Math.sin(n) * h * hoch, y: h - Math.cos(n) * h * hoch, rotation: neigung + wiegt * 2, scaleX: hoch * (.2 + .8 * auf), scaleY: hoch * (.42 + .58 * auf) });
      });
    }
  };

  const TISCHE = [[560, 930, 470], [1060, 930, 400], [2560, 930, 470], [3120, 930, 440], [4480, 930, 470], [5040, 930, 430], [6230, 930, 480]];
  window.Level.klassenzimmer = {
    F, RUND, UHR, TAFEL, SIMS, REGAL, DISPLAY, RANKE, BECKEN, TISCHE, STUHL,
    landschaft() {
      Buehne.rundum(RUND); Buehne.staffel(.5, .66);
      return [
        { id: 'nacht', tiefe: 1, bogen: nacht() }, { id: 'fensterwand', tiefe: 2, bogen: fensterwand() }, { id: 'tafelwand', tiefe: 2, bogen: tafelwand() }, { id: 'tuerwand', tiefe: 2, bogen: tuerwand() }, { id: 'garderobe', tiefe: 2, bogen: garderobenwand() },
        { id: 'uhr', tiefe: 4, bogen: uhr() }, { id: 'stunde', tiefe: 5, bogen: zeiger(28, 7, 62), fuss: [UHR[0], UHR[1]] }, { id: 'minute', tiefe: 6, bogen: zeiger(43, 5, 63), fuss: [UHR[0], UHR[1]] },
        ...[0, 1, 2].flatMap(i => [{ id: 'ampel' + i + 'aus', tiefe: 5, bogen: ampel(i, false) }, { id: 'ampel' + i, tiefe: 6, bogen: ampel(i, true), zu: i !== 2 }]),
        { id: 'ablage', tiefe: 7, bogen: ablage() }, { id: 'boardablage', tiefe: 7, bogen: boardablage() }, { id: 'tuerblatt', tiefe: 820, bogen: tuerblatt() },
        { id: 'topf1', tiefe: 12, bogen: gesichtstopf(), fuss: [262, SIMS] }, { id: 'topf2', tiefe: 12, bogen: kleintopf(52, 1000, '#a9abb0', 'zwiebel'), fuss: [1000, SIMS] }, { id: 'topf3', tiefe: 12, bogen: kleintopf(54, 1330, '#d8437c', 'klein'), fuss: [1330, SIMS] },
        ...BLUMEN.flatMap(([x, y, , h], i) => [{ id: 'stiel' + i, tiefe: 10, bogen: stiel(i), fuss: [x, y] }, { id: 'bluete' + i, tiefe: 11, bogen: bluete(i), fuss: [x, y - h] }]),
        { id: 'hahn', tiefe: 13, bogen: hahn() }, { id: 'becken', tiefe: 16, bogen: becken() }, { id: 'jacke', tiefe: 14, bogen: jacke(), fuss: [6112, 280] }, { id: 'regal', tiefe: 10, bogen: regal() }, { id: 'ranke', tiefe: 13, bogen: ranke(), fuss: RANKE },
        { id: 'sessel1', tiefe: 790, bogen: sessel('hinten'), fuss: [SESSEL, 820] }, { id: 'sessel2', tiefe: 800, bogen: sessel('vorn'), fuss: [SESSEL, 820] },
        { id: 'stuhlfuss', tiefe: 860, bogen: stuhlfuss() }, { id: 'stuhllehne', tiefe: 861, bogen: stuhllehne(), fuss: [STUHL.x, STUHL.sitz] }, { id: 'stuhlsitz', tiefe: 862, bogen: stuhlsitz(), fuss: [STUHL.x, STUHL.sitz] },
        ...[Wichtelei.formel, Wichtelei.fenster, Wichtelei.board].map(k => ({ id: k.id, tiefe: 3, bogen: k })),
        { id: 'pult', tiefe: 918, bogen: pult() },
        ...TISCHE.map(([x, y, w], i) => ({ id: 'tisch' + i, tiefe: 930, bogen: tisch(70 + i, x, y, w) })),
        ...TISCHE.flatMap(([x, y, w], i) => [.27, .73].map((q, k) => ({ id: 'stuhl' + i + k, tiefe: 1072, bogen: stuhl(90 + i * 2 + k, x + w * q, y + 146) })))
      ];
    },
    /* Wer wo sein Unwesen treibt. Ohne platz: unterwegs, immer dort, wo die Kamera gerade hinschaut. */
    tiere: [
      { art: 'tafelwichtel', platz: { x: 3100, y: 500, blick: -1 } },
      { art: 'topfwichtel', platz: { x: 262, y: 575, blick: 1 } },
      { art: 'fensterwichtel', platz: { x: 700, y: 575, blick: 1 } },
      { art: 'schwammwichtel', platz: { x: 1260, y: 908, blick: 1 } },
      { art: 'drehwichtel', platz: { x: 2050, y: 788, blick: 1 } },
      { art: 'uhrenwichtel', platz: { x: 2110, y: 298, blick: -1 } },
      { art: 'ampelwichtel', platz: { x: 2850, y: 500, blick: -1 } },
      { art: 'badewichtel', platz: { x: 3780, y: 600, blick: 1 } },
      { art: 'lichtwichtel', platz: { x: 3938, y: 549, blick: 1 } },
      { art: 'kritzelwichtel', platz: { x: 4560, y: 508, blick: 1 } },
      { art: 'jackenwichtel', platz: { x: 6112, y: 332, blick: 1 } },
      { art: 'kistenwichtel', platz: { x: 5760, y: 880, blick: 1 } },
      { art: 'lianenwichtel', platz: { x: 5960, y: 480, blick: 1 } },
      { art: 'huepfwichtel', platz: { x: 5474, y: 706, blick: 1 } },
      { art: 'sternwichtel', platz: { x: 1180, y: 575, blick: 1 } },
      { art: 'floetenwichtel', platz: { x: 1450, y: 575, blick: 1 } },
      { art: 'computerwichtel', platz: { x: 1700, y: 658, blick: 1 } },
      { art: 'malerwichtel', platz: { x: 5080, y: 486, blick: 1 } },
      { art: 'zettelwichtel', platz: { x: 6370, y: 488, blick: 1 } },
      { art: 'buecherwichtel', platz: { x: 5700, y: 664, blick: 1 } },
      { art: 'schlafwichtel', platz: { x: 5830, y: 790, blick: 1 } },
      { art: 'teewichtel', platz: { x: 3560, y: 549, blick: 1 } },
      { art: 'kekswichtel', platz: { x: 600, y: 908, blick: 1 } },
      { art: 'jonglierwichtel', platz: { x: 795, y: 908, blick: 1 } },
      { art: 'trommelwichtel', platz: { x: 2795, y: 908, blick: 1 } },
      { art: 'turmwichtel', platz: { x: 3340, y: 908, blick: 1 } },
      { art: 'lupenwichtel', platz: { x: 3165, y: 908, blick: 1 } },
      { art: 'zauberwichtel', platz: { x: 4715, y: 908, blick: 1 } },
      { art: 'turnwichtel', platz: { x: 5255, y: 908, blick: 1 } },
      { art: 'ballonwichtel', platz: { x: 6470, y: 908, blick: 1 } },
      { art: 'schildwichtel', platz: { x: 80, y: 908, blick: 1 } },
      { art: 'stelzenwichtel' },
      { art: 'fliegerwichtel' },
      { art: 'wichtelkoenig', selten: true },
      { art: 'schulgespenst', selten: true, geduld: [8, 25] }
    ],

    /* ---------- Kamera: dreht sich langsam, hält bei Lärm an, lässt sich mit Finger oder Maus ziehen ---------- */
    tempo: Figur.RUHIG ? 0 : 26,
    fertig() {
      const L = this, el = document.getElementById('fenster'), schirm = document.createElement('div'); schirm.id = 'abend'; el.insertBefore(schirm, document.getElementById('messer'));
      let v = 0, ruht = 0, zieht = null, seit = 0, b = false;
      document.fonts.load('40px Kreide').then(() => Wichtelei.formel.zeichne());
      Buehne.schwenke(2180);
      el.addEventListener('pointerdown', e => { if (e.target.closest('button, input, form, section, label, a')) return; zieht = { x: e.clientX, kam: Buehne.kam }; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => { if (zieht) { Buehne.schwenke(zieht.kam - (e.clientX - zieht.x) / Buehne.skala); ruht = 6; v = 0; } });
      ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { zieht = null; }));
      addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key) || e.target.closest('input')) return; Buehne.schwenke(Buehne.kam + (e.key === 'ArrowLeft' ? -60 : 60)); ruht = 6; v = 0; });
      gsap.ticker.add((zeit, dt) => {
        const s = LR_spiel(), d = Math.min(.1, dt / 1000), steht = gsap.globalTimeline.paused(); if (!steht) garten.zeichne(zeit, d); ruht = Math.max(0, ruht - d);
        const ziel = zieht || ruht || steht || (s && s.laeuft && s.phase === 'laut') ? 0 : L.tempo; v += (ziel - v) * Math.min(1, d * 1.6);
        if (v > .2) Buehne.schwenke(Buehne.kam + v * d);
        if (!steht && !Figur.RUHIG && (seit += d) > .18) { seit = 0; b = !b; Buehne.el.classList.toggle('wechsel', b); }
      });
    },
    takt(dt, s) { garten.hoere(dt, s); },
    beginne() { garten.leer(); Wichtelei.alles(); this.erster = true; Buehne.schwenke(2180); },
    /* Abstand zur Bildmitte auf dem kürzesten Weg, positiv = kommt noch ins Bild */
    weite(x) { const d = x - Buehne.kam - 960; return d - RUND * Math.round(d / RUND); },
    sichtbar(b) { return !b.e.platz || Math.abs(this.weite(b.t.ort.x)) < 860; },
    waehle(frei) {
      if (!frei.length) return; if (this.erster) { this.erster = false; return frei.find(b => b.e.art === 'tafelwichtel') || frei[0]; } const kosten = b => { if (!b.e.platz) return 260 + Math.random() * 900; const d = this.weite(b.e.platz.x); return (d < -650 ? -d * 2.2 : Math.abs(d - 250)) + Math.random() * 380; };
      return frei.map(b => [kosten(b), b]).sort((a, b) => a[0] - b[0])[0][1];
    }
  };
  const LR_spiel = () => window.LR && window.LR.spiel;
})();
