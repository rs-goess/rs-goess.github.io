// Szenen: Titel → Figur → Spiel → Levelpunkt → Spiel … → Ende
const BODEN = [470, 265], LINKS = 45, RECHTS = 915, OBEN = 58;
// Bildmaß: Der Raum ist immer 960 breit. Tablet: unten eine Leiste für die Knöpfe. Breites Handy: volle Höhe für den Raum,
// Knöpfe links und rechts daneben. l und r sind die sichtbaren Ränder, seite heißt Handy.
const BILD = {};
function messen() {
  const a = (innerWidth || 960) / (innerHeight || 540), seite = finger && a >= 2.1, H = finger && !seite ? 640 : 540;
  const B = finger ? Math.round(Phaser.Math.Clamp(H * a, 960, H * (seite ? 2.4 : 2.1))) : 960;
  Object.assign(BILD, { B, H, seite, l: 480 - B / 2, r: 480 + B / 2, mitte: (H - 540) / 2 });
}
messen();
window.addEventListener('resize', () => { const alt = `${BILD.B},${BILD.H}`; messen(); if (`${BILD.B},${BILD.H}` !== alt) window.spiel?.scale.setGameSize(BILD.B * SCHARF, BILD.H * SCHARF); });
const wx = p => p.x / SCHARF + BILD.l, wy = p => p.y / SCHARF;     // Finger in Raumkoordinaten (Spielszene)
const TASTE = finger ? 'Tippen' : 'Leertaste';

function buehne(s, mittig = true, farbe = STIL.papier) {
  if (stil.korn) s.add.tileSprite(480, 300, 1400, 760, kornBild(s)).setDepth(50).setAlpha(stil.korn * 3);     // Papierkorn oder Kreidestaub
  const k = s.cameras.main.setOrigin(0).setZoom(SCHARF).setBackgroundColor(F(farbe)), ordne = () => { k.setSize(BILD.B * SCHARF, BILD.H * SCHARF).setScroll(BILD.l, mittig ? -BILD.mitte : 0); s.ordne?.(); };
  ordne(); s.scale.on(Phaser.Scale.Events.RESIZE, ordne); s.events.once(Phaser.Scenes.Events.SHUTDOWN, () => s.scale.off(Phaser.Scale.Events.RESIZE, ordne));
  return k; }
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
const hautnah = (p, x, y, r) => p.isDown && Math.hypot(wx(p) - x, wy(p) - y) < r;

