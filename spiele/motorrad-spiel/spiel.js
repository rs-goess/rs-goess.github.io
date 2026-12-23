import { RAEDER, RAMPE, WELTEN, WETTER, OPTIK } from './modelle.js?v=4c1a82dd';
import * as B from './buehne.js?v=4c1a82dd';
import { STILE } from './stil.js?v=4c1a82dd';

// ---------- Stellschrauben ----------
const WERTE = {
  grundtempo: 65, mehrJe400m: 8,          // km/h
  gas: 7, rollen: 3, bremse: 15,           // m/s²
  querTempo: 7.5,                          // m/s beim Lenken
  tankDauer: 60, kanister: 35, kanisterAlle: 18, // Sekunden, Prozent, Sekunden
  gegenverkehrAb: 1000, sicht: 200,        // m
  absprung: 5, schwerkraft: 9.81,
  level: 700, geldJeLevel: .25,            // m je Level, mehr Geld je Level
  sprungJeMeter: .25, sprungHindernis: 4, sauber: 1.5, serieMax: 4, karte: 2,
  knappAbstand: .8, knappGeld: 3, knappMax: 5, knappZeit: 8,   // m, Geld, höchster Faktor, Sekunden bis die Serie verfällt
  extraErste: 350, extraAlle: 550, magnet: 10, doppelt: 12, spurkarte: 1,   // m, m, Sekunden, Sekunden, Geld je Karte auf der Straße
  bahnErste: 1550, bahnAlle: 1100, bahnGeld: 10, bahnHusch: 25
};
// Aufträge: drei Schwierigkeiten, Prämie dazu passend. hoechst: es zählt der beste Wert statt der Summe
const AUFTRAEGE = {
  sauber: { werte: [2, 4, 7], text: n => `${n} saubere Landungen` },
  weit: { werte: [20, 35, 55], text: n => `Ein Sprung über ${n} m` },
  serie: { werte: [2, 3, 4], text: n => `${n} Rampen in Folge` },
  karten: { werte: [4, 9, 15], text: n => `${n} Geldkarten im Flug` },
  knapp: { werte: [3, 7, 12], text: n => `${n}-mal knapp vorbei` },
  autos: { werte: [5, 12, 22], text: n => `An ${n} Autos vorbei` },
  kanister: { werte: [2, 4, 6], text: n => `${n} Kanister sammeln` },
  strecke: { werte: [800, 1600, 2800], text: n => `${n} m weit fahren` },
  glatt: { werte: [200, 450, 800], text: n => `${n} m bei Nässe oder Glätte` },
  bahn: { werte: [1, 2, 3], text: n => n > 1 ? `${n} Bahnübergänge schaffen` : 'Einen Bahnübergang schaffen' },
  extra: { werte: [2, 4, 7], text: n => `${n} Extras im goldenen Ring` },
  ueber: { werte: [2, 5, 9], text: n => `${n} Hindernisse überspringen` },
  spur: { werte: [8, 20, 40], text: n => `${n} Geldkarten auf der Straße` }
};
const PRAEMIE = [40, 100, 220];
// Erfolge gibt es einmal. geheim: erst sichtbar, wenn man ihn hat
const ERFOLGE = [
  { id: 'abheber', name: 'Abheber', text: 'Zum ersten Mal über eine Rampe springen', geld: 20 },
  { id: 'gerade', name: 'Gerade noch', text: 'Unter der fallenden Schranke durchziehen', geld: 60 },
  { id: 'kette', name: 'Viererkette', text: 'Vier Rampen in Folge erwischen', geld: 80 },
  { id: 'haar', name: 'Haarscharf', text: 'Den Knapp-vorbei-Bonus auf ×5 bringen', geld: 100 },
  { id: 'wetter', name: 'Wetterfest', text: '1000 m bei Nässe oder Glätte in einer Fahrt', geld: 100 },
  { id: 'fahrplan', name: 'Fahrplanmäßig', text: 'Drei Bahnübergänge in einer Fahrt', geld: 120 },
  { id: 'flieger', name: 'Weitflieger', text: 'Ein Sprung über 60 m', geld: 120 },
  { id: 'vollgas', name: 'Tacho am Anschlag', text: '239 km/h erreichen', geld: 150 },
  { id: 'lang', name: 'Sitzfleisch', text: '5000 m in einer Fahrt', geld: 200 },
  { id: 'reise', name: 'Weltreise', text: 'Auf vier Strecken 1000 m schaffen', geld: 200 },
  { id: 'reisebuero', name: 'Reisebüro', text: 'Auf allen acht Strecken 1000 m schaffen', geld: 500 },
  { id: 'mond', name: 'Großer Sprung', text: 'Auf dem Mond über 120 m weit springen', geld: 250 },
  { id: 'sammelwut', name: 'Sammelwut', text: 'Sechs Extras in einer Fahrt', geld: 120 },
  { id: 'schrauber', name: 'Schrauber', text: 'Ein Motorrad komplett tunen', geld: 200 },
  { id: 'sammler', name: 'Volle Garage', text: 'Vier Motorräder besitzen', geld: 300 },
  { id: 'fuhrpark', name: 'Fuhrpark', text: 'Alle sechs Motorräder besitzen', geld: 600 },
  { id: 'gold', name: 'Goldtag', text: 'Gold auf der Tagesstrecke holen', geld: 250 },
  { id: 'paradies', name: 'Paradiesvogel', text: 'In allen acht Fächern unter „Optik“ etwas anderes als ab Werk', geld: 150 },
  { id: 'frueh', geheim: true, name: 'Das ging schnell', text: 'Unfall auf den ersten 150 Metern', geld: 15 },
  { id: 'schranke', geheim: true, name: 'Welche Schranke?', text: 'In den Bahnübergang gekracht', geld: 25 },
  { id: 'holz', geheim: true, name: 'Kleinholz', text: 'Zehn Kisten mit dem Gesicht geöffnet', geld: 60 },
  { id: 'hupe', geheim: true, name: 'Finger weg vom Modell', text: 'Zehnmal auf das Ausstellungsstück getippt', geld: 30 },
  { id: 'winken', geheim: true, name: 'Lokführer gegrüßt', text: 'Brav gewartet, bis der ganze Zug durch war', geld: 40 },
  { id: 'sonntag', geheim: true, name: 'Sonntagsfahrer', text: '1200 m weit, ohne einmal Gas zu geben', geld: 80 },
  { id: 'reserve', geheim: true, name: 'Nur noch Dämpfe', text: 'Kanister erwischt bei höchstens 3 % Diesel', geld: 100 },
  { id: 'geist', geheim: true, name: 'Falsche Seite', text: '400 m am Stück im Gegenverkehr überlebt', geld: 120 },
  { id: 'dickkopf', geheim: true, name: 'Dickkopf', text: 'Drei Hindernisse in einer Fahrt mit dem Goldhelm weggerammt', geld: 120 },
  { id: 'vanille', geheim: true, name: 'Einmal Vanille, bitte', text: 'In den Eiswagen gefahren', geld: 50 },
  { id: 'teddy', geheim: true, name: 'Teddy war stärker', text: 'Von einem Kuscheltier gestoppt worden', geld: 50 },
  { id: 'ufo', geheim: true, name: 'Unheimliche Begegnung', text: 'Mit einem Ufo zusammengestoßen', geld: 60 },
  { id: 'luft', geheim: true, name: 'Leer, aber hoch', text: 'Mitten im Sprung ging der Diesel aus', geld: 150 }
];
const SCHMUCK = [{ ab: 5, name: 'Gummiente am Lenker' }, { ab: 10, name: 'Goldlack', lack: 1 }, { ab: 18, name: 'Karopapier-Lack', lack: 2 }, { ab: 25, name: 'Regenbogen-Lack', lack: 3 }];
// Tuning: je Motorrad drei Stufen. Preis = Grundpreis des Motorrads × Stufe
const TUNING = [
  { id: 'motor', name: 'Beschleunigung' }, { id: 'bremse', name: 'Bremsen' }, { id: 'reifen', name: 'Bodenhaftung' },
  { id: 'tank', name: 'Größerer Tank' }, { id: 'feder', name: 'Sprungkraft' }
];
const TUNINGPREIS = [40, 90, 170, 320, 240, 520], STUFENPREIS = [1, 2, 3.5];
const teil = (id, i) => i === undefined && istTag ? 0 : stand.tuning[i ?? stand.wahl]?.[id] ?? 0;
const fahrrad = () => istTag ? LEIHRAD : stand.wahl;
// Tagesstrecke: jeden Tag eine andere, für alle Spieler gleich, immer mit demselben Leihmotorrad ohne Tuning
const LEIHRAD = 2, TAGFAKTOR = 1.3;
const MEDAILLEN = [{ name: 'Bronze', ab: 800, geld: 60 }, { name: 'Silber', ab: 1800, geld: 150 }, { name: 'Gold', ab: 3200, geld: 400 }];
let istTag = false, tagNr = 0;
const SPUR = [-3.2, 0, 3.2], RAND = 4.4;
const $ = id => document.getElementById(id);
const klemme = (w, a, b) => Math.min(b, Math.max(a, w));
let wuerfel = Math.random;   // auf der Tagesstrecke eine feste Zahlenfolge
const zufall = liste => liste[Math.floor(wuerfel() * liste.length)];
const folge = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- Spielstand auf diesem Gerät ----------
const stand = { geld: 0, besitz: [0], wahl: 0, best: [], welt: 0, tag: { nr: 0, best: 0, medaille: 0 }, bahnKennt: false, tuning: {}, auftraege: [], erledigt: 0, erfolge: [], kisten: 0, stil: 'modell', lack: 0, sicht: 0, optik: {}, optikHat: [], ente: true, daumen: matchMedia('(pointer: coarse)').matches };
try { Object.assign(stand, JSON.parse(localStorage.getItem('motorrad-spiel'))); } catch { /* neu anfangen */ }
if (!Array.isArray(stand.best)) stand.best = [Number(stand.best) || 0];   // Spielstand der ersten Fassung
stand.best = WELTEN.map((_, i) => stand.best[i] || 0);   // neue Strecken kommen hinten dazu
const ACHTAB = 20811;   // ab dem 24.12.2026 kommen auch die vier neuen Strecken als Tagesstrecke dran
const tagWelt = () => tagNr % (tagNr < ACHTAB ? 4 : WELTEN.length), welt = () => istTag ? tagWelt() : stand.welt, fall = () => WERTE.schwerkraft * (WELTEN[welt()].fall ?? 1), faktor = () => istTag ? TAGFAKTOR : WELTEN[stand.welt].faktor;
function tagPruefen() {
  const d = new Date(); tagNr = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  if (stand.tag.nr !== tagNr) stand.tag = { nr: tagNr, best: 0, medaille: 0 };
}
tagPruefen();
const best = () => istTag ? stand.tag.best : stand.best[stand.welt], weltOffen = i => i === 0 || stand.best[WELTEN[i].nach] >= WELTEN[i].ab;
const sichern = () => { try { localStorage.setItem('motorrad-spiel', JSON.stringify(stand)); } catch { /* ohne Speichern */ } };
addEventListener('pagehide', sichern); document.addEventListener('visibilitychange', () => document.hidden && sichern());   // am Handy kommt oft nur das zweite
Spielstand.einrichten({ spiel: 'motorrad-spiel', titel: 'Motorrad-Spiel', schluessel: ['motorrad-spiel'],
  lohnt: d => { const s = JSON.parse(d['motorrad-spiel']); return s.geld > 0 || s.besitz.length > 1 || [].concat(s.best).some(w => w > 0); },
  kurz: d => { const s = JSON.parse(d['motorrad-spiel']); return `${s.geld} Geld, ${s.besitz.length} ${s.besitz.length === 1 ? 'Motorrad' : 'Motorräder'}`; }, vorher: () => sichern(),
  farben: () => { const w = getComputedStyle(document.documentElement), v = n => w.getPropertyValue('--' + n).trim(); return { flaeche: v('papier'), text: v('dunkel'), knopf: v('feld'), haupt: v('gruen'), hauptText: '#ffffff', rand: v('dunkel'), schrift: 'Schild, Arial, sans-serif' }; } });

