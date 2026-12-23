// Szenen: Titel → Figur → Spiel → Levelpunkt → Spiel … → Ende
const BODEN = [470, 265], LINKS = 45, RECHTS = 915, OBEN = 58;
const HOCH = finger ? 640 : 540, MITTE = (HOCH - 540) / 2;       // Tablet: unten Platz für die Knöpfe
const TASTE = finger ? 'Tippen' : 'Leertaste';

function buehne(s, mittig = true, farbe = STIL.papier) {
  if (stil.korn) s.add.tileSprite(480, 300, 960, 720, kornBild(s)).setDepth(50).setAlpha(stil.korn * 3);     // Papierkorn oder Kreidestaub
  return s.cameras.main.setOrigin(0).setZoom(SCHARF).setScroll(0, mittig ? -MITTE : 0).setBackgroundColor(F(farbe)); }
function text(s, x, y, t, groesse = 24, farbe = STIL.kuli, extra = {}) {
  const w = s.add.text(x, y, t, { fontFamily: `${stil.schrift}, cursive`, fontSize: groesse * stil.gr, color: css(F(farbe)), padding: { x: 6, y: 5 }, ...extra }).setOrigin(.5).setResolution(SCHARF);
  if (stil.zug === 'neon' && groesse > 26) w.setShadow(0, 0, css(F(farbe)), 9, false, true);
  return w;
}
function knopf(s, x, y, b, h, tun) { return s.add.zone(x, y, b, h).setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.POINTER_DOWN, tun); }
function schild(s, x, y, t, tun, b = 240, h = 64, gr = 34) {
  blatt(s, x - b / 2, y - h / 2, b + 8, h + 8, g => g.lineStyle(3, STIL.kuli).fillStyle(0xfffdf6).fillRoundedRect(3, 3, b, h).strokeRoundedRect(3, 3, b, h));
  knopf(s, x, y, b, h, tun); return text(s, x, y, t, gr);
}
function tasten(s, tun) { s.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, e => { if (!e.repeat) tun(e.code); }); }
// Laufen am Rechner (Pfeile/WASD); am Tablet kommen die Knöpfe dazu, siehe Spiel.lies()
const hautnah = (p, x, y, r) => p.isDown && Math.hypot(p.x / SCHARF - x, p.y / SCHARF - y) < r;

class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    buehne(this);
    blatt(this, 0, 0, 960, 540, g => {
      g.lineStyle(1.1, 0xbcc8d0, .8); for (let y = 30; y < 540; y += 30) g.lineBetween(-5, y, 965, y);
      g.lineStyle(2, 0xc98f7f, .7).lineBetween(66, -5, 66, 545);
      g.lineStyle(2, STIL.blass).lineBetween(690, 442, 960, 442);
      g.lineStyle(3, STIL.kuli).lineBetween(180, 196, 640, 190);
    });
    text(this, 410, 142, 'Escape The World', 88);
    text(this, 410, 262, 'Du bist auf dieses Blatt gezeichnet.\nLöse in jedem Level 4 Rätsel und lauf hinaus,\nbevor der Radiergummi alles wegradiert.', 27, STIL.blei, { align: 'center' });
    const weiter = stand.level > 0 && !stand.fertig;
    if (!this.scene.isActive('Meldung')) this.scene.launch('Meldung');
    const los = () => { Spielstand.aufheben(); Object.assign(stand, { level: 0, fertig: false, lauf: { ...LEER.lauf }, punkte: stand.fertig ? stand.punkte : { ...LEER.punkte } }); speichere(); ton({ von: 300, bis: 700 }); this.scene.start('Figur'); };
    const fort = () => { ton({ von: 300, bis: 700 }); this.scene.start('Spiel', { level: stand.level }); };
    if (weiter) { schild(this, 270, 372, `Weiter: Level ${stand.level + 1}`, fort, 260); schild(this, 550, 372, 'Neu anfangen', los, 240); } else schild(this, 410, 372, 'Los geht’s', los, 260);
    const heft = () => this.scene.start('Heft');
    schild(this, 830, 40, `Stil: ${stil.name}`, () => this.scene.start('Stile'), 230, 54, 27);
    schild(this, 595, 40, 'Spielstand', () => Spielstand.oeffnen(), 200, 54, 27);
    schild(this, stand.weit ? 215 : 410, 452, `Stickerheft ${habe().length}/${ERFOLGE.length}`, heft, 250, 56, 28);
    if (stand.weit) {                                                    // schon erreichte Level einzeln spielen
      text(this, 390, 452, 'Level:', 26, STIL.blei);
      for (let i = 0; i <= stand.weit; i++) schild(this, 452 + i * 58, 452, i + 1, () => { stand.level = i; stand.fertig = false; stand.lauf = { fehler: 0, ganz: i === 0 }; speichere(); fort(); }, 50, 56, 30);
    }
    text(this, 410, 515, finger ? 'Am schönsten im Querformat und mit Ton.' : 'Pfeiltasten: laufen und klettern     Leertaste: benutzen     P: Pause     H: Heft     S: Stil', 22, STIL.blei);
    this.f = figurBild(this, 810, 436, 2.6); this.t = 0;
    tasten(this, c => { if (ok(c)) weiter ? fort() : los(); if (c === 'KeyN') los(); if (c === 'KeyH') heft(); if (c === 'KeyS') this.scene.start('Stile'); });
  }
  update(_, d) { this.t += d / 1000; this.f.setze(810, 436, ruhig ? 'steht' : 'geht', this.t * 7, 1, this.t); }
}

