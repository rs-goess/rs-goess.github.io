/* Wachs: malt wie mit Wachsmalkreide auf rauem Papier. Stilregeln: „Crayon Picture Book“ aus Lemo-Opuscar.
   Kern: Wachs haftet nur auf den Spitzen des Papierkorns. Wie tief es reicht, bestimmt der Druck (Deckkraft des Strichs).
   Ein Blatt sammelt Malschritte und wird wie ein Papier-Bogen einmal in ein Canvas gebacken. */
(function () {
  'use strict';
  const P = Papier, PAPIER = '#f6f0e1', STRICH = '#2f2a4d';   // Umrisse dunkelviolett, nie schwarz

  /* ---------- Papierkorn als Kachel: Höhe 0–1 ---------- */
  const G = 512; let zahn = null;
  function korn() {
    if (zahn) return zahn;
    const r = P.zufall(5), oktave = (n) => { const g = new Float32Array(n * n).map(() => r()); return (x, y) => {
      const u = x / G * n, v = y / G * n, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), q = (k, l) => g[(l % n) * n + k % n];
      return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; }; };
    const a = oktave(256), b = oktave(128), c = oktave(64); zahn = new Float32Array(G * G);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) zahn[y * G + x] = a(x, y) * .5 + b(x, y) * .32 + c(x, y) * .18;
    const s = Float32Array.from(zahn).sort(); // auf gleichmäßige Verteilung strecken
    const lo = s[Math.floor(s.length * .02)], hi = s[Math.floor(s.length * .98)];
    for (let i = 0; i < zahn.length; i++) zahn[i] = Math.max(0, Math.min(1, (zahn[i] - lo) / (hi - lo)));
    return zahn;
  }
  /* Deckkraft → Wachs auf dem Korn */
  function hafte(x, w, h) {
    const bild = x.getImageData(0, 0, w, h), d = bild.data, z = korn();
    for (let y = 0, i = 3; y < h; y++) { const zeile = (y & 511) * G; for (let k = 0; k < w; k++, i += 4) {
      const a = d[i]; if (!a) continue;
      const v = (a / 255 * 1.32 + z[zeile + (k & 511)] - 1) * 3.6; d[i] = v <= 0 ? 0 : v >= 1 ? 248 : v * 248;
    } }
    x.putImageData(bild, 0, 0);
  }

  /* ---------- Kurven zu Punktlisten ---------- */
  function kurve(p, zu) {
    const n = p.length, at = i => zu ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))], aus = [];
    for (let i = 0; i < (zu ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), k = Math.max(3, Math.min(12, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 7)));
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; aus.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t3))); }
    }
    if (!zu) aus.push(p[n - 1]); return aus;
  }
  const oval = (x, y, rx, ry, n) => Array.from({ length: n || 18 }, (_, i) => { const w = i / (n || 18) * Math.PI * 2; return [x + Math.cos(w) * rx, y + Math.sin(w) * (ry == null ? rx : ry)]; });
  const eckig = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];

  class Blatt {
    constructor(saat, rahmen) { this.saat = saat; this.rahmen = rahmen || null; this.schritte = []; this.box = null; }
    _merk(p, m) { const b = this.box || (this.box = [1e9, 1e9, -1e9, -1e9]); p.forEach(([x, y]) => { b[0] = Math.min(b[0], x - m); b[1] = Math.min(b[1], y - m); b[2] = Math.max(b[2], x + m); b[3] = Math.max(b[3], y + m); }); }
    /* Fläche: Papier bleibt darunter weiß, dann Schraffur, dann Umriss.
       o: weich, strich (Farbe|null), dick, druck, breit, winkel, lagen, unter (Grundton), ueber (Übermalen), papier */
    flaeche(p, farbe, o) {
      o = Object.assign({ weich: false, strich: STRICH, dick: 3.4, druck: .8, breit: 8, winkel: -.62, lagen: 1, ueber: 2, papier: PAPIER, unter: .42 }, o);
      const q = o.weich ? kurve(p, true) : p; this._merk(q, o.dick + 8); this.schritte.push({ art: 'f', p: q, farbe, o }); return this;
    }
    rund(x, y, rx, ry, farbe, o) { return this.flaeche(oval(x, y, rx, ry), farbe, Object.assign({ weich: true }, o)); }
    kasten(x, y, b, h, farbe, o) { return this.flaeche(eckig(x, y, b, h), farbe, o); }
    linie(p, farbe, dick, o) {
      o = Object.assign({ weich: true, druck: .86, spitz: true }, o); const q = o.weich && p.length > 2 ? kurve(p) : p;
      this._merk(q, dick + 4); this.schritte.push({ art: 'l', p: q, farbe: farbe || STRICH, dick: dick || 3.4, o }); return this;
    }
    /* Wasserfarbe: perlt vom Wachs ab, deshalb kommt sie unter alle Striche */
    lasur(p, farbe, deck) { this.schritte.push({ art: 'w', p, farbe, deck }); return this; }
    loch(p, weich) { this.schritte.push({ art: 'x', p: weich ? kurve(p, true) : p }); return this; }
    schrift(text, x, y, gr, farbe, o) { this._merk([[x - 4, y - gr], [x + text.length * gr * .62, y + gr * .3]], 4); this.schritte.push({ art: 't', text, x, y, gr, farbe, o: o || {} }); return this; }
    masse() { return this.rahmen || this.box.map((v, i) => i < 2 ? Math.floor(v) : Math.ceil(v)); }

    malen(canvas, mass) {
      const [x0, y0, x1, y1] = this.masse(), w = x1 - x0, h = y1 - y0, pw = Math.max(1, Math.round(w * mass)), ph = Math.max(1, Math.round(h * mass));
      const r = P.zufall(this.saat), neu = () => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(mass, 0, 0, mass, -x0 * mass, -y0 * mass); x.lineCap = x.lineJoin = 'round'; return x; };
      const grund = neu(), wachs = neu();
      const weg = p => { const q = new Path2D(); p.forEach((a, i) => i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])); q.closePath(); return q; };
      /* ein Kreidestrich: zittert leicht, wechselt Breite und Druck */
      const zug = (x, p, dick, druck, spitz) => {
        const ph1 = r() * 6, ph2 = r() * 6, amp = Math.min(1.5, .35 + dick * .16), aus = []; let z = 0;
        const setz = (x, y) => aus.push([x + Math.sin(z * .06 + ph1) * amp, y + Math.cos(z * .075 + ph2) * amp]); setz(p[0][0], p[0][1]);
        for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 14)); for (let j = 1; j <= n; j++) { z += l / n; setz(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n); } }
        for (let k = 1; k < aus.length; k++) {
          const rand = spitz ? Math.min(1, .55 + Math.min(k, aus.length - k) * .22) : 1;
          x.globalAlpha = Math.max(.05, druck * (.9 + .16 * Math.sin(k * .9 + ph1))); x.lineWidth = dick * rand * (.92 + .16 * Math.sin(k * .55 + ph2));
          x.beginPath(); x.moveTo(aus[k - 1][0], aus[k - 1][1]); x.lineTo(aus[k][0], aus[k][1]); x.stroke();
        }
        x.globalAlpha = 1;
      };
      /* Schraffur: Zeilen quer durch die Form, mit kleinem Übermalen über den Rand */
      const schraffur = (p, farbe, o, winkel, druck) => {
        const c = Math.cos(-winkel), s = Math.sin(-winkel), q = p.map(([x, y]) => [x * c - y * s, x * s + y * c]), ys = q.map(a => a[1]), oben = Math.min(...ys), unten = Math.max(...ys);
        const zur = (x, y) => [x * c + y * s, -x * s + y * c]; wachs.strokeStyle = farbe; wachs.lineCap = 'round';
        for (let y = oben + o.breit * .35; y < unten; y += o.breit * (.74 + r() * .2)) {
          const t = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[1] <= y) !== (b[1] <= y)) t.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
          t.sort((a, b) => a - b);
          for (let i = 0; i + 1 < t.length; i += 2) {
            const a = t[i] - (r() * 1.6 - .5) * o.ueber + o.breit * .3, b = t[i + 1] + (r() * 1.6 - .5) * o.ueber - o.breit * .3; if (b - a < .5) continue;
            const n = Math.max(1, Math.round((b - a) / 110)), dy = (r() - .5) * o.breit * .4; let vx = a, vy = y;
            for (let k = 1; k <= n; k++) { const nx = a + (b - a) * k / n, ny = y + dy * k / n + (r() - .5) * 1.4, A = zur(vx, vy), B = zur(nx, ny);
              wachs.globalAlpha = druck * (.86 + r() * .26); wachs.lineWidth = o.breit * (.9 + r() * .3); wachs.beginPath(); wachs.moveTo(A[0], A[1]); wachs.lineTo(B[0], B[1]); wachs.stroke(); vx = nx; vy = ny; }
          }
        }
        wachs.globalAlpha = 1;
      };
      for (const z of this.schritte) {
        if (z.art === 'f') {
          const q = weg(z.p), o = z.o;
          wachs.globalCompositeOperation = 'destination-out'; wachs.fill(q); wachs.globalCompositeOperation = 'source-over';
          if (o.papier) { grund.globalAlpha = 1; grund.fillStyle = o.papier; grund.fill(q); if (farbe_(z.farbe)) { grund.globalAlpha = o.unter; grund.fillStyle = z.farbe; grund.fill(q); } grund.globalAlpha = 1; }
          if (farbe_(z.farbe)) for (let l = 0; l < o.lagen; l++) schraffur(z.p, z.farbe, o, o.winkel + (l ? 1.15 : 0), o.druck * (l ? .62 : 1));
          if (o.strich) { wachs.strokeStyle = o.strich; zug(wachs, [...z.p, z.p[0], z.p[Math.min(1, z.p.length - 1)]], o.dick, .95, false); }
        } else if (z.art === 'l') { wachs.strokeStyle = z.farbe; zug(wachs, z.p, z.dick, z.o.druck, z.o.spitz); }
        else if (z.art === 'w') { const q = weg(z.p); for (let i = 0; i < 3; i++) { grund.save(); grund.translate((r() - .5) * 7, (r() - .5) * 7); grund.globalAlpha = z.deck / 3; grund.fillStyle = z.farbe; grund.fill(q); grund.restore(); } }
        else if (z.art === 'x') { const q = weg(z.p); [grund, wachs].forEach(x => { x.globalCompositeOperation = 'destination-out'; x.fill(q); x.globalCompositeOperation = 'source-over'; }); }
        else if (z.art === 't') { wachs.save(); wachs.translate(z.x, z.y); wachs.rotate(z.o.dreh || 0); wachs.font = `${z.gr}px Kreide, Bricolage, sans-serif`; wachs.fillStyle = z.farbe; wachs.globalAlpha = z.o.druck || .85; wachs.fillText(z.text, 0, 0); wachs.restore(); }
      }
      wachs.setTransform(1, 0, 0, 1, 0, 0); hafte(wachs, pw, ph);
      canvas.width = pw; canvas.height = ph; canvas.style.cssText = `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
      const x = canvas.getContext('2d'); x.drawImage(grund.canvas, 0, 0); x.drawImage(wachs.canvas, 0, 0);
    }
  }
  const farbe_ = f => f && f !== 'none';

  /* Zwei Fassungen mit verschiedenem Zufall: ergibt das Zittern der Figuren. */
  function doppelt(saat, male) { const a = new Blatt(saat), b = new Blatt(saat + 5000); male(a); male(b); a.box = b.box = [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(a.box[i], b.box[i])); a.zwilling = b; return a; }

  window.Wachs = { Blatt, doppelt, kurve, oval, eckig, hafte, PAPIER, STRICH };
})();
