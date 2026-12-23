// Knödel King. Regeln und Ablauf. Die Bilder zeichnet grafik.js, Klänge kommen aus werkzeug.js.
// Gerechnet wird in Spielpunkten: 960 breit, 540 bis 720 hoch, je nach Form des Bildschirms.
// Alle Zeiten in Sekunden, Strecken in Spielpunkten. Die Preise stehen in KAUF und kommen vom Schülerbogen.
const WERTE = {
  tempo: 330, hacken: .5, schlagen: .35, griff: .35,
  maschine: 2.4, kneten: .6, ofen: 14, ofenSuper: 7, ofenPlatz: 5, ofenMehr: 5,
  chance: .2, bonusTaler: 5,
  fliegeLeben: 3, fliegeTempo: 135, fliegeSitzt: 1.6, fliegePause: 9, fliegenMax: 5, fliegenTisch: 100, fliegenAnteil: .02,   // je voller der Tisch, desto mehr Fliegen, und jede holt mindestens 2 %
 
  brummerAb: 5, brummerChance: .4, brummerLeben: 6, brummerTempo: 95, brummerBeute: 3, naschMax: 5, naschAnteil: .1,
  ersteLadungen: 2, ersteDauer: 8,        // die ersten Ladungen backen schneller, damit der erste Kauf bald kommt
  pumpen: .06, pumpenMax: 5, pumpe: .35   // Blasebalg: jeder Stoß spart 6 % der Backzeit, höchstens 30 %
};
const SCHLAG = { hand: { kraft: 1, weite: 75 }, klatsche: { kraft: 3, weite: 105 }, laser: { kraft: 6, weite: 230, alle: true } };
const KAUF = {
  feuer:    { bild: 'flammensymbol', gruppe: 0, preis: 10,  name: 'Super Feuer', text: 'Ofen doppelt so schnell' },
  mehr:     { bild: 'knoedel', gruppe: 0, preis: 20,  name: '5 mehr Knödel', text: '10 statt 5 im Ofen' },
  teig:     { bild: 'teig', gruppe: 1, preis: 20,  name: 'Super Knödelteig', text: '5 Knödel auf einmal' },
  zauber:   { bild: 'stern', gruppe: 1, preis: 50,  name: 'OP Verzauberung', text: '20 % Chance: 5 Taler' },
  karren:   { kapitel: 1, bild: 'karren', gruppe: 1, preis: 15, name: 'Handkarren', text: 'bringt Knödel allein zum Markt' },   // Zusatz, zählt nicht zu den neun vom Bogen
  klatsche: { bild: 'klatsche', gruppe: 2, preis: 10,  name: 'Fliegenklatsche', text: 'schlägt 3-mal so fest' },
  laser:    { bild: 'laser', gruppe: 2, preis: 100, name: 'Laserschwert', text: 'trifft alle, reicht weit' },
  gold:     { bild: 'gold', gruppe: 3, preis: 10,  name: 'Goldhacke', text: '5 Weizen', menge: 5 },
  dia:      { bild: 'dia', gruppe: 3, preis: 50,  name: 'Diahacke', text: '10 Weizen', menge: 10 },
  sichel:   { bild: 'sichel', gruppe: 3, preis: 100, name: 'Sichel', text: '100 Weizen', menge: 100 }
};
const GRUPPEN = ['Ofen', 'Maschine', 'Waffen', 'Hacken'];
const TREPPE = [[-90, -55], [-30, -23], [30, 9], [90, 41]];
// Clips: ding ist das Requisit, art bewegt den Knödel: (Zeit, Knödel, Requisit)
const CLIPS = [
  { konto: '@teigtyp', titel: 'Knödel fällt Treppe\nrunter (Teil 47)', farbe: 0x8fc7a8, ding: 'treppe', dy: 10,
    art(t, b) { const p = t * 1.6 % 5, i = Math.min(3, Math.floor(p)), u = Math.min(1, p - i), [x, y] = TREPPE[i], [nx, ny] = TREPPE[Math.min(3, i + 1)]; b.setPosition(x + (nx - x) * u, y - 31 + (ny - y) * u - 50 * Math.sin(u * Math.PI) * (i < 3)).gr(.7).setAngle(p * 90); } },
  { konto: '@langeweile_ofen', titel: '10 Stunden Teig\nbeim Ruhen zusehen', farbe: 0xe9b7a0, ding: 'uhr', dy: -100,
    art(t, b, d) { b.setPosition(0, 30).gr(1.3 + .06 * Math.sin(t * 1.3), 1.1 - .06 * Math.sin(t * 1.3)); d.setAngle(8 * Math.sin(t)); } },
  { konto: '@rund_und_stolz', titel: 'Dieser Knödel dreht sich.\nWarte bis zum Ende!', farbe: 0xa9b8e0, ding: 'stern', dy: -120,
    art(t, b, d) { b.setPosition(0, 0).gr(1.4).setAngle(t * 110); d.setAngle(-t * 40); } },
  { konto: '@weizenwissen', titel: '3 Fakten über Weizen.\nNummer 2: Weizen.', farbe: 0xf0d27a, ding: 'halm', dy: 0,
    art(t, b, d) { b.setPosition(-60, 40).gr(.9).setAngle(10 * Math.sin(t * 2)); d.setPosition(60, 0).setAngle(12 * Math.sin(t * 3)).gr(2); } },
  { konto: '@kloss.gegen.wand', titel: 'Knödel gegen Wand.\nWer gewinnt?', farbe: 0xc8a6cf, ding: 'wand', dy: -20,
    art(t, b, d) { const u = Math.abs(Math.sin(t * 2)); d.setX(110); b.setPosition(-90 + u * 145, 0).setAngle(u * 200).gr(u > .97 ? .7 : 1, u > .97 ? 1.15 : 1); d.setAngle(u > .97 ? 3 : 0); } },
  { konto: '@fliegenfan', titel: 'Knödel trifft Fliege.\nFliege gewinnt.', farbe: 0xb7d3a0, ding: 'brummer', dy: -90,
    art(t, b, d) { const h = Math.max(0, Math.sin(t * 1.2)) * 110; b.setPosition(0, 40 - h).gr(.9); d.setPosition(0, -48 - h + 6 * Math.sin(t * 20)); } },
  { konto: '@streamfliege', titel: 'LIVE: Ich esse Knödel.\nStunde 9', farbe: 0xf0b48a, ding: 'streamfliege', dy: -40,
    art(t, b, d) { d.setPosition(-20, -40 + 8 * Math.sin(t * 3)).gr(1.8).setAngle(4 * Math.sin(t * 2)); const u = t % 1.5 / 1.5; b.setPosition(120 - u * 130, 40 - u * 40).gr(.5 * (1 - u * .5)); } },
  { konto: '@faltanleitung', titel: 'So faltest du einen Knödel.\nSchritt 1: Geht nicht.', farbe: 0xe6c2c9, ding: null,
    art(t, b) { const u = Math.max(0, Math.sin(t * 2.4)); b.setPosition(0, u * 34).gr(1.4 + u * .4, 1.4 - u * .7); } },
  { konto: '@nur_noch_einer', titel: 'Nur noch ein Clip,\ndann höre ich auf', farbe: 0x9ccfd8, ding: 'minihandy', dy: -30,
    art(t, b, d) { d.setAngle(5 * Math.sin(t * 2)).gr(1.25); b.setPosition(-1000, 0); } }
];
const ORT = { maschine: 100, ofen: 255, feld: 600 };
const BRETT = 'knoedelking-stand', BESTZEIT = 'knoedelking-bestzeit', KAISERZEIT = 'knoedelking-kaiserzeit', FLIEGENTON = 'knoedelking-fliegenton';
const MASS = { hoehe: 540, boden: 400, tisch: 432 };
function messen() {
  const h = Math.round(Phaser.Math.Clamp(960 * innerHeight / Math.max(1, innerWidth), 540, 720));
  MASS.hoehe = h; MASS.boden = Math.round(400 + (h - 540) * .6); MASS.tisch = MASS.boden + 32;
}
const speicher = {
  lesen(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  schreiben(k, w) { try { localStorage.setItem(k, JSON.stringify(w)); } catch { /* ohne Speicher weiter */ } },
  weg(k) { try { localStorage.removeItem(k); } catch { /* egal */ } }
};
const FENSTER = { flaeche: '#fbf3df', text: '#2b2a33', knopf: '#ffffff', haupt: '#f0b429', hauptText: '#2b2a33', rand: '#8a5f38', schrift: 'Text, sans-serif' };
Spielstand.einrichten({ spiel: 'knoedelking', titel: 'Knödel King', schluessel: [BRETT, BESTZEIT, KAISERZEIT, 'knoedelking-orden', 'knoedelking-stil', FLIEGENTON],
  lohnt: d => !!(d[BRETT] || d[BESTZEIT] || Object.keys(JSON.parse(d['knoedelking-orden'] ?? '{}').da ?? {}).length),
  kurz: d => { const s = JSON.parse(d[BRETT] ?? 'null'), n = Object.keys(JSON.parse(d['knoedelking-orden'] ?? '{}').da ?? {}).length; return `${s ? `${Math.floor(s.taler)} Taler, ` : ''}${n} Orden`; },
  farben: FENSTER });
const fliegenTon = () => speicher.lesen(FLIEGENTON) !== false;
const zeitText = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const istTouch = matchMedia('(pointer: coarse)').matches;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hochkant = () => istTouch && innerHeight > innerWidth && !document.documentElement.classList.contains('hochkant');   // Klasse setzt handy.js
const schrift = (szene, x, y, t, groesse = 20, farbe = STIL.dunkel, mehr = {}) =>
  szene.add.text(x, y, t, { fontFamily: STIL.schrift, fontSize: groesse * STIL.groesser, fontStyle: 'bold', color: farbe, align: 'center', resolution: K, ...mehr }).setOrigin(.5);
const zahl = f => parseInt(f.slice(1), 16);
const gross = (szene, x, y, t, groesse, farbe, mehr) => schrift(szene, x, y, t, groesse, farbe, { fontFamily: STIL.titel, fontStyle: 'normal', ...mehr });
function knopf(szene, x, y, b, h, t, los, farbe = 'gold', groesse = 24) {
  const r = bild(szene, schild(szene, b, h, farbe), 0, 0), c = szene.add.container(x, y, [r, gross(szene, 0, 0, t, groesse)]);
  r.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { szene.tweens.add({ targets: c, scale: { from: .92, to: 1 }, duration: 160 }); los(); });
  c.flaeche = r; c.wort = c.list[1];
  return c;
}
// Oberfläche festhalten, wenn die Kamera wandert. Auch jedes Teil im Behälter, sonst treffen Finger nur in der Küche.
function halteFest(o) { o.setScrollFactor(0); o.list?.forEach(halteFest); }
function passe(text, breite) { return text.setScale(Math.min(1, breite / text.width)); }   // zu lange Wörter kleiner statt über den Rand
function kamera(szene) { szene.cameras.main.setOrigin(0, 0).setZoom(K).setBackgroundColor(FARBE.himmel); }
// Schloss auf dem Hügel: wächst mit jedem Kauf um ein Stück
const SCHLOSS = [['mauer', 0, 0, 75, 44], ['tor', 0, 0, 15, 34], ['turm', -66, 0, 17, 84], ['turm', 66, 0, 17, 84], ['haupt', 0, -22, 27, 116], ['dach', -66, -76, 20, 30], ['dach', 66, -76, 20, 30], ['knoedel', 0, -130, 27, 48], ['fahne', 0, -172, 4, 42]];
function schloss(szene, n) {
  const c = szene.schloss = szene.add.container(500, MASS.boden - 70), reihe = [4, 2, 3, 0, 1, 5, 6, 7, 8];
  c.stuecke = [];
  for (const i of reihe) { const [k, x, y, px, py] = SCHLOSS[i], b = bild(szene, 'schloss-' + k, x, y, px, py).setVisible(i < n); c.stuecke[i] = b; c.add(b); }
}
function landschaft(szene, stuecke = 0) {
  const b = MASS.boden;
  bild(szene, 'himmelbild', 0, 0, 10, 10).setCrop(0, 0, 1000 * K, (b + 50) * K);   // hinter dem Boden sieht man keinen Himmel
  const haengt = (n, x, y) => { const c = szene.add.container(x, 0, [szene.add.rectangle(0, 0, 1.5, y, STIL.faden).setOrigin(.5, 0), bild(szene, n, 0, y)]); return c; };
  szene.sonne = haengt('sonne', 845, 60 + b * .26);
  szene.wolken = [haengt('wolke', 330, b * .33), haengt('wolke', 590, b * .24)];
  bild(szene, 'huegel1', 480, b + 14, 500, 150);
  schloss(szene, stuecke); bild(szene, 'huegel2', 480, b + 20, 500, 120);
  szene.children.list.forEach(o => o.setScrollFactor(0));   // der Hintergrund bleibt beim Ortswechsel stehen
  bild(szene, 'boden', 480, b, 500, 0);
}
function pendeln(szene, t) { szene.sonne.rotation = Math.sin(t * .7) * .02; szene.wolken.forEach((w, i) => { w.rotation = Math.sin(t * .5 + i * 2) * .035; }); }
// Vorhang: zu = false öffnet beim Start einer Szene, zu = true schließt und wechselt dann.
function vorhang(szene, zu, danach) {
  if (szene.vorhangLaeuft && zu) return;
  szene.vorhangLaeuft = zu;
  const [a, e] = zu ? [-505, 0] : [0, -505], y = MASS.hoehe - 760;
  const l = bild(szene, 'vorhang', a, y, 0, 0).setDepth(900), r = bild(szene, 'vorhang', 960 - a, y, 500, 0).setDepth(900);
  l.setScrollFactor(0); r.setScrollFactor(0);
  ton({ form: 'rauschen', dauer: .5, laut: .04 });
  szene.tweens.add({ targets: l, x: e, duration: 520, ease: 'Sine.easeInOut' });
  szene.tweens.add({ targets: r, x: 960 - e, duration: 520, ease: 'Sine.easeInOut', onComplete: () => { if (zu) danach(); else { l.destroy(); r.destroy(); } } });
}

