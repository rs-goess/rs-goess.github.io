// The world End. Grafik in grafik.js, Klang-Grundfunktionen in werkzeug.js.
// Maßstab: 1 m = 90 Spielpixel. Der Mensch ist 1 m groß. Hauptgerät: Tablet im Querformat.
const STIL = { gelb: 0xF2C230, dunkel: 0x56635D };          // Schrift und Farben kommen aus stile.js
const WERTE = {
  ziel: 100, start: 0, leben: 3, schutz: 1500,
  breite: 2400, boden: 470, rand: 250,
  start_x: 330, ersteVonRechts: 12000,              // freie Fläche links, am Anfang kommt niemand von hinten
  zielwinkel: 65,                                   // so steil (Grad) zielt der Mensch nach oben und unten
  tempo: 260, sprung: 565, schwere: 1100, nachKante: 100, vorLandung: 120,
  abstand: [1900, 400], gleichzeitig: [4, 18],      // von Zombie 0 bis Zombie 75
  schneller: .5,                                    // Tempozuschlag der Zombies bis Zombie 75
  zeitstopp: 45, schaerfe: 2                        // höchste Bildschärfe, wird auf langsamen Geräten gesenkt
};
const WAFFEN = [
  { name: 'Pistole', bild: 'pistole', schaden: 2, pause: 270, magazin: 12, laden: 800, streuung: 0, weite: 800, durch: 1, stoss: 90, ton: [420, 120] },
  { name: 'Ratsche', bild: 'ratsche', schaden: 1, pause: 80, magazin: 30, laden: 1500, streuung: 7, weite: 430, durch: 1, stoss: 45, ton: [700, 260] },
  { name: 'Langrohr', bild: 'langrohr', schaden: 5, pause: 560, magazin: 8, laden: 1700, streuung: 0, weite: 1000, durch: 2, stoss: 220, ton: [220, 50] }
];
const ARTEN = {
  wanker: { leben: 4, tempo: 70, breit: 1, ab: 0, anteil: 5 },
  huepfer: { leben: 2, tempo: 150, breit: .75, ab: 25, anteil: 3 },
  brocken: { leben: 14, tempo: 45, breit: 1.5, ab: 50, anteil: 2 }
};
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const B = WERTE.boden, W = WERTE.breite;

// ---------- Bildfläche: immer 960 breit, Höhe passt sich dem Gerät an (540 bis 740) ----------
const Flaeche = { R: 1, H: 540, oben: 0, grenze: WERTE.schaerfe, touch: matchMedia('(pointer: coarse)').matches };
function messen() {
  const b = innerWidth || 960, h = innerHeight || 540;
  Flaeche.H = Math.round(Phaser.Math.Clamp(960 * h / b, 540, 740));
  const extra = Flaeche.H - 540; Flaeche.oben = -Math.round(extra - Math.min(130, extra * .62));   // mehr Straße unten: Platz für die Daumen
  const breit = Math.min(b, h * 960 / Flaeche.H);
  Flaeche.R = Phaser.Math.Clamp(Math.ceil(breit * devicePixelRatio / 960 * 4) / 4, 1, Flaeche.grenze);
}
function anpassen(spiel) {
  messen(); spiel.scale.setGameSize(Math.round(960 * Flaeche.R), Math.round(Flaeche.H * Flaeche.R));
  for (const s of spiel.scene.getScenes(true)) { kamera(s); s.anordnen?.(); if (innerHeight > innerWidth && Flaeche.touch && !document.documentElement.classList.contains('hochkant')) s.pausieren?.(true); }
}
const kamera = s => { const c = s.cameras.main; c.setSize(s.scale.width, s.scale.height); c.setOrigin(0, 0).setZoom(Flaeche.R); c.scrollY = Flaeche.oben; return c; };

// ---------- Eingabe: Tastatur und Touch ----------
class Steuer {
  constructor(s) {
    this.s = s; this.neu = false; s.input.addPointer(4);
    this.T = s.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE');
    s.input.keyboard?.on('keydown', e => { Flaeche.touch = false; if (e.code === 'Space' && !e.repeat) this.neu = true; });
    s.input.on(Phaser.Input.Events.POINTER_UP, p => { if (p.wasTouch) Flaeche.touch = true; this.neu = this.neu || !this.gesperrt; this.gesperrt = false; });
  }
  start() { const n = this.neu; this.neu = false; return n; }
  lesen() {
    const an = (...n) => n.some(k => this.T?.[k].isDown), H = Flaeche.H;
    let links = an('LEFT', 'A'), rechts = an('RIGHT', 'D'), hoch = an('UP', 'W'), feuer = an('SPACE');
    for (const p of this.s.input.manager.pointers) {
      if (!p.isDown) continue;
      const x = p.x / Flaeche.R, y = p.y / Flaeche.R;
      if (!p.wasTouch) { if (y > 90 && y < H - 74) feuer = true; continue; }
      if (y < 96) continue;
      if (x < 340) x < 144 ? links = true : rechts = true;             // großzügig: ganze linke Seite, Daumen darf rutschen
      else if (x > 660) Math.hypot(x - 872, y - (H - 92)) - 14 < Math.hypot(x - 728, y - (H - 66)) ? feuer = true : hoch = true;
    }
    return { x: rechts - links, hoch, feuer };
  }
}

// ---------- Klang ----------
for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => { try { (Klang.ctx ??= new AudioContext()).resume(); wind(); } catch { /* ohne Ton */ } });
function wind() {
  if (Klang.wind) return;
  const c = Klang.ctx, n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0, v = 0; i < n; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 5 * Math.min(1, i / 4000, (n - i) / 4000); }
  const q = c.createBufferSource(), f = c.createBiquadFilter(), g = Klang.wind = c.createGain(), l = c.createOscillator(), lg = c.createGain();
  q.buffer = b; q.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 2.5; g.gain.value = Klang.aus ? 0 : .12;
  l.frequency.value = .13; lg.gain.value = 190; l.connect(lg); lg.connect(f.frequency); q.connect(f); f.connect(g); g.connect(c.destination); q.start(); l.start();
}
function stumm(aus) { Klang.aus = aus; if (Klang.wind) Klang.wind.gain.value = aus ? 0 : .12; }
document.addEventListener('visibilitychange', () => { try { document.hidden ? Klang.ctx?.suspend() : Klang.ctx?.resume(); } catch { /* egal */ } });

