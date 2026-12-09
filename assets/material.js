/* Material zu den Stunden – gemeinsames Verhalten aller Material-Seiten (Mathe und Physik).
   Wird am Ende der Seite geladen (nach dem Freischalt-Skript), danach assets/app.js.
   1. Neueste Stunden oben: Im Quelltext stehen Kapitel und Stunden chronologisch (älteste oben,
      neue Stunden unten anhängen). Die Anzeige dreht das um: höchstes Kapitel zuerst, darin die neueste Stunde.
   2. Prüfungsstoff in Gold: Stunden mit data-lnw="sa1" (mehrere durch Leerzeichen getrennt) gehören zum
      Leistungsnachweis mit lnw: 'sa1' in TERMINE (assets/portal.js). Markiert wird nur der nächste anstehende
      der Klasse; nach dem Termin verschwindet die Markierung von selbst. datum: null = „Termin folgt“.
   3. Knopf-Arten: .blatt, .loes, .pfad (Lernpfad, Übung, Versuchsanleitung) und Zusatzangebote
      (Quiz, Labor, Regler, Simulation, Spiel …) – die bekommen automatisch die Klasse .extra.
   4. Auswahl „Alle / Für die SA / Kapitel“, Knopf „Themen“ (nur Überschriften), Sprung per #st-<n>.
   Braucht assets/portal.js (TERMINE, LNW) davor. */
