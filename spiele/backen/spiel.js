// Backen!: Szenen und Ablauf. Inhalte stehen in daten.js, Bilder in bilder.js.
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const E = Phaser.Input.Events;

// ---------- Bausteine ----------
const text = (s, x, y, t, gr = 22, farbe = STIL.dunkel, dick = 500) =>
  s.add.text(x, y, t, { fontFamily: STIL.schrift, fontSize: gr, color: farbe, fontStyle: String(dick), align: 'center' }).setOrigin(.5).setResolution(2);

// Butterkeks-Knopf, mit oder ohne Bild. Mindesthöhe 60, damit er sich am Tablet gut trifft.
function knopf(s, x, y, b, h, t, los, { an = true, gr = 23, bild: bd, zahl, unter } = {}) {
  const c = s.add.container(x, y).setDepth(500), art = ja => platte(s, b, h, ja ? 'wahl' : an ? 'hell' : 'aus'), f = zeig(s, 0, 0, art(false));
  c.add(f);
  if (bd) {
    const i = zeig(s, 0, -h * .16, bd), g = Math.min((b - 34) / i.displayWidth, h * .5 / i.displayHeight);
    c.add([i.setScale(i.scale * g).setAlpha(an ? 1 : .45), text(s, 0, h * .21, t, 17, STIL.dunkel, 800), text(s, 0, h * .345, unter ?? '', 15, STIL.dunkel)]);
    if (zahl) c.add([s.add.circle(b / 2 - 20, -h / 2 + 20, 16, STIL.pink), text(s, b / 2 - 20, -h / 2 + 21, zahl, 18, '#fff', 800)]);
  } else c.add(text(s, 0, 1, t, gr, an ? STIL.blau : STIL.dunkel, 800).setAlpha(an ? 1 : .7));
  c.list.forEach(o => o.type === 'Text' && o.width > b - 32 && o.setScale((b - 32) / o.width));
  c.setSize(b, h).setInteractive({ useHandCursor: an });
  c.on(E.GAMEOBJECT_POINTER_DOWN, () => c.los());
  c.los = () => { if (!an) return; s.tweens.add({ targets: c, scale: { from: .93, to: 1 }, duration: 160, ease: 'Back.easeOut' }); los(); };
  c.wahl = ja => f.setTexture(art(ja));
  return c;
}

// Mit den Pfeilen durch beliebig angeordnete Knöpfe gehen. Erst ab der ersten Taste sichtbar, am Tablet stört die Markierung nicht.
class Wahl {
  constructor(knoepfe, i = 0) { this.k = knoepfe; this.i = i; this.an = !!Wahl.tastatur; this.zeig(); }
  zeig() { this.k.forEach((k, n) => k.wahl(this.an && n === this.i)); }
  tasten(t) {
    const r = t.links ? [-1, 0] : t.rechts ? [1, 0] : t.hoch ? [0, -1] : t.runter ? [0, 1] : null;
    if ((r || t.aktion) && !this.an) { this.an = Wahl.tastatur = true; this.zeig(); if (r) return; }
    if (r) {
      const a = this.k[this.i], vor = k => (k.x - a.x) * r[0] + (k.y - a.y) * r[1], quer = k => Math.abs((k.x - a.x) * r[1]) + Math.abs((k.y - a.y) * r[0]);
      const z = this.k.filter(k => k !== a && vor(k) > 5).sort((p, q) => vor(p) + quer(p) * 2 - vor(q) - quer(q) * 2)[0];
      if (z) { this.i = this.k.indexOf(z); this.zeig(); ton({ von: 420, bis: 460, dauer: .05, laut: .06 }); }
    }
    if (t.aktion) this.k[this.i].los();
  }
}

// Fenster: Punkte mit Bild werden Kacheln, ohne Bild breite Knöpfe darunter.
function fenster(s, titel, punkte, satz) {
  const K = punkte.filter(p => p.bild), L = punkte.filter(p => !p.bild), spalten = K.length > 5 ? 4 : Math.max(1, K.length), reihen = Math.ceil(K.length / spalten);
  const kb = 162, kh = 158, b = Math.max(560, K.length ? spalten * (kb + 10) + 60 : 0), h = 92 + (satz ? 34 : 0) + reihen * (kh + 10) + L.length * 72 + 14, oben = H / 2 - h / 2;
  const teile = [s.add.rectangle(B / 2, H / 2, B, H, 0x7a1440, .35).setDepth(900).setInteractive(), zeig(s, B / 2, H / 2, platte(s, b, Math.round(h), 'rosa')).setDepth(901),
    text(s, B / 2, oben + 48, titel, 31, STIL.dunkel, 800).setDepth(902)];
  if (satz) teile.push(text(s, B / 2, oben + 88, satz, 20).setDepth(902));
  const ab = s.time.now + 250, y0 = oben + 80 + (satz ? 34 : 0);
  const zu = () => { teile.forEach(t => t.destroy()); s.dialog = null; };
  const los = p => () => { if (s.time.now < ab) return; ton({ von: 420, bis: 620 }); zu(); p.los?.(); };
  const kn = [...K.map((p, i) => { const r = Math.floor(i / spalten), n = Math.min(spalten, K.length - r * spalten); return knopf(s, B / 2 + (i % spalten - (n - 1) / 2) * (kb + 10), y0 + kh / 2 + r * (kh + 10), kb, kh, p.text, los(p), p); }),
    ...L.map((p, i) => knopf(s, B / 2, y0 + reihen * (kh + 10) + 34 + i * 72, 480, 62, p.text, los(p), p))];
  kn.forEach(k => k.setDepth(910)); teile.push(...kn); teile.forEach(t => t.setScrollFactor(0, 0, true));
  const punkteIn = [...K, ...L];
  s.dialog = new Wahl(kn, Math.max(0, punkteIn.findIndex(p => p.an !== false)));
}

function meldung(s, x, y, t, farbe = STIL.dunkel) {
  const m = text(s, x, y, t, 26, farbe, 800).setDepth(850).setStroke(STIL.weiss, 7);
  s.tweens.add({ targets: m, y: y - 54, duration: 1700, ease: 'Quad.easeOut' });
  s.tweens.add({ targets: m, alpha: 0, delay: 1000, duration: 700, onComplete: () => m.destroy() });
}
function funkeln(s, x, y, n = 10, farben = [0xe8437f, 0xffffff, 0xf2b035]) {
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2, r = 46 + (i % 3) * 16, st = s.add.image(x, y, symbol(s, 'stern')).setTint(farben[i % farben.length]).setScale(.2).setDepth(840);
    s.tweens.add({ targets: st, x: x + Math.cos(w) * r, y: y + Math.sin(w) * r * .8, angle: 140, scale: 0, duration: 520 + (i % 3) * 120, ease: 'Quad.easeOut', onComplete: () => st.destroy() });
  }
}
function glitzer(s, x, y, farbe = 0xffffff, gr = .22, fest) {
  const st = s.add.image(x, y, symbol(s, 'stern')).setTint(farbe).setScale(0).setDepth(830);
  if (fest) st.setScrollFactor(0);
  s.tweens.add({ targets: st, scale: gr, angle: 90, yoyo: true, duration: 260, onComplete: () => st.destroy() });
}
function fliege(s, key, x, y, zx, zy, danach, gr = 1) {
  const o = zeig(s, x, y, key).setDepth(845), sc = o.scale * gr;
  o.setScale(sc);
  s.tweens.add({ targets: o, x: zx, duration: 480, ease: 'Sine.easeInOut' });
  s.tweens.add({ targets: o, y: { value: Math.min(y, zy) - 60, duration: 240, ease: 'Quad.easeOut' }, onComplete: () => s.tweens.add({ targets: o, y: zy, duration: 240, ease: 'Quad.easeIn', onComplete: () => { o.destroy(); danach?.(); } }) });
}
// Gesicht oder Lider, die sich selbst bewegen: blinzeln, umherschauen, Laune zeigen, reden.
function mimik(s, key) {
  const tier = key.startsWith('tier_') ? key.slice(5) : null, tief = key.endsWith('bart') ? 2 : 0;
  const m = tier ? zeig(s, 0, 0, lidbild(s, tier), true).setVisible(false) : zeig(s, 0, -66, gesichtsbild(s, 'mitte', 'laecheln', tief));
  const z = { laune: null, bis: 0, zu: s.time.now + Phaser.Math.Between(600, 3000), blick: 'mitte', schau: 0, redet: 0, geht: false };
  // Laune: 'froh', 'staunen' oder 'traurig' für eine kurze Zeit
  m.fuehle = (laune, ms = 1300) => { z.laune = laune; z.bis = s.time.now + ms; return m; };
  m.rede = ms => { z.redet = s.time.now + ms; };
  m.geht = ja => { z.geht = ja; };
  const tick = () => {
    if (!m.scene || s.pausiert) return;
    const t = s.time.now;
    if (t > z.bis) z.laune = null;
    const lid = t - z.zu;
    if (lid > 190) z.zu = t + (Math.random() < .18 ? 160 : Phaser.Math.Between(2200, 5200));   // ab und zu doppelt blinzeln
    if (tier) { const froh = z.laune === 'froh', da = froh || lid > 0 && lid < 150; m.setVisible(da); if (da) m.setTexture(lidbild(s, tier, froh)); return; }
    if (t > z.schau) { z.blick = Phaser.Utils.Array.GetRandom(['mitte', 'mitte', 'mitte', 'links', 'rechts']); z.schau = t + Phaser.Math.Between(900, 2600); }
    const blick = z.geht ? 'rechts' : z.blick;
    let augen = { froh: 'froh', staunen: 'gross', traurig: 'traurig' }[z.laune] ?? blick, mund = { froh: 'lachen', staunen: 'o', traurig: 'traurig' }[z.laune] ?? 'laecheln';
    if (augen !== 'froh' && lid > 0) augen = z.laune !== 'traurig' && (lid < 45 || lid > 140) ? 'halb' : 'zu';
    if (t < z.redet) mund = ['reden', 'laecheln', 'lachen', 'reden', 'o'][Math.floor(t / 110) % 5];
    m.setTexture(gesichtsbild(s, augen, mund, tief));
    m.x += (({ links: -1.300, rechts: 1.300 }[blick] ?? 0) - m.x) * .12;   // Kopf dreht sich leicht mit
  };
  s.events.on(Phaser.Scenes.Events.UPDATE, tick);
  m.once(Phaser.GameObjects.Events.DESTROY, () => s.events.off(Phaser.Scenes.Events.UPDATE, tick));
  return m;
}
// Figur mit eigenem Gesicht: c.list[1] ist der Körper samt Gesicht, c.mimik steuert die Laune.
function person(s, x, y, key) { const m = mimik(s, key), c = s.add.container(x, y, [zeig(s, 0, 0, key, true), m]); c.mimik = m; return c; }
function gestalt(s, x, y, key) { const k = person(s, 0, 3, key), c = s.add.container(x, y, [s.add.ellipse(0, -1, 44, 13, 0x7a1440, .2), k]); c.mimik = k.mimik; return c; }
const talerText = n => `${n} Taler`;

