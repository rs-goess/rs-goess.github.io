// Erfolge, Belohnungen und das Album. Gespeichert wird nur auf diesem Gerät.
const $ = id => document.getElementById(id), KEY = 'spiel-rise-of-the-dragon-erfolge';
export const ERFOLGE = [
  ['satt', 'Satt!', 'Füttere deinen Drachen.'],
  ['ringe', 'Ringmeister', 'Flieg durch alle sieben Ringe, ohne einen zu verfehlen.'],
  ['fackeln', 'Brandmeister', 'Zünde alle Fackeln an und hol dafür nur einmal Feuer.'],
  ['sieg', 'Unterwelt zu', 'Besieg den Menschen aus der Unterwelt.'],
  ['kratzer', 'Kein Kratzer', 'Besieg ihn, ohne einmal getroffen zu werden.'],
  ['blitz', 'Blitzdrache', 'Schaff das ganze Abenteuer in unter zehn Minuten.'],
  ['abwehr', 'Return to Sender', 'Schieß in einem Kampf acht rote Kugeln ab.'],
  ['unten', 'Unten durch', 'Flieg unter allen vier Inseln hindurch.'],
  ['vorn', 'Vogel frei', 'Gewinn den Wettflug gegen die Sturmvögel.'],
  ['eis', 'Eisbrecher', 'Tau die Riesenmöhre aus dem Eis.'],
  ['licht', 'Licht an', 'Bring alle Kristalle in der Höhle zum Leuchten.'],
  ['stern10', 'Sternengucker', 'Finde im freien Flug zehn Sterne.'],
  ['stern20', 'Sternenfänger', 'Finde alle zwanzig Sterne.'],
  ['mit', 'Einer von uns', 'Bleib fünf Sekunden lang mitten im Vogelschwarm.'],
  ['meister', 'Meisterschüler', 'Schaff alle sechs Meisterprüfungen.'],
  ['goldig', 'Alles Gold', 'Hol in allen sechs Meisterprüfungen Gold.'],
  // geheim: im Album steht nur der Hinweis
  ['dreh', 'Drehwurm', 'Fünf Runden im Kreis geflogen. Ist dir schlecht?', 'Manchen wird dabei schwindlig.'],
  ['husten', 'Reizhusten', 'Zwanzigmal gefaucht, und es kam nur Rauch.', 'Da kommt doch nichts raus. Oder doch? Oder doch?'],
  ['faul', 'Faultier mit Flügeln', 'Vierzig Sekunden lang gar nichts getan.', 'Dafür musst du wirklich nichts tun.'],
  ['weht', 'Vom Winde verweht', 'Dreimal am Ende der Welt umgedreht worden.', 'Irgendwo muss die Welt doch aufhören.'],
  ['tief', 'Wolkenbad', 'Acht Sekunden lang mit dem Bauch in den Wolken.', 'Wie tief geht es da eigentlich runter?'],
  ['kitzel', 'Das kitzelt', 'Zehn Feuerbälle auf ein Schild, das Feuer abhält.', 'Wer nicht hören will, schießt weiter.'],
  ['vogel', 'Vogelschreck', 'Mitten durch den Vogelschwarm geflogen.', 'Die anderen da oben haben Vorfahrt.'],
  ['flummi', 'Flummi', 'Sechsmal in dreißig Sekunden gelandet.', 'Rauf, runter, rauf, runter, rauf, runter.'],
  ['nass', 'Gewaschen und geföhnt', 'Mitten durch den Wasserfall geflogen.', 'Wann hat der Drache eigentlich zuletzt gebadet?'],
  ['dunkel', 'Wer hat das Licht ausgemacht?', 'Fünfzehn Sekunden im Dunkeln gesessen, ohne Feuer zu machen.', 'Ganz schön finster da unten. Und wenn man einfach wartet?']
];
// [ab wie vielen Erfolgen, Art, Schlüssel, Name, Farbe für das Muster]
export const PREISE = [
  [2, 'hut', 'party', 'Partyhut'], [4, 'farbe', 'pflaume', 'Pflaumendrache', '#74507F'], [6, 'hut', 'zylinder', 'Zylinder'], [8, 'farbe', 'blau', 'Regendrache', '#3A6EA5'],
  [11, 'hut', 'moehre', 'Möhre auf dem Kopf'], [14, 'farbe', 'zebra', 'Zebradrache', '#F6F3E6'], [16, 'farbe', 'gold', 'Golddrache', '#E0A526'], [16, 'hut', 'krone', 'Krone'],
  [20, 'farbe', 'nacht', 'Nachtdrache', '#2B2F55'], [23, 'farbe', 'eis', 'Eisdrache', '#9FD3E3'], [26, 'farbe', 'lava', 'Lavadrache', '#C8442B']
];
let S = { hat: [], hut: '', farbe: '' }, anziehen = () => {}, schliessen = () => {};
try { const g = JSON.parse(localStorage.getItem(KEY)); if (g) S = { hat: (g.hat ?? []).filter(i => ERFOLGE.some(e => e[0] === i)), hut: g.hut ?? '', farbe: g.farbe ?? '' }; } catch { /* ohne Speichern weiter */ }
const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ohne Speichern weiter */ } };
const frei = p => S.hat.length >= p[0];
for (const a of ['hut', 'farbe']) if (S[a] && !PREISE.some(p => p[1] === a && p[2] === S[a] && frei(p))) S[a] = '';

