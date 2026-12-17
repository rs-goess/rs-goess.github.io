/* Start: baut die Welt auf und verbindet Karte, Knöpfe, Mikrofon und Spiel. */
(async function () {
  'use strict';
  const $ = id => document.getElementById(id), W = Welten.welt, jeWelt = Welten.schluessel, level = Level[Welten.jetzt], t0 = performance.now();
  const karte = $('karte'), fehler = $('fehler'), start = $('start'), grenze = $('grenze'), knoepfe = $('knoepfe'), probe = $('probe');
  let quelle = null, wach = null;

  /* ---------- Welt ---------- */
  const treiber = [], dreher = [], zieher = [];
  level.landschaft().forEach(l => { const d = Buehne.lage(l.id, l.bogen, l.tiefe, l.fuss); if (l.mass) gsap.set(d, { scale: l.mass }); if (l.zu) d.style.opacity = 0; if (l.treibt) treiber.push([d, l.treibt]); if (l.dreht) dreher.push([d, l.dreht]); if (l.zieht) zieher.push([d, ...l.zieht]); });
  const spiel = Spiel.neu(level, { schild });
  try { await Buehne.backeAlles(); }
  catch (e) { zeigFehler('Die Szene konnte nicht gezeichnet werden.', 'Lade die Seite neu. Hilft das nicht, versuche es mit einem aktuellen Chrome, Edge oder Firefox.'); }
  if (level.fertig) level.fertig();
  Buehne.el.classList.add('fertig');
  if (!Figur.RUHIG) treiber.forEach(([d, x], i) => gsap.to(d, { x: i % 2 ? -x : x, duration: 70 + i * 13, ease: 'sine.inOut', repeat: -1, yoyo: true }));
  if (!Figur.RUHIG) {
    dreher.forEach(([d, s]) => gsap.to(d, { rotation: 360, duration: s, ease: 'none', repeat: -1 }));
    zieher.forEach(([d, weit, s]) => gsap.to(d, { x: weit, duration: s, ease: 'none', repeat: -1, repeatDelay: 20 }));
  }
  karte.hidden = false;

  /* ---------- Namensschild beim ersten Besuch ---------- */
  function schild(b) {
    const d = document.createElement('div'), s = document.createElement('span');
    d.className = 'schild'; s.textContent = b.name; d.append(s); Buehne.el.append(d);
    const halb = s.offsetWidth / 2 + 20;
    const folge = () => { const [x, y] = b.t.schildOrt(); gsap.set(d, { x: Math.max(Buehne.links() + halb, Math.min(Buehne.rechts() - halb, x)), y: Math.max(Math.abs(x - 960 - Buehne.kam) < 350 + halb ? 205 : 90, y) }); };
    folge();
    gsap.timeline({ onUpdate: folge, onComplete: () => d.remove() })
      .fromTo(d, { opacity: 0, scale: Figur.RUHIG ? 1 : .8 }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(1.4)' })
      .to(d, { opacity: 0, duration: .5, ease: 'sine.in' }, '+=7')
      .eventCallback('onInterrupt', () => d.remove());
    schild.offen = schild.offen || new Set(); schild.offen.add(d);
  }
  const ohneSchilder = () => { (schild.offen || []).forEach(d => { gsap.killTweensOf(d); d.remove(); }); schild.offen = new Set(); };

  /* ---------- Merken: nur in diesem Browser ---------- */
  const merke = {
    lies(k, sonst) { try { const v = JSON.parse(localStorage.getItem('mucksfuchs-' + k)); return v == null ? sonst : v; } catch { return sonst; } },
    setz(k, v) { try { localStorage.setItem('mucksfuchs-' + k, JSON.stringify(v)); } catch { /* privat: dann eben nicht */ } }
  };

  /* ---------- Grenze: Karte und Lineal oben zeigen dieselbe ---------- */
  function setzGrenze(v) {
    v = +v; spiel.ziel = v; grenze.value = $('m-grenze').value = v; merke.setz('grenze', v);
    $('p-grenze').style.left = $('m-marke').style.left = v + '%';
    /* Der Regler darf neben den drei Stufen stehen, dann ist keine gewählt. */
    document.querySelectorAll('input[name=leise]').forEach(r => { r.checked = +r.value === v; });
    const r = document.querySelector('input[name=leise]:checked'), text = r ? r.nextElementSibling.textContent : `Stufe ${v} von 100`;
    grenze.setAttribute('aria-valuetext', text); $('m-grenze').setAttribute('aria-valuetext', text);
  }
  document.querySelectorAll('input[name=leise]').forEach(r => r.addEventListener('change', () => setzGrenze(r.value)));
  [grenze, $('m-grenze')].forEach(r => r.addEventListener('input', () => setzGrenze(r.value)));

  /* ---------- Einstellungen: Regler mit festen Stufen ---------- */
  const zeit = v => v < 60 ? v + ' s' : v % 60 ? `${Math.floor(v / 60)} min ${v % 60} s` : v / 60 + ' min';
  const alle = spiel.bau.length, REGLER = {
    erstes: { stufen: [5, 10, 15, 20, 30, 60, 120, 300], sonst: 15, text: v => 'etwa ' + zeit(v), setz: v => { spiel.erstes = v; } },
    abstand: { stufen: [10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 300, 420, 600], sonst: 30, text: v => 'etwa ' + zeit(v), setz(v) { spiel.abstand = v; spiel.neuerAbstand(); document.querySelectorAll('input[name=tempo]').forEach(r => { r.checked = +r.value === v; }); } },
    hoechstens: { stufen: [...[3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 30].filter(n => n < alle), alle], sonst: alle, text: v => v === alle ? `alle ${alle}` : 'höchstens ' + v, setz: v => { spiel.hoechstens = v; } },
    flucht: { stufen: [2, 3, 4, 5, 6, 8, 10, 15], sonst: 4, text: v => v + ' s Lärm', setz: v => { spiel.fluchtAb = v; } }
  };
  function setzRegler(n, v) {
    const r = REGLER[n], i = $('e-' + n); let k = r.stufen.indexOf(v); if (k < 0) { v = r.sonst; k = r.stufen.indexOf(v); }
    i.max = r.stufen.length - 1; i.value = k; i.setAttribute('aria-valuetext', r.text(v)); document.querySelector(`output[for=e-${n}]`).textContent = r.text(v);
    r.setz(v); merke.setz(n === 'hoechstens' ? jeWelt('hoechstens35') : n, v);
  }
  for (const n in REGLER) $('e-' + n).addEventListener('input', ev => setzRegler(n, REGLER[n].stufen[ev.target.value]));
  document.querySelectorAll('input[name=tempo]').forEach(r => r.addEventListener('change', () => setzRegler('abstand', +r.value)));
  function setzGroesse(v) { v = [.8, 1, 1.3].includes(v) ? v : 1; document.querySelectorAll('input[name=groesse]').forEach(r => { r.checked = +r.value === v; }); Buehne.groesse(v); spiel.bau.forEach(b => b.t.stelle()); merke.setz('groesse', v); }
  document.querySelectorAll('input[name=groesse]').forEach(r => r.addEventListener('change', () => setzGroesse(+r.value)));
  function setzSchwenk(v) { if (level.tempo == null) return; v = [0, 26, 52].includes(v) ? v : 26; document.querySelectorAll('input[name=schwenk]').forEach(r => { r.checked = +r.value === v; }); level.tempo = v; merke.setz('schwenk', v); }
  $('e-schwenk').hidden = level.tempo == null; const schwenkSonst = Figur.RUHIG ? 0 : 26;
  document.querySelectorAll('input[name=schwenk]').forEach(r => r.addEventListener('change', () => setzSchwenk(+r.value)));
  function setzHaken(n, an) { $('e-' + n).checked = an; merke.setz(n, an); if (n === 'schilder') spiel.schilder = an; else $('messer').hidden = !an || !quelle; }
  ['schilder', 'messer'].forEach(n => $('e-' + n).addEventListener('change', ev => setzHaken(n, ev.target.checked)));
  function richteEin(frisch) {
    const l = (k, sonst) => frisch ? sonst : merke.lies(k, sonst);
    setzGrenze(Math.max(5, Math.min(95, +l('grenze', 42) || 42)));
    for (const n in REGLER) setzRegler(n, l(n === 'hoechstens' ? jeWelt('hoechstens35') : n, REGLER[n].sonst));
    setzSchwenk(l('schwenk', schwenkSonst)); setzGroesse(l('groesse', 1)); setzHaken('schilder', l('schilder', true)); setzHaken('messer', l('messer', true));
  }
  $('standard').addEventListener('click', () => richteEin(true));

  /* ---------- Klasse und Rekord ---------- */
  let rekorde = merke.lies(jeWelt('rekorde'), {}), klasse = '';
  if (typeof rekorde !== 'object' || Array.isArray(rekorde)) rekorde = {};
  const tiere = n => n + ' ' + (n === 1 ? W.eins : W.viele);
  /* „7a“, „7A“ und „ 7 a “ sind dieselbe Klasse. */
  const schluessel = n => n.toLowerCase().replace(/\s+/g, '');
  const rekord = () => klasse && Object.hasOwn(rekorde, schluessel(klasse)) ? rekorde[schluessel(klasse)].zahl : 0;
  function setzKlasse(n) {
    klasse = n.trim().slice(0, 16); merke.setz('klasse', klasse);
    $('rekord').textContent = !klasse ? '' : rekord() ? `Rekord: ${tiere(rekord())}` : 'Noch kein Rekord';
    if (quelle) start.textContent = andereKlasse() ? 'Neu starten' : 'Weiter';
    zeigZahl(true);
  }
  /* Eine andere Klasse fängt mit leerem Hof an, sonst erbt sie fremde Tiere. */
  let gestartetMit = '';
  const andereKlasse = () => schluessel(klasse) !== gestartetMit;
  let letzteZahl = -1;
  function zeigZahl(immer) {
    const n = spiel.zahl(); if (n === letzteZahl && !immer) return; letzteZahl = n;
    /* Im Testmodus lässt sich jedes Tier herbeirufen, deshalb zählt er nicht. */
    if (klasse && spiel.laeuft && quelle && quelle.art !== 'probe' && n > rekord()) { rekorde[schluessel(klasse)] = { name: klasse, zahl: n }; merke.setz(jeWelt('rekorde'), rekorde); }
    $('m-zahl').textContent = n ? tiere(n) : W.kein;
    $('m-rekord').textContent = quelle && quelle.art === 'probe' ? 'Testmodus' : klasse ? `Rekord ${klasse}: ${rekord()}` : '';
  }
  function zeigRekorde() {
    const ul = $('rekorde'), liste = Object.entries(rekorde).sort((a, b) => b[1].zahl - a[1].zahl || a[1].name.localeCompare(b[1].name, 'de', { numeric: true }));
    ul.replaceChildren(...liste.map(([k, r]) => {
      const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'), x = document.createElement('button');
      s.textContent = r.name; b.textContent = tiere(r.zahl); x.type = 'button'; x.className = 'link'; x.textContent = 'Löschen'; x.setAttribute('aria-label', `Rekord von ${r.name} löschen`);
      x.addEventListener('click', () => {
        if (x.textContent === 'Löschen') { x.textContent = 'Wirklich?'; setTimeout(() => { x.textContent = 'Löschen'; }, 4000); return; }
        delete rekorde[k]; merke.setz(jeWelt('rekorde'), rekorde); zeigRekorde(); setzKlasse(klasse); $('titel2').focus();
      });
      li.append(s, b, x); return li;
    }));
    $('keine').hidden = liste.length > 0;
    $('klassen').replaceChildren(...liste.map(([, r]) => { const o = document.createElement('option'); o.value = r.name; return o; }));
  }
  $('klasse').addEventListener('input', ev => setzKlasse(ev.target.value));
  richteEin(false); zeigRekorde(); setzKlasse(String(merke.lies('klasse', ''))); $('klasse').value = klasse;

  function zeigBlatt(mehr) { $('haupt').hidden = mehr; $('einstellungen').hidden = !mehr; karte.setAttribute('aria-labelledby', mehr ? 'titel2' : 'titel'); karte.scrollTop = 0; if (mehr) { zeigRekorde(); $('titel2').focus({ preventScroll: true }); } }
  $('mehr').addEventListener('click', () => zeigBlatt(true));
  $('fertig').addEventListener('click', () => { if (direkt) { direkt = false; zeigBlatt(false); weiter(); } else { zeigBlatt(false); $('mehr').focus({ preventScroll: true }); } });
  let direkt = false;         // Einstellungen aus dem laufenden Spiel heraus geöffnet

  /* ---------- Start, Pause, Neustart ---------- */
  function zeigFehler(a, b) { fehler.querySelector('strong').textContent = a; fehler.querySelector('span').textContent = b; fehler.hidden = false; karte.hidden = false; }
  async function bleibWach(an) {
    try { if (an && navigator.wakeLock && !wach) { wach = await navigator.wakeLock.request('screen'); wach.addEventListener('release', () => { wach = null; }); } else if (!an && wach) wach.release(); } catch { /* nicht überall erlaubt */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && spiel.laeuft) bleibWach(true); });

  function beginne(q) {
    quelle = q; spiel.probe = q.art === 'probe'; gestartetMit = schluessel(klasse);
    fehler.hidden = true; karte.hidden = true; knoepfe.hidden = false; probe.hidden = !spiel.probe; $('messer').hidden = !$('e-messer').checked;
    ohneSchilder(); spiel.beginne(); zeigZahl(true); bleibWach(true);
  }
  function weiter() {
    if (andereKlasse()) { zeigBlatt(false); direkt = false; beginne(quelle); return; }
    direkt = false; zeigBlatt(false); fehler.hidden = true; karte.hidden = true; spiel.halte(false); probe.hidden = !spiel.probe; bleibWach(true); $('k-pause').focus({ preventScroll: true }); }
  function pause() {
    if (!spiel.laeuft) return;
    zeigBlatt(false); spiel.halte(true); bleibWach(false); probe.hidden = true;
    $('titel').textContent = 'Pause'; $('satz').textContent = 'Der Balken zeigt, wie laut es gerade ist. Schiebe die Grenze ein Stück darüber.';
    start.textContent = 'Weiter'; $('ohne').hidden = true; $('hinweis').hidden = spiel.probe;
    karte.hidden = false; start.focus({ preventScroll: true });
  }
  const abbruch = e => { quelle = null; pause(); zeigFehler(e.message, e.hilfe); };

  karte.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (start.getAttribute('aria-busy') === 'true') return;
    if (quelle) { weiter(); return; }
    const text = start.textContent;
    start.setAttribute('aria-busy', 'true'); start.textContent = 'Bitte Mikrofon erlauben'; fehler.hidden = true;
    try {
      const q = await Ton.mikrofon(abbruch);
      if (spiel.pause) { quelle = q; weiter(); } else beginne(q);
    } catch (e) { zeigFehler(e.message, e.hilfe || ''); start.textContent = text; }
    finally { start.removeAttribute('aria-busy'); if (start.textContent !== text && !karte.hidden) start.textContent = text; }
  });
  $('ohne').addEventListener('click', () => beginne(Ton.probe()));
  $('k-pause').addEventListener('click', () => { if (spiel.laeuft) pause(); else if (quelle) weiter(); else karte.requestSubmit(); });
  $('k-set').addEventListener('click', () => { if (spiel.laeuft) { pause(); direkt = true; } else if (!$('einstellungen').hidden) return; zeigBlatt(true); });
  $('k-neu').addEventListener('click', () => { if (quelle) { const q = quelle; if (q.art === 'probe') { q.setze(8); $('p-regler').value = 8; } beginne(q); } });

  const w = document.documentElement, vollAn = w.requestFullscreen || w.webkitRequestFullscreen, vollAus = document.exitFullscreen || document.webkitExitFullscreen;
  if (!vollAn) $('k-voll').hidden = true;
  $('k-voll').addEventListener('click', () => { const p = (document.fullscreenElement || document.webkitFullscreenElement) ? vollAus.call(document) : vollAn.call(w); if (p && p.catch) p.catch(() => {}); });

  /* ---------- Umgebung wechseln: lädt die Seite mit der neuen Welt ---------- */
  document.querySelectorAll('input[name=welt]').forEach(r => r.addEventListener('change', () => { merke.setz('welt', r.value); Welten.wechsle(r.value); }));

  /* ---------- Testmodus ---------- */
  $('p-regler').addEventListener('input', ev => { if (quelle && quelle.setze) quelle.setze(+ev.target.value); });
  $('p-knall').addEventListener('click', () => { if (quelle && quelle.knalle) quelle.knalle(); });
  $('p-tier').addEventListener('click', () => spiel.besuch());

  /* ---------- Takt ---------- */
  let zuletzt = performance.now();
  const balken = $('pegel'), streifen = $('m-pegel');
  setInterval(() => {
    const jetzt = performance.now(), dt = Math.min(.25, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
    if (!quelle) { if (!karte.hidden) balken.style.transform = 'scaleX(0)'; return; }
    const p = quelle.pegel();
    spiel.takt(dt, p); zeigZahl();
    if (!$('messer').hidden) { streifen.style.transform = `scaleX(${p / 100})`; streifen.classList.toggle('laut', p > spiel.ziel); }
    if (!karte.hidden) { balken.style.transform = `scaleX(${p / 100})`; balken.classList.toggle('laut', p > spiel.ziel); }
  }, 100);

  window.LR = { spiel, level, beginne, probe: () => { const q = Ton.probe(); beginne(q); return q; }, ladezeit: Math.round(performance.now() - t0) };
})();