// ---------- Grundszene: Kamera, Tasten, Anzeige, Pause ----------
class Basis extends Phaser.Scene {
  aufbau({ leiste = true } = {}) {
    this.dialog = null; this.still = false; this.pausiert = null;
    
    this.cameras.main.setOrigin(0, 0).setZoom(2).setScroll(0, 0);
    this.cameras.main.fadeIn(220, 252, 228, 236);
    const T = this.T = this.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER,E,M,P');
    this.ab = this.time.now + 350;
    this.leiste = leiste ? this.anzeige() : null;
    if (T) { T.M.on('down', () => { Klang.aus = !Klang.aus; }); T.P.on('down', () => this.pause()); }
  }
  pause() {
    if (this.pausiert) { this.pausiert.forEach(o => o.destroy()); this.pausiert = null; this.tweens.resumeAll(); return; }
    this.tweens.pauseAll();
    this.pausiert = [this.add.rectangle(B / 2, H / 2, B, H, 0x7a1440, .45).setScrollFactor(0).setDepth(1000).setInteractive(), text(this, B / 2, H / 2, 'Pause\nTippen zum Weiterspielen', 40, '#FFF7FA', 800).setScrollFactor(0).setDepth(1001)];
    this.pausiert[0].on(E.GAMEOBJECT_POINTER_DOWN, () => this.pause());
  }
  lies() {
    const T = this.T, leer = { x: 0, y: 0 };
    if (!T) return leer;
    const an = (...n) => n.some(k => T[k].isDown) ? 1 : 0, neu = (...n) => n.map(k => Phaser.Input.Keyboard.JustDown(T[k])).some(Boolean);
    const t = { x: an('RIGHT', 'D') - an('LEFT', 'A'), y: an('DOWN', 'S') - an('UP', 'W'), hoch: neu('UP', 'W'), runter: neu('DOWN', 'S'), links: neu('LEFT', 'A'), rechts: neu('RIGHT', 'D'), aktion: neu('SPACE', 'ENTER') };
    return this.time.now < this.ab ? leer : t;
  }
  anzeige() {
    const fix = o => o.setScrollFactor(0, 0, true).setDepth(800);
    fix(zeig(this, B / 2, H - 25, platte(this, B, 54, 'hell')));
    const ziel = fix(text(this, B / 2, H - 25, '', 22, STIL.dunkel, 800));
    const klang = fix(knopf(this, B - 62, 40, 112, 60, 'Ton an', () => { Klang.aus = !Klang.aus; }, { gr: 20 })); klang.wahl(false);
    const kl = klang.list[1]; let teile = [], alt = '';
    return () => {
      kl.setText(Klang.aus ? 'Ton aus' : 'Ton an');
      const z = naechstesZiel(); if (ziel.text !== z) { ziel.setText(z).setScale(1); if (ziel.width > B - 50) ziel.setScale((B - 50) / ziel.width); }
      const da = [['taler', S.taler], ...Object.keys(FRUCHT).filter(k => habe(k)).map(k => [k, habe(k)]), ...(waren() ? [['ware', waren()]] : [])], neu = da.join();
      if (neu === alt) return;
      alt = neu; teile.forEach(o => o.destroy()); teile = [];
      let x = 14; const inhalt = [];
      for (const [k, n] of da) { const i = zeig(this, x + 16, 38, k === 'ware' ? warenbild(this, 'erdbeere') : symbol(this, k)); i.setScale(i.scale * (k === 'ware' ? .58 : .84)); const t = text(this, x + 37, 39, n, 21, STIL.dunkel, 800).setOrigin(0, .5); inhalt.push(fix(i), fix(t)); x += 50 + t.width; }
      const eng = Math.min(1, 824 / x); if (eng < 1) { inhalt.forEach(o => { o.x *= eng; o.setScale(o.scale * eng); }); x *= eng; }   // volle Vorräte passen neben den Tonknopf
      teile = [fix(zeig(this, (x + 8) / 2 + 2, 38, platte(this, Math.ceil((x + 8) / 20) * 20, 54, 'hell'))).setDepth(799), ...inhalt];
    };
  }
  wechsel(ziel, daten) {
    if (this.still) return;
    this.still = true; sichern(); ton({ von: 300, bis: 480, dauer: .15, laut: .08 });
    this.cameras.main.fadeOut(180, 252, 228, 236);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.children.removeAll(true); raeumeAuf(this); });
    this.time.delayedCall(190, () => this.scene.start(ziel, daten));
  }
  // true: diese Runde nichts tun
  takt(t, ms) {
    this.leiste?.();
    if (this.pausiert) return true;
    if (S.haus) S.zeit += Math.min(ms, 100);
    if (this.dialog) { this.dialog.tasten(t); return true; }
    return this.still;
  }
}

