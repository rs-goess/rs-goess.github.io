// Tafeln über dem angehaltenen Ritt: Einstellungen, Rennwahl, Pferdeshop, Ergebnis.

class Tafel extends Phaser.Scene {
  passend() {
    kamera(this);
    const neu = () => this.scene.restart();
    this.scale.on(Phaser.Scale.Events.RESIZE, neu);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, neu));
  }
  grund(b, h, titel) {
    this.passend();
    this.add.rectangle(480, 270, BILD.B + 4, BILD.H + 4, STIL.tinte, .55).setInteractive();
    this.add.rectangle(480, 270, b, h, STIL.sandHell).setStrokeStyle(5, STIL.tinte);
    schrift(this, 480, 270 - h / 2 + 44, titel, 42, STIL.gefahr, 'titel');
  }
  bretter(titel) {                                 // Holzwand mit Überschrift, Kontostand und Zurück
    this.passend();
    const { l, r, o, u, B, H } = BILD, g = this.add.graphics();
    g.fillStyle(0x6b4527); g.fillRect(l - 2, o - 2, B + 4, H + 4);
    g.lineStyle(2, 0x573619); for (let x = l; x < r; x += 48) g.lineBetween(x, o, x, u);
    this.add.rectangle(480, 270, B, H, 0, 0).setInteractive();
    schrift(this, 20, o + 38, titel, 40, STIL.weiss, 'titel').setOrigin(0, .5);
    this.add.image(560, o + 38, 'muenze').setScale(.5);
    this.konto = schrift(this, 580, o + 38, zahl(Stand.muenzen), 30).setOrigin(0, .5);
    knopf(this, 847, o + 38, 186, 54, this.scene.get('Spiel').modus === 'ritt' ? 'Weiterreiten' : 'Zurück', () => this.zurueck(), STIL.huegel);
  }
  zurueck() { this.scene.resume('Spiel'); this.scene.stop(); }
  wechseln(wohin) { this.scene.launch(wohin); this.scene.stop(); }
  losreiten() { this.scene.stop(); this.scene.start('Spiel', { los: true }); }
  zumTitel(dann) { this.scene.launch('Spiel', { los: false }); if (dann) { this.scene.launch(dann); this.scene.pause('Spiel'); } this.scene.stop(); }
  tasten(liste, f) { for (const t of liste) this.input.keyboard?.on('keydown-' + t, e => { if (!e.repeat) f(); }); }
}

class Einstellungen extends Tafel {
  constructor() { super('Einstellungen'); }
  create() {
    const imRitt = this.scene.get('Spiel').modus === 'ritt', y = 170;
    this.grund(600, 400, 'Einstellungen');
    knopf(this, 480, y, 520, 54, imRitt ? 'Weiterreiten' : 'Zurück', () => this.zurueck(), STIL.huegel);
    const paar = [[Klang.aus ? 'Ton ist aus' : 'Ton ist an', () => { Klang.aus = !Klang.aus; Stand.ton = !Klang.aus; sichern(); this.scene.restart(); }], ['Spielstand', () => Spielstand.oeffnen()],
      ...(window.Vollbild?.kann ? [[Vollbild.text, () => Vollbild.schalten()]] : []), ...(imRitt ? [['Ritt abbrechen', () => this.zumTitel()]] : [])];
    paar.forEach(([t, tun], i) => { const allein = i === paar.length - 1 && i % 2 === 0; knopf(this, allein ? 480 : 350 + (i % 2) * 260, y + 64 + Math.floor(i / 2) * 64, allein ? 520 : 250, 54, t, tun); });
    let sicher = false;
    const k = knopf(this, 480, y + 192, 520, 54, 'Alles löschen und neu anfangen', () => {
      if (!sicher) { sicher = true; k.list[1].setText('Wirklich alles löschen?'); return; }
      Spielstand.aufheben();
      for (const s of Object.keys(neuerStand())) Stand[s] = neuerStand()[s];
      sichern(); this.zumTitel();
    });
    schrift(this, 480, y + 245, FINGER ? 'Pfeile links: Bahn   Knopf rechts: Sprung' : 'Pfeile: Bahn   Leertaste: Sprung   P: Pause   M: Ton', 17, STIL.tinte);
    this.tasten(['ESC', 'P', 'SPACE'], () => this.zurueck());
  }
}

