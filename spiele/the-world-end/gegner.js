// Verhalten der Zombies: wer wann kommt, wie jede Sorte läuft und angreift, dazu Endgegner, Fundstücke und Zug.
// Wird unten in die Szene Spiel gemischt. Alle Zeiten laufen über this.uhr, damit Pause wirklich Pause ist.
const ARTEN = {              // ab = ab so vielen besiegten Zombies (Mission), welle = ab dieser Welle (Endlos)
  wanker: { leben: 4, tempo: 70, breit: 1, hoch: 80, ab: 0, welle: 1, anteil: 5 },
  huepfer: { leben: 2, tempo: 150, breit: .9, hoch: 64, ab: 10, welle: 1, anteil: 3 },
  werfer: { leben: 4, tempo: 85, breit: .9, hoch: 84, ab: 30, welle: 3, anteil: 2, hoechstens: 2 },
  brocken: { leben: 14, tempo: 45, breit: 1.9, hoch: 84, ab: 40, welle: 2, anteil: 2, hoechstens: 3 },
  gully: { leben: 4, tempo: 95, breit: 1.1, hoch: 80, ab: 60, welle: 4, anteil: 3, hoechstens: 3 },
  boss: { leben: 150, tempo: 80, breit: 4.4, hoch: 236, ab: 1e9, welle: 1e9, anteil: 0 }
};
const WELLEN = [             // Mission: zusammen 100
  { zahl: 10, neu: 'Schlurfer. Zum Warmwerden.' },
  { zahl: 15, neu: 'Neu: Sackhüpfer. Klein, schnell, albern.' },
  { zahl: 15, neu: 'Neu: Schuhwerfer. Schieß die Schuhe ab!', kiste: 1 },
  { zahl: 20, neu: 'Neu: Brocken. Rutscht er los, spring!' },
  { zahl: 20, neu: 'Neu: Gullytaucher. Achte auf den Boden hinter dir!', kiste: 2 },
  { zahl: 20, neu: 'Alle zusammen. Danach kommt einer, der ist 3 m groß.' }
];
const BOSS = { leben: 110, ruhe: 850, ausholen: 800, ducken: 650, flug: 1050, welle: 330, reichweite: 640 };
const FUND = { chance: .07, spaetestens: 16, bleibt: 9000, schnellfeuer: 5000 };

