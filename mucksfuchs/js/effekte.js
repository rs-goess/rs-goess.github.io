/* Zwei kleine Zeichen: das gelbe Ausrufezeichen bei Lärm und der Schimmer seltener Tiere. */
(function () {
  'use strict';
  const RUHIG = Figur.RUHIG, SVG = 'http://www.w3.org/2000/svg';

  /* ---------- Ausrufezeichen über dem Kopf ---------- */
  const STRICH = 'M-9 -74L10 -76L6.5 -27L-5.5 -26Z', PUNKT = 'M-7.5 -13.500C-7 -19.500 7.500 -20 8 -13C8.200 -5.500 -7.500 -5 -7.500 -13.500Z';
  const aktiv = new Set();
  /* Scheitel des Kopfes samt Ohren oder Kamm, in Bühnenmaßen */
  function scheitel(t) {
    const kopf = t.teil.kopf, [sx, sy] = t.schildOrt(); if (!kopf) return [sx, sy];
    const f = Buehne.el.getBoundingClientRect(), s = f.width / Buehne.B; let x = 0, oben = 1e9;
    kopf.querySelectorAll('canvas').forEach((c, i) => { const r = c.getBoundingClientRect(); if (!i) x = (r.left + r.right) / 2; oben = Math.min(oben, r.top); });
    return [(x - f.left) / s, (oben - f.top) / s - 26];
  }
  function setz(t) { let [x, y] = scheitel(t);
    /* Unter dem Lineal ist kein Platz: dort steht das Zeichen vor dem Kopf. */
    if (Math.abs(x - 960 - Buehne.kam) < 370 && y < 160) { x += 52 * Math.sign(t.ort.blick || 1); y = 168; }
    /* Im Rundblick steht mancher gerade außerhalb des Bildes. */
    t.ausruf.style.visibility = Buehne.runde && (x < Buehne.links() - 40 || x > Buehne.rechts() + 40) ? 'hidden' : '';
    gsap.set(t.ausruf, { x: Math.max(Buehne.links() + 30, Math.min(Buehne.rechts() - 30, x)), y: Math.max(96, y + 22) }); }
  function ausruf(t, warte) {
    if (!t.ausruf) {
      const s = t.ausruf = document.createElementNS(SVG, 'svg');
      s.setAttribute('class', 'ausruf'); s.setAttribute('viewBox', '-30 -90 60 96'); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = `<g transform="translate(4 5)" fill="#231a2e" stroke="#231a2e" opacity=".3"><path d="${STRICH}"/><path d="${PUNKT}"/></g><g fill="#fffdf7" stroke="#fffdf7"><path d="${STRICH}"/><path d="${PUNKT}"/></g><g fill="#ffc21a" stroke="none"><path d="${STRICH}"/><path d="${PUNKT}"/></g>`;
      Buehne.el.append(s);
    }
    gsap.killTweensOf(t.ausruf); aktiv.add(t); setz(t);
    gsap.fromTo(t.ausruf, { opacity: 0, scale: RUHIG ? 1 : .7 }, { opacity: 1, scale: 1, duration: .18, delay: warte || 0, ease: 'power2.out' });
  }
  function ohneAusruf(t, sofort) {
    if (!t.ausruf || !aktiv.has(t)) return;
    gsap.killTweensOf(t.ausruf);
    gsap.to(t.ausruf, { opacity: 0, duration: sofort ? 0 : .3, onComplete: () => aktiv.delete(t) });
  }
  /* Nur wer noch fliegt, braucht ein mitwanderndes Zeichen. */
  gsap.ticker.add(() => aktiv.forEach(t => { if (!(t.akt && t.akt.paused())) setz(t); }));

  /* ---------- Schimmer: warmer Schein und ein paar Sterne, die nacheinander aufblinken ---------- */
  function schimmer(t) {
    const g = document.createElement('div'), flug = t.kreist, h = flug ? 150 : t.hoch, mitte = flug ? 0 : -h * .5, r = Math.max(95, h * .72), sterne = [];
    g.className = 'glanz'; g.innerHTML = '<i></i>'; const schein = g.firstChild;
    Object.assign(schein.style, { width: r * 2.6 + 'px', height: r * 2.2 + 'px', left: -r * 1.3 + 'px', top: mitte - r * 1.1 + 'px' });
    const vorn = document.createElement('div'); vorn.className = 'glanz vorn';
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('b'), w = i / 7 * Math.PI * 2 + .5, m = .78 + (i % 3) * .16, gr = Math.max(38, h * .17) * (1 + (i % 2) * .5);
      Object.assign(s.style, { width: gr + 'px', height: gr + 'px', left: Math.cos(w) * r * m * 1.05 - gr / 2 + 'px', top: mitte + Math.sin(w) * r * m * .9 - gr / 2 + 'px' });
      vorn.append(s); sterne.push(s);
    }
    t.el.prepend(g); t.el.append(vorn);
    const tl = gsap.timeline({ repeat: -1, paused: true });
    tl.fromTo(schein, { opacity: .55 }, { opacity: 1, duration: 2.4, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0);
    if (RUHIG) gsap.set(sterne, { opacity: .8, scale: .8 });
    else { gsap.set(sterne, { opacity: 0, scale: .2 }); sterne.forEach((s, i) => tl.to(s, { opacity: 1, scale: 1, rotation: 45, duration: .5, repeat: 1, yoyo: true, ease: 'sine.inOut' }, [0, 2.1, .9, 3.2, 1.5, 3.8, 2.7][i])); }
    t.schimmer = tl;
  }
  window.Effekt = { ausruf, ohneAusruf, schimmer };
})();