class Titel extends Phaser.Scene {
  constructor() { super('Titel'); }
  create() {
    buehne(this);
    blatt(this, 0, 0, 1360, 660, g => {
      g.lineStyle(1.1, 0xbcc8d0, .8); for (let y = -30; y < 600; y += 30) g.lineBetween(-200, y, 1160, y);
      g.lineStyle(2, 0xc98f7f, .7).lineBetween(66, -60, 66, 600);
      g.lineStyle(2, STIL.blass).lineBetween(690, 442, 1160, 442);
      g.lineStyle(3, STIL.kuli).lineBetween(180, 196, 640, 190);
    }, { ax: 200, ay: 60 });
    text(this, 410, 142, 'Escape The World', 88);
    text(this, 410, 262, 'Du bist auf dieses Blatt gezeichnet.\nLöse in jedem Level 4 Rätsel und lauf hinaus,\nbevor der Radiergummi alles wegradiert.', 27, STIL.blei, { align: 'center' });
    const weiter = stand.level > 0 && !stand.fertig;
    if (!this.scene.isActive('Meldung')) this.scene.launch('Meldung');
    const los = () => { Spielstand.aufheben(); Object.assign(stand, { level: 0, fertig: false, lauf: { ...LEER.lauf } }); speichere(); ton({ von: 300, bis: 700 }); this.scene.start('Figur'); };
    const fort = () => { ton({ von: 300, bis: 700 }); this.scene.start('Spiel', { level: stand.level }); };
    if (weiter) { schild(this, 270, 372, `Weiter: Level ${stand.level + 1}`, fort, 260); schild(this, 550, 372, 'Von vorn', los, 240); } else schild(this, 410, 372, 'Los geht’s', los, 260);
    const heft = () => this.scene.start('Heft');
    schild(this, 830, 40, `Stil: ${stil.name}`, () => this.scene.start('Stile'), 230, 54, 27);
    schild(this, 595, 40, 'Spielstand', () => Spielstand.oeffnen(), 200, 54, 27);
    const levels = () => this.scene.start('Levels'), offen = stand.weit || stand.sterne[0];
    schild(this, offen ? 550 : 410, 452, `Stickerheft ${habe().length}/${ERFOLGE.length}`, heft, 250, 56, 28);
    if (offen) schild(this, 270, 452, `Level und Sterne ${sternZahl()}/${RAEUME.length * 3}`, levels, 290, 56, 28);
    text(this, 410, 515, finger ? 'Am schönsten im Querformat und mit Ton.' : 'Pfeiltasten: laufen und klettern     Leertaste: benutzen     L: Level     H: Heft     S: Stil', 22, STIL.blei);
    this.f = figurBild(this, 810, 436, 2.6); this.t = 0;
    tasten(this, c => { if (ok(c)) weiter ? fort() : los(); if (c === 'KeyN') los(); if (c === 'KeyH') heft(); if (c === 'KeyL' && offen) levels(); if (c === 'KeyS') this.scene.start('Stile'); });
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
    this.figur = { x: 0, y: BODEN[0], stock: 0, blick: 1, h: 0, vh: 0 };
    Object.assign(this, { ordne: null, pad: null, schatten: null, nacht: null, tippAngesagt: false, tippBis: 0, tippGenutzt: false, wegradiertN: 0, feder: false, jubel: 0, gehuepft: 0, erwischtN: 0, unverwundbar: 0, hochAlt: false, sturz: false, stege: P.zeichnen | 0, sicher: null });
    const [titel, ziel, satz] = RAUMINFO[level];
    this.raum = { luecken: [], baender: [], waechter: [], fahrer: [], tick() {}, neu() {}, hast: 1, schwer: 1, titel, ziel, ...RAEUME[level](this) }; this.figur.x = this.sicher = this.raum.start;
    if (this.raum.extra) this.raum.dinge.push(...this.raum.extra.dinge);
    buehne(this, false).fadeIn(300, ...kanal(F(STIL.papier)));
    this.spaene = this.add.particles(0, 0, spanBild(this), { speed: { min: 90, max: 260 }, angle: { min: 200, max: 340 }, gravityY: 520, lifespan: 1100, rotate: { start: 0, end: 540 }, scale: { start: .5, end: .25 }, frame: [0, 1, 2, 3], emitting: false }).setDepth(6);
    this.leben = (this.raum.leben ?? []).map(l => ({ ...l, blatt: blatt(this, l.x, l.y, l.b, l.h, l.malen, { ax: l.b / 2, ay: l.h / 2, fassungen: l.fassungen ?? 1 }) })); this.leben.forEach(l => l.blatt.bild.setOrigin(.5).setPosition(l.x, l.y).setDepth(.5));
    // Ebenen: Kulisse 0, Bewegtes dahinter .5, Radiertes 1, Haus 2, Dinge 3, Figur 4, Zeiger 5, Dialog 10
    blatt(this, 0, 0, 960, 480, g => this.raum.kulisse(g));
    this.radiert = this.add.graphics().setDepth(1);
    this.krumen = this.add.particles(0, 0, blattPunkt(this), { speed: { min: 10, max: 45 }, angle: { min: 60, max: 120 }, lifespan: 700, scale: { start: .5, end: .2 }, frequency: ruhig ? -1 : 140 }).setDepth(1);
    this.gummi = blatt(this, 0, 0, 52, 52, g => g.lineStyle(2.5, STIL.rot).fillStyle(0xe8a7a0).viel([[4, 12], [38, 4], [48, 34], [14, 44]]).lineBetween(15, 9, 25, 41), { ax: 26, ay: 24 }); this.gummi.bild.setDepth(1);
    blatt(this, 0, 0, 960, 500, g => this.maleHaus(g)).bild.setDepth(2);
    for (const w of this.raum.waende) { w.blatt = blatt(this, w.x, 0, 36, 204, g => { if (w.art) return DINGE[w.art](g); g.lineStyle(3.5, STIL.blei); for (let i = -1; i <= 1; i++) g.lineBetween(i * 9, 2, i * 9, 200); for (let y = 20; y < 200; y += 44) g.lineBetween(-12, y, 12, y); }, { ax: 18 }); w.y0 = BODEN[w.stock] - 202; w.blatt.bild.setDepth(3).setY(w.y0); }
    for (const d of this.raum.dinge) { d.blatt = blatt(this, d.x, BODEN[d.stock], 160, 222, g => maleDing(g, d), { ax: 80, ay: 210, fassungen: 2 }); d.blatt.bild.setDepth(d.art === 'kiste' ? 3.5 : 3); d.alt = zustand(d); }
    for (const w of this.raum.waechter) { Object.assign(w, { x: w.x1, dir: -1, heim: w.x1 }); w.blatt = blatt(this, 0, 0, 90, 60, (g, i) => DINGE.klecks(g, i), { ax: 45, ay: 54, fassungen: 2 }); w.blatt.bild.setDepth(3.8); }
    for (const p of this.raum.fahrer) { Object.assign(p, { x: (p.x0 + p.x1) / 2, dir: 1, vx: 0 }); p.blatt = blatt(this, 0, 0, p.b + 12, 34, g => DINGE.karren(g, p), { ax: p.b / 2 + 6, ay: 6 }); p.blatt.bild.setDepth(2.5); }
    this.f = figurBild(this, 0, 0); this.f.bild.setDepth(4);
    this.wirbel = blatt(this, 0, 0, 220, 220, g => { g.lineStyle(4, STIL.marker).zug(Array.from({ length: 60 }, (_, i) => [Math.cos(i * .32) * (20 + i * 1.4), Math.sin(i * .32) * (20 + i * 1.4)])); g.lineStyle(3, STIL.kuli); for (let a = 0; a < 6.2; a += .785) g.lineBetween(Math.cos(a) * 92, Math.sin(a) * 92, Math.cos(a) * 106, Math.sin(a) * 106); }, { ax: 110, ay: 110 }); this.wirbel.bild.setOrigin(.5).setDepth(3.9).setVisible(false);
    if (this.raum.dunkel) { const t = this.textures.exists('dunkel') ? this.textures.get('dunkel') : this.textures.createCanvas('dunkel', 290, 139); this.nacht = { t, bild: this.add.image(LINKS, OBEN - 4, 'dunkel').setOrigin(0).setScale(3).setDepth(4.5), hell: 0 }; }
    this.g = this.add.graphics().setDepth(5);
    text(this, 118, 27, `Level ${level + 1} von ${RAEUME.length}`, 25); text(this, 288, 27, this.raum.titel, 24, STIL.blei);
    this.kaestchen = blatt(this, 390, 4, 170, 46, g => this.geloest.forEach((an, i) => { const x = 20 + i * 40; if (an) g.fillStyle(STIL.feld).fillRect(x - 14, 9, 28, 28); g.lineStyle(2.5, STIL.blei).strokeRect(x - 13, 10, 26, 26); if (an) g.lineStyle(3.5, STIL.blei).lineBetween(x - 9, 23, x - 2, 32).lineBetween(x - 2, 32, x + 12, 12); }));
    this.inhalt = text(this, 685, 27, 'Tasche: leer', 24, STIL.blei);
    blatt(this, 868, 2, 52, 52, g => g.lineStyle(3, STIL.kuli).strokeRoundedRect(4, 4, 42, 42).lineStyle(5, STIL.kuli).lineBetween(19, 15, 19, 35).lineBetween(31, 15, 31, 35));
    knopf(this, 893, 28, 72, 58, () => { if (!this.dialog && !this.fertig) this.zeig({ art: 'pause' }); });
    this.tippBild = blatt(this, 806, 2, 52, 52, g => g.lineStyle(3, STIL.kuli).fillStyle(0xfffdf6).fillRoundedRect(4, 4, 42, 42).strokeRoundedRect(4, 4, 42, 42).schrift('?', 25, 27, 32, STIL.kuli));
    knopf(this, 831, 28, 54, 58, () => this.tipp());
    this.zeile = text(this, 480, 508, '', 27).setDepth(6);
    if (finger) this.baueKnoepfe();
    this.t = this.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D');
    tasten(this, c => { if (this.dialog) { this.dialog.taste?.(c); this.dialogNeu(); } else if (ok(c)) this.benutzt = true; else if (c === 'KeyT') this.tipp(); else if (c === 'KeyP' || c === 'Escape') this.zeig({ art: 'pause' }); });
    // Antippen eines Dings, das in Reichweite ist, wirkt wie der Knopf „Benutzen“
    this.input.on(Phaser.Input.Events.POINTER_DOWN, p => { const x = wx(p), y = wy(p); if (!this.dialog && this.nah && y > OBEN && y < 490 && x > LINKS && x < RECHTS && Math.abs(x - this.nah.x) < 60) this.benutzt = true; this.zieht(p); });
    this.input.on(Phaser.Input.Events.POINTER_MOVE, p => this.zieht(p));
    this.ordne = () => { this.zeile.setY(finger && !BILD.seite ? 507 : 510); if (this.pad) this.ordneKnoepfe(); this.schatten?.setPosition(480, BILD.H / 2).setSize(BILD.B, BILD.H); }; this.ordne();
    this.sag(satz);
  }
  zieht(p) { if (p.isDown && this.dialog?.ziehen && this.uhr > this.sperre) this.dialog.ziehen(wx(p), wy(p)); }
  baueKnoepfe() {
    const pfeil = a => g => { const c = Math.cos(a), s = Math.sin(a), q = (x, y) => [x * c - y * s, x * s + y * c]; g.lineStyle(3, STIL.kuli).fillStyle(0xfffdf6).fillCircle(0, 0, 49).strokeCircle(0, 0, 49).fillStyle(STIL.kuli).viel([q(24, 0), q(-14, -23), q(-14, 23)]); };
    this.pad = [['links', Math.PI], ['rechts', 0], ['hoch', -Math.PI / 2], ['runter', Math.PI / 2]].map(([n, a]) => { const b = blatt(this, 0, 0, 106, 106, pfeil(a), { ax: 53, ay: 53 }); b.bild.setDepth(8).setOrigin(.5); return { n, bild: b.bild }; });
    this.tat = blatt(this, 0, 0, 156, 106, g => g.lineStyle(3, STIL.kuli).fillStyle(STIL.feld).fillRoundedRect(-73, -49, 146, 98).strokeRoundedRect(-73, -49, 146, 98), { ax: 78, ay: 53 });
    this.tat.bild.setDepth(8).setOrigin(.5); this.tatWort = text(this, 0, 0, 'Benutzen', 32).setDepth(9);
    this.tatFeld = knopf(this, 0, 0, 164, 112, () => { if (!this.dialog) this.benutzt = true; });
  }
  // Tablet: Knöpfe in der Leiste, ganz außen. Handy: neben dem Raum, dort zählt die ganze Fläche.
  ordneKnoepfe() {
    const { l, r, seite } = BILD, b = LINKS - l, gr = seite ? Math.min(1, b / 4.3 / 49) : 1;
    const ort = seite ? { links: [l + b * .26, 400], rechts: [l + b * .75, 400], hoch: [r - b * .5, 215], runter: [r - b * .5, 310] } : { links: [l + 78, 580], rechts: [l + 196, 580], hoch: [r - 350, 580], runter: [r - 232, 580] };
    for (const k of this.pad) {
      [k.x, k.y] = ort[k.n]; k.bild.setPosition(k.x, k.y).setScale(gr / SCHARF * (seite && (k.n === 'hoch' || k.n === 'runter') ? 1.1 : 1));
      k.feld = seite ? k.n === 'links' ? [l - 40, l + b * .5, 250, 560] : k.n === 'rechts' ? [l + b * .5, LINKS + 14, 250, 560] : k.n === 'hoch' ? [RECHTS - 10, r + 40, 130, 262] : [RECHTS - 10, r + 40, 262, 372] : null;
    }
    const [x, y, m] = seite ? [r - b * .5, 440, Math.min(1, b / 160)] : [r - 90, 580, 1];
    this.tat.bild.setPosition(x, y).setScale(m / SCHARF); this.tatWort.setPosition(x, y).setScale(m); this.tatFeld.setPosition(x, y);
  }
  lies() {
    const an = (...n) => n.some(k => this.t?.[k].isDown) ? 1 : 0, p = {};
    if (this.pad) {
      const zeiger = [this.input.mousePointer, this.input.pointer1, this.input.pointer2, this.input.pointer3, this.input.pointer4].filter(Boolean);
      const leiter = Math.abs(this.figur.x - (this.raum.leiter ?? -999)) < 32, drin = (z, [a, b, c, d]) => z.isDown && wx(z) > a && wx(z) < b && wy(z) > c && wy(z) < d;
      for (const k of this.pad) { p[k.n] = zeiger.some(z => k.feld ? drin(z, k.feld) : hautnah(z, k.x, k.y, 62)) ? 1 : 0; k.bild.setAlpha(k.n === 'runter' && !leiter ? .35 : 1).setTint(p[k.n] ? 0xf2d98a : 0xffffff); }
      this.tat.bild.setAlpha(this.nah ? 1 : .3); this.tatWort.setAlpha(this.nah ? 1 : .4);
    }
    return { x: an('RIGHT', 'D') - an('LEFT', 'A') || (p.rechts || 0) - (p.links || 0), y: an('DOWN', 'S') - an('UP', 'W') || (p.runter || 0) - (p.hoch || 0) };
  }

