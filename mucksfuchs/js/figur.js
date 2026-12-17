/* Figur: gemeinsames Gerüst aller Tiere. Zeichnen helfen S, bein, auge, boden.
   Bewegen helfen pfad (gehen), huepfe, ruhig. Jedes Tier liefert dazu:
   kommt()      Auftritt, gibt eine Timeline zurück
   repertoire   Liste [Gewicht, Funktion → Timeline], läuft in zufälliger Reihenfolge
   regungen()   Blinzeln, Ohren, Schwanz: läuft nebenher
   geht()       ruhiger Abgang
   flieht()     Flucht auf seine Art; bleibt: true heißt, es versteckt sich an Ort und Stelle
   taut()       kommt aus dem Versteck zurück (nur bei bleibt) */
(function () {
  'use strict';
  const P = Papier;
  const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const zuf = (a, b) => a + Math.random() * (b - a);
  const B = n => new P.Bogen(n);
  const S = (b, pkt, farbe, o) => b.form(P.weich(pkt, true), farbe, Object.assign({ rand: 3, schatten: .7 }, o));
  const schieb = (pkt, x, y) => pkt.map(p => [p[0] + x, p[1] + (y || 0)]);

  /* Ein Bein von y = oben bis zum Boden. o.socke: Farbe und Höhe des Unterteils. */
  function bein(saat, x, oben, breit, schmal, farbe, o) {
    o = Object.assign({ fuss: breit * .35, rand: 3 }, o);
    const b = B(saat);
    return S(b, [[x - breit, oben], [x + breit, oben], [x + (breit + schmal) / 2, oben * .6], [x + schmal, oben * .28], [x + schmal + o.fuss, -4], [x - schmal, -3], [x - schmal, oben * .3], [x - (breit + schmal) / 2, oben * .6]], farbe, {
      rand: o.rand, schatten: .6,
      innen: (o.socke ? `<path d="M${x - 60} ${o.socke[1]}q30 -8 60 0t60 0V20H${x - 60}Z" fill="${o.socke[0]}"/>` : '') + (o.innen || '')
    });
  }

  /* Auge: Weiß oder Iris kommt auf den Kopf, Pupille und Lid werden eigene Teile. */
  function auge(kopf, x, y, r, o) {
    o = Object.assign({ an: 'kopf', weiss: P.RAND, iris: null, lid: '#333', strich: '#8d8082', name: '', z: 1, pupille: .64 }, o);
    kopf.roh(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.05}" fill="${o.iris || o.weiss}"/>${o.iris ? `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.05}" fill="none" stroke="${P.RAND}" stroke-width="${Math.max(1.6, r * .18)}"/>` : ''}`);
    const pu = B(1), li = B(2), q = r * o.pupille, w = r * 1.2;
    pu.roh(`<circle cx="${x}" cy="${y}" r="${q}" fill="#1b1718"/><circle cx="${x + q * .35}" cy="${y - q * .4}" r="${q * .36}" fill="#fff"/>`, [x - q, y - q, x + q, y + q]);
    li.roh(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w}" fill="${o.lid}"/><path d="M${x - r * .9} ${y + r * .45}q${r * .9} ${r * .6} ${r * 1.8} 0" stroke="${o.strich}" stroke-width="${Math.max(2, r * .2)}" fill="none" stroke-linecap="round"/>`, [x - w, y - w, x + w, y + w]);
    return [
      { name: 'pupille' + o.name, an: o.an, gelenk: [x, y], z: o.z, bogen: pu },
      { name: 'lid' + o.name, an: o.an, gelenk: [x, y - w], z: o.z + 1, bogen: li, grund: { scaleY: 0 } }
    ];
  }

  function boden(breit, mitte) {
    const b = B(3), l = B(4), m = mitte || 0;
    l.defs += '<linearGradient id="bl"><stop offset="0" stop-color="#231a2e" stop-opacity=".5"/><stop offset="1" stop-color="#231a2e" stop-opacity="0"/></linearGradient><filter id="bw" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>';
    l.roh(`<path d="M${-breit * .55} 4Q${breit * .2} ${-breit * .1} ${breit * 1.5} ${breit * .04}Q${breit * 2} ${breit * .16} ${breit * 1.5} ${breit * .24}Q${breit * .3} ${breit * .22} ${-breit * .55} 4Z" fill="url(#bl)" filter="url(#bw)"/>`, [-breit * .8, -breit * .25, breit * 2.1, breit * .45]);
    b.defs += '<radialGradient id="bs"><stop offset="0" stop-color="#2b2722" stop-opacity=".42"/><stop offset=".6" stop-color="#2b2722" stop-opacity=".22"/><stop offset="1" stop-color="#2b2722" stop-opacity="0"/></radialGradient>';
    b.roh(`<ellipse cx="${m}" cy="0" rx="${breit}" ry="${breit * .15 + 4}" fill="url(#bs)"/>`, [m - breit, -breit * .16 - 4, m + breit, breit * .16 + 4]);
    return [{ name: 'schlag', gelenk: [0, 0], z: -10, bogen: l }, { name: 'boden', gelenk: [0, 0], z: -9, bogen: b }];
  }

  /* Anfahren, gleichmäßig gehen, ausrollen */
  function anfahrt(r) {
    const v = 1 / (1 - r);
    return t => t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) * (1 - t) / (2 * r) : v * (t - r / 2);
  }

  /* Macht aus den Teilen ein Tier mit Grundbewegungen. */
  function baue(name, teile, o) {
    const t = Buehne.figur(name, teile, o), k = t.teil;
    t.titel = o.titel;
    t.gang = Object.assign({ tempo: 110, schritt: 110, weite: 17, hub: 7, wipp: 4, dreh: .8, nick: 2, beine: {}, rumpf: 'rumpf', hals: null }, o.gang);
    t.hoch = o.hoch || 200;           // Höhe für das Namensschild
    t.repertoire = []; t.regungen = () => gsap.timeline();
    t.platz = { x: 900, y: 950, blick: 1 };

    /* Punktliste ablaufen. Dauer und Schrittzahl folgen aus der Strecke. */
    t.pfad = function (punkte, c) {
      c = Object.assign({}, t.gang, c);
      if (RUHIG) { c.weite *= .6; c.hub *= .4; c.wipp *= .3; c.nick = 0; c.dreh = 0; }
      const alle = [c.von || [t.ort.x, t.ort.y], ...punkte], st = [];
      let zeit = 0, zyklen = 0;
      for (let i = 1; i < alle.length; i++) {
        const a = alle[i - 1], b = alle[i], m = t.massBei((a[1] + b[1]) / 2), weg = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.6);
        if (weg < 1) continue;
        st.push({ a, b, t0: zeit, t1: zeit += weg / (c.tempo * m * 1.35) });
        zyklen += weg / (c.schritt * m);
      }
      if (!st.length) return gsap.timeline();
      const dauer = Math.max(.5, zeit), ende = Math.max(1, Math.round(zyklen)) * Math.PI * 2, n = t.neutral, lauf = { q: 0 };
      const setz = () => {
        const z = lauf.q * zeit, s = st.find(e => z <= e.t1) || st[st.length - 1], u = Math.min(1, (z - s.t0) / (s.t1 - s.t0)), dx = s.b[0] - s.a[0];
        t.ort.x = s.a[0] + dx * u; t.ort.y = s.a[1] + (s.b[1] - s.a[1]) * u;
        if (Math.abs(dx) > 8 && !c.rueckwaerts) { const ziel = Math.sign(dx), d = ziel - t.ort.blick; t.ort.blick += Math.max(-.16, Math.min(.16, d)); }
        t.stelle();
        const p = lauf.q * ende, g = Math.max(0, Math.min(1, p / 1.5, (ende - p) / 1.5)), si = Math.sin(p), co = Math.cos(p);
        for (const b in c.beine) {
          const w = c.beine[b] ? 1 : -1;
          gsap.set(k[b], { rotation: w * si * c.weite * g, y: n[b].y - Math.max(0, -w * co) * c.hub * g });
        }
        if (k[c.rumpf]) gsap.set(k[c.rumpf], { y: n[c.rumpf].y - Math.abs(co) * c.wipp * g + (c.duck || 0) * Math.min(1, p / 3), rotation: si * c.dreh * g });
        if (c.hals && c.nick) gsap.set(k[c.hals], { rotation: (c.halsruhe || 0) * g + Math.sin(p * 2) * c.nick * g });
        if (c.mit) c.mit(p, g);
      };
      return gsap.timeline().to(lauf, { q: 1, duration: dauer, ease: anfahrt(Math.min(.5, (c.ramp || .6) / dauer)), onUpdate: setz });
    };
    t.gehe = (x, y, c) => t.pfad([[x, y]], c);

    /* Umdrehen wie eine Papierfigur: einmal über die Kante */
    t.wende = (blick, d) => gsap.timeline().to(t.ort, { blick, duration: d || .32, ease: 'sine.inOut', onUpdate: t.stelle });
    t.springt = (x, y, hoehe, dauer, sockel) => {
      const p = { f: 0 }; let a;
      return gsap.timeline().to(p, {
        f: 1, duration: dauer, ease: 'sine.inOut', onStart() { a = Object.assign({}, t.ort); },
        onUpdate() {
          if (!a) a = Object.assign({}, t.ort);
          const s1 = sockel == null ? a.sockel : sockel;
          t.ort.x = a.x + (x - a.x) * p.f; t.ort.y = a.y + (y - a.y) * p.f;
          t.ort.sockel = a.sockel + (s1 - a.sockel) * p.f; t.ort.h = 4 * hoehe * p.f * (1 - p.f);
          t.stelle();
        }
      });
    };
    /* Alle Teile weich in die Grundhaltung */
    t.ruhig = function (d) {
      const tl = gsap.timeline();
      for (const n in k) if (n !== 'boden' && n !== 'schlag') tl.to(k[n], Object.assign({ duration: d, ease: 'sine.out' }, t.neutral[n]), 0);
      tl.to(t.ort, { h: 0, duration: d * .7, ease: 'sine.in', onUpdate: t.stelle }, 0);
      return tl;
    };
    t.sofortRuhig = () => { for (const n in k) if (n !== 'boden' && n !== 'schlag') gsap.set(k[n], t.neutral[n]); t.ort.h = 0; t.stelle(); };
    t.blinzelt = (l) => (l || Object.keys(k).filter(n => n.startsWith('lid')).map(n => k[n]));

    t.zeige = an => { t.el.style.display = an ? '' : 'none'; };
    t.halt = () => { if (t.akt) t.akt.kill(); if (t.leben) t.leben.kill(); t.akt = t.leben = null; };
    t.lebe = () => { if (t.leben) t.leben.kill(); t.leben = t.regungen(); if (RUHIG && t.leben) t.leben.timeScale(.6); };
    t.starte = function () {
      const weiter = () => {
        const summe = t.repertoire.reduce((s, r) => s + r[0], 0); let z = Math.random() * summe, wahl = t.repertoire[0];
        for (const r of t.repertoire) { if ((z -= r[0]) < 0) { wahl = r; break; } }
        if (wahl === t.zuletzt && Math.random() < .6) { const andere = t.repertoire.filter(r => r !== wahl); if (andere.length) wahl = andere[Math.floor(Math.random() * andere.length)]; }
        t.zuletzt = wahl;
        t.akt = gsap.timeline({ onComplete: weiter }).add(wahl[1](), zuf(.6, 2.4));
        if (RUHIG) t.akt.timeScale(.6);
      };
      weiter();
    };
    t.hin = () => { Object.assign(t.ort, { x: t.platz.x, y: t.platz.y, blick: t.platz.blick || 1, h: 0, mal: 1 }); t.sofortRuhig(); };
    t.rand = seite => seite === 'links' ? Buehne.links() - 190 : Buehne.rechts() + 190;
    t.schildOrt = () => [t.ort.x + (t.schub || 0), t.ort.y - t.ort.sockel - t.hoch * t.mass - 34];
    return t;
  }

  /* Blinzeln in unregelmäßigen Abständen, optional weitere Regungen hintendran */
  function blinzeln(t, mehr) {
    const lider = t.blinzelt(), tl = gsap.timeline({ repeat: -1, repeatRefresh: true })
      .to({}, { duration: 'random(1.6,4)' })
      .to(lider, { scaleY: 1, duration: .09, ease: 'power2.in' })
      .to(lider, { scaleY: 0, duration: .16, ease: 'power2.out' }, '>0.06')
      .to({}, { duration: 'random(.4,1.8)' });
    if (mehr) mehr(tl);
    return tl;
  }
  const zuckt = (tl, teil, grad, pos) => tl
    .to(teil, { rotation: grad, duration: .12, ease: 'power2.out' }, pos)
    .to(teil, { rotation: 0, duration: .5, ease: 'elastic.out(1,.45)' });

  window.Tiere = {};
  window.Figur = { P, B, S, schieb, bein, auge, boden, baue, blinzeln, zuckt, zuf, RUHIG, SANFT: { defaults: { ease: 'sine.inOut' } } };
})();