// ---------- Aussehen ----------
// stand.optik: { 0…3: { lack, muster, … }, ich: { helm, … } } mit den Kennungen aus OPTIK, stand.optikHat: gekauft als „fach:kennung“
let probe = null, optikFach = null;   // probe: angeschaut, noch nicht gekauft
const fachOrt = (o, i) => o.ich ? 'ich' : i;
const gewaehlt = (o, i) => probe && probe.o === o ? probe.w : o.werte.find(w => w.id === stand.optik[fachOrt(o, i)]?.[o.id]) ?? o.werte[0];
const optikHat = (o, w) => !w.preis || stand.optikHat.includes(`${o.id}:${w.id}`);
function optikNehmen(o, w, i) {
  (stand.optik[fachOrt(o, i)] ??= {})[o.id] = w.id; probe = null;
  if (o.id === 'lack' || (o.id === 'muster' && w.id)) { stand.lack = 0; schmuecken(); }   // der Lack aus den Erfolgen läge sonst darüber
  if (OPTIK.every(f => gewaehlt(f, i).id)) erfolg('paradies');
  sichern(); listeMalen();
}
B.schmuck.optik = i => Object.fromEntries(OPTIK.map(o => [o.id, gewaehlt(o, i)]));

// Erledigte Aufträge durch neue ersetzen. Nach je vier erledigten werden sie schwerer.
function auftraegeFuellen() {
  stand.auftraege = stand.auftraege.filter(a => AUFTRAEGE[a.id] && !a.fertig);
  while (stand.auftraege.length < 3) {
    const schon = stand.auftraege.map(a => a.id).concat(stand.zuletzt ?? []), stufe = Math.min(2, Math.floor(stand.erledigt / 4));
    stand.auftraege.push({ id: zufall(Object.keys(AUFTRAEGE).filter(k => !schon.includes(k))), stufe });
  }
}
const auftragZiel = a => AUFTRAEGE[a.id].werte[a.stufe];
auftraegeFuellen();

// ---------- Dinge auf der Straße ----------
// fahrt: Anteil am eigenen Tempo. Positiv kommt entgegen, negativ fährt voraus. Autos treffen immer genau
// an ihrer Stelle s auf den Spieler, deshalb bleibt die geplante Lücke frei.
function setzen(art, x, s, fahrt = 0, mehr = {}) {
  const w = WELTEN[welt()], auswahl = { auto: w.autos, kiste: w.fest, ast: w.quer }[art];
  if (auswahl) art = zufall(auswahl);   // jede Strecke hat ihre eigenen
  const g = B.dingBauen(art, fahrt < 0);
  Z.dinge.push({ art, x, s, fahrt, g, ...B.MASSE[art], ...mehr });
}
const ort = d => d.s + d.fahrt * (d.s - Z.s - 1);

