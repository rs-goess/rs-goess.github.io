// Pferdepflege auf der Koppel oder im Stall: füttern, striegeln, Hufe auskratzen, streicheln.
// Werkzeuge werden mit Finger oder Maus zum Pferd gezogen. Wirkung der Werte: PFLEGE in spiel.js.

const SCHMUTZ = [[-36, -58], [-25, -48], [-10, -44], [6, -43], [22, -52], [32, -66], [-28, -62], [36, -48], [40, -84], [14, -60]];
const HUFE = [[-39, 0], [-27, -1], [26, 0], [37, -1]];

class Pflege extends Tafel {
  constructor() { super('Pflege'); }
  create() {
    this.passend();
    stilUeberzug(this, 19);
    const { l, r, o, u } = BILD;
    this.P = meinPferd(); this.wert = pflegeVon(this.P.id); this.t = 0; this.nick = 0; this.hand = null; this.letzt = 0; this.strich = 0;
    this.mitte = { x: 505, y: u - 180, m: Math.min(3.1, (u - o - 242) / 112) };
    this.hintergrund();
    this.add.ellipse(this.mitte.x, this.mitte.y + 4, 120 * this.mitte.m, 26, STIL.tinte, .2);
    this.pferdBild = this.add.graphics({ x: this.mitte.x, y: this.mitte.y }).setScale(this.mitte.m);
    this.dreck = this.add.graphics({ x: this.mitte.x, y: this.mitte.y }).setScale(this.mitte.m);
    this.herzen = this.add.particles(0, 0, 'herz', { emitting: false, speed: { min: 40, max: 110 }, angle: { min: 240, max: 300 }, lifespan: 1100, scale: { start: .8, end: .3 }, alpha: { start: 1, end: 0 } }).setDepth(30);
    this.staub = this.add.particles(0, 0, 'punkt', { emitting: false, speed: { min: 30, max: 110 }, gravityY: 160, lifespan: 600, scale: { start: .7, end: .1 }, tint: [0x8a6a42, 0xb08a58] }).setDepth(30);
    // Flecken und Steinchen passend zu den gespeicherten Werten
    this.flecken = SCHMUTZ.map((p, i) => ({ x: p[0], y: p[1], a: Phaser.Math.Clamp((1 - this.wert.sauber) * SCHMUTZ.length - i, 0, 1) }));
    this.steine = HUFE.map((p, i) => ({ x: p[0], y: p[1], a: Phaser.Math.Clamp((1 - this.wert.hufe) * 4 - i, 0, 1) > .4 ? 1 : 0 }));
    this.anzeige(); this.werkzeuge(); this.steuern();
    schrift(this, l + 20, o + 38, this.P.name, 40, STIL.weiss, 'titel', kontur).setOrigin(0, .5).setDepth(45);
    knopf(this, r - 100, o + 38, 176, 54, 'Fertig', () => this.zurueck(), STIL.huegel, 22).setDepth(45);
    knopf(this, r - 290, o + 38, 176, 54, Stand.ort === 'koppel' ? 'In den Stall' : 'Auf die Koppel', () => { Stand.ort = Stand.ort === 'koppel' ? 'stall' : 'koppel'; sichern(); this.scene.restart(); }, STIL.weiss, 20).setDepth(45);
    if (Stand.pferde.length > 1) knopf(this, r - 480, o + 38, 176, 54, 'Anderes Pferd', () => { const i = Stand.pferde.indexOf(this.P.id); Stand.pferd = Stand.pferde[(i + 1) % Stand.pferde.length]; sichern(); KLANG.wiehern(); this.scene.restart(); }, STIL.weiss, 20).setDepth(45);
    this.tasten(['ESC', 'SPACE'], () => this.zurueck());
    this.malen();
    if (PFLEGE.some(p => this.wert[p.id] < GEPFLEGT)) this.sage('Zieh die Sachen zum Pferd');
  }