// ---------- Gemeinsames ----------
const schreibe = (s, x, y, t, gr, farbe = STIL.hell) => s.add.text(x, y, t, { fontFamily: STIL.schrift, fontSize: gr, fontStyle: 'bold', color: farbe, align: 'center' }).setOrigin(.5).setResolution(2);
function stadt(s, n = 'g') {
  const alles = [];
  s.himmel = gib(s, 0, 0, 'himmel' + n).setOrigin(0).setScrollFactor(0); alles.push(s.himmel);
  for (let t = 0; t < 2; t++) alles.push(gib(s, t * 800, -90, 'fern' + n + t).setOrigin(0).setScrollFactor(.4, 1));
  for (let t = 0; t < 3; t++) if (s.textures.exists('stadt' + n + t)) alles.push(gib(s, t * 800, -200, 'stadt' + n + t).setOrigin(0));
  for (let t = 0; t < 3; t++) gib(s, t * 800, B - 8, 'strasse' + t).setOrigin(0);
  return alles;
}
function leben(s) {          // Dinge, die sich auch ohne Spieler bewegen
  if (RUHIG) return;
  for (const [x, y] of [[250, 90], [820, 130]]) s.add.particles(x, y, 'rauch', { frequency: 900, lifespan: 7000, speedY: { min: -22, max: -14 }, speedX: { min: 10, max: 22 }, scale: { start: .3, end: 1.3 }, alpha: { start: .75, end: 0 }, rotate: { min: -30, max: 30 }, advance: 6000 }).setScrollFactor(.4, 1).setDepth(-1);
  for (const x of [456, 1216, 1996]) { const z = gib(s, x, B - 354, 'schild').setOrigin(.5, 0).setAngle(-7); s.tweens.add({ targets: z, angle: 8, duration: 1500 + x % 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
  s.add.particles(0, 0, 'flocke', { x: { min: -100, max: 960 }, y: -10, frequency: 330, lifespan: 11000, speedY: { min: 35, max: 70 }, speedX: { min: 5, max: 40 }, rotate: { start: 0, end: 300 }, scale: { min: .3, max: .8 }, alpha: { min: .35, max: .8 }, advance: 11000 }).setScrollFactor(0).setDepth(15);
  for (let i = 0; i < 3; i++) {
    const p = gib(s, -50, B - 20, 'papier').setDepth(7), los = () => { p.setPosition(-40, B - Phaser.Math.Between(10, 60)); s.tweens.add({ targets: p, x: W + 60, angle: 1400, duration: Phaser.Math.Between(11000, 17000), delay: Phaser.Math.Between(0, 6000), onComplete: los }); s.tweens.add({ targets: p, y: '-=70', duration: 1300, yoyo: true, repeat: 5, ease: 'Sine.easeInOut' }); };
    los();
  }
}
// Strichliste in Fünferbündeln, wie mit Kreide an die Hauswand
function striche(g, x, y, zahl, k = 1) {
  g.clear();
  for (let i = 0; i < WERTE.ziel; i++) {
    const b = Math.floor(i / 5), bx = x + (b % 10) * 25 * k, by = y + Math.floor(b / 10) * 26 * k, n = i % 5, w = i * 7 % 5 / 2.5 - 1;
    g.lineStyle((i < zahl ? 3 : 1.4) * k, i < zahl ? STIL.strich : FZ(0x7C8A80), i < zahl ? 1 : .55);
    n < 4 ? g.lineBetween(bx + n * 4.6 * k + w, by + w, bx + n * 4.6 * k, by + 18 * k) : g.lineBetween(bx - 3 * k, by + 14 * k + w, bx + 17 * k, by + 3 * k);
  }
}

// ---------- Szenen ----------
class Laden extends Phaser.Scene {
  constructor() { super('Laden'); }
  create() { setzeStil(Stand.stil); kamera(this); schreibe(this, 480, 250, 'Die Stadt wird gezeichnet …', 26, '#E6E8D0'); const los = () => this.time.delayedCall(60, () => { bilderWegwerfen(this); bilderBauen(this); erfolgBilder(this); this.scene.start('Titel'); });
    Art === STILE.stift ? Promise.race([document.fonts.load('20px "Patrick Hand"'), new Promise(r => setTimeout(r, 2500))]).then(los, los) : los(); }
}

class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    kamera(this); stadt(this); leben(this);
    this.add.rectangle(480, 200, 960, 1200, STIL.schleier, .3);
    this.figur = gib(this, 180, B + 9, 'menschVorn').setOrigin(.5, 1).setScale(3 / SCHARF.menschVorn);
    this.hut = this.add.image(0, 0, 'muetze'); hutVorn(this.hut, 180, B + 9, 3); this.kitzel = 0;
    this.add.zone(180, B - 125, 220, 280).setInteractive().on('pointerdown', () => { this.ein.gesperrt = true; this.kitzeln(); });
    const m = this.add.graphics().lineStyle(5, parseInt(STIL.hell.slice(1), 16)), o = B - 270, u = B + 5;
    m.lineBetween(312, o, 311, u); m.lineBetween(300, o + 1, 324, o); m.lineBetween(299, u, 323, u + 1);
    gib(this, 364, (o + u) / 2, 'einMeter');
    gib(this, 655, 118, 'titel1');
    schreibe(this, 655, 192, 'Mission: 100 Zombies.', 27);
    schreibe(this, 655, 224, 'Stirbst du, fängst du wieder bei 0 an.', 20);
    this.hilfe = schreibe(this, 655, 318, '', 20).setLineSpacing(8);
    this.los = schreibe(this, 655, 400, '', 32, STIL.gelbText);
    [, this.wandText] = knopfText(this, 520, 496, `Stempelwand ${geschafft()}/${ERFOLGE.length}`, () => this.scene.start('Wand')); knopfText(this, 795, 496, 'Stil: ' + Art.name, () => this.scene.start('Stilwahl'));
    if (document.fullscreenEnabled) {
      this.voll = gib(this, 920, 0, 'kVoll').setInteractive().setScrollFactor(0);
      this.voll.on('pointerdown', () => { this.ein.gesperrt = true; }).on('pointerup', () => { try { this.scale.toggleFullscreen(); } catch { /* nicht erlaubt */ } });
    }
    this.ein = new Steuer(this); this.meldetGerade = false; this.meldungen = []; this.anordnen();
  }
  kitzeln() {
    ton({ von: 500 + this.kitzel * 45, bis: 800 + this.kitzel * 45, dauer: .09, laut: .1 });
    this.tweens.killTweensOf([this.figur, this.hut]); this.tweens.add({ targets: [this.figur, this.hut], angle: { from: this.kitzel % 2 ? 5 : -5, to: 0 }, duration: 220, ease: 'Back.easeOut' });
    if (++this.kitzel === 10 && erfolg(this, 'nase')) { hutVorn(this.hut, 180, B + 9, 3); this.wandText.setText(`Stempelwand ${geschafft()}/${ERFOLGE.length}`); }
  }
  anordnen() {
    this.voll?.setPosition(920, 40);
    this.hilfe.setText(Flaeche.touch ? 'Linker Daumen: laufen\nRechter Daumen: springen und schießen\nWaffe unten antippen: wechseln' : 'Pfeile oder WASD: laufen und springen\nLeertaste halten: schießen\n1, 2, 3: Waffe wechseln     P: Pause     M: Ton');
    this.los.setText(Flaeche.touch ? 'Tippen zum Start' : 'Leertaste zum Start');
  }
  update(t) {
    this.los.setAlpha(RUHIG || t % 1200 < 850 ? 1 : .4);
    if (this.ein.start()) { ton({ von: 200, bis: 500 }); this.scene.start('Spiel'); }
  }
}

class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create() {
    Object.assign(this, { zahl: WERTE.start, leben: WERTE.leben, vorbei: false, ruht: false, uhr: 0, naechster: 900, richtung: 1, schutzBis: 0, amBoden: -999, sprungWunsch: -999, warHoch: true, wegBis: 0, waffe: 0, serie: 0, serieBis: 0, takt: 0, taktZeit: 0, rueck: 0, luft: false, messung: [0, 0], meldetGerade: false, meldungen: [], neueErfolge: [], nurPistole: true, inLuft: 0, daneben: 0, ruhigSeit: 0, imKino: 0, winkel: 0, winkelBis: 0 });
    this.magazine = WAFFEN.map(w => ({ voll: w.magazin, bereit: 0, laedtBis: 0 }));
    kamera(this); stadt(this); leben(this);
    this.physics.world.resume(); this.physics.world.gravity.y = WERTE.schwere;

    // Trefferflächen unsichtbar, darüber die Bilder: Boden, Autowracks, Container
    this.fest = this.physics.add.staticGroup();
    const block = (x, y, b, h) => this.fest.add(this.add.rectangle(x + b / 2, y + h / 2, b, h).setVisible(false));
    block(-400, B, W + 800, 70);
    for (const x of [640, 1680]) { block(x, B - 70, 360, 70); block(x + 90, B - 117, 180, 47); gib(this, x - 10, B - 131, 'auto').setOrigin(0); }
    block(1230, B - 105, 230, 105); gib(this, 1220, B - 121, 'container').setOrigin(0);
    for (const x of [420, 1180, 1960]) gib(this, x, B + 4, 'laterne').setOrigin(.2, 1);
    // Absperrungen halten nur den Menschen auf, damit Zombies vom Rand nie direkt neben ihm auftauchen
    this.sperre = this.physics.add.staticGroup();
    for (const x of [WERTE.rand - 20, W - WERTE.rand + 20]) { this.sperre.add(this.add.zone(x, 100, 20, 1200)); gib(this, x, B + 4, 'sperre').setOrigin(.5, 1).setDepth(9); }
    this.kraehen = [[466, B - 361], [830, B - 122], [1800, B - 122], [2006, B - 361]].map(([x, y], i) => gib(this, x, y, 'kraehe0').setOrigin(.5, .92).setDepth(3).setFlipX(i % 2 > 0).setData({ x, y }));

    this.flecken = [];
    this.zombies = this.physics.add.group();
    this.schuesse = this.physics.add.group({ allowGravity: false });
    const m = this.mensch = this.physics.add.sprite(WERTE.start_x, B - 60, 'steht0').setScale(1 / Q).setDepth(10);
    m.body.setSize(24 * Q, 84 * Q).setOffset(28 * Q, 11 * Q);
    this.arm = gib(this, 0, 0, 'arm_pistole').setOrigin(14 / 96, 12 / 48).setDepth(11);
    this.hut = this.add.image(0, 0, 'muetze').setDepth(12); this.hutZeigen();
    this.blitz = gib(this, 0, 0, 'blitz').setOrigin(0, .5).setDepth(13).setVisible(false);
    const streu = (bild, scale, life, tint = 0xffffff) => this.add.particles(0, 0, bild, { emitting: false, tint, speed: { min: 60, max: 280 }, angle: { min: 195, max: 345 }, gravityY: 850, scale, rotate: { start: 0, end: 400 }, lifespan: { min: life * .6, max: life } }).setDepth(14);
    this.krumen = streu('scherbe', { start: .9, end: .25 }, 750); this.blut = Stand.konfetti ? streu('konfetti', { start: .8, end: .5 }, 900, [0xF2C230, 0x3F9FB0, 0xE4603F, 0x7DBB62, 0xE6E8D0]) : streu('tropfen', { start: .6, end: .3 }, 500);

    const extra = (bild, depth, o) => this.add.particles(0, 0, bild, { emitting: false, ...o }).setDepth(depth);
    this.huelsen = [-1, 1].map(r => extra('huelse', 12, { speedX: { min: -r * 130, max: -r * 50 }, speedY: { min: -260, max: -170 }, gravityY: 900, rotate: { start: 0, end: 700 }, scale: .5, lifespan: 480 }));
    this.staub = extra('staub', 7, { speedX: { min: -60, max: 60 }, speedY: { min: -40, max: -8 }, scale: { start: .35, end: .8 }, alpha: { start: .7, end: 0 }, lifespan: 420 });
    this.koepfe = Object.fromEntries(Object.keys(ARTEN).map(n => [n, extra('kopf_' + n, 13, { speedX: { min: -150, max: 150 }, speedY: { min: -430, max: -300 }, gravityY: 1000, rotate: { start: 0, end: 540 }, scale: .5, lifespan: 1000, bounds: { x: -200, y: -900, width: W + 400, height: B + 892 }, bounce: .45 })]));
    this.schrittStaub = 0;

    this.physics.add.collider(m, this.fest);
    this.physics.add.collider(m, this.sperre);
    this.physics.add.collider(this.zombies, this.fest);
    this.physics.add.overlap(this.schuesse, this.fest, (a, b) => { this.schussWeg(a.getData('w') ? a : b); }, (a, b) => { const [k, block] = a.getData('w') ? [a, b] : [b, a]; return !k.getData('schraeg') || block === this.fest.getChildren()[0]; });
    this.physics.add.overlap(this.schuesse, this.zombies, (k, z) => this.getroffen(k, z));
    this.physics.add.overlap(m, this.zombies, (_, z) => this.gebissen(z));

    this.anzeigeBauen();
    this.ein = new Steuer(this);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, p => this.getippt(p.x / Flaeche.R, p.y / Flaeche.R));
    this.input.keyboard?.on('keydown', e => {
      const i = ['1', '2', '3'].indexOf(e.key); if (i >= 0) this.wechseln(i);
      if (e.code === 'KeyP') this.ruht ? this.pausieren(false) : this.menue(); if (e.code === 'KeyM') this.tonSchalten();
    });
    const weg = () => this.pausieren(true), E = Phaser.Core.Events;
    this.game.events.on(E.HIDDEN, weg); this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(E.HIDDEN, weg));
    const nach = () => { if (this.ruht) return; this.armZeigen(this.schritt || 16); this.zombieHuete(); };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, nach); this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, nach));
    this.kameraFolgt(1); this.anordnen();
  }

  anzeigeBauen() {
    const fest = (o, d) => o.setScrollFactor(0).setDepth(d), knopf = (n, a = .72) => fest(gib(this, 0, 0, n), 60).setAlpha(a);
    fest(gib(this, 8, 6, 'tafel').setOrigin(0), 50);
    this.ziffern = [0, 1, 2].map(() => fest(gib(this, 0, 45, 'z0'), 51));
    this.strichBild = fest(this.add.graphics(), 51);
    this.herzen = Array.from({ length: WERTE.leben }, (_, i) => fest(gib(this, 560 + i * 52, 44, 'menschVorn').setScale(.72 / SCHARF.menschVorn), 51));
    this.felder = WAFFEN.map((w, i) => ({
      rahmen: fest(gib(this, 0, 0, 'feld'), 51), bild: fest(gib(this, 0, 0, w.bild), 52), nr: fest(schreibe(this, 0, 0, i + 1, 13, '#1D2423'), 52),
      grund: fest(this.add.rectangle(0, 0, 88, 8, STIL.tinte).setOrigin(0, .5), 52), balken: fest(this.add.rectangle(0, 0, 86, 6, STIL.gelb).setOrigin(0, .5), 53)
    }));
    this.touchKnoepfe = { links: knopf('kLinks'), rechts: knopf('kRechts'), hoch: knopf('kSprung'), feuer: knopf('kFeuer') };
    this.kTon = knopf(Klang.aus ? 'kStumm' : 'kTon', .85); this.kPause = knopf('kPause', .85);
    this.pauseBild = [fest(this.add.rectangle(480, 370, 960, 760, STIL.schleier, .65), 58), fest(schreibe(this, 480, 0, 'Pause', 58, STIL.gelbText), 59), fest(schreibe(this, 480, 0, 'Tippen zum Weiterspielen', 24), 59)];
    this.pauseBild.forEach(o => o.setVisible(false));
    this.zaehlerZeigen(); this.wechseln(0, true);
  }
  anordnen() {               // nach jeder Größenänderung
    const H = Flaeche.H, k = this.touchKnoepfe;
    k.links.setPosition(78, H - 68); k.rechts.setPosition(210, H - 68); k.hoch.setPosition(728, H - 66); k.feuer.setPosition(872, H - 92);
    this.kTon.setPosition(850, 42); this.kPause.setPosition(920, 42);
    this.felder.forEach((f, i) => { const x = 356 + i * 119, y = H - 37; f.rahmen.setPosition(x, y); f.bild.setPosition(x + 4, y - 5); f.nr.setPosition(x - 44, y - 19); f.grund.setPosition(x - 44, y + 21); f.balken.setPosition(x - 43, y + 21); });
    this.pauseBild[1].y = H * .4; this.pauseBild[2].y = H * .4 + 62;
  }
  zaehlerZeigen() {
    const t = String(this.zahl), b = [...t].map(z => (SCHNITT[z][0] + 3.3) * 4.4), summe = b.reduce((a, c) => a + c, 0); let x = 62 - summe / 2;
    this.ziffern.forEach((z, i) => { z.setVisible(i < t.length); if (i < t.length) { z.setTexture('z' + t[i]).setPosition(x + b[i] / 2, 45); x += b[i]; } });
    striche(this.strichBild, 118, 22, this.zahl);
    const f = Phaser.Display.Color.Interpolate.ColorWithColor(new Phaser.Display.Color(255, 255, 255), new Phaser.Display.Color(255, 196, 140), 100, this.zahl);   // es wird Morgen
    this.himmel.setTint(Phaser.Display.Color.GetColor(f.r, f.g, f.b));
  }
  wechseln(i, still) {
    if (this.vorbei) return;
    this.waffe = i; this.arm.setTexture('arm_' + WAFFEN[i].bild);
    this.felder.forEach((f, n) => { f.rahmen.setTexture(n === i ? 'feldAn' : 'feld').setAlpha(n === i ? 1 : .8); f.nr.setVisible(!Flaeche.touch); });
    if (!still) ton({ von: 300, bis: 420, dauer: .05, form: 'square', laut: .05 });
  }
  getippt(x, y) {
    if (y < 84 && x > 885) return this.ruht ? this.pausieren(false) : this.menue();
    if (y < 84 && x > 815) return this.tonSchalten();
    if (this.ruht) return this.pausieren(false);
    if (y > Flaeche.H - 78 && x > 296 && x < 654) this.wechseln(Phaser.Math.Clamp(Math.floor((x - 296) / 119.4), 0, 2));
  }
  tonSchalten() { stumm(!Klang.aus); this.kTon.setTexture(Klang.aus ? 'kStumm' : 'kTon'); }
  menue() {
    if (this.vorbei) return; this.pausieren(true);
    Spielmenue.oeffnen({ farben: FENSTER, ton: () => this.tonSchalten(), weiter: () => this.pausieren(false), mehr: [['Zum Startbild', () => this.scene.start('Titel')]] });
  }
  pausieren(an) {
    if (this.vorbei || an === this.ruht) return;
    this.ruht = an; this.pauseBild.forEach(o => o.setVisible(an)); this.kPause.setTexture(an ? 'kWeiter' : 'kPause');
    an ? (this.physics.world.pause(), this.mensch.anims.pause(), this.tweens.pauseAll()) : (this.physics.world.resume(), this.mensch.anims.resume(), this.tweens.resumeAll());
  }
  kameraFolgt(f) { const c = this.cameras.main, z = Phaser.Math.Clamp(this.mensch.x - 480 + this.richtung * 50, 0, W - 960); c.scrollX = Phaser.Math.Linear(c.scrollX, z, f); }

  update(zeit, dt) {
    this.tempoPruefen();
    dt = Math.min(dt, 50);
    const k = this.touchKnoepfe; for (const n in k) k[n].setVisible(Flaeche.touch);
    if (this.ruht) return;
    this.kameraFolgt(1 - Math.exp(-dt / 130));
    this.schritt = dt;
    if (this.vorbei) return;
    this.uhr += dt;
    const t = this.uhr, m = this.mensch, b = m.body, { x, hoch, feuer } = this.ein.lesen();
    k.links.setAlpha(x < 0 ? 1 : .72); k.rechts.setAlpha(x > 0 ? 1 : .72); k.hoch.setAlpha(hoch ? 1 : .72); k.feuer.setAlpha(feuer ? 1 : .72);

    // Laufen und Springen
    if (t > this.wegBis) b.setVelocityX(Phaser.Math.Linear(b.velocity.x, x * WERTE.tempo, Math.min(1, dt / 55)));
    if (x) this.richtung = x;
    m.setFlipX(this.richtung < 0);
    if (b.blocked.down) { this.amBoden = t; if (this.luft) { this.luft = false; this.staub.emitParticleAt(m.x, m.y + 44, 5); ton({ von: 110, bis: 60, dauer: .07, laut: .07 }); } }
    else if (t - this.amBoden > 120) this.luft = true;
    if (hoch && !this.warHoch) this.sprungWunsch = t;
    this.warHoch = hoch;
    if (t - this.sprungWunsch < WERTE.vorLandung && t - this.amBoden < WERTE.nachKante) {
      b.setVelocityY(-WERTE.sprung); this.sprungWunsch = this.amBoden = -999; this.luft = true;
      ton({ von: 240, bis: 430, dauer: .1, laut: .06 });
    }
    if (!b.blocked.down) { m.stop(); m.setTexture(b.velocity.y < 60 ? 'springt' : 'faellt'); }
    else m.play(Math.abs(b.velocity.x) > 40 ? 'laufen' : 'stehen', true);
    if (b.blocked.down && Math.abs(b.velocity.x) > 200 && t > this.schrittStaub) { this.schrittStaub = t + 190; this.staub.emitParticleAt(m.x - this.richtung * 8, m.y + 44, 1); }
    m.setAlpha(t < this.schutzBis ? (Math.floor(t / 90) % 2 ? .4 : .95) : 1); this.arm.setAlpha(m.alpha);

    // Nachladen läuft auch bei weggesteckten Waffen weiter
    this.magazine.forEach((g, i) => {
      const w = WAFFEN[i];
      if (g.laedtBis && t >= g.laedtBis) { g.voll = w.magazin; g.laedtBis = 0; if (i === this.waffe) ton({ von: 500, bis: 760, dauer: .06, form: 'square', laut: .05 }); }
      this.felder[i].balken.setScale(g.laedtBis ? 1 - (g.laedtBis - t) / w.laden : g.voll / w.magazin, 1).setFillStyle(g.laedtBis ? FZ(0x8E9A8C) : STIL.gelb);
    });
    if (feuer) this.schiessen(t);

    for (const s of this.schuesse.getChildren().slice()) if (Math.abs(s.x - s.getData('x0')) > s.getData('w').weite) this.schussWeg(s);
    this.zombiesLenken(t);
    this.kraehenPruefen(feuer ? 210 : 130);
    this.erfolgePruefen(t, dt, feuer);
    this.trommel(dt);
    if (t >= this.naechster) this.zombieKommt(t);
  }

  tempoPruefen() {           // zu langsam? Dann Schärfe senken statt ruckeln
    const e = this.messung; e[0] += this.game.loop.rawDelta; if (++e[1] < 120) return;
    const mittel = e[0] / e[1]; this.messung = [0, 0];
    if (mittel > 23 && mittel < 200 && Flaeche.R > 1) { Flaeche.grenze = Math.max(1, Flaeche.R - .5); anpassen(this.game); }
  }
  trommel(dt) {              // wird schneller, je mehr Zombies besiegt sind
    this.taktZeit -= dt; if (this.taktZeit > 0) return;
    const n = this.takt++ % 8, f = Math.min(1, this.zahl / 100); this.taktZeit += 330 - 110 * f;
    if (n === 0 || n === 3 || n === 4) ton({ von: 105, bis: 42, dauer: .2, form: 'sine', laut: .2 });
    if (n === 2 || n === 6 || this.zahl >= 50 && n === 7) ton({ von: 900, bis: 500, dauer: .03, form: 'triangle', laut: .05 });
    if (this.zahl >= 75 && n % 2) ton({ dauer: .03, form: 'rauschen', laut: .03 });
  }
  kraehenPruefen(nah) {
    for (const k of this.kraehen) {
      if (k.getData('weg') || Math.abs(k.x - this.mensch.x) > nah) continue;
      k.setData('weg', true); Stand.kraehen++; sichern(); if (Stand.kraehen >= 15) erfolg(this, 'kraehe'); const r = k.x < this.mensch.x ? -1 : 1; k.setFlipX(r < 0);
      ton({ von: 520, bis: 300, dauer: .12, form: 'sawtooth', laut: .03 });
      this.tweens.add({ targets: k, x: k.x + r * 520, y: -260, duration: 2300, ease: 'Sine.easeIn', onUpdate: () => k.setTexture(Math.floor(this.time.now / 90) % 2 ? 'kraehe1' : 'kraehe2'), onComplete: () => this.time.delayedCall(15000, () => k.setTexture('kraehe0').setPosition(k.getData('x'), k.getData('y')).setData('weg', Math.abs(k.getData('x') - this.mensch.x) < 560)) });
    }
  }

  zombieHuete() { if (Stand.zhut) for (const z of this.zombies.getChildren()) z.getData('hut')?.setPosition(z.x + Math.sin(z.rotation) * 35 + (z.flipX ? -1 : 1), z.y - Math.cos(z.rotation) * 35).setAngle(z.angle); }
  hutZeigen() { this.hut?.setVisible(!!Stand.hut); if (Stand.hut) this.hut?.setTexture(Stand.hut).setScale(1 / 6); }
  erfolgePruefen(t, dt, feuer) {
    if (feuer) { this.ruhigSeit = t; this.imKino = 0; }
    if (t - this.ruhigSeit > 30000) erfolg(this, 'frieden');
    const m = this.mensch, z = this.zombies.getChildren();
    this.imKino = [...KINO].some(x => Math.abs(m.x - x) < 90) ? this.imKino + dt : 0;
    if (this.imKino > 8000) erfolg(this, 'kino');
    if (z.length >= 6 && [-1, 1].some(r => { const d = z.map(q => (q.x - m.x) * r).filter(q => q > 0 && q < 620).sort((a, b) => a - b); return d.length >= 6 && d.length === z.length && d.slice(0, 6).every((q, i) => !i || q - d[i - 1] < 110); })) erfolg(this, 'polonaise');
  }

  armZeigen(dt) {
    const m = this.mensch, r = this.richtung; this.rueck *= Math.exp(-dt / 60);
    const wipp = m.body.blocked.down && Math.abs(m.body.velocity.x) > 40 ? Math.sin(this.uhr / 58) * 1.2 : 0;
    this.arm.setFlipX(r < 0).setOrigin(r < 0 ? 82 / 96 : 14 / 96, 12 / 48).setPosition(m.x + r * (1 - this.rueck * .5), m.y - 16 + wipp).setAngle(-r * this.rueck * 1.4 + r * Phaser.Math.RadToDeg(this.uhr < this.winkelBis ? this.winkel : 0));
    if (Stand.hut && !this.vorbei) this.hut.setFlipX(r < 0).setOrigin(.5, 38 / 60).setPosition(m.x + r * (m.body.blocked.down && !wipp ? 1 : 4), m.y - 36.5 + wipp).setAlpha(m.alpha);
  }

  // Winkel zum nächsten Zombie vor dem Menschen. Geradeaus, wenn er auf gleicher Höhe steht, schräg, wenn er auf Auto oder Container ist (oder der Mensch).
  zielen(weite) {
    const m = this.mensch, r = this.richtung, bloecke = this.fest.getChildren().slice(1);
    let nah = weite, winkel = 0;
    for (const z of this.zombies.getChildren()) {
      const dx = (z.x - m.x) * r, dy = z.y - m.y;
      if (dx < 8 || dx > nah) continue;
      if (Math.abs(dy) < 40) {
        if (bloecke.some(b => { const q = b.getBounds(), x = (b.x - m.x) * r; return x > 0 && x < dx && q.top < m.y - 11 && q.bottom > m.y - 11; })) continue;   // Deckung
        nah = dx; winkel = 0;
      } else {
        const a = Math.atan2(dy + 11, dx);
        if (Math.abs(a) <= Phaser.Math.DegToRad(WERTE.zielwinkel)) { nah = dx; winkel = a; }
      }
    }
    return winkel;
  }
  schiessen(t) {
    const w = WAFFEN[this.waffe], g = this.magazine[this.waffe];
    if (g.laedtBis || t < g.bereit) return;
    g.bereit = t + w.pause;
    if (--g.voll <= 0) g.laedtBis = t + w.laden;
    if (this.waffe) this.nurPistole = false;
    const ziel = this.winkel = this.zielen(w.weite); this.winkelBis = t + 250;
    const r = this.richtung, lang = [48, 54, 66][this.waffe], hoehe = this.mensch.y - [11, 11, 13][this.waffe];
    const x = this.mensch.x + r * lang * Math.cos(ziel), y = hoehe + lang * Math.sin(ziel);
    const k = this.schuesse.create(this.mensch.x + r * 14, hoehe, 'schuss').setScale(this.waffe === 2 ? .8 : .5).setDepth(9);
    k.setData({ w, x0: this.mensch.x, durch: w.durch, alt: new Set(), tote: 0, schraeg: !!ziel });
    const a = ziel + Phaser.Math.DegToRad(Phaser.Math.FloatBetween(-w.streuung, w.streuung));
    k.setVelocity(Math.cos(a) * 1000 * r, Math.sin(a) * 1000).setFlipX(r < 0).setRotation(a * r);
    k.body.setSize(26 / k.scaleX, 8 / k.scaleY);
    this.rueck = this.waffe === 2 ? 11 : 4; this.huelsen[r < 0 ? 0 : 1].emitParticleAt(this.mensch.x + r * 24, y - 4, 1);
    this.blitz.setOrigin(r < 0 ? 1 : 0, .5).setPosition(x, y).setFlipX(r < 0).setRotation(ziel * r).setScale((this.waffe === 2 ? 1.4 : .9) / Q).setVisible(true);
    this.time.delayedCall(45, () => this.blitz.setVisible(false));
    if (this.waffe === 2 && !RUHIG) this.cameras.main.shake(70, .003);
    ton({ von: w.ton[0], bis: w.ton[1], dauer: .09, form: 'square', laut: .05 });
    ton({ dauer: this.waffe === 2 ? .16 : .05, form: 'rauschen', laut: .08 });
  }

  zombieKommt(t) {
    const f = Math.min(1, this.zahl / 75), misch = ([a, b]) => a + (b - a) * f;
    this.naechster = t + misch(WERTE.abstand) * Phaser.Math.FloatBetween(.75, 1.25);
    const da = this.zombies.countActive();
    if (da >= misch(WERTE.gleichzeitig) || this.zahl + da >= WERTE.ziel) return;
    const topf = Object.entries(ARTEN).filter(([, a]) => this.zahl >= a.ab).flatMap(([n, a]) => Array(a.anteil).fill(n));
    const name = Phaser.Utils.Array.GetRandom(topf), a = ARTEN[name], seite = t < WERTE.ersteVonRechts || Math.random() < .5 ? 1 : -1, k = this.cameras.main.scrollX;
    const z = this.zombies.create(seite < 0 ? Math.max(-60, k - 60) : Math.min(W + 60, k + 1020), B - 46, name + 0).setScale(1 / Q).setDepth(8);
    z.body.setSize(26 * a.breit * Q, 80 * Q).setOffset((55 - 13 * a.breit) * Q, 20 * Q);
    z.setData({ a, name, leben: a.leben, v: a.tempo * Phaser.Math.FloatBetween(.85, 1.15) * (1 + WERTE.schneller * f), takt: Math.random() * 6, stossBis: 0 });
    // Taucht nie in einem Hindernis auf
    while (this.fest.getChildren().slice(1).some(o => Phaser.Geom.Intersects.RectangleToRectangle(o.getBounds(), new Phaser.Geom.Rectangle(z.x - 20, z.y - 40, 40, 80)))) z.y -= 20;
    z.body.reset(z.x, z.y);
    if (Stand.zhut) z.setData('hut', this.add.image(z.x, z.y, 'party').setScale(1 / 6).setOrigin(.5, 38 / 60).setDepth(8));
    if (Math.random() < .35) ton({ von: 95, bis: 70, dauer: .5, form: 'sawtooth', laut: .03 });
  }

  // Eine einzige Regel: geh zum Menschen. Ist etwas im Weg, klettere langsam drüber.
  zombiesLenken(t) {
    for (const z of this.zombies.getChildren()) {
      const b = z.body, d = z.data.values, dx = this.mensch.x - z.x, r = Math.sign(dx);
      z.setFlipX(dx < 0);
      z.setAngle(Math.sin(t / (d.name === 'huepfer' ? 90 : 210) + d.takt) * (d.name === 'brocken' ? 4 : 7));
      z.setTexture(d.name + (b.blocked.down ? (d.name === 'brocken' ? 0 : 1) : b.velocity.y < 0 ? 2 : 0));
      if (t < d.stossBis) continue;
      b.setVelocityX(Math.abs(dx) < 6 ? 0 : r * d.v);
      if (r < 0 ? b.blocked.left : b.blocked.right) b.setVelocityY(-105);
      else if (b.blocked.down) b.setVelocityY(d.name === 'huepfer' ? -230 : d.name === 'wanker' ? -65 : 0);
    }
  }
  schussWeg(k) { if (k.active && !k.getData('alt').size && ++this.daneben >= 40) erfolg(this, 'loecher'); k.destroy(); }
  getroffen(k, z) {
    if (!k.active || !z.active) return;
    const d = z.data.values, w = k.getData('w'), alt = k.getData('alt'), r = Math.sign(k.body.velocity.x);
    if (alt.has(z)) return;
    alt.add(z); this.daneben = 0;
    d.leben -= w.schaden; d.stossBis = this.uhr + 110;
    z.setVelocityX(r * w.stoss / d.a.breit);
    this.blut.emitParticleAt(k.x, k.y, 3);
    z.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(60, () => z.active && z.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
    const weg = k.getData('durch') - 1; k.setData('durch', weg);
    if (d.leben <= 0) { const n = k.getData('tote') + 1; k.setData('tote', n); if (n === 2) erfolg(this, 'doppelt'); }
    if (weg <= 0) k.destroy();
    d.leben <= 0 ? this.besiegt(z) : ton({ von: 190, bis: 110, dauer: .05, laut: .08 });
  }

  besiegt(z) {
    const { x, y } = z;
    this.krumen.emitParticleAt(x, y, z.getData('name') === 'brocken' ? 26 : 15);
    this.blut.emitParticleAt(x, y - 10, 5); this.koepfe[z.getData('name')].emitParticleAt(x, y - 34, 1);
    if (!Stand.konfetti && z.body.blocked.down && y > B - 60) {
      this.flecken.push(gib(this, x, B + 5, 'fleck').setAlpha(.85).setFlipX(x % 2 > 1).setDepth(4)); if (this.flecken.length > 25) this.flecken.shift().destroy();
    }
    z.getData('hut')?.destroy(); z.destroy();
    this.zahl++; this.zaehlerZeigen();
    this.serie = this.uhr < this.serieBis ? Math.min(this.serie + 1, 12) : 0; this.serieBis = this.uhr + 1500;
    ton({ von: 260 * 2 ** (this.serie / 12), bis: 130, dauer: .14, laut: .15 }); ton({ von: 1300, bis: 700, dauer: .03, form: 'triangle', laut: .08 });
    if (!RUHIG) this.tweens.add({ targets: this.ziffern, scale: { from: 1.3 / Q, to: 1 / Q }, duration: 140 });
    const n = this.zahl, neu = id => erfolg(this, id);
    if (n >= 1) neu('erster'); if (n >= 25) neu('z25'); if (n >= 50) neu('z50');
    if (n >= 40 && this.leben === WERTE.leben) neu('heil');
    if (n >= 30 && this.nurPistole) neu('pistole');
    if (this.serie >= 5) neu('serie');
    if (this.uhr - this.amBoden > 60 && ++this.inLuft >= 10) neu('luft');
    if (n >= WERTE.ziel) { neu('z100'); if (this.uhr < 165000) neu('schnell'); return this.ende(true); }
    this.physics.world.pause();
    this.time.delayedCall(WERTE.zeitstopp, () => this.vorbei || this.ruht || this.physics.world.resume());
  }

  gebissen(z) {
    if (this.vorbei || this.uhr < this.schutzBis) return;
    const m = this.mensch, r = Math.sign(m.x - z.x) || 1;
    this.leben--; this.schutzBis = this.uhr + WERTE.schutz; this.wegBis = this.uhr + 180;
    this.herzen[this.leben].setTint(FZ(0x3F4B46)).setTintMode(Phaser.TintModes.FILL).setAlpha(.6);
    this.blut.emitParticleAt(m.x, m.y - 10, 8);
    m.setVelocity(r * 330, -230);
    if (!RUHIG) this.cameras.main.shake(140, .008);
    ton({ von: 200, bis: 50, dauer: .3, form: 'sawtooth', laut: .14 });
    if (this.leben <= 0) this.ende(false);
  }

  ende(sieg) {
    this.vorbei = true;
    this.physics.world.pause(); this.mensch.stop(); this.blitz.setVisible(false); this.arm.setVisible(sieg);
    if (!sieg) { if (!this.zahl) erfolg(this, 'null'); if (this.zahl >= WERTE.ziel - 10) erfolg(this, 'knapp'); }
    if (!sieg && Stand.hut) this.tweens.add({ targets: this.hut, y: '-=70', x: '+=' + 60 * -this.richtung, angle: 300, duration: 800, ease: 'Quad.easeOut' });
    if (!sieg) {             // auch der Mensch verliert seine Farben
      this.mensch.setTint(FZ(0x59635E)).setTintMode(Phaser.TintModes.FILL).setAlpha(1);
      if (!RUHIG) this.tweens.add({ targets: this.mensch, angle: -90 * this.richtung, y: this.mensch.y + 34, duration: 380, ease: 'Bounce.easeOut' });
    }
    this.time.delayedCall(sieg ? 600 : 1000, () => this.scene.start('Ende', { sieg, zahl: this.zahl, zeit: this.uhr, neue: this.neueErfolge }));
  }
}