// Bäcker als Hampelmann. Gelenke: armL/armR mit .unten, beinL/beinR mit .unten; blick(1 | -1) dreht ihn um.
function baecker(szene, x, y) {
  const c = szene.add.container(x, y);
  const arm = px => { const u = szene.add.container(0, 29, [bild(szene, 'unterarm', 0, 0, 8, 4)]), a = szene.add.container(px, -111, [u, bild(szene, 'oberarm', 0, 0, 9, 7)]); a.unten = u; return a; };
  const bein = px => { const u = szene.add.container(0, 24, [bild(szene, 'unterbein', 0, 0, 10, 5)]), a = szene.add.container(px, -56, [u, bild(szene, 'oberbein', 0, 0, 10, 6)]); a.unten = u; return a; };
  c.beinL = bein(-11); c.beinR = bein(11); c.armL = arm(-31); c.armR = arm(31);
  c.bauch = szene.add.container(0, -66, [bild(szene, 'bauch', 0, 0, 23, 12)]); c.rumpf = bild(szene, 'rumpf', 0, -92); c.kopf = szene.add.container(0, -118, [bild(szene, 'kopf', 0, 0, 23, 60)]);
  c.werkzeug = bild(szene, 'anfang', 0, 26, 12, 6).setVisible(false); c.armR.unten.addAt(c.werkzeug, 0);
  c.add([c.beinL, c.beinR, bild(szene, 'huefte', 0, -55), c.bauch, c.armL, c.armR, c.kopf, c.rumpf]);
  c.blick = r => { c.setScale(r * Math.abs(c.scaleY), c.scaleY); c.rumpf.setFlipX(r < 0); };   // Aufschrift bleibt lesbar
  c.kleide = ohne => kleide(szene, c, ohne);
  c.nimm = w => {
    c.werkzeug.setVisible(w !== 'hand');
    if (w === 'hand') return;
    const px = { klatsche: 19, laser: 13, schaufel: 18, kanne: 24 }[w] ?? 12;
    c.werkzeug.setTexture(w); c.werkzeug.setOrigin((px + RAND) * K / c.werkzeug.width, (6 + RAND) * K / c.werkzeug.height);
  };
  c.kleide();
  return c;
}

