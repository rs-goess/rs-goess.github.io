// HorseJumpingForever: Spielstand, Regeln und Ablauf des Ritts.
// figuren.js zeichnet, menue.js hat Menü, Shop und Ergebnis, pflege.js die Koppel, start.js startet.

const WERTE = {
  tempo: 330, tempoPlus: 7, tempoMax: 700,      // Pixel je Sekunde, Zuwachs je Reihe
  huf: 42,                                      // so weit vor der Pferdemitte sind die Vorderhufe
  perfekt: 24, perfektZeit: .065,               // Fenster in Pixeln oder Sekunden, das größere gilt
  hufRand: 20,                                  // Luft, die über der Stange nötig ist
  punkteGut: 10, punktePerfekt: 25, muenzwert: 10, serieMax: 5, muenzMax: 3,
  luft: 1.25, luftMin: .8,                      // Sekunden zwischen Landung und nächster Linie
  bahnTempo: 7,
  neues: 50, daemmerung: 80, gewitter: 110,       // ab diesen Reihen wird der Forever-Ritt schwerer
  landWechsel: 12                               // nach so vielen Reihen kommt die nächste Landschaft
};

// ---------- Bildgröße: füllt Tablets (4:3 bis 16:10) und breite Handys ----------
// Gerechnet wird um die Mitte (480, 270). l, r, o, u sind die sichtbaren Ränder, f die Pixel je Einheit.
const BILD = {};
let schaerfe = 1;                                // sinkt, wenn das Gerät nicht hinterherkommt
function messen() {
  const w = innerWidth || 960, h = innerHeight || 540, a = Math.min(2.17, Math.max(1.25, w / h));
  const B = a > 16 / 9 ? 540 * a : 960, H = B / a;
  const f = Math.max(1, Math.min(2, Math.min(w / B, h / H) * (devicePixelRatio || 1)) * schaerfe);
  // k = CSS-Pixel je Einheit, daraus folgt die kleinste lesbare Schrift
  Object.assign(BILD, { B, H, f, k: Math.min(w / B, h / H), l: 480 - B / 2, r: 480 + B / 2, o: 270 - H / 2, u: 270 + H / 2 });
}
messen();
const FINGER = matchMedia('(pointer: coarse)').matches;

// ---------- Spielstand auf diesem Gerät ----------
const STAND_KEY = 'spiel-horsejumpingforever-stand';
const neuerStand = () => ({
  muenzen: 0, pferde: ['fuchs'], pferd: 'fuchs', reiter: ['rot'], reiterAn: 'rot', decken: ['eigen'], decke: 'eigen', schmuckHat: ['ohne'], schmuck: 'ohne',
  helfer: {}, dabei: {}, pflege: {}, rennen: 'endlos', land: 'reise', plaetze: {}, ort: 'koppel', erfolge: {}, zaehler: {}, stil: 'plakat', stileGeritten: [],
  auftraege: [], stufen: {}, tausch: true, auftragZahl: 0, cup: null, gelernt: {}
});
const Stand = { ...neuerStand(), ton: true };
try { Object.assign(Stand, JSON.parse(localStorage.getItem(STAND_KEY)) || {}); } catch { /* neuer Stand */ }
const sichern = () => { try { localStorage.setItem(STAND_KEY, JSON.stringify(Stand)); } catch { /* ohne Speichern weiter */ } };
addEventListener('pagehide', sichern); document.addEventListener('visibilitychange', () => document.hidden && sichern());   // am Handy kommt oft nur das zweite
Spielstand.einrichten({ spiel: 'horsejumpingforever', titel: 'HorseJumpingForever', schluessel: [STAND_KEY],
  lohnt: d => { const s = JSON.parse(d[STAND_KEY]); return s.muenzen > 0 || s.pferde.length > 1 || Object.keys(s.erfolge ?? {}).length > 0; },
  kurz: d => { const s = JSON.parse(d[STAND_KEY]), n = s.pferde.length; return `${s.muenzen.toLocaleString('de-DE')} Münzen, ${n} ${n === 1 ? 'Pferd' : 'Pferde'}`; }, vorher: () => sichern(),
  farben: { flaeche: '#e8cfa0', text: '#25382c', knopf: '#fffaf0', haupt: '#4c7a4a', hauptText: '#ffffff', rand: '#25382c', schrift: 'Text, sans-serif' } });
Klang.aus = !Stand.ton;
const meinPferd = () => PFERDE.find(p => p.id === Stand.pferd) || PFERDE[0];
const meinReiter = () => REITER.find(r => r.id === Stand.reiterAn) || REITER[0];
const meinSchmuck = () => ({ decke: DECKEN.find(d => d.id === Stand.decke), schmuck: SCHMUCK.find(d => d.id === Stand.schmuck) });

// ---------- Rennen ----------
// reihen = Hindernisse bis zum Ziel. gegner: tempo im Verhältnis zu dir, patzer = Anteil gerissener Hindernisse.
const RENNEN = [
  { id: 'endlos', name: 'Forever', text: 'Allein, so weit du kommst', text2: 'Drei Abwürfe, Schluss', tempo: 330 },
  { id: 'wett', name: 'Wettrennen', text: '2 Gegner, 15 Hindernisse', text2: 'Sieg: 1.800 Münzen', tempo: 360, reihen: 15, preis: [1800, 900, 300], gegner: [{ tempo: 1.03, patzer: .1 }, { tempo: 1.055, patzer: .1 }] },
  { id: 'gross', name: 'Großer Preis', text: '3 Gegner, 25 Hindernisse', text2: 'Sieg: 6.000 Münzen', tempo: 420, reihen: 25, preis: [6000, 2700, 1200, 300], schwer: 8, gegner: [{ tempo: 1.06, patzer: .08 }, { tempo: 1.085, patzer: .06 }, { tempo: 1.105, patzer: .05 }] },
  { id: 'meister', name: 'Meisterschaft', text: '3 Rennen am Stück', text2: 'Sieg: 15.000 Münzen', tempo: 400, reihen: 14, preis: [15000, 7000, 3000, 1000], schwer: 5, gegner: [{ tempo: 1.06, patzer: .08 }, { tempo: 1.085, patzer: .06 }, { tempo: 1.105, patzer: .05 }],
    laeufe: [{ tempo: 400, reihen: 14, land: 0, bonus: -.03 }, { tempo: 430, reihen: 17, land: 1, bonus: -.012 }, { tempo: 460, reihen: 20, land: 3, bonus: 0 }] }
];
// Meisterschaft: Punkte je Lauf. Stand.cup = { lauf, punkte: [du, Donner, Komet, Sturm] } bleibt gespeichert, bis alle drei Läufe geritten sind.
const CUP_PUNKTE = [10, 7, 5, 3];
const meisterFrei = () => Stand.plaetze.gross <= 3 || !!Stand.plaetze.meister || !!Stand.cup;
function cupWerten(reihenfolge) {                 // reihenfolge = Nummern vom Ersten zum Letzten, 0 bist du
  const c = Stand.cup ??= { lauf: 0, punkte: [0, 0, 0, 0] };
  reihenfolge.forEach((nr, i) => { c.punkte[nr] += CUP_PUNKTE[i]; });
  c.lauf++;
  const fertig = c.lauf >= 3, platz = 1 + c.punkte.filter(p => p > c.punkte[0]).length, preis = fertig ? RENNEN.find(R => R.laeufe).preis[platz - 1] : 0;
  if (fertig) { Stand.muenzen += preis; Stand.plaetze.meister = Math.min(Stand.plaetze.meister || 9, platz); Stand.cup = null; if (platz === 1) erfolg('meister'); }
  sichern();
  return { lauf: c.lauf, punkte: [...c.punkte], fertig, platz, preis };
}
const meinRennen = () => RENNEN.find(r => r.id === Stand.rennen) || RENNEN[0];

// ---------- Pflege: jedes Pferd hat eigene Werte von 0 bis 1, ab GEPFLEGT gibt es den Bonus ----------
// Voll gepflegt reicht für drei Rennen: 1, .88, .76, dann ist die Marke unterschritten. Mit Kraftfutter bleibt es sechs Rennen satt.
const GEPFLEGT = .7, VERBRAUCH = .12, VERBRAUCH_FUTTER = .054;
const PFLEGE = [
  { id: 'satt', name: 'Satt', bonus: 'Ein Fehler wird verziehen', kurz: 'satt' },
  { id: 'sauber', name: 'Geputzt', bonus: 'Münzen zählen 25 % mehr', kurz: 'geputzt' },
  { id: 'hufe', name: 'Hufe sauber', bonus: '„Perfekt“ gelingt leichter', kurz: 'Hufe sauber' }
];
const pflegeVon = id => Stand.pflege[id] ??= { satt: .4, sauber: .3, hufe: .25 };
const gepflegt = was => pflegeVon(Stand.pferd)[was] >= GEPFLEGT;
const verbrauch = was => was === 'satt' && Stand.helfer.futter ? VERBRAUCH_FUTTER : VERBRAUCH;
const reicht = (was, wert = pflegeVon(Stand.pferd)[was]) => wert < GEPFLEGT ? 0 : 1 + Math.floor((wert - GEPFLEGT) / verbrauch(was));   // so viele Rennen gilt der Bonus noch
const reichtAlles = () => Math.min(...PFLEGE.filter(p => gepflegt(p.id)).map(p => reicht(p.id)));