// ---------- Laufen: antippen, Finger halten oder Pfeiltasten ----------
class Laufwelt extends Basis {
  start(x, y, breite, rand) {
    this.aufbau();
    this.breite = breite; this.rand = rand; this.weg = null; this.orte = []; this.finger = null;
    this.ich = gestalt(this, x, y, figurbild(this, S.look, 'schuerze'));
    this.begleiter = tiere().map((k, i) => Object.assign(gestalt(this, x - 46 - i * 40, y + 6, tierbild(this, k)), { art: k }));
    this.hinweis = text(this, 0, 0, '', 21, '#fff', 800).setBackgroundColor(STIL.blau).setPadding(12, 7).setDepth(700);
    this.marke = this.add.ellipse(0, 0, 34, 13).setStrokeStyle(3, STIL.pink).setDepth(251).setVisible(false);
    this.wolken = [0, 1, 2].map(i => zeig(this, i * 520 + 100, 96 + i * 26, wolkenbild(this)).setScrollFactor(.4, 1).setDepth(1).setAlpha(.9));
    this.input.on(E.POINTER_DOWN, (p, ueber) => {
      if (this.dialog || this.pausiert || ueber.length) return;
      const { x, y } = p.positionToCamera(this.cameras.main);
      const ort = this.orte.filter(o => o.text()).map(o => ({ o, d: o.feld?.contains(x, y) ? 0 : Math.hypot(o.x - x, o.y - (o.mitte ?? 18) - y) })).filter(e => e.d < 66).sort((a, b) => (a.o.nachrang ?? 0) - (b.o.nachrang ?? 0) || a.d - b.d)[0]?.o;
      this.weg = ort ? { ort } : { x, y }; this.finger = ort ? null : p;
    });
    const los = p => { if (this.finger === p) this.finger = null; };
    this.input.on(E.POINTER_UP, los); this.input.on(E.POINTER_UP_OUTSIDE, los);
    this.kamera(1);
  }
  ort(o) { this.orte.push(o); return o; }
  kamera(f) { const c = this.cameras.main, z = Phaser.Math.Clamp(this.ich.x - B / 2, 0, this.breite - B); c.scrollX += (z - c.scrollX) * f; }
  nah() {
    return this.orte.filter(o => o.text()).map(o => ({ o, d: Math.hypot(o.x - this.ich.x, o.y - this.ich.y) })).filter(e => e.d < WERTE.reichweite)
      .sort((a, b) => (a.o.nachrang ?? 0) - (b.o.nachrang ?? 0) || a.d - b.d)[0]?.o;
  }
  update(zeit, ms) {
    const t = this.lies(), G = this.rand, ich = this.ich;
    this.wolken.forEach((w, i) => { w.x += ms * (.004 + i * .002); if (w.x > this.breite) w.x = -80; });
    if (this.takt(t, ms)) { this.hinweis.setVisible(false); this.finger = null; return false; }
    let { x, y } = t, tun = null;
    if (x || y) this.weg = this.finger = null;
    if (this.finger?.isDown) { const p = this.finger.positionToCamera(this.cameras.main); this.weg = { x: p.x, y: p.y }; }
    const schritt = WERTE.tempo * Math.min(ms, 50) / 1000, w = this.weg;
    if (w) {
      if (w.ort && !w.ort.text()) this.weg = null;
      const zx = Phaser.Math.Clamp(w.ort?.x ?? w.x, G.left, G.right), zy = Phaser.Math.Clamp(w.ort ? w.ort.y + (w.ort.davor ?? 0) : w.y, G.top, G.bottom);
      x = zx - ich.x; y = zy - ich.y;
      this.marke.setPosition(zx, zy);
      if (Math.hypot(x, y) <= schritt) { ich.setPosition(zx, zy); tun = w.ort; this.weg = null; x = y = 0; }
    }
    this.marke.setVisible(!!this.weg);
    const l = Math.hypot(x, y);
    if (l) {
      ich.x = Phaser.Math.Clamp(ich.x + x / l * schritt, G.left, G.right); ich.y = Phaser.Math.Clamp(ich.y + y / l * schritt, G.top, G.bottom);
      if (Math.abs(x / l) > .2) ich.scaleX = Math.sign(x);
    }
    this.geh(ich, l > 0, zeit);
    ich.setDepth(ich.y);
    this.begleiter.forEach((k, i) => {
      if (k.spielt) return;
      const vor = i ? this.begleiter[i - 1] : ich, dx = vor.x - k.x, dy = vor.y + 3 - k.y, d = Math.hypot(dx, dy), weit = d > (i ? 46 : 62);
      if (weit) { const v = schritt * (d > 160 ? 1.5 : .97); k.x += dx / d * v; k.y += dy / d * v; if (Math.abs(dx) > 4) k.scaleX = Math.sign(dx); }
      this.geh(k, weit, zeit + i * 300); k.setDepth(k.y);
    });
    this.kamera(1 - Math.pow(.0015, ms / 1000));
    const n = this.nah();
    this.hinweis.setVisible(!!n);
    if (n) { const b = this.hinweis.setText(n.text()).width / 2, sx = this.cameras.main.scrollX; this.hinweis.setPosition(Phaser.Math.Clamp(n.x, sx + b + 6, sx + B - b - 6), n.y - (n.hoch ?? 112)); }
    if (tun?.text()) tun.los(); else if (t.aktion && n) n.los();
    return true;
  }
  geh(c, laeuft, zeit) { const b = c.list[1]; c.mimik.geht(laeuft); b.y = 3 - (laeuft ? Math.abs(Math.sin(zeit / 85)) * 7 : 0); b.setAngle(laeuft ? Math.sin(zeit / 85) * 4 : 0); c.scaleY = laeuft ? 1 : 1 + Math.sin(zeit / 420) * .014; }
}

// ---------- Titel ----------
class Titel extends Basis {
  constructor() { super('Titel'); }
  create() {
    this.aufbau({ leiste: false });
    zeig(this, 800, H / 2, landbild(this, 'garten', 1600, 1));
    const h = zeig(this, 752, 512, hausbild(this, 4, 1), true); h.setScale(h.scale * 1.15);
    [['katze', 562], ['hase', 915], ['hund', 492]].forEach(([k, x], i) => { const g = gestalt(this, x, 545 + i * 14, tierbild(this, k)); g.setScale(1.25 * (x > 700 ? -1 : 1), 1.25); this.tweens.add({ targets: g, scaleY: 1.3, yoyo: true, repeat: -1, duration: 700 + i * 130, ease: 'Sine.easeInOut' }); });
    const t = zeig(this, 302, 172, titelbild(this)); t.setScale(t.scale * .92);
    if (!RUHIG) this.tweens.add({ targets: t, angle: { from: -1.2, to: .8 }, yoyo: true, repeat: -1, duration: 2600, ease: 'Sine.easeInOut' });
    const alt = geladen(), p = [{ t: 'Neues Spiel', los: () => this.wechsel('Avatar', { neu: true }) }];
    if (alt) p.unshift({ t: 'Weiterspielen', los: () => { S = alt; this.wechsel('Garten'); } });
    this.wahl = new Wahl(p.map((o, i) => knopf(this, 290, 370 + i * 88, 320, 76, o.t, () => { ton({ von: 300, bis: 700 }); o.los(); }, { gr: 28 })));
  }
  update(z, ms) { const t = this.lies(); if (this.takt(t, 0)) return; this.wahl.tasten(t); if (Math.random() < ms / 200) glitzer(this, 612 + Math.random() * 280, 250 + Math.random() * 250); }
}

// ---------- Avatar ----------
class Avatar extends Basis {
  constructor() { super('Avatar'); }
  create({ neu } = {}) {
    this.aufbau({ leiste: false });
    this.neu = neu; this.look = { ...(neu ? LEER() : S).look };
    zeig(this, B / 2, H / 2, landbild(this, 'wald', 1500));
    text(this, B / 2, 52, 'So siehst du aus', 40, STIL.dunkel, 800);
    zeig(this, 190, 355, platte(this, 290, 550, 'rosa')); zeig(this, 652, 355, platte(this, 590, 550, 'rosa'));
    this.puppe = person(this, 190, 530, figurbild(this, this.look, 'schuerze')).setScale(3.3);
    const kn = [];
    Object.entries({ frisur: 'Frisur', haar: 'Haarfarbe', haut: 'Hautfarbe', kleidung: 'Kleidung' }).forEach(([k, name], r) => {
      const y = 146 + r * 106;
      text(this, 456, y, name, 24, STIL.dunkel, 800);
      for (let i = 0; i < 4; i++) {
        const c = knopf(this, 576 + i * 101, y, 96, 98, '', () => { this.look[k] = i; ton({ von: 400 + i * 80, bis: 520 + i * 80 }); this.neuMalen(); });
        const bd = bild(this, `opt_${k}_${i}`, 72, 72, m => { if (k === 'haar' || k === 'haut') keks(m, Kreis(36, 36, 22), LOOK[k][i], 3); else { if (k === 'frisur') m.translate(0, 4); else { m.translate(36, 36); m.scale(1.15, 1.15); m.translate(-36, -76); m.beginPath(); m.rect(0, 51, 72, 60); m.clip(); } malFigur(m, { ...LEER().look, [k]: i }); } });
        c.add(zeig(this, 0, 0, bd)); c.k = k; c.i = i; kn.push(c);
      }
    });
    kn.push(knopf(this, 727, 576, 400, 70, neu ? 'Los geht’s' : 'Fertig', () => { if (neu) S = LEER(); S.look = this.look; this.wechsel('Garten'); }, { gr: 28 }));
    this.kn = kn; this.wahl = new Wahl(kn);
    this.haken = {}; this.neuMalen();
  }
  neuMalen() {
    const t = figurbild(this, this.look, 'schuerze'); this.puppe.list[0].setTexture(t); this.puppe.mimik.fuehle('froh', 1100);
    this.tweens.add({ targets: this.puppe, scaleY: { from: 3.05, to: 3.3 }, duration: 260, ease: 'Back.easeOut' });
    for (const c of this.kn) if (c.k && this.look[c.k] === c.i) (this.haken[c.k] ??= zeig(this, 0, 0, symbol(this, 'herz')).setDepth(920)).setPosition(c.x + 34, c.y - 34);
  }
  update() { const t = this.lies(); if (!this.takt(t, 0)) this.wahl.tasten(t); }
}