const levelBei = s => 1 + Math.floor(s / WERTE.level);
function wetterBei(s) {
  const w = WELTEN[welt()].wetter, i = levelBei(s) - 1;
  return w[i < w.length ? i : w.length - 3 + (i - w.length) % 3];
}
function reiheSetzen(s) {
  if (s > Z.bahnBei - 55 && s < Z.bahnBei + 35) { Z.naechste = Z.bahnBei + 35; return; }
  const amGleis = Math.abs(s - Z.bahnBei) < 130;   // hier weder Autos noch Rampen
  const wetter = WETTER[wetterBei(s)];
  // steigt bis Level 6 (in schweren Welten früher), danach langsam weiter
  const schwer = Math.min(1.35, (s + WELTEN[welt()].hart * 350) / 3500), tempo = istTag ? grund(s) / 3.6 * 1.2 : Math.max(Z.v, grund(s) / 3.6);
  const gegen = s > WERTE.gegenverkehrAb, fest = gegen ? [1, 2] : [0, 1, 2];
  let weiter = Math.max(26, tempo * (2.1 - .75 * schwer) * (1 + (1 - wetter.haft) * .25));
  const flug = 1 / (WELTEN[welt()].fall ?? 1);   // auf dem Mond fliegt man länger
  const vorGleis = 130 * flug + (RAEDER[fahrrad()].top / 3.6) ** 2 / WERTE.bremse * .7;   // nach der Landung muss der Bremsweg noch reichen
  let frei;
  if (s > 120 && !(s < Z.bahnBei && Z.bahnBei - s < vorGleis) && wuerfel() < .24) {
    const spur = zufall(fest), dahinter = RAMPE.lang + Math.max(8, tempo * .45);
    setzen('rampe', SPUR[spur], s, 0, { nr: ++Z.rampen });
    // Geldkarten entlang der Flugbahn
    for (const a of flug > 1 ? [.25, .5, .75, 1, 1.25] : [.25, .5, .75]) { const t = a * (flug > 1 ? 1.35 : 1); setzen('karte', SPUR[spur], s + RAMPE.lang + tempo * t, 0, { hoehe: RAMPE.hoch + 1.1 + WERTE.absprung * t - fall() / 2 * t * t }); }
    setzen('kiste', SPUR[spur], s + dahinter);
    frei = zufall([0, 1, 2].filter(i => i !== spur));
    const dritte = 3 - spur - frei;
    if (fest.includes(dritte) && wuerfel() < .3 + schwer * .4) { setzen('kiste', SPUR[dritte], s + dahinter); Z.belegt[dritte] = s + dahinter; }
    Z.belegt[spur] = s + dahinter;
    // Landefläche frei halten, auch wenn bis dahin noch beschleunigt wird
    const schnell = istTag ? RAEDER[LEIHRAD].top / 3.6 : Math.max(tempo, Math.min(RAEDER[fahrrad()].top / 3.6, Math.sqrt(Z.v ** 2 + 2 * WERTE.gas * (1 + .22 * teil('motor')) * (s - Z.s))));
    weiter = Math.max(dahinter + tempo, RAMPE.lang + schnell * 1.45 * flug) + weiter * .8;
  } else {
    frei = zufall([0, 1, 2].filter(i => Math.abs(i - Z.frei) < 2));
    let zu = [0, 1, 2].filter(i => i !== frei);
    if (wuerfel() > .25 + schwer * .5) zu = [zufall(zu)];
    if (zu.length === 2 && zu[1] - zu[0] === 1 && zu.every(i => fest.includes(i)) && wuerfel() < .6) {
      setzen('ast', (SPUR[zu[0]] + SPUR[zu[1]]) / 2, s);
      for (const i of zu) Z.belegt[i] = s;
    } else for (const i of zu) {
      if (!fest.includes(i)) { if (!amGleis) setzen('auto', SPUR[i], s, .5); } else if (!amGleis && s - Z.belegt[i] > 70 && wuerfel() < .5) setzen('auto', SPUR[i], s, -.3);
      else { setzen('kiste', SPUR[i], s); Z.belegt[i] = s; }
    }
  }
  Z.frei = frei;
  if (s - Z.kanisterBei > tempo * WERTE.kanisterAlle) {
    setzen('kanister', SPUR[frei], s + weiter * .5);
    Z.kanisterBei = s;
  } else if (s > Z.extraBei) {
    setzen(zufall(['helm', 'magnet', 'doppelt']), SPUR[frei], s + weiter * .5);
    Z.extraBei = s + WERTE.extraAlle * (.8 + wuerfel() * .4);
  } else if (s > 150 && wuerfel() < .35) for (let i = 0; i < 4; i++) setzen('karte', SPUR[frei], s + weiter * .5 + (i - 1.5) * 4, 0, { hoehe: .9, amBoden: true });
  // Rutschige Stelle zwischen zwei Reihen
  if (wetter.fleck && !amGleis && wuerfel() < .3 + schwer * .25) setzen(wetter.fleck, zufall(SPUR), s + weiter * .6, 0, { flach: true });
  Z.naechste = s + weiter;
}

// ---------- Ablauf ----------
// art: menue | fahrt | ausblick (nach Unfall oder leerem Tank) | pause
const Z = { art: 'menue', s: 0, x: 0, y: 0, v: 0, vy: 0, vx: 0, tank: 100, verdient: 0, dinge: [] };
const grund = s => Math.min(WERTE.grundtempo + WERTE.mehrJe400m * s / 400, RAEDER[fahrrad()].top * .9);

function leeren() { for (const d of Z.dinge) B.dingWeg(d.g); Z.dinge = []; }
function start() {
  leeren(); tagPruefen(); wuerfel = Math.random; auftraegeFuellen();
  const bahnFolge = istTag ? folge(tagNr * 31 + 7) : Math.random;
  if (istTag) wuerfel = folge(tagNr);
  Object.assign(Z, { art: 'fahrt', s: 0, x: 0, y: 0, v: WERTE.grundtempo / 3.6, vy: 0, vx: 0, luft: false, aufRampe: false, tank: 100, verdient: 0, zeit: 0, stoss: 0, rampen: 0, serie: 0, letzteRampe: 0, spruenge: 0, wetter: wetterBei(0), haft: 1, rutscht: false, boe: 0, uhr: 0, rufe: [], knapp: 0, knappUhr: 0, bahn: null, bahnBei: WERTE.bahnErste, zaehl: {}, geschafft: 0, gasGegeben: false, links: 0, steht: 0, sturz: false, hinweis: 0, ruf: '', einnahme: {}, weitester: 0, besterKnapp: 0, medaille: istTag ? stand.tag.medaille : 0, bahnFolge, schildGesagt: false, naechste: 80, frei: 1, belegt: [-99, -99, -99], kanisterBei: 0, extraBei: WERTE.extraErste, helm: false, magnet: 0, doppelt: 0 });
  sichern(); auftraegeZeigen();
  $('menue').hidden = true; document.body.classList.add('faehrt'); B.torMalen(best());
  document.activeElement?.blur();
  motorAn();
}

