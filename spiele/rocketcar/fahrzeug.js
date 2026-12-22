// Fahrzeuge und Anhänger: bauen, zeichnen, verbeulen. Jeder Umriss ist eine Punktliste, dadurch kann alles knicken.
const M = Phaser.Physics.Matter.Matter;

function fein({ p, offen }, schritt = 11) {
  const n = offen ? p.length - 1 : p.length, aus = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = p[i], [x2, y2] = p[(i + 1) % p.length], k = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / schritt));
    for (let j = 0; j < k; j++) aus.push({ x: x + (x2 - x) * j / k, y: y + (y2 - y) * j / k });
  }
  if (offen) aus.push({ x: p.at(-1)[0], y: p.at(-1)[1] });
  return aus;
}
function baueWagen(typ, lack) {
  const punkt = p => p && { x: p[0], y: p[1] };
  return { typ, farbe: lack?.f ?? typ.lack, x: 0, y: 0, w: 0, knick: 0, schaden: 0, erster: true, rollt: false, stoss: null, body: null,
    teile: typ.teile.map(t => ({ ...t, f: lack?.f && !t.offen && (t.f === typ.lack || lack.alles && t.f !== 'stift') ? lack.f : t.f, p: fein(t) })),
    raeder: typ.achse.map(x => ({ x, y: -typ.r, r: typ.r, roll: 0 })),
    duesen: (typ.duesen ?? []).map(punkt), haken: punkt(typ.haken), kupplung: punkt(typ.kupplung) };
}
const allePunkte = f => [...f.teile.flatMap(t => t.p), ...f.raeder, ...f.duesen, ...[f.haken, f.kupplung].filter(Boolean)];
function huelle(f) {
  const rad = f.raeder.flatMap(r => kreis(r.x, r.y, r.r, 8).map(([x, y]) => ({ x, y })));
  return M.Vertices.hull([...f.teile.filter(t => !t.offen).flatMap(t => t.p), ...rad].map(p => ({ x: p.x, y: p.y })));
}
// Nullpunkt in den Schwerpunkt legen, ohne dass sich das Bild bewegt. Liefert die Verschiebung in der Welt.
function zentriere(f) {
  const c = M.Vertices.centre(huelle(f)), v = dreh(c.x, c.y, f.w);
  allePunkte(f).forEach(p => { p.x -= c.x; p.y -= c.y; });
  f.x += v.x; f.y += v.y;
  return v;
}
const inWelt = (f, p) => { const v = dreh(p.x, p.y, f.w); return { x: f.x + v.x, y: f.y + v.y }; };

// Schräge Buntstiftstriche in einem Vieleck (p in Weltpunkten)
function schraffur(g, p, abstand) {
  const k = q => q.x + q.y * .7, werte = p.map(k), a = Math.min(...werte), b = Math.max(...werte);
  for (let w = a + abstand * .6; w < b; w += abstand) {
    const t = [];
    for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length], u = werte[i] - w, v = werte[(i + 1) % p.length] - w; if (u * v < 0) { const s = u / (u - v); t.push({ x: q.x + (r.x - q.x) * s, y: q.y + (r.y - q.y) * s }); } }
    t.sort((c, d) => c.y - d.y); for (let i = 0; i + 1 < t.length; i += 2) g.lineBetween(t[i].x, t[i].y, t[i + 1].x, t[i + 1].y);
  }
}
const takt = () => Math.floor(performance.now() / 170);      // gemalte Linien zittern wie im Daumenkino
function kontur(g, p, zu, breite, farbe, m) {                // eine Linie im aktiven Stil
  const l = L(farbe);
  if (S.art === 'neon') { g.lineStyle(breite * 4.2 * m, l, .13).strokePoints(p, zu, zu).lineStyle(breite * 2.2 * m, l, .28).strokePoints(p, zu, zu).lineStyle(breite * .75 * m, misch(l, 0xFFFFFF, .25)).strokePoints(p, zu, zu); return; }
  if (S.art === 'gemalt') {
    const t = takt();
    for (const s of [0, 500]) g.lineStyle(breite * .55 * m, l, .9).strokePoints(p.map((q, i) => ({ x: q.x + (wuerfel(i + t * 3 + s) - .5) * 2.2 * m, y: q.y + (wuerfel(i * 2 + t * 5 + s) - .5) * 2.2 * m })), zu, zu);
    return;
  }
  g.lineStyle(breite * m * (S.art === 'blaupause' ? .6 : S.art === 'modern' ? .5 : 1), l, S.art === 'modern' ? .7 : 1).strokePoints(p, zu, zu);
}
function zeichneRad(g, x, y, r, w, m = 1) {
  r *= m;
  if (S.art === 'neon' || S.art === 'blaupause') { g.fillStyle(F('stift')).fillCircle(x, y, r); kontur(g, kreis(x, y, r, 16).map(([x, y]) => ({ x, y })), true, 3, S.art === 'neon' ? 'rosa' : 'stift', m); g.lineStyle(1.6 * m, L('papier')).strokeCircle(x, y, r * .5); }
  else {
    g.fillStyle(S.art === 'gemalt' ? 0x5B5C63 : F('stift')).fillCircle(x, y, r);
    if (S.art === 'modern') g.lineStyle(2 * m, 0x56608A).strokeCircle(x, y, r * .8);
    g.fillStyle(S.art === 'gemalt' ? 0xFFFFFF : S.art === 'modern' ? 0xD5DBE8 : STIL.papier).fillCircle(x + (S.art === 'druck' ? m : 0), y + (S.art === 'druck' ? m : 0), r * .56);
  }
  const s = dreh(r * .5, 0, w); g.lineStyle(2 * m, L('stift')).lineBetween(x - s.x, y - s.y, x + s.x, y + s.y).lineBetween(x - s.y, y + s.x, x + s.y, y - s.x);
}
function zeichne(g, f, m = 1) {
  const welt = p => { const v = dreh(p.x * m, p.y * m, f.w); return { x: f.x + v.x, y: f.y + v.y }; };
  for (const t of f.teile) {
    const p = t.p.map(welt), farbe = num(t.f ?? 'stift');
    if (!t.offen) {
      const d = S.art === 'druck' ? m * .8 : 0;
      g.fillStyle(S.fl(farbe)).fillPoints(d ? p.map(q => ({ x: q.x + VERSATZ.x * d, y: q.y + VERSATZ.y * d })) : p, true);
      if (S.art === 'gemalt') { g.lineStyle(2.6 * m, farbe, .5); schraffur(g, p, 6.5 * m); }
      if (S.art === 'modern') {                              // unten Schatten, oben eine Lichtkante
        const y = t.p.map(q => q.y), o = Math.min(...y), h = Math.max(...y) - o;
        if (h > 14) {
          g.fillStyle(0x1D2440, .16).fillPoints(t.p.map(q => welt({ x: q.x, y: Math.max(q.y, o + h * .58) })), true);
          g.lineStyle(2.4 * m, 0xFFFFFF, .5); t.p.forEach((q, i) => { const r = t.p[(i + 1) % t.p.length]; if (r.x > q.x && q.y < o + h * .4 && Math.abs(r.y - q.y) < r.x - q.x) { const a = welt({ x: q.x, y: q.y + 3 }), b = welt({ x: r.x, y: r.y + 3 }); g.lineBetween(a.x, a.y, b.x, b.y); } });
        }
      }
    }
    kontur(g, p, !t.offen, t.offen ? 2 : 3, farbe, m);
  }
  for (const r of f.raeder) { const p = welt(r); zeichneRad(g, p.x, p.y, r.r, f.w + r.roll, m); }
}

