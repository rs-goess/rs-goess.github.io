/* =====================================================================
   lernpfad-labor-elehre.js – Zeichnungen (ELEHRE) und Mitmach-Grafiken für Lernpfade zum Elektromagnetismus (9b)
   Nach lernpfad-labor.js einbinden. Regeln: Elektronen von − nach +, linke Hand
   (Daumen Elektronen, Zeigefinger Feld, Mittelfinger Kraft), Nordpol rot, Südpol grün, Feldlinien grau.
   Punkt = Elektronen fließen auf dich zu, Kreuz = von dir weg.
   ===================================================================== */
(function () {
  'use strict';
  var B = window.BILD, L = B.L, T = B.T, C = B.C, R = B.R, PG = B.PG, svg = B.svg;
  var DU = '#1F2F3D', FE = '#9AA5AC', N = '#D64545', S = '#3E9B5F', KU = '#F3C9A5', KR = '#A85F2A', KRAFT = '#7A2E8E', E_ = '#1786C9';

  function pfeil(x1, y1, x2, y2, f, d) {
    var l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, k = d * 2.6, bx = x2 - ux * k, by = y2 - uy * k, q = k * 0.6;
    return L(x1, y1, bx, by, f, d) + PG([x2, y2, bx - uy * q, by + ux * q, bx + uy * q, by - ux * q].map(function (v) { return v.toFixed(1); }).join(' '), f);
  }
  /* Leiter von vorne: zu = Elektronen auf den Betrachter zu */
  function leiter(x, y, zu, r) {
    r = r || 17; var k = r * 0.5;
    return C(x, y, r, KU, KR, 3) + (zu === null ? '' : zu ? C(x, y, r * 0.28, DU) : L(x - k, y - k, x + k, y + k, DU, 3) + L(x - k, y + k, x + k, y - k, DU, 3));
  }
  function pol(x, y, b, h, nord) { return R(x, y, b, h, nord ? N : S, DU, 4) + '<text x="' + (x + b / 2) + '" y="' + (y + h / 2 + 11) + '" font-size="31" font-weight="bold" text-anchor="middle" style="fill:#fff">' + (nord ? 'N' : 'S') + '</text>'; }
  function feld(x1, y1, x2, y2) { var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l * 9, uy = (y2 - y1) / l * 9; return L(x1, y1, x2, y2, FE, 2.5) + pfeil(mx - ux, my - uy, mx + ux, my + uy, FE, 5); }

  var EL = window.ELEHRE = { pfeil: pfeil, leiter: leiter, pol: pol };

  /* Feldlinien um den Leiter: art 'uhr' | 'gegen' | 'strahlen' */
  EL.leiterfeld = function (art, zu, name) {
    var s = '', c = 110;
    if (art === 'strahlen') for (var g = 0; g < 360; g += 45) { var a = g * Math.PI / 180; s += pfeil(c + 24 * Math.cos(a), c + 24 * Math.sin(a), c + 96 * Math.cos(a), c + 96 * Math.sin(a), FE, 3); }
    else [38, 62, 96].forEach(function (r) { var o = art === 'uhr' ? 1 : -1; s += C(c, c, r, 'none', FE, 3) + pfeil(c - 9 * o, c - r, c + 11 * o, c - r, FE, 5) + pfeil(c + 9 * o, c + r, c - 11 * o, c + r, FE, 5); });
    return '<span style="display:block;width:100%;max-width:190px">' + svg(220, 220, s + leiter(c, c, zu), name) + '</span>';
  };

  /* Leiter zwischen zwei Polen. n = Lage des Nordpols: 'l','r','o','u'; kraft = true zeichnet die Kraft ein */
  var GEGEN = { l: 'r', r: 'l', o: 'u', u: 'o' };
  EL.kraft = function (n, zu) { return { l: zu ? 'u' : 'o', r: zu ? 'o' : 'u', o: zu ? 'l' : 'r', u: zu ? 'r' : 'l' }[n]; };
  EL.leiterImFeld = function (n, zu, kraft) {
    var s = '', cx = 230, cy = 140, q = n === 'l' || n === 'r', d = { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] };
    [n, GEGEN[n]].forEach(function (p, i) { var v = d[p]; s += q ? pol(cx + v[0] * 145 - 45, cy - 55, 90, 110, !i) : pol(cx - 55, cy + v[1] * 105 - 30, 110, 60, !i); });
    var v = d[n], w = q ? 98 : 73;
    [-38, 0, 38].forEach(function (o) { var x = q ? 0 : o, y = q ? o : 0; if (o) s += feld(cx + v[0] * w + x, cy + v[1] * w + y, cx - v[0] * w + x, cy - v[1] * w + y); else s += L(cx + v[0] * w, cy + v[1] * w, cx - v[0] * w, cy - v[1] * w, FE, 2.5); });
    s += leiter(cx, cy, zu, 19);
    if (kraft) { var f = d[EL.kraft(n, zu)]; s += pfeil(cx + f[0] * 22, cy + f[1] * 22, cx + f[0] * 88, cy + f[1] * 88, KRAFT, 7) + T(cx + f[0] * 66 + (f[1] ? 26 : 0), cy + f[1] * 66 + (f[0] ? -16 : 6), 'F', { b: 1, f: KRAFT, g: 22 }); }
    return B.abb(svg(460, 280, s, 'Leiter von vorne zwischen Nordpol und Südpol. Die Elektronen fließen ' + (zu ? 'auf dich zu' : 'von dir weg') + '.'), true);
  };

  /* Drei Finger der linken Hand als Richtungen: Feld nach rechts, Elektronen nach hinten, Kraft nach oben */
  EL.dreifinger = function () {
    var x = 150, y = 190, s = pfeil(x, y, x + 210, y, '#7C878E', 7) + pfeil(x, y, x + 105, y - 88, E_, 7) + pfeil(x, y, x, y - 165, KRAFT, 7) + C(x, y, 8, DU);
    s += T(x + 222, y - 8, 'Zeigefinger:', { a: 'start', b: 1 }) + T(x + 222, y + 16, 'Magnetfeld (N → S)', { a: 'start' });
    s += T(x + 116, y - 104, 'Daumen:', { a: 'start', b: 1, f: E_ }) + T(x + 116, y - 80, 'Elektronen (nach hinten)', { a: 'start' });
    s += T(x - 14, y - 140, 'Mittelfinger:', { a: 'end', b: 1, f: KRAFT }) + T(x - 14, y - 116, 'Kraft', { a: 'end' });
    return B.abb(svg(560, 215, s, 'Daumen, Zeigefinger und Mittelfinger der linken Hand stehen senkrecht aufeinander'));
  };

  /* Drehbare Spule von vorne. d = Drehwinkel in Grad (0 = Spule liegt waagrecht, gegen den Uhrzeigersinn),
     komm = mit Kommutator, o.kraefte zeichnet die Kräfte. Liefert auch das Drehmoment (1 = am größten) */
  EL.moment = function (d, komm) {
    var c = Math.cos(d * Math.PI / 180); if (Math.abs(c) < 1e-9) return 0;
    return komm ? Math.abs(c) : c;
  };
  EL.spule = function (d, komm, o) {
    o = o || {};
    var cx = 280, cy = 150, r = 98, a = (180 + d) * Math.PI / 180, tot = Math.abs(Math.cos(d * Math.PI / 180)) < 1e-9, um = komm && Math.cos(d * Math.PI / 180) < 0, s = '';
    s += pol(6, 75, 92, 150, true) + pol(462, 75, 92, 150, false) + feld(101, 95, 459, 95) + L(101, 150, 459, 150, FE, 2.5) + feld(101, 205, 459, 205);
    var A = [cx + r * Math.cos(a), cy - r * Math.sin(a)], Z = [cx - r * Math.cos(a), cy + r * Math.sin(a)];
    s += L(A[0], A[1], Z[0], Z[1], KR, 7);
    if (komm) {
      var k = 24, luecke = 0.17, bogen = function (w, f) { var p = w - Math.PI / 2 + luecke, q = w + Math.PI / 2 - luecke; return '<path d="M' + (cx + k * Math.cos(p)) + ' ' + (cy - k * Math.sin(p)) + ' A' + k + ' ' + k + ' 0 0 0 ' + (cx + k * Math.cos(q)) + ' ' + (cy - k * Math.sin(q)) + '" fill="none" stroke="' + f + '" stroke-width="11"/>'; };
      s += C(cx, cy, 31, '#fff') + bogen(a, '#B8782F') + bogen(a + Math.PI, '#E3B25F') + R(cx - 55, cy - 8, 24, 16, '#4A555C') + R(cx + 31, cy - 8, 24, 16, '#4A555C') +
        T(cx - 43, cy - 14, '+', { b: 1, g: 20 }) + T(cx + 43, cy - 14, '−', { b: 1, g: 20 });
    }
    var stromlos = komm && tot;
    [[A, !um], [Z, um]].forEach(function (x) {
      var p = x[0], zu = x[1]; s += leiter(p[0], p[1], stromlos ? null : zu, 17);
      if (o.kraefte && !stromlos) s += zu ? pfeil(p[0], p[1] + 20, p[0], p[1] + 70, KRAFT, 6) : pfeil(p[0], p[1] - 20, p[0], p[1] - 70, KRAFT, 6);
    });
    return svg(560, 330, '<g transform="translate(0 15)">' + s + '</g>', 'Drehbare Spule zwischen Nordpol und Südpol, von vorne gesehen');
  };

  /* ---------- UVW-Training: Richtung der Kraft vorhersagen ---------- */
  window.LABOR.uvw = function (box, h) {
    var FALL = [['l', false], ['l', true], ['r', false], ['r', true], ['o', false], ['o', true], ['u', false], ['u', true]], NAME = { o: 'nach oben', u: 'nach unten', l: 'nach links', r: 'nach rechts' };
    var rest = [], fall, gut = 0, fertig = false, g = h.el('div'), sag = h.el('p', '', ''), z = h.el('p', 'klein', ''), d = h.el('div', 'seg'), weiter = h.el('button', 'haupt', 'Nächster Fall'), kn = h.el('div', 'kn-r');
    box.appendChild(z); box.appendChild(g); box.appendChild(d); box.appendChild(sag); weiter.type = 'button'; kn.appendChild(weiter); box.appendChild(kn);
    sag.setAttribute('aria-live', 'polite'); sag.style.minHeight = '3em';
    var bs = ['o', 'u', 'l', 'r'].map(function (r) { var b = h.el('button', '', NAME[r]); b.type = 'button'; b.setAttribute('data-r', r); b.onclick = function () { pruefe(r, b); }; d.appendChild(b); return b; });
    function neu() {
      if (!rest.length) rest = FALL.slice();
      /* zuerst Fälle mit Polen links/rechts, danach gemischt */
      var i = Math.floor(Math.random() * (gut < 2 ? Math.min(4, rest.length) : rest.length)); fall = rest.splice(i, 1)[0];
      g.innerHTML = EL.leiterImFeld(fall[0], fall[1], false); box.setAttribute('data-loesung', EL.kraft(fall[0], fall[1]));
      z.innerHTML = 'Richtig gelöst: <b>' + gut + ' von 4</b>. Die Elektronen fließen ' + (fall[1] ? '<b>auf dich zu</b> (Punkt).' : '<b>von dir weg</b> (Kreuz).');
      sag.innerHTML = 'Nimm die linke Hand. Wohin zeigt der Mittelfinger?'; kn.hidden = true;
      bs.forEach(function (b) { b.disabled = false; b.classList.remove('an'); });
    }
    function pruefe(r, b) {
      var ok = EL.kraft(fall[0], fall[1]); b.classList.add('an');
      if (r !== ok) {
        h.fehler(); b.disabled = true; b.classList.remove('an');
        var q = fall[0] === 'l' || fall[0] === 'r';
        sag.innerHTML = q === (r === 'l' || r === 'r') ? '<b>Nein.</b> Die Kraft zeigt nie zu einem Pol. Sie steht senkrecht auf dem Magnetfeld.' : '<b>Genau umgekehrt.</b> Prüfe: Zeigefinger vom Nordpol zum Südpol, Daumen mit den Elektronen, <b>linke</b> Hand.';
        return;
      }
      gut++; bs.forEach(function (x) { x.disabled = true; }); g.innerHTML = EL.leiterImFeld(fall[0], fall[1], true); z.innerHTML = 'Richtig gelöst: <b>' + Math.min(gut, 4) + ' von 4</b>'; sag.innerHTML = '<b>Stimmt.</b> Die Kraft zeigt ' + NAME[ok] + '.';
      if (gut >= 4 && !fertig) { fertig = true; h.fertig(); } if (!fertig) kn.hidden = false;
    }
    weiter.onclick = neu; neu();
  };

  /* ---------- Spule von Hand drehen: Drehwirkung, Totpunkt, Kommutator ---------- */
  window.LABOR.kommutator = function (box, h) {
    var g = h.el('div', 'abb'), komm = false, bewegt = false, sag = h.el('p', '', ''); box.appendChild(g); box.appendChild(sag); sag.style.minHeight = '3em';
    B.wahlleiste(box, h, ['ohne Kommutator', 'mit Kommutator'], function (i) { komm = !!i; neu(); }, 0);
    var r = B.regler(box, h, [{ id: 'd', t: 'Spule drehen', min: 0, max: 360, step: 5, v: 40, f: function () { bewegt = true; neu(); } }]);
    var A = B.auftraege(box, h, ['Finde ohne Kommutator einen <b>Totpunkt</b>: Die Kräfte drehen die Spule nicht mehr.', 'Drehe ohne Kommutator <b>über den Totpunkt hinaus</b>. Was machen die Kräfte jetzt?', 'Schalte den <b>Kommutator</b> ein und drehe die Spule einmal ganz herum (bis 360°).']);
    var weit = {};
    function neu() {
      var d = +r.d.value, m = EL.moment(d, komm); r.dAus.textContent = d + '°';
      g.innerHTML = EL.spule(d, komm, { kraefte: true });
      sag.innerHTML = m === 0 ? (komm ? '<b>Totpunkt:</b> Es fließt kurz kein Strom. Mit Schwung dreht sich die Spule weiter.' : '<b>Totpunkt:</b> Die Kräfte ziehen nur nach außen. Sie drehen die Spule nicht.') :
        m > 0 ? 'Die Kräfte drehen die Spule <b>gegen den Uhrzeigersinn</b>' + (m > 0.99 ? ', hier am stärksten.' : '.') : 'Die Kräfte drehen die Spule <b>zurück</b> zum Totpunkt.';
      if (!bewegt) return;
      if (!komm && m === 0) A.setze(0); if (!komm && d > 90 && d < 270 && m < 0) A.setze(1);
      if (komm) { weit[Math.floor(d / 90)] = 1; if (weit[0] && weit[1] && weit[2] && weit[3] && d >= 355) A.setze(2); }
    }
    neu();
  };
})();