// ---------- Garten ----------
class Garten extends Laufwelt {
  constructor() { super('Garten'); }
  create({ von } = {}) {
    const W = 1600, Eckig = Phaser.Geom.Rectangle; this.jz = jahreszeit();
    this.land = zeig(this, W / 2, H / 2, landbild(this, 'garten', W, this.jz)).setDepth(0);
    this.haus = this.add.container(760, 258).setDepth(258);
    zeig(this, 160, 272, budenbild(this, 'markt'), true).setDepth(259); zeig(this, 405, 272, budenbild(this, 'laden'), true).setDepth(259); zeig(this, 1300, 300, wegweiserbild(this), true).setDepth(259);
    const [x, y] = { Kueche: [760, 300], Laden: [430, 300], Markt: [180, 300], Land: [1260, 330] }[von] ?? [760, 330];
    this.start(x, y, W, new Eckig(40, 278, W - 80, 300));
    this.malHaus();
    this.ort({ x: 760, y: 282, hoch: 150, feld: new Eckig(620, 40, 280, 225), text: () => this.hausText(), los: () => this.hausTun() });
    this.ort({ x: 405, y: 282, hoch: 100, feld: new Eckig(310, 100, 190, 175), text: () => 'In den Laden', los: () => this.wechsel('Laden') });
    this.ort({ x: 160, y: 282, hoch: 100, feld: new Eckig(65, 100, 190, 175), text: () => 'Auf den Markt', los: () => this.wechsel('Markt') });
    this.ort({ x: 1300, y: 312, hoch: 150, feld: new Eckig(1230, 170, 145, 130), text: () => 'Reisen', los: () => this.reisen() });
    this.beete = S.beete.map((_, i) => {
      const bx = 535 + (i % 4) * 160, by = 410 + Math.floor(i / 4) * 108;
      const b = { bx, by, boden: zeig(this, bx, by, beetbild(this, 'plan')).setDepth(250), pflanze: zeig(this, bx, by + 14, pflanzenbild(this, 'erdbeere', 1), true).setDepth(by + 6).setVisible(false), stand: null };
      b.preis = text(this, bx, by, '', 20, STIL.blau, 800).setDepth(252);
      this.ort({ x: bx, y: by, davor: 30, hoch: 104, mitte: 0, text: () => this.beetText(i), los: () => this.beetTun(i) });
      return b;
    });
    this.begleiter.forEach(k => this.ort({ get x() { return k.x; }, get y() { return k.y; }, mitte: 24, nachrang: 1, hoch: 72, text: () => !k.spielt && WARE[k.art].name, los: () => this.tierTun(k) }));
    this.saatKnopf();
    this.wetter();
    if (komplett() && !S.fest) this.fest();
  }
  wetter() {
    this.fall?.destroy(); if (RUHIG) return;
    const j = this.jz;
    this.fall = this.add.particles(0, 0, flockenbild(this, j), { x: { min: -60, max: B + 60 }, y: j === 1 ? { min: 60, max: H } : -12, lifespan: j === 1 ? 1500 : 12000, frequency: j === 3 ? 170 : j === 1 ? 260 : 420, speedY: j === 1 ? { min: -12, max: -4 } : { min: 42, max: 72 }, speedX: { min: -18, max: 22 }, rotate: { min: 0, max: 360 }, scale: j === 1 ? { start: .6, end: 0 } : { min: .3, max: .75 } }).setScrollFactor(0).setDepth(760);
  }
  saatKnopf() {
    this.saat?.destroy(); if (S.samen.length < 2) return;
    this.saat = knopf(this, B - 84, 142, 150, 124, FRUCHT[S.saat].name, () => this.saatWahl(), { bild: symbol(this, S.saat), unter: 'Samen wechseln' }).setDepth(790).setScrollFactor(0, 0, true);
  }
  saatWahl() {
    if (this.dialog || this.pausiert || S.samen.length < 2) return;
    fenster(this, 'Was möchtest du säen?', S.samen.map(a => ({ bild: symbol(this, a), text: FRUCHT[a].name, unter: `für ${REZEPT[a].name}`, los: () => { S.saat = a; sichern(); this.saatKnopf(); } })));
  }
  update(zeit, ms) {
    const frei = super.update(zeit, ms);
    if (frei && this.T?.E && Phaser.Input.Keyboard.JustDown(this.T.E)) this.saatWahl();
    if (jahreszeit() !== this.jz) {
      this.jz = jahreszeit(); this.cameras.main.flash(500, 255, 247, 250);
      { const l = landbild(this, 'garten', 1600, this.jz); this.land.setTexture(l); raeumeAuf(this, l); } this.malHaus(); this.wetter();
      meldung(this, this.ich.x, this.ich.y - 120, JAHR[this.jz] + '!', STIL.blau);
    }
    this.beete.forEach((b, i) => {
      const st = this.stufe(i), k = i < S.felder ? (S.beete[i] ? S.beete[i].art + st : 'leer') : i === S.felder ? 'neu' : 'plan';
      if (b.stand !== k) { b.stand = k; this.malBeet(b, i, st); }
      if (st === 3) { b.pflanze.setAngle(Math.sin(zeit / 500 + i) * 1.2); if (Math.random() < ms / 420) glitzer(this, b.bx + Phaser.Math.Between(-52, 52), b.by - Phaser.Math.Between(4, 52)); }
    });
    if (S.haus > 3 && Math.random() < ms / 160) glitzer(this, 760 + Phaser.Utils.Array.GetRandom([-86, 86]) + Phaser.Math.Between(-36, 36), 256 - Phaser.Math.Between(5, 160), [0xffffff, 0xf2b035][Math.random() * 2 | 0]);
  }
  stufe(i) { const b = S.beete[i]; return b ? Math.min(3, 1 + Math.floor((Date.now() - b.seit) / FRUCHT[b.art].zeit * 2)) : 0; }
  malBeet(b, i, st) {
    b.boden.setTexture(beetbild(this, i < S.felder ? 'offen' : 'plan')); b.preis.setText(i === S.felder ? `Neues Feld\n${WERTE.felder[i]} Taler` : '');
    b.pflanze.setVisible(st > 0); if (!st) return;
    const k = pflanzenbild(this, S.beete[i].art, st), g = MASS[k];
    b.pflanze.setTexture(k).setAngle(0);
    this.tweens.add({ targets: b.pflanze, scaleX: { from: g * 1.2, to: g }, scaleY: { from: g * .55, to: g }, duration: 380, ease: 'Back.easeOut' });
    if (st === 3) ton({ von: 700, bis: 900, laut: .05 });
  }
  beetText(i) {
    if (i > S.felder) return ''; if (i === S.felder) return `Feld freischalten: ${talerText(WERTE.felder[i])}`;
    const s = this.stufe(i); return s === 0 ? `${FRUCHT[S.saat].name} säen` : s === 3 ? 'Ernten' : 'Wächst noch';
  }
  beetTun(i) {
    const b = this.beete[i], st = this.stufe(i);
    if (i === S.felder) {
      if (!this.zahle(WERTE.felder[i], b.bx, b.by - 60)) return;
      S.felder++; this.ich.mimik.fuehle('froh'); funkeln(this, b.bx, b.by, 14); ton({ von: 300, bis: 900, dauer: .3 }); meldung(this, b.bx, b.by - 50, 'Neues Feld!');
    } else if (st === 0) { S.beete[i] = { art: S.saat, seit: Date.now() }; ton({ von: 300, bis: 160, form: 'sine' }); }
    else if (st === 3) {
      const a = S.beete[i].art; plus(a); S.beete[i] = null; this.ich.mimik.fuehle('froh', 900);
      ton({ form: 'rauschen', dauer: .05, laut: .1 }); ton({ von: 480 + (this.serie = (this.serie ?? 0) % 8 + 1) * 50, bis: 950 });
      funkeln(this, b.bx, b.by - 16); fliege(this, symbol(this, a), b.bx, b.by - 20, this.ich.x, this.ich.y - 60); meldung(this, b.bx, b.by - 60, `+1 ${FRUCHT[a].name}`);
    } else { ton({ von: 220, bis: 200, laut: .05 }); this.tweens.add({ targets: b.pflanze, angle: { from: -4, to: 4 }, yoyo: true, duration: 80, onComplete: () => b.pflanze.setAngle(0) }); }
    sichern();
  }
  zahle(n, x, y) {
    if (S.taler >= n) { S.taler -= n; return true; }
    this.ich.mimik.fuehle('traurig'); ton({ von: 220, bis: 180 }); meldung(this, x, y, `Dir fehlen noch ${talerText(n - S.taler)}`); return false;
  }