// ---------- Turnierschleife für Platzierungen ----------
function maleSchleife(g, x, y, platz, m = 1) {
  const f = [0xe0a526, 0xb9c1c6, 0xb9713c, 0x4c8a47][platz - 1] || 0x4c8a47, d = mixFarbe(f, 0x000000, .22);
  eck(g, d, [{ x: x - 11 * m, y: y + 8 * m }, { x: x - 1 * m, y: y + 10 * m }, { x: x - 6 * m, y: y + 44 * m }, { x: x - 11 * m, y: y + 37 * m }, { x: x - 18 * m, y: y + 42 * m }]);
  eck(g, d, [{ x: x + 11 * m, y: y + 8 * m }, { x: x + 1 * m, y: y + 10 * m }, { x: x + 6 * m, y: y + 44 * m }, { x: x + 11 * m, y: y + 37 * m }, { x: x + 18 * m, y: y + 42 * m }]);
  g.fillStyle(f); for (let i = 0; i < 12; i++) g.fillCircle(x + 16 * m * Math.cos(i * .5236), y + 16 * m * Math.sin(i * .5236), 5.5 * m);
  g.fillCircle(x, y, 16 * m); g.fillStyle(STIL.weiss); g.fillCircle(x, y, 13 * m);
}
const HELFERBILD = {
  hufeisen(g) { g.lineStyle(13, 0x7d8790); g.beginPath(); g.arc(0, -4, 27, .55 * Math.PI, .45 * Math.PI, false); g.strokePath(); g.lineStyle(3, 0x5f6870); g.fillStyle(0x3a4248); for (let i = 0; i < 7; i++) { const a = (.68 + i * .273) * Math.PI; g.fillCircle(27 * Math.cos(a), -4 + 27 * Math.sin(a), 2.6); } },
  magnet(g) { g.lineStyle(17, STIL.gefahr); g.beginPath(); g.arc(0, 4, 24, 0, Math.PI, false); g.strokePath(); g.fillStyle(STIL.gefahr); g.fillRect(-32.5, -16, 17, 22); g.fillRect(15.5, -16, 17, 22); g.fillStyle(0xd8dee1); g.fillRect(-32.5, -28, 17, 13); g.fillRect(15.5, -28, 17, 13); },
  doppelt(g) { form(g, 0x9a6a3c, [-30, 28, -34, 6, -16, -14, 16, -14, 34, 6, 30, 28, 0, 34]); form(g, 0xb98a4e, [-14, -16, -20, -32, 0, -27, 20, -32, 14, -16]); glied(g, 0x6b4527, -16, -15, 3, 16, -15, 3); g.fillStyle(0xb8740e); g.fillCircle(0, 9, 13); g.fillStyle(STIL.muenze); g.fillCircle(0, 9, 10.5); g.lineStyle(2.5, 0xfff0b8); g.lineBetween(-4, 5, 4, 13); g.lineBetween(4, 5, -4, 13); },
  buerste(g) { g.fillStyle(0xf1dcb0); for (let i = 0; i < 9; i++) g.fillRect(-34 + i * 8, 4, 4.5, 20); form(g, 0xe0a526, [-40, 6, -38, -8, -20, -17, 20, -17, 38, -8, 40, 6, 0, 8]); glied(g, 0xb9771a, -24, -8, 3, 24, -8, 3); },
  futter(g) { form(g, 0xd9b77e, [-26, 32, -28, -8, -22, -28, 22, -28, 28, -8, 26, 32]); eck(g, 0x4c8a47, [{ x: -26, y: -8 }, { x: 26, y: -8 }, { x: 26, y: 18 }, { x: -26, y: 18 }]); glied(g, 0xe8792b, -8, -2, 5, 13, 11, 1.5); glied(g, 0xa9c44f, -8, -2, 2, -17, -5, 1.5); }
};

