/* Traktor mit Heuwagen. Kein Besucher, sondern Landschaft: fährt ab und zu hinten über die Felder. */
(function () {
  'use strict';
  const { P, B, RUHIG } = Figur;
  window.Traktor = { neu(weg) {
    const k = B(801), hi = B(802), vo = B(803), wa = B(804), wr = B(805);
    k.vieleck([[-46, -92], [-40, -150], [18, -150], [26, -92]], '#2f5d3c', { rand: 3.4, schatten: 1 });
    k.vieleck([[-34, -96], [-30, -140], [10, -140], [15, -96]], '#bcd8dc', { rand: 2, schatten: .2 });
    k.vieleck([[-54, -30], [-56, -92], [26, -96], [92, -88], [96, -34]], '#c8402c', { rand: 3.6, schatten: 1.1, innen: '<path d="M36 -84V-30M50 -80h36M50 -70h36M50 -60h36" stroke="#8a2719" stroke-width="4"/><circle cx="88" cy="-74" r="7" fill="#f7e7a4"/>' });
    k.vieleck([[52, -90], [53, -138], [62, -138], [63, -90]], '#4a4743', { rand: 2.4, schatten: .5 });
    const rad = (b, x, y, r) => {
      b.form(P.krone(x, y, r, r, b.rnd, Math.round(r * .9), .045), '#33302f', { rand: 3.2, schatten: .8 });
      b.form(P.krone(x, y, r * .55, r * .55, b.rnd, 12, .01), '#e9b92f', { rand: 0, schatten: .2, innen: `<path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}" stroke="#a87c15" stroke-width="${r * .12}"/>` });
    };
    rad(hi, -26, -40, 42); rad(vo, 72, -26, 27); rad(wr, -200, -24, 24);
    wa.vieleck([[-120, -48], [-56, -46], [-56, -40], [-120, -42]], '#4a4743', { rand: 2, schatten: .3 });
    [[-246, -86], [-196, -86], [-148, -86], [-222, -130], [-172, -130]].forEach(([x, y]) => wa.form(P.krone(x, y, 27, 25, wa.rnd, 14, .03), '#e3bd55', { rand: 2.8, schatten: .6, innen: `<path d="M${x - 13} ${y}q13 -18 26 0q-4 16 -18 12q-10 -6 0 -12" stroke="#b98d2b" stroke-width="3.5" fill="none"/>` }));
    wa.vieleck([[-280, -42], [-284, -62], [-118, -62], [-116, -42]], '#9a6238', { rand: 3, schatten: .8 });
    const t = Buehne.figur('traktor', [{ name: 'kurs', gelenk: [0, 0] }, { name: 'wagen', an: 'kurs', gelenk: [-200, -40], z: -1, bogen: wa }, { name: 'wagenrad', an: 'kurs', gelenk: [-200, -24], z: 0, bogen: wr }, { name: 'koerper', an: 'kurs', gelenk: [0, -60], z: 1, bogen: k }, { name: 'hinten', an: 'kurs', gelenk: [-26, -40], z: 2, bogen: hi }, { name: 'vorn', an: 'kurs', gelenk: [72, -26], z: 2, bogen: vo }], { faktor: .34, schaerfe: .5, z: 4 });
    let tl = null;
    t.stell = (x, r) => { t.ort.x = x; t.ort.y = weg(x); t.ort.blick = r; t.stelle(); gsap.set(t.teil.kurs, { rotation: r * Math.atan2(weg(x + 12) - weg(x - 12), 24) * 180 / Math.PI }); };
    t.faehrt = () => {
      if (tl || RUHIG) return;
      const r = Math.random() < .5 ? 1 : -1, l = Buehne.links() - 110, e = Buehne.rechts() + 110, a = r > 0 ? l : e, z = r > 0 ? e : l, p = { f: 0 }, grad = 57.3 / .34;
      t.stell(a, r); t.el.style.display = '';
      tl = gsap.timeline({ onComplete: t.weg }).to(p, { f: 1, duration: Math.abs(z - a) / 36, ease: 'none', onUpdate() {
        const x = a + (z - a) * p.f, s = Math.abs(x - a) * grad; t.stell(x, r);
        gsap.set(t.teil.hinten, { rotation: s / 42 }); gsap.set(t.teil.vorn, { rotation: s / 27 }); gsap.set(t.teil.wagenrad, { rotation: s / 24 });
      } });
    };
    t.weg = () => { if (tl) tl.kill(); tl = null; t.el.style.display = 'none'; };
    return t;
  } };
})();