// Bis zu n Teile abbrechen, zuerst die nah am Aufprall. Jedes Stück ist wieder ein kleiner "Wagen" ohne Räder.
function brichAb(f, n, ort) {
  const o = dreh(ort.x - f.x, ort.y - f.y, -f.w), mitte = p => ({ x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length });
  const weit = t => { const m = mitte(t.p); return Math.hypot(m.x - o.x, m.y - o.y) + zufall(0, 40); };
  return f.teile.filter(t => t.ab).map(t => [weit(t), t]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, t]) => {
    const mit = f.teile.filter(q => q === t || t.an && q.an === t.an), c = mitte(t.p), p = inWelt(f, c);
    const stueck = { x: p.x, y: p.y, w: f.w, raeder: [], teile: mit.map(q => ({ f: q.f, p: q.p.map(a => ({ x: a.x - c.x, y: a.y - c.y })) })) };
    if (t.loch) f.teile[f.teile.indexOf(t)] = { f: 'stift', p: t.p.map(a => ({ ...a })) };
    f.teile = f.teile.filter(q => !mit.includes(q));
    return stueck;
  });
}

// Blech verformen. n = Richtung vom Boden weg (Welt), tempo = Aufpralltempo in px je 1/60 s
function verforme(f, n, tempo) {
  const t = Math.min((tempo - 4) * 1.7 / f.typ.robust, 34, 46 - f.knick);
  if (t < 1) return;
  f.knick += t;
  const l = dreh(n.x, n.y, -f.w), q = { x: -l.y, y: l.x };   // l: weg vom Boden, q: quer dazu (Fahrzeugsicht)
  const alle = allePunkte(f), h = p => p.x * l.x + p.y * l.y;
  if (l.y < -.6) {                                            // auf den Rädern: Dach drückt ein, Räder spreizen
    const hs = f.teile.flatMap(t => t.p.map(p => -p.y)), tief = Math.min(...hs), hoch = Math.max(...hs) - tief;
    alle.forEach(p => { if (p.r) { p.x += Math.sign(p.x) * t * .2; return; }
      const a = grenze((-p.y - tief) / hoch, 0, 1.3); p.y += t * a * a * (.85 + .35 * Math.sin(p.x * .16)) + t * .12; });
    return;
  }
  const min = Math.min(...alle.map(p => h(p) - (p.r ?? 0))), max = Math.max(...alle.map(h)), senkrecht = Math.abs(l.x) > .6;
  alle.forEach(p => {
    const a = h(p), hoch = (a - min) / (max - min);
    const neu = Math.max(a, min + t + (p.r ? p.r * .6 : 0) + 2.5 * Math.sin(p.x * .7 + p.y * .9)) - t * .15 * hoch;
    let quer = senkrecht ? Math.sin(hoch * 6.3) * t * .4 : Math.sin(p.x * .3) * t * .08;   // Nase: Karosserie knickt wellig ein
    if (a < min + t) quer += (p.x * q.x + p.y * q.y) * .22;                                // unten quillt das Blech zur Seite
    p.x += l.x * (neu - a) + q.x * quer; p.y += l.y * (neu - a) + q.y * quer;
  });
}