class Laden extends Phaser.Scene {
  constructor() { super('Laden'); }
  create({ stil, weiter = 'Titel' }) {
    const k = stil ?? speicher.lesen(STILBRETT);
    if (!this.textures.exists('schein')) { const t = this.textures.createCanvas('schein', 160, 160), c = t.getContext(), g = c.createRadialGradient(80, 80, 6, 80, 80, 80); g.addColorStop(0, 'rgba(255,170,60,.55)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 160, 160); t.refresh(); }
    setzeStil(this, STILE[k] ? k : 'pappe'); maleVorschau(this);
    this.scene.start(weiter);
  }
}

class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    const h = MASS.hoehe, o = (h - 540) / 2;
    kamera(this); landschaft(this);
    this.stand = speicher.lesen(BRETT);
    this.buchstaben = [...'KnödelKing'].map((_, i) => {
      const oben = i < 6, x = oben ? 80 + i * 92 : 172 + (i - 6) * 92, y = (oben ? 92 : 206) + o * .7;
      const c = this.add.container(x, 0, [this.add.rectangle(0, 0, 1.5, y - 40, STIL.faden).setOrigin(.5, 0), bild(this, 'buchstabe' + i, 0, y)]);
      this.tweens.add({ targets: c, y: { from: -h, to: 0 }, duration: 700, delay: 350 + i * 60, ease: 'Back.easeOut' });
      return c;
    });
    [6, 7, 8, 9, 0, 1, 2, 3, 4, 5].forEach(i => this.children.bringToTop(this.buchstaben[i]));   // Fäden der unteren Zeile hinter die obere
    this.figur = baecker(this, 770, MASS.boden + 70).setScale(1.95);
    this.figur.nimm('sichel'); this.figur.blick(-1);
    knopf(this, 310, 345 + o * 1.3, 340, 74, this.stand ? 'Weiterspielen' : 'Los geht’s', () => this.los(this.stand), 'gold', 30);
    const king = !this.stand?.king && (Orden.hat('king') || speicher.lesen(BESTZEIT));   // wer schon King war, darf gleich ins zweite Kapitel
    if (this.stand) knopf(this, king ? 205 : 310, 425 + o * 1.3, king ? 200 : 250, 54, 'Neu anfangen', () => this.los(null), 'hell', king ? 17 : 20);
    if (king) knopf(this, this.stand ? 415 : 310, 425 + o * 1.3, this.stand ? 200 : 300, 54, 'Als King weiter', () => { if (this.vorhangLaeuft) return; Spielstand.aufheben(); this.los(kingStand()); }, 'shirt', this.stand ? 17 : 20);
    this.ordenKnopf = knopf(this, 692, 40, 170, 48, `Orden ${Orden.zahl()}/${ORDENZAHL}`, () => { if (!this.vorhangLaeuft) this.scene.start('Orden'); }, 'gold', 18);
    knopf(this, istTouch && document.fullscreenEnabled ? 692 : 868, istTouch && document.fullscreenEnabled ? 96 : 40, istTouch && document.fullscreenEnabled ? 170 : 160, 48, 'Stil', () => { if (!this.vorhangLaeuft) this.scene.start('Stil'); }, 'shirt', 18);
    knopf(this, 868, 96, 160, 48, 'Spielstand', () => { if (!this.vorhangLaeuft) Spielstand.oeffnen(); }, 'hell', 18);
    this.bauchTipps = this.sonnenTipps = 0; this.wabbel = 9; this.ordenSchild = null;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, p => this.tippe(p.x / K, p.y / K));
    const best = speicher.lesen(BESTZEIT), hilfe = istTouch ? 'Tipp dahin, wo du arbeiten willst, und halt den Finger drauf.' : 'Klick dahin, wo du arbeiten willst, und halt gedrückt.\nOder Pfeiltasten und Leertaste. L Laden, H Handy, M Ton';
    schrift(this, 278, h - 42, hilfe + (best ? `\nBestzeit: ${zeitText(best)}` : ''), 19);
    if (document.fullscreenEnabled && istTouch) { const v = knopf(this, 868, 40, 160, 48, 'Vollbild', () => {}, 'hell', 18); v.flaeche.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.scale.toggleFullscreen()); }
    this.input.keyboard?.once(Phaser.Input.Keyboard.Events.KEY_DOWN + 'SPACE', () => this.los(this.stand));
    vorhang(this, false); Orden.zeige(this);
  }
  tippe(x, y) {   // zwei Geheimnisse auf dem Titelbild
    if (Math.hypot(x - 770, y - (MASS.boden - 51)) < 48) { this.wabbel = 0; ton({ von: 500 + this.bauchTipps * 40, bis: 900 + this.bauchTipps * 40, dauer: .09 }); if (++this.bauchTipps >= 10) Orden.gib(this, 'bauch'); }
    else if (Math.hypot(x - 845, y - 60 - MASS.boden * .26) < 58) { this.tweens.add({ targets: this.sonne.list[1], angle: '+=52', duration: 250 }); ton({ von: 700 + this.sonnenTipps * 60, dauer: .12 }); if (++this.sonnenTipps >= 7) Orden.gib(this, 'sonne'); }
  }
  update(t, ms) {
    t /= 1000; pendeln(this, t); this.wabbel += ms / 1000;
    const f = this.figur; f.bauch.y = -66 + 5 * Math.exp(-this.wabbel * 4) * Math.sin(this.wabbel * 22); f.armL.rotation = 2.5 + Math.sin(t * 5) * .25; f.armL.unten.rotation = .3; f.armR.rotation = -.25 + Math.sin(t * 1.5) * .06; f.kopf.rotation = Math.sin(t * 1.5) * .05;
    this.buchstaben.forEach((b, i) => { b.rotation = Math.sin(t * .9 + i) * .012; });
  }
  los(stand) { if (this.vorhangLaeuft) return; if (!stand) { Spielstand.aufheben(); speicher.weg(BRETT); } ton({ von: 300, bis: 700 }); vorhang(this, true, () => this.scene.start('Spiel', { stand })); }
}