class Figur extends Phaser.Scene {
  constructor() { super('Figur'); }
  create() {
    buehne(this); this.reihe = 0; this.zeilen = []; this.umgezogen = 0;
    text(this, 480, 30, 'Wer entkommt?', 38);
    this.blatt = blatt(this, 0, 0, 960, 540, g => this.male(g));
    this.namen = PERSONEN.map((p, i) => { knopf(this, 230 + i * 250, 84, 236, 60, () => this.person(i)); return text(this, 230 + i * 250, 84, p.name, 30); });
    schild(this, 480, 503, 'Fertig, los!', () => this.los(), 260, 62);
    if (!finger) { text(this, 160, 505, '1, 2, 3: Person\nPfeile: Teil ändern', 20, STIL.blei); text(this, 800, 505, 'Leertaste: Los', 20, STIL.blei); }
    tasten(this, c => {
      const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(c), z = this.zeilen.length;
      if (n >= 0) this.person(n);
      if (c === 'ArrowDown') { this.reihe = (this.reihe + 1) % z; this.neu(); }
      if (c === 'ArrowUp') { this.reihe = (this.reihe + z - 1) % z; this.neu(); }
      if (c === 'ArrowRight') this.wechsel(this.reihe, 1);
      if (c === 'ArrowLeft') this.wechsel(this.reihe, -1);
      if (ok(c)) this.los();
    });
    this.baue();
  }
  person(i) { stand.look.person = i; Object.assign(stand.look, PERSONEN[i].vor); this.reihe = 0; ton({ von: 400, bis: 500 }); this.baue(); }
  baue() {
    this.zeilen.forEach(z => { z.wort.destroy(); z.zone.destroy(); });
    const ziel = { Haare: -100, Bart: -72, Haut: -84, Oberteil: -52, Hose: -20, Schuhe: -4, Tasche: -42 }, seite = [0, 0];
    this.zeilen = PERSONEN[stand.look.person].teile.map((n, i) => {
      const rechts = i % 2, x = rechts ? 750 : 210, y = 160 + seite[rechts]++ * 84;
      return { n, x, y, rechts, zy: 455 + ziel[n] * 3, wort: text(this, x, y, n, 30, STIL.kuli, { align: 'center' }).setLineSpacing(-6), zone: knopf(this, x, y, 200, 80, () => { this.reihe = i; this.wechsel(i, 1); }) };
    });
    this.neu();
  }
  wechsel(i, um) {
    const n = this.zeilen[i].n, l = TEILE[n].length;
    if (++this.umgezogen === 30) erfolg('mode');
    if (n === 'Extra') { const e = ['', ...habe().map(x => x[0])]; stand.look.Extra = e[(e.indexOf(stand.look.Extra) + um + e.length) % e.length]; ton({ von: 500, bis: 620, dauer: .07 }); return this.neu(); }
    stand.look[n] = (stand.look[n] + um + l) % l; ton({ von: 500, bis: 620, dauer: .07 }); this.neu(); }
  neu() { this.zeilen.forEach(z => { if (z.n === 'Extra') return z.wort.setFontSize(24 * stil.gr).setText(`Extra\n${extraVon(stand.look.Extra) ?? (habe().length ? 'ohne' : 'noch keins')}`); const w = TEILE[z.n][stand.look[z.n]]; z.wort.setText(typeof w === 'string' ? `${z.n}\n${w}` : z.n); }); this.blatt.neu(); }
  male(g) {
    g.lineStyle(2, STIL.blass).lineBetween(330, 458, 630, 458);
    zeichneFigur(g, 480, 455, stand.look, { m: 3 });
    this.namen?.forEach((t, i) => { if (i === stand.look.person) g.fillStyle(STIL.feld).fillRect(t.x - t.width / 2 - 6, 70, t.width + 12, 30); });
    this.zeilen.forEach((z, i) => {
      const r = z.rechts ? -1 : 1, w = TEILE[z.n][stand.look[z.n]], x0 = z.x + r * 72, x1 = z.n === 'Tasche' ? 552 : 480 - r * (z.n === 'Schuhe' ? 62 : z.n === 'Oberteil' || z.n === 'Hose' ? 44 : 58), a = Math.atan2(z.zy - z.y, x1 - x0);
      if (z.n === 'Extra') return g.lineStyle(i === this.reihe && !finger ? 4 : 1.5, STIL.kuli).strokeRoundedRect(z.x - 92, z.y - 36, 184, 74);
      if (typeof w === 'number') g.lineStyle(1.8, STIL.blei).fillStyle(w).kasten(z.x - 20, z.y + 18, 40, 15);
      g.lineStyle(2.5, STIL.kuli).lineBetween(x0, z.y, x1, z.zy); for (const k of [2.6, -2.6]) g.lineBetween(x1, z.zy, x1 + Math.cos(a + k) * 14, z.zy + Math.sin(a + k) * 14);
      g.lineStyle(i === this.reihe && !finger ? 4 : 1.5, STIL.kuli).strokeRoundedRect(z.x - 70, z.y - 36, 140, 74);
    });
  }
  los() { speichere(); ton({ von: 300, bis: 700 }); this.scene.start('Spiel', { level: stand.level }); }
}

