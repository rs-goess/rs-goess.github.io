/* =====================================================================
   lernpfad-labor-halbleiter.js – Zeichnungen (HALBLEITER) und Mitmach-Grafiken für den Lernpfad zu 3.12 bis 3.14 (9b)
   Nach lernpfad-labor.js einbinden. Regeln wie in den Simulationen: Elektronen hellblau mit Minus, Löcher leere,
   orange gestrichelte Kreise, n-Gebiet links, Elektronen von − nach + und gegen den Pfeil der Diode.
   ===================================================================== */
(function () {
  'use strict';
  var B = window.BILD, L = B.L, T = B.T, C = B.C, R = B.R, PG = B.PG, svg = B.svg;
  var DU = '#1F2F3D', DR = '#4A5560', E_ = '#1786C9', OR = '#D9731A', KURVE = '#7A2E8E', FE = '#9AA5AC';

  function el(x, y, r) { r = r || 9; return C(x, y, r, '#8FD3F4', '#1F6E99', 2) + L(x - r * 0.5, y, x + r * 0.5, y, '#123F5A', 2.4); }
  function loch(x, y, r) { r = r || 9; var u = 2 * Math.PI * r / 10; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + OR + '" stroke-width="3" stroke-dasharray="' + (u * 0.62).toFixed(1) + ' ' + (u * 0.38).toFixed(1) + '"/>'; }
  function pfeil(x1, y1, x2, y2, f, d) {
    var l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, k = d * 2.8, bx = x2 - ux * k, by = y2 - uy * k, q = k * 0.6;
    return L(x1, y1, bx, by, f, d) + PG([x2, y2, bx - uy * q, by + ux * q, bx + uy * q, by - ux * q].map(function (v) { return v.toFixed(1); }).join(' '), f);
  }
  function zug(p, f, d) { return '<polyline points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + (f || DR) + '" stroke-width="' + (d || 3) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }

  var H = window.HALBLEITER = { el: el, loch: loch };

  /* Siliziumgitter 3 × 3, jede Bindung mit zwei Elektronen. mitte: 'Si' | 'P' | 'B' …; warm: ein Elektron hat sich gelöst; text: beschriften */
  H.gitter = function (mitte, warm, text) {
    var x0 = 60, y0 = 48, d = 100, s = '', auf = { B: 1, In: 1 }[mitte], ab = { P: 1, As: 1 }[mitte], c, r;
    function bindung(x, y, quer, luecke) {
      var a = quer ? 11 : 0, b = quer ? 0 : 11;
      s += el(x - a, y - b, 7) + (luecke ? loch(x + a, y + b, 8) : el(x + a, y + b, 7));
    }
    for (r = 0; r < 3; r++) { s += L(18, y0 + r * d, 302, y0 + r * d, '#D3DCE1', 12); s += L(x0 + r * d, 8, x0 + r * d, 288, '#D3DCE1', 12); }
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      if (c < 2) bindung(x0 + c * d + 50, y0 + r * d, true, (auf && r === 1 && c === 1) || (warm && r === 0 && c === 1));
      if (r < 2) bindung(x0 + c * d, y0 + r * d + 50, false, false);
    }
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      var n = r === 1 && c === 1 ? mitte : 'Si', f = n !== 'Si';
      s += C(x0 + c * d, y0 + r * d, 21, f ? (ab ? '#E9D3F2' : '#FBE0C4') : '#E3E8EC', f ? (ab ? '#8E3BA6' : '#C2410C') : '#7d8a94', f ? 4 : 2) + T(x0 + c * d, y0 + r * d + 7, n, { b: 1, g: 17 });
    }
    if (ab) s += el(210, 195, 10);
    if (warm) s += el(210, 98, 10);
    if (text) {
      var X = 338;
      if (warm) s += L(222, 98, X - 6, 108, DU, 1.8) + T(X, 114, 'freies Elektron', { a: 'start' }) + L(232, 46, X - 6, 34, DU, 1.8) + T(X, 40, 'Loch', { a: 'start' });
      s += L(280, 146, X - 6, 176, DU, 1.8) + T(X, 182, 'Siliziumatom', { a: 'start' }) + L(222, 248, X - 6, 248, DU, 1.8) + T(X, 246, 'Bindung', { a: 'start' }) + T(X, 268, '(2 Elektronen)', { a: 'start' });
    }
    return B.abb(svg(text ? 490 : 320, 296, s, 'Siliziumgitter' + (mitte !== 'Si' ? ', in der Mitte ein Atom ' + mitte : '')), !text);
  };

  /* pn-Übergang: halb = halbe Breite der Grenzschicht, minus: 'n' | 'p' | '' = Lage des Minuspols */
  H.pn = function (halb, minus, name) {
    var m = 180, y = 14, h = 104, s = R(20, y, 160, h, '#D9EEF9', DU) + R(180, y, 160, h, '#FCE7D2', DU) + R(m - halb, y, 2 * halb, h, '#fff', DU), i, j;
    for (i = 0; i < 3; i++) {
      var yy = y + 34 + i * 27;
      s += T(m - halb / 2, yy + 5, '+', { b: 1, g: 18 }) + T(m + halb / 2, yy + 5, '−', { b: 1, g: 18 });
      for (j = 0; j < 4; j++) { var x = 40 + j * 27; if (x < m - halb - 11) s += el(x, yy, 7.5); if (x < m - halb - 11) s += loch(360 - x, yy, 7.5); }
    }
    s += T(34, y + 20, 'n', { b: 1, g: 17 }) + T(326, y + 20, 'p', { b: 1, g: 17 });
    if (minus) {
      s += zug([[20, 66], [8, 66], [8, 152], [150, 152]]) + zug([[340, 66], [352, 66], [352, 152], [210, 152]]) + C(156, 152, 7, '#fff', DR, 3) + C(204, 152, 7, '#fff', DR, 3);
      s += T(156, 183, minus === 'n' ? '−' : '+', { b: 1, g: 22 }) + T(204, 183, minus === 'n' ? '+' : '−', { b: 1, g: 22 });
    }
    return '<span style="display:block;width:100%;max-width:330px">' + svg(360, minus ? 190 : 126, s, name || 'pn-Übergang') + '</span>';
  };

  /* Schaltzeichen, Mitte x, y; links = Pfeil zeigt nach links */
  function diode(x, y, links, g) { g = g || 1; var v = links ? -1 : 1; return PG([x - 20 * g * v, y - 22 * g, x - 20 * g * v, y + 22 * g, x + 20 * g * v, y].join(' '), '#fff', 'stroke="' + DU + '" stroke-width="3.5" stroke-linejoin="round"') + L(x + 20 * g * v, y - 23 * g, x + 20 * g * v, y + 23 * g, DU, 5); }
  H.zeichen = function () {
    var s = L(30, 60, 330, 60, DR, 3) + diode(180, 60, true, 1.3);
    s += T(20, 22, 'Strich: Minuspol', { a: 'start', g: 16 }) + L(128, 27, 149, 36, DU, 1.8) + pfeil(60, 112, 300, 112, E_, 5) + T(180, 142, 'Elektronen (gegen den Pfeil)', { f: E_, b: 1, g: 16 }) + T(18, 67, '−', { b: 1, g: 24 }) + T(344, 67, '+', { b: 1, g: 24 });
    return B.abb(svg(362, 152, s, 'Schaltzeichen der Diode in Durchlassrichtung'), true);
  };
  /* Stromkreis: Quelle oben, Lampe rechts, Diode unten. Strom fließt, wenn der Strich am Minuspol liegt */
  H.leitet = function (minusLinks, pfeilLinks) { return minusLinks === pfeilLinks; };
  H.kreis = function (minusLinks, pfeilLinks, loesung) {
    var s = R(50, 60, 340, 160, 'none', DR), an = loesung && H.leitet(minusLinks, pfeilLinks);
    s = zug([[50, 60], [390, 60], [390, 220], [50, 220], [50, 60]]) + R(196, 50, 48, 20, '#fff') + C(196, 60, 8, '#fff', DR, 3) + C(244, 60, 8, '#fff', DR, 3);
    s += T(196, 38, minusLinks ? '−' : '+', { b: 1, g: 26 }) + T(244, 38, minusLinks ? '+' : '−', { b: 1, g: 26 });
    if (an) s += C(390, 140, 46, '#FFE68A');
    s += C(390, 140, 27, an ? '#FFD23F' : '#fff', DU, 3) + L(371, 121, 409, 159, DU, 3) + L(371, 159, 409, 121, DU, 3) + diode(220, 220, pfeilLinks, 1.15);
    if (an) { var a = minusLinks; s += pfeil(a ? 80 : 160, 248, a ? 160 : 80, 248, E_, 5) + pfeil(a ? 280 : 360, 248, a ? 360 : 280, 248, E_, 5) + T(220, 272, 'Elektronen', { f: E_, b: 1, g: 16 }); }
    return B.abb(svg(460, 280, s, 'Stromkreis mit Quelle, Lampe und Diode: Minuspol ' + (minusLinks ? 'links' : 'rechts') + ', Pfeil der Diode nach ' + (pfeilLinks ? 'links' : 'rechts')), true);
  };

  function rahmen(s, b, h, name) { return '<span style="display:block;width:100%;max-width:230px">' + svg(b, h, s, name) + '</span>'; }
  /* Kennlinien: 'diode' | 'gerade' | 'lampe' | 'faellt' */
  H.kennlinie = function (art, name) {
    var p = [], i, u, f = { diode: function (v) { return Math.min(1.1, Math.pow(Math.max(0, v - 0.55) / 0.38, 2.6)); }, gerade: function (v) { return 0.9 * v; }, lampe: function (v) { return 0.95 * Math.pow(v, 0.5); }, faellt: function (v) { return 0.95 - 0.8 * v; } }[art];
    for (i = 0; i <= 50; i++) { u = i / 50; if (f(u) <= 1) p.push([34 + u * 160, 150 - f(u) * 120]); }
    return rahmen(pfeil(34, 150, 34, 12, DR, 2.5) + pfeil(34, 150, 214, 150, DR, 2.5) + T(18, 26, 'I', { b: 1, g: 17 }) + T(208, 174, 'U', { b: 1, g: 17 }) + zug(p, KURVE, 4.5), 226, 180, name);
  };
  /* Spannung über der Zeit: 'sinus' | 'halb' | 'voll' | 'gleich' */
  H.ut = function (art, name) {
    var p = [], i, w, f = { sinus: function (v) { return v; }, halb: function (v) { return Math.max(0, v); }, voll: Math.abs, gleich: function () { return 0.85; } }[art];
    for (i = 0; i <= 96; i++) { w = Math.sin(i / 96 * 4 * Math.PI); p.push([30 + i / 96 * 170, 80 - f(w) * 52]); }
    return rahmen(pfeil(30, 150, 30, 8, DR, 2.5) + pfeil(30, 80, 220, 80, DR, 2.5) + T(14, 24, 'U', { b: 1, g: 17 }) + T(214, 104, 't', { b: 1, g: 17 }) + zug(p, KURVE, 4.5), 230, 158, name);
  };

  /* ---------- Loch wandern lassen: das Elektron antippen, das als Nächstes nachrückt ---------- */
  window.LABOR.lochwandern = function (box, h) {
    var N = 7, platz = 5, zuege = 0, ZIEL = 3, g = h.el('div', 'abb'), sag = h.el('p', '', 'Welches Elektron rückt als Nächstes in das Loch? Tippe es an.'), z = h.el('p', 'klein', '');
    box.appendChild(z); box.appendChild(g); box.appendChild(sag); sag.setAttribute('aria-live', 'polite'); sag.style.minHeight = '3em';
    function mitte(i) { return 80 + i * 67; }
    function bild() {
      var s = R(40, 40, 480, 84, '#F1F5F8', '#7d8a94', 8) + T(18, 91, '−', { b: 1, g: 30 }) + T(542, 91, '+', { b: 1, g: 30 }), i;
      for (i = 0; i < N; i++) s += i === platz ? loch(mitte(i), 82, 19) : '<g class="platz" data-i="' + i + '" role="button" tabindex="0" aria-label="Elektron ' + (i + 1) + '" style="cursor:pointer"><rect x="' + (mitte(i) - 33) + '" y="42" width="66" height="80" fill="transparent"/>' + el(mitte(i), 82, 19) + '</g>';
      g.innerHTML = svg(560, 140, s, 'Reihe von Bindungen mit einem Loch, Minuspol links, Pluspol rechts');
      z.innerHTML = 'Richtige Schritte: <b>' + zuege + ' von ' + ZIEL + '</b>';
      if (zuege < ZIEL) [].forEach.call(g.querySelectorAll('.platz'), function (k) {
        k.onclick = function () { tippe(+k.getAttribute('data-i')); };
        k.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tippe(+k.getAttribute('data-i')); } };
      });
    }
    function tippe(i) {
      if (i === platz - 1) {
        platz = i; zuege++; bild();
        sag.innerHTML = zuege < ZIEL ? '<b>Stimmt.</b> Das Elektron ist zum Pluspol gerückt. Welches ist jetzt dran?' : '<b>Stimmt.</b> Vergleiche: Wohin sind die Elektronen gerückt, wohin ist das Loch gewandert?';
        if (zuege === ZIEL) h.fertig();
      } else { h.fehler(); sag.innerHTML = i === platz + 1 ? '<b>Nein.</b> Dieses Elektron müsste zum Minuspol rücken. Der Minuspol stößt es aber ab.' : '<b>Nein.</b> Dieses Elektron ist zu weit weg. Nur ein Nachbar des Lochs kann nachrücken.'; }
    }
    bild();
  };

  /* ---------- Dioden-Training: Leuchtet die Lampe? Alle vier Fälle einmal ---------- */
  window.LABOR.diodentrainer = function (box, h) {
    var rest = [[true, true], [true, false], [false, true], [false, false]], fall, gut = 0, g = h.el('div'), sag = h.el('p', '', ''), z = h.el('p', 'klein', ''), d = h.el('div', 'seg'), weiter = h.el('button', 'haupt', 'Nächster Fall'), kn = h.el('div', 'kn-r');
    box.appendChild(z); box.appendChild(g); box.appendChild(d); box.appendChild(sag); weiter.type = 'button'; kn.appendChild(weiter); box.appendChild(kn);
    sag.setAttribute('aria-live', 'polite'); sag.style.minHeight = '3em';
    var bs = [['ja', 'leuchtet'], ['nein', 'bleibt dunkel']].map(function (x) { var b = h.el('button', '', x[1]); b.type = 'button'; b.setAttribute('data-r', x[0]); b.onclick = function () { pruefe(x[0] === 'ja', b); }; d.appendChild(b); return b; });
    function stand() { z.innerHTML = 'Gelöst: <b>' + gut + ' von 4</b>'; }
    function neu() {
      fall = rest.splice(Math.floor(Math.random() * rest.length), 1)[0]; g.innerHTML = H.kreis(fall[0], fall[1], false); box.setAttribute('data-loesung', H.leitet(fall[0], fall[1]) ? 'ja' : 'nein');
      stand(); sag.innerHTML = 'Starte am Minuspol. Kommen die Elektronen durch die Diode?'; kn.hidden = true;
      bs.forEach(function (b) { b.disabled = false; b.classList.remove('an'); });
    }
    function pruefe(ja, b) {
      var ok = H.leitet(fall[0], fall[1]);
      if (ja !== ok) { h.fehler(); b.disabled = true; sag.innerHTML = '<b>Nein.</b> Verfolge die Leitung vom Minuspol zur Diode. Kommst du zuerst am Strich oder an der Rückseite des Pfeils an?'; return; }
      b.classList.add('an'); gut++; bs.forEach(function (x) { x.disabled = true; }); g.innerHTML = H.kreis(fall[0], fall[1], true); stand();
      sag.innerHTML = ok ? '<b>Stimmt.</b> Der Minuspol liegt am Strich. Die Elektronen fließen gegen den Pfeil.' : '<b>Stimmt.</b> Der Pluspol liegt am Strich. Die Diode sperrt.';
      if (gut === 4) h.fertig(); else kn.hidden = false;
    }
    weiter.onclick = neu; neu();
  };
})();
