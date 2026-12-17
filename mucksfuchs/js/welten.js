/* Welten: Liste der Umgebungen. Geladen wird immer nur die gewählte, das hält den Start schnell.
   Neue Welt: hier eintragen, level/<name>.js schreiben, ein Bild in assets/welten/ legen. */
(function () {
  'use strict';
  const PAPIER = ['js/papier.js', 'js/buehne.js', 'js/figur.js'], SPIEL = ['js/effekte.js', 'js/ton.js', 'js/spiel.js', 'js/start.js'];
  const welten = {
    rhoen: {
      name: 'Pausenhof', satz: 'Solange es leise bleibt, trauen sich die Tiere der Rhön auf den Pausenhof.',
      bild: 'Papiercollage: Pausenhof der Realschule Mellrichstadt vor den Kuppen der Rhön', farbe: '#bcd9de',
      eins: 'Tier', viele: 'Tiere', ort: 'auf dem Hof', kein: 'Noch kein Tier', neues: 'ein neues Tier', erstes: 'Erstes Tier',
      dateien: ['js/tiere/rhoenschaf.js', 'js/tiere/hase-fuchs-igel-katze.js', 'js/tiere/voegel.js', 'js/tiere/biber-schnecke.js', 'js/tiere/huhn.js', 'js/tiere/singvoegel.js', 'js/tiere/moortiere.js', 'js/tiere/traktor.js', 'level/rhoen.js']
    },
    klassenzimmer: {
      name: 'Klassenzimmer', satz: 'Alle sind heimgegangen. Solange es leise bleibt, kommen die Wichtel heraus und treiben Unfug.',
      bild: 'Wachsmalbild: das leere Klassenzimmer am Abend', farbe: '#a5bb45',
      eins: 'Wichtel', viele: 'Wichtel', ort: 'im Zimmer', kein: 'Noch kein Wichtel', neues: 'ein neuer Wichtel', erstes: 'Erster Wichtel',
      dateien: ['js/wachs.js', 'js/tiere/wichtel.js', 'level/klassenzimmer.js']
    },
    moor: {
      name: 'Schwarzes Moor', satz: 'Solange es leise bleibt, gehen am Bohlensteg die Lichter an und die Tiere der Nacht kommen heraus.',
      bild: 'Leuchtkasten aus Papier: das Schwarze Moor in der Rhön bei Nacht', farbe: '#0d1a40',
      eins: 'Tier', viele: 'Tiere', ort: 'im Moor', kein: 'Noch kein Tier', neues: 'ein neues Tier', erstes: 'Erstes Tier',
      dateien: ['js/leuchten.js', 'js/tiere/hase-fuchs-igel-katze.js', 'js/tiere/voegel.js', 'js/tiere/biber-schnecke.js', 'js/tiere/moortiere.js', 'level/moor.js']
    },
    tiefsee: {
      name: 'Tiefsee', satz: 'Solange es leise bleibt, sammeln sich die Lichtpunkte zu den Tieren der Tiefsee.',
      bild: 'Tausende Lichtpunkte im Dunkeln: die Tiefsee mit einem kleinen U-Boot', farbe: '#03070c',
      eins: 'Tier', viele: 'Tiere', ort: 'im Licht', kein: 'Noch kein Tier', neues: 'ein neues Tier', erstes: 'Erstes Tier',
      dateien: ['js/licht.js', 'js/tiere/tiefseetiere.js', 'level/tiefsee.js']
    }
  };
  const aus = new URLSearchParams(location.search).get('welt');
  let jetzt = aus; if (!Object.hasOwn(welten, jetzt || '')) { try { jetzt = JSON.parse(localStorage.getItem('mucksfuchs-welt')); } catch { jetzt = null; } }
  if (typeof jetzt !== 'string' || !Object.hasOwn(welten, jetzt)) jetzt = 'rhoen';

  const w = welten[jetzt];
  document.documentElement.dataset.welt = jetzt;
  document.querySelector('meta[name=theme-color]').content = w.farbe;
  document.getElementById('buehne').setAttribute('aria-label', w.bild);
  document.getElementById('satz').textContent = w.satz;
  document.querySelectorAll('[data-wort]').forEach(e => { e.textContent = e.dataset.wort.replace(/\{(\w+)\}/g, (_, k) => w[k]); });
  document.querySelectorAll('input[name=welt]').forEach(r => { r.checked = r.value === jetzt; });

  window.Level = {};
  window.Welten = {
    jetzt, welt: w,
    /* Rekorde und Höchstzahl gelten je Welt. Der Pausenhof behält seine alten Namen im Speicher. */
    schluessel: k => jetzt === 'rhoen' ? k : k + '-' + jetzt,
    wechsle(n) { try { localStorage.setItem('mucksfuchs-welt', JSON.stringify(n)); } catch { /* privat */ } const u = new URL(location.href); u.searchParams.set('welt', n); location.replace(u); }
  };
  /* Kommt eine Datei nicht an (Schul-WLAN), bliebe die Seite leer. Dann einmal neu laden, höchstens alle 20 Sekunden. */
  function nochmal() { try { const z = +sessionStorage.getItem('mucksfuchs-neu') || 0; if (Date.now() - z < 20000) return; sessionStorage.setItem('mucksfuchs-neu', Date.now()); } catch { return; } setTimeout(() => location.reload(), 700); }
  ['assets/gsap/gsap.min.js', ...PAPIER, ...w.dateien, ...SPIEL].forEach(d => { const s = document.createElement('script'); s.src = d + '?v=35'; s.async = false; s.onerror = nochmal; document.body.append(s); });
})();
