// Garage: Quartettkarte links, Anhänger und Welt rechts, alles auf einem Bildschirm.
const schluessel = (was, welt = WELTEN.indexOf(WELT)) => `rocketcar-${was}` + (welt ? '-' + welt : '');

class Garage extends Phaser.Scene {
  constructor() { super('Garage'); }
  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(R).setBackgroundColor(STIL.gelb);
    this.wahl = this.registry.get('wahl') ?? { fz: 0, anh: 0, welt: 0, lack: 0 };
    const druckbild = textur(this, 'garage-grund-' + H, B, H, (c, b, h) => {     // Rasterpunkte wie auf der Kartenrückseite
      c.fillStyle = css('gelb'); c.fillRect(0, 0, b, h); druck(c, [[-20, h * .62], [b * .3, h * .7], [b * .62, h * .58], [b + 20, h * .3], [b + 20, h + 20], [-20, h + 20]], '#E5A01F', { raster: 1, strich: 0 });
    });
    this.add.image(0, 0, druckbild).setOrigin(0).setScale(1 / R);
    schrift(this, 40, 44, 'Crash your Rocketcar', 58).setOrigin(0, .5);

    knopf(this, 818, 42, 232, 52, `Erfolge ${Erfolge.zahl} / ${ERFOLGE.length}`, 'blau', () => this.scene.start('Album'), 29);

    // Karte
    const kx = 104, ky = 88, kb = 330, kh = this.kh = H - 112;
    const k = this.add.graphics();
    k.fillStyle(STIL.stift).fillRect(kx + 6, ky + 6, kb, kh).fillStyle(STIL.papier).fillRect(kx, ky, kb, kh).lineStyle(3, STIL.stift).strokeRect(kx, ky, kb, kh);
    k.lineStyle(2.5, STIL.stift).strokeRect(kx + 14, ky + 58, kb - 28, kh - 222);
    this.karte = { x: kx, y: ky, b: kb, h: kh };
    this.bild = this.add.graphics(); this.kopf = schrift(this, kx + 78, ky + 32, '', 34).setOrigin(0, .5);
    this.nr = schrift(this, kx + 40, ky + 32, '', 28, '#F3EEDF'); k.fillStyle(STIL.rot).fillRect(kx + 14, ky + 12, 52, 40);
    this.zeilen = [0, 1, 2, 3, 4].map(i => {
      const y = ky + kh - 146 + i * 30; k.lineStyle(1.5, STIL.stift, .5).lineBetween(kx + 14, y + 15, kx + kb - 14, y + 15);
      return [schrift(this, kx + 16, y, '', 23).setOrigin(0, .5), schrift(this, kx + kb - 16, y, '', 23).setOrigin(1, .5)];
    });
    knopf(this, 54, ky + kh / 2 - 60, 68, 110, '‹', 'papier', () => this.blaettern(-1), 64);
    knopf(this, 484, ky + kh / 2 - 60, 68, 110, '›', 'papier', () => this.blaettern(1), 64);
    // Wischen über die Karte blättert
    let x0 = null; const E = Phaser.Input.Events;
    this.add.zone(kx + kb / 2, ky + kh / 2, kb, kh).setInteractive().on(E.GAMEOBJECT_POINTER_DOWN, p => { x0 = p.x; })
      .on(E.GAMEOBJECT_POINTER_UP, p => { const d = x0 === null ? 0 : (p.x - x0) / R; x0 = null; if (Math.abs(d) > 40) this.blaettern(d < 0 ? 1 : -1); })
      .on(E.GAMEOBJECT_POINTER_OUT, () => { x0 = null; });

    // Lackierungen oben auf der Karte
    LACKE.forEach((l, i) => this.add.zone(kx + 45 + i * 60, ky + 86, 58, 54).setInteractive({ useHandCursor: true }).on(E.GAMEOBJECT_POINTER_DOWN, () => this.lackiere(i)));
    this.lackText = LACKE.map((l, i) => schrift(this, kx + 45 + i * 60, ky + 86, '', 20).setDepth(4));

