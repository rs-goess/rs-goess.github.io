/* Begriffsnetz: Begriffe ziehen, mit beschrifteten Pfeilen verbinden, Wirkung durchs Netz laufen lassen.
   Aufruf: ?karte=vierecke  ·  ?klasse=m6  ·  &lehrer=1 (alle Karten, Lösung sofort)  ·  #k=… eigenes Netz im Link.
   Gespeichert wird nur auf dem Gerät (localStorage), gesendet wird nichts. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var par = new URLSearchParams(location.search), LEHRER = par.has('lehrer');
  var KL = { m5: 'Mathe 5a', m6: 'Mathe 6c', m10: 'Mathe 10c', p7: 'Physik 7a', p8: 'Physik 8b', p9: 'Physik 9b', p10: 'Physik 10c' };
  var FARBEN = ['#FFD9C2', '#CFE6FF', '#D6F0CF', '#F3D9F7', '#FFEFAE', '#CDEFEA'];
  var DX = 330, DY = 165;
  var K, kennung, Z, alt = [], sicht = { s: 1, x: 0, y: 0 }, gewaehlt = null, lauf = 0, werte = null, muster = null, elemente = {}, meldeUhr;

  /* ---------- Text mit Formeln (nie als HTML einsetzen) ---------- */
  function schreib(el, text) {
    el.textContent = '';
    String(text).split(/(\$[^$]+\$)/).forEach(function (t) {
      if (/^\$[^$]+\$$/.test(t) && window.katex) {
        var s = document.createElement('span');
        try { katex.render(t.slice(1, -1), s, { throwOnError: true, trust: false, maxExpand: 50 }); } catch (e) { s.textContent = t; }
        el.appendChild(s);
      } else if (t) el.appendChild(document.createTextNode(t));
    });
    return el;
  }
  function neu(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text != null) schreib(e, text); return e; }
  function knopf(text, fn, klasse) { var b = neu('button', 'knopf ' + (klasse || ''), text); b.type = 'button'; b.onclick = fn; return b; }
  function melde(text, ms) { var m = $('meldung'); schreib(m, text); m.classList.add('da'); clearTimeout(meldeUhr); if (ms !== 0) meldeUhr = setTimeout(function () { m.classList.remove('da'); }, ms || 3500); }
  function meldeWeg() { $('meldung').classList.remove('da'); }

  /* ---------- Übersicht ---------- */
  function heute() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function adresse(k) { var q = new URLSearchParams(); if (k) q.set('karte', k); if (par.get('klasse')) q.set('klasse', par.get('klasse')); if (LEHRER) q.set('lehrer', '1'); q = q.toString(); return location.pathname + (q ? '?' + q : ''); }
  function uebersicht() {
    $('arbeit').hidden = true; $('start').hidden = false; document.title = 'Begriffsnetz';
    var nur = par.get('klasse'), liste = $('liste'); liste.textContent = '';
    if (KL[nur]) { document.documentElement.dataset.klasse = nur; $('heim').href = '../' + nur + '/'; $('heim').textContent = 'Zurück zu ' + KL[nur]; }
    else { $('heim').textContent = 'Alle Klassen'; }
    Object.keys(KL).forEach(function (kl) {
      if (nur && nur !== kl) return;
      var da = Object.keys(KARTEN).filter(function (k) { var c = KARTEN[k]; return c.klasse.split(' ').indexOf(kl) >= 0 && (LEHRER || (c.ab && c.ab <= heute())); });
      if (!da.length) return;
      if (!nur) liste.appendChild(neu('h2', '', KL[kl]));
      da.forEach(function (k) {
        var b = neu('button', 'karte'); b.type = 'button';
        b.appendChild(neu('b', '', KARTEN[k].frage)); b.appendChild(neu('small', '', KARTEN[k].titel));
        b.onclick = function () { history.pushState(null, '', adresse(k)); oeffne(k, KARTEN[k]); };
        liste.appendChild(b);
      });
    });
    $('eigen').open = !liste.children.length;
  }
  function packe(o) { var b = ''; new TextEncoder().encode(JSON.stringify(o)).forEach(function (c) { b += String.fromCharCode(c); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function entpacke(s) {
    try {
      var o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); })));
      var b = {}; if (!Array.isArray(o.b)) return null;
      o.b.slice(0, 24).forEach(function (t, i) { if (String(t).trim()) b['e' + i] = String(t).slice(0, 60); });
      if (!Object.keys(b).length) return null;
      return { titel: 'Eigenes Netz', frage: String(o.f || 'Wie hängt das zusammen?').slice(0, 120), typ: o.w ? 'wirkung' : 'netz', start: Object.keys(b)[0], begriffe: b, verben: o.w ? ['erhöht', 'verringert'] : ['ist', 'hat', 'braucht', 'führt zu'], muster: [] };
    } catch (e) { return null; }
  }
  $('eigenform').onsubmit = function (ev) {
    ev.preventDefault(); var f = ev.target;
    var b = f.begriffe.value.split('\n').map(function (t) { return t.trim(); }).filter(Boolean); if (!b.length) return;
    var s = packe({ f: f.frage.value.trim(), b: b, w: f.wirkung.checked ? 1 : 0 });
    history.pushState(null, '', adresse() + '#k=' + s); leite();
  };

  /* ---------- Karte öffnen ---------- */
  function leer() { var n = {}; n[K.start] = { x: 0, y: 0 }; return { n: n, p: [] }; }
  function oeffne(k, karte) {
    kennung = k; K = karte; alt = []; gewaehlt = null; werte = null; muster = null; lauf++;
    K.muster = K.muster.map(function (m) { return Array.isArray(m) ? { a: m[0], b: m[1], t: m[2], v: m[3] || '' } : m; });
    var kl = (K.klasse || par.get('klasse') || '').split(' ');
    document.documentElement.dataset.klasse = kl.indexOf(par.get('klasse')) >= 0 ? par.get('klasse') : kl[0];
    Z = leer();
    try {
      var g = JSON.parse(localStorage.getItem('netz.' + k));
      if (g && g.n && Array.isArray(g.p)) {
        Object.keys(g.n).forEach(function (i) { if (!K.begriffe[i] || !isFinite(g.n[i].x) || !isFinite(g.n[i].y)) delete g.n[i]; });
        g.p = g.p.filter(function (e) { return g.n[e.a] && g.n[e.b]; });
        if (Object.keys(g.n).length) Z = g;
      }
    } catch (e) {}
    $('start').hidden = true; $('arbeit').hidden = false;
    document.title = K.titel + ' – Begriffsnetz';
    schreib($('frage'), K.frage); schreib($('bedingung'), K.bedingung || '');
    $('tipp').hidden = $('musterknopf').hidden = !K.muster.length;
    elemente = {}; $('knoten').textContent = '';
    zeichne(); passe();
    if (Object.keys(Z.n).length < 2) melde('Zieh einen Begriff ins Feld. Tippe dann zwei Begriffe nacheinander an, um sie zu verbinden.', 7000); else meldeWeg();
  }
  function merke() { alt.push(JSON.stringify(Z)); if (alt.length > 60) alt.shift(); }
  function sichere() { if (!muster) try { localStorage.setItem('netz.' + kennung, JSON.stringify(Z)); } catch (e) {} }
  function bild() { return muster ? muster.z : Z; }

  /* ---------- Zeichnen ---------- */
  function astfarben(z) {
    var f = {}, n = 0, schlange = [];
    if (!z.n[K.start]) return f;
    f[K.start] = '';
    z.p.forEach(function (e) { var o = e.a === K.start ? e.b : e.b === K.start ? e.a : null; if (o && !(o in f)) { f[o] = FARBEN[n++ % FARBEN.length]; schlange.push(o); } });
    while (schlange.length) { var i = schlange.shift(); z.p.forEach(function (e) { var o = e.a === i ? e.b : e.b === i ? e.a : null; if (o && !(o in f)) { f[o] = f[i]; schlange.push(o); } }); }
    return f;
  }
  function zeichne() {
    var z = bild(), farbe = astfarben(z), box = $('knoten');
    Object.keys(elemente).forEach(function (i) { if (!z.n[i]) { elemente[i].remove(); delete elemente[i]; } });
    Object.keys(z.n).forEach(function (i) {
      var el = elemente[i];
      if (!el) {
        el = elemente[i] = neu('div', 'wort neu'); el.tabIndex = 0; el.setAttribute('role', 'button'); el.dataset.id = i;
        el.appendChild(neu('span', '', K.begriffe[i])); box.appendChild(el);
      }
      el.style.left = z.n[i].x + 'px'; el.style.top = z.n[i].y + 'px';
      el.classList.toggle('erst', i === K.start); el.classList.toggle('gewaehlt', i === gewaehlt);
      el.style.setProperty('--f', farbe[i] || '#fff');
      var w = el.querySelector('.wert'), soll = werte && i in werte.stand ? werte.stand[i] : null;
      if (w && String(w.dataset.w) !== String(soll)) { w.remove(); w = null; }
      if (soll !== null && !w) { w = neu('span', 'wert w' + soll, { '1': '↑ mehr', '-1': '↓ weniger', '0': 'bleibt gleich', 'x': 'nicht eindeutig' }[soll]); w.dataset.w = soll; el.appendChild(w); }
    });
    linien(); leiste(); aktion();
    $('rueck').disabled = !alt.length || !!muster; $('ordnen').disabled = $('leeren').disabled = $('tipp').disabled = !!muster;
    $('saetze').disabled = !z.p.length;
    $('musterknopf').disabled = !muster && !LEHRER && !fertig();
    $('musterknopf').title = $('musterknopf').disabled ? 'Erst alle Begriffe verbinden' : '';
    $('musterknopf').textContent = muster ? 'Mein Netz' : 'Lösung';
  }
  function fertig() { var da = {}; Z.p.forEach(function (e) { da[e.a] = da[e.b] = 1; }); return Object.keys(K.begriffe).every(function (i) { return da[i]; }); }
  function rahmen(i, rand) { var el = elemente[i], n = bild().n[i], w = el.offsetWidth / 2 + rand, h = el.offsetHeight / 2 + rand; return { l: n.x - w, r: n.x + w, o: n.y - h, u: n.y + h }; }
  function linien() {
    var z = bild(), g = $('pfade'), s = $('schilder'), NS = 'http://www.w3.org/2000/svg'; g.textContent = ''; s.textContent = '';
    z.p.forEach(function (e, nr) {
      var a = z.n[e.a], b = z.n[e.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      var doppelt = z.p.some(function (f) { return f !== e && f.a === e.b && f.b === e.a; });
      // Liegt ein anderer Begriff auf der geraden Linie, geht der Pfeil im Bogen daran vorbei.
      var bogen = doppelt ? .22 : 0;
      if (!bogen) Object.keys(z.n).some(function (i) {
        if (i === e.a || i === e.b) return false; var r = rahmen(i, 6);
        for (var t = .1; t < .95; t += .05) { var x = a.x + dx * t, y = a.y + dy * t; if (x > r.l && x < r.r && y > r.o && y < r.u) { bogen = .45; return true; } } return false;
      });
      var cx = (a.x + b.x) / 2 - dy * bogen, cy = (a.y + b.y) / 2 + dx * bogen, ra = rahmen(e.a, 3), rb = rahmen(e.b, 8), pk = [];
      for (var k = 0; k <= 80; k++) {
        var t = k / 80, u = 1 - t, x = u * u * a.x + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
        if ((x > ra.l && x < ra.r && y > ra.o && y < ra.u) || (x > rb.l && x < rb.r && y > rb.o && y < rb.u)) continue;
        pk.push([x, y]);
      }
      if (pk.length < 2) return;
      var p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M' + pk.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'));
      p.setAttribute('class', 'p' + (werte && werte.an.indexOf(nr) >= 0 ? ' an' : '')); g.appendChild(p);
      var m = pk[Math.floor(pk.length * (doppelt ? .4 : .5))], el = neu('button', 'schild'); el.type = 'button';
      if (e.v) { var v = neu('i', e.v === '+' ? 'plus' : '', e.v === '+' ? '+' : '−'); el.appendChild(v); }
      el.appendChild(neu('span', '', e.t || (e.v ? '' : '…'))); el.style.left = m[0] + 'px'; el.style.top = m[1] + 'px';
      el.setAttribute('aria-label', 'Pfeil ändern: ' + satz(e));
      el.onclick = function () { if (!muster) pfeilDialog(e, false); }; s.appendChild(el);
    });
  }
  function satz(e) { return K.begriffe[e.a] + ' ' + (e.t || '…') + ' ' + K.begriffe[e.b]; }
  function leiste() {
    var l = $('leiste'), rest = Object.keys(K.begriffe).filter(function (i) { return !Z.n[i]; });
    l.hidden = !!muster; $('schritte').hidden = !muster;
    if (muster) { var t = document.querySelector('#schritte .text'); if (t && muster.text) schreib(t, werte && werte.text || muster.text); return; }
    l.textContent = '';
    l.appendChild(neu('p', werte && werte.text ? 'ergebnis' : '', werte && werte.text ? werte.text : rest.length ? 'Noch nicht einsortiert: ' + rest.length : Z.p.length ? 'Alle Begriffe liegen im Feld. Lies deine Pfeile als Sätze vor.' : 'Alle Begriffe liegen im Feld.'));
    rest.forEach(function (i) { var b = neu('button', 'stueck', K.begriffe[i]); b.type = 'button'; b.dataset.id = i; l.appendChild(b); });
    document.documentElement.style.setProperty('--u', $('unten').offsetHeight + 'px');
  }
  function aktion() {
    var a = $('aktion'), z = bild(); a.textContent = '';
    if (!gewaehlt || !z.n[gewaehlt]) { a.hidden = true; return; }
    var i = gewaehlt;
    if (K.typ === 'wirkung' && z.p.some(function (e) { return e.a === i && e.v; })) {
      a.appendChild(knopf('↑ mehr', function () { wirke(i, 1); }, 'haupt')); a.appendChild(knopf('↓ weniger', function () { wirke(i, -1); }));
    }
    if (!muster) a.appendChild(knopf('Zurücklegen', function () { merke(); delete Z.n[i]; Z.p = Z.p.filter(function (e) { return e.a !== i && e.b !== i; }); waehle(null); stopp(); sichere(); zeichne(); }));
    if (!a.children.length) { a.hidden = true; return; }
    a.hidden = false;
    var f = $('feld').getBoundingClientRect(), x = f.left + sicht.x + z.n[i].x * sicht.s, y = f.top + sicht.y + z.n[i].y * sicht.s + elemente[i].offsetHeight / 2 * sicht.s + 14, b = a.offsetWidth / 2 + 8;
    if (y + a.offsetHeight > f.bottom - 4) y = f.top + sicht.y + z.n[i].y * sicht.s - elemente[i].offsetHeight / 2 * sicht.s - a.offsetHeight - 24;
    a.style.left = Math.max(b, Math.min(innerWidth - b, x)) + 'px'; a.style.top = Math.max(f.top + 4, y) + 'px';
  }
  function waehle(i) { gewaehlt = i; }

  /* ---------- Ausschnitt ---------- */
  function setze(weich) { var w = $('welt'); w.classList.toggle('gleitet', !!weich); w.style.transform = 'translate(' + sicht.x + 'px,' + sicht.y + 'px) scale(' + sicht.s + ')'; aktion(); }
  function passe(weich) {
    var f = $('feld'), l = 1e9, r = -1e9, o = 1e9, u = -1e9;
    Object.keys(bild().n).forEach(function (i) { var q = rahmen(i, 0); l = Math.min(l, q.l); r = Math.max(r, q.r); o = Math.min(o, q.o); u = Math.max(u, q.u); });
    if (l > r) return;
    var rx = f.clientWidth < 700 ? 18 : 60, ry = f.clientWidth < 700 ? 34 : 46, max = Math.min(1.7, Math.max(1, f.clientHeight / 560));
    sicht.s = Math.max(.25, Math.min(max, (f.clientWidth - 2 * rx) / (r - l), (f.clientHeight - 2 * ry) / (u - o)));
    sicht.x = f.clientWidth / 2 - (l + r) / 2 * sicht.s; sicht.y = f.clientHeight / 2 - (o + u) / 2 * sicht.s; setze(weich);
  }
  function inWelt(x, y) { var f = $('feld').getBoundingClientRect(); return { x: (x - f.left - sicht.x) / sicht.s, y: (y - f.top - sicht.y) / sicht.s }; }
  function zoome(k, x, y) { var f = $('feld').getBoundingClientRect(), n = Math.max(.25, Math.min(3, sicht.s * k)); k = n / sicht.s; x -= f.left; y -= f.top; sicht.x = x - (x - sicht.x) * k; sicht.y = y - (y - sicht.y) * k; sicht.s = n; setze(); }
  addEventListener('resize', function () { if (!$('arbeit').hidden) { passe(); leiste(); } });
  $('feld').addEventListener('wheel', function (e) { e.preventDefault(); zoome(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });

  /* ---------- Finger und Maus ---------- */
  var finger = {}, zug = null;
  $('feld').addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('.schild')) return;
    finger[e.pointerId] = [e.clientX, e.clientY]; $('feld').setPointerCapture(e.pointerId);
    var w = e.target.closest('.wort');
    if (Object.keys(finger).length > 1) { zug = null; return; }
    zug = { id: w && w.dataset.id, x: e.clientX, y: e.clientY, sx: sicht.x, sy: sicht.y, weit: false }; if (zug.id) { zug.nx = bild().n[zug.id].x; zug.ny = bild().n[zug.id].y; }
  });
  $('feld').addEventListener('pointermove', function (e) {
    if (!finger[e.pointerId]) return;
    var ids = Object.keys(finger);
    if (ids.length === 2) {
      var a = finger[ids[0]], b = finger[ids[1]], vor = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      finger[e.pointerId] = [e.clientX, e.clientY]; a = finger[ids[0]]; b = finger[ids[1]];
      sicht.x += (a[0] + b[0]) / 2 - mx; sicht.y += (a[1] + b[1]) / 2 - my;
      if (vor > 10) zoome(Math.hypot(a[0] - b[0], a[1] - b[1]) / vor, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return;
    }
    finger[e.pointerId] = [e.clientX, e.clientY]; if (!zug) return;
    var dx = e.clientX - zug.x, dy = e.clientY - zug.y; if (!zug.weit && Math.hypot(dx, dy) < 7) return;
    if (!zug.weit) { zug.weit = true; if (zug.id && !muster) merke(); }
    if (zug.id) { var n = bild().n[zug.id]; n.x = zug.nx + dx / sicht.s; n.y = zug.ny + dy / sicht.s; elemente[zug.id].style.left = n.x + 'px'; elemente[zug.id].style.top = n.y + 'px'; linien(); aktion(); }
    else { sicht.x = zug.sx + dx; sicht.y = zug.sy + dy; setze(); }
  });
  function los(e) {
    if (!finger[e.pointerId]) return; delete finger[e.pointerId]; var z = zug; zug = null; if (!z || e.type === 'pointercancel') return;
    if (z.weit) { if (z.id) { sichere(); zeichne(); } return; }
    if (z.id) tippe(z.id); else { waehle(null); stopp(); zeichne(); }
  }
  $('feld').addEventListener('pointerup', los); $('feld').addEventListener('pointercancel', los);
  $('knoten').addEventListener('keydown', function (e) {
    var w = e.target.closest('.wort'); if (!w) return; var i = w.dataset.id, d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tippe(i); }
    else if (d) { e.preventDefault(); if (!muster) merke(); bild().n[i].x += d[0]; bild().n[i].y += d[1]; sichere(); zeichne(); }
  });
  function tippe(i) {
    if (muster || !gewaehlt || gewaehlt === i) {
      waehle(gewaehlt === i ? null : i); stopp(); zeichne();
      if (gewaehlt && !muster && Object.keys(Z.n).length > 1 && Z.p.length < 2) melde('Tippe jetzt auf den Begriff, zu dem der Pfeil gehen soll.');
      return;
    }
    verbinde(gewaehlt, i);
  }
  function verbinde(a, b) {
    var da = Z.p.filter(function (e) { return e.a === a && e.b === b; })[0];
    meldeWeg(); pfeilDialog(da || { a: a, b: b, t: '', v: '' }, !da);
  }

  /* Begriffe aus der Leiste: antippen oder ziehen */
  var griff = null;
  $('leiste').addEventListener('pointerdown', function (e) { var b = e.target.closest('.stueck'); if (!b || e.button) return; griff = { b: b, i: b.dataset.id, x: e.clientX, y: e.clientY, g: null }; b.setPointerCapture(e.pointerId); });
  $('leiste').addEventListener('pointermove', function (e) {
    if (!griff) return; if (!griff.g && Math.hypot(e.clientX - griff.x, e.clientY - griff.y) < 8) return;
    if (!griff.g) { griff.g = griff.b.cloneNode(true); griff.g.classList.add('geist'); document.body.appendChild(griff.g); griff.b.style.opacity = .3; }
    griff.g.style.left = e.clientX + 'px'; griff.g.style.top = e.clientY + 'px';
  });
  function ablegen(e) {
    if (!griff) return; var g = griff; griff = null; if (!g.g) return; g.g.remove(); g.b.style.opacity = '';
    var f = $('feld').getBoundingClientRect(); g.b.dataset.gezogen = 1;
    if (e.type === 'pointerup' && e.clientY < f.bottom && e.clientY > f.top) lege(g.i, inWelt(e.clientX, e.clientY));
  }
  $('leiste').addEventListener('pointerup', ablegen); $('leiste').addEventListener('pointercancel', ablegen);
  $('leiste').addEventListener('click', function (e) {
    var b = e.target.closest('.stueck'); if (!b) return; if (b.dataset.gezogen) { delete b.dataset.gezogen; return; }
    var von = gewaehlt; lege(b.dataset.id, platz(von || K.start), true); if (von) verbinde(von, b.dataset.id);
  });
  function lege(i, ort, zeig) { merke(); stopp(); Z.n[i] = ort; sichere(); zeichne(); if (zeig) passe(true); }
  function platz(bei) {
    var m = Z.n[bei] || { x: 0, y: 0 }, best = null;
    for (var r = 1; r < 6 && !best; r++) [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]].some(function (d) {
      var x = m.x + d[0] * 280 * r, y = m.y + d[1] * 150 * r;
      if (Object.keys(Z.n).every(function (i) { return Math.abs(Z.n[i].x - x) > 240 || Math.abs(Z.n[i].y - y) > 90; })) { best = { x: x, y: y }; return true; } return false;
    });
    return best || { x: m.x + 60, y: m.y + 900 };
  }

  /* ---------- Fenster ---------- */
  function fenster(titel) { var d = $('dlg'); d.textContent = ''; d.appendChild(neu('h3', '', titel)); return d; }
  $('dlg').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  function pfeilDialog(e, istNeu) {
    var d = fenster(K.begriffe[e.a] + ' … ' + K.begriffe[e.b]), f = neu('form'), ein = neu('input'); ein.type = 'text'; ein.maxLength = 50; ein.value = e.t; ein.placeholder = 'Was steht am Pfeil?'; ein.setAttribute('aria-label', 'Text am Pfeil'); ein.autocomplete = 'off';
    f.appendChild(ein);
    var v = neu('div', 'vorschlag'); (K.verben || []).forEach(function (t) { v.appendChild(knopf(t, function () { ein.value = t; if (K.typ !== 'wirkung') f.requestSubmit(); })); }); f.appendChild(v);
    if (K.typ === 'wirkung') {
      var z = neu('fieldset', 'zeichen');
      [['+', '+  je mehr, desto mehr'], ['-', '−  je mehr, desto weniger'], ['', 'ohne Zeichen']].forEach(function (o) {
        var l = neu('label'), r = neu('input'); r.type = 'radio'; r.name = 'v'; r.value = o[0]; r.checked = !istNeu && e.v === o[0]; r.required = true; l.appendChild(r); l.appendChild(document.createTextNode(o[1])); z.appendChild(l);
      }); f.appendChild(z);
    }
    var r = neu('div', 'reihe');
    if (!istNeu) {
      r.appendChild(knopf('Löschen', function () { merke(); Z.p.splice(Z.p.indexOf(e), 1); ende(); }));
      r.appendChild(knopf('Umdrehen', function () { merke(); var a = e.a; e.a = e.b; e.b = a; ende(); }));
    }
    r.appendChild(knopf('Abbrechen', function () { d.close(); }));
    var ok = neu('button', 'knopf haupt', 'Fertig'); r.appendChild(ok); f.appendChild(r); d.appendChild(f);
    function ende() { d.close(); waehle(null); stopp(); sichere(); zeichne(); }
    f.onsubmit = function (ev) {
      ev.preventDefault(); merke(); e.t = ein.value.trim(); if (K.typ === 'wirkung') e.v = f.elements.v.value; if (istNeu) Z.p.push(e); ende();
      if (istNeu && fertig() && K.muster.length) melde('Alle Begriffe sind verbunden.' + (K.typ === 'wirkung' ? ' Tippe einen an und teste die Wirkung.' : ' Jetzt kannst du vergleichen: „Lösung“.'), 5000);
    };
    d.showModal(); if (matchMedia('(hover:hover)').matches) ein.focus();
  }
  $('saetze').onclick = function () {
    var d = fenster('Lies vor: Stimmt jeder Satz?'), u = neu('ul');
    bild().p.forEach(function (e) { var l = neu('li'); l.appendChild(neu('span', '', K.begriffe[e.a])); l.appendChild(document.createTextNode(' ')); l.appendChild(neu('em', '', e.t || '…')); l.appendChild(document.createTextNode(' ')); l.appendChild(neu('span', '', K.begriffe[e.b])); u.appendChild(l); });
    d.appendChild(u); var r = neu('div', 'reihe'); r.appendChild(knopf('Schließen', function () { d.close(); }, 'haupt')); d.appendChild(r); d.showModal();
  };
  $('teilen').onclick = function () {
    var d = fenster('Diese Aufgabe auf andere Geräte'), q = new URLSearchParams(); if (KARTEN[kennung]) q.set('karte', kennung);
    var url = location.origin + location.pathname + (KARTEN[kennung] ? '?' + q : location.hash), b = neu('div', 'qr');
    try { var c = qrcode(0, 'L'); c.addData(url); c.make(); b.innerHTML = c.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); d.appendChild(b); } catch (e) {}
    if (url.length < 160) { var p = neu('p', 'adresse'); p.textContent = url; d.appendChild(p); }
    var r = neu('div', 'reihe'); r.appendChild(knopf('Link kopieren', function () { var k = this; if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { k.textContent = 'Kopiert'; }); })); r.appendChild(knopf('Schließen', function () { d.close(); }, 'haupt')); d.appendChild(r); d.showModal();
  };
  $('leeren').onclick = function () { if (!Z.p.length && Object.keys(Z.n).length < 2) return; merke(); stopp(); waehle(null); Z = leer(); sichere(); zeichne(); passe(true); melde('Alles liegt wieder in der Leiste. „Rückgängig“ holt dein Netz zurück.'); };
  $('rueck').onclick = function () { if (!alt.length) return; Z = JSON.parse(alt.pop()); waehle(null); stopp(); sichere(); zeichne(); };
  $('zurueck').onclick = function () { history.pushState(null, '', adresse()); leite(); };
  $('tipp').onclick = function () {
    var offen = K.muster.filter(function (m) { return !Z.p.some(function (e) { return (e.a === m.a && e.b === m.b) || (e.a === m.b && e.b === m.a); }); });
    if (!offen.length) { melde('Alle Verbindungen der Lösung sind schon da. Findest du noch eine eigene?'); return; }
    var m = offen.sort(function (x, y) { return (!!Z.n[y.a] + !!Z.n[y.b]) - (!!Z.n[x.a] + !!Z.n[x.b]); })[0];
    [m.a, m.b].forEach(function (i) { var el = elemente[i]; if (el) { el.classList.remove('ziel', 'neu'); void el.offsetWidth; el.classList.add('ziel'); } });
    melde('Wie hängen „' + K.begriffe[m.a] + '“ und „' + K.begriffe[m.b] + '“ zusammen?', 6000);
  };

  /* ---------- Ordnen: Ebenen vom Startbegriff aus ---------- */
  function ebenen(z) {
    var stufe = {}, reihen = [], ids = Object.keys(z.n), s = [];
    function von(i) { if (i in stufe) return; stufe[i] = 0; s.push(i); while (s.length) { var j = s.shift(); z.p.forEach(function (e) { var o = e.a === j ? e.b : e.b === j ? e.a : null; if (o && !(o in stufe)) { stufe[o] = stufe[j] + 1; s.push(o); } }); } }
    if (z.n[K.start]) von(K.start); z.p.forEach(function (e) { von(e.a); });
    ids.forEach(function (i) { var k = i in stufe ? stufe[i] : reihen.length; (reihen[k] = reihen[k] || []).push(i); });
    var y = 0, ort = {};
    reihen.filter(Boolean).forEach(function (r, nr) {
      function mitte(i) { var s = 0, n = 0; z.p.forEach(function (e) { var o = e.a === i ? e.b : e.b === i ? e.a : null; if (o && ort[o]) { s += ort[o].x; n++; } }); return n ? s / n : 0; }
      if (nr) r.sort(function (a, b) { return mitte(a) - mitte(b); });
      var breit = r.map(function (i) { return elemente[i].offsetWidth; }), x = -(breit.reduce(function (a, b) { return a + b; }, 0) + 70 * (r.length - 1)) / 2;
      r.forEach(function (i, k) { ort[i] = { x: x + breit[k] / 2, y: y }; x += breit[k] + 70; }); y += 150;
    });
    return ort;
  }
  $('ordnen').onclick = function () { merke(); Z.n = ebenen(Z); sichere(); zeichne(); passe(true); };

  /* ---------- Wirkung testen ----------
     Alle Wege ohne Wiederholung ab dem gewählten Begriff; das Vorzeichen ist das Produkt der Pfeile.
     Verschiedene Vorzeichen am selben Begriff: nicht eindeutig. Trifft ein Weg sich selbst, ist es eine Rückkopplung. */
  function berechne(p, quelle, richtung) {
    var an = {}, kreis = {}, zahl = 0; an[quelle] = { s: [richtung], t: 0 };
    (function geh(i, s, weg, vz) {
      if (++zahl > 20000) return;
      p.forEach(function (e, nr) {
        if (e.a !== i || !e.v) return; var f = e.v === '+' ? 1 : -1, wo = weg.indexOf(e.b);
        if (wo >= 0) { kreis[weg.slice(wo).slice().sort().join()] = vz.slice(wo).reduce(function (a, b) { return a * b; }, f); return; }
        var z = an[e.b] = an[e.b] || { s: [], t: weg.length, p: [] }; if (z.s.indexOf(s * f) < 0) z.s.push(s * f); z.t = Math.min(z.t, weg.length);
        geh(e.b, s * f, weg.concat(e.b), vz.concat(f));
      });
    })(quelle, richtung, [quelle], []);
    return { an: an, kreise: Object.keys(kreis).map(function (k) { return kreis[k]; }) };
  }
  function stopp() { lauf++; werte = null; }
  function wirke(i, r) {
    stopp(); var nr = lauf, z = bild(), erg = berechne(z.p, i, r), t = 0, max = 0; waehle(null); meldeWeg();
    Object.keys(erg.an).forEach(function (k) { max = Math.max(max, erg.an[k].t); }); werte = { stand: {}, an: [] };
    (function schritt() {
      if (nr !== lauf) return;
      Object.keys(erg.an).forEach(function (k) { var w = erg.an[k]; if (w.t === t) werte.stand[k] = w.s.length > 1 ? 'x' : w.s[0]; });
      werte.an = []; z.p.forEach(function (e, n) { if (e.v && erg.an[e.a] && erg.an[e.a].t < t + (t === max ? 1 : 0)) werte.an.push(n); });
      if (t === max) {
        z.p.forEach(function (e) { [e.a, e.b].forEach(function (k) { if (e.v && !(k in werte.stand)) werte.stand[k] = 0; }); });
        var texte = [], unklar = Object.keys(werte.stand).filter(function (k) { return werte.stand[k] === 'x'; });
        if (unklar.length) texte.push('Bei „' + K.begriffe[unklar[0]] + '“ wirken zwei Wege gegeneinander. Das Netz allein entscheidet das nicht.');
        if (erg.kreise.some(function (k) { return k < 0; })) texte.push('Rückkopplung: Der Kreis bremst sich selbst.');
        if (erg.kreise.some(function (k) { return k > 0; })) texte.push('Rückkopplung: Der Kreis verstärkt sich.');
        werte.text = texte.join(' ');
      }
      zeichne(); if (t++ < max) setTimeout(schritt, 850);
    })();
  }

  /* ---------- Lösung Pfeil für Pfeil ---------- */
  $('musterknopf').onclick = function () {
    stopp(); waehle(null); meldeWeg();
    if (muster) { muster = null; } else { muster = { nr: 0, z: null }; stelle(0); return; }
    zeichne(); passe(true);
  };
  function stelle(nr) {
    stopp(); waehle(null); meldeWeg(); muster.nr = nr;
    var z = { n: {}, p: K.muster.slice(0, nr).map(function (e) { return { a: e.a, b: e.b, t: e.t, v: e.v }; }) }, hoch = $('feld').clientWidth < 700, da = [K.start];
    z.p.forEach(function (e) { da.push(e.a, e.b); });
    da.forEach(function (i) { var l = K.lage[i]; z.n[i] = hoch ? { x: l[0] * 250, y: l[1] * 150 } : { x: l[0] * DX, y: l[1] * DY }; });
    muster.z = z; var s = $('schritte'), n = K.muster.length; s.textContent = '';
    zeichne();
    muster.text = (nr === n ? K.deutung : nr ? K.begriffe[K.muster[nr - 1].a] + ' ' + K.muster[nr - 1].t + ' ' + K.begriffe[K.muster[nr - 1].b] + '.' : 'Eine mögliche Lösung. Auch andere Pfeile können stimmen.');
    s.appendChild(neu('div', 'text', muster.text));
    var v = knopf('Zurück', function () { stelle(nr - 1); }); v.disabled = !nr; s.appendChild(v);
    if (nr < n) { s.appendChild(knopf('Nächster Pfeil', function () { stelle(nr + 1); }, 'haupt')); s.appendChild(knopf('Alle', function () { stelle(n); })); }
    document.documentElement.style.setProperty('--u', $('unten').offsetHeight + 'px');
    passe(true);
  }

  /* ---------- Start ---------- */
  function leite() {
    par = new URLSearchParams(location.search); LEHRER = par.has('lehrer'); stopp(); if ($('dlg').open) $('dlg').close();
    var k = par.get('karte'), h = /^#k=([\w-]+)$/.exec(location.hash), e = h && entpacke(h[1]);
    if (e) oeffne('eigen.' + h[1], e);
    else if (k && Object.prototype.hasOwnProperty.call(KARTEN, k)) oeffne(k, KARTEN[k]);
    else uebersicht();
  }
  addEventListener('popstate', leite);
  window.NETZ = { berechne: berechne };
  var bereit = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('600 22px Lexend'), new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve();
  bereit.then(leite, leite);
})();
