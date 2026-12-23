// Tafeln über dem angehaltenen Ritt: Einstellungen, Rennwahl, Pferdeshop, Ergebnis.

class Tafel extends Phaser.Scene {
  passend() {
    kamera(this); this.W = Math.min(BILD.B - 40, 1130); this.L = 480 - this.W / 2;   // Tafeln nutzen am Handy die ganze Breite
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
    schrift(this, this.L, o + 38, titel, 40, STIL.weiss, 'titel').setOrigin(0, .5);
    this.add.image(560, o + 38, 'muenze').setScale(.5);
    this.konto = schrift(this, 580, o + 38, zahl(Stand.muenzen), 30).setOrigin(0, .5);
    knopf(this, this.L + this.W - 93, o + 38, 186, 54, this.scene.get('Spiel').modus === 'ritt' ? 'Weiterreiten' : 'Zurück', () => this.zurueck(), STIL.huegel);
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
      ...(window.Vollbild?.kann ? [[Vollbild.text, () => Vollbild.schalten()]] : []), ...(imRitt ? [this.scene.get('Spiel').rennen.laeufe ? ['Lauf aufgeben', () => { cupWerten([1, 2, 3, 0]); this.zumTitel(); }] : ['Ritt abbrechen', () => this.zumTitel()]] : [])];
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
    const { o, u, H } = BILD, { L, W } = this, frei = (H - 540) / 5;
    const y1 = o + 76 + frei * .6, y0 = y1 + 112 + 10 + frei, y2 = y0 + 62 + 10 + frei, y3 = y2 + 96 + 10 + frei;
    this.karten = [];
    if (Stand.rennen === 'meister' && !meisterFrei()) Stand.rennen = 'gross';
    const reihe = n => { const b = (W - (n - 1) * 11) / n; return i => [L + i * (b + 11), b]; };
    const viertel = reihe(4), drittel = reihe(3), fuenftel = reihe(5);
    RENNEN.forEach((R, i) => {
      const [x, b] = viertel(i), zu = R.laeufe && !meisterFrei(), cup = R.laeufe && Stand.cup;
      const g = this.karte(x, y1, b, 112, () => { if (zu) return KLANG.nein(); Stand.rennen = R.id; }, () => Stand.rennen === R.id, zu ? 0xb39a72 : undefined);
      passt(schrift(this, x + 14, y1 + 29, R.name, 26, STIL.gefahr, 'titel').setOrigin(0, .5), b - 56);
      passt(schrift(this, x + 14, y1 + 62, cup ? `Lauf ${cup.lauf + 1} von 3 kommt` : R.text, 19, STIL.tinte).setOrigin(0, .5), b - 26);
      passt(schrift(this, x + 14, y1 + 88, zu ? 'Ab Platz 3 im Großen Preis' : cup ? `Du hast ${cup.punkte[0]} Punkte` : R.text2, 19, STIL.tinte).setOrigin(0, .5), b - 26);
      const p = Stand.plaetze[R.id];
      if (p) { maleSchleife(g, x + b - 22, y1 + 13, p, .78); schrift(this, x + b - 22, y1 + 13, p, 17, STIL.tinte, 'titel'); }
    });
    // Drei Aufträge, einer darf je Ritt getauscht werden
    auftraegeNeu();
    Stand.auftraege.forEach((A, i) => {
      const [x, b] = drittel(i), D = auftragVon(A);
      this.karte(x, y0, b, 62, () => { if (!Stand.tausch) return KLANG.nein(); auftragTauschen(i); this.scene.restart(); }, () => false, 0xf3e6c4);
      passt(schrift(this, x + 12, y0 + 20, D.text, 19, STIL.tinte).setOrigin(0, .5), b - 24);
      passt(schrift(this, x + 12, y0 + 44, `Auftrag: ${zahl(D.lohn)} Münzen${Stand.tausch ? ', tippen zum Tauschen' : ''}`, 16, 0x6b4527).setOrigin(0, .5), b - 24);
    });
    [['Sommerwiese', 0], ['Herbstwald', 1], ['Küste', 2], ['Winter', 3], ['Weltreise', 'reise']].forEach(([name, id], i) => {
      const [x, b] = fuenftel(i), g = this.karte(x, y2, b, 96, () => { Stand.land = String(id); }, () => String(Stand.land) === String(id));
      const teile = id === 'reise' ? [0, 1, 2, 3] : [id], tb = (b - 10) / teile.length;
      teile.forEach((n, k) => {
        const La = LAENDER[n], a = x + 5 + k * tb;
        g.fillStyle(La.himmel); g.fillRect(a, y2 + 5, tb, 36); g.fillStyle(n === 2 ? 0x3f93bd : La.hinten); g.fillRect(a, y2 + 26, tb, 16); g.fillStyle(La.hinten); g.fillRect(a, y2 + 34, tb, 10);
        g.fillStyle(STIL.sand); g.fillRect(a, y2 + 44, tb, 14); g.fillStyle(La.vorn); g.fillRect(a, y2 + 58, tb, 9);
        (teile.length > 1 ? [.5] : [.18, .5, .8]).forEach((t, q) => this.add.image(a + t * tb, y2 + 43, La.baum[q % La.baum.length]).setOrigin(.5, 1).setScale(.13));
      });
      schrift(this, x + b / 2, y2 + 81, name, 20, STIL.tinte);
    });
    // Helfer einpacken, daneben der Pflegebonus
    this.helferTexte = [];
    HELFER.filter(h => !h.fest).forEach((h, i) => {
      const [x, b] = fuenftel(i), g = this.karte(x, y3, b, 64, () => { if (Stand.helfer[h.id] > 0) Stand.dabei[h.id] = !Stand.dabei[h.id]; else this.wechseln('Stall'); }, () => !!(Stand.dabei[h.id] && Stand.helfer[h.id] > 0));
      const p = this.add.graphics({ x: x + 32, y: y3 + 32 }).setScale(.62); HELFERBILD[h.id](p);
      this.helferTexte.push([schrift(this, x + 60, y3 + 32, '', 16, STIL.tinte, 'text', { lineSpacing: -2 }).setOrigin(0, .5), h, b - 66]);
    });
    const boni = PFLEGE.filter(p => gepflegt(p.id)), P = meinPferd(), [px, pb] = fuenftel(3), breit = pb * 2 + 11;
    this.karte(px, y3, breit, 64, () => this.wechseln('Pflege'), () => false);
    passt(schrift(this, px + 14, y3 + 21, boni.length ? `${P.name}: ${boni.map(p => p.kurz).join(', ')}` : `${P.name} braucht Pflege`, 19, STIL.tinte).setOrigin(0, .5), breit - 26);
    passt(schrift(this, px + 14, y3 + 45, boni.length ? `${boni.length === 3 ? 'Alle drei' : boni.length + ' von 3'} Boni, noch für ${reichtAlles()} Rennen` : 'Tippen und pflegen: Bonus fürs Rennen', 16, 0x6b4527).setOrigin(0, .5), breit - 26);
    knopf(this, 480, u - 40, 420, 60, 'Losreiten', () => this.losreiten(), STIL.gefahr, 30);
    this.auffrischen();
    this.tasten(['SPACE', 'ENTER'], () => this.losreiten()); this.tasten(['ESC'], () => this.zurueck());
  }
  karte(x, y, b, h, tun, aktiv, farbe = STIL.sandHell) {
    const g = this.add.graphics();
    g.fillStyle(farbe); g.fillRect(x, y, b, h);
    const r = this.add.rectangle(x + b / 2, y + h / 2, b, h).setStrokeStyle(4, STIL.tinte).setInteractive({ useHandCursor: true }).setDepth(5);
    r.on('pointerdown', () => { tun(); sichern(); ton({ von: 400, bis: 600 }); if (this.scene.isActive()) this.auffrischen(); });
    this.karten.push({ r, aktiv });
    return g;
  }
  auffrischen() {
    for (const { r, aktiv } of this.karten) r.setStrokeStyle(aktiv() ? 7 : 4, aktiv() ? STIL.muenze : STIL.tinte);
    for (const [t, h, b] of this.helferTexte) { const n = Stand.helfer[h.id] || 0; t.setText(`${h.name}\n${!n ? 'Im Shop kaufen' : Stand.dabei[h.id] ? 'Kommt mit' : n + ' übrig'}`); passt(t, b); }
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
    REGALE.forEach((q, i) => knopf(this, this.L + (i + .5) * this.W / 5, o + 98, this.W / 5 - 10, 48, q.name, () => { this.regal = i; ton({ von: 400, bis: 600 }); this.scene.restart(); }, i === this.regal ? STIL.muenze : STIL.weiss, 22));
    this.bilder = []; this.schilder = [];
    const spalten = R.ware.length > 6 ? 4 : 3, W = this.W, reihen = Math.ceil(R.ware.length / spalten), b = (W - (spalten - 1) * 12) / spalten, h = (u - o - 134 - reihen * 12) / reihen;
    R.ware.forEach((D, i) => this.fach(this.L + i % spalten * (b + 12), o + 134 + Math.floor(i / spalten) * (h + 12), b, h, D, R));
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
    if (D.kann) passt(schrift(this, x + b / 2, y + 47, D.kann, 16, STIL.tinte), b - 14);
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
    const { o, u } = BILD, h = (u - o - 104) / 2, b = (this.W - 24) / 3;
    STILE.forEach((S, i) => {
      const x = i < 3 ? this.L + i * (b + 12) : 480 + (i - 4) * (b + 12) + 6, y = o + 80 + Math.floor(i / 3) * (h + 12), an = Stand.stil === S.id, bh = h - 66;
      const g = this.add.graphics(); g.fillStyle(STIL.sandHell); g.fillRect(x, y, b, h);
      this.vorschau(S, x + 6, y + 6, b - 12, bh);
      schrift(this, x + b / 2, y + bh + 24, S.name, 25, STIL.gefahr, 'titel');
      passt(schrift(this, x + b / 2, y + bh + 49, S.text, 15, STIL.tinte), b - 14);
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
    mal(x + b * .4, y + h * .84, g => { malePferd(g, meinPferd(), meinReiter(), .6, .5, false, meinSchmuck()); }, k * .72).setRotation(-.06).y -= 22 * k;
    mal(x + b * .8, y + h * .8, g => { const p = this.make.graphics({}, false); maleHindernis(g, p, 'stangen', null, [0, 0, 0]); p.destroy(); }, k * .62);
    if (S.id === 'buntstift') { const g = this.add.graphics(); g.lineStyle(1, 0x7fa9c9, .35); for (let q = 0; q < b; q += 16) g.lineBetween(x + q, y, x + q, y + h); for (let q = 0; q < h; q += 16) g.lineBetween(x, y + q, x + b, y + q); }
    ART = vorher;
  }
}

// ---------- Ergebnis ----------
class Ende extends Tafel {
  constructor() { super('Ende'); }
  create({ punkte = 0, best = 0, neu = false, verdient = 0, serie = 0, platz = 0, preis = 0, rennen = '', cup = null, weite = 0 }) {
    // links das Ergebnis, rechts die Aufträge
    const x = 268, zeile = (y, t, gr, f = STIL.tinte) => passt(schrift(this, x, y, t, gr, f), 390);
    if (cup) {
      this.grund(880, 470, cup.fertig ? (cup.platz === 1 ? 'Meister!' : 'Meisterschaft') : `Lauf ${cup.lauf} von 3`);
      const g = this.add.graphics(), namen = ['Du', ...GEGNER.map(G => G.name)];
      [0, 1, 2, 3].sort((a, b) => cup.punkte[b] - cup.punkte[a] || a - b).forEach((nr, i) => {
        const y = 148 + i * 40; g.fillStyle(nr ? 0xf3e6c4 : STIL.muenze); g.fillRect(x - 195, y - 17, 390, 34);
        g.fillStyle(nr ? GEGNER[nr - 1].R.jacke : meinReiter().jacke); g.fillCircle(x - 176, y, 9);
        schrift(this, x - 156, y, `${i + 1}. ${namen[nr]}`, 22, STIL.tinte).setOrigin(0, .5); schrift(this, x + 182, y, `${cup.punkte[nr]} Punkte`, 22, STIL.tinte).setOrigin(1, .5);
      });
      zeile(310, cup.fertig ? `Preisgeld ${zahl(preis)} Münzen` : `Platz ${platz} in diesem Lauf`, 22, STIL.gefahr);
    } else if (platz) {
      this.grund(880, 470, platz === 1 ? 'Gewonnen!' : rennen);
      const g = this.add.graphics(); maleSchleife(g, x, 182, platz, 2.2);
      schrift(this, x, 182, platz, 44, STIL.tinte, 'titel');
      zeile(308, `Preisgeld ${zahl(preis)} Münzen`, 26, STIL.gefahr);
    } else {
      this.grund(880, 470, neu && punkte ? 'Neuer Bestwert!' : 'Ausgeritten');
      schrift(this, x, 172, zahl(punkte), 70, STIL.tinte, 'titel');
      zeile(228, `Punkte, Bestwert ${zahl(best)}`, 22);
      zeile(262, `${zahl(weite)} Reihen weit, längste perfekte Serie ${serie}`, 20);
      const n = weite < WERTE.neues ? `Ab Reihe ${WERTE.neues} warten neue Hindernisse` : weite < WERTE.daemmerung ? `Ab Reihe ${WERTE.daemmerung} wird es dunkel` : weite < WERTE.gewitter ? `Ab Reihe ${WERTE.gewitter} zieht ein Gewitter auf` : 'Durchs Gewitter geritten!';
      zeile(294, n, 20, STIL.gefahr);
    }
    zeile(platz ? 340 : 326, platz ? `unterwegs ${zahl(verdient)} Münzen gesammelt` : `${zahl(verdient)} Münzen gesammelt`, 20);
    const boni = PFLEGE.filter(p => gepflegt(p.id)).length;
    if (boni) zeile(platz ? 368 : 358, `${boni === 3 ? 'Alle drei Pflegeboni halten' : boni === 2 ? 'Zwei Pflegeboni halten' : 'Ein Pflegebonus hält'} noch ${reichtAlles()} Rennen`, 18, 0x6b4527);
    else zeile(platz ? 368 : 358, `${meinPferd().name} freut sich jetzt auf Pflege`, 18, 0x6b4527);
    // Aufträge mit Fortschritt aus diesem Ritt
    const g = this.add.graphics(), ax = 486, ab = 408;
    Stand.auftraege.forEach((A, i) => {
      const D = auftragVon(A), y = 134 + i * 84, t = A.fertig ? 1 : Math.min(1, (A.war || 0) / D.ziel);
      g.fillStyle(A.fertig ? 0xa9c98b : 0xf3e6c4); g.fillRect(ax, y, ab, 76); g.lineStyle(3, A.fertig ? 0x4c8a47 : STIL.tinte); g.strokeRect(ax, y, ab, 76);
      passt(schrift(this, ax + 14, y + 20, D.text, 20, STIL.tinte).setOrigin(0, .5), ab - 28);
      g.fillStyle(0xb98f52); g.fillRect(ax + 14, y + 36, ab - 28, 8); g.fillStyle(A.fertig ? 0x4c8a47 : 0xe8792b); g.fillRect(ax + 14, y + 36, (ab - 28) * t, 8);
      passt(schrift(this, ax + 14, y + 59, A.fertig ? `Auftrag erledigt! ${zahl(D.lohn)} Münzen` : D.ziel > 1 ? `${zahl(Math.min(A.war || 0, D.ziel))} von ${zahl(D.ziel)}, Lohn ${zahl(D.lohn)} Münzen` : `Lohn ${zahl(D.lohn)} Münzen`, 17, A.fertig ? 0x2f5d3a : 0x6b4527).setOrigin(0, .5), ab - 28);
    });
    const weiter = cup && !cup.fertig;
    knopf(this, 214, 450, 264, 62, weiter ? `Lauf ${cup.lauf + 1} starten` : 'Nochmal', () => this.losreiten(), STIL.gefahr, 24);
    knopf(this, 486, 450, 250, 62, 'Pferd pflegen', () => this.zumTitel('Pflege'), STIL.huegel, 24);
    knopf(this, 753, 450, 254, 62, 'Rennen', () => this.zumTitel('Menue'), STIL.muenze, 24);
    this.time.delayedCall(350, () => this.tasten(['SPACE'], () => this.losreiten()));
  }
}
