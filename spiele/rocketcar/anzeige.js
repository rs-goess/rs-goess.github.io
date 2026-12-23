// Anzeige und Touch-Knöpfe. Eigene Szene, damit der Zoom der Spielkamera sie nicht verkleinert.
class Anzeige extends Phaser.Scene {
  constructor() { super('Anzeige'); }
  create() {
    Object.assign(this, { gas: false, x: 0, zeigt: false, bereit: false, zettel: 0 });
    uiKamera(this);
    this.spiel = this.scene.get('Spiel'); this.touch = this.sys.game.device.input.touch;
    const t = this.spiel.auto.typ;
    this.tafel = this.add.graphics().setX(-RX); this.balken = this.add.graphics().setX(-RX); this.gang = this.add.graphics(); this.ploppN = 0;
    this.tafel.fillStyle(S.ui.stift).fillRect(21, 21, 196, 112).fillStyle(S.ui.papier).fillRect(16, 16, 196, 112).lineStyle(3, S.ui.stift).strokeRect(16, 16, 196, 112);
    this.tTempo = schrift(this, 30 - RX, 42, '', 34).setOrigin(0, .5); this.tWeite = schrift(this, 30 - RX, 74, '', 27).setOrigin(0, .5); this.tSchaden = schrift(this, 30 - RX, 102, '', 21).setOrigin(0, .5);
    this.hinweis = this.spruch((this.touch ? 'GAS halten' : 'Leertaste halten') + ' und im grünen Bereich kurz loslassen!');
    this.gangText = schrift(this, 252, 42, '', 26).setOrigin(0, .5).setDepth(3);
    knopf(this, 886 + RX, 44, 116, 56, 'Garage', 'papier', () => this.garage(), 26);
    knopf(this, 758 + RX, 44, 116, 56, 'Menü', 'papier', () => this.menue(), 26);
    this.input.addPointer(3); this.knoepfe = [];
    if (this.touch) {
      this.kg = this.add.graphics();
      const y = H - 96, runde = (x, y, r, ist) => { const k = { x, y, r, ist, an: null }; this.knoepfe.push(k); return k; };
      runde(92 - RX, y, 68, 'links'); runde(252 - RX, y, 68, 'rechts'); const g = runde(852 + RX, H - 108, 88, 'gas');
      this.gasText = schrift(this, g.x, g.y, 'GAS', 46, S.ui.hell);
    }
    this.flugText = { schub: 'SCHUB', abwurf: 'ABWURF', schirm: 'SCHIRM', schuss: 'MÜLL 3' }[t.kann];
    this.input.keyboard?.on('keydown', e => {
      if (e.code === 'Escape') this.garage(); if (e.code === 'KeyM') this.tonUm(); if (e.code === 'KeyP') this.menue(); if (e.code === 'KeyV') Fortschritt.brilleUm();
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) this.nochmal();
    });
  }
  spruch(text, unten = !this.touch) {
    const t = schrift(this, unten && this.touch ? 542 : 490, unten ? H - 44 : 102, text, 26, S.ui.aufGelb), b = t.width + 44, g = this.add.graphics().setDepth(1); t.setDepth(2);
    g.fillStyle(S.ui.gelb).fillRect(t.x - b / 2, t.y - 25, b, 50).lineStyle(3, S.ui.stift).strokeRect(t.x - b / 2, t.y - 25, b, 50);
    return { weg: () => { t.destroy(); g.destroy(); } };
  }
  imFlug() {
    this.hinweis.weg(); this.gang.clear(); this.gangText.setVisible(false); const s = { schub: 'einmal Schub', abwurf: 'Ladung abwerfen', schirm: 'Fallschirm', schuss: 'dreimal Müll schießen' }[this.spiel.auto.typ.kann];
    this.hinweis = this.spruch(this.touch ? `Drehen und ${s}!` : `Links/rechts: drehen     Leertaste: ${s}`, true);
    this.time.delayedCall(1800, () => this.hinweis.weg()); this.gasText?.setText(this.flugText).setFontSize(36);
  }
  gelandet() { this.gasText?.setText(this.flugText).setAlpha(.35); }
  // Zettel für neue Erfolge, rechts untereinander, jeder kommt etwas später
  melde(liste) {
    for (const e of liste) {
      const i = this.zettel++, y = 90 + (i % 5) * 70, k = this.add.container(300 + RX, 0).setDepth(20), g = this.add.graphics();
      g.fillStyle(S.ui.stift).fillRect(693, y + 5, 256, 62).fillStyle(e.preis ? S.ui.rot : S.ui.gelb).fillRect(688, y, 256, 62).lineStyle(3, S.ui.stift).strokeRect(688, y, 256, 62);
      const c = e.preis ? S.ui.hell : S.ui.aufGelb;
      k.add([g, schrift(this, 702, y + 17, e.kopf, 20, c).setOrigin(0, .5), schrift(this, 702, y + 42, e.name, 28, c).setOrigin(0, .5)]); passend(k.list[1], 230); passend(k.list[2], 230);
      this.tweens.add({ targets: k, x: RX, delay: (i % 5) * 260, duration: RUHIG ? 1 : 260, ease: 'Back.easeOut', onStart: () => [523, 659, 784].forEach((v, j) => this.time.delayedCall(j * 70, () => ton({ von: v * (e.preis ? 1.33 : 1), dauer: .16, laut: .12 }))) });
      if (!this.zeigt) this.time.delayedCall(3200, () => { k.destroy(); this.zettel = Math.max(0, this.zettel - 1); });
    }
  }
  kannWeg(n) { this.flugText = n ? `MÜLL ${n}` : 'HUPE'; this.gasText?.setText(this.flugText); }
  // Kurzer Zuruf in der Bildmitte
  plopp(text, gross) {
    const y = (this.spiel.phase === 'anfahrt' ? 160 : 290) + (this.ploppN++ % 2) * 42, t = schrift(this, 480, y, text, gross ? 46 : 36, S.ui.tinte).setStroke(css(S.ui.papier), 9).setDepth(15).setScale(RUHIG ? 1 : .6);
    this.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.easeOut' }); this.tweens.add({ targets: t, alpha: 0, y: y - 24, delay: 750, duration: 300, onComplete: () => t.destroy() });
  }
  // Drehzahl mit grünem Bereich, nur auf der Schanze
  zeigGang() {
    const s = this.spiel, g = this.gang.clear(); if (s.phase !== 'anfahrt') return;
    const x = 340, y = 24, b = 262, h = 34, z = s.zone, auf = s.gang < 4;
    g.fillStyle(S.ui.stift).fillRect(243, y - 5, 372, h + 16).fillStyle(S.ui.papier).fillRect(238, y - 10, 372, h + 16).lineStyle(3, S.ui.stift).strokeRect(238, y - 10, 372, h + 16);
    g.fillStyle(S.ui.grau, .5).fillRect(x, y - 1, b, h);
    if (auf) { const von = z.m - z.b / 2; g.fillStyle(0xF0B429, .75).fillRect(x + (von - .1) * b, y - 1, Math.min(1 - von + .1, z.b + .2) * b, h).fillStyle(0x3FA35B).fillRect(x + von * b, y - 1, z.b * b, h); }
    g.lineStyle(2, S.ui.stift).strokeRect(x, y - 1, b, h); const n = x + s.nadel * b;
    g.lineStyle(10, S.ui.papier).lineBetween(n, y - 6, n, y + h + 4).lineStyle(5, S.ui.stift).lineBetween(n, y - 7, n, y + h + 5);
    this.gangText.setText(`${s.gang}. Gang`);
  }
  tonUm() { Klang.aus = !Klang.aus; }
  menue() { Spielmenue.oeffnen({ farben: fensterFarben, ton: () => this.tonUm(), mehr: [[`Messbrille ${Fortschritt.brille ? 'ausschalten' : 'einschalten'}`, () => Fortschritt.brilleUm()]] }); }
  garage() { this.spiel.scene.start('Garage'); }
  update() {
    const s = this.spiel; this.zeigGang();
    if (this.knoepfe.length && !this.zeigt) {
      const an = {}, p = this.input.manager.pointers.filter(q => q.isDown);
      for (const k of this.knoepfe) {
        const jetzt = p.some(q => Math.hypot(q.x / R - RX - k.x, q.y / R - k.y) < k.r + 16);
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
  ergebnis({ weite, schaden, punkte, best, neu, landung, saltos, ringe, lohn }) {
    this.zeigt = true; this.gas = false; this.x = 0;
    this.kg?.setVisible(false); this.gasText?.setVisible(false);
    [this.tafel, this.balken, this.tTempo, this.tWeite, this.tSchaden].forEach(o => o.setVisible(false)); this.hinweis.weg();
    const x = 24 - RX, y = 14, b = 624, h = 252, m = x + b / 2, g = this.add.graphics();
    g.fillStyle(S.ui.stift).fillRect(x + 6, y + 6, b, h).fillStyle(S.ui.papier).fillRect(x, y, b, h).lineStyle(3, S.ui.stift).strokeRect(x, y, b, h);
    g.fillStyle(neu ? S.ui.rot : S.ui.blau).fillRect(x + 1.5, y + 1.5, b - 3, 40).lineStyle(3, S.ui.stift).lineBetween(x, y + 42, x + b, y + 42);
    schrift(this, x + 16, y + 21, landung, 28, S.ui.hell).setOrigin(0, .5); schrift(this, x + b - 16, y + 21, neu ? 'Neuer Rekord!' : `Rekord ${best}`, 26, S.ui.hell).setOrigin(1, .5);
    const zahl = schrift(this, m, y + 76, '0 Punkte', 56);
    this.tweens.addCounter({ from: 0, to: punkte, duration: 700, ease: 'Cubic.easeOut', onUpdate: t => zahl.setText(Math.round(t.getValue()) + ' Punkte') });
    const teile = [`${weite} ${WELT.einheit}`, `${WERTE.schadenPunkte} × ${schaden} % Schaden`]; if (saltos) teile.push(`${saltos} × Salto`); if (ringe) teile.push(ringe > 2 ? 'alle Ringe' : `${ringe} × Ring`);
    passend(schrift(this, m, y + 116, teile.join(' + '), 25), b - 30);
    g.fillStyle(S.ui.gelb).fillRect(x + 1.5, y + 136, b - 3, 38).lineStyle(2, S.ui.stift).lineBetween(x, y + 136, x + b, y + 136).lineBetween(x, y + 174, x + b, y + 174);
    passend(schrift(this, x + 16, y + 155, lohn.ziel, 27, S.ui.aufGelb).setOrigin(0, .5), b - 170); schrift(this, x + b - 16, y + 155, `+${lohn.lohn} Schrott`, 27, S.ui.aufGelb).setOrigin(1, .5);
    medaillenleiste(this, x + 12, y + 184, b - 24, 58, WELT);
    knopf(this, 640, H - 58, 330, 84, 'Nochmal!', 'rot', () => this.nochmal(), 42);
    knopf(this, 290, H - 58, 300, 84, 'Garage', 'gelb', () => this.garage(), 38);
    this.time.delayedCall(350, () => { this.bereit = true; });
  }
}
