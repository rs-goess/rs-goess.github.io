// Die Werkstatt: Hülle Stück für Stück befüllen. Dazu Upgrades, Malbrett und Schlusstafel.

// Menüszenen liegen über der schlafenden Dorfszene und bauen sich bei Größenänderung neu auf
function menue(sz) {
  kamera(sz); sz.cameras.main.setBackgroundColor(STIL.papier); sz.add.image(480, 270, tx('himmel')).setScale(.8).setAlpha(.22);
  const neu = () => sz.scene.restart();
  sz.scale.on(Phaser.Scale.Events.RESIZE, neu);
  sz.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sz.scale.off(Phaser.Scale.Events.RESIZE, neu));
}
const wechsel = (von, nach) => { sichern(); von.scene.launch(nach); von.scene.bringToTop(nach); von.scene.stop(); };

class Werkstatt extends Phaser.Scene {
  constructor() { super('Werkstatt'); }
  create() {
    menue(this); this.zeit = 0; this.probe = null; this.text = 'Tipp auf ein Glas und sieh dir die Flamme an.';
    const { o, u } = BILD;
    schrift(this, 480, o + 22, werkPlatz === null ? auftragJetzt().text : `Deine Show, Nummer ${werkPlatz + 1}`, 22, STIL.wahl);
    this.typen = Object.entries(TYPEN).map(([id, n], i) => Object.assign(knopf(this, bx(285 + i * 195), 72, bw(180), 50, n, () => { this.typ = id; this.neu(); }), { id }));
    schrift(this, bx(170), 118, 'Stoffe: Welcher macht welche Farbe?', 21);
    this.glaeser = STOFFE.map((s, i) => {
      const k = knopf(this, bx(72 + i % 3 * 98), 180 + (i > 2 ? 98 : 0), bw(90), 90, s.id, () => this.fuellen(s.id, k), 34);
      k.text.setY(-10); k.id = s.id; k.band = this.add.rectangle(0, 39, bw(86), 8, s.farbe); k.add([schrift(this, 0, 22, s.name, 16), k.band]); return k;
    });
    this.flamme = this.add.graphics();
    this.wissen = schrift(this, bx(214), 410, '', 19, STIL.kreide, { align: 'left', wordWrap: { width: bw(205) } });
    this.stueck = this.add.graphics();
    this.add.zone(465, 210, 220, 190).setInteractive().on('pointerdown', () => this.heraus());
    this.zaehler = schrift(this, 465, BILD.k > 1.05 ? 324 : 318, '', 16, STIL.blass);
    this.formTitel = schrift(this, bx(770), 118, 'Form am Himmel', 21);
    this.formen = Object.entries(FORMEN).map(([id, n], i) => {
      const k = knopf(this, bx(634 + i * 68), 172, bw(64), 76, n, () => this.formWaehlen(id), 16); k.id = id; k.text.setY(26);
      k.bild = this.add.graphics(); k.add(k.bild); return k;
    });
    this.hoehenTitel = schrift(this, bx(770), 226, 'Höhe', 21);
    this.hoehen = Object.entries(HOEHEN).map(([id, n], i) => Object.assign(knopf(this, bx(656 + i * 114), 262, bw(108), 46, `${n} ${WERTE.hoehen[id]} m`, () => { this.werk.hoehe = id; this.neu(); }, 18), { id }));
    schrift(this, bx(770), 302, 'Effekte zum Einfüllen', 21);
    const frei = Object.entries(EFFEKTE).filter(([, e]) => !e.kauf), kauf = [...Object.entries(EFFEKTE).filter(([, e]) => e.kauf), ...Object.entries(WUNDER)];
    this.effekte = frei.map(([id, e], i) => { const k = knopf(this, bx(642 + i * 85.5), 338, bw(80), 48, e.name, () => this.fuellen(id, k), 17); k.id = id; return k; });
    schrift(this, bx(770), 378, 'Upgrades zum Einfüllen', 21);
    this.wunder = kauf.map(([id, e], i) => { const k = knopf(this, bx(634 + i * 68), 415, bw(65), 52, e.kurz, () => Stand.kauf[id] ? this.fuellen(id, k) : wechsel(this, 'Laden'), 15); k.id = id; k.text.setLineSpacing(-4); k.setAlpha(Stand.kauf[id] ? 1 : .5); return k; });
    knopf(this, 465, 482, 150, 52, 'Leeren', () => { this.werk.fuellung.length = 0; this.neu(); }, 22);
    knopf(this, bx(677), 482, bw(150), 60, `Upgrades\n${Stand.taler} Taler`, () => wechsel(this, 'Laden'), 20);
    knopf(this, bx(852), 482, bw(176), 60, werkPlatz === null ? 'Ab ins Dorf' : 'Zur Show', () => this.zurueck(), 28).waehlen(true);
    schrift(this, 480, u - 12, 'Nur im Spiel: Feuerwerk baut man nie selbst. Hier lernst du nur, woher die Farben kommen.', 16, STIL.blass);
    this.input.keyboard?.on('keydown', e => { if (e.code === 'KeyW' || e.code === 'Escape' || e.code === 'Enter') this.zurueck(); if (e.code === 'Backspace') this.heraus(); });
    this.neu();
  }
  // In der Werkstatt liegt das Feuerwerk fürs Dorf oder, mit werkPlatz, ein Stück der Show
  get typ() { return werkPlatz === null ? Stand.typ : showStueck(werkPlatz).typ; }
  set typ(id) { if (werkPlatz === null) Stand.typ = id; else { const s = showStueck(werkPlatz); s.typ = id; s.fuellung.length = Math.min(s.fuellung.length, faecher(id)); } }
  get werk() { return werkPlatz === null ? Stand.werk[this.typ] : showStueck(werkPlatz); }
  fuellen(id, k) {
    const f = this.werk.fuellung, s = stoff(id);
    if (s) { this.probe = id; Stand.bekannt[id] = true; if (STOFFE.every(x => Stand.bekannt[x.id])) erfolg(this, 'flammen'); }
    this.text = s ? `${s.name} (${s.id}) färbt die Flamme ${s.wort}.\n${s.wissen}` : (EFFEKTE[id] ?? WUNDER[id]).text;
    if (f.length >= faecher(this.typ)) { this.text = 'Die Hülle ist voll. Tipp auf sie, um das letzte Stück herauszunehmen.'; ton({ von: 200, bis: 140, dauer: .2 }); return this.neu(); }
    if (!s && f.includes(id) || WUNDER[id] && f.some(i => WUNDER[i])) { this.text = WUNDER[id] ? 'Ein Fantasie-Stück reicht, glaub mir.' : 'Dieser Effekt steckt schon drin.'; return this.neu(); }
    f.push(id); ton({ von: 260 + f.length * 70, bis: 340 + f.length * 90, dauer: .14, laut: .12 });
    const b = this.add.circle(k.x, k.y, 13, stueckFarbe(id)).setStrokeStyle(2.5, STIL.kreide);
    this.tweens.add({ targets: b, x: 465, y: 210, duration: 230, ease: 'Quad.easeIn', onComplete: () => { b.destroy(); this.neu(); } });
  }
  heraus() { if (this.werk.fuellung.pop()) { ton({ von: 420, bis: 260, dauer: .1 }); this.neu(); } }
  formWaehlen(id) {
    if (id === 'bild') { if (!Stand.kauf.malbrett) return wechsel(this, 'Laden'); if (this.werk.form === 'bild') return wechsel(this, 'Malbrett'); this.text = 'Tipp noch einmal auf „Eigene“, um dein Bild zu malen.'; }
    this.werk.form = id; this.neu();
  }
  neu() {
    const w = this.werk, boeller = this.typ === 'boeller', n = faecher(this.typ), blass = boeller ? .25 : 1;
    this.typen.forEach(k => k.waehlen(k.id === this.typ));
    this.glaeser.forEach(k => k.band.setVisible(!!Stand.bekannt[k.id]).setStrokeStyle(1, STIL.papier));
    this.formen.forEach(k => { k.waehlen(k.id === w.form).setAlpha(k.id === 'bild' && !Stand.kauf.malbrett ? .5 : blass); k.bild.clear(); maleStern(k.bild, 0, -11, 21, k.id, [k.id === w.form ? STIL.papier : STIL.kreide], 27); });
    this.hoehen.forEach(k => k.waehlen(k.id === w.hoehe).setAlpha(blass));
    this.formTitel.setAlpha(blass); this.hoehenTitel.setAlpha(blass);
    this.wissen.setText(this.text);
    this.zaehler.setText(w.fuellung.length ? `${w.fuellung.length} von ${n} Fächern voll${BILD.k > 1.05 ? '' : '\nAntippen: letztes Stück raus'}` : `Leer. ${n} Fächer warten auf Füllung.`);
    this.offen(this.stueck.clear(), 465, 210, w.fuellung, n);
    maleStern(this.stueck, 465, 396, 50, boeller ? 'kugel' : w.form, inhalt(w).lagen.length ? inhalt(w).lagen.map(i => stoff(i).farbe) : [STIL.blass], w.form === 'palme' ? 63 : 54);
  }
  offen(g, x, y, f, n) {                           // aufgeschnittene Hülle: zuerst Eingefülltes liegt außen oder unten
    const k = STIL.kreide;
    const fach = (id, fx, fy, r = 9) => { if (EFFEKTE[id]) { g.lineStyle(3, k); g.lineBetween(fx - r, fy - r, fx + r, fy + r); g.lineBetween(fx + r, fy - r, fx - r, fy + r); } else if (WUNDER[id]) { g.fillStyle(k); g.fillPoints(Array.from({ length: 10 }, (_, i) => ({ x: fx + Math.sin(i * Math.PI / 5) * (i % 2 ? r * .5 : r * 1.3), y: fy - Math.cos(i * Math.PI / 5) * (i % 2 ? r * .5 : r * 1.3) })), true); } };
    if (this.typ === 'rakete') {
      const h = 120 / n, u = y + 66; g.lineStyle(4, k); g.lineBetween(x + 24, u, x + 24, u + 34);
      for (let i = 0; i < n; i++) { if (f[i]) { g.fillStyle(stueckFarbe(f[i])); g.fillRect(x - 32, u - (i + 1) * h, 64, h); fach(f[i], x, u - (i + .5) * h, 7); } g.lineStyle(2, k, .5); g.strokeRect(x - 32, u - (i + 1) * h, 64, h); }
      g.lineStyle(3.5, k); g.strokeRect(x - 32, u - 120, 64, 120); g.fillStyle(k); g.fillTriangle(x - 42, u - 120, x + 42, u - 120, x, u - 158);
    } else if (this.typ === 'kugelbombe') {
      const R = 84, d = R / n; g.lineStyle(3.5, k); g.lineBetween(x, y - R, x + 16, y - R - 14);
      for (let i = 0; i < n; i++) { g.fillStyle(f[i] ? stueckFarbe(f[i]) : STIL.papier); g.fillCircle(x, y, R - i * d); g.lineStyle(2, k, .6); g.strokeCircle(x, y, R - i * d); }
      f.forEach((id, i) => fach(id, x, y - R + (i + .5) * d, Math.min(6, d * .4)));
      g.lineStyle(3.5, k); g.strokeCircle(x, y, R);
    } else {
      for (let i = 0; i < n; i++) if (f[i]) { g.fillStyle(stueckFarbe(f[i])); g.fillRect(x - 80 + i * 80, y - 34, 80, 68); fach(f[i], x - 40 + i * 80, y); }
      g.lineStyle(2, k, .5); g.lineBetween(x, y - 34, x, y + 34); g.lineStyle(3.5, k); g.strokeRect(x - 80, y - 34, 160, 68); g.lineBetween(x + 80, y, x + 104, y - 22);
      this.dum?.destroy(); this.dum = schrift(this, x, y - 56, 'Dum Bum', 26);
    }
    if (this.typ !== 'boeller') { this.dum?.destroy(); this.dum = null; }
  }
  update(_, ms) {                                  // Brennerflamme in der Farbe des Stoffs
    this.zeit += ms / 1000;
    const g = this.flamme.clear(), x = bx(62), y = 440, f = this.probe ? stoff(this.probe).farbe : 0x6d7fa8;
    const zunge = (b, h, farbe, d) => {
      const p = Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [t, Math.sin(t * Math.PI) ** .8 * (1 - t * .45)]; }), w = t => Math.sin(this.zeit * 9 + t * 5) * 5 * t;
      g.fillStyle(farbe, d); g.fillPoints([...p.map(([t, s]) => ({ x: x - b * s + w(t), y: y - h * t })), ...p.reverse().map(([t, s]) => ({ x: x + b * s + w(t), y: y - h * t }))], true);
    };
    zunge(26, 88, f, .75); zunge(13, 46, STIL.kreide, .55);
    g.fillStyle(STIL.blass); g.fillRect(x - 9, y, 18, 38); g.fillRect(x - 26, y + 38, 52, 8);
  }
  zurueck() {
    if (werkPlatz !== null) return wechsel(this, 'ShowBau');
    sichern(); this.scene.stop(); const d = this.scene.get('Dorf'); this.scene.resume('Dorf'); d.leiste(); d.lohn(0); d.anordnen();
  }
}