function schritt(dt) {
  if (Z.art === 'ausblick') { Z.zeit += dt; if (Z.zeit > (B.ruhig ? 1 : Z.sturz ? 2.5 : 1.8)) ende(); return; }
  if (Z.art !== 'fahrt') return;
  Z.hinweis -= dt * (Z.rufe.length ? 1.5 : 1);
  if (Z.hinweis <= 0 && Z.rufe.length) { Z.ruf = Z.rufe.shift(); Z.hinweis = Z.ruf.startsWith('Bahn') ? 2.8 : 1.9; }
  const rad = RAEDER[fahrrad()], e = eingabe3d(), g = grund(Z.s) / 3.6, leer = Z.tank <= 0;
  const gas = e.y > .35 && !leer, bremst = e.y < -.35;
  Z.uhr += dt; Z.bremst = bremst; Z.gibtGas = gas;
  // Haftung: Wetter, rutschige Stellen, Reifen
  const wt = WETTER[Z.wetter], nass = Z.dinge.find(d => d.flach && !Z.luft && Math.abs(d.s - Z.s - 1) < d.lang && Math.abs(d.x - Z.x) < d.halb + .15);
  if (nass && !Z.rutscht) { ton({ form: 'rauschen', dauer: .3, laut: .12 }); B.streuen(14, Z.x, .1, -1.6, [0xdfe9ec, 0xb9ccd4], 4); }
  Z.rutscht = !!nass;
  let haft = wt.haft * (nass ? .45 : 1);
  haft += (1 - haft) * .2 * teil('reifen');
  Z.haft += (haft - Z.haft) * Math.min(1, dt * (nass ? 12 : 3));
  const griff = Math.sqrt(Z.haft);
  const amGleis = Z.bahn?.t >= 0 && Z.bahn.t < Z.bahn.ab + 6.2;   // nur hier darf man ganz anhalten
  if (bremst) Z.knapp = 0;
  // Tempo: rollt immer auf das Grundtempo zu, Gas und Bremse ziehen davon weg
  if (amGleis && Z.v < 1 && Z.bahn.zu > .3 && Z.bahn.t > Z.bahn.ab) Z.v = 0;   // warten, bis die Schranke aufgeht
  else if (leer) Z.v = Math.max(0, Z.v - (bremst ? WERTE.bremse : 4) * dt);
  else if (!Z.luft) {
    if (gas) Z.v = Math.min(rad.top / 3.6, Z.v + WERTE.gas * (1 + .22 * teil('motor')) * griff * (1.15 - Z.v * 3.6 / rad.top) * dt + .2 * dt);
    else if (bremst) Z.v = Math.max(amGleis ? 0 : Math.min(Z.v, g / 2), Z.v - WERTE.bremse * (1 + .2 * teil('bremse')) * griff * dt);
    else Z.v = Z.v > g ? Math.max(g, Z.v - WERTE.rollen * dt) : Math.min(g, Z.v + WERTE.rollen * dt);
  }
  Z.tank = Math.max(0, Z.tank - 100 / (WERTE.tankDauer * (1 + .15 * teil('tank'))) * (Z.v < 2 ? 0 : gas ? 1.3 : .8) * dt);
  Z.vx += (e.x * WERTE.querTempo * Math.min(1, Z.v / 8) - Z.vx) * Math.min(1, dt * (Z.luft ? 2 : 9 * Z.haft * (1 + .08 * teil('reifen'))));
  Z.boe = Math.sin(Z.uhr * .9) * .7 + Math.sin(Z.uhr * 2.3 + 1) * .3;
  Z.x = klemme(Z.x + (Z.vx + wt.wind * Z.boe * (1 - .2 * teil('reifen'))) * dt, -RAND, RAND);
  if (Math.abs(Z.x) >= RAND) Z.vx = 0;
  const weg = Z.v * dt, vorher = Z.s;
  Z.s += weg;
  const level = levelBei(Z.s), rate = (1 + WERTE.geldJeLevel * (level - 1)) * faktor() * (Z.doppelt > 0 ? 2 : 1);
  Z.doppelt = Math.max(0, Z.doppelt - dt); Z.magnet = Math.max(0, Z.magnet - dt);
  if (level > levelBei(vorher)) {
    Z.wetter = wetterBei(Z.s);
    rufen(`Level ${level}\n${WETTER[Z.wetter].name}`); ton({ von: 520, bis: 780, dauer: .18 });
  }
  if (best() > 100 && vorher <= best() && Z.s > best()) { rufen('Neuer Highscore!'); [523, 659, 784].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .22 }), i * 110)); }
  Z.verdient += weg / 10 * rate;
  const naechste = istTag && MEDAILLEN[Z.medaille];
  if (naechste && Z.s >= naechste.ab) {
    verdienen('tag', naechste.geld); rufen(`${naechste.name}!\n+${naechste.geld} Geld`);
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .2 }), i * 100));
    if (++Z.medaille === MEDAILLEN.length) erfolg('gold');
  }
  erfolgePruefen(dt, e);
  zaehlen('strecke', weg); if (WETTER[Z.wetter].haft < .7) zaehlen('glatt', weg);
  bahnSchritt(dt, vorher, rate);
  if (Z.art !== 'fahrt') return;
  if (Z.knapp && (Z.knappUhr -= dt) <= 0) Z.knapp = 0;
  while (Z.naechste < Z.s + WERTE.sicht) reiheSetzen(Z.naechste);

  // Höhe: Rampe hinauf, dann freier Flug
  let boden = 0;
  for (const d of Z.dinge) {
    if (d.gezaehlt || d.flach || d.s > Z.s) continue;
    if (d.art === 'rampe' ? d.s + RAMPE.lang < Z.s : ort(d) < Z.s) {
      d.gezaehlt = true;
      if (d.art === 'rampe' && !Z.luft && !Z.aufRampe) Z.serie = 0;   // Rampe ausgelassen
      if (Z.luft && d.hoch < 5 && WAND.has(d.typ) && Math.abs(d.x - Z.x) < d.halb + .4) Z.ueber++;
      if (d.typ === 'auto') zaehlen('autos');
      if (!Z.luft && WAND.has(d.typ) && Math.abs(d.x - Z.x) - d.halb - .25 < WERTE.knappAbstand) {
        Z.knapp = Math.min(WERTE.knappMax, Z.knapp + 1); Z.knappUhr = WERTE.knappZeit;
        const g = Math.round(WERTE.knappGeld * Z.knapp * rate);
        verdienen('knapp', g); zaehlen('knapp'); Z.besterKnapp = Math.max(Z.besterKnapp, Z.knapp);
        $('knapp').textContent = `Knapp vorbei ×${Z.knapp}: +${g}`;
        $('knapp').classList.remove('hopp'); void $('knapp').offsetWidth; $('knapp').classList.add('hopp');
        ton({ von: 500 + Z.knapp * 110, bis: 900 + Z.knapp * 110, dauer: .1, laut: .1 });
      }
    }
  }
  for (const d of Z.dinge) if (d.art === 'rampe' && Math.abs(d.x - Z.x) < RAMPE.halb + .2) {
    const p = (Z.s + 1 - d.s) / RAMPE.lang;
    if (p > 0 && p <= 1) boden = p * RAMPE.hoch;
  }
  if (Z.luft) {
    Z.vy -= fall() * dt; Z.y += Z.vy * dt;
    if (Z.y <= boden) { Z.y = boden; Z.luft = false; landen(rate); Z.stoss = klemme(-Z.vy / 6, 0, 1); ton({ von: 90, bis: 45, dauer: .2, form: 'sine', laut: .4 }); B.streuen(8, Z.x, .1, -1, [0xb9b2a4, 0x8d9f5c], 3); }
  } else if (boden) { Z.y = boden; Z.aufRampe = boden > RAMPE.hoch * .4; }
  else if (Z.aufRampe) { Z.aufRampe = false; Z.luft = true; Z.vy = WERTE.absprung + .35 * teil('feder'); Z.ab = Z.s; Z.ueber = 0; }
  else Z.y = 0;

  // Magnet: zieht Karten, Kanister und Extras von vorn heran
  if (Z.magnet > 0) for (const d of Z.dinge) if ((d.art === 'karte' || d.art === 'kanister' || d.typ === 'extra') && d.s - Z.s < 26 && d.s > Z.s - 2) {
    const k = Math.min(1, dt * 7); d.x += (Z.x - d.x) * k; if (d.hoehe) d.hoehe += (Z.y + .9 - d.hoehe) * k;
  }
  // Berührungen
  for (const d of Z.dinge) {
    if (d.art === 'rampe' || d.weg || d.flach || Math.abs(ort(d) - Z.s - 1) > d.lang + .5 || Math.abs(d.x - Z.x) > d.halb + .25 || Z.y > d.hoch - .1 || (d.hoehe && Math.abs(d.hoehe - Z.y - .9) > 1.5)) continue;
    if (d.art === 'karte') {
      d.weg = true; const g = Math.max(1, Math.round((d.amBoden ? WERTE.spurkarte : WERTE.karte) * rate));
      verdienen(d.amBoden ? 'spur' : 'sprung', g); zaehlen(d.amBoden ? 'spur' : 'karten'); ton({ von: 700 + (Z.karten = (Z.karten || 0) % 3 + 1) * 140, dauer: .12 });
      B.streuen(6, d.x, d.hoehe, -4, [0xe3b23c, 0xf3eee2], 3);
      continue;
    }
    if (d.typ === 'extra') {
      d.weg = true; zaehlen('extra'); if (Z.zaehl.extra >= 6) erfolg('sammelwut');
      if (d.art === 'helm') Z.helm = true; else Z[d.art] = WERTE[d.art];
      rufen({ helm: 'Goldhelm\nhält einen Zusammenstoß aus', magnet: 'Magnet\nzieht Geld und Diesel an', doppelt: 'Doppeltes Geld' }[d.art]);
      [523, 784, 1047].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .14 }), i * 70));
      B.streuen(16, d.x, 1, -1.5, [0xe3b23c, 0xf3eee2], 5);
      continue;
    }
    if (d.art === 'kanister') {
      d.weg = true;
      if (Z.tank <= 3) erfolg('reserve');
      Z.tank = Math.min(100, Z.tank + WERTE.kanister); zaehlen('kanister');
      ton({ von: 420, bis: 840, dauer: .16 });
      B.streuen(12, d.x, 1, -1.5, [0xe3b23c, 0xf3eee2], 4);
      $('tank').classList.remove('hopp'); void $('tank').offsetWidth; $('tank').classList.add('hopp');
    } else {
      const farben = SPLITTER[d.art] ?? [0xc8372d, 0xb8bcb8, 0x9fb9bb];
      if (d.art === 'kiste' && ++stand.kisten >= 10) erfolg('holz');
      if (Z.helm) {   // Der Goldhelm räumt ein Hindernis aus dem Weg
        d.weg = true; Z.helm = false; Z.v *= .75; Z.knapp = 0; Z.stoss = 1; zaehlen('helm'); if (Z.zaehl.helm >= 3) erfolg('dickkopf');
        rufen('Rums!\nDer Goldhelm hat gehalten'); B.streuen(40, d.x, .7, -3, farben, 8);
        ton({ form: 'rauschen', dauer: .35, laut: .3 }); ton({ von: 240, bis: 90, dauer: .25, form: 'square', laut: .12 });
        continue;
      }
      if (Z.s < 150) erfolg('frueh');
      if (KRACH[d.art]) erfolg(KRACH[d.art]);
      unfall('Unfall', Z.x > d.x ? 1 : -1, -4, farben);
      return;
    }
  }
  Z.dinge = Z.dinge.filter(d => {
    const bleibt = !d.weg && ort(d) > Z.s - 60;
    if (!bleibt) B.dingWeg(d.g);
    return bleibt;
  });
  if (leer && Z.v < .3) { Z.art = 'ausblick'; Z.sturz = false; Z.grund = 'Diesel leer'; Z.zeit = 0; motorAus(); }
}
const WAND = new Set(['fest', 'quer', 'auto']);   // damit stößt man zusammen
const KRACH = { eis: 'vanille', teddy: 'teddy', ufo: 'ufo' };
const SPLITTER = { kiste: [0xddb878, 0xc79a5b, 0xc8372d], ast: [0x6b5138, 0xa58a3f], heu: [0xd8b65a, 0xc4a048], fels: [0xb88a5e, 0xa87a50], schneeball: [0xf7fafa, 0xdfe9ec], goetze: [0x8b8d7c, 0x5f8a3a], klotz: [0xc8372d, 0x3f7fb8, 0xe3b23c, 0x5fa05a], teddy: [0xa87443, 0xdcb98a, 0xfdfaf0], mondstein: [0x8f8f92, 0x7c7c80], eis: [0xf4b6c8, 0xfdf3d8, 0x8a5a3a], ufo: [0x9fe0c0, 0x8fa3ad, 0xffe08a], kanu: [0xa8683a, 0xddb878] };
const verdienen = (art, geld) => { Z.verdient += geld; Z.einnahme[art] = (Z.einnahme[art] ?? 0) + geld; };
const rufen = t => { Z.rufe.push(t); if (Z.rufe.length > 3) Z.rufe.shift(); };
function unfall(grund, seite, z, farben) {
  Object.assign(Z, { art: 'ausblick', sturz: true, grund, zeit: -.08, seite });
  B.streuen(46, Z.x, .7, z, farben, 9);
  motorAus();
  ton({ form: 'rauschen', dauer: .5, laut: .35 }); ton({ von: 190, bis: 50, dauer: .4, form: 'square', laut: .15 });
}

