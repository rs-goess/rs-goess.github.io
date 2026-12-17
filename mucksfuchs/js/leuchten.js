/* Leuchten: macht aus der Papiercollage einen Leuchtkasten bei Nacht.
   Kein weißer Rand, dafür Licht von hinten: oben eine warme Kante, unten eine dunkle, dazwischen weiche Schatten.
   Tiere behalten ihre Zeichnung und bekommen Nachtfarben. Landschaftsblätter setzen fest = true und mischen selbst. */
(function () {
  'use strict';
  const P = Papier, r1 = n => Math.round(n * 10) / 10; let nr = 0;
  const grenzen = d => { const z = d.match(/-?\d+(\.\d+)?/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i + 1 < z.length; i += 2) { a = Math.min(a, z[i]); c = Math.max(c, z[i]); b = Math.min(b, z[i + 1]); e = Math.max(e, z[i + 1]); } return [a, b, c, e]; };

  P.Bogen.prototype.form = function (d, farbe, o) {
    o = Object.assign({ rand: 3.5, schatten: 1, innen: '', licht: 1, glut: [] }, o);
    const id = 'n' + (++nr), b = grenzen(d), s = o.schatten, gr = Math.min(b[2] - b[0], b[3] - b[1]), m = 6 + s * 20; this._merk(b, m);
    if (s) this.defs += `<filter id="f${id}" filterUnits="userSpaceOnUse" x="${b[0] - m}" y="${b[1] - m}" width="${b[2] - b[0] + 2 * m}" height="${b[3] - b[1] + 2 * m}" color-interpolation-filters="sRGB"><feDropShadow dx="${r1(s * .8)}" dy="${r1(1 + s * 4)}" stdDeviation="${r1(1 + s * 4)}" flood-color="#02040f" flood-opacity=".6"/></filter>`;
    let g = `<g${s ? ` filter="url(#f${id})"` : ''}><path d="${d}" fill="${farbe}"/>`;
    this.defs += `<clipPath id="c${id}"><path d="${d}"/></clipPath>`;
    g += `<g clip-path="url(#c${id})">${o.innen}`;
    o.glut.forEach(([x, y, r, deck, f], i) => { this.defs += `<radialGradient id="g${id}${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${f}" stop-opacity="${deck}"/><stop offset=".5" stop-color="${f}" stop-opacity="${deck * .36}"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient>`; g += `<path d="${d}" fill="url(#g${id}${i})"/>`; });
    if (o.licht && gr > 7) { const k = Math.min(2.6, .9 + gr / 70); g += `<path d="${d}" fill="none" stroke="#04071a" stroke-width="${r1(k * 4)}" opacity="${.34 * o.licht}" transform="translate(0 ${r1(-k * 1.2)})"/><path d="${d}" fill="none" stroke="#ffe2b0" stroke-width="${r1(k * 1.7)}" opacity="${.72 * o.licht}" transform="translate(${r1(k * .3)} ${r1(k * 1.1)})"/>`; }
    this.svg += g + '</g></g>'; return this;
  };

  /* Nachtfarben: halb die eigene Farbe, halb eine Leiter von Tintenblau nach Kerzenlicht */
  const LEITER = [[0, 13, 20, 58], [.28, 52, 62, 122], [.5, 178, 112, 96], [.74, 255, 190, 122], [1, 255, 241, 208]], merk = new Map();
  function nacht(hex) {
    if (merk.has(hex)) return merk.get(hex); const h = hex.length === 4 ? '#' + [...hex.slice(1)].map(c => c + c).join('') : hex, c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), l = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255;
    const i = Math.max(1, LEITER.findIndex(s => s[0] >= l)), a = LEITER[i - 1], b = LEITER[i], q = (l - a[0]) / (b[0] - a[0]), neu = c.map((v, k) => Math.round(Math.min(255, v * .5 + (a[k + 1] + (b[k + 1] - a[k + 1]) * q) * .54)));
    const aus = '#' + neu.map(v => v.toString(16).padStart(2, '0')).join(''); merk.set(hex, aus); return aus;
  }
  const backen = P.backen;
  P.backen = function (bogen, canvas, mass) {
    if (!bogen.fest && !bogen.malen && !bogen.getoent) { bogen.getoent = true; bogen.svg = bogen.svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, f => f === '#ffe2b0' || f === '#04071a' ? f : nacht(f)); }
    return backen(bogen, canvas, mass);
  };

  /* Ein Landschaftsblatt */
  function blatt(saat) { const b = new P.Bogen(saat); b.fest = true; return b; }
  /* Lichthof: wird direkt gemalt. flecken: [x, y, rx, ry, farbe 'r,g,b', deck] */
  function schein(flecken, kern) {
    const box = [1e9, 1e9, -1e9, -1e9]; flecken.forEach(([x, y, a, b]) => { box[0] = Math.min(box[0], x - a); box[1] = Math.min(box[1], y - b); box[2] = Math.max(box[2], x + a); box[3] = Math.max(box[3], y + b); });
    return { box, masse: () => box.map(Math.round), malen(c, mass) {
      const [x0, y0, x1, y1] = this.masse(), m = mass * .6; c.width = Math.max(1, Math.round((x1 - x0) * m)); c.height = Math.max(1, Math.round((y1 - y0) * m)); c.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`;
      const g = c.getContext('2d'); g.scale(m, m); g.translate(-x0, -y0);
      flecken.forEach(([x, y, a, b, f, d]) => { g.save(); g.translate(x, y); g.scale(a, b); const v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, `rgba(${f},${d})`); v.addColorStop(.35, `rgba(${f},${d * .42})`); v.addColorStop(.7, `rgba(${f},${d * .1})`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(-1, -1, 2, 2); g.restore(); });
      if (kern) kern(g);
    } };
  }
  window.Leuchten = { blatt, schein, nacht };
})();
