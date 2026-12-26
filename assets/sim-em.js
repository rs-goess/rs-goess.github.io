/* Zeichenhilfen für die Simulationen zum Elektromagnetismus (9b, Stand 26.12.2026). Nach assets/sim.js laden.
   Einheitlich: Elektronenstrom von − nach +, linke Hand (Daumen Elektronen, Zeigefinger Feld, Mittelfinger Kraft),
   Nordpol rot, Südpol grün, Feldlinien grau, Elektronen hellblau, Kraft violett.
   Räume: x nach rechts, y nach oben, z zum Betrachter hin. */
var EM = (function () {
  'use strict';
  var p = SIM.p, KRAFT = '#8E3BA6', FELD = '#8A949C', ELEK = '#2F8FC4';
  var POL = { N: ['#D8433B', '#B52F28', '#E8736C'], S: ['#3E9B57', '#2C7A41', '#6CBB81'] };   // vorne, Seite, oben
  var kreuz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  /* Lorentzkraft auf Elektronen: v Bewegung der Elektronen, B Feldrichtung (negative Ladung, daher B × v) */
  var kraft = function (v, B) { return kreuz(B, v); };
  var pfeil = function (x1, y1, x2, y2, farbe, w) {
    var dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy); if (l < 3) return '';
    w = w || 5; var ux = dx / l, uy = dy / l, k = Math.min(l, w * 2.8), b = w * 1.6, mx = x2 - ux * k, my = y2 - uy * k;
    return '<path d="M' + p(x1) + ' ' + p(y1) + 'L' + p(mx + ux) + ' ' + p(my + uy) + '" stroke="' + farbe + '" stroke-width="' + w + '" fill="none"/>' +
      '<path d="M' + p(x2) + ' ' + p(y2) + 'L' + p(mx - uy * b) + ' ' + p(my + ux * b) + 'L' + p(mx + uy * b) + ' ' + p(my - ux * b) + 'Z" fill="' + farbe + '"/>';
  };
  var feldlinie = function (x1, y1, x2, y2) { return SIM.strahl([[x1, y1], [x2, y2]], 'feldlinie', 'style="fill:none;stroke:' + FELD + ';stroke-width:2.2px"'); };
  /* Punkt = zeigt zu dir, Kreuz = zeigt von dir weg */
  var symbol = function (x, y, r, weg, farbe, w) {
    var q = r * 0.6;
    return weg ? '<path d="M' + p(x - q) + ' ' + p(y - q) + 'L' + p(x + q) + ' ' + p(y + q) + 'M' + p(x - q) + ' ' + p(y + q) + 'L' + p(x + q) + ' ' + p(y - q) + '" stroke="' + farbe + '" stroke-width="' + (w || 2.6) + '" fill="none"/>'
      : '<circle cx="' + p(x) + '" cy="' + p(y) + '" r="' + p(r * 0.36) + '" fill="' + farbe + '"/>';
  };
  var elektron = function (x, y, r) {
    r = r || 5.5;
    return '<circle cx="' + p(x) + '" cy="' + p(y) + '" r="' + r + '" fill="#8FD3F4" stroke="#1F6E99" stroke-width="1.4"/><path d="M' + p(x - r * 0.5) + ' ' + p(y) + 'H' + p(x + r * 0.5) + '" stroke="#12455F" stroke-width="1.6"/>';
  };
  /* Elektronen gleichmäßig auf einem Linienzug, um den Weg s (px) verschoben; s darf negativ sein */
  var kette = function (pts, s, abstand, r) {
    var o = '', rest = ((s % abstand) + abstand) % abstand;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; rest < l; rest += abstand) o += elektron(a[0] + (b[0] - a[0]) * rest / l, a[1] + (b[1] - a[1]) * rest / l, r);
      rest -= l;
    }
    return o;
  };
  var zug = function (pts, farbe, w) { return '<path d="M' + pts.map(function (q) { return p(q[0]) + ' ' + p(q[1]); }).join('L') + '" fill="none" stroke="' + farbe + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>'; };
  /* Batterie, Mitte (x, y); plus: 'l','r','o','u' = Seite des Pluspols */
  var batterie = function (x, y, plus) {
    var quer = plus === 'l' || plus === 'r', erst = plus === 'l' || plus === 'o', w = quer ? 108 : 46, h = quer ? 46 : 108, s;
    s = '<rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="7" fill="#F4E3A1" stroke="#1f2f3d" stroke-width="2.4"/>';
    [[-1, erst ? '+' : '−'], [1, erst ? '−' : '+']].forEach(function (q) { s += '<text x="' + (x + (quer ? q[0] * 36 : 0)) + '" y="' + (y + (quer ? 9 : q[0] * 34 + 9)) + '" text-anchor="middle" font-size="30" font-weight="bold" fill="#1f2f3d">' + q[1] + '</text>'; });
    return s;
  };
  return { KRAFT: KRAFT, FELD: FELD, ELEK: ELEK, POL: POL, kreuz: kreuz, kraft: kraft, pfeil: pfeil, feldlinie: feldlinie, symbol: symbol, elektron: elektron, kette: kette, zug: zug, batterie: batterie };
})();
