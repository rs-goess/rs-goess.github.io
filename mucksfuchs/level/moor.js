/* Level: das Schwarze Moor in der Rhön bei Nacht, als Leuchtkasten aus Papier.
   Hinten hell, vorn dunkel: daraus entsteht die Tiefe. Wird es länger still, gehen am Bohlensteg die Laternen an. */
(function () {
  'use strict';
  const { blatt, schein } = Leuchten, P = Papier, L = -345, R = 2265, U = 1335, MOND = [1440, 236];
  const F = { himmel: '#1b3278', wolke: '#2c4c9c', berg1: '#6f93dc', berg2: '#4c6fbe', wald1: '#35549f', wald2: '#22397a', moor: '#2b4a92', moor2: '#213c7e', bult: '#15275c', vorn: '#070d27', wasser: '#86aaf0', warm: '#ffc46e' };
  /* Linie als dicht gesetzter Schnitt, darunter voll */
  const huegel = (f, schritt, a, e) => { let d = `M${a == null ? L : a} ${U}`; for (let x = a == null ? L : a; x <= (e == null ? R : e); x += schritt || 18) d += `L${x} ${Math.round(f(x) * 10) / 10}`; return d + `L${e == null ? R : e} ${U}Z`; };
  const glocke = (x, m, b, h) => h * Math.exp(-((x - m) ** 2) / (2 * b * b)), poly = p => 'M' + p.map(q => q.map(v => Math.round(v * 10) / 10).join(' ')).join('L') + 'Z';
  const oval = (x, y, a, b, r, w) => P.weich(Array.from({ length: 18 }, (_, i) => { const t = i / 18 * 6.283, q = 1 + (r ? (r() - .5) * (w || .12) : 0); return [x + Math.cos(t) * a * q, y + Math.sin(t) * b * q]; }), true);

  function himmel() {
    const b = blatt(1), r = P.zufall(5); let s = '';
    /* Milchstraße als schräges Band, davor Sterne als Löcher im Karton */
    for (let i = 0; i < 520; i++) { const band = i < 330, t = r() * 2600 - 340, x = band ? t : L + r() * 2610, y = band ? 560 - t * .36 + (r() + r() + r() - 1.5) * 190 : -240 + r() * 760, g = .7 + r() ** 5 * 3.2; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${g.toFixed(1)}" fill="${r() > .7 ? '#ffe2ae' : '#eaf1ff'}" opacity="${(.35 + r() * .65).toFixed(2)}"/>`; }
    [[180, 120], [420, 300], [860, 180], [1130, 330], [1720, 120], [1880, 330], [610, 60]].forEach(([x, y], i) => { const g = 11 + i % 3 * 4; s += `<path d="M${x} ${y - g}Q${x} ${y} ${x + g} ${y}Q${x} ${y} ${x} ${y + g}Q${x} ${y} ${x - g} ${y}Q${x} ${y} ${x} ${y - g}Z" fill="#fff6d8"/>`; });
    b.form(poly([[L, -245], [R, -245], [R, 900], [L, 900]]), F.himmel, { schatten: 0, licht: 0, innen: s, glut: [[300, 260, 620, .34, '#6f5bd0'], [960, 660, 1150, .6, '#f0a268'], [...MOND, 900, .62, '#8fb4ff']] });
    return b;
  }
  /* Wolkenblätter rahmen den Himmel wie Vorhänge */
  function wolken(n) {
    const b = blatt(10 + n), r = P.zufall(30 + n), farbe = n ? '#131f54' : '#1a2b69';
    const saum = (seite, w, h) => { const p = [[seite < 0 ? L : R, -245]]; const k = 8; for (let i = 0; i <= k; i++) { const t = i / k; p.push([(seite < 0 ? L : R) - seite * w * Math.sin((1 - t) * 1.57) * (1 + (r() - .5) * .1), -245 + h * Math.sin(t * 1.57)]); }
      let d = `M${p[0].join(' ')}`; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], dx = c[0] - a[0], dy = c[1] - a[1]; d += i === 1 ? `L${c.map(Math.round).join(' ')}` : `C${[a[0] - dy * .5 * seite * -1 * .9, a[1] + dx * .5 * seite * -1 * .9, c[0] - dy * .5 * seite * -1 * .9, c[1] + dx * .5 * seite * -1 * .9, c[0], c[1]].map(Math.round).join(' ')}`; } return d + 'Z'; };
    b.form(saum(-1, n ? 820 : 1250, n ? 470 : 400), farbe, { schatten: 1.6, licht: .8 }); b.form(saum(1, n ? 560 : 800, n ? 430 : 360), farbe, { schatten: 1.6, licht: .8 }); return b;
  }
  function mond() { const b = blatt(3), [x, y] = MOND; b.form(oval(x, y, 92, 92), '#ffeebf', { schatten: 0, licht: .4, innen: `<circle cx="${x - 26}" cy="${y - 22}" r="19" fill="#f3d99c"/><circle cx="${x + 30}" cy="${y + 14}" r="27" fill="#f3d99c"/><circle cx="${x - 18}" cy="${y + 40}" r="12" fill="#f3d99c"/><circle cx="${x + 24}" cy="${y - 44}" r="9" fill="#f3d99c"/>`, glut: [[x - 20, y - 20, 110, .7, '#fffdf0']] }); return b; }
  /* Wasserkuppe mit Radom, Kuppen der Rhön */
  function berge1() {
    const b = blatt(4), f = x => 548 - glocke(x, 770, 300, 132) - glocke(x, 1180, 240, 62) - glocke(x, 1900, 320, 104) - glocke(x, -200, 200, 60) + 5 * Math.sin(x / 47);
    b.form(poly([[738, 428], [738, 414], [802, 414], [802, 440]]), F.berg1, { schatten: .6, licht: .6 }); b.form('M734 416C728 378 748 356 770 356C792 356 812 378 806 416Z', '#a9c2f4', { schatten: .6, innen: '<path d="M770 356V416M740 380L800 408M800 380L740 408M734 398H806" stroke="#5f82cc" stroke-width="2" fill="none"/>' });
    b.form(huegel(f), F.berg1, { schatten: 1.2, glut: [[960, 620, 900, .7, '#ffd3a0'], [...MOND, 620, .5, '#e6efff']] }); return b;
  }
  function berge2() {
    const b = blatt(5), f = x => 606 - glocke(x, 120, 300, 84) - glocke(x, 860, 220, 36) - glocke(x, 1560, 330, 92) + 4 * Math.sin(x / 31); let s = '';
    /* ein Dorf mit warmen Fenstern */
    [[1262, 0], [1290, 1], [1322, 0], [1348, 1], [1382, 0]].forEach(([x, g]) => { const y = 578 - g * 4; s += `<path d="M${x} ${y}v-15l11 -10l11 10v15z" fill="#2c4688"/><rect x="${x + 7}" y="${y - 12}" width="7" height="8" fill="#ffcf7a"/>`; });
    b.form(huegel(f), F.berg2, { schatten: 1.4, glut: [[960, 680, 820, .5, '#ffc48a']] }); b.roh(s, [1250, 548, 1412, 590]); return b;
  }
  const fichte = (x, y, h, r) => { const p = [], n = 6, w = h * .23; p.push([x, y - h]); for (let i = 1; i <= n; i++) { const t = i / n, yy = y - h + h * .94 * t; p.push([x + w * t * (1 + (r() - .5) * .3), yy]); if (i < n) p.push([x + w * t * .45, yy - h * .02]); } p.push([x + 4, y - h * .05], [x + 4, y + 6], [x - 4, y + 6], [x - 4, y - h * .05]); for (let i = n; i >= 1; i--) { const t = i / n, yy = y - h + h * .94 * t; if (i < n) p.push([x - w * t * .45, yy - h * .02]); p.push([x - w * t * (1 + (r() - .5) * .3), yy]); } return poly(p); };
  function wald1() {
    const b = blatt(6), r = P.zufall(61), f = x => 652 - glocke(x, 60, 260, 30) - glocke(x, 1880, 260, 34); let d = huegel(f);
    for (let x = L; x < R; x += 26 + r() * 20) { const lueck = x > 900 && x < 1300 ? .45 : 1; d += fichte(x, f(x) + 8, (54 + r() * 62) * lueck, r); }
    b.form(d, '#2c4890', { schatten: 1.4, licht: .16, glut: [[1060, 690, 700, .42, '#ffbe84']] }); return b;
  }
  /* Aussichtsturm am Schwarzen Moor */
  const TURM = [1082, 704];
  function turm() {
    const b = blatt(7), [x, y] = TURM, f = '#1b2f69', z = (a, c, e, g, w) => `<path d="M${a} ${c}L${e} ${g}" stroke="${f}" stroke-width="${w}" stroke-linecap="square"/>`; let s = '';
    s += z(x - 52, y, x - 30, y - 236, 9) + z(x + 52, y, x + 30, y - 236, 9); for (let i = 0; i < 4; i++) { const a = 50 - i * 5.4, c = 50 - (i + 1) * 5.4, u = y - i * 56, o = u - 56; s += z(x - a, u, x + c, o, 4.5) + z(x + a, u, x - c, o, 4.5) + z(x - c, o, x + c, o, 5); }
    b.roh(s, [x - 70, y - 260, x + 70, y + 8]); b.form(poly([[x - 46, y - 232], [x + 46, y - 232], [x + 46, y - 262], [x - 46, y - 262]]), f, { schatten: .5, licht: .7 });
    b.roh(`<rect x="${x - 36}" y="${y - 292}" width="72" height="32" fill="#ffcf82"/><path d="M${x - 12} ${y - 292}v32M${x + 12} ${y - 292}v32" stroke="${f}" stroke-width="5"/>`); b.form(poly([[x - 58, y - 290], [x, y - 330], [x + 58, y - 290]]), f, { schatten: .7 }); return b;
  }
  /* Mooraugen */
  const AUGEN = [[1440, 776, 300, 40], [420, 748, 190, 22], [1960, 842, 190, 26], [-60, 830, 230, 30]];
  function moor() {
    const b = blatt(8), r = P.zufall(81), f = x => 692 + 6 * Math.sin(x / 70) + 3 * Math.sin(x / 17); let d = huegel(f, 9);
    b.form(d, F.moor, { schatten: 1.4, glut: [[1060, 720, 640, .4, '#ffb778'], [1440, 800, 560, .3, '#a9c6ff'], [960, 1250, 900, .5, '#0c1540']] });
    AUGEN.forEach(([x, y, a, h], i) => { b.form(oval(x, y, a, h, r, .2), '#0f1d4c', { schatten: 0, licht: 0 }); b.form(oval(x, y + 5, a * .97, h * .86, r, .18), i ? '#5f86d6' : F.wasser, { schatten: 0, licht: .7, innen: i ? '' : Array.from({ length: 9 }, (_, k) => `<ellipse cx="${x + Math.sin(k * 2.1) * 12}" cy="${y - 24 + k * 7.6}" rx="${64 - Math.abs(k - 3) * 6}" ry="2.8" fill="#fff0c4" opacity="${.95 - k * .06}"/>`).join(''), glut: [[x, y - 10, a, .5, '#fff3d0']] }); });
    /* Bodenwellen nach vorn */
    b.form(huegel(x => 872 + 12 * Math.sin(x / 130 + 1) + 5 * Math.sin(x / 33), 12), F.moor2, { schatten: 1.2, licht: .6, glut: [[900, 900, 700, .22, '#ffb778']] });
    return b;
  }
  /* Bohlensteg: zieht sich vom Turm nach vorn */
  const steg = t => { const y = 712 + 640 * t ** 1.75; return { x: 1072 - 205 * Math.sin(t * 2.5) + 60 * t * t, y, b: 13 + 190 * t ** 1.6 }; };
  function bohlen() {
    const b = blatt(9), r = P.zufall(91), n = 46, l = [], re = []; for (let i = 0; i <= n; i++) { const p = steg(i / n); l.push([p.x - p.b, p.y]); re.push([p.x + p.b, p.y]); }
    b.form(poly([...l.map(p => [p[0], p[1] + 9]), ...re.map(p => [p[0], p[1] + 9]).reverse()]), '#0b1338', { schatten: 1.4, licht: 0 });
    for (let i = 0; i < n; i++) { const a = l[i], c = re[i], e = re[i + 1], g = l[i + 1], h = (g[1] - a[1]) * .16, v = () => (r() - .5) * steg(i / n).b * .07; b.form(poly([[a[0] + v(), a[1]], [c[0] + v(), c[1]], [e[0] + v(), e[1] - h], [g[0] + v(), g[1] - h]]), ['#a8764f', '#b98558', '#966a4c'][i % 3], { schatten: 0, licht: i > 12 ? .8 : .3 }); }
    return b;
  }
  const LAMPEN = [.2, .34, .47, .59, .7, .8, .9].map((t, i) => { const p = steg(t), v = i % 2 ? 1 : -1, s = .28 + t * .78; return { x: p.x + v * (p.b + 20 * s), y: p.y + 4, s, v }; });
  function lampe({ x, y, s, v }, i) {
    const b = blatt(100 + i), h = 190 * s, w = 17 * s, k = 46 * s; b.form(poly([[x - 4.5 * s, y], [x + 4.5 * s, y], [x + 4 * s, y - h], [x - 4 * s, y - h]]), '#101b4a', { schatten: .5, licht: .9 });
    b.roh(`<path d="M${x - w * .7} ${y - h}L${x + w * .7} ${y - h}L${x + w} ${y - h - k}L${x - w} ${y - h - k}Z" fill="#9db4f0" fill-opacity=".16" stroke="#101b4a" stroke-width="${4.5 * s}"/>`, [x - w, y - h - k, x + w, y - h]); b.form(poly([[x - w * 1.35, y - h - k], [x + w * 1.35, y - h - k], [x, y - h - k * 1.5]]), '#101b4a', { schatten: .4 }); return b;
  }
  function licht({ x, y, s }) { const h = 190 * s, w = 17 * s, k = 46 * s, o = y - h - k / 2; return schein([[x, o, 260 * s, 240 * s, '255,190,104', .8], [x, y + 4, 330 * s, 70 * s, '255,186,100', .75]], g => { g.fillStyle = '#fff2c2'; g.beginPath(); g.moveTo(x - w * .6, y - h - 2); g.lineTo(x + w * .6, y - h - 2); g.lineTo(x + w * .86, y - h - k + 2); g.lineTo(x - w * .86, y - h - k + 2); g.fill(); }); }

  /* Karpatenbirke: heller Stamm, hängende Zweige */
  function birke(saat, x, y, h, v) {
    const b = blatt(saat), r = P.zufall(saat), st = t => [x + v * 46 * Math.sin(t * 2.2) * h / 600, y - h * t]; const zweige = [];
    for (let i = 0; i < 15; i++) { const t = .36 + i / 15 * .62, a = st(t), s = i % 2 ? 1 : -1, l = h * (.34 - t * .12) * (.8 + r() * .4), e = [a[0] + s * l, a[1] - l * .28]; zweige.push([a, e, s, l]); }
    b.roh(zweige.map(([a, e]) => `<path d="M${a.map(Math.round).join(' ')}Q${Math.round((a[0] + e[0]) / 2)} ${Math.round(Math.min(a[1], e[1]) - 24)} ${e.map(Math.round).join(' ')}" stroke="#0f1b4b" stroke-width="5" fill="none"/>`).join(''), [x - h * .42, y - h * 1.14, x + h * .42, y]);
    const p = [], q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = st(t), w = (19 * (1 - t) + 3) * h / 600 + (i ? 0 : 9); p.push([a[0] - w, a[1]]); q.unshift([a[0] + w, a[1]]); }
    let m = ''; for (let i = 0; i < 24; i++) { const t = r() * .92, a = st(t); m += `<path d="M${(a[0] + (r() - .6) * 22).toFixed(1)} ${a[1].toFixed(1)}q8 4 ${6 + r() * 14} 0" stroke="#17245a" stroke-width="${(3 + r() * 3).toFixed(1)}" fill="none"/>`; }
    b.form(poly([...p, ...q]), '#b9c8ee', { schatten: 1.2, innen: m, glut: [[x + 40, y - 80, 260, .5, '#ffc98a']] });
    zweige.forEach(([a, e, s, l], i) => { for (let k = 0; k < 3; k++) { const c = [a[0] + (e[0] - a[0]) * (.45 + k * .27), a[1] + (e[1] - a[1]) * (.45 + k * .27) + 14], w = l * .2, t = l * (.3 + r() * .16); b.form(P.weich([[c[0] - w, c[1] - 12], [c[0], c[1] - 26], [c[0] + w, c[1] - 12], [c[0] + w * .7, c[1] + t * .5], [c[0] + w * .1, c[1] + t], [c[0] - w * .6, c[1] + t * .6]], true), ['#1d3273', '#263f88', '#182a63'][(i + k) % 3], { schatten: .7, licht: .55 }); } }); return b;
  }
  /* Alte Moorkiefer mit kahlem Ast vor dem Mond: dort sitzt der Uhu */
  const AST = [1432, 352];
  function kiefer() {
    const b = blatt(22), f = '#101b4a', x = 1690, y = 905; let d = P.weich([[x - 34, y], [x - 20, y - 160], [x - 30, y - 330], [x - 6, y - 480], [x + 14, y - 640], [x + 24, y - 640], [x + 20, y - 470], [x + 12, y - 320], [x + 26, y - 150], [x + 42, y]], true);
    b.form(P.weich([[x - 10, y - 470], [x - 110, y - 520], [x - 200, y - 530], [AST[0] - 40, AST[1] + 8], [AST[0] - 74, AST[1] - 14], [AST[0] - 36, AST[1] + 24], [x - 200, y - 510], [x - 100, y - 494], [x, y - 430]], true), f, { schatten: .9 });
    b.form(P.weich([[x, y - 380], [x + 90, y - 430], [x + 170, y - 424], [x + 200, y - 450], [x + 176, y - 404], [x + 90, y - 404], [x + 6, y - 344]], true), f, { schatten: .9 }); b.form(d, f, { schatten: 1.2, glut: [[x - 60, y - 60, 220, .3, '#ffb46c']] });
    [[x + 18, y - 650, 120, 44], [x - 70, y - 606, 92, 34], [x + 104, y - 590, 96, 36], [x + 170, y - 470, 88, 32], [x + 110, y - 486, 60, 24]].forEach(([a, c, w, h], i) => b.form(P.krone(a, c, w, h, b.rnd, 16, .12), ['#1c3070', '#223a80', '#182a62'][i % 3], { schatten: 1.1, licht: .8 })); return b;
  }
  /* Bulten mit Wollgras */
  function bult(saat, x, y, w, n) {
    const b = blatt(saat), r = b.rnd; let h = ''; const zacken = [[x - w, y + 6]]; for (let i = 0; i <= 22; i++) { const t = i / 22, a = x - w + 2 * w * t, o = Math.sin(t * Math.PI) * w * .24; zacken.push([a + (r() - .5) * 10 + (t - .5) * 20, y - o - 18 - r() * 30], [a + w / 22, y - o]); } zacken.push([x + w, y + 6]);
    for (let i = 0; i < n; i++) { const a = x + (r() - .5) * w * 1.5, g = 60 + r() * 70, e = a + (r() - .5) * 40; h += `<path d="M${a.toFixed(0)} ${y - 10}Q${a.toFixed(0)} ${(y - g * .7).toFixed(0)} ${e.toFixed(0)} ${(y - g).toFixed(0)}" stroke="#8fa6de" stroke-width="2.600" fill="none"/>`; b._k = (b._k || []); b._k.push([e, y - g]); }
    b.roh(h, [x - w * 1.2, y - 150, x + w * 1.2, y]); b.form(poly(zacken), F.bult, { schatten: 1, licht: .34 });
    (b._k || []).forEach(([a, c], i) => { const g = 6.5 + i % 3 * 1.8; b.form(P.wolle(a, c - 4, g, g * 1.15, r, 8), '#ffeacb', { schatten: .4, licht: .3, glut: [[a, c - 8, 16, .8, '#ffffff']] }); }); return b;
  }
  function laub() { const b = blatt(40), r = b.rnd; b.form(P.krone(218, 985, 98, 42, r, 18, .1), '#3a2c58', { schatten: 1.1 }); ['#8a4f4c', '#b0693f', '#5d3b60', '#9c5a45', '#c98245'].forEach((f, i) => { for (let k = 0; k < 4; k++) { const x = 150 + r() * 136, y = 958 + r() * 42, g = 11 + r() * 7; b.form(P.weich([[x - g, y], [x, y - g * .7], [x + g, y], [x, y + g * .7]], true), f, { schatten: .4, licht: .5 }); } }); return b; }
  function vorn() {
    const b = blatt(50), r = P.zufall(51), kante = x => 1112 - glocke(x, -60, 260, 66) - glocke(x, 1980, 280, 74) + 10 * Math.sin(x / 90); let d = `M${L} ${U}`;
    for (let x = L; x < R; x += 13) { const y = kante(x), h = 18 + r() * 46 + glocke(x, 0, 220, 46) + glocke(x, 1960, 240, 46); d += `L${x} ${y.toFixed(0)}L${(x + 4 + (r() - .5) * 22).toFixed(0)} ${(y - h).toFixed(0)}L${x + 9} ${(y + 2).toFixed(0)}`; }
    b.form(d + `L${R} ${U}Z`, F.vorn, { schatten: 1.8, licht: .22 }); return b;
  }
  const nebel = (y, n) => { const r = P.zufall(n), l = []; for (let i = 0; i < 9; i++) l.push([L + i * 310 + r() * 160, y + (r() - .5) * 26, 330 + r() * 160, 26 + r() * 20, '198,216,255', .34]); return schein(l); };

  const alle = LAMPEN.length;
  window.Level.moor = {
    LAMPEN, AUGEN, steg,
    landschaft() {
      Buehne.staffel(.34, .58);
      return [
        { id: 'himmel', tiefe: 0, bogen: himmel() }, { id: 'mondhof', tiefe: 1, bogen: schein([[...MOND, 420, 420, '255,232,176', .62]]) }, { id: 'mond', tiefe: 1, bogen: mond() }, { id: 'wolken1', tiefe: 2, bogen: wolken(0), treibt: 14 }, { id: 'wolken2', tiefe: 2, bogen: wolken(1), treibt: 22 },
        { id: 'berge1', tiefe: 3, bogen: berge1() }, { id: 'berge2', tiefe: 4, bogen: berge2() }, { id: 'wald1', tiefe: 5, bogen: wald1() }, { id: 'nebel1', tiefe: 6, bogen: nebel(676, 3), treibt: 60 },
        { id: 'turmlicht', tiefe: 6, bogen: schein([[TURM[0], TURM[1] - 276, 130, 110, '255,200,120', .7]]) }, { id: 'turm', tiefe: 7, bogen: turm() }, { id: 'moor', tiefe: 8, bogen: moor() }, { id: 'nebel2', tiefe: 9, bogen: nebel(744, 9), treibt: 80 }, { id: 'steg', tiefe: 10, bogen: bohlen() },
        ...LAMPEN.flatMap((p, i) => [{ id: 'licht' + i, tiefe: 11, bogen: licht(p), zu: true }, { id: 'lampe' + i, tiefe: Math.round(p.y), bogen: lampe(p, i) }]),
        { id: 'birke1', tiefe: 835, bogen: birke(20, 150, 836, 700, 1) }, { id: 'birke2', tiefe: 792, bogen: birke(21, 452, 794, 430, -1) }, { id: 'birke3', tiefe: 850, bogen: birke(23, 1965, 852, 720, -1) }, { id: 'birke4', tiefe: 780, bogen: birke(24, 1846, 782, 400, 1) },
        { id: 'kiefer', tiefe: 905, bogen: kiefer() },
        ...[[700, 838, 74, 5], [1216, 826, 66, 6], [560, 900, 96, 7], [1346, 1012, 96, 8], [1880, 950, 110, 8], [40, 930, 110, 8], [1560, 1060, 120, 7], [470, 1070, 110, 6]].map(([x, y, w, n], i) => ({ id: 'bult' + i, tiefe: y, bogen: bult(60 + i, x, y, w, n) })),
        { id: 'laub', tiefe: 1004, bogen: laub(), fuss: [218, 1004] }, { id: 'vorn', tiefe: 1150, bogen: vorn() }
      ];
    },

    /* Laternen: gehen bei Stille von hinten nach vorn an, bei Lärm wieder aus */
    an: 0, voll: 0,
    beginne() { this.an = this.voll = 0; LAMPEN.forEach((_, i) => { gsap.killTweensOf(Buehne.lagen['licht' + i]); gsap.set(Buehne.lagen['licht' + i], { opacity: 0 }); }); },
    takt(dt, s) {
      this.voll = Math.max(0, Math.min(alle, this.voll + (s.phase === 'laut' ? -dt / 1.1 : s.laut ? 0 : dt / (s.abstand > 90 ? 45 : 11))));
      const n = Math.floor(this.voll + .001); while (this.an < n) { gsap.to(Buehne.lagen['licht' + this.an], { opacity: 1, duration: 1.6, ease: 'sine.out' }); this.an++; } while (this.an > Math.ceil(this.voll)) { this.an--; gsap.to(Buehne.lagen['licht' + this.an], { opacity: 0, duration: .5 }); }
    },

    tiere: [
      { art: 'moorfrosch', nr: 0, platz: { x: 1262, y: 852, blick: 1 } },
      { art: 'feldhase', platz: { x: 1400, y: 1030, blick: -1 } },
      { art: 'fledermaus', nr: 0 },
      { art: 'dachs', platz: { x: 420, y: 944, blick: 1 } },
      { art: 'uhu', giebel: { x: AST[0] + 6, y: AST[1] + 6 }, z: 906, faktor: .8 },
      { art: 'rotfuchs', platz: { x: 1690, y: 996, blick: -1 } },
      { art: 'nachtfalter', lampe: 4 },
      { art: 'igel', platz: { x: 384, y: 1012, blick: 1 } },
      { art: 'gluehwuermchen' },
      { art: 'reh', platz: { x: 1500, y: 884, blick: -1 } },
      { art: 'moorfrosch', nr: 1, platz: { x: 672, y: 1026, blick: -1 } },
      { art: 'fledermaus', nr: 1 },
      { art: 'birkhahn', platz: { x: 730, y: 886, blick: 1 }, selten: true },
      { art: 'luchs', platz: { x: 1210, y: 934, blick: 1 }, selten: true },
      { art: 'moorfrosch', nr: 1, platz: { x: 980, y: 1040, blick: -1 }, von: [150, 30], klein: .8 },
      { art: 'moorfrosch', nr: 0, platz: { x: 330, y: 822, blick: 1 }, von: [60, -60] },
      { art: 'moorfrosch', nr: 1, platz: { x: 1800, y: 900, blick: -1 }, von: [90, -50] },
      { art: 'fledermaus', nr: 2 },
      { art: 'fledermaus', nr: 3, klein: .8 },
      { art: 'fledermaus', nr: 0, klein: .8 },
      { art: 'nachtfalter', lampe: 2, klein: .7 },
      { art: 'nachtfalter', lampe: 5 },
      { art: 'nachtfalter', lampe: 3, klein: .6 },
      { art: 'gluehwuermchen', klein: .7 },
      { art: 'gluehwuermchen', klein: .55 },
      { art: 'reh', platz: { x: 1380, y: 858, blick: -1 }, klein: .7 },
      { art: 'reh', platz: { x: 560, y: 800, blick: 1 }, klein: .9 },
      { art: 'dachs', platz: { x: 250, y: 1056, blick: 1 }, klein: .75 },
      { art: 'feldhase', platz: { x: 1130, y: 1056, blick: -1 }, klein: .75 },
      { art: 'feldhase', platz: { x: 200, y: 896, blick: 1 } },
      { art: 'rotfuchs', platz: { x: 1830, y: 1042, blick: -1 }, klein: .68 },
      { art: 'igel', platz: { x: 520, y: 1056, blick: 1 }, klein: .7 },
      { art: 'biber', platz: { x: 470, y: 856, blick: 1 } },
      { art: 'birkhahn', platz: { x: 1640, y: 846, blick: -1 } },
      { art: 'irrlicht', selten: true, geduld: [10, 30] }
    ]
  };
})();
