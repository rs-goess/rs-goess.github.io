/* Tiere der Tiefsee, gezeichnet aus Lichtpunkten. Alle mit Blick nach rechts, Nullpunkt in der Mitte.
   Jedes Tier behält seine eigene Farbe. biege() bewegt die Punkte: teil sagt, wozu ein Punkt gehört, u, wie weit außen er sitzt. */
(function () {
  'use strict';
  const { Form, lichttier, kurve, rgb, rnd } = Licht, { zuf } = Figur, PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  /* ton: eigene Farbe für das zweite Tier einer Art. Helle Punkte (Augen, Lichter) bleiben hell. */
  const art = (id, name, neu) => { Tiere[id] = { name, neu(e) { const t = neu(e); if (e.ton) { const z = rgb(e.ton); t.form.forEach(p => { const h = Math.min(...p.f), m = h > .7 ? .15 : .78; p.f = p.f.map((v, i) => v + (z[i] - v) * m); }); } return t; } }; };
  const puls = (t, von, zu, d, n) => gsap.timeline().fromTo(t, { hell: von }, { hell: zu, duration: d, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }).set(t, { hell: 1 });
  const wechsel = (t, farbe) => gsap.timeline().call(() => { t.farbe = rgb(farbe); }).to(t, { misch: .85, duration: 1.2, ease: 'sine.inOut' }).to(t, { misch: 0, duration: 1.6, ease: 'sine.inOut' }, '+=1.4');

  art('laternenfische', 'Laternenfische', () => {
    const f = new Form(), N = 11, lage = Array.from({ length: N }, (_, i) => [(i % 4) * 92 - 150 + zuf(-16, 16), (i % 3) * 62 - 62 + zuf(-14, 14), zuf(0, PI2)]);
    for (let i = 0; i < N; i++) { const leib = [[38, 2], [18, -14], [-14, -12], [-34, 0], [-14, 13], [18, 15]], o = { teil: i, zitter: .6 }; f.umriss(leib, 30, '#57c7ff', 3, o).linie([[-32, 0], [-52, -14], [-46, 0], [-52, 14], [-32, 0]], 16, '#57c7ff', 2.8, o); for (let k = 0; k < 6; k++) f.punkt(-20 + k * 9, 8, '#ffe27a', 4.4, { teil: i, u: 1 }); f.punkt(25, -3, '#ffffff', 4.6, { teil: i }); }
    const t = lichttier('laternenfische', { form: f, hoch: 130, weit: 260, biege(p, T, t) { const l = lage[p.teil], e = t.eng; p.y += sin(T * 7 + l[2] + p.x * .06) * Math.max(0, 10 - p.x) * .1; p.hell = p.u ? .6 + .6 * sin(T * 3 - p.teil * .55) : 1; const w = T * .5 + p.teil / N * PI2; p.x += l[0] * (1 - e) + cos(w) * 120 * e + sin(T * .7 + l[2]) * 14; p.y += l[1] * (1 - e) + sin(w) * 84 * e + cos(T * .9 + l[2]) * 10; } }); t.eng = 0;
    const ring = () => gsap.timeline().to(t, { eng: 1, duration: 2.2, ease: 'sine.inOut' }).to(t, { eng: 0, duration: 2.2, ease: 'sine.inOut' }, '+=3.4'); t.repertoire = [[3, t.wandert], [2, ring], [1, () => puls(t, 1, 1.7, .4, 4)]]; t.taten = { ring }; return t;
  });

  art('qualle', 'Leuchtqualle', e => {
    const A = ['#ff86c8', '#b58cff', '#6fd8ff', '#ffb36b', '#8df0a8'][e.nr], H = ['#ffd6ec', '#e6d4ff', '#d8f4ff', '#ffe6c8', '#e0ffe6'][e.nr], f = new Form(), glocke = Array.from({ length: 13 }, (_, i) => { const w = Math.PI + i / 12 * Math.PI; return [cos(w) * 88, sin(w) * 92]; });
    f.linie(glocke, 110, H, 4.2, { teil: 1 }).flaeche([...glocke, [40, 10], [-40, 10]], 170, A, 3.4, { teil: 1, hell: .5 }).linie([[-88, 0], [-60, 14], [-30, 4], [0, 15], [30, 4], [60, 14], [88, 0]], 70, A, 4.4, { teil: 1 });
    [-44, -16, 14, 44].forEach(x => f.linie([[x * .7, -56], [x, -20]], 14, H, 3.4, { teil: 1, hell: .8 })); for (let i = 0; i < 9; i++) f.linie([[-72 + i * 18, 8], [-72 + i * 18, 90], [-72 + i * 18, 170 + (i % 3) * 34]], 34, A, 3.4, { teil: 2 + i, duenn: .5, nach: H }); [-24, 0, 24].forEach((x, i) => f.linie([[x, 6], [x * 1.2, 60], [x, 118]], 34, H, 5, { teil: 20 + i, zitter: 5, hell: .7 }));
    const t = lichttier('qualle' + e.nr, { form: f, hoch: 120, faktor: [1.05, .8, .62, .5, .58][e.nr], steht: true, weit: 70, hub: 24, anlauf: 0, biege(p, T) { const z = sin(T * 1.6), q = p.teil === 1 ? 1 + z * .1 * (1 + p.y / 120) : 1; p.x *= q; if (p.teil === 1) p.y *= 1 - z * .06; else { p.x += sin(T * 1.6 - p.u * 4 + p.teil) * 22 * p.u; p.y += -z * 14 * p.u; } p.hell = .75 + .35 * sin(T * 1.6 - p.u * 5); } });
    const steigt = () => gsap.timeline().add(t.schwimm(t.platz.x + zuf(-50, 50), t.platz.y - zuf(50, 90), 4)).add(t.schwimm(t.platz.x, t.platz.y, 5)); t.repertoire = [[3, steigt], [2, () => wechsel(t, e.nr ? '#5cf0d0' : '#ffc05c')], [1, () => puls(t, 1, 1.6, .7, 3)]]; t.taten = { steigt }; return t;
  });

  art('seepferdchen', 'Seepferdchen', () => {
    const A = '#ffd25c', f = new Form(), r = [[30, -104], [6, -122], [-18, -110], [-24, -84], [-12, -62], [-34, -30], [-40, 10], [-24, 46], [-6, 74], [2, 102], [-10, 124], [-30, 122], [-32, 104], [-18, 102]], v = [[58, -92], [30, -90], [12, -80], [14, -58], [26, -26], [26, 10], [10, 44], [14, 74], [18, 104], [4, 138], [-28, 142], [-50, 120], [-40, 92], [-18, 88]];
    f.linie(r, 130, A, 4).linie(v, 130, A, 4).linie([[30, -104], [60, -100], [58, -90]], 18, A, 4).flaeche([[-18, -70], [12, -70], [26, -20], [22, 14], [0, 50], [-24, 40], [-36, 0]], 90, '#ffae3c', 3.2, { hell: .55 });
    for (let i = 0; i < 8; i++) f.linie([[-34 + Math.abs(i - 3) * 2, -44 + i * 14], [20 - Math.abs(i - 2) * 2, -40 + i * 13]], 9, '#fff0b8', 2.8, { hell: .8 }); f.linie([[-34, -26], [-66, -14], [-62, 12], [-38, 14]], 30, '#fff0b8', 3.2, { teil: 1 }); [[-10, -122, -14, -140], [4, -124, 6, -144], [-20, -112, -34, -124]].forEach(([a, b, c, d]) => f.linie([[a, b], [c, d]], 7, '#fff0b8', 3.4)); f.auge(8, -100, 8);
    const t = lichttier('seepferdchen', { form: f, hoch: 146, faktor: .82, steht: true, weit: 80, hub: 22, anlauf: 60, biege(p, T, t) { if (p.teil === 1) p.x += sin(T * 14 + p.y * .2) * 5; if (p.y > 60) { const q = (p.y - 60) / 80; p.x += sin(T * 1.1) * 16 * q - t.roll * 26 * q; p.y -= t.roll * 24 * q; } p.x += sin(T * 1.3 + p.y * .02) * 3; } }); t.roll = 0;
    const rollt = () => gsap.timeline().to(t, { roll: 1, duration: .8, ease: 'back.out(1.6)' }).to(t, { roll: 0, duration: 1, ease: 'sine.inOut' }, '+=1'), nickt = () => gsap.timeline().to(t, { w: .22, duration: .5, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(t, { w: 0, duration: .3 }); t.repertoire = [[3, t.wandert], [2, rollt], [2, nickt]]; t.taten = { rollt, nickt }; return t;
  });

  art('schildkroete', 'Schildkröte', () => {
    const A = '#7ff0a0', P = '#c9ffb0', f = new Form(), panzer = [[84, 2], [52, -44], [-10, -58], [-70, -34], [-98, 6], [-60, 30], [10, 36], [62, 26]];
    f.umriss(panzer, 130, A, 4.4).flaeche(panzer, 150, '#3fae7a', 3.2, { hell: .5 }); [[-50, -14], [-8, -22], [36, -14], [-28, 10], [16, 10]].forEach(([x, y]) => f.umriss(Array.from({ length: 6 }, (_, i) => [x + cos(i / 6 * PI2) * 19, y + sin(i / 6 * PI2) * 14]), 20, P, 3, { zitter: .6 }));
    f.umriss([[78, -10], [100, -26], [128, -24], [142, -8], [128, 6], [96, 8]], 48, A, 4.2).auge(120, -13, 6).linie([[140, -4], [124, 0]], 6, P, 2.8); const vorn = [[48, 22], [72, 60], [54, 108], [30, 132], [24, 92], [20, 34]], hint = [[-62, 20], [-88, 40], [-118, 52], [-102, 30], [-78, 10]];
    f.umriss(vorn, 60, A, 4, { teil: 1 }).flaeche(vorn, 40, P, 3, { teil: 1 }).umriss(vorn.map(p => [p[0] + 16, p[1] - 8]), 40, '#3fae7a', 3, { teil: 2, hell: .6 }).umriss(hint, 34, A, 3.6, { teil: 3 });
    const t = lichttier('schildkroete', { form: f, hoch: 84, weit: 230, hub: 18, biege(p, T) { if (p.teil === 1 || p.teil === 2) { const w = sin(T * 1.5 - (p.teil === 2 ? .5 : 0)) * .75 + .1, x = p.x - 36, y = p.y - 24; p.x = 36 + x * cos(w) - y * sin(w); p.y = 24 + (x * sin(w) + y * cos(w)) * (.62 + .38 * cos(T * 1.5)); } else if (p.teil === 3) p.y += sin(T * 1.5 + 2) * 12; } });
    const rolle = () => gsap.timeline().to(t, { w: -PI2, duration: 3, ease: 'sine.inOut' }).set(t, { w: 0 }); t.repertoire = [[4, t.wandert], [1, rolle]]; t.taten = { rolle }; return t;
  });

  art('krake', 'Krake', () => {
    const A = '#ff7a4d', H = '#ffc09a', f = new Form(), kopf = [[-44, 10], [-58, -40], [-40, -98], [4, -118], [46, -98], [62, -42], [46, 10]]; f.linie(kopf, 110, A, 4.6).flaeche([...kopf, [0, 24]], 170, '#d9482e', 3.4, { hell: .5 }); [[-20, -70], [8, -92], [30, -66], [-30, -34], [2, -50]].forEach(([x, y]) => f.punkt(x, y, H, 6, { hell: .8 })); f.auge(18, -18, 11).auge(-18, -16, 10).linie([[-8, 6], [2, 12], [12, 6]], 10, H, 3.4);
    for (let i = 0; i < 8; i++) { const q = i - 3.5, s = Math.sign(q), a = Math.abs(q); f.linie([[q * 12, 12], [q * 30, 34 - a * 5], [q * 48, 46], [q * 58 + s * 18, 34 - a * 4], [q * 62 + s * 34, 14 - a * 5]], 54, A, 6, { teil: i + 1, duenn: .6 }); kurve([[q * 12, 20], [q * 30, 43 - a * 5], [q * 48, 55]], 8).forEach(([x, y, u]) => f.punkt(x, y, H, 4.2 - u, { teil: i + 1, u: u * .6, hell: .9 })); }
    const t = lichttier('krake', { form: f, hoch: 122, faktor: 1.05, weit: 110, hub: 5, anlauf: 160, biege(p, T, t) { if (p.teil) { const u = p.u, w = T * 1.5 + p.teil * 1.3; p.x += sin(w - u * 4) * 20 * u * (1 + t.wink * 1.4); p.y += cos(w - u * 3.4) * 15 * u - (t.wink && (p.teil === 1 || p.teil === 8) ? t.wink * 96 * u : 0); } else { p.x *= 1 + sin(T * 1.2) * .03; p.y *= 1 + cos(T * 1.2) * .03; } } }); t.wink = 0;
    const winkt = () => gsap.timeline().to(t, { wink: 1, duration: .7, ease: 'back.out(1.5)' }).to(t, { wink: 0, duration: .8, ease: 'sine.inOut' }, '+=2.2'), tarnt = () => wechsel(t, ['#54c6c0', '#b48cff', '#ffd25c'][Math.floor(Math.random() * 3)]); t.repertoire = [[3, winkt], [3, tarnt], [2, t.wandert]]; t.taten = { winkt, tarnt }; return t;
  });

  art('dumbo', 'Dumbo-Oktopus', () => {
    const A = '#ffa8c4', H = '#ffe0ea', f = new Form(), kopf = [[-50, 8], [-56, -40], [-30, -80], [6, -88], [40, -74], [58, -34], [52, 8]]; f.linie(kopf, 90, A, 4.6).flaeche([...kopf, [0, 26]], 130, '#e87aa0', 3.4, { hell: .5 });
    const ohr = v => [[v * 44, -66], [v * 78, -112], [v * 106, -106], [v * 98, -70], [v * 56, -44]]; [-1, 1].forEach((v, i) => f.umriss(ohr(v), 44, H, 4.2, { teil: 10 + i }).flaeche(ohr(v), 26, A, 3.2, { teil: 10 + i })); f.auge(22, -24, 9).auge(-16, -24, 9).linie([[-6, -6], [3, 0], [12, -6]], 9, H, 3.4); f.linie([[-54, 8], [-70, 44], [-54, 60], [-34, 44], [-18, 64], [0, 46], [18, 64], [34, 44], [54, 60], [70, 44], [54, 8]], 120, A, 4.2, { teil: 1 });
    const t = lichttier('dumbo', { form: f, hoch: 116, faktor: .84, weit: 150, hub: 26, steht: true, biege(p, T, t) { if (p.teil >= 10) { const v = p.teil === 10 ? -1 : 1, w = sin(T * 3.2) * .55 * v, x = p.x - v * 46, y = p.y + 58; p.x = v * 46 + x * cos(w) - y * sin(w); p.y = -58 + x * sin(w) + y * cos(w); } else if (p.teil === 1 && p.y > 20) { p.x *= 1 + sin(T * 1.6) * .14; p.y += sin(T * 3.2 + p.x * .06) * 6; } } });
    const huepft = () => gsap.timeline().add(t.schwimm(t.platz.x + zuf(-80, 80), t.platz.y - 80, 1.6, 'sine.out')).add(t.schwimm(t.platz.x, t.platz.y, 3)); t.repertoire = [[3, t.wandert], [3, huepft], [1, () => puls(t, 1, 1.6, .5, 3)]]; t.taten = { huepft }; return t;
  });

  art('manta', 'Mantarochen', () => {
    const A = '#6fa8ff', H = '#d4e6ff', f = new Form(), rand = [[96, 4], [70, -10], [30, -40], [-30, -96], [-70, -128], [-60, -70], [-64, -22], [-84, 0], [-64, 22], [-60, 70], [-70, 128], [-30, 96], [30, 40], [70, 16]]; f.umriss(rand, 230, A, 4.2).flaeche(rand, 260, '#3f6fd0', 3.2, { hell: .5 }); [[34, -14], [34, 18], [10, -30], [10, 34], [-16, -50], [-16, 54]].forEach(([x, y]) => f.linie([[x, y], [x - 16, y + (y > 0 ? 7 : -7)]], 8, H, 3.6)); f.linie([[92, -8], [122, -18], [128, -6]], 16, H, 3.8).linie([[92, 14], [122, 24], [128, 12]], 16, H, 3.8).linie([[-84, 0], [-150, 4], [-220, -6]], 40, A, 3.4, { teil: 2, duenn: .6 }).auge(74, -12, 5).auge(74, 18, 5);
    const t = lichttier('manta', { form: f, hoch: 130, faktor: 1.05, weit: 420, hub: 16, anlauf: 420, biege(p, T) { const a = Math.abs(p.y); if (p.teil === 2) { p.y += sin(T * 1.8 - p.u * 3) * 24 * p.u; return; } const q = a / 128, w = sin(T * 1.9 - q * .8); p.y *= .62 + .3 * Math.abs(cos(T * 1.9 - q * .8)) ; p.y += w * 46 * q * q; p.x += w * 8 * q; } });
    const looping = () => { const a = { f: 0 }; let x, y; return gsap.timeline().to(a, { f: 1, duration: 4.6, ease: 'sine.inOut', onUpdate() { if (x == null) { x = t.ort.x; y = t.ort.y; } const b = Math.sign(t.ort.blick), w = a.f * PI2; t.ort.x = x + b * sin(w) * 130; t.ort.y = y + (1 - cos(w)) * 90; t.w = w; t.stelle(); } }).set(t, { w: 0 }); }; t.repertoire = [[4, t.wandert], [1, looping]]; t.taten = { looping }; return t;
  });

  art('anglerfisch', 'Anglerfisch', () => {
    const A = '#5fd6c8', H = '#c8fff4', L = '#fff08a', f = new Form(), leib = [[86, -22], [44, -66], [-18, -74], [-74, -44], [-100, -4], [-74, 44], [-14, 72], [46, 62], [84, 36]]; f.linie(leib, 170, A, 4.4).flaeche([...leib, [50, 8]], 200, '#1f7d86', 3.2, { hell: .5 });
    f.linie([[86, -22], [60, -6], [44, 4]], 30, H, 4, { teil: 3 }).linie([[84, 36], [62, 24], [44, 4]], 30, H, 4, { teil: 4 }); [[78, -14, 12], [66, -6, 13], [56, 0, 10]].forEach(([x, y, l]) => f.linie([[x - 4, y], [x, y + l], [x + 4, y - 2]], 9, '#ffffff', 3, { teil: 3, zitter: .3 })); [[76, 30, -13], [64, 24, -13], [54, 14, -9]].forEach(([x, y, l]) => f.linie([[x - 4, y], [x, y + l], [x + 4, y]], 9, '#ffffff', 3, { teil: 4, zitter: .3 }));
    f.auge(34, -32, 11, { farbe: H }).umriss([[-98, -4], [-136, -38], [-128, 0], [-138, 36]], 54, A, 4, { teil: 1 }).umriss([[-20, 8], [-52, -8], [-56, 24], [-28, 26]], 34, H, 3.4, { teil: 2 }).linie([[-40, -70], [-20, -98], [10, -76]], 30, A, 3.6).linie([[30, -68], [50, -116], [96, -128], [124, -104]], 44, A, 3.4, { teil: 5 }); for (let i = 0; i < 34; i++) { const w = rnd() * PI2, r = rnd() * 13; f.punkt(126 + cos(w) * r, -92 + sin(w) * r, L, 6.5, { teil: 5, u: 1.1, hell: 1 }); }
    const t = lichttier('anglerfisch', { form: f, hoch: 130, faktor: 1.08, weit: 170, hub: 12, biege(p, T, t) { if (p.teil === 1) p.x += sin(T * 3) * .2 * (p.x + 98) + sin(T * 3) * 5; else if (p.teil === 2) p.y += sin(T * 4) * 7; else if (p.teil === 3) p.y -= t.maul * 14; else if (p.teil === 4) p.y += t.maul * 20; else if (p.teil === 5) { p.x += sin(T * 1.6) * 12 * p.u; p.y += cos(T * 2.1) * 8 * p.u; if (p.u > 1) p.hell = .8 + .5 * sin(T * 2.4); } } }); t.maul = 0;
    const schnappt = () => gsap.timeline().to(t, { maul: 1, duration: 1.1, ease: 'sine.inOut' }).to(t, { maul: 0, duration: .14, ease: 'power2.in' }, '+=.7').to(t, { maul: .4, duration: .2, repeat: 3, yoyo: true }).to(t, { maul: 0, duration: .2 }); t.repertoire = [[3, schnappt], [3, t.wandert]]; t.taten = { schnappt }; return t;
  });

  art('kalmar', 'Leuchtkalmar', () => {
    const A = '#c98cff', H = '#f0dcff', f = new Form(), mantel = [[-128, 0], [-86, -30], [-10, -32], [44, -24], [44, 24], [-10, 32], [-86, 30]]; f.umriss(mantel, 140, A, 4.2).flaeche(mantel, 120, '#8a4fd0', 3.2, { hell: .5 }).umriss([[-122, 0], [-96, -56], [-62, -40], [-70, 0], [-62, 40], [-96, 56]], 70, A, 3.8, { teil: 1 }).umriss([[44, -20], [78, -22], [90, 0], [78, 22], [44, 20]], 50, H, 4).auge(66, -6, 9);
    for (let i = 0; i < 8; i++) f.linie([[86, -16 + i * 4.6], [130, -26 + i * 7.4], [172, -24 + i * 7]], 24, A, 3.8, { teil: 2 + i, duenn: .5 }); [-10, 10].forEach((y, i) => f.linie([[88, y], [170, y * 2.4], [236, y * 1.4]], 34, H, 3.4, { teil: 10 + i })); for (let i = 0; i < 14; i++) f.punkt(-100 + i * 10, 12 * sin(i * 1.7), '#7dffe8', 5.5, { teil: 20, u: i / 13 });
    const t = lichttier('kalmar', { form: f, hoch: 62, faktor: .86, weit: 200, hub: 14, biege(p, T, t) { if (p.teil === 1) p.y *= 1 + sin(T * 5) * .12; else if (p.teil === 20) p.hell = .3 + 1.1 * Math.max(0, sin(T * 4 - p.u * 7)); else if (p.teil) { p.y += sin(T * 2.2 + p.teil - p.u * 3) * 13 * p.u; p.y *= 1 + t.auf * 1.2 * p.u; } } }); t.auf = 0;
    const schub = () => { const b = Math.sign(t.ort.blick), x = t.ort.x > t.platz.x ? t.platz.x - 170 : t.platz.x + 170; return gsap.timeline().to(t, { auf: 1, duration: .8, ease: 'sine.inOut' }).to(t, { auf: 0, duration: .2 }).add(t.schwimm(x, t.platz.y + zuf(-30, 30), 1.5, 'power2.out'), '<'); }; t.repertoire = [[3, schub], [2, t.wandert], [2, () => puls(t, 1, 1.8, .22, 5)]]; t.taten = { schub }; return t;
  });

  art('pelikanaal', 'Pelikanaal', () => {
    const A = '#ff9f6b', H = '#ffe0c0', f = new Form(); f.linie([[60, -12], [0, -18], [-80, -14], [-180, -8], [-280, -2]], 120, A, 4, { teil: 1, duenn: .5 }).linie([[40, 16], [0, 14], [-80, 8], [-180, 4], [-280, 0]], 100, A, 3.6, { teil: 1, duenn: .5 }); f.linie([[46, -14], [92, -24], [142, -10]], 46, H, 4.2, { teil: 2 }).linie([[38, 12], [80, 30], [140, 2]], 50, H, 4.2, { teil: 3 }).flaeche([[46, -10], [92, -18], [138, -6], [84, 22], [42, 12]], 60, '#d05a3a', 3, { teil: 4 }).auge(122, -18, 5, { teil: 2 }); for (let i = 0; i < 12; i++) f.punkt(-284 - rnd() * 14, -2 + rnd() * 10 - 5, '#ff5c7a', 6, { teil: 1, u: 1 });
    const t = lichttier('pelikanaal', { form: f, hoch: 70, faktor: .86, weit: 190, hub: 10, biege(p, T, t) { const m = t.maul; if (p.teil === 1) { const q = Math.max(0, 60 - p.x) / 340; p.y += sin(T * 2.4 - q * 8) * 46 * q; } else if (p.teil === 2) p.y -= m * 34 * Math.max(0, (p.x - 40) / 100); else if (p.teil === 3) p.y += m * 78 * sin(Math.min(1, Math.max(0, (p.x - 36) / 106)) * 3.14) + m * 16; else if (p.teil === 4) p.y *= 1 + m * 2.6; } }); t.maul = 0;
    const blaeht = () => gsap.timeline().to(t, { maul: 1, duration: 1.2, ease: 'back.out(1.4)' }).to(t, { maul: 0, duration: 1.4, ease: 'sine.inOut' }, '+=1.2'); t.repertoire = [[3, blaeht], [3, t.wandert]]; t.taten = { blaeht }; return t;
  });

  art('pottwal', 'Pottwal', () => {
    const A = '#9ab8ff', H = '#e8f0ff', f = new Form(), leib = [[330, -70], [322, -118], [240, -138], [100, -130], [-60, -106], [-200, -60], [-300, -18], [-356, 0], [-300, 18], [-190, 46], [-40, 78], [120, 84], [220, 66], [200, 44], [318, 30], [336, -20]]; f.umriss(leib, 420, A, 5).flaeche(leib, 520, '#4668c0', 3.6, { hell: .45 }).umriss([[-340, 0], [-392, -56], [-440, -74], [-410, -14], [-404, 0], [-410, 14], [-440, 74], [-392, 52]], 110, A, 4.6, { teil: 1 });
    f.linie([[318, 28], [240, 40], [170, 30]], 46, H, 4).linie([[130, 70], [100, 128], [52, 140], [70, 84]], 54, A, 4.4, { teil: 2 }).auge(158, 6, 8); for (let i = 0; i < 9; i++) f.linie([[-90 - i * 18, -90 + i * 7], [-30 - i * 18, -60 + i * 7]], 9, '#7f9ff0', 3, { hell: .6 }); for (let i = 0; i < 7; i++) f.punkt(230 + i * 12, 44 - i * 1.4, '#ffffff', 4, { hell: .8 });
    const t = lichttier('pottwal', { form: f, hoch: 140, faktor: 1.12, weit: 360, hub: 20, anlauf: 520, biege(p, T, t) { const q = Math.max(0, -p.x) / 440; p.y += sin(T * 1.05 - q * 1.6) * 50 * q * q; if (p.teil === 2) p.y += sin(T * 1.05) * 12; if (t.ruf) p.hell = 1 + t.ruf * .9 * Math.max(0, sin(T * 7 + p.x * .02)); } }); t.ruf = 0;
    const singt = () => gsap.timeline().to(t, { ruf: 1, duration: .8 }).to(t, { ruf: 0, duration: 1 }, '+=2.6'); t.wandert = () => t.schwimm(t.ort.x > t.platz.x ? t.platz.x - zuf(200, 340) : t.platz.x + zuf(200, 340), t.platz.y + zuf(-60, 40), zuf(9, 12)); t.repertoire = [[3, t.wandert], [2, singt]]; t.taten = { singt }; return t;
  });

  art('kugelfisch', 'Kugelfisch', () => {
    const A = '#ffe07a', H = '#fff6cf', f = new Form(), leib = [[62, 2], [40, -34], [0, -44], [-42, -30], [-66, 0], [-42, 32], [0, 46], [42, 34]];
    f.umriss(leib, 100, A, 4.2, { teil: 1 }).flaeche(leib, 110, '#d8a23a', 3.2, { teil: 1, hell: .5 }); for (let i = 0; i < 18; i++) { const w = i / 18 * PI2, x = cos(w) * 60, y = sin(w) * 42; for (let k = 0; k < 4; k++) f.punkt(x, y, H, 3.6 - k * .5, { teil: 2, u: k / 3 }); }
    f.umriss([[-62, 0], [-92, -24], [-86, 0], [-92, 24]], 28, A, 3.8, { teil: 3 }).umriss([[-8, 6], [-30, -4], [-32, 18]], 20, H, 3.4, { teil: 4 }).auge(34, -14, 10).linie([[58, 8], [66, 12], [58, 17]], 8, H, 3.4, { teil: 1 });
    const t = lichttier('kugelfisch', { form: f, hoch: 64, weit: 130, hub: 12, biege(p, T, t) { const d = 1 + t.dick * .55; if (p.teil === 2) { const l = p.u * (6 + 26 * t.dick), a = Math.atan2(p.y * 1.4, p.x); p.x = p.x * d + cos(a) * l; p.y = p.y * d + sin(a) * l; } else if (p.teil === 1) { p.x *= d; p.y *= d; } else if (p.teil === 3) { p.x = p.x * 1 - 34 * t.dick + sin(T * 6) * .16 * (p.x + 62); } else if (p.teil === 4) p.y += sin(T * 9) * 6; } }); t.dick = 0;
    const blaeht = () => gsap.timeline().to(t, { dick: 1, duration: .5, ease: 'back.out(2)' }).to(t, { dick: .85, duration: .3, repeat: 3, yoyo: true }).to(t, { dick: 0, duration: 1.6, ease: 'sine.inOut' }, '+=.6'); t.repertoire = [[3, blaeht], [3, t.wandert]]; t.taten = { blaeht }; return t;
  });

  art('garnele', 'Leuchtgarnele', () => {
    const A = '#ff6f5c', H = '#ffd2c4', f = new Form(), rueck = [[58, -6], [30, -24], [-8, -26], [-40, -10], [-58, 18], [-52, 40]], bauch = [[58, 4], [28, 2], [-4, -2], [-28, 10], [-40, 28], [-42, 42]];
    f.linie(rueck, 70, A, 3.8, { teil: 1 }).linie(bauch, 56, A, 3.6, { teil: 1 }).linie([[-52, 40], [-70, 54], [-46, 60], [-34, 50]], 22, H, 3.6, { teil: 1 }); [0, 1, 2, 3, 4].forEach(i => f.linie([[34 - i * 13, 2 + i], [28 - i * 13, 22 + i]], 7, H, 3, { teil: 2, u: i })); [[34, -20, 34, 2], [14, -25, 12, 0], [-8, -26, -8, 0], [-28, -16, -22, 8]].forEach(([a, b, c, d]) => f.linie([[a, b], [c, d]], 8, H, 2.8, { teil: 1, hell: .7 }));
    f.linie([[56, -6], [96, -34], [140, -30]], 30, H, 2.8, { teil: 3, duenn: .4 }).linie([[56, -4], [100, -14], [146, -4]], 30, H, 2.8, { teil: 3, duenn: .4 }).auge(48, -10, 5); for (let i = 0; i < 4; i++) f.punkt(20 - i * 16, -8 + i * 2, '#8dfff0', 5, { teil: 4, u: i });
    const t = lichttier('garnele', { form: f, hoch: 46, faktor: .9, weit: 120, hub: 9, biege(p, T) { if (p.teil === 2) p.x += sin(T * 8 - p.u) * 6 * Math.max(0, p.y / 20); else if (p.teil === 3) p.y += sin(T * 2.2 + p.x * .02) * 12 * Math.max(0, (p.x - 56) / 90); else if (p.teil === 4) p.hell = .4 + 1.1 * Math.max(0, sin(T * 3 - p.u * .9)); } });
    const schnipst = () => gsap.timeline().add(t.schwimm(t.ort.x - Math.sign(t.ort.blick) * 14, t.ort.y - 46, .28, 'power3.out')).add(t.schwimm(t.platz.x, t.platz.y, 2.2)); t.repertoire = [[3, t.wandert], [2, schnipst]]; t.taten = { schnipst }; return t;
  });

  art('seestern', 'Seestern', () => {
    const A = '#ff8a4c', H = '#ffe0c0', f = new Form(), rand = Array.from({ length: 10 }, (_, i) => { const w = -1.57 + i / 10 * PI2, r = i % 2 ? 24 : 62; return [cos(w) * r, sin(w) * r * .8]; });
    f.umriss(rand, 120, A, 4).flaeche(rand, 80, '#c9522a', 3.2, { hell: .55 }); for (let i = 0; i < 5; i++) { const w = -1.57 + i / 5 * PI2; for (let k = 1; k < 6; k++) f.punkt(cos(w) * k * 9, sin(w) * k * 7.2, H, 4 - k * .3, { teil: 1, u: k }); } f.auge(-9, -4, 5).auge(9, -4, 5).linie([[-6, 8], [0, 12], [6, 8]], 8, H, 3);
    const t = lichttier('seestern', { form: f, hoch: 56, weit: 60, hub: 0, anlauf: 40, steht: true, biege(p, T) { const r = Math.hypot(p.x, p.y) / 62; p.y -= Math.max(0, r - .5) * 14 * (1 + sin(T * 1.3 + Math.atan2(p.y, p.x) * 2)); if (p.teil) p.hell = .5 + .8 * Math.max(0, sin(T * 2 - p.u)); } });
    const rad = () => { const v = t.ort.x > t.platz.x ? -1 : 1; return gsap.timeline().add(t.schwimm(t.platz.x + v * 70, t.platz.y, 2.6)).to(t, { w: v * PI2, duration: 2.6, ease: 'sine.inOut' }, 0).set(t, { w: 0 }); }; t.repertoire = [[2, rad], [2, () => puls(t, 1, 1.5, .6, 3)]]; t.taten = { rad }; return t;
  });

  art('nautilus', 'Perlboot', () => {
    const A = '#ffb0a0', H = '#fff0e0', f = new Form(), n = 110 * Licht.DICHTE; for (let i = 0; i < n; i++) { const q = i / n, w = q * 11.4, r = 8 * Math.exp(w * .19); f.punkt(-14 - cos(w) * r, -6 - sin(w) * r, A, 2.8 + q * 1.6, { hell: 1 }); }
    for (let i = 0; i < 9; i++) { const w = 6.6 + i * .5, r = 8 * Math.exp(w * .19), r0 = r * .45; f.linie([[-14 - cos(w) * r0, -6 - sin(w) * r0], [-14 - cos(w + .2) * r, -6 - sin(w + .2) * r]], 9, H, 3, { hell: .7 }); } f.auge(44, 12, 8); for (let i = 0; i < 7; i++) f.linie([[46, 22 + i * 3], [74, 22 + i * 5], [100, 14 + i * 9]], 16, H, 3.6, { teil: 1 + i, duenn: .5 });
    const t = lichttier('nautilus', { form: f, hoch: 78, faktor: .95, weit: 150, hub: 22, biege(p, T) { if (p.teil) { p.y += sin(T * 2.4 - p.u * 3 + p.teil) * 10 * p.u; p.x -= (1 + sin(T * 2.4)) * 5 * p.u; } } });
    const schub = () => gsap.timeline().add(t.schwimm(t.platz.x + zuf(-120, 120), t.platz.y - zuf(20, 70), 1.4, 'power2.out')).add(t.schwimm(t.platz.x, t.platz.y, 4)); t.repertoire = [[3, schub], [2, t.wandert]]; t.taten = { schub }; return t;
  });

  /* Der Riemenfisch wird bis zu acht Meter lang. Er kommt nur, wenn es richtig lange still war. */
  art('riemenfisch', 'Riemenfisch', () => {
    const A = '#dfe9ff', R = '#ff4f6a', f = new Form(), L = 1180, o = { teil: 1 }, r = (n, y, c, g, h) => { for (let i = 0; i < n * Licht.DICHTE; i++) { const u = i / (n * Licht.DICHTE); f.punkt(-u * L, y(u) + zuf(-1.5, 1.5), c, g * (1 - u * .4), { u, hell: h }); } };
    r(380, u => -34 * (1 - u * .8), A, 4.2, 1); r(380, u => 34 * (1 - u * .8), A, 4.2, 1); r(420, u => zuf(-30, 30) * (1 - u * .8), '#8fa8e8', 3.2, .55); r(300, u => -42 * (1 - u * .8) - 9 * Math.abs(sin(u * 190)), R, 4.4, 1); for (let i = 0; i < 26; i++) f.punkt(-60 - i * 42, zuf(-12, 12), '#7dffe8', 6, { u: i / 26, hell: .9 });
    f.linie([[0, -34], [40, -24], [62, 2], [40, 24], [0, 34]], 60, A, 4.4).auge(30, -8, 10); [0, 1, 2, 3].forEach(i => f.linie([[6 - i * 12, -38], [-4 - i * 14, -90 - i * 6], [-40 - i * 22, -128 + i * 8]], 34, R, 4.2, { u: 0 })); f.linie([[0, 34], [-14, 92], [-50, 150]], 34, R, 3.6);
    const t = lichttier('riemenfisch', { form: f, hoch: 170, faktor: .95, weit: 420, hub: 14, anlauf: 500, biege(p, T) { const q = Math.max(0, -p.x) / L; p.y += sin(T * 1.3 - q * 9) * (16 + 74 * q) * Math.min(1, q * 6); p.hell = .8 + .4 * sin(T * 2.2 - q * 14); } }); t.wandert = () => t.schwimm(t.ort.x > t.platz.x ? t.platz.x - zuf(260, 400) : t.platz.x + zuf(260, 400), t.platz.y + zuf(-90, 90), zuf(9, 12)); t.repertoire = [[3, t.wandert], [1, () => puls(t, 1, 1.5, .8, 3)]]; t.taten = {}; return t;
  });
})();
