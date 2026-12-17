/* Bühne: ordnet Landschaft, Gegenstände und Tiere nach Tiefe und skaliert alles. */
(function () {
  'use strict';
  const B = 1920, H = 1080;
  /* Größe der Tiere: hinten im Hof (y = 730) kleiner, vorn (y = 1000) größer. Hier lässt sie sich für alle ändern. */
  const GROESSE = { hinten: .27, vorn: .5 };
  let mal = 1;                   // Einstellung klein / mittel / groß

  const el = document.getElementById('buehne');
  const gebacken = [];           // { bogen, canvas, extra }
  const lagen = {};
  let mass = 1, skala = 1, versatz = 0;

  const massBei = y => GROESSE.hinten + (y - 730) / 270 * (GROESSE.vorn - GROESSE.hinten);

  function passeAn() {
    const w = innerWidth, h = innerHeight;
    skala = Math.min(w / B, h / H); versatz = (w - B * skala) / 2;
    /* Bei 4:3 bleibt oben mehr Himmel und unten etwas Hof. Beides ist mitgezeichnet. */
    el.style.transform = `translate(${versatz}px, ${(h - H * skala) * .62}px) scale(${skala})`;
    return Math.min(2, skala * Math.min(devicePixelRatio || 1, 2));
  }
  /* Gleiche Zeichnungen (z. B. drei Schafe) werden nur einmal gebacken und dann kopiert. */
  async function backeAlles() {
    mass = passeAn();
    const gruppen = new Map();
    gebacken.forEach(g => { const k = gruppen.get(g.bogen) || []; k.push(g); gruppen.set(g.bogen, k); });
    await Promise.all([...gruppen.values()].map(async ([erste, ...rest]) => {
      await Papier.backen(erste.bogen, erste.canvas, mass * erste.extra);
      rest.forEach(g => {
        g.canvas.width = erste.canvas.width; g.canvas.height = erste.canvas.height;
        g.canvas.style.cssText = erste.canvas.style.cssText;
        g.canvas.getContext('2d').drawImage(erste.canvas, 0, 0);
      });
    }));
  }
  let warte;
  addEventListener('resize', () => {
    const neu = passeAn();
    clearTimeout(warte);
    warte = setTimeout(() => { if (Math.abs(neu - mass) > .04) backeAlles(); }, 350);
  });

  /* Sichtbarer Bereich in Bühnenmaßen. Tiere starten und enden knapp außerhalb. */
  const links = () => -versatz / skala;
  const rechts = () => B + versatz / skala;

  /* Eine Lage der Landschaft. tiefe = y-Wert des Fußpunkts, fuss = Punkt, um den sie sich biegt. */
  function lage(id, bogen, tiefe, fuss) {
    const d = document.createElement('div'), c = document.createElement('canvas');
    d.className = 'lage'; d.dataset.id = id; d.style.zIndex = tiefe; d.append(c); el.append(d);
    if (fuss) gsap.set(d, { transformOrigin: `${fuss[0]}px ${fuss[1]}px` });
    gebacken.push({ bogen, canvas: c, extra: 1 });
    return (lagen[id] = d);
  }

  /* Eine Tierfigur aus Teilen. Teil: { name, an, gelenk:[x,y], z, bogen, grund } */
  function figur(name, teile, o) {
    o = Object.assign({ faktor: 1, schaerfe: .85, z: null }, o);
    const tier = document.createElement('div');
    tier.className = 'tier'; tier.dataset.tier = name; tier.style.display = 'none';
    const t = { el: tier, name, teil: {}, gelenk: {}, neutral: {}, faktor: o.faktor, z: o.z };
    teile.forEach(p => {
      const d = document.createElement('div'), eltern = p.an ? t.teil[p.an] : tier, g = p.an ? t.gelenk[p.an] : [0, 0];
      d.className = 'teil'; d.dataset.teil = p.name; d.style.zIndex = p.z || 0;
      if (p.bogen) {
        const c = document.createElement('canvas'), halter = document.createElement('div');
        halter.className = 'bild';
        halter.style.left = -p.gelenk[0] + 'px'; halter.style.top = -p.gelenk[1] + 'px';
        halter.append(c); d.append(halter);
        gebacken.push({ bogen: p.bogen, canvas: c, extra: o.schaerfe });
      }
      eltern.append(d);
      t.neutral[p.name] = Object.assign({ x: p.gelenk[0] - g[0], y: p.gelenk[1] - g[1], rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 }, p.grund);
      gsap.set(d, t.neutral[p.name]);
      t.teil[p.name] = d; t.gelenk[p.name] = p.gelenk;
    });
    el.append(tier);
    /* ort: h = Sprunghöhe über dem Boden, sockel = Höhe des Untergrunds (Bank, Dach) */
    t.ort = { x: 0, y: 1000, h: 0, sockel: 0, blick: 1, mal: 1 };
    let tiefe = null;
    /* gr: feste Größe, solange ein Tier auf Dach, Brücke oder im Baum ist */
    t.gr = null;
    t.massBei = y => (t.gr != null ? t.gr : t.z == null ? massBei(y) : 1) * t.faktor * mal;
    t.stelle = function () {
      const a = t.ort, s = t.massBei(a.y) * a.mal;
      t.mass = s;
      tier.style.transform = `translate(${a.x.toFixed(2)}px, ${(a.y - a.sockel - a.h).toFixed(2)}px) scale(${(s * a.blick).toFixed(4)}, ${s.toFixed(4)})`;
      const z = t.z == null ? Math.round(a.y) : t.z;
      if (z !== tiefe) tier.style.zIndex = tiefe = z;
      if (t.teil.boden) {
        const weit = Math.min(1, a.h / 160);
        gsap.set(t.teil.boden, { y: a.h / s, scale: 1 - weit * .45, opacity: 1 - weit * .6 });
        /* Der lange Schatten fällt immer nach rechts, egal wohin das Tier schaut. */
        if (t.teil.schlag) gsap.set(t.teil.schlag, { y: a.h / s, x: a.blick * a.h * .5 / s, scaleX: a.blick * (1 - weit * .35), scaleY: 1 - weit * .35, opacity: 1 - weit * .5 });
      }
    };
    t.stelle();
    return t;
  }

  /* Ein einzelnes Bild, das frei auf der Bühne bewegt wird (Ei, Ausrufezeichen) */
  function bild(id, bogen, tiefe) { const d = lage(id, bogen, tiefe); d.style.opacity = 0; return d; }

  window.Buehne = { el, lage, lagen, bild, figur, backeAlles, passeAn, massBei, links, rechts, B, H, groesse(f) { mal = f; }, get mal() { return mal; } };
})();