// ---------- Aufträge ----------
function zaehlen(id, wert = 1, hoechst = false) {
  Z.zaehl[id] = hoechst ? Math.max(Z.zaehl[id] ?? 0, wert) : (Z.zaehl[id] ?? 0) + wert;
  const a = stand.auftraege.find(a => a.id === id && !a.fertig);
  if (!a || Z.zaehl[id] < auftragZiel(a)) return;
  a.fertig = true; stand.erledigt++; stand.zuletzt = id; Z.geschafft++;
  verdienen('auftrag', PRAEMIE[a.stufe]);
  rufen(`Auftrag geschafft\n+${PRAEMIE[a.stufe]} Geld`);
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .16 }), i * 80));
}
function auftraegeZeigen() {
  $('auftraege').replaceChildren(...stand.auftraege.map(() => document.createElement('div')));
}

// ---------- Erfolge ----------
const tafeln = [];
let tafelUhr = 0;
function erfolg(id) {
  if (stand.erfolge.includes(id)) return;
  const e = ERFOLGE.find(e => e.id === id), zahl = stand.erfolge.push(id), frei = SCHMUCK.find(x => x.ab === zahl);
  if (Z.art === 'menue') stand.geld += e.geld; else verdienen('erfolg', e.geld);
  tafeln.push([e.geheim ? `Geheimer Erfolg: ${e.name}` : `Erfolg: ${e.name}`, `${e.text}. +${e.geld} Geld`]);
  if (frei) { tafeln.push([`Neu: ${frei.name}`, 'Steht in der Garage unter „Ziele“']); if (frei.lack) stand.lack = frei.lack; }
  schmuecken(); sichern();
}
function schmuecken() { B.schmuck.lack = stand.lack; B.schmuck.ente = stand.ente && stand.erfolge.length >= SCHMUCK[0].ab; }
function erfolgePruefen(dt, e) {
  const z = Z.zaehl, kmh = Z.v * 3.6;
  if (Z.serie >= 4) erfolg('kette');
  if (Z.knapp >= 5) erfolg('haar');
  if (z.glatt >= 1000) erfolg('wetter');
  if (z.bahn >= 3) erfolg('fahrplan');
  if (z.weit > 60) erfolg('flieger');
  if (kmh >= 239) erfolg('vollgas');
  if (Z.s >= 5000) erfolg('lang');
  if (!istTag && Z.s >= 1000) {
    const weit = WELTEN.filter((_, i) => i === stand.welt || stand.best[i] >= 1000).length;
    if (weit >= 4) erfolg('reise');
    if (weit === WELTEN.length) erfolg('reisebuero');
  }
  if (e.y > .35) Z.gasGegeben = true;
  if (Z.s >= 1200 && !Z.gasGegeben) erfolg('sonntag');
  if (Z.luft && Z.tank <= 0) erfolg('luft');
  Z.links = Z.x < -1.7 && Z.s > WERTE.gegenverkehrAb ? Z.links + Z.v * dt : 0;
  if (Z.links >= 400) erfolg('geist');
  if (Z.v === 0 && Z.bahn?.t >= 0) { Z.steht += dt; if (Z.steht > 2.5 && Z.bahn.t > Z.bahn.ab + 5) erfolg('winken'); } else Z.steht = 0;
}
function hupen() {   // Tippen auf das Motorrad in der Garage
  B.huepfen(); ton({ von: 392, dauer: .16, form: 'square', laut: .07 }); ton({ von: 494, dauer: .16, form: 'square', laut: .07 });
  if (++hupen.zahl >= 10) { erfolg('hupe'); listeMalen(); }
}
hupen.zahl = 0;
const quak = () => { if (B.schmuck.ente) for (const t of [0, 130]) setTimeout(() => ton({ von: 620, bis: 330, dauer: .1, form: 'sawtooth', laut: .08 }), t); };
function tafelZeigen(dt) {
  if ((tafelUhr -= dt) > 0) return;
  const t = tafeln.shift();
  $('erfolg').hidden = !t;
  if (!t) return;
  $('erfolg').children[1].textContent = t[0]; $('erfolg').children[2].textContent = t[1];
  $('erfolg').style.animation = 'none'; void $('erfolg').offsetWidth; $('erfolg').style.animation = '';
  tafelUhr = 3.4;
  [659, 784, 988, 1319].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .2 }), i * 90));
}

// ---------- Bahnübergang ----------
// d.t: Sekunden seit dem ersten Blinken (-1 = ruhig), d.ab: dann senkt sich die Schranke, d.zu: Schranke 0 offen bis 1 zu, d.zug: Ort der Lok
function bahnSchritt(dt, vorher, rate) {
  if (!Z.bahn && Z.s > Z.bahnBei - 450) { setzen('bahn', 0, Z.bahnBei, 0, { flach: true, t: -1, ab: 2, zu: 0, zug: -99 }); Z.bahn = Z.dinge.at(-1);
    for (const n of [3, 2, 1]) setzen('bake' + n, 5.9, Z.bahnBei - n * 100, 0, { flach: true }); }
  for (const d of Z.dinge) if (d.art === 'bahn' && d.t >= 0) {
    const alt = d.t; d.t += dt;
    d.zu = klemme((d.t - d.ab) / 1.4, 0, 1) * (1 - klemme((d.t - d.ab - 5.9) / .8, 0, 1));
    d.zug = -26 + (d.t - d.ab - 1.3) * 14;
    if (d.t < d.ab + 5.9 && Math.floor(d.t / .45) > Math.floor(alt / .45)) ton({ von: 1180, dauer: .3, laut: .07 });
    if (alt < d.ab + 1.3 && d.t >= d.ab + 1.3) { ton({ von: 620, bis: 600, dauer: .8, form: 'square', laut: .05 }); ton({ von: 780, bis: 760, dauer: .8, form: 'square', laut: .04 }); }
    if (d.t > d.ab + 2.2 && d.t < d.ab + 6 && Math.floor(d.t / .2) > Math.floor(alt / .2)) ton({ form: 'rauschen', dauer: .1, laut: .06 });
  }
  const b = Z.bahn;
  if (!b) return;
  const linie = b.s - 5.5, weg = linie - Z.s;
  if (b.t < 0 && !stand.bahnKennt && !Z.schildGesagt && Z.s > b.s - 300) { Z.schildGesagt = true; Z.hinweis = 0; Z.rufe = ['Bahnübergang in 300 m\nGleich bremsen oder Gas geben!']; }
  if (b.t < 0) {   // so früh warnen, dass Bremsen auch bei Glätte reicht
    const dort = WETTER[wetterBei(b.s)].haft, griff = Math.sqrt(Math.min(Z.haft, dort + (1 - dort) * .2 * teil('reifen')));   // am Gleis kann es glatter sein
    const kraft = WERTE.bremse * (1 + .2 * teil('bremse')) * griff;
    if (weg < Math.max(3.8 * Z.v, Z.v + 1.3 * Z.v ** 2 / 2 / kraft)) {
      b.t = 0; b.ab = Math.max(1, .9 * weg / Math.max(5, Z.v) - .84);   // gleich schnell weiter reicht knapp nicht, mit Gas schon
      const zeit = b.ab + .8, zug = WERTE.gas * (1 + .22 * teil('motor')) * griff * (1.1 - Z.v * 3.6 / RAEDER[fahrrad()].top);
      Z.hinweis = 0; Z.rufe = ['Bahnübergang!\n' + (Z.v * zeit + zug * zeit * zeit / 2 > weg ? 'Bremsen oder durchziehen' : 'Bremsen!')]; }
  }
  if (vorher < linie && Z.s >= linie) {
    if (b.zu > .6) { erfolg('schranke'); unfall('Unfall am Bahnübergang', 1, -3, [0xc8372d, 0xf3eee2]); return; }
    const husch = b.zu > 0 && b.t < b.ab + 1.4, geld = Math.round((husch ? WERTE.bahnHusch : WERTE.bahnGeld) * rate);
    verdienen('bahn', geld); rufen(`${husch ? 'Gerade noch durch!' : 'Freie Fahrt'}\n+${geld} Geld`); stand.bahnKennt = true;
    Z.bahnBei = b.s + WERTE.bahnAlle + Z.bahnFolge() * 500; Z.bahn = null;
    zaehlen('bahn'); if (husch) erfolg('gerade');
  }
}

