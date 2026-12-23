// Menüs, Knöpfe und Anzeigen als HTML über dem Spielbild. Dadurch scharf und mit mehreren Fingern bedienbar.
const $ = id => document.getElementById(id);
// Bildmaß in Spieleinheiten: 540 bis 760 hoch, 960 bis 1240 breit, füllt damit Tablets in 4:3 bis Handys.
const Bild = { b: 960, h: 540, k: 1, fein: 1 };
// Auf Handys fragt handy.js selbst nach dem Querformat, dort bleibt der Hinweis #quer weg. Sonst lägen zwei übereinander.
const handyFragt = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 500 && window.top === window;
let hochErlaubt = false;
function messen() {
  const B = innerWidth, H = innerHeight, v = B / H;
  Bild.b = v > 16 / 9 ? Math.min(1240, Math.round(540 * v)) : 960;
  Bild.h = v > 16 / 9 ? 540 : Math.min(760, Math.round(960 / v));
  Bild.k = Math.min(B / Bild.b, H / Bild.h);
  Bild.fein = Math.min(Stand.grob ? 1 : 2, Math.max(1, Bild.k * (devicePixelRatio || 1)));
  const l = (B - Bild.b * Bild.k) / 2, o = (H - Bild.h * Bild.k) / 2;
  Object.assign($('ui').style, { width: Bild.b + 'px', height: Bild.h + 'px', left: l + 'px', top: o + 'px', transform: `scale(${Bild.k})` });
  Object.assign($('spiel').style, { left: l + 'px', top: o + 'px' });
  $('ui').classList.toggle('flach', Bild.h < 600);
  if (B >= H) hochErlaubt = false;                         // beim nächsten Mal hochkant wieder fragen
  $('quer').hidden = handyFragt || hochErlaubt || !(H > B * 1.15 && matchMedia('(pointer: coarse)').matches);
}

$('querweiter').onclick = () => { hochErlaubt = true; messen(); };

// ---------- Eingabe im Rennen ----------
const Griff = { gas: false, bremse: false, vor: false, zurueck: false };
const finger = new Map(), tasten = new Set();
const TASTE = { ArrowRight: 'gas', ArrowUp: 'gas', KeyW: 'gas', ArrowLeft: 'bremse', ArrowDown: 'bremse', KeyS: 'bremse', KeyD: 'vor', KeyA: 'zurueck' };
function griffe() {
  for (const k in Griff) {
    Griff[k] = [...finger.values()].includes(k) || [...tasten].some(t => TASTE[t] === k);
    $('g-' + k).classList.toggle('gedrueckt', Griff[k]);
  }
}
const unter = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.griff');
$('griffe').addEventListener('pointerdown', e => {
  const g = unter(e); if (!g) return;
  e.preventDefault();
  if (g.id === 'g-boost') return Rennszene()?.boosten();
  if (g.id === 'g-tarn') return Rennszene()?.tarnen();
  if (g.id === 'g-sprung') return Rennszene()?.huepfen();
  finger.set(e.pointerId, g.dataset.k); griffe();
});
// Der Daumen darf von einem Knopf zum anderen rutschen.
addEventListener('pointermove', e => { if (finger.has(e.pointerId)) { const g = unter(e); if (g?.dataset.k && finger.get(e.pointerId) !== g.dataset.k) { finger.set(e.pointerId, g.dataset.k); griffe(); } } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (finger.delete(e.pointerId)) griffe(); });
function loslassen() { finger.clear(); tasten.clear(); griffe(); }
addEventListener('contextmenu', e => e.preventDefault());
for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => Klang.ctx?.state === 'suspended' && !document.hidden && Klang.ctx.resume());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  const r = Rennszene();
  if (e.code === 'KeyM') return tonSchalten();
  if (!$('karte').hidden) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); $('karte').querySelector('button')?.click(); } return; }
  if (!$('garage').hidden) { if (e.code === 'Space') $('los').click(); return; }
  if (!r) return;
  if (e.code === 'Space') r.boosten(); else if (e.code === 'KeyT' || e.code === 'KeyJ') r.r.endlos ? r.huepfen() : r.tarnen(); else if (e.code === 'KeyP' || e.code === 'Escape') pausieren();
  else if (TASTE[e.code]) { tasten.add(e.code); griffe(); }
});
addEventListener('keyup', e => { if (tasten.delete(e.code)) griffe(); });
addEventListener('blur', loslassen);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausieren(); Klang.ctx?.suspend(); } });
// Vollbild, wo der Browser es kann (Android, Tablets, Computer). Auf dem iPhone fehlt der Knopf je nach Version.
const vollbild = { el: document.documentElement, get kann() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }, get an() { return !!(document.fullscreenElement || document.webkitFullscreenElement); } };
$('vollbild').hidden = !vollbild.kann;
$('vollbild').onclick = async () => {
  try {
    if (vollbild.an) return await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
    await (vollbild.el.requestFullscreen ?? vollbild.el.webkitRequestFullscreen).call(vollbild.el, { navigationUI: 'hide' });
    await screen.orientation?.lock?.('landscape');
  } catch { /* nicht erlaubt: normal weiterspielen */ }
};
function tonSchalten() { Klang.aus = Stand.tonAus = !Klang.aus; sichern(); }