  hintergrund() {
    const { l, r, o, u, B } = BILD, g = this.add.graphics(), boden = this.mitte.y - 46;
    this.add.rectangle(480, 270, B, u - o, 0, 0).setInteractive();
    const kasten = (f, x, y, b, h) => { g.fillStyle(f); g.fillRect(x, y, b, h); };
    if (Stand.ort === 'koppel') {
      const [oben, unten] = ART.himmel(STIL.himmel); g.fillLinearGradient(0, o, 0, boden, [oben, unten]); g.fillRect(l - 2, o - 2, B + 4, u - o + 4);
      g.fillStyle(0xfff6d0); g.fillCircle(r - 130, o + 120, 36);
      for (const [x, y, m] of [[l + 300, o + 100, .6], [l + 620, o + 120, .45]]) this.add.image(x, y, 'wolke').setScale(m);
      this.add.image(480, boden - 95, 'berge0').setScale(.62, .5); this.add.image(480, boden - 40, 'huegel0').setScale(.62, .5);
      const w = this.add.graphics(); w.fillStyle(0x86b85a); w.fillRect(l - 2, boden, B + 4, u - boden + 2); w.fillStyle(0x7cb052); w.fillEllipse(480, u, B * 1.3, 190);
      [['laubbaum', l + 60, 1.05], ['birke', l + 165, .85], ['laubbaum', r - 70, 1.15]].forEach(([b, x, m]) => this.add.image(x, boden + 14, b).setOrigin(.5, 1).setScale(m));
      const z = this.add.graphics(); for (let x = l + 10; x < r; x += 118) glied(z, STIL.weiss, x, boden + 26, 5.5, x, boden - 34, 5.5);
      for (const y of [-22, 2]) glied(z, STIL.weiss, l, boden + y, 4.5, r, boden + y, 4.5);
      for (const [b, x, y] of [['blumen', l + 90, 62], ['blumen', r - 60, 84], ['gras', l + 210, 100], ['gras', r - 230, 70], ['busch', r - 20, 50]]) this.add.image(x, boden + y, b).setOrigin(.5, 1).setScale(.8);
    } else {
      kasten(0x8a5a34, l - 2, o - 2, B + 4, u - o + 4);
      g.lineStyle(3, 0x744a29); for (let x = l + 30; x < r; x += 62) g.lineBetween(x, o, x, boden);
      kasten(0x5e3d22, l, o + 78, B, 16);
      const f = { x: r - 230, y: o + 118, b: 150, h: 110 }; kasten(0x5e3d22, f.x - 9, f.y - 9, f.b + 18, f.h + 18); kasten(STIL.himmel, f.x, f.y, f.b, f.h); kasten(STIL.huegel, f.x, f.y + 76, f.b, 34);
      kasten(0x5e3d22, f.x + f.b / 2 - 4, f.y, 8, f.h); kasten(0x5e3d22, f.x, f.y + f.h / 2 - 4, f.b, 8);
      kasten(0xd9ab3f, l - 2, boden, B + 4, u - boden + 2);
      g.lineStyle(2.5, 0xf0cf6a); for (let i = 0; i < 90; i++) { const x = l + i * 173 % B, y = boden + 10 + i * 61 % (u - boden - 14); g.lineBetween(x, y, x + 16 - i % 5 * 7, y + 5); }
      for (const [x, y] of [[r - 118, 0], [r - 60, 0], [r - 90, -50]]) { form(g, 0xe8c25a, [x - 48, boden + y + 34, x - 48, boden + y - 12, x + 48, boden + y - 12, x + 48, boden + y + 34]); g.lineStyle(3, STIL.gefahr); g.lineBetween(x - 18, boden + y - 13, x - 18, boden + y + 34); g.lineBetween(x + 18, boden + y - 13, x + 18, boden + y + 34); }
      g.fillStyle(0x3a2a20); g.fillCircle(l + 60, o + 150, 5); g.lineStyle(7, 0x7a4a2c); g.strokeEllipse(l + 60, o + 190, 40, 80);
    }
  }