class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create({ level = 0 }) {
    const P = stand.punkte, W = WERTE.proPunkt;
    Object.assign(this, { level, geloest: [false, false, false, false], tasche: [], dialog: null, stille: 0, zeitWeg: 0, sperre: 0, gang: 0, fertig: false, meldungBis: 0, uhr: 0, benutzt: false, nah: null, art: 'steht',
      dauer: 0, still: 0, drueckt: 0, geklettert: 0, geruettelt: 0, gesucht: 0, patzer: false, abgesetzt: false });    // zählt für die Erfolge
    this.tempo = 1 + P.tempo * W.tempo; this.kraft = 1 + P.kraft * W.kraft;
    this.zeit = WERTE.zeit + P.geduld * W.geduld; this.hinweisNach = Math.max(5, WERTE.hinweisNach - P.nase * W.nase);
    this.figur = { x: 0, y: BODEN[0], stock: 0, blick: 1 };
    this.raum = RAEUME[level](this); this.figur.x = this.raum.start;
    buehne(this, false).fadeIn(300, ...kanal(F(STIL.papier)));
    this.spaene = this.add.particles(0, 0, spanBild(this), { speed: { min: 90, max: 260 }, angle: { min: 200, max: 340 }, gravityY: 520, lifespan: 1100, rotate: { start: 0, end: 540 }, scale: { start: .5, end: .25 }, frame: [0, 1, 2, 3], emitting: false }).setDepth(6);
    this.leben = (this.raum.leben ?? []).map(l => ({ ...l, blatt: blatt(this, l.x, l.y, l.b, l.h, l.malen, { ax: l.b / 2, ay: l.h / 2, fassungen: l.fassungen ?? 1 }) })); this.leben.forEach(l => l.blatt.bild.setOrigin(.5).setPosition(l.x, l.y).setDepth(.5));
    // Ebenen: Kulisse 0, Bewegtes dahinter .5, Radiertes 1, Haus 2, Dinge 3, Figur 4, Zeiger 5, Dialog 10
    blatt(this, 0, 0, 960, 480, g => this.raum.kulisse(g));
    this.radiert = this.add.graphics().setDepth(1);
    this.krumen = this.add.particles(0, 0, blattPunkt(this), { speed: { min: 10, max: 45 }, angle: { min: 60, max: 120 }, lifespan: 700, scale: { start: .5, end: .2 }, frequency: ruhig ? -1 : 140 }).setDepth(1);
    this.gummi = blatt(this, 0, 0, 52, 52, g => g.lineStyle(2.5, STIL.rot).fillStyle(0xe8a7a0).viel([[4, 12], [38, 4], [48, 34], [14, 44]]).lineBetween(15, 9, 25, 41), { ax: 26, ay: 24 }); this.gummi.bild.setDepth(1);
    blatt(this, 0, 0, 960, 480, g => this.maleHaus(g)).bild.setDepth(2);
    for (const w of this.raum.waende) { w.blatt = blatt(this, w.x, 0, 36, 204, g => { g.lineStyle(3.5, STIL.blei); for (let i = -1; i <= 1; i++) g.lineBetween(i * 9, 2, i * 9, 200); for (let y = 20; y < 200; y += 44) g.lineBetween(-12, y, 12, y); }, { ax: 18 }); w.y0 = BODEN[w.stock] - 202; w.blatt.bild.setDepth(3).setY(w.y0); }
    for (const d of this.raum.dinge) { d.blatt = blatt(this, d.x, BODEN[d.stock], 160, 222, g => maleDing(g, d), { ax: 80, ay: 210, fassungen: 2 }); d.blatt.bild.setDepth(d.art === 'kiste' ? 3.5 : 3); d.alt = zustand(d); }
    this.f = figurBild(this, 0, 0); this.f.bild.setDepth(4);
    this.g = this.add.graphics().setDepth(5);
    text(this, 118, 27, `Level ${level + 1} von 100`, 27); text(this, 290, 27, this.raum.titel, 24, STIL.blei);
    this.kaestchen = blatt(this, 390, 4, 170, 46, g => this.geloest.forEach((an, i) => { const x = 20 + i * 40; if (an) g.fillStyle(STIL.feld).fillRect(x - 14, 9, 28, 28); g.lineStyle(2.5, STIL.blei).strokeRect(x - 13, 10, 26, 26); if (an) g.lineStyle(3.5, STIL.blei).lineBetween(x - 9, 23, x - 2, 32).lineBetween(x - 2, 32, x + 12, 12); }));
    this.inhalt = text(this, 700, 27, 'Tasche: leer', 24, STIL.blei);
    blatt(this, 868, 2, 52, 52, g => g.lineStyle(3, STIL.kuli).strokeRoundedRect(4, 4, 42, 42).lineStyle(5, STIL.kuli).lineBetween(19, 15, 19, 35).lineBetween(31, 15, 31, 35));
    knopf(this, 893, 28, 72, 58, () => { if (!this.dialog && !this.fertig) this.zeig({ art: 'pause' }); });
    this.zeile = text(this, 480, finger ? 501 : 508, '', 27);
    if (finger) this.baueKnoepfe();
    this.t = this.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    tasten(this, c => { if (this.dialog) { this.dialog.taste?.(c); this.dialogNeu(); } else if (ok(c)) this.benutzt = true; else if (c === 'KeyP' || c === 'Escape') this.zeig({ art: 'pause' }); });
    // Antippen eines Dings, das in Reichweite ist, wirkt wie der Knopf „Benutzen“
    this.input.on(Phaser.Input.Events.POINTER_DOWN, p => { const x = p.x / SCHARF, y = p.y / SCHARF; if (!this.dialog && this.nah && y > OBEN && y < 490 && Math.abs(x - this.nah.x) < 60) this.benutzt = true; this.zieht(p); });
    this.input.on(Phaser.Input.Events.POINTER_MOVE, p => this.zieht(p));
    this.sag(['Such den Weg hinaus. Alles in Blau kannst du benutzen.', 'Ein Schulhaus. Und wieder ist die Tür zu.', 'Die Stadt ist dunkel. Wo kommt der Strom her?', 'Wasser ringsum. Aber da liegt ein Floß.', 'Der Rand des Blattes! Gleich bist du draußen.'][level]);
  }
  zieht(p) { if (p.isDown && this.dialog?.ziehen && this.uhr > this.sperre) this.dialog.ziehen(p.x / SCHARF, p.y / SCHARF); }
  baueKnoepfe() {
    const pfeil = a => g => { const c = Math.cos(a), s = Math.sin(a), q = (x, y) => [x * c - y * s, x * s + y * c]; g.lineStyle(3, STIL.kuli).fillStyle(0xfffdf6).fillCircle(0, 0, 49).strokeCircle(0, 0, 49).fillStyle(STIL.kuli).viel([q(24, 0), q(-14, -23), q(-14, 23)]); };
    this.pad = [['links', 78, Math.PI], ['rechts', 196, 0], ['hoch', 610, -Math.PI / 2], ['runter', 728, Math.PI / 2]].map(([n, x, a]) => { const b = blatt(this, x, 580, 106, 106, pfeil(a), { ax: 53, ay: 53 }); b.bild.setDepth(5); return { n, x, y: 580, bild: b.bild }; });
    this.tat = blatt(this, 870, 580, 156, 106, g => g.lineStyle(3, STIL.kuli).fillStyle(STIL.feld).fillRoundedRect(-73, -49, 146, 98).strokeRoundedRect(-73, -49, 146, 98), { ax: 78, ay: 53 });
    this.tat.bild.setDepth(5); this.tatWort = text(this, 870, 580, 'Benutzen', 32).setDepth(6);
    knopf(this, 870, 580, 164, 112, () => { if (!this.dialog) this.benutzt = true; });
  }
  lies() {
    const an = (...n) => n.some(k => this.t?.[k].isDown) ? 1 : 0, p = {};
    if (this.pad) {
      const zeiger = [this.input.mousePointer, this.input.pointer1, this.input.pointer2, this.input.pointer3].filter(Boolean);
      const leiter = Math.abs(this.figur.x - this.raum.leiter) < 32;
      for (const k of this.pad) { p[k.n] = zeiger.some(z => hautnah(z, k.x, k.y, 62)) ? 1 : 0; k.bild.setAlpha(k.n === 'hoch' || k.n === 'runter' ? (leiter ? 1 : .35) : 1).setTint(p[k.n] ? 0xf2d98a : 0xffffff); }
      this.tat.bild.setAlpha(this.nah ? 1 : .3); this.tatWort.setAlpha(this.nah ? 1 : .4);
    }
    return { x: an('RIGHT', 'D') - an('LEFT', 'A') || (p.rechts || 0) - (p.links || 0), y: an('DOWN', 'S') - an('UP', 'W') || (p.runter || 0) - (p.hoch || 0) };
  }

  // --- von den Räumen benutzt ---
  sag(t, dumpf) { this.meldung = t; this.meldungBis = this.uhr + 1.8 + t.length * .05; if (dumpf) ton({ von: 200, bis: 140, form: 'square', laut: .05 }); }
  nimm(n) { this.tasche.push(n); this.taschenText(); }
  gib(n) { this.tasche = this.tasche.filter(x => x !== n); this.taschenText(); }
  taschenText() { this.inhalt.setText('Tasche: ' + (this.tasche.join(', ') || 'leer')); if (!ruhig) this.tweens.add({ targets: this.inhalt, scale: { from: 1.25, to: 1 }, duration: 300, ease: 'Back.Out' }); }
  loese(nr) {
    this.geloest[nr] = true; this.stille = 0; this.kaestchen.neu(); if (!ruhig) this.spaene.explode(22, this.figur.x, this.figur.y - 90);
    const n = this.geloest.filter(Boolean).length;
    [0, 110, 220].forEach((t, i) => this.time.delayedCall(t, () => ton({ von: (330 + n * 55) * [1, 1.25, 1.5][i], dauer: .22 })));
  }
  strafe(sek) { this.zeitWeg += sek; }
  falsch() {
    stand.lauf.fehler++;
    ton({ von: 160, bis: 90, form: 'square', laut: .08, dauer: .25 }); if (!ruhig) this.cameras.main.shake(120, .003);
    const b = blatt(this, 330, 100, 300, 180, g => g.lineStyle(8, STIL.rot).lineBetween(10, 14, 290, 166).lineBetween(16, 160, 284, 20)); b.bild.setDepth(20);
    this.time.delayedCall(450, () => b.weg());
  }
  raus() {
    if (this.fertig) return; this.fertig = true;
    if (this.dauer < 45) erfolg('flott'); if (this.zeit - this.zeitWeg < 10) erfolg('kruemel');
    if (this.level + 1 >= RAEUME.length) { erfolg('entkommen'); if (stand.lauf.ganz && !stand.lauf.fehler) erfolg('makellos'); }
    stand.weit = Math.max(stand.weit, Math.min(this.level + 1, RAEUME.length - 1));
    ton({ form: 'rauschen', dauer: .3 }); [500, 630, 750, 1000].forEach((v, i) => this.time.delayedCall(120 + i * 90, () => ton({ von: v, dauer: .25 })));
    this.tweens.add({ targets: this.f.bild, alpha: 0, duration: 400 });
    this.cameras.main.fadeOut(650, ...kanal(F(STIL.papier)));
    stand.level = Math.min(this.level + 1, RAEUME.length - 1); stand.fertig = this.level + 1 >= RAEUME.length; speichere();
    this.time.delayedCall(720, () => stand.fertig ? this.scene.start('Ende') : this.scene.start('Levelpunkt', { level: this.level }));
  }
  zeig(d) {
    const teile = [], rahmen = [], dazu = (o, t = 12) => (teile.push(o.setDepth(t)), o);
    const zu = () => { if (this.dialog !== d) return; teile.forEach(o => o.destroy()); d.blatt.weg(); this.dialog = null; this.sperre = this.uhr + .25; this.benutzt = false; };
    const h = {
      zu, fertig: () => { if (this.dialog === d) { zu(); d.gut(); } }, text: (...a) => dazu(text(this, ...a)),
      knopf: (x, y, b, hh, tun) => dazu(knopf(this, x, y, b, hh, () => { if (this.dialog === d && this.uhr > this.sperre) { tun(); this.dialogNeu(); } }), 13),
      schild: (x, y, t, tun, b = 160) => { rahmen.push([x - b / 2, y - 29, b, 58]); h.knopf(x, y, b, 62, tun); h.text(x, y, t, 27); }
    };
    dazu(this.add.rectangle(480, HOCH / 2, 960, HOCH, stil.schatten, .5).setInteractive(), 10);
    this.dialog = d; this.sperre = this.uhr + .15;
    d.blatt = { neu() {}, weg() {} };
    DIALOGE[d.art](this, d, h);
    d.blatt = blatt(this, FELD.x - 6, FELD.y - 6, FELD.b + 12, FELD.h + 12, g => {
      g.lineStyle(3, STIL.blei).fillStyle(0xfffdf6).kasten(FELD.x, FELD.y, FELD.b, FELD.h);
      g.lineStyle(2.5, STIL.kuli); rahmen.forEach(r => g.strokeRoundedRect(...r)); d.zeichne(g);
    }, { ax: 6 - FELD.x, ay: 6 - FELD.y });
    d.blatt.bild.setDepth(11).setPosition(FELD.x - 6, FELD.y - 6);
    ton({ von: 350, bis: 500, dauer: .08 });
  }
  dialogNeu() { this.dialog?.blatt.neu(); }

  // --- Ablauf ---
  update(_, ms) {
    const dt = Math.min(ms, 60) / 1000; this.uhr += dt;
    const e = this.lies();
    if (this.dialog) this.dialog.tick?.(dt);
    else if (!this.fertig) this.schritt(e, dt);
    this.benutzt = false;
    this.male();
  }
  schritt(e, dt) {
    const f = this.figur;
    this.zeitWeg += dt; this.stille += dt; this.dauer += dt;
    if (this.lookAlt !== stand.look.Extra) { if (this.lookAlt !== undefined) this.f.neu(); this.lookAlt = stand.look.Extra; }
    this.bewege(e, dt); this.raum.tick(dt);
    this.still = this.art === 'steht' ? this.still + dt : 0; if (this.still > 40) erfolg('still');
    this.nah = f.y === BODEN[f.stock] ? this.raum.dinge.filter(d => d.stock === f.stock && Math.abs(d.x - f.x) < 42 && d.frage?.()).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0] : null;
    if (this.benutzt && this.nah && this.uhr > this.sperre) this.nah.tun();
    if (this.zeitWeg >= this.zeit) this.wegradiert();
  }
  bewege({ x, y }, dt) {
    const f = this.figur, r = this.raum, l = r.leiter, amLeiter = Math.abs(f.x - l) < 32, unterwegs = f.y !== BODEN[f.stock];
    this.art = 'steht';
    if (y && (unterwegs || amLeiter && (y < 0 ? f.stock === 0 : f.stock === 1))) {
      f.x = l; f.y = Phaser.Math.Clamp(f.y + y * WERTE.klettern * this.tempo * dt, BODEN[1], BODEN[0]);
      f.stock = f.y <= BODEN[1] ? 1 : 0; this.art = 'klettert';
      if (f.y === BODEN[f.stock] && ++this.geklettert === 12) erfolg('leiter');
    } else if (unterwegs) this.art = 'haengt';
    else if (x) {
      let v = x * WERTE.tempo * this.tempo * dt; const alt = f.x, k = r.kiste;
      if (k && !k.fest() && f.stock === 0 && Math.sign(k.x - f.x) === x && Math.abs(k.x - f.x) <= 48) {
        v = x * WERTE.schieben * this.kraft * dt; k.x = Math.max(140, k.x + v);
        if (k.x >= k.ziel) { k.x = k.ziel; k.amZiel(); }
      }
      f.x = Phaser.Math.Clamp(f.x + v, LINKS + 20, RECHTS - 20);
      for (const w of r.waende) if (w.stock === f.stock && !w.offen()) { if (alt < w.x && f.x > w.x - 20) f.x = Math.min(f.x, Math.max(alt, w.x - 20)); if (alt >= w.x && f.x < w.x + 20) f.x = Math.max(f.x, Math.min(alt, w.x + 20)); }
      this.drueckt = Math.abs(f.x - alt) < .01 ? this.drueckt + dt : 0; if (this.drueckt > 6) erfolg('wand');
      f.blick = x; this.art = 'geht';
    }
    if (this.art === 'geht' || this.art === 'klettert') { const alt = Math.floor(this.gang / Math.PI); this.gang += dt * 11 * this.tempo; if (Math.floor(this.gang / Math.PI) !== alt) ton({ form: 'rauschen', dauer: .035, laut: .03 }); }
  }
  wegradiert() {
    erfolg('radiert');
    Object.assign(this.figur, { x: this.raum.start, y: BODEN[0], stock: 0 });
    this.raum.neu(); this.zeitWeg = 0; this.stille = 0;
    ton({ von: 400, bis: 80, dauer: .5 }); this.cameras.main.flash(500, ...kanal(F(STIL.papier)));
    this.sag('Wegradiert! Der Raum wird neu gezeichnet. Gelöste Rätsel bleiben.'); this.meldungBis += 1;
  }

  // --- Zeichnen ---
  maleHaus(g) {
    const l = this.raum.leiter;
    g.lineStyle(3.5, STIL.blei).strokeRect(LINKS, OBEN - 4, RECHTS - LINKS, BODEN[0] - OBEN + 4);
    g.lineBetween(LINKS, BODEN[1], l - 24, BODEN[1]).lineBetween(l + 24, BODEN[1], RECHTS, BODEN[1]);
    g.lineStyle(3.5, STIL.kuli).lineBetween(l - 20, BODEN[1] - 16, l - 20, BODEN[0]).lineBetween(l + 20, BODEN[1] - 16, l + 20, BODEN[0]);
    for (let y = BODEN[1] + 6; y < BODEN[0]; y += 22) g.lineBetween(l - 20, y, l + 20, y);
  }
  male() {
    const f = this.figur, r = this.raum;
    // Radiergummi: Zeile für Zeile von oben nach unten, ein Hauch der Zeichnung bleibt stehen
    const zeilen = 9, hoehe = (BODEN[0] - OBEN) / zeilen, p = Math.min(.9999, this.zeitWeg / this.zeit) * zeilen, n = Math.floor(p), t = p - n, breit = RECHTS - LINKS;
    const rx = n % 2 ? RECHTS - t * breit : LINKS + t * breit, ry = OBEN + n * hoehe;
    this.radiert.clear().fillStyle(F(STIL.papier), stil.zug === 'pixel' ? 1 : .9).fillRect(LINKS, OBEN, breit, n * hoehe).fillRect(n % 2 ? rx : LINKS, ry, t * breit, hoehe);
    this.gummi.bild.setPosition(rx - 26, ry - 2 + (ruhig || this.dialog ? 0 : Math.sin(this.uhr * 16) * 4)); this.krumen.setPosition(rx, ry + 40);
    if (!ruhig) for (const l of this.leben) l.tun(l.blatt.bild, this.uhr, l.blatt);
    this.krumen.emitting = !this.dialog && !ruhig;
    for (const d of r.dinge) {
      const z = zustand(d); if (z !== d.alt) { d.alt = z; d.blatt.neu(); }
      d.blatt.zeig(!ruhig && d.frage?.() ? Math.floor(this.uhr * 2.5 + d.x) % 2 : 0);           // Benutzbares zittert leicht
      if (d.art === 'kiste') d.blatt.bild.setX(d.x - 80);
    }
    for (const w of r.waende) { const b = w.blatt.bild, z = w.offen() ? .1 : 1; b.scaleY += (z / SCHARF - b.scaleY) * .25; }
    this.f.setze(f.x, f.y + (this.art === 'steht' && !ruhig ? Math.sin(this.uhr * 3) * .6 : 0), this.art === 'haengt' ? 'klettert' : this.art, this.gang, f.blick, this.uhr);
    const v = this.g.clear(), wipp = ruhig ? 0 : Math.sin(this.uhr * 6) * 4;
    for (const w of r.waende) { const a = w.anteil(); if (a > 0) v.fillStyle(F(STIL.papier)).fillRect(w.x - 42, w.y0 + 44, 84, 14).fillStyle(F(STIL.rot)).fillRect(w.x - 40, w.y0 + 46, 80 * a, 10); }
    if (this.nah && !this.dialog) v.fillStyle(F(STIL.kuli)).fillTriangle(this.nah.x - 10, f.y - 126 + wipp, this.nah.x + 10, f.y - 126 + wipp, this.nah.x, f.y - 112 + wipp);
    const ziel = this.stille > this.hinweisNach && !this.dialog && r.naechstes();
    if (ziel && ziel !== this.nah) { const y = BODEN[ziel.stock] - 124 + wipp * 2; v.lineStyle(6, F(STIL.kuli)).lineBetween(ziel.x, y - 38, ziel.x, y).lineBetween(ziel.x, y, ziel.x - 13, y - 14).lineBetween(ziel.x, y, ziel.x + 13, y - 14); }
    const redet = this.uhr < this.meldungBis, m = redet ? this.meldung : this.nah && !this.dialog ? (finger ? this.nah.frage() : `${TASTE}: ${this.nah.frage()}`) : '';
    if (this.zeile.text !== m) this.zeile.setText(m).setColor(css(F(redet ? STIL.blei : STIL.kuli)));
  }
}
function spanBild(s) {                                                  // vier bunte Späne in einem Bild
  if (s.textures.exists('span')) s.textures.remove('span');
  const t = s.textures.createCanvas('span', 80, 20); [STIL.marker, STIL.kuli, STIL.rot, 0x86a06c].forEach((f, i) => { t.context.fillStyle = css(F(f)); t.context.fillRect(i * 20 + 3, 5, 14, 9); t.add(i, 0, i * 20, 0, 20, 20); }); t.refresh(); return 'span';
}
function kornBild(s) {
  if (!s.textures.exists('korn')) { const t = s.textures.createCanvas('korn', 256, 256), d = t.context.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < .5 ? 255 : 40; d.data[i + 3] = Math.random() * 90; } t.context.putImageData(d, 0, 0); t.refresh(); }
  return 'korn';
}
function blattPunkt(s) { if (s.textures.exists('krume')) s.textures.remove('krume'); { const t = s.textures.createCanvas('krume', 14, 10); t.context.fillStyle = css(F(0xd98f88)); t.context.beginPath(); t.context.ellipse(7, 5, 6, 3.5, .4, 0, 7); t.context.fill(); t.refresh(); } return 'krume'; }