// Sprung auszahlen: Weite, übersprungene Hindernisse, saubere Landung, Serie
function landen(rate) {
  const weite = Z.s - Z.ab, sauber = Math.abs(Z.vx) < 1.6;
  Z.serie = Math.min(WERTE.serieMax, Z.serie + 1); Z.spruenge++;
  const geld = Math.round((weite * WERTE.sprungJeMeter * (1 + .1 * teil('feder')) + Z.ueber * WERTE.sprungHindernis) * (sauber ? WERTE.sauber : 1) * (1 + (Z.serie - 1) * .33) * rate);
  verdienen('sprung', geld); Z.weitester = Math.max(Z.weitester, weite);
  erfolg('abheber'); quak();
  if (WELTEN[welt()].sterne && weite > 120) erfolg('mond');
  if (Z.ueber) zaehlen('ueber', Z.ueber);
  zaehlen('weit', weite, true); zaehlen('serie', Z.serie, true); if (sauber) zaehlen('sauber');
  rufen(`${Math.round(weite)} m${sauber ? ', sauber!' : ' weit'}\n+${geld} Geld` + (Z.serie > 1 ? `, ${Z.serie}. in Folge` : ''));
  [0, 1, 2].slice(0, Z.serie).forEach(i => setTimeout(() => ton({ von: 620 + i * 160, dauer: .13 }), i * 70));
}

function ende() {
  motorAus(); wuerfel = Math.random;
  const m = Math.floor(Z.s), geld = Math.floor(Z.verdient), alt = best(), vorherOffen = WELTEN.map((_, i) => weltOffen(i));
  stand.geld += geld;
  if (istTag) { stand.tag.best = Math.max(alt, m); stand.tag.medaille = Z.medaille; } else stand.best[stand.welt] = Math.max(alt, m);
  const frei = WELTEN.find((_, i) => weltOffen(i) && !vorherOffen[i]);
  auftraegeFuellen(); sichern();
  Z.art = 'menue';
  const E = Z.einnahme, z = Z.zaehl, rest = geld - Object.values(E).reduce((a, b) => a + b, 0), medaille = MEDAILLEN[Z.medaille];
  bilanz = [
    frei && { name: 'Neue Strecke offen', wert: frei.name, geld: '' },
    { name: 'Strecke', wert: `${m} m`, geld: rest },
    { name: 'Sprünge', wert: Z.spruenge ? `${Z.spruenge}, weitester ${Math.round(Z.weitester)} m` : 'keine', geld: E.sprung },
    { name: 'Knapp vorbei', wert: z.knapp ? `${z.knapp}-mal, bis ×${Z.besterKnapp}` : 'nie', geld: E.knapp },
    E.spur && { name: 'Geldkarten', wert: `${z.spur} auf der Straße`, geld: E.spur },
    z.bahn && { name: 'Bahnübergänge', wert: z.bahn, geld: E.bahn },
    Z.geschafft && { name: 'Aufträge', wert: Z.geschafft, geld: E.auftrag },
    E.erfolg && { name: 'Erfolge', wert: '', geld: E.erfolg },
    E.tag && { name: 'Medaille', wert: MEDAILLEN[Z.medaille - 1].name, geld: E.tag },
    { name: 'Zusammen', wert: '', geld, summe: true }
  ].filter(Boolean);
  menue(m > alt ? 'Neuer Highscore!' : Z.grund, `${m > alt ? Z.grund + ' nach' : 'Nach'} ${m} Metern in Level ${levelBei(Z.s)}.` + (istTag && medaille ? ` Noch ${Math.max(1, medaille.ab - m)} m bis ${medaille.name}.` : m < alt ? ` Noch ${alt - m} m bis zum Highscore.` : ''), 'bilanz');
}

// ---------- Eingabe ----------
const tasten = new Set(), finger = new Map();
const TASTE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'h', KeyW: 'h', ArrowDown: 'u', KeyS: 'u' };
addEventListener('keydown', e => {
  const knopf = e.target.closest?.('button');
  if (TASTE[e.code] && Z.art !== 'menue') { tasten.add(TASTE[e.code]); e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === 'KeyM') tonSchalten();
  if (e.code === 'KeyC' && Z.art !== 'menue') sichtWechseln();
  if (e.code === 'KeyP' || e.code === 'Escape') pause();
  if ((e.code === 'Space' || e.code === 'Enter') && !knopf) {
    if (Z.art === 'menue') { e.preventDefault(); losKnopf(); } else ueberspringen();
  }
  if (Z.art === 'menue' && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) { e.preventDefault(); reiterZeigen('rad'); const n = REIHE.length; ansehen(REIHE[(REIHE.indexOf(schau) + (e.code === 'ArrowDown' ? 1 : n - 1)) % n]); }
});
addEventListener('keyup', e => tasten.delete(TASTE[e.code]));
function pause(an = Z.art === 'fahrt') {
  if (an && Z.art === 'fahrt') { Z.art = 'pause'; motorAus(); } else if (!an && Z.art === 'pause') { Z.art = 'fahrt'; motorAn(); }
  $('pause').hidden = Z.art !== 'pause';
}
const ueberspringen = () => { if (Z.art === 'ausblick' && Z.zeit > .5) ende(); };
function tonSchalten() { Klang.aus = !Klang.aus; motorRegeln(); for (const k of document.querySelectorAll('.ton')) k.textContent = Klang.aus ? 'Ton an' : 'Ton aus'; }
addEventListener('blur', () => { tasten.clear(); finger.clear(); pause(true); });
document.addEventListener('visibilitychange', () => document.hidden && pause(true));
addEventListener('handy-pause', () => pause(true));            // Karte aus handy.js liegt über dem Spiel
$('bild').addEventListener('pointerdown', () => Z.art === 'menue' ? hupen() : ueberspringen());
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(n, e => e.preventDefault());
const feld = $('pfeile');
const greifen = e => finger.set(e.pointerId, [e.clientX, e.clientY]);
feld.addEventListener('pointerdown', e => { e.preventDefault(); feld.setPointerCapture(e.pointerId); greifen(e); ueberspringen(); });
feld.addEventListener('pointermove', e => finger.has(e.pointerId) && greifen(e));
for (const n of ['pointerup', 'pointercancel']) feld.addEventListener(n, e => finger.delete(e.pointerId));
function eingabe3d() {
  const an = new Set(tasten);
  for (const [px, py] of finger.values()) {
    if (stand.daumen) {   // zwei Daumen: der nächste Pfeil zählt
      let nah = null, weite = 150;
      for (const [id, k] of [['links', 'l'], ['rechtsab', 'r'], ['hoch', 'h'], ['runter', 'u']]) {
        const r = $(id).getBoundingClientRect(), w = Math.hypot(px - r.x - r.width / 2, py - r.y - r.height / 2);
        if (w < weite) { weite = w; nah = k; }
      }
      if (nah) an.add(nah);
    } else {            // Kreuz: ein Daumen, Schrägen erlaubt
      const r = feld.getBoundingClientRect(), x = (px - r.x) / r.width - .5, y = (py - r.y) / r.height - .5;
      if (Math.hypot(x, y) > .1) {
        const w = Math.atan2(y, x), c = Math.cos(w), s = Math.sin(w);
        if (c > .4) an.add('r'); if (c < -.4) an.add('l'); if (s < -.4) an.add('h'); if (s > .4) an.add('u');
      }
    }
  }
  for (const [id, k] of [['links', 'l'], ['rechtsab', 'r'], ['hoch', 'h'], ['runter', 'u']]) $(id).classList.toggle('an', an.has(k));
  return { x: an.has('r') - an.has('l'), y: an.has('h') - an.has('u') };
}