// ---------- Karten: Pause und Ergebnis ----------
function karte(html, knoepfe) {
  const k = $('karte'); k.innerHTML = html + '<div></div>'; k.hidden = false;
  for (const [text, art, tun] of knoepfe) { const b = document.createElement('button'); b.textContent = text; b.className = art; b.onclick = () => tun(b); k.lastChild.append(b); }
}
function pausieren() {
  const r = Rennszene(); if (!r || r.halt || r.vorbei || !$('karte').hidden) return;
  r.halt = true; loslassen(); r.motor.still(); rekordMerken(r.r);
  const ton = () => Klang.aus ? 'Ton ist aus' : 'Ton ist an';
  karte('<h2>Pause</h2>', [['Weiter', 'los', () => { $('karte').hidden = true; r.halt = false; }], [ton(), '', b => { tonSchalten(); b.textContent = ton(); }], ['Spielstand', '', () => Spielstand.oeffnen()],
    ...(window.Vollbild?.kann ? [[Vollbild.text, '', () => { $('karte').hidden = true; r.halt = false; Vollbild.schalten(); }]] : []), r.r.endlos && r.vor <= 0 ? ['Tour beenden', '', () => { $('karte').hidden = true; r.halt = false; r.r.ende('schluss'); }] : ['Aufgeben', '', () => zurGarage()]]);
}
$('pause').onclick = pausieren;
function zurGarage() { $('karte').hidden = true; spiel.scene.getScenes(true)[0].scene.start('Garage'); }