    // Anhänger und Welt
    this.rahmen = this.add.graphics().setDepth(3);
    const luft = (H - 540) / 180;                         // hohe Tablets: mehr Abstand
    const ya = 146 + luft * 24, yw = 292 + luft * 74, hoch = 84 + luft * 20;
    schrift(this, 540, ya - hoch / 2 - 18, 'Anhänger', 25).setOrigin(0, .5); schrift(this, 540, yw - hoch / 2 - 18, 'Welt', 25).setOrigin(0, .5);
    const kachel = (x, y, b, h, tu) => this.add.zone(x, y, b, h + 26).setInteractive({ useHandCursor: true }).on(E.GAMEOBJECT_POINTER_DOWN, () => { tu(); ton({ von: 300, bis: 420 }); });
    this.kA = ANHAENGER.map((a, i) => {
      const b = 92, x = 586 + i * 101, g = this.add.graphics();
      g.fillStyle(STIL.papier).fillRect(x - b / 2, ya - hoch / 2, b, hoch);
      if (a.teile) { const f = baueWagen(a); f.x = x - 5; f.y = ya + 30; zeichne(g, f, .5); }
      else schrift(this, x, ya, '–', 50);
      schrift(this, x, ya + hoch / 2 + 15, a.name, 20); kachel(x, ya + 10, b, hoch, () => { this.wahl.anh = i; this.male(); });
      return [x - b / 2, ya - hoch / 2, b, hoch];
    });
    this.kW = WELTEN.map((w, i) => {
      const b = 74, x = 577 + i * 80, n = textur(this, `klein-${i}-${H}`, b, hoch, c => {
        c.beginPath(); c.rect(0, 0, b, hoch); c.clip(); c.save(); c.scale(hoch / 540, hoch / 540); c.translate([-120, -480, -90, -470, -420][i], 0);
        w.himmel(c, B, 540); w.fern(c, 1440, 540); w.nah(c, 1440, 540); c.restore();
        c.fillStyle = css(w.boden); c.fillRect(0, hoch * .86, b, hoch); strecke(c, [[0, hoch * .86], [b, hoch * .86]], 2);
      }, R * 1.5);
      this.add.image(x, yw, n).setScale(1 / (R * 1.5));
      schrift(this, x, yw + hoch / 2 + 15, w.name, i === 4 ? 17 : 20); kachel(x, yw + 10, b, hoch, () => { this.wahl.welt = i; this.male(); });
      return [x - b / 2, yw - hoch / 2, b, hoch];
    });
    this.rekord = schrift(this, 540, yw + hoch / 2 + 48 + luft * 14, '', 23).setOrigin(0, .5);
    const lh = 88 + luft * 26;
    knopf(this, 734, H - 27 - lh / 2, 388, lh, 'Zur Schanze!', 'rot', () => this.los(), 46);

