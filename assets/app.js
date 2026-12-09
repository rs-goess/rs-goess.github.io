/* Übersichtsseiten – Design „Meine Klasse“. Gehört zu assets/app.css.
   Jede Seite trägt <html data-klasse="p8" data-seite="klasse|material|spiele|reels|start">.
   - farbiger Kopf mit 3D-Motiv (three.js aus assets/three/, nur wenn sichtbar) und Parallax
   - Countdown als Sprechblase der Figur, Reiter „Üben | Simulationen & Spiele“ (Kacheln mit data-art="spiel")
   - Tab-Leiste (Klasse, Material, Suchen), Suche über alle Stunden als Bottom-Sheet
   - QR-Code am Beamer, Startseite mit „Demnächst“ und gemerkter Klasse
   Braucht assets/portal.js (TERMINE, LNW) davor, auf Material-Seiten auch assets/material.js. */
(function () {
  var html = document.documentElement;
  var klasse = html.getAttribute('data-klasse') || '';
  var seiteTyp = html.getAttribute('data-seite') || 'klasse';
  var seite = document.querySelector('.seite');
  if (!seite) return;
  var skript = document.currentScript || document.querySelector('script[src*="assets/app.js"]');
  var ASSETS = new URL('.', skript.src).href;           // …/assets/
  var ORDNER = klasse ? new URL('../' + klasse + '/', ASSETS).href : new URL('../', ASSETS).href;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KLASSEN = {
    m5: { name: 'Mathe 5a', kurz: '5a', farbe: '#0B7F8B', motiv: 'raster' },
    m6: { name: 'Mathe 6c', kurz: '6c', farbe: '#2F5FDB', motiv: 'raster' },
    m10: { name: 'Mathe 10c', kurz: '10c', farbe: '#5B43D8', motiv: 'flaeche', material: true },
    p7: { name: 'Physik 7a', kurz: '7a', farbe: '#B36F00', motiv: 'bahnen', material: true },
    p8: { name: 'Physik 8b', kurz: '8b', farbe: '#D4501C', motiv: 'bahnen', material: true },
    p9: { name: 'Physik 9b', kurz: '9b', farbe: '#C92D47', motiv: 'teilchen', material: true },
    p10: { name: 'Physik 10c', kurz: '10c', farbe: '#94308E', motiv: 'welle', material: true }
  };
  KLASSEN.m6.material = true;
  var K = KLASSEN[klasse];
  var lies = function (n, d) { try { var v = localStorage.getItem(n); return v == null ? d : v; } catch (e) { return d; } };
  var merk = function (n, v) { try { localStorage.setItem(n, v); } catch (e) {} };
  var esc = function (x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var S = function (p, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    haus: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V19h11V9.5"/><path d="M10 19v-5h4v5"/>',
    material: '<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5v4h4M8.5 12.5h7M8.5 16h5"/>',
    suche: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
    pfeil: '<path d="M9 5l7 7-7 7"/>',
    kal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    beamer: '<rect x="3" y="7" width="18" height="10" rx="2.5"/><circle cx="15.5" cy="12" r="2.5"/><path d="M6 11h4"/>'
  };
  var kurzTitel = function (t) { return t.replace('Schulaufgabe', 'SA').replace('Leistungstest', 'LT'); };
  var tageText = function (x) { return x.tage === 0 ? 'heute' : x.tage === 1 ? 'morgen' : 'in ' + x.tage + ' Tagen'; };
  var chip = function (x) { return x ? '<span class="chip">' + S(IC.kal) + esc(kurzTitel(x.t.titel)) + ' ' + tageText(x) + '</span>' : ''; };

  if (K && (seiteTyp === 'klasse' || seiteTyp === 'material')) merk('meine-klasse', klasse);

  /* ---------- Feedback: Welle vom Finger + kurzes Vibrieren (Android) ---------- */
  var DRUECK = '.kachel,.kw,.zurueck,.kn a,.tabs a,.tabs button,.reiter button,.steuer button,.beamer-knopf,.weiter,.bald a,.blase .los,.treffer a';
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest(DRUECK); if (!el || ruhig || !el.animate) return;
    var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, w = document.createElement('span');
    w.className = 'welle';
    w.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    el.appendChild(w);
    w.animate([{ transform: 'scale(.2)', opacity: .2 }, { transform: 'scale(1)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = function () { w.remove(); };
  });
  document.addEventListener('click', function (e) { if (e.isTrusted && e.target.closest && e.target.closest(DRUECK) && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(6); } catch (x) {} });

  /* ---------- Startseite ---------- */
  if (seiteTyp === 'start') {
    try {
      var meine = lies('meine-klasse', '');
      var oben = seite.querySelector('.wahl > p') || seite.firstChild;
      var stueck = '';
      if (KLASSEN[meine]) stueck += '<a class="weiter k-' + meine + '" href="' + meine + '/"><span class="kz">' + KLASSEN[meine].kurz + '</span><span><small>Weiter zu deiner Klasse</small><b>' + KLASSEN[meine].name + '</b></span>' + S(IC.pfeil, 2.2) + '</a>';
      var bald = (window.LNW ? LNW.alle() : []).filter(function (b) { return !/leistungstest/i.test(b.x.t.titel); });
      if (bald.length) stueck += '<section class="bald"><h2>Demnächst</h2>' + bald.map(function (b) {
        var k = KLASSEN[b.k];
        if (b.x.ohneDatum) return '<a href="' + b.k + '/" style="--kk:' + k.farbe + '"><span class="kz">' + k.kurz + '</span><span><b>' + esc(k.name + ': ' + b.x.t.titel) + '</b><small>Termin folgt</small></span>' +
          '<span class="tage offen">' + S(IC.kal) + '</span></a>';
        return '<a href="' + b.k + '/" style="--kk:' + k.farbe + '"><span class="kz">' + k.kurz + '</span><span><b>' + esc(k.name + ': ' + b.x.t.titel) + '</b><small>' + esc(b.x.wann + (b.x.t.stunde ? ', ' + b.x.t.stunde : '')) + '</small></span>' +
          '<span class="tage">' + (b.x.tage === 0 ? 'heute' : b.x.tage + '<i>' + (b.x.tage === 1 ? 'Tag' : 'Tage') + '</i>') + '</span></a>';
      }).join('') + '</section>';
      if (stueck) oben.insertAdjacentHTML('afterend', stueck);
      [].forEach.call(seite.querySelectorAll('.kw[data-k]'), function (a) {
        var id = a.getAttribute('data-k'), t = window.LNW ? LNW.termin(id) : null;
        if (t) a.insertAdjacentHTML('beforeend', chip(t));
        if (id === meine) a.insertAdjacentHTML('beforeend', '<span class="deine">deine</span>');
      });
    } catch (e) {}
    document.body.classList.add('ohne-tabs');
    return;
  }

  /* ---------- Farbiger Kopf ---------- */
  var alterKopf = seite.querySelector('.kopf'), zurueck = seite.querySelector(':scope > .zurueck');
  var farbkopf = null;
  if (alterKopf) {
    farbkopf = document.createElement('header');
    farbkopf.className = 'farbkopf' + (seiteTyp === 'klasse' ? '' : ' klein');
    var innen = document.createElement('div'); innen.className = 'innen';
    if (zurueck) { innen.appendChild(zurueck); if (seiteTyp === 'klasse') zurueck.lastChild.textContent = 'Klasse wechseln'; }
    var h1 = document.createElement('h1'), p = document.createElement('p');
    var ober = alterKopf.querySelector('.ober'), altH1 = alterKopf.querySelector('h1'), altP = alterKopf.querySelector('p');
    if (seiteTyp === 'klasse') { h1.textContent = (ober && ober.textContent) || (K && K.name) || ''; p.textContent = altH1 ? altH1.textContent : ''; }
    else { h1.textContent = altH1 ? altH1.textContent : ''; if (altP) p.textContent = altP.textContent; }
    innen.appendChild(h1); if (p.textContent) innen.appendChild(p);
    farbkopf.appendChild(innen);
    seite.parentNode.insertBefore(farbkopf, seite);
    alterKopf.remove();
  }
  if (seiteTyp === 'material' && farbkopf) {
    var pp = farbkopf.querySelector('p');
    if (pp && pp.textContent.length > 90) pp.textContent = 'Die neueste Stunde steht oben. Rechne zuerst selbst – die Lösung hilft, wo du nicht weiterkommst.';
  }

  /* ---------- Klassenseite: Sprechblase, Reiter, Hauptkachel ---------- */
  if (seiteTyp === 'klasse') {
    var kacheln = seite.querySelector('.kacheln');
    var t = window.LNW ? LNW.termin(klasse) : null, st = window.LNW ? LNW.stoff(klasse) : null;
    var nx = !t && window.LNW ? LNW.naechster(klasse) : null;
    var text;
    if (t) {
      var titel = esc(t.t.titel);
      var fem = /aufgabe/i.test(t.t.titel), art = fem ? 'die ' : 'der ';
      text = '<b>' + (t.tage === 0 ? 'Heute ist ' + art + titel + '. Viel Erfolg!' : t.tage === 1 ? 'Morgen ist ' + art + '<span class="zahl">' + titel + '</span>.' : 'Noch <span class="zahl">' + t.tage + ' Tage</span> bis ' + (fem ? 'zur ' : 'zum ') + titel + '.') + '</b>' +
        '<small>' + esc(t.wann + (t.t.stunde ? ', ' + t.t.stunde : '')) + '</small>' +
        (t.t.link && t.tage > 0 ? '<a class="los" href="' + esc(t.t.link) + '">' + esc(t.t.linktext || 'Zum Üben') + S(IC.pfeil, 2.2) + '</a>' : '');
    } else if (nx) {
      var mitStoff = st && st.t === nx.t && K && K.material;
      text = '<b>' + (/aufgabe/i.test(nx.t.titel) ? 'Die ' : 'Der ') + esc(nx.t.titel) + ' kommt – der Termin steht noch nicht fest.</b>' +
        (mitStoff ? '<small>Was du dafür können musst, ist im Material gold markiert.</small><a class="los" href="material.html">Stoff ansehen' + S(IC.pfeil, 2.2) + '</a>' : '<small>Sobald er feststeht, siehst du hier den Countdown.</small>');
    } else {
      text = '<b>Schön, dass du übst!</b><small>' + (K && K.material ? 'Neues Material steht immer ganz oben unter „Material zu den Stunden“.' : 'Such dir unten etwas aus.') + '</small>';
    }
    [].forEach.call(seite.querySelectorAll('.figur'), function (x) { x.remove(); });
    var figur = document.createElement('div');
    figur.className = 'figur' + (farbkopf ? '' : ' ohne-kopf');
    figur.innerHTML = '<img src="' + ASSETS + 'bilder/figur.webp" alt="Herr Gößmann als Zeichnung" width="92" height="120"><div class="blase">' + text + '</div>';
    seite.insertBefore(figur, seite.firstChild);

    if (kacheln) {
      var alle = [].slice.call(kacheln.querySelectorAll('.kachel'));
      var mat = alle.filter(function (a) { return /material\.html$/.test(a.getAttribute('href') || ''); })[0];
      if (mat) { mat.classList.add('haupt'); kacheln.insertBefore(mat, kacheln.firstChild); }
      var spiele = alle.filter(function (a) { return a.getAttribute('data-art') === 'spiel'; });
      var ueben = alle.filter(function (a) { return a.getAttribute('data-art') !== 'spiel'; });
      if (spiele.length >= 2 && ueben.length >= 1) {
        var i = +lies('reiter-' + klasse, '0') ? 1 : 0;
        var r = document.createElement('div');
        r.className = 'reiter'; r.setAttribute('role', 'tablist'); r.setAttribute('data-i', i);
        r.innerHTML = '<span class="pille"></span><button type="button" role="tab" data-i="0">Üben <span>' + ueben.length + '</span></button><button type="button" role="tab" data-i="1">Simulationen &amp; Spiele <span>' + spiele.length + '</span></button>';
        kacheln.parentNode.insertBefore(r, kacheln);
        var zeigen = function (n, animiert) {
          r.setAttribute('data-i', n);
          [].forEach.call(r.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', +b.getAttribute('data-i') === n ? 'true' : 'false'); });
          alle.forEach(function (a) { a.classList.toggle('versteckt', (a.getAttribute('data-art') === 'spiel') !== (n === 1)); });
          if (animiert && !ruhig) alle.filter(function (a) { return !a.classList.contains('versteckt'); }).forEach(function (a, j) {
            if (a.animate) a.animate([{ opacity: 0, transform: 'translateX(' + (n ? 18 : -18) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: j * 35, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
          });
        };
        zeigen(i, false);
        r.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var n = +b.getAttribute('data-i'); if (n === +r.getAttribute('data-i')) return;
          merk('reiter-' + klasse, n); zeigen(n, true);
        });
      }
    }
  }

  /* ---------- QR-Code am Beamer ---------- */
  var qr = seite.querySelector('.qr-karte');
  if (qr) {
    var knopf = document.createElement('button');
    knopf.type = 'button'; knopf.className = 'beamer-knopf';
    knopf.innerHTML = S(IC.beamer) + 'Am Beamer zeigen';
    (qr.querySelector('.qr-text') || qr).appendChild(knopf);
    var bb = document.createElement('div');
    bb.className = 'beamerbild'; bb.setAttribute('role', 'dialog'); bb.setAttribute('aria-modal', 'true'); bb.setAttribute('aria-label', 'QR-Code für den Beamer');
    document.body.appendChild(bb);
    var zu = function () { bb.classList.remove('offen'); };
    knopf.addEventListener('click', function () {
      var url = qr.querySelector('.qr-url');
      bb.innerHTML = '<b>' + esc(K ? K.name : '') + ' – mit der Handy-Kamera scannen</b><div class="code">' + qr.querySelector('.qr-code').innerHTML + '</div><span class="url">' + esc(url ? url.textContent : '') + '</span><button type="button">Schließen</button>';
      bb.querySelector('button').addEventListener('click', zu);
      bb.classList.add('offen');
      bb.querySelector('button').focus();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zu(); });
  }

  /* ---------- Tab-Leiste ---------- */
  if (K && K.material) {
    var tabs = document.createElement('nav');
    tabs.className = 'tabs'; tabs.setAttribute('aria-label', 'Bereiche');
    tabs.innerHTML = '<a href="' + ORDNER + '"' + (seiteTyp === 'klasse' ? ' aria-current="page"' : '') + '>' + S(IC.haus) + 'Klasse</a>' +
      '<a href="' + ORDNER + 'material.html"' + (seiteTyp === 'material' ? ' aria-current="page"' : '') + '>' + S(IC.material) + 'Material</a>' +
      '<button type="button">' + S(IC.suche) + 'Suchen</button>';
    document.body.appendChild(tabs);
    document.body.classList.add('mit-tabs');
    tabs.querySelector('button').addEventListener('click', sucheAuf);
  } else document.body.classList.add('ohne-tabs');

  /* ---------- Suche über alle Stunden ---------- */
  var sheet, schleier, feld, treffer, daten = null;
  function stundenLesen(doc) {
    var lnw = window.LNW ? LNW.stoff(klasse) : null, r = [];
    var kap = '';
    [].forEach.call(doc.querySelectorAll('.abschnitt, .stunde'), function (el) {
      if (el.classList.contains('abschnitt')) { var h = el.querySelector('h2'); kap = h ? (h.firstChild ? h.firstChild.textContent : h.textContent) : ''; return; }
      var tt = el.querySelector('.tt'), sm = tt && tt.querySelector('small'), nr = el.querySelector('.nr');
      var titel = tt ? [].filter.call(tt.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join('').trim() : '';
      var stoff = lnw && (' ' + (el.getAttribute('data-lnw') || '') + ' ').indexOf(' ' + lnw.t.lnw + ' ') > -1;
      var id = el.id || 'st-' + r.length;   /* Material-Seite: id aus material.js (Quelltext-Reihenfolge) */
      r.push({ id: id, i: +id.slice(3), nr: nr ? nr.textContent : '', t: titel, s: sm ? sm.textContent : '', kap: kap, stoff: stoff });
    });
    return r;
  }
  function suchen() {
    var q = feld.value.trim().toLowerCase();
    if (!daten) { treffer.innerHTML = '<div class="sleer">Einen Moment …</div>'; return; }
    if (!q) { treffer.innerHTML = '<div class="sleer"><img src="' + ASSETS + 'bilder/figur.webp" alt=""><span>Tippe ein Thema ein. Du findest jede Stunde mit Blatt, Lösung und Lernpfad.</span></div>'; return; }
    var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    var r = daten.filter(function (x) { return (x.nr + ' ' + x.t + ' ' + x.s + ' ' + x.kap).toLowerCase().indexOf(q) > -1; });
    treffer.innerHTML = r.length ? r.slice().sort(function (a, b) { return b.i - a.i; }).map(function (x) {
      return '<a href="' + ORDNER + 'material.html#' + x.id + '" data-id="' + x.id + '"' + (x.stoff ? ' class="stoff"' : '') + '><span class="nr">' + esc(x.nr) + '</span><span>' + esc(x.t).replace(re, '<mark>$1</mark>') +
        '<small>' + esc(x.kap) + (x.stoff ? ' · Stoff der nächsten Prüfung' : '') + '</small></span></a>';
    }).join('') : '<div class="sleer"><span>Nichts gefunden zu „' + esc(feld.value) + '“. Probier ein kürzeres Wort.</span></div>';
  }
  function sheetBauen() {
    schleier = document.createElement('div'); schleier.className = 'schleier';
    sheet = document.createElement('section'); sheet.className = 'sheet'; sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Stunden durchsuchen');
    sheet.innerHTML = '<div class="griff"></div><label class="sfeld">' + S(IC.suche) + '<input type="search" placeholder="Thema, z. B. Kraft" aria-label="Thema suchen" enterkeyhint="search"></label><div class="treffer"></div>';
    document.body.appendChild(schleier); document.body.appendChild(sheet);
    feld = sheet.querySelector('input'); treffer = sheet.querySelector('.treffer');
    feld.addEventListener('input', suchen);
    schleier.addEventListener('click', sucheZu);
    treffer.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      if (seiteTyp === 'material' && window.MATERIAL_SPRUNG) { e.preventDefault(); sucheZu(); history.replaceState(null, '', '#' + a.getAttribute('data-id')); window.MATERIAL_SPRUNG(a.getAttribute('data-id')); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sucheZu(); });
    /* nach unten wischen zum Schließen (Tempo zählt, nicht nur Weg) */
    var y0 = 0, t0 = 0, zieh = false;
    sheet.addEventListener('pointerdown', function (e) { if (e.target.closest('input,a,.treffer')) return; zieh = true; y0 = e.clientY; t0 = Date.now(); sheet.style.transition = 'none'; try { sheet.setPointerCapture(e.pointerId); } catch (x) {} });
    sheet.addEventListener('pointermove', function (e) { if (!zieh) return; var d = e.clientY - y0; sheet.style.transform = 'translateY(' + (d > 0 ? d : d * .2) + 'px)'; });
    sheet.addEventListener('pointerup', function (e) {
      if (!zieh) return; zieh = false;
      var d = e.clientY - y0, v = Math.abs(d) / Math.max(1, Date.now() - t0);
      sheet.style.transition = ''; sheet.style.transform = '';
      if (d > 120 || (d > 10 && v > .11)) sucheZu();
    });
  }
  function sucheAuf() {
    if (!sheet) sheetBauen();
    sheet.hidden = false;
    requestAnimationFrame(function () { sheet.classList.add('offen'); schleier.classList.add('offen'); });
    if (!daten) {
      if (seiteTyp === 'material') { daten = stundenLesen(document); }
      else fetch(ORDNER + 'material.html').then(function (r) { return r.text(); }).then(function (t) {
        daten = stundenLesen(new DOMParser().parseFromString(t, 'text/html')); suchen();
      }).catch(function () { treffer.innerHTML = '<div class="sleer">Die Suche braucht eine Internetverbindung.</div>'; });
    }
    suchen();
    setTimeout(function () { feld.focus(); }, 320);
  }
  function sucheZu() {
    if (!sheet || sheet.hidden) return;
    sheet.classList.remove('offen'); schleier.classList.remove('offen');
    setTimeout(function () { sheet.hidden = true; }, 320);
  }

  /* ---------- Figur und Blase kommen herein ---------- */
  if (!ruhig && seiteTyp === 'klasse') {
    var f = seite.querySelector('.figur');
    if (f && f.animate) {
      f.querySelector('img').animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
      f.querySelector('.blase').animate([{ opacity: 0, transform: 'scale(.94)', transformOrigin: '0 100%' }, { opacity: 1, transform: 'none', transformOrigin: '0 100%' }], { duration: 350, delay: 250, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
    }
  }

  /* ---------- 3D-Motiv im Kopf und Parallax ---------- */
  if (!farbkopf) return;
  var innenEl = farbkopf.querySelector('.innen');
  if (!ruhig) {
    var geplant = false;
    addEventListener('scroll', function () {
      if (geplant) return; geplant = true;
      requestAnimationFrame(function () {
        geplant = false;
        var y = Math.min(scrollY, 500), c = farbkopf.querySelector('canvas');
        if (c) c.style.transform = 'translateY(' + (y * .45) + 'px)';
        innenEl.style.transform = 'translateY(' + (y * .2) + 'px)';
        innenEl.style.opacity = Math.max(0, 1 - y / 380);
      });
    }, { passive: true });
  }
  var spar = navigator.connection && navigator.connection.saveData;
  if (spar || !K || !window.WebGLRenderingContext) return;
  var starten = function () {
    import(ASSETS + 'three/three.module.min.js').then(function (THREE) { szene(THREE, farbkopf, K.motiv); }).catch(function () {});
  };
  if ('requestIdleCallback' in window) requestIdleCallback(starten, { timeout: 1500 }); else setTimeout(starten, 400);

  function szene(THREE, el, art) {
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 100), weiss = new THREE.Color('#ffffff');
    var c = renderer.domElement;
    el.insertBefore(c, el.firstChild);
    var tick = baue(THREE, scene, cam, weiss, art);
    var sichtbar = true, t0 = performance.now();
    function groesse() {
      var w = el.clientWidth, h = el.clientHeight * 1.12;
      renderer.setSize(w, h, false); cam.aspect = w / h;
      var breit = cam.aspect > 1.1;
      cam.position.set(0, 3, breit ? 8 : 10.5); cam.lookAt(0, 0, 0);
      scene.children.forEach(function (o) { if (o.userData.x != null) o.position.x = breit ? o.userData.x : o.userData.x * .45; });
      cam.updateProjectionMatrix();
    }
    function bild() { tick((performance.now() - t0) / 1000); renderer.render(scene, cam); }
    function schleife() { var an = sichtbar && !document.hidden && !ruhig; renderer.setAnimationLoop(an ? bild : null); if (!an) bild(); }
    new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; schleife(); }).observe(el);
    document.addEventListener('visibilitychange', schleife);
    addEventListener('resize', function () { groesse(); bild(); });
    groesse(); bild(); schleife();
    requestAnimationFrame(function () { c.classList.add('da'); });
  }
  function baue(THREE, scene, cam, weiss, art) {
    var linie = function (o) { return new THREE.LineBasicMaterial({ color: weiss, transparent: true, opacity: o }); };
    if (art === 'flaeche' || art === 'welle') {
      var N = 30, R = 4.2, basis = [], paare = [], i, j;
      for (i = 0; i <= N; i++) for (j = 0; j <= N; j++) basis.push(-R + 2 * R * i / N, -R + 2 * R * j / N);
      var ix = function (a, b) { return a * (N + 1) + b; };
      for (i = 0; i <= N; i++) for (j = 0; j <= N; j++) { if (j < N) paare.push(ix(i, j), ix(i, j + 1)); if (i < N) paare.push(ix(i, j), ix(i + 1, j)); }
      var arr = new Float32Array(paare.length * 3), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      var netz = new THREE.LineSegments(geo, linie(.38));
      netz.userData.x = 1.8; netz.position.set(1.8, art === 'welle' ? -.6 : -.3, 0); scene.add(netz);
      var h = new Float32Array((N + 1) * (N + 1));
      return function (t) {
        for (var k = 0; k < h.length; k++) {
          var x = basis[2 * k], z = basis[2 * k + 1], r = Math.sqrt(x * x + z * z);
          h[k] = art === 'flaeche' ? .09 * (x * x + z * z) * (1 + .08 * Math.sin(t * .8)) - 1.1 : .5 * Math.sin(2.2 * r - t * 1.6) * Math.exp(-.2 * r);
        }
        for (var p = 0; p < paare.length; p++) { var q = paare[p]; arr[3 * p] = basis[2 * q]; arr[3 * p + 1] = h[q]; arr[3 * p + 2] = basis[2 * q + 1]; }
        geo.attributes.position.needsUpdate = true; netz.rotation.y = t * .07;
      };
    }
    if (art === 'raster') {
      var M = 18, pos = new Float32Array(M * M * 3), g2 = new THREE.BufferGeometry();
      g2.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      var pkt = new THREE.Points(g2, new THREE.PointsMaterial({ color: weiss, size: .09, transparent: true, opacity: .6 }));
      pkt.userData.x = 1.6; pkt.position.set(1.6, -.2, 0); pkt.rotation.x = -.35; scene.add(pkt);
      return function (t) {
        for (var a = 0; a < M; a++) for (var b = 0; b < M; b++) {
          var k = (a * M + b) * 3, x = (a - M / 2) * .5, z = (b - M / 2) * .5;
          pos[k] = x; pos[k + 1] = .35 * Math.sin(x * .9 + t) * Math.cos(z * .9 + t * .7); pos[k + 2] = z;
        }
        g2.attributes.position.needsUpdate = true; pkt.rotation.y = t * .06;
      };
    }
    if (art === 'teilchen') {
      var n = 240, ps = new Float32Array(n * 3), v = new Float32Array(n * 3), g3 = new THREE.BufferGeometry();
      for (var m = 0; m < n * 3; m++) { ps[m] = (Math.random() - .5) * 6; v[m] = (Math.random() - .5) * .04; }
      g3.setAttribute('position', new THREE.BufferAttribute(ps, 3));
      var gr = new THREE.Group(); gr.userData.x = 1.8; gr.position.x = 1.8; scene.add(gr);
      gr.add(new THREE.Points(g3, new THREE.PointsMaterial({ color: weiss, size: .12, transparent: true, opacity: .65 })));
      gr.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6, 6, 6)), linie(.22)));
      var alt = 0;
      return function (t) {
        var dt = Math.min(.05, t - alt) * 60; alt = t;
        for (var k = 0; k < n * 3; k++) { v[k] += (Math.random() - .5) * .006 * dt; v[k] *= .995; ps[k] += v[k] * dt; if (ps[k] > 3 || ps[k] < -3) { v[k] *= -1; ps[k] = Math.max(-3, Math.min(3, ps[k])); } }
        g3.attributes.position.needsUpdate = true; gr.rotation.y = t * .1;
      };
    }
    /* bahnen: Planet mit Monden */
    var grp = new THREE.Group(); grp.userData.x = 2; grp.position.set(2, -.2, 0); grp.rotation.x = .45; scene.add(grp);
    var planet = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1, 1)), linie(.5)); grp.add(planet);
    var monde = [[2.1, 1.1, .2], [3.1, .7, .15], [4.1, .45, .24]].map(function (d) {
      var pts = []; for (var k = 0; k <= 96; k++) { var a = k / 96 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * d[0], 0, Math.sin(a) * d[0] * .9)); }
      grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), linie(.24)));
      var mo = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(d[2], 0)), linie(.75)); grp.add(mo);
      return { m: mo, r: d[0], w: d[1] };
    });
    return function (t) { monde.forEach(function (o) { o.m.position.set(Math.cos(t * o.w) * o.r, 0, Math.sin(t * o.w) * o.r * .9); }); planet.rotation.y = t * .3; };
  }
})();
