/* =====================================================================
   lernpfad.js – Selbstlernpfad mit Stationen (Übungsstunden, Tablet)
   Inhalt je Seite: window.LERNPFAD = { id, klasse, titel, text, zurueck, stationen: [ … ], ende: 'html' }
   Station: { name, kann: 'Ich kann …', schritte: [ … ] }
   Ablauf: Der erste Schritt mit check: true ist die Einstiegsfrage. Wer sie auf Anhieb schafft,
   überspringt alle Schritte mit art 'info' (kann sie aber über „Zurück“ ansehen).
   Schritte (art):
     info       { titel, html }
     wahl       { frage, html, a: [{ t, ok, fb }], mehr: true, warum }
     sortieren  { frage, html, sorten: [..], dinge: [{ t, s: Nummer der Sorte, fb }], warum }
     reihe      { frage, saetze: [in richtiger Reihenfolge], warum }
     zahl       { frage, html, einh, ok: Zahl, tol, fehler: [{ w, t, tol }], tipp, warum,
                  loesung: { geg: [..], ges, re: [{ z, cmd, tipp }], antwort } }
     schreiben  { frage, html, muster, punkte: [..] }
     labor      { frage, html, labor: 'name in LABOR', opt, warum }
   Mathematik steht zwischen $…$ (KaTeX), Dezimalkomma einfach als Komma schreiben.
   Fortschritt bleibt nur im Browser (localStorage). Eigene Texte werden nicht gespeichert.
   ===================================================================== */