export function erfolgeStart(f) { anziehen = f; f(S.hut, S.farbe); $('albumzu').onclick = () => { $('album').hidden = true; schliessen(); }; addEventListener('keydown', e => { if (e.code === 'Escape' && offen()) { e.stopImmediatePropagation(); $('albumzu').click(); } }, true); }
export const offen = () => !$('album').hidden, stand = () => `${S.hat.length} von ${ERFOLGE.length}`;

const schlange = []; let laeuft = false;
export function erfolg(id) {
  if (S.hat.includes(id)) return; const e = ERFOLGE.find(e => e[0] === id); S.hat.push(id);
  const neu = PREISE.filter(p => p[0] === S.hat.length); for (const p of neu) S[p[1]] = p[2]; sichern(); if (neu.length) anziehen(S.hut, S.farbe);
  schlange.push([e, neu]); if (!laeuft) zeigen();
}
function zeigen() {
  const n = schlange.shift(); laeuft = !!n; if (!n) return; const [e, neu] = n, z = $('erfolg');
  z.children[1].replaceChildren(el('b', (e[3] ? 'Geheim: ' : 'Erfolg: ') + e[1]), el('span', e[2]), ...neu.map(p => el('em', `Belohnung: ${p[3]}`)));
  [0, 7, 12].forEach((h, i) => setTimeout(() => ton({ von: 523 * 2 ** (h / 12), dauer: .35, laut: .13 }), i * 90));
  z.hidden = false; z.animate([{ transform: 'translateX(-115%)' }, { transform: 'none', offset: .07 }, { transform: 'none', offset: .94 }, { transform: 'translateX(-115%)' }], { duration: neu.length ? 5600 : 4400, easing: 'ease-out' }).onfinish = () => { z.hidden = true; zeigen(); };
}
const el = (t, text, k) => Object.assign(document.createElement(t), { textContent: text, className: k ?? '' });

export function album(zu) {
  if (zu) schliessen = zu; $('album').hidden = false; $('albumtitel').textContent = `Erfolge: ${stand()}`;
  $('liste').replaceChildren(...ERFOLGE.map(([id, name, was, tipp]) => { const hat = S.hat.includes(id), li = el('li', '', hat ? 'hat' : ''), d = el('div', ''); d.append(el('b', hat || !tipp ? name : 'Geheim'), el('span', hat || !tipp ? was : tipp)); li.append(el('i', ''), d); return li; }));
  $('schrank').replaceChildren(...[['hut', 'Hut'], ['farbe', 'Farbe']].map(([a, titel]) => {
    const r = el('div', '', 'reihe'); r.append(el('b', titel));
    for (const p of [[0, a, '', a === 'hut' ? 'ohne' : 'Petrol', '#1F7A78'], ...PREISE.filter(p => p[1] === a)]) {
      const b = el('button', frei(p) ? p[3] : `ab ${p[0]} Erfolgen`); b.disabled = !frei(p); b.setAttribute('aria-pressed', S[a] === p[2]); if (a === 'farbe' && frei(p)) { const f = el('i', ''); f.style.background = p[4]; b.prepend(f); }
      b.onclick = () => { S[a] = p[2]; sichern(); anziehen(S.hut, S.farbe); ton({ von: 440, bis: 660, dauer: .12 }); const o = $('album').scrollTop; album(); $('album').scrollTop = o; }; r.append(b);
    } return r;
  }));
}
