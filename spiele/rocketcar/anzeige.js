// Anzeige und Touch-Knöpfe. Eigene Szene, damit der Zoom der Spielkamera sie nicht verkleinert.
class Anzeige extends Phaser.Scene {
  constructor() { super('Anzeige'); }
  create() {
    Object.assign(this, { gas: false, x: 0, zeigt: false, bereit: false, zettel: 0 });
    this.cameras.main.setOrigin(0, 0).setZoom(R);
    this.spiel = this.scene.get('Spiel'); this.touch = this.sys.game.device.input.touch;
    const t = this.spiel.auto.typ;
    this.tafel = this.add.graphics(); this.balken = this.add.graphics();
    this.tafel.fillStyle(S.ui.stift).fillRect(21, 21, 196, 112).fillStyle(S.ui.papier).fillRect(16, 16, 196, 112).lineStyle(3, S.ui.stift).strokeRect(16, 16, 196, 112);
    this.tTempo = schrift(this, 30, 42, '', 34).setOrigin(0, .5); this.tWeite = schrift(this, 30, 74, '', 27).setOrigin(0, .5); this.tSchaden = schrift(this, 30, 102, '', 21).setOrigin(0, .5);
    this.hinweis = this.spruch(this.touch ? 'GAS gedrückt halten!' : 'Leertaste gedrückt halten: Gas!');
    knopf(this, 886, 44, 116, 56, 'Garage', 'papier', () => this.garage(), 26);
    knopf(this, 758, 44, 116, 56, 'Menü', 'papier', () => this.menue(), 26);
    this.input.addPointer(3); this.knoepfe = [];
    if (this.touch) {
      this.kg = this.add.graphics();
      const y = H - 96, runde = (x, y, r, ist) => { const k = { x, y, r, ist, an: null }; this.knoepfe.push(k); return k; };
      runde(92, y, 68, 'links'); runde(252, y, 68, 'rechts'); const g = runde(852, H - 108, 88, 'gas');
      this.gasText = schrift(this, g.x, g.y, 'GAS', 46, S.ui.hell);
    }
    this.flugText = t.schub ? 'SCHUB' : 'HUPE';
    this.input.keyboard?.on('keydown', e => {
      if (e.code === 'Escape') this.garage(); if (e.code === 'KeyM') this.tonUm(); if (e.code === 'KeyP') this.menue();
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) this.nochmal();
    });
  }
  spruch(text, unten = !this.touch) {
    const t = schrift(this, unten && this.touch ? 542 : 470, unten ? H - 44 : 160, text, 30, S.ui.aufGelb), b = t.width + 44, g = this.add.graphics().setDepth(1); t.setDepth(2);
    g.fillStyle(S.ui.gelb).fillRect(t.x - b / 2, t.y - 25, b, 50).lineStyle(3, S.ui.stift).strokeRect(t.x - b / 2, t.y - 25, b, 50);
    return { weg: () => { t.destroy(); g.destroy(); } };
  }
  imFlug() {
    this.hinweis.weg(); const s = this.spiel.auto.typ.schub;
    this.hinweis = this.spruch(this.touch ? (s ? 'Drehen und einmal SCHUB!' : 'Jetzt drehen!') : 'Links/rechts: drehen     Leertaste: ' + (s ? 'einmal Schub' : 'Hupe'), true);
    this.time.delayedCall(1800, () => this.hinweis.weg()); this.gasText?.setText(this.flugText).setFontSize(36);
  }
  gelandet() { this.gasText?.setText(this.flugText).setAlpha(.35); }
  // Zettel für neue Erfolge, rechts untereinander, jeder kommt etwas später
  melde(liste) {
    for (const e of liste) {
      const i = this.zettel++, y = 90 + (i % 5) * 70, k = this.add.container(300, 0).setDepth(20), g = this.add.graphics();
      g.fillStyle(S.ui.stift).fillRect(693, y + 5, 256, 62).fillStyle(e.preis ? S.ui.rot : S.ui.gelb).fillRect(688, y, 256, 62).lineStyle(3, S.ui.stift).strokeRect(688, y, 256, 62);
      const c = e.preis ? S.ui.hell : S.ui.aufGelb;
      k.add([g, schrift(this, 702, y + 17, e.kopf, 18, c).setOrigin(0, .5), schrift(this, 702, y + 42, e.name, 28, c).setOrigin(0, .5)]);
      this.tweens.add({ targets: k, x: 0, delay: (i % 5) * 260, duration: RUHIG ? 1 : 260, ease: 'Back.easeOut', onStart: () => [523, 659, 784].forEach((v, j) => this.time.delayedCall(j * 70, () => ton({ von: v * (e.preis ? 1.33 : 1), dauer: .16, laut: .12 }))) });
      if (!this.zeigt) this.time.delayedCall(3200, () => { k.destroy(); this.zettel = Math.max(0, this.zettel - 1); });
    }
  }
  schubWeg() { this.gasText?.setText('leer').setAlpha(.6); }
  tonUm() { Klang.aus = !Klang.aus; }
  menue() { Spielmenue.oeffnen({ farben: fensterFarben, ton: () => this.tonUm() }); }
  garage() { this.spiel.scene.start('Garage'); }
  update() {
    const s = this.spiel;
    if (this.knoepfe.length && !this.zeigt) {
      const an = {}, p = this.input.manager.pointers.filter(q => q.isDown);
      for (const k of this.knoepfe) {
        const jetzt = p.some(q => Math.hypot(q.x / R - k.x, q.y / R - k.y) < k.r + 16);
        an[k.ist] = jetzt; k.neu = jetzt !== k.an; k.an = jetzt;
      }
      if (this.knoepfe.some(k => k.neu)) {
        const g = this.kg.clear();
        for (const k of this.knoepfe) {
          const d = k.an ? 0 : 5, f = k.ist === 'gas' ? S.ui.rot : S.ui.papier;
          g.fillStyle(k.an ? S.ui.gelb : f).fillCircle(k.x + d, k.y + d, k.r).lineStyle(4, S.ui.stift).strokeCircle(k.x, k.y, k.r);
          if (k.ist !== 'gas') {                            // gebogener Pfeil: dreht nach hinten oder nach vorn
            const q = k.ist === 'links' ? -1 : 1, e = -Math.PI / 2 + q * 1.15, x = k.x + 30 * Math.cos(e), y = k.y + 8 + 30 * Math.sin(e);
            const pf = k.an ? num(S.ui.aufGelb) : S.ui.stift; g.lineStyle(9, pf).beginPath().arc(k.x, k.y + 8, 30, -Math.PI / 2 - q * 1.3, e, q < 0).strokePath();
            g.fillStyle(pf).fillTriangle(x + q * 20, y - 8, x - q * 14, y + 3, x + q * 10, y + 24);
          }
        }
        this.gasText.setColor(an.gas ? S.ui.aufGelb : S.ui.hell);
      }
      this.gas = !!an.gas; this.x = (an.rechts ? 1 : 0) - (an.links ? 1 : 0);
    } else if (!this.touch) this.gas = this.input.activePointer.isDown && !this.zeigt && this.input.activePointer.y / R > 90;
    const kmh = s.tempo / WERTE.pxProMeter * 3.6, klein = WELT.einheit === 'cm';
    this.tTempo.setText(klein ? `${(kmh / 100).toFixed(1).replace('.', ',')} km/h` : `${Math.round(kmh)} km/h`);
    this.tWeite.setText(`${Math.round(s.weite)} ${WELT.einheit}`); this.tSchaden.setText(`Schaden ${Math.round(s.schaden)} %`);
    if (this.alt !== s.schaden) { this.alt = s.schaden; this.balken.clear().fillStyle(S.ui.rot).fillRect(17.5, 117, 193 * Math.min(1, s.schaden / (100 * s.wagen.length)), 9.5); }
  }
  nochmal() { if (this.bereit) { this.bereit = false; this.spiel.scene.restart(); } }
  ergebnis({ weite, schaden, punkte, best, neu, landung }) {
    this.zeigt = true; this.gas = false; this.x = 0;
    this.kg?.setVisible(false); this.gasText?.setVisible(false);
    [this.tafel, this.balken, this.tTempo, this.tWeite, this.tSchaden].forEach(o => o.setVisible(false)); this.hinweis.weg();
    const y = 18, h = 196, g = this.add.graphics();
    g.fillStyle(S.ui.stift).fillRect(196, y + 6, 480, h).fillStyle(S.ui.papier).fillRect(190, y, 480, h).lineStyle(3, S.ui.stift).strokeRect(190, y, 480, h);
    g.fillStyle(neu ? S.ui.rot : S.ui.blau).fillRect(191.5, y + 1.5, 477, 42).lineStyle(3, S.ui.stift).lineBetween(190, y + 44, 670, y + 44);
    schrift(this, 430, y + 22, landung, 30, S.ui.hell);
    const zahl = schrift(this, 430, y + 84, '0 Punkte', 62);
    this.tweens.addCounter({ from: 0, to: punkte, duration: 700, ease: 'Cubic.easeOut', onUpdate: t => zahl.setText(Math.round(t.getValue()) + ' Punkte') });
    schrift(this, 430, y + 134, `${weite} ${WELT.einheit} Weite + ${WERTE.schadenPunkte} × ${schaden} % Schaden`, 26);
    schrift(this, 430, y + 168, neu ? 'Neuer Rekord!' : `Rekord hier: ${best}`, 26, neu ? hex(S.ui.rot) : S.ui.tinte);
    knopf(this, 640, H - 58, 330, 84, 'Nochmal!', 'rot', () => this.nochmal(), 42);
    knopf(this, 290, H - 58, 300, 84, 'Garage', 'gelb', () => this.garage(), 38);
    this.time.delayedCall(350, () => { this.bereit = true; });
  }
}
