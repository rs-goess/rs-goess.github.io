/* =====================================================================
   lernpfad-labor-widerstand.js – Zeichnungen (WID) und Mitmach-Grafiken für Lernpfade zu Leistung und Widerstand (9b)
   Nach lernpfad-labor.js einbinden. Regeln: Spannungsquelle = zwei leere Kreise, Messgeräte als Kreis mit A oder V.
   ===================================================================== */
(function () {
  'use strict';
  var B = window.BILD, L = B.L, T = B.T, C = B.C, R = B.R, DU = '#1F2F3D', GI = '#D3DCE1', BL = '#1565C0', OR = '#C2410C';
  function k(x, n) { return x.toFixed(n).replace('.', ','); }
  var WID = window.WID = {};

  /* U-I-Diagramm: o = { u: max, us: Schritt, i: max, is: Schritt, n: Nachkommastellen I, linien: [{ p: [[U, I], …], f, name, x, y }], punkt: [U, I] } */
  WID.diagramm = function (o) {
    var x0 = 70, y0 = 290, b = 430, h = 240, X = function (u) { return x0 + u / o.u * b; }, Y = function (i) { return y0 - i / o.i * h; }, s = '', v;
    for (v = o.us; v <= o.u + 1e-9; v += o.us) s += L(X(v), y0, X(v), y0 - h, GI, 1.5) + T(X(v), y0 + 24, k(v, v % 1 ? 1 : 0), { g: 16 });
    for (v = o.is; v <= o.i + 1e-9; v += o.is) s += L(x0, Y(v), x0 + b, Y(v), GI, 1.5) + T(x0 - 9, Y(v) + 6, k(v, o.n), { a: 'end', g: 16 });
    s += L(x0, y0, x0 + b + 14, y0, DU, 3) + L(x0, y0, x0, y0 - h - 14, DU, 3) + T(x0 - 9, y0 + 20, '0', { a: 'end', g: 16 }) + T(x0 + b, y0 + 50, 'U in V', { a: 'end', b: 1 }) + T(x0 - 4, y0 - h - 24, 'I in A', { b: 1 });
    o.linien.forEach(function (l) {
      s += '<polyline points="' + l.p.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="' + (l.f || BL) + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
      if (l.name) s += T(X(l.x), Y(l.y), l.name, { b: 1, f: l.f || BL, a: l.a || 'middle' });
    });
    if (o.punkt) s += C(X(o.punkt[0]), Y(o.punkt[1]), 9, '#FFD23F', DU, 3);
    return B.svg(530, 350, s, o.label || 'Diagramm: Stromstärke über der Spannung');
  };
  /* kleine Kennlinie ohne Zahlen für Antworten: art 'gerade' | 'flacher' | 'versetzt' | 'waagrecht' */
  WID.mini = function (art) {
    var d = { gerade: 'M34 126 L190 30', flacher: 'M34 126 C50 80 100 48 190 38', versetzt: 'M34 92 L190 30', waagrecht: 'M34 66 L190 66' }[art],
      n = { gerade: 'Gerade durch den Ursprung', flacher: 'Kurve, die immer flacher wird', versetzt: 'Gerade, die nicht im Ursprung beginnt', waagrecht: 'waagrechte Gerade' }[art];
    return '<span style="display:block;width:100%;max-width:210px">' + B.svg(220, 150, L(34, 126, 208, 126, DU, 3) + L(34, 126, 34, 14, DU, 3) + T(202, 146, 'U', { b: 1, g: 16 }) + T(18, 26, 'I', { b: 1, g: 16 }) + '<path d="' + d + '" fill="none" stroke="' + BL + '" stroke-width="4" stroke-linecap="round"/>', n) + '</span>';
  };
  /* Schaltpläne: Wo sitzen die Messgeräte? */
  WID.schaltung = function (art) {
    var s = '', g = function (x, y, t) { return C(x, y, 17, '#fff', DU, 3) + T(x, y + 7, t, { b: 1, g: 17 }); }, zweig = function (y, t) { return L(80, 122, 80, y, DU, 3) + L(180, 122, 180, y, DU, 3) + L(80, y, 180, y, DU, 3) + g(130, y, t); };
    s += L(30, 34, 118, 34, DU, 3) + L(142, 34, 230, 34, DU, 3) + L(230, 34, 230, 122, DU, 3) + L(30, 122, 230, 122, DU, 3) + L(30, 34, 30, 122, DU, 3) + C(118, 34, 6, '#fff', DU, 3) + C(142, 34, 6, '#fff', DU, 3);
    if (art === 'richtig') s += g(230, 78, 'A') + zweig(172, 'V');
    if (art === 'vertauscht') s += g(230, 78, 'V') + zweig(172, 'A');
    if (art === 'reihe') s += g(230, 78, 'A') + g(30, 78, 'V');
    if (art === 'parallel') s += zweig(212, 'V') + zweig(168, 'A');
    s += R(105, 111, 50, 22, '#fff', DU);
    return '<span style="display:block;width:100%;max-width:230px">' + B.svg(260, art === 'parallel' ? 234 : art === 'reihe' ? 144 : 194, s, 'Schaltplan mit Quelle, Widerstand, Amperemeter und Voltmeter') + '</span>';
  };
  /* Drahtstück: l = Länge in m (1 bis 4), a = Querschnitt in mm² (0,1 bis 0,4) */
  WID.draht = function (l, a) {
    var d = 16 * Math.sqrt(a / 0.1), x = 40, w = l * 110, y = 48, s = R(x, y - d / 2, w, d, '#D9A066', '#A65E2E', 2);
    s += '<ellipse cx="' + (x + w) + '" cy="' + y + '" rx="' + d * 0.3 + '" ry="' + d / 2 + '" fill="#F3C9A5" stroke="#A65E2E" stroke-width="2"/>';
    for (var i = 0; i <= 4; i++) s += L(x + i * 110, 92, x + i * 110, 102, DU, 2) + T(x + i * 110, 124, i + (i === 4 ? ' m' : ''), { g: 16 });
    return B.svg(530, 134, s + L(x, 92, x + 440, 92, DU, 2), 'Draht aus Konstantan, ' + l + ' m lang');
  };

  /* Werte wie im Unterricht (3.9): Konstantandraht 1 m, 0,2 mm; Glühlampe 6 V / 0,5 A */
  WID.lampe = function (u) { return 0.27 * Math.pow(u / 2, 0.561); };
  WID.konst = function (u) { return u / 15.9; };
  function reihe(f) { var p = [[0, 0]]; for (var u = 0.1; u <= 6.001; u += 0.1) p.push([u, f(u)]); return p; }

  /* ---------- Suche die Spannung, bei der ein Bauteil einen bestimmten Widerstand hat ---------- */
  window.LABOR.arbeitspunkt = function (box, h) {
    var FALL = [{ n: 'Glühlampe', f: WID.lampe, ziel: 10, gibt: true, farbe: OR }, { n: 'Konstantandraht', f: WID.konst, ziel: 8, gibt: false, farbe: BL }], nr = 0;
    var frage = h.el('p', ''), g = h.el('div', 'abb'), wert = h.el('p', 'formel'), sag = h.el('p', ''); sag.style.minHeight = '3em'; sag.setAttribute('aria-live', 'polite');
    box.appendChild(frage); box.appendChild(g); box.appendChild(wert);
    var r = B.regler(box, h, [{ id: 'u', t: 'Spannung', min: 2, max: 6, step: 0.5, v: 2, f: zeig }]), kn = h.el('div', 'kn-r'); box.appendChild(sag); box.appendChild(kn);
    function knopf(t, f) { var b = h.el('button', 'haupt', t); b.type = 'button'; b.onclick = f; kn.appendChild(b); return b; }
    var ja = knopf('', function () { pruefe(true); }), nein = knopf('Das gibt es nicht', function () { pruefe(false); });
    function start() { var F = FALL[nr]; frage.innerHTML = '<b>Auftrag ' + (nr + 1) + ' von 2:</b> Bei welcher Spannung hat ' + (nr ? 'der Konstantandraht' : 'die Glühlampe') + ' den Widerstand ' + F.ziel + ' Ω? Rechne bei jeder Spannung <b>U : I</b>.'; ja.textContent = 'Hier sind es ' + F.ziel + ' Ω'; r.u.value = 2; sag.innerHTML = ''; zeig(); }
    function zeig() { var F = FALL[nr], u = +r.u.value, i = F.f(u); r.uAus.textContent = k(u, 1) + ' V'; g.innerHTML = WID.diagramm({ u: 6, us: 1, i: 0.6, is: 0.1, n: 1, linien: [{ p: reihe(F.f), f: F.farbe, name: F.n, x: 0.3, y: 0.54, a: 'start' }], punkt: [u, i] }); wert.innerHTML = 'U = ' + k(u, 1) + ' V, &nbsp; I = ' + k(i, 2) + ' A'; }
    function pruefe(da) {
      var F = FALL[nr], u = +r.u.value, i = Math.round(F.f(u) * 100) / 100, q = u / i, qt = k(q, 1), rech = k(u, 1) + ' V : ' + k(i, 2) + ' A = ' + qt + ' Ω';
      if (da === F.gibt && (!F.gibt || Math.abs(q - F.ziel) < 0.3)) {
        if (nr) { sag.innerHTML = '<b>Stimmt.</b> Beim Konstantandraht ist U : I überall etwa 16 Ω. Der Widerstand bleibt gleich.'; kn.hidden = true; r.u.disabled = true; h.fertig(); return; }
        sag.innerHTML = '<b>Stimmt.</b> ' + rech; ja.hidden = nein.hidden = true; r.u.disabled = true;
        var w = knopf('Auftrag 2', function () { w.remove(); ja.hidden = nein.hidden = false; r.u.disabled = false; nr = 1; start(); }); return;
      }
      h.fehler(); sag.innerHTML = da ? '<b>Noch nicht.</b> Hier gilt: ' + rech + '.' + (nr ? ' Probiere eine zweite Spannung und vergleiche.' : ' Muss die Spannung größer oder kleiner werden?') : '<b>Doch.</b> Bei der Lampe ändert sich der Widerstand mit der Spannung. Rechne weiter.';
    }
    start();
  };

  /* ---------- Drahtwerkstatt: Länge und Querschnitt so wählen, dass der Widerstand passt ---------- */
  window.LABOR.drahtwerkstatt = function (box, h) {
    var g = h.el('div', 'abb'), sag = h.el('p', ''), nr = 0; sag.style.minHeight = '3em'; sag.setAttribute('aria-live', 'polite');
    box.appendChild(h.el('p', '', 'Der Draht ist aus Konstantan. Mit <b>1 m</b> Länge und <b>0,10 mm²</b> Querschnitt hat er <b>5,0 Ω</b>.')); box.appendChild(g);
    var r = B.regler(box, h, [{ id: 'l', t: 'Länge', min: 1, max: 4, v: 1, f: zeig }, { id: 'a', t: 'Querschnitt', min: 1, max: 4, v: 1, f: zeig }]);
    var ZIEL = [[3, 1], [1, 2], [4, 4]], A = B.auftraege(box, h, ['Stelle <b>15 Ω</b> ein. Ändere nur die Länge.', 'Stelle <b>2,5 Ω</b> ein. Der Draht ist wieder 1 m lang. Ändere nur den Querschnitt.', 'Der Draht muss <b>4 m</b> lang sein und trotzdem <b>5,0 Ω</b> haben.']);
    var kn = h.el('div', 'kn-r'), b = h.el('button', 'haupt', 'Widerstand messen'); b.type = 'button'; kn.appendChild(b); box.appendChild(sag); box.appendChild(kn);
    function zeig() { r.lAus.textContent = r.l.value + ' m'; r.aAus.textContent = k(r.a.value / 10, 2) + ' mm²'; g.innerHTML = WID.draht(+r.l.value, r.a.value / 10); sag.innerHTML = 'Überlege zuerst, dann miss.'; }
    b.onclick = function () {
      var l = +r.l.value, a = +r.a.value, R_ = 5 * l / a, t = 'Gemessen: <b>' + (R_ >= 9.95 ? k(R_, 0) : k(R_, 1)) + ' Ω</b>. ', z = ZIEL[nr];
      if (l === z[0] && a === z[1]) { A.setze(nr); nr++; if (nr === 3) { b.hidden = true; r.l.disabled = r.a.disabled = true; } sag.innerHTML = t + '<b>Auftrag ' + nr + ' geschafft.</b>'; return; }
      h.fehler(); sag.innerHTML = t + ['Dreimal so viel Widerstand: Wie lang muss der Draht sein? Der Querschnitt bleibt 0,10 mm².', 'Halb so viel Widerstand: Müssen mehr oder weniger Elektronen nebeneinander Platz haben? Die Länge bleibt 1 m.', 'Viermal so lang heißt viermal so viel Widerstand. Wie gleichst du das mit dem Querschnitt aus?'][nr];
    };
    zeig();
  };
})();