// ---------- Rennen und Landschaft wählen ----------
class Menue extends Tafel {
  constructor() { super('Menue'); }
  create() {
    this.bretter('Rennen');
    const { o, u, H } = BILD, frei = (H - 540) / 4;
    const y1 = o + 78 + frei * .5, y2 = y1 + 152 + frei, y3 = y2 + 142 + frei;
    this.karten = [];
    RENNEN.forEach((R, i) => {
      const x = 20 + i * 311, g = this.karte(x, y1, 299, 136, () => { Stand.rennen = R.id; }, () => Stand.rennen === R.id);
      schrift(this, x + 18, y1 + 30, R.name, 30, STIL.gefahr, 'titel').setOrigin(0, .5);
      schrift(this, x + 18, y1 + 72, R.text, 19, STIL.tinte).setOrigin(0, .5);
      schrift(this, x + 18, y1 + 102, R.text2, 19, STIL.tinte).setOrigin(0, .5);
      const p = Stand.plaetze[R.id];
      if (p) { maleSchleife(g, x + 262, y1 + 34, p, 1.1); schrift(this, x + 262, y1 + 34, p, 20, STIL.tinte, 'titel'); }
    });
    [['Sommerwiese', 0], ['Herbstwald', 1], ['Küste', 2], ['Winter', 3], ['Weltreise', 'reise']].forEach(([name, id], i) => {
      const x = 20 + i * 186, b = 175, g = this.karte(x, y2, b, 128, () => { Stand.land = String(id); }, () => String(Stand.land) === String(id));
      const teile = id === 'reise' ? [0, 1, 2, 3] : [id], tb = (b - 10) / teile.length;
      teile.forEach((n, k) => {
        const L = LAENDER[n], a = x + 5 + k * tb;
        g.fillStyle(L.himmel); g.fillRect(a, y2 + 5, tb, 50); g.fillStyle(n === 2 ? 0x3f93bd : L.hinten); g.fillRect(a, y2 + 38, tb, 20); g.fillStyle(L.hinten); g.fillRect(a, y2 + 48, tb, 12);
        g.fillStyle(STIL.sand); g.fillRect(a, y2 + 60, tb, 18); g.fillStyle(L.vorn); g.fillRect(a, y2 + 78, tb, 13);
        (teile.length > 1 ? [.5] : [.18, .5, .8]).forEach((t, q) => this.add.image(a + t * tb, y2 + 58, L.baum[q % L.baum.length]).setOrigin(.5, 1).setScale(.17));
      });
      schrift(this, x + b / 2, y2 + 108, name, 20, STIL.tinte);
    });
    // Helfer einpacken, daneben der Pflegebonus
    this.helferTexte = [];
    HELFER.filter(h => !h.fest).forEach((h, i) => {
      const x = 20 + i * 186, g = this.karte(x, y3, 175, 64, () => { if (Stand.helfer[h.id] > 0) Stand.dabei[h.id] = !Stand.dabei[h.id]; else this.wechseln('Stall'); }, () => !!(Stand.dabei[h.id] && Stand.helfer[h.id] > 0));
      const b = this.add.graphics({ x: x + 32, y: y3 + 32 }).setScale(.62); HELFERBILD[h.id](b);
      this.helferTexte.push([schrift(this, x + 62, y3 + 32, '', 16, STIL.tinte, 'text', { lineSpacing: -2 }).setOrigin(0, .5), h]);
    });
    const boni = PFLEGE.filter(p => gepflegt(p.id)), P = meinPferd();
    this.karte(578, y3, 363, 64, () => this.wechseln('Pflege'), () => false);
    schrift(this, 594, y3 + 21, boni.length ? `${P.name}: ${boni.map(p => p.kurz).join(', ')}` : `${P.name} braucht Pflege`, 19, STIL.tinte).setOrigin(0, .5);
    schrift(this, 594, y3 + 45, boni.length ? `${boni.length === 3 ? 'Alle drei' : boni.length + ' von 3'} Boni, noch für ${reichtAlles()} Rennen` : 'Tippen und pflegen: Bonus fürs Rennen', 16, 0x6b4527).setOrigin(0, .5);
    knopf(this, 480, u - 44, 420, 66, 'Losreiten', () => this.losreiten(), STIL.gefahr, 30);
    this.auffrischen();
    this.tasten(['SPACE', 'ENTER'], () => this.losreiten()); this.tasten(['ESC'], () => this.zurueck());
  }
  karte(x, y, b, h, tun, aktiv) {
    const g = this.add.graphics();
    g.fillStyle(STIL.sandHell); g.fillRect(x, y, b, h);
    const r = this.add.rectangle(x + b / 2, y + h / 2, b, h).setStrokeStyle(4, STIL.tinte).setInteractive({ useHandCursor: true }).setDepth(5);
    r.on('pointerdown', () => { tun(); sichern(); ton({ von: 400, bis: 600 }); if (this.scene.isActive()) this.auffrischen(); });
    this.karten.push({ r, aktiv });
    return g;
  }
  auffrischen() {
    for (const { r, aktiv } of this.karten) r.setStrokeStyle(aktiv() ? 7 : 4, aktiv() ? STIL.muenze : STIL.tinte);
    for (const [t, h] of this.helferTexte) { const n = Stand.helfer[h.id] || 0; t.setText(`${h.name}\n${!n ? 'Im Shop kaufen' : Stand.dabei[h.id] ? 'Kommt mit' : n + ' übrig'}`); }
  }
}