  malHaus(neu) {
    this.haus.removeAll(true); const h = zeig(this, 0, 14, hausbild(this, S.haus, this.jz), true).setOrigin(.5, 1); this.haus.add(h);
    if (!neu) return;
    this.ich.mimik.fuehle('staunen', 500); this.time.delayedCall(520, () => this.ich.mimik.fuehle('froh', 2200));
    const g = h.scale; h.y = -120; h.setAlpha(0);
    this.tweens.add({ targets: h, y: 14, alpha: 1, duration: 420, ease: 'Quad.easeIn', onComplete: () => {
      ton({ form: 'rauschen', dauer: .25 }); ton({ von: 400, bis: 1100, dauer: .45 }); for (const x of [680, 760, 840]) funkeln(this, x, 170, 12);
      this.tweens.add({ targets: h, scaleY: { from: g * .84, to: g }, duration: 420, ease: 'Back.easeOut' });
    } });
  }
  hausText() { return S.haus ? 'Dein Haus' : `Häuschen bauen: ${WERTE.hausErnte} Erdbeeren`; }
  hausTun() {
    if (!S.haus) {
      if (habe('erdbeere') < WERTE.hausErnte) { this.ich.mimik.fuehle('traurig'); ton({ von: 220, bis: 180 }); return meldung(this, 760, 230, `Du hast ${habe('erdbeere')} von ${WERTE.hausErnte} Erdbeeren`); }
      plus('erdbeere', -WERTE.hausErnte); S.haus = 1; sichern(); return this.malHaus(true);
    }
    const n = S.haus + 1, preis = WERTE.haus[n];
    fenster(this, 'Dein Haus', [
      { text: 'In die Küche', los: () => this.wechsel('Kueche') },
      ...(preis ? [{ text: `${HAUS[n]} bauen: ${talerText(preis)}`, an: S.taler >= preis, los: () => { S.taler -= preis; S.haus = n; sichern(); this.malHaus(true); if (komplett() && !S.fest) this.time.delayedCall(1500, () => this.fest()); } }] : []),
      { text: 'Umziehen', los: () => this.wechsel('Avatar') }, { text: 'Zurück' }], preis && S.taler < preis ? `Du hast ${talerText(S.taler)}` : '');
  }
  reisen() {
    fenster(this, 'Wohin möchtest du?', [...Object.entries(ORT).map(([k, o]) => {
      const frei = !o.noetig || besitzt(o.noetig);
      return { bild: symbol(this, o.sammeln), text: o.name, unter: frei ? `${o.samen.filter(a => S.samen.includes(a)).length} von 2 Samen` : `${WARE[o.noetig].name} fehlen`.replace('Boot fehlen', 'Boot fehlt'), an: frei, los: () => this.wechsel('Land', { ort: k }) };
    }), { text: 'Zurück' }]);
  }
  tierTun(k) {
    const n = WARE[k.art].name, herz = (t, m = 1) => { S.herz[k.art] = Math.min(10, (S.herz[k.art] || 0) + m); sichern(); k.mimik.fuehle('froh', 1800); this.ich.mimik.fuehle('froh', 1800); ton({ von: 500, bis: 760, form: 'sine', dauer: .3 }); fliege(this, symbol(this, 'herz'), k.x, k.y - 30, k.x, k.y - 90, null, .8); meldung(this, k.x, k.y - 80, S.herz[k.art] === WERTE.freund ? 'Beste Freunde! Hilft jetzt beim Suchen' : t, STIL.rotT); };
    const spiel = S.sachen.filter(a => WARE[a].art === 'spielzeug'), pflege = S.sachen.filter(a => WARE[a].art === 'pflege');
    fenster(this, `${n}: ${S.herz[k.art] || 0} von 10 Herzen`, [
      { text: 'Streicheln', los: () => herz({ katze: 'Schnurr', hase: 'Kuschel', hund: 'Wuff' }[k.art]) },
      ...spiel.map(a => ({ bild: symbol(this, a), text: WARE[a].name, unter: 'Spielen', los: () => this.spielen(k, a, herz) })),
      ...pflege.map(a => ({ bild: symbol(this, a), text: WARE[a].name, unter: 'Pflegen', los: () => this.pflegen(k, a, herz) })),
      { text: 'Zurück' }], spiel.length + pflege.length ? '' : 'Spielzeug und Pflegesachen gibt es im Laden');
  }
  spielen(k, a, herz) {
    const zx = Phaser.Math.Clamp(k.x + (k.x < this.ich.x ? -190 : 190), 60, 1540), ball = zeig(this, k.x, k.y - 14, symbol(this, a)).setDepth(k.y + 1), r = Math.sign(zx - k.x);
    k.spielt = true; k.scaleX = r;
    this.tweens.add({ targets: ball, x: zx, angle: r * 540, duration: 900, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: k.list[1], y: -22, yoyo: true, repeat: 3, duration: 130, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: k, x: zx - r * 30, delay: 200, duration: 950, ease: 'Quad.easeInOut', onComplete: () => { ball.destroy(); k.spielt = false; herz('Das macht Spaß', 2); } });
  }
  pflegen(k, a, herz) {
    const b = zeig(this, k.x, k.y - 44, symbol(this, a)).setDepth(k.y + 2); k.spielt = true;
    if (a === 'schaum' && !RUHIG) for (let i = 0; i < 12; i++) { const o = this.add.circle(k.x + Phaser.Math.Between(-30, 30), k.y - 10, 5 + i % 4 * 2, 0xffffff, .85).setStrokeStyle(1.5, 0x8f98d8).setDepth(k.y + 3); this.tweens.add({ targets: o, y: o.y - 60 - i * 5, alpha: 0, delay: i * 70, duration: 900, onComplete: () => o.destroy() }); }
    this.tweens.add({ targets: b, x: { from: k.x - 24, to: k.x + 24 }, yoyo: true, repeat: 2, duration: 220, ease: 'Sine.easeInOut', onComplete: () => { b.destroy(); k.spielt = false; funkeln(this, k.x, k.y - 22, 14); herz('Glänzt wie Zuckerguss', 2); } });
  }
  fest() {
    S.fest = true; sichern(); this.weg = null; this.still = true;   // beim Fest kurz zuschauen, nicht weglaufen
    this.saat?.setVisible(false); this.hinweis.setVisible(false); this.ich.setPosition(690, 312); this.begleiter.forEach((k, i) => k.setPosition(640 - i * 46, 318)); this.kamera(1); [this.ich, ...this.begleiter].forEach(f => f.mimik.fuehle('froh', 9000));
    const gaeste = [0, 1, 2, 3, 4, 5].map(i => { const g = gestalt(this, 770 + i * 74, 322 + (i % 2) * 26, figurbild(this, { frisur: i % 4, haar: (i * 3 + 1) % 4, haut: (i + 1) % 4, kleidung: (i + 2) % 4 })); g.setDepth(g.y); g.mimik.fuehle('froh', 9000); this.tweens.add({ targets: g.list[1], y: -20, yoyo: true, repeat: 40, duration: 260 + i * 20, ease: 'Quad.easeOut' }); return g; });
    const wort = Object.keys(REZEPT); wort.forEach((a, i) => { const w = zeig(this, 520 + i * 80, 366, warenbild(this, a)).setDepth(395); gaeste.push(w); });
    this.time.addEvent({ delay: 260, repeat: 24, callback: () => { funkeln(this, 420 + Math.random() * 680, 80 + Math.random() * 180, 12); ton({ von: [523, 659, 784, 1047][Math.random() * 4 | 0], dauer: .35, form: 'sine', laut: .08 }); } });
    this.time.delayedCall(5200, () => { this.still = false; fenster(this, 'Alles gebacken, alles gebaut!', [{ text: 'Weiterspielen', los: () => { gaeste.forEach(g => g.destroy()); this.saat?.setVisible(true); } }, { text: 'Zum Titel', los: () => this.wechsel('Titel') }], 'Alle sind zu deinem Fest gekommen.'); });
  }
}

