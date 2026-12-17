/* Level 1: die Rhön. Pausenhof der Ignaz-Reder-Realschule Mellrichstadt.
   landschaft() liefert die Lagen von hinten nach vorn, tiere ist die Besetzungsliste.
   Bühne: 1920 × 1080. Gezeichnet wird darüber hinaus, damit 4:3 und sehr breite Bilder gefüllt sind. */
(function () {
  'use strict';
  const P = Papier, HOR = 610, L = -340, R = 2260, O = -260, U = 1300;
  const RAHMEN = [L, O, R, U];
  const NEST = { x: 1560, y: 345 };

  const F = {
    himmel: '#bcd9de',
    fern: '#8fb1ac', kuppe: '#a9b877', kuppeHell: '#c2c784', wiese: '#93b15c', raps: '#f2c62f', raps2: '#e5b21f',
    wald: '#4d7350', wald2: '#3f6146', laub: ['#7da04a', '#6a9147', '#5a8345', '#8cab52', '#4f7a44'], blut: '#7c3b3a',
    putz: '#f6f1e4', putzS: '#e2dccd', ziegel: '#c6583a', ziegelS: '#b24a31', ziegelL: '#8f3826', schiefer: '#414a50',
    glas: '#3d4c56', glasHell: '#7f9aa3', stein: '#cdb691', steinS: '#a98f6c',
    beton: '#b9bbb7', gewebe: '#8e9596', grau: '#d0d2ce', grauS: '#b9bcb9', band: '#333c42',
    blech: '#93abb8', holz: '#5b3d2b', 
    asphalt: '#8b9096', pflaster: '#c4b099', strasse: '#a2a5a7', rasen: '#86a94f', hecke: '#567f3e', kies: '#bdbcb6', latte: '#c08a52'
  };

  /* Fluchtende Wand: u läuft die Wand entlang (0–1), v ist die Höhe über dem Horizont bei Maß 1. */
  function flucht(xa, sa, xb, sb) {
    return (u, v) => {
      const s = 1 / ((1 - u) / sa + u / sb);
      return [xa + (xb - xa) * (s - sa) / (sb - sa), HOR + v * s, s];
    };
  }
  const feld = (w, u0, u1, v0, v1) => [w(u0, v0), w(u1, v0), w(u1, v1), w(u0, v1)];
  const mitte = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const rechteck = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const xy = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const zug = p => 'M' + p.map(xy).join('L');

  /* Weißes Sprossenfenster in beliebiger Schräge. e = vier Ecken. */
  function sprossen(b, e, quer) {
    const s = Math.abs(e[1][0] - e[0][0]) / 34, q = quer || 2;
    b.vieleck(e, F.glas, {
      rand: 3.2, schatten: .25, zitter: .6, schritt: 200,
      innen: `<path d="${zug([e[0], mitte(e[0], e[1], .7), mitte(e[3], e[2], .3), e[3]])}Z" fill="${F.glasHell}" opacity=".5"/>`
    });
    tiefschatten(b, [e[0], e[1], mitte(e[1], e[2], .14), mitte(e[0], e[3], .14)], .5);
    let d = zug([mitte(e[0], e[1], .5), mitte(e[3], e[2], .5)]);
    for (let i = 1; i < q; i++) d += zug([mitte(e[0], e[3], i / q), mitte(e[1], e[2], i / q)]);
    b.roh(`<path d="${d}" stroke="${P.RAND}" stroke-width="${Math.max(1.8, 3 * s)}" fill="none"/>`);
  }

  /* Ziegelreihen auf einer Dachfläche; dach(u, w): u entlang, w von Traufe (0) zu First (1). */
  function ziegel(b, dach, n) {
    let s = '';
    for (let i = 1; i < n; i++) {
      const p = [];
      for (let k = 0; k <= 8; k++) p.push(dach(k / 8, i / n));
      s += b.strich(p, F.ziegelL, 2.2, { deck: .42, zitter: 1 });
      s += b.strich(p.map(a => [a[0], a[1] - 4]), F.ziegelL, 5, { deck: .18, zitter: .6, strichel: '2 11' });
    }
    return s;
  }

  /* Dunkler Streifen unter Dachkanten und Vorsprüngen */
  function tiefschatten(b, e4, deck) {
    const id = 'ts' + Math.round(e4[0][0] * 7 + e4[0][1] * 13 + e4[1][0]);
    b.defs += `<filter id="${id}" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>`;
    b.roh(`<path d="${zug(e4)}Z" fill="#2a1d3c" opacity="${deck}" filter="url(#${id})"/>`);
  }
  /* Alles, was auf dem Hof steht, wirft seinen Schatten nach rechts vorn. */
  function schlagschatten(b) {
    b.defs += '<filter id="sg" filterUnits="userSpaceOnUse" x="-400" y="600" width="2700" height="500"><feGaussianBlur stdDeviation="7"/></filter>';
    const f = (p, o) => `<path d="${P.weich(p, true)}" fill="#231a2e" opacity="${o}"/>`, k = (p, o) => `<path d="${zug(p)}Z" fill="#231a2e" opacity="${o}"/>`;
    b.roh('<g filter="url(#sg)">' +
      k([[436, 694], [970, 706], [1290, 706], [1372, 748], [1010, 752], [470, 716]], .34) + k([[1340, 704], [1660, 704], [2300, 776], [2300, 826], [1690, 752], [1400, 738]], .34) +
      f([[940, 728], [1010, 724], [1076, 744], [1010, 760], [936, 748]], .3) +
      f([[636, 782], [700, 786], [740, 776], [850, 786], [866, 808], [760, 820], [708, 800], [640, 792]], .34) +
      f([[1264, 858], [1342, 868], [1390, 852], [1520, 866], [1536, 894], [1410, 904], [1350, 884], [1268, 870]], .34) +
      k([[1340, 872], [1400, 900], [1404, 920], [880, 922], [884, 900]], .42) + k([[1478, 856], [1800, 856], [1866, 884], [1850, 898], [1530, 896]], .44) +
      f([[-340, 930], [100, 900], [372, 800], [424, 812], [380, 856], [120, 930], [-340, 984]], .34) +
      f([[130, 1004], [300, 992], [372, 1006], [300, 1022], [150, 1018]], .4) + '</g>');
  }

  /* ---------- Himmel und Landschaft ---------- */

  function himmel() {
    const b = new P.Bogen(11, RAHMEN);
    b.roh(`<rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="${F.himmel}"/>`);
    b.defs += '<radialGradient id="so" gradientUnits="userSpaceOnUse" cx="180" cy="-120" r="1500"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".35" stop-color="#fff0c9" stop-opacity=".5"/><stop offset="1" stop-color="#fff0c9" stop-opacity="0"/></radialGradient><linearGradient id="hv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa9bd" stop-opacity=".5"/><stop offset=".6" stop-color="#6fa9bd" stop-opacity="0"/></linearGradient>';
    b.roh(`<rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="url(#hv)"/><rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="url(#so)"/>`);
    return b;
  }

  /* Wolken aus einer Heftseite: blaue Linien und der rote Rand. */
  function wolke(saat, x, y, w, rot) {
    const b = new P.Bogen(saat), r = b.rnd, h = w * .3;
    const pk = [[-.5, .42], [-.47, .05], [-.3, -.12], [-.2, -.52], [.04, -.62], [.17, -.22], [.34, -.3], [.48, .1], [.5, .42], [0, .47]]
      .map(p => [x + p[0] * w + (r() - .5) * 8, y + p[1] * h + (r() - .5) * 6]);
    let s = '';
    for (let i = -8; i < 9; i++) s += `<path d="M${x - w} ${y + i * 17 + w * .04}L${x + w} ${y + i * 17 - w * .04}" stroke="#8fb4cf" stroke-width="1.8" opacity=".75"/>`;
    s += `<path d="M${x + rot * w} ${y - h}L${x + rot * w + 9} ${y + h}" stroke="#d9766a" stroke-width="2.4" opacity=".8"/>`;
    b.form(P.weich(pk, true), '#fbfaf3', { rand: 3, schatten: 1.1, innen: s });
    return b;
  }

  const glocke = (x, m, b, h) => h * Math.exp(-Math.pow((x - m) / b, 2));
  /* flache, breite Kuppe statt spitzem Berg */
  const kuppe = (x, m, b, h) => h / (1 + Math.pow(Math.abs(x - m) / b, 3.4));

  /* Kuppen aus einer Wanderkarte: Höhenlinien folgen der Form des Berges. */
  function huegel(b, kamm, farbe, o) {
    o = Object.assign({ linien: 9, abstand: 17, hell: null, deck: .2, schatten: 1.2 }, o);
    const fein = [];
    for (let x = L - 30; x <= R + 30; x += 46) fein.push([x, kamm(x) + (b.rnd() - .5) * 2.5]);
    let s = '';
    if (o.hell) {
      const grenze = fein.map((p, i) => [p[0], p[1] + 52 + 16 * Math.sin(i * .9) + 9 * Math.sin(i * 2.3)]);
      s += `<rect x="${L - 30}" y="${O}" width="${R - L + 60}" height="${U - O}" fill="${o.hell}"/><path d="${P.weich(grenze, false)}L${R + 30} ${U}L${L - 30} ${U}Z" fill="${farbe}"/>`;
    }
    for (let i = 1; i <= o.linien; i++) {
      const linie = fein.map((p, k) => [p[0], p[1] + i * o.abstand * (1 + .3 * Math.sin(p[0] / 210 + i * .35)) + 3 * Math.sin(k * .8 + i)]);
      s += `<path d="${P.weich(linie, false)}" fill="none" stroke="#7a5a33" stroke-width="${i % 5 ? 1.4 : 2.6}" opacity="${o.deck}"/>`;
    }
    b.form(P.weich(fein, false) + `L${R + 30} ${U}L${L - 30} ${U}Z`, farbe, { rand: 4, schatten: o.schatten, innen: s, licht: .55 });
  }

  function waldstreifen(b, x0, x1, y, hoehe, farbe) {
    const r = b.rnd, p = [[x0 - 6, y(x0) + 5]];
    for (let x = x0; x <= x1; x += 13 + r() * 9) p.push([x, y(x) - hoehe * (.65 + r() * .6)], [x + 6 + r() * 4, y(x) - hoehe * (.35 + r() * .3)]);
    for (let x = x1; x >= x0; x -= 60) p.push([x, y(x) + 10 + r() * 5]);
    b.form(P.schnitt(p, r, { zitter: 1.5, schritt: 400 }), farbe, { rand: 2.4, schatten: .5 });
  }

  function berge() {
    const b = new P.Bogen(23, RAHMEN);
    huegel(b, x => 380 - kuppe(x, 640, 300, 120) - kuppe(x, 1320, 250, 176) - kuppe(x, -260, 260, 100) - kuppe(x, 2240, 200, 120), F.fern, { linien: 10, abstand: 15, deck: .24, schatten: .7 });
    const k2 = x => 440 - kuppe(x, 150, 270, 238) - kuppe(x, 1760, 300, 286) - glocke(x, 960, 260, 70);
    huegel(b, k2, F.kuppe, { hell: F.kuppeHell, linien: 15, abstand: 17, deck: .36 });
    /* Wald an den Flanken, die Kuppen bleiben kahl */
    waldstreifen(b, L, 30, x => k2(x) + 92, 34, F.wald);
    waldstreifen(b, 110, 470, x => k2(x) + 78, 36, F.wald2);
    waldstreifen(b, 1664, R, x => k2(x) + 92, 36, F.wald2);
    return b;
  }

  function felder() {
    const b = new P.Bogen(31, RAHMEN);
    huegel(b, x => 470 - glocke(x, 60, 420, 98) - glocke(x, 1800, 420, 206) + 7 * Math.sin(x / 90), F.wiese, { linien: 6, abstand: 15, deck: .13 });
    const raps = (pk, f) => {
      const xs = pk.map(p => p[0]), ys = pk.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      let s = '';
      for (let i = 0; i < 16; i++) s += `<path d="M${x0 + (x1 - x0) * i / 15} ${y0 - 5}L${x0 + (x1 - x0) * (i / 15 * 1.25 - .12)} ${y1 + 5}" stroke="#c9930f" stroke-width="2" opacity=".35"/>`;
      b.vieleck(pk, f, { rand: 3, schatten: .5, zitter: 2.5, innen: s });
    };
    raps([[-330, 428], [-120, 402], [-96, 450], [-340, 474]], F.raps2);
    raps([[166, 372], [326, 388], [352, 424], [172, 414]], F.raps);
    raps([[1548, 284], [1640, 258], [1688, 290], [1582, 318]], F.raps);
    raps([[1862, 276], [2040, 292], [2070, 340], [1850, 326]], F.raps);
    raps([[2090, 336], [R + 20, 368], [R + 20, 410], [2120, 380]], F.raps);
    waldstreifen(b, L, R, x => 520 + 10 * Math.sin(x / 130), 46, F.wald);
    return b;
  }

  function baum(b, x, y, rx, ry, farbe, schatten) {
    const r = b.rnd;
    let s = `<path d="${P.krone(x + rx * .22, y + ry * .34, rx * .98, ry * .86, r, 18, .06)}" fill="#1f2f1c" opacity=".13"/>`;
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28, q = Math.sqrt(r()) * .9, px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q, g = 5 + rx * .07;
      s += `<path d="M${xy([px, py])}q${g * .6} ${-g * .8} ${g * 1.6} ${-g * .1}q${-g * .7} ${g * .8} ${-g * 1.6} ${g * .1}z" fill="${i % 3 ? '#fff' : '#1f3a1c'}" opacity="${i % 3 ? .2 : .2}"/>`;
    }
    b.form(P.krone(x, y, rx, ry, r, Math.round(16 + rx / 12), .055), farbe, { rand: 3.2, schatten: schatten || 1, innen: s });
  }

  function dorf() {
    const b = new P.Bogen(47, RAHMEN), g = F.laub;
    b.roh(`<rect x="${L}" y="600" width="${R - L}" height="200" fill="#7f9d55"/>`);
    [[-300, 560, 120, 100, 2], [-150, 575, 90, 84, 0], [-40, 590, 70, 64, 1], [90, 585, 62, 66, 4], [405, 560, 78, 84, 0], [330, 590, 48, 50, 2],
     [990, 470, 90, 80, 1], [1320, 440, 96, 92, 2], [1440, 420, 74, 84, 0], [1706, 408, 60, 66, 4], [1896, 418, 70, 68, 3], [2010, 400, 86, 80, 2], [2120, 380, 80, 96, 1], [2230, 370, 90, 110, 0]
    ].forEach(t => baum(b, t[0], t[1], t[2], t[3], g[t[4]]));
    baum(b, 1802, 372, 70, 92, F.blut, 1.1);          /* die Blutbuche hinter dem Flachdachbau */
    /* kleine Bäume hinten an der Straße, unter der Brücke zu sehen */
    [[176, 636, 34, 30, 0], [232, 630, 30, 34, 2], [282, 640, 32, 28, 3]].forEach(a => baum(b, a[0], a[1], a[2], a[3], g[a[4]], .5));
    return b;
  }

  /* ---------- Schule ---------- */

  /* Schleppgaube: dunkle Wange, helles Fenster, Dachklappe. g = halbe Breite, w0/w1 = Höhe auf dem Dach */
  function gaube(b, wand, dach, u, g, w0, w1, hoehe, klappe) {
    const a = dach(u + g, w0), c = dach(u - g, w0), s = wand(u, 0)[2], h = hoehe * s;
    const a2 = [a[0], a[1] - h], c2 = [c[0], c[1] - h], d = dach(u - g, w1), e = dach(u + g, w1);
    b.vieleck([c, c2, d], F.schiefer, { rand: 2.4, schatten: .5, zitter: .5 });
    b.vieleck([a, c, c2, a2], F.schiefer, { rand: 2.6, schatten: .7, zitter: .5 });
    const f = [mitte(a, c, .22), mitte(a, c, .78), mitte(a2, c2, .78), mitte(a2, c2, .22)].map((p, k) => [p[0], p[1] + (k < 2 ? -7 : 10) * s]);
    b.vieleck(f, '#e8eeee', { rand: 0, schatten: 0, zitter: .4 });
    b.roh(`<path d="${zug([mitte(f[0], f[1], .5), mitte(f[3], f[2], .5)])}" stroke="${F.schiefer}" stroke-width="${2.4 * s}"/>`);
    b.vieleck([[a2[0] - 5, a2[1] + 4], [c2[0] + 6, c2[1] + 4], d, e], klappe, { rand: 2.6, schatten: .8, zitter: .6 });
  }

  /* Altbau am Hof: steiler Giebel zu uns, dahinter das lange Dach mit der Reihe dunkler Gauben */
  function altbau(b) {
    const w = flucht(970, 1, 430, .7);
    const trau = u => { const p = w(u, -166); return [p[0] - 15 * p[2], p[1]]; };
    const first = u => { const p = w(u, -446); return [p[0] + 155 * p[2], p[1]]; };
    const dach = (u, t) => mitte(trau(u), first(u), t);
    /* lange Seite zur Straße */
    b.vieleck(feld(w, 0, 1, -182, 100), F.putzS, { schatten: 1.2 });
    b.vieleck(feld(w, 0, 1, 72, 102), F.stein, { rand: 0, schatten: 0 });
    for (let i = 0; i < 8; i++) {
      const u = .05 + i * .117;
      sprossen(b, feld(w, u + .056, u, -126, -72));
      sprossen(b, feld(w, u + .056, u, -24, 34));
    }
    /* Giebelseite zum Hof */
    b.vieleck([[970, 432], [1127, 165], [1284, 430], [1284, 712], [970, 712]], F.putz, { schatten: 1.8, zitter: 1.8 });
    /* Steinsockel */
    let fu = '';
    for (let y = 672; y < 716; y += 15) fu += b.strich([[964, y + 5], [1290, y - 3]], F.steinS, 2, { deck: .6 });
    for (let i = 0; i < 8; i++) fu += `<rect x="${975 + b.rnd() * 280}" y="${662 + Math.floor(b.rnd() * 4) * 13}" width="26" height="12" fill="${i % 2 ? '#bd9f76' : '#dccaa8'}" opacity=".7"/>`;
    for (let i = 0; i < 26; i++) fu += `<path d="M${972 + b.rnd() * 308} ${665 + Math.floor(b.rnd() * 4) * 13}l1 14" stroke="${F.steinS}" stroke-width="2" opacity=".6"/>`;
    b.vieleck([[970, 676], [1060, 674], [1170, 664], [1284, 656], [1284, 716], [970, 716]], F.stein, { rand: 2.6, schatten: .4, innen: fu });
    tiefschatten(b, [w(0, -182), w(1, -182), w(1, -146), w(0, -140)], .34);
    tiefschatten(b, [[970, 432], [1127, 165], [1284, 430], [1284, 478], [1127, 214], [970, 482]], .3);
    /* Dach mit Ziegelreihen und Gauben */
    b.vieleck([dach(0, -.02), dach(0, 1.01), dach(1, 1), dach(1, 0)], F.ziegel, { schatten: 2, zitter: 1.8, innen: ziegel(b, dach, 13) });
    b.vieleck([[1119, 152], [1135, 150], [1304, 438], [1284, 446]], F.ziegelS, { rand: 3, schatten: 1.1, zitter: .9 });
    for (let i = 0; i < 7; i++) gaube(b, w, dach, .11 + i * .125, .036, .4, .72, 42, F.schiefer);
    sprossen(b, rechteck(1115, 224, 24, 32));
    [[1058, 322], [1162, 322], [1010, 436], [1108, 436], [1206, 436], [1010, 562], [1108, 562], [1206, 562]].forEach(p => sprossen(b, rechteck(p[0], p[1], 38, 54), 3));
  }

  function treppenhaus(b) {
    /* dunkler Durchgang, dann Metallgewebe, dann der Betonpfeiler */
    b.roh(`<path d="M1290 600h206v108h-206z" fill="#a9b48e"/><path d="M1290 664h206v44h-206z" fill="#b3a08a"/><path d="M1290 600h206v34q-100 8 -206 0z" fill="#4b5456"/><path d="M1290 600h16v108h-16zM1472 600h24v108h-24z" fill="#707a7c"/>`);
    b.vieleck([[1412, 684], [1468, 684], [1468, 692], [1412, 692]], F.latte, { rand: 1.6, schatten: .3, zitter: .5 });
    const netz = (x, y, w, h) => {
      let s = '';
      for (let i = -h; i < w + h; i += 7) s += `<path d="M${x + i} ${y}l${h} ${h}M${x + i} ${y + h}l${h} ${-h}" stroke="#6d7577" stroke-width="1" opacity=".5"/>`;
      [.34, .67].forEach(t => { s += `<path d="M${x} ${y + h * t}h${w}" stroke="#4f585b" stroke-width="7" opacity=".55"/><path d="M${x} ${y + h * t - 26}h${w}" stroke="#cdd2d1" stroke-width="2.4" opacity=".7"/>`; });
      b.vieleck(rechteck(x, y, w, h), F.gewebe, { schatten: 1, innen: s, zitter: 1 });
    };
    netz(1288, 374, 66, 256);
    netz(1400, 366, 92, 264);
    let s = '';
    for (let y = 368; y < 700; y += 58) s += b.strich([[1338, y], [1412, y - 2]], '#8f918d', 1.8, { deck: .6 });
    [[1360, 350], [1392, 350], [1360, 466], [1392, 466], [1360, 582], [1392, 582]].forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#7d7f7b"/>`; });
    b.vieleck([[1344, 322], [1406, 318], [1406, 708], [1344, 708]], F.beton, { schatten: 1.6, innen: s });
  }

  function flachdach(b) {
    const w = flucht(1640, 1, 2320, 1.55);
    /* Schultür unter dem weißen Kubus mit Eckfenstern */
    b.vieleck(rechteck(1486, 590, 164, 118), F.grauS, { schatten: .6 });
    b.vieleck(rechteck(1510, 612, 80, 95), '#f5d98b', { rand: 3, schatten: .4, zitter: .6, innen: `<path d="M1510 612h80v100h-80zM1550 606V712M1505 636H1595" fill="none" stroke="${F.band}" stroke-width="6"/>` });
    b.vieleck([[1482, 352], [1660, 338], [1660, 598], [1482, 596]], F.putz, { schatten: 1.8 });
    b.vieleck([[1476, 344], [1666, 329], [1666, 341], [1476, 356]], '#777f82', { rand: 2, schatten: .5, zitter: .6 });
    tiefschatten(b, [[1482, 352], [1660, 338], [1660, 362], [1482, 378]], .3);
    tiefschatten(b, [[1406, 340], [1482, 366], [1482, 640], [1406, 640]], .3);
    tiefschatten(b, [[1486, 594], [1650, 596], [1650, 626], [1486, 622]], .42);
    [[392, 386], [498, 494]].forEach(y => b.vieleck([[1560, y[0]], [1652, y[1]], [1652, y[1] + 30], [1560, y[0] + 28]], F.band, { rand: 2.8, schatten: .3, zitter: .5 }));
    /* zweistöckiger Trakt, kommt auf uns zu */
    b.vieleck(feld(w, 0, 1, -176, 100), F.grau, { schatten: 2 });
    b.vieleck(feld(w, 0, 1, -186, -172), '#6f777a', { rand: 2.6, schatten: .8, zitter: .9 });
    tiefschatten(b, feld(w, 0, 1, -174, -146), .32);
    b.roh(b.strich([w(.118, -172), w(.118, 100)], '#848b8d', 5));
    [[-128, -104], [-12, 12]].forEach(v => b.vieleck(feld(w, .03, .095, v[0], v[1]), F.band, { rand: 2.6, schatten: .3, zitter: .4 }));
    const fenster = (u0, u1, v0, v1, glas) => {
      let s = '';
      if (glas) for (let i = 0; i < 4; i++) {
        const a = u0 + (u1 - u0) * i / 4, c = u0 + (u1 - u0) * (i + 1) / 4;
        s += `<path d="${zug(feld(w, a + .004, c - .004, v0 + 5, v1 - 5))}Z" fill="#627a84"/>`;
        s += `<path d="${zug([w(a + .008, v1 - 5), w(a + .004, v0 + 5), w((a + c) / 2, v0 + 5)])}Z" fill="#b8cdd0" opacity=".55"/>`;
      } else for (let i = 1; i < 10; i++) {
        const v = v0 + (v1 - v0) * i / 10;
        s += b.strich([w(u0, v), w((u0 + u1) / 2, v), w(u1, v)], '#6c777d', 2.2, { deck: .8, zitter: .5 });
      }
      b.vieleck(feld(w, u0, u1, v0, v1), F.band, { rand: 3.2, schatten: .5, zitter: .8, innen: s });
    };
    fenster(.145, .35, -134, -70, true); fenster(.385, .645, -134, -70); fenster(.69, .95, -134, -70);
    fenster(.165, .335, -10, 52); fenster(.37, .56, -10, 52, true); fenster(.61, .93, -10, 52);
  }

  /* Altbau auf der anderen Straßenseite: rotbraunes Walmdach, cremefarbene Wand */
  function altbauLinks(b) {
    const w = flucht(140, 1, -380, 1.8);
    const trau = u => { const p = w(u, -184); return [p[0] + 12, p[1] + 4]; };
    const first = u => { const p = w(u, -346); return [p[0] - 98 * p[2], p[1]]; };
    const dach = (u, t) => mitte(trau(u), first(u), t);
    b.vieleck(feld(w, 0, 1, -190, 102), '#eee2c4', { schatten: 1.6 });
    b.vieleck(feld(w, 0, 1, 74, 104), F.stein, { rand: 0, schatten: 0 });
    for (let i = 0; i < 7; i++) {
      const u = .03 + i * .135;
      [[-150, -92], [-30, 34]].forEach(v => {
        b.vieleck(feld(w, u + .095, u, v[0], v[1]), F.glas, { rand: 2.8, schatten: .3, zitter: .5, innen: `<path d="${zug([w(u + .048, v[0]), w(u + .048, v[1])])}" stroke="#6b4a37" stroke-width="5"/>` });
      });
    }
    tiefschatten(b, feld(w, 0, 1, -186, -146), .34);
    b.vieleck([dach(0, 0), dach(0, 1), dach(1, 1), dach(1, 0)], '#a94f3b', { schatten: 2, zitter: 1.8, innen: ziegel(b, dach, 11) });
    [.12, .34].forEach(u => b.vieleck([dach(u, .42), dach(u, .62), dach(u + .06, .62), dach(u + .06, .42)], '#9fb4b9', { rand: 2.4, schatten: .5, zitter: .5 }));
  }

  /* Verglaste Brücke von Altbau zu Altbau. Kurz vor dem rechten knickt sie nach unten. */
  function bruecke(b) {
    const gang = (x0, s0, x1, s1, fall) => (u, v) => { const s = s0 + (s1 - s0) * u; return [x0 + (x1 - x0) * u, HOR + (v + fall * u) * s, s]; };
    const lang = gang(84, 1.02, 376, .86, 0), kurz = gang(376, .86, 462, .78, 20);
    /* Bretterwand und zwei Büsche unter dem Knick */
    b.vieleck([[394, 574], [456, 582], [456, 686], [394, 692]], '#9a6238', { rand: 2.4, schatten: .5, innen: Array.from({ length: 9 }, (_, i) => `<path d="M${400 + i * 7} 570V700" stroke="#6f4225" stroke-width="1.8" opacity=".7"/>`).join('') });
    b.vieleck([[366, 566], [386, 566], [387, 704], [365, 704]], F.beton, { schatten: 1 });
    [[kurz, 1, 2], [lang, 4, 3]].forEach(([g, felder, scheiben]) => {
      const n = felder * scheiben;
      b.vieleck(feld(g, 0, 1, -122, -56), F.holz, { rand: 3, schatten: 1.6 });
      for (let i = 0; i < n; i++) {
        const a = (i + .1) / n, c = (i + .9) / n;
        b.vieleck(feld(g, a, c, -106, -64), '#a9c4c8', { rand: 2.4, schatten: .2, zitter: .4, innen: `<path d="${zug([g(a, -64), g((a * 2 + c) / 3, -106), g((a + c) / 2, -106)])}Z" fill="#fff" opacity=".4"/><path d="${zug([g(a, -76), g(c, -76)])}" stroke="${P.RAND}" stroke-width="2.6"/>` });
      }
      b.vieleck(feld(g, 0, 1, -58, -26), '#cda63a', { rand: 3, schatten: 1, innen: Array.from({ length: n - 1 }, (_, i) => `<path d="${zug([g((i + 1) / n, -62), g((i + 1) / n, -20)])}" stroke="#8f7222" stroke-width="2"/>`).join('') });
      let naht = '';
      for (let i = 1; i < n * 2; i++) naht += `<path d="${zug([g(i / (n * 2), -156), g(i / (n * 2), -112)])}" stroke="#62808f" stroke-width="2" opacity=".6"/>`;
      b.vieleck(feld(g, 0, 1, -150, -118), F.blech, { schatten: 1, innen: naht });
      for (let i = 0; i <= felder; i++) b.roh(b.strich([g(i / felder, -112), g(i / felder, -16)], '#33261f', 7, { zitter: .4 }));
    });
    /* Durchfahrtsschild am Pfeiler, ohne Zahl */
    b.form(P.krone(376, 604, 14, 14, b.rnd, 12, .01), '#c2382e', { rand: 2.2, schatten: .6, innen: '<circle cx="376" cy="604" r="8.4" fill="#fffdf7"/>' });
    baum(b, 412, 690, 21, 20, F.laub[2], .7);
    baum(b, 452, 694, 19, 18, F.laub[0], .7);
  }

  function schule() {
    const b = new P.Bogen(59, RAHMEN);
    altbau(b); treppenhaus(b); flachdach(b); altbauLinks(b); bruecke(b);
    return b;
  }

  /* ---------- Hof ---------- */

  function hof() {
    const b = new P.Bogen(71, RAHMEN), r = b.rnd;
    b.vieleck([[86, 660], [300, 656], [580, 712], [480, 900], [L - 10, 1010], [L - 10, 742]], F.strasse, { schatten: .5, rand: 3 });
    let gw = '';
    for (let i = 0; i < 24; i++) gw += b.strich([[L, 715 + i * 9 + i * i * .5], [240, 655 + i * 4]], '#7d4e42', 1.6, { deck: .4, schritt: 120 });
    b.vieleck([[138, 662], [196, 660], [128, 742], [L - 10, 960], [L - 10, 700], [130, 690]], '#b98a7a', { rand: 2.6, schatten: .4, innen: gw });
    /* Pflaster vor den Häusern: Fugen laufen auf einen Punkt zu */
    let fu = '';
    for (let i = 0, y = 712; y < 890; i++, y += 8 + i * 2.1) fu += b.strich([[L, y], [R, y]], '#8d7a63', 1.8, { deck: .42, schritt: 120 });
    for (let x = -50; x < 90; x++) fu += `<path d="M${960 + x * 19} 690L${960 + x * 58} 900" stroke="#8d7a63" stroke-width="1.6" opacity=".3"/>`;
    for (let i = 0; i < 60; i++) {
      const y = 722 + r() * 120, g = (y - 610) / 160, x = 430 + r() * 1500;
      fu += `<path d="M${x} ${y}h${40 * g}v${13 * g}h${-40 * g}z" fill="${r() > .5 ? '#d8c8b3' : '#ae9780'}" opacity=".5"/>`;
    }
    b.form(P.schnitt([[440, 676], [970, 704], [1668, 704], [2320, 784], [R + 20, 900], [1900, 890], [1380, 890], [900, 890], [452, 890], [380, 846]], r, { zitter: 3 }), F.pflaster, { schatten: .5, innen: fu, licht: .6 });
    /* Rasenstreifen am Flachdachbau */
    let halme = '';
    for (let x = 1650; x < R; x += 14) halme += `<path d="M${x} ${745 + (x - 1650) * .1}l${3 - r() * 6} ${-9 - r() * 8}" stroke="#5f8538" stroke-width="2.4"/>`;
    b.vieleck([[1642, 708], [R + 20, 766], [R + 20, 826], [1920, 782], [1700, 744], [1624, 726]], F.rasen, { schatten: .5, zitter: 3, innen: halme });
    /* Asphalt: die Bühne der Tiere, bewusst ruhig */
    const kante = [];
    for (let x = L - 20; x <= R + 20; x += 110) kante.push([x, 868 + 10 * Math.sin(x / 300) + (r() - .5) * 5]);
    let fl = b.strich([[1500, 866], [1560, 930], [1545, 985], [1640, 1060], [1650, 1300]], '#70757b', 2.4, { deck: .7, zitter: 4 });
    for (let i = 0; i < 70; i++) fl += `<circle cx="${L + r() * (R - L)}" cy="${880 + r() * 420}" r="${1 + r() * 2.4}" fill="${r() > .5 ? '#b5b8bb' : '#70757b'}" opacity=".7"/>`;
    b.form(P.schnitt([...kante, [R + 20, U + 20], [L - 20, U + 20]], r, { zitter: 1.6 }), F.asphalt, { schatten: .8, rand: 4, innen: fl, licht: .45 });
    schlagschatten(b);
    return b;
  }

  /* Gegenstände auf dem Hof. Jeder ist eine eigene Lage, damit Tiere davor und dahinter laufen können. */
  function busch(saat, x, y, rx, ry, farbe) { const b = new P.Bogen(saat); baum(b, x, y, rx, ry, farbe, 1.2); return b; }

  function hecke() {
    const b = new P.Bogen(83), r = b.rnd, o = [], u = [];
    for (let x = -360; x <= 372; x += 24) {
      const t = (x + 360) / 732;
      o.push([x, 868 - t * 104 + (r() - .5) * 8]);
      u.unshift([x, 944 - t * 132 + (r() - .5) * 4]);
    }
    let s = '';
    for (let i = 0; i < 150; i++) s += `<path d="${P.krone(-360 + r() * 730, 760 + r() * 180, 10, 6, r, 6, .2)}" fill="${i % 2 ? '#86ab57' : '#3d612e'}" opacity=".5"/>`;
    b.form(P.weich([...o, ...u], true), F.hecke, { schatten: 1.4, innen: s });
    return b;
  }

  function jungbaum(saat, x, y, g) {
    const b = new P.Bogen(saat), r = b.rnd, k = (a, c) => [x + a * g, y + c * g];
    b.vieleck([k(-7, 0), k(-5, -150), k(4, -150), k(8, 0)], '#7d5d42', { rand: 2.6, schatten: .6 });
    /* drei Pflanzpfähle mit Kokosband, wie auf dem Hof */
    [[-40, 4], [38, 6], [14, -6]].forEach(p => b.vieleck([k(p[0] - 4, p[1]), k(p[0] - 3, p[1] - 92), k(p[0] + 4, p[1] - 92), k(p[0] + 5, p[1])], F.latte, { rand: 2.2, schatten: .5 }));
    b.vieleck([k(-44, -82), k(42, -84), k(42, -73), k(-44, -71)], '#a9723f', { rand: 2, schatten: .4 });
    baum(b, x - 24 * g, y - 196 * g, 48 * g, 50 * g, F.laub[2], .8);
    baum(b, x + 28 * g, y - 206 * g, 46 * g, 52 * g, F.laub[0], .8);
    baum(b, x + 2 * g, y - 250 * g, 46 * g, 48 * g, F.laub[3], .8);
    let l = '';
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.28, q = 40 + r() * 34, p = k(Math.cos(a) * q, -215 + Math.sin(a) * q);
      l += `<path d="M${xy(p)}q${7 * g} ${-9 * g} ${15 * g} ${-2 * g}q${-7 * g} ${8 * g} ${-15 * g} ${2 * g}z" fill="${i % 2 ? '#a9c469' : '#527a3c'}"/>`;
    }
    return b.roh(l);
  }

  function steinreihe(b, a, c, n, h) {
    const r = b.rnd, toene = ['#cdb691', '#bda27b', '#d9c7a6', '#b7a791', '#c9ae86'];
    for (let i = 0; i < n; i++) {
      const p = mitte(a, c, i / n), q = mitte(a, c, (i + .96) / n), hh = h * (.85 + r() * .35);
      b.vieleck([[p[0], p[1]], [p[0] + 3, p[1] - hh], [q[0] - 3, q[1] - hh + (r() - .5) * 6], [q[0], q[1]]], toene[Math.floor(r() * 5)], { rand: 2.8, schatten: .8, zitter: 3.5, schritt: 24 });
    }
  }
  function beetHinten() {
    const b = new P.Bogen(97), r = b.rnd;
    let s = '';
    for (let i = 0; i < 130; i++) s += `<ellipse cx="${890 + r() * 440}" cy="${806 + r() * 80}" rx="${3 + r() * 4}" ry="${2 + r() * 2}" fill="${['#9a9992', '#d6d5cf', '#a8a7a0'][i % 3]}"/>`;
    b.vieleck([[930, 806], [1270, 806], [1330, 884], [884, 884]], F.kies, { schatten: .6, innen: s });
    steinreihe(b, [930, 818], [1272, 818], 9, 24);
    return b;
  }
  function staude(b, x, y, g, farbe, bluete) {
    const r = b.rnd, n = 9;
    for (let i = 0; i < n; i++) {
      const w = (-160 + 140 * i / (n - 1) + (r() - .5) * 12) * Math.PI / 180, l = g * (.75 + r() * .4);
      const spitze = [x + Math.cos(w) * l, y + Math.sin(w) * l], m = [x + Math.cos(w) * l * .55, y + Math.sin(w) * l * .55];
      const nx = -Math.sin(w) * g * .13, ny = Math.cos(w) * g * .13;
      b.form(P.weich([[x, y], [m[0] + nx, m[1] + ny], spitze, [m[0] - nx, m[1] - ny]], true), i % 2 ? farbe : '#4e7a3d', { rand: 1.8, schatten: .35 });
    }
    if (bluete) for (let i = 0; i < 5; i++) {
      const px = x + (r() - .5) * g * 1.5, py = y - g * (.55 + r() * .5);
      b.form(P.krone(px, py, g * .16, g * .15, r, 10, .22), bluete, { rand: 1.8, schatten: .3, innen: `<circle cx="${px}" cy="${py}" r="${g * .055}" fill="#f7e7a4"/>` });
    }
  }
  /* Jede Staude ist eine eigene Lage, damit die Schafe sie anfressen können. */
  const STAUDEN = [[980, 862, 46, '#7ea653', '#8d6fb0'], [1160, 858, 50, '#8db05c', '#e3b23a'], [1066, 878, 44, '#73a04e', null], [1234, 880, 42, '#7ea653', '#8d6fb0'], [922, 878, 44, '#8db05c', '#e3b23a']];
  function beetVorn() { const b = new P.Bogen(101); steinreihe(b, [872, 908], [1342, 908], 10, 36); return b; }

  /* Laubhaufen: hier wohnt der Igel */
  function laubhaufen() {
    const b = new P.Bogen(127), r = b.rnd, toene = ['#b5652b', '#c98a35', '#8f4f2a', '#a8783c', '#c9702f', '#7d5a34'];
    b.form(P.krone(218, 960, 108, 50, r, 22, .08), '#7d5a34', { rand: 3.4, schatten: 1.2 });
    const blatt = (x, y, g, w, f) => {
      const c = Math.cos(w), s = Math.sin(w), k = (u, v) => [x + (u * c - v * s) * g, y + (u * s + v * c) * g];
      b.form(P.weich([k(-1, 0), k(-.35, -.5), k(.35, -.44), k(1, 0), k(.35, .44), k(-.35, .5)], true), f, { rand: 1.8, schatten: .35, innen: `<path d="${zug([k(-1.2, 0), k(1, 0)])}" stroke="#5b3a20" stroke-width="1.6" opacity=".7"/>` });
    };
    for (let i = 0; i < 96; i++) {
      const t = r() * 2 - 1, hoch = 120 * Math.sqrt(1 - t * t * .96), v = i / 96;
      blatt(218 + t * 112, 1000 - hoch * (1 - v) * (.75 + r() * .3) - 4, 13 + r() * 8, r() * 6.28, toene[Math.floor(r() * 6)]);
    }
    [[92, 1010], [346, 1014], [372, 994]].forEach(q => blatt(q[0], q[1], 14, r() * 6.28, toene[Math.floor(r() * 6)]));
    return b;
  }

  /* Vergessenes Pausenbrot auf Butterbrotpapier */
  function pausenbrot() {
    const b = new P.Bogen(131), r = b.rnd;
    b.vieleck([[1524, 1004], [1548, 978], [1622, 974], [1640, 996], [1600, 1012]], '#e9eef0', { rand: 2.6, schatten: .8, zitter: 2, innen: '<path d="M1548 978l22 30M1600 974l-10 36" stroke="#b9c6cb" stroke-width="2.4" opacity=".8"/>' });
    const form = g => P.weich([[-40, 12], [-41, -6], [-34, -17], [-14, -15], [6, -20], [13, -14], [22, -15], [25, -6], [36, -4], [39, 12], [0, 15]].map(q => [1582 + q[0] * g, 990 + q[1] * g]), true);
    b.form(form(1), '#9a6233', { rand: 2.8, schatten: .7 });
    b.form(form(.86), '#e8cd9c', { rand: 0, schatten: 0, innen: '<path d="M1556 994l2 1M1566 986l2 0M1600 998l3 0M1574 1000l2 0" stroke="#c9a56c" stroke-width="3" stroke-linecap="round"/>' });
    b.vieleck([[1554, 981], [1592, 978], [1606, 996], [1562, 1000]], '#f2c23a', { rand: 1.6, schatten: .4 });
    [[1570, 988], [1588, 990]].forEach(q => b.form(P.krone(q[0], q[1], 8.500, 5.500, r, 12, .02), '#8fbf57', { rand: 1.6, schatten: .3, innen: `<ellipse cx="${q[0]}" cy="${q[1]}" rx="5.500" ry="3.200" fill="#d5e8a8"/>` }));
    return b;
  }

  /* Pfütze: hier kommt, ganz selten, die Quellschnecke */
  function pfuetze() {
    const b = new P.Bogen(137), r = b.rnd, p = [];
    for (let i = 0; i < 22; i++) { const w = i / 22 * Math.PI * 2, q = 1 + (r() - .5) * (Math.abs(Math.cos(w)) > .8 ? .02 : .16); p.push([936 + Math.cos(w) * 226 * q, 1048 + Math.sin(w) * 25 * q]); }
    b.roh(`<path d="${P.weich(p.map(a => [936 + (a[0] - 936) * 1.07, 1048 + (a[1] - 1048) * 1.3]), true)}" fill="#5d646b" opacity=".55"/>`, [680, 1010, 1190, 1086]);
    b.form(P.weich(p, true), '#a9cbd2', { rand: 2.6, schatten: .3, innen: '<path d="M760 1034q90 -10 210 -4q90 4 130 -2l30 -14H720Z" fill="#d6e8e8"/><path d="M800 1054q40 5 84 1M930 1062q50 4 96 -1M1020 1046q36 4 70 0" stroke="#f6fbfa" stroke-width="3.4" fill="none" stroke-linecap="round"/>' });
    return b;
  }

  /* Windrad: Mast und Rotor sind eigene Lagen, der Rotor dreht sich um die Nabe. */
  function mast(saat, x, y, h) {
    const b = new P.Bogen(saat), g = h / 130;
    b.vieleck([[x - 3.6 * g, y], [x - 1.8 * g, y - h], [x + 1.8 * g, y - h], [x + 3.6 * g, y]], '#f4f2ea', { rand: 1.6, schatten: .35, zitter: .3, schritt: 300 });
    return b;
  }
  function rotor(saat, x, y, l) {
    const b = new P.Bogen(saat), g = l / 62;
    for (let i = 0; i < 3; i++) {
      const w = (i * 120 - 90) * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), k = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      b.form(P.weich([k(2, -2.6 * g), k(l * .3, -5 * g), k(l, -.6), k(l, 1), k(l * .3, 2.4 * g), k(2, 2.6 * g)], true), '#fbf9f2', { rand: 1.4, schatten: .25 });
    }
    b.form(P.krone(x, y, 5 * g, 5 * g, b.rnd, 10, .02), '#d8d5cb', { rand: 1.2, schatten: .25 });
    return b;
  }
  const RAEDER = [[1462, 222, 118, 58], [1392, 214, 92, 45], [1566, 218, 122, 60]];

  /* Nest auf dem weißen Haus, wächst in vier Schritten */
  function nest(stufe) {
    const b = new P.Bogen(170 + stufe), r = b.rnd, h = [0, 9, 17, 25, 32][stufe], w = 40 + stufe * 5;
    for (let i = 0; i < 9 + stufe * 11; i++) {
      const u = (r() - .5) * 2 * w * .8, v = r() * h * (1 - Math.abs(u) / w * .35), n = (r() - .5) * .7, l = 13 + r() * 13;
      b.roh(b.strich([[NEST.x + u - l * Math.cos(n), NEST.y - v - l * Math.sin(n)], [NEST.x + u, NEST.y - v - 1.5], [NEST.x + u + l * Math.cos(n), NEST.y - v + l * Math.sin(n)]], ['#6b4b30', '#8a6540', '#a58256', '#533a26'][i % 4], 2.6 + r() * 1.6, { zitter: .8 }), [NEST.x + u - l, NEST.y - v - l, NEST.x + u + l, NEST.y + 8]);
    }
    return b;
  }

  /* Weicher Schatten einer Wolke, zieht langsam über Hügel und Hof */
  function wolkenschatten() {
    const b = new P.Bogen(181);
    b.defs += '<filter id="ws" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="46"/></filter>';
    return b.roh('<path d="M-900 560C-860 420 -640 470 -560 400C-420 290 -200 350 -120 430C40 420 120 520 60 640C20 820 -260 860 -460 820C-700 860 -920 740 -900 560Z" fill="#2a2440" opacity=".2" filter="url(#ws)"/>', [-1080, 220, 240, 1000]);
  }

  /* ---------- Unser Klassenzimmer: das offene Fenster rechts unten ---------- */
  const WAND = flucht(1640, 1, 2320, 1.55), OEFFNUNG = feld(WAND, .165, .335, -10, 52), KLASSE = { x: (OEFFNUNG[0][0] + OEFFNUNG[1][0]) / 2, y: (OEFFNUNG[0][1] + OEFFNUNG[2][1]) / 2 };
  function klassenfenster() {
    const b = new P.Bogen(191), w = WAND, quer = (u0, u1, v0, v1) => zug(feld(w, u0, u1, v0, v1)) + 'Z';
    b.defs += '<radialGradient id="kl"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd873" stop-opacity=".35"/><stop offset="1" stop-color="#ffd873" stop-opacity="0"/></radialGradient>';
    b.roh(`<ellipse cx="${KLASSE.x}" cy="${KLASSE.y}" rx="130" ry="92" fill="url(#kl)"/>`, [KLASSE.x - 130, KLASSE.y - 92, KLASSE.x + 130, KLASSE.y + 92]);
    /* innen: helles Zimmer mit grüner Tafel und Wimpelkette */
    let wimpel = ''; for (let i = 0; i < 9; i++) { const u = .172 + i * .0185, p = w(u, -4 + Math.sin((i + .5) / 9 * 3.14) * 7), q = w(u + .0165, -4 + Math.sin((i + 1.4) / 9 * 3.14) * 7); wimpel += `<path d="M${p}L${q}L${(p[0] + q[0]) / 2} ${p[1] + 13}Z" fill="${['#d8432b', '#f3bd2e', '#3a78c2', '#4f9a4a'][i % 4]}"/>`; }
    b.vieleck(OEFFNUNG, '#ffe7a3', { rand: 4, schatten: .8, zitter: .4, innen: `<path d="${quer(.205, .295, 12, 36)}" fill="#3f6146" stroke="#b98a52" stroke-width="3"/><path d="${quer(.215, .262, 20, 22)}" fill="#f4efdf"/><path d="${quer(.215, .25, 27, 29)}" fill="#f4efdf"/><path d="${quer(.16, .34, 44, 56)}" fill="#e2b566"/>${wimpel}` });
    /* zwei Flügel, weit aufgeklappt */
    [[.165, .128], [.335, .372]].forEach(([a, c]) => b.vieleck([w(a, -10), w(c, -17), w(c, 60), w(a, 52)], '#b8d3d6', { rand: 3, schatten: 1, zitter: .4, innen: `<path d="${zug([w(a, 30), w(c, -12), w(c, 6), w(a, 46)])}Z" fill="#fff" opacity=".45"/>` }));
    b.vieleck(feld(w, .158, .342, 52, 58), '#f3ead6', { rand: 2, schatten: .8, zitter: .4 });
    return b;
  }
  /* Schallwellen: Papierstreifen, die im Bogen aus dem Fenster laufen. Leise: kurze, glatte Bögen. Laut: gezackt, rot, quer über den Hof. */
  const schall = {
    wellen: [], rufe: [], p: 0, roh: 0, ziel: .42, laut: false, bis: 0, rufBis: 0, box: [-345, -240, 2265, 1320],
    masse() { return this.box; },
    malen(c, mass) { const [a, b, d, e] = this.box, m = this.m = Math.min(.8, mass * .75); c.width = Math.round((d - a) * m); c.height = Math.round((e - b) * m); c.style.cssText = `left:${a}px;top:${b}px;width:${d - a}px;height:${e - b}px`; this.x = c.getContext('2d'); this.voll = false; },
    hoere(p, ziel, laut) { this.roh = p; this.ziel = ziel; this.laut = laut; },
    leer() { this.wellen = []; this.rufe = []; this.p = this.roh = 0; this.laut = false; },
    bogen(r, dick, farbe, deck, zack) {
      const x = this.x, n = Math.max(16, Math.round(r / (zack ? 13 : 20))), A = 1.75, E = 4.15; x.beginPath();
      for (let i = 0; i <= n; i++) { const w = A + (E - A) * i / n, rr = r + (zack ? (i % 2 ? zack : -zack) : 0); x[i ? 'lineTo' : 'moveTo'](KLASSE.x + Math.cos(w) * rr, KLASSE.y + Math.sin(w) * rr); }
      x.lineCap = x.lineJoin = 'round'; x.globalAlpha = deck * .28; x.strokeStyle = '#2b2130'; x.lineWidth = dick + 7; x.save(); x.translate(3, 6); x.stroke(); x.restore();
      x.globalAlpha = deck; x.strokeStyle = P.RAND; x.lineWidth = dick + 6; x.stroke(); x.strokeStyle = farbe; x.lineWidth = dick; x.stroke();
    },
    ruf(r) {
      const x = this.x, f = r.alter / r.dauer, d = Math.min(1, f * 6, (1 - f) * 4); x.save(); x.globalAlpha = Math.max(0, d); x.translate(r.x + r.vx * r.alter, r.y + r.vy * r.alter + 60 * r.alter * r.alter); x.rotate(r.dreh * Math.sin(r.alter * 5)); x.scale(r.gr, r.gr); x.font = '800 34px Bricolage, sans-serif';
      const b = x.measureText(r.text).width / 2 + 18, blase = () => { x.beginPath(); x.moveTo(-b + 14, -26); x.lineTo(b - 12, -28); x.quadraticCurveTo(b + 2, -26, b, -10); x.lineTo(b - 2, 12); x.quadraticCurveTo(b - 4, 26, b - 18, 25); x.lineTo(26, 25); x.lineTo(34, 46); x.lineTo(4, 26); x.lineTo(-b + 12, 27); x.quadraticCurveTo(-b, 25, -b, 12); x.lineTo(-b + 1, -12); x.quadraticCurveTo(-b + 2, -25, -b + 14, -26); x.closePath(); };
      x.fillStyle = 'rgba(43,33,48,.3)'; x.save(); x.translate(4, 7); blase(); x.fill(); x.restore(); x.fillStyle = P.RAND; blase(); x.fill(); x.fillStyle = r.farbe; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.text, 0, 1); x.restore();
    },
    starte() {
      const RUHIG = Figur.RUHIG, fenster = Buehne.lagen.klasse;
      gsap.ticker.add((zeit, ms) => {
        if (!this.x || gsap.globalTimeline.paused()) return; const dt = Math.min(.06, ms / 1000), x = this.x;
        this.p += (this.roh - this.p) * Math.min(1, dt * (this.roh > this.p ? 12 : 4)); const p = this.p, q = p / this.ziel;
        const farbe = this.laut ? '#d8432b' : q > .62 ? '#f2b431' : '#4f9fa3';
        if (!RUHIG) {
          if ((this.bis -= dt) <= 0 && p > .05) { const l = this.laut; this.wellen.push({ r: 34, weit: l ? 1250 + 900 * p : 110 + 620 * Math.min(1.1, q) ** 1.5, v: l ? 820 : 190 + 260 * Math.min(1.2, q), dick: l ? 15 : 6 + 7 * Math.min(1, q), farbe, zack: l ? 9 : 0 }); this.bis = l ? .3 : 1 - .5 * Math.min(1, q); }
          if (this.laut && (this.rufBis -= dt) <= 0) { const t = ['bla bla', 'haha!', 'hihi', 'ey!', 'was?', 'bla', 'guck mal!'], z = Math.random; this.rufe.push({ text: t[Math.floor(z() * t.length)], x: KLASSE.x - 20, y: KLASSE.y - 10, vx: -130 - z() * 330, vy: -150 + z() * 130, dreh: .08 + z() * .12, gr: .8 + z() * .5, dauer: 1.7 + z() * .7, alter: 0, farbe: ['#d8432b', '#3f6146', '#2d5f93'][Math.floor(z() * 3)] }); this.rufBis = .42 + z() * .4; }
          this.wellen = this.wellen.filter(w => (w.r += w.v * dt) < w.weit); this.rufe = this.rufe.filter(r => (r.alter += dt) < r.dauer);
        }
        gsap.set(fenster, { rotation: this.laut && !RUHIG ? Math.sin(zeit * 47) * 1.3 : 0, scale: 1 + (RUHIG ? 0 : Math.min(.07, p * .09)) });
        const still = RUHIG ? p > .05 : this.wellen.length || this.rufe.length; if (!still && !this.voll) return;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); this.voll = !!still; x.setTransform(this.m, 0, 0, this.m, -this.box[0] * this.m, -this.box[1] * this.m);
        /* Wer wenig Bewegung möchte, sieht stehende Bögen: je lauter, desto mehr. */
        if (RUHIG) for (let i = 0; i < 4; i++) { const d = Math.max(0, Math.min(1, p * 5 - i)); if (d > .02) this.bogen(80 + i * 70, 10, farbe, d * .9, 0); }
        this.wellen.forEach(w => { const f = w.r / w.weit; this.bogen(w.r, w.dick * (1 - f * .45), w.farbe, Math.min(1, (1 - f) * 1.7) * .92, w.zack && w.zack * (1 - f * .4)); });
        this.rufe.forEach(r => this.ruf(r)); x.globalAlpha = 1;
      });
    }
  };

  function bank() {
    const b = new P.Bogen(113);
    b.vieleck([[1478, 866], [1480, 826], [1530, 824], [1534, 866]], F.stein, { schatten: 1, zitter: 3, schritt: 22 });
    b.vieleck([[1714, 868], [1716, 826], [1766, 824], [1770, 868]], F.stein, { schatten: 1, zitter: 3, schritt: 22 });
    [[0, 798, '#cf9b61'], [1, 811, F.latte], [2, 824, '#ad7842']].forEach(l => b.vieleck([[1458 - l[0] * 5, l[1]], [1788 + l[0] * 5, l[1] - 1], [1789 + l[0] * 5, l[1] + 10], [1457 - l[0] * 5, l[1] + 11]], l[2], { rand: 2.2, schatten: .6, zitter: 1 }));
    return b;
  }

  window.Level = window.Level || {};
  window.Level.rhoen = {
    name: 'Die Rhön',
    landschaft() {
      return [
        { id: 'himmel', tiefe: 0, bogen: himmel() },
        { id: 'wolke1', tiefe: 1, bogen: wolke(5, 1130, 92, 330, -.28), treibt: 70 },
        { id: 'wolke2', tiefe: 1, bogen: wolke(6, 330, 128, 250, .3), treibt: 45 },
        { id: 'wolke3', tiefe: 1, bogen: wolke(8, 1700, 46, 210, -.3), treibt: 55 },
        { id: 'berge', tiefe: 2, bogen: berge() },
        ...RAEDER.flatMap(([x, y, h, l], i) => [
          { id: 'mast' + i, tiefe: 2, bogen: mast(160 + i, x, y, h) },
          { id: 'rotor' + i, tiefe: 2, bogen: rotor(164 + i, x, y - h, l), fuss: [x, y - h], dreht: 13 + i * 3 }
        ]),
        { id: 'felder', tiefe: 3, bogen: felder() },
        /* Tiefe 4: hier fährt der Traktor */
        { id: 'dorf', tiefe: 5, bogen: dorf() },
        { id: 'hof', tiefe: 6, bogen: hof() },
        { id: 'schule', tiefe: 7, bogen: schule() },
        { id: 'klasse', tiefe: 8, bogen: klassenfenster(), fuss: [KLASSE.x, KLASSE.y] },
        { id: 'schall', tiefe: 729, bogen: schall },
        /* Tiefe 8: Storch im Nest, Tiefe 10: Katze auf Dach und Brücke */
        ...[1, 2, 3, 4].map(n => ({ id: 'nest' + n, tiefe: 9, bogen: nest(n), zu: true })),
        { id: 'wolkenschatten', tiefe: 1101, bogen: wolkenschatten(), zieht: [2900, 95] },
        { id: 'busch', tiefe: 730, bogen: busch(89, 948, 694, 46, 42, F.laub[2]) },
        { id: 'baum1', tiefe: 770, bogen: jungbaum(103, 640, 786, .82) },
        { id: 'hecke', tiefe: 800, bogen: hecke() },
        { id: 'beet-hinten', tiefe: 801, bogen: beetHinten() },
        { id: 'baum2', tiefe: 850, bogen: jungbaum(107, 1268, 862, .98) },
        { id: 'bank', tiefe: 866, bogen: bank() },
        ...STAUDEN.map((p, i) => { const b = new P.Bogen(140 + i); staude(b, ...p); return { id: 'staude' + p[0], tiefe: p[1], bogen: b, fuss: [p[0], p[1]] }; }),
        { id: 'beet-vorn', tiefe: 908, bogen: beetVorn() },
        { id: 'pfuetze', tiefe: 11, bogen: pfuetze() },
        { id: 'laub', tiefe: 1004, bogen: laubhaufen(), fuss: [218, 1004], mass: .72 },
        { id: 'brot', tiefe: 1006, bogen: pausenbrot(), fuss: [1582, 1004], mass: .66 }
      ];
    },
    nest: NEST,
    /* Weg über die Dächer: First des linken Altbaus, Brücke, First des rechten Altbaus */
    dachweg: { linkerFirst: x => 264 + (x - 42) * .463, bruecke: [[112, 460], [376, 482], [452, 505]], first: x => 164 + (1125 - x) * .2281, von: 560, bis: 1070 },
    /* Feldweg des Traktors im Hintergrund */
    feldweg: x => 470 - glocke(x, 60, 420, 98) - glocke(x, 1800, 420, 206) + 7 * Math.sin(x / 90) + 16,

    /* Besetzung. Jeder Eintrag ist genau ein Tier. Das erste eröffnet, die übrigen kommen gemischt.
       platz: Standort auf dem Hof und Blickrichtung (1 = rechts, -1 = links)
       selten: kommt meist später und glitzert
       geduld: kommt erst nach so vielen Minuten Ruhe am Stück (bei kurzem / langem Abstand) */
    /* Lärm kommt aus dem offenen Fenster: Schallwellen laufen über den Hof, je lauter, desto weiter. */
    fertig() { schall.starte(); },
    beginne() { schall.leer(); },
    takt(dt, s, laut, pegel) { schall.hoere(pegel / 100, s.ziel / 100, laut || s.phase === 'laut' && s.laut); },
    abstandZumLaerm(b) { return Math.hypot(b.t.ort.x - KLASSE.x, b.t.ort.y - b.t.ort.h - KLASSE.y); },
    tiere: [
      { art: 'rhoenschaf', nr: 0, platz: { x: 772, y: 916, blick: 1 }, staude: 922 },
      { art: 'feldhase', platz: { x: 1278, y: 1040, blick: -1 } },
      { art: 'amsel', platz: { x: 1772, y: 778, blick: -1 } },
      { art: 'huhn', nr: 0, platz: { x: 572, y: 996, blick: 1 } },
      { art: 'rotfuchs', platz: { x: 1660, y: 986, blick: -1 } },
      { art: 'rhoenschaf', nr: 1, platz: { x: 1072, y: 950, blick: 1 }, staude: 1160 },
      { art: 'igel', platz: { x: 384, y: 1000, blick: 1 } },
      { art: 'blaumeise', platz: { x: 640, y: 560, blick: 1 } },
      { art: 'wildkatze', platz: { x: 1600, y: 868, blick: -1 } },
      { art: 'biber', platz: { x: 592, y: 800, blick: 1 } },
      { art: 'rotkehlchen', platz: { x: 1846, y: 912, blick: -1 } },
      { art: 'rotmilan' },
      { art: 'rhoenschaf', nr: 2, platz: { x: 1412, y: 916, blick: -1 }, staude: 1234 },
      { art: 'buntspecht', platz: { x: 1262, y: 786, blick: 1 } },
      { art: 'huhn', nr: 1, platz: { x: 1450, y: 1040, blick: -1 } },
      { art: 'schwalbe' },
      { art: 'birkhahn', platz: { x: 800, y: 776, blick: 1 }, selten: true },
      { art: 'schwarzstorch', platz: { x: 300, y: 890, blick: 1 }, selten: true },
      { art: 'uhu', selten: true },
      { art: 'reh', platz: { x: 1110, y: 762, blick: -1 } },
      { art: 'dachs', platz: { x: 636, y: 1054, blick: 1 } },
      { art: 'moorfrosch', nr: 1, platz: { x: 1150, y: 1058, blick: -1 }, von: [-150, -16] },
      { art: 'rhoenschaf', nr: 3, platz: { x: 452, y: 900, blick: 1 } },
      { art: 'rhoenschaf', nr: 4, platz: { x: 912, y: 944, blick: 1 }, staude: 922 },
      { art: 'huhn', nr: 2, platz: { x: 356, y: 1066, blick: 1 } },
      { art: 'huhn', nr: 3, platz: { x: 1724, y: 1062, blick: -1 } },
      { art: 'feldhase', platz: { x: 470, y: 786, blick: 1 } },
      { art: 'amsel', platz: { x: 1556, y: 762, blick: -1 } },
      { art: 'blaumeise', baum: [1268, 590, 1.18], platz: { x: 1268, y: 590, blick: -1 } },
      { art: 'schwalbe', nr: 1 },
      { art: 'rotmilan', kreis: { x: 1290, y: 190, rx: 360, ry: 56 }, klein: .78 },
      { art: 'igel', platz: { x: 486, y: 962, blick: 1 }, klein: .7 },
      { art: 'rotfuchs', platz: { x: 1822, y: 1002, blick: -1 }, klein: .68 },
      { art: 'rotkehlchen', platz: { x: 66, y: 1036, blick: 1 } },
      { art: 'quellschnecke', platz: { x: 800, y: 1052, blick: 1 }, selten: true, geduld: [10, 30] }
    ]
  };
})();