// ---------- Shop ----------
const REGALE = [
  { name: 'Pferde', ware: PFERDE, hat: 'pferde', an: 'pferd', knopf: 'Reitet mit' },
  { name: 'Reiter', ware: REITER, hat: 'reiter', an: 'reiterAn', knopf: 'Reitet mit' },
  { name: 'Decken', ware: DECKEN, hat: 'decken', an: 'decke', knopf: 'Liegt auf' },
  { name: 'Schmuck', ware: SCHMUCK, hat: 'schmuckHat', an: 'schmuck', knopf: 'Trägt es' },
  { name: 'Helfer', ware: HELFER }
];
class Stall extends Tafel {
  constructor() { super('Stall'); }
  create() {
    this.bretter('Pferdeshop');
    this.regal ??= 0;
    const { o, u } = BILD, R = REGALE[this.regal];
    REGALE.forEach((q, i) => knopf(this, 112 + i * 184, o + 98, 174, 48, q.name, () => { this.regal = i; ton({ von: 400, bis: 600 }); this.scene.restart(); }, i === this.regal ? STIL.muenze : STIL.weiss, 22));
    this.bilder = []; this.schilder = [];
    const spalten = R.ware.length > 6 ? 4 : 3, reihen = Math.ceil(R.ware.length / spalten), b = (920 - (spalten - 1) * 12) / spalten, h = (u - o - 134 - reihen * 12) / reihen;
    R.ware.forEach((D, i) => this.fach(20 + i % spalten * (b + 12), o + 134 + Math.floor(i / spalten) * (h + 12), b, h, D, R));
    this.schilderNeu();
    this.tasten(['ESC', 'SPACE'], () => this.zurueck());
  }
  schauPferd(t) {                                  // im Regal schaut jedes Pferd ab und zu zu dir
    const h = ruhe(t), q = t % 8.5; h.blick = weich(q * 5) * weich((3.2 - q) * 5); h.froh = q > 1.3 && q < 2.6 ? 1 : 0; h.neig = h.blick * .12 * Math.sin(q * 2);
    return h;
  }
  fach(x, y, b, h, D, R) {
    const g = this.add.graphics(), rahmen = this.add.rectangle(x + b / 2, y + h / 2, b, h).setStrokeStyle(5, STIL.tinte);
    g.fillStyle(0xe2c795); g.fillRect(x, y, b, h);
    schrift(this, x + b / 2, y + 22, D.name, 23, STIL.tinte, 'titel');
    if (D.kann) schrift(this, x + b / 2, y + 47, D.kann, 16, STIL.tinte);
    const unten = y + h - 58, platz = h - 58 - (D.kann ? 58 : 36);
    if (R.an) {
      const m = Math.min(1.5, platz / (R.an === 'pferd' ? 118 : 134));
      g.fillStyle(0xe0b64a); g.fillRect(x, unten - 5, b, h - (unten - 5 - y));
      const bild = this.add.graphics({ x: x + b / 2 - 10 * m, y: unten }).setScale(m), S = meinSchmuck();
      const malen = { pferd: t => malePferd(bild, D, null, 0, null, true, { haltung: this.schauPferd(t) }), reiterAn: t => malePferd(bild, meinPferd(), D, t, null, true, S), decke: t => malePferd(bild, meinPferd(), null, t, null, true, { ...S, decke: D }), schmuck: t => malePferd(bild, meinPferd(), null, t, null, true, { ...S, schmuck: D }) }[R.an];
      this.bilder.push({ malen, t: Math.random() * 6 });
    } else HELFERBILD[D.id](this.add.graphics({ x: x + b / 2, y: unten - platz / 2 }).setScale(Math.min(1.5, platz / 74)));
    rahmen.setInteractive().on('pointerdown', () => this.nimm(D, R));
    const k = knopf(this, x + b / 2, y + h - 31, b - 20, 46, '', () => this.nimm(D, R));
    this.schilder.push({ k, D, R, rahmen });
  }
  nimm(D, R) {
    const hat = R.an ? Stand[R.hat].includes(D.id) : D.fest && Stand.helfer[D.id];
    if (!hat && D.erfolg) { KLANG.nein(); return; }
    if (!hat) {
      if (Stand.muenzen < D.preis) { KLANG.nein(); this.tweens.add({ targets: this.konto, x: 588, duration: 50, yoyo: true, repeat: 3 }); return; }
      Stand.muenzen -= D.preis; KLANG.kauf();
      if (R.an) { Stand[R.hat] = [...Stand[R.hat], D.id]; if (R.an === 'pferd') KLANG.wiehern(); }
      else { Stand.helfer[D.id] = (Stand.helfer[D.id] || 0) + 1; if (!D.fest) Stand.dabei[D.id] = true; }
    } else ton({ von: 400, bis: 600 });
    if (R.an) Stand[R.an] = D.id;
    if (Stand.pferde.filter(p => p !== 'zebra').length >= 4) erfolg('boxen');
    sichern(); this.schilderNeu();
  }
  schilderNeu() {
    this.konto.setText(zahl(Stand.muenzen));
    for (const { k, D, R, rahmen } of this.schilder) {
      const n = Stand.helfer[D.id] || 0, hat = R.an ? Stand[R.hat].includes(D.id) : D.fest && n, aktiv = R.an ? Stand[R.an] === D.id : hat;
      k.list[1].setText(aktiv ? (R.knopf || 'Gehört dir') : hat ? 'Auswählen' : D.erfolg ? D.erfolg : `${zahl(D.preis)} Münzen${n ? `, ${n} da` : ''}`);
      k.list[0].setFillStyle(aktiv ? 0xa9c98b : hat ? STIL.weiss : !D.erfolg && Stand.muenzen >= D.preis ? STIL.muenze : 0xc9bfa8);
      rahmen.setStrokeStyle(5, aktiv ? STIL.weiss : STIL.tinte);
    }
  }
  update(_, ms) { for (const b of this.bilder) { b.t += ms / 1000 * 1.6; b.malen(b.t); } }
}

