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
    this.P = meinPferd(); this.wert = pflegeVon(this.P.id); this.t = 0; this.hand = null; this.letzt = 0; this.strich = 0;
    this.mitte = { x: 505, y: u - 180, m: Math.min(3.1, (u - o - 242) / 112) };
    this.hintergrund();
    // Pferd: Platz auf der Koppel, Blickrichtung, gerade gezeigte und angestrebte Haltung
    this.pf = { x: this.mitte.x, tief: 0, dir: 1, dreh: 1, gang: 0, lauf: 0, tempo: 0, h: {}, rot: 0 };
    this.tun = { art: 'guck', t: 0, dauer: 2.6, froh: true }; this.letztesTun = ''; this.beruehrt = -9; this.kauZeit = 0; this.froheZeit = 0; this.freude = false; this.alt = null; this.zeiger = null;
    this.koppel = Stand.ort === 'koppel';
    this.schatten = this.add.ellipse(this.mitte.x, this.mitte.y + 4, 120 * this.mitte.m, 26, STIL.tinte, .2);
    this.pferdBild = this.add.graphics({ x: this.mitte.x, y: this.mitte.y }).setScale(this.mitte.m);
    this.dreck = this.add.graphics({ x: this.mitte.x, y: this.mitte.y }).setScale(this.mitte.m);
    this.herzen = this.add.particles(0, 0, 'herz', { emitting: false, speed: { min: 40, max: 110 }, angle: { min: 240, max: 300 }, lifespan: 1100, scale: { start: .8, end: .3 }, alpha: { start: 1, end: 0 } }).setDepth(30);
    this.staub = this.add.particles(0, 0, 'punkt', { emitting: false, speed: { min: 30, max: 110 }, gravityY: 160, lifespan: 600, scale: { start: .7, end: .1 }, tint: [0x8a6a42, 0xb08a58] }).setDepth(30);
    this.atem = this.add.particles(0, 0, 'punkt', { emitting: false, speedX: { min: -30, max: 30 }, speedY: { min: -12, max: 26 }, lifespan: 800, scale: { start: .5, end: 1.9 }, alpha: { start: .6, end: 0 }, tint: STIL.weiss }).setDepth(18);
    this.kruemel = this.add.particles(0, 0, 'punkt', { emitting: false, speed: { min: 20, max: 80 }, angle: { min: 20, max: 160 }, gravityY: 320, lifespan: 600, scale: { start: .4, end: .15 }, tint: [0xe8792b, 0xf0a050, 0x3f8a3c] }).setDepth(18);
    // Flecken und Steinchen passend zu den gespeicherten Werten
    this.flecken = SCHMUTZ.map((p, i) => ({ x: p[0], y: p[1], a: Phaser.Math.Clamp((1 - this.wert.sauber) * SCHMUTZ.length - i, 0, 1) }));
    this.steine = HUFE.map((p, i) => ({ x: p[0], y: p[1], a: Phaser.Math.Clamp((1 - this.wert.hufe) * 4 - i, 0, 1) > .4 ? 1 : 0 }));
    this.ziele = this.add.graphics().setDepth(19.5); this.ziele.roh = true;
    this.anzeige(); this.werkzeuge(); this.steuern();
    schrift(this, l + 20, o + 38, this.P.name, 40, STIL.weiss, 'titel', kontur).setOrigin(0, .5).setDepth(45);
    knopf(this, r - 100, o + 38, 176, 54, 'Fertig', () => this.zurueck(), STIL.huegel, 22).setDepth(45);
    knopf(this, r - 290, o + 38, 176, 54, Stand.ort === 'koppel' ? 'In den Stall' : 'Auf die Koppel', () => { Stand.ort = Stand.ort === 'koppel' ? 'stall' : 'koppel'; sichern(); this.scene.restart(); }, STIL.weiss, 20).setDepth(45);
    if (Stand.pferde.length > 1) knopf(this, r - 480, o + 38, 176, 54, 'Anderes Pferd', () => { const i = Stand.pferde.indexOf(this.P.id); Stand.pferd = Stand.pferde[(i + 1) % Stand.pferde.length]; sichern(); KLANG.wiehern(); this.scene.restart(); }, STIL.weiss, 20).setDepth(45);
    this.tasten(['ESC', 'SPACE'], () => this.zurueck());
    this.malen();
    if (PFLEGE.some(p => this.wert[p.id] < GEPFLEGT)) this.sage('Zieh die Sachen auf die Ringe');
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

  anzeige() {                                      // drei Balken links, mit Marken: ab der ersten gilt der Bonus, jede weitere bringt ein Rennen mehr
    const { l, o } = BILD;
    this.balken = this.add.graphics().setDepth(20); this.balken.roh = true;
    this.balkenTexte = PFLEGE.map((p, i) => [schrift(this, l + 30, o + 96 + i * 62, p.name, 19, STIL.tinte).setOrigin(0, .5).setDepth(21), schrift(this, l + 30, o + 135 + i * 62, p.bonus, 15, STIL.tinte).setOrigin(0, .5).setDepth(21), schrift(this, l + 242, o + 97 + i * 62, '', 15, 0x2f6b34).setOrigin(1, .5).setDepth(21)]);
    this.hatte = Object.fromEntries(PFLEGE.map(p => [p.id, this.wert[p.id] >= GEPFLEGT]));
    this.dauer = Object.fromEntries(PFLEGE.map(p => [p.id, reicht(p.id, this.wert[p.id])]));
  }
  zeigeBalken() {
    const { l, o } = BILD, g = this.balken.clear();
    g.fillStyle(STIL.sandHell); g.fillRect(l + 20, o + 78, 232, 196); g.lineStyle(4, STIL.tinte); g.strokeRect(l + 20, o + 78, 232, 196);
    PFLEGE.forEach((p, i) => {
      const y = o + 110 + i * 62, w = this.wert[p.id], gut = w >= GEPFLEGT;
      g.fillStyle(0xb98f52); g.fillRect(l + 36, y, 200, 12); g.fillStyle(gut ? 0x4c8a47 : 0xe8792b); g.fillRect(l + 36, y, 200 * w, 12);
      g.fillStyle(STIL.tinte); g.fillRect(l + 36 + 200 * GEPFLEGT - 1.5, y - 4, 3, 20);
      const n = reicht(p.id, w), voll = reicht(p.id, 1), text = n ? `noch ${n} Rennen` : '';
      for (let k = 1; k < voll; k++) g.fillRect(l + 35 + 200 * (GEPFLEGT + k * verbrauch(p.id)), y, 1.5, 12);
      if (this.balkenTexte[i][2].text !== text) this.balkenTexte[i][2].setText(text);
      this.balkenTexte[i][1].setAlpha(gut ? 1 : .5);
      if (gut && !this.hatte[p.id]) {
        if (PFLEGE.every(q => this.wert[q.id] >= GEPFLEGT)) { erfolg('wellness'); this.freude = true; } this.hatte[p.id] = true; KLANG.perfekt(); this.sage(`${p.name}! Bonus fürs Rennen`); }
      if (n > this.dauer[p.id] && n === voll) this.sage(`${p.name}! Hält ${n} Rennen`);
      this.dauer[p.id] = n;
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
    this.geist = this.add.graphics().setDepth(34).setAlpha(0); this.geist.roh = true;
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
      this.alt = this.zeiger = q;
    });
    this.input.on('pointermove', p => {
      if (!p.isDown) return;
      const q = orte(p), a = this.alt || q, d = Math.hypot(q.x - a.x, q.y - a.y);
      this.alt = this.zeiger = q;
      if (!this.hand) return this.streicheln(q, d);
      if (p.id !== this.finger) return;
      this.hand.o.setPosition(q.x, q.y); this.benutze(q, d);
    });
    const los = () => { const w = this.hand; if (!w) return; this.hand = null; this.beruehrt = this.t - 1.2; this.tweens.add({ targets: w.o, x: w.x0, y: w.y0, scale: 1, duration: 260, ease: 'Quad.Out' }); sichern(); };
    this.input.on('pointerup', los); this.input.on('pointerupoutside', los);
  }
  mass() { return this.mitte.m * (1 - .16 * this.pf.tief); }
  bodenY() { return this.mitte.y - 34 * this.pf.tief; }
  amPferd(q) { const m = this.mass(); return { x: (q.x - this.pf.x) / m * this.pf.dir, y: (q.y - this.bodenY()) / m }; }
  vomPferd(p) { const m = this.mass(); return { x: this.pf.x + p.x * m * this.pf.dir, y: this.bodenY() + p.y * m }; }
  amKopf(p) { const k = this.pferdBild.kopf; return Math.hypot(p.x - k.x, p.y - k.y) < 34; }
  trifft(p) { const [hx, hy] = this.pferdBild.haut(36, -80); return (Math.abs(p.x + 4) < 58 && p.y > -84 && p.y < -24) || this.amKopf(p) || Math.hypot(p.x - hx, p.y - hy) < 17; }

  streicheln(q, d = 40) {
    if (!this.trifft(this.amPferd(q))) return;
    this.beruehrt = this.t; this.amBauch = !this.amKopf(this.amPferd(q));
    this.strich += d;
    if (this.strich < 120 && d !== 40) return;
    this.strich = 0; zaehle('kuscheln'); this.herzen.explode(2, q.x, q.y - 10); this.froheZeit = 1.6;
    if (this.t - this.letzt > 3) { this.letzt = this.t; KLANG.wiehern(); }
  }
  benutze(q, d) {
    const p = this.amPferd(q), w = this.wert;
    if (this.hand.id === 'satt') {
      const M = this.pferdBild.maul; if (Math.hypot(p.x - M.x, p.y - M.y) > 34 || this.t - this.letzt < .6) return;
      this.letzt = this.t; Stand.gelernt.satt = true;
      if (w.satt >= 1) { zaehle('voll'); if (!this.sattGesagt) { this.sattGesagt = true; this.sage('Pappsatt!'); } return; }
      w.satt = Math.min(1, w.satt + .1); this.kauZeit = 2.4; this.froheZeit = 2.2;
      this.hand.bissen = (this.hand.bissen || 0) + 1; this.hand.o.setScale(1.25 - this.hand.bissen * .28);
      ton({ form: 'rauschen', dauer: .07, laut: .12 });
      this.kruemel.explode(5, q.x, q.y);
      if (this.hand.bissen >= 3) { const h = this.hand; this.hand = null; h.bissen = 0; h.o.setPosition(h.x0, h.y0 + 60).setScale(.2); this.tweens.add({ targets: h.o, y: h.y0, scale: 1, duration: 260, ease: 'Back.Out' }); this.herzen.explode(3, q.x - 30, q.y - 40); this.kauZeit = 3.4; this.froheZeit = 3.4; this.tun = { art: 'guck', t: 0, dauer: 3.2, froh: true }; sichern(); }
      return;
    }
    if (this.hand.id === 'sauber') {
      if (!this.trifft(p)) return;
      this.froheZeit = Math.max(this.froheZeit, .25);
      let was = false;
      for (const f of this.flecken) if (f.a > 0 && Math.hypot(...(([x, y]) => [x - p.x, y - p.y])(this.pferdBild.haut(f.x, f.y))) < 24) { f.a = Math.max(0, f.a - d / (Stand.helfer.buerste ? 90 : 180)); was = true; }
      if (d > 2 && this.t - this.letzt > .13) { this.letzt = this.t; ton({ form: 'rauschen', dauer: .09, laut: .035 }); if (was) this.staub.explode(3, q.x, q.y + 10); }
      if (was) Stand.gelernt.sauber = true;
      if (was) w.sauber = 1 - this.flecken.reduce((s, f) => s + f.a, 0) / this.flecken.length;
    }
    if (this.hand.id === 'hufe') this.steine.forEach((s, i) => {
      // zählt am gehobenen Huf und an der Stelle, wo er eben noch stand
      const H = this.pferdBild.hufe[i]; if (s.a <= 0 || (i !== this.huf && this.huf !== undefined) || Math.min(Math.hypot(H.x - p.x, H.y - p.y), Math.hypot(s.x - p.x, s.y - p.y)) > 24) return;
      s.a -= d / 110;
      if (s.a <= 0) { s.a = 0; Stand.gelernt.hufe = true; w.hufe = 1 - this.steine.filter(k => k.a > 0).length / 4; this.staub.explode(8, q.x, q.y); ton({ von: 900, bis: 500, dauer: .06, form: 'square', laut: .06 }); }
    });
  }

  // ----- Was das Pferd von selbst tut -----
  naechstes() {
    const P = this.pf;
    if (this.freude) { this.freude = false; KLANG.wiehern(); return this.koppel ? { art: 'rennen', t: 0, dauer: 9, ziele: [BILD.r - 210, BILD.l + 450, this.mitte.x] } : { art: 'steigen', t: 0, dauer: 1.3 }; }
    if (this.tun.art === 'rennen') return { art: 'steigen', t: 0, dauer: 1.3 };
    if (this.tun.art === 'steigen') return { art: 'guck', t: 0, dauer: 3.2, froh: true };
    const wahl = this.koppel ? ['gehen', 'gehen', 'gehen', 'grasen', 'grasen', 'guck', 'guck', 'schnauben', 'scharren', 'schuetteln', 'wiehern'] : ['guck', 'guck', 'schnauben', 'scharren', 'schuetteln', 'doesen', 'grasen', 'wiehern'];
    let art; do art = Phaser.Utils.Array.GetRandom(wahl); while (art === this.letztesTun);
    this.letztesTun = art;
    if (art === 'gehen') {                         // weit genug weg, damit sich der Weg lohnt
      const l = BILD.l + 450, r = BILD.r - 210; let x; do x = Phaser.Math.Between(l, r); while (Math.abs(x - P.x) < Math.min(160, (r - l) * .35));
      return { art, t: 0, dauer: 14, x, tief: Math.random() };
    }
    if (art === 'wiehern' || art === 'schnauben') setTimeout(() => this.scene.isActive() && KLANG[art](), art === 'schnauben' ? 260 : 80);
    return { art, t: 0, dauer: { grasen: 4 + Math.random() * 3, guck: 2.4 + Math.random() * 1.6, schnauben: 1.4, scharren: 2.4, schuetteln: 1.1, wiehern: 1.3, doesen: 6 }[art], froh: Math.random() < .5 };
  }
  // Schritt oder Galopp auf (x, tief) zu, true = angekommen
  laufe(x, tief, tempo, dt) {
    const P = this.pf, d = x - P.x;
    if (Math.abs(d) < 8) { P.tempo = 0; return true; }
    if (Math.sign(d) !== P.dir) { if (P.tempo < 30) P.dir = Math.sign(d); P.tempo = Math.max(0, P.tempo - 700 * dt); }
    else if (Math.abs(P.dreh - P.dir) < .5) P.tempo = Math.min(tempo, P.tempo + tempo * 2.5 * dt, 40 + Math.abs(d) * 2.4);
    P.x += (P.tempo * P.dir) * dt; P.tief += Phaser.Math.Clamp(tief - P.tief, -.35 * dt, .35 * dt);
    return false;
  }
  verhalten(dt) {
    const P = this.pf, T = this.tun, g = this.pferdBild, t = this.t, H = { ...ruhe(t), hebt: 0, scharren: 0, schuettel: 0, blick: 0, neig: 0, froh: 0, maul: 0, kiefer: 0, nuester: 0, steigen: 0, schritt: 0 };
    let k = 7; P.lauf = 0;
    this.kauZeit = Math.max(0, this.kauZeit - dt); this.froheZeit = Math.max(0, this.froheZeit - dt);
    const hand = this.hand && this.hand.id, sanft = t - this.beruehrt < 2;
    const unterbrechbar = T.art !== 'rennen' && T.art !== 'steigen';
    if ((hand || sanft) && unterbrechbar) {        // jemand kümmert sich: stehen bleiben
      P.tempo = 0; this.tun = { art: 'guck', t: 0, dauer: hand ? .1 : 1.8, froh: true };
      const p = hand && this.zeiger ? this.amPferd(this.zeiger) : null; H.ruhebein = 0; H.ohr = .8;
      if (hand === 'satt' && p) {                  // Kopf folgt der Möhre
        if (p.x < -20) { this.hinten = (this.hinten || 0) + dt; if (this.hinten > .7) { this.hinten = 0; P.dir = -P.dir; } } else this.hinten = 0;
        const a = Math.atan2(p.y + 66, Math.max(12, p.x - 30)), M = g.maul, nahe = Math.hypot(p.x - M.x, p.y - M.y);
        H.kopf = Phaser.Math.Clamp(a + .3, -.4, 1.7); H.nase = H.kopf * -.4; H.nuester = 1;
        H.maul = nahe < 50 ? .95 : nahe < 85 ? .35 : 0; H.schlag += .3 * Math.sin(t * 5); k = 6;
      } else if (hand === 'sauber') { if (p && this.trifft(p)) { H.kopf = .32 + .05 * Math.sin(t * 2.4); H.nase = .12; H.ohr = -.25; } else H.blick = 1; }
      else if (hand === 'hufe' && p) {             // gibt den Huf, dem der Kratzer am nächsten ist
        let nah = 46; H.kopf = .35; H.nase = .1;
        const alt = this.huf; this.huf = undefined;
        this.steine.forEach((s, i) => { const d = Math.hypot(s.x - p.x, s.y - 6 - p.y) - (i === alt ? 7 : 0); if (s.a > 0 && d < nah) { nah = d; this.huf = i; } });
        if (this.huf !== undefined) { H.hufNr = this.huf; H.hebt = 1; }
      } else if (!hand && sanft) { if (this.amBauch) H.blick = 1; H.kopf = this.amBauch ? 0 : .12; H.nase = this.amBauch ? 0 : -.18 + .08 * Math.sin(t * 4); }
    } else {
      T.t += dt; const q = T.t / T.dauer; let fertig = q >= 1;
      if (T.art === 'gehen') { fertig = this.laufe(T.x, T.tief, 74, dt) || fertig; H.schritt = Math.min(1, P.tempo / 55); H.kopf = .22 + .05 * Math.sin(P.gang * 2); H.ruhebein = 0; }
      if (T.art === 'rennen') { fertig = !T.ziele.length || (this.laufe(T.ziele[0], .15, 430, dt) && (T.ziele.shift(), !T.ziele.length)) || fertig; P.lauf = Phaser.Math.Clamp(P.tempo / 200, 0, 1); Object.assign(H, rittHaltung(P.gang, null, .15, t)); H.ruhebein = 0; H.schlag = .5; k = 14; }
      if (T.art === 'grasen') { H.kopf = 1.78 + .06 * Math.sin(t * 1.3); H.nase = -.72 + .1 * Math.sin(t * 2.6); H.maul = .3 + .3 * Math.sin(t * 9); H.kiefer = Math.sin(t * 9 + 1); H.ohr = 0; k = 3.2; if (q > .2 && Math.floor(T.t / 1.1) !== Math.floor((T.t - dt) / 1.1)) ton({ form: 'rauschen', dauer: .06, laut: .03 }); }
      if (T.art === 'guck') { H.blick = 1; H.ohr = .9; H.froh = T.froh && T.t > .9 ? 1 : 0; H.neig = .16 * Math.sin(T.t * 1.9) * weich(T.t - .6); }
      if (T.art === 'schnauben') { H.kopf = .12 - .14 * Math.sin(q * 6.3); H.nase = .1 * Math.sin(q * 6.3); H.nuester = 1; if (T.t > .25 && T.t < .75) H.maul = .22 + .2 * Math.sin(t * 60); k = 16; if (T.t > .28 && !T.pust) { T.pust = true; const M = this.vomPferd(g.maul); this.atem.explode(9, M.x + 8 * P.dir, M.y); } }
      if (T.art === 'scharren') { H.scharren = 1; H.kopf = .75; H.nase = -.2; H.ruhebein = 0; if (Math.floor(t * 1.7 - .55) !== Math.floor((t - dt) * 1.7 - .55)) { const M = this.vomPferd(g.hufe[2]); this.staub.explode(4, M.x, M.y); KLANG.huf(0); } }
      if (T.art === 'schuetteln') { H.schuettel = 1; H.kopf = .3; H.lid = 1; k = 14; }
      if (T.art === 'wiehern') { H.kopf = -.28; H.nase = -.35; H.maul = .5 + .35 * Math.sin(t * 24); H.nuester = 1; k = 13; }
      if (T.art === 'doesen') { H.kopf = .62 + .03 * Math.sin(t); H.nase = .12; H.lid = 1; H.ohr = -.35; H.ruhebein = 1; k = 1.6; }
      if (T.art === 'steigen') { H.steigen = Math.sin(Math.min(1, q) * Math.PI) ** .7; H.maul = .7; H.froh = 1; k = 30; }
      if (fertig) this.tun = this.naechstes();
    }
    if (this.kauZeit > 0 && H.maul < .9) {         // Kauen: Kiefer auf, zu und seitlich
      H.maul = .28 + .26 * Math.sin(t * 13); H.kiefer = Math.sin(t * 6.5);
      if (Math.floor(t * 2.1) !== Math.floor((t - dt) * 2.1)) KLANG.kauen();
    }
    if (this.froheZeit > 0) { H.froh = 1; H.schlag += .35 * Math.sin(t * 6); }
    // weich in die neue Haltung, Blinzeln und Maul schnell, der Rest gemächlich
    const { lid, maul, kiefer } = H; naehern(P.h, H, 1 - Math.exp(-dt * k)); const flink = 1 - Math.exp(-dt * 26);
    P.lid = lid; P.h.lid = lid; P.h.maul = P.maul = mix(P.maul || 0, maul, flink); P.h.kiefer = P.kiefer = mix(P.kiefer || 0, kiefer, flink);
    P.h.gang = P.gang; P.gang += P.tempo * dt / (P.lauf > .3 ? 34 : 6.9) / this.mass();
    // Umdrehen: schmal werden, dabei nach vorn schauen
    P.dreh += Phaser.Math.Clamp(P.dir - P.dreh, -dt * 5, dt * 5);
    if (Math.abs(P.dreh) < .85) P.h.blick = Math.max(P.h.blick, .8);
  }

  malen(dt = 0) {
    const P = this.pf, b = this.pferdBild, g = this.dreck.clear();
    this.verhalten(dt);
    malePferd(b, this.P, null, P.lauf ? P.gang : 0, null, false, { ...meinSchmuck(), haltung: { ...P.h, lauf: P.lauf } });
    const m = this.mass(), y = this.bodenY(), breit = Math.sign(P.dreh || 1) * Math.max(.3, Math.abs(P.dreh)), st = P.h.steigen || 0, w = -.6 * st * P.dir;
    for (const o of [b, g]) o.setScale(m * breit, m).setRotation(w).setPosition(P.x + (-34 + 34 * Math.cos(w)) * m * P.dir * st, y - 34 * Math.sin(Math.abs(w)) * m * st);
    this.schatten.setPosition(P.x, y + 4).setScale(m / this.mitte.m * Math.max(.45, Math.abs(P.dreh)), 1);
    if (P.lauf > .5 && Math.random() < dt * 14) this.staub.explode(2, P.x - 30 * m * P.dir, y);
    for (const f of this.flecken) if (f.a > .02) { const [x, Y] = b.haut(f.x, f.y); g.fillStyle(0x6e5232, .82 * f.a); g.fillEllipse(x, Y, 13, 8); g.fillCircle(x - 5, Y + 4, 2.6); g.fillCircle(x + 6, Y - 3, 2.2); }
    this.steine.forEach((s, i) => { if (s.a > 0) { const { x, y } = b.hufe[i]; g.fillStyle(0x5a4632); g.fillEllipse(x, y, 11, 6); g.fillStyle(0x9a8f80); g.fillCircle(x - 2, y - 1, 2.2); g.fillCircle(x + 2.5, y, 1.8); } });
    this.zeigeZiele(); this.zeigeBalken();
  }
  // Wohin mit dem Werkzeug? Ringe leuchten am Pferd, und beim ersten Mal macht ein blasses Werkzeug die Bewegung vor.
  stellen(id) {
    const b = this.pferdBild;
    if (id === 'satt') return this.wert.satt < 1 ? [{ ...b.maul, r: 17 }] : [];
    if (id === 'hufe') return this.steine.map((s, i) => ({ ...b.hufe[i], r: 11, a: s.a })).filter(s => s.a > 0);
    return this.flecken.filter(f => f.a > .02).map(f => { const [x, y] = b.haut(f.x, f.y); return { x, y, r: 10 }; });
  }
  zeigeZiele() {
    const g = this.ziele.clear(), m = this.mass(), puls = .5 + .5 * Math.sin(this.t * 6);
    const faellig = this.geraete.find(w => !Stand.gelernt[w.id] && this.wert[w.id] < GEPFLEGT), id = this.hand ? this.hand.id : faellig?.id;
    if (id) for (const s of this.stellen(id)) {
      const { x, y } = this.vomPferd(s), r = s.r * m * (1 + .16 * puls);
      g.fillStyle(STIL.linie, .18 + .14 * puls); g.fillCircle(x, y, r); g.lineStyle(7, STIL.tinte, .35); g.strokeCircle(x, y, r); g.lineStyle(4, STIL.linie, 1); g.strokeCircle(x, y, r);
    }
    const ziel = !this.hand && faellig && this.stellen(faellig.id)[0], q = this.t % 2.4 / 1.5;
    if (!ziel || q > 1.35) { this.geist.setAlpha(0); return; }
    if (this.geistId !== faellig.id) { this.geistId = faellig.id; faellig.malen(this.geist.clear()); }
    const z = this.vomPferd(ziel), e = weich(q); this.geist.setPosition(mix(faellig.x0, z.x, e), mix(faellig.y0, z.y, e)).setScale(1.2).setAlpha(.75 * Math.min(1, q * 5, (1.35 - q) * 5));
  }
  update(_, ms) { const dt = Math.min(ms, 50) / 1000; stilTakt(this, dt); this.t += dt; this.malen(dt); }
}