  anzeige() {                                      // drei Balken links, mit Marke, ab wo der Bonus gilt
    const { l, o } = BILD;
    this.balken = this.add.graphics().setDepth(20); this.balken.roh = true;
    this.balkenTexte = PFLEGE.map((p, i) => [schrift(this, l + 30, o + 96 + i * 62, p.name, 19, STIL.tinte).setOrigin(0, .5).setDepth(21), schrift(this, l + 30, o + 135 + i * 62, p.bonus, 15, STIL.tinte).setOrigin(0, .5).setDepth(21)]);
    this.hatte = Object.fromEntries(PFLEGE.map(p => [p.id, this.wert[p.id] >= GEPFLEGT]));
  }
  zeigeBalken() {
    const { l, o } = BILD, g = this.balken.clear();
    g.fillStyle(STIL.sandHell); g.fillRect(l + 20, o + 78, 232, 196); g.lineStyle(4, STIL.tinte); g.strokeRect(l + 20, o + 78, 232, 196);
    PFLEGE.forEach((p, i) => {
      const y = o + 110 + i * 62, w = this.wert[p.id], gut = w >= GEPFLEGT;
      g.fillStyle(0xb98f52); g.fillRect(l + 36, y, 200, 12); g.fillStyle(gut ? 0x4c8a47 : 0xe8792b); g.fillRect(l + 36, y, 200 * w, 12);
      g.fillStyle(STIL.tinte); g.fillRect(l + 36 + 200 * GEPFLEGT - 1.5, y - 4, 3, 20);
      this.balkenTexte[i][1].setAlpha(gut ? 1 : .5);
      if (gut && !this.hatte[p.id]) {
        if (PFLEGE.every(q => this.wert[q.id] >= GEPFLEGT)) erfolg('wellness'); this.hatte[p.id] = true; KLANG.perfekt(); this.sage(`${p.name}! Bonus fürs Rennen`); }
    });
  }
  sage(text) {
    this.spruch?.destroy();
    const t = this.spruch = schrift(this, 560, BILD.o + 100, text, 32, STIL.linie, 'titel', kontur).setDepth(40).setScale(.7);
    this.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.Out' });
    this.tweens.add({ targets: t, alpha: 0, delay: 1500, duration: 400, onComplete: () => t.destroy() });
  }

  werkzeuge() {
    const y = BILD.u - 76;
    this.geraete = [
      { id: 'satt', text: 'Möhre', malen: g => { for (const [dx, dy] of [[-16, -13], [-20, -3], [-9, -19]]) glied(g, 0x3f8a3c, -18, -10, 5, -18 + dx, -10 + dy, 3.5); glied(g, 0xe8792b, -16, -9, 11, 30, 17, 2.5); g.lineStyle(2.5, 0xb95518); g.lineBetween(-8, -14, -4, -4); g.lineBetween(5, -4, 9, 5); } },
      { id: 'sauber', text: 'Bürste', malen: g => { if (Stand.helfer.buerste) return HELFERBILD.buerste(g); g.fillStyle(0xf1dcb0); for (let i = 0; i < 9; i++) g.fillRect(-34 + i * 8, 4, 4.5, 18); form(g, 0x8a4a2a, [-40, 6, -38, -8, -20, -16, 20, -16, 38, -8, 40, 6, 0, 8]); glied(g, 0x5e3d22, -22, -8, 3, 22, -8, 3); } },
      { id: 'hufe', text: 'Hufkratzer', malen: g => { glied(g, STIL.gefahr, 30, -18, 6.5, -2, 4, 5.5); glied(g, 0x9aa4ac, -4, 5, 4, -24, 17, 3.2); glied(g, 0x9aa4ac, -24, 17, 3.2, -30, 6, 2); } }
    ];
    this.geraete.forEach((w, i) => {
      const x = 330 + i * 175, f = this.add.graphics().setDepth(22);
      f.roh = true; f.fillStyle(STIL.sandHell); f.fillCircle(x, y - 8, 50); f.lineStyle(4, STIL.tinte); f.strokeCircle(x, y - 8, 50);
      schrift(this, x, y + 48, w.text, 18, STIL.weiss, 'text', kontur).setDepth(23);
      w.x0 = x; w.y0 = y - 8; w.o = this.add.graphics({ x, y: y - 8 }).setDepth(35); w.o.roh = true; w.malen(w.o);
    });
  }

  steuern() {
    const orte = p => ({ x: (p.x - this.scale.width / 2) / BILD.f + 480, y: (p.y - this.scale.height / 2) / BILD.f + 270 });
    this.input.on('pointerdown', p => {
      const q = orte(p), w = this.geraete.find(w => Math.hypot(q.x - w.x0, q.y - w.y0) < 64);
      if (w) { this.hand = w; this.finger = p.id; this.tweens.killTweensOf(w.o); w.o.setPosition(q.x, q.y).setScale(1.25); ton({ von: 300, bis: 420, dauer: .08, laut: .08 }); }
      else this.streicheln(q);
      this.alt = q;
    });
    this.input.on('pointermove', p => {
      if (!p.isDown) return;
      const q = orte(p), a = this.alt || q, d = Math.hypot(q.x - a.x, q.y - a.y);
      this.alt = q;
      if (!this.hand) return this.streicheln(q, d);
      if (p.id !== this.finger) return;
      this.hand.o.setPosition(q.x, q.y); this.benutze(q, d);
    });
    const los = () => { const w = this.hand; if (!w) return; this.hand = null; this.tweens.add({ targets: w.o, x: w.x0, y: w.y0, scale: 1, duration: 260, ease: 'Quad.Out' }); sichern(); };
    this.input.on('pointerup', los); this.input.on('pointerupoutside', los);
  }
  amPferd(q) { return { x: (q.x - this.mitte.x) / this.mitte.m, y: (q.y - this.mitte.y) / this.mitte.m }; }
  trifft(p) { return (Math.abs(p.x + 4) < 48 && p.y > -72 && p.y < -36) || Math.hypot(p.x - 50, p.y + 88) < 26 || Math.hypot(p.x - 34, p.y + 76) < 16; }

