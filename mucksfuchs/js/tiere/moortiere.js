/* Tiere der Moornacht: Moorfrosch, Fledermaus, Dachs, Reh, Glühwürmchen, Nachtfalter, Luchs und das Irrlicht.
   Alle mit Blick nach rechts gezeichnet, Nullpunkt an den Füßen. Nachtfarben macht js/leuchten.js. */
(function () {
  'use strict';
  const { B, S, schieb, bein, auge, boden, baue, blinzeln, zuckt, zuf, RUHIG, SANFT } = Figur;
  const strich = (d, f, b) => `<path d="${d}" stroke="${f}" stroke-width="${b || 3}" fill="none" stroke-linecap="round"/>`;
  const lauf = (d, tun, ease) => { const p = { f: 0 }; return gsap.timeline().to(p, { f: 1, duration: d, ease: ease || 'none', onUpdate: () => tun(p.f) }); };
  const seite = t => t.ort.x > 960 ? 'rechts' : 'links';

  /* ---------------- Moorfrosch: die Männchen werden im Frühjahr blau ---------------- */
  Tiere.moorfrosch = { name: 'Moorfrosch', neu(e) {
    const F = e.nr ? '#b07a42' : '#3d8bff', D = e.nr ? '#7d5228' : '#1a55c8', H = '#f0e4c4', n = 500 + e.nr * 20;
    const leib = B(n), sack = B(n + 1), hin = B(n + 2), hinF = B(n + 3), vor = B(n + 4), kopf = B(n + 5);
    S(leib, [[-62, -22], [-50, -56], [-12, -82], [34, -84], [56, -60], [52, -30], [10, -12], [-40, -10]], F, { schatten: 1.1, innen: `<path d="M-70 -18Q0 -34 60 -40V0H-70Z" fill="${H}"/>` + strich('M-40 -52Q-8 -74 30 -72', D, 5) });
    S(kopf, [[16, -74], [30, -104], [50, -114], [64, -104], [92, -86], [98, -72], [84, -58], [44, -52], [20, -56]], F, { schatten: .9, innen: `<path d="M10 -50Q60 -66 104 -70V-40H10Z" fill="${H}"/><path d="M34 -74Q50 -88 62 -78L58 -66L36 -64Z" fill="${D}"/>` });
    kopf.roh(strich('M96 -73Q74 -64 46 -64', D, 3));
    const augen = auge(kopf, 52, -101, 12, { iris: '#f0b93a', lid: F, strich: D, pupille: .6 });
    S(sack, [[46, -62], [70, -66], [90, -62], [92, -44], [70, -32], [48, -42]], '#f6ead0', { schatten: .5 });
    const sf = [[-70, -24], [-66, -58], [-36, -66], [-8, -42], [-22, -16], [6, -8], [22, 0], [-22, 2], [-60, 0]];
    S(hin, sf, F, { schatten: .8, innen: strich('M-52 -46l16 22M-38 -52l14 22', D, 5) }); S(hinF, schieb(sf, 12, -3), D, {});
    S(vor, [[30, -42], [48, -42], [50, -16], [64, -4], [62, 1], [34, 1], [36, -14]], F, { schatten: .6 });
    const t = baue('moorfrosch' + e.nr, [
      ...boden(70), { name: 'hinF', gelenk: [-40, -30], z: -2, bogen: hinF }, { name: 'rumpf', gelenk: [-30, -20], z: 0, bogen: leib }, { name: 'kopf', an: 'rumpf', gelenk: [24, -64], z: 3, bogen: kopf }, ...augen,
      { name: 'sack', an: 'kopf', gelenk: [66, -60], z: -1, bogen: sack, grund: { scaleX: .3, scaleY: .25 } }, { name: 'vor', an: 'rumpf', gelenk: [40, -38], z: 2, bogen: vor }, { name: 'hin', gelenk: [-44, -30], z: 2, bogen: hin }
    ], { faktor: .98, hoch: 128 }), k = t.teil;
    t.regungen = () => blinzeln(t);
    const quakt = () => { const tl = gsap.timeline(SANFT); for (let i = 0; i < 3; i++) tl.to(k.sack, { scaleX: 1.5, scaleY: 1.6, duration: .28, ease: 'back.out(2)' }, i * 1.05).to(k.kopf, { rotation: -10, duration: .25 }, '<').to(k.sack, { scaleX: .3, scaleY: .25, duration: .3 }, i * 1.05 + .6).to(k.kopf, { rotation: 0, duration: .3 }, '<'); return tl; };
    const sprung = (x, y, h, d) => gsap.timeline().add(t.wende(x >= t.ort.x ? 1 : -1, .16)).to(k.rumpf, { rotation: 8, duration: .14 }).to([k.hin, k.hinF], { rotation: 46, duration: .18 }).to(k.rumpf, { rotation: -20, duration: .16 }, '<').add(t.springt(x, y, RUHIG ? 16 : h || 60, d || .52), '<').to([k.hin, k.hinF, k.rumpf], { rotation: 0, duration: .18 }, '>-.12');
    const huepft = () => { const p = t.platz; return sprung(t.ort.x > p.x ? p.x - zuf(20, 60) : p.x + zuf(20, 60), p.y + zuf(-8, 10)); };
    t.taten = { quakt, huepft }; t.repertoire = [[4, quakt], [2, huepft]];
    /* kommt aus dem Mooraug oder hinter der Bulte hervor */
    const vonX = () => t.platz.x + (e.von ? e.von[0] : e.nr ? -190 : 130), vonY = () => t.platz.y + (e.von ? e.von[1] : e.nr ? 44 : -70);
    t.kommt = () => { const p = t.platz, x = vonX(), y = vonY(); Object.assign(t.ort, { x, y, blick: p.blick }); t.stelle(); return gsap.timeline().fromTo(t.el, { opacity: 0 }, { opacity: 1, duration: .3 }).add(sprung((x + p.x) / 2, (y + p.y) / 2, 80), .1).add(t.springt(p.x, p.y, 66, .5), '+=.5').add(t.wende(p.blick, .2)).add(quakt(), '+=.4'); };
    const weg = h => gsap.timeline().add(t.ruhig(.14)).to([k.hin, k.hinF], { rotation: 50, duration: .15 }).add(t.springt(vonX(), vonY(), h, .55), '<').to(t.el, { opacity: 0, duration: .16 }, '>-.14');
    t.flieht = () => weg(110); t.geht = () => weg(70); return t;
  } };

  /* ---------------- Mopsfledermaus ---------------- */
  Tiere.fledermaus = { name: 'Fledermaus', neu(e) {
    const F = '#a5748a', D = '#75527f', n = 540 + e.nr * 20, leib = B(n), kopf = B(n + 1), fl = [B(n + 2), B(n + 3)];
    S(leib, [[-22, -8], [-18, -40], [0, -50], [18, -40], [22, -8], [8, 22], [-8, 22]], F, { schatten: .8, innen: strich('M-6 -20l0 12M6 -20l0 12M0 -4l0 10', D, 4) });
    S(kopf, [[-24, -56], [-20, -78], [0, -86], [20, -78], [24, -56], [0, -42]], F, { schatten: .7 });
    [-1, 1].forEach(v => S(kopf, [[v * 6, -78], [v * 20, -112], [v * 32, -104], [v * 26, -70]], D, { schatten: .5, innen: strich(`M${v * 16} -80L${v * 23} -100`, '#e0a3a0', 6) }));
    kopf.roh('<ellipse cx="0" cy="-56" rx="7" ry="5" fill="#2a1a2c"/>' + strich('M-7 -48Q0 -43 7 -48', '#2a1a2c', 2.4) + '<path d="M-4 -47l2 5l2 -5M1 -47l2 5l2 -5" fill="#fff"/>');
    const a1 = auge(kopf, -11, -67, 7, { lid: F, name: 'L', iris: '#f2c14a', pupille: .7 }), a2 = auge(kopf, 11, -67, 7, { lid: F, name: 'R', iris: '#f2c14a', pupille: .7 });
    const w = v => [[v * 12, -38], [v * 50, -84], [v * 92, -74], [v * 168, -34], [v * 146, -22], [v * 136, 2], [v * 112, -8], [v * 98, 20], [v * 70, -2], [v * 46, 22], [v * 14, 4]];
    [-1, 1].forEach((v, i) => fl[i].form('M' + w(v).map(p => p.join(' ')).join('L') + 'Z', D, { schatten: .8, innen: strich(`M${v * 50} -84L${v * 136} 2M${v * 50} -84L${v * 98} 20M${v * 50} -84L${v * 46} 22`, '#b58abf', 3.4) }));
    const t = baue('fledermaus' + e.nr, [
      { name: 'rumpf', gelenk: [0, -20], z: 1, bogen: leib }, { name: 'flL', an: 'rumpf', gelenk: [-12, -26], z: -1, bogen: fl[0] }, { name: 'flR', an: 'rumpf', gelenk: [12, -26], z: -1, bogen: fl[1] }, { name: 'kopf', an: 'rumpf', gelenk: [0, -48], z: 2, bogen: kopf }, ...a1, ...a2
    ], { faktor: e.nr ? .5 : .7, z: 890, hoch: 120 }), k = t.teil; t.fliegt = () => true;
    const st = { x: 900, y: 400, w: 0 }, setz = () => { t.ort.x = st.x; t.ort.y = st.y; t.stelle(); gsap.set(k.rumpf, { rotation: st.w }); };
    const schlag = () => gsap.timeline({ repeat: -1 }).to([k.flL, k.flR], { scaleY: -.35, rotation: i => i ? -18 : 18, duration: RUHIG ? .5 : .17, repeat: 1, yoyo: true, ease: 'sine.inOut' });
    t.regungen = () => gsap.timeline().add(blinzeln(t), 0).add(schlag(), 0);
    /* Kurven in der Luft: Punkt für Punkt, dabei in die Kurve legen */
    const flug = (x, y, d, ease) => { let a; return lauf(d, f => { a = a || { x: st.x, y: st.y, r: zuf(40, 110) * (Math.random() < .5 ? 1 : -1) }; const s = Math.sin(f * Math.PI); st.x = a.x + (x - a.x) * f + s * a.r * .4; st.y = a.y + (y - a.y) * f + Math.sin(f * 6.283) * a.r * .5; st.w = Math.sign(x - a.x) * 16 * s; setz(); }, ease || 'sine.inOut'); };
    const jagt = () => gsap.timeline().add(flug(zuf(260, 1640), zuf(200, 560), zuf(2.2, 3.2))).add(flug(zuf(260, 1640), zuf(220, 620), zuf(2.2, 3.2)));
    const rolle = () => gsap.timeline().add(flug(zuf(500, 1400), zuf(280, 480), 2.2)).to(st, { w: 360, duration: RUHIG ? .01 : .8, ease: 'sine.inOut', onUpdate: setz }).set(st, { w: 0 });
    t.hin = () => { t.sofortRuhig(); t.ort.blick = 1; }; t.repertoire = [[4, jagt], [1, rolle]]; t.taten = { jagt, rolle };
    t.kommt = () => { Object.assign(st, { x: t.rand(e.nr ? 'links' : 'rechts'), y: 200, w: 0 }); setz(); return gsap.timeline().add(flug(zuf(800, 1200), 360, 3)).add(jagt()); };
    const ab = d => gsap.timeline().add(flug(t.rand(seite(t)), zuf(40, 160), d, 'power1.in')); t.geht = () => ab(2.8); t.flieht = () => ab(1.1); return t;
  } };

  /* Vierbeiner: Wandern, Sichern, Schnüffeln, Flucht */
  function laufe(t, o) {
    const k = t.teil, links = o.von === 'links';
    const sichert = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -12, duration: .4 }).to(k.kopf, { rotation: 6, duration: .6 }, '+=1').to(k.kopf, { rotation: 0, duration: .5 }, '+=.7');
    const riecht = () => { const tl = gsap.timeline(SANFT).to(k.hals || k.kopf, { rotation: o.tief, duration: .9 }); if (k.hals) tl.to(k.kopf, { rotation: o.nicken || 0, duration: .8 }, '<'); return tl.to(k.kopf, { y: '+=4', duration: .13, repeat: 11, yoyo: true }).to(k.hals ? [k.hals, k.kopf] : k.kopf, { rotation: 0, duration: .8 }, '+=.4'); };
    const wandert = () => { const p = t.platz, x = t.ort.x > p.x ? p.x - zuf(40, 110) : p.x + zuf(40, 110); return t.gehe(x, p.y + zuf(-8, 10)); };
    t.kommt = () => { const p = t.platz, x = t.rand(o.von), m = x + (p.x - x) * .5; Object.assign(t.ort, { x, y: p.y + 14, blick: links ? 1 : -1 }); t.stelle(); return gsap.timeline().add(t.gehe(m, p.y + 8)).add(sichert()).add(t.pfad([[p.x, p.y]], { von: [m, p.y + 8] })).add(t.ruhig(.4)); };
    t.geht = () => gsap.timeline().add(t.ruhig(.4)).add(t.gehe(t.rand(o.von), t.platz.y + 14));
    t.flieht = () => gsap.timeline().add(t.ruhig(.18)).add(t.pfad([[t.rand(o.von) + (links ? -60 : 60), t.platz.y + 20]], o.flucht));
    t.regungen = () => blinzeln(t, tl => { if (k.ohr) zuckt(tl, k.ohr, 14); if (k.schwanz) tl.to(k.schwanz, { rotation: 8, duration: .4, repeat: 1, yoyo: true, ease: 'sine.inOut' }, '<'); });
    t.repertoire = [[2, sichert], [3, riecht], [2, wandert]]; t.taten = { sichert, riecht, wandert }; return t;
  }

  /* ---------------- Dachs ---------------- */
  Tiere.dachs = { name: 'Dachs', neu() {
    const F = '#9aa0a8', D = '#3a3a44', W = '#f6f0e0', leib = B(581), kopf = B(582), schw = B(583), ohr = B(584);
    S(leib, [[-112, -50], [-98, -104], [-40, -128], [30, -122], [78, -100], [88, -62], [60, -38], [-20, -30], [-90, -32]], F, { schatten: 1.2, innen: `<path d="M-120 -46Q-20 -62 96 -56V0H-120Z" fill="${D}"/>` + strich('M-80 -96l-12 8M-50 -108l-12 8M-20 -112l-12 8M10 -110l-12 8M36 -102l-12 8M-64 -82l-12 8M-30 -90l-12 8M4 -90l-12 8', '#6d727c', 4) });
    S(kopf, [[58, -78], [66, -110], [92, -118], [120, -106], [154, -78], [162, -66], [150, -56], [110, -50], [72, -54]], W, { schatten: 1, innen: `<path d="M64 -84Q98 -112 152 -72L150 -60Q110 -86 70 -62Z" fill="${D}"/>` });
    kopf.roh('<ellipse cx="158" cy="-68" rx="8" ry="7" fill="#1c1a22"/>' + strich('M150 -58q-14 6 -30 2', D, 3));
    const augen = auge(kopf, 112, -84, 7, { iris: '#f3cf8a', lid: D, strich: W, pupille: .68 });
    S(ohr, [[70, -104], [72, -124], [88, -128], [94, -112]], D, { schatten: .5, innen: strich('M76 -120q8 -5 14 2', W, 5) }); S(schw, [[-100, -84], [-126, -92], [-150, -74], [-132, -58], [-102, -62]], W, { schatten: .8 });
    const t = baue('dachs', [
      ...boden(125), { name: 'bHF', gelenk: [-58, -48], z: -3, bogen: bein(585, -58, -54, 17, 11, D) }, { name: 'bVF', gelenk: [62, -48], z: -3, bogen: bein(586, 62, -54, 16, 11, D) }, { name: 'bHN', gelenk: [-78, -48], z: -1, bogen: bein(587, -78, -54, 18, 12, D) }, { name: 'bVN', gelenk: [42, -48], z: -1, bogen: bein(588, 42, -54, 17, 12, D) },
      { name: 'rumpf', gelenk: [0, -70], z: 1, bogen: leib }, { name: 'schwanz', an: 'rumpf', gelenk: [-102, -74], z: -1, bogen: schw }, { name: 'kopf', an: 'rumpf', gelenk: [72, -84], z: 2, bogen: kopf }, ...augen, { name: 'ohr', an: 'kopf', gelenk: [82, -108], z: 3, bogen: ohr }
    ], { faktor: 1.08, hoch: 150, gang: { beine: { bVN: 0, bHF: 0, bVF: 1, bHN: 1 }, hals: 'kopf', tempo: 88, schritt: 74, weite: 22, hub: 7, wipp: 4, dreh: 1.6 } }), k = t.teil;
    laufe(t, { von: 'links', tief: 24, flucht: { tempo: 520, schritt: 150, weite: 34, hub: 12, wipp: 9, dreh: 4 } });
    /* gräbt nach Regenwürmern */
    const graebt = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 10, duration: .5 }).to(k.kopf, { rotation: 24, duration: .5 }, '<').to(k.bVN, { rotation: -34, duration: .14, repeat: 13, yoyo: true }).to(k.bVF, { rotation: -34, duration: .14, repeat: 12, yoyo: true }, '<.14').add(t.ruhig(.5)).to(k.kopf, { rotation: 8, duration: .12, repeat: 7, yoyo: true }).to(k.kopf, { rotation: 0, duration: .3 });
    t.repertoire.push([3, graebt]); t.taten.graebt = graebt; return t;
  } };

  /* ---------------- Rehbock ---------------- */
  Tiere.reh = { name: 'Reh', neu() {
    const F = '#c07c48', D = '#94582f', W = '#f7ecd6', leib = B(601), hals = B(602), kopf = B(603), ohr = B(604), ohrF = B(605), geh = B(606), so = { socke: [D, -70], fuss: 5 };
    S(leib, [[-96, -150], [-84, -186], [-30, -196], [40, -192], [78, -178], [84, -146], [50, -122], [-20, -118], [-76, -124]], F, { schatten: 1.2, innen: `<path d="M-110 -118Q-10 -146 90 -130V-90H-110Z" fill="#e2ac78"/><ellipse cx="-96" cy="-160" rx="17" ry="24" fill="${W}"/>` });
    S(hals, [[44, -186], [78, -236], [100, -270], [124, -262], [116, -220], [96, -172], [74, -144], [50, -152]], F, { schatten: 1, innen: `<path d="M104 -232L124 -226L116 -196L98 -190Z" fill="${W}"/>` });
    S(kopf, [[92, -262], [100, -292], [122, -300], [142, -284], [172, -256], [174, -246], [160, -238], [126, -242], [102, -246]], F, { schatten: .9, innen: `<path d="M146 -270L184 -262V-230H140Z" fill="${W}"/>` });
    kopf.roh('<ellipse cx="170" cy="-252" rx="7" ry="6" fill="#241a1e"/>'); const augen = auge(kopf, 128, -276, 9, { iris: '#2f2024', lid: F, strich: D, pupille: .6 });
    const of = [[100, -284], [74, -302], [60, -322], [72, -326], [98, -312], [112, -294]]; S(ohr, of, F, { schatten: .7, innen: strich('M100 -294L74 -314', '#f3cfae', 8) }); S(ohrF, schieb(of, 20, -4), D, {});
    geh.roh(strich('M112 -298Q104 -326 112 -356M109 -330L92 -344M124 -298Q126 -326 138 -350M127 -326L146 -334', '#f0d6a6', 7), [84, -364, 152, -292]);
    const t = baue('reh', [
      ...boden(115), { name: 'bHF', gelenk: [-56, -138], z: -3, bogen: bein(611, -56, -146, 18, 6, D, so) }, { name: 'bVF', gelenk: [62, -136], z: -3, bogen: bein(612, 62, -144, 14, 6, D, so) }, { name: 'bHN', gelenk: [-74, -138], z: -1, bogen: bein(613, -74, -146, 21, 7, F, so) }, { name: 'bVN', gelenk: [44, -136], z: -1, bogen: bein(614, 44, -144, 15, 7, F, so) },
      { name: 'rumpf', gelenk: [0, -155], z: 1, bogen: leib }, { name: 'hals', an: 'rumpf', gelenk: [66, -166], z: 1, bogen: hals }, { name: 'kopf', an: 'hals', gelenk: [110, -264], z: 2, bogen: kopf }, ...augen, { name: 'ohrF', an: 'kopf', gelenk: [122, -296], z: -1, bogen: ohrF }, { name: 'ohr', an: 'kopf', gelenk: [104, -292], z: 3, bogen: ohr }, { name: 'geweih', an: 'kopf', gelenk: [118, -296], z: -2, bogen: geh }
    ], { faktor: 1.02, hoch: 366, gang: { beine: { bVN: 0, bHF: 0, bVF: 1, bHN: 1 }, hals: 'hals', tempo: 120, schritt: 130, weite: 16, hub: 12, wipp: 4, nick: 4 } });
    return laufe(t, { von: 'rechts', tief: 84, nicken: -18, flucht: { tempo: 820, schritt: 330, weite: 34, hub: 22, wipp: 26, dreh: 7, ramp: .3 } });
  } };

  /* ---------------- Luchs ---------------- */
  Tiere.luchs = { name: 'Luchs', neu() {
    const F = '#d3a064', D = '#8c5f35', W = '#f8eeda', S2 = '#33262c', leib = B(621), kopf = B(622), ohr = B(623), ohrF = B(624), schw = B(625);
    const fl = [[-80, -150], [-52, -162], [-24, -156], [8, -164], [38, -156], [-66, -130], [-34, -134], [-4, -136], [28, -134], [58, -138]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5.500" fill="${S2}"/>`).join('');
    S(leib, [[-104, -116], [-92, -162], [-40, -174], [30, -170], [84, -168], [96, -128], [72, -98], [0, -96], [-76, -94]], F, { schatten: 1.2, innen: `<path d="M-110 -90Q0 -118 100 -104V-70H-110Z" fill="${W}"/>` + fl });
    S(kopf, [[70, -150], [66, -186], [88, -212], [122, -212], [146, -192], [160, -172], [150, -150], [120, -136], [90, -132], [72, -120]], F, { schatten: 1, innen: `<path d="M116 -168Q150 -176 164 -164V-120H80Q84 -146 116 -168Z" fill="${W}"/>` + strich('M84 -180q8 14 4 32M74 -164q6 10 4 24M100 -206l4 12M114 -208l0 12', S2, 4) });
    kopf.roh('<path d="M146 -178l14 2l-8 10z" fill="#b9564d"/>' + strich('M152 -166q-4 10 -20 8', S2, 3) + strich('M140 -160l34 -6M140 -156l34 4', '#fff4dc', 2));
    const augen = auge(kopf, 120, -182, 10, { iris: '#f2c53d', lid: F, strich: S2, pupille: .5 });
    const of = [[76, -196], [70, -232], [64, -262], [72, -262], [90, -236], [104, -208]];
    S(ohr, of, F, { schatten: .7, innen: `<path d="M58 -270H84L86 -236L66 -226Z" fill="${S2}"/>` + strich('M84 -206L78 -228', W, 7) }); S(ohrF, schieb(of, 32, 2), D, { innen: `<path d="M90 -270H118L118 -236L98 -226Z" fill="${S2}"/>` });
    S(schw, [[-92, -154], [-118, -152], [-136, -130], [-124, -114], [-98, -126]], F, { schatten: .8, innen: `<path d="M-150 -134L-120 -134V-100H-150Z" fill="${S2}"/>` });
    const t = baue('luchs', [
      ...boden(130), { name: 'bHF', gelenk: [-56, -108], z: -3, bogen: bein(631, -56, -116, 21, 12, D) }, { name: 'bVF', gelenk: [72, -108], z: -3, bogen: bein(632, 72, -116, 18, 12, D) }, { name: 'bHN', gelenk: [-78, -108], z: -1, bogen: bein(633, -78, -118, 25, 13, F) }, { name: 'bVN', gelenk: [52, -108], z: -1, bogen: bein(634, 52, -116, 19, 13, F) },
      { name: 'rumpf', gelenk: [0, -130], z: 1, bogen: leib }, { name: 'schwanz', an: 'rumpf', gelenk: [-98, -144], z: -1, bogen: schw }, { name: 'kopf', an: 'rumpf', gelenk: [82, -152], z: 2, bogen: kopf }, ...augen, { name: 'ohrF', an: 'kopf', gelenk: [120, -206], z: -1, bogen: ohrF }, { name: 'ohr', an: 'kopf', gelenk: [88, -204], z: 3, bogen: ohr }
    ], { faktor: 1.08, hoch: 276, gang: { beine: { bVN: 0, bHF: 0, bVF: 1, bHN: 1 }, hals: 'kopf', tempo: 84, schritt: 118, weite: 18, hub: 10, wipp: 3 } }), k = t.teil;
    laufe(t, { von: 'links', tief: 20, flucht: { tempo: 840, schritt: 300, weite: 36, hub: 18, wipp: 14, dreh: 6, ramp: .3 } });
    const gaehnt = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -22, duration: .8 }).to([k.ohr, k.ohrF], { rotation: -18, duration: .5 }, '<').to(k.lid, { scaleY: 1, duration: .3 }, '<.2').to({}, { duration: .8 }).to([k.kopf, k.ohr, k.ohrF], { rotation: 0, duration: .6 }).to(k.lid, { scaleY: 0, duration: .3 }, '<');
    t.repertoire.push([2, gaehnt]); t.taten.gaehnt = gaehnt; return t;
  } };

  /* ---------------- Glühwürmchen: sammeln sich zu Bildern ---------------- */
  Tiere.gluehwuermchen = { name: 'Glühwürmchen', neu() {
    const N = 26, runde = f => Array.from({ length: N }, (_, i) => f(i / N, i));
    const BILDER = {
      herz: runde(q => { const w = q * 6.283; return [16 * Math.sin(w) ** 3 * 8, -(13 * Math.cos(w) - 5 * Math.cos(2 * w) - 2 * Math.cos(3 * w) - Math.cos(4 * w)) * 8]; }),
      stern: runde(q => { const t = q * 10, k = Math.floor(t), p = n => { const w = -1.57 + n / 10 * 6.283, r = n % 2 ? 58 : 136; return [Math.cos(w) * r, Math.sin(w) * r]; }, a = p(k), b = p(k + 1); return [a[0] + (b[0] - a[0]) * (t - k), a[1] + (b[1] - a[1]) * (t - k)]; }),
      gesicht: runde((q, i) => { if (i < 17) { const w = i / 17 * 6.283; return [Math.cos(w) * 122, Math.sin(w) * 112]; } if (i < 19) return [i === 17 ? -42 : 42, -30]; const w = .5 + (i - 19) / 6 * 2.14; return [Math.cos(w) * 62, 8 + Math.sin(w) * 52]; }),
      fuchs: [[-110, -110], [-84, -62], [-46, -66], [0, -60], [46, -66], [84, -62], [110, -110], [116, -50], [108, 0], [80, 44], [46, 82], [0, 112], [-46, 82], [-80, 44], [-108, 0], [-116, -50], [-44, -6], [-40, 2], [44, -6], [40, 2], [0, 84], [-10, 94], [10, 94], [-98, -82], [98, -82], [0, 98]]
    };
    const punkt = B(1); punkt.fest = true; punkt.defs = '<radialGradient id="q"><stop offset="0" stop-color="#fffbd0"/><stop offset=".18" stop-color="#f4ff8a"/><stop offset=".4" stop-color="#c8f04a" stop-opacity=".42"/><stop offset="1" stop-color="#a8e03a" stop-opacity="0"/></radialGradient>'; punkt.roh('<circle r="30" fill="url(#q)"/>', [-30, -30, 30, 30]);
    const t = baue('gluehwuermchen', [{ name: 'rumpf', gelenk: [0, 0], z: 0 }, ...runde((_, i) => ({ name: 'g' + i, an: 'rumpf', gelenk: [0, 0], z: i, bogen: punkt }))], { faktor: 1, z: 1120, hoch: 170 }), k = t.teil, g = runde((_, i) => k['g' + i]); t.fliegt = () => true;
    const streu = d => gsap.timeline().to(g, { x: () => zuf(-330, 330), y: () => zuf(-150, 120), duration: d, ease: 'sine.inOut', stagger: { amount: .6, from: 'random' } });
    const bild = n => gsap.timeline().to(g, { x: i => BILDER[n][i][0], y: i => BILDER[n][i][1], duration: 2.2, ease: 'sine.inOut', stagger: { amount: .9, from: 'random' } });
    let zuletzt = 'gesicht'; const malen = () => { const l = Object.keys(BILDER).filter(x => x !== zuletzt), n = zuletzt = l[Math.floor(Math.random() * l.length)]; return gsap.timeline().add(bild(n)).to(k.rumpf, { scaleX: 1.08, scaleY: 1.08, duration: .6, repeat: 5, yoyo: true, ease: 'sine.inOut' }).add(streu(2.6), '+=.4'); };
    const zieht = () => { const x = t.ort.x > 960 ? zuf(560, 860) : zuf(1080, 1380); return gsap.timeline().to(t.ort, { x, y: zuf(560, 680), duration: 4, ease: 'sine.inOut', onUpdate: t.stelle }).add(streu(3.2), 0); };
    t.hin = () => { Object.assign(t.ort, { x: zuf(800, 1120), y: 610, blick: 1, mal: 1, h: 0 }); t.stelle(); gsap.set(k.rumpf, { scaleX: 1, scaleY: 1, opacity: 1 }); g.forEach((e, i) => gsap.set(e, { x: BILDER.herz[i][0], y: BILDER.herz[i][1], opacity: 1 })); };
    t.sofortRuhig = () => {}; t.ruhig = () => gsap.timeline();
    t.regungen = () => { const tl = gsap.timeline(); g.forEach((e, i) => tl.to(e, { opacity: .4, duration: .9 + (i % 5) * .2, repeat: -1, yoyo: true, ease: 'sine.inOut' }, (i * .37) % 2)); return tl; };
    t.repertoire = [[3, malen], [1, zieht]]; t.taten = { malen, zieht };
    t.kommt = () => { g.forEach(e => gsap.set(e, { x: zuf(-900, 900), y: zuf(120, 420) })); return gsap.timeline().fromTo(k.rumpf, { opacity: 0 }, { opacity: 1, duration: 1.4 }).add(streu(2.4), 0).add(malen()); };
    const aus = d => gsap.timeline().to(g, { x: () => zuf(-1000, 1000), y: () => zuf(-300, 420), duration: d, ease: 'power1.in' }).to(k.rumpf, { opacity: 0, duration: d * .6 }, d * .4); t.geht = () => aus(2.4); t.flieht = () => aus(.9); return t;
  } };

  /* ---------------- Nachtfalter: kreist um eine Laterne ---------------- */
  Tiere.nachtfalter = { name: 'Nachtfalter', neu(e) {
    const F = '#e3b58a', D = '#a56a52', leib = B(661), fl = [B(662), B(663)], l = Level.moor.LAMPEN[e.lampe], M = { x: l.x, y: l.y - 215 * l.s };
    S(leib, [[-8, -30], [0, -40], [8, -30], [9, 14], [0, 34], [-9, 14]], '#8a5f5a', { schatten: .6, innen: strich('M-10 -6h20M-10 6h20M-8 18h16', '#f5dfba', 3.4) }); leib.roh(strich('M-3 -38Q-12 -58 -24 -62M3 -38Q12 -58 24 -62', '#f5dfba', 4), [-28, -66, 28, -36]);
    [-1, 1].forEach((v, i) => {
      S(fl[i], [[v * 5, -22], [v * 50, -62], [v * 88, -56], [v * 80, -22], [v * 40, 4], [v * 6, 2]], F, { schatten: .7, innen: strich(`M${v * 70} -66Q${v * 62} -34 ${v * 84} -14`, D, 7) + `<circle cx="${v * 48}" cy="-34" r="11" fill="${D}"/><circle cx="${v * 48}" cy="-34" r="5" fill="#fff6dc"/>` });
      S(fl[i], [[v * 5, 0], [v * 42, 6], [v * 56, 32], [v * 34, 50], [v * 8, 24]], '#cf9470', { schatten: .6, innen: `<circle cx="${v * 34}" cy="26" r="8" fill="${D}"/>` });
    });
    const t = baue('nachtfalter', [{ name: 'rumpf', gelenk: [0, 0], z: 1 }, { name: 'kopf', an: 'rumpf', gelenk: [0, 0], z: 1, bogen: leib }, { name: 'flL', an: 'rumpf', gelenk: [-4, -8], z: 0, bogen: fl[0] }, { name: 'flR', an: 'rumpf', gelenk: [4, -8], z: 0, bogen: fl[1] }], { faktor: .72, z: 1100, hoch: 90 }), k = t.teil; t.fliegt = () => true;
    const st = { r: 900, w: -2.4 }, setz = () => { t.ort.x = M.x + Math.cos(st.w) * st.r; t.ort.y = M.y + Math.sin(st.w) * st.r * .62 + Math.sin(st.w * 5) * 9; t.stelle(); gsap.set(k.rumpf, { rotation: Math.sin(st.w * 2.3) * 24 }); };
    t.regungen = () => gsap.timeline({ repeat: -1 }).to([k.flL, k.flR], { scaleX: .25, duration: RUHIG ? .6 : .12, repeat: 1, yoyo: true, ease: 'sine.inOut' });
    const kreist = () => gsap.timeline().to(st, { w: '+=' + zuf(5, 9), r: zuf(70, 160), duration: zuf(4, 6), ease: 'sine.inOut', onUpdate: setz });
    const sitzt = () => gsap.timeline().to(st, { r: 8, duration: 1, ease: 'sine.inOut', onUpdate: setz }).to({}, { duration: 1.6 }).to(st, { r: 110, w: '+=2', duration: 1.2, ease: 'sine.inOut', onUpdate: setz });
    t.hin = () => { t.sofortRuhig(); Object.assign(st, { r: 110, w: -1 }); setz(); }; t.repertoire = [[4, kreist], [1, sitzt]]; t.taten = { kreist, sitzt };
    t.kommt = () => { Object.assign(st, { r: 1300, w: -2.6 }); setz(); return gsap.timeline().to(st, { r: 120, w: 3, duration: 4.4, ease: 'sine.out', onUpdate: setz }).add(kreist()); };
    const ab = d => gsap.timeline().to(st, { r: 1700, w: '+=1.6', duration: d, ease: 'power2.in', onUpdate: setz }); t.geht = () => ab(3); t.flieht = () => ab(1.3); return t;
  } };

  /* ---------------- Irrlicht: kommt nur, wenn es richtig lange still war ---------------- */
  Tiere.irrlicht = { name: 'Irrlicht', neu() {
    const b = B(681), ges = B(682), hof = B(683); [b, ges, hof].forEach(x => { x.fest = true; });
    hof.defs = '<radialGradient id="i"><stop offset="0" stop-color="#bff4ff" stop-opacity=".85"/><stop offset=".4" stop-color="#6fd0ff" stop-opacity=".3"/><stop offset="1" stop-color="#4aa0ff" stop-opacity="0"/></radialGradient>'; hof.roh('<circle cy="-90" r="230" fill="url(#i)"/>', [-230, -320, 230, 140]);
    S(b, [[-56, -50], [-66, -110], [-34, -150], [-30, -196], [0, -250], [10, -200], [40, -176], [62, -116], [52, -46], [20, -14], [-22, -14]], '#7fdcff', { schatten: 0 }); S(b, [[-34, -50], [-40, -96], [-14, -140], [4, -176], [20, -136], [40, -98], [32, -48], [0, -26]], '#e2fbff', { schatten: 0 });
    ges.roh('<ellipse cx="-13" cy="-84" rx="8" ry="11" fill="#14386e"/><ellipse cx="21" cy="-84" rx="8" ry="11" fill="#14386e"/><circle cx="-10" cy="-88" r="3" fill="#fff"/><circle cx="24" cy="-88" r="3" fill="#fff"/><path d="M-8 -62Q4 -48 16 -62" stroke="#14386e" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-27" cy="-68" rx="8" ry="5" fill="#ff9fc0" opacity=".7"/><ellipse cx="35" cy="-68" rx="8" ry="5" fill="#ff9fc0" opacity=".7"/>', [-40, -100, 46, -44]);
    const t = baue('irrlicht', [{ name: 'rumpf', gelenk: [0, -20], z: 1 }, { name: 'hof', an: 'rumpf', gelenk: [0, -90], z: 0, bogen: hof }, { name: 'flamme', an: 'rumpf', gelenk: [0, -20], z: 1, bogen: b }, { name: 'kopf', an: 'rumpf', gelenk: [4, -78], z: 2, bogen: ges }], { faktor: .72, z: 1110, hoch: 250 }), k = t.teil; t.fliegt = () => true; t.glanz = false;
    const st = { x: 1440, y: 800, w: 0 }, setz = () => { t.ort.x = st.x; t.ort.y = st.y + Math.sin(st.w) * 16; t.stelle(); };
    t.regungen = () => gsap.timeline().add(gsap.timeline({ repeat: -1 }).to(k.flamme, { scaleY: 1.12, scaleX: .94, duration: .5, repeat: 1, yoyo: true, ease: 'sine.inOut' }).to(k.flamme, { scaleY: .95, scaleX: 1.05, rotation: 4, duration: .4, repeat: 1, yoyo: true, ease: 'sine.inOut' }), 0).add(gsap.timeline({ repeat: -1 }).to(k.hof, { scaleX: 1.14, scaleY: 1.14, duration: 1.6, repeat: 1, yoyo: true, ease: 'sine.inOut' }), 0);
    const tanzt = () => { const a = { x: st.x, y: st.y }, x = a.x > 960 ? zuf(420, 800) : zuf(1150, 1560), y = zuf(640, 900); return lauf(6, f => { st.x = a.x + (x - a.x) * f + Math.sin(f * 12.566) * 60; st.y = a.y + (y - a.y) * f - Math.sin(f * 3.1416) * 90; st.w = f * 12.566; setz(); }, 'sine.inOut'); };
    const nickt = () => gsap.timeline(SANFT).to(k.rumpf, { rotation: 10, duration: .4, repeat: 5, yoyo: true }).to(k.rumpf, { rotation: 0, duration: .3 });
    t.hin = () => { t.sofortRuhig(); Object.assign(st, { x: 1440, y: 800, w: 0 }); setz(); }; t.repertoire = [[3, tanzt], [1, nickt]]; t.taten = { tanzt, nickt };
    t.kommt = () => gsap.timeline().fromTo(k.rumpf, { opacity: 0, scaleX: .2, scaleY: .2 }, { opacity: 1, scaleX: 1, scaleY: 1, duration: 2.6, ease: 'sine.out' }).add(nickt());
    const aus = d => gsap.timeline().to(k.rumpf, { opacity: 0, scaleX: .2, scaleY: .2, duration: d, ease: 'sine.in' }); t.geht = () => aus(2); t.flieht = () => aus(.6); return t;
  } };
})();