// ---------- Küche ----------
class Kueche extends Basis {
  constructor() { super('Kueche'); }
  create() {
    zeig(this, B / 2, H / 2, kuechenbild(this));
    this.phase = 'wahl'; this.winkel = null; this.dreh = 0;
    this.schuessel = zeig(this, 300, 352, schuesselbild(this)).setDepth(10); this.teig = zeig(this, 300, 322, teigbild(this)).setDepth(11).setVisible(false);
    this.loeffel = zeig(this, 300, 330, loeffelbild(this), true).setDepth(12);
    this.stange = this.add.graphics().setDepth(30);
    this.aufbau();
    this.ansage = text(this, B / 2 - 60, 100, '', 30, STIL.dunkel, 800).setStroke(STIL.weiss, 8).setDepth(40);
    this.input.on(E.POINTER_DOWN, (p, u) => { if (this.dialog || this.pausiert || u.length) return; if (this.phase === 'ruehren') this.ruehren(WERTE.tasteRuehren / 2); else if (this.phase === 'ofen') this.heraus(); });
    this.input.on(E.POINTER_UP, () => { this.winkel = null; });
    this.input.on(E.POINTER_MOVE, p => {
      if (this.phase !== 'ruehren' || !p.isDown || this.dialog) return;
      const q = p.positionToCamera(this.cameras.main), w = Math.atan2((q.y - 330) * 1.6, q.x - 300);
      if (this.winkel !== null) this.ruehren(Math.abs(Phaser.Math.Angle.Wrap(w - this.winkel)) / (Math.PI * 2) / WERTE.ruehren);
      this.winkel = w;
    });
    this.waehlen();
  }
  waehlen() {
    this.phase = 'wahl'; this.ansage.setText('');
    fenster(this, 'Was möchtest du backen?', [...S.samen.map(a => ({
      bild: warenbild(this, a), text: REZEPT[a].name, zahl: ware(a) || '', an: reicht(a),
      unter: reicht(a) ? 'Backen' : 'Es fehlt: ' + Object.entries(REZEPT[a].braucht).filter(([k, n]) => habe(k) < n).map(([k, n]) => `${n - habe(k)} ${n - habe(k) === 1 ? FRUCHT[k].name : FRUCHT[k].viele}`)[0],
      los: () => this.zutaten(a)
    })), { text: 'Raus in den Garten', los: () => this.wechsel('Garten', { von: 'Kueche' }) }]);
  }
  zutaten(a) {
    this.art = a; this.phase = 'zutaten'; this.fort = 0; this.ware?.destroy(); this.ware = null;
    this.ansage.setText(REZEPT[a].name);
    this.teig.setVisible(true).setTint(0xfff3dc);
    let n = 0; const alle = Object.entries(REZEPT[a].braucht).flatMap(([k, z]) => Array(z).fill(k));
    Object.entries(REZEPT[a].braucht).forEach(([k, z]) => plus(k, -z)); sichern();
    alle.forEach((k, i) => this.time.delayedCall(i * 170, () => fliege(this, symbol(this, k), 180 + i * 60, 120, 270 + i * 14, 320, () => {
      ton({ von: 260 + i * 40, bis: 180 + i * 40, form: 'sine' });
      if (++n === alle.length) { this.phase = 'ruehren'; this.ansage.setText('Rühr mit dem Finger im Kreis'); }
    })));
  }
  farbe() { return { erdbeere: 0xf2a0b4, kuerbis: 0xf0a860, himbeere: 0xe98aae, zitrone: 0xf8e08a, heidelbeere: 0xa9afe0, kirsche: 0xd9788c, kakao: 0x8a5a3a }[this.art]; }
  misch(a, b, t) { const C = Phaser.Display.Color, f = C.Interpolate.ColorWithColor(C.ValueToColor(a), C.ValueToColor(b), 100, Phaser.Math.Clamp(t * 100, 0, 100)); return C.GetColor(f.r, f.g, f.b); }
  ruehren(n) {
    const vor = Math.floor(this.fort * 16);
    this.fort = Math.min(1, this.fort + n); this.dreh += n * WERTE.ruehren * Math.PI * 2;
    if (Math.floor(this.fort * 16) > vor) ton({ von: 200 + this.fort * 250, bis: 260 + this.fort * 250, form: 'sine', dauer: .08 });
    this.teig.setTint(this.misch(0xfff3dc, this.farbe(), this.fort));
    if (this.fort < 1) return;
    this.phase = 'schieben'; this.teig.setVisible(false); this.winkel = null; this.stange.clear();
    this.blech = zeig(this, 300, 330, teigling(this, REZEPT[this.art].form), true).setDepth(20).setTint(this.farbe());
    this.g = this.blech.scale; this.blech.scaleY = this.g * .6;
    this.ansage.setText('Ab in den Ofen');
    this.tweens.add({ targets: this.blech, x: 725, y: 378, duration: 520, ease: 'Sine.easeInOut', onComplete: () => { this.phase = 'ofen'; this.seit = 0; ton({ von: 300, bis: 500, dauer: .2 }); this.ansage.setText('Gut aufpassen, gleich ist es so weit'); } });
  }
  heraus(zwang) {
    if (!zwang && this.seit < WERTE.ofenSperre) return;
    const t = this.seit / WERTE.ofen, in_ = ([a, b]) => t >= a && t <= b, note = in_(WERTE.gold) ? 2 : in_(WERTE.gut) ? 1 : 0, n = WERTE.stueck[note], a = this.art, erst = !S.gebacken[a];
    S.ware[a] = ware(a) + n; S.gebacken[a] = (S.gebacken[a] || 0) + 1; sichern();
    this.phase = 'fertig'; this.stange.clear();
    this.ansage.setText([t < .6 ? 'Noch etwas weich, schmeckt trotzdem' : 'Etwas knusprig, schmeckt trotzdem', 'Gut gebacken!', 'Perfekt goldbraun!'][note]);
    ton({ von: 880, dauer: .5, form: 'sine' }); if (note === 2) ton({ von: 1320, dauer: .7, form: 'sine' });
    this.tweens.add({ targets: this.blech, x: 300, y: 352, duration: 480, ease: 'Sine.easeInOut', onComplete: () => {
      this.blech.destroy(); this.schuessel.setVisible(false);
      const k = warenbild(this, a); this.ware = zeig(this, 300, 418, k, true).setDepth(20);
      this.tweens.add({ targets: this.ware, scale: { from: MASS[k], to: MASS[k] * 2.7 }, duration: 420, ease: 'Back.easeOut' });
      funkeln(this, 300, 320, 10 + note * 6); meldung(this, 300, 250, `${erst ? 'Neu gebacken!\n' : ''}${n} Stück ${REZEPT[a].name}`, erst ? STIL.rotT : STIL.dunkel);
      this.time.delayedCall(1500, () => { this.schuessel.setVisible(true); this.ware?.destroy(); this.ware = null; this.waehlen(); });
    } });
  }
  update(zeit, ms) {
    const t = this.lies(), g = this.stange;
    this.loeffel.setPosition(300 + Math.cos(this.dreh) * 62, 332 + Math.sin(this.dreh) * 12).setAngle(Math.cos(this.dreh) * 16).setVisible(['wahl', 'zutaten', 'ruehren'].includes(this.phase));
    if (this.takt(t, ms)) return;
    const leiste = (x, b, f) => { g.clear().fillStyle(0x96592a).fillRoundedRect(x - 5, 455, b + 10, 38, 12).fillStyle(STIL.creme).fillRoundedRect(x, 460, b, 28, 8); f(); };
    if (this.phase === 'ruehren') {
      if (t.hoch || t.runter || t.links || t.rechts || t.aktion) this.ruehren(WERTE.tasteRuehren);
      if (this.phase === 'ruehren') leiste(170, 260, () => this.fort > .06 && g.fillStyle(STIL.pink).fillRoundedRect(170, 460, 260 * this.fort, 28, 8));
    } else if (this.phase === 'ofen') {
      this.seit += Math.min(ms, 60);
      const f = Math.min(1, this.seit / WERTE.ofen), [a, b] = WERTE.gold, gar = this.misch(this.farbe(), 0xe0a050, f / .7);
      this.blech.setTint(f < .7 ? gar : this.misch(0xe0a050, 0x6b3a1a, (f - .7) / .3)); this.blech.scaleY = this.g * (.6 + Math.min(f, .7) * .62 + Math.sin(zeit / 130) * .015);
      leiste(595, 260, () => g.fillStyle(STIL.gold).fillRect(595 + 260 * a, 460, 260 * (b - a), 28).fillStyle(STIL.blauZ).fillRoundedRect(591 + 260 * f, 450, 9, 48, 4));
      if (f > a - .03 && Math.random() < ms / 90) glitzer(this, 725 + Phaser.Math.Between(-90, 90), 330 + Phaser.Math.Between(-50, 40));
      if (this.seit > WERTE.ofenSperre) this.ansage.setText('Tippe im goldenen Bereich, um es herauszuholen');
      if (f >= 1) this.heraus(true); else if (t.aktion) this.heraus();
    }
  }
}