class Laden extends Phaser.Scene {
  constructor() { super('Laden'); }
  create() {
    menue(this);
    schrift(this, 480, 34, 'Upgrades', 42); schrift(this, bx(820), 34, `${Stand.taler} Taler`, 28, STIL.wahl);
    UPGRADES.forEach((p, i) => {
      const y = 92 + i * 54, da = Stand.kauf[p.id], reicht = Stand.taler >= p.preis;
      this.add.rectangle(480, y, bw(840), 48, STIL.himmel).setStrokeStyle(2, STIL.kreide, .5);
      schrift(this, bx(76), y, p.name, 24).setOrigin(0, .5); schrift(this, bx(262), y, p.text, 19, STIL.blass).setOrigin(0, .5);
      const k = knopf(this, bx(808), y, bw(160), 40, da ? 'Gehört dir' : `${p.preis} Taler`, () => {
        if (da) return;
        if (!reicht) return ton({ von: 200, bis: 140, dauer: .2 });
        Stand.taler -= p.preis; Stand.kauf[p.id] = true; sichern(); [392, 523, 659, 1046].forEach((f, j) => setTimeout(() => ton({ von: f, dauer: .18, laut: .1 }), j * 80)); this.scene.restart();
      }, 21); k.waehlen(!da && reicht); if (!da && !reicht) k.setAlpha(.5);
    });
    schrift(this, bx(330), 496, `Taler gibt es für Aufträge (${LOHN.auftrag} und ${LOHN.meister}), Wünsche (${LOHN.wunsch}),\nErfolge und Applaus bei deiner Show.`, 18, STIL.blass);
    knopf(this, bx(770), 496, bw(230), 56, 'Zur Werkstatt', () => wechsel(this, 'Werkstatt'), 26).waehlen(true);
  }
}