const zahl = n => Math.round(n).toLocaleString('de-DE');
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Klänge ----------
const KLANG = {
  huf: i => ton({ form: 'rauschen', dauer: .035, laut: i % 4 ? .025 : .045 }),
  absprung: () => ton({ von: 190, bis: 420, dauer: .2, laut: .12 }),
  perfekt: () => [523, 659, 784].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .22, laut: .11 }), i * 60)),
  landung: () => ton({ von: 110, bis: 55, dauer: .13, form: 'sine', laut: .25 }),
  muenze: n => ton({ von: 780 * 2 ** (Math.min(n, 12) / 12), bis: 1170 * 2 ** (Math.min(n, 12) / 12), dauer: .1, laut: .07 }),
  stangen: () => [0, 90, 170, 300, 380].forEach((ms, i) => setTimeout(() => ton({ von: 620 - i * 60, bis: 380, dauer: .07, form: 'square', laut: .06 }), ms)),
  platsch: () => ton({ form: 'rauschen', dauer: .4, laut: .14 }),
  wiehern: () => [0, 90, 180, 270, 360].forEach((ms, i) => setTimeout(() => ton({ von: 1000 - i * 110, bis: 820 - i * 110, dauer: .11, form: 'sawtooth', laut: .035 }), ms)),
  schnauben: () => { for (let i = 0; i < 9; i++) setTimeout(() => ton({ form: 'rauschen', dauer: .05, laut: .11 - i * .009 }), i * 38); },
  kauen: () => { ton({ form: 'rauschen', dauer: .05, laut: .07 }); setTimeout(() => ton({ von: 190, bis: 120, dauer: .05, laut: .05 }), 60); },
  kauf: () => [392, 523, 659, 1046].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .18, laut: .1 }), i * 80)),
  jubel: () => [0, 70, 150, 210, 300, 380, 470].forEach((ms, i) => setTimeout(() => ton({ form: 'rauschen', dauer: .09, laut: .05 + i % 3 * .015 }), ms)),
  nein: () => ton({ von: 200, bis: 140, dauer: .2, laut: .12 })
};

// ---------- Gemeinsames ----------
// Schrift wird nie kleiner als 13 Pixel auf dem Bildschirm, auch nicht am Handy
const schrift = (sz, x, y, t, gr, farbe = STIL.weiss, art = 'text', extra = {}) =>
  sz.add.text(x, y, t, { fontFamily: STIL[art], fontSize: Math.max(gr, 13 / BILD.k), color: css(farbe), padding: { x: 6, y: 4 }, ...extra }).setOrigin(.5).setResolution(BILD.f);
const passt = (t, breite) => t.setScale(Math.min(1, breite / t.width));   // lange Texte schmaler machen
const kontur = { stroke: css(STIL.tinte), strokeThickness: 5 };
const kamera = sz => sz.cameras.main.setSize(sz.scale.width, sz.scale.height).setZoom(BILD.f).centerOn(480, 270);

function knopf(sz, x, y, b, h, text, tun, farbe = STIL.weiss, gr = 20) {
  const k = sz.add.container(x, y);
  const r = sz.add.rectangle(0, 0, b, h, farbe).setStrokeStyle(3, STIL.tinte);
  k.add([r, schrift(sz, 0, 0, text, gr, [STIL.weiss, STIL.muenze, STIL.himmel].includes(farbe) ? STIL.tinte : STIL.weiss)]);
  r.setInteractive({ useHandCursor: true }).on('pointerdown', () => { k.setScale(.94); tun(); }).on('pointerup', () => k.setScale(1)).on('pointerout', () => k.setScale(1));
  return k;
}

function maleZahnrad(g) {
  g.fillStyle(STIL.weiss); g.lineStyle(3, STIL.tinte);
  const p = [];
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 4 < 2 ? 19 : 14; p.push({ x: r * Math.cos(a), y: r * Math.sin(a) }); }
  g.fillPoints(p, true); g.strokePoints(p, true); g.fillStyle(STIL.himmel); g.fillCircle(0, 0, 6); g.strokeCircle(0, 0, 6);
}
function maleStall(g) {                          // wie auf der Skizze: Dach und Tor mit Kreuz
  const haus = [{ x: -20, y: -6 }, { x: -11, y: -20 }, { x: 11, y: -20 }, { x: 20, y: -6 }, { x: 20, y: 20 }, { x: -20, y: 20 }];
  g.lineStyle(3, STIL.tinte);
  eck(g, STIL.gefahr, haus); g.strokePoints(haus, true);
  g.fillStyle(STIL.weiss); g.fillRect(-14, -4, 28, 24); g.strokeRect(-14, -4, 28, 24);
  g.lineBetween(-14, -4, 14, 20); g.lineBetween(14, -4, -14, 20);
}
const PFEIL = [[0, -34], [21, -12], [9, -12], [9, 2], [-9, 2], [-9, -12], [-21, -12]];
function malePfeil(g, dreh = 1, dy = 0, m = 1) {
  const p = PFEIL.map(([x, y]) => ({ x: x * m, y: (y * dreh) * m + dy }));
  g.lineStyle(3.5, STIL.tinte); eck(g, STIL.weiss, p); g.strokePoints(p, true);
}