// ---------- Garage ----------
let reiter = 'start';                                    // beim Öffnen zuerst die Stilauswahl
const REITER = { strecke: 'Strecke', tuning: 'Tuning', mopeds: 'Mopeds', zubehoer: 'Zubehör', figur: 'Figur', erfolge: 'Erfolge' };
// Stempel oben im Bild, einer nach dem anderen
const stempel = [];
function erfolgZeigen(e) {
  if (e) stempel.push(e);
  if (!$('erfolg').hidden || !stempel.length) return;
  if (/m!$/.test($('mitte').textContent)) { setTimeout(erfolgZeigen, 400); return; }      // Meilenstein nicht verdecken
  const s = stempel.shift(), b = $('erfolg');
  b.innerHTML = `<small>${s.geheim ? 'Geheimer Erfolg' : 'Erfolg'}</small>${s.name}<small>Belohnung: ${s.lohn}</small>`; b.hidden = false;
  [660, 880, 1320].forEach((t, i) => setTimeout(() => ton({ von: t, dauer: .16 }), i * 90));
  setTimeout(() => { b.hidden = true; setTimeout(erfolgZeigen, 150); }, 2600);
}
const knopfText = (preis, extra = '') => `<button class="${Stand.geld >= preis ? 'kauf' : 'zu'}" ${extra}>${preis} €</button>`;
const SEITEN = {
  start: () => '<div class="frage">Wie soll dein Spiel aussehen?<button data-t="spielstand">Spielstand</button></div><div class="stile">' + Object.entries(STILE).map(([k, s]) => `<button class="${ART === s ? 'an' : ''}" data-t="stil" data-w="${k}"><img alt="" src="${vorschau(k)}"${s.pixel ? ' style="image-rendering:pixelated"' : ''}><span><b>${s.name}</b><small>${s.text}</small></span></button>`).join('') + '</div>',
  strecke: () => `<div class="zeile tour"><div><b>${ENDLOS.name}</b><small><i>So weit du kommst. Achte auf den Tank!<br></i>${Stand.rekord ? `Dein Rekord: ${Stand.rekord} m` : 'Noch kein Rekord'}</small></div><span></span><button class="${Stand.strecke === 'endlos' ? 'an' : ''}" data-t="strecke" data-w="endlos">${Stand.strecke === 'endlos' ? 'Ausgewählt' : 'Auswählen'}</button></div>` + Object.entries(STRECKEN).map(([k, s]) => `<div class="zeile"><div><b>${s.name}</b><small><i>${s.text}<br></i>${Stand.siege[k] ? `${Stand.siege[k]} mal gewonnen` : 'Noch nicht gewonnen'}, Sieg bringt ${Math.round(s.geld * (100 + Math.min(10, Stand.siege[k]) * 10) / 5) * 5} €</small></div><span></span>${
    Stand.level < s.ab ? `<button class="zu" data-t="zu">Ab Level ${s.ab}</button>` : `<button class="${Stand.strecke === k ? 'an' : ''}" data-t="strecke" data-w="${k}">${Stand.strecke === k ? 'Ausgewählt' : 'Auswählen'}</button>`}</div>`).join(''),
  tuning: () => `<div>Tuning für: ${MOPEDS[Stand.moped].name}</div>` + Object.entries(TEILE).map(([k, t]) => {
    const n = Stand.mopeds[Stand.moped][k], p = tuningPreis(k);
    return `<div class="zeile"><div><b>${t.name}</b><small>${t.wirkung}</small></div><span class="stufen">${[0, 1, 2].map(i => `<i class="${i < n ? 'voll' : ''}"></i>`).join('')}</span>${p ? knopfText(p, `data-t="tuning" data-w="${k}"`) : '<button class="zu" data-t="zu">Voll getunt</button>'}</div>`;
  }).join(''),
  mopeds: () => Object.entries(MOPEDS).map(([k, m]) => `<div class="zeile"><div><b>${m.name}</b><small>${m.text}</small></div><span></span>${
    Stand.mopeds[k] ? `<button class="${Stand.moped === k ? 'an' : ''}" data-t="moped" data-w="${k}">${Stand.moped === k ? 'Fährst du' : 'Nehmen'}</button>` : knopfText(m.preis, `data-t="mopedkauf" data-w="${k}"`)}</div>`).join(''),
  zubehoer: () => '<div class="dinge">' + Object.entries(ZUBEHOER).map(([k, z]) => {
    const da = Stand.besitz.includes(k), an = z.platz === 'kopf' ? Stand.an.kopf === k : Stand.an[z.platz];
    if (!da && !z.preis) return '<div><b>???</b><button class="zu" data-t="zu">Durch Erfolg</button></div>';
    return `<div><b>${z.name}</b>${da ? `<button class="${an ? 'an' : ''}" data-t="anziehen" data-w="${k}">${z.platz !== 'kopf' && k !== 'brille' && k !== 'schal' ? an ? 'Abbauen' : 'Anbauen' : an ? 'Ausziehen' : 'Anziehen'}</button>` : knopfText(z.preis, `data-t="zubehoer" data-w="${k}"`)}</div>`;
  }).join('') + '</div>',
  erfolge: () => { const da = Object.keys(ERFOLGE).filter(k => Stand.erfolge[k]).length; return `<div>${da} von ${Object.keys(ERFOLGE).length} geschafft</div><div class="erfolge">` + Object.entries(ERFOLGE).map(([k, e]) => { const ja = Stand.erfolge[k]; return `<div class="${ja ? 'ja' : ''}"><i></i><span><b>${ja || !e.geheim ? e.name : 'Geheim'}</b><small>${ja || !e.geheim ? e.text : e.tipp}</small><small>${ja || !e.geheim ? 'Belohnung: ' + (ja || !e.ding ? lohnText(e) : 'etwas Besonderes') : 'Belohnung: ???'}</small></span></div>`; }).join('') + '</div>'; },
  figur: () => {
    const farben = (t, k, l) => `<div class="wahl"><span>${t}</span><div>${l.map((f, i) => `<button aria-label="${t} ${i + 1}" class="${Stand.figur[k] === i ? 'an' : ''}" style="--f:${f}" data-t="figur" data-k="${k}" data-w="${i}"></button>`).join('')}</div></div>`;
    return `<div class="wahl"><label for="name">Spitzname</label><input id="name" maxlength="12" autocomplete="off" placeholder="Tippe einen ein"></div>` + farben('Haut', 'haut', HAUT)
      + `<div class="wahl"><span>Frisur</span><div>${['Strähnen', 'Kurz', 'Lang', 'Locken'].map((f, i) => `<button class="${Stand.figur.frisur === i ? 'an' : ''}" data-t="figur" data-k="frisur" data-w="${i}">${f}</button>`).join('')}</div></div>`
      + farben('Haare', 'haar', HAARE) + farben('Oberteil', 'hemd', STOFF) + farben('Hose', 'hose', STOFF);
  }
};
function garageZeigen() {
  $('geld').textContent = Stand.geld + ' €'; $('level').textContent = 'Level ' + Stand.level; $('sterne').style.setProperty('--v', Stand.sterne / sterneBis(Stand.level) * 100 + '%');
  $('reiter').hidden = reiter === 'start'; $('los').textContent = reiter === 'start' ? 'Spielen' : Stand.strecke === 'endlos' ? 'Zur Endlostour' : 'Zum Rennen'; $('stil').hidden = reiter === 'start';
  $('reiter').innerHTML = Object.entries(REITER).map(([k, t]) => `<button class="${k === reiter ? 'an' : ''}" data-r="${k}">${t}</button>`).join('');
  $('inhalt').innerHTML = SEITEN[reiter]();
  const n = $('name'); if (n) { n.value = Stand.figur.name; n.oninput = () => { Stand.figur.name = n.value.trim(); sichern(); }; n.onblur = () => setTimeout(anpassen, 300); n.onkeydown = e => { if (e.key === 'Enter') n.blur(); }; }   // geschweifte Klammern: gibt der Handler false zurück, sperrt der Browser die Taste
}
$('reiter').onclick = e => { const b = e.target.closest('button'); if (b) { reiter = b.dataset.r; ton({ von: 420, bis: 520, dauer: .06 }); garageZeigen(); } };
$('inhalt').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const { t, w, k } = b.dataset, zahlen = p => Stand.geld >= p && (Stand.geld -= p, true);
  let gut = true, gekauft = false;
  if (t === 'spielstand') return Spielstand.oeffnen();
  if (t === 'stil') { if (ART !== STILE[w]) { ton({ von: 420, bis: 840, dauer: .12 }); stilWaehlen(w); } return; }
  if (t === 'strecke') Stand.strecke = w;
  else if (t === 'tuning') { if (gut = gekauft = zahlen(tuningPreis(w))) Stand.mopeds[Stand.moped][w]++; }
  else if (t === 'moped') Stand.moped = w;
  else if (t === 'mopedkauf') { if (gut = gekauft = zahlen(MOPEDS[w].preis)) { Stand.mopeds[w] = ohneTuning(); Stand.moped = w; } }
  else if (t === 'zubehoer' || t === 'anziehen') {
    if (t === 'zubehoer' && (gut = gekauft = zahlen(ZUBEHOER[w].preis))) Stand.besitz.push(w);
    const p = ZUBEHOER[w].platz;
    if (gut) Stand.an[p] = p === 'kopf' ? (Stand.an.kopf === w ? null : w) : !Stand.an[p];
  } else if (t === 'figur') Stand.figur[k] = +w;
  else gut = false;
  if (!gut) return ton({ von: 160, bis: 120 });
  erfolgePruefen().forEach(erfolgZeigen);
  ton(gekauft ? { von: 300, bis: 900, dauer: .2 } : { von: 480, bis: 620, dauer: .08 });
  sichern(); garageZeigen(); spiel.scene.getScene('Garage').aufbauen(gekauft);
};
$('stil').onclick = () => { reiter = 'start'; garageZeigen(); };
$('los').onclick = () => {
  if (reiter === 'start') { reiter = 'strecke'; ton({ von: 420, bis: 640, dauer: .1 }); return garageZeigen(); }
  document.activeElement?.blur(); spiel.scene.getScene('Garage').los(); };