// ---------- Zeichenstil wählen ----------
class Stile extends Tafel {
  constructor() { super('Stile'); }
  create() {
    this.bretter('Stil');
    const { o, u } = BILD, h = (u - o - 104) / 2, b = 299;
    STILE.forEach((S, i) => {
      const x = i < 3 ? 20 + i * 311 : 175 + (i - 3) * 311, y = o + 80 + Math.floor(i / 3) * (h + 12), an = Stand.stil === S.id, bh = h - 66;
      const g = this.add.graphics(); g.fillStyle(STIL.sandHell); g.fillRect(x, y, b, h);
      this.vorschau(S, x + 6, y + 6, b - 12, bh);
      schrift(this, x + b / 2, y + bh + 24, S.name, 25, STIL.gefahr, 'titel');
      schrift(this, x + b / 2, y + bh + 49, S.text, 15, STIL.tinte);
      this.add.rectangle(x + b / 2, y + h / 2, b, h).setStrokeStyle(an ? 8 : 4, an ? STIL.muenze : STIL.tinte).setInteractive({ useHandCursor: true }).on('pointerdown', () => { Stand.stil = S.id; sichern(); KLANG.perfekt(); this.zumTitel(); });
    });
    this.tasten(['ESC', 'SPACE'], () => this.zurueck());
  }
  vorschau(S, x, y, b, h) {                        // kleines Bild, wirklich im jeweiligen Stil gemalt
    const vorher = ART; ART = S;
    const mal = (px, py, f, m = 1) => { const g = this.add.graphics({ x: px, y: py }).setScale(m); g.stil = true; f(g); if (S.pixel && this.renderer.type === Phaser.WEBGL) { g.enableFilters(); g.filters.internal.addPixelate(Math.max(0, S.pixel * BILD.f - 2)); } return g; };
    const [oben, unten] = S.himmel(LAENDER[0].himmel), k = h / 150;
    const flaeche = (f, q, p) => { const g = this.add.graphics(); g.fillStyle(f); g.fillRect(x, y + h * q, b, h * p); };
    const himmel = this.add.graphics(); himmel.fillLinearGradient(0, y, 0, y + h * .5, [oben, unten]); himmel.fillRect(x, y, b, h * .5);
    mal(0, 0, g => { g.fillStyle(0xfff6d0); g.fillCircle(x + b * .8, y + h * .24, S.sonne ? 26 * k : 13 * k); });
    flaeche(F(LAENDER[0].hinten), .46, .16); flaeche(F(STIL.sandHell), .6, .3); flaeche(F(LAENDER[0].vorn), .88, .12);
    mal(x + b * .16, y + h * .6, g => { glied(g, 0x6b4527, 0, 0, 4, 0, -30, 3); form(g, STIL.wald, [0, -84, 26, -62, 24, -32, 0, -24, -24, -32, -26, -62]); }, k);
    mal(x + b * .4, y + h * .84, g => { malePferd(g, meinPferd(), meinReiter(), .6, .5, false, meinSchmuck()); }, k * .82).setRotation(-.06).y -= 22 * k;
    mal(x + b * .8, y + h * .8, g => { const p = this.make.graphics({}, false); maleHindernis(g, p, 'stangen', null, [0, 0, 0]); p.destroy(); }, k * .62);
    if (S.id === 'buntstift') { const g = this.add.graphics(); g.lineStyle(1, 0x7fa9c9, .35); for (let q = 0; q < b; q += 16) g.lineBetween(x + q, y, x + q, y + h); for (let q = 0; q < h; q += 16) g.lineBetween(x, y + q, x + b, y + q); }
    ART = vorher;
  }
}