class Malbrett extends Phaser.Scene {
  constructor() { super('Malbrett'); }
  create() {
    menue(this); this.strich = null;
    const X = this.X = 330, Y = this.Y = 285, R = this.R = 205;
    schrift(this, 740, 52, 'Mal deine Form', 40);
    [0, 1, 2].forEach(i => knopf(this, X - 136 + i * 136, 46, 126, 50, `Bild ${i + 1}`, () => { Stand.bilder[Stand.platz] = Stand.bild; Stand.platz = i; Stand.bild = Stand.bilder[i] ?? []; this.scene.restart(); }, 22).waehlen(Stand.platz === i));
    this.add.rectangle(X, Y, R * 2, R * 2, STIL.himmel).setStrokeStyle(3, STIL.kreide);
    this.g = this.add.graphics();
    schrift(this, 740, 120, 'Jeder Punkt wird ein Funke.\nBei mehreren Stoffen bekommt\njeder Strich die nächste Farbe.', 22);
    this.rest = schrift(this, 740, 190, '', 20, STIL.wahl);
    [['Letzten Strich weg', () => Stand.bild.pop()], ['Alles weg', () => { Stand.bild = []; }], ['Smiley', () => { Stand.bild = SMILEY.map(s => [...s]); }]].forEach(([t, tu], i) => knopf(this, 740, 246 + i * 68, 260, 56, t, () => { Stand.bild = [...Stand.bild]; tu(); this.malen(); }, 23));
    knopf(this, 740, 474, 260, 64, 'Fertig', () => { if (!Stand.bild.length) Stand.bild = SMILEY; Stand.bilder[Stand.platz] = Stand.bild; wechsel(this, 'Werkstatt'); }, 28).waehlen(true);
    const E = Phaser.Input.Events, ort = p => ({ x: (p.worldX - X) / R, y: (p.worldY - Y) / R }), drin = p => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
    this.input.on(E.POINTER_DOWN, p => { const o = ort(p); if (drin(o) && this.zahl() < 140) { this.strich = [o]; this.finger = p.id; Stand.bild = [...Stand.bild, this.strich]; this.malen(); } });
    this.input.on(E.POINTER_MOVE, p => {           // gleichmäßige Abstände, damit schnelles Malen keine Lücken lässt
      if (!this.strich || p.id !== this.finger) return;
      const o = ort(p); let l = this.strich.at(-1), d = Math.hypot(o.x - l.x, o.y - l.y);
      while (d >= .09 && drin(o) && this.zahl() < 140) { l = { x: l.x + (o.x - l.x) / d * .09, y: l.y + (o.y - l.y) / d * .09 }; this.strich.push(l); d -= .09; }
      this.malen();
    });
    const los = p => { if (p.id === this.finger) this.strich = null; };
    this.input.on(E.POINTER_UP, los); this.input.on(E.POINTER_UP_OUTSIDE, los);
    this.malen();
  }
  zahl() { return Stand.bild.reduce((n, s) => n + s.length, 0); }
  malen() {
    const g = this.g.clear(), f = huelle(werkPlatz === null ? Stand.werk[Stand.typ] : showStueck(werkPlatz));
    maleBild(g, this.X, this.Y, this.R, Stand.bild, f, 3);
    Stand.bild.forEach((s, i) => { g.fillStyle(f[i % f.length]); for (const p of s) g.fillCircle(this.X + p.x * this.R, this.Y + p.y * this.R, 5); });
    this.rest.setText(`Noch ${Math.max(0, 140 - this.zahl())} Funken übrig`);
  }
}