// ---------- Ritt ----------
class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }

  create({ los = false } = {}) {
    stilBereit(this); kamera(this);
    Object.assign(this, { land: 0, flocken: null, zeigeKnopf: null, zaeh: 0, jubelZeit: 0, steht: 0, siegt: false, sieger: null, gelandet: 0, arm: 0, atemZeit: 1, weite: 0, reihenS: [], perfekte: 0, sauber: {}, nacht: null, stufe: 0, cup: null });
    this.modus = 'titel';
    Object.assign(this, { bahn: 1, z: 1, u: null, phase: 0, takt: 0, tempo: WERTE.tempo, strecke: 0, punkte: 0, verdient: 0, serie: 0, abwuerfe: 0, reihen: 0, naechste: 0, muenzTon: 0, stolpern: 0, wunschBahn: 0, wunschSprung: 0, halt: 0, zeit: 0, bestSerie: 0 });
    this.hindernisse = []; this.muenzen = []; this.streu = [];
    this.landschaft(); this.anzeigen(); this.steuerung();
    this.schatten = this.add.ellipse(0, 0, 100, 16, STIL.tinte, .22).setDepth(20);
    this.pferdBild = this.add.graphics();
    this.staub = this.add.particles(0, 0, 'punkt', { emitting: false, speed: { min: 20, max: 90 }, angle: { min: 160, max: 260 }, lifespan: 450, scale: { start: .8, end: .1 }, alpha: { start: .8, end: 0 }, tint: F(STIL.sandHell) }).setDepth(460);
    this.atem = this.add.particles(0, 0, 'punkt', { emitting: false, speedX: { min: 10, max: 50 }, speedY: { min: -26, max: 4 }, lifespan: 900, scale: { start: .35, end: 1.3 }, alpha: { start: .5, end: 0 }, tint: F(STIL.weiss) });
    this.spritzer = this.add.particles(0, 0, 'punkt', { emitting: false, speed: { min: 80, max: 230 }, angle: { min: 220, max: 320 }, gravityY: 500, lifespan: 600, scale: { start: .8, end: .3 }, tint: [F(STIL.wasser), F(0xbfe3f2)] }).setDepth(470);
    this.rennen = RENNEN[0]; this.gegner = []; this.ziel = null; this.schub = 0; this.platz = 0; this.weit = 0; this.geschuetzt = 0;
    Object.assign(this, { spruenge: 0, grundlos: 0, wechselZahl: 0, laender: new Set(), farben: [0, 0, 0] });
    this.landWahl = Stand.land === 'reise' ? -1 : +Stand.land;
    this.ausruesten();
    this.titelbild();
    this.events.on(Phaser.Scenes.Events.RESUME, this.ausruesten, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.anordnen, this);
    const weg = () => { if (document.hidden && this.modus === 'ritt' && !this.scene.isPaused()) this.oeffnen('Einstellungen'); };
    document.addEventListener('visibilitychange', weg);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.RESUME, this.ausruesten, this);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.anordnen, this);
      document.removeEventListener('visibilitychange', weg);
    });
    this.anordnen();
    this.schritt(0);
    if (los) this.starten();
    else if (this.landWahl > 0) this.setzeLand(this.landWahl);
  }

  ausruesten() {
    this.pferd = meinPferd(); this.reiter = meinReiter(); this.schmuck = meinSchmuck();
    for (const h of this.hindernisse) if (!h.fertig) maleLinie(h.linie, this.linieVor(h.rollt));
    this.zeigeStand();
  }
  // Absprung so weit vor dem Hindernis, dass der höchste Punkt genau darüber liegt. Ein rollender Ballen kommt einem entgegen.
  absprung(rollt = 0) { return this.pferd.sprung / 2 * (1 + rollt / this.tempo); }
  linieVor(rollt) { return WERTE.huf - this.absprung(rollt); }   // Lage der Linie relativ zum Hindernis

  // ----- Welt -----
  landschaft() {
    this.himmelBild = this.add.graphics().setDepth(-2);
    const sonne = this.sonne = this.add.graphics({ x: 700, y: ART.sonne ? 96 : 40 }).setDepth(0), sr = ART.sonne || 34;
    if (!ART.strich) for (const [m, a] of [[2.1, .13], [1.5, .2]]) { sonne.fillStyle(0xfff6d0, a); sonne.fillCircle(0, 0, sr * m); }
    sonne.fillStyle(0xfff6d0); sonne.fillCircle(0, 0, sr);
    this.ballons = [[260, 40, .9], [1150, 74, .6]].map(([x, y, m]) => this.add.image(x, y, 'ballon').setScale(m / 2).setDepth(1.5).setData({ m, y }));
    this.voegel = this.add.graphics().setDepth(1.8); this.voegelX = 900;
    this.wind = this.add.graphics().setDepth(455);
    this.wolken = [[120, 60, .9], [430, 38, .6], [820, 80, .75], [1080, 50, .5]].map(([x, y, m]) => this.add.image(x, y, 'wolke').setScale(m / 2).setDepth(1).setData('m', m));
    const fern = (bild, y, h, tiefe) => [0, 1].map(i => this.add.tileSprite(480, y, 2500, h, bild + '0').setScale(.5).setDepth(tiefe + i * .1).setAlpha(1 - i));
    this.berge = fern('berge', 140, 380, 2); this.huegel = fern('huegel', 195, 340, 3);
    this.wiese = this.add.graphics().setDepth(4);
    const g = this.add.graphics().setDepth(4.5), W = [-520, 1000];
    const streifen = (z1, z2, farbe) => eck(g, farbe, [ort(W[0], z1), ort(W[1], z1), ort(W[1], z2), ort(W[0], z2)]);
    this.faerben(0, 0, 1);
    [STIL.sand, STIL.sandHell, STIL.sand].forEach((f, z) => streifen(z - .5, z + .5, f));
    g.lineStyle(3, 0xb98f52); 
    for (const z of [-.5, 2.5]) { const a = ort(W[0], z), b = ort(W[1], z); g.lineBetween(a.x, a.y, b.x, b.y); }
    g.lineStyle(3, STIL.weiss);
    for (const z of [.5, 1.5]) { const a = ort(W[0], z), b = ort(W[1], z); g.lineBetween(a.x, a.y, b.x, b.y); }
    // weißer Zaun hinten
    const zaun = this.add.graphics().setDepth(40); zaun.lineStyle(4, STIL.weiss);
    for (const h of [14, 26]) { const a = ort(W[0], -.62, h), b = ort(W[1], -.62, h); zaun.lineBetween(a.x, a.y, b.x, b.y); }
    const setze = (bild, s, z, m, tiefe, lauf, art) => this.streu.push({ art, nr: this.streu.length, hub: bild === 'zuschauer' ? 1 : 0, o: this.add.image(0, 0, bild).setOrigin(.5, 1).setScale(m / 2).setDepth(tiefe), s, z, lauf });
    const L = 1400, r = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 14; i++) this.streu.push({ o: this.add.rectangle(0, 0, 6, 32, ART.strich ? ART.linie(STIL.weiss) : F(STIL.weiss)).setOrigin(.5, 1).setDepth(41), s: i * 100, z: -.62, lauf: L });
    const A = LAENDER[0], aus = (l, i) => l[i % l.length];
    for (let i = 0; i < 12; i++) { const z = r(-1.3, -.85); setze(aus(A.baum, i), i * 116 + r(-30, 30), z, r(.7, 1), 20 + z * 10, L, 'baum'); }
    for (let i = 0; i < 8; i++) setze(aus(A.busch, i), i * 175 + r(-30, 30), -.72, .75, 38, L, 'busch');
    for (let i = 0; i < 24; i++) setze('gras', i * 58 + r(-20, 20), r(2.6, 5), 1, 420, L, 'gras');
    for (let i = 0; i < 10; i++) { const z = r(2.85, 4.8); setze(aus(A.blume, i), i * 140 + r(-40, 40), z, 1.05 + (z - 2.8) * .12, 430 + z * 4, L, 'blume'); }
    for (let i = 0; i < 32; i++) setze('spur', i * 43.7 + r(-10, 10), Math.floor(r(0, 3)) + r(-.35, .35), 1, 10, L);
  }

  faerben(von, nach, t) {                          // Himmel und Wiesen von einer Landschaft zur nächsten
    const A = LAENDER[von], B = LAENDER[nach], W = [-520, 1000], g = this.wiese.clear();
    const streifen = (z1, z2, f) => eck(g, f, [ort(W[0], z1), ort(W[1], z1), ort(W[1], z2), ort(W[0], z2)]);
    const [oben, unten] = ART.himmel(mixFarbe(A.himmel, B.himmel, t)), h = this.himmelBild.clear();
    this.cameras.main.setBackgroundColor(oben);
    h.fillLinearGradient(0, -110, 0, 210, [oben, unten]); h.fillRect(-130, -110, 1220, 330);
    streifen(-1.35, -.5, mixFarbe(A.hinten, B.hinten, t)); streifen(2.5, 7, mixFarbe(A.vorn, B.vorn, t));
  }
  reiseNach(n) {
    const alt = this.land; this.land = n;
    this.laender.add(alt).add(n); if (this.laender.size === LAENDER.length) erfolg('welt');
    for (const e of [this.berge, this.huegel]) {
      const name = e === this.berge ? 'berge' : 'huegel';
      e[0].setTexture(name + alt).setAlpha(1); e[1].setTexture(name + n).setAlpha(0);
    }
    this.tweens.addCounter({ from: 0, to: 1, duration: 3000, onUpdate: tw => { const t = tw.getValue(); this.faerben(alt, n, t); this.berge[1].setAlpha(t); this.huegel[1].setAlpha(t); }, onComplete: () => { for (const [e, name] of [[this.berge, 'berge'], [this.huegel, 'huegel']]) { e[0].setTexture(name + n); e[1].setAlpha(0); } } });
    this.streueFlocken();
  }
  streueFlocken() {
    this.flocken?.stop(); this.flocken = null;
    const farben = LAENDER[this.land].flocken?.map(c => ART.id === 'neon' ? leuchte(c) : F(c));
    if (farben && !RUHIG) this.flocken = this.add.particles(0, 0, 'punkt', { x: { min: BILD.l, max: BILD.r + 250 }, y: BILD.o - 10, speedX: { min: -150, max: -70 }, speedY: { min: 60, max: 110 }, lifespan: 8000, frequency: 170, scale: { min: .2, max: .45 }, rotate: { min: 0, max: 360 }, tint: farben }).setDepth(480);
  }

  setzeLand(n) {                                   // sofort, ohne Übergang
    this.land = n; this.faerben(n, n, 1);
    for (const e of this.berge) e.setTexture('berge' + n); for (const e of this.huegel) e.setTexture('huegel' + n);
    for (const d of this.streu) this.kleide(d);
    this.streueFlocken();
  }
  kleide(d) {
    if (!d.art) return;
    const w = LAENDER[this.land][d.art], b = Array.isArray(w) ? w[d.nr % w.length] : w;
    d.o.setTexture(b); d.hub = b === 'zuschauer' ? 1 : 0;
  }

  reihe() {                                        // eine neue Hindernisreihe, davor Münzen
    const n = ++this.reihen, allein = !this.rennen.reihen, v = this.tempo, L = this.pferd.sprung, s = this.naechste, wahl = Phaser.Utils.Array.Shuffle([0, 1, 2]);
    if (this.landWahl < 0 && n % WERTE.landWechsel === 0) this.reiseNach((this.land + 1) % LAENDER.length);
    if (allein) this.steigern(n);
    const arten = ['stangen', 'kreuz', 'graben', 'moehren', 'stroh', 'waesche', 'mauer', 'stifte'].slice(0, Math.min(8, 2 + Math.floor(n / 3)));
    // Schweres: Doppelsprung, breiter Graben, rollender Strohballen
    const schwer = n > (allein ? WERTE.neues : this.rennen.schwer || 999) && Math.random() < (allein ? .5 : .28) ? Phaser.Utils.Array.GetRandom(['doppel', 'breit', 'rolle']) : '';
    const zufall = Math.random();
    const viele = n < 5 ? 1 : n < 12 ? (zufall < .45 ? 2 : 1) : zufall < .3 ? 3 : zufall < .75 ? 2 : 1;
    const bahnen = n === 1 ? [1] : wahl.slice(0, viele);
    const weiter = schwer === 'doppel' ? L + v * .5 : 0; this.reihenS.push(s);
    bahnen.forEach((b, i) => this.hindernis(s, b, !i && schwer && !weiter ? schwer : Phaser.Utils.Array.GetRandom(weiter && !i ? ['stangen', 'stifte', 'moehren'] : arten)));
    if (weiter) this.hindernis(s + weiter, bahnen[0], 'kreuz');
    // Münzbogen über dem ersten Hindernis: liegt genau auf der Sprungparabel
    if (schwer !== 'rolle') for (let i = 1; i < 6; i++) { const u = i / 6; this.muenze(s + (u - .5) * L, bahnen[0], 36 + 4 * this.pferd.hoch * u * (1 - u)); }
    const abstand = weiter + L + v * Math.max(allein ? Math.max(.62, WERTE.luftMin - Math.max(0, n - WERTE.neues) * .004) : WERTE.luftMin, WERTE.luft - n * .012) + Math.random() * 170;
    const frei = abstand - weiter - L - 90, m = Math.min(7, Math.floor(frei / 46));
    let b = Phaser.Math.Between(0, 2); const kurve = Math.random() < .4 ? (b === 2 ? -1 : b === 0 ? 1 : Phaser.Math.RND.sign()) : 0;
    for (let i = 0; i < m; i++) this.muenze(s + weiter + L / 2 + 60 + i * 46, b + (kurve && i > m / 2 ? kurve : 0), 22);
    this.naechste = s + abstand;
    if (this.rennen.reihen && n >= this.rennen.reihen) this.baueZiel(this.naechste);
  }
  steigern(n) {                                    // der lange Ritt bringt immer wieder etwas Neues
    if (n === WERTE.neues + 1) { this.ruf('Jetzt wird es knifflig!', STIL.linie, 40); KLANG.jubel(); }
    if (n === WERTE.daemmerung) { this.ruf('Es dämmert!', STIL.linie, 46); this.dunkle(); }
    if (n === WERTE.gewitter) { this.ruf('Gewitter!', STIL.linie, 46); this.regne(); }
  }
  dunkle() {
    erfolg('nacht');
    const neon = ART.id === 'neon', g = this.nacht = this.add.graphics().setDepth(1.2).setAlpha(0);
    g.roh = true; for (let i = 0; i < 46; i++) { g.fillStyle(0xfff6d0, .5 + i % 5 * .1); g.fillCircle(-150 + i * 211 % 1260, BILD.o + 6 + i * 97 % 150, 1 + i % 3 * .5); }
    g.fillStyle(0xfff6d0); g.fillCircle(790, BILD.o + 92, 26); g.fillStyle(0xe6d9a8); for (const [x, y, q] of [[782, 86, 5], [798, 99, 4], [795, 81, 3]]) g.fillCircle(x, BILD.o + y, q);
    this.tweens.add({ targets: this.sonne, y: this.sonne.y + 260, duration: 7000, ease: 'Sine.In' });
    this.schleier = this.add.rectangle(480, 270, 2600, 1700, 0x141b45).setDepth(486).setAlpha(0);
    this.tweens.add({ targets: g, alpha: 1, duration: 6000 }); this.tweens.add({ targets: this.schleier, alpha: neon ? .12 : .4, duration: 6000 });
  }
  regne() {
    this.flocken?.stop(); this.regen = true;
    if (!RUHIG) this.add.particles(0, 0, 'regen', { x: { min: BILD.l, max: BILD.r + 260 }, y: BILD.o - 20, speedX: -260, speedY: 820, lifespan: 1100, frequency: 14, alpha: .55, rotate: 17, scale: { min: .3, max: .5 } }).setDepth(487);
    this.donnern();
  }
  donnern() {                                      // weiches Wetterleuchten in großen Abständen
    this.time.delayedCall(6000 + Math.random() * 7000, () => {
      if (this.modus !== 'ritt') return;
      if (!RUHIG) this.tweens.add({ targets: this.schleier, alpha: .22, duration: 260, yoyo: true, hold: 60 });
      for (let i = 0; i < 6; i++) this.time.delayedCall(500 + i * 120, () => ton({ von: 70 - i * 5, bis: 38, dauer: .35, form: 'sawtooth', laut: .07 - i * .009 }));
      this.donnern();
    });
  }
  hindernis(s, bahn, art) {
    const h = { s, bahn, art, t: null, fertig: false, zufall: [Math.random(), Math.random(), Math.random()], hinten: this.add.graphics().setDepth(120 + bahn * 100), vorn: this.add.graphics().setDepth(180 + bahn * 100), linie: this.add.graphics().setDepth(15) };
    h.rollt = art === 'rolle' ? 70 : 0; h.dreh = 0;
    maleHindernis(h.hinten, h.vorn, art, null, h.zufall); maleLinie(h.linie, this.linieVor(h.rollt));
    this.hindernisse.push(h);
  }
  baueZiel(s) {
    const g = this.add.graphics().setDepth(16), v = this.add.graphics().setDepth(395), h = this.add.graphics().setDepth(45);
    for (let i = 0; i < 18; i++) for (let k = 0; k < 2; k++) eck(g, (i + k) % 2 ? STIL.tinte : STIL.weiss, [nah(k * 16, -.5 + i / 6), nah(k * 16 + 16, -.5 + i / 6), nah(k * 16 + 16, -.5 + (i + 1) / 6), nah(k * 16, -.5 + (i + 1) / 6)]);
    const mast = (b, z) => { const a = nah(0, z), o = nah(0, z, 190); glied(b, STIL.weiss, a.x, a.y, 6, o.x, o.y, 5); };
    mast(h, -.62); mast(v, 2.6);
    const A = nah(0, -.62, 190), B = nah(0, 2.6, 190);
    eck(v, STIL.gefahr, [A, B, { x: B.x, y: B.y + 40 }, { x: A.x, y: A.y + 40 }]);
    const t = schrift(this, 0, 0, 'ZIEL', 30, STIL.weiss, 'titel').setDepth(396).setRotation(Math.atan2(B.y - A.y, B.x - A.x));
    this.ziel = { s, teile: [g, h, v], t, tx: (A.x + B.x) / 2, ty: (A.y + B.y) / 2 + 20 };
  }
  muenze(s, bahn, h) { this.muenzen.push({ s, bahn, h, o: this.add.image(-99, 0, 'muenze' + bahn).setScale(.42).setDepth(130 + bahn * 100) }); }

  // ----- Anzeige -----
  anzeigen() {
    const oben = 900, bild = (x, y, f) => { const g = this.add.graphics({ x, y }).setDepth(oben); f(g); return g; };
    const klick = (g, x, y, w, h, tun) => g.setInteractive(new Phaser.Geom.Rectangle(x, y, w, h), Phaser.Geom.Rectangle.Contains).on('pointerdown', (p, a, b, e) => { e.stopPropagation(); tun(); });
    klick(this.zahnrad = bild(38, 36, maleZahnrad), -30, -30, 60, 60, () => this.oeffnen('Einstellungen'));
    klick(this.stallBild = bild(98, 36, maleStall), -30, -30, 60, 60, () => this.oeffnen('Stall'));
    this.pfeile = bild(64, 446, g => { g.fillStyle(STIL.tinte, .12); g.fillRoundedRect(-52, -86, 104, 172, 28); malePfeil(g, 1, -10, 1.85); malePfeil(g, -1, 10, 1.85); });
    this.sprungKnopf = bild(884, 452, g => { g.fillStyle(STIL.himmel, .9); g.lineStyle(4, STIL.tinte); g.fillCircle(0, 0, 68); g.strokeCircle(0, 0, 68); malePfeil(g, 1, 27, 1.8); });
    this.textPunkte = schrift(this, 480, 36, '0', 44, STIL.weiss, 'titel', kontur).setDepth(oben);
    this.textSerie = schrift(this, 480, 72, '', 20, STIL.weiss, 'text', kontur).setDepth(oben);
    this.muenzBild = this.add.image(930, 32, 'muenze').setScale(.45).setDepth(oben);
    this.textMuenzen = schrift(this, 908, 32, '0', 28, STIL.weiss, 'text', kontur).setOrigin(1, .5).setDepth(oben);
    this.leben = this.add.graphics().setDepth(oben); this.leben.roh = true;
    stilUeberzug(this, 890);
    this.bahnBild = this.add.graphics().setDepth(oben); this.bahnBild.roh = true;
    this.hinweis = schrift(this, 480, 118, '', 26, STIL.weiss, 'text', kontur).setDepth(oben);
  }
  anordnen() {                                     // alles an die Ränder des Bildschirms rücken
    const { l, r, o, u } = BILD;
    kamera(this); this.pixelPasse?.();
    this.zahnrad.setPosition(l + 42, o + 40); this.stallBild.setPosition(l + 108, o + 40);
    this.pfeile.setPosition(l + 72, u - 96); this.sprungKnopf.setPosition(r - 92, u - 90);
    this.textPunkte.setPosition(480, o + 38); this.textSerie.setPosition(480, o + 76); this.hinweis.setPosition(480, o + 128); this.bahnBild.setPosition(480, o + 106);
    this.knoepfe?.forEach(k => k.setY(u - 62));
    this.muenzBild.setPosition(r - 32, o + 32); this.textMuenzen.setPosition(r - 54, o + 32);
    this.leben.setPosition(r - 960, o);
    for (const t of [this.textPunkte, this.textSerie, this.textMuenzen, this.hinweis]) t.setResolution(BILD.f);
  }
  zeigeStand() {
    this.textPunkte.setText(this.modus === 'titel' ? '' : this.gegner.length ? `Platz ${this.platz}` : zahl(this.punkte));
    this.textMuenzen.setText(zahl(Stand.muenzen));
    this.textSerie.setText(this.serie > 0 ? `Serie ${this.serie}, Münzen × ${this.malMuenzen()}` : '');
    const g = this.leben.clear(), n = this.erlaubt();
    if (this.modus !== 'titel' && n) for (let i = 0; i < n; i++) {     // jede heile Stange ist ein erlaubter Abwurf
      const x = 936 - i * 50, weg = i >= n - this.abwuerfe;
      if (weg) { g.lineStyle(2, STIL.tinte, .35); g.strokeRect(x - 42, 61, 40, 7); } else maleStange(g, { x: x - 38, y: 64 }, { x: x - 4, y: 64 }, 'rot');
    }
  }
  // Fehler, die nicht zählen: Pferd, volle Futterkrippe, Hufeisen. Beim Forever kommen die drei Abwürfe dazu.
  erlaubt() { return (this.rennen.reihen ? 0 : 3) + this.pferd.abwuerfe - 3 + this.geschuetzt; }
  malMuenzen() { return Math.min(this.pferd.muenzMax || WERTE.muenzMax, 1 + this.serie); }
  mal() { return Math.min(this.pferd.serieMax || WERTE.serieMax, 1 + this.serie); }
  ruf(text, farbe = STIL.weiss, gr = 42) {
    this.letzterRuf?.destroy();
    const t = this.letzterRuf = schrift(this, SICHT.x + 230, Math.max(BILD.o + 165, ort(0, this.z).y - 215), text, gr, farbe, 'titel', kontur).setDepth(950).setScale(.6);
    this.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.Out' });
    this.tweens.add({ targets: t, alpha: 0, y: t.y - 26, delay: 650, duration: 300, onComplete: () => t.destroy() });
  }
  titelbild() {
    this.titel = this.add.container(0, 0).setDepth(950);
    const a = schrift(this, 480, 150, 'HorseJumpingForever', 70, STIL.weiss, 'titel', { stroke: css(ART.rand), strokeThickness: 12 }).setAngle(-6.8);
    const best = bestwert('horsejumpingforever');
    this.titel.add(a);
    this.knoepfe = [['Rennen', 'Menue', STIL.gefahr], ['Pferd pflegen', 'Pflege', STIL.huegel], ['Pferdeshop', 'Stall', STIL.muenze], ['Erfolge', 'Erfolge', STIL.weiss], ['Stil', 'Stile', STIL.himmel]].map(([t, wo, f], i) => knopf(this, 108 + i * 186, BILD.u - 62, 176, 68, t, () => this.oeffnen(wo), f, 24));
    this.titel.add(this.knoepfe);
    this.pfeile.setVisible(false); this.sprungKnopf.setVisible(false);
    if (best) this.titel.add(schrift(this, 480, BILD.o + 40, `Bestwert ${zahl(best)}`, 20, STIL.weiss, 'text', kontur));
  }

  // ----- Steuerung -----
  steuerung() {
    const k = this.input.keyboard;
    if (k) {
      k.addCapture('UP,DOWN,SPACE');
      const an = (t, f) => k.on('keydown-' + t, e => { if (!e.repeat) f(); });
      an('UP', () => this.wechsel(-1)); an('W', () => this.wechsel(-1));
      an('DOWN', () => this.wechsel(1)); an('S', () => this.wechsel(1));
      an('SPACE', () => this.springen());
      an('P', () => this.oeffnen('Einstellungen')); an('ESC', () => this.oeffnen('Einstellungen'));
      an('M', () => { Klang.aus = !Klang.aus; Stand.ton = !Klang.aus; sichern(); });
    }
    this.input.addPointer(2);
    // großzügig: links unten Bahn wechseln, rechte Hälfte springen
    this.input.on('pointerdown', p => {
      if (this.modus !== 'ritt') return;
      if (p.worldX > 430 && p.worldY > BILD.o + 90) this.springen();
      else if (p.worldX < 330 && p.worldY > 200) this.wechsel(p.worldY < this.pfeile.y ? -1 : 1);
    });
  }
  oeffnen(was) { if (this.modus === 'ende') return; sichern(); this.scene.launch(was); this.scene.pause(); }
  starten() {
    this.modus = 'ritt'; this.titel.destroy(); this.knoepfe = null; this.naechste = 900;
    this.pfeile.setVisible(true); this.sprungKnopf.setVisible(true);
    if (!Stand.stileGeritten.includes(ART.id)) Stand.stileGeritten = [...Stand.stileGeritten, ART.id];
    if (Stand.stileGeritten.length === STILE.length) erfolg('kunst');
    const R = this.rennen = { ...meinRennen() };
    if (R.laeufe) { Stand.cup ??= { lauf: 0, punkte: [0, 0, 0, 0] }; Object.assign(R, R.laeufe[Stand.cup.lauf]); }
    this.tempo = R.tempo;
    if (this.landWahl > 0) this.setzeLand(this.landWahl); else if (R.land) this.setzeLand(R.land);
    auftraegeNeu();
    // Boni gelten für diesen einen Ritt: gute Pflege und eingepackte Helfer
    const mit = {};
    for (const h of HELFER) if (!h.fest && Stand.dabei[h.id] && Stand.helfer[h.id] > 0) { Stand.helfer[h.id]--; mit[h.id] = true; if (!Stand.helfer[h.id]) Stand.dabei[h.id] = false; }
    this.geschuetzt = (gepflegt('satt') ? 1 : 0) + (mit.hufeisen ? 1 : 0);
    this.muenzFaktor = (gepflegt('sauber') ? 1.25 : 1) * (mit.doppelt ? 2 : 1);
    this.weit = gepflegt('hufe') ? 1.3 : 1; this.magnet = !!mit.magnet;
    this.gegner = (this.rennen.gegner || []).map((G, i) => ({ ...G, ...GEGNER[i], tempo: G.tempo + (R.bonus || 0), s: 90 - i * 110, bahn: [0, 2, 1][i], z: [0, 2, 1][i], u: null, phase: i * 2, takt: Math.random() * 6, stolpern: 0, boost: 0, o: this.add.graphics(), schatten: this.add.ellipse(0, 0, 100, 16, STIL.tinte, .22).setDepth(20), anteil: 0 }));
    this.meinAnteil = 0; this.platz = this.gegner.length + 1; sichern();
    this.zeigeStand(); KLANG.wiehern();
    if (R.laeufe) this.ruf(`Lauf ${Stand.cup.lauf + 1} von 3`, STIL.linie, 46);
    this.hinweis.setText(FINGER ? 'Pfeile links: Bahn wechseln' : 'Pfeile hoch und runter: Bahn wechseln');
  }
  wechsel(d) {
    if (this.modus !== 'ritt') return;
    this.druck(this.pfeile);
    if (this.u !== null) { this.wunschBahn = d; return; }
    const neu = Phaser.Math.Clamp(this.bahn + d, 0, 2);
    if (neu !== this.bahn && ++this.wechselZahl >= 40) erfolg('zickzack');
    this.bahn = neu;
  }
  druck(o) { this.tweens.add({ targets: o, scale: { from: .88, to: 1 }, duration: 140 }); }
  springen() {
    if (this.modus === 'titel') return this.oeffnen('Menue');
    if (this.modus !== 'ritt') return;
    this.druck(this.sprungKnopf);
    if (this.u !== null) { this.wunschSprung = .13; return; }
    this.spruenge++; this.u = 0; this.sprungArt = ''; this.wunschSprung = 0;
    KLANG.absprung(); this.staub.explode(8, SICHT.x - 30, ort(0, this.z).y);
    const L = this.pferd.sprung, h = this.hindernisse.find(h => !h.fertig && h.bahn === this.bahn && Math.abs(h.s - this.absprung(h.rollt)) < L / 2 + 60);
    if (!h) { if (++this.grundlos >= 10) erfolg('huepf'); return; }
    const fehler = h.s - this.absprung(h.rollt);                    // >0 zu früh, <0 zu spät
    const fenster = Math.max(WERTE.perfekt, this.tempo * WERTE.perfektZeit) * this.pferd.perfekt * this.weit;
    this.sprungArt = Math.abs(fehler) <= fenster ? 'perfekt' : fehler > 0 ? 'früh' : 'spät';
    if (this.sprungArt === 'perfekt') { this.ruf('Perfekt!', STIL.linie); KLANG.perfekt(); this.tweens.add({ targets: h.linie, alpha: 0, duration: 260 }); }
  }

  // ----- Ablauf -----
  update(_, ms) {
    let dt = Math.min(ms, 50) / 1000;
    stilTakt(this, dt);
    // schwaches Gerät: nach zwei zähen Sekunden mit weniger Pixeln weiter
    this.zaeh = ms > 26 ? (this.zaeh || 0) + dt : Math.max(0, (this.zaeh || 0) - dt * 2);
    if (this.zaeh > 2 && schaerfe > .5) { this.zaeh = 0; schaerfe -= .25; einpassen(); }
    if (this.halt > 0) { this.halt -= dt; return; }
    this.schritt(dt);
  }
  hoehe(u = this.u) { return u === null ? 0 : 4 * this.pferd.hoch * u * (1 - u); }

  schritt(dt) {
    this.zeit += dt;
    this.stolpern = Math.max(0, this.stolpern - dt);
    if (this.modus === 'ende') { this.tempo = Math.max(0, this.tempo - (this.siegt ? 620 : 420) * dt); if (this.tempo < 20) this.steht = (this.steht || 0) + dt; }
    this.schub = Math.max(0, this.schub - dt);
    const v = this.tempo * (this.stolpern ? .62 : 1) * (this.gegner.length ? (this.schub ? 1.18 : 1) * (this.pferd.flink || 1) : 1), weg = v * dt;
    this.strecke += weg;
    this.z += Phaser.Math.Clamp(this.bahn - this.z, -WERTE.bahnTempo * dt, WERTE.bahnTempo * dt);

    if (this.u !== null) {
      this.u += weg / this.pferd.sprung;
      if (this.u >= 1) {
        this.u = null; this.gelandet = 1; KLANG.landung(); this.staub.explode(16, SICHT.x, ort(0, this.z).y);
        if (this.wunschBahn) { this.wechsel(this.wunschBahn); this.wunschBahn = 0; }
        if (this.wunschSprung > 0) this.springen();
      }
    } else if (this.modus !== 'ende' || this.tempo > 20) {
      this.phase += weg / 34;
      const takt = Math.floor(this.phase / (Math.PI / 2));
      if (takt !== this.takt) { this.takt = takt; if (this.modus === 'ritt') KLANG.huf(takt); if (takt % 2 === 0 && this.tempo > 100) this.staub.explode(2, SICHT.x - 34 + takt % 4 * 26, ort(0, this.z).y); }
    }
    this.wunschSprung -= dt; this.gelandet = Math.max(0, this.gelandet - dt * 4.5); this.atmen(dt);

    if (this.modus === 'ritt') { this.naechste -= weg; this.reihenS = this.reihenS.map(s => s - weg); while (this.reihenS[0] < 0) { this.reihenS.shift(); this.weite++; } while (this.naechste < 1000 && !this.ziel) this.reihe(); }
    if (this.gegner.length) this.wettlauf(weg, dt);
    for (const h of this.hindernisse) this.pruefe(h, weg, dt);
    this.hindernisse = this.hindernisse.filter(h => h.s > -420 || (h.hinten.destroy(), h.vorn.destroy(), h.linie.destroy(), false));
    this.sammeln(weg);
    this.bewegeWelt(weg, dt);
    this.zeichne();
  }

  pruefe(h, weg, dt) {
    h.s -= weg;
    if (h.rollt && h.t === null && h.s < 700) { h.s -= h.rollt * dt; h.dreh -= h.rollt * dt / 24; if (h.s > -420) maleHindernis(h.hinten, h.vorn, h.art, null, h.zufall, h.dreh); }
    const p = ort(h.s, h.bahn);
    if (h.umgerannt && !h.fertig && h.s <= 0) {        // ein Gegner hat die Stangen schon geworfen
      if (this.modus === 'ritt' && h.bahn === Math.round(this.z) && this.u !== null) this.geschafft(h); else h.fertig = true;
    }
    for (const g of [h.hinten, h.vorn, h.linie]) g.setPosition(p.x, p.y);
    if (h.t !== null && h.t < 1.2) { h.t += dt; maleHindernis(h.hinten, h.vorn, h.art, h.t, h.zufall); }
    if (h.fertig || h.umgerannt) return;
    if (this.sprungArt !== 'perfekt' || this.u === null) h.linie.setAlpha(.6 + .4 * Math.sin(this.zeit * 9));
    if (this.modus !== 'ritt') return;
    const H = HINDERNISSE[h.art], hier = h.bahn === Math.round(this.z), rand = H.weit;
    if (hier && this.u === null && h.s < WERTE.huf + 8 + rand && h.s > -rand) return this.abwurf(h);
    if (h.s > 0) return;
    if (!hier) { h.fertig = true; return; }
    const luft = d => this.hoehe(this.u + d / this.pferd.sprung);
    const frei = this.u !== null && (rand ? this.u - rand / this.pferd.sprung > 0 && this.u + rand / this.pferd.sprung < 1 && Math.min(luft(-rand), luft(rand)) > 12 : luft(0) >= H.hoch + WERTE.hufRand);
    frei ? this.geschafft(h) : this.abwurf(h);
  }
  geschafft(h) {
    h.fertig = true;
    const perfekt = this.sprungArt === 'perfekt';
    if (perfekt) { this.serie++; this.bestSerie = Math.max(this.bestSerie, this.serie); } else { this.serie = Math.floor(this.serie / 2); this.ruf('Gut', STIL.weiss, 32); }
    if (perfekt) { this.schub = 1.1; this.perfekte++; }
    this.sauber[h.art] = (this.sauber[h.art] || 0) + 1;
    erfolg('erster'); if (this.serie >= 10) erfolg('serie10'); if (this.serie >= 25) erfolg('serie25');
    if (perfekt && this.serie % 5 === 0) { KLANG.jubel(); this.ruf(`${this.serie} in Folge!`, STIL.linie, 46); this.jubelZeit = 1.6; }
    this.punkte += perfekt ? WERTE.punktePerfekt * this.mal() : WERTE.punkteGut;
    if (!this.gegner.length) { if (this.punkte >= 1000) erfolg('punkte1'); if (this.punkte >= 5000) erfolg('punkte5'); if (this.tempo >= WERTE.tempoMax - 50) erfolg('tempo'); }
    this.weiter();
  }
  abwurf(h) {
    zaehle('abriss'); if (h.art === 'moehren') zaehle('moehren'); if (h.art === 'graben' || h.art === 'breit') zaehle('nass'); if (h.art === 'waesche') zaehle('waesche');
    h.fertig = true; h.t = 0; h.linie.setVisible(false);
    this.serie = 0; this.abwuerfe++; this.halt = .08; this.schub = 0;
    const rennen = this.gegner.length > 0, verziehen = rennen && this.abwuerfe <= this.erlaubt();
    this.stolpern = !rennen ? .5 : verziehen ? .35 : 1.4;
    this.ruf(this.u === null && this.sprungArt !== 'früh' ? 'Abwurf!' : this.sprungArt === 'früh' ? 'Zu früh!' : 'Zu spät!', 0xff8a70);
    this.sprungArt = '';
    KLANG.stangen();
    if (h.art === 'graben' || h.art === 'breit') { KLANG.platsch(); this.spritzer.explode(26, SICHT.x + 30, ort(30, h.bahn).y); }
    if (!RUHIG) this.cameras.main.shake(140, .005);
    this.weiter();
    if (!rennen && this.abwuerfe >= this.erlaubt()) this.beenden();
  }
  weiter() {
    // nach dem ersten Höchsttempo geht es im Forever langsam weiter bis 820
    this.tempo = this.tempo < WERTE.tempoMax ? Math.min(WERTE.tempoMax, this.tempo + WERTE.tempoPlus) : this.rennen.reihen ? this.tempo : Math.min(820, this.tempo + 1.5);
    auftraegePruefen(this);
    this.tweens.add({ targets: this.textPunkte, scale: { from: 1.25, to: 1 }, duration: 180 });
    this.hinweis.setText(''); this.pfeile.setScale(1); this.sprungKnopf.setScale(1);
    this.zeigeStand();
  }
  // ----- Konkurrenz -----
  wettlauf(weg, dt) {
    const L = 330, nah2 = (a, b) => Math.abs(a - b) < 135;
    for (const g of this.gegner) {
      g.takt += dt; g.stolpern = Math.max(0, g.stolpern - dt);
      // Gummiband: wer weit voraus ist, wartet ein wenig, wer weit hinten liegt, holt auf
      const eng = nah2(g.s, 0) && Math.abs(g.z - this.z) < .6;   // kein Platz zum Ausweichen: Abstand halten
      const band = eng ? (g.s < 0 ? .84 : 1.14) : g.s > 420 ? .95 : g.s < -260 ? 1.05 : 1;
      const v = (this.modus === 'ende' ? this.rennen.tempo * .8 : this.tempo * g.tempo * band * (1 + .03 * Math.sin(g.takt * .7))) * (g.stolpern ? .62 : 1);
      g.s += v * dt - weg;
      g.gelandet = Math.max(0, (g.gelandet || 0) - dt * 4);
      if (g.u !== null) { g.u += v * dt / L; if (g.u >= 1) { g.u = null; g.gelandet = 1; } } else g.phase += v * dt / 34;
      for (const h of this.hindernisse) {
        if (h.bahn !== Math.round(g.z) || h.umgerannt || h.t !== null) continue;
        const d = h.s - g.s;
        if (g.u === null && d > 0 && d <= L / 2 && !h['von' + g.name]) { h['von' + g.name] = true; if (Math.random() < g.patzer) g.patzt = h; else g.u = 0; }
        if (g.patzt === h && d < 48) { g.patzt = null; h.umgerannt = true; h.t = 0; h.linie.setVisible(false); g.stolpern = .8; if (Math.abs(g.s) < 600) KLANG.stangen(); }
      }
      // Ausweichen, damit nie zwei Pferde ineinander laufen
      const andere = this.gegner.filter(a => a !== g), voll = b => (b === this.bahn && nah2(g.s, 0)) || andere.some(a => a.bahn === b && nah2(a.s, g.s)) || this.hindernisse.some(h => h.bahn === b && h.t === null && h.s - g.s > -60 && h.s - g.s < L / 2 + 70);
      if (g.u === null && !g.patzt && g.bahn === Math.round(g.z) && ((g.bahn === this.bahn && nah2(g.s, 0)) || andere.some(a => a.bahn === g.bahn && nah2(a.s, g.s)))) {
        const frei = [g.bahn - 1, g.bahn + 1].filter(b => b >= 0 && b <= 2 && !voll(b)); if (frei.length) g.bahn = frei[Math.floor(Math.random() * frei.length)];
      }
      g.z += Phaser.Math.Clamp(g.bahn - g.z, -4 * dt, 4 * dt);
      const sicht = g.s > -420 && g.s < 900; g.o.setVisible(sicht); g.schatten.setVisible(sicht);
      if (!sicht) continue;
      const u = g.u, h = u === null ? 0 : 420 * u * (1 - u), p = ort(g.s, g.z, h), b = ort(g.s, g.z);
      const H = rittHaltung(g.phase, u, Phaser.Math.Clamp((v - 330) / 260, 0, 1), this.zeit + g.takt);
      H.stauch = 4 * Math.sin(g.gelandet * Math.PI); if (g.stolpern) { H.kopf -= .35; H.maul = .7; H.ohr = -.9; }
      g.jubel = mix(g.jubel || 0, this.modus === 'ende' && g === this.sieger ? 1 : 0, .08); H.jubel = g.jubel;
      malePferd(g.o, g.P, g.R, g.phase, u, false, { haltung: H });
      g.o.setPosition(p.x, p.y).setDepth(148 + g.z * 100).setRotation(-Math.atan(SICHT.steigung) - (u === null ? 0 : Math.atan(420 * (1 - 2 * u) / L) * .45) + (g.stolpern ? .06 * Math.sin(g.stolpern * 14) : 0));
      g.schatten.setPosition(b.x, b.y).setRotation(-.12);
    }
    if (this.modus !== 'ritt') return;
    const platz = 1 + this.gegner.filter(g => g.s > 0).length;
    if (platz !== this.platz) { this.platz = platz; this.zeigeStand(); }
    if (this.ziel && this.ziel.s <= 0) return this.beenden();
    // Streckenanzeige
    const N = this.rennen.reihen, ziel = this.ziel ? this.ziel.s : this.naechste + (N - this.reihen) * 700, ganz = 900 + N * 700;
    const g = this.bahnBild.clear(), x = s => -150 + 300 * Phaser.Math.Clamp(1 - (ziel - s) / ganz, 0, 1);
    g.fillStyle(STIL.tinte, .55); g.fillRoundedRect(-160, -7, 320, 14, 7);
    g.fillStyle(STIL.weiss); g.fillRect(150, -10, 3, 20); g.fillStyle(STIL.gefahr); g.fillRect(153, -10, 12, 9);
    for (const a of this.gegner) { g.fillStyle(a.R.jacke); g.fillCircle(x(a.s), 0, 6.5); }
    this.meinAnteil += (x(0) - this.meinAnteil) * Math.min(1, dt * 3 + (this.meinAnteil ? 0 : 1));
    g.fillStyle(STIL.weiss); g.fillCircle(this.meinAnteil, 0, 9.5); g.fillStyle(this.reiter.jacke); g.fillCircle(this.meinAnteil, 0, 7);
  }

  beenden() {
    this.modus = 'ende'; KLANG.wiehern();
    if (this.gegner.length) {
      const p = pflegeVon(this.pferd.id), id = this.rennen.id;
      if (this.platz === 1) { if (id !== 'meister') erfolg(id === 'gross' ? 'gross' : 'sieg'); if (p.sauber < .2 && p.hufe < .2) erfolg('muffel'); }
      if (!this.abwuerfe && this.spruenge) erfolg('nullfehler'); if (!this.spruenge) erfolg('flach');
      if (id === 'gross' && this.platz === 4) erfolg('letzter');
    }
    Stand.tausch = true;
    const pflege = pflegeVon(this.pferd.id);         // nach dem Ritt ist das Pferd hungrig und staubig
    for (const p of PFLEGE) pflege[p.id] = Math.max(0, pflege[p.id] - verbrauch(p.id));
    if (this.gegner.length) {
      const platz = this.platz; let preis = this.rennen.preis[platz - 1], cup = null;
      auftraegePruefen(this, platz);
      if (this.rennen.laeufe) { cup = cupWerten([0, 1, 2, 3].sort((a, b) => (b ? this.gegner[b - 1].s : 0) - (a ? this.gegner[a - 1].s : 0))); preis = cup.preis; }
      else { Stand.muenzen += preis; Stand.plaetze[this.rennen.id] = Math.min(Stand.plaetze[this.rennen.id] || 9, platz); sichern(); }
      this.ruf(platz === 1 ? 'Sieg!' : `Platz ${platz}`, STIL.linie, 54); if (platz === 1) { KLANG.jubel(); this.jubelZeit = 5; this.siegt = true; }
      else this.sieger = this.gegner.reduce((a, b) => b.s > a.s ? b : a);
      this.zeigeStand();
      this.time.delayedCall(this.siegt ? 3300 : 1900, () => { this.scene.launch('Ende', { platz, preis, cup, verdient: this.verdient, serie: this.bestSerie, rennen: this.rennen.name }); this.scene.pause(); });
      return;
    }
    auftraegePruefen(this); sichern();
    const alt = bestwert('horsejumpingforever'), best = bestwert('horsejumpingforever', this.punkte);
    this.time.delayedCall(2000, () => { this.scene.launch('Ende', { punkte: this.punkte, best, neu: this.punkte > alt, verdient: this.verdient, serie: this.bestSerie, weite: this.weite }); this.scene.pause(); });
  }

  sammeln(weg) {
    const hoch = this.hoehe(), spur = this.magnet ? 1.5 : .5, weit = this.magnet ? 90 : this.pferd.zug ? 55 : 36;
    if (this.ziel) {
      this.ziel.s -= weg; const p = ort(this.ziel.s, 0);
      for (const t of this.ziel.teile) t.setPosition(p.x, p.y);
      this.ziel.t.setPosition(p.x + this.ziel.tx, p.y + this.ziel.ty);
    }
    this.muenzTon = Math.max(0, this.muenzTon - weg / 260);
    this.muenzen = this.muenzen.filter(m => {
      m.s -= weg;
      if (m.s < -340) { m.o.destroy(); return false; }
      const p = ort(m.s, m.bahn, m.h);
      m.o.setPosition(p.x, p.y).setScale(.42 * Math.abs(Math.cos(this.zeit * 3 + m.bahn)) + .06, .48);
      if (this.modus !== 'ritt' || Math.abs(m.s - 12) > weit || Math.abs(m.bahn - this.z) > spur || (!this.magnet && Math.abs(m.h - hoch - 38) > (this.pferd.zug ? 75 : 46))) return true;
      const wert = Math.round(WERTE.muenzwert * this.malMuenzen() * this.muenzFaktor);
      Stand.muenzen += wert; this.verdient += wert; this.zeigeStand();
      this.farben[m.bahn]++; if (Math.min(...this.farben) >= 20) erfolg('farben'); if (Stand.muenzen >= 10000) erfolg('sparen');
      KLANG.muenze(this.muenzTon++);
      m.o.setDepth(940).setScale(.48);
      this.tweens.add({ targets: m.o, x: this.muenzBild.x, y: this.muenzBild.y, scale: .3, duration: 380, ease: 'Quad.In', onComplete: () => m.o.destroy() });
      return false;
    });
  }

  bewegeWelt(weg, dt) {
    for (const d of this.streu) {
      d.s -= weg;
      if (d.s < -480) {
        d.s += d.lauf;
        this.kleide(d);
      }
      const p = ort(d.s, d.z); d.o.setPosition(p.x, p.y - d.hub * Math.abs(Math.sin(this.zeit * 5 + d.nr)) * (this.jubelZeit > 0 ? 10 : 2));
    }
    this.jubelZeit = Math.max(0, (this.jubelZeit || 0) - dt);
    if (this.modus === 'ritt' && this.hinweis.text) (this.zeigeKnopf || this.pfeile).setScale(1 + .07 * Math.sin(this.zeit * 8));
    for (const w of this.wolken) { w.x -= (weg * .03 + dt * 5) * w.getData('m'); if (w.x < -190) w.x += 1360; }
    for (const b of this.ballons) { b.x -= (weg * .05 + dt * 4) * b.getData('m'); b.y = b.getData('y') + 6 * Math.sin(this.zeit * .8 + b.getData('m') * 9); if (b.x < -190) b.x += 1500; }
    this.voegelX -= weg * .04 + dt * 26; if (this.voegelX < -260) this.voegelX = 1500;
    const vg = this.voegel.clear(); vg.lineStyle(2.4, STIL.tinte);
    for (let i = 0; i < 5; i++) { const x = this.voegelX + Math.abs(i - 2) * 20 + i * 5, y = 26 + (i - 2) * 11 + 3 * Math.sin(this.zeit * 2 + i), f = 5 * Math.sin(this.zeit * 9 + i * 1.3); vg.lineBetween(x - 9, y - f, x, y); vg.lineBetween(x, y, x + 9, y - f); }
    // Tempostreifen: Schub im Rennen oder sehr hohes Tempo
    const wd = this.wind.clear(), stark = this.modus !== 'ritt' ? 0 : this.gegner.length && this.schub ? .75 : this.tempo > 520 ? .4 : 0;
    if (stark) { const y0 = ort(0, this.z, this.hoehe()).y; for (let i = 0; i < 6; i++) { const q = (this.zeit * 2.6 + i * .37) % 1, x = SICHT.x - 60 - q * 190, l = 34 + i * 9; wd.lineStyle(2.5, STIL.weiss, stark * (1 - q)); wd.lineBetween(x, y0 - 14 - i * 17 + x * -.02, x - l, y0 - 14 - i * 17 + l * .12 - x * .02); } }
    for (const b of this.berge) b.tilePositionX += weg * .1;
    for (const b of this.huegel) b.tilePositionX += weg * .34;
    if (this.modus === 'ritt' && this.reihen && !this.punkte && !this.abwuerfe) {
      const h = this.hindernisse[0];
      if (h && h.s < 640) { this.hinweis.setText(FINGER ? 'An der leuchtenden Linie: Sprungknopf' : 'An der leuchtenden Linie: Leertaste'); this.zeigeKnopf = this.sprungKnopf; this.pfeile.setScale(1); }
    }
  }
  haltung() {                                      // wie das Pferd sich gerade hält
    const lauf = this.u !== null ? 1 : Phaser.Math.Clamp(this.tempo / 170, 0, 1), eile = Phaser.Math.Clamp((this.tempo - 330) / 260 + (this.gegner.length && this.schub ? .35 : 0), 0, 1);
    const H = rittHaltung(this.phase, this.u, eile * lauf, this.zeit);
    if (lauf < 1) { const r = ruhe(this.zeit); for (const s in r) if (typeof r[s] === 'number') H[s] = mix(r[s], H[s] || 0, lauf); H.zeit = this.zeit; }
    H.lauf = lauf; H.stauch = 5 * Math.sin(this.gelandet * Math.PI);
    if (this.stolpern) { const q = Math.min(1, this.stolpern * 4); H.kopf -= .42 * q; H.nase -= .2 * q; H.maul = .9 * q; H.ohr = -1; H.nuester = 1; }
    if (this.u !== null && this.sprungArt === 'perfekt') H.froh = 1;
    this.arm = mix(this.arm, this.modus !== 'titel' && this.jubelZeit > 0 && this.u === null && !this.stolpern ? 1 : 0, .12); H.jubel = this.arm;
    if (this.modus === 'ende') {
      const t = this.steht || 0;
      if (this.siegt) { H.steigen = t < 1.3 ? Math.sin(t / 1.3 * Math.PI) ** .7 : 0; H.maul = Math.max(H.maul, H.steigen * .8); H.froh = 1; if (t > 1.3) H.blick = weich((t - 1.3) * 4); }
      else { const q = weich(t * 1.5); H.kopf += .7 * q; H.nase -= .25 * q; H.atem = Math.sin(this.zeit * 6) * q * 1.6; H.maul = .25 * q; H.ohr = mix(H.ohr, -.4, q); }
    }
    return H;
  }
  atmen(dt) {                                      // Atemwolken: im Winter immer, sonst nach der Anstrengung
    this.atemZeit -= dt; if (this.atemZeit > 0 || this.modus === 'titel') return;
    const kalt = this.land === 3, muede = this.modus === 'ende' && this.steht > .2 && !this.siegt;
    if (!kalt && !muede) return;
    this.atemZeit = muede ? .75 : 1.05; const m = this.pferdBild.getWorldTransformMatrix().transformPoint(this.pferdBild.maul.x, this.pferdBild.maul.y);
    this.atem.setDepth(152 + this.z * 100).explode(4, m.x + 5, m.y);
  }
  zeichne() {
    const h = this.hoehe(), p = ort(0, this.z, h), b = ort(0, this.z), u = this.u;
    const stolper = this.stolpern ? Math.sin((.5 - this.stolpern) * 12.5) * .13 : 0;
    const winkel = -Math.atan(SICHT.steigung) - (u === null ? 0 : Math.atan(4 * this.pferd.hoch * (1 - 2 * u) / this.pferd.sprung) * .45) + stolper;
    const H = this.haltung(), steigen = H.steigen || 0, w2 = winkel + (u === null ? .025 * Math.sin(this.phase + .3) * H.lauf : 0) - .62 * steigen;
    malePferd(this.pferdBild, this.pferd, this.reiter, this.phase, u, false, { ...this.schmuck, haltung: H });
    // beim Steigen dreht sich alles um die Hinterhufe
    this.pferdBild.setPosition(p.x + (-34 + 34 * Math.cos(w2)) * steigen, p.y + 34 * Math.sin(w2) * steigen).setRotation(w2).setDepth(150 + this.z * 100);
    this.schatten.setPosition(b.x, b.y).setScale(1 - h / 300, 1 - h / 300).setRotation(-.12);
  }
}