// ---------- Ergebnis ----------
class Ende extends Tafel {
  constructor() { super('Ende'); }
  create({ punkte = 0, best = 0, neu = false, verdient = 0, serie = 0, platz = 0, preis = 0, rennen = '' }) {
    if (platz) {
      this.grund(620, 400, platz === 1 ? 'Gewonnen!' : rennen);
      const g = this.add.graphics(); maleSchleife(g, 480, 206, platz, 2.3);
      schrift(this, 480, 206, platz, 44, STIL.tinte, 'titel');
      schrift(this, 480, 336, `Preisgeld ${zahl(preis)}, unterwegs ${zahl(verdient)} Münzen gesammelt`, 21, STIL.tinte);
    } else {
      this.grund(620, 400, neu && punkte ? 'Neuer Bestwert!' : 'Ausgeritten');
      schrift(this, 480, 194, zahl(punkte), 72, STIL.tinte, 'titel');
      schrift(this, 480, 248, `Punkte, Bestwert ${zahl(best)}`, 22, STIL.tinte);
      schrift(this, 480, 290, `${zahl(verdient)} Münzen gesammelt, längste perfekte Serie ${serie}`, 20, STIL.tinte);
    }
    const boni = PFLEGE.filter(p => gepflegt(p.id)).length;
    if (boni) schrift(this, 480, platz ? 363 : 326, `${boni === 3 ? 'Alle drei Pflegeboni halten' : boni === 2 ? 'Zwei Pflegeboni halten' : 'Ein Pflegebonus hält'} noch ${reichtAlles()} Rennen`, 20, 0x6b4527);
    else if (!platz) schrift(this, 480, 326, `${meinPferd().name} freut sich jetzt auf Pflege`, 20, 0x6b4527);
    knopf(this, 288, 410, 180, 60, 'Nochmal', () => this.losreiten(), STIL.gefahr, 23);
    knopf(this, 480, 410, 180, 60, 'Pferd pflegen', () => this.zumTitel('Pflege'), STIL.huegel, 23);
    knopf(this, 672, 410, 180, 60, 'Rennen', () => this.zumTitel('Menue'), STIL.muenze, 23);
    this.time.delayedCall(350, () => this.tasten(['SPACE'], () => this.losreiten()));
  }
}
