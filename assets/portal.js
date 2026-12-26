/* Countdown zum nächsten Leistungsnachweis auf den Klassen-Startseiten.
   Hier nur Schulaufgaben und Leistungstests eintragen (keine Stegreifaufgaben/Exen).
   klasse = Ordnername (m5, m6, m10, p7, p8, p9, p10), datum = JJJJ-MM-TT.
   stunde, link/linktext sind freiwillig. Vergangene Termine verschwinden von selbst. */
/* lnw: Kürzel für die Stoff-Markierung auf der Material-Seite (data-lnw an den Stunden, siehe material.js).
   datum: null = Termin steht noch nicht fest (kein Countdown, aber Stoff wird markiert). */
var TERMINE = [
  { klasse: 'm10', datum: '2026-11-17', titel: '1. Schulaufgabe', link: 'material.html', linktext: 'Zum Übungsmaterial' },
  { klasse: 'm10', datum: '2027-02-02', titel: '2. Schulaufgabe', stunde: '2. Stunde', lnw: 'sa2' },
  { klasse: 'm5',  datum: '2026-12-17', titel: '2. Leistungstest', stunde: '2. Stunde', link: 'quiz-lt2.html', linktext: 'Zur Lerntheke für den Leistungstest', lnw: 'lt2' },
  { klasse: 'm5',  datum: '2027-02-22', titel: '3. Leistungstest', lnw: 'lt3' },
  { klasse: 'm5',  datum: '2027-04-26', titel: '4. Leistungstest' },
  { klasse: 'm5',  datum: '2027-06-24', titel: '5. Leistungstest' },
  { klasse: 'm6',  datum: '2026-11-19', titel: '2. Leistungstest' },
  { klasse: 'm6',  datum: '2027-02-25', titel: '3. Leistungstest', lnw: 'lt3' },
  { klasse: 'm6',  datum: '2027-04-29', titel: '4. Leistungstest' },
  { klasse: 'm6',  datum: '2027-06-17', titel: '5. Leistungstest' },
  { klasse: 'p9',  datum: '2026-12-02', titel: '1. Schulaufgabe', stunde: '1. Stunde', link: 'wdh-sa1.html', linktext: 'Zum Wiederholungs-Lernpfad' },
  { klasse: 'p9',  datum: null,         titel: '2. Schulaufgabe', lnw: 'sa2' },
  { klasse: 'p10', datum: '2026-12-09', titel: '1. Schulaufgabe', stunde: '3. Stunde', link: 'quiz-sa1.html', linktext: 'Zum großen Quiz', lnw: 'sa1' },
  { klasse: 'p8',  datum: '2026-12-18', titel: '1. Schulaufgabe', stunde: '3. Stunde', link: 'quiz-sa1.html', linktext: 'Zum Quiz zur Schulaufgabe', lnw: 'sa1' },
  { klasse: 'p7',  datum: '2026-12-10', titel: '2. Leistungstest', stunde: '3. Stunde', link: 'wdh-lt2.html', linktext: 'Zum Wiederholungs-Lernpfad', lnw: 'lt2' }
];