class Ende extends Phaser.Scene {
  constructor() { super('Ende'); }
  create() {
    kamera(this);
    this.add.rectangle(480, 270, 1300, 900, STIL.papier, .86);
    const fertig = Stand.auftrag >= AUFTRAEGE.length;
    schrift(this, 480, 90, fertig ? 'Feuerwerksmeister!' : 'Was für ein Fest!', 64);
    schrift(this, 480, 200, `${Stand.auftrag} Aufträge geschafft, ${Stand.schuesse} mal gezündet,\n${Stand.haeuser} Gebäude umgepurzelt, ${Stand.krater} Krater gegraben.`, 28);
    schrift(this, 480, 300, fertig ? 'Jedes Element leuchtet in seiner eigenen Farbe. Daran erkennt man\nsogar, woraus die Sterne bestehen.' : `Jetzt beginnt die Meisterprüfung: ${AUFTRAEGE.length - FEST} knifflige Aufträge\nmit Echo, Trommelschlag und deiner eigenen Show.`, 23, STIL.wahl);
    const zu = tu => () => { this.scene.stop(); tu(this.scene.get('Dorf')); };
    knopf(this, 320, 410, 290, 76, fertig ? 'Weiterzünden' : 'Zur Meisterprüfung', zu(d => { d.scene.resume(); d.aufbauen(); }), 28).waehlen(true);
    knopf(this, 640, 410, 290, 76, 'Neues Spiel', zu(d => { Spielstand.aufheben(); Stand = neuesSpiel(); sichern(); d.scene.restart({ los: true }); }), 28);
    schrift(this, 480, 490, 'Feuerwerk baut man nie selbst. Echtes gehört in die Hände von Profis.', 20, STIL.blass);
    const neu = () => this.scene.restart();
    this.scale.on(Phaser.Scale.Events.RESIZE, neu);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, neu));
  }
}