class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create({ sieg = false, zahl = 0, zeit = 0, neue = [] }) {
    const s = Math.round(zeit / 1000), dauer = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} Minuten`, rekord = bestwert('the-world-end', zahl);
    kamera(this); stadt(this);
    if (sieg) {              // die Stadt bekommt Farbe
      kulisse(this, true); const farbe = stadt(this, 'b'); farbe.forEach(o => o.setAlpha(0)); this.tweens.add({ targets: farbe, alpha: 1, duration: 1800, delay: 500 });
      [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => this.time.delayedCall(500 + i * 170, () => ton({ von: 262 * 2 ** (n / 12), dauer: .4, laut: .12 })));
      gib(this, 480, B + 9, 'menschVorn').setOrigin(.5, 1); hutVorn(this.add.image(0, 0, 'muetze').setDepth(2), 480, B + 9, 1);
    } else this.add.rectangle(480, 200, 960, 1200, STIL.schleier, .45);
    leben(this);
    gib(this, 480, 205, 'tafel').setDisplaySize(760, 350);
    gib(this, 480, 92, sieg ? 'geschafft' : 'tot');
    const g = this.add.graphics(); striche(g, 235, 142, zahl, 2);
    const unten = schreibe(this, 480, 276, sieg ? `100 Zombies in ${dauer}` : `${zahl} von 100 geschafft. Dein Rekord: ${rekord}`, 24);
    schreibe(this, 480, 330, (sieg ? 'Nochmal: ' : 'Von Anfang an: ') + (Flaeche.touch ? 'tippen' : 'Leertaste'), 28, STIL.gelbText);
    if (!sieg) {             // die Wand wird leer gewischt
      this.tweens.addCounter({ from: zahl, to: 0, delay: 700, duration: RUHIG ? 1 : 200 + zahl * 9, onUpdate: w => striche(g, 235, 142, Math.round(w.getValue()), 2) });
      this.time.delayedCall(700, () => ton({ dauer: .5, form: 'rauschen', laut: .05 }));
      this.time.delayedCall(2600, () => unten.setText(`Wieder 100 Zombies. Dein Rekord: ${rekord}`));
    }
    knopfText(this, sieg ? 800 : 480, 446, `Stempelwand ${geschafft()}/${ERFOLGE.length}`, () => this.scene.start('Wand')); if (neue.length) neue.slice(-5).forEach((e, i) => { const [a, b] = stempel(this, 54, 60 + i * 80, e.bild, true); if (!RUHIG) this.tweens.add({ targets: a, scale: { from: 2 / Q, to: 1 / Q }, duration: 200, delay: 300 + i * 160, ease: 'Quad.easeIn' }); b.setDepth(2); });
    this.ein = { gesperrt: false, start: () => false }; this.time.delayedCall(700, () => { this.ein = new Steuer(this); });
  }
  update() { if (this.ein?.start()) { this.ein = null; this.scene.start('Spiel'); } }
}

messen();
window.spiel = new Phaser.Game({
  type: Phaser.AUTO, parent: 'spiel', width: Math.round(960 * Flaeche.R), height: Math.round(Flaeche.H * Flaeche.R), backgroundColor: 0x1D2423,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: document.documentElement },
  input: { activePointers: 5, touch: { target: 'spiel' } }, disableContextMenu: true,
  physics: { default: 'arcade' },
  scene: [Laden, Titel, Spiel, Ende, Wand, Stilwahl]
});
let warten; addEventListener('resize', () => { clearTimeout(warten); warten = setTimeout(() => anpassen(window.spiel), 150); });