  // --- von den Räumen benutzt ---
  sag(t, dumpf) { this.meldung = t; this.meldungBis = this.uhr + 1.8 + t.length * .05; if (dumpf) ton({ von: 200, bis: 140, form: 'square', laut: .05 }); }
  nimm(n) { this.tasche.push(n); this.taschenText(); }
  gib(n) { this.tasche = this.tasche.filter(x => x !== n); this.taschenText(); }
  taschenText() { this.inhalt.setText('Tasche: ' + (this.tasche.join(', ') || 'leer')).setScale(1); const m = Math.min(1, 236 / this.inhalt.width); this.inhalt.setScale(m); if (!ruhig) this.tweens.add({ targets: this.inhalt, scale: { from: 1.25 * m, to: m }, duration: 300, ease: 'Back.Out' }); }
  loese(nr) {
    this.geloest[nr] = true; this.stille = 0; this.kaestchen.neu(); this.feiere();
    const n = this.geloest.filter(Boolean).length;
    [0, 110, 220].forEach((t, i) => this.time.delayedCall(t, () => ton({ von: (330 + n * 55) * [1, 1.25, 1.5][i], dauer: .22 })));
  }
  feiere(gross) {                                      // Bleistift-Wirbel, Hüpfen mit Armen hoch, Tonfolge
    const { x, y } = this.figur; this.jubel = 1.1;
    [523, 659, 784, 1046, 1318].slice(0, gross ? 5 : 4).forEach((v, i) => this.time.delayedCall(330 + i * 85, () => ton({ von: v, dauer: .16, laut: .1 })));
    if (ruhig) return;
    this.spaene.explode(gross ? 60 : 30, x, y - 90); const b = this.wirbel.bild.setVisible(true).setPosition(x, y - 60).setAlpha(1).setScale(.15 / SCHARF).setRotation(0); this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 1.15 / SCHARF, rotation: 5, duration: 620, ease: 'Cubic.Out' }); this.tweens.add({ targets: b, alpha: 0, delay: 520, duration: 380, onComplete: () => b.setVisible(false) });
  }
  holFeder(k) {
    if (this.feder) return; this.feder = true; stand.sterne[this.level] = (stand.sterne[this.level] | 0) | 8; speichere();
    this.feiere(true); this.sag('Eine Goldfeder! Von denen gibt es in jedem Level nur eine.'); erfolg('z_' + k); if (federZahl() >= 15) erfolg('federn');
  }
  tipp() {
    if (this.dialog || this.fertig) return; const rest = this.hinweisNach - this.stille;
    if (rest > 0) return this.sag(`Ein Tipp ist in ${Math.ceil(rest)} Sekunden bereit.`, true);
    this.tippBis = this.uhr + 14; if (!this.tippGenutzt) { this.tippGenutzt = true; stand.tipps = (stand.tipps | 0) + 1; if (stand.tipps >= 5) erfolg('tipp'); } ton({ von: 600, bis: 900 }); this.sag('Schau, wo der Pfeil hinzeigt.');
  }
  strafe(sek) { this.zeitWeg += sek; }
  falsch() {
    stand.lauf.fehler++; this.jubel = 0;
    ton({ von: 160, bis: 90, form: 'square', laut: .08, dauer: .25 }); if (!ruhig) this.cameras.main.shake(120, .003);
    const b = blatt(this, 330, 100, 300, 180, g => g.lineStyle(8, STIL.rot).lineBetween(10, 14, 290, 166).lineBetween(16, 160, 284, 20)); b.bild.setDepth(20);
    this.time.delayedCall(450, () => b.weg());
  }
  raus() {
    if (this.fertig) return; this.fertig = true;
    if (this.dauer < 45) erfolg('flott'); if (this.zeit - this.zeitWeg < 10) erfolg('kruemel');
    const l = this.level, n = RAEUME.length, alt = stand.sterne[l] | 0;
    const jetzt = (this.wegradiertN ? 0 : 1) | (this.tippGenutzt ? 0 : 2) | (this.dauer <= this.raum.ziel ? 4 : 0), neu = alt | jetzt | 16 | (this.feder ? 8 : 0);
    stand.sterne[l] = neu;
    // Punkte: einer beim ersten Mal, einer für den dritten Stern
    const erst = !(alt & 16) && l >= stand.weit && !(l === n - 1 && stand.fertig), voll = (alt & 7) !== 7 && (neu & 7) === 7; stand.frei += erst + voll;
    if (l === 4) { erfolg('entkommen'); if (stand.lauf.ganz && !stand.lauf.fehler) erfolg('makellos'); }
    if (l === 14) erfolg('draussen'); if ((neu & 15) === 15) erfolg('perfekt'); if (sternZahl() >= 15) erfolg('sterne15'); if (sternZahl() >= 45) erfolg('sterne45');
    stand.weit = Math.max(stand.weit, Math.min(l + 1, n - 1));
    ton({ form: 'rauschen', dauer: .3 }); [500, 630, 750, 1000].forEach((v, i) => this.time.delayedCall(120 + i * 90, () => ton({ von: v, dauer: .25 })));
    this.tweens.add({ targets: this.f.bild, alpha: 0, duration: 400 });
    this.cameras.main.fadeOut(650, ...kanal(F(STIL.papier)));
    stand.level = Math.min(l + 1, n - 1); stand.fertig = l + 1 >= n; speichere();
    this.time.delayedCall(720, () => this.scene.start('Levelpunkt', { level: l, jetzt, alt: alt & 7, feder: !!(neu & 8), dauer: this.dauer, erst, voll }));
  }
  zeig(d) {
    const teile = [], rahmen = [], dazu = (o, t = 12) => (teile.push(o.setDepth(t)), o);
    const zu = () => { if (this.dialog !== d) return; teile.forEach(o => o.destroy()); d.blatt.weg(); this.dialog = this.schatten = null; this.sperre = this.uhr + .25; this.benutzt = false; };
    const h = {
      zu, fertig: () => { if (this.dialog === d) { zu(); d.gut(); } }, text: (...a) => dazu(text(this, ...a)),
      knopf: (x, y, b, hh, tun) => (h.felder.push([x, y]), dazu(knopf(this, x, y, b, hh, () => { if (this.dialog === d && this.uhr > this.sperre) { tun(); this.dialogNeu(); } }), 13)),
      schild: (x, y, t, tun, b = 160) => { rahmen.push([x - b / 2, y - 29, b, 58]); h.knopf(x, y, b, 62, tun); h.text(x, y, t, 27); }
    };
    this.schatten = dazu(this.add.rectangle(480, BILD.H / 2, BILD.B, BILD.H, stil.schatten, .5).setInteractive(), 10); h.felder = [];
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
    this.zeitWeg += dt * this.raum.hast; this.stille += dt; this.jubel = Math.max(0, this.jubel - dt); this.dauer += dt;
    if (this.lookAlt !== stand.look.Extra) { if (this.lookAlt !== undefined) this.f.neu(); this.lookAlt = stand.look.Extra; }
    this.bewegeWelt(dt); this.bewege(e, dt); this.raum.tick(dt); this.raum.extra?.tick(dt);
    this.still = this.art === 'steht' ? this.still + dt : 0; if (this.still > 40) erfolg('still');
    this.nah = f.y === BODEN[f.stock] && f.h < 12 && !this.sturz ? this.raum.dinge.filter(d => d.stock === f.stock && Math.abs(d.x - f.x) < 42 && d.frage?.()).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0] : null;
    if (this.benutzt && this.nah && this.uhr > this.sperre) this.nah.tun();
    if (this.zeitWeg >= this.zeit) this.wegradiert();
  }
  // Karren, Wächter und Kisten auf dem Förderband laufen von allein
  bewegeWelt(dt) {
    const r = this.raum, f = this.figur;
    for (const p of r.fahrer) { p.vx = p.an && !p.an() ? 0 : p.dir * p.tempo; p.x += p.vx * dt; if (p.x > p.x1) { p.x = p.x1; p.dir = -1; } if (p.x < p.x0) { p.x = p.x0; p.dir = 1; } }
    this.unverwundbar = Math.max(0, this.unverwundbar - dt);
    for (const w of r.waechter) {
      w.x += w.dir * w.tempo * (1 - WERTE.proPunkt.leise * stand.punkte.leise) * dt; if (w.x > w.x1) { w.x = w.x1; w.dir = -1; } if (w.x < w.x0) { w.x = w.x0; w.dir = 1; }
      if (!this.unverwundbar && w.stock === f.stock && f.y === BODEN[f.stock] && f.h < 30 && Math.abs(w.x - f.x) < 34) this.erwischt(w);
    }
    const k = r.kiste, b = k && !k.fest() && r.baender.find(b => b.stock === 0 && k.x > b.x0 && k.x < b.x1); if (b) this.schiebe(k, b.v() * dt);
  }
  schiebe(k, v) { k.x = Math.max(k.min, k.x + v); if (k.x >= k.ziel) { k.x = k.ziel; k.amZiel(); } }
  erwischt(w) {
    const f = this.figur; this.unverwundbar = 1.6; this.strafe(6); if (++this.erwischtN === 5) erfolg('erwischt');
    f.x = w.zurueck; f.h = f.vh = 0; this.sicher = f.x; ton({ von: 240, bis: 60, dauer: .3, form: 'square', laut: .08 }); if (!ruhig) this.cameras.main.shake(140, .004);
    this.sag('Bekleckst! Zurück an den Anfang, das kostet 6 Sekunden. Spring über den Klecks.');
  }
  // Lücke unter den Füßen? Zugezeichnete Lücken, Karren und Notstege tragen.
  luecke(x = this.figur.x, stock = this.figur.stock) { return this.raum.luecken.find(l => l.stock === stock && x > l.x0 && x < l.x1 && !l.zu?.() && !(l.steg > this.uhr)); }
  karren() { const f = this.figur; return this.raum.fahrer.find(p => p.stock === f.stock && Math.abs(p.x - f.x) < p.b / 2 + 9); }
  bewege({ x, y }, dt) {
    const f = this.figur, r = this.raum, l = r.leiter ?? -999, amLeiter = Math.abs(f.x - l) < 32, sprungTaste = y < 0 && !this.hochAlt;
    this.hochAlt = y < 0; this.art = 'steht';
    if (this.sturz) return this.falle(dt);
    const unterwegs = f.y !== BODEN[f.stock], luft = f.h > 0 || f.vh > 0;
    if (!luft && y && (unterwegs || amLeiter && (y < 0 ? f.stock === 0 : f.stock === 1))) {
      f.x = l; f.y = Phaser.Math.Clamp(f.y + y * WERTE.klettern * this.tempo * dt, BODEN[1], BODEN[0]);
      f.stock = f.y <= BODEN[1] ? 1 : 0; this.art = 'klettert';
      if (f.y === BODEN[f.stock] && ++this.geklettert === 12) erfolg('leiter');
    } else if (unterwegs) this.art = 'haengt';
    else {
      const g = WERTE.schwerkraft * r.schwer;
      if (sprungTaste && !luft) { f.vh = Math.sqrt(2 * g * Math.min(r.schwer < 1 ? 108 : 999, (r.schwer < 1 ? 92 : WERTE.sprung) + stand.punkte.sprung * WERTE.proPunkt.sprung)); ton({ von: 260, bis: 520, dauer: .12, laut: .08 }); if (++this.gehuepft === 40) erfolg('huepf'); }
      if (f.vh || f.h) { f.h += f.vh * dt - g * dt * dt / 2; f.vh -= g * dt; if (f.h <= 0) { f.h = f.vh = 0; ton({ form: 'rauschen', dauer: .05, laut: .05 }); } }
      const alt = f.x; let v = x * WERTE.tempo * this.tempo * dt;
      const band = !f.h && r.baender.find(b => b.stock === f.stock && f.x > b.x0 && f.x < b.x1), p = !f.h && this.luecke() && this.karren(), k = r.kiste;
      if (x && k && !k.fest() && f.stock === 0 && f.h < 40 && Math.sign(k.x - f.x) === x && Math.abs(k.x - f.x) <= 48) { v = x * WERTE.schieben * this.kraft * dt; this.schiebe(k, v); }
      if (band) v += band.v() * dt; if (p) v += p.vx * dt;
      f.x = Phaser.Math.Clamp(f.x + v, LINKS + 20, RECHTS - 20);
      for (const w of r.waende) if (w.stock === f.stock && !w.offen()) { if (alt < w.x && f.x > w.x - 20) f.x = Math.min(f.x, Math.max(alt, w.x - 20)); if (alt >= w.x && f.x < w.x + 20) f.x = Math.max(f.x, Math.min(alt, w.x + 20)); }
      if (x) { this.drueckt = Math.abs(f.x - alt) < .01 ? this.drueckt + dt : 0; if (this.drueckt > 6) erfolg('wand'); f.blick = x; this.art = 'geht'; }
      const loch = !f.h && this.luecke();
      if (loch && !this.karren()) {
        if (this.stege > 0) { this.stege--; loch.steg = this.uhr + 6; ton({ von: 500, bis: 900 }); this.sag('Schnell einen Steg gezeichnet! Er hält nur kurz.'); }
        else { this.sturz = loch; f.vh = 0; ton({ von: 500, bis: 120, dauer: .4 }); }
      } else if (!f.h && !loch && !this.luecke(f.x - 26) && !this.luecke(f.x + 26)) this.sicher = f.x;
    }
    for (const d of r.dinge) if (d.art === 'fang' && d.da && d.stock === f.stock && Math.abs(d.x - f.x) < 34 && f.h + 105 >= d.hoehe && f.h - 12 <= d.hoehe && !unterwegs) d.hol();
    if (this.art === 'geht' && !f.h || this.art === 'klettert') { const alt = Math.floor(this.gang / Math.PI); this.gang += dt * 11 * this.tempo; if (Math.floor(this.gang / Math.PI) !== alt) ton({ form: 'rauschen', dauer: .035, laut: .03 }); }
  }
  falle(dt) {                                          // von oben landet man unten, unten kostet es Zeit
    const f = this.figur, l = this.sturz; f.vh += WERTE.schwerkraft * this.raum.schwer * dt; f.x = Phaser.Math.Clamp(f.x, l.x0 + 8, l.x1 - 8);
    f.y += f.vh * dt;
    if (f.stock === 1 && f.y >= BODEN[0]) { Object.assign(f, { y: BODEN[0], stock: 0, vh: 0, h: 0 }); this.sturz = false; ton({ form: 'rauschen', dauer: .12, laut: .1 }); }
    else if (f.stock === 0 && f.y > BODEN[0] + 60) { Object.assign(f, { y: BODEN[0], vh: 0, h: 0, x: this.sicher }); this.sturz = false; this.strafe(6); if (l.art === 'wasser') erfolg('nass'); this.unverwundbar = 1; this.sag('Hineingefallen! Das kostet 6 Sekunden. Spring erst kurz vor dem Rand.'); }
    if (!this.sturz && f.stock === 0) for (const w of this.raum.waende) if (w.stock === 0 && !w.offen() && Math.abs(f.x - w.x) < 20) f.x = w.x + (f.x < w.x ? -21 : 21);
  }
  versetze(x, stock) { Object.assign(this.figur, { x, stock, y: BODEN[stock], h: 0, vh: 0 }); this.sicher = x; this.sperre = this.uhr + .35; ton({ von: 200, bis: 500, dauer: .18 }); if (!ruhig) this.cameras.main.flash(160, ...kanal(F(STIL.papier))); }
  wegradiert() {
    erfolg('radiert'); this.wegradiertN++; this.sturz = false; this.sicher = this.raum.start;
    Object.assign(this.figur, { x: this.raum.start, y: BODEN[0], stock: 0, h: 0, vh: 0 });
    this.raum.neu(); if (this.raum.kiste && !this.raum.kiste.fest()) this.raum.kiste.x = this.raum.kiste.start; this.zeitWeg = 0; this.stille = 0;
    ton({ von: 400, bis: 80, dauer: .5 }); this.cameras.main.flash(500, ...kanal(F(STIL.papier)));
    this.sag('Wegradiert! Der Raum wird neu gezeichnet. Gelöste Rätsel bleiben.'); this.meldungBis += 1;
  }

  // --- Zeichnen ---
  maleHaus(g) {
    const { leiter: l, luecken } = this.raum;
    g.lineStyle(3.5, STIL.blei).lineBetween(LINKS, BODEN[0], LINKS, OBEN - 4).lineBetween(LINKS, OBEN - 4, RECHTS, OBEN - 4).lineBetween(RECHTS, OBEN - 4, RECHTS, BODEN[0]);
    for (const stock of [0, 1]) {                         // Böden mit Lücken
      const offen = [...luecken.filter(a => a.stock === stock).map(a => [a.x0, a.x1]), ...(stock && l ? [[l - 24, l + 24]] : [])].sort((a, b) => a[0] - b[0]); let x = LINKS;
      for (const [a, b] of [...offen, [RECHTS, 0]]) { g.lineStyle(3.5, STIL.blei).lineBetween(x, BODEN[stock], a, BODEN[stock]); x = b; }
    }
    for (const a of luecken) {
      if (a.stock) { g.lineStyle(3, STIL.rot).lineBetween(a.x0, BODEN[1] - 5, a.x0, BODEN[1] + 7).lineBetween(a.x1, BODEN[1] - 5, a.x1, BODEN[1] + 7); continue; }
      g.fillStyle({ wasser: 0x5f93b5, gleis: 0x8f8f8c, all: 0x23264a, loch: 0x4a4a4d }[a.art], .9).fillRect(a.x0, BODEN[0] + 2, a.x1 - a.x0, 15).lineStyle(3.5, STIL.blei).lineBetween(a.x0, BODEN[0], a.x0, 487).lineBetween(a.x1, BODEN[0], a.x1, 487);
      g.lineStyle(2, 0xf1ead8); if (a.art === 'wasser') for (let x = a.x0 + 8; x < a.x1 - 20; x += 26) g.lineBetween(x, 480, x + 14, 478); if (a.art === 'gleis') { g.lineBetween(a.x0, 480, a.x1, 480); for (let x = a.x0 + 10; x < a.x1; x += 24) g.lineBetween(x, 476, x, 484); } if (a.art === 'all') for (let x = a.x0 + 14; x < a.x1; x += 22) g.strokeCircle(x, 479 + g.z() * 8, 1.3);
    }
    for (const b of this.raum.baender) g.lineStyle(2.5, STIL.blei).fillStyle(0x8f8f8c).kasten(b.x0, BODEN[b.stock] - 2, b.x1 - b.x0, 12);
    if (!l) return;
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
      if (d.art === 'fang') d.blatt.bild.setVisible(d.da).setY(BODEN[d.stock] - 210 + (ruhig ? 0 : Math.sin(this.uhr * 3 + d.x) * 4));
      if (d.voll && !d.offen && !ruhig) { const w = (this.uhr + 1) % 4; d.blatt.bild.setX(d.x - 80 + (w < .5 ? Math.sin(w * 50) * 2.5 : 0)); }        // das richtige Versteck ruckelt ab und zu
    }
    for (const w of r.waechter) { w.blatt.bild.setPosition(w.x - 45, BODEN[w.stock] - 54).setFlipX(w.dir < 0); w.blatt.zeig(ruhig ? 0 : Math.floor(this.uhr * 5) % 2); }
    for (const p of r.fahrer) p.blatt.bild.setPosition(p.x - p.b / 2 - 6, BODEN[p.stock] - 6);
    for (const w of r.waende) { const b = w.blatt.bild, z = w.offen() ? .1 : 1; b.scaleY += (z / SCHARF - b.scaleY) * .25; }
    const froh = this.jubel > 0 && !this.dialog && f.y === BODEN[f.stock] && !f.h;
    this.f.setze(f.x, f.y - f.h - (froh && !ruhig ? Math.abs(Math.sin(this.jubel * 8.6)) * 24 : 0) + (this.art === 'steht' && !ruhig ? Math.sin(this.uhr * 3) * .6 : 0), froh && this.art === 'steht' || f.h > 0 && f.vh > 0 ? 'jubelt' : this.art === 'haengt' ? 'klettert' : this.art, this.gang, f.blick, this.uhr);
    const v = this.g.clear(), wipp = ruhig ? 0 : Math.sin(this.uhr * 6) * 4;
    for (const w of r.waende) { const a = w.anteil(); if (a > 0) v.fillStyle(F(STIL.papier)).fillRect(w.x - 42, w.y0 + 44, 84, 14).fillStyle(F(STIL.rot)).fillRect(w.x - 40, w.y0 + 46, 80 * a, 10); }
    for (const b of r.baender) { const t = b.v(), y = BODEN[b.stock] + 4; v.lineStyle(3, F(STIL.marker)); for (let x = b.x0 + 14 + (((this.uhr * t) % 26) + 26) % 26; x < b.x1 - 8; x += 26) { const d = Math.sign(t) * 4; v.lineBetween(x - d, y - 4, x + d, y).lineBetween(x + d, y, x - d, y + 4); } }
    for (const l of r.luecken) if (l.zu?.() || l.steg > this.uhr) { v.lineStyle(7, F(0xb98f63)).lineBetween(l.x0 - 6, BODEN[l.stock], l.x1 + 6, BODEN[l.stock]).lineStyle(2.5, F(STIL.kuli)); for (let x = l.x0; x < l.x1; x += 18) v.lineBetween(x, BODEN[l.stock] - 4, x, BODEN[l.stock] + 5); }
    if (r.extra?.ort) { const a = this.feder ? 0 : r.extra.anteil(), o = r.extra.ort, y = BODEN[o.stock] - 128; if (a > 0) v.fillStyle(F(STIL.papier)).fillRect(o.x - 34, y - 3, 68, 13).fillStyle(F(STIL.marker)).fillRect(o.x - 32, y, 64 * a, 7); }
    if (this.nacht) this.maleNacht();
    if (this.nah && !this.dialog) v.fillStyle(F(STIL.kuli)).fillTriangle(this.nah.x - 10, f.y - 126 + wipp, this.nah.x + 10, f.y - 126 + wipp, this.nah.x, f.y - 112 + wipp);
    const bereit = this.stille > this.hinweisNach, vonSelbst = this.stille > this.hinweisNach * 2 + 30; if (vonSelbst) this.tippGenutzt = true;
    this.tippBild.bild.setAlpha(bereit ? (ruhig ? 1 : .75 + Math.sin(this.uhr * 6) * .25) : .3);
    if (bereit && !this.tippAngesagt) { this.sag('Du kommst nicht weiter? Das Fragezeichen oben gibt einen Tipp. Er kostet einen Stern.'); } this.tippAngesagt = bereit;
    const ziel = (vonSelbst || this.uhr < this.tippBis) && !this.dialog && r.naechstes();
    if (ziel && ziel !== this.nah) { const y = BODEN[ziel.stock] - 124 + wipp * 2; v.lineStyle(6, F(STIL.kuli)).lineBetween(ziel.x, y - 38, ziel.x, y).lineBetween(ziel.x, y, ziel.x - 13, y - 14).lineBetween(ziel.x, y, ziel.x + 13, y - 14); }
    const redet = this.uhr < this.meldungBis, m = redet ? this.meldung : this.nah && !this.dialog ? (finger ? this.nah.frage() : `${TASTE}: ${this.nah.frage()}`) : '';
    if (this.zeile.text !== m) this.zeile.setText(m).setColor(css(F(redet ? STIL.blei : STIL.kuli)));
  }
}
Spiel.prototype.maleNacht = function () {                  // Dunkelheit mit Lichtkreisen, in einer kleinen Leinwand (ein Drittel)
  const n = this.nacht, c = n.t.context, dunkel = this.raum.dunkel(); n.hell += ((dunkel ? 0 : 1) - n.hell) * .06;
  n.bild.setVisible(n.hell < .98).setAlpha(1 - n.hell); if (n.hell >= .98) return;
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 290, 139); c.fillStyle = 'rgba(14,16,34,.93)'; c.fillRect(0, 0, 290, 139); c.globalCompositeOperation = 'destination-out';
  const licht = (x, y, r) => { const u = (x - LINKS) / 3, w = (y - OBEN + 4) / 3, q = c.createRadialGradient(u, w, r / 12, u, w, r / 3); q.addColorStop(0, '#000'); q.addColorStop(.65, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(u - r / 3, w - r / 3, r / 1.5, r / 1.5); };
  licht(this.figur.x, this.figur.y - this.figur.h - 60, (dunkel || 140) + stand.punkte.auge * 18); for (const d of this.raum.dinge) if (d.licht?.()) licht(d.x, BODEN[d.stock] - 90, 130);
  n.t.refresh();
};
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
  create({ level = -1, jetzt = 0, alt = 0, feder = false, dauer = 0 }) {      // level -1: aus der Levelübersicht, nur Punkte verteilen
    Object.assign(this, { level, wahl: 0, fest: false, uhr: 0, gewaehlt: -1 });
    buehne(this).fadeIn(300, ...kanal(F(STIL.papier)));
    const n = FAEHIGKEITEN.length, X = i => 22 + i % 2 * 462, Y = i => 232 + Math.floor(i / 2) * 66, unten = level >= 0 ? 0 : -40, ziel = RAUMINFO[Math.max(0, level)][1];
    this.blatt = blatt(this, 0, 0, 960, 540, g => {
      if (level >= 0) [1, 2, 4].forEach((b, i) => { g.lineStyle(2.5, STIL.blei).fillStyle(jetzt & b ? STIL.marker : 0xe4dfd0); maleStern(g, 300 + i * 180, 98, 24); });
      FAEHIGKEITEN.forEach(([k], i) => {
        const x = X(i), y = Y(i) + unten, da = i === this.gewaehlt || i === this.wahl && !finger;
        g.lineStyle(da ? 4.5 : 1.8, stand.frei || i === this.gewaehlt ? STIL.kuli : STIL.blass).fillStyle(i === this.gewaehlt ? STIL.feld : 0xfffdf6).fillRoundedRect(x, y - 29, 454, 58).strokeRoundedRect(x, y - 29, 454, 58);
        for (let j = 0; j < 4; j++) { if (j < stand.punkte[k]) g.fillStyle(STIL.marker).fillRect(x + 356 + j * 23, y - 9, 18, 18); g.lineStyle(2, STIL.blei).strokeRect(x + 356 + j * 23, y - 9, 18, 18); }
      });
    });
    if (level >= 0) {
      text(this, 480, 36, `Level ${level + 1} geschafft!`, 46);
      ['Nicht wegradiert', 'Ohne Tipp', `${Math.round(dauer)} von ${ziel} Sekunden`].forEach((t, i) => text(this, 300 + i * 180, 138, t, 21, jetzt & (1 << i) ? STIL.kuli : STIL.blei));
      this.neueSterne = [1, 2, 4].filter(b => jetzt & b & ~alt).length;
      if (feder) text(this, 790, 98, 'Goldfeder\ngefunden', 21, STIL.blei, { align: 'center' });
      [1, 2, 4].forEach((b, i) => jetzt & b && this.time.delayedCall(300 + i * 180, () => ton({ von: 660 + i * 180, bis: 900 + i * 200, dauer: .2 })));
    } else text(this, 480, 60, 'Deine Fähigkeiten', 46);
    this.kopf = text(this, 480, (level >= 0 ? 178 : 122), '', 26, STIL.blei);
    FAEHIGKEITEN.forEach(([, name, was], i) => { const x = X(i) + 14, y = Y(i) + unten; text(this, x, y - 12, name, 25).setOrigin(0, .5); text(this, x, y + 13, was, 18, STIL.blei).setOrigin(0, .5); knopf(this, X(i) + 227, y, 454, 62, () => { this.wahl = i; this.nimm(); }); });
    schild(this, 480, 503, finger ? 'Weiter' : 'Leertaste: Weiter', () => this.weiter(), 270, 54, 30); this.f = figurBild(this, 110, this.fy = level >= 0 ? 180 : 156, 1.35); this.titel();
    if (!finger) text(this, 160, 503, 'Pfeile: wählen\nEingabe: verbessern', 19, STIL.blei);
    tasten(this, c => { if (c === 'ArrowDown') this.wahl = (this.wahl + 2) % n; if (c === 'ArrowUp') this.wahl = (this.wahl + n - 2) % n; if (c === 'ArrowRight') this.wahl = (this.wahl + 1) % n; if (c === 'ArrowLeft') this.wahl = (this.wahl + n - 1) % n; if (c === 'Enter') this.nimm(); else if (c === 'Space') this.weiter(); else this.blatt.neu(); });
  }
  titel() { this.kopf.setText(stand.frei ? `Du hast ${stand.frei} ${stand.frei === 1 ? 'Punkt' : 'Punkte'}. Was willst du verbessern?` : this.gewaehlt >= 0 ? 'Verbessert!' : 'Punkte gibt es für neue Level und für den dritten Stern.'); }
  nimm() {
    const k = FAEHIGKEITEN[this.wahl][0]; if (this.fest || this.uhr < .4) return;
    if (!stand.frei || stand.punkte[k] >= 4) return ton({ von: 200, bis: 140 });
    stand.punkte[k]++; stand.frei--; this.gewaehlt = this.wahl; speichere(); this.blatt.neu(); this.titel(); ton({ von: 500, bis: 1000, dauer: .25 });
  }
  weiter() {
    if (this.fest || this.uhr < .4) return; this.fest = true; ton({ von: 300, bis: 700 });
    if (this.level < 0) this.scene.start('Levels'); else if (stand.fertig) this.scene.start('Ende'); else this.scene.start('Spiel', { level: this.level + 1 });
  }
  update(_, d) { this.uhr += d / 1000; const h = this.gewaehlt >= 0 || this.uhr < 1.6 && this.neueSterne; this.f.setze(110, this.fy - (h && !ruhig ? Math.abs(Math.sin(this.uhr * 7)) * 16 : 0), h ? 'jubelt' : 'steht', 0, 1, this.uhr); }
}
function maleStern(g, x, y, r) { g.viel(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); }
const bits = m => [1, 2, 4].filter(b => m & b).length, alleBits = () => Array.from({ length: RAEUME.length }, (_, i) => stand.sterne[i] | 0);
const sternZahl = () => alleBits().reduce((a, m) => a + bits(m), 0), federZahl = () => alleBits().filter(m => m & 8).length;

