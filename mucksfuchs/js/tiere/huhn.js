/* Huhn: scharrt, pickt und legt ein Ei. Zwei Hennen: eine braune und eine weiße. Blick nach rechts. */
(function () {
  'use strict';
  const { B, S, auge, boden, baue, blinzeln, zuf, SANFT } = Figur;
  const strich = (d, f, b) => `<path d="${d}" stroke="${f}" stroke-width="${b || 3}" fill="none" stroke-linecap="round"/>`;
  const FARBEN = [
    { f: '#b4632f', d: '#8a4521', h: '#d98f4c', s: '#2f4a41' },
    { f: '#f3eee0', d: '#cfc5ae', h: '#fffaf0', s: '#b9ae97' }
  ];
  let eibogen = null, eier = 0;

  Tiere.huhn = { name: 'Huhn', neu(e) {
    const nr = (e.nr || 0) % 2, { f, d, h, s } = FARBEN[nr], rumpf = B(601 + nr), hals = B(611 + nr), kopf = B(621 + nr), fl = B(631 + nr), schw = B(641 + nr), kamm = B(651), lappen = B(652);
    S(rumpf, [[-66, -72], [-58, -104], [-30, -96], [14, -98], [50, -108], [66, -80], [54, -46], [16, -30], [-30, -34], [-56, -50]], f, {
      rand: 3.4, schatten: 1.1, innen: [[-34, -52], [-14, -46], [6, -44], [26, -46], [-22, -62], [44, -58], [38, -74]].map(([x, y]) => strich(`M${x - 8} ${y}q8 9 16 0`, d, 3)).join('')
    });
    [[-20, 1], [-2, .94], [16, .82]].forEach(([w, g], i) => {
      const c = Math.cos(w * Math.PI / 180), q = Math.sin(w * Math.PI / 180), k = (x, y) => [-50 + (x * c - y * q) * g, -86 + (x * q + y * c) * g];
      S(schw, [k(0, 12), k(-24, -10), k(-52, -44), k(-66, -50), k(-58, -22), k(-34, 10), k(0, 26)], i === 1 ? f : s, { rand: 3, schatten: .7 });
    });
    S(hals, [[24, -74], [34, -112], [46, -140], [70, -142], [76, -112], [72, -78], [52, -60], [32, -60]], h, { rand: 3.2, schatten: .8, innen: strich('M40 -74q4 -16 2 -26M52 -70q4 -16 4 -30M64 -78q2 -12 2 -24M48 -104q2 -10 2 -18', d, 3) });
    S(kopf, [[42, -138], [44, -158], [60, -168], [78, -160], [84, -146], [74, -132], [54, -130]], h, { rand: 3, schatten: .7 });
    S(kopf, [[80, -154], [100, -144], [80, -138]], '#e6a532', { rand: 2.2, schatten: .4 });
    const augen = auge(kopf, 66, -150, 6.5, { iris: '#e08a28', lid: h, strich: d });
    S(kamm, [[44, -156], [44, -172], [51, -168], [56, -180], [62, -171], [70, -178], [73, -166], [78, -160], [62, -162]], '#d23a2c', { rand: 2.4, schatten: .5 });
    S(lappen, [[74, -138], [84, -138], [84, -122], [77, -118], [72, -126]], '#d23a2c', { rand: 2.2, schatten: .4 });
    S(fl, [[30, -90], [0, -96], [-32, -84], [-52, -62], [-28, -52], [8, -52], [28, -66]], nr ? h : d, { rand: 3, schatten: .9, innen: strich('M-30 -66q20 8 44 -2M-16 -76q16 6 34 0', nr ? d : f, 3) });
    const lauf = (n, x) => {
      const b = B(n); S(b, [[x - 5, -40], [x + 5, -40], [x + 3, -8], [x - 3, -8]], '#e0a13a', { rand: 2.2, schatten: .3 });
      return S(b, [[x - 8, -7], [x + 4, -10], [x + 20, -3], [x + 18, 1], [x - 10, 1]], '#d18f2b', { rand: 2.2, schatten: .3 });
    };
    const t = baue('huhn', [
      ...boden(62), { name: 'beinF', gelenk: [14, -38], z: -3, bogen: lauf(661, 14) }, { name: 'beinN', gelenk: [-6, -38], z: -2, bogen: lauf(662, -6) },
      { name: 'rumpf', gelenk: [0, -44], z: 1, bogen: rumpf }, { name: 'schwanz', an: 'rumpf', gelenk: [-48, -80], z: -1, bogen: schw }, { name: 'hals', an: 'rumpf', gelenk: [48, -76], z: 1, bogen: hals },
      { name: 'kopf', an: 'hals', gelenk: [60, -138], z: 1, bogen: kopf }, ...augen, { name: 'kamm', an: 'kopf', gelenk: [60, -162], z: -1, bogen: kamm }, { name: 'lappen', an: 'kopf', gelenk: [78, -138], z: 4, bogen: lappen },
      { name: 'fluegel', an: 'rumpf', gelenk: [26, -84], z: 3, bogen: fl }
    ], { faktor: 1.04, hoch: 184, gang: { beine: { beinF: 0, beinN: 1 }, hals: 'hals', nick: 8, tempo: 88, schritt: 62, weite: 27, hub: 9, wipp: 3, dreh: 1.5 } });
    const k = t.teil;
    eibogen = eibogen || S(B(670), [[-15, -14], [-10, -32], [0, -39], [10, -32], [15, -14], [9, -2], [0, 0], [-9, -2]], '#f4dfc2', { rand: 2.6, schatten: .8 });
    const meine = [0, 1, 2].map(() => Buehne.bild('ei' + eier++, eibogen, 900));
    t.eier = 0;
    t.raeumAuf = () => { t.eier = 0; meine.forEach(x => gsap.set(x, { opacity: 0 })); };
    t.regungen = () => blinzeln(t, tl => tl.to(k.schwanz, { rotation: 8, duration: .14, repeat: 3, yoyo: true, ease: 'sine.inOut' }));
    const picken = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 18, duration: .35 }).to(k.hals, { rotation: 70, duration: .3 }, '<').to(k.hals, { rotation: 84, duration: .11, repeat: 5, yoyo: true }).to([k.rumpf, k.hals], { rotation: 0, duration: .4 }, '+=.15').to(k.kopf, { rotation: -14, duration: .2 }, '<.2').to(k.kopf, { rotation: 0, duration: .25 }, '+=.3');
    const scharren = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 9, duration: .3 }).to(k.beinN, { rotation: 38, duration: .16, repeat: 5, yoyo: true }, '<').to(k.hals, { rotation: 22, duration: .3 }, '<').to([k.rumpf, k.hals], { rotation: 0, duration: .3 }).add(picken(), '+=.1');
    const laufen = () => { const p = t.platz, x = t.ort.x > p.x ? p.x - zuf(25, 80) : p.x + zuf(25, 80); return t.gehe(x, p.y + zuf(-10, 10)); };
    /* Legen: setzt sich, plustert, steht auf, und da liegt ein Ei. */
    const legen = () => {
      const ei = meine[t.eier], tl = gsap.timeline(SANFT), p = t.platz, x0 = t.ort.x;
      tl.to(k.rumpf, { y: '+=34', duration: .8 }).to([k.beinN, k.beinF], { scaleY: .25, duration: .8 }, '<').to(k.hals, { rotation: -10, duration: .6 }, '<')
        .to(k.rumpf, { scaleX: 1.06, scaleY: .95, duration: .5, repeat: 3, yoyo: true }, '+=.5').to(k.fluegel, { rotation: -9, duration: .18, repeat: 5, yoyo: true }, '<.3')
        .add(() => { t.eier++; ei.style.zIndex = Math.round(t.ort.y) - 1; gsap.set(ei, { x: t.ort.x - t.ort.blick * 12 * t.mass, y: t.ort.y - 2, scale: t.mass * 1.05, rotation: 8, opacity: 1 }); })
        .to(k.rumpf, { y: t.neutral.rumpf.y, duration: .6 }, '+=.2').to([k.beinN, k.beinF], { scaleY: 1, duration: .6 }, '<').to(k.hals, { rotation: 0, duration: .5 }, '<');
      /* ein paar Schritte weiter, dann umdrehen und das Ei anschauen */
      const x = x0 > p.x ? x0 - 92 : x0 + 92;
      return tl.add(t.gehe(x, p.y + 6), '+=.2').add(t.wende(x > x0 ? -1 : 1, .25)).to(k.hals, { rotation: 34, duration: .5 }).to(k.kopf, { rotation: 14, duration: .3 }, '<').to([k.hals, k.kopf], { rotation: 0, duration: .5 }, '+=1.2');
    };
    t.taten = { picken, scharren, laufen, legen };
    Object.defineProperty(t, 'repertoire', { get: () => [[4, picken], [2, scharren], [2, laufen], [t.eier < meine.length ? .8 : 0, legen]] });
    const seite = nr ? 'rechts' : 'links', R = { tempo: 130, schritt: 70 };
    t.kommt = () => {
      const p = t.platz, x = t.rand(seite) + (nr ? -90 : 90), m = x + (p.x - x) * .6; Object.assign(t.ort, { x, y: p.y + 12, blick: nr ? -1 : 1 }); t.stelle();
      return gsap.timeline().add(t.pfad([[m, p.y + 8]], R)).add(picken()).add(t.pfad([[p.x, p.y]], Object.assign({ von: [m, p.y + 8] }, R)));
    };
    t.geht = () => gsap.timeline().add(t.ruhig(.3)).add(t.gehe(t.rand(seite), t.platz.y + 12, R));
    /* Flucht: rennt flatternd los und hebt immer wieder ein Stück ab */
    t.flieht = () => {
      const x = t.ort.x, z = t.rand(seite) + (nr ? 40 : -40), f = { f: 0 };
      return gsap.timeline().add(t.ruhig(.15)).add(t.wende(nr ? 1 : -1, .12), .05).to(k.fluegel, { rotation: 58, scaleX: 1.3, duration: .07, repeat: 27, yoyo: true, ease: 'sine.inOut' }, .2)
        .to([k.beinN, k.beinF], { rotation: i => i ? 34 : -34, duration: .09, repeat: 21, yoyo: true, ease: 'sine.inOut' }, .2)
        .to(f, { f: 1, duration: Math.max(1.1, Math.abs(z - x) / 420), ease: 'power1.in', onUpdate() { t.ort.x = x + (z - x) * f.f; t.ort.h = Math.abs(Math.sin(f.f * Math.PI * 2.5)) * 34; t.stelle(); } }, .2);
    };
    return t;
  } };
})();