  streicheln(q, d = 40) {
    if (!this.trifft(this.amPferd(q))) return;
    this.strich += d;
    if (this.strich < 120 && d !== 40) return;
    this.strich = 0; zaehle('kuscheln'); this.herzen.explode(2, q.x, q.y - 10); this.nick = .5;
    if (this.t - this.letzt > 3) { this.letzt = this.t; KLANG.wiehern(); }
  }
  benutze(q, d) {
    const p = this.amPferd(q), w = this.wert;
    if (this.hand.id === 'satt') {
      if (Math.hypot(p.x - 70, p.y + 77) > 17 || this.t - this.letzt < .45) return;
      this.letzt = this.t;
      if (w.satt >= 1) { zaehle('voll'); if (!this.sattGesagt) { this.sattGesagt = true; this.sage('Pappsatt!'); } return; }
      w.satt = Math.min(1, w.satt + .1); this.nick = .4;
      this.hand.bissen = (this.hand.bissen || 0) + 1; this.hand.o.setScale(1.25 - this.hand.bissen * .28);
      ton({ form: 'rauschen', dauer: .07, laut: .12 }); setTimeout(() => ton({ form: 'rauschen', dauer: .05, laut: .08 }), 110);
      this.staub.explode(3, q.x, q.y);
      if (this.hand.bissen >= 3) { const h = this.hand; this.hand = null; h.bissen = 0; h.o.setPosition(h.x0, h.y0 + 60).setScale(.2); this.tweens.add({ targets: h.o, y: h.y0, scale: 1, duration: 260, ease: 'Back.Out' }); this.herzen.explode(3, q.x - 30, q.y - 40); sichern(); }
      return;
    }
    if (this.hand.id === 'sauber') {
      if (!this.trifft(p)) return;
      let was = false;
      for (const f of this.flecken) if (f.a > 0 && Math.hypot(f.x - p.x, f.y - p.y) < 15) { f.a = Math.max(0, f.a - d / (Stand.helfer.buerste ? 90 : 180)); was = true; }
      if (d > 2 && this.t - this.letzt > .13) { this.letzt = this.t; ton({ form: 'rauschen', dauer: .09, laut: .035 }); if (was) this.staub.explode(3, q.x, q.y + 10); }
      if (was) w.sauber = 1 - this.flecken.reduce((s, f) => s + f.a, 0) / this.flecken.length;
    }
    if (this.hand.id === 'hufe') for (const s of this.steine) if (s.a > 0 && Math.hypot(s.x - p.x, s.y - p.y) < 10) {
      s.a -= d / 110;
      if (s.a <= 0) { s.a = 0; w.hufe = 1 - this.steine.filter(k => k.a > 0).length / 4; this.staub.explode(8, q.x, q.y); ton({ von: 900, bis: 500, dauer: .06, form: 'square', laut: .06 }); }
    }
  }

  malen() {
    this.nick = Math.max(0, this.nick - .016);
    malePferd(this.pferdBild, this.P, null, this.t * 1.6, null, true, meinSchmuck());
    this.pferdBild.setRotation(this.nick ? .02 * Math.sin(this.nick * 25) : 0);
    const g = this.dreck.clear();
    for (const f of this.flecken) if (f.a > .02) { g.fillStyle(0x6e5232, .82 * f.a); g.fillEllipse(f.x, f.y, 13, 8); g.fillCircle(f.x - 5, f.y + 4, 2.6); g.fillCircle(f.x + 6, f.y - 3, 2.2); }
    for (const s of this.steine) if (s.a > 0) { g.fillStyle(0x5a4632); g.fillEllipse(s.x, s.y, 11, 6); g.fillStyle(0x9a8f80); g.fillCircle(s.x - 2, s.y - 1, 2.2); g.fillCircle(s.x + 2.5, s.y, 1.8); }
    this.zeigeBalken();
  }
  update(_, ms) { stilTakt(this, Math.min(ms, 50) / 1000); this.t += ms / 1000; this.malen(); }
}
