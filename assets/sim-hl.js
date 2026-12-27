/* Zeichenhilfen für die Simulationen zu Halbleitern, Diode und Solarzelle (9b, Stand 27.12.2026).
   Nach assets/sim.js und assets/sim-em.js laden. Genutzt von p9/sim-3-12, sim-3-13 und sim-3-14.
   Einheitlich: Elektronen hellblau, Löcher als leere, orange gestrichelte Kreise, Elektronenstrom von − nach +.
   HL.kristall({ … }) ist das Siliziumgitter mit beweglichen Elektronen und Löchern:
     spalten, zeilen, x, y (erstes Atom), dx, dy; feld: 0 oder 1 (Minuspol links, Elektronen wandern nach rechts)
     paare: gewünschte Zahl der Elektron-Loch-Paare · licht: neue Paare nur durch Licht (von Höhe lichtY aus)
     fremd: { 'spalte,zeile': 'P' … } · lauf(dt), bild(), schritt() (ein Elektron rückt nach) */
var HL = (function () {
  'use strict';
  var p = SIM.p, t = SIM.text, OR = '#D9731A', DR = '#4A5560';
  var stil = document.createElement('style');
  stil.textContent = '.tippRahmen{fill:rgba(255,210,63,.18);stroke:#E8822A;stroke-width:2.5;stroke-dasharray:6 5;cursor:pointer}.anz{font-size:25px;font-weight:bold;fill:#D7F7D0;font-variant-numeric:tabular-nums}';
  document.head.appendChild(stil);
  var zufall = function (a, b) { return a + Math.random() * (b - a); };
  /* ---------- Teilchen ---------- */
  var loch = function (x, y, r) {   /* leerer, gestrichelter Kreis */
    r = r || 6.5; var u = p(2 * Math.PI * r / 12);
    return '<circle cx="' + p(x) + '" cy="' + p(y) + '" r="' + r + '" fill="#fff" stroke="' + OR + '" stroke-width="2.8" stroke-dasharray="' + p(u * 1.25) + ' ' + p(u * 0.75) + '"/>';
  };
  var licht = function (x, y, dx, dy) {   /* kurzes Lichtpaket, Spitze bei x, y, Flugrichtung dx, dy (Länge 1) */
    var d = 'M', i; for (i = 0; i <= 12; i++) { var l = 30 - i * 2.2, q = Math.sin(i * 1.05) * 4.5; d += (i ? 'L' : '') + p(x - dx * l - dy * q) + ' ' + p(y - dy * l + dx * q); }
    return '<path d="' + d + '" fill="none" stroke="#E39A00" stroke-width="2.8"/>' + EM.pfeil(x - dx * 9, y - dy * 9, x, y, '#E39A00', 3);
  };
  /* ---------- Bauteile ---------- */
  var draht = function (pts) { return EM.zug(pts, DR, 3); };
  /* Diode, Mitte x, y. w: Richtung des Pfeils in Grad (0 = nach rechts). led: Farbe der LED, hell 0 bis 1, kaputt; farbe: Füllung ohne LED */
  var diode = function (x, y, w, o) {
    o = o || {}; var g = o.gr || 1, s = '';
    if (o.led && o.hell > 0.02) s += '<circle cx="' + x + '" cy="' + y + '" r="' + p(22 * g + 26 * Math.min(1.4, o.hell)) + '" fill="' + o.led + '" opacity="' + p(0.15 + 0.35 * Math.min(1, o.hell)) + '"/>';
    s += '<g transform="translate(' + x + ' ' + y + ') rotate(' + w + ') scale(' + g + ')"><path d="M-32 0H32" stroke="' + DR + '" stroke-width="' + p(3 / g) + '"/><path d="M-15 -17V17L15 0Z" fill="' + (o.kaputt ? '#4b4b4b' : o.led || o.farbe || '#fff') + '" stroke="#1f2f3d" stroke-width="2.6" stroke-linejoin="round"/><path d="M15 -18V18" stroke="#1f2f3d" stroke-width="4"/>';
    if (o.led) s += '<path d="M2 -20L12 -33M7 -32.5L12 -33L12.5 -28M13 -20L23 -33M18 -32.5L23 -33L23.5 -28" fill="none" stroke="#1f2f3d" stroke-width="2"/>';
    return s + '</g>';
  };
  var lampe = function (x, y, hell, r) {
    r = r || 20; var q = r * 0.7;
    return (hell > 0.02 ? '<circle cx="' + x + '" cy="' + y + '" r="' + p(r + 24 * hell) + '" fill="#FFD23F" opacity="' + p(0.2 + 0.35 * hell) + '"/>' : '') +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (hell > 0.02 ? 'rgb(255,' + Math.round(245 - 25 * hell) + ',' + Math.round(225 - 140 * hell) + ')' : '#fff') + '" stroke="#1f2f3d" stroke-width="2.6"/><path d="M' + p(x - q) + ' ' + p(y - q) + 'L' + p(x + q) + ' ' + p(y + q) + 'M' + p(x - q) + ' ' + p(y + q) + 'L' + p(x + q) + ' ' + p(y - q) + '" stroke="#1f2f3d" stroke-width="2.6"/>';
  };
  var widerstand = function (x, y, text) { return '<rect x="' + (x - 38) + '" y="' + (y - 14) + '" width="76" height="28" fill="#fff" stroke="#1f2f3d" stroke-width="2.6"/>' + (text ? t(x, y - 24, text, 'lbl') : ''); };
  /* Messgerät mit Ziffern: Mitte x, y */
  var anzeige = function (x, y, zeichen, wert, b) {
    b = b || 128;
    return '<rect x="' + (x - b / 2) + '" y="' + (y - 23) + '" width="' + b + '" height="46" rx="9" fill="#2B3A44" stroke="#1f2f3d" stroke-width="2"/><circle cx="' + (x - b / 2 + 20) + '" cy="' + y + '" r="13" fill="#fff"/>' + t(x - b / 2 + 20, y + 6.5, zeichen, 'lbl fett').replace('class=', 'style="font-size:18px" class=') + '<text x="' + (x + b / 2 - 9) + '" y="' + (y + 9) + '" class="anz" text-anchor="end">' + wert + '</text>';
  };
  /* Zeigergerät ohne Zahlen, wert 0 bis 1 */
  var zeiger = function (x, y, wert, name) {
    var a = (-50 + 100 * SIM.clamp(wert, 0, 1)) * Math.PI / 180, i, s = '<rect x="' + (x - 62) + '" y="' + (y - 44) + '" width="124" height="88" rx="10" fill="#fff" stroke="#1f2f3d" stroke-width="2.4"/>', d = '';
    for (i = 0; i <= 5; i++) { var b = (-50 + 20 * i) * Math.PI / 180; d += 'M' + p(x + 58 * Math.sin(b)) + ' ' + p(y + 26 - 58 * Math.cos(b)) + 'L' + p(x + 50 * Math.sin(b)) + ' ' + p(y + 26 - 50 * Math.cos(b)); }
    return s + '<path d="' + d + '" stroke="#5f6b74" stroke-width="2"/><path d="M' + x + ' ' + (y + 26) + 'L' + p(x + 54 * Math.sin(a)) + ' ' + p(y + 26 - 54 * Math.cos(a)) + '" stroke="#D62828" stroke-width="3"/><circle cx="' + x + '" cy="' + (y + 26) + '" r="5" fill="#1f2f3d"/>' + t(x - 52, y + 38, 'A', 'lbl fett', 'start') + (name ? t(x, y + 66, name, 'lblk') : '');
  };
  var achsen = function (x, y, b, h, xt, yt) { return EM.pfeil(x, y, x, y - h - 14, '#5f6b74', 2) + EM.pfeil(x, y, x + b + 14, y, '#5f6b74', 2) + t(x + b + 14, y + 26, xt, 'lblk', 'end') + t(x - 6, y - h - 22, yt, 'lblk', 'start'); };
  /* Kleine Tabelle: spalten [[Text, x], …] mit x ab der linken Kante, zeilen [[…], …] */
  var tabelle = function (x, y, b, spalten, zeilen, hoch) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + b + '" height="' + (34 + hoch * 28) + '" rx="8" fill="#fff" stroke="#c3ccd3" stroke-width="1.6"/><path d="M' + x + ' ' + (y + 34) + 'H' + (x + b) + '" stroke="#c3ccd3" stroke-width="1.6"/>';
    spalten.forEach(function (q) { s += t(x + q[1], y + 24, q[0], 'lblk fett'); });
    zeilen.forEach(function (z, i) { z.forEach(function (w, k) { s += t(x + spalten[k][1], y + 55 + i * 28, w, 'lblk'); }); });
    return s;
  };
  /* ---------- Kristallgitter ---------- */
  var FA = { Si: ['#E3E8EC', '#7d8a94'], P: ['#E9D3F2', '#8E3BA6'], As: ['#E9D3F2', '#8E3BA6'], B: ['#FBE0C4', '#C2410C'], Al: ['#FBE0C4', '#C2410C'] };
  function kristall(o) {
    var K = Object.assign({ feld: 0, paare: 0, zittern: 0, fremd: {}, licht: false, lichtY: 0, wechsel: 2.6, e: [], l: [], zu: [], ph: [], blitz: [], uhr: 0, warte: 0, zeit: 0 }, o), B = [], N = {}, c, r;
    var L = K.x - 30, R = K.x + (K.spalten - 1) * K.dx + 30, O = K.y - 24, U = K.y + (K.zeilen - 1) * K.dy + 24;
    K.kante = [L, R, O, U];
    for (r = 0; r < K.zeilen; r++) for (c = 0; c < K.spalten; c++) {
      if (c < K.spalten - 1) B.push({ a: [c, r], b: [c + 1, r] });
      if (r < K.zeilen - 1) B.push({ a: [c, r], b: [c, r + 1] });
    }
    B.forEach(function (b, i) { [b.a, b.b].forEach(function (q) { (N[q] = N[q] || []).push(i); }); b.x = K.x + (b.a[0] + b.b[0]) / 2 * K.dx; b.y = K.y + (b.a[1] + b.b[1]) / 2 * K.dy; });
    K.b = B;
    var nachbarn = function (i) { return N[B[i].a].concat(N[B[i].b]).filter(function (k) { return k !== i; }); };
    var belegt = function (i) { return K.l.some(function (h) { return h.i === i; }) || K.zu.some(function (z) { return z.nach === i || z.von === i; }) || K.ph.some(function (h) { return h.i === i; }); };
    var frei = function (rand) { var m = []; B.forEach(function (b, i) { if (!belegt(i) && (!rand || (b.a[0] > 0 && b.b[0] < K.spalten - 1))) m.push(i); }); return m.length ? m[Math.floor(Math.random() * m.length)] : -1; };
    K.elektron = function (x, y) { K.e.push({ x: x, y: y, vx: zufall(-40, 40), vy: zufall(-40, 40) }); };
    K.lochBei = function (i) { K.l.push({ i: i, uhr: zufall(0.5, 1.1) }); };
    K.leer = function () { K.e = []; K.l = []; K.zu = []; K.ph = []; K.blitz = []; K.uhr = K.warte = 0; };
    K.paar = function (i) { K.lochBei(i); K.elektron(B[i].x, B[i].y); K.blitz.push({ x: B[i].x, y: B[i].y, t: 0.45 }); };
    /* Loch h: ein Elektron aus einer Nachbarbindung rückt nach. Mit Feld rückt es nach rechts, das Loch wandert nach links. */
    K.ruecke = function (h) {
      var b = B[h.i], m = nachbarn(h.i).filter(function (k) { return !belegt(k); });
      if (K.feld) {
        var li = m.filter(function (k) { return B[k].x < b.x - 1; });
        if (!li.length && b.a[0] === 0) {                       // Kontakt links füllt das Loch, rechts wird ein Elektron abgesaugt
          K.zu.push({ nach: h.i, x: L, y: b.y, u: 0 }); K.l.splice(K.l.indexOf(h), 1);
          var re = []; B.forEach(function (q, k) { if (q.b[0] === K.spalten - 1 && !belegt(k)) re.push(k); });
          if (re.length) { var k = re[Math.floor(Math.random() * re.length)]; K.lochBei(k); K.zu.push({ weg: true, x: B[k].x, y: B[k].y, zx: R, zy: B[k].y, u: 0 }); }
          return true;
        }
        if (li.length) m = li.filter(function (k) { return K.gerade ? B[k].y === b.y || li.length === 1 : true; }).concat(K.gerade ? [] : li);
      }
      if (!m.length) return false;
      var v = m[Math.floor(Math.random() * m.length)];
      K.zu.push({ nach: h.i, von: v, x: B[v].x, y: B[v].y, u: 0, h: h }); h.i = v; h.neu = true; return true;
    };
    K.schritt = function () { if (K.l.length && !K.zu.length) K.ruecke(K.l[0]); };
    K.lauf = function (dt) {
      K.zeit += dt;
      K.zu = K.zu.filter(function (z) { z.u += dt / (K.hopp || 0.45); if (z.u >= 1 && z.h) z.h.neu = false; return z.u < 1; });
      K.blitz = K.blitz.filter(function (b) { b.t -= dt; return b.t > 0; });
      K.e.forEach(function (e) {
        if (e.ziel) { var zx = B[e.ziel.i].x, zy = B[e.ziel.i].y, d = Math.hypot(zx - e.x, zy - e.y), v = 170 * dt; if (d <= v) e.fertig = true; else { e.x += (zx - e.x) / d * v; e.y += (zy - e.y) / d * v; } return; }
        e.vx += zufall(-1, 1) * 420 * dt * 2 - e.vx * 1.2 * dt; e.vy += zufall(-1, 1) * 420 * dt * 2 - e.vy * 1.2 * dt;
        e.x += (e.vx + K.feld * 58) * dt; e.y += e.vy * dt;
        if (e.y < O + 6) { e.y = O + 6; e.vy = Math.abs(e.vy); } if (e.y > U - 6) { e.y = U - 6; e.vy = -Math.abs(e.vy); }
        if (e.x > R - 6) { if (K.feld) e.x = L + 7; else { e.x = R - 6; e.vx = -Math.abs(e.vx); } }
        if (e.x < L + 6) { e.x = L + 6; e.vx = Math.abs(e.vx); }
      });
      K.e = K.e.filter(function (e) { if (e.fertig) K.l.splice(K.l.indexOf(e.ziel), 1); return !e.fertig; });
      if (!K.still) K.l.slice().forEach(function (h) { if (h.fest || h.neu) return; h.uhr -= dt; if (h.uhr <= 0) { h.uhr = K.feld ? zufall(0.35, 0.75) : zufall(0.9, 1.9); K.ruecke(h); } });
      K.ph = K.ph.filter(function (f) { f.y += 330 * dt; if (f.y >= B[f.i].y) { K.paar(f.i); return false; } return true; });
      if (K.fest) return true;                                   // Dotieren: Zahl der Ladungen liegt fest
      K.warte -= dt; K.uhr += dt;
      var n = K.e.filter(function (e) { return !e.ziel; }).length + K.ph.length;
      if (K.warte <= 0) {
        if (n < K.paare) { var i = frei(true); if (i >= 0) { if (K.licht) K.ph.push({ i: i, x: B[i].x, y: K.lichtY }); else K.paar(i); } K.warte = 0.16; }
        else if (n > K.paare || (K.uhr > K.wechsel / Math.max(1, n / 4) && n > 1)) { K.fange(); K.uhr = 0; K.warte = n > K.paare ? 0.12 : 0.5; }
      }
      return true;
    };
    K.fange = function () {                                      // ein Elektron fällt in ein Loch
      var best = null; K.e.forEach(function (e) { if (e.ziel) return; K.l.forEach(function (h) { if (h.fest || h.neu) return; var d = Math.hypot(B[h.i].x - e.x, B[h.i].y - e.y); if (!best || d < best[0]) best = [d, e, h]; }); });
      if (best) { best[1].ziel = best[2]; best[2].fest = true; }
    };
    var ort = function (c, r) { var a = K.zittern, i = c * 7 + r * 13; return [K.x + c * K.dx + a * Math.sin(K.zeit * 17 + i), K.y + r * K.dy + a * Math.cos(K.zeit * 19 + i * 1.7)]; };
    K.ort = ort;
    var paarOrt = function (b, k) { var q = b.a[1] === b.b[1]; return [b.x + (q ? (k ? 7 : -7) : 0), b.y + (q ? 0 : (k ? 7 : -7))]; };
    K.bild = function () {
      var s = '<rect x="' + L + '" y="' + O + '" width="' + (R - L) + '" height="' + (U - O) + '" rx="6" fill="#F1F5F8"/>', d = '', c, r;
      B.forEach(function (b) { var a = ort(b.a[0], b.a[1]), q = ort(b.b[0], b.b[1]); d += 'M' + p(a[0]) + ' ' + p(a[1]) + 'L' + p(q[0]) + ' ' + p(q[1]); });
      for (r = 0; r < K.zeilen; r++) { var a = ort(0, r), q = ort(K.spalten - 1, r); d += 'M' + L + ' ' + p(a[1]) + 'L' + p(a[0]) + ' ' + p(a[1]) + 'M' + p(q[0]) + ' ' + p(q[1]) + 'L' + R + ' ' + p(q[1]); }
      for (c = 0; c < K.spalten; c++) { a = ort(c, 0); q = ort(c, K.zeilen - 1); d += 'M' + p(a[0]) + ' ' + p(a[1]) + 'V' + O + 'M' + p(q[0]) + ' ' + p(q[1]) + 'V' + U; }
      s += '<path d="' + d + '" stroke="#C3CDD5" stroke-width="13" fill="none"/>';
      B.forEach(function (b, i) {
        var weg = K.l.some(function (h) { return h.i === i; }) || K.zu.some(function (z) { return z.nach === i; });
        [0, 1].forEach(function (k) { if (k && weg) return; var q = paarOrt(b, k); s += '<circle cx="' + p(q[0]) + '" cy="' + p(q[1]) + '" r="3.8" fill="#8FD3F4" stroke="#1F6E99" stroke-width="1.2"/>'; });
      });
      for (r = 0; r < K.zeilen; r++) for (c = 0; c < K.spalten; c++) {
        var n = K.fremd[c + ',' + r] || 'Si', f = FA[n]; a = ort(c, r);
        s += '<circle cx="' + p(a[0]) + '" cy="' + p(a[1]) + '" r="' + (n === 'Si' ? 14 : 18) + '" fill="' + f[0] + '" stroke="' + f[1] + '" stroke-width="' + (n === 'Si' ? 1.8 : 3) + '"/><text x="' + p(a[0]) + '" y="' + p(a[1] + 5) + '" text-anchor="middle" style="font-size:' + (n === 'Si' ? 14 : 18) + 'px;font-weight:bold" fill="#33424e">' + n + '</text>';
        if (n !== 'Si' && K.zeigeLadung) s += '<circle cx="' + p(a[0] + 16) + '" cy="' + p(a[1] - 16) + '" r="9.5" fill="' + (f === FA.P || f === FA.As ? '#D8433B' : '#1F6E99') + '"/>' + '<text x="' + p(a[0] + 16) + '" y="' + p(a[1] - 10) + '" text-anchor="middle" style="font-size:18px;font-weight:bold" fill="#fff">' + (f === FA.P || f === FA.As ? '+' : '−') + '</text>';
      }
      K.blitz.forEach(function (b) { s += '<circle cx="' + p(b.x) + '" cy="' + p(b.y) + '" r="' + p(30 - 34 * b.t) + '" fill="none" stroke="#FFC21A" stroke-width="4" opacity="' + p(b.t * 2) + '"/>'; });
      K.l.forEach(function (h) { if (h.neu) return; var q = paarOrt(B[h.i], 1); s += loch(q[0], q[1], K.gross || 7.5); });
      K.zu.forEach(function (z) {
        if (z.weg) { s += EM.elektron(z.x + (z.zx - z.x) * z.u, z.y, 4.5); return; }
        var q = paarOrt(B[z.nach], 1); s += loch(q[0], q[1], K.gross || 7.5) + EM.elektron(z.x + (q[0] - z.x) * z.u, z.y + (q[1] - z.y) * z.u, 4.5);
      });
      K.ph.forEach(function (f) { s += licht(f.x, f.y, 0, 1); });
      K.e.forEach(function (e) { s += EM.elektron(e.x, e.y, 7.5); });
      return s;
    };
    return K;
  }
  return { OR: OR, DR: DR, zufall: zufall, loch: loch, licht: licht, draht: draht, diode: diode, lampe: lampe, widerstand: widerstand, anzeige: anzeige, zeiger: zeiger, achsen: achsen, tabelle: tabelle, kristall: kristall };
})();
