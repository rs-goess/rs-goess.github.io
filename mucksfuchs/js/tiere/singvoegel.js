/* Amsel, Rotkehlchen, Blaumeise, Buntspecht und Rauchschwalbe. Die vier ersten teilen sich ein Gerüst. */
(function () {
  'use strict';
  const { P, B, S, auge, boden, baue, blinzeln, zuf, RUHIG, SANFT } = Figur;
  const strich = (d, f, b) => `<path d="${d}" stroke="${f}" stroke-width="${b || 3}" fill="none" stroke-linecap="round"/>`;

  /* a: Farben und Muster. Nullpunkt ist der Fuß, Blick nach rechts, rund 115 Einheiten hoch. */
  function vogel(art, n, a) {
    const rumpf = B(n), kopf = B(n + 1), fl = B(n + 2), sch = B(n + 3), schn = B(n + 4), fuss = B(n + 5), sw = B(n + 6), l = a.schwanz || 46;
    S(rumpf, [[-40, -46], [-26, -74], [8, -82], [38, -70], [44, -44], [28, -22], [-4, -16], [-30, -26]], a.f, { rand: 3, schatten: 1, innen: a.bauch || '' });
    S(sch, [[-28, -54], [-34 - l * .5, -58], [-36 - l, -54], [-38 - l, -42], [-34 - l * .4, -40], [-26, -38]], a.s || a.d, { rand: 2.6, schatten: .6 });
    S(kopf, [[8, -78], [8, -100], [26, -114], [48, -108], [56, -90], [46, -72], [26, -66]], a.k || a.f, { rand: 3, schatten: .8, innen: a.gesicht || '' });
    const augen = auge(kopf, 38, -93, 6.2, { iris: a.auge, weiss: '#1b1718', lid: a.k || a.f, strich: a.d, pupille: .74 });
    const q = a.schnabel || 16; S(schn, [[50, -96], [54 + q, -87], [50, -81]], a.sf || '#4a4038', { rand: 2, schatten: .3 });
    S(fl, [[20, -66], [-4, -70], [-34, -54], [-56, -38], [-28, -32], [4, -36], [18, -48]], a.d, { rand: 2.8, schatten: .8, innen: a.fluegel || '' });
    S(sw, [[16, -60], [0, -100], [-30, -132], [-58, -140], [-52, -122], [-62, -112], [-48, -100], [-50, -84], [-30, -70], [-10, -52]], a.d, { rand: 2.8, schatten: .8 });
    [-6, 8].forEach(x => fuss.roh(strich(`M${x} -20V-1M${x - 5} 0h14`, P.RAND, 6.5) + strich(`M${x} -20V-1M${x - 5} 0h14`, a.b || '#6b5548', 3.2), [x - 12, -24, x + 16, 5]));
    const t = baue(art, [
      ...boden(42), { name: 'fuss', gelenk: [0, -18], z: -2, bogen: fuss }, { name: 'rumpf', gelenk: [0, -30], z: 1, bogen: rumpf }, { name: 'schwanz', an: 'rumpf', gelenk: [-30, -46], z: -1, bogen: sch },
      { name: 'kopf', an: 'rumpf', gelenk: [24, -76], z: 2, bogen: kopf }, ...augen, { name: 'schnabel', an: 'kopf', gelenk: [52, -89], z: -1, bogen: schn },
      { name: 'fluegel', an: 'rumpf', gelenk: [14, -58], z: 3, bogen: fl }, { name: 'schwinge', an: 'rumpf', gelenk: [8, -56], z: 4, bogen: sw, grund: { opacity: 0 } }, ...(a.teile || [])
    ], { faktor: a.faktor || 1.35, hoch: 118 }), k = t.teil;
    if (a.ast) t.teil.schlag.style.display = t.teil.boden.style.display = 'none';
    t.regungen = () => blinzeln(t, tl => tl.to(k.schwanz, { rotation: -14, duration: .1, repeat: 1, yoyo: true }));
    /* Flug von hier nach dort, mit Bogen nach oben */
    t.fliegeNach = (x, y, bogen, d) => {
      const f = { f: 0 }; let v;
      const tl = gsap.timeline().to(f, { f: 1, duration: d, ease: 'sine.inOut', onUpdate() {
        if (!v) v = { x: t.ort.x, y: t.ort.y, h: t.ort.h }; const q = f.f;
        t.ort.x = v.x + (x - v.x) * q; t.ort.y = v.y + (y - v.y) * q; t.ort.h = v.h * (1 - q) + Math.sin(q * Math.PI) * bogen; t.stelle();
      } }, 0);
      return tl.set(k.schwinge, { opacity: 1 }, 0).set([k.fluegel, k.fuss], { opacity: 0 }, 0).fromTo(k.schwinge, { scaleY: 1 }, { scaleY: -.7, duration: .085, repeat: Math.max(1, Math.round(d / .085)) | 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0)
        .set(k.schwinge, { opacity: 0 }, d).set([k.fluegel, k.fuss], { opacity: 1 }, d);
    };
    t.huepft = (x, y) => {
      const n = Math.max(1, Math.round(Math.abs(x - t.ort.x) / 16)), x0 = t.ort.x, y0 = t.ort.y, tl = gsap.timeline().add(t.wende(x > x0 ? 1 : -1, .1));
      for (let i = 1; i <= n; i++) tl.add(t.springt(x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, 9, .17), '+=.07');
      return tl;
    };
    const picken = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 34, duration: .16 }).to(k.rumpf, { rotation: 48, duration: .09, repeat: 3, yoyo: true }).to(k.rumpf, { rotation: 0, duration: .2 }, '+=.1').to(k.kopf, { rotation: 13, duration: .12 }, '+=.3').to(k.kopf, { rotation: 0, duration: .12 }, '+=.6');
    const singen = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -24, duration: .3 }).to(k.schnabel, { scaleY: 1.5, duration: .1, repeat: 11, yoyo: true }).to(k.kopf, { rotation: 0, duration: .3 });
    t.taten = { picken, singen };
    t.fliegt = () => +gsap.getProperty(k.schwinge, 'opacity') > .5;
    t.von = a.von || 'rechts';
    const hin = t.hin; t.hin = () => { if (a.ast) { t.gr = a.ast[0]; t.z = a.ast[1]; } hin(); };
    t.kommt = () => {
      const p = t.platz, x = t.von === 'links' ? Buehne.links() - 60 : Buehne.rechts() + 60; Object.assign(t.ort, { x, h: Math.max(60, p.y - 330), blick: x < p.x ? 1 : -1 }); t.stelle();
      return gsap.timeline().add(t.fliegeNach(p.x, p.y, 40, 3)).add(t.wende(p.blick || 1, .2), '+=.2');
    };
    const ab = d => {
      const x = t.von === 'links' ? Buehne.links() - 90 : Buehne.rechts() + 90, f = { f: 0 }, h0 = t.ort.h;
      return gsap.timeline().add(t.ruhig(.1)).add(t.wende(x > t.ort.x ? 1 : -1, .1), 0).add(t.fliegeNach(x, t.ort.y, 0, d), .12).to(f, { f: 1, duration: d, ease: 'sine.out', onUpdate() { t.ort.h = h0 + 330 * f.f; t.stelle(); } }, .12);
    };
    t.geht = () => ab(3); t.flieht = () => ab(1.5);
    return t;
  }

  /* ---------------- Amsel: zieht einen Wurm aus dem Rasen ---------------- */
  Tiere.amsel = { name: 'Amsel', neu() {
    const wurm = B(719); S(wurm, [[62, -4], [66, -26], [62, -50], [68, -72], [73, -71], [68, -50], [72, -26], [68, -4]], '#c9817a', { rand: 2, schatten: .3 });
    const t = vogel('amsel', 701, { f: '#2c2a2e', d: '#1f1d22', sf: '#f0991c', auge: '#f0b429', schwanz: 62, schnabel: 20, faktor: 1.6, fluegel: strich('M-30 -44q18 6 38 -2', '#4a474f', 3), teile: [{ name: 'wurm', gelenk: [68, 0], z: 5, bogen: wurm, grund: { scaleY: 0, opacity: 0 } }] }), k = t.teil;
    const wurmzug = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 44, duration: .25 }).set(k.wurm, { opacity: 1, scaleY: .25 }).to(k.rumpf, { rotation: 24, duration: .5, ease: 'power1.in' }).to(k.wurm, { scaleY: .62, duration: .5, ease: 'power1.in' }, '<')
      .to(k.rumpf, { rotation: 30, duration: .12, repeat: 3, yoyo: true }).to(k.rumpf, { rotation: -6, duration: .16, ease: 'back.out(2)' }).to(k.wurm, { scaleY: 1, y: '-=16', duration: .16 }, '<').to(k.wurm, { scaleY: 0, y: '-=60', duration: .3 }, '+=.4').set(k.wurm, { opacity: 0, y: t.neutral.wurm.y }).to(k.rumpf, { rotation: 0, duration: .3 });
    const huepfen = () => { const p = t.platz; return t.huepft(t.ort.x > p.x ? p.x - zuf(20, 70) : p.x + zuf(10, 50), p.y + zuf(-3, 4)); };
    Object.assign(t.taten, { wurmzug, huepfen }); t.repertoire = [[3, wurmzug], [3, huepfen], [1, t.taten.singen]];
    return t;
  } };

  /* ---------------- Rotkehlchen: rund, knickst ---------------- */
  Tiere.rotkehlchen = { name: 'Rotkehlchen', neu() {
    const t = vogel('rotkehlchen', 721, { f: '#8d7353', d: '#6f593f', schwanz: 34, schnabel: 12, faktor: 1.45,
      bauch: '<path d="M-40 -14L-20 -34L10 -40L50 -36V0H-40Z" fill="#eee3cd"/><path d="M8 -90L60 -90L56 -40Q26 -34 14 -48Z" fill="#dd6527"/>', gesicht: '<path d="M30 -118L70 -110V-60H14L12 -74Q26 -78 28 -96Z" fill="#dd6527"/>' }), k = t.teil;
    const knicksen = () => gsap.timeline(SANFT).to(k.rumpf, { y: '+=9', rotation: 8, duration: .12, repeat: 3, yoyo: true }).to(k.schwanz, { rotation: 22, duration: .12, repeat: 3, yoyo: true }, 0).to({}, { duration: .6 });
    const huepfen = () => { const p = t.platz; return t.huepft(t.ort.x > p.x ? p.x - zuf(15, 40) : p.x + zuf(15, 45), p.y + zuf(-5, 5)); };
    Object.assign(t.taten, { knicksen, huepfen }); t.repertoire = [[3, knicksen], [3, huepfen], [2, t.taten.picken], [1, t.taten.singen]];
    return t;
  } };

  /* ---------------- Blaumeise: turnt durch die Baumkrone ---------------- */
  Tiere.blaumeise = { name: 'Blaumeise', neu(e) {
    const t = vogel('blaumeise', 741, {
      f: '#f2cc3d', d: '#4b83b6', s: '#3d6f9f', k: '#fbf8ee', schwanz: 36, schnabel: 10, faktor: 1.25, b: '#5b6a78', ast: [.36, e.baum ? 870 : 790], von: e.baum ? 'rechts' : 'links',
      bauch: '<path d="M-46 -90H20L-10 -58L-46 -46Z" fill="#7d9c55"/>', fluegel: strich('M-26 -50q16 8 34 2', '#f6f3e8', 4),
      gesicht: '<path d="M0 -120H70V-100Q36 -108 4 -98Z" fill="#3f7fba"/>' + strich('M10 -91Q34 -97 56 -90', '#22395a', 5) + '<path d="M34 -76Q44 -80 58 -78V-60H30Z" fill="#22395a"/>'
    }), k = t.teil, PLATZ = [[640, 560], [606, 622], [676, 606], [622, 704], [664, 702]].map(p => e.baum ? [e.baum[0] + (p[0] - 640) * e.baum[2], e.baum[1] + (p[1] - 560) * e.baum[2]] : p);
    const turnen = () => { const z = PLATZ.filter(p => Math.abs(p[0] - t.ort.x) > 8), p = z[Math.floor(Math.random() * z.length)]; return gsap.timeline().add(t.wende(p[0] > t.ort.x ? 1 : -1, .08)).add(t.fliegeNach(p[0], p[1], 22, .5)); };
    const kopfunter = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 96, duration: .3 }).to(k.kopf, { rotation: -24, duration: .12, repeat: 7, yoyo: true }).to(k.rumpf, { rotation: 0, duration: .3 }, '+=.2').to(k.kopf, { rotation: 0, duration: .2 }, '<');
    Object.assign(t.taten, { turnen, kopfunter }); t.repertoire = [[4, turnen], [2, kopfunter], [1, t.taten.singen], [1, t.taten.picken]];
    return t;
  } };

  /* ---------------- Buntspecht: klopft am Stamm des rechten Baums ---------------- */
  Tiere.buntspecht = { name: 'Buntspecht', neu() {
    const t = vogel('buntspecht', 761, {
      f: '#f2ead8', d: '#26242a', k: '#26242a', schwanz: 44, schnabel: 26, faktor: 1.35, ast: [.36, 852],
      bauch: '<path d="M-50 -50L-26 -46L-16 -10H-50Z" fill="#cf3a2b"/><path d="M-50 -92H50V-72Q0 -66 -50 -52Z" fill="#26242a"/>',
      gesicht: '<path d="M26 -100Q50 -102 64 -92V-74Q44 -70 28 -80Z" fill="#f6efdf"/><path d="M0 -112Q8 -104 20 -104L14 -84H0Z" fill="#cf3a2b"/>',
      fluegel: '<ellipse cx="4" cy="-58" rx="13" ry="6" fill="#f6efdf"/>' + strich('M-40 -40h6M-28 -38h6M-16 -38h6', '#f6efdf', 4)
    }), k = t.teil, STEIL = -74, K = 68;
    t.neutral.rumpf.rotation = STEIL; t.neutral.kopf.rotation = K;                           /* sitzt senkrecht am Stamm */
    const klopfen = () => { const tl = gsap.timeline(SANFT); for (let i = 0; i < 3; i++) tl.to(k.kopf, { rotation: K - 22, duration: .12 }, i ? '+=.5' : 0).to(k.kopf, { rotation: K + 8, duration: .045, repeat: 11, yoyo: true, ease: 'none' }).to(k.kopf, { rotation: K, duration: .15 }); return tl; };
    const klettern = () => { const y0 = t.ort.y, y = y0 < 780 ? zuf(792, 822) : zuf(750, 770), tl = gsap.timeline(); for (let i = 1; i <= 4; i++) tl.to(t.ort, { y: y0 + (y - y0) * i / 4, duration: .12, onUpdate: t.stelle }, '+=.14'); return tl; };
    const horchen = () => gsap.timeline(SANFT).to(k.kopf, { rotation: K - 40, duration: .25 }).to(k.kopf, { rotation: K + 12, duration: .25 }, '+=.8').to(k.kopf, { rotation: K, duration: .2 }, '+=.6');
    t.taten = { klopfen, klettern, horchen }; t.repertoire = [[4, klopfen], [3, klettern], [2, horchen]];
    const kommt = t.kommt; t.kommt = () => { const tl = kommt(); gsap.set([k.rumpf, k.kopf], { rotation: 0 }); return tl.to(k.rumpf, { rotation: STEIL, duration: .25 }, 2.8).to(k.kopf, { rotation: K, duration: .25 }, 2.8); };
    const gerade = f => () => gsap.timeline().add(f(), 0).to([k.rumpf, k.kopf], { rotation: 0, duration: .15 }, .12);
    t.geht = gerade(t.geht); t.flieht = gerade(t.flieht);
    return t;
  } };

  /* ---------------- Rauchschwalbe: jagt in Schleifen über den Hof ---------------- */
  Tiere.schwalbe = { name: 'Rauchschwalbe', neu(e) {
    const F = '#26365a', H = '#f3e9d6', rumpf = B(781), fr = B(782), fl = B(783), sch = B(784);
    S(rumpf, [[0, -40], [10, -28], [11, -4], [6, 26], [0, 32], [-6, 26], [-11, -4], [-10, -28]], F, { rand: 2.8, schatten: .9, innen: '<path d="M-14 -50H14V-29Q0 -23 -14 -29Z" fill="#b5482c"/>' + strich('M-3 -14q6 14 2 34', '#4b649a', 4) });
    const ff = [[4, -20], [34, -38], [72, -30], [104, 2], [114, 26], [84, 8], [48, 0], [8, 8]];
    S(fr, ff, F, { rand: 2.8, schatten: .8, innen: strich('M14 -12Q54 -24 90 2', '#4b649a', 5) }); S(fl, ff.map(p => [-p[0], p[1]]).reverse(), F, { rand: 2.8, schatten: .8, innen: strich('M-14 -12Q-54 -24 -90 2', '#4b649a', 5) });
    S(sch, [[-6, 18], [-16, 48], [-30, 92], [-12, 62], [0, 40], [12, 62], [30, 92], [16, 48], [6, 18]], F, { rand: 2.6, schatten: .7, innen: `<circle cx="-12" cy="50" r="3" fill="${H}"/><circle cx="12" cy="50" r="3" fill="${H}"/>` });
    const t = baue('schwalbe', [{ name: 'kurs', gelenk: [0, 0] }, { name: 'schwanz', an: 'kurs', gelenk: [0, 22], z: -2, bogen: sch }, { name: 'fluegelL', an: 'kurs', gelenk: [-5, -10], z: -1, bogen: fl }, { name: 'fluegelR', an: 'kurs', gelenk: [5, -10], z: -1, bogen: fr }, { name: 'rumpf', an: 'kurs', gelenk: [0, 0], bogen: rumpf }], { faktor: .38, z: 728, hoch: 120 });
    const k = t.teil, W0 = Math.PI * (e.nr ? 1.5 : .5), ort = w => e.nr ? [900 + Math.sin(w) * 640, 400 - Math.sin(w * 2) * 130] : [1010 + Math.sin(w) * 560, 470 + Math.sin(w * 2) * 120]; let w = W0;
    const setz = v => { const [x, y] = ort(v), [x2, y2] = ort(v + .01); t.ort.x = x; t.ort.y = y; t.stelle(); gsap.set(k.kurs, { rotation: Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 90 }); };
    const schlag = n => gsap.timeline().to([k.fluegelL, k.fluegelR], { scaleX: .55, duration: .1, repeat: n | 1, yoyo: true, ease: 'sine.inOut' });
    t.hin = () => { t.sofortRuhig(); w = W0; setz(w); };
    t.kreist = true; t.schildOrt = () => [t.ort.x, t.ort.y - 46];
    const runde = () => { const p = { w }, tl = gsap.timeline().to(p, { w: w + Math.PI * 2, duration: 13, ease: 'none', onUpdate() { w = p.w; setz(w); } }, 0); for (let i = 0; i < 5; i++) tl.add(schlag(7), i * 2.6 + .3); return tl; };
    t.taten = { runde };
    t.starte = () => { const weiter = () => { t.akt = runde().eventCallback('onComplete', weiter); if (RUHIG) t.akt.timeScale(.5); }; weiter(); };
    const strecke = (a, b, d, ease) => {
      const p = { f: 0 }; gsap.set(k.kurs, { rotation: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90 });
      return gsap.timeline().to(p, { f: 1, duration: d, ease, onUpdate() { t.ort.x = a[0] + (b[0] - a[0]) * p.f; t.ort.y = a[1] + (b[1] - a[1]) * p.f; t.stelle(); } }, 0).add(schlag(Math.round(d / .1)), 0);
    };
    t.kommt = () => strecke([e.nr ? Buehne.links() - 60 : Buehne.rechts() + 60, 250], ort(W0), 1.8, 'sine.out');
    t.geht = () => strecke([t.ort.x, t.ort.y], [Buehne.rechts() + 80, 160], 2.4, 'sine.in');
    t.flieht = () => strecke([t.ort.x, t.ort.y], [Buehne.rechts() + 80, 120], 1.1, 'sine.in');
    return t;
  } };
})();
