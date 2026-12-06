/* Material zu den Stunden – gemeinsames Verhalten aller Material-Seiten (Mathe und Physik)
   1. Neueste Stunden oben: Im Quelltext stehen Kapitel und Stunden chronologisch (älteste oben,
      neue Stunden unten anhängen). Dieses Skript dreht die Anzeige um: höchstes Kapitel zuerst,
      darin die neueste Stunde zuerst.
   2. Prüfungsstoff hervorheben: Stunden mit data-lnw="sa1" (mehrere durch Leerzeichen getrennt)
      gehören zum Leistungsnachweis mit lnw: 'sa1' in TERMINE (assets/portal.js). Hervorgehoben
      wird nur der nächste anstehende Leistungsnachweis der Klasse; nach dem Termin verschwindet
      die Markierung von selbst. Einträge ohne Datum (datum: null) gelten als „Termin folgt“.
   Braucht assets/portal.js (TERMINE) davor. */
(function () {
  var seite = document.querySelector('.seite');
  if (!seite) return;

  /* ---------- 1. Reihenfolge umdrehen ---------- */
  try {
    var kinder = [].slice.call(seite.children);
    var bloecke = [], aktuell = null, anker = null;
    kinder.forEach(function (el) {
      if (anker) return;
      if (el.classList.contains('abschnitt')) {
        aktuell = { knoten: [el], h2: (el.textContent || '') };
        bloecke.push(aktuell);
      } else if (el.classList.contains('fuss') || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') {
        if (aktuell) anker = el;
      } else if (aktuell) {
        aktuell.knoten.push(el);
      }
    });
    bloecke.forEach(function (b, i) {
      var m = /Kapitel\s+(\d+)/i.exec(b.h2);
      b.kap = m ? +m[1] : Infinity;   // Abschnitte ohne Kapitelnummer bleiben ganz oben
      b.pos = i;
      b.knoten.forEach(function (k) {
        if (!k.classList.contains('liste')) return;
        var st = [].slice.call(k.children);
        for (var j = st.length - 1; j >= 0; j--) k.appendChild(st[j]);
      });
    });
    bloecke.sort(function (a, b) { return (b.kap - a.kap) || (a.pos - b.pos); });
    var ziel = anker || null;
    bloecke.forEach(function (b) {
      b.knoten.forEach(function (k) { seite.insertBefore(k, ziel); });
    });
  } catch (e) { /* dann eben in der Reihenfolge des Quelltexts */ }

  /* ---------- 2. Stoff des nächsten Leistungsnachweises ---------- */
  try {
    if (typeof TERMINE === 'undefined') return;
    var teile = location.pathname.split('/').filter(Boolean);
    if (teile.length && /\.html?$/.test(teile[teile.length - 1])) teile.pop();
    var klasse = teile[teile.length - 1];
    var jetzt = new Date();
    var heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());

    var kandidaten = [];
    TERMINE.forEach(function (t) {
      if (t.klasse !== klasse || !t.lnw) return;
      var d = null;
      if (t.datum) {
        var p = String(t.datum).split('-');
        d = new Date(+p[0], +p[1] - 1, +p[2]);
        if (isNaN(d) || d < heute) return;
      }
      kandidaten.push({ t: t, d: d });
    });
    if (!kandidaten.length) return;
    kandidaten.sort(function (a, b) {
      if (a.d && b.d) return a.d - b.d;
      return a.d ? -1 : b.d ? 1 : 0;
    });
    var lnw = kandidaten[0];
    var stunden = seite.querySelectorAll('.stunde[data-lnw~="' + lnw.t.lnw + '"]');
    if (!stunden.length) return;

    var art = /schulaufgabe/i.test(lnw.t.titel) ? 'SA' : /leistungstest/i.test(lnw.t.titel) ? 'LT' : 'Test';
    var chipText = art + '-Stoff';

    [].forEach.call(stunden, function (s) {
      s.classList.add('stoff');
      var tt = s.querySelector('.tt');
      if (tt) {
        var chip = document.createElement('em');
        chip.className = 'stoff-chip';
        chip.textContent = chipText;
        tt.insertBefore(chip, tt.firstChild);
      }
    });

    /* Kasten unter der Legende */
    var wann = lnw.d
      ? lnw.d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + (lnw.t.stunde ? ', ' + lnw.t.stunde : '')
      : 'Termin folgt';
    var box = document.createElement('div');
    box.className = 'stoff-kasten';
    var marke = document.createElement('span');
    marke.className = 'marke';
    marke.textContent = art;
    var tx = document.createElement('span');
    tx.className = 'tx';
    var artikel = art === 'LT' ? 'den ' : art === 'SA' ? 'die ' : 'den ';
    tx.appendChild(document.createTextNode('Stoff für ' + artikel + lnw.t.titel));
    var klein = document.createElement('small');
    klein.textContent = wann + ' · ' + stunden.length + (stunden.length === 1 ? ' Stunde' : ' Stunden') + ' markiert';
    tx.appendChild(klein);
    var knopf = document.createElement('button');
    knopf.type = 'button';
    knopf.className = 'stoff-knopf';
    knopf.setAttribute('aria-pressed', 'false');
    knopf.textContent = 'Nur Stoff zeigen';
    knopf.addEventListener('click', function () {
      var an = !seite.classList.contains('nur-stoff');
      seite.classList.toggle('nur-stoff', an);
      knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
      knopf.textContent = an ? 'Alle Stunden zeigen' : 'Nur Stoff zeigen';
      /* Kapitel ohne markierte Stunde ausblenden */
      [].forEach.call(seite.querySelectorAll('.abschnitt'), function (a) {
        var n = a.nextElementSibling, hat = false;
        while (n && !n.classList.contains('abschnitt') && !n.classList.contains('fuss') && n.tagName !== 'SCRIPT') {
          if ((n.classList.contains('stunde') && n.classList.contains('stoff')) || (n.querySelector && n.querySelector('.stunde.stoff'))) hat = true;
          n = n.nextElementSibling;
        }
        a.classList.toggle('ohne-stoff', !hat);
      });
    });
    box.appendChild(marke); box.appendChild(tx); box.appendChild(knopf);

    var legende = seite.querySelector('.legende');
    if (legende) {
      var eintrag = document.createElement('span');
      var farbe = document.createElement('i');
      farbe.style.background = 'linear-gradient(135deg,#FFC93C,#F59E0B)';
      eintrag.appendChild(farbe);
      eintrag.appendChild(document.createTextNode(chipText + ': kommt ' + (art === 'SA' ? 'in der Schulaufgabe' : art === 'LT' ? 'im Leistungstest' : 'im Test') + ' dran'));
      legende.appendChild(eintrag);
      legende.parentNode.insertBefore(box, legende.nextSibling);
    } else {
      var kopf = seite.querySelector('.kopf');
      if (kopf) kopf.parentNode.insertBefore(box, kopf.nextSibling);
    }
  } catch (e) { /* ohne Hervorhebung weiter */ }
})();
