/* Simulationen im Petrol-Design – gemeinsamer Rahmen (Stand 26.12.2026). Gehört zu assets/sim.css.
   Eine Seite ruft SIM.start({ klein, titel, teile: [ … ] }) auf. Ein Teil hat:
     name, h (Höhe der Grafik, Breite immer 760), ziel, tipp, weiter, auftr: [[Frage, Erklärung], …], merke
     bedien: [ Regler, Auswahl, Schalter, Knöpfe … ]  (siehe SIM.regler, SIM.auswahl, SIM.schalter, SIM.knopf)
     bild(): gibt den SVG-Inhalt als Text zurück, info(): Text unter der Grafik
     zieh(name, x, y): Ziehen an Elementen mit data-zieh="name" · tipp2(name): Antippen von data-tipp="name"
     lauf(dt): optional, für Bewegungen; gibt true zurück, solange sich etwas bewegt
   Direkt verlinken: #l1, #l2 …; Teile können mit hash(text) eigene Sprungziele annehmen. */
var SIM = (function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var cfg, nr = 0, T, svg, letzte = 0, ziehName = null;

  /* ---------- Hilfen ---------- */
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var z = function (v, n) { return v.toFixed(n || 0).replace('-', '−').replace('.', ','); };
  var p = function (v) { return Math.round(v * 10) / 10; };
  var text = function (x, y, s, cls, anker) { return '<text x="' + p(x) + '" y="' + p(y) + '" class="' + (cls || 'lbl') + '" text-anchor="' + (anker || 'middle') + '">' + s + '</text>'; };
  var linie = function (x1, y1, x2, y2, cls, mehr) { return '<line x1="' + p(x1) + '" y1="' + p(y1) + '" x2="' + p(x2) + '" y2="' + p(y2) + '" class="' + (cls || '') + '" ' + (mehr || '') + '/>'; };
  var flaeche = function (pts, cls, mehr) { return '<polygon points="' + pts.map(function (q) { return p(q[0]) + ',' + p(q[1]); }).join(' ') + '" class="' + (cls || '') + '" ' + (mehr || '') + '/>'; };
  /* Strahl als Linienzug mit Pfeilspitze in der Mitte jedes genügend langen Stücks */
  var strahl = function (pts, cls, mehr) {
    var d = 'M' + pts.map(function (q) { return p(q[0]) + ' ' + p(q[1]); }).join('L');
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      if (l < 44) continue;
      var ux = dx / l, uy = dy / l, m = 0.55, x = a[0] + dx * m, y = a[1] + dy * m, s = 9;
      d += 'M' + p(x - ux * s - uy * s * 0.6) + ' ' + p(y - uy * s + ux * s * 0.6) + 'L' + p(x) + ' ' + p(y) + 'L' + p(x - ux * s + uy * s * 0.6) + ' ' + p(y - uy * s - ux * s * 0.6);
    }
    return '<path d="' + d + '" class="' + (cls || 'strahl') + '" ' + (mehr || '') + '/>';
  };
  var auge = function (x, y, r, links) {   /* Auge von der Seite, schaut nach links oder rechts */
    var s = links ? -1 : 1;
    return '<g transform="translate(' + p(x) + ' ' + p(y) + ') scale(' + s * r / 20 + ' ' + r / 20 + ')"><path d="M-20 0Q0 -22 18 -6L20 0L18 6Q0 20 -20 0Z" fill="#fff" stroke="#1f2f3d" stroke-width="2.4"/><ellipse cx="11" cy="0" rx="6" ry="9.5" fill="#3E7CB1"/><ellipse cx="13" cy="0" rx="3" ry="5" fill="#111"/></g>';
  };
  /* Brechungspunkt auf der waagrechten Grenze y = ys: von A (Brechzahl nA) nach B (nB) */
  var brechpunkt = function (A, B, ys, nA, nB) {
    var lo = Math.min(A[0], B[0]), hi = Math.max(A[0], B[0]), s = B[0] >= A[0] ? 1 : -1;
    for (var i = 0; i < 50; i++) {
      var x = (lo + hi) / 2;
      var a = nA * Math.abs(x - A[0]) / (Math.hypot(x - A[0], ys - A[1]) || 1e-9), b = nB * Math.abs(B[0] - x) / (Math.hypot(B[0] - x, ys - B[1]) || 1e-9);
      if ((a > b) === (s > 0)) hi = x; else lo = x;
    }
    return (lo + hi) / 2;
  };

  /* ---------- Bedienelemente: lesen und schreiben S[feld] ---------- */
  var regler = function (S, feld, titel, min, max, schritt, zeige, links, rechts) {
    return { html: '<span class="lab">' + titel + '</span><div class="regler"><input type="range" min="' + min + '" max="' + max + '" step="' + schritt + '" aria-label="' + titel + '"><span class="rw"><span>' + (links || '') + '</span><b></b><span>' + (rechts || '') + '</span></span></div>',
      an: function (e) { e.querySelector('input').oninput = function () { S[feld] = +this.value; neu(); }; },
      neu: function (e) { var i = e.querySelector('input'); if (+i.value !== S[feld]) i.value = S[feld]; e.querySelector('b').textContent = zeige(S[feld]); } };
  };
  var auswahl = function (S, feld, titel, werte, danach) {
    return { html: '<span class="lab">' + titel + '</span><span class="seg">' + werte.map(function (w, i) { return '<button type="button" data-i="' + i + '">' + w[1] + '</button>'; }).join('') + '</span>',
      an: function (e) { e.querySelectorAll('button').forEach(function (b) { b.onclick = function () { S[feld] = werte[+b.dataset.i][0]; if (danach) danach(); neu(); }; }); },
      neu: function (e) { e.querySelectorAll('button').forEach(function (b) { var an = werte[+b.dataset.i][0] === S[feld]; b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); }); } };
  };
  var schalter = function (S, titel, felder) {   /* felder: [[feld, Text], …] */
    return { html: '<span class="lab">' + titel + '</span>' + felder.map(function (f) { return '<button type="button" class="chip" data-f="' + f[0] + '"><span class="led"></span>' + f[1] + '</button>'; }).join(''),
      an: function (e) { e.querySelectorAll('button').forEach(function (b) { b.onclick = function () { S[b.dataset.f] = !S[b.dataset.f]; neu(); }; }); },
      neu: function (e) { e.querySelectorAll('button').forEach(function (b) { b.classList.toggle('an', !!S[b.dataset.f]); b.setAttribute('aria-pressed', !!S[b.dataset.f]); }); } };
  };
  var knopf = function (texte, tun, titel) {   /* texte: Text oder Funktion */
    return { html: (titel ? '<span class="lab">' + titel + '</span>' : '') + '<button type="button" class="knopf"></button>',
      an: function (e) { e.querySelector('button').onclick = function () { tun(); neu(); }; },
      neu: function (e) { e.querySelector('button').textContent = typeof texte === 'function' ? texte() : texte; } };
  };

  /* ---------- Anzeige ---------- */
  function neu() {
    if (!T) return;
    svg.innerHTML = T.bild();
    (T._el || []).forEach(function (q) { if (q[0].neu) q[0].neu(q[1]); if (q[0].wenn) q[1].hidden = !q[0].wenn(); });
    var i = T.info ? T.info() : ''; if ($('#info').innerHTML !== i) $('#info').innerHTML = i; $('#info').hidden = !i;
  }
  function klapp(cls, n, frage, mehr, antwort) {
    return '<details class="' + cls + '"><summary><span class="nr">' + n + '</span><span>' + frage + '</span><span class="mehr">' + mehr + ' ▾</span></summary><div class="erkl">' + antwort + '</div></details>';
  }
  function teil(i, merke) {
    nr = i; T = cfg.teile[i]; ziehName = null;
    document.querySelectorAll('#tabs button').forEach(function (b, k) { b.classList.toggle('an', k === i); b.setAttribute('aria-selected', k === i); });
    svg.setAttribute('viewBox', '0 0 760 ' + T.h); svg.setAttribute('aria-label', cfg.titel + ': ' + T.name);
    $('#ziel').innerHTML = '<b>Ziel:</b> ' + T.ziel; $('#tipp').textContent = T.tipp;
    var b = $('.bedien'); b.innerHTML = '';
    T._el = T.bedien.map(function (q) { var e = document.createElement('div'); e.className = 'zeile'; e.innerHTML = q.html; b.appendChild(e); if (q.an) q.an(e); return [q, e]; });
    b.hidden = !T.bedien.length;
    $('#auftraege').innerHTML = T.auftr.map(function (a, k) { return klapp('', k + 1, a[0], 'Erklärung', a[1]); }).join('') + (T.merke ? klapp('mk', '!', 'Was habe ich herausgefunden?', 'Aufdecken', T.merke) : '');
    var ende = i === cfg.teile.length - 1;
    $('#wTxt').innerHTML = T.weiter; $('#wLos').hidden = ende;
    if (!ende) { $('#wLos').href = '#l' + (i + 2); $('#wLos').textContent = 'Weiter zu Teil ' + (i + 2) + ' ›'; }
    if (merke !== false) history.replaceState(null, '', '#l' + (i + 1));
    if (T.start) T.start();
    neu();
  }
  function ausHash() {
    var h = decodeURIComponent(location.hash.slice(1)), m = /^l(\d)$/.exec(h);
    if (m && cfg.teile[m[1] - 1]) { teil(m[1] - 1, false); return true; }
    for (var i = 0; i < cfg.teile.length; i++) if (cfg.teile[i].hash && cfg.teile[i].hash(h)) { teil(i, false); return true; }
    return false;
  }
  function punkt(e) {
    var m = svg.getScreenCTM(); if (!m) return null;
    var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [q.x, q.y];
  }
  function schleife(jetzt) {
    var dt = Math.min(0.05, (jetzt - letzte) / 1000); letzte = jetzt;
    if (T && T.lauf && dt > 0 && T.lauf(dt)) neu();
    requestAnimationFrame(schleife);
  }
  function start(c) {
    cfg = c;
    document.body.insertAdjacentHTML('afterbegin',
      '<header><a class="zurStart" href="material.html">‹ Material</a><small>' + c.klein + ' · Simulation</small><h1>' + c.titel + '</h1><nav class="modi" role="tablist" id="tabs">' +
      c.teile.map(function (t, i) { return '<button type="button" role="tab"><span class="lv">' + (i + 1) + '</span>' + t.name + '</button>'; }).join('') + '</nav></header>' +
      '<main><section class="karte" id="karte"><p class="ziel" id="ziel"></p><div id="stage"><button id="fs" type="button" title="Vollbild" aria-label="Vollbild">⛶</button><svg id="svg" role="img"></svg><p class="tipp2" id="tipp"></p></div><p class="info" id="info" aria-live="polite"></p><div class="bedien"></div></section>' +
      '<section class="karte auftraege"><h2>Beobachtungsaufträge</h2><p style="margin:0 0 6px;font-size:15px;color:var(--text2)">Vermute und probiere erst selbst. Dann klappst du die Erklärung auf.</p><div id="auftraege"></div></section>' +
      '<section class="karte weiter"><p id="wTxt"></p><a class="los zweit" href="material.html">Zum Material</a><a class="los" id="wLos" href="#l2">Weiter ›</a></section></main>');
    svg = $('#svg');
    document.querySelectorAll('#tabs button').forEach(function (b, i) { b.onclick = function () { teil(i); }; });
    $('#wLos').onclick = function (e) { e.preventDefault(); teil(nr + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    var fs = $('#fs'); if (!$('#karte').requestFullscreen) fs.hidden = true;
    fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else $('#karte').requestFullscreen(); };
    svg.addEventListener('pointerdown', function (e) {
      var g = e.target.closest('[data-zieh]'), t = e.target.closest('[data-tipp]');
      if (g) { ziehName = g.dataset.zieh; svg.setPointerCapture(e.pointerId); e.preventDefault(); }
      else if (t && T.tippe) { T.tippe(t.dataset.tipp, punkt(e)); neu(); }
    });
    svg.addEventListener('pointermove', function (e) { if (!ziehName) return; var q = punkt(e); if (q) { T.zieh(ziehName, q[0], q[1]); neu(); } });
    ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { ziehName = null; }); });
    window.addEventListener('hashchange', ausHash);
    if (!ausHash()) teil(0, false);
    requestAnimationFrame(function (t) { letzte = t; requestAnimationFrame(schleife); });
  }
  return { start: start, neu: neu, regler: regler, auswahl: auswahl, schalter: schalter, knopf: knopf, clamp: clamp, z: z, p: p, text: text, linie: linie, flaeche: flaeche, strahl: strahl, auge: auge, brechpunkt: brechpunkt };
})();