// Alle Level mit Sternen und Goldfedern
class Levels extends Phaser.Scene {
  constructor() { super('Levels'); }
  create() {
    buehne(this); const n = RAEUME.length, X = i => 24 + i % 5 * 184, Y = i => 84 + Math.floor(i / 5) * 138; this.wahl = Math.min(stand.level, stand.weit);
    text(this, 330, 38, `Sterne ${sternZahl()} von ${n * 3}     Goldfedern ${federZahl()} von ${n}`, 30);
    schild(this, 845, 38, finger ? 'Zurück' : 'Esc: Zurück', () => this.scene.start('Titel'), 180, 50, 27);
    schild(this, 655, 38, stand.frei ? `Punkte: ${stand.frei}` : 'Fähigkeiten', () => this.scene.start('Levelpunkt', {}), 180, 50, 27);
    this.blatt = blatt(this, 0, 0, 960, 540, g => RAEUME.forEach((_, i) => {
      const x = X(i), y = Y(i), m = stand.sterne[i] | 0, da = i <= stand.weit;
      g.lineStyle(i === this.wahl ? 4.5 : 2, da ? STIL.kuli : STIL.blass).fillStyle(da ? 0xfffdf6 : 0xe4dfd0).fillRoundedRect(x, y, 176, 128).strokeRoundedRect(x, y, 176, 128);
      g.schrift(da ? i + 1 : '?', x + 28, y + 26, 34, da ? STIL.kuli : STIL.blass);
      if (!da) return;
      [1, 2, 4].forEach((b, j) => { g.lineStyle(2, m & b ? STIL.blei : STIL.blass).fillStyle(m & b ? STIL.marker : 0xe4dfd0); maleStern(g, x + 40 + j * 34, y + 96, 14); });
      if (m & 8) verschoben(g, x + 150, y + 112, () => maleFeder(g, .8));
    }));
    RAEUME.forEach((_, i) => { const da = i <= stand.weit; if (da) text(this, X(i) + 88, Y(i) + 58, RAUMINFO[i][0], 23, STIL.blei); knopf(this, X(i) + 88, Y(i) + 64, 180, 132, () => this.los(i)); });
    text(this, 480, 516, 'Sterne: nicht wegradiert, ohne Tipp, unter der Zielzeit. Die Goldfeder braucht oft eine Fähigkeit.', 20, STIL.blei);
    tasten(this, c => { const um = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 }[c]; if (um && this.wahl + um >= 0 && this.wahl + um <= stand.weit) { this.wahl += um; this.blatt.neu(); } if (ok(c)) this.los(this.wahl); if (c === 'Escape') this.scene.start('Titel'); });
  }
  los(i) {
    if (i > stand.weit) return ton({ von: 200, bis: 140 });
    Object.assign(stand, { level: i, fertig: false, lauf: { fehler: 0, ganz: i === 0 } }); speichere(); ton({ von: 300, bis: 700 }); this.scene.start('Spiel', { level: i });
  }
}