const Gegner = {
  // ---------- Wellen ----------
  naechsteWelle() {
    this.welle++;
    const i = this.welle - 1, plan = this.endlos ? { zahl: 8 + this.welle * 3, kiste: { 2: 1, 4: 2 }[this.welle], neu: this.welle % 5 ? ['Das hört jetzt nicht mehr auf.', 'Es werden mehr.', 'Und noch mehr.', 'Ganz schön voll hier.'][(this.welle - 1) % 4] : 'Danach kommt der Dreimeterzombie.' } : WELLEN[i];
    this.nochKommen = plan.zahl; this.wellenZiel = this.zahl + plan.zahl;
    this.naechster = this.uhr + (i ? WERTE.atempause : 900);
    this.ansage(`Welle ${this.welle}`, plan.neu);
    if (plan.kiste) this.kisteFaellt(plan.kiste);
    if (i > 1) this.herzFaellt();
    this.zaehlerZeigen();
  },
  welleGeschafft() {
    if (this.zahl < this.wellenZiel || this.vorbei || this.boss) return;
    const letzte = this.endlos ? this.welle % 5 === 0 : this.welle === WELLEN.length;
    letzte ? this.bossKommt() : this.naechsteWelle();
  },
  haerte() { return this.endlos ? Math.min(1.35, .05 + this.welle * .1) : Math.min(1, this.zahl / 75); },

  zombieKommt(t) {
    const f = this.haerte(), misch = ([a, b]) => Math.max(260, a + (b - a) * f), alle = this.zombies.getChildren();
    this.naechster = t + misch(WERTE.abstand) * Phaser.Math.FloatBetween(.75, 1.25);
    if (this.nochKommen <= 0 || alle.length >= WERTE.gleichzeitig[0] + (WERTE.gleichzeitig[1] - WERTE.gleichzeitig[0]) * f) return;
    const topf = Object.entries(ARTEN).filter(([n, a]) => (this.endlos ? this.welle >= a.welle : this.zahl >= a.ab) && alle.filter(z => z.getData('name') === n).length < (a.hoechstens ?? 99)).flatMap(([n, a]) => Array(a.anteil).fill(n));
    let name = Phaser.Utils.Array.GetRandom(topf);
    // Jede neue Sorte soll man auch wirklich gleich sehen
    const neu = Object.keys(ARTEN).find(n => topf.includes(n) && !this.gesehen.has(n)); if (neu) name = neu;
    this.gesehen.add(name); this.nochKommen--;
    if (name === 'gully') return this.gullyKommt();
    const seite = t < WERTE.ersteVonRechts || Math.random() < .5 ? 1 : -1, k = this.cameras.main.scrollX;
    this.zombie(name, seite < 0 ? Math.max(-60, k - 60) : Math.min(W + 60, k + 1020));
    if (Math.random() < .35) ton({ von: 95, bis: 70, dauer: .5, form: 'sawtooth', laut: .03 });
  },
  zombie(name, x, y = B - 53) {
    const a = ARTEN[name], boss = name === 'boss', z = this.zombies.create(x, boss ? B - 191 : y, name + 0).setScale(1 / Q).setDepth(boss ? 7.5 : 8);
    z.setData({ a, name, leben: a.leben, v: a.tempo * Phaser.Math.FloatBetween(.88, 1.12) * (1 + WERTE.schneller * this.haerte()), takt: Math.random() * 6, schritt: Math.random() * 4, stossBis: 0, tun: 'geht', bis: this.uhr + Phaser.Math.Between(700, 2200), r: 1 });
    this.rumpf(z, 26 * a.breit, a.hoch);
    if (!boss) while (this.bloecke.some(o => Phaser.Geom.Intersects.RectangleToRectangle(o.getBounds(), new Phaser.Geom.Rectangle(z.x - 26, z.y - 34, 52, 86)))) z.y -= 20;   // taucht nie in einem Hindernis auf
    z.body.reset(z.x, z.y);
    if (Stand.zhut) z.setData('hut', this.add.image(z.x, z.y, 'party').setScale(boss ? .5 : 1 / 6).setOrigin(.5, 38 / 60).setDepth(8));
    return z;
  },
  rumpf(z, b, h) { const f = z.getData('name') === 'boss' ? [290, 390] : [65, 114]; z.body.setSize(b * Q, h * Q, false).setOffset((f[0] - b / 2) * Q, (f[1] - h) * Q); },
  oberkante(x, halb = 26) { return Math.min(B, ...this.bloecke.filter(o => Math.abs(o.x - x) < o.width / 2 + halb).map(o => o.y - o.height / 2)); },

  // ---------- Laufen und Angreifen ----------
  // Grundregel für alle: geh zum Menschen. Ist etwas im Weg, klettere langsam drüber.
  zombiesLenken(t, dt) {
    for (const z of this.zombies.getChildren().slice()) {
      const b = z.body, d = z.data.values, dx = this.mensch.x - z.x, r = Math.sign(dx) || 1, unten = b.blocked.down;
      if (d.name === 'boss') { this.bossLenken(z, d, t, dt, dx, r); continue; }
      if (d.tun === 'taucht') { this.auftauchen(z, d, t); continue; }
      if (t < d.stossBis && d.tun !== 'rutscht') continue;
      let v = r * d.v, blick = r;
      if (d.name === 'werfer') [v, blick] = this.werferLenken(z, d, t, dx, r);
      if (d.name === 'brocken') [v, blick] = this.brockenLenken(z, d, t, dx, r);
      z.setFlipX(blick < 0);
      b.setVelocityX(Math.abs(dx) < 6 && d.tun === 'geht' ? 0 : v);
      if (v && (v < 0 ? b.blocked.left : b.blocked.right)) b.setVelocityY(-110);
      else if (unten && d.name === 'huepfer') b.setVelocityY(-245);
      if (unten) d.schritt += Math.abs(v) * dt / 1000 / 13;
      const n = Math.floor(d.schritt) % 4;
      z.setAngle(d.name === 'huepfer' ? Math.sin(t / 90 + d.takt) * 7 : d.tun === 'zittert' ? Math.sin(t / 18) * 3 : d.name === 'wanker' ? Math.sin(d.schritt * 1.57) * 3 : 0);
      if (d.name === 'huepfer') z.setTexture('huepfer' + (unten ? 1 : b.velocity.y < 40 ? 2 : 0));
      else if (d.tun === 'rutscht' || d.tun === 'liegt') z.setTexture('brocken4');
      else if (d.tun === 'holtaus') z.setTexture('werfer4');
      else if (d.tun === 'wirft') z.setTexture('werfer5');
      else z.setTexture(d.name + (d.name === 'gully' && !(d.deckel > 0) ? n + 4 : n));
    }
  },
  sichtbar(x, rand = 30) { const k = this.cameras.main.scrollX; return x > k + rand && x < k + 960 - rand; },

  werferLenken(z, d, t, dx, r) {       // hält Abstand, holt sichtbar aus, wirft im Bogen dorthin, wo der Mensch gerade steht
    const weit = Math.abs(dx);
    if (d.tun === 'holtaus') {
      if (t > d.bis) { this.schuhWerfen(z, r); d.tun = 'wirft'; d.bis = t + 320; }
      return [0, r];
    }
    if (d.tun === 'wirft') { if (t > d.bis) { d.tun = 'geht'; d.bis = t + Phaser.Math.Between(2600, 4200); } return [0, r]; }
    if (t > d.bis && weit < 560 && weit > 110 && this.sichtbar(z.x) && t > this.wurfFrei) { this.wurfFrei = t + 1300; d.tun = 'holtaus'; d.bis = t + 620; ton({ von: 240, bis: 520, dauer: .3, form: 'sine', laut: .05 }); return [0, r]; }
    if (weit > d.a.breit + 370 || !this.sichtbar(z.x)) return [r * d.v, r];
    if (weit < 210) return [-r * d.v * .8, r];
    return [0, r];
  },
  schuhWerfen(z, r) {
    const T = Phaser.Math.Clamp(Math.abs(this.mensch.x - z.x) / 380, .75, 1.1), g = 900, x = z.x + r * 20, y = z.y - 28, s = this.schuhe.create(x, y, 'schuh').setScale(1 / Q).setDepth(12);
    s.body.setSize(14 * Q, 12 * Q).setGravityY(g - WERTE.schwere);
    s.setVelocity((this.mensch.x - x) / T, (this.mensch.y - 6 - y - g * T * T / 2) / T).setAngularVelocity(r * 540);
    ton({ von: 500, bis: 260, dauer: .16, form: 'sine', laut: .07 });
  },
  schuhWeg(s, abgeschossen) {
    if (!s.active) return;
    if (abgeschossen) { this.krumen.emitParticleAt(s.x, s.y, 6); ton({ von: 700, bis: 1100, dauer: .06, form: 'square', laut: .05 }); if (++this.schuheAb >= 10) erfolg(this, 'schuh'); }
    s.destroy();
  },
  brockenLenken(z, d, t, dx, r) {      // bleibt stehen und zittert, dann Bauchrutscher. Drüberspringen!
    const b = z.body;
    if (d.tun === 'zittert') { if (t > d.bis) { d.tun = 'rutscht'; d.bis = t + 950; d.r = r; this.rumpf(z, 78, 38); ton({ von: 160, bis: 60, dauer: .5, form: 'sawtooth', laut: .08 }); } return [0, d.r = r]; }
    if (d.tun === 'rutscht') {
      if (t > (d.staub ?? 0)) { d.staub = t + 70; this.staub.emitParticleAt(z.x - d.r * 40, z.y + 48, 1); }
      if (t > d.bis || (d.r < 0 ? b.blocked.left : b.blocked.right)) { d.tun = 'liegt'; d.bis = t + 750; }
      return [d.r * 430, d.r];
    }
    if (d.tun === 'liegt') { if (t > d.bis) { d.tun = 'geht'; d.bis = t + Phaser.Math.Between(2600, 4200); z.y -= 2; this.rumpf(z, 26 * d.a.breit, d.a.hoch); } return [0, d.r]; }
    if (t > d.bis && b.blocked.down && Math.abs(dx) > 120 && Math.abs(dx) < 420 && Math.abs(z.y - this.mensch.y) < 60 && this.sichtbar(z.x)) { d.tun = 'zittert'; d.bis = t + 700; ton({ von: 60, bis: 130, dauer: .6, form: 'sawtooth', laut: .09 }); }
    return [r * d.v, r];
  },

  // ---------- Gullytaucher: erst klappert der Deckel, dann steigt er hinter dem Menschen auf ----------
  gullyKommt() {
    const m = this.mensch, frei = x => x > WERTE.rand + 20 && x < W - WERTE.rand - 20 && (this.arena === 'ubahn' ? !this.bloecke.some(o => o.height > 72 && Math.abs(o.x - x) < o.width / 2 + 40) : this.oberkante(x, 40) === B);
    let ort = null; for (let i = 0; i < 40 && ort === null; i++) { const x = m.x + (i < 24 ? -this.richtung : this.richtung) * Phaser.Math.Between(150, 230 + i * 8); if (frei(x)) ort = x; }
    if (ort === null) return this.zombie('wanker', Math.max(-60, this.cameras.main.scrollX - 60));
    const oben = this.oberkante(ort, 10), z = this.zombie('gully', ort, oben - 53);
    z.body.enable = false; z.setVisible(false).setDepth(7); z.getData('hut')?.setVisible(false);
    z.setData({ tun: 'taucht', t0: this.uhr, oben, deckel: 1, luke: gib(this, ort, oben + 3, 'deckel').setDepth(7.2) });
  },
  auftauchen(z, d, t) {
    const p = t - d.t0, l = d.luke;
    if (p < 1050) { l.setY(d.oben + 1 - Math.abs(Math.sin(p / 45)) * (2 + p / 160)).setAngle(Math.sin(p / 37) * 5); if (p > (d.klack ?? 0)) { d.klack = p + 150; ton({ von: 900, bis: 500, dauer: .04, form: 'square', laut: .045 }); this.staub.emitParticleAt(z.x, d.oben, 1); } return; }
    const q = Math.min(1, (p - 1050) / 420); l.setVisible(false); z.setVisible(true); z.getData('hut')?.setVisible(true);
    z.setTexture('gully' + Math.floor(p / 90) % 4).setCrop(0, 0, 130 * Q, (114 - (1 - q) * 96) * Q).setPosition(z.x, d.oben - 53 + (1 - q) * 96).setFlipX(this.mensch.x < z.x);
    if (q >= 1) { z.setCrop(); l.destroy(); d.luke = null; d.tun = 'geht'; z.setDepth(8); z.body.enable = true; z.body.reset(z.x, d.oben - 53); }
  },
  deckelAb(z, r) {
    const d = z.data.values; d.deckel = 0; const l = gib(this, z.x, z.y - 32, 'deckel').setDepth(13);
    ton({ von: 1500, bis: 900, dauer: .25, form: 'triangle', laut: .14 });
    this.tweens.add({ targets: l, x: l.x + r * 150, angle: r * 700, duration: 800, onComplete: () => l.destroy() }); this.tweens.add({ targets: l, y: l.y - 90, duration: 400, yoyo: true, ease: 'Quad.easeOut' });
  },

  // ---------- Endgegner ----------
  bossKommt() {
    const seite = this.mensch.x < W / 2 ? 1 : -1, k = this.cameras.main.scrollX;
    this.ansage('Der Dreimeterzombie', 'Nach jedem Schlag ist er außer Atem. Dann lauf an ihm vorbei!');
    this.herzFaellt();
    const z = this.boss = this.zombie('boss', seite > 0 ? k + 1160 : k - 200), n = this.endlos ? .55 + this.welle * .09 : 1;
    z.setData({ leben: BOSS.leben * n, voll: BOSS.leben * n, rufe: 2, tun: 'geht', bis: this.uhr + 3800, v: ARTEN.boss.tempo });
    this.schatten = gib(this, 0, B + 2, 'schatten').setDepth(6).setVisible(false);
    this.bossBalken.forEach(o => o.setVisible(true)); this.bossStand();
    [0, 700, 1400].forEach(p => this.time.delayedCall(p, () => ton({ von: 60, bis: 30, dauer: .4, form: 'sine', laut: .3 })));
  },
  bossStand() { const d = this.boss?.data?.values; this.bossBalken[2].setScale(d ? Math.max(0, d.leben / d.voll) : 0, 1); },
  bossLenken(z, d, t, dt, dx, r) {
    const b = z.body, weit = Math.abs(dx), aussen = !this.sichtbar(z.x, 60);
    const neu = (tun, dauer) => { d.tun = tun; d.bis = t + dauer; };
    if (d.tun === 'geht') {
      d.schritt += d.v * dt / 1000 / 34; const n = Math.floor(d.schritt) % 4; if (n !== d.letzt && n % 2 === 0) { ton({ von: 70, bis: 35, dauer: .15, form: 'sine', laut: .16 }); if (!RUHIG && !aussen) this.cameras.main.shake(60, .0015); } d.letzt = n;
      z.setTexture('boss' + n).setFlipX(r < 0); b.setVelocityX(weit < 40 ? 0 : r * d.v * (aussen ? 2.4 : 1));
      if (aussen || t < d.bis) return;
      const wut = d.leben < d.voll * .5 ? .8 : 1;
      if (weit < 300 && Math.random() < .65) { neu('holtaus', BOSS.ausholen * wut); d.r = r; ton({ von: 90, bis: 260, dauer: .6, form: 'sawtooth', laut: .08 }); }
      else { neu('duckt', BOSS.ducken * wut); d.zielx = Phaser.Math.Clamp(this.mensch.x + this.mensch.body.velocity.x * .35, WERTE.rand + 40, W - WERTE.rand - 40); this.schatten.setPosition(d.zielx, B + 2).setVisible(true); ton({ von: 200, bis: 90, dauer: .5, form: 'sawtooth', laut: .08 }); }
      return;
    }
    if (d.tun === 'springt') {
      this.schatten.setAlpha(.45 + .4 * Math.abs(Math.sin(t / 70)));
      if (t > d.bis - BOSS.flug + 200 && b.blocked.down) { b.setVelocity(0, 0); b.setGravityY(0); this.schatten.setVisible(false); this.wuchtig(z.x); neu('muede', BOSS.ruhe * 1.3); z.setTexture('boss5'); }
      return;
    }
    b.setVelocityX(0);
    if (d.tun === 'holtaus') { z.setTexture('boss4').setFlipX(d.r < 0); if (t > d.bis) { neu('muede', BOSS.ruhe); z.setTexture('boss5'); this.wuchtig(z.x + d.r * 190); const m = this.mensch; if ((m.x - z.x) * d.r > 0 && weit < 250 && m.y > B - 130) this.gebissen({ x: z.x }); } }
    else if (d.tun === 'duckt') { z.setTexture('boss6').setFlipX(r < 0).setAngle(Math.sin(t / 20) * 1.2); this.schatten.setAlpha(.35 + .3 * Math.abs(Math.sin(t / 90))); if (t > d.bis) { neu('springt', BOSS.flug); z.setAngle(0); const T = BOSS.flug / 1000, g = 2000; b.setGravityY(g - WERTE.schwere); b.setVelocity((d.zielx - z.x) / T, -g * T / 2); ton({ von: 90, bis: 300, dauer: .35, laut: .12 }); } }
    else if (t > d.bis) {
      neu('geht', Phaser.Math.Between(700, 1500));
      if (d.leben < d.voll * (d.rufe === 2 ? .6 : .3) && d.rufe > 0) { d.rufe--; this.herzFaellt(); for (let i = 0; i < 3; i++) this.zombie('huepfer', Phaser.Math.Clamp(this.cameras.main.scrollX + (i % 2 ? -50 - i * 30 : 1010 + i * 30), -60, W + 60)); ton({ von: 300, bis: 90, dauer: .7, form: 'sawtooth', laut: .1 }); }
    }
  },
  wuchtig(x) {               // Schlag oder Landung: Druckwelle in beide Richtungen
    if (!RUHIG) this.cameras.main.shake(260, .012);
    ton({ von: 90, bis: 28, dauer: .5, form: 'sine', laut: .4 }); ton({ dauer: .3, form: 'rauschen', laut: .15 }); this.staub.emitParticleAt(x, B, 12); this.krumen.emitParticleAt(x, B - 6, 10);
    for (const r of [-1, 1]) { const w = this.druck.create(x + r * 30, B - 17, 'druckwelle').setScale(1 / Q).setFlipX(r < 0).setDepth(8.5); w.setData('x0', x); w.body.setSize(26 * Q, 26 * Q); w.setVelocityX(r * BOSS.welle); }
  },
  bossBesiegt(z) {
    const { x, y } = z; this.boss = null; this.schatten.destroy(); this.bossBalken.forEach(o => o.setVisible(false)); this.druck.clear(true, true);
    for (let i = 0; i < 6; i++) this.time.delayedCall(i * 90, () => { this.krumen.emitParticleAt(x + Phaser.Math.Between(-70, 70), y + Phaser.Math.Between(-90, 120), 22); this.staub.emitParticleAt(x + Phaser.Math.Between(-70, 70), B - 20, 5); ton({ von: 160 - i * 15, bis: 40, dauer: .3, laut: .2 }); });
    this.koepfe.boss.emitParticleAt(x, y - 40, 1); if (!RUHIG) this.cameras.main.shake(500, .012);
    z.getData('hut')?.destroy(); z.destroy(); erfolg(this, 'boss');
    if (this.endlos) { this.zahl++; this.zaehlerZeigen(); this.fundstueck(x, B - 120, 'blitzfund'); this.wellenZiel = 0; this.naechsteWelle(); }
    else { if (this.arena === 'ubahn') erfolg(this, 'ubahn'); for (const q of this.zombies.getChildren().slice()) { this.krumen.emitParticleAt(q.x, q.y, 10); q.getData('hut')?.destroy(); q.getData('luke')?.destroy(); q.destroy(); } this.siegBald = this.uhr + 1500; }
  },

  // ---------- Fundstücke ----------
  fundstueck(x, y, art) {
    const f = this.funde.create(Phaser.Math.Clamp(x, WERTE.rand + 30, W - WERTE.rand - 30), y, art).setDepth(8.6).setScale(1 / SCHARF[art]);
    f.setData({ art, bis: this.uhr + FUND.bleibt }); f.body.setSize(32 * SCHARF[art], 30 * SCHARF[art]); f.setVelocityY(-260); return f;
  },
  vielleichtFund(x, y) {
    this.ohneFund++;
    if (this.ohneFund < FUND.spaetestens && Math.random() > FUND.chance) return;
    this.ohneFund = 0; this.fundstueck(x, y, this.leben < WERTE.leben && Math.random() < .4 ? 'herz' : 'blitzfund');
  },
  freierPlatz(r = 1) { for (let i = 0; i < 30; i++) { const x = Phaser.Math.Clamp(this.mensch.x + (i % 2 ? -r : r) * (170 + i * 9), WERTE.rand + 60, W - WERTE.rand - 60); if (this.arena === 'ubahn' || this.oberkante(x, 40) === B) return x; } return this.mensch.x; },
  amSchirm(art, extra) {     // schwebt am Fallschirm herunter
    const f = this.fundstueck(this.freierPlatz(art === 'herz' ? -1 : 1), Flaeche.oben + 60, art); f.setData({ bis: Infinity, ...extra }); f.body.setAllowGravity(false); f.setVelocityY(190);
    f.setData('schirm', gib(this, f.x, f.y - 44, 'schirm').setDepth(8.5)); return f;
  },
  kisteFaellt(i) { if (!this.hat[i]) this.amSchirm('kiste', { waffe: i, bis: Infinity }); },
  herzFaellt() { if (this.leben < WERTE.leben) this.amSchirm('herz', { bis: Infinity }); },
  fundePruefen(t) {
    for (const f of this.funde.getChildren().slice()) {
      const d = f.data.values;
      if (d.schirm) { d.schirm.setPosition(f.x, f.y - 44); if (f.body.blocked.down) { const s = d.schirm; d.schirm = null; f.body.setAllowGravity(true); this.tweens.add({ targets: s, alpha: 0, angle: 25, y: s.y + 26, duration: 450, onComplete: () => s.destroy() }); ton({ von: 130, bis: 70, dauer: .1, laut: .12 }); } }
      if (t > d.bis) { f.destroy(); continue; }
      f.setAlpha(d.bis - t < 2500 && Math.floor(t / 130) % 2 ? .35 : 1);
    }
  },
  aufheben(f) {
    if (!f.active) return;
    const { art, waffe, schirm } = f.data.values; schirm?.destroy(); f.destroy();
    [0, 5, 9].forEach((n, i) => this.time.delayedCall(i * 60, () => ton({ von: 440 * 2 ** (n / 12), dauer: .1, laut: .1 })));
    if (art === 'kiste') { this.hat[waffe] = true; this.wechseln(waffe, true); this.rufen(WAFFEN[waffe].name + '!'); }
    else if (art === 'herz') { if (this.leben < WERTE.leben) { this.herzen[this.leben].clearTint().setTintMode(Phaser.TintModes.MULTIPLY).setAlpha(1); this.leben++; this.rufen('+1 Leben'); } }
    else { this.schnellBis = this.uhr + FUND.schnellfeuer; this.magazine.forEach((g, i) => { g.voll = WAFFEN[i].magazin; g.laedtBis = 0; }); this.rufen('Schnellfeuer!'); }
  },
  rufen(text) { const s = schreibe(this, this.mensch.x, this.mensch.y - 78, text, 26, STIL.gelbText).setDepth(20).setStroke(STIL.saum, 6); this.tweens.add({ targets: s, y: s.y - 46, alpha: { from: 1, to: 0 }, ease: 'Quad.easeIn', duration: 1200, onComplete: () => s.destroy() }); },

  // ---------- U-Bahn: Der Zug räumt das Gleis ----------
  zugPruefen(t, dt) {
    if (this.arena !== 'ubahn') return;
    const z = this.zug;
    if (!z.kommt && t > z.naechster) { z.kommt = t + 2300; z.r = Math.random() < .5 ? 1 : -1; this.warnung.setText(z.r > 0 ? 'Zug von links! Rauf da!' : 'Zug von rechts! Rauf da!').setVisible(true); this.signale.forEach(s => s.setTexture('signalRot')); z.traf = 0; z.weg = false; }
    if (!z.kommt) return;
    if (t < z.kommt) { this.warnung.setAlpha(Math.floor(t / 180) % 2 ? 1 : .35); if (t > (z.hupe ?? 0)) { z.hupe = t + 560; ton({ von: 311, bis: 305, dauer: .3, form: 'sawtooth', laut: .07 }); ton({ von: 392, bis: 386, dauer: .3, form: 'sawtooth', laut: .05 }); } if (!RUHIG && t > z.kommt - 700) this.cameras.main.shake(50, .002); return; }
    if (!z.weg) { z.weg = true; this.warnung.setVisible(false); z.bild.setVisible(true).setFlipX(z.r < 0).setX(z.r > 0 ? -700 : W + 700); }
    z.bild.x += z.r * 1500 * dt / 1000; if (t > (z.rattern ?? 0)) { z.rattern = t + 90; ton({ dauer: .1, form: 'rauschen', laut: .1 }); }
    const im = o => Math.abs(o.x - z.bild.x) < 620, amGleis = o => o.body.bottom > B - 40;
    for (const q of this.zombies.getChildren().slice()) {
      if (!im(q) || q.getData('tun') === 'taucht' || !amGleis(q) || q.getData('zug') === z.kommt) continue;
      q.setData('zug', z.kommt);
      if (q.getData('name') === 'boss') { q.setData({ leben: Math.max(1, q.getData('leben') - 20) }); this.bossStand(); this.rufen('Autsch!'); continue; }
      if (++z.traf === 3) erfolg(this, 'bahn'); this.besiegt(q, true); if (this.vorbei) return;
    }
    if (im(this.mensch) && amGleis(this.mensch) && t > this.schutzBis) { this.gebissen({ x: this.mensch.x - z.r * 10 }); if (!this.vorbei) this.mensch.setVelocityY(-560); }
    for (const s of this.schuhe.getChildren().slice()) if (im(s) && s.y > B - 180) this.schuhWeg(s);
    if (z.r > 0 ? z.bild.x > W + 700 : z.bild.x < -700) { z.kommt = 0; z.bild.setVisible(false); z.naechster = t + Phaser.Math.Between(17000, 26000); this.signale.forEach(s => s.setTexture('signal')); }
  }
};
