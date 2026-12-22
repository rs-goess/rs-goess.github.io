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

function zeichneRad(g, x, y, r, w, m = 1) {
  g.fillStyle(STIL.stift).fillCircle(x, y, r * m); g.fillStyle(STIL.papier).fillCircle(x + m, y + m, r * m * .56);
  const s = dreh(r * m * .5, 0, w); g.lineStyle(2 * m, STIL.stift).lineBetween(x - s.x, y - s.y, x + s.x, y + s.y).lineBetween(x - s.y, y + s.x, x + s.y, y - s.x);
}
function zeichne(g, f, m = 1) {
  const welt = p => { const v = dreh(p.x * m, p.y * m, f.w); return { x: f.x + v.x, y: f.y + v.y }; };
  for (const t of f.teile) {
    const p = t.p.map(welt);
    if (!t.offen) g.fillStyle(STIL[t.f]).fillPoints(p.map(q => ({ x: q.x + VERSATZ.x * m * .8, y: q.y + VERSATZ.y * m * .8 })), true);
    g.lineStyle((t.offen ? 2 : 3) * m, STIL.stift).strokePoints(p, !t.offen, !t.offen);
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
