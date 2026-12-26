/* =====================================================================
   lernpfad-labor.js – Zeichnungen (BILD) und Mitmach-Grafiken (LABOR) für die Selbstlernpfade 7a
   LABOR.name(box, h): h.opt = Einstellungen, h.fehler() zählt einen Fehlversuch, h.fertig() = Aufträge geschafft
   ===================================================================== */
(function () {
  'use strict';
  var W = '#BFE0F7', WR = '#3B8FCB', DU = '#1F2F3D', GR = '#6B7780', LI = '#F2B705', RO = '#C0392B', PE = '#0E7490';
  function n1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); }
  function svg(b, h, inn, label) { return '<svg viewBox="0 0 ' + b + ' ' + h + '" role="img" aria-label="' + (label || '') + '">' + inn + '</svg>'; }
  function L(x1, y1, x2, y2, f, d, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (f || DU) + '" stroke-width="' + (d || 2) + '" stroke-linecap="round" ' + (extra || '') + '/>'; }
  function T(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + Math.round((o.g || 18) * 1.15) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.f ? ' style="fill:' + o.f + '"' : '') + (o.b ? ' font-weight="bold"' : '') + '>' + t + '</text>'; }
  function C(x, y, r, f, s, d) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (d || 2) + '"' : '') + '/>'; }
  function R(x, y, w, h, f, s, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="2"' : '') + (r ? ' rx="' + r + '"' : '') + '/>'; }
  function PG(p, f, extra) { return '<polygon points="' + p + '" fill="' + f + '" ' + (extra || '') + '/>'; }
  /* Lichtstrahl mit Pfeilspitze bei Anteil a */
  function strahl(x1, y1, x2, y2, f, a, extra) {
    f = f || LI; a = a == null ? 0.6 : a;
    var dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, px = x1 + dx * a, py = y1 + dy * a;
    return L(x1, y1, x2, y2, f, 4, extra) + PG((px + ux * 9) + ',' + (py + uy * 9) + ' ' + (px - ux * 7 - uy * 8) + ',' + (py - uy * 7 + ux * 8) + ' ' + (px - ux * 7 + uy * 8) + ',' + (py - uy * 7 - ux * 8), f);
  }
  function lampe(x, y) { return C(x, y, 13, '#FFD23F', '#C98A00') + [0, 60, 120, 180, 240, 300].map(function (g) { var a = g * Math.PI / 180; return L(x + 18 * Math.cos(a), y + 18 * Math.sin(a), x + 25 * Math.cos(a), y + 25 * Math.sin(a), '#C98A00', 3); }).join(''); }
  function auge(x, y, links) { var s = links ? -1 : 1; return '<path d="M' + (x - 20 * s) + ' ' + y + ' L' + (x + 14 * s) + ' ' + (y - 17) + ' Q' + (x + 26 * s) + ' ' + y + ' ' + (x + 14 * s) + ' ' + (y + 17) + ' Z" fill="#fff" stroke="' + DU + '" stroke-width="3" stroke-linejoin="round"/>' + C(x + 13 * s, y, 6, DU); }
  function abb(s, schmal) { return '<div class="abb' + (schmal ? ' schmal' : '') + '">' + s + '</div>'; }

  /* ---------- Zeichnungen ---------- */
  var B = window.BILD = { svg: svg, L: L, T: T, C: C, R: R, PG: PG, strahl: strahl, lampe: lampe, auge: auge, abb: abb };

  /* Messzylinder: z = [{ max, strich, zahl, stand, stein: Volumen im Wasser oder 0 }] */
  B.zylinder = function (z, label) {
    var b = 170 * z.length, s = '';
    z.forEach(function (m, i) {
      var x = 170 * i + 66, o = 40, u = 290, h = u - o, y = function (v) { return u - v / m.max * h; };
      s += R(x, y(m.stand), 66, u - y(m.stand), W) + L(x, y(m.stand), x + 66, y(m.stand), WR, 3);
      if (m.stein) s += '<path d="M' + (x + 14) + ' 288 l-4 -16 l10 -16 l18 -4 l16 12 l3 16 l-8 8 Z" fill="#B7BDC2" stroke="' + GR + '" stroke-width="2"/>';
      s += L(x, 22, x, u, DU, 3) + L(x + 66, 22, x + 66, u, DU, 3) + R(x - 14, u, 94, 8, '#E1E8EC', DU, 3) + T(x - 12, 26, 'ml', { a: 'end' });
      for (var v = m.strich; v <= m.max + 1e-9; v += m.strich) {
        var gross = Math.abs(v / m.zahl - Math.round(v / m.zahl)) < 1e-6;
        s += L(x, y(v), x + (gross ? 24 : 13), y(v), DU, gross ? 2.5 : 1.5); if (gross) s += T(x - 10, y(v) + 6, v, { a: 'end' });
      }
      if (m.text) s += T(x + 33, 322, m.text);
    });
    return abb(svg(b, 332, s, label || 'Messzylinder'), z.length === 1);
  };

  /* Teilchenbild: art 'fest' | 'fluessig' | 'gas' (feste Lage, damit das Bild immer gleich ist) */
  B.teilchen = function (arten) {
    var s = '';
    arten.forEach(function (a, i) {
      var x = 160 * i + 10; s += R(x, 10, 140, 130, '#fff', DU, 4);
      var p = [];
      if (a === 'fest') for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) p.push([x + 20 + c * 20, 128 - r * 20]);
      if (a === 'fluessig') [[12, 128], [33, 126], [54, 129], [76, 125], [98, 128], [122, 126], [20, 108], [43, 105], [65, 108], [87, 104], [110, 107], [129, 105], [13, 88], [34, 86], [56, 87], [77, 84], [100, 86], [121, 85], [26, 68], [67, 67], [89, 65], [48, 66], [111, 66], [130, 124]].forEach(function (q) { p.push([x + q[0], q[1]]); });
      if (a === 'gas') [[24, 32], [108, 26], [66, 62], [122, 82], [30, 98], [80, 118]].forEach(function (q) { p.push([x + q[0], q[1]]); });
      p.forEach(function (q) { s += C(q[0], q[1], 9, '#8FC3EE', '#2C6FA8', 1.5); });
      s += T(x + 70, 166, String.fromCharCode(65 + i), { b: 1 });
    });
    return abb(svg(160 * arten.length, 176, s, 'Teilchenbilder ' + arten.map(function (_, i) { return String.fromCharCode(65 + i); }).join(', ')), arten.length < 3);
  };

  function regler(box, h, liste) {
    var d = h.el('div', 'regler'), o = {};
    liste.forEach(function (r) {
      var l = h.el('label', '', '<span>' + r.t + '</span><input type="range" min="' + r.min + '" max="' + r.max + '" step="' + (r.step || 1) + '" value="' + r.v + '"><output></output>');
      o[r.id] = l.querySelector('input'); o[r.id].oninput = r.f; o[r.id + 'Aus'] = l.querySelector('output'); d.appendChild(l);
    });
    box.appendChild(d); return o;
  }
  function auftraege(box, h, texte) {
    var ul = h.el('ul', 'auftrag'), ok = texte.map(function () { return false; });
    texte.forEach(function (t) { ul.appendChild(h.el('li', '', '<span>' + t + '</span>')); }); box.appendChild(ul);
    return { ok: ok, setze: function (i) { if (ok[i]) return; ok[i] = true; ul.children[i].classList.add('ok'); if (ok.every(Boolean)) h.fertig(); } };
  }
  function wahlleiste(box, h, werte, f, start) {
    var d = h.el('div', 'seg'), bs = werte.map(function (w, i) { var b = h.el('button', '', w); b.type = 'button'; b.onclick = function () { an(i); f(i); }; d.appendChild(b); return b; });
    function an(i) { bs.forEach(function (b, j) { b.classList.toggle('an', i === j); b.setAttribute('aria-pressed', String(i === j)); }); }
    box.appendChild(d); if (start != null) an(start); return an;
  }

  B.regler = regler; B.auftraege = auftraege; B.wahlleiste = wahlleiste;   /* auch für lernpfad-labor-elehre.js */
  var LAB = window.LABOR = {};

  /* ---------- Dichte: Masse und Volumen einstellen, Körper schwimmt, schwebt oder sinkt ---------- */
  LAB.schwimmen = function (box, h) {
    var g = h.el('div', 'abb'), id; box.appendChild(g);
    var bn = h.el('div', 'kn-r'), los = h.el('button', 'haupt', 'Ins Wasser legen'); los.type = 'button';
    var r = regler(box, h, [{ id: 'm', t: 'Masse', min: 20, max: 300, step: 5, v: 150, f: neu }, { id: 'V', t: 'Volumen', min: 50, max: 250, step: 5, v: 100, f: neu }]);
    bn.appendChild(los); box.appendChild(bn);
    var A = auftraege(box, h, ['Ein Körper, der <b>weniger als 100 g</b> hat und trotzdem <b>sinkt</b>', 'Ein Körper, der <b>mehr als 150 g</b> hat und trotzdem <b>schwimmt</b>', 'Ein Körper, der im Wasser <b>schwebt</b>']);
    function bild(y, text) {
      var V = +r.V.value, k = Math.cbrt(V) * 17, m = +r.m.value, x = 240 - k / 2;
      g.innerHTML = svg(480, 300, R(60, 110, 360, 170, W) + L(60, 110, 420, 110, WR, 3) + R(x, y, k, k, '#E9A36B', '#9A5520', 5) + T(240, y + k / 2 + 6, m + ' g', { b: 1 }) +
        L(60, 60, 60, 280, DU, 4) + L(420, 60, 420, 280, DU, 4) + L(60, 280, 420, 280, DU, 4) + (text ? T(240, 24, text, { g: 22, b: 1 }) : ''), text || 'Körper über dem Wasserbecken');
    }
    function neu() { cancelAnimationFrame(id); r.mAus.textContent = r.m.value + ' g'; r.VAus.textContent = r.V.value + ' cm³'; bild(4); }
    los.onclick = function () {
      cancelAnimationFrame(id);
      var m = +r.m.value, V = +r.V.value, k = Math.cbrt(V) * 17, rho = m / V, t0 = null, ziel = rho < 1 ? 110 - k * (1 - rho) : rho > 1 ? 279 - k : 195 - k / 2, art = rho < 1 ? 'schwimmt' : rho > 1 ? 'sinkt' : 'schwebt';
      function ende() {
        bild(ziel, 'Der Körper ' + art + '.');
        if (m < 100 && rho > 1) A.setze(0); if (m > 150 && rho < 1) A.setze(1); if (rho === 1) A.setze(2);
      }
      if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { ende(); return; }
      (function lauf(t) { if (t0 == null) t0 = t; var p = Math.min(1, (t - t0) / 900); if (p >= 1) { ende(); return; } bild(4 + (ziel - 4) * (1 - Math.pow(1 - p, 3))); id = requestAnimationFrame(lauf); })(performance.now());
    };
    neu();
  };

  /* ---------- Flüssigkeiten schichten: opt.stoffe = [{ t: Name, d: Dichte, f: Farbe, z: Dichte als Text }] ---------- */
  LAB.schichten = function (box, h) {
    var st = h.opt.stoffe, folge = [], g = h.el('div', 'abb schmal'); box.appendChild(g);
    box.appendChild(h.el('p', '', 'Tippe an, was <b>ganz unten</b> liegt, dann die nächste Schicht.'));
    var d = h.el('div', 'seg'); box.appendChild(d);
    var sag = h.el('p', '', ''); box.appendChild(sag);
    st.forEach(function (s) { var b = h.el('button', '', s.t + ' <small>(' + (s.z || String(s.d).replace('.', ',')) + ' $\\tfrac{\\mathrm{g}}{\\mathrm{cm^3}}$)</small>'); b.type = 'button'; s.b = b; b.onclick = function () { b.disabled = true; folge.push(s); zeichne(); if (folge.length === st.length) pruefe(); }; d.appendChild(b); });
    function zeichne() {
      var hh = 190 / st.length, s = '';
      folge.forEach(function (x, i) { var y = 230 - (i + 1) * hh; s += R(80, y, 160, hh, x.f) + T(160, y + hh / 2 + 6, x.t); });
      g.innerHTML = svg(320, 245, s + L(80, 20, 80, 232, DU, 4) + L(240, 20, 240, 232, DU, 4) + L(80, 232, 240, 232, DU, 4), 'Glas mit Schichten');
    }
    function pruefe() {
      if (folge.every(function (s, i) { return !i || folge[i - 1].d > s.d; })) { sag.innerHTML = ''; h.fertig(); return; }
      h.fehler(); sag.innerHTML = '<b>So bleibt es nicht liegen.</b> Der Stoff mit der größten Dichte sinkt nach unten. Schichte neu.';
      folge = []; st.forEach(function (s) { s.b.disabled = false; }); setTimeout(zeichne, 1400);
    }
    zeichne();
  };

  /* ---------- Schatten: Lampe und Figur verschieben ---------- */
  LAB.schatten = function (box, h) {
    var g = h.el('div', 'abb'); box.appendChild(g);
    var r = regler(box, h, [{ id: 'l', t: 'Lampe', min: 0, max: 50, v: 0, f: function () { neu(); } }, { id: 'f', t: 'Figur', min: 60, max: 115, v: 100, f: function () { neu(); } }]);
    var A = auftraege(box, h, ['Mach den Schatten <b>doppelt so groß</b> wie die Figur (20 cm).', 'Mach den Schatten <b>30 cm</b> groß.']);
    /* 1 cm = 4 px, Schirm bei 120 cm, Figur 10 cm hoch */
    function neu() {
      var l = +r.l.value, f = +r.f.value, X = function (c) { return 40 + c * 4; }, y0 = 140, v = (120 - l) / (f - l), sch = 10 * v, hs = Math.min(sch * 2, 130);
      var e = function (s) { return L(X(l), y0, X(120), y0 + s * hs, LI, 2); };
      g.innerHTML = svg(560, 290, PG(X(f) + ',' + (y0 - 20) + ' ' + X(120) + ',' + (y0 - hs) + ' ' + X(120) + ',' + (y0 + hs) + ' ' + X(f) + ',' + (y0 + 20), '#D5DBDF') + e(-1) + e(1) + lampe(X(l), y0) +
        C(X(f), y0 - 13, 7, PE) + PG(X(f) + ',' + (y0 - 8) + ' ' + (X(f) + 9) + ',' + (y0 + 20) + ' ' + (X(f) - 9) + ',' + (y0 + 20), PE) + R(X(120), 8, 8, 264, '#fff', GR) + R(X(120), y0 - hs, 8, 2 * hs, DU) +
        T(X(f), y0 + 44, 'Figur 10 cm', { g: 16 }) + T(X(120) - 8, 284, 'Schirm', { a: 'end', g: 16 }) + T(20, 26, 'Schatten: ' + Math.round(sch) + ' cm', { a: 'start', b: 1, g: 20 }), 'Lampe, Figur und Schatten auf dem Schirm');
      r.lAus.textContent = l + ' cm'; r.fAus.textContent = f + ' cm';
      if (start && Math.round(sch) === 20) A.setze(0); if (start && Math.round(sch) === 30) A.setze(1);
    }
    var start = false; neu(); start = true;
  };

  /* ---------- Spiegel: Lampe drehen, bis der Strahl den Stern trifft ---------- */
  LAB.spiegel = function (box, h) {
    var g = h.el('div', 'abb'), runde = 0, licht = false, ZIEL = [{ a: 40, t: 'lot' }, { a: 65, t: 'spiegel' }]; box.appendChild(g);
    var r = regler(box, h, [{ id: 'a', t: 'Einfallswinkel', min: 5, max: 80, step: 5, v: 20, f: function () { licht = false; neu(); } }]);
    var kn = h.el('div', 'kn-r'), b = h.el('button', 'haupt', 'Licht an'); b.type = 'button'; kn.appendChild(b); box.appendChild(kn);
    var A = auftraege(box, h, ['Triff den ersten Stern. Überlege den Winkel, <b>bevor</b> du das Licht einschaltest.', 'Triff den zweiten Stern. Achtung: Welcher Winkel ist hier eingezeichnet?']);
    function pol(a, l) { var w = a * Math.PI / 180; return [280 + l * Math.sin(w), 250 - l * Math.cos(w)]; }
    function bogen(a1, a2, l) { var p = pol(a1, l), q = pol(a2, l); return '<path d="M' + p + ' A' + l + ' ' + l + ' 0 0 1 ' + q + '" fill="none" stroke="' + DU + '" stroke-width="2"/>'; }
    function neu() {
      var a = +r.a.value, z = ZIEL[runde], q = pol(-a, 215), s = pol(z.a, 215), e = pol(a, 215), m, inn = '';
      r.aAus.textContent = a + '°';
      inn += L(280, 250, 280, 30, GR, 2, 'stroke-dasharray="8 7"') + T(292, 40, 'Lot', { a: 'start', f: GR });
      inn += L(280, 250, s[0], s[1], '#B7C2C9', 2, 'stroke-dasharray="4 7"');
      if (z.t === 'lot') { m = pol(z.a / 2, 92); inn += bogen(0, z.a, 66) + T(m[0], m[1] + 6, z.a + '°'); } else { m = pol((z.a + 90) / 2, 100); inn += bogen(z.a, 90, 66) + T(m[0], m[1] + 6, (90 - z.a) + '°'); }
      inn += T(s[0], s[1] + 10, '★', { g: 38, f: licht && a === z.a ? '#2E8B57' : '#E0A93C' });
      inn += R(70, 250, 420, 12, '#C9D8E0', DU) + T(80, 288, 'Spiegel', { a: 'start' });
      if (licht) inn += strahl(q[0], q[1], 280, 250) + strahl(280, 250, e[0], e[1]); else inn += L(q[0], q[1], 280 + (q[0] - 280) * 0.8, 250 + (q[1] - 250) * 0.8, LI, 4);
      inn += lampe(q[0], q[1]);
      g.innerHTML = svg(560, 296, inn, 'Lampe, Spiegel, Lot und Stern');
    }
    b.onclick = function () {
      licht = true; neu(); if (runde > 1) return;
      if (+r.a.value === ZIEL[runde].a) { var i = runde; A.setze(i); if (!i) setTimeout(function () { runde = 1; licht = false; r.a.value = 20; neu(); }, 1300); } else h.fehler();
    };
    neu();
  };

  /* ---------- Finsternisse: Mond auf der Bahn verschieben (Blick von oben, nicht maßstäblich) ---------- */
  LAB.finsternis = function (box, h) {
    var g = h.el('div', 'abb'); box.appendChild(g);
    var r = regler(box, h, [{ id: 'w', t: 'Mond', min: 0, max: 355, step: 5, v: 60, f: function () { neu(); } }]);
    var kn = h.el('div', 'kn-r'), sag = h.el('p', '', ''), A;
    function pos() { var w = +r.w.value; return w; }
    [['Sonnenfinsternis?', 180, 0, 'Der Mond steht zwischen Sonne und Erde. Sein Schatten fällt auf die Erde.'], ['Mondfinsternis?', 0, 1, 'Die Erde steht zwischen Sonne und Mond. Der Mond taucht in den Erdschatten ein.'], ['Halbmond?', 90, 2, 'Wir sehen die beleuchtete Hälfte des Mondes von der Seite. Mit dem Erdschatten hat das nichts zu tun.']].forEach(function (x) {
      var b = h.el('button', 'haupt', x[0]); b.type = 'button';
      b.onclick = function () {
        var w = pos(), ok = x[2] === 2 ? (w === 90 || w === 270) : w === x[1];
        if (ok) { sag.innerHTML = '<b>Ja!</b> ' + x[3]; A.setze(x[2]); } else { h.fehler(); sag.innerHTML = '<b>Nein, so noch nicht.</b> ' + (x[2] === 0 ? 'Wessen Schatten muss auf die Erde fallen?' : x[2] === 1 ? 'Wo liegt der Schatten der Erde?' : 'Von der Erde aus muss man genau die halbe helle Seite sehen.'); }
      };
      kn.appendChild(b);
    });
    box.appendChild(kn); box.appendChild(sag);
    A = auftraege(box, h, ['Stell eine <b>Sonnenfinsternis</b> ein.', 'Stell eine <b>Mondfinsternis</b> ein.', 'Stell einen <b>Halbmond</b> ein.']);
    function halb(x, y, r0, hell, dunkel) { return C(x, y, r0, dunkel) + '<path d="M' + x + ' ' + (y - r0) + ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + x + ' ' + (y + r0) + ' Z" fill="' + hell + '"/>' + C(x, y, r0, 'none', '#fff', 1); }
    function neu() {
      var w = pos(), a = w * Math.PI / 180, ex = 360, ey = 150, mx = ex + 115 * Math.cos(a), my = ey - 115 * Math.sin(a); r.wAus.textContent = w + '°';
      var imSchatten = w === 0, s = R(0, 0, 560, 300, '#14222C', null, 10);
      s += PG(ex + ',' + (ey - 27) + ' 560,' + (ey - 21) + ' 560,' + (ey + 21) + ' ' + ex + ',' + (ey + 27), '#050B10');
      s += PG(mx + ',' + (my - 11) + ' ' + (mx + 105) + ',' + my + ' ' + mx + ',' + (my + 11), '#050B10');
      s += '<path d="M0 60 A95 95 0 0 1 0 240 Z" fill="#FFD23F"/>' + [60, 105, 150, 195, 240].map(function (y) { return strahl(96, y, 190, y, '#FFD23F', 0.9); }).join('');
      s += '<circle cx="' + ex + '" cy="' + ey + '" r="115" fill="none" stroke="#7F8E98" stroke-width="1.5" stroke-dasharray="5 6"/>';
      s += halb(ex, ey, 27, '#6FB7E8', '#1D4E77') + (imSchatten ? C(mx, my, 11, '#7A3B2A', '#fff', 1) : halb(mx, my, 11, '#F4F1E6', '#59636B'));
      s += '<g>' + ['Sonne|38|156|#222', 'Erde|' + ex + '|' + (ey + 48) + '|#fff', 'Mond|' + (mx - 18) + '|' + (my + 6) + '|#fff'].map(function (t) { t = t.split('|'); return T(t[1], t[2], t[0], { f: t[3], a: t[0] === 'Mond' ? 'end' : 'middle' }); }).join('') + '</g>';
      g.innerHTML = svg(560, 300, s, 'Sonne links, Erde rechts, Mond auf seiner Bahn');
    }
    neu();
  };

  /* ---------- Brechung an der Wasseroberfläche (n = 1,33) ---------- */
  LAB.brechung = function (box, h) {
    var g = h.el('div', 'abb'), raus = false, bewegt = false; box.appendChild(g);
    wahlleiste(box, h, ['von Luft in Wasser', 'von Wasser in Luft'], function (i) { raus = !!i; neu(); }, 0);
    var r = regler(box, h, [{ id: 'a', t: 'Einfallswinkel', min: 0, max: 80, v: 40, f: function () { bewegt = true; neu(); } }]);
    var A = auftraege(box, h, ['<b>Luft in Wasser:</b> Finde den Einfallswinkel, bei dem das Licht nicht abknickt.', '<b>Wasser in Luft:</b> Finde den kleinsten Einfallswinkel, bei dem kein Licht mehr aus dem Wasser herauskommt.']);
    function neu() {
      var a = +r.a.value, w = a * Math.PI / 180, si = Math.sin(w), cx = 280, cy = 150, l = 135, s, total, b;
      s = R(0, 150, 560, 150, W) + L(0, 150, 560, 150, WR, 3) + L(cx, 14, cx, 286, GR, 2, 'stroke-dasharray="8 7"') + T(cx + 10, 28, 'Lot', { a: 'start', f: GR }) + T(16, 30, 'Luft', { a: 'start', b: 1 }) + T(16, 286, 'Wasser', { a: 'start', b: 1 });
      var o = raus ? 1 : -1; total = raus && si * 1.33 > 1;
      s += strahl(cx - l * si, cy + o * l * Math.cos(w), cx, cy);
      if (!total) { b = Math.asin(raus ? si * 1.33 : si / 1.33); s += strahl(cx, cy, cx + l * Math.sin(b), cy - o * l * Math.cos(b), RO); }
      else s += strahl(cx, cy, cx + l * si, cy + l * Math.cos(w));
      s += T(544, raus ? 286 : 30, 'Einfallswinkel ' + a + '°', { a: 'end' }) + T(544, raus ? 30 : 286, total ? 'kein Licht in der Luft' : 'Brechungswinkel ' + Math.round(b * 180 / Math.PI) + '°', { a: 'end', f: RO });
      g.innerHTML = svg(560, 300, s, 'Lichtstrahl an der Wasseroberfläche'); r.aAus.textContent = a + '°';
      if (bewegt && !raus && a === 0) A.setze(0); if (raus && a === 49) A.setze(1);
    }
    neu();
  };

  /* ---------- Sammellinse: Gegenstand verschieben (f = 10 cm) ---------- */
  LAB.linse = function (box, h) {
    var g = h.el('div', 'abb'), bewegt = false; box.appendChild(g);
    var r = regler(box, h, [{ id: 'g', t: 'Kerze', min: 5, max: 40, v: 32, f: function () { bewegt = true; neu(); } }]);
    var A = auftraege(box, h, ['Stell das Bild <b>genau so groß</b> ein wie die Kerze.', 'Mach das Bild auf dem Schirm <b>größer</b> als die Kerze.', 'Benutze die Linse als <b>Lupe</b>: Das Bild steht aufrecht.']);
    function kerze(x, y, hh, f, auf) { var s = auf ? -1 : 1; return L(x, y, x, y + s * hh * 0.72, f, 8) + '<ellipse cx="' + x + '" cy="' + (y + s * hh * 0.86) + '" rx="5" ry="' + Math.max(3, hh * 0.14) + '" fill="#F2A007"/>'; }
    function neu() {
      var d = +r.g.value, K = 6, cx = 270, cy = 150, G = 40, f = 10, s = '', X = function (c) { return cx + c * K; }, bw, v; r.gAus.textContent = d + ' cm';
      s += L(0, cy, 560, cy, GR, 1.5) + '<ellipse cx="' + cx + '" cy="' + cy + '" rx="11" ry="118" fill="#CFE6F5" stroke="' + WR + '" stroke-width="2"/>' + C(X(-f), cy, 4, DU) + C(X(f), cy, 4, DU) + T(X(-f), cy + 24, 'F') + T(X(f), cy + 24, 'F');
      s += kerze(X(-d), cy, G, PE, true) + T(X(-d) - 10, cy - 14, 'Kerze', { g: 16, a: 'end' });
      var text;
      if (d === f) { s += strahl(X(-d), cy - G, cx, cy - G) + L(cx, cy - G, X(f) * 2 - cx + 60, cy + G * 2, LI, 3) + L(X(-d), cy - G, X(30), cy + 3 * G, LI, 3); text = 'Kein Bild: Die Strahlen laufen parallel.'; }
      else {
        bw = f * d / (d - f); v = bw / d;
        if (bw > 0) {
          s += strahl(X(-d), cy - G, cx, cy - G) + L(cx, cy - G, X(bw), cy + G * v, LI, 3) + L(X(-d), cy - G, X(bw), cy + G * v, LI, 3) + kerze(X(bw), cy, G * v, RO, false);
          text = X(bw) > 540 || G * v > 140 ? 'Das Bild ist sehr groß und weit weg.' : 'Umgekehrtes Bild, ' + (v > 1.01 ? 'größer als' : v < 0.99 ? 'kleiner als' : 'genau so groß wie') + ' die Kerze';
        } else {
          s += strahl(X(-d), cy - G, cx, cy - G) + L(cx, cy - G, X(25), cy - G + 25 / f * G, LI, 3) + L(X(-d), cy - G, X(25), cy + 25 / d * G, LI, 3) +
            L(cx, cy - G, X(bw), cy + G * v, LI, 2, 'stroke-dasharray="5 6"') + L(X(-d), cy - G, X(bw), cy + G * v, LI, 2, 'stroke-dasharray="5 6"') + '<g opacity=".5">' + kerze(X(bw), cy, -G * v, RO, true) + '</g>';
          text = 'Aufrechtes, vergrößertes Bild. Ein Schirm kann es nicht auffangen.';
        }
      }
      g.innerHTML = svg(560, 300, s + R(0, 272, 560, 28, '#fff') + T(280, 292, text, { b: 1 }), text);
      if (!bewegt) return; if (d === 2 * f) A.setze(0); if (d > f && d < 2 * f) A.setze(1); if (d < f) A.setze(2);
    }
    neu();
  };

  /* ---------- Auge und Brille: passende Linse wählen ---------- */
  LAB.brille = function (box, h) {
    var F = [{ t: 'Kundin 1: Beim Blick in die <b>Ferne</b> ist alles unscharf.', nah: false, x: -34, r: 2 }, { t: 'Kunde 2: Beim <b>Lesen</b> ist alles unscharf.', nah: true, x: 40, r: 1 }], fall = 0, li = 0, sag;
    var kopf = h.el('p', '', ''), g = h.el('div', 'abb'); box.appendChild(kopf); box.appendChild(g);
    var an = wahlleiste(box, h, ['ohne Brille', 'Sammellinse', 'Zerstreuungslinse'], function (i) { li = i; neu(); }, 0);
    sag = h.el('p', '', ''); box.appendChild(sag); sag.style.minHeight = '3em';
    var A = auftraege(box, h, ['Kundin 1 sieht wieder scharf.', 'Kunde 2 sieht wieder scharf.']);
    function neu() {
      var c = F[fall], ex = 350, r0 = 80, cy = 130, net = ex + r0 - 4, lx = ex - r0 + 14, brx = 170, s = '', dx = li === 0 ? c.x : li === c.r ? 0 : c.x * 1.7, fx = net + dx;
      kopf.innerHTML = c.t;
      s += C(ex, cy, r0, '#FBF7F1', DU, 3) + '<path d="M' + (ex + 46) + ' ' + (cy - 65) + ' A80 80 0 0 1 ' + (ex + 46) + ' ' + (cy + 65) + '" fill="none" stroke="#D9694F" stroke-width="8"/>' + '<ellipse cx="' + lx + '" cy="' + cy + '" rx="11" ry="32" fill="#CFE6F5" stroke="' + WR + '" stroke-width="2"/>';
      [-1, 1].forEach(function (k) {
        var hy = 24, y0 = c.nah ? 0 : k * hy, yB = c.nah ? k * 16 : k * hy, yL = li === 0 ? (c.nah ? k * 24 : k * hy) : li === 1 ? k * (c.nah ? 20 : 17) : k * 30;
        s += L(c.nah ? 20 : 0, cy + y0, brx, cy + yB, LI, 3) + L(brx, cy + yB, lx, cy + yL, LI, 3);
        var ende = Math.max(fx, net), m = -yL / (fx - lx); s += L(lx, cy + yL, Math.min(net, ende), cy + yL + m * (net - lx), LI, 3);
        if (fx > net) s += L(net, cy + yL + m * (net - lx), fx, cy, LI, 2, 'stroke-dasharray="5 5"');
      });
      if (li === 1) s += '<ellipse cx="' + brx + '" cy="' + cy + '" rx="10" ry="52" fill="#CFE6F5" stroke="' + WR + '" stroke-width="2"/>';
      if (li === 2) s += '<path d="M' + (brx - 13) + ' 78 H' + (brx + 13) + ' Q' + (brx - 1) + ' 130 ' + (brx + 13) + ' 182 H' + (brx - 13) + ' Q' + (brx + 1) + ' 130 ' + (brx - 13) + ' 78 Z" fill="#CFE6F5" stroke="' + WR + '" stroke-width="2"/>';
      s += C(fx, cy, 6, RO) + T(ex + 92, cy - 62, 'Netzhaut', { a: 'start' }) + T(lx + 4, 240, 'Augenlinse', { g: 17 }) + (li ? T(brx, 212, 'Brille') : '') + T(4, 24, c.nah ? 'Licht von einem nahen Punkt' : 'Licht von weit weg', { a: 'start' });
      g.innerHTML = svg(560, 256, s, 'Auge im Schnitt mit Lichtstrahlen');
      sag.innerHTML = li === c.r ? '<b>Scharf!</b> Die Strahlen treffen sich genau auf der Netzhaut.' : 'Unscharf: Die Strahlen treffen sich <b>' + (dx < 0 ? 'vor' : 'hinter') + '</b> der Netzhaut' + (li ? ', sogar noch weiter weg als ohne Brille.' : '.');
      if (li === c.r) { A.setze(fall); if (!fall) { var b = h.el('button', '', 'Nächster Kunde ›'); b.type = 'button'; b.style.cssText = 'min-height:46px;border:0;border-radius:12px;background:#FFD23F;font-weight:bold;padding:6px 18px;margin-left:10px'; b.onclick = function () { fall = 1; li = 0; an(0); neu(); }; sag.appendChild(b); } } else if (li) h.fehler();
    }
    neu();
  };

  /* ---------- Farbiges Licht mischen ---------- */
  LAB.mischen = function (box, h) {
    var an = [false, false, false], Z = [['Gelb', '#FFFF00', [1, 1, 0]], ['Cyan (Türkis)', '#00FFFF', [0, 1, 1]], ['Magenta (Pink)', '#FF00FF', [1, 0, 1]], ['Weiß', '#FFFFFF', [1, 1, 1]]], bs = [];
    var g = h.el('div', 'abb'); box.appendChild(g);
    var d = h.el('div', 'seg'); ['Rot', 'Grün', 'Blau'].forEach(function (t, i) { var b = h.el('button', '', 'Lampe ' + t); b.type = 'button'; b.onclick = function () { an[i] = !an[i]; b.classList.toggle('an', an[i]); b.setAttribute('aria-pressed', String(an[i])); neu(); }; d.appendChild(b); bs.push(b); }); box.appendChild(d);
    var A = auftraege(box, h, Z.map(function (z) { return '<b>' + z[0] + '</b> in der Mitte'; }));
    function neu() {
      var F = ['#FF0000', '#00FF00', '#0000FF'], P = [[230, 105], [330, 105], [280, 185]];
      g.innerHTML = svg(560, 290, R(0, 0, 560, 290, '#0B0B0B', null, 10) + '<g style="isolation:isolate">' + an.map(function (x, i) { return x ? '<circle cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="92" fill="' + F[i] + '" style="mix-blend-mode:screen"/>' : ''; }).join('') + '</g>', 'Lichtflecken auf der Wand');
      Z.forEach(function (z, j) { if (z[2].every(function (v, i) { return !!v === an[i]; })) A.setze(j); });
    }
    neu();
  };

  /* ---------- Farbige Kleidung in farbigem Licht ---------- */
  LAB.kleider = function (box, h) {
    var li = 0, LT = [[1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]], NL = ['weißes Licht', 'rotes Licht', 'grünes Licht', 'blaues Licht'], O = [['Hemd', [0.96, 0.96, 0.96]], ['Hemd', [0.86, 0.07, 0.07]], ['Hemd', [0.05, 0.82, 0.12]], ['Hemd', [0.05, 0.07, 0.85]]], NA = ['weiß', 'rot', 'grün', 'blau'];
    var g = h.el('div', 'abb'); box.appendChild(g); wahlleiste(box, h, NL, function (i) { li = i; neu(); }, 0);
    var A = auftraege(box, h, ['Finde ein Licht, in dem das <b>blaue</b> Hemd fast schwarz aussieht.', 'Finde ein Licht, in dem man das <b>weiße</b> und das <b>grüne</b> Hemd kaum unterscheiden kann.']);
    function neu() {
      var s = R(0, 0, 560, 220, '#101418', null, 10);
      O.forEach(function (o, i) {
        var c = 'rgb(' + o[1].map(function (v, k) { return Math.round(255 * v * LT[li][k]); }).join(',') + ')', x = 22 + i * 134;
        s += '<path transform="translate(' + x + ' 40)" d="M34 0 L46 10 H68 L80 0 L114 22 L100 50 L88 44 V120 H26 V44 L14 50 L0 22 Z" fill="' + c + '" stroke="#5A666E" stroke-width="1.5"/>' + T(x + 57, 194, NA[i], { f: '#fff' });
      });
      g.innerHTML = svg(560, 220, s, 'Vier Hemden in ' + NL[li]);
      if (li === 1 || li === 2) A.setze(0); if (li === 2) A.setze(1);
    }
    neu();
  };
})();
