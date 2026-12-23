/* Sterne und Verbesserungsvorschläge zu den Schülerspielen, dazu Aufrufe und Spielzeit.
   - In jedem Spiel (Zeile <script src="../feedback.js"></script> direkt nach werkzeug.js): Knopf „Bewerten“ im Startmenü,
     sobald auf diesem Gerät eine Minute gespielt wurde.
   - Auf spiele/index.html: Sterne unter jeder Karte, Kommentare und die Frage „Wie war …?“ nach dem Spielen.
   Datenbank: Supabase-Projekt der Bestenliste, nur über Funktionen feedback_* (kein direkter Tabellenzugriff).
   Der Sicherheitscheck läuft in der Datenbank. Kommentare erscheinen erst, wenn Herr Gößmann sie freigibt (feedback.html).
   Gezählt werden nur Summen je Spiel und Tag (Funktionen nutzung_*), ohne Kennung und ohne etwas dafür im Browser abzulegen.
   Ist die Datenbank nicht erreichbar, bleibt alles unsichtbar. */
(function () {
  'use strict';
  var URL_ = 'https://sliitqxickadcoghewli.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_yWD0GRsIhkx9TGn6SSOCbg_1L0bj2v7';
  var MIN_SEKUNDEN = 60, ORT = 'spiele-feedback';
  var aktiv = function () { return Array.prototype.slice.call(arguments).some(function (s) { return spiel && spiel.scene.isActive(s); }); };
  var szene = function (s) { return spiel && spiel.scene.isActive(s) ? spiel.scene.getScene(s) : null; };
  var offen = function (id) { var e = document.getElementById(id); return !!e && !e.hidden; };
  /* menue: Ist gerade das Startmenü zu sehen? ort: freie Ecke dort. */
  var SPIELE = {
    'simson-simolator': { name: 'Simson Simolator', ort: 'top:12px;left:50%;transform:translateX(-50%)', menue: function () { return aktiv('Garage'); } },
    'backen': { name: 'Backen!', ort: 'top:12px;right:12px', menue: function () { return aktiv('Titel'); } },
    'rocketcar': { name: 'Crash your Rocketcar', ort: 'bottom:12px;left:12px', schmal: true, menue: function () { return aktiv('Garage'); } },
    'the-world-end': { name: 'The world End', ort: 'top:12px;left:12px', menue: function () { return aktiv('Titel', 'Ende'); } },
    'escape-the-world': { name: 'Escape The World', ort: 'bottom:12px;right:12px', menue: function () { return aktiv('Titel', 'Ende'); } },
    'rise-of-the-dragon': { name: 'Rise of the Dragon', ort: 'bottom:12px;right:12px', menue: function () { return offen('tafel') && offen('stile'); } },
    'horsejumpingforever': { name: 'HorseJumpingForever', ort: 'top:12px;left:50%;transform:translateX(-50%)', menue: function () { var s = szene('Spiel'); return !!s && s.modus === 'titel'; } },
    'knoedelking': { name: 'Knödel King', ort: 'bottom:12px;right:12px', menue: function () { return aktiv('Titel', 'Ende'); } },
    'motorrad-spiel': { name: 'Motorrad-Spiel', ort: 'top:12px;right:12px', menue: function () { return offen('menue'); } },
    'feuerwerk-simulator': { name: 'Feuerwerk Simulator', ort: 'top:12px;left:12px', menue: function () { var s = szene('Dorf'); return !!s && s.modus === 'titel' && !aktiv('Erfolge'); } }
  };
  var spiel = null; /* laufendes Phaser-Spiel */

  function rpc(name, daten) {
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 8000);
    return fetch(URL_ + name, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(daten || {}), signal: ctl.signal })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
          if (r.ok) return j;
          throw new Error((j && j.message) || 'Fehler ' + r.status);
        });
      }, function () { throw new Error('offline'); })
      .finally(function () { clearTimeout(to); });
  }
  function dauer(sek) {
    var min = Math.round(sek / 60); if (!min) return 'unter 1 Min.'; if (min < 60) return min + ' Min.';
    return (min / 60).toLocaleString('de-DE', { maximumFractionDigits: min < 600 ? 1 : 0 }) + ' Std.';
  }
  window.Feedback = { rpc: rpc, SPIELE: SPIELE, dauer: dauer };

  function lies() { try { return JSON.parse(localStorage.getItem(ORT)) || {}; } catch (e) { return {}; } }
  function merk(k, neu) { var a = lies(); a[k] = Object.assign(a[k] || {}, neu); try { localStorage.setItem(ORT, JSON.stringify(a)); } catch (e) {} }
  /* Zufallskennung für genau ein Spiel: Die Datenbank lässt damit je Gerät und Spiel nur eine Bewertung zu, die man ändern kann.
     Sie entsteht erst beim ersten Abschicken. Ohne Browserspeicher bleibt sie leer. */
  function kennung(k) {
    var id = (lies()[k] || {}).id; if (id) return id;
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    id = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
    merk(k, { id: id }); return (lies()[k] || {}).id;
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function sterne(n) { var s = el('span', 'fb-sterne'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + ' von 5 Sternen'); s.appendChild(el('b', null, '★★★★★'.slice(0, n))); s.appendChild(document.createTextNode('★★★★★'.slice(n))); return s; }

  var CSS = '.fb-dialog,.fb-knopf,.fb-frage,.fb-zeile{--fb-f:#fff;--fb-g:#f1f1f5;--fb-t:#16171d;--fb-t2:#5e6170;--fb-l:#d5d7e0;--fb-s:#e09a00;--fb-k:#7a2e8e;--fb-w:#b23a48}' +
    '@media(prefers-color-scheme:dark){.fb-dialog,.fb-frage,.fb-zeile{--fb-f:#1a1c21;--fb-g:#262932;--fb-t:#ecedf2;--fb-t2:#a0a3b1;--fb-l:#3a3e49;--fb-s:#f5c451;--fb-w:#ff9aa5}}' +
    '.fb-dialog{box-sizing:border-box;width:min(94vw,480px);max-height:94dvh;overflow:auto;padding:20px;border:0;border-radius:20px;background:var(--fb-f);color:var(--fb-t);font:400 16px/1.45 Lexend,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;touch-action:auto;box-shadow:0 20px 60px rgba(0,0,0,.4)}' +
    '.fb-dialog *{box-sizing:border-box}.fb-dialog::backdrop{background:rgba(10,10,20,.55)}' +
    '.fb-dialog h2{margin:0 44px 8px 0;font:700 21px/1.2 inherit;font-family:inherit;color:inherit}.fb-dialog h3{margin:20px 0 6px;font-size:16px}' +
    '.fb-dialog .fb-zu{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--fb-t2);font-size:26px;line-height:1;cursor:pointer}' +
    '.fb-wahl{display:flex;margin:0 0 10px -6px;padding:0;border:0}.fb-wahl label{position:relative;width:54px;height:54px;display:grid;place-items:center;font-size:42px;line-height:1;color:var(--fb-l);cursor:pointer}' +
    '.fb-wahl label.an{color:var(--fb-s)}.fb-wahl input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.fb-wahl label:focus-within{outline:3px solid var(--fb-k);border-radius:12px}' +
    '.fb-dialog textarea{display:block;width:100%;min-height:92px;margin-top:6px;padding:10px 12px;border:1.5px solid var(--fb-l);border-radius:12px;background:var(--fb-g);color:var(--fb-t);font:inherit;font-size:16px;resize:vertical;user-select:text;-webkit-user-select:text}' +
    '.fb-klein{margin:8px 0 12px;font-size:13.5px;color:var(--fb-t2)}.fb-klein a{color:inherit;text-decoration:underline}.fb-meldung{margin:0 0 10px;font-weight:600;color:var(--fb-w)}.fb-meldung:empty{display:none}' +
    '.fb-dialog .fb-los{min-height:48px;padding:0 22px;border:0;border-radius:999px;background:var(--fb-k);color:#fff;font:600 16px/1 inherit;font-family:inherit;cursor:pointer}.fb-los:disabled{opacity:.5}' +
    '.fb-liste{list-style:none;margin:0;padding:0}.fb-liste li{padding:10px 12px;margin-top:8px;border-radius:12px;background:var(--fb-g);overflow-wrap:anywhere}' +
    '.fb-sterne{display:block;color:var(--fb-l);letter-spacing:1px}.fb-sterne b{color:var(--fb-s);font-weight:400}' +
    '.fb-knopf{position:fixed;z-index:50;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border:2px solid #fff;border-radius:999px;background:#7a2e8e;color:#fff;font:600 15px/1.1 Lexend,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;touch-action:manipulation}' +
    '.fb-knopf i{font-style:normal;color:#ffd23f;font-size:19px}.fb-knopf.schmal{flex-direction:column;gap:2px;padding:8px 6px;border-radius:14px;font-size:12px}.fb-knopf[hidden]{display:none}' +
    '.fb-karte{display:flex;flex-direction:column}.fb-karte .kachel{flex:1}' +
    '.fb-zeile{display:flex;align-items:center;gap:6px;min-height:44px;width:100%;padding:0 16px;border:0;background:none;color:var(--fb-t2);font:500 14.5px/1.2 inherit;font-family:inherit;text-align:left;cursor:pointer}.fb-zeile i{font-style:normal;font-size:18px;color:var(--fb-s)}.fb-zeile b{color:var(--fb-t)}' +
    '.fb-nutzung{margin:0;padding:8px 16px 0;color:var(--text2);font-size:14px;line-height:1.35}.fb-nutzung+.fb-zeile{min-height:40px}' +
    '.fb-frage{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:4px 0 0;padding:14px 16px;border:1px solid var(--fb-l);border-radius:18px;background:var(--fb-f);color:var(--fb-t)}.fb-frage p{flex:1 1 200px;margin:0;font-weight:600}.fb-frage button{min-height:44px;padding:0 16px;border:0;border-radius:999px;background:var(--fb-k);color:#fff;font-weight:600;cursor:pointer}.fb-frage button+button{background:none;color:var(--fb-t2);font-weight:500}';
  function css() { if (!document.getElementById('fb-css')) { var s = el('style', null, CSS); s.id = 'fb-css'; document.head.appendChild(s); } }

  var TEXTE = {
    beleidigung: 'So kann ich das nicht abschicken. Schreib es bitte freundlicher.',
    daten: 'Lass bitte Namen, Adressen, Nummern und Links weg. Dann klappt es.',
    'zu viele': 'Gerade kommen sehr viele Bewertungen. Probier es in einer Minute nochmal.',
    offline: 'Keine Verbindung. Probier es gleich nochmal.'
  };

  function dialog(k, stand, fertig) {
    css();
    var ich = lies()[k] || {}, aendern = !!(ich.bewertet && ich.id), vorbei = !!(ich.bewertet && !ich.id); /* vorbei: bewertet, bevor es die Kennung gab */
    var d = el('dialog', 'fb-dialog'), wert = 0, titel = el('h2', null, vorbei ? 'Du hast „' + SPIELE[k].name + '“ schon bewertet' : aendern ? 'Deine Bewertung für „' + SPIELE[k].name + '“' : 'Wie findest du „' + SPIELE[k].name + '“?'); titel.id = 'fb-titel';
    d.setAttribute('aria-labelledby', 'fb-titel');
    var zu = el('button', 'fb-zu', '×'); zu.type = 'button'; zu.setAttribute('aria-label', 'Schließen'); zu.onclick = function () { d.close(); };
    var form = el('form'), wahl = el('fieldset', 'fb-wahl'); wahl.setAttribute('aria-label', 'Sterne');
    function waehlen(n) { wert = n; Array.prototype.forEach.call(wahl.children, function (c, i) { c.classList.toggle('an', i < n); }); los.disabled = false; }
    [1, 2, 3, 4, 5].forEach(function (n) {
      var l = el('label', null, '★'), r = el('input'); r.type = 'radio'; r.name = 'fb-sterne'; r.value = n; r.setAttribute('aria-label', n === 1 ? '1 Stern' : n + ' Sterne');
      r.onchange = function () { waehlen(n); };
      l.appendChild(r); wahl.appendChild(l);
    });
    var frage = el('label', null, 'Was könnte man noch besser machen? (freiwillig)'), feld = el('textarea'); feld.maxLength = 300; frage.appendChild(feld);
    var klein = el('p', 'fb-klein', (aendern ? 'Du kannst Sterne und Text ändern. Ein neuer Text ersetzt den alten. ' : 'Pro Gerät zählt eine Bewertung, du kannst sie später ändern. ') + 'Bitte ohne Namen. Herr Gößmann liest deinen Text und entscheidet, ob er hier für alle erscheint. '), ds = el('a', null, 'Datenschutz');
    ds.href = (uebersicht ? '../' : '../../') + 'datenschutz.html#spiele-feedback'; ds.target = '_blank'; klein.appendChild(ds);
    var meldung = el('p', 'fb-meldung'); meldung.setAttribute('role', 'alert');
    var los = el('button', 'fb-los', aendern ? 'Ändern' : 'Abschicken'); los.disabled = true;
    form.append(wahl, frage, klein, meldung, los);
    if (aendern && ich.sterne) { wahl.children[ich.sterne - 1].querySelector('input').checked = true; waehlen(ich.sterne); feld.value = ich.text || ''; }
    form.onsubmit = function (e) {
      e.preventDefault(); if (!wert || los.disabled) return;
      var text = feld.value.trim(), id = kennung(k);
      if (!id) { meldung.textContent = 'Dein Browser darf hier nichts speichern, zum Beispiel im privaten Modus. Dann geht das Bewerten leider nicht.'; return; }
      los.disabled = true; meldung.textContent = '';
      rpc('feedback_senden', { p_spiel: k, p_sterne: wert, p_text: text || null, p_geraet: id }).then(function () {
        merk(k, { bewertet: true, sterne: wert, text: text });
        titel.textContent = aendern ? 'Deine Bewertung ist geändert.' : 'Danke für deine Bewertung!';
        form.replaceWith(el('p', null, text ? 'Deine Idee ist bei Herrn Gößmann angekommen.' : 'Deine Sterne sind gezählt.'));
        if (fertig) fertig();
      }, function (f) { los.disabled = false; meldung.textContent = TEXTE[f.message] || 'Das hat nicht geklappt. Probier es gleich nochmal.'; });
    };
    d.append(zu, titel, vorbei ? el('p', null, 'Pro Gerät zählt eine Bewertung für jedes Spiel. Deine ist schon gespeichert.') : form);
    var liste = (stand && stand.kommentare) || [];
    if (liste.length) {
      d.appendChild(el('h3', null, 'Das sagen andere'));
      var ul = el('ul', 'fb-liste');
      liste.forEach(function (c) { var li = el('li'); li.append(sterne(c.sterne), document.createTextNode(c.text)); ul.appendChild(li); });
      d.appendChild(ul);
    }
    /* Tippen im Textfeld darf nicht das Spiel dahinter steuern */
    ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup'].forEach(function (t) { d.addEventListener(t, function (e) { e.stopPropagation(); }); });
    d.addEventListener('click', function (e) { if (e.target === d && !feld.value.trim()) { var r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  }

  /* ---------- Übersicht ---------- */
  var uebersicht = document.documentElement.dataset.seite === 'spiele';
  var teile = location.pathname.split('/').filter(function (t) { return t && t !== 'index.html'; }), hier = teile[teile.length - 1];

  function karten(tun) {
    css();
    document.querySelectorAll('.spielkarten a.kachel').forEach(function (a) {
      var k = a.getAttribute('href').split('/')[0], box = a.parentNode; if (!SPIELE[k]) return;
      if (!box.classList.contains('fb-karte')) { box = el('div', 'fb-karte'); a.replaceWith(box); box.appendChild(a); }
      tun(k, box, a);
    });
  }
  function nutzungZeigen() {
    rpc('nutzung_stand').then(function (stand) {
      karten(function (k, box, a) {
        var n = stand[k], alt = box.querySelector('.fb-nutzung'); if (alt) alt.remove();
        if (n && n.aufrufe) a.after(el('p', 'fb-nutzung', n.aufrufe.toLocaleString('de-DE') + (n.aufrufe === 1 ? ' Aufruf' : ' Aufrufe') + (n.sekunden >= 60 ? ' · ' + dauer(n.sekunden) + ' Spielzeit' : '')));
      });
    }, function () {});
  }
  function uebersichtZeigen() {
    rpc('feedback_stand').then(function (stand) {
      karten(function (k, box) {
        var s = stand[k] || { anzahl: 0, kommentare: [] };
        var alt = box.querySelector('.fb-zeile'), b = el('button', 'fb-zeile'), n = s.kommentare.length; b.type = 'button';
        b.appendChild(el('i', null, '★'));
        var ich = lies()[k] || {}, tun = !ich.bewertet ? 'Bewerten' : ich.id && ich.sterne ? 'Deine Sterne: ' + ich.sterne : 'Schon bewertet';
        if (s.schnitt != null) b.append(el('b', null, Number(s.schnitt).toLocaleString('de-DE', { minimumFractionDigits: 1 })), el('span', null, '(' + s.anzahl + ')' + (n ? ' · ' + n + (n === 1 ? ' Kommentar' : ' Kommentare') : '') + ' · ' + tun));
        else b.appendChild(el('span', null, n ? n + (n === 1 ? ' Kommentar' : ' Kommentare') + ' · ' + tun : tun));
        b.setAttribute('aria-label', SPIELE[k].name + ': ' + b.textContent.slice(1));
        b.onclick = function () { dialog(k, s, uebersichtZeigen); };
        if (alt) alt.replaceWith(b); else box.appendChild(b);
      });
      nachfragen(stand);
    }, function () {});
  }
  function nachfragen(stand) {
    var alt = document.querySelector('.fb-frage'); if (alt) alt.remove();
    var a = lies(), k = Object.keys(a).filter(function (x) { return SPIELE[x] && a[x].sek >= MIN_SEKUNDEN && !a[x].bewertet && !a[x].gefragt; })
      .sort(function (x, y) { return (a[y].zuletzt || 0) - (a[x].zuletzt || 0); })[0];
    if (!k) return;
    var f = el('div', 'fb-frage'), ja = el('button', null, 'Sterne geben'), nein = el('button', null, 'Nicht jetzt');
    f.append(el('p', null, 'Wie war „' + SPIELE[k].name + '“?'), ja, nein);
    ja.onclick = function () { dialog(k, stand[k], uebersichtZeigen); };
    nein.onclick = function () { merk(k, { gefragt: true }); f.remove(); };
    document.querySelector('.klassen h2').before(f);
  }

  /* ---------- Aufrufe und Spielzeit ----------
     Ein Aufruf zählt nach 10 Sekunden, Neuladen ist kein neuer Aufruf. Zeit zählt nur, solange das Spiel zu sehen ist
     und in den letzten 2 Minuten bedient wurde. Gemeldet wird nach 10 Sekunden, dann jede Minute und beim Verlassen.
     Nicht gezählt werden Geräte mit dem Schlüssel für feedback.html und automatische Testbrowser. */
  function zaehlen(k) {
    if (location.hostname !== 'rs-goess.github.io' || navigator.webdriver) return;
    try { if (localStorage.getItem('spiele-feedback-leitung')) return; } catch (e) {}
    var nav = performance.getEntriesByType('navigation')[0], neu = !nav || nav.type === 'navigate';
    var offen = 0, gemeldet = false, bedient = Date.now(), davor = bedient;
    ['pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { bedient = Date.now(); }, { capture: true, passive: true }); });
    function melden() {
      var s = Math.min(Math.floor(offen), 330), start = neu; if (s < (gemeldet ? 3 : 10)) return;
      gemeldet = true; neu = false; offen -= s;
      /* Ohne eigene Kopfzeilen, damit die Meldung auch beim Schließen der Seite noch ankommt (keine Voranfrage) */
      fetch(URL_ + 'nutzung_beacon?apikey=' + KEY, { method: 'POST', body: JSON.stringify({ spiel: k, start: start, sekunden: s }), keepalive: true })
        .then(function (r) { if (!r.ok) throw 0; }).catch(function () { offen += s; neu = neu || start; });
    }
    var naechste = 10;
    setInterval(function () {
      var jetzt = Date.now(), d = (jetzt - davor) / 1000; davor = jetzt;
      if (document.hidden || jetzt - bedient > 120000) return;
      offen += Math.min(d, 3); naechste -= Math.min(d, 3);
      if (naechste <= 0) { naechste = 60; melden(); }
    }, 1000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) melden(); });
    window.addEventListener('pagehide', melden);
  }

  /* ---------- Im Spiel ---------- */
  function imSpiel(k) {
    var s = SPIELE[k], sek = (lies()[k] || {}).sek || 0, da = null, knopf = null;
    if (window.Phaser) { var P = Phaser.Game; Phaser.Game = class extends P { constructor(c) { super(c); spiel = this; } }; }
    function takt() {
      if (document.hidden) return;
      var menue = false; try { menue = s.menue(); } catch (e) {}
      if (!menue) { sek++; if (sek % 5 === 0) merk(k, { sek: sek, zuletzt: Date.now() }); }
      var zeigen = menue && sek >= MIN_SEKUNDEN && !(lies()[k] || {}).bewertet;
      if (zeigen && da === null) { da = false; rpc('feedback_stand').then(function (x) { da = x; }, function () {}); }
      if (zeigen && da && !knopf) {
        css(); knopf = el('button', 'fb-knopf' + (s.schmal ? ' schmal' : '')); knopf.type = 'button'; knopf.style.cssText = s.ort;
        knopf.append(el('i', null, '★'), document.createTextNode('Bewerten')); knopf.onclick = function () { knopf.blur(); dialog(k, da[k], function () { knopf.hidden = true; }); };
        document.body.appendChild(knopf);
      }
      if (knopf) {
        knopf.hidden = !zeigen;
        /* Im Vollbild ist nur das Vollbild-Element zu sehen */
        var v = document.fullscreenElement, platz = v && v !== document.documentElement ? v : document.body;
        if (knopf.parentNode !== platz && platz.tagName !== 'CANVAS') platz.appendChild(knopf);
      }
    }
    setInterval(takt, 1000);
  }

  if (uebersicht) window.addEventListener('pageshow', function () { uebersichtZeigen(); nutzungZeigen(); });
  else if (SPIELE[hier]) { imSpiel(hier); zaehlen(hier); }
})();