// ---------- Laden mit Verkäufer ----------
class Laden extends Basis {
  constructor() { super('Laden'); }
  create() {
    zeig(this, B / 2, H / 2, ladenbild(this));
    const v = figurbild(this, { frisur: 0, haar: 0, haut: 1, kleidung: 1 }, 'bart'); this.mann = person(this, 480, 440, v).setScale(2.6); this.mann.list[0].setCrop(0, 0, 288, 330);
    this.tweens.add({ targets: this.mann, scaleY: this.mann.scaleY * 1.015, yoyo: true, repeat: -1, duration: 1300, ease: 'Sine.easeInOut' });
    this.aufbau();
    this.blase = zeig(this, 700, 150, bild(this, 'rede', 330, 130, c => keks(c, Weg('M30 8H306Q322 8 322 24V88Q322 104 306 104H70L22 122L40 98Q22 98 22 84V24Q22 8 30 8Z'), '#FFFFFF', 3)));
    this.satz = text(this, 704, 141, '', 22);
    this.sag('Willkommen! Schau dich\nin Ruhe um.');
    const g = (art, t, k, x) => knopf(this, x, 502, 200, 150, t, () => this.regal(art, t), { bild: warensymbol(this, k), unter: '' });
    this.wahl = new Wahl([g('tier', 'Haustiere', 'katze', 162), g('spielzeug', 'Spielzeug', 'wolle', 374), g('pflege', 'Tierpflege', 'buerste', 586), g('reise', 'Für die Reise', 'stiefel', 798),
      knopf(this, 90, 110, 150, 66, 'Raus', () => this.wechsel('Garten', { von: 'Laden' }))]);
  }
  sag(t) { this.satz.setText(t); this.mann.mimik.rede(500 + t.length * 28); this.tweens.add({ targets: [this.satz], scale: { from: .9, to: 1 }, duration: 220, ease: 'Back.easeOut' }); [0, 1, 2].forEach(i => this.time.delayedCall(i * 90, () => ton({ von: 190 + i * 30, bis: 230, dauer: .07, form: 'sine', laut: .1 }))); }
  regal(art, titel) {
    fenster(this, titel, [...Object.entries(WARE).filter(([, w]) => w.art === art).map(([k, w]) => {
      const zuFrueh = (art === 'spielzeug' || art === 'pflege') && !tiere().length;
      return { bild: warensymbol(this, k), text: w.name, unter: besitzt(k) ? 'Gehört dir' : zuFrueh ? 'Erst ein Tier' : talerText(w.preis), an: !besitzt(k) && !zuFrueh && S.taler >= w.preis, los: () => this.kaufen(k) };
    }), { text: 'Zurück', los: () => this.sag('Sonst noch etwas?') }], `Du hast ${talerText(S.taler)}`);
  }
  kaufen(k) {
    S.taler -= WARE[k].preis; S.sachen.push(k); sichern();
    ton({ von: 900, bis: 1300, dauer: .1 }); this.time.delayedCall(110, () => ton({ von: 1300, bis: 1700, dauer: .25 }));
    const b = zeig(this, 480, 372, warensymbol(this, k)).setDepth(50), g = b.scale;
    this.tweens.add({ targets: b, scale: { from: 0, to: g * 1.9 }, duration: 380, ease: 'Back.easeOut' }); this.tweens.add({ targets: b, y: 660, delay: 1300, duration: 380, ease: 'Quad.easeIn', onComplete: () => b.destroy() });
    funkeln(this, 480, 372, 16);
    this.sag({ tier: 'Pass gut auf ihn auf!'.replace('ihn', k === 'katze' ? 'sie' : 'ihn'), spielzeug: 'Da wird sich aber\njemand freuen.', pflege: 'Damit glänzt das Fell\nwie Zuckerguss.', reise: k === 'boot' ? 'Am Schokosee wachsen\nKirschen und Kakao.' : 'In den Bergen gibt es\nZitronen, habe ich gehört.' }[WARE[k].art]);
  }
  update(z, ms) { const t = this.lies(); if (!this.takt(t, ms)) this.wahl.tasten(t); }
}

// ---------- Markt ----------
class Markt extends Basis {
  constructor() { super('Markt'); }
  create() {
    zeig(this, B / 2, H / 2, marktbild(this, jahreszeit())); zeig(this, B / 2, H - 80, thekenbild(this)).setDepth(30);
    this.aufbau(); this.kunde = null; this.raus = knopf(this, 90, 110, 150, 66, 'Raus', () => this.wechsel('Garten', { von: 'Markt' }));
    this.bummler = [0, 1].map(i => { const g = gestalt(this, 200 + i * 500, 362, figurbild(this, this.jemand())); g.setScale(.8); g.mimik.geht(true); g.v = i ? -.03 : .024; return g; });
    this.auslage(); this.naechster(500);
  }
  jemand() { const z = () => Phaser.Math.Between(0, 3); return { frisur: z(), haar: z(), haut: z(), kleidung: z() }; }
  auslage() {
    this.kacheln?.forEach(k => k.destroy()); this.leer?.destroy(); this.leer = null;
    const da = Object.keys(REZEPT).filter(ware), b = da.length > 6 ? 126 : 142, i = this.wahl?.i ?? 0;
    this.kacheln = da.map((a, n) => Object.assign(knopf(this, B / 2 + (n - (da.length - 1) / 2) * (b + 6), 508, b, 146, REZEPT[a].name, () => this.gib(a), { bild: warenbild(this, a), zahl: ware(a), unter: talerText(REZEPT[a].preis) }).setDepth(60), { a }));
    if (!da.length) this.leer = text(this, B / 2, 508, S.verkauft ? 'Dein Stand ist leer. Back etwas Neues!' : 'Dein Stand ist noch leer. Back zuerst etwas in deiner Küche.', 25, STIL.dunkel, 800);
    this.wahl = new Wahl([...this.kacheln, this.raus], Math.min(i, da.length ? da.length - 1 : 0));
  }
  naechster(warte = 350) {
    this.kunde = null; if (!waren()) return;
    this.time.delayedCall(warte, () => {
      const da = Object.keys(REZEPT).filter(ware), w = Phaser.Utils.Array.GetRandom(Math.random() < .85 ? da : S.samen), menge = Phaser.Math.Between(1, Math.min(3, Math.max(1, ware(w))));
      const g = gestalt(this, B + 60, 468, figurbild(this, this.jemand())); g.setScale(1.7).setDepth(20);
      const k = this.kunde = { g, w, menge, da: false };
      this.tweens.add({ targets: g.list[1], y: -7, yoyo: true, repeat: 3, duration: 105 });
      this.tweens.add({ targets: g, x: 480, duration: 850, ease: 'Sine.easeOut', onComplete: () => {
        const bl = zeig(this, 612, 268, kundenblase(this)).setDepth(24), i = zeig(this, menge > 1 ? 636 : 616, 260, warenbild(this, w)).setDepth(25);
        k.teile = [bl, i, ...(menge > 1 ? [text(this, 572, 262, `${menge}×`, 30, STIL.dunkel, 800).setDepth(25)] : [])]; k.da = true;
        this.tweens.add({ targets: k.teile, alpha: { from: 0, to: 1 }, duration: 160 }); ton({ von: 500, bis: 640, form: 'sine', laut: .1 });
      } });
    });
  }
  gib(a) {
    const k = this.kunde; if (!k?.da || !ware(a)) return;
    const wunsch = a === k.w, n = wunsch ? Math.min(k.menge, ware(a)) : 1, geld = n * REZEPT[a].preis + (wunsch ? Math.ceil(REZEPT[a].preis * WERTE.trinkgeld) : 0);
    k.g.mimik.fuehle(wunsch ? 'froh' : 'staunen', 3000); k.da = false; S.ware[a] -= n; S.taler += geld; S.verkauft += n; sichern();
    k.teile.forEach(o => o.destroy());
    const von = this.kacheln.find(o => o.a === a)?.x ?? 480;
    fliege(this, warenbild(this, a), von, 480, k.g.x, 370, () => {
      meldung(this, 480, 250, `+${talerText(geld)}`); meldung(this, 480, 210, wunsch ? 'Genau das wollte ich!' : 'Nehm ich auch gern', wunsch ? STIL.rotT : STIL.blau);
      for (let i = 0; i < 3; i++) this.time.delayedCall(i * 80, () => { ton({ von: 900 + i * 200, bis: 1000 + i * 200, dauer: .09 }); fliege(this, symbol(this, 'taler'), 480, 330, 34, 40); });
      if (wunsch) funkeln(this, 480, 320, 12);
      this.tweens.add({ targets: k.g.list[1], y: -18, yoyo: true, repeat: 1, duration: 130 });
      this.tweens.add({ targets: k.g, x: -80, delay: 420, duration: 800, ease: 'Sine.easeIn', onComplete: () => k.g.destroy() });
      this.naechster(750);
    });
    this.auslage();
  }
  update(z, ms) {
    this.bummler.forEach((g, i) => { g.x += g.v * ms; g.scaleX = .8 * Math.sign(g.v); if (g.x < -50 || g.x > B + 50) g.v *= -1; g.list[1].y = 3 - Math.abs(Math.sin(z / 150 + i)) * 4; });
    const t = this.lies(); if (!this.takt(t, ms)) this.wahl.tasten(t);
  }
}

