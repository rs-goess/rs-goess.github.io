/* Birkhahn, Schwarzstorch, Rotmilan und Uhu */
(function () {
  'use strict';
  const { P, B, S, schieb, auge, boden, baue, blinzeln, zuf, RUHIG, SANFT } = Figur;
  const strich = (d, f, b) => `<path d="${d}" stroke="${f}" stroke-width="${b || 3}" fill="none" stroke-linecap="round"/>`;

  /* ---------------- Birkhahn ---------------- */
  Tiere.birkhahn = { name: 'Birkhahn', neu() {
    const F = '#1d2841', G = '#3a5f96', W = P.RAND, R = '#d7382c', BR = '#3b3433';
    const rumpf = B(401), fl = B(402), hals = B(403), kopf = B(404), rose = B(405), weiss = B(406);
    S(rumpf, [[-72, -80], [-36, -102], [20, -102], [58, -84], [60, -54], [20, -34], [-34, -36], [-70, -54]], F, { rand: 3.4, schatten: 1.1, innen: strich('M-20 -50q20 8 44 -4M-10 -42q18 6 34 -4', G, 3) });
    S(fl, [[34, -88], [-10, -98], [-62, -76], [-92, -52], [-60, -44], [-4, -46], [30, -62]], BR, { schatten: .8, innen: strich('M-40 -80Q-14 -66 14 -58', W, 9) + strich('M-70 -62q20 -4 40 6M-76 -54q24 0 44 2', '#6a5d58', 3) });
    S(hals, [[26, -82], [38, -124], [56, -146], [84, -142], [88, -104], [72, -66], [44, -56]], F, { rand: 3.4, schatten: .9, innen: `<path d="${P.weich([[46, -80], [56, -126], [74, -130], [78, -100], [64, -70]], true)}" fill="${G}" opacity=".75"/>` });
    S(kopf, [[46, -140], [56, -166], [82, -172], [102, -156], [102, -138], [80, -126], [56, -128]], F, { rand: 3.2, schatten: .8 });
    S(kopf, [[98, -156], [116, -150], [122, -138], [112, -138], [98, -142]], '#2b2a2c', { rand: 2.4, schatten: .4 });
    const augen = auge(kopf, 84, -150, 7.5, { lid: F });
    /* die roten Rosen über den Augen, schwellen bei der Balz an */
    S(rose, [[66, -158], [72, -172], [86, -178], [100, -170], [98, -160], [82, -161]], R, { rand: 2.6, schatten: .5, innen: strich('M74 -166l3 -5M82 -167l2 -6M90 -166l2 -5', '#f0796a', 2.4) });
    /* Weißer Unterstoß: ein Fächer */
    const f = [[-58, -74]]; for (let i = 0; i <= 12; i++) { const w = (176 + i * 8.4) * Math.PI / 180, r = i % 2 ? 74 : 82; f.push([-58 + Math.cos(w) * r, -74 + Math.sin(w) * r]); }
    weiss.form(P.schnitt(f, weiss.rnd, { zitter: 1, schritt: 300 }), '#f7f4ea', { rand: 3.4, schatten: .8, innen: Array.from({ length: 6 }, (_, i) => { const w = (186 + i * 16) * Math.PI / 180; return strich(`M-58 -74L${(-58 + Math.cos(w) * 78).toFixed(1)} ${(-74 + Math.sin(w) * 78).toFixed(1)}`, '#c9c2b0', 2.4); }).join('') });
    /* Sichelfedern: die Leier */
    const feder = i => { const b = B(410 + i), l = 96 + i * 5; return S(b, [[-54, -82], [-54 - l * .5, -90], [-54 - l * .86, -84], [-54 - l * 1.08, -60], [-54 - l * .98, -44], [-54 - l * .9, -62], [-54 - l * .72, -71], [-54 - l * .4, -73], [-54, -68]], i % 2 ? '#141a2a' : F, { rand: 2.8, schatten: .6 }); };
    const falt = [0, 4, 8, 12, 16], auf = [12, 37, 63, 88, 110];
    const lauf = (n, x) => { const b = B(n); S(b, [[x - 8, -46], [x + 8, -46], [x + 6, -14], [x + 3, -8], [x - 5, -8]], '#a39a8c', { rand: 2.6, schatten: .4 }); S(b, [[x - 8, -8], [x + 4, -12], [x + 24, -4], [x + 22, 0], [x - 8, 0]], '#5a4d44', { rand: 2.4, schatten: .4 }); return b; };
    const t = baue('birkhahn', [
      ...boden(78), { name: 'beinF', gelenk: [14, -44], z: -3, bogen: lauf(421, 14) }, { name: 'beinN', gelenk: [-8, -44], z: -2, bogen: lauf(422, -8) },
      { name: 'rumpf', gelenk: [0, -50], z: 1, bogen: rumpf }, { name: 'weiss', an: 'rumpf', gelenk: [-58, -74], z: -2, bogen: weiss, grund: { scaleX: .5, scaleY: .4, rotation: -34 } },
      ...falt.map((g, i) => ({ name: 'feder' + i, an: 'rumpf', gelenk: [-54, -76], z: -3 - i, bogen: feder(i), grund: { rotation: g } })),
      { name: 'fluegel', an: 'rumpf', gelenk: [26, -80], z: 2, bogen: fl }, { name: 'hals', an: 'rumpf', gelenk: [46, -72], z: 1, bogen: hals },
      { name: 'kopf', an: 'hals', gelenk: [66, -136], z: 2, bogen: kopf }, ...augen, { name: 'rose', an: 'kopf', gelenk: [83, -160], z: 4, bogen: rose, grund: { scaleX: .85, scaleY: .75 } }
    ], { faktor: 1.16, hoch: 186, gang: { beine: { beinF: 0, beinN: 1 }, hals: 'hals', nick: 5, tempo: 78, schritt: 62, weite: 24, hub: 9, wipp: 3 } });
    const k = t.teil, federn = falt.map((_, i) => k['feder' + i]);
    t.regungen = () => blinzeln(t);
    const faecher = (tl, an, pos, d) => { tl.to(federn, { rotation: i => (an ? auf : falt)[i], duration: d, ease: an ? 'back.out(1.5)' : 'sine.inOut', stagger: { amount: .16, from: 'end' } }, pos); tl.to(k.weiss, an ? { scaleX: 1.06, scaleY: 1.06, rotation: 0, duration: d, ease: 'back.out(1.4)' } : { scaleX: .5, scaleY: .4, rotation: -34, duration: d }, pos); return tl; };
    /* Balz: Fächer auf, Hals tief, Flügel hängen, trippeln im Halbkreis, ein kleiner Flattersprung */
    const balz = () => {
      const tl = gsap.timeline(SANFT);
      faecher(tl, true, .1, .8).to(k.rumpf, { rotation: 7, duration: .6 }, 0).to(k.hals, { rotation: 30, duration: .7 }, .1).to(k.kopf, { rotation: -32, duration: .7 }, .1)
        .to(k.fluegel, { rotation: -20, duration: .6 }, .2).to(k.rose, { scaleX: 1.35, scaleY: 1.7, duration: .6 }, .2);
      for (let i = 0; i < 2; i++) {
        tl.to(k.hals, { rotation: 36, duration: .17, repeat: 9, yoyo: true }, 1.1 + i * 4.2);
        tl.to(k.beinF, { rotation: 13, duration: .13, repeat: 11, yoyo: true }, 1.1 + i * 4.2).to(k.beinN, { rotation: -13, duration: .13, repeat: 11, yoyo: true }, 1.1 + i * 4.2);
        tl.add(t.wende(i ? t.platz.blick || 1 : -(t.platz.blick || 1), .5), 3.1 + i * 4.2);
        if (!RUHIG && i === 0) { const h = { f: 0 }; tl.to(h, { f: 1, duration: .5, ease: 'none', onUpdate() { t.ort.h = Math.sin(h.f * Math.PI) * 26; t.stelle(); } }, 4).to(k.fluegel, { rotation: 34, duration: .1, repeat: 3, yoyo: true }, 4).to(k.fluegel, { rotation: -20, duration: .2 }, 4.45); }
      }
      const e = 8.8; faecher(tl, false, e, .8).to([k.rumpf, k.hals, k.kopf, k.fluegel], { rotation: 0, duration: .7 }, e).to(k.rose, { scaleX: .85, scaleY: .75, duration: .7 }, e);
      return tl;
    };
    const picken = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 16, duration: .5 }).to(k.hals, { rotation: 54, duration: .4 }, '<').to(k.hals, { rotation: 64, duration: .12, repeat: 5, yoyo: true }).to([k.rumpf, k.hals], { rotation: 0, duration: .5 }, '+=.2');
    const stolzieren = () => { const p = t.platz; return t.gehe(t.ort.x > p.x ? p.x - zuf(20, 70) : p.x + zuf(20, 70), p.y + zuf(-8, 10)); };
    t.taten = { balz, picken, stolzieren };
    t.repertoire = [[4, balz], [2, picken], [2, stolzieren]];
    t.kommt = () => { const p = t.platz, x = t.rand('links'); Object.assign(t.ort, { x, y: p.y + 16, blick: 1 }); t.stelle(); return gsap.timeline().add(t.pfad([[p.x, p.y]], { tempo: 130, schritt: 80 })).add(balz(), '+=.4'); };
    t.geht = () => gsap.timeline().add(t.ruhig(.4)).add(t.gehe(t.rand('links') - 20, t.platz.y + 14, { tempo: 120, schritt: 80 }));
    /* Flucht: faltet den Fächer zusammen und streicht flach ab */
    t.flieht = () => {
      const x = t.ort.x, y = t.ort.y, p = { f: 0 }, z = t.rand('links') - 60;
      return gsap.timeline().add(t.ruhig(.22)).add(t.wende(-1, .14), .05).to([k.beinF, k.beinN], { rotation: 64, duration: .2 }, .24)
        .to(k.fluegel, { rotation: 62, scaleX: 1.5, duration: .08, repeat: 25, yoyo: true, ease: 'sine.inOut' }, .24)
        .to(p, { f: 1, duration: 2.1, ease: 'power1.in', onUpdate() { t.ort.x = x + (z - x) * p.f; t.ort.y = y; t.ort.h = 260 * Math.sin(Math.min(1, p.f * 1.5) * Math.PI / 2); t.stelle(); } }, .26);
    };
    return t;
  } };

  /* ---------------- Schwarzstorch ---------------- */
  Tiere.schwarzstorch = { name: 'Schwarzstorch', neu() {
    const F = '#272c33', G = '#3f6a5c', V = '#5c4a76', W = '#f8f4ea', R = '#d03a28';
    const rumpf = B(431), fl = B(432), hals = B(433), kopf = B(434), so = B(435), su = B(436), zweig = B(439), sw = B(437), swF = B(438);
    S(rumpf, [[-104, -186], [-60, -226], [4, -240], [58, -226], [74, -196], [44, -166], [-16, -156], [-72, -166]], W, { rand: 3.6, schatten: 1.1, innen: `<path d="M20 -260H100V-206Q60 -196 40 -216Z" fill="${F}"/>` });
    S(fl, [[48, -226], [0, -240], [-66, -220], [-128, -184], [-146, -164], [-90, -172], [-20, -180], [36, -198]], F, { rand: 3.4, schatten: .9, innen: strich('M20 -226Q-40 -222 -90 -192', G, 7) + strich('M26 -212Q-30 -208 -80 -184', V, 5) });
    S(hals, [[34, -218], [58, -262], [66, -306], [74, -338], [96, -338], [98, -300], [90, -252], [76, -206], [54, -188]], F, { rand: 3.4, schatten: .9, innen: strich('M66 -224Q82 -266 82 -320', G, 7) });
    S(kopf, [[66, -338], [74, -362], [98, -368], [118, -354], [120, -338], [98, -326], [76, -328]], F, { rand: 3.2, schatten: .8, innen: `<ellipse cx="102" cy="-349" rx="13" ry="10" fill="${R}"/>` });
    const augen = auge(kopf, 101, -349, 7, { iris: '#7d2a1f', lid: R, strich: '#7d2a1f', pupille: .7 });
    S(so, [[108, -356], [130, -352], [180, -340], [222, -328], [180, -331], [130, -336], [108, -340]], R, { rand: 2.6, schatten: .5 });
    S(su, [[108, -344], [132, -338], [180, -332], [216, -326], [178, -324], [130, -328], [108, -332]], '#b02f20', { rand: 2.6, schatten: .4 });
    S(zweig, [[168, -372], [178, -374], [196, -330], [212, -286], [202, -284], [186, -328]], '#7a5636', { rand: 2, schatten: .4 }); S(zweig, [[190, -346], [214, -366], [218, -360], [196, -336]], '#7a5636', { rand: 2, schatten: .3 });
    const sf = [[40, -216], [26, -290], [-24, -366], [-96, -420], [-128, -420], [-112, -388], [-136, -380], [-108, -350], [-128, -334], [-92, -308], [-104, -286], [-60, -250], [-20, -214]];
    S(sw, sf, F, { rand: 3.4, schatten: 1, innen: strich('M10 -240Q-20 -320 -90 -384', G, 8) }); S(swF, schieb(sf, 24, 4), '#3a4048', { rand: 3 });
    const ober = (n, x) => { const b = B(n); return S(b, [[x - 8, -176], [x + 8, -176], [x + 4, -130], [x + 5, -88], [x - 5, -88], [x - 4, -130]], R, { rand: 2.4, schatten: .4 }); };
    const unter = (n, x) => { const b = B(n); return S(b, [[x - 6, -92], [x + 6, -92], [x + 4, -50], [x + 4, -10], [x + 26, -3], [x + 24, 1], [x - 12, 1], [x - 4, -8], [x - 4, -50]], R, { rand: 2.4, schatten: .4 }); };
    const t = baue('schwarzstorch', [
      ...boden(92), { name: 'oberF', gelenk: [14, -168], z: -3, bogen: ober(441, 14) }, { name: 'unterF', an: 'oberF', gelenk: [14, -90], z: 1, bogen: unter(442, 14) },
      { name: 'oberN', gelenk: [-8, -168], z: -2, bogen: ober(443, -8) }, { name: 'unterN', an: 'oberN', gelenk: [-8, -90], z: 1, bogen: unter(444, -8) },
      { name: 'rumpf', gelenk: [0, -190], z: 1, bogen: rumpf }, { name: 'schwingeF', an: 'rumpf', gelenk: [30, -212], z: -1, bogen: swF, grund: { opacity: 0 } },
      { name: 'fluegel', an: 'rumpf', gelenk: [40, -214], z: 2, bogen: fl }, { name: 'hals', an: 'rumpf', gelenk: [56, -206], z: 1, bogen: hals },
      { name: 'kopf', an: 'hals', gelenk: [84, -334], z: 2, bogen: kopf }, ...augen, { name: 'zweig', an: 'kopf', gelenk: [190, -334], z: 3, bogen: zweig, grund: { opacity: 0 } }, { name: 'oben', an: 'kopf', gelenk: [112, -346], z: -1, bogen: so }, { name: 'unten', an: 'kopf', gelenk: [112, -340], z: -2, bogen: su },
      { name: 'schwingeN', an: 'rumpf', gelenk: [24, -212], z: 4, bogen: sw, grund: { opacity: 0 } }
    ], { faktor: 1.32, hoch: 372 });
    const k = t.teil;
    t.regungen = () => blinzeln(t);
    /* Staksen: das gehobene Bein knickt ein, der Kopf schiebt sich ruckweise nach */
    t.stakst = (punkte, o) => t.pfad(punkte, Object.assign({
      beine: {}, tempo: 88, schritt: 128, wipp: 3, dreh: .6, rumpf: 'rumpf', hals: 'hals', nick: 5,
      mit(p, g) {
        [['N', 0], ['F', Math.PI]].forEach(([b, v]) => {
          const s = Math.sin(p + v), c = Math.cos(p + v), heb = Math.max(0, c);
          gsap.set(k['ober' + b], { rotation: (-s * 17 - heb * 26) * g }); gsap.set(k['unter' + b], { rotation: heb * 62 * g });
        });
      }
    }, o));
    const schreiten = () => { const p = t.platz, x = t.ort.x > p.x ? p.x - zuf(60, 110) : p.x + zuf(50, 110); return t.stakst([[x, p.y + zuf(-4, 8)]]); };
    const suchen = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 14, duration: .9 }).to(k.hals, { rotation: 56, duration: 1 }, '<').to(k.kopf, { rotation: 22, duration: .9 }, '<').to(k.hals, { rotation: 64, duration: .22, repeat: 3, yoyo: true }, '+=.4').to([k.rumpf, k.hals, k.kopf], { rotation: 0, duration: 1 }, '+=.4');
    const klappern = () => gsap.timeline(SANFT).to(k.hals, { rotation: -12, duration: .6 }).to(k.kopf, { rotation: -22, duration: .6 }, '<').to(k.unten, { rotation: 9, duration: .09, repeat: 13, yoyo: true }).to([k.hals, k.kopf], { rotation: 0, duration: .7 }, '+=.3');
    const einbein = () => gsap.timeline(SANFT).to(k.oberF, { rotation: -42, duration: .7 }).to(k.unterF, { rotation: 104, duration: .7 }, '<').to(k.kopf, { rotation: 10, duration: .8 }, '+=.6').to(k.kopf, { rotation: 0, duration: .8 }, '+=2').to([k.oberF, k.unterF], { rotation: 0, duration: .7 }, '+=.8');
    t.taten = { schreiten, suchen, klappern, einbein };

    /* Nestbau auf dem weißen Haus: Zweig suchen, hinauffliegen, einbauen. Nach vier Zweigen ist es fertig. */
    const N = Level.rhoen.nest, OBEN = .27; let oben = false;
    Buehne.neststufe = 0;
    const waechst = () => { Buehne.neststufe = Math.min(4, Buehne.neststufe + 1); for (let i = 1; i <= 4; i++) gsap.to(Buehne.lagen['nest' + i], { opacity: i === Buehne.neststufe ? 1 : 0, duration: .4 }); };
    const rand = () => N.y - [0, 3, 7, 11, 15][Buehne.neststufe];
    const fliegeZu = (x, y, gr, hoch) => {
      const f = { f: 0 }; let a;
      const tl = gsap.timeline({ onStart() { a = { x: t.ort.x, y: t.ort.y, gr: t.massBei(t.ort.y) / t.faktor / Buehne.mal }; t.gr = a.gr; t.z = 900; } });
      if (RUHIG) return tl.to(t.el, { opacity: 0, duration: .8 }).add(() => { t.gr = gr; t.ort.x = x; t.ort.y = y; t.stelle(); }).to(t.el, { opacity: 1, duration: .8 });
      tl.add(t.wende(x > t.ort.x ? 1 : -1, .2), 0).to([k.schwingeN, k.schwingeF], { opacity: 1, duration: .12 }, .1).to(k.fluegel, { opacity: 0, duration: .12 }, .1)
        .to([k.oberN, k.oberF], { rotation: 56, duration: .5 }, .25).to(f, { f: 1, duration: 3.2, ease: 'sine.inOut', onUpdate() {
          if (!a) return; const q = f.f; t.gr = a.gr + (gr - a.gr) * q; t.ort.x = a.x + (x - a.x) * q; t.ort.y = a.y + (y - a.y) * q - Math.sin(q * Math.PI) * hoch; t.stelle(); } }, .15);
      schlag(tl, 9, .15, .32);
      return tl.to([k.oberN, k.oberF], { rotation: 0, duration: .5 }, 2.8).to([k.schwingeN, k.schwingeF], { opacity: 0, duration: .15 }, 3.36).to(k.fluegel, { opacity: 1, duration: .15 }, 3.3);
    };
    const einbauen = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 12, duration: .6 }).to(k.hals, { rotation: 74, duration: .7 }, '<').to(k.hals, { rotation: 84, duration: .18, repeat: 3, yoyo: true }).add(() => { if (gsap.getProperty(k.zweig, 'opacity') > .5) waechst(); gsap.set(k.zweig, { opacity: 0 }); t.ort.y = rand(); t.stelle(); }).to([k.rumpf, k.hals], { rotation: 0, duration: .8 }, '+=.2');
    const nestbau = () => {
      const tl = gsap.timeline();
      tl.add(gsap.timeline(SANFT).to(k.rumpf, { rotation: 14, duration: .8 }).to(k.hals, { rotation: 60, duration: .9 }, '<').to(k.kopf, { rotation: 20, duration: .8 }, '<').set(k.zweig, { opacity: 1 }, '+=.3').to([k.rumpf, k.hals, k.kopf], { rotation: 0, duration: .9 }, '+=.2'));
      tl.add(fliegeZu(N.x - 12, rand(), OBEN, 90)).add(() => { oben = true; t.z = 8; t.stelle(); }).add(einbauen(), '+=.3');
      return tl;
    };
    const hinab = () => { const p = t.platz; return gsap.timeline().add(() => { oben = false; }).add(fliegeZu(p.x, p.y, Buehne.massBei(p.y), 60)).add(() => { t.gr = t.z = null; t.stelle(); }); };
    t.taten.nestbau = nestbau; t.taten.hinab = hinab;
    Object.defineProperty(t, 'repertoire', { get: () => oben ? [[2, klappern], [3, einbein], [1, einbauen], [Buehne.neststufe < 4 ? 5 : .6, hinab]] : [[2, schreiten], [2, suchen], [1, klappern], [1, einbein], [Buehne.neststufe < 4 ? 5 : 2, nestbau]] });
    t.fliegt = () => t.z === 900 || t.ort.h > 30; t.raeumAuf = () => { Buehne.neststufe = 0; for (let i = 1; i <= 4; i++) { const n = Buehne.lagen['nest' + i]; gsap.killTweensOf(n); gsap.set(n, { opacity: 0 }); } };
    const hin = t.hin; t.hin = () => { oben = false; t.gr = t.z = null; hin(); };

    const schlag = (tl, n, pos, d) => tl.to([k.schwingeN, k.schwingeF], { scaleY: -.55, duration: d, repeat: n, yoyo: true, ease: 'sine.inOut' }, pos);
    t.kommt = () => {
      const p = t.platz, a = { x: t.rand('rechts'), y: p.y, h: 620 }, f = { f: 0 }; Object.assign(t.ort, { x: a.x, y: a.y, h: a.h, blick: -1 }); t.stelle();
      gsap.set([k.schwingeN, k.schwingeF], { opacity: 1, scaleY: 1 }); gsap.set(k.fluegel, { opacity: 0 }); gsap.set([k.oberN, k.oberF], { rotation: 58 });
      const tl = gsap.timeline(); schlag(tl, 9, 0, .34);
      return tl.to(f, { f: 1, duration: 3.4, ease: 'sine.out', onUpdate() { t.ort.x = a.x + (p.x + 120 - a.x) * f.f; t.ort.h = a.h * Math.pow(1 - f.f, 1.5); t.stelle(); } }, 0)
        .to([k.oberN, k.oberF], { rotation: 0, duration: .8, ease: 'sine.inOut' }, 2.5).to([k.schwingeN, k.schwingeF], { opacity: 0, duration: .2 }, 3.42).to(k.fluegel, { opacity: 1, duration: .2 }, 3.36)
        .add(t.stakst([[p.x, p.y]], { von: [p.x + 120, p.y] }), 3.9);
    };
    const abflug = (dauer, anlauf) => {
      if (t.ort.h > 40 || t.gr != null) {                       /* noch in der Luft: einfach weiterfliegen */
        const x = t.ort.x, h = t.ort.h, f = { f: 0 }, z = t.rand('links') - 120;
        gsap.set([k.fluegel, k.zweig], { opacity: 0 }); t.z = 900;
        return schlag(gsap.timeline().to([k.schwingeN, k.schwingeF], { opacity: 1, duration: .1 }, 0).to([k.oberN, k.oberF], { rotation: 60, duration: .4 }, 0).to(f, { f: 1, duration: dauer, ease: 'sine.in', onUpdate() { t.ort.x = x + (z - x) * f.f; t.ort.h = h + 420 * f.f; t.stelle(); } }, 0), 7, 0, .3);
      }
      const tl = gsap.timeline().add(t.ruhig(.25)), x = t.ort.x, y = t.ort.y, f = { f: 0 }, z = t.rand('links') - 120, weg = -anlauf;
      tl.add(t.stakst([[x + weg, y]], { tempo: 330, schritt: 190, ramp: .2 }), .2);
      tl.to([k.schwingeN, k.schwingeF], { opacity: 1, duration: .12 }, '>-.15').to(k.fluegel, { opacity: 0, duration: .12 }, '<');
      tl.to(f, { f: 1, duration: dauer, ease: 'power1.in', onUpdate() { t.ort.x = x + weg + (z - x - weg) * f.f; t.ort.h = 560 * Math.pow(f.f, .85); t.stelle(); } }, '<').to([k.oberN, k.oberF], { rotation: 62, duration: .5 }, '<.1').to(k.hals, { rotation: 22, duration: .5 }, '<');
      return schlag(tl, Math.round(dauer / .3), '<-.1', .3);
    };
    t.geht = () => abflug(3.6, 60);
    /* Flucht: zwei lange Schritte Anlauf, dann über die Brücke davon */
    t.flieht = () => abflug(2.2, 70);
    return t;
  } };

  /* ---------------- Rotmilan ---------------- */
  Tiere.rotmilan = { name: 'Rotmilan', neu(e) {
    const F = '#a9532e', D = '#5d3524', H = '#ded8ca', K = '#2b2523', SW = '#cf6b40';
    const rumpf = B(451), sch = B(452), fr = B(453), fl = B(454);
    S(rumpf, [[-9, -56], [0, -74], [9, -56], [17, -20], [12, 42], [0, 58], [-12, 42], [-17, -20]], F, { rand: 3.2, schatten: 1, innen: `<path d="M-20 -80H20V-44Q0 -34 -20 -44Z" fill="${H}"/><path d="M-4 -80H4V-66H-4Z" fill="#e8b23a"/>` + strich('M-6 -20v14M6 -24v14M0 -4v14M-5 14v12M6 12v12', D, 3) });
    S(sch, [[-9, 40], [-20, 84], [-36, 128], [-24, 126], [0, 98], [24, 126], [36, 128], [20, 84], [9, 40]], SW, { rand: 3.2, schatten: .9, innen: strich('M-14 70q14 6 28 0M-20 88q20 7 40 0M-28 108q10 2 16 -6M28 108q-10 2 -16 -6', D, 2.6) });
    const ff = [[6, -40], [54, -60], [98, -54], [142, -34], [178, -4], [170, 4], [160, -4], [158, 12], [144, 2], [138, 18], [122, 6], [84, 14], [40, 22], [10, 18]];
    const innen = v => `<path d="M${v * 92} -30L${v * 132} -14L${v * 124} 8L${v * 90} 6Z" fill="${H}"/><path d="M${v * 132} -60L${v * 190} -20V30H${v * 130}L${v * 134} -10Z" fill="${K}"/>` + strich(`M${v * 14} 12Q${v * 60} 18 ${v * 88} 8`, D, 8) + strich(`M${v * 20} -22Q${v * 56} -36 ${v * 90} -34`, '#d98a5c', 4);
    S(fr, ff, F, { rand: 3.2, schatten: .9, innen: innen(1) }); S(fl, ff.map(p => [-p[0], p[1]]).reverse(), F, { rand: 3.2, schatten: .9, innen: innen(-1) });
    const t = baue('rotmilan', [{ name: 'kurs', gelenk: [0, 0] }, { name: 'schwanz', an: 'kurs', gelenk: [0, 46], z: -2, bogen: sch }, { name: 'fluegelL', an: 'kurs', gelenk: [-8, -14], z: -1, bogen: fl }, { name: 'fluegelR', an: 'kurs', gelenk: [8, -14], z: -1, bogen: fr }, { name: 'rumpf', an: 'kurs', gelenk: [0, 0], bogen: rumpf }], { faktor: .5, z: 720, hoch: 100 });
    const k = t.teil, KREIS = e.kreis || { x: 860, y: 226, rx: 410, ry: 74 };
    t.hin = () => { Object.assign(t.ort, { x: KREIS.x, y: KREIS.y + KREIS.ry, mal: 1 }); t.sofortRuhig(); gsap.set(k.kurs, { rotation: 90 }); };
    t.kreist = true; t.schildOrt = () => [t.ort.x, t.ort.y - 92];
    let w = Math.PI * .5;
    /* Kreisen mit steifen Schwingen; der Gabelschwanz steuert */
    const lage = (a, x, y) => { const kurs = Math.atan2(Math.cos(a) * KREIS.ry * 1.6, -Math.sin(a) * KREIS.rx) * 180 / Math.PI + 90; t.ort.x = x; t.ort.y = y; t.ort.mal = 1 + Math.sin(a) * .16; t.stelle(); gsap.set(k.kurs, { rotation: kurs }); gsap.set(k.schwanz, { rotation: Math.sin(a * 5) * 13 }); gsap.set(k.fluegelL, { scaleX: .9 + .1 * Math.cos(a) }); gsap.set(k.fluegelR, { scaleX: .9 - .1 * Math.cos(a) }); };
    const kreisen = () => { const p = { w }; return gsap.timeline().to(p, { w: w + Math.PI * 2, duration: 19, ease: 'none', onUpdate() { w = p.w; lage(w, KREIS.x + Math.cos(w) * KREIS.rx, KREIS.y + Math.sin(w) * KREIS.ry); } }); };
    t.taten = { kreisen };
    t.starte = () => { const weiter = () => { t.akt = kreisen().eventCallback('onComplete', weiter); if (RUHIG) t.akt.timeScale(.6); }; weiter(); };
    /* Gleitet tangential in den Kreis hinein und wieder heraus */
    const strecke = (von, nach, d, ease, k2) => { const p = { f: 0 }; return gsap.timeline().to(p, { f: 1, duration: d, ease, onUpdate() { t.ort.x = von[0] + (nach[0] - von[0]) * p.f; t.ort.y = von[1] + (nach[1] - von[1]) * p.f; t.ort.mal = von[2] + (nach[2] - von[2]) * p.f; t.stelle(); gsap.set(k.schwanz, { rotation: Math.sin(p.f * 9) * 9 }); } }); };
    t.kommt = () => { w = Math.PI * .5; const x = t.rand('rechts'); gsap.set(k.kurs, { rotation: -90 }); Object.assign(t.ort, { x, y: 150, mal: 1.1 }); t.stelle(); return strecke([x, 150, 1.1], [KREIS.x, KREIS.y + KREIS.ry, 1.16], 5.2, 'sine.out'); };
    const weg = d => { const r = gsap.getProperty(k.kurs, 'rotation') * Math.PI / 180, v = Math.sin(r) >= 0 ? 1 : -1, x = v > 0 ? t.rand('rechts') : t.rand('links'); return gsap.timeline().to(k.kurs, { rotation: v * 78 + '_short', duration: .7, ease: 'sine.inOut' }).to([k.fluegelL, k.fluegelR], { scaleX: .72, duration: .22, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0).add(strecke([t.ort.x, t.ort.y, t.ort.mal], [x, -120, .5], d, 'sine.in'), .1); };
    t.geht = () => weg(6);
    /* Flucht: schraubt sich weg und wird klein */
    t.flieht = () => weg(3);
    return t;
  } };

  /* ---------------- Uhu ---------------- */
  Tiere.uhu = { name: 'Uhu', neu(e) {
    const F = '#a87c49', D = '#573e28', H = '#ead3a6', O = '#ee8d1f';
    const leib = B(461), kopf = B(462), gesicht = B(463), hinten = B(464), oL = B(465), oR = B(466), fL = B(467), fR = B(468), sL = B(469), sR = B(470), krall = B(471);
    const striche = (liste, f, w) => liste.map(([x, y]) => strich(`M${x} ${y}q2 8 0 15`, f, w)).join('');
    S(leib, [[-46, -18], [-60, -70], [-48, -124], [0, -140], [48, -124], [60, -70], [46, -18], [0, -4]], F, { rand: 3.6, schatten: 1.1, innen: `<path d="M-30 -120Q0 -104 30 -120L34 -30Q0 -6 -34 -30Z" fill="${H}"/>` + striche([[-20, -104], [0, -100], [20, -104], [-10, -84], [10, -84], [-24, -78], [24, -78], [0, -66], [-16, -56], [16, -56], [-4, -40], [10, -36]], D, 4.5) });
    const ffl = [[-42, -122], [-64, -96], [-70, -48], [-54, -14], [-40, -34], [-34, -84]];
    S(fL, ffl, '#8d6539', { schatten: .7, innen: striche([[-56, -84], [-58, -60], [-52, -38], [-46, -96]], D, 5) }); S(fR, ffl.map(p => [-p[0], p[1]]).reverse(), '#8d6539', { schatten: .7, innen: striche([[56, -84], [58, -60], [52, -38], [46, -96]], D, 5) });
    const sch = [[-34, -118], [-90, -150], [-160, -150], [-218, -118], [-206, -110], [-212, -92], [-190, -90], [-192, -72], [-166, -74], [-160, -56], [-110, -62], [-44, -58]];
    const si = v => strich(`M${v * 60} -104Q${v * 130} -124 ${v * 190} -108`, D, 8) + strich(`M${v * 60} -84Q${v * 120} -96 ${v * 170} -86`, D, 6);
    S(sL, sch, F, { rand: 3.4, schatten: 1, innen: si(-1) }); S(sR, sch.map(p => [-p[0], p[1]]).reverse(), F, { rand: 3.4, schatten: 1, innen: si(1) });
    S(kopf, [[-54, -134], [-56, -170], [-36, -196], [0, -202], [36, -196], [56, -170], [54, -134], [26, -114], [0, -110], [-26, -114]], F, { rand: 3.6, schatten: 1, innen: striche([[-26, -194], [-10, -198], [10, -198], [26, -194]], D, 4.5) });
    S(hinten, [[-44, -138], [-46, -168], [-28, -188], [0, -192], [28, -188], [46, -168], [44, -138], [0, -120]], '#8d6539', { rand: 0, schatten: 0, innen: striche([[-28, -176], [-10, -182], [10, -182], [28, -176], [-18, -156], [0, -160], [18, -156], [-30, -146], [30, -146], [-8, -138], [10, -138]], D, 5) });
    S(gesicht, [[-46, -152], [-38, -178], [-16, -182], [0, -172], [16, -182], [38, -178], [46, -152], [30, -126], [0, -118], [-30, -126]], H, { rand: 2.6, schatten: .5, innen: strich('M0 -176L-8 -190M0 -176L8 -190', D, 4) });
    const aL = auge(gesicht, -21, -154, 15, { an: 'gesicht', iris: O, lid: F, strich: D, name: 'L', pupille: .5 }), aR = auge(gesicht, 21, -154, 15, { an: 'gesicht', iris: O, lid: F, strich: D, name: 'R', pupille: .5 });
    S(gesicht, [[-7, -148], [7, -148], [5, -134], [0, -126], [-5, -134]], '#3a332e', { rand: 2, schatten: .4 });
    const ohr = [[-50, -176], [-76, -206], [-72, -212], [-46, -203], [-24, -190], [-34, -180]]; S(oL, ohr, D, { schatten: .6 }); S(oR, ohr.map(p => [-p[0], p[1]]).reverse(), D, { schatten: .6 });
    [-18, 18].forEach(x => S(krall, [[x - 14, -14], [x + 14, -14], [x + 14, 2], [x + 7, 6], [x, 2], [x - 7, 6], [x - 14, 2]], '#c9a06a', { rand: 2.4, schatten: .4 }));
    const t = baue('uhu', [
      { name: 'krallen', gelenk: [0, -8], z: 3, bogen: krall }, { name: 'rumpf', gelenk: [0, -10], z: 1 }, { name: 'leib', an: 'rumpf', gelenk: [0, -10], bogen: leib },
      { name: 'schwingeL', an: 'rumpf', gelenk: [-38, -100], z: -1, bogen: sL, grund: { opacity: 0 } }, { name: 'schwingeR', an: 'rumpf', gelenk: [38, -100], z: -1, bogen: sR, grund: { opacity: 0 } },
      { name: 'fluegelL', an: 'rumpf', gelenk: [-44, -112], z: 1, bogen: fL }, { name: 'fluegelR', an: 'rumpf', gelenk: [44, -112], z: 1, bogen: fR },
      { name: 'kopf', an: 'rumpf', gelenk: [0, -128], z: 2, bogen: kopf }, { name: 'hinten', an: 'kopf', gelenk: [0, -154], z: 1, bogen: hinten, grund: { opacity: 0 } }, { name: 'gesicht', an: 'kopf', gelenk: [0, -154], z: 2, bogen: gesicht },
      ...aL, ...aR, { name: 'ohrL', an: 'kopf', gelenk: [-32, -192], z: 3, bogen: oL }, { name: 'ohrR', an: 'kopf', gelenk: [32, -192], z: 3, bogen: oR }
    ], { faktor: e.faktor || .52, z: e.z || 725, hoch: 216 });
    const k = t.teil, GIEBEL = e.giebel || { x: 1375, y: 321 }, schwingen = [k.schwingeL, k.schwingeR]; t.fliegt = () => Math.abs(t.ort.x - GIEBEL.x) > 2;
    t.hin = () => { Object.assign(t.ort, { x: GIEBEL.x, y: GIEBEL.y, mal: 1, blick: 1 }); t.sofortRuhig(); };
    t.regungen = () => blinzeln(t, tl => tl.to(k.ohrL, { rotation: -9, duration: .3, repeat: 1, yoyo: true }).to(k.ohrR, { rotation: 9, duration: .3, repeat: 1, yoyo: true }, '<.1'));
    /* Kopfdrehung: das Gesicht wandert zum Rand, dann sieht man den Hinterkopf */
    const dreh = (seite, weit) => {
      const tl = gsap.timeline(SANFT), raus = { x: t.neutral.gesicht.x + seite * 33, scaleX: .3, duration: .7 };
      if (!weit) return tl.to(k.gesicht, { x: t.neutral.gesicht.x + seite * 19, scaleX: .74, duration: .6 }).to(k.gesicht, { x: t.neutral.gesicht.x, scaleX: 1, duration: .6 }, '+=1.8');
      return tl.to(k.gesicht, raus).to(k.gesicht, { opacity: 0, duration: .12 }, '>-.1').to(k.hinten, { opacity: 1, duration: .18 }, '<-.1').to([k.ohrL, k.ohrR], { scaleX: -.5, duration: .4 }, '<')
        .to(k.hinten, { opacity: 0, duration: .18 }, '+=1.5').set(k.gesicht, { x: t.neutral.gesicht.x - seite * 33 }, '<').to(k.gesicht, { opacity: 1, duration: .12 }, '<').to([k.ohrL, k.ohrR], { scaleX: 1, duration: .4 }, '<').to(k.gesicht, { x: t.neutral.gesicht.x, scaleX: 1, duration: .8 }, '<');
    };
    const schauen = () => dreh(Math.random() < .5 ? 1 : -1, false), rundum = () => dreh(Math.random() < .5 ? 1 : -1, true);
    const schief = () => gsap.timeline(SANFT).to(k.kopf, { rotation: 22, duration: .7 }).to(k.kopf, { rotation: -14, duration: .9 }, '+=1.1').to(k.kopf, { rotation: 0, duration: .6 }, '+=.8');
    const doesen = () => gsap.timeline(SANFT).to([k.lidL, k.lidR], { scaleY: .62, duration: .8 }).to([k.lidL, k.lidR], { scaleY: 0, duration: .5 }, '+=3');
    t.taten = { schauen, rundum, schief, doesen };
    t.repertoire = [[3, schauen], [3, rundum], [2, schief], [2, doesen]];
    /* Fliegt lautlos: wenige, weite Flügelschläge */
    const flug = (von, nach, d, ease, schlaege) => { const p = { f: 0 }; return gsap.timeline().to(p, { f: 1, duration: d, ease, onUpdate() { const f = p.f; t.ort.x = von[0] + (nach[0] - von[0]) * f; t.ort.y = von[1] + (nach[1] - von[1]) * f - Math.sin(f * Math.PI) * 26; t.stelle(); } }, 0).to(schwingen, { scaleY: -.5, duration: d / schlaege / 2, repeat: schlaege * 2 - 1, yoyo: true, ease: 'sine.inOut' }, 0); };
    const spreiz = an => gsap.timeline().to(schwingen, { opacity: an ? 1 : 0, duration: .18 }, 0).to([k.fluegelL, k.fluegelR], { opacity: an ? 0 : 1, duration: .18 }, an ? .06 : 0);
    t.kommt = () => { const x = t.rand('rechts'); t.hin(); Object.assign(t.ort, { x, y: 150 }); t.stelle(); gsap.set(schwingen, { opacity: 1 }); gsap.set([k.fluegelL, k.fluegelR], { opacity: 0 }); return gsap.timeline().add(flug([x, 150], [GIEBEL.x, GIEBEL.y], 4.4, 'sine.out', 5)).add(spreiz(false)).add(schauen(), '+=.5'); };
    const ab = d => gsap.timeline().add(t.ruhig(.2)).add(spreiz(true), .1).add(flug([t.ort.x, t.ort.y], [t.rand('rechts') + 60, -60], d, 'sine.in', Math.round(d * 1.5)), .25);
    t.geht = () => ab(4.2);
    t.flieht = () => ab(2.4);
    return t;
  } };
})();