// ---------- Motorklang ----------
let motor = null;
function motorAn() {
  try {
    const c = Klang.ctx ??= new AudioContext();
    c.resume();
    if (!motor) {
      const laut = c.createGain(), filter = c.createBiquadFilter();
      laut.gain.value = 0; filter.frequency.value = 500;
      filter.connect(laut).connect(c.destination);
      const wellen = [1, .5].map(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.connect(filter); o.start(); return { o, f }; });
      // Fahrtwind: gefiltertes Rauschen
      const puffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = puffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const rausch = c.createBufferSource(), band = c.createBiquadFilter(), wind = c.createGain();
      rausch.buffer = puffer; rausch.loop = true; band.type = 'bandpass'; band.frequency.value = 700; wind.gain.value = 0;
      rausch.connect(band).connect(wind).connect(c.destination); rausch.start();
      motor = { c, laut, filter, wellen, wind, band };
    }
    motor.laeuft = true;
  } catch { /* ohne Ton */ }
}
function motorAus() { if (motor) { motor.laeuft = false; motorRegeln(); } }
function motorRegeln() {
  if (!motor) return;
  const t = motor.c.currentTime, anteil = Z.v * 3.6 / RAEDER[fahrrad()].top;
  motor.laut.gain.setTargetAtTime(motor.laeuft && !Klang.aus && Z.tank > 0 ? .05 : 0, t, .05);
  motor.filter.frequency.setTargetAtTime(350 + anteil * 900, t, .1);
  const an = motor.laeuft && !Klang.aus, wetterLaut = WETTER[Z.wetter || 'klar'].menge * .05;
  motor.wind.gain.setTargetAtTime(an ? klemme(Z.v / 67, 0, 1) ** 1.5 * .16 + wetterLaut : 0, t, .1);
  motor.band.frequency.setTargetAtTime(400 + Z.v * 22, t, .1);
  for (const { o, f } of motor.wellen) o.frequency.setTargetAtTime((RAEDER[fahrrad()].ton + anteil * 95 + (Z.luft ? 25 : 0)) * f, t, .06);
}

// ---------- Garage und Anzeigen ----------
let bilanz = [];          // Abrechnung der letzten Fahrt
let schau = stand.wahl;   // das Motorrad, das gerade auf dem Sockel steht
const hat = i => stand.besitz.includes(i);
function ansehen(i) {
  schau = i; istTag = false;
  if (hat(i)) { stand.wahl = i; sichern(); }
  listeMalen();
}
const stilAnwenden = () => { B.stilSetzen(stand.stil); document.body.dataset.stil = stand.stil; };
let reiter = 'rad';   // rad | tuning | optik | strecke | auftrag | stil | bilanz (nur nach einer Fahrt)
function reiterZeigen(r) { reiter = r; probe = optikFach = null; listeMalen(); }
function losKnopf() {
  if (probe) {
    const { o, w } = probe;
    if (stand.geld < w.preis) return;
    stand.geld -= w.preis; stand.optikHat.push(`${o.id}:${w.id}`);
    [523, 659, 784].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .16 }), i * 80));
    B.huepfen(); optikNehmen(o, w, schau);
    return;
  }
  const r = RAEDER[schau];
  if (istTag || hat(schau)) return start();
  if (stand.geld < r.preis) return;
  stand.geld -= r.preis; stand.besitz.push(schau); if (stand.besitz.length >= 4) erfolg('sammler'); if (stand.besitz.length === RAEDER.length) erfolg('fuhrpark');
  [392, 523, 659, 784].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .25 }), i * 90));
  ansehen(schau);
}
const REIHE = RAEDER.map((_, i) => i).sort((a, b) => RAEDER[a].preis - RAEDER[b].preis);   // in der Garage nach Preis
const farbfeld = (o, w) => w.farbe !== undefined ? hex(w.farbe) : o.id === 'lack' ? hex(RAEDER[schau].farbe) : 'transparent';
const hex = f => '#' + f.toString(16).padStart(6, '0');
function zeilen() {
  if (reiter === 'rad') return REIHE.map(i => [RAEDER[i], i]).map(([r, i]) => ({ farbe: hex(r.farbe), name: r.name, rechts: `${r.top} km/h` + (hat(i) ? '' : `, ${r.preis} Geld`), balken: r.top / 2.8, an: i === schau && !istTag, tu: () => ansehen(i) }));
  if (reiter === 'bilanz') return bilanz.map(b => ({ fest: true, name: b.name, unter: String(b.wert), rechts: b.geld === '' ? '' : `${b.geld ?? 0} Geld`, summe: b.summe }));
  if (reiter === 'strecke') return [{
    farbe: '#d9a72e', name: 'Tagesstrecke', breit: true, an: istTag, rechts: stand.tag.medaille ? MEDAILLEN[stand.tag.medaille - 1].name : `heute ${WELTEN[tagWelt()].name}`,
    unter: `Heute für alle gleich, mit Leihmotorrad. ${MEDAILLEN.map(x => `${x.name} ${x.ab}`).join(', ')} m`,
    tu: () => { istTag = true; schau = LEIHRAD; listeMalen(); }
  }, ...WELTEN.map((w, i) => ({
    farbe: w.boden[0], name: w.name, balken: weltOffen(i) ? null : stand.best[w.nach] / w.ab * 100, an: i === stand.welt && !istTag, aus: !weltOffen(i),
    rechts: '', unter: weltOffen(i) ? `Geld ×${String(w.faktor).replace('.', ',')}` : `${w.ab} m ${WELTEN[w.nach].name}`,
    tu: () => { stand.welt = i; if (istTag) { istTag = false; schau = stand.wahl; } sichern(); listeMalen(); }
  }))];
  if (reiter === 'optik' && !optikFach) return [
    { name: 'Ansicht beim Fahren', rechts: stand.sicht ? 'von hinten' : 'vom Fahrersitz', breit: true, tu: () => { sichtWechseln(); listeMalen(); } },
    ...OPTIK.map(o => { const w = gewaehlt(o, schau); return { farbe: farbfeld(o, w), name: o.name, unter: o.id === 'lack' && stand.lack ? SCHMUCK.find(x => x.lack === stand.lack).name : w.name, rechts: '', tu: () => { optikFach = o; listeMalen(); $('liste').children[0].focus({ preventScroll: true }); } }; })
  ];
  if (reiter === 'optik') return [
    { name: `Zurück`, rechts: `${optikFach.name}, ${optikFach.ich ? 'für den Fahrer' : 'für ' + RAEDER[schau].name}`, breit: true, tu: () => { probe = optikFach = null; listeMalen(); } },
    ...optikFach.werte.map(w => { const o = optikFach; return { farbe: farbfeld(o, w), name: w.name, unter: optikHat(o, w) ? (w.preis ? 'gehört dir' : 'kostenlos') : `${w.preis} Geld`, rechts: '', an: gewaehlt(o, schau) === w, tu: () => {
      if (optikHat(o, w)) optikNehmen(o, w, schau); else { probe = { o, w }; listeMalen(); }
    } }; })
  ];
  if (reiter === 'stil') return STILE.map(x => ({ farbe: x.farbe, name: x.name, unter: x.text, rechts: '', an: stand.stil === x.id, tu: () => { stand.stil = x.id; stilAnwenden(); sichern(); listeMalen(); } }));
  if (reiter === 'auftrag') {
    const n = stand.erfolge.length, hatE = e => stand.erfolge.includes(e.id), nix = () => {};
    return [
      { titel: 'Aufträge' }, ...stand.auftraege.map(a => ({ name: AUFTRAEGE[a.id].text(auftragZiel(a)), rechts: `+${PRAEMIE[a.stufe]} Geld`, tu: nix })),
      { titel: 'Belohnungen' }, ...SCHMUCK.map(x => {
        const an = x.lack ? stand.lack === x.lack : stand.ente;
        return { name: x.name, rechts: n < x.ab ? `ab ${x.ab} Erfolgen` : an ? 'an' : 'aus', aus: n < x.ab, an: n >= x.ab && an, tu: () => { if (x.lack) stand.lack = an ? 0 : x.lack; else stand.ente = !an; schmuecken(); quak(); sichern(); listeMalen(); } };
      }),
      { titel: `Erfolge: ${n} von ${ERFOLGE.length}` },
      ...ERFOLGE.filter(e => !e.geheim || hatE(e)).map(e => ({ name: e.name, unter: e.text, rechts: hatE(e) ? 'geschafft' : `+${e.geld} Geld`, an: hatE(e), tu: nix })),
      ...(ERFOLGE.some(e => e.geheim && !hatE(e)) ? [{ name: `${ERFOLGE.filter(e => e.geheim && !hatE(e)).length} geheime Erfolge`, unter: 'Probier auch mal Unsinn aus', rechts: '?', tu: nix }] : [])
    ];
  }
  return TUNING.map(({ id, name }) => {
    const n = teil(id, schau), preis = Math.round(TUNINGPREIS[schau] * STUFENPREIS[n]);
    return { name, balken: n / 3 * 100, stufen: true, rechts: n > 2 ? 'fertig getunt' : `${preis} Geld`, aus: n > 2 || !hat(schau) || stand.geld < preis, tu: () => {
      stand.geld -= preis; (stand.tuning[schau] ??= {})[id] = n + 1; if (TUNING.every(t => teil(t.id, schau) > 2)) erfolg('schrauber'); sichern(); listeMalen();
      ton({ von: 300, bis: 600, dauer: .2, form: 'square', laut: .06 });
    } };
  });
}
function listeMalen() {
  tagPruefen(); B.schmuck.figur = reiter === 'optik';
  $('konto').textContent = stand.geld; $('rekord').textContent = `${best()} m`;
  for (const k of $('reiter').children) k.ariaPressed = k.dataset.r === reiter;
  const fokus = [...$('liste').children].indexOf(document.activeElement);
  const oben = $('liste').className === reiter ? $('liste').scrollTop : 0;
  $('liste').className = $('tafel').dataset.r = reiter;
  $('liste').replaceChildren(...zeilen().map(z => {
    if (z.titel) return Object.assign(document.createElement('h2'), { textContent: z.titel });
    const b = document.createElement(z.fest ? 'div' : 'button');
    b.innerHTML = (z.farbe ? '<i></i>' : '') + '<span></span><em></em>' + (z.balken == null ? '' : '<u><s></s></u>') + (z.unter ? '<small></small>' : '');
    if (z.unter) b.querySelector('small').textContent = z.unter;
    if (z.farbe) b.firstChild.style.background = z.farbe;
    b.querySelector('span').textContent = z.name; b.querySelector('em').textContent = z.rechts;
    if (z.balken != null) b.querySelector('s').style.width = Math.min(100, z.balken) + '%';
    if (z.stufen) b.querySelector('u').className = 'stufen';
    if (z.breit) b.classList.add('breit');
    if (z.summe) b.classList.add('summe');
    if (z.fest) return b;
    if (z.an !== undefined) b.ariaPressed = z.an;
    b.disabled = !!z.aus; b.onclick = z.tu;
    return b;
  }));
  $('liste').scrollTop = oben;
  if (fokus >= 0) $('liste').children[fokus]?.focus({ preventScroll: true });
  const r = RAEDER[schau], fehlt = r.preis - stand.geld;
  $('los').textContent = probe ? (stand.geld < probe.w.preis ? `Noch ${probe.w.preis - stand.geld} Geld sparen` : `${probe.w.name} für ${probe.w.preis} Geld kaufen`) : istTag ? 'Tagesstrecke fahren' : hat(schau) ? 'Losfahren' : fehlt > 0 ? `Noch ${fehlt} Geld sparen` : `Kaufen für ${r.preis} Geld`;
  $('los').disabled = probe ? stand.geld < probe.w.preis : !istTag && !hat(schau) && fehlt > 0;
  $('umschalten').textContent = stand.daumen ? 'Pfeile: links und rechts' : 'Pfeile: alle rechts';
  feld.classList.toggle('weit', stand.daumen);
}
function menue(titel, text, seite = 'rad') {
  $('titel').textContent = titel; $('text').textContent = text;
  schau = fahrrad(); reiter = seite; probe = optikFach = null;
  $('menue').hidden = false; $('pause').hidden = true; document.body.classList.remove('faehrt');
  listeMalen();
}
for (const k of $('reiter').children) k.onclick = () => reiterZeigen(k.dataset.r);
$('los').onclick = losKnopf;
$('umschalten').onclick = () => { stand.daumen = !stand.daumen; sichern(); listeMalen(); };
const sichtWechseln = () => { stand.sicht = stand.sicht ? 0 : 1; B.sichtSetzen(stand.sicht); sichern(); };
$('sicht').onclick = e => { sichtWechseln(); e.currentTarget.blur(); };
$('standknopf').onclick = () => Spielstand.oeffnen();
$('halt').onclick = () => { $('pausevoll').hidden = !window.Vollbild?.kann; $('pausevoll').textContent = window.Vollbild?.text; pause(true); };
$('pausestand').onclick = () => Spielstand.oeffnen();
$('pausevoll').onclick = () => { pause(false); Vollbild.schalten(); };
$('weiter').onclick = () => pause(false);
$('zurueck').onclick = () => { Z.grund = 'Fahrt beendet'; ende(); };
for (const k of document.querySelectorAll('.ton')) k.onclick = tonSchalten;
if (document.fullscreenEnabled) {
  $('voll').hidden = false;
  $('voll').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { $('voll').hidden = true; });
}