// ---------- Sammelorte ----------
class Land extends Laufwelt {
  constructor() { super('Land'); }
  create({ ort = 'wald' } = {}) {
    const W = 1500, O = this.O = ORT[ort]; this.name = ort;
    zeig(this, W / 2, H / 2, landbild(this, ort, W)).setDepth(0);
    this.start(110, 450, W, new Phaser.Geom.Rectangle(40, 312, W - 80, 266));
    const t = text(this, B / 2, 112, O.name, 38, STIL.dunkel, 800).setStroke(STIL.weiss, 9).setScrollFactor(0).setDepth(790);
    this.tweens.add({ targets: t, alpha: 0, delay: 2200, duration: 700, onComplete: () => t.destroy() });
    zeig(this, 62, 440, wegweiserbild(this, 'Garten'), true).setDepth(440);
    this.ort({ x: 62, y: 450, hoch: 150, mitte: 60, text: () => 'Zurück in den Garten', los: () => this.wechsel('Garten', { von: 'Land' }) });
    this.heim = knopf(this, B - 84, 112, 150, 66, 'Heim', () => { if (!this.dialog && !this.pausiert) this.wechsel('Garten', { von: 'Land' }); }).setDepth(790).setScrollFactor(0, 0, true);
    const fehlt = O.samen.find(a => !S.samen.includes(a)), stellen = [[330, 380], [510, 520], [720, 370], [930, 510], [1140, 390], [1370, 500]], treffer = Phaser.Math.Between(2, 5), sammel = Phaser.Utils.Array.Shuffle([0, 1, 2, 3, 4, 5].filter(i => i !== treffer)).slice(0, 3);
    this.stellen = stellen.map(([x, y], i) => {
      const o = { x, y, b: zeig(this, x, y + 4, versteckbild(this, O.versteck), true).setDepth(y), inhalt: fehlt && i === treffer ? fehlt : ort === 'wald' && (sammel.includes(i) || i === treffer) ? O.sammeln : null, leer: false };
      this.ort({ x, y, davor: 26, hoch: 104, mitte: 34, text: () => !o.leer && 'Nachsehen', los: () => this.suchen(o) }); return o;
    });
    // Berge: Kristalle liegen herum. See: Vanille treibt auf dem Fluss vorbei.
    this.lose = [];
    if (ort === 'berge') for (const [x, y] of Phaser.Utils.Array.Shuffle([[420, 470], [620, 400], [620, 560], [830, 440], [1040, 420], [1040, 560], [1250, 450], [1260, 560]]).slice(0, 5)) this.lose.push(zeig(this, x, y, symbol(this, 'kristall')).setDepth(y));
    if (ort === 'see') for (let i = 0; i < 4; i++) { const o = zeig(this, 500 + i * 330, 268, symbol(this, 'vanille')).setDepth(252); o.v = -.05 - i * .008; this.lose.push(o); this.ort({ get x() { return o.x; }, y: 300, hoch: 88, mitte: 32, text: () => o.active && o.x > 60 && o.x < W - 40 && 'Herausfischen', los: () => this.nimm(o) }); }
    this.begleiter.filter(k => (S.herz[k.art] || 0) >= WERTE.freund).forEach((k, i) => this.time.delayedCall(2600 + i * 900, () => { if (!this.still) { plus(O.sammeln); sichern(); meldung(this, k.x, k.y - 60, `${WARE[k.art].name} hat 1 ${FRUCHT[O.sammeln].name} gefunden`, STIL.blau); ton({ von: 600, bis: 1000 }); } }));
  }
  nimm(o) {
    if (!o.active) return;
    const k = this.O.sammeln; this.ich.mimik.fuehle('froh', 900); plus(k); sichern(); fliege(this, symbol(this, k), o.x, o.y, this.ich.x, this.ich.y - 60); funkeln(this, o.x, o.y, 8); meldung(this, o.x, o.y - 40, `+1 ${FRUCHT[k].name}`); ton({ von: 600, bis: 1100 }); o.destroy();
  }
  suchen(o) {
    o.leer = true; ton({ form: 'rauschen', dauer: .15, laut: .08 });
    this.tweens.add({ targets: o.b, angle: { from: -7, to: 7 }, yoyo: true, repeat: 2, duration: 70, onComplete: () => o.b.setAngle(0).setAlpha(.55) });
    const k = o.inhalt; this.ich.mimik.fuehle(k ? 'froh' : 'staunen', k ? 1800 : 900);
    if (!k) return meldung(this, o.x, o.y - 90, this.O.leer);
    if (k === this.O.sammeln) { plus(k); sichern(); fliege(this, symbol(this, k), o.x, o.y - 40, this.ich.x, this.ich.y - 60); ton({ von: 600, bis: 1100 }); return meldung(this, o.x, o.y - 90, `+1 ${FRUCHT[k].name}`); }
    S.samen.push(k); S.saat = k; sichern(); this.weg = null;
    ton({ von: 500, bis: 1300, dauer: .5 }); funkeln(this, o.x, o.y - 40, 20);
    fenster(this, `Neuer Samen: ${FRUCHT[k].name}`, [{ bild: symbol(this, 'samen'), text: FRUCHT[k].name, unter: 'zum Säen' }, { bild: warenbild(this, k), text: REZEPT[k].name, unter: 'neues Rezept' }, { text: 'Super!' }], 'Du brauchst: ' + Object.entries(REZEPT[k].braucht).map(([z, n]) => `${n} ${n === 1 ? FRUCHT[z].name : FRUCHT[z].viele}`).join(', '));
  }
  update(zeit, ms) {
    const frei = super.update(zeit, ms);
    this.lose = this.lose.filter(o => o.active);
    for (const o of this.lose) {
      if (o.v) { o.x += o.v * ms; o.y = 268 + Math.sin(zeit / 400 + o.v * 900) * 4; o.setAngle(Math.sin(zeit / 700 + o.v * 500) * 14); if (o.x < -40) o.x = 1540; }
      else if (frei && Math.hypot(o.x - this.ich.x, o.y - this.ich.y) < 40) { this.nimm(o); continue; }
      if (Math.random() < ms / 900) glitzer(this, o.x + Phaser.Math.Between(-16, 16), o.y + Phaser.Math.Between(-16, 10));
    }
    const o = this.stellen.find(b => !b.leer && b.inhalt && b.inhalt !== this.O.sammeln);
    if (o && Math.hypot(o.x - this.ich.x, o.y - this.ich.y) < 340 && Math.random() < ms / 200) glitzer(this, o.x + Phaser.Math.Between(-40, 40), o.y - Phaser.Math.Between(5, 70), 0xf2b035, .28);
  }
}

// iPad: Klang darf erst nach dem Loslassen des Fingers starten
window.addEventListener('touchend', () => Klang.ctx?.resume(), { passive: true });
window.addEventListener('pagehide', () => S.haus && sichern());
const starten = () => {
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: B * 2, height: H * 2, backgroundColor: '#fce4ec', disableContextMenu: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, fps: { smoothStep: true },
    scene: [Titel, Avatar, Garten, Kueche, Laden, Markt, Land]
  });
};
Promise.all([500, 800].map(g => document.fonts.load(`${g} 24px Grandstander`))).then(starten, starten);