class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create({ stand }) {
    this.s = { weizen: 0, inMaschine: 0, brei: 0, imOfen: 0, ofenRest: 0, tisch: 0, taler: 0, zeit: 0, geklaut: 0, hat: [], ...stand }; this.richteStandEin();
    Object.assign(this, { maschinenZeit: 0, sperre: 0, naechsteFliege: 4, schwung: 0, art: '', laufPhase: 0, letztesBsst: 0, letztesHapf: 0, warWeg: false, naschRest: 0, sichern: 0, stopp: 0, bauchZeit: 9, takt: 0, taktZeit: 0, rauchZeit: 0, neuesStueck: null, glut: 0,
      faulenzt: 0, ordenSchild: null, fliegen: [], ladenOffen: false, handyOffen: false, clip: 0, fertig: false, ruht: false, finger: {}, inHand: null, gemalt: -1, zeigtTaler: null });
    kamera(this);
    this.szenerie(); this.baueOrte(); this.anzeigen(); this.baueLaden(); this.baueHandy(); this.steuerung();
    this.children.list.forEach(o => { if (o.depth >= 85) halteFest(o); });
    this.zeigeAusbau(); this.zeichne(); this.zeichneAusbau(0);
    if (this.s.ortX) { this.figur.x = Phaser.Math.Clamp(this.s.ortX, ...this.grenzen()); this.cameras.main.scrollX = ORTE[this.ort()].x; }
    vorhang(this, false); Orden.zeige(this);
    if (!this.s.king && !this.s.umschau) { this.s.umschau = true; this.time.delayedCall(1500, () => this.melde('Schau dich um!', 'Markt, Garten und Schloss sind offen', 'schloss-knoedel')); }
    if (this.s.kaiser && !this.s.imperium) { this.s.imperium = true; this.time.delayedCall(1500, () => this.melde('Neuer Ort: die Fabrik', 'Bauplatz rechts vom Schloss, neue Ladenseiten', 'fabrikbild')); }
    if (this.s.king && !this.s.begruesst) { this.s.begruesst = true; this.time.delayedCall(1500, () => { this.melde('Der Hof hat Hunger', 'Geh zum Schloss, dort wartet ein Festmahl', 'schloss-knoedel'); this.melde('Neu im Laden', '12 neue Sachen, zum Beispiel die Füllspritze', 'spritze'); }); }
  }
  hat(k) { return this.s.hat.includes(k); }
  menge() { return Math.max(1, ...this.s.hat.map(k => KAUF[k].menge ?? 1)); }
  hacke() { return ['sichel', 'dia', 'gold'].find(k => this.hat(k)) ?? 'anfang'; }
  waffe() { return ['laser', 'klatsche'].find(k => this.hat(k)) ?? 'hand'; }
  ofenPlatz() { return WERTE.ofenPlatz + (this.hat('mehr') ? WERTE.ofenMehr : 0) + (this.hat('grossofen') ? 20 : 0) + (this.hat('vulkan') ? WERTE3.vulkanPlatz : 0); }
  // Nächster Titel: [Name, geschafft, nötig, wovon]
  ziel() {
    const s = this.s;
    return !s.king ? ['Knödel King', kapitel1.filter(k => this.hat(k)).length, kapitel1.length, 'Käufen'] : !s.kaiser ? ['Knödel Kaiser', s.fest, FESTE.length, 'Festmahlen'] : !s.legende ? ['Knödel Legende', s.bestellung, BESTELLUNGEN.length, 'Lieferungen']
      : Orden.zahl() < ORDENZAHL ? ['Orden', Orden.zahl(), ORDENZAHL, ''] : ['Weltall-Lieferungen', s.bestellung - BESTELLUNGEN.length, (Math.floor((s.bestellung - BESTELLUNGEN.length) / 10) + 1) * 10, ''];
  }
  fuelleOfen() {
    const s = this.s, n = Math.min(s.brei, this.ofenPlatz()), dauer = this.ofenDauer();
    s.brei -= n; s.imOfen = n; s.gepumpt = 0;
    s.ofenRest = s.ladungen < WERTE.ersteLadungen ? Math.min(dauer, WERTE.ersteDauer) : dauer; s.ladungen++;
  }
  pumpe() {
    const s = this.s; s.gepumpt++; s.ofenRest = Math.max(.05, s.ofenRest - this.ofenDauer() * WERTE.pumpen);
    this.griff(); this.glut = 1; ton({ form: 'rauschen', dauer: .22, laut: .09 });
    this.konfetti(ORT.ofen, MASS.boden - 50, 3, 40);
    if (s.gepumpt === WERTE.pumpenMax) this.plus(ORT.ofen, MASS.boden - 120, 'Volle Glut!');
  }
  ofenDauer() { return (this.hat('feuer') ? WERTE.ofenSuper : WERTE.ofen) / (this.hat('vulkan') ? 2 : 1); }

  szenerie() {
    const b = MASS.boden, t = MASS.tisch;
    landschaft(this, this.schlossZahl());
    this.trichter = bild(this, 'trichter', ORT.maschine, b - 148, 55, 45);
    this.ruehrer = bild(this, 'ruehrer', ORT.maschine, b - 178, 30, 20);
    bild(this, 'maschine', ORT.maschine, b - 74);
    this.rad = bild(this, 'zahnrad', ORT.maschine, b - 71);
    this.zauberstern = bild(this, 'stern', ORT.maschine - 52, b - 150);
    bild(this, 'ofen', ORT.ofen, b + 1, 80, 176);
    this.balg = bild(this, 'blasebalg', ORT.ofen + 50, b - 12, 6, 30);
    this.flammen = ['flamme1', 'flamme2', 'flamme3'].map((n, i) => { const f = bild(this, n, ORT.ofen, b - 46, 46, [84, 58, 30][i]).setVisible(false); return f; });
    this.schein = this.add.image(ORT.ofen, b - 70, 'schein').setScale(1.5 / 1).setBlendMode(Phaser.BlendModes.ADD).setVisible(false).setDepth(5);
    this.feuerschild = bild(this, 'flammensymbol', ORT.ofen - 44, b - 172); this.platzschild = bild(this, 'platz', ORT.ofen - 8, b - 137);
    const schildchen = (x, y) => { const c = this.add.container(x, y, [bild(this, schild(this, 112, 26, 'hell'), 0, 0), schrift(this, 0, 0, '', 16)]); return c.list[1]; };
    this.maschinenText = schildchen(ORT.maschine, b - 24); this.ofenText = schildchen(ORT.ofen, b - 20);
    // Feld: drei Reihen Ähren
    this.halme = [];
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 18; i++) { const h = bild(this, 'halm', 602 + i * 20 + r * 6, b + 2 + r * 7, 9, 78); h.setDepth(10 + r); h.weg = 0; h.eigen = i * .7 + r; this.halme.push(h); }
      if (r < 2) bild(this, 'acker', 776, b - 4 + r * 7, 186, 0).setDepth(10 + r);
    }
    bild(this, 'acker', 776, b + 14, 186, 0).setDepth(22);
    this.figur = baecker(this, 520, b + 20).setDepth(20);
    this.teig = bild(this, 'teig', ORT.maschine + 40, t + 2, 30, 42).setDepth(31).setVisible(false);
    bild(this, 'tisch', 240, t, 210, 0).setDepth(30);
    this.teig.setDepth(32);
    this.knoedel = [];
    for (let zeile = 0, i = 0; zeile < 3; zeile++) for (i = 0; i < 13 - zeile; i++) this.knoedel.push(bild(this, 'knoedel', 54 + zeile * 12 + i * 24, t - 11 - zeile * 19).setDepth(31).setVisible(false));
    this.mehrText = gross(this, 200, t - 82, '', 18).setDepth(33);
    this.hinweis = this.add.container(0, 0, [this.hinweisBild = bild(this, schild(this, 220, 38, 'hell'), 0, 0), schrift(this, 0, 0, '', 20)]).setDepth(60);
  }
  schlossZahl() { return kapitel1.filter(k => this.hat(k)).length; }
  bauSchloss() {   // läuft erst, wenn der Laden zu ist, damit man es sieht
    this.schloss.stuecke.slice(this.neuesStueck, this.schlossZahl()).filter(b => !b.visible).forEach((b, i) => { const y = b.y; b.setVisible(true).setY(y - 90).setAlpha(0); this.tweens.add({ targets: b, y, alpha: 1, duration: 550, delay: 150 + i * 200, ease: 'Bounce.easeOut' }); });
    this.neuesStueck = null; ton({ von: 90, bis: 60, dauer: .25, laut: .12 });
  }
  zeigeAusbau() { this.ruehrer.setVisible(this.hat('teig')); this.zauberstern.setVisible(this.hat('zauber')); this.feuerschild.setVisible(this.hat('feuer')); this.platzschild.setVisible(this.hat('mehr')); this.zeigeOrte(); }
  anzeigen() {
    const wert = (x, was, g) => { bild(this, was, x, 27).gr(g).setDepth(100); return gross(this, x + 22, 27, '', 22).setOrigin(0, .5).setDepth(101); };
    bild(this, 'leiste', 480, 0, 490, 2).setDepth(99);
    this.tTaler = wert(32, 'taler', 1.15); this.tWeizen = wert(150, 'halm', .55); this.tBrei = wert(276, 'teig', .6); this.tZeit = gross(this, 412, 27, '', 18).setDepth(101);
    this.menueKnopf = knopf(this, 545, 28, 96, 46, 'Menü', () => this.menue(), 'hell', 21);
    this.ladenKnopf = knopf(this, 680, 28, 158, 46, 'Laden', () => this.laden(), 'hell', 21);
    this.ladenHell = bild(this, schild(this, 158, 46, 'gold'), 0, 0); this.ladenKnopf.addAt(this.ladenHell, 1);
    this.handyKnopf = knopf(this, 860, 28, 158, 46, 'Handy', () => this.handy(), 'hell', 21);
    for (const k of [this.menueKnopf, this.ladenKnopf, this.handyKnopf]) k.setDepth(170);
    this.stumm(Klang.aus);
  }
  stumm(aus = !Klang.aus) { Klang.aus = aus; }
  menue() { Spielmenue.oeffnen({ farben: FENSTER, spielstand: () => this.speichern(), mehr: [[fliegenTon() ? 'Fliegenton ist an' : 'Fliegenton ist aus', () => { speicher.schreiben(FLIEGENTON, !fliegenTon()); this.melde(fliegenTon() ? 'Fliegen hört man wieder' : 'Fliegen sind jetzt stumm', 'Umschalten im Menü', 'fliege'); }], ['Zum Startbild', () => { this.speichern(); this.scene.start('Titel'); }]] }); }
  steuerung() {
    const E = Phaser.Input.Events;
    this.tasten = this.input.keyboard?.addKeys('LEFT,RIGHT,UP,DOWN,A,D,SPACE,L,H,M,P,ESC');
    if (this.input.manager.pointersTotal < 4) this.input.addPointer(2);
    if (istTouch) {
      const y = MASS.hoehe - 64;
      this.taster = { links: [66, y], rechts: [186, y], aktion: [892, y] };
      for (const [n, [x]] of Object.entries(this.taster)) { const k = this.taster[n].bild = bild(this, 'rundknopf', x, y).setDepth(90).setAlpha(.92); k.gr(.98); bild(this, n === 'aktion' ? 'hand' : 'pfeil', x, y).setFlipX(n === 'rechts').gr(1.15).setDepth(91); }
    }
    // Jeder Finger merkt sich, wo er angefangen hat: Knopf, Welt oder Oberfläche.
    this.input.on(E.POINTER_DOWN, p => { this.finger[p.id] = this.zone(p.x / K, p.y / K); this.wisch = p.y; });
    this.input.on(E.POINTER_UP, p => {
      delete this.finger[p.id];
      if (this.handyOffen && this.wisch != null && Math.abs(p.y - this.wisch) > 25 * K) this.wische(p.y < this.wisch ? 1 : -1);
      this.wisch = null;
    });
    this.input.on(E.POINTER_UP_OUTSIDE, p => { delete this.finger[p.id]; });
    this.input.on(E.POINTER_WHEEL, (p, o, dx, dy) => { if (this.handyOffen && this.time.now > (this.radRuhe ?? 0)) { this.radRuhe = this.time.now + 300; this.wische(dy > 0 ? 1 : -1); } });
  }
  zone(x, y) {
    if (y < 62 || this.ladenOffen) return 'ui';
    if (this.handyOffen) return x < 420 ? 'ui' : 'weg';
    if (this.tippeKarren(x, y) || this.tippeOrt(x, y)) return 'ui';
    if (this.taster) for (const n in this.taster) if (Math.hypot(x - this.taster[n][0], y - this.taster[n][1]) < 64) return n === 'aktion' ? n : 'lauf';
    return 'welt';
  }
  // Finger auf der Bühne: hinlaufen, dann dort arbeiten, solange er liegt.
  zeigen(px, py) {
    const f = this.figur.x, w = SCHLAG[this.waffe()].weite - 15, fliege = this.fliegen.find(o => Math.hypot(o.x - px, o.y - py) < 70);
    const spritze = this.hat('spritze') && px > 480 && px < 582 ? SPRITZE : px;
    const ziel = this.ort() !== 'kueche' ? this.zeigenOrt(px) : fliege ? (Math.abs(fliege.x - f) < w ? f : fliege.x) : px < 178 ? 132 : px < 335 ? ORT.ofen : px < 480 ? px : px < 585 ? spritze : Phaser.Math.Clamp(px, 612, 925);
    const d = ziel - f;
    return Math.abs(d) > 9 ? [Math.sign(d), false] : [0, true];
  }

  // ---------- Laden ----------
  baueLaden() {
    const h = MASS.hoehe, o = (h - 540) / 2, c = this.ladenBild = this.add.container(0, 0).setDepth(160).setVisible(false);
    c.add(this.add.rectangle(480, h / 2, 960, h, zahl(STIL.grund), .97).setInteractive());
    c.add([bild(this, 'taler', 34, 29).gr(1.3), this.ladenTaler = gross(this, 62, 29, '', 32).setOrigin(0, .5), this.ladenZiel = schrift(this, 340, 29, '', 17)]);
    this.karten = {}; this.ladenSeite ??= this.s.kaiser ? 3 : this.s.king ? 2 : 1; this.wahl = this.waren()[0];
    SEITEN[this.ladenSeite - 1][1].forEach((g, i) => c.add(gross(this, 126 + i * 236, 100 + o * .6, g, 25)));
    const reihe = [0, 0, 0, 0];
    for (const [k, u] of this.waren().map(k => [k, KAUF[k]])) {
      const x = 126 + u.gruppe * 236, y = 180 + o * .8 + reihe[u.gruppe] * (118 + o * .16);
      u.reihe = reihe[u.gruppe]++;
      const farben = Object.fromEntries(['brei', 'gold', 'gruen'].map(f => [f, bild(this, schild(this, 222, 106, f), x, y)]));
      const r = farben.brei.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => { this.wahl = k; this.kaufe(k); });
      const symbol = bild(this, u.bild, x - 82, y).setAngle(u.bild.length > 6 && u.bild !== 'flammensymbol' || u.bild === 'laser' || u.bild === 'sichel' ? 20 : 0);
      symbol.gr(Math.min(1.5, 40 / (symbol.width / K - 20), 78 / (symbol.height / K - 20)));
      const preis = gross(this, x + 24, y + 33, '', 16), name = passe(schrift(this, x + 24, y - 33, u.name, 20), 158), text = schrift(this, x + 24, y - 1, u.text, 16.5, STIL.dunkel, { wordWrap: { width: 160 } }), feld = bild(this, schild(this, 46, 88, 'hell'), x - 82, y), wahl = this.add.rectangle(x, y, 230, 114).setStrokeStyle(5, STIL.rahmen);
      c.add([...Object.values(farben), feld, symbol, name, text, preis, wahl]);
      this.karten[k] = { farben, preis, wahl, blass: [feld, symbol, name, text] };
    }
    const andere = bild(this, schild(this, 330, 48, 'shirt'), 770, h - 32).setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.blaettere());
    c.add([andere, gross(this, 770, h - 33, SEITEN[this.ladenSeite % this.seiten()][2], 19)]);
    c.add(schrift(this, 310, h - 32, istTouch ? 'Karte antippen zum Kaufen' : 'Anklicken, oder Pfeile und Leertaste. L schließt.', 19));
  }
  blaettere(seite = this.ladenSeite % this.seiten() + 1, wahl = SEITEN[seite - 1][0][0]) {
    this.ladenSeite = seite; this.ladenBild.destroy(); this.baueLaden(); halteFest(this.ladenBild);
    this.ladenBild.setVisible(true); this.wahl = wahl; this.maleKarten(); ton({ von: 420, bis: 640, dauer: .1 });
  }
  laden(auf = !this.ladenOffen) {
    if (this.fertig) return;
    if (auf) this.handy(false);
    this.ladenOffen = auf; this.ladenBild.setVisible(auf); this.ladenKnopf.wort.setText(auf ? 'Zurück' : 'Laden'); this.maleKarten();
  }
  maleKarten() {
    const z = this.ziel();
    passe(this.ladenTaler.setText(`${kurzZahl(this.s.taler)} Taler`), 210);
    this.ladenZiel.setText(z ? `${z[0]}\n${z[1]} von ${z[2]} ${z[3]}` : '');
    for (const [k, { farben, preis, wahl, blass }] of Object.entries(this.karten)) {
      const da = this.hat(k), darf = this.darf(k), geht = darf && this.s.taler >= KAUF[k].preis;
      farben.gold.setVisible(!da && geht); farben.gruen.setVisible(da); wahl.setVisible(k === this.wahl && !istTouch);
      const an = da || geht; farben.brei.setAlpha(an ? 1 : .4).setTint(an ? 0xffffff : 0xa8a8a8); blass.forEach(o => o.setAlpha(an ? 1 : .65));
      preis.setText(da ? 'gekauft' : !darf ? (KAUF[k].braucht && !this.hat(KAUF[k].braucht) ? `erst ${KAUF[KAUF[k].braucht].name}` : KAUF[k].legende && this.s.kaiser ? 'erst Legende werden' : 'erst Kaiser werden') : geht ? `${kurzZahl(KAUF[k].preis)} Taler` : `${kurzZahl(KAUF[k].preis)}, noch ${kurzZahl(KAUF[k].preis - this.s.taler)} Taler`);
      passe(preis, 158);
    }
  }
  waehle(dx, dy) {
    const u = KAUF[this.wahl];
    if (u.gruppe + dx > 3 && this.ladenSeite < this.seiten()) return this.blaettere(this.ladenSeite + 1);
    if (u.gruppe + dx < 0 && this.ladenSeite > 1) return this.blaettere(this.ladenSeite - 1);
    const g = Phaser.Math.Clamp(u.gruppe + dx, 0, 3), in_ = this.waren().filter(k => KAUF[k].gruppe === g);
    this.wahl = in_[Phaser.Math.Clamp(u.reihe + dy, 0, in_.length - 1)];
    this.maleKarten();
  }
  kaufe(k) {
    if (this.hat(k) || !this.darf(k) || this.s.taler < KAUF[k].preis) { ton({ von: 160, bis: 110, form: 'square', laut: .06 }); return false; }
    this.s.taler -= KAUF[k].preis; this.s.hat.push(k);
    [523, 659, 784].forEach((f, i) => this.time.delayedCall(i * 80, () => ton({ von: f, dauer: .2 })));
    this.maleKarten(); this.zeigeAusbau(); this.speichern(); if (!KAUF[k].kapitel) this.neuesStueck = this.schlossZahl() - 1;
    this.konfetti(480 + this.cameras.main.scrollX, 200, 14, 200);
    if (!this.s.king && kapitel1.every(k => this.hat(k))) this.ende();
    return true;
  }
  ende() {
    this.s.king = true; this.speichern(); this.fertig = true;
    const alt = speicher.lesen(BESTZEIT), neu = !alt || this.s.zeit < alt;
    if (neu) speicher.schreiben(BESTZEIT, this.s.zeit);
    this.time.delayedCall(600, () => vorhang(this, true, () => this.scene.start('Ende', { zeit: this.s.zeit, geklaut: this.s.geklaut, neu })));
  }
  speichern() { if (!this.fertig) speicher.schreiben(BRETT, this.s); }

  // ---------- Handy ----------
  baueHandy() {
    const h = MASS.hoehe; this.handyY = 66 + (h - 70) / 2; this.handyWeg = h + 270;
    const c = this.handyBild = this.add.container(215, this.handyWeg).setDepth(150).setAngle(6);
    this.clipGrund = bild(this, 'clipgrund', 0, -8); this.clipDing = bild(this, 'uhr', 0, 0); this.clipBall = bild(this, 'knoedelgesicht', 0, 0);
    this.clipText = schrift(this, 0, 126, '', 23, '#2b2a33'); this.clipKonto = schrift(this, 0, 178, '', 17, '#2b2a33');
    c.add([bild(this, 'handy', 0, 0).setInteractive(), this.clipGrund, this.clipDing, this.clipBall, this.clipText, this.clipKonto, schrift(this, 0, -208, istTouch ? 'nach oben wischen' : 'wischen, oder Pfeile hoch und runter', 16, '#2b2a33')]);
    c.setScale(Math.min(1, (h - 74) / 500));
    this.zeigeClip();
  }
  zeigeClip() {
    const k = CLIPS[this.clip], d = this.clipDing;
    this.clipGrund.setTint(k.farbe); this.clipText.setText(k.titel); this.clipKonto.setText(k.konto); this.clipZeit = 0;
    d.setVisible(!!k.ding); if (k.ding) d.setTexture(k.ding).setPosition(0, k.dy).setAngle(0).gr(1);
    d.setOrigin(.5); this.clipBall.setAngle(0).gr(1); k.art(0, this.clipBall, d);
  }
  wische(r) {
    this.clip = (this.clip + r + CLIPS.length) % CLIPS.length; this.zeigeClip(); ton({ von: 500, bis: 800, dauer: .07, laut: .06 }); Orden.zaehle(this, 'scrollen');
    for (const o of [this.clipText, this.clipKonto]) { const y = o === this.clipText ? 126 : 178; this.tweens.add({ targets: o, y: { from: y + r * 40, to: y }, alpha: { from: 0, to: 1 }, duration: 180 }); }
  }
  handy(auf = !this.handyOffen) {
    if (auf === this.handyOffen || this.fertig) return;
    if (auf) this.laden(false);
    if (auf && !this.s.handyHinweis) { this.s.handyHinweis = true; this.melde('Achtung!', 'Während du schaust, klauen die Fliegen!', 'fliege'); }
    this.handyOffen = auf; this.handyKnopf.wort.setText(auf ? 'Weg damit' : 'Handy');
    this.tweens.add({ targets: this.handyBild, y: auf ? this.handyY : this.handyWeg, angle: auf ? 0 : 6, duration: 280, ease: auf ? 'Back.easeOut' : 'Quad.easeIn' });
  }

  // ---------- Regeln ----------
  nahe() { return this.fliegen.filter(f => f.y > MASS.boden - 110 && Math.abs(f.x - this.figur.x) < SCHLAG[this.waffe()].weite); }
  // Was die Aktion hier gerade tut: [Text, Funktion, Dauer]. Ohne Funktion ist es nur ein Hinweis.
  moeglich() {
    const s = this.s, x = this.figur.x;
    if (this.nahe().length) return ['zuschlagen!', () => this.schlage(), WERTE.schlagen];
    if (x < 0 || x > 960 || this.hat('spritze') && x >= 480 && x < 580) return this.ortMoeglich(x);
    if (x >= ORT.feld - 20) return ['hacken', () => this.hackeWeizen(), WERTE.hacken];
    if (x < 178) {
      if (s.weizen) return ['Weizen einfüllen', () => { s.inMaschine += s.weizen; s.weizen = 0; this.griff(); ton({ form: 'rauschen', dauer: .25, laut: .08 }); }, WERTE.griff];
      if (s.inMaschine) return ['kneten hilft', () => { this.maschinenZeit += WERTE.kneten; this.schwung = 1; this.art = 'kneten'; ton({ von: 150, bis: 90, dauer: .1 }); }, WERTE.griff];
      return [s.brei ? 'Brei fertig, ab zum Ofen' : 'erst Weizen hacken'];
    }
    if (x < 335) {
      if (s.imOfen && s.ofenRest <= 0) return ['Tisch ist voll, erst verkaufen'];
      if (s.imOfen) return s.gepumpt < WERTE.pumpenMax ? ['Blasebalg pumpen', () => this.pumpe(), WERTE.pumpe] : ['volle Glut, backt noch'];
      if (s.brei) return ['Brei in den Ofen', () => { this.fuelleOfen(); this.griff(); ton({ von: 120, bis: 260, dauer: .3 }); }, WERTE.griff];
      return ['kein Brei da'];
    }
    return null;
  }
  fliegenKlang(k) { if (this.ort() === 'kueche' && fliegenTon()) ton(k); }
  griff() { this.schwung = 1; this.art = 'griff'; }
  hackeWeizen() {
    const n = this.menge(), f = this.figur.x;
    this.s.weizen += n; if (this.s.weizen >= 1000) Orden.gib(this, 'stroh');
    this.schwung = 1; this.art = 'hacken';
    const nah = this.halme.filter(h => !h.weg).sort((a, b) => Math.abs(a.x - f) - Math.abs(b.x - f)).slice(0, n);
    nah.forEach((h, i) => { h.weg = 1 + Math.abs(h.x - f) / 700; h.seite = h.x < f ? -1 : 1; });
    ton({ form: 'rauschen', dauer: .12, laut: .1 }); ton({ von: 240, bis: 120, dauer: .06, laut: .06 });
    this.konfetti(f + 30 * Math.sign(this.figur.scaleX), MASS.boden - 20, 4, 60);
    this.plus(f, MASS.boden - 190, `+${n}`); this.packeProviant('kueche');
  }
  schlage() {
    const w = SCHLAG[this.waffe()], x = this.figur.x, ziele = this.nahe().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    this.schwung = 1; this.art = 'schlagen'; this.stopp = .08;
    this.figur.blick(ziele[0].x < x ? -1 : 1);
    if (w.alle && ziele.length >= 3) Orden.gib(this, 'streich');
    for (const f of w.alle ? ziele : ziele.slice(0, 1)) {
      f.leben -= w.kraft; if (this.waffe() !== 'hand') f.waffeBenutzt = true; this.konfetti(f.x, f.y, 5, 70);
      if (f.leben > 0) { f.y -= 45; f.x += f.x < x ? -30 : 30; f.sitzt = 0; continue; }
      this.s.tisch += f.beute; Orden.zaehle(this, 'fliegen'); if (f.stream) Orden.zaehle(this, 'stream'); if (f.gross && !f.stream && !f.waffeBenutzt) Orden.gib(this, 'faust');
      this.fliegen.splice(this.fliegen.indexOf(f), 1); f.blase?.destroy();
      this.fliegenKlang({ von: 720, bis: 110, dauer: .4, laut: .08 }); if (f.stream) this.plus(f.x, f.y - 40, einer(ENDSPRUECHE));   // piuuu
      f.faden.destroy();   // Faden reißt, die Pappfliege klappt um
      this.tweens.add({ targets: f, y: MASS.boden + 40, angle: 180, scaleY: .25, duration: 420, ease: 'Bounce.easeOut', onComplete: () => this.tweens.add({ targets: f, alpha: 0, duration: 400, onComplete: () => f.destroy() }) });
    }
    ton({ form: 'rauschen', dauer: .1, laut: .2 });
    if (this.waffe() === 'laser') { ton({ von: 320, bis: 90, dauer: .28, form: 'sawtooth', laut: .06 }); ton({ von: 90, bis: 180, dauer: .3, form: 'square', laut: .03 }); } else ton({ von: 200, bis: 70, form: 'square', laut: .08 });
    if (!ruhig) this.cameras.main.shake(70, .003);
  }
  neueFliege(gross) {
    if (gross === undefined && (this.s.hat.length < WERTE.brummerAb || Math.random() < .55)) return this.neueStreamfliege();
    gross ??= this.s.hat.length >= WERTE.brummerAb && Math.random() < WERTE.brummerChance + this.s.tisch / 1000;
    const m = gross ? 1.6 : 1, fl = [-1, 1].map(r => bild(this, 'fluegel', (4 + r * 5) * m, -10 * m, 9, 31).gr(m));
    const koerper = bild(this, gross ? 'brummer' : 'fliege', 0, 0), ladung = Array.from({ length: gross ? WERTE.brummerBeute : 1 }, (_, i, n = gross ? 3 : 1) => bild(this, 'knoedel', (i - (n - 1) / 2) * 20, 26 * m).setVisible(false));
    const f = this.add.container(Math.random() < .5 ? -50 : 560, 130, [fl[0], koerper, fl[1], ...ladung]).setDepth(40);
    f.faden = this.add.rectangle(f.x, 0, 1.5, 10, STIL.faden).setOrigin(.5, 0).setDepth(39);
    Object.assign(f, { leben: gross ? WERTE.brummerLeben : WERTE.fliegeLeben, tempo: gross ? WERTE.brummerTempo : WERTE.fliegeTempo, gross, sitzt: 0, beute: 0, ladung, fluegel: fl, ziel: Phaser.Math.Between(70, 340), takt: Math.random() * 6 });
    this.fliegen.push(f);
  }
  bewegeFliegen(dt) {
    // Wer unterwegs ist, verliert höchstens ein Zehntel vom Tisch, nie mehr als fünf Knödel
    const weg = this.ort() !== 'kueche';
    if (weg && !this.warWeg) this.naschRest = Math.min(WERTE.naschMax, Math.ceil(this.s.tisch * WERTE.naschAnteil));
    this.warWeg = weg; this.letztesBsst += dt; this.letztesHapf += dt;
    const duft = (this.s.tisch > 0 || this.s.imOfen > 0) && (!weg || this.naschRest > 0);   // Backduft lockt schon vorher an
    if (duft) this.naechsteFliege -= dt;
    if (this.naechsteFliege <= 0) {
      if (this.fliegen.length < Math.min(weg ? 1 : 9, WERTE.fliegenMax + Math.floor(this.s.tisch / WERTE.fliegenTisch), 1 + Math.floor(this.s.hat.length / 3) + Math.floor(this.s.tisch / 10))) this.neueFliege();
      this.naechsteFliege = Math.max(2.5, WERTE.fliegePause - this.s.tisch * .15) * (.8 + Math.random() * .4);
    }
    for (const f of [...this.fliegen]) {
      f.takt += dt * 9;
      const heim = f.beute || f.heim || !duft, zx = heim ? f.ziel + 200 : f.ziel, zy = heim ? -60 : MASS.tisch - (f.stream ? 66 : f.gross ? 46 : 34);
      const dx = zx - f.x, dy = zy - f.y, d = Math.hypot(dx, dy), v = f.tempo * dt;
      if (d > v) { f.x += dx / d * v; f.y += dy / d * v + Math.sin(f.takt) * .8; f.setScale(dx > 0 ? -1 : 1, 1); }
      else if (zy < 0) { this.s.geklaut += f.beute; if (this.s.geklaut >= 10) Orden.gib(this, 'buffet'); this.fliegen.splice(this.fliegen.indexOf(f), 1); f.faden.destroy(); f.blase?.destroy(); f.destroy(); continue; }
      else if (this.hat('sofa')) {   // Streamer-Sofa: zuschauen, spenden, heimfliegen
        if ((f.sitzt += dt) > 3 && !f.gespendet) { f.gespendet = true; this.s.taler += WERTE3.spende; f.heim = true; if (!weg) this.plus(f.x, f.y - 50, `Spende: +${WERTE3.spende}`); }
      }
      else if (this.s.tisch && (f.sitzt += dt) > WERTE.fliegeSitzt) {
        f.beute = Math.min(this.s.tisch, Math.max(f.ladung.length, Math.floor(this.s.tisch * WERTE.fliegenAnteil)), weg ? this.naschRest : 99); if (weg) this.naschRest -= f.beute;
        this.s.tisch -= f.beute; f.ladung.forEach((l, i) => l.setVisible(i < f.beute));
        f.blase?.list[2].setText(einer(KLAUSPRUECHE));
        if (this.letztesHapf > 5) { this.letztesHapf = 0; this.fliegenKlang({ von: 260, bis: 520, dauer: .09, laut: .07 }); this.time.delayedCall(110, () => this.fliegenKlang({ von: 300, bis: 640, dauer: .11, laut: .07 })); }   // hapf, hapf
      }
      if (!f.angesagt && f.y > MASS.tisch - 130) {   // ein kurzes Bsst beim Ankommen, nie mehrere auf einmal
        f.angesagt = true; if (this.letztesBsst > 3) { this.letztesBsst = 0; this.fliegenKlang({ von: 210, bis: 150, dauer: .22, form: 'sawtooth', laut: .022 }); }
      }
      f.fluegel.forEach((g, i) => g.setAngle((i ? 1 : -1) * (15 + 30 * Math.abs(Math.sin(f.takt * 3)))));
      f.blase?.setPosition(Phaser.Math.Clamp(f.x, 150, 800), Math.max(150, f.y - 72));
      f.faden.setPosition(f.x, 0).setSize(1.5, Math.max(1, f.y));
    }
  }
  schritt(dt, x, aktion) {
    const s = this.s;
    s.zeit += dt;
    this.sperre -= dt;
    if (x && this.sperre <= .1) this.figur.x = Phaser.Math.Clamp(this.figur.x + x * WERTE.tempo * (this.hat('schuhe') ? WERTE2.rollschuhe : 1) * dt, ...this.grenzen());
    s.ortX = this.figur.x;
    const was = this.moeglich();
    if (aktion && this.sperre <= 0 && was?.[1]) { was[1](); this.sperre = was[2]; }
    if (s.inMaschine) {
      this.maschinenZeit += dt;
      const takt = WERTE.maschine / (this.hat('rohr') ? 2 : 1) / (this.hat('vulkan') ? 4 : 1);
      if (this.maschinenZeit >= takt) {
        this.maschinenZeit -= takt;
        const n = Math.min(s.inMaschine, this.hat('teig') ? 5 : 1);
        s.inMaschine -= n; s.brei += n; ton({ von: 220, bis: 160, dauer: .08, laut: .07 });
      }
    } else this.maschinenZeit = 0;
    if (s.imOfen) s.ofenRest = Math.max(0, s.ofenRest - dt);
    const platz = s.tisch + s.imOfen <= this.tischMax() || !s.tisch;   // ist der Tisch voll, warten die Knödel im Ofen
    if (s.imOfen && !s.ofenRest && !platz && !s.vollHinweis) { s.vollHinweis = true; this.melde('Der Tisch ist voll!', `Mehr als ${this.tischMax()} Knödel passen nicht drauf`, 'knoedel'); }
    if (s.imOfen && !s.ofenRest && platz) {
      s.tisch += s.imOfen; s.imOfen = 0;
      ton({ von: 1200, dauer: .5 }); ton({ von: 1500, dauer: .6, laut: .08 });
      this.plus(ORT.ofen, MASS.boden - 110, 'Fertig!');
      this.konfetti(ORT.ofen, MASS.tisch - 20, 6, 80);
    }
    if (s.tisch >= 40) Orden.gib(this, 'berg');
    this.faulenzt = x || aktion || this.handyOffen ? 0 : this.faulenzt + dt;
    if (this.faulenzt > 45) Orden.gib(this, 'faul');
    this.orteSchritt(dt); this.ausbauSchritt(dt); this.bewegeFliegen(dt);
    if ((this.sichern += dt) > 2) { this.sichern = 0; this.speichern(); }
  }
  plus(x, y, t) {
    const o = gross(this, x, y, t, 26, STIL.dunkel, { stroke: STIL.hell, strokeThickness: 7 }).setDepth(70);
    this.tweens.add({ targets: o, y: y - 50, alpha: 0, duration: 1000, ease: 'Quad.easeIn', onComplete: () => o.destroy() });
  }
  puste(x, y, von, bis, hoch) {
    const r = bild(this, 'rauch', x, y).setAlpha(.8).setDepth(hoch > 50 ? 6 : 19), a = { g: von }; r.gr(von);
    this.tweens.add({ targets: a, g: bis, duration: hoch * 14 + 260, onUpdate: () => r.active && r.gr(a.g) });
    this.tweens.add({ targets: r, y: y - hoch, x: x + (Math.random() - .3) * hoch * .5, alpha: 0, angle: 60, duration: hoch * 14 + 260, onComplete: () => r.destroy() });
  }
  konfetti(x, y, n, weite) {   // Pappfetzen
    for (let i = 0; i < n; i++) { const p = bild(this, 'fetzen', x, y).setDepth(165); this.tweens.add({ targets: p, x: x + (Math.random() - .5) * 2 * weite, y: { value: y + 40 + Math.random() * 40, ease: 'Back.easeIn' }, angle: 400 * Math.random(), alpha: { from: 1, to: 0 }, duration: 500 + Math.random() * 300, onComplete: () => p.destroy() }); }
  }
  musik(dt) {   // leises Um-ta-ta, verstummt am Handy, damit man die Fliegen kommen hört
    if ((this.taktZeit -= dt) > 0) return;
    this.taktZeit = .27;
    const t = this.takt++ % 48, bass = [131, 98, 131, 98, 175, 131, 98, 131, 147, 98, 131, 98, 175, 98, 131, 131][Math.floor(t / 3)], lied = [0, 0, 0, 0, 0, 0, 523, 0, 659, 0, 784, 0, 698, 0, 659, 587, 0, 0, 0, 0, 0, 523, 0, 0, 587, 0, 698, 0, 659, 587, 523, 0, 0, 0, 0, 0, 698, 0, 659, 587, 0, 494, 523, 0, 0, 0, 0, 0][t];
    if (this.handyOffen) return;
    if (t % 3 === 0) ton({ von: bass, dauer: .24, laut: .05 }); else for (const m of [2.52, 3]) ton({ von: bass * m, dauer: .09, laut: .012 });
    if (lied) ton({ von: lied, dauer: .3, laut: .018 });
  }

  update(zeit, ms) {
    if (this.fertig || hochkant()) return;
    const dt = Math.min(ms, 50) / 1000, T = this.tasten, JD = Phaser.Input.Keyboard.JustDown;
    let x = 0, aktion = false;
    if (T) {
      if (JD(T.M)) this.stumm();
      if (JD(T.P)) return this.menue();
      if (JD(T.L)) this.laden();
      if (JD(T.H)) this.handy();
      if (JD(T.ESC)) { this.laden(false); this.handy(false); }
      const l = JD(T.LEFT), r = JD(T.RIGHT), o = JD(T.UP), u = JD(T.DOWN), leer = JD(T.SPACE);
      if (this.ladenOffen) { if (l || r || o || u) this.waehle(r - l, u - o); if (leer) this.kaufe(this.wahl); }
      else {
        if (this.handyOffen && (o || u)) this.wische(o ? 1 : -1);
        x = (T.RIGHT.isDown || T.D.isDown) - (T.LEFT.isDown || T.A.isDown);
        aktion = T.SPACE.isDown;
      }
    }
    pendeln(this, zeit / 1000);
    if (this.ladenOffen || this.fertig) return;      // im Laden steht die Zeit still
    const an = {};
    for (const p of this.input.manager.pointers) {
      const z = p.isDown && this.finger[p.id];
      if (!z || z === 'ui') continue;
      if (z === 'weg') { this.handy(false); delete this.finger[p.id]; }
      else if (z === 'aktion') { aktion = true; an.aktion = 1; }
      else if (z === 'lauf') { const n = p.x / K < 126 ? 'links' : 'rechts'; an[n] = 1; x ||= n === 'links' ? -1 : 1; }
      else if (!x && !this.handyOffen) { const [zx, za] = this.zeigen(p.x / K + this.cameras.main.scrollX, p.y / K); x = zx; aktion ||= za; }
    }
    if (x || aktion) this.laufZiel = null;
    else if (this.laufZiel != null) { const d = this.laufZiel - this.figur.x; if (Math.abs(d) < 14) this.laufZiel = null; else x = Math.sign(d); }
    for (const n in this.taster) this.taster[n].bild.gr(an[n] ? .88 : .98);
    if (this.handyOffen && (x || aktion)) this.handy(false);
    if ((this.stopp -= dt) > 0) return;             // kurzer Zeitstopp beim Treffer
    if (this.neuesStueck != null) this.bauSchloss();
    this.schritt(dt, x, aktion);
    this.musik(dt);
    this.bewege(dt, x, zeit / 1000); this.kameraFolgt(dt); this.zeichneOrte(zeit / 1000); this.zeichneAusbau(zeit / 1000);
    this.zeichne();
  }

  // ---------- Bild ----------
  bewege(dt, x, t) {
    const f = this.figur, vorher = Math.sin(this.laufPhase);
    if (x) { this.laufPhase += dt * 11; f.blick(x); this.bauchZeit = 0; if (vorher * Math.sin(this.laufPhase) < 0) { ton({ von: 110, bis: 80, dauer: .05, laut: .035 }); this.puste(f.x - x * 12, MASS.boden + 14, .25, .45, 10); } }
    else { this.laufPhase = 0; this.bauchZeit += dt; }
    this.schwung = Math.max(0, this.schwung - dt * 3.2);
    const p = Math.sin(this.laufPhase), a = this.schwung ? Math.sin((1 - this.schwung) * Math.PI) : 0, kneten = this.art === 'kneten' && this.schwung > 0;
    f.y = MASS.boden + 20 - Math.abs(p) * 5;
    f.beinL.rotation = p * .65; f.beinR.rotation = -p * .65; f.beinL.unten.rotation = x ? Math.max(0, .9 * Math.cos(this.laufPhase)) * .9 : 0; f.beinR.unten.rotation = x ? Math.max(0, -.9 * Math.cos(this.laufPhase)) * .9 : 0;
    f.kopf.rotation = this.handyOffen ? .16 : Math.sin(t * 2) * .025 + p * .05;
    const nach = x ? p * 2.5 : 4 * Math.exp(-this.bauchZeit * 4) * Math.sin(this.bauchZeit * 18); f.bauch.y = -66 + nach;
    let [la, lu, ra, ru] = [-p * .7, x ? -.8 : -.08, p * .7, x ? -.8 : -.12];
    if (this.inHand === 'sichel') [ra, ru] = [-1.05 + p * .15, -.75];   // zu groß, um sie hängen zu lassen
    if (this.handyOffen) [la, lu] = [-.7, -1.5];
    if (kneten) [la, lu, ra, ru] = [-1 + a * .35, -.5 + a * .4, -1.2 + a * .35, -.4 + a * .4];
    else if (this.schwung && this.art === 'giessen') [ra, ru] = [-1.1 - .25 * a, -.2 + .5 * a];
    else if (this.schwung && this.art === 'griff') [ra, ru] = [-1.5 * a, -.3];
    else if (this.schwung) [ra, ru] = [-2.7 + a * 2.1, -.5 + a * .5];
    f.armL.rotation = la; f.armL.unten.rotation = lu; f.armR.rotation = ra; f.armR.unten.rotation = ru;
    const w = this.nahe().length || this.art === 'schlagen' && this.schwung ? this.waffe() : f.x < 0 || f.x > 960 ? this.ortWerkzeug(f.x) : f.x > (this.hat('spritze') ? 580 : 480) ? this.hacke() : 'hand';
    if (w !== this.inHand) f.nimm(this.inHand = w);
    this.teig.setVisible(this.s.inMaschine > 0 && this.s.tisch < 5).gr(kneten ? 1 + a * .35 : 1, kneten ? 1 - a * .5 : 1);
    if (this.s.inMaschine) { this.rad.angle += dt * 220; this.trichter.x = ORT.maschine + Math.sin(t * 40) * .8; this.ruehrer.gr(Math.cos(t * 7), 1); }
    this.zauberstern.setAngle(Math.sin(t * 2) * 15);
    for (const h of this.halme) {
      const w = h.weg = Math.max(0, h.weg - dt * 1.5);
      h.rotation = Math.sin(t * 1.4 + h.eigen) * .04 + (w ? h.seite * 1.45 * Math.min(1, (1 - Math.abs(Math.min(1, w) * 2 - 1)) * 2) : 0);
    }
    this.schein.setVisible(this.s.imOfen > 0 && STIL.art !== 'gemalt').setAlpha(.75 + .2 * Math.sin(t * 11) * Math.sin(t * 7));
    if (this.s.imOfen && (this.rauchZeit -= dt) < 0) { this.rauchZeit = this.hat('feuer') ? .35 : .6; this.puste(ORT.ofen + 37, MASS.boden - 178, .55, 1.15, 95); }
    this.glut = Math.max(0, this.glut - dt * 2.8); this.balg.gr(1, 1 - .45 * Math.sin(this.glut * Math.PI));
    const heiss = 1 + (this.s.gepumpt ?? 0) * .05 + this.glut * .15;
    if (this.s.imOfen) this.flammen.forEach((o, i) => o.gr(1 + .03 * Math.sin(t * 13 + i * 2), (this.hat('feuer') ? 1 : .72) * heiss * (.9 + .12 * Math.sin(t * (9 + i * 2) + i))));
    if (this.handyOffen) CLIPS[this.clip].art(this.clipZeit += dt, this.clipBall, this.clipDing);
  }
  zeichne() {
    const s = this.s;
    this.tTaler.setText(kurzZahl(s.taler)); this.tWeizen.setText(s.weizen); this.tBrei.setText(s.brei); this.tZeit.setText(zeitText(s.zeit));
    this.maschinenText.setText(s.inMaschine ? `noch ${s.inMaschine}` : s.brei ? `${s.brei} Brei fertig` : 'leer');
    this.ofenText.setText(s.imOfen ? s.ofenRest > 0 ? `${s.imOfen} Stück, ${Math.ceil(s.ofenRest)} s` : 'Tisch voll!' : `Platz für ${this.ofenPlatz()}`);
    const z = this.ziel();
    if (z) { passe(this.zielText.setText(`${z[0]}: ${z[1]} von ${z[2]} ${z[3]}`), 254); this.zielBalken.setSize(264 * z[1] / z[2], 24); }
    this.flammen.forEach(f => f.setVisible(s.imOfen > 0));
    this.ladenHell.setVisible(this.ladenOffen || Object.keys(KAUF).some(k => !this.hat(k) && this.darf(k) && s.taler >= KAUF[k].preis));
    if (this.gemalt !== s.tisch) { this.gemalt = s.tisch; this.knoedel.forEach((k, i) => k.setVisible(i < s.tisch)); this.mehrText.setText(s.tisch > this.knoedel.length ? `+ ${s.tisch - this.knoedel.length}` : ''); }
    const was = this.moeglich();
    this.hinweis.setVisible(!!was && !this.handyOffen);
    if (was) { this.hinweis.list[1].setText(was[0]); this.hinweis.setAlpha(was[1] ? 1 : .7).setPosition(Phaser.Math.Clamp(this.figur.x, ORTE[this.ort()].x + 122, ORTE[this.ort()].x + 838), MASS.boden - 172); }
  }
}

