/* Feldhase, Rotfuchs, Igel und Wildkatze. Alle mit Blick nach rechts gezeichnet. */
(function () {
  'use strict';
  const { P, B, S, schieb, bein, auge, boden, baue, blinzeln, zuckt, zuf, RUHIG, SANFT } = Figur;
  const strich = (d, f, b) => `<path d="${d}" stroke="${f}" stroke-width="${b || 3}" fill="none" stroke-linecap="round"/>`;

  /* ---------------- Feldhase ---------------- */
  Tiere.feldhase = { name: 'Feldhase', neu() {
    const F = '#bb8c5a', D = '#976b41', H = '#f1e5cf', SP = '#2f2724';
    const rumpf = B(301), kopf = B(302), ohr = B(303), ohrF = B(304), schenkel = B(305), schenkelF = B(306), blume = B(307);
    S(rumpf, [[-78, -50], [-62, -92], [-14, -110], [42, -106], [74, -84], [68, -50], [24, -26], [-40, -18]], F, {
      rand: 3.4, schatten: 1.1,
      innen: `<path d="M-90 -30Q0 -60 84 -50V10H-90Z" fill="${H}"/>` + strich('M-34 -92l-8 9M-6 -98l-8 9M22 -94l-8 9M-18 -78l-8 9M10 -80l-8 9', D, 3)
    });
    S(kopf, [[54, -110], [62, -138], [88, -148], [114, -136], [131, -114], [124, -99], [100, -90], [70, -92]], F, {
      rand: 3.2, schatten: .9,
      innen: `<path d="M98 -84Q92 -108 118 -112L140 -108V-80Z" fill="${H}"/><path d="M70 -126q10 -14 26 -14" stroke="${H}" stroke-width="6" fill="none" opacity=".7"/>`
    });
    kopf.roh(`<ellipse cx="128" cy="-115" rx="5.5" ry="4.5" fill="#5a3a35"/>` + strich('M126 -109q-3 6 -9 5', '#5a3a35', 2.4) + strich('M116 -106l26 -4M116 -103l25 5', '#f8f1e2', 1.6));
    const augen = auge(kopf, 96, -124, 10, { iris: '#c98a2b', lid: F, strich: D });
    const of = [[72, -138], [55, -184], [46, -230], [56, -252], [73, -238], [85, -192], [89, -142]];
    S(ohr, of, F, { innen: `<path d="M77 -144Q60 -190 58 -228Q74 -200 83 -146Z" fill="#e0b39a"/><path d="M30 -270H100V-230Q70 -222 30 -234Z" fill="${SP}"/>` });
    S(ohrF, schieb(of, 14, 1), D, { innen: `<path d="M40 -270H120V-229Q80 -221 40 -233Z" fill="${SP}"/>` });
    const sf = [[-82, -36], [-68, -78], [-30, -82], [-4, -52], [-14, -22], [20, -13], [27, -3], [-30, 0], [-62, -3], [-80, -14]];
    S(schenkel, sf, F, { schatten: .9, innen: strich('M-58 -20Q-40 -44 -14 -40', D, 3) });
    S(schenkelF, schieb(sf, 13, -2), D);
    S(blume, [[-96, -66], [-86, -80], [-72, -74], [-70, -58], [-84, -50]], H, { innen: `<path d="M-100 -84H-66V-70Q-84 -66 -100 -70Z" fill="${SP}"/>` });

    const t = baue('feldhase', [
      ...boden(95), { name: 'schenkelF', gelenk: [-30, -46], z: -3, bogen: schenkelF },
      { name: 'rumpf', gelenk: [-44, -44], z: 0, bogen: rumpf },
      { name: 'blume', an: 'rumpf', gelenk: [-74, -62], z: -1, bogen: blume },
      { name: 'pfoteF', an: 'rumpf', gelenk: [64, -58], z: -1, bogen: bein(311, 64, -62, 11, 8, D) },
      { name: 'pfoteN', an: 'rumpf', gelenk: [50, -58], z: 1, bogen: bein(312, 50, -62, 12, 9, F) },
      { name: 'kopf', an: 'rumpf', gelenk: [64, -98], z: 2, bogen: kopf }, ...augen,
      { name: 'ohrFL', an: 'kopf', gelenk: [92, -140], z: -1 }, { name: 'ohrF', an: 'ohrFL', gelenk: [92, -140], bogen: ohrF },
      { name: 'ohrL', an: 'kopf', gelenk: [80, -140], z: 4 }, { name: 'ohr', an: 'ohrL', gelenk: [80, -140], bogen: ohr },
      { name: 'schenkelN', gelenk: [-44, -46], z: 2, bogen: schenkel }
    ], { faktor: 1.02, hoch: 252 });
    const k = t.teil;
    t.regungen = () => blinzeln(t, tl => { zuckt(tl, k.ohr, -14); zuckt(tl, k.ohrF, 13, '<.15'); });

    /* Hoppeln in Etappen: wenige Sprünge, dann sitzen und horchen */
    t.huepfe = function (x, y, o) {
      o = Object.assign({ sprung: 150, hoehe: 24, dauer: .38, rast: .08 }, o);
      const a = o.von || [t.ort.x, t.ort.y], m = t.massBei((a[1] + y) / 2), n = Math.max(1, Math.round(Math.hypot(x - a[0], (y - a[1]) * 1.6) / (o.sprung * m)));
      const tl = gsap.timeline(), ziel = Math.sign(x - a[0]) || 1, hoch = RUHIG ? 10 : o.hoehe;
      if (Math.abs(x - a[0]) > 6) tl.add(t.wende(ziel, .2), 0);
      for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, p = { f: 0 }, dy = (o.haken || 0) * (i % 2 ? 1 : -1) * (i < n - 1 ? 1 : 0), dy0 = i ? -dy : 0;
        tl.to(p, {
          f: 1, duration: o.dauer, ease: 'none', onUpdate() {
            const f = p.f, l = Math.max(0, Math.min(1, (f - .12) / .74)), u = u0 + (u1 - u0) * l, b = Math.sin(l * Math.PI);
            t.ort.x = a[0] + (x - a[0]) * u; t.ort.y = a[1] + (y - a[1]) * u + dy0 + (dy - dy0) * l; t.ort.h = b * hoch; t.stelle();
            const w = Math.sin(l * Math.PI * 2);
            gsap.set(k.rumpf, { rotation: -w * 13 });
            gsap.set([k.schenkelN, k.schenkelF], { rotation: b * (l < .55 ? 52 : 14) });
            gsap.set([k.pfoteN, k.pfoteF], { rotation: l < .5 ? b * 34 : -b * 40 });
            gsap.set([k.ohrL, k.ohrFL], { rotation: -b * 24 });
          }
        }, i ? '>' + o.rast : '>');
      }
      return tl;
    };
    const maennchen = () => {
      const tl = gsap.timeline(SANFT);
      tl.to(k.rumpf, { rotation: -58, duration: .55, ease: 'back.out(1.3)' }, 0).to(k.kopf, { rotation: 54, duration: .55 }, .04)
        .to([k.pfoteN, k.pfoteF], { rotation: 42, duration: .4, stagger: .05 }, .1);
      /* die Ohren drehen sich unabhängig voneinander */
      tl.to(k.ohrL, { scaleX: -.75, rotation: 8, duration: .35 }, 1).to(k.ohrFL, { rotation: 16, duration: .3 }, 1.3)
        .to(k.ohrL, { scaleX: 1, rotation: 0, duration: .35 }, 2.1).to(k.ohrFL, { scaleX: -.7, rotation: -6, duration: .35 }, 2.5)
        .to(k.kopf, { rotation: 46, duration: .4 }, 2.7).to(k.ohrFL, { scaleX: 1, rotation: 0, duration: .35 }, 3.4).to(k.kopf, { rotation: 56, duration: .4 }, 3.5);
      tl.to(k.rumpf, { rotation: 0, duration: .42, ease: 'sine.in' }, 4.6).to(k.kopf, { rotation: 0, duration: .45 }, 4.6).to([k.pfoteN, k.pfoteF], { rotation: 0, duration: .4 }, 4.6);
      return tl;
    };
    const etappe = () => { const p = t.platz, x = p.x + (t.ort.x > p.x ? -zuf(25, 45) : zuf(25, 45)), y = p.y + zuf(-10, 10); return t.huepfe(x, y); };
    const mummeln = () => gsap.timeline(SANFT).to(k.kopf, { rotation: 22, duration: .5 }).to(k.kopf, { y: '+=3', duration: .12, repeat: 15, yoyo: true }).to(k.kopf, { rotation: 0, duration: .5 });
    t.taten = { maennchen, etappe, mummeln };
    t.repertoire = [[3, maennchen], [2, etappe], [2, mummeln]];
    t.kommt = () => {
      const x = t.rand('rechts'), p = t.platz; Object.assign(t.ort, { x, y: 1010, blick: -1 }); t.stelle();
      const m1 = x - (x - p.x) * .42, m2 = x - (x - p.x) * .74;
      return gsap.timeline().add(t.huepfe(m1, 1030)).to({}, { duration: 1.6 }).add(t.huepfe(m2, 1006, { von: [m1, 1030] })).to({}, { duration: 1.1 }).add(t.huepfe(p.x, p.y, { von: [m2, 1006] }));
    };
    t.geht = () => gsap.timeline().add(t.ruhig(.3)).add(t.huepfe(t.rand('rechts'), 1030, { rast: .25 }));
    /* Flucht: schlägt Haken */
    t.flieht = () => gsap.timeline().add(t.ruhig(.16)).add(t.huepfe(t.rand('rechts') + 40, 1010, { sprung: 270, hoehe: 32, dauer: .24, rast: 0, haken: 20 }));
    return t;
  } };

  /* ---------------- Rotfuchs ---------------- */
  Tiere.rotfuchs = { name: 'Rotfuchs', neu() {
    const F = '#d06c2f', D = '#ad5220', W = '#f7ecda', S2 = '#2d2523';
    const rumpf = B(321), kopf = B(322), ohr = B(323), ohrF = B(324), rute = B(325);
    S(rumpf, [[-98, -112], [-60, -136], [-10, -136], [44, -138], [90, -136], [108, -108], [86, -82], [40, -74], [-20, -78], [-70, -74], [-98, -86]], F, {
      rand: 3.4, schatten: 1.1, innen: `<path d="M50 -60Q56 -92 92 -112L130 -118V-50Z" fill="${W}"/><path d="M-60 -70Q0 -88 60 -74V-50H-60Z" fill="#e6a06c"/>` + strich('M-50 -124l-12 8M-20 -126l-12 8M10 -126l-12 8M-34 -108l-12 8', D, 3)
    });
    S(kopf, [[80, -142], [88, -172], [112, -186], [138, -178], [156, -158], [192, -138], [196, -128], [166, -118], [126, -108], [94, -114]], F, {
      rand: 3.4, schatten: 1, innen: `<path d="M80 -96Q104 -138 138 -138Q170 -142 204 -128V-90H80Z" fill="${W}"/>`
    });
    kopf.roh(`<ellipse cx="191" cy="-136" rx="7" ry="6" fill="${S2}"/>` + strich('M188 -127q-14 6 -30 4', S2, 2.6));
    const augen = auge(kopf, 136, -150, 9, { iris: '#e0a12c', lid: F, strich: D });
    const of = [[88, -166], [90, -206], [98, -222], [114, -204], [122, -178]];
    S(ohr, of, F, { innen: `<path d="M94 -172L100 -206L114 -180Z" fill="${S2}"/>` });
    S(ohrF, schieb(of, 22, 2), D, { innen: `<path d="M100 -230H140V-204H100Z" fill="${S2}"/>` });
    S(rute, [[-84, -122], [-126, -128], [-180, -110], [-226, -76], [-242, -46], [-216, -40], [-166, -52], [-118, -74], [-84, -94]], F, {
      rand: 3.4, schatten: 1, innen: `<path d="M-196 -120L-206 -92L-190 -84L-204 -66L-190 -54L-196 -20H-270V-120Z" fill="${W}"/>` + strich('M-110 -104q-30 4 -56 20M-124 -92q-24 6 -44 20', D, 3)
    });
    const so = { socke: [S2, -44] };
    const t = baue('rotfuchs', [
      ...boden(130), { name: 'beinHF', gelenk: [-54, -92], z: -3, bogen: bein(331, -54, -98, 18, 8, D, so) }, { name: 'beinVF', gelenk: [86, -92], z: -3, bogen: bein(332, 86, -98, 15, 8, D, so) },
      { name: 'beinHN', gelenk: [-74, -92], z: -1, bogen: bein(333, -74, -100, 21, 9, F, so) }, { name: 'beinVN', gelenk: [66, -92], z: -1, bogen: bein(334, 66, -98, 16, 9, F, so) },
      { name: 'rumpf', gelenk: [0, -100], z: 1, bogen: rumpf }, { name: 'rute', an: 'rumpf', gelenk: [-90, -108], z: -1, bogen: rute },
      { name: 'kopf', an: 'rumpf', gelenk: [94, -130], z: 2, bogen: kopf }, ...augen,
      { name: 'ohrF', an: 'kopf', gelenk: [124, -178], z: -1, bogen: ohrF }, { name: 'ohr', an: 'kopf', gelenk: [104, -172], z: 4, bogen: ohr }
    ], { faktor: .95, hoch: 222, gang: { beine: { beinVN: 0, beinHF: 0, beinVF: 1, beinHN: 1 }, hals: 'kopf', tempo: 120, schritt: 120, weite: 19 } });
    const k = t.teil;
    t.regungen = () => blinzeln(t, tl => { zuckt(tl, k.ohr, 12); tl.to(k.rute, { rotation: 7, duration: .7, repeat: 1, yoyo: true, ease: 'sine.inOut' }, '<'); });
    /* Schleichen: tief, langsam, Kopf voraus */
    const schleich = { tempo: 62, schritt: 92, duck: 13, weite: 15, hub: 10, wipp: 2, halsruhe: 14, nick: 1.5 };
    /* am Pausenbrot: Schnauze hinunter, schnuppern */
    const schnuppern = () => gsap.timeline(SANFT)
      .to(k.rumpf, { rotation: 11, y: '+=10', duration: .8 }, 0).to(k.kopf, { rotation: 38, duration: .8 }, .1).to(k.rute, { rotation: -14, duration: .9 }, 0)
      .to(k.kopf, { x: '+=4', rotation: '+=3', duration: .13, repeat: 11, yoyo: true }, 1).to(k.ohr, { rotation: -20, duration: .3 }, 1.4)
      .to(k.kopf, { rotation: '-=7', duration: .5 }, 3).to(k.kopf, { x: '+=4', duration: .13, repeat: 7, yoyo: true }, 3.5)
      .to(k.rumpf, { rotation: 0, y: t.neutral.rumpf.y, duration: .8 }, 5).to(k.kopf, { rotation: 0, duration: .7 }, 5.1).to([k.rute, k.ohr], { rotation: 0, duration: .8 }, 5);
    const sichern = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -10, duration: .4 }).to([k.ohr, k.ohrF], { rotation: 10, duration: .3, stagger: .15 }).to(k.kopf, { rotation: 4, duration: .6 }, '+=1').to([k.kopf, k.ohr, k.ohrF], { rotation: 0, duration: .5 }, '+=.8');
    t.taten = { schnuppern, sichern };
    t.repertoire = [[3, schnuppern], [2, sichern]];
    t.kommt = () => {
      const p = t.platz, x = t.rand('rechts') + 30; Object.assign(t.ort, { x, y: p.y + 20, blick: -1 }); t.stelle();
      const h = x + (p.x - x) * .45;
      return gsap.timeline().add(t.pfad([[h, p.y + 14]], schleich)).add(sichern()).add(t.pfad([[p.x, p.y]], Object.assign({ von: [h, p.y + 14] }, schleich))).add(t.ruhig(.5));
    };
    t.geht = () => gsap.timeline().add(t.ruhig(.4)).add(t.gehe(t.rand('rechts') + 60, t.platz.y + 20));
    /* Flucht: duckt sich und schnürt mit gestreckter Rute davon */
    t.flieht = () => gsap.timeline().add(t.ruhig(.2)).to(k.rute, { rotation: 22, duration: .2 }, 0).add(t.pfad([[t.rand('rechts') + 90, t.platz.y + 24]], { tempo: 780, schritt: 270, weite: 34, hub: 14, wipp: 8, duck: 16, dreh: 4, ramp: .3 }));
    return t;
  } };

  /* ---------------- Igel ---------------- */
  Tiere.igel = { name: 'Igel', neu() {
    const ST = '#6d5743', H = '#d8c09a', G = '#dfbd92', D = '#b98f63';
    /* Stachelkleid: gezackter Rand, innen kurze Striche */
    const zacken = (cx, cy, rx, ry, w0, w1, n, rnd) => { const p = []; for (let i = 0; i <= n; i++) { const w = w0 + (w1 - w0) * i / n, r = i % 2 ? 1.1 + rnd() * .07 : .95; p.push([cx + Math.cos(w) * rx * r, cy + Math.sin(w) * ry * r]); } return p; };
    const stacheln = (cx, cy, rx, ry, b) => { let s = ''; for (let i = 0; i < 46; i++) { const w = Math.PI * (1 + b.rnd()), q = Math.sqrt(b.rnd()) * .86, x = cx + Math.cos(w) * rx * q, y = cy + Math.sin(w) * ry * q + 4; s += strich(`M${x.toFixed(1)} ${y.toFixed(1)}l${(-7 - b.rnd() * 5).toFixed(1)} ${(-8 - b.rnd() * 5).toFixed(1)}`, i % 3 ? H : '#4b3a2c', 3); } return s; };
    const leib = B(341), kopf = B(342), kugel = B(343), fuss = [B(344), B(345), B(346), B(347)];
    const dom = zacken(-8, -20, 68, 72, Math.PI * 1.0, Math.PI * 1.97, 30, leib.rnd);
    leib.form(P.schnitt([...dom, [58, -10], [20, -5], [-40, -5], [-74, -12]], leib.rnd, { zitter: .4, schritt: 300 }), ST, { rand: 3.4, schatten: 1.1, innen: `<path d="M-90 -14Q0 -26 70 -14V10H-90Z" fill="${D}"/>` + stacheln(-8, -18, 64, 68, leib) });
    S(kopf, [[32, -58], [54, -64], [78, -50], [102, -33], [112, -27], [104, -18], [72, -8], [36, -10], [28, -34]], G, { innen: `<path d="M30 -70H60Q44 -44 40 -10H20Z" fill="${D}" opacity=".5"/>` });
    kopf.roh(`<circle cx="109" cy="-28" r="7" fill="#2a211e"/><circle cx="111" cy="-30.500" r="2" fill="#fff"/>` + strich('M98 -19q-10 5 -20 2', '#7a5638', 2.4) + `<ellipse cx="50" cy="-53" rx="8" ry="9" fill="${D}" stroke="${P.RAND}" stroke-width="2"/>`);
    const augen = auge(kopf, 78, -38, 7, { iris: '#2a211e', lid: G, strich: '#7a5638', pupille: .8 });
    kugel.form(P.schnitt(zacken(0, -50, 54, 52, 0, Math.PI * 1.96, 40, kugel.rnd), kugel.rnd, { zitter: .4, schritt: 300 }), ST, { rand: 3.4, schatten: 1.1, innen: stacheln(4, -46, 50, 46, kugel) + `<g transform="rotate(180 0 -50)">${stacheln(-4, -46, 50, 46, kugel)}</g>` });
    fuss.forEach((f, i) => { const x = [-38, 28, -22, 44][i]; S(f, [[x - 9, -16], [x + 8, -16], [x + 14, -3], [x + 4, 0], [x - 10, -2]], i < 2 ? D : G, { rand: 2.4, schatten: .4 }); });
    const t = baue('igel', [
      ...boden(82), { name: 'fuss0', gelenk: [-38, -14], z: -3, bogen: fuss[0] }, { name: 'fuss1', gelenk: [28, -14], z: -3, bogen: fuss[1] },
      { name: 'rumpf', gelenk: [0, -10], z: 1 }, { name: 'leib', an: 'rumpf', gelenk: [0, -10], z: 1, bogen: leib }, { name: 'kopf', an: 'rumpf', gelenk: [34, -30], z: 0, bogen: kopf }, ...augen,
      { name: 'fuss2', gelenk: [-22, -14], z: 2, bogen: fuss[2] }, { name: 'fuss3', gelenk: [44, -14], z: 2, bogen: fuss[3] },
      { name: 'kugel', gelenk: [0, -50], z: 4, bogen: kugel, grund: { opacity: 0 } }
    ], { faktor: 1.05, hoch: 104, gang: { beine: { fuss0: 0, fuss3: 0, fuss1: 1, fuss2: 1 }, hals: 'kopf', tempo: 62, schritt: 34, weite: 24, hub: 5, wipp: 2.4, dreh: 1.6 } });
    const k = t.teil; t.bleibt = true;
    t.regungen = () => blinzeln(t);
    const rascheln = n => { const l = Buehne.lagen.laub, tl = gsap.timeline(); if (!l || RUHIG) return tl; return tl.to(l, { rotation: 1.4, scaleY: 1.05, duration: .09, repeat: n * 2 - 1, yoyo: true, ease: 'sine.inOut' }).to(l, { rotation: 0, scaleY: 1, duration: .2 }); };
    const schnuffeln = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -12, duration: .5 }).to(k.kopf, { y: '-=2.5', duration: .1, repeat: 13, yoyo: true }).to(k.kopf, { rotation: 13, duration: .6 }, '+=.2').to(k.kopf, { y: '-=2.5', duration: .1, repeat: 9, yoyo: true }).to(k.kopf, { rotation: 0, duration: .4 });
    const tippeln = () => { const p = t.platz, x = t.ort.x > p.x ? p.x - zuf(30, 70) : p.x + zuf(30, 80); return t.gehe(x, p.y + zuf(-12, 16)); };
    const stoebern = () => gsap.timeline().add(t.gehe(292, 994)).add(rascheln(6), '-=.3').add(schnuffeln(), '<');
    t.taten = { schnuffeln, tippeln, stoebern };
    t.repertoire = [[3, schnuffeln], [2, tippeln], [1, stoebern]];
    /* erst raschelt das Laub, dann schaut er heraus. Startet hinter dem Haufen. */
    t.kommt = () => { Object.assign(t.ort, { x: 205, y: 988, blick: 1 }); t.stelle(); return gsap.timeline().add(rascheln(5), .2).add(rascheln(8), '+=.7').add(t.gehe(290, 990, { von: [205, 988] }), '-=.5').add(schnuffeln()).add(t.gehe(t.platz.x, t.platz.y, { von: [290, 990] })); };
    t.geht = () => gsap.timeline().add(t.ruhig(.3)).add(t.gehe(195, 988)).add(rascheln(6), '-=1');
    /* Flucht: rollt sich ein und bleibt liegen */
    t.flieht = () => gsap.timeline(SANFT).add(t.ruhig(.2)).to(k.kopf, { x: '-=34', scaleX: .6, duration: .3 }, .15).to([k.fuss0, k.fuss1, k.fuss2, k.fuss3], { scaleY: .2, opacity: 0, duration: .25 }, .2)
      .to(k.kugel, { opacity: 1, duration: .14 }, .36).to(k.rumpf, { opacity: 0, duration: .12 }, .48);
    t.taut = () => gsap.timeline(SANFT).to(k.kugel, { rotation: 4, duration: .4, repeat: 3, yoyo: true }).to(k.rumpf, { opacity: 1, duration: .15 }).to(k.kugel, { opacity: 0, duration: .2 }).add(t.ruhig(.8)).add(schnuffeln());
    return t;
  } };

  /* ---------------- Wildkatze ---------------- */
  Tiere.wildkatze = { name: 'Wildkatze', neu() {
    const F = '#a89273', D = '#6c5843', H = '#eadfc9', S2 = '#2a2422';
    const rumpf = B(361), kopf = B(362), ohr = B(363), ohrF = B(364), s1 = B(365), s2 = B(366);
    S(rumpf, [[-84, -92], [-58, -114], [-10, -116], [40, -114], [80, -112], [92, -88], [66, -64], [10, -60], [-50, -60], [-82, -70]], F, {
      rand: 3.4, schatten: 1.1, innen: `<path d="M-60 -54Q10 -72 80 -58V-40H-60Z" fill="${H}"/>` + strich('M-90 -108Q0 -120 84 -108', '#463a30', 5) + strich('M-52 -108q8 18 0 34M-24 -110q8 18 0 34M4 -110q8 18 0 34M32 -108q8 18 0 30', D, 5)
    });
    S(kopf, [[68, -126], [74, -152], [100, -168], [134, -162], [152, -140], [148, -114], [122, -98], [90, -100]], F, {
      rand: 3.4, schatten: 1, innen: `<path d="M106 -90Q108 -120 134 -122L160 -124V-90Z" fill="${H}"/>` + strich('M96 -168v14M108 -170v15M120 -168v13M70 -130l16 4M72 -118l15 0', D, 4)
    });
    kopf.roh(`<path d="M139 -126h12l-6 8z" fill="#b5685a"/>` + strich('M145 -118q-3 7 -11 6', '#5a4030', 2.4) + strich('M134 -112l28 -2M133 -108l27 6', '#fffaf0', 1.8));
    const augen = auge(kopf, 120, -136, 10, { iris: '#b9c25a', lid: F, strich: D });
    const of = [[78, -150], [76, -180], [84, -190], [100, -176], [106, -162]];
    S(ohr, of, F, { innen: '<path d="M83 -156L84 -178L98 -164Z" fill="#d9a48c"/>' }); S(ohrF, schieb(of, 32, -2), D);
    /* Schwanz in zwei Gliedern: buschig, schwarze Ringe, stumpfe schwarze Spitze */
    S(s1, [[-70, -108], [-108, -118], [-146, -126], [-158, -108], [-146, -88], [-108, -84], [-72, -84]], F, { schatten: .9, innen: strich('M-112 -126q-8 24 0 48', S2, 9) });
    S(s2, [[-134, -124], [-170, -136], [-212, -142], [-236, -126], [-230, -104], [-200, -92], [-164, -86], [-134, -90]], F, { schatten: .9, innen: strich('M-166 -144q-8 30 0 64', S2, 10) + strich('M-190 -148q-8 30 0 64', S2, 9) + `<path d="M-206 -160V-80H-260V-160Z" fill="${S2}"/>` });
    const t = baue('wildkatze', [
      ...boden(100), { name: 'beinHF', gelenk: [-48, -74], z: -3, bogen: bein(371, -48, -80, 17, 10, D) }, { name: 'beinVF', gelenk: [74, -74], z: -3, bogen: bein(372, 74, -80, 14, 10, D) },
      { name: 'beinHN', gelenk: [-66, -74], z: -1, bogen: bein(373, -66, -82, 19, 11, F, { innen: strich('M-90 -50h50M-90 -34h50', D, 4) }) }, { name: 'beinVN', gelenk: [56, -74], z: -1, bogen: bein(374, 56, -80, 15, 11, F, { innen: strich('M30 -46h50M30 -30h50', D, 4) }) },
      { name: 'rumpf', gelenk: [0, -84], z: 1, bogen: rumpf }, { name: 'schwanz1', an: 'rumpf', gelenk: [-78, -96], z: -1, bogen: s1 }, { name: 'schwanz2', an: 'schwanz1', gelenk: [-144, -108], z: -1, bogen: s2 },
      { name: 'kopf', an: 'rumpf', gelenk: [80, -114], z: 2, bogen: kopf }, ...augen, { name: 'ohrF', an: 'kopf', gelenk: [122, -166], z: -1, bogen: ohrF }, { name: 'ohr', an: 'kopf', gelenk: [90, -160], z: 4, bogen: ohr }
    ], { faktor: 1.12, hoch: 190, gang: { beine: { beinVN: 0, beinHF: 0, beinVF: 1, beinHN: 1 }, hals: 'kopf', tempo: 80, schritt: 84, weite: 16 } });
    const k = t.teil, BANK = 866 - 799, weg = Level.rhoen.dachweg, DACH = .3;
    t.regungen = () => {
      const tl = gsap.timeline(); tl.add(blinzeln(t, l => zuckt(l, k.ohr, 13)), 0);
      tl.add(gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } }).fromTo(k.schwanz1, { rotation: -6 }, { rotation: 12, duration: 1.9 }, 0).fromTo(k.schwanz2, { rotation: 16 }, { rotation: -20, duration: 1.9 }, .3), 0);
      return tl;
    };
    const pfote = { tempo: 62, schritt: 70, weite: 14 };
    const wippt = p => gsap.set(k.rumpf, { rotation: Math.sin(p * .5) * 3.4 });
    /* Drei Reviere: die Bank, die Dächer und die Brücke. Bei jedem Besuch sucht sie sich eins aus. */
    let revier = 'bank', zuletztR = null;
    t.waehle = r => { const alle = ['dach', 'bank', 'bruecke'].filter(x => x !== zuletztR); revier = zuletztR = r || alle[Math.floor(Math.random() * alle.length)]; return revier; };
    const oben = an => { t.gr = an ? DACH : null; t.z = an ? 10 : null; };
    const aufBruecke = x => { const [a, b, c] = weg.bruecke, s = x < b[0] ? [a, b] : [b, c]; return s[0][1] + (s[1][1] - s[0][1]) * (x - s[0][0]) / (s[1][0] - s[0][0]); };

    /* Balancieren: Pfote vor Pfote, der Schwanz steuert dagegen */
    const balancieren = () => { const x = t.ort.x > 1620 ? 1520 : 1735; return t.gehe(x, 868, Object.assign({ mit: wippt }, pfote)); };
    const streifen = () => { const x = t.ort.x > 800 ? zuf(weg.von + 20, 760) : zuf(860, weg.bis); return t.gehe(x, weg.first(x), Object.assign({ mit: wippt }, pfote)); };
    const patrouille = () => {
      const x = t.ort.x > 280 ? zuf(130, 210) : zuf(390, 440), von = t.ort.x, p = weg.bruecke[1];
      return t.pfad((von - p[0]) * (x - p[0]) < 0 ? [p, [x, aufBruecke(x)]] : [[x, aufBruecke(x)]], Object.assign({ mit: wippt }, pfote));
    };
    const lauern = () => gsap.timeline(SANFT).to(k.kopf, { rotation: 15, y: '+=8', duration: .7 }).to(k.kopf, { rotation: -6, duration: .9 }, '+=1.2').to(k.kopf, { rotation: 0, y: t.neutral.kopf.y, duration: .6 }, '+=.9');
    const putzen = () => gsap.timeline(SANFT).to(k.beinVN, { rotation: -62, y: '-=8', duration: .5 }).to(k.kopf, { rotation: 24, duration: .5 }, '<').to(k.kopf, { rotation: 34, duration: .28, repeat: 7, yoyo: true }).to(k.beinVN, { rotation: 0, y: t.neutral.beinVN.y, duration: .5 }).to(k.kopf, { rotation: 0, duration: .5 }, '<');
    /* von der Brücke aufs Dach: mit zwei Sätzen den Giebel hinauf */
    const ende = weg.bruecke[2], oberst = [weg.von + 14, weg.first(weg.von + 14)];
    const hinauf = () => gsap.timeline().add(t.springt(500, 398, 34, .5)).add(t.springt(oberst[0], oberst[1], 30, .5), '+=.25');
    const aufsDach = () => { revier = 'dach'; return gsap.timeline().add(t.pfad([ende], pfote)).add(lauern()).add(hinauf()); };
    const umher = () => revier === 'bank' ? balancieren() : revier === 'dach' ? streifen() : Math.random() < .3 ? aufsDach() : patrouille();
    t.taten = { umher, lauern, putzen, aufsDach };
    t.repertoire = [[5, umher], [2, lauern], [2, putzen]];
    t.hin = () => {
      t.waehle(t.wunsch); t.wunsch = null; oben(revier !== 'bank');
      const [x, y, blick, sockel] = { bank: [1600, 868, -1, BANK], dach: [820, weg.first(820), 1, 0], bruecke: [260, aufBruecke(260), 1, 0] }[revier];
      Object.assign(t.ort, { x, y, h: 0, blick, mal: 1, sockel }); t.sofortRuhig();
    };
    t.kommt = () => {
      if (revier === 'bank') { const x = t.rand('rechts'); Object.assign(t.ort, { x, y: 868, blick: -1, sockel: 0 }); t.stelle(); return gsap.timeline().add(t.gehe(1830, 868)).add(lauern()).add(t.springt(1735, 868, 40, .5, BANK)); }
      /* über den First des linken Altbaus herein, dann mit einem Satz auf die Brücke */
      const x = Buehne.links() - 70, f = weg.linkerFirst, b = weg.bruecke; Object.assign(t.ort, { x, y: f(x), blick: 1, sockel: 0 }); t.stelle();
      const tl = gsap.timeline().add(t.pfad([[34, f(34)]], pfote)).add(lauern()).add(t.springt(b[0][0], b[0][1], 26, .6));
      if (revier === 'bruecke') return tl.add(t.pfad([[250, aufBruecke(250)]], Object.assign({ von: b[0] }, pfote)));
      return tl.add(t.pfad([b[1], ende], Object.assign({ von: b[0] }, pfote))).add(hinauf(), '+=.4').add(t.pfad([[760, weg.first(760)]], Object.assign({ von: oberst }, pfote)));
    };
    const herunter = (x, d) => gsap.timeline().add(t.wende(1, .18)).add(t.springt(x, 868, 22, d, 0));
    /* Oben verschwindet sie hinter dem First oder hinter der Brücke. */
    const dahinter = schnell => {
      const x = t.ort.x, y = t.ort.y, v = schnell ? 60 : 24;
      return gsap.timeline().add(t.wende(1, .15)).add(t.springt(x + v * .5, y - 2, schnell ? 30 : 16, .26)).add(() => { t.z = 6; t.stelle(); }).to(t.ort, { x: x + v, y: y + 105, duration: .42, ease: 'power2.in', onUpdate: t.stelle });
    };
    t.geht = () => revier === 'bank' ? gsap.timeline().add(t.ruhig(.3)).add(herunter(1850, .6)).add(t.pfad([[t.rand('rechts') + 40, 868]], { von: [1850, 868] })) : gsap.timeline().add(t.ruhig(.3)).add(dahinter(false));
    t.flieht = () => {
      if (t.gr != null) return gsap.timeline().add(t.ruhig(.12)).add(dahinter(true));
      const x = Math.max(t.ort.x + 60, 1830);
      return gsap.timeline().add(t.ruhig(.15)).add(t.ort.sockel > 5 ? herunter(x, .4) : t.wende(1, .1)).add(t.pfad([[t.rand('rechts') + 60, 850]], { von: [x, 868], tempo: 640, schritt: 210, weite: 30, hub: 12, duck: 14, wipp: 7, ramp: .25 }));
    };
    return t;
  } };
})();