class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create() {
    buehne(this, true, 0xa98a63); this.t = 0;
    blatt(this, 0, 0, 1360, 660, g => {                                 // Schreibtisch, darauf das Blatt mit dem Loch
      g.lineStyle(2, 0x8d7049); for (let y = 0; y < 660; y += 74) g.lineBetween(-200, y - 60, 1160, y - 57); for (let i = 0; i < 40; i++) { const x = 480 + g.z() * 1360, y = 270 + g.z() * 640; g.lineStyle(1.2, 0x8d7049, .5).lineBetween(x, y, x + 90, y + 2); }
      const p = [[-210, 90], [560, 60], [580, 330], [560, 350], [572, 380], [552, 410], [570, 440], [548, 470], [562, 500], [585, 512], [590, 620], [-210, 620]];
      g.fillStyle(0x7d6242, .5).viel(p.map(([x, y]) => [x + 9, y + 11]), false).fillStyle(STIL.papier).lineStyle(2.5, STIL.blei).viel(p);
      g.lineStyle(2, STIL.kuli).lineBetween(90, 132, 470, 126);
      g.lineStyle(2.5, STIL.blei).fillStyle(0xe6b84f).viel([[640, 170], [860, 120], [866, 142], [646, 192]]).fillStyle(0xf1dcb8).viel([[640, 170], [646, 192], [612, 190]]).fillStyle(0xe8a7a0).viel([[860, 120], [884, 115], [890, 137], [866, 142]]);
    }, { ax: 200, ay: 60 });
    text(this, 285, 80, 'Entkommen!', 74);
    text(this, 285, 205, `Du bist vom Blatt herunter.\n${RAEUME.length} Welten, ${RAEUME.length * 4} Rätsel.\nDu hast ${sternZahl()} von ${RAEUME.length * 3} Sternen\nund ${federZahl()} von ${RAEUME.length} Goldfedern.`, 28, STIL.blei, { align: 'center' });
    schild(this, 285, 340, 'Zur Levelauswahl', () => this.neu(), 270);
    text(this, 285, 415, 'Hol dir die Sterne, die noch fehlen!', 23, STIL.blei);
    schild(this, 285, 470, `Stickerheft ${habe().length}/${ERFOLGE.length}`, () => this.scene.start('Heft'), 240, 52, 27);
    this.f = figurBild(this, 600, 470, 1.7);
    tasten(this, c => { if (ok(c)) this.neu(); });
  }
  neu() { if (this.t < .6) return; this.scene.start('Levels'); }
  update(_, d) { this.t += d / 1000; const x = Math.min(780, 540 + this.t * 85), da = x >= 780; this.f.setze(x, 470 - (da && !ruhig ? Math.abs(Math.sin(this.t * 5)) * 34 : 0), da ? 'steht' : 'geht', this.t * 9, 1, this.t); }
}

// iPad und Handy erlauben Ton erst nach einer echten Berührung
for (const e of ['touchend', 'pointerup', 'keydown']) window.addEventListener(e, () => { try { (Klang.ctx ??= new AudioContext()).resume(); } catch { /* ohne Ton */ } });
window.addEventListener('contextmenu', e => e.preventDefault());

nimmStil(stand.stil).finally(() => {
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: BILD.B * SCHARF, height: BILD.H * SCHARF, backgroundColor: stil.tisch,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, input: { activePointers: 4 },
    scene: [Titel, Figur, Spiel, Levelpunkt, Levels, Ende, Heft, Stile, Meldung]
  });
});