class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ zeit = 0, geklaut = 0, neu = false, kaiser = false, legende = false }) {
    const h = MASS.hoehe, o = (h - 540) / 2, fuss = MASS.boden + 90;
    this.daten = { zeit, geklaut, neu, kaiser, legende }; this.ordenSchild = null;
    kamera(this); landschaft(this, 9);
    this.schloss.setPosition(392, MASS.boden - 58).setScale(.72); this.sonne.x = 66; this.wolken.forEach(w => w.setVisible(false));
    const f = this.figur = baecker(this, 225, fuss).setScale(2.05); f.kleide(['hut']);   // Platz für die Krone
    for (let i = 0; i < 15; i++) bild(this, 'knoedel', 60 + i * 24, fuss + 2 + (i % 3) * 6).gr(1.3);
    const krone = kaiser ? bild(this, 'kaiserkrone', 225, -120, 65, 82) : bild(this, 'krone', 225, -120, 55, 60);
    this.tweens.add({ targets: krone, y: fuss - 2.05 * 163, duration: 900, delay: 600, ease: 'Bounce.easeOut' });
    gross(this, 660, 130 + o, legende ? 'Du bist die\nKnödel Legende!' : kaiser ? 'Du bist der\nKnödel Kaiser!' : 'Du bist der\nKnödel King!', 54, STIL.dunkel, { stroke: STIL.hell, strokeThickness: 14 });
    bild(this, schild(this, 400, 120, 'hell'), 660, 285 + o);
    schrift(this, 660, 285 + o, legende ? `Gespielt: ${zeitText(zeit)}\nSogar auf dem Mond gibt es jetzt Knödel` : `Zeit: ${zeitText(zeit)}${neu ? ', neue Bestzeit!' : `\nBestzeit: ${zeitText(speicher.lesen(kaiser ? KAISERZEIT : BESTZEIT) ?? zeit)}`}\nVon Fliegen geklaut: ${geklaut} Knödel`, 25);
    [392, 523, 659, 784, 1046].forEach((t, i) => this.time.delayedCall(700 + i * 130, () => ton({ von: t, dauer: .35 })));
    const los = () => vorhang(this, true, () => this.scene.start('Spiel', { stand: speicher.lesen(BRETT) })), heim = () => vorhang(this, true, () => this.scene.start('Titel'));
    this.time.delayedCall(1300, () => {
      knopf(this, 590, 410 + o, 250, 70, 'Weiterspielen', los, 'gold', 24); knopf(this, 815, 410 + o, 170, 70, 'Startbild', heim, 'hell', 20);
      this.input.keyboard?.once(Phaser.Input.Keyboard.Events.KEY_DOWN + 'SPACE', los);
    });
    this.krone = krone; this.ordenOrt = [690, Math.min(h - 46, 495 + o)]; vorhang(this, false);
    this.time.delayedCall(1900, () => { if (kaiser) { Orden.gib(this, legende ? 'legende' : 'kaiser'); f.kleide(['hut']); return; } Orden.gib(this, 'king'); if (zeit < 420) Orden.gib(this, 'schnell'); if (!geklaut) Orden.gib(this, 'sauber'); f.kleide(['hut']); Orden.zeige(this); });
  }
  update(t) { t /= 1000; pendeln(this, t); const f = this.figur; f.armL.rotation = 2.6 + Math.sin(t * 6) * .15; f.armR.rotation = -2.6 - Math.sin(t * 6) * .15; f.bauch.y = -66 + Math.sin(t * 12) * 1.2; }
}