/* Hilfen für app.js und material.js (Startseite, Klassenseiten, Material) */
window.LNW = (function () {
  function heute() { var j = new Date(); return new Date(j.getFullYear(), j.getMonth(), j.getDate()); }
  function datum(t) { if (!t.datum) return null; var p = String(t.datum).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function info(t, d) {
    var tage = Math.round((d - heute()) / 86400000);
    return { t: t, d: d, tage: tage, wann: d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) };
  }
  /* nächster Termin mit Datum (egal wie weit weg) */
  function termin(klasse) {
    var best = null, h = heute();
    TERMINE.forEach(function (t) {
      if (t.klasse !== klasse) return;
      var d = datum(t); if (!d || d < h) return;
      var x = info(t, d);
      if (!best || x.tage < best.tage) best = x;
    });
    return best;
  }
  /* nächster angekündigter Leistungsnachweis: mit Datum, sonst der erste ohne Datum („Termin folgt“) */
  function naechster(klasse) {
    var x = termin(klasse); if (x) return x;
    for (var i = 0; i < TERMINE.length; i++) if (TERMINE[i].klasse === klasse && !TERMINE[i].datum) return { t: TERMINE[i], d: null, ohneDatum: true };
    return null;
  }
  /* nächster Leistungsnachweis mit Stoff-Kürzel (auch ohne Datum) */
  function stoff(klasse) {
    var k = [], h = heute();
    TERMINE.forEach(function (t) {
      if (t.klasse !== klasse || !t.lnw) return;
      var d = datum(t); if (t.datum && (!d || d < h)) return;
      k.push(d ? info(t, d) : { t: t, d: null, ohneDatum: true });
    });
    k.sort(function (a, b) { return a.d && b.d ? a.d - b.d : a.d ? -1 : b.d ? 1 : 0; });
    return k[0] || null;
  }
  function alle() {
    var r = [];
    ['m5', 'm6', 'm10', 'p7', 'p8', 'p9', 'p10'].forEach(function (k) { var t = naechster(k); if (t) r.push({ k: k, x: t }); });
    return r.sort(function (a, b) { return a.x.d && b.x.d ? a.x.tage - b.x.tage : a.x.d ? -1 : b.x.d ? 1 : 0; });
  }
  return { termin: termin, naechster: naechster, stoff: stoff, alle: alle };
})();

/* Stunden, die erst ab einem Datum erscheinen: <template data-zeigen-ab="2027-01-29T07:00">…</template> (Ortszeit).
   Aufruf auf der Material-Seite direkt nach diesem Skript, in app.js für die Suche. */
window.FREIGEBEN = function (doc) {
  [].forEach.call(doc.querySelectorAll('template[data-zeigen-ab]'), function (t) {
    if (new Date() >= new Date(t.getAttribute('data-zeigen-ab'))) t.replaceWith(t.content.cloneNode(true));
  });
};

/* Alter Countdown-Kasten: nur noch auf Seiten ohne app.js */
(function () {
  try {
    if (document.documentElement.hasAttribute('data-klasse')) return;
    var teile = location.pathname.split('/').filter(Boolean);
    if (teile.length && /\.html?$/.test(teile[teile.length - 1])) {
      if (teile[teile.length - 1] !== 'index.html') return;
      teile.pop();
    }
    var klasse = teile[teile.length - 1];
    var kopf = document.querySelector('header.kopf');
    if (!klasse || !kopf) return;

    var jetzt = new Date();
    var heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
    var naechster = null;
    TERMINE.forEach(function (t) {
      if (t.klasse !== klasse) return;
      var p = String(t.datum).split('-');
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      if (isNaN(d) || d < heute) return;
      var tage = Math.round((d - heute) / 86400000);
      if (!naechster || tage < naechster.tage) naechster = { t: t, d: d, tage: tage };
    });
    if (!naechster) return;

    var wann = naechster.d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    var box = document.createElement('div');
    box.className = 'termin';
    var zahl = document.createElement('span');
    zahl.className = 'zahl';
    var b = document.createElement('b'), i = document.createElement('i');
    if (naechster.tage === 0) { b.textContent = '!'; i.textContent = 'Heute'; }
    else { b.textContent = naechster.tage; i.textContent = naechster.tage === 1 ? 'Tag' : 'Tage'; }
    zahl.appendChild(b); zahl.appendChild(i);
    var tx = document.createElement('span');
    tx.className = 'tx';
    tx.appendChild(document.createTextNode(
      naechster.tage === 0 ? 'Heute: ' + naechster.t.titel + ' – viel Erfolg!'
      : naechster.tage === 1 ? 'Morgen: ' + naechster.t.titel
      : 'Noch ' + naechster.tage + ' Tage bis: ' + naechster.t.titel));
    var klein = document.createElement('small');
    klein.appendChild(document.createTextNode(wann + (naechster.t.stunde ? ', ' + naechster.t.stunde : '')));
    if (naechster.t.link && naechster.tage > 0) {
      klein.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a');
      a.href = naechster.t.link;
      a.textContent = naechster.t.linktext || 'Zum Üben';
      klein.appendChild(a);
    }
    tx.appendChild(klein);
    box.appendChild(zahl); box.appendChild(tx);
    kopf.parentNode.insertBefore(box, kopf.nextSibling);
  } catch (e) { /* ohne Countdown weiter */ }
})();