    this.input.keyboard?.on('keydown', e => {
      const w = this.wahl;
      if (e.code === 'ArrowLeft') this.blaettern(-1); if (e.code === 'ArrowRight') this.blaettern(1);
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { w.welt = (w.welt + (e.code === 'ArrowDown' ? 1 : WELTEN.length - 1)) % WELTEN.length; this.male(); }
      if (e.code === 'KeyE') this.scene.start('Album');
      if (e.code === 'KeyF') { let i = w.lack ?? 0; do i = (i + 1) % LACKE.length; while (LACKE[i].ab > Erfolge.zahl); this.lackiere(i); }
      if (e.code === 'KeyA') { w.anh = (w.anh + 1) % ANHAENGER.length; this.male(); }
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) this.los();
    });
    this.male();
  }
  lackiere(i) {
    if (LACKE[i].ab > Erfolge.zahl) { ton({ von: 160, bis: 110, dauer: .15, form: 'square', laut: .06 }); this.hinweis(`Lack ${LACKE[i].name} gibt es ab ${LACKE[i].ab} Erfolgen.`); return; }
    this.wahl.lack = i; ton({ form: 'rauschen', dauer: .2, laut: .08 }); this.male();
  }
  hinweis(text) { this.rekord.setText(text); }
  update() { if (LACKE[this.wahl.lack ?? 0].f === 'regen') { regenbogen(); this.maleBild(); } }
  blaettern(d) {
    this.wahl.fz = (this.wahl.fz + d + FAHRZEUGE.length) % FAHRZEUGE.length; ton({ form: 'rauschen', dauer: .08, laut: .1 });
    this.male(); this.bild.x = d * 70; this.bild.alpha = .2; this.tweens.killTweensOf(this.bild); this.tweens.add({ targets: this.bild, x: 0, alpha: 1, duration: 160, ease: 'Cubic.easeOut' });
  }
  male() {
    const { fz, anh, welt } = this.wahl, t = FAHRZEUGE[fz], w = WELTEN[welt], zu = t.ab > Erfolge.zahl;
    this.maleBild();
    this.kopf.setText(zu ? 'Streng geheim' : t.name); this.nr.setText(t.nr);
    const best = bestwert('rocketcar-fz-' + fz), zeilen = zu ? [['Masse', '?'], ['Leistung', '?'], ['Rakete', '?'], ['Freischalten', `ab ${t.ab} Erfolgen`], ['Du hast', Erfolge.zahl]] : [...Object.entries(t.karte), ['Meiste Punkte', best || '–']];
    this.zeilen.forEach(([a, b], i) => { a.setText(zeilen[i][0]); b.setText(zeilen[i][1]); });
    const r = this.rahmen.clear();
    [this.kA, this.kW].forEach((l, j) => l.forEach((q, i) => { const an = i === (j ? welt : anh); r.lineStyle(an ? 7 : 2.5, an ? STIL.rot : STIL.stift).strokeRect(...q); }));
    LACKE.forEach((l, i) => {
      const x = this.karte.x + 45 + i * 60, y = this.karte.y + 86, da = l.ab <= Erfolge.zahl, an = i === (this.wahl.lack ?? 0);
      if (da && l.f === 'regen') ['rot', 'gelb', 'gruen', 'blau'].forEach((f, j) => r.fillStyle(STIL[f]).fillRect(x - 20 + j * 10, y - 16, 10, 32));
      else r.fillStyle(da ? STIL[l.f ?? t.lack] : STIL.grau, da ? 1 : .5).fillRect(x - 20, y - 16, 40, 32);
      r.lineStyle(an ? 6 : 2, an ? STIL.rot : STIL.stift).strokeRect(x - 20, y - 16, 40, 32); this.lackText[i].setText(da ? '' : l.ab);
    });
    const p = bestwert(schluessel('punkte', welt)), m = bestwert(schluessel('weite', welt));
    this.rekord.setText(p ? `Rekord hier: ${p} Punkte, ${m} ${w.einheit}` : 'Hier ist noch niemand gesprungen.');
  }
  maleBild() {
    const { fz, welt, lack } = this.wahl, t = FAHRZEUGE[fz], k = this.karte, g = this.bild.clear();
    const x = k.x + k.b / 2, yo = k.y + 58, bh = k.h - 222, yu = yo + bh - 34;
    g.fillStyle(WELTEN[welt].boden).fillRect(k.x + 15.5, yu, k.b - 31, 32.5).lineStyle(2.5, STIL.stift).lineBetween(k.x + 14, yu, k.x + k.b - 14, yu);
    const f = baueWagen(t, LACKE[lack ?? 0]), zu = t.ab > Erfolge.zahl; f.x = x + 4; f.y = yu;
    if (zu) f.teile.forEach(q => { q.f = 'stift'; });          // nur der Schatten verrät, was es ist
    zeichne(g, f, Math.min(t.robust <= 1 ? 1.7 : 1.14, (bh - 92) / 104));
  }
  los() {
    const t = FAHRZEUGE[this.wahl.fz];
    if (t.ab > Erfolge.zahl) { ton({ von: 160, bis: 110, dauer: .15, form: 'square', laut: .06 }); this.hinweis(`Geheim! Du brauchst ${t.ab} Erfolge.`); return; }
    this.registry.set('wahl', this.wahl); ton({ von: 200, bis: 600 }); this.scene.start('Spiel'); }
}