(function () {
  'use strict';
  var P = window.LERNPFAD, KEY = 'lernpfad-' + P.id, wurzel = document.createElement('div');
  wurzel.className = 'lp'; document.body.insertBefore(wurzel, document.body.firstChild);

  function tex(x) {
    x = x.replace(/(\d),(\d)/g, '$1{,}$2');
    try { return katex.renderToString(x, { throwOnError: false, strict: 'ignore' }); } catch (e) { return x; }
  }
  function fmt(s) { return String(s || '').replace(/\$([^$]+)\$/g, function (_, x) { return tex(x); }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = fmt(html); return e; }
  function mischen(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function zahl(s) {
    s = String(s).replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.');
    return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
  }

  /* ---------- Fortschritt: je Station eine Liste, 1 = auf Anhieb, 0.5 = mit Hilfe, 0 = Lösung angesehen, null = offen ---------- */
  var stand = {};
  try { stand = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  P.stationen.forEach(function (s, i) {
    if (!Array.isArray(stand[i]) || stand[i].length !== s.schritte.length) stand[i] = s.schritte.map(function () { return null; });
  });
  function sichern() { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) {} }
  function lage(i) {
    var n = 0, offen = 0, summe = 0;
    P.stationen[i].schritte.forEach(function (s, j) { if (s.art === 'info') return; n++; if (stand[i][j] == null) offen++; else summe += stand[i][j]; });
    if (offen === n) return { cls: '', st: 'offen', txt: 'Los' };
    if (offen) return { cls: '', st: 'mitten', txt: (n - offen) + ' von ' + n };
    var q = summe / n;
    return q >= 0.8 ? { cls: 'sitzt', st: 'fertig', txt: 'Sitzt' } : q >= 0.5 ? { cls: 'fast', st: 'fertig', txt: 'Fast sicher' } : { cls: 'neu', st: 'fertig', txt: 'Noch mal üben' };
  }

  /* ---------- Übersicht ---------- */
  function kopf(links, rechts) {
    var k = el('div', 'lp-kopf'); k.appendChild(links); k.appendChild(el('span', '', rechts)); return k;
  }
  function uebersicht() {
    wurzel.innerHTML = '';
    var a = el('a', '', '‹ ' + (P.zurueckText || 'Material')); a.href = P.zurueck || 'material.html';
    wurzel.appendChild(kopf(a, P.klasse));
    wurzel.appendChild(el('div', 'lp-titel', '<h1>' + P.titel + '</h1><p>' + P.text + '</p>'));
    var ul = el('ol', 'weg'), alleFertig = true, ueben = [];
    P.stationen.forEach(function (s, i) {
      var l = lage(i); if (l.st !== 'fertig') alleFertig = false; else if (l.cls !== 'sitzt') ueben.push(s.name);
      var li = el('li', l.cls, '<span class="nr">' + (l.cls === 'sitzt' ? '✓' : i + 1) + '</span>');
      var b = el('button', '', '<span class="tx"><b>' + s.name + '</b><small>' + s.kann + '</small></span><span class="st">' + l.txt + '</span>');
      b.type = 'button';
      b.onclick = function () {
        if (l.st === 'fertig') { stand[i] = stand[i].map(function () { return null; }); sichern(); }
        var j = stand[i].findIndex(function (x, k) { return x == null && P.stationen[i].schritte[k].art !== 'info'; });
        zeige(i, l.st === 'mitten' && j > 0 ? j : 0);
      };
      li.appendChild(b); ul.appendChild(li);
    });
    wurzel.appendChild(ul);
    if (alleFertig) {
      var e = el('div', 'karte', '<h2>' + (ueben.length ? 'Alle Stationen geschafft' : 'Alles sitzt!') + '</h2>' +
        (ueben.length ? '<p>Hier lohnt sich eine zweite Runde: <b>' + ueben.join('</b>, <b>') + '</b>. Tippe die Station einfach noch einmal an.</p>' : '<p>Du hast jede Station sicher gelöst.</p>') + (P.ende || ''));
      wurzel.appendChild(e);
    }
    document.title = P.titel + ' – Selbstlernpfad'; window.scrollTo(0, 0);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {}
  }

  /* ---------- Ein Schritt ---------- */
  function zeige(i, j) {
    var S = P.stationen[i], s = S.schritte[j];
    try { history.replaceState(null, '', '#' + (i + 1) + '.' + (j + 1)); } catch (x) {}
    wurzel.innerHTML = '';
    var zur = el('button', '', '‹ Übersicht'); zur.type = 'button'; zur.onclick = uebersicht;
    wurzel.appendChild(kopf(zur, 'Station ' + (i + 1) + ': ' + S.name));
    var fort = el('div', 'fort');
    S.schritte.forEach(function (x, k) {
      var v = stand[i][k]; fort.appendChild(el('i', (v == null ? '' : v === 1 ? 'r' : v > 0 ? 'h' : 'f') + (k === j ? ' jetzt' : '')));
    });
    fort.setAttribute('role', 'img'); fort.setAttribute('aria-label', 'Schritt ' + (j + 1) + ' von ' + S.schritte.length);
    wurzel.appendChild(fort);
    var k = el('section', 'karte'); wurzel.appendChild(k);
    if (s.check) k.appendChild(el('h2', '', 'Kannst du das schon?'));
    else if (s.titel) k.appendChild(el('h2', '', s.titel));
    if (s.frage) k.appendChild(el('p', 'frage', s.frage));
    if (s.html) k.appendChild(el('div', '', typeof s.html === 'function' ? s.html() : s.html));

    var fuss = el('div', 'lp-fuss'), bz = el('button', '', '‹ Zurück'), bw = el('button', 'weiter', s.art === 'info' ? 'Weiter ›' : 'Überspringen ›');
    bz.type = bw.type = 'button';
    bz.onclick = function () { if (j) zeige(i, j - 1); else uebersicht(); };
    bw.onclick = function () {
      var n = j + 1;
      if (s.check && stand[i][j] === 1) while (n < S.schritte.length && S.schritte[n].art === 'info') n++;
      if (s.art !== 'info' && stand[i][j] == null) { stand[i][j] = 0; sichern(); }
      if (n < S.schritte.length) zeige(i, n); else abschluss(i);
    };
    fuss.appendChild(bz); fuss.appendChild(bw);
    if (s.art === 'info') bw.classList.add('los');
    wurzel.appendChild(fuss);
    function fertig(wert) {
      if (stand[i][j] == null) stand[i][j] = wert;
      sichern();
      var v = stand[i][j], p = fort.children[j]; p.className = (v === 1 ? 'r' : v > 0 ? 'h' : 'f') + ' jetzt';
      bw.textContent = 'Weiter ›'; bw.classList.add('los');
    }
    if (s.art !== 'info') ARTEN[s.art](k, s, fertig);
    document.title = S.name + ' – ' + P.titel; window.scrollTo(0, 0);
  }

  function abschluss(i) {
    var S = P.stationen[i], l = lage(i), n = 0, gut = 0;
    S.schritte.forEach(function (s, j) { if (s.art === 'info') return; n++; if (stand[i][j] === 1) gut++; });
    wurzel.innerHTML = '';
    var zur = el('button', '', '‹ Übersicht'); zur.type = 'button'; zur.onclick = uebersicht;
    wurzel.appendChild(kopf(zur, 'Station ' + (i + 1) + ': ' + S.name));
    var k = el('section', 'karte', '<h2>' + (l.cls === 'sitzt' ? 'Station geschafft: Das sitzt!' : l.cls === 'fast' ? 'Station geschafft: fast sicher' : 'Diese Station lohnt eine zweite Runde') + '</h2>' +
      '<p>' + gut + ' von ' + n + ' Aufgaben hast du auf Anhieb gelöst.</p><p class="merk"><b>Ziel:</b> ' + S.kann + '</p>');
    k.style.marginTop = '16px';
    var kn = el('div', 'kn-r'), naechste = -1;
    for (var x = 1; x < P.stationen.length; x++) { var y = (i + x) % P.stationen.length; if (lage(y).st !== 'fertig') { naechste = y; break; } }
    function knopf(t, cls, f) { var b = el('button', cls, t); b.type = 'button'; b.onclick = f; kn.appendChild(b); }
    if (naechste >= 0) knopf('Weiter zu Station ' + (naechste + 1) + ': ' + P.stationen[naechste].name, 'haupt', function () { zeige(naechste, 0); });
    else knopf('Zur Auswertung', 'haupt', uebersicht);
    if (l.cls !== 'sitzt') knopf('Station wiederholen', '', function () { stand[i] = stand[i].map(function () { return null; }); sichern(); zeige(i, 0); });
    k.appendChild(kn); wurzel.appendChild(k); window.scrollTo(0, 0);
  }

  /* ---------- Bausteine ---------- */
  function rueck(k) {
    var r = el('div', 'rueck'); r.hidden = true; r.setAttribute('aria-live', 'polite'); k.appendChild(r);
    return function (cls, html) { r.className = 'rueck ' + cls; r.innerHTML = fmt(html); r.hidden = !html; };
  }
  function knoepfe(k) {
    var d = el('div', 'kn-r'); k.appendChild(d);
    return function (t, cls, f) { var b = el('button', cls, t); b.type = 'button'; b.onclick = f; d.appendChild(b); return b; };
  }
  var LOB = ['Richtig!', 'Genau!', 'Stimmt!'];
  function lob() { return '<b>' + LOB[Math.floor(Math.random() * LOB.length)] + '</b> '; }

  var ARTEN = {
    wahl: function (k, s, fertig) {
      var ul = el('ul', 'wahl' + (s.mehr ? ' mehr' : '')), versuch = 0, zu = false, liste = [];
      if (s.mehr) k.appendChild(el('p', 'klein', 'Es können mehrere Antworten richtig sein.'));
      (s.fest ? s.a : mischen(s.a)).forEach(function (a) {
        var li = el('li'), b = el('button', '', '<span class="kx"></span><span>' + a.t + '</span>'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.onclick = function () {
          if (zu) return;
          if (!s.mehr) liste.forEach(function (x) { x.b.classList.remove('an'); x.b.setAttribute('aria-pressed', 'false'); });
          var an = b.classList.toggle('an'); b.setAttribute('aria-pressed', String(an)); bp.disabled = !liste.some(function (x) { return x.b.classList.contains('an'); });
        };
        li.appendChild(b); ul.appendChild(li); liste.push({ a: a, b: b, li: li });
      });
      k.appendChild(ul);
      var sag = rueck(k), kn = knoepfe(k), bp = kn('Prüfen', 'haupt', function () {
        versuch++;
        var falsch = liste.filter(function (x) { return x.b.classList.contains('an') && !x.a.ok; }), fehlt = liste.filter(function (x) { return x.a.ok && !x.b.classList.contains('an'); });
        falsch.forEach(function (x) {
          x.b.classList.remove('an'); x.b.classList.add('f'); x.b.disabled = true; x.b.querySelector('.kx').textContent = '✗';
          if (x.a.fb) x.li.appendChild(el('div', 'fb', x.a.fb));
        });
        if (!falsch.length && !fehlt.length) { ende(versuch === 1 ? 1 : 0.5, lob() + (s.warum || '')); return; }
        if (versuch >= 2) { ende(0, '<b>Das ist die Lösung.</b> ' + (s.warum || '')); return; }
        sag('falsch', falsch.length ? '<b>Noch nicht.</b> ' + (s.mehr ? 'Schau dir die rote Antwort an und probiere es noch einmal.' : 'Lies den Hinweis und wähle noch einmal.') : '<b>Fast.</b> Es fehlt noch mindestens eine richtige Antwort.');
        bp.disabled = !s.mehr;
      });
      bp.disabled = true;
      function ende(w, t) {
        zu = true; bp.hidden = true;
        liste.forEach(function (x) { x.b.disabled = true; if (x.a.ok) { x.b.classList.remove('an'); x.b.classList.add('r'); x.b.querySelector('.kx').textContent = '✓'; } });
        sag(w ? 'gut' : 'fast', t); fertig(w);
      }
    },

    sortieren: function (k, s, fertig) {
      var box = el('div', 'sorten'), versuch = 0, liste = [];
      mischen(s.dinge).forEach(function (d) {
        var z = el('div', 'ding', '<span>' + d.t + '</span>'), kn = el('div', 'kn'), x = { d: d, z: z, w: null, bs: [] };
        s.sorten.forEach(function (t, n) {
          var b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
          b.onclick = function () {
            x.w = n; x.bs.forEach(function (y, m) { y.classList.toggle('an', m === n); y.setAttribute('aria-pressed', String(m === n)); });
            z.classList.remove('f'); var fb = z.querySelector('.fb'); if (fb) fb.remove();
            bp.disabled = liste.some(function (y) { return y.w == null; });
          };
          x.bs.push(b); kn.appendChild(b);
        });
        z.appendChild(kn); box.appendChild(z); liste.push(x);
      });
      k.appendChild(box);
      var sag = rueck(k), kn2 = knoepfe(k), bp = kn2('Prüfen', 'haupt', function () {
        versuch++; var f = 0;
        liste.forEach(function (x) {
          var ok = x.w === x.d.s; x.z.classList.toggle('r', ok); x.z.classList.toggle('f', !ok); var alt = x.z.querySelector('.fb'); if (alt) alt.remove();
          if (ok) x.bs.forEach(function (b) { b.disabled = true; }); else { f++; if (x.d.fb) x.z.appendChild(el('div', 'fb', x.d.fb)); }
        });
        if (!f || versuch >= 2) {
          liste.forEach(function (x) { x.bs.forEach(function (b, m) { b.disabled = true; b.classList.toggle('an', m === x.d.s); }); });
          bp.hidden = true; sag(f ? 'fast' : 'gut', (f ? '<b>So ist es richtig zugeordnet.</b> ' : lob()) + (s.warum || '')); fertig(f ? 0 : versuch === 1 ? 1 : 0.5);
        } else { sag('falsch', '<b>' + (liste.length - f) + ' von ' + liste.length + ' stimmen.</b> Verbessere die roten Zeilen.'); }
      });
      bp.disabled = true;
    },

    reihe: function (k, s, fertig) {
      k.appendChild(el('p', 'klein', 'Tippe die Sätze in der richtigen Reihenfolge an. Noch einmal antippen nimmt die Nummer wieder weg.'));
      var ol = el('ul', 'reihe'), folge = [], versuch = 0, liste = [], zu = false;
      function neu() { liste.forEach(function (x) { var n = folge.indexOf(x); x.b.classList.toggle('an', n >= 0); x.kx.textContent = n >= 0 ? n + 1 : ''; }); bp.disabled = folge.length < liste.length; }
      mischen(s.saetze.map(function (t, n) { return { t: t, n: n }; })).forEach(function (x) {
        var li = el('li'); x.b = el('button', '', '<span class="kx"></span><span>' + x.t + '</span>'); x.b.type = 'button'; x.kx = x.b.querySelector('.kx');
        x.b.onclick = function () { if (zu) return; liste.forEach(function (y) { y.b.classList.remove('r', 'f'); }); var p = folge.indexOf(x); if (p >= 0) folge.splice(p, 1); else folge.push(x); sag('', ''); neu(); };
        li.appendChild(x.b); ol.appendChild(li); liste.push(x);
      });
      k.appendChild(ol);
      var sag = rueck(k), kn = knoepfe(k), bp = kn('Prüfen', 'haupt', function () {
        versuch++; var f = 0;
        folge.forEach(function (x, n) { var ok = x.n === n; if (!ok) f++; x.b.classList.add(ok ? 'r' : 'f'); });
        if (f && versuch < 2) { sag('falsch', '<b>Noch nicht ganz.</b> ' + (s.tipp || 'Überlege, was zuerst passiert.')); return; }
        zu = true; bp.hidden = true;
        if (f) { folge = liste.slice().sort(function (a, b) { return a.n - b.n; }); liste.forEach(function (x) { x.b.classList.remove('f'); x.b.classList.add('r'); }); neu(); folge.forEach(function (x) { ol.appendChild(x.b.parentNode); }); }
        sag(f ? 'fast' : 'gut', (f ? '<b>Das ist die richtige Reihenfolge.</b> ' : lob()) + (s.warum || '')); fertig(f ? 0 : versuch === 1 ? 1 : 0.5);
      });
      neu();
    },

    zahl: function (k, s, fertig) {
      var e = el('div', 'eingabe', '<label for="lp-in">' + (s.label || 'Dein Ergebnis:') + '</label><input id="lp-in" inputmode="decimal" autocomplete="off"><b>' + s.einh + '</b>'), inp = e.querySelector('input'), versuch = 0, hilfe = false, aus = false;
      if (s.loesung) k.appendChild(el('p', 'klein', 'Rechne zuerst im Heft oder in Goodnotes, wie gewohnt mit geg. und ges. Prüfe dann dein Ergebnis.'));
      k.appendChild(e);
      var bp = el('button', '', 'Prüfen'); bp.type = 'button'; bp.style.cssText = 'min-height:48px;border:0;border-radius:12px;padding:8px 20px;font-weight:bold;background:var(--petrol2);color:#fff'; e.appendChild(bp);
      var sag = rueck(k), ort = el('div'); k.appendChild(ort); var kn = knoepfe(k);
      function nah(a, b, t) { return Math.abs(a - b) <= (t == null ? Math.abs(b) * 1e-6 + 1e-9 : t + 1e-9); }
      function pruefen() {
        if (aus) return; var w = zahl(inp.value);
        if (isNaN(w)) { sag('fast', '<b>Gib eine Zahl ein,</b> zum Beispiel 2,5.'); return; }
        versuch++;
        if (nah(w, s.ok, s.tol)) { aus = true; bp.hidden = true; inp.disabled = true; sag('gut', lob() + (s.warum || '')); fertig(versuch === 1 && !hilfe ? 1 : 0.5); if (s.loesung) bl.textContent = 'Rechenweg vergleichen'; else if (bl) bl.hidden = true; if (bt) bt.hidden = true; return; }
        var f = (s.fehler || []).filter(function (x) { return nah(w, x.w, x.tol); })[0];
        sag('falsch', f ? '<b>Fast.</b> ' + f.t : '<b>Das passt noch nicht.</b> ' + (s.tipp ? 'Hol dir einen Tipp oder probiere es noch einmal.' : 'Schau noch einmal genau hin.'));
        if (versuch >= 2 && bl) bl.hidden = false;
      }
      bp.onclick = pruefen; inp.onkeydown = function (ev) { if (ev.key === 'Enter') pruefen(); };
      var bt = s.tipp ? kn('Tipp', 'gelb', function () { hilfe = true; bt.disabled = true; ort.insertBefore(el('div', 'tipp', '<b>Tipp:</b> ' + s.tipp), ort.firstChild); }) : null;
      var bl = kn(s.loesung ? 'Lösung Zeile für Zeile' : 'Lösung zeigen', '', function () {
        if (s.loesung) { karo(ort, s.loesung, function () { if (!aus) { aus = true; inp.disabled = true; bp.hidden = true; fertig(0); } }); bl.hidden = true; if (bt) bt.hidden = true; if (!aus) sag('', ''); }
        else { aus = true; bl.hidden = true; inp.value = String(s.ok).replace('.', ','); inp.disabled = true; bp.hidden = true; sag('fast', '<b>Lösung:</b> ' + String(s.ok).replace('.', ',') + ' ' + s.einh + '. ' + (s.warum || '')); fertig(0); }
      });
      if (!s.loesung) bl.hidden = true;
      bl.addEventListener('click', function () { hilfe = true; });
    },

    schreiben: function (k, s, fertig) {
      var t = el('textarea'); t.setAttribute('aria-label', 'Deine Antwort'); t.placeholder = 'Schreibe in ganzen Sätzen.'; k.appendChild(t);
      k.appendChild(el('p', 'klein', 'Dein Text wird nirgends gespeichert. Du kannst auch ins Heft schreiben.'));
      var kn = knoepfe(k), sag, b = kn('Mit der Lösung vergleichen', 'haupt', function () {
        b.hidden = true;
        k.appendChild(el('div', 'muster', s.muster));
        k.appendChild(el('p', '', '<b>Was steht auch in deinem Text?</b> Hake es ehrlich ab.'));
        var ul = el('ul', 'selbst'), n = s.punkte.length;
        s.punkte.forEach(function (p) { ul.appendChild(el('li', '', '<label><input type="checkbox"><span>' + p + '</span></label>')); });
        k.appendChild(ul); sag = rueck(k);
        var kn2 = knoepfe(k), b2 = kn2('Fertig abgehakt', 'haupt', function () {
          var z = ul.querySelectorAll('input:checked').length; b2.hidden = true; [].forEach.call(ul.querySelectorAll('input'), function (x) { x.disabled = true; });
          sag(z === n ? 'gut' : 'fast', z === n ? '<b>Vollständig erklärt!</b>' : '<b>' + z + ' von ' + n + ' Punkten.</b> Ergänze in deinem Text, was noch fehlt.'); fertig(z === n ? 1 : z ? 0.5 : 0);
        });
      });
    },

    labor: function (k, s, fertig) {
      var box = el('div', 'labor'); k.appendChild(box); var sag = rueck(k), fehl = 0;
      window.LABOR[s.labor](box, { opt: s.opt || {}, fmt: fmt, el: el,
        fehler: function () { fehl++; },
        fertig: function () { sag('gut', lob() + (s.warum || '')); fertig(fehl > 1 ? 0.5 : 1); } });
    }
  };

  /* Rechenweg im Kästchenfeld, Zeile für Zeile: links geg., ganz unten ges., rechts die Rechnung */
  function karo(ort, L, fertig) {
    var f = el('div', 'karo', '<div class="li"><div class="g"></div><div class="u"></div></div><div class="re"></div>'), zeilen = [];
    L.geg.forEach(function (z, n) { zeilen.push([f.querySelector('.g'), (n ? '' : '<i>geg.:</i>') + z]); });
    zeilen.push([f.querySelector('.u'), '<i>ges.:</i>' + L.ges]);
    L.re.forEach(function (z) { zeilen.push([f.querySelector('.re'), z.z + (z.cmd ? '<span class="cmd">$|\\,' + z.cmd + '$</span>' : ''), z.tipp]); });
    ort.appendChild(f); var kn = el('div', 'kn-r'), b = el('button', 'haupt', 'Nächste Zeile'), n = 0; b.type = 'button'; kn.appendChild(b); ort.appendChild(kn);
    var t = el('div'); ort.appendChild(t);
    function eine() {
      if (n < zeilen.length) {
        var z = zeilen[n++], d = el('div', 'z' + (/dfrac/.test(z[1]) ? ' bruch' : ''), z[1]); z[0].appendChild(d);
        t.innerHTML = ''; if (z[2]) t.appendChild(el('div', 'tipp', z[2]));
        if (n === zeilen.length && !L.antwort) schluss();
      } else { f.appendChild(el('div', 'an', L.antwort)); schluss(); }
    }
    function schluss() { kn.remove(); t.innerHTML = ''; fertig(); }
    b.onclick = eine; eine();
  }

  /* ---------- Start: #2.3 öffnet Station 2, Schritt 3 ---------- */
  var m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
  if (m && P.stationen[m[1] - 1]) zeige(m[1] - 1, P.stationen[m[1] - 1].schritte[(m[2] || 1) - 1] ? (m[2] || 1) - 1 : 0); else uebersicht();
})();