class Levelpunkt extends Phaser.Scene {
  constructor() { super('Levelpunkt'); }
  create({ level }) {
    Object.assign(this, { level, wahl: 0, fest: false, uhr: 0 });
    buehne(this).fadeIn(300, ...kanal(F(STIL.papier)));
    this.blatt = blatt(this, 0, 0, 960, 540, g => FAEHIGKEITEN.forEach(([k], i) => {
      const y = 170 + i * 72, n = stand.punkte[k], da = i === this.wahl && (!finger || this.fest);
      g.lineStyle(da ? 4.5 : 1.8, STIL.kuli).fillStyle(da && this.fest ? STIL.feld : 0xfffdf6).fillRoundedRect(265, y - 33, 610, 64).strokeRoundedRect(265, y - 33, 610, 64);
      for (let j = 0; j < 4; j++) { if (j < n) g.fillStyle(STIL.marker).fillRect(740 + j * 30, y - 12, 23, 23); g.lineStyle(2, STIL.blei).strokeRect(740 + j * 30, y - 12, 23, 23); }
    }));
    text(this, 480, 44, `Level ${level + 1} geschafft!`, 48); text(this, 480, 98, 'Du bekommst 1 Levelpunkt. Was willst du verbessern?', 27, STIL.blei);
    FAEHIGKEITEN.forEach(([, n, was], i) => { const y = 170 + i * 72; text(this, 285, y - 13, n, 29).setOrigin(0, .5); text(this, 285, y + 15, was, 21, STIL.blei).setOrigin(0, .5); knopf(this, 570, y, 610, 68, () => { this.wahl = i; this.nimm(); }); });
    this.f = figurBild(this, 140, 440, 2.2);
    if (!finger) text(this, 480, 520, 'Pfeiltasten: wählen     Leertaste: nehmen', 22);
    tasten(this, c => { if (c === 'ArrowDown') this.wahl = (this.wahl + 1) % 5; if (c === 'ArrowUp') this.wahl = (this.wahl + 4) % 5; if (ok(c)) this.nimm(); else this.blatt.neu(); });
  }
  nimm() {
    const k = FAEHIGKEITEN[this.wahl][0], alleVoll = FAEHIGKEITEN.every(([n]) => stand.punkte[n] >= 4);
    if (this.fest || this.uhr < .4) return;
    if (stand.punkte[k] >= 4 && !alleVoll) return ton({ von: 200, bis: 140 });          // schon voll
    this.fest = true; if (!alleVoll) stand.punkte[k]++; speichere(); this.blatt.neu();
    ton({ von: 500, bis: 1000, dauer: .25 }); this.time.delayedCall(800, () => this.scene.start('Spiel', { level: this.level + 1 }));
  }
  update(_, d) { this.uhr += d / 1000; this.f.setze(140, 440 - (this.fest && !ruhig ? Math.abs(Math.sin(this.uhr * 9)) * 26 : 0), 'steht', 0, 1, this.uhr); }
}