const setze = (el, t) => { if (el.textContent !== t) el.textContent = t; };
let gezaehlt = 0;   // Geld im Feld oben zählt sichtbar hoch
function anzeigen(dt) {
  const t = Math.ceil(Z.tank);
  setze($('best'), `${istTag ? 'Heute' : 'Highscore'} ${best()} m`);
  setze($('level').firstChild, `Level ${levelBei(Z.s)}`); $('level').lastChild.style.width = Z.s % WERTE.level / WERTE.level * 100 + '%';
  const geld = stand.geld + Z.verdient;
  if (geld < gezaehlt || Z.s < 5) gezaehlt = geld;
  if (geld - gezaehlt > 5 && !$('geld').parentNode.classList.contains('mehr')) $('geld').parentNode.classList.add('mehr');
  else if (geld - gezaehlt < 1) $('geld').parentNode.classList.remove('mehr');
  gezaehlt = Math.min(geld, gezaehlt + Math.max(20, (geld - gezaehlt) * 3) * dt);
  setze($('geld'), String(Math.floor(gezaehlt)));
  setze($('tank').querySelector('b'), t + '%');
  $('tank').querySelector('i').style.height = t + '%';
  $('tank').classList.toggle('knapp', t <= 20);
  const x = [Z.helm && 'Goldhelm', Z.magnet > 0 && `Magnet ${Math.ceil(Z.magnet)}`, Z.doppelt > 0 && `Doppelt ${Math.ceil(Z.doppelt)}`].filter(Boolean).join(', ');
  $('extras').hidden = !x; setze($('extras'), x);
  $('knapp').hidden = !(Z.knapp && Z.knappUhr > WERTE.knappZeit - 1.6);
  stand.auftraege.forEach((a, i) => {
    const el = $('auftraege').children[i], ziel = auftragZiel(a), n = Math.min(ziel, Math.floor(Z.zaehl[a.id] ?? 0));
    if (el) { setze(el, a.fertig ? `${AUFTRAEGE[a.id].text(ziel)}: geschafft` : `${AUFTRAEGE[a.id].text(ziel)}: ${n}/${ziel}`); el.classList.toggle('fertig', !!a.fertig); }
  });
  const m = Z.art !== 'fahrt' ? '' : Z.tank <= 0 ? 'Diesel leer!' : Z.hinweis > 0 ? Z.ruf : '';
  $('meldung').hidden = !m; setze($('meldung'), m);
  $('meldung').classList.toggle('warnung', Z.tank <= 0 || m.startsWith('Bahnübergang'));
}

function zeichnen(dt = 0) {
  B.zeichnen(Z, dt, Z.art === 'menue' ? schau : fahrrad(), best(), ort, welt());
  document.body.classList.toggle('aus', Z.art === 'ausblick');
  if (Z.art !== 'menue') { anzeigen(dt); motorRegeln(); }
}
schmuecken(); stilAnwenden(); B.sichtSetzen(stand.sicht);
menue('Motorrad-Spiel', 'Weiche Kisten, Ästen und Autos aus und sammle Kanister. Rampen lohnen sich: Weite Sprünge, saubere Landungen und Serien bringen viel Geld.');
document.fonts.load('600 40px Schild').then(B.instrumentNeu, () => {});

let vorher = performance.now();
B.maler.setAnimationLoop(() => {
  const jetzt = performance.now(), roh = (jetzt - vorher) / 1000, dt = klemme(roh, 0, .1);
  vorher = jetzt;
  for (let rest = dt; rest > 1e-5; rest -= 1 / 60) schritt(Math.min(rest, 1 / 60));
  zeichnen(dt); tafelZeigen(dt);
  B.gueteMessen(roh);
});
window.motorrad = { Z, stand, maler: B.maler, guete: B.gueteStufe, tasten, start, sicht: n => B.sichtSetzen(stand.sicht = n), tag: an => { istTag = an; }, stilAnwenden, schritt, zeichnen, wetterBei, tafelZeigen }; // zum Testen in der Konsole
