/* Papier: schneidet Formen aus, gibt ihnen weißen Rand, Schatten und Papierkorn.
   Alles wird als SVG gezeichnet und danach einmal in ein Canvas gebacken.
   Beim Spielen bewegt der Browser nur noch fertige Bilder. Das schont alte PCs. */
(function () {
  'use strict';
  const RAND = '#fffdf7';

  function zufall(saat) {
    let a = saat >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const r1 = n => Math.round(n * 10) / 10;

  /* Scherenschnitt: gerade Kanten bekommen kleine Knicke wie von Hand geschnitten. */
  function schnitt(punkte, rnd, o) {
    o = Object.assign({ zitter: 1.4, schritt: 70, zu: true }, o);
    const aus = [];
    const n = punkte.length, ende = o.zu ? n : n - 1;
    for (let i = 0; i < ende; i++) {
      const a = punkte[i], b = punkte[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const k = Math.max(1, Math.round(l / o.schritt));
      const nx = -dy / l, ny = dx / l;
      aus.push([a[0] + (rnd() - .5) * o.zitter, a[1] + (rnd() - .5) * o.zitter]);
      for (let j = 1; j < k; j++) {
        const t = (j + (rnd() - .5) * .5) / k, v = (rnd() - .5) * 2 * o.zitter;
        aus.push([a[0] + dx * t + nx * v, a[1] + dy * t + ny * v]);
      }
    }
    if (!o.zu) aus.push(punkte[n - 1]);
    return 'M' + aus.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + (o.zu ? 'Z' : '');
  }

  /* Weiche Linie durch alle Punkte (Catmull-Rom). */
  function weich(p, zu) {
    const n = p.length, at = i => zu ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    let d = 'M' + r1(p[0][0]) + ' ' + r1(p[0][1]);
    for (let i = 0; i < (zu ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r1).join(' ');
    }
    return d + (zu ? 'Z' : '');
  }

  /* Laubkrone: unregelmäßiger runder Ausschnitt. */
  function krone(cx, cy, rx, ry, rnd, zacken, tiefe) {
    const p = [], n = zacken || 14, t = tiefe == null ? .1 : tiefe;
    for (let i = 0; i < n; i++) {
      const w = (i + (rnd() - .5) * .45) / n * Math.PI * 2, r = 1 + (i % 2 ? -t : t) * (.5 + rnd());
      p.push([cx + Math.cos(w) * rx * r, cy + Math.sin(w) * ry * r]);
    }
    return weich(p, true);
  }

  /* Wolle: lauter kleine Bögen nach außen. */
  function wolle(cx, cy, rx, ry, rnd, n) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const w = (i + (rnd() - .5) * .35) / n * Math.PI * 2, r = 1 + (rnd() - .5) * .05;
      p.push([cx + Math.cos(w) * rx * r, cy + Math.sin(w) * ry * r]);
    }
    let d = 'M' + r1(p[0][0]) + ' ' + r1(p[0][1]);
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1], h = .42 + rnd() * .16;
      const ox = dy * h, oy = -dx * h;
      d += 'C' + [a[0] + ox, a[1] + oy, b[0] + ox, b[1] + oy, b[0], b[1]].map(r1).join(' ');
    }
    return d + 'Z';
  }

  function grenzen(d) {
    const z = d.match(/-?\d+(\.\d+)?/g).map(Number);
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (let i = 0; i + 1 < z.length; i += 2) {
      a = Math.min(a, z[i]); c = Math.max(c, z[i]); b = Math.min(b, z[i + 1]); e = Math.max(e, z[i + 1]);
    }
    return [a, b, c, e];
  }

  /* Bogen: ein Blatt, auf das Formen geklebt werden. */
  let nummer = 0;
  class Bogen {
    constructor(saat, rahmen) {
      this.rnd = zufall(saat); this.defs = ''; this.svg = ''; this.box = null; this.rahmen = rahmen || null;
    }
    _merk(b, m) {
      const x = this.box || (this.box = [1e9, 1e9, -1e9, -1e9]);
      x[0] = Math.min(x[0], b[0] - m); x[1] = Math.min(x[1], b[1] - m);
      x[2] = Math.max(x[2], b[2] + m); x[3] = Math.max(x[3], b[3] + m);
    }
    /* Eine ausgeschnittene Form. o: rand, schatten (0–3), innen (SVG, das in der Form bleibt). */
    form(d, farbe, o) {
      o = Object.assign({ rand: 3.5, schatten: 1, innen: '', licht: 1 }, o);
      const id = 'p' + (++nummer), b = grenzen(d), m = o.rand + 7 + o.schatten * 17;
      this._merk(b, m);
      if (o.schatten) {
        const s = o.schatten;
        this.defs += `<filter id="f${id}" filterUnits="userSpaceOnUse" x="${b[0] - m}" y="${b[1] - m}" width="${b[2] - b[0] + 2 * m}" height="${b[3] - b[1] + 2 * m}" color-interpolation-filters="sRGB">` +
          `<feGaussianBlur in="SourceAlpha" stdDeviation="${1.1 + s * 2.7}" result="w"/><feOffset in="w" dx="${.8 + s * 3.2}" dy="${1.2 + s * 4}" result="v"/>` +
          `<feFlood flood-color="#2b2130" flood-opacity="${.36 + s * .04}"/><feComposite in2="v" operator="in" result="t"/><feMerge><feMergeNode in="t"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
      }
      let s = `<g${o.schatten ? ` filter="url(#f${id})"` : ''}>`;
      if (o.rand) {
        const vx = r1((this.rnd() - .5) * o.rand * .5), vy = r1((this.rnd() - .5) * o.rand * .5);
        s += `<path d="${d}" fill="${RAND}" stroke="${RAND}" stroke-width="${o.rand * 2}" stroke-linejoin="round" transform="translate(${vx} ${vy})"/>`;
      }
      s += `<path d="${d}" fill="${farbe}"/>`;
      /* Licht von links oben: helle Kante, dunkle Gegenkante und ein weicher Verlauf über die Form */
      const gross = Math.min(b[2] - b[0], b[3] - b[1]) > 9 && o.licht;
      if (o.innen || gross) {
        this.defs += `<clipPath id="c${id}"><path d="${d}"/></clipPath>`;
        s += `<g clip-path="url(#c${id})">${o.innen}`;
        if (gross) {
          if (!this.sonne) {
            this.sonne = 'l' + id;
            this.defs += `<linearGradient id="${this.sonne}" x1=".1" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".34"/><stop offset=".42" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".56" stop-color="#2a1d3c" stop-opacity="0"/><stop offset="1" stop-color="#2a1d3c" stop-opacity=".3"/></linearGradient>`;
          }
          const k = Math.min(2.4, 1 + Math.min(b[2] - b[0], b[3] - b[1]) / 60);
          s += `<path d="${d}" fill="url(#${this.sonne})" opacity="${o.licht}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${r1(k * 1.5)}" opacity="${.42 * o.licht}" transform="translate(${r1(k * .7)} ${r1(k * .9)})"/><path d="${d}" fill="none" stroke="#2a1d3c" stroke-width="${r1(k * 1.8)}" opacity="${.26 * o.licht}" transform="translate(${r1(-k * .7)} ${r1(-k * .9)})"/>`;
        }
        s += '</g>';
      }
      this.svg += s + '</g>';
      return this;
    }
    roh(svg, box) { this.svg += svg; if (box) this._merk(box, 2); return this; }
    vieleck(pkt, farbe, o) { return this.form(schnitt(pkt, this.rnd, o), farbe, o); }
    strich(pkt, farbe, breite, o) {
      o = Object.assign({ zitter: .8, deck: 1, strichel: '' }, o);
      const d = schnitt(pkt, this.rnd, { zu: false, zitter: o.zitter, schritt: o.schritt || 40 });
      return `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="${o.strichel ? 'butt' : 'round'}" stroke-linejoin="round" opacity="${o.deck}"${o.strichel ? ` stroke-dasharray="${o.strichel}"` : ''}/>`;
    }
    masse() { return this.rahmen || this.box.map((v, i) => i < 2 ? Math.floor(v) : Math.ceil(v)); }
  }

  /* Papierkorn: eine Kachel mit feinem Rauschen und ein paar Fasern. */
  let korn = null;
  function kornKachel() {
    if (korn) return korn;
    const g = 512, c = document.createElement('canvas'), rnd = zufall(77);
    c.width = c.height = g;
    const x = c.getContext('2d'), bild = x.createImageData(g, g);
    for (let i = 0; i < bild.data.length; i += 4) {
      const v = rnd() - .5, h = v > 0 ? 255 : 40;
      bild.data[i] = h; bild.data[i + 1] = h; bild.data[i + 2] = h * .95; bild.data[i + 3] = Math.abs(v) * 34;
    }
    x.putImageData(bild, 0, 0);
    for (let i = 0; i < 420; i++) {
      const a = rnd() * g, b = rnd() * g, w = rnd() * 6.28, l = 5 + rnd() * 15;
      x.strokeStyle = rnd() > .5 ? 'rgba(255,255,250,.16)' : 'rgba(70,50,35,.11)';
      x.lineWidth = .6 + rnd() * .7; x.beginPath(); x.moveTo(a, b);
      x.quadraticCurveTo(a + Math.cos(w) * l * .6 + 3, b + Math.sin(w) * l * .6 - 2, a + Math.cos(w) * l, b + Math.sin(w) * l); x.stroke();
    }
    return (korn = c);
  }

  /* Backen: SVG → Canvas in der Auflösung, die gerade gebraucht wird. */
  function backen(bogen, canvas, mass) {
    if (bogen.malen) { bogen.malen(canvas, mass); return Promise.resolve(); }      // andere Welten malen selbst
    const [x0, y0, x1, y1] = bogen.masse(), w = x1 - x0, h = y1 - y0;
    const pw = Math.max(1, Math.round(w * mass)), ph = Math.max(1, Math.round(h * mass));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${x0} ${y0} ${w} ${h}"><defs>${bogen.defs}</defs>${bogen.svg}</svg>`;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    return new Promise((ja, nein) => {
      const b = new Image();
      b.onload = () => {
        canvas.width = pw; canvas.height = ph;
        canvas.style.cssText = `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
        const x = canvas.getContext('2d');
        x.drawImage(b, 0, 0, pw, ph);
        x.globalCompositeOperation = 'source-atop';
        x.fillStyle = x.createPattern(kornKachel(), 'repeat');
        x.fillRect(0, 0, pw, ph);
        URL.revokeObjectURL(url); ja();
      };
      b.onerror = () => { URL.revokeObjectURL(url); nein(new Error('Eine Zeichnung enthält einen SVG-Fehler.')); };
      b.src = url;
    });
  }

  window.Papier = { RAND, zufall, schnitt, weich, krone, wolle, Bogen, backen };
})();
