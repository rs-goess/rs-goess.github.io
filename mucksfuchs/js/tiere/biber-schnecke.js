/* Biber und die Überraschung: die Rhön-Quellschnecke */
(function () {
  'use strict';
  const { P, B, S, schieb, auge, boden, baue, blinzeln, zuckt, zuf, SANFT } = Figur;
  const strich = (d, f, b) => `<path d="${d}" stroke="${f}" stroke-width="${b || 3}" fill="none" stroke-linecap="round"/>`;

  /* ---------------- Biber ---------------- */
  Tiere.biber = { name: 'Biber', neu() {
    const F = '#85593a', D = '#5f3f2a', H = '#b5875f', K = '#453630';
    const leib = B(501), kopf = B(502), ohr = B(503), kelle = B(504), zahn = B(505), arm = B(506), armF = B(507), fN = B(508), fF = B(509);
    S(leib, [[-58, -16], [-66, -66], [-48, -118], [-4, -142], [38, -126], [56, -76], [52, -24], [2, -4]], F, {
      rand: 3.6, schatten: 1.1, innen: `<path d="${P.weich([[16, -10], [8, -60], [26, -104], [56, -90], [64, -30]], true)}" fill="${H}"/>` + strich('M-40 -90l-5 11M-44 -62l-4 12M-24 -108l-6 11M-26 -74l-4 12M-30 -40l-3 12M-8 -90l-4 12', D, 3.4)
    });
    S(kopf, [[-34, -142], [-26, -180], [10, -198], [46, -188], [78, -164], [84, -144], [66, -128], [26, -118], [-12, -122]], F, {
      rand: 3.6, schatten: 1, innen: `<path d="${P.weich([[44, -126], [44, -152], [70, -160], [92, -146], [78, -120]], true)}" fill="${H}"/>` + strich('M-6 -184l-6 9M10 -188l-6 9', D, 3.4)
    });
    kopf.roh(`<ellipse cx="80" cy="-161" rx="9.500" ry="7.500" fill="#2c211d"/><ellipse cx="82" cy="-164" rx="3" ry="2" fill="#8d7a72"/>` + strich('M54 -140l34 4M54 -134l30 10', '#fff6e6', 1.8));
    const augen = auge(kopf, 42, -166, 9.5, { lid: F, strich: D });
    S(zahn, [[60, -136], [74, -136], [74, -116], [67, -112], [60, -116]], '#f0a445', { rand: 2.4, schatten: .4, innen: strich('M67 -138v28', '#c87a24', 2) });
    S(ohr, [[-18, -178], [-20, -196], [-6, -202], [6, -192], [2, -178]], D, { schatten: .6 });
    /* die Kelle: platt, geschuppt */
    let schuppen = ''; for (let i = 0; i < 9; i++) schuppen += strich(`M${-160 + i * 14} -60l22 70M${-160 + i * 14} 10l22 -70`, '#75604f', 2);
    S(kelle, [[-34, -28], [-74, -38], [-122, -36], [-152, -22], [-150, -8], [-118, 0], [-72, -2], [-36, -6]], K, { rand: 3.4, schatten: .9, innen: schuppen });
    const af = [[6, -112], [24, -116], [52, -98], [72, -84], [74, -72], [60, -70], [34, -80], [10, -92]];
    S(arm, af, F, { schatten: .7, innen: `<path d="M60 -110H90V-60H60Z" fill="${K}"/>` }); S(armF, schieb(af, 10, -5), D, { innen: `<path d="M70 -116H100V-60H70Z" fill="${K}"/>` });
    const ff = [[-24, -18], [10, -22], [44, -12], [48, -2], [10, 1], [-26, 0]]; S(fN, ff, K, { rand: 2.8, schatten: .5 }); S(fF, schieb(ff, 20, -3), '#332723', { rand: 2.8, schatten: .5 });
    const t = baue('biber', [
      ...boden(96, -10), { name: 'kelle', gelenk: [-36, -14], z: -4, bogen: kelle }, { name: 'fussF', gelenk: [10, -14], z: -3, bogen: fF },
      { name: 'rumpf', gelenk: [0, -10], z: 1, bogen: leib }, { name: 'armF', an: 'rumpf', gelenk: [24, -108], z: -1, bogen: armF },
      { name: 'kopf', an: 'rumpf', gelenk: [2, -134], z: 2, bogen: kopf }, { name: 'zaehne', an: 'kopf', gelenk: [67, -134], z: -1, bogen: zahn }, ...augen, { name: 'ohr', an: 'kopf', gelenk: [-8, -182], z: 3, bogen: ohr },
      { name: 'armN', an: 'rumpf', gelenk: [14, -104], z: 3, bogen: arm }, { name: 'fussN', gelenk: [-10, -14], z: 2, bogen: fN }
    ], { faktor: 1.34, hoch: 204, gang: { beine: { fussN: 0, fussF: 1 }, hals: 'kopf', nick: 2, tempo: 88, schritt: 74, weite: 16, hub: 9, wipp: 3, dreh: 5 } });
    const k = t.teil;
    t.regungen = () => blinzeln(t, tl => zuckt(tl, k.ohr, 16));
    /* Begutachten: am Stamm hinauf und hinunter schauen, anklopfen, nicken */
    const mustern = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -36, duration: 1.1 }).to(k.rumpf, { rotation: -7, duration: 1.1 }, '<').to(k.kopf, { rotation: 14, duration: 1.6 }, '+=1').to(k.rumpf, { rotation: 5, duration: 1.4 }, '<').to([k.kopf, k.rumpf], { rotation: 0, duration: .8 }, '+=.6');
    const klopfen = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 6, duration: .5 }).to(k.armN, { rotation: -34, duration: .4 }, '<').to(k.armN, { rotation: -12, duration: .15, repeat: 5, yoyo: true }).to(k.kopf, { rotation: 12, duration: .4 }, '+=.1').to(k.ohr, { rotation: 22, duration: .25, repeat: 1, yoyo: true }, '+=.3').to([k.rumpf, k.armN, k.kopf], { rotation: 0, duration: .6 }, '+=.5');
    const nicken = () => gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: -58, duration: .5 }).to(k.kopf, { rotation: 9, duration: .24, repeat: 5, yoyo: true }, '+=.2').to([k.armN, k.armF], { rotation: 0, duration: .5 }, '+=.3');
    const zurueck = () => { const p = t.platz, weit = t.ort.x < p.x - 20; return t.gehe(weit ? p.x : p.x - zuf(50, 80), p.y, { rueckwaerts: !weit }); };
    t.taten = { mustern, klopfen, nicken, zurueck };
    t.repertoire = [[4, mustern], [3, klopfen], [2, nicken], [1, zurueck]];
    t.kommt = () => { const p = t.platz, x = t.rand('links'); Object.assign(t.ort, { x, y: 846, blick: 1 }); t.stelle(); return gsap.timeline().add(t.pfad([[380, 838], [p.x, p.y]])).add(mustern(), '+=.2'); };
    t.geht = () => gsap.timeline().add(t.ruhig(.4)).add(t.pfad([[380, 838], [t.rand('links') - 20, 846]]));
    /* Flucht: duckt sich und watschelt eilig zum Wasser davon */
    t.flieht = () => gsap.timeline().add(t.ruhig(.2)).add(t.pfad([[380, 838], [t.rand('links') - 40, 850]], { tempo: 400, schritt: 120, dreh: 8, wipp: 6, ramp: .25 }));
    return t;
  } };

  /* ---------------- Rhön-Quellschnecke ---------------- */
  Tiere.quellschnecke = { name: 'Rhön-Quellschnecke', neu() {
    const K = '#77706a', KH = '#a39c93', H = '#cfae6c', HD = '#9b7a42';
    const fuss = B(521), haus = B(522), fN = B(523), fF = B(524), kopf = B(525);
    S(fuss, [[-74, -2], [-58, -12], [-10, -20], [42, -22], [62, -12], [60, -2], [0, 1]], K, { rand: 3, schatten: .8, innen: strich('M-60 -5H58', KH, 5) });
    S(kopf, [[34, -20], [56, -36], [80, -38], [94, -26], [92, -8], [74, -1], [36, -2]], K, { rand: 3, schatten: .7, innen: strich('M84 -12q-6 5 -14 3', '#4b4540', 2.4) + `<circle cx="77" cy="-25" r="4.600" fill="#1f1b1a"/><circle cx="78.500" cy="-26.500" r="1.500" fill="#fff"/><circle cx="89" cy="-24" r="3.600" fill="#1f1b1a"/><circle cx="90" cy="-25.300" r="1.200" fill="#fff"/>` });
    const fueh = x => [[x - 4, -34], [x - 1, -58], [x + 5, -78], [x + 11, -78], [x + 9, -58], [x + 5, -34]]; S(fN, fueh(66), K, { rand: 2.4, schatten: .4 }); S(fF, fueh(80), '#625c57', { rand: 2.4, schatten: .4 });
    /* Das Häuschen: ein kleiner Turm mit stumpfer Spitze, Umgang für Umgang größer */
    [[-74, -98, 15, 14], [-62, -87, 24, 22], [-44, -73, 35, 32], [-18, -57, 46, 43], [14, -43, 55, 46]].forEach(([x, y, rx, ry], i) => {
      S(haus, Array.from({ length: 10 }, (_, j) => { const w = j / 10 * Math.PI * 2, a = .68, u = Math.cos(w) * rx, v = Math.sin(w) * ry * .9; return [x + u * Math.cos(a) - v * Math.sin(a) * .9, y + u * Math.sin(a) * .9 + v * Math.cos(a)]; }), i % 2 ? '#c5a25e' : H, { rand: 2.8, schatten: .6, innen: strich(`M${x + rx * .2} ${y - ry * .8}q${rx * .5} ${ry * .7} ${rx * .1} ${ry * 1.5}M${x + rx * .5} ${y - ry * .6}q${rx * .35} ${ry * .6} ${rx * .05} ${ry * 1.1}`, HD, 2.2) + strich(`M${x - rx * .4} ${y - ry * .4}q${rx * .4} ${-ry * .3} ${rx * .7} 0`, '#ecd9a8', 4) });
    });
    const t = baue('quellschnecke', [
      ...boden(88), { name: 'rumpf', gelenk: [0, -4], z: 1 }, { name: 'fuss', an: 'rumpf', gelenk: [0, 0], z: 0, bogen: fuss }, { name: 'kopf', an: 'rumpf', gelenk: [38, -10], z: 1, bogen: kopf },
      { name: 'fuehlerF', an: 'kopf', gelenk: [82, -34], z: -1, bogen: fF }, { name: 'fuehlerN', an: 'kopf', gelenk: [68, -34], z: 1, bogen: fN }, { name: 'haus', an: 'rumpf', gelenk: [8, -20], z: 2, bogen: haus }
    ], { faktor: 1.3, hoch: 126 });
    const k = t.teil; t.bleibt = true;
    t.regungen = () => gsap.timeline({ repeat: -1, repeatRefresh: true, defaults: { ease: 'sine.inOut' } }).to(k.fuehlerN, { rotation: 'random(-16,12)', scaleY: 'random(.8,1.08)', duration: 1.6 }).to(k.fuehlerF, { rotation: 'random(-10,18)', scaleY: 'random(.75,1.05)', duration: 1.8 }, '<.4');
    const ZIEL = 1050;
    /* Kriecht extrem langsam: rund acht Minuten für die ganze Pfütze */
    t.starte = () => {
      const x = t.ort.x;
      t.akt = gsap.timeline().to(t.ort, { x: ZIEL, duration: Math.max(5, (ZIEL - x) * 2.2), ease: 'none', onUpdate: t.stelle }, 0);
      t.akt.to(k.fuss, { scaleX: 1.07, duration: 2.6, repeat: Math.max(1, Math.round((ZIEL - x) * 2.2 / 2.6)), yoyo: true, ease: 'sine.inOut' }, 0);
    };
    t.taten = {};
    /* Taucht am linken Pfützenrand auf, wächst ins Bild */
    t.kommt = () => { Object.assign(t.ort, { x: t.platz.x, y: t.platz.y, mal: .2, blick: 1 }); t.stelle(); gsap.set(k.kopf, { scaleX: .2 }); return gsap.timeline(SANFT).fromTo(t.el, { opacity: 0 }, { opacity: 1, duration: 1.5 }).to(t.ort, { mal: 1, duration: 7, onUpdate: t.stelle }, 0).to(k.kopf, { scaleX: 1, duration: 2.5 }, 6); };
    t.geht = () => gsap.timeline(SANFT).to(t.el, { opacity: 0, duration: 4 }).set(t.el, { opacity: 1 });
    /* Flüchten kann sie nicht: sie zieht sich ins Haus zurück */
    t.flieht = () => gsap.timeline(SANFT).to([k.fuehlerN, k.fuehlerF], { scaleY: .15, duration: .5 }).to(k.kopf, { scaleX: .1, duration: .8 }, .3).to(k.fuss, { scaleX: .5, duration: .9 }, .4).to(k.haus, { y: '+=10', rotation: -6, duration: .8 }, .6);
    t.taut = () => gsap.timeline(SANFT).to(t.ort, { mal: 1, duration: 3, onUpdate: t.stelle }, 0).to(k.haus, { y: t.neutral.haus.y, rotation: 0, duration: 2 }, 0).to(k.fuss, { scaleX: 1, duration: 2.4 }, .3).to(k.kopf, { scaleX: 1, duration: 2.6 }, 1).to([k.fuehlerN, k.fuehlerF], { scaleY: 1, rotation: 0, duration: 1.6 }, 3);
    return t;
  } };
})();