class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create() {
    buehne(this, true, 0xa98a63); this.t = 0;
    blatt(this, 0, -60, 960, 660, g => {                                 // Schreibtisch, darauf das Blatt mit dem Loch
      g.lineStyle(2, 0x8d7049); for (let y = 0; y < 660; y += 74) g.lineBetween(-5, y, 965, y + 3); for (let i = 0; i < 40; i++) { const x = 480 + g.z() * 960, y = 330 + g.z() * 640; g.lineStyle(1.2, 0x8d7049, .5).lineBetween(x, y, x + 90, y + 2); }
      const p = [[-10, 90], [560, 60], [580, 330], [560, 350], [572, 380], [552, 410], [570, 440], [548, 470], [562, 500], [585, 512], [590, 570], [-10, 590]];
      g.fillStyle(0x7d6242, .5).viel(p.map(([x, y]) => [x + 9, y + 11]), false).fillStyle(STIL.papier).lineStyle(2.5, STIL.blei).viel(p);
      g.lineStyle(2, STIL.kuli).lineBetween(90, 186, 470, 180);
      g.lineStyle(2.5, STIL.blei).fillStyle(0xe6b84f).viel([[640, 170], [860, 120], [866, 142], [646, 192]]).fillStyle(0xf1dcb8).viel([[640, 170], [646, 192], [612, 190]]).fillStyle(0xe8a7a0).viel([[860, 120], [884, 115], [890, 137], [866, 142]]);
    });
    text(this, 285, 80, 'Entkommen!', 74);
    text(this, 285, 205, `Du bist vom Blatt herunter.\nFünf Welten, zwanzig Rätsel.\nDie anderen 95 Level\nmüssen noch gezeichnet werden.`, 28, STIL.blei, { align: 'center' });
    schild(this, 285, 340, 'Noch einmal', () => this.neu(), 240);
    text(this, 285, 415, 'Deine Fähigkeiten nimmst du mit.', 23, STIL.blei);
    schild(this, 285, 470, `Stickerheft ${habe().length}/${ERFOLGE.length}`, () => this.scene.start('Heft'), 240, 52, 27);
    this.f = figurBild(this, 600, 470, 1.7);
    tasten(this, c => { if (ok(c)) this.neu(); });
  }
  neu() { if (this.t < .6) return; stand.level = 0; stand.fertig = false; stand.lauf = { ...LEER.lauf }; speichere(); this.scene.start('Figur'); }
  update(_, d) { this.t += d / 1000; const x = Math.min(780, 540 + this.t * 85), da = x >= 780; this.f.setze(x, 470 - (da && !ruhig ? Math.abs(Math.sin(this.t * 5)) * 34 : 0), da ? 'steht' : 'geht', this.t * 9, 1, this.t); }
}

// iPad und Handy erlauben Ton erst nach einer echten Berührung
for (const e of ['touchend', 'pointerup', 'keydown']) window.addEventListener(e, () => { try { (Klang.ctx ??= new AudioContext()).resume(); } catch { /* ohne Ton */ } });
window.addEventListener('contextmenu', e => e.preventDefault());

nimmStil(stand.stil).finally(() => {
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: 960 * SCHARF, height: HOCH * SCHARF, backgroundColor: stil.tisch,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, input: { activePointers: 4 },
    scene: [Titel, Figur, Spiel, Levelpunkt, Ende, Heft, Stile, Meldung]
  });
});