(function () {
  var seite = document.querySelector('.seite');
  if (!seite) return;
  seite.classList.add('mat');
  var klasse = document.documentElement.getAttribute('data-klasse') || '';
  var SVG = function (p, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var PFEIL = '<path d="M7.5 4l6 6-6 6"/>';
  var lies = function (n, d) { try { var v = localStorage.getItem(n); return v == null ? d : v; } catch (e) { return d; } };
  var merk = function (n, v) { try { localStorage.setItem(n, v); } catch (e) {} };

  var alleStunden = [].slice.call(seite.querySelectorAll('.stunde'));
  alleStunden.forEach(function (s, i) { s.id = 'st-' + i; });

  /* ---------- Knopf-Arten ---------- */
  [].forEach.call(seite.querySelectorAll('.kn .pfad'), function (a) {
    var t = (a.textContent || '').trim();
    a.removeAttribute('style');   /* alte Einzelfarben (z. B. Parabel-Sprung) – jetzt gilt die einheitliche Form */
    if (!/^(Lernpfad|Übung|Versuch|Merk)/i.test(t)) { a.classList.remove('pfad'); a.classList.add('extra'); }
  });

  /* ---------- Blatt und Lösung als Paar in einer Zeile, alles andere darunter ---------- */
  var setzeText = function (el, neu) {
    var n = [].filter.call(el.childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); }).pop();
    if (n && n.textContent.trim() !== neu) { el.setAttribute('aria-label', el.textContent.trim()); n.textContent = neu; }
  };
  var kurz = function (el) {   /* „Lösung Übungsblatt“ → „Lösung“, „Lösung ab Di 08.12.“ → „Lösung ab 08.12.“ */
    var t = el.textContent.trim(), ab = t.match(/^(.*?)\s*\bab\s+(?:(?:Mo|Di|Mi|Do|Fr|Sa|So)\.?\s+)?(.*)$/);
    var wort = el.classList.contains('loes') ? 'Lösung' : (ab ? ab[1] : t);
    setzeText(el, ab ? wort + ' ab ' + ab[2] : wort);
  };
  [].forEach.call(seite.querySelectorAll('.stunde .kn'), function (kn) {
    var kinder = [].slice.call(kn.children), zeilen = [], rest = [];
    for (var i = 0; i < kinder.length; i++) {
      var el = kinder[i];
      if (el.classList.contains('blatt')) {
        var paar = [el];
        if (kinder[i + 1] && kinder[i + 1].classList.contains('loes')) { paar.push(kinder[i + 1]); i++; }
        zeilen.push(paar);
      } else if (el.classList.contains('loes')) zeilen.push([el]);
      else rest.push(el);
    }
    if (!zeilen.length) return;
    zeilen.forEach(function (paar) {
      var z = document.createElement('div'); z.className = 'paar';
      paar.forEach(function (el) { kurz(el); z.appendChild(el); });
      kn.appendChild(z);
    });
    if (rest.length) {
      var r = document.createElement('div'); r.className = 'rest';
      rest.forEach(function (el) { r.appendChild(el); });
      kn.appendChild(r);
    }
  });

  /* ---------- 1. Reihenfolge umdrehen ---------- */
  var bloecke = [];
  try {
    var aktuell = null, anker = null;
    [].slice.call(seite.children).forEach(function (el) {
      if (anker) return;
      if (el.classList.contains('abschnitt')) { aktuell = { kopf: el, knoten: [el], h2: el.textContent || '' }; bloecke.push(aktuell); }
      else if (el.classList.contains('fuss') || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') { if (aktuell) anker = el; }
      else if (aktuell) aktuell.knoten.push(el);
    });
    bloecke.forEach(function (b, i) {
      var m = /Kapitel\s+(\d+)/i.exec(b.h2);
      b.kap = m ? +m[1] : Infinity;
      b.pos = i;
      b.stunden = [];
      b.knoten.forEach(function (k) {
        if (!k.classList.contains('liste')) return;
        var st = [].slice.call(k.children);
        for (var j = st.length - 1; j >= 0; j--) k.appendChild(st[j]);
        b.stunden = b.stunden.concat(st.filter(function (s) { return s.classList.contains('stunde'); }));
      });
    });
    bloecke.sort(function (a, b) { return (b.kap - a.kap) || (a.pos - b.pos); });
    bloecke.forEach(function (b) { b.knoten.forEach(function (k) { seite.insertBefore(k, anker || null); }); });
  } catch (e) { /* dann in der Reihenfolge des Quelltexts */ }

  /* ---------- 2. Stoff des nächsten Leistungsnachweises ---------- */
  var lnw = null, stoffZahl = 0, art = 'SA';
  try {
    lnw = window.LNW ? LNW.stoff(klasse) : null;
    if (lnw) {
      art = /schulaufgabe/i.test(lnw.t.titel) ? 'SA' : /leistungstest/i.test(lnw.t.titel) ? 'LT' : 'Test';
      alleStunden.forEach(function (s) {
        if ((' ' + (s.getAttribute('data-lnw') || '') + ' ').indexOf(' ' + lnw.t.lnw + ' ') < 0) return;
        s.classList.add('stoff'); stoffZahl++;
        var tt = s.querySelector('.tt');
        if (tt) { var v = document.createElement('span'); v.className = 'vh'; v.textContent = ' – Stoff für die ' + lnw.t.titel; tt.appendChild(v); }
      });
      if (!stoffZahl) lnw = null;
    }
  } catch (e) { lnw = null; }

  /* Kapitelköpfe: Zahl der Stunden */
  bloecke.forEach(function (b) {
    var h2 = b.kopf.querySelector('h2'); if (!h2 || !b.stunden.length) return;
    var s = b.stunden.filter(function (x) { return x.classList.contains('stoff'); }).length;
    var sm = document.createElement('small');
    sm.textContent = b.stunden.length + (b.stunden.length === 1 ? ' Stunde' : ' Stunden') + (s ? (s === b.stunden.length ? ' · alles Stoff ' : ' · ' + s + ' davon Stoff ') + (/aufgabe/i.test(lnw.t.titel) ? 'der ' + lnw.t.titel : 'des ' + lnw.t.titel + 's') : '');
    h2.appendChild(sm);
  });

  /* ---------- Kasten, Legende, Steuerleiste ---------- */
  var kopf = seite.querySelector('.kopf');
  var legende = seite.querySelector('.legende');
  var ICON = {
    blatt: '<path d="M6 2.5h5.5L15 6v10a1.5 1.5 0 0 1-1.5 1.5h-7.5A1.5 1.5 0 0 1 4.5 16V4A1.5 1.5 0 0 1 6 2.5z"/><path d="M11.5 2.5V6H15"/>',
    loes: '<path d="M4 10.5l4 4 8-9"/>',
    pfad: '<circle cx="5" cy="15" r="2"/><circle cx="15" cy="5" r="2"/><path d="M7 15h4a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h4"/>',
    extra: '<rect x="2.5" y="5.5" width="15" height="9" rx="4.5"/><path d="M6.5 8.5v3M5 10h3"/><circle cx="13" cy="9" r=".6" fill="currentColor"/><circle cx="14.5" cy="11" r=".6" fill="currentColor"/>',
    kal: '<rect x="3" y="4.5" width="14" height="12.5" rx="2.5"/><path d="M3 8.5h14M7 2.5v4M13 2.5v4"/>'
  };
  if (lnw) {
    var box = document.createElement('div');
    box.className = 'stoff-kasten';
    var marke = lnw.ohneDatum ? SVG(ICON.kal) : lnw.tage === 0 ? '<b>!</b><i>heute</i>' : '<b>' + lnw.tage + '</b><i>' + (lnw.tage === 1 ? 'Tag' : 'Tage') + '</i>';
    box.innerHTML = '<span class="marke">' + marke + '</span><strong></strong><span class="tx"></span>';
    box.querySelector('strong').textContent = lnw.t.titel + (lnw.ohneDatum ? ' – Termin folgt' : ' am ' + lnw.wann + (lnw.t.stunde ? ', ' + lnw.t.stunde : ''));
    box.querySelector('.tx').textContent = stoffZahl + (stoffZahl === 1 ? ' Stunde gehört' : ' Stunden gehören') + ' zum Stoff. Sie sind gold markiert.';
    seite.insertBefore(box, kopf ? kopf.nextSibling : seite.firstChild);
  }
  var neueLegende = document.createElement('div');
  neueLegende.className = 'legende';
  neueLegende.setAttribute('aria-label', 'So sehen die Knöpfe aus');
  neueLegende.innerHTML = '<span class="blatt">' + SVG(ICON.blatt) + 'Blatt</span><span class="loes">' + SVG(ICON.loes) + 'Lösung</span><span class="pfad">' + SVG(ICON.pfad) + 'Lernpfad</span>' +
    (seite.querySelector('.kn .extra') ? '<span class="extra">' + SVG(ICON.extra) + 'Quiz, Labor, Regler</span>' : '');
  if (legende) legende.parentNode.replaceChild(neueLegende, legende);
  else seite.insertBefore(neueLegende, (seite.querySelector('.stoff-kasten') || kopf || seite.firstChild).nextSibling);

  var steuer = document.createElement('div');
  steuer.className = 'steuer';
  var wahl = 'alle';
  var chips = '<button type="button" data-w="alle" aria-pressed="true">Alle</button>' +
    (lnw ? '<button type="button" class="gold" data-w="stoff" aria-pressed="false">Für die ' + art + '</button>' : '') +
    bloecke.filter(function (b) { return isFinite(b.kap) && b.stunden.length; }).map(function (b) { return '<button type="button" data-w="' + b.kap + '" aria-pressed="false">Kap. ' + b.kap + '</button>'; }).join('');
  steuer.innerHTML = '<div class="wahlen" role="group" aria-label="Auswahl">' + chips + '</div>' +
    '<button type="button" class="klapp" aria-pressed="false" title="Nur die Themen zeigen">' + SVG(PFEIL) + 'Themen</button>';
  neueLegende.parentNode.insertBefore(steuer, neueLegende.nextSibling);

  function filtern() {
    bloecke.forEach(function (b) {
      var sichtbar = 0;
      b.stunden.forEach(function (s) {
        var an = wahl === 'alle' || (wahl === 'stoff' ? s.classList.contains('stoff') : String(b.kap) === wahl);
        s.classList.toggle('aus', !an); if (an) sichtbar++;
      });
      b.knoten.forEach(function (k) { k.classList.toggle('aus', !sichtbar && b.stunden.length > 0); });
    });
  }
  steuer.querySelector('.wahlen').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    wahl = b.getAttribute('data-w');
    [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    filtern();
    var erst = seite.querySelector('.abschnitt:not(.aus)');
    if (erst && steuer.getBoundingClientRect().top <= 1) window.scrollTo({ top: erst.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
  });

  /* ---------- Nur Themen (einklappen) ---------- */
  alleStunden.forEach(function (s) { s.insertAdjacentHTML('beforeend', SVG(PFEIL, 'auf')); });
  var klapp = steuer.querySelector('.klapp');
  function zuSetzen(zu) {
    seite.classList.toggle('zu-modus', zu);
    klapp.setAttribute('aria-pressed', zu ? 'true' : 'false');
    alleStunden.forEach(function (s) { s.classList.remove('offen'); });
    merk('material-themen', zu ? '1' : '0');
  }
  klapp.addEventListener('click', function () { zuSetzen(!seite.classList.contains('zu-modus')); });
  zuSetzen(lies('material-themen', '0') === '1');
  seite.addEventListener('click', function (e) {
    if (!seite.classList.contains('zu-modus')) return;
    var s = e.target.closest('.stunde'); if (!s || e.target.closest('.kn a')) return;
    s.classList.toggle('offen');
  });

  /* ---------- Sprung zu einer Stunde (Suche) ---------- */
  window.MATERIAL_SPRUNG = function (id) {
    var z = document.getElementById(id); if (!z) return;
    if (z.classList.contains('aus')) steuer.querySelector('[data-w="alle"]').click();
    if (seite.classList.contains('zu-modus')) z.classList.add('offen');
    var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    z.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'center' });
    z.classList.remove('blitz'); void z.offsetWidth; z.classList.add('blitz');
  };
  if (/^#st-\d+$/.test(location.hash)) setTimeout(function () { window.MATERIAL_SPRUNG(location.hash.slice(1)); }, 250);
})();
