// Anfahrt auf der Schanzenkurve (ohne Physik-Engine), dann Flug und Aufprall mit Matter.

// Dauerklänge: Motor und Fahrtwind
const Dauer = {
  start() {
    if (this.an || !Klang.ctx) return;
    const c = Klang.ctx, puffer = c.createBuffer(1, c.sampleRate, c.sampleRate), d = puffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.motor = c.createOscillator(); this.motor.type = 'sawtooth'; this.mg = c.createGain(); const tief = c.createBiquadFilter(); tief.frequency.value = 480;
    this.wind = c.createBufferSource(); this.wind.buffer = puffer; this.wind.loop = true; this.wg = c.createGain(); this.wf = c.createBiquadFilter(); this.wf.type = 'bandpass';
    this.mg.gain.value = this.wg.gain.value = 0;
    this.motor.connect(tief).connect(this.mg).connect(c.destination); this.wind.connect(this.wf).connect(this.wg).connect(c.destination);
    this.motor.start(); this.wind.start(); this.an = true;
  },
  setze(motorLaut, hoehe, windLaut) {
    try {
      this.start(); if (!this.an) return;
      const t = Klang.ctx.currentTime, s = Klang.aus ? 0 : 1;
      this.mg.gain.setTargetAtTime(motorLaut * s, t, .05); this.motor.frequency.setTargetAtTime(hoehe, t, .05);
      this.wg.gain.setTargetAtTime(windLaut * s, t, .08); this.wf.frequency.setTargetAtTime(350 + windLaut * 5000, t, .1);
    } catch { /* ohne Ton weiterspielen */ }
  }
};

class Spiel extends Phaser.Scene {
  constructor() { super('Spiel'); }
  create() {
    const { fz, anh, welt } = this.wahl = this.registry.get('wahl') ?? { fz: 0, anh: 0, welt: 0, lack: 0 };
    setzeWelt(welt);
    Object.assign(this, { phase: 'anfahrt', s: SCHANZE.start, v: 0, tempo: 0, schaden: 0, still: 0, seitLandung: 0, schubRest: 0, gasVorher: true, teilchen: [], raeder: [], stuecke: [], weite: 0, landung: '', blick: null, zoom: .8, zeit: 0, tx: null, ty: null, gelenk: null, hupen: 0, warten: 0, kmh: 0, drehung: 0, landeX: 0, steckt: false, lupe: 0, bahn: [], bahnT: 0,
      gang: 1, nadel: 0, zone: null, perfekt: 0, ringe: [], getroffen: 0, saltos: 0, vorrat: 0, schirm: 0 });
    this.neueZone();
    this.auto = baueWagen(FAHRZEUGE[fz], LACKE[this.wahl.lack ?? 0]);
    this.haenger = anh ? baueWagen(ANHAENGER[anh]) : null;
    this.auto.typ = Fortschritt.getunt(this.auto.typ); this.vorrat = this.auto.typ.kann === 'schuss' ? 3 : 1;
    this.wagen = [this.auto, this.haenger].filter(Boolean);
    this.matter.world.setGravity(0, WELT.g); this.matter.world.engine.timing.timeScale = 1;
    this.kulisse(welt);
    this.g = this.add.graphics().setDepth(0);
    this.gf = this.add.graphics().setDepth(5);
    this.schilder();
    const x0 = -1000, teile = 124;                         // dicker Boden, damit nichts durchfällt
    for (let i = 0; i < teile; i++) {
      const x = x0 + i * 300, b = this.matter.add.fromVertices(0, 0, [[{ x, y: boden(x) }, { x: x + 300, y: boden(x + 300) }, { x: x + 300, y: 2000 }, { x, y: 2000 }]], { isStatic: true, friction: 1, frictionStatic: WELT.name === 'Eis' ? .3 : .5, label: 'boden' });
      M.Body.setPosition(b, { x: b.position.x + x - b.bounds.min.x, y: b.position.y + 2000 - b.bounds.max.y });
    }
    this.matter.world.on(Phaser.Physics.Matter.Events.COLLISION_START, e => e.pairs.forEach(p => this.aufprall(p)));
    this.tasten = this.input.keyboard?.addKeys('LEFT,RIGHT,UP,SPACE,A,D,W');
    this.scene.launch('Anzeige'); this.hud = this.scene.get('Anzeige');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.scene.stop('Anzeige'); Dauer.setze(0, 60, 0); });
    this.kHinten.ignore([this.g, this.gf, this.deko]);       // sonst malt die Kulissenkamera sie ein zweites Mal
    this.stelleAufSchanze(); this.kamera(1);
  }

  // ---------- Kulisse ----------
  kulisse(nr) {
    // Nur die Bilder der aktuellen Welt behalten, das spart Speicher auf dem Tablet
    for (const n of this.textures.getTextureKeys()) if (n.startsWith('w-') && !(n.startsWith(`w-${nr}-${H}-`) && n.endsWith(S.id))) this.textures.remove(n);
    const k = n => `w-${nr}-${H}-${n}-${S.id}`, w = WELT;
    // Himmel und Ferne hängen an einer zweiten Kamera ohne Zoom
    const lage = [
      this.add.image(0, 0, textur(this, k('himmel'), BREIT, H, malEbene(w.himmel, 1))).setOrigin(0).setScale(1 / R),
      this.add.tileSprite(0, -20, BREIT * R, (H + 60) * R, textur(this, k('fern'), 1440, H + 60, malEbene(w.fern, .75))).setOrigin(0).setScale(1 / R),
      this.add.image(0, 0, textur(this, k('beweger'), w.beweger.b, w.beweger.h, malEbene(w.beweger.male, .3))).setScale(1 / R),
      this.add.tileSprite(0, -10, BREIT * R, (H + 60) * R, textur(this, k('nah'), 1440, H + 60, malEbene(w.nah, .4))).setOrigin(0).setScale(1 / R)];
    this.lage = lage;
    const hinten = this.add.layer(lage).setDepth(-10), haupt = this.cameras.main;
    this.kHinten = this.cameras.add(0, 0, BREIT * R, H * R).setOrigin(0, 0).setZoom(R);
    this.cameras.cameras.reverse();                        // Kulisse zuerst zeichnen
    haupt.ignore(hinten); this.hinten = hinten;
    // Dinge am Boden, für jede Welt immer gleich verteilt
    w.deko.forEach(([b, h, male], i) => textur(this, k('deko' + i), b, h, malEbene(male, .15), R * .9));
    this.deko = this.add.layer().setDepth(1);
    let x = SCHANZE.kante.x + 160;
    for (let i = 0; x < 30000; i++) {
      const d = wuerfel(i + nr * 31) < .72 ? 0 : 1, m = .85 + .5 * wuerfel(i * 5 + nr);
      this.deko.add(this.add.image(x, boden(x) + 3, k('deko' + d)).setOrigin(.5, 1).setScale(m / (R * .9)));
      x += 170 + 720 * wuerfel(i * 3 + nr);
    }
    if (!w.brett) for (const x of [-620, -430, 330, 720]) this.deko.add(this.add.image(x, SCHANZE.hoehe(x) + 6, k('deko' + (x === -430 ? 1 : 0))).setOrigin(.5, 1).setScale(1 / (R * .9)));
    // Alte Wracks als fertige Bilder
    const wracks = [...(this.registry.get('wracks') ?? []), ...(this.registry.get('teile') ?? [])];
    wracks.filter(q => q.welt === nr).forEach(q => {
      const n = k('wrack' + q.id);
      if (!this.textures.exists(n)) { const g = this.make.graphics({}, false); const b = q.gross ? 400 : 150; zeichne(g, { ...q.wagen, x: b / 2 * R, y: b / 2 * R }, R); g.generateTexture(n, b * R, b * R); g.destroy(); }
      this.deko.add(this.add.image(q.x, q.y, n).setScale(1 / R));
    });
  }
  schilder() {
    const m = WERTE.pxProMeter, k = SCHANZE.kante;
    const n = textur(this, `schild-${H}-${S.id}`, 104, 96, c => { strecke(c, [[52, 40], [52, 94]], 5); druck(c, kasten(4, 4, 92, 44), 'blau', { raster: .4 }); });
    for (let w = 50; w <= 1500; w += w < 600 ? 50 : 100) {
      const x = k.x + w * m, y = boden(x) + 4;
      this.deko.add(this.add.image(x, y, n).setOrigin(.5, 1).setScale(1 / R));
      this.deko.add(schrift(this, x - 2, y - 69, `${w} ${WELT.einheit}`, 30, S.ui.schild));
    }
    const rekord = bestwert(schluessel('weite'));
    for (const [name, w] of [['Ziel', ZIELE[WELT.name].feld], ['Rekord', rekord]]) if (w) {
      const x = k.x + w * m;
      const f = textur(this, `fahne-${name}-${H}-${S.id}`, 150, 170, c => { strecke(c, [[10, 6], [10, 168]], 6); druck(c, [[12, 10], [142, 22], [124, 44], [142, 70], [12, 64]], name === 'Ziel' ? 'papier' : 'gelb', { raster: .4 }); c.fillStyle = name === 'Ziel' && S.art !== 'neon' ? S.ui.tinte : S.ui.fahne; c.font = `700 32px ${S.schrift}`; c.fillText(name, name === 'Ziel' ? 42 : 26, 49); });
      this.deko.add(this.add.image(x, boden(x) + 4, f).setOrigin(.07, 1).setScale(1 / R));
    }
  }
  // Boden und Schanze: nur der sichtbare Teil, als Streifen aus Dreiecken
  streifen(von, bis, hoehe, dick, farbe, tief) {
    const g = this.g, n = Math.max(1, Math.ceil((bis - von) / (16 / this.zoom))), d = (bis - von) / n, rand = 26, linie = [];
    let x = von, y = hoehe(x), r = rand + 7 * Math.sin(x * .021);
    linie.push({ x, y });
    const p = [];
    for (let i = 1; i <= n; i++) { const x2 = von + i * d, y2 = hoehe(x2), r2 = rand + 7 * Math.sin(x2 * .021); p.push([x, y, r, x2, y2, r2]); linie.push({ x: x2, y: y2 }); x = x2; y = y2; r = r2; }
    g.fillStyle(F(tief)); for (const [x, y, , x2, y2] of p) { const u = dick ? y + dick : 3200, u2 = dick ? y2 + dick : 3200; g.fillTriangle(x, y, x2, y2, x, u).fillTriangle(x2, y2, x2, u2, x, u); }
    if (!dick && S.art !== 'blaupause') { g.fillStyle(F(farbe)); for (const [x, y, r, x2, y2, r2] of p) g.fillTriangle(x, y, x2, y2, x, y + r).fillTriangle(x2, y2, x2, y2 + r2, x, y + r); }
    if (!dick && S.art === 'gemalt') {                       // Buntstift: lange schräge Striche
      g.lineStyle(5, num(tief), .4); for (let k = Math.floor(von / 17); k * 17 < bis; k++) { const a = k * 17 + 8 * wuerfel(k), o = hoehe(Math.min(a, bis)) + 24, l = 200 + 260 * wuerfel(k + 9); g.lineBetween(a, o, a - l * .55, o + l); }
      g.lineStyle(4, num(farbe), .6); for (let k = Math.floor(von / 11); k * 11 < bis; k++) { const a = k * 11, o = hoehe(a); g.lineBetween(a, o + 3, a - 12, o + 27); }
    }
    if (!dick && S.art === 'blaupause') { g.lineStyle(2, L('stift'), .7); for (let k = Math.ceil(von / 24); k * 24 < bis; k++) { const a = k * 24, o = hoehe(a); g.lineBetween(a, o, a - 20, o + 20); } }
    if (!dick) this.belag(von, bis, hoehe, farbe, tief);
    if (dick && S.art !== 'druck') kontur(g, linie.map(q => ({ x: q.x, y: q.y + dick })), false, 4, farbe, 1);
    kontur(g, linie, false, S.art === 'neon' ? 5 : 4, farbe, 1);
  }
  // Gras, Steine, Risse: immer an derselben Stelle
  belag(von, bis, hoehe, farbe, tief) {
    const g = this.g, art = WELT.belag, abst = art === 'gras' ? 46 : art === 'flausch' ? 16 : 88;
    for (let k = Math.ceil(von / abst); k * abst < bis; k++) {
      const z = wuerfel(k + 3), x = k * abst + 30 * z, y = hoehe(x);
      if (x > bis || art === 'gras' && z < .3) continue;
      if (art === 'gras') { g.lineStyle(2.4, S.art === 'druck' ? STIL.stift : S.art === 'modern' ? F(tief) : L(farbe)); const h = 9 + 9 * z; g.lineBetween(x, y, x - 5, y - h * .8).lineBetween(x + 3, y, x + 4, y - h).lineBetween(x + 6, y, x + 13, y - h * .7); }
      else if (art === 'flausch') { g.lineStyle(3, F(farbe)).lineBetween(x, y, x - 3 + 6 * z, y - 7); }
      else if (art === 'riss') { g.lineStyle(2, S.art === 'neon' || S.art === 'blaupause' ? L(tief) : F(tief)).lineBetween(x, y + 6, x + 12, y + 13).lineBetween(x + 12, y + 13, x + 8 + 20 * z, y + 21); }
      else { const r = 5 + 9 * z, o = y + 40 + 90 * wuerfel(k + 70); g.fillStyle(S.art === 'neon' || S.art === 'blaupause' ? L(tief) : misch(F(tief), 0x2E2F33, .22), S.art === 'neon' ? .5 : 1).fillEllipse(x, o, r * 2.4, r); if (z > .6) g.fillStyle(F(tief)).fillEllipse(x + 20, y, 20, 12).lineStyle(2, L(tief)).strokeEllipse(x + 20, y, 20, 12); }
    }
  }
  maleBoden() {
    const g = this.g.clear(), w = WELT, k = SCHANZE.kante, halb = BREIT / 2 / this.zoom + 40, l = this.blick.x - halb, r = this.blick.x + halb;
    const xb = w.brett ? l : Math.max(l, k.x - 120);
    if (r > xb) this.streifen(xb, r, boden, 0, w.boden, w.tief);
    const z = ZIELE[w.name], m = WERTE.pxProMeter;          // Zielfeld: Bronze, Silber, Gold
    z.ziel.forEach((q, i) => {
      const a = Math.max(l, k.x + (z.feld - q) * m), b = Math.min(r, k.x + (z.feld + q) * m); if (a >= b) return;
      const p = []; for (let x = a; x < b; x += 40) p.push({ x, y: boden(x) + 7 }); p.push({ x: b, y: boden(b) + 7 });
      g.lineStyle(17, STUFENFARBE[i]).strokePoints(p); if (i === 2) g.lineStyle(3, L('stift')).lineBetween(a, boden(a) - 2, a, boden(a) + 16).lineBetween(b, boden(b) - 2, b, boden(b) + 16);
    });
    if (l < k.x) {
      const bis = Math.min(r, k.x);
      if (w.brett) {                                       // Kinderzimmer: Holzbahn auf Bücherstapeln
        const farben = ['rot', 'blau', 'gelb', 'gruen', 'papier'];
        for (let i = Math.max(-12, Math.floor((l - 200) / 260)); i * 260 < bis - 60; i++) {
          const x = i * 260 + 20, o = Math.max(SCHANZE.hoehe(x), SCHANZE.hoehe(x + 120)) + 22; let y = boden(x + 60) + 2;
          for (let j = 0; y > o; j++) { const h = Math.min(34 + 16 * wuerfel(i * 7 + j), y - o), e = 12 * wuerfel(i + j * 3); y -= h; const f = farben[Math.floor(wuerfel(i * 3 + j * 5) * 5)], v = S.art === 'druck' ? 2 : 0; g.fillStyle(F(f)).fillRect(x + e + v, y + v, 120, h); kontur(g, [{ x: x + e, y }, { x: x + e + 120, y }, { x: x + e + 120, y: y + h }, { x: x + e, y: y + h }], true, 3, f, 1); }
        }
        this.streifen(l, bis, SCHANZE.hoehe, 24, w.rampe, w.rampe);
        g.lineStyle(4, L(w.rampe)).lineBetween(k.x, k.y, k.x - 8, k.y + 24);
      } else {
        this.streifen(l, bis, SCHANZE.hoehe, 0, w.rampe, w.rampeTief);
        if (r > k.x - 200) { kontur(g, [{ x: k.x, y: k.y }, { x: k.x, y: boden(k.x) }], false, 4, w.rampe, 1); g.lineStyle(3, L(w.rampe), .5); for (let y = k.y + 40; y < boden(k.x) - 20; y += 58) g.lineBetween(k.x - 14, y, k.x - 60 - 30 * wuerfel(y), y + 16); }
      }
      g.fillStyle(P('rot')).fillRect(k.x - 5, k.y - 58, 5, 58).fillTriangle(k.x, k.y - 58, k.x + 40, k.y - 45, k.x, k.y - 32).lineStyle(3, L('rot')).strokeTriangle(k.x, k.y - 58, k.x + 40, k.y - 45, k.x, k.y - 32);
    }
  }

  // ---------- Fahren und Fliegen ----------
  stelleAufSchanze() {
    const f = this.auto, h = f.typ.achse[0], v = f.typ.achse.at(-1), a = SCHANZE.bei(this.s), b = SCHANZE.bei(this.s + v - h);
    f.w = Math.atan2(b.y - a.y, b.x - a.x); let o = dreh(-h, 0, f.w); f.x = a.x + o.x; f.y = a.y + o.y;
    if (this.haenger) {                                    // Achse rollt auf der Bahn, Deichsel zeigt zum Haken
      const q = this.haenger, x = q.typ.achse[0], [kx, ky] = q.typ.kupplung, p = inWelt(f, f.haken);
      const c = SCHANZE.bei(this.s - (h - f.haken.x) - (kx - x));
      q.w = Math.atan2(p.y - c.y, p.x - c.x) - Math.atan2(ky, kx - x);
      o = dreh(kx, ky, q.w); q.x = p.x - o.x; q.y = p.y - o.y;
    }
  }
  // Schalten: Die Nadel steigt mit dem Gas. Wer im grünen Bereich kurz loslässt, bekommt einen Schub, sonst bleibt alles wie ohne Schalten.
  neueZone() { this.zone = { m: zufall(.62, .84), b: [.26, .22, .19][this.gang - 1] }; }
  schalte(gas, dt) {
    if (gas) this.nadel = Math.min(1, this.nadel + dt / WERTE.gangzeit);
    if (gas || !this.gasVorher || this.gang > 3 || this.nadel < .3) return;
    const d = Math.abs(this.nadel - this.zone.m) - this.zone.b / 2, gut = d <= 0 ? 1 : d < .1 ? .4 : 0;
    this.v += gut * WERTE.schaltKick * Math.sqrt(WELT.g);
    if (gut === 1) { this.perfekt++; this.hud.plopp(this.perfekt === 3 ? 'Perfekte Anfahrt!' : 'Perfekt geschaltet!', 1); for (let i = 0; i < 5; i++) this.flamme(1); ton({ von: 420 + 110 * this.gang, bis: 840 + 220 * this.gang, dauer: .2 }); if (!RUHIG) this.cameras.main.shake(110, .004); }
    else if (gut) { this.hud.plopp('Gut geschaltet'); ton({ von: 420, bis: 560, dauer: .12 }); }
    else { this.hud.plopp(this.nadel < this.zone.m ? 'Zu früh!' : 'Zu spät!'); ton({ form: 'rauschen', dauer: .12, laut: .1 }); }
    this.gang++; this.nadel = 0; if (this.gang < 4) this.neueZone();
  }
  // Drei Ringe auf einer Bahn, die man mit der Fähigkeit des Fahrzeugs wirklich fliegen kann
  setzeRinge() {
    const t = this.auto.typ, g = 1000 * WELT.g, lang = 1 / Math.sqrt(WELT.g), w = zufall(-.75, .1), ab = zufall(.25, .7) * lang, bahn = [];
    let { x, y } = this.auto, vx = Math.cos(this.startW) * this.v, vy = Math.sin(this.startW) * this.v, n = 0;
    for (let z = 0; z < 20 && y < boden(x) - 90; z += .02) {
      if (t.kann === 'schub' && z > ab && z < ab + .7) { vx += Math.cos(w) * t.kraft * .02; vy += Math.sin(w) * t.kraft * .02; }
      if (t.kann === 'abwurf' && z > ab && !n) { n = 1; vx += Math.cos(w - .3) * t.kraft; vy += Math.sin(w - .3) * t.kraft; }
      if (t.kann === 'schuss' && n < 3 && z > ab + n * .25 * lang) { n++; vx += Math.cos(w) * t.kraft; vy += Math.sin(w) * t.kraft; }
      vy += g * .02; x += vx * .02; y += vy * .02; bahn.push({ x, y });
    }
    this.ringe = [.32, .58, .82].map(q => ({ ...bahn[Math.floor(q * (bahn.length - 1))], da: 1, t: 0 }));
  }
  pruefeRinge(dt) {
    const f = this.auto;
    for (const q of this.ringe) {
      q.t += dt; if (!q.da || Math.hypot(q.x - f.x, q.y - f.y) > WERTE.ringRadius) continue;
      q.da = 0; q.t = 0; this.getroffen++; const alle = this.getroffen === 3;
      this.hud.plopp(alle ? `Alle Ringe! +${WERTE.ringPunkte + WERTE.ringBonus}` : `Ring! +${WERTE.ringPunkte}`, 1);
      [0, 4, 7].forEach((v, i) => this.time.delayedCall(i * 60, () => ton({ von: (440 + 150 * this.getroffen) * 2 ** (v / 12), dauer: .15 })));
      for (let i = 0; i < 14; i++) this.teilchen.push({ x: q.x, y: q.y, vx: zufall(-300, 500), vy: zufall(-400, 250), r: zufall(5, 11), rest: zufall(.3, .8), f: STIL.gelb, schwer: 1 });
    }
  }
  maleRinge(g) {
    const r = WERTE.ringRadius, flug = this.phase === 'flug';
    for (const q of this.ringe) {
      const an = Math.min(1, q.t * 5), weg = q.da ? 0 : q.t * 3; if (weg >= 1 || q.da && !flug) continue;
      const h = (r - 14) * (.4 + .6 * an) * (1 + weg), b = h * .42;
      g.lineStyle(16, L('stift'), 1 - weg).strokeEllipse(q.x, q.y, b * 2, h * 2).lineStyle(9, S.art === 'neon' ? 0xFFD447 : STIL.gelb, 1 - weg).strokeEllipse(q.x, q.y, b * 2, h * 2);
    }
  }
  // Fähigkeit im Flug: Schub, Ziegel abwerfen, Müll schießen oder Fallschirm. Danach hupt es.
  faehigkeit() {
    const f = this.auto, t = f.typ, b = f.body, h = this.hud;
    if (!this.vorrat) return this.hupe();
    this.vorrat--;
    if (t.kann === 'schub') { this.schubRest = .7; if (Math.cos(b.angle) < -.6) h.melde(Erfolge.melde('falsch')); ton({ form: 'rauschen', dauer: .7, laut: .3 }); ton({ von: 90, bis: 240, dauer: .7, form: 'sawtooth', laut: .1 }); }
    else if (t.kann === 'schirm') {
      if (WELT.name === 'Mond') { h.plopp('Keine Luft auf dem Mond!'); ton({ von: 500, bis: 120, dauer: .5 }); this.schirm = -1; }
      else { this.schirm = .01; ton({ form: 'rauschen', dauer: .35, laut: .25 }); h.plopp('Fallschirm!'); }
    } else {                                               // Rückstoß: Ladung fliegt weg, das Fahrzeug in die Gegenrichtung
      const wurf = t.kann === 'abwurf', w = b.angle - (wurf ? .75 : 0), v = M.Body.getVelocity(b), rx = Math.cos(w), ry = Math.sin(w);
      M.Body.setVelocity(b, { x: v.x + rx * t.kraft / 60, y: v.y + ry * t.kraft / 60 });
      const p = inWelt(f, { x: -90, y: wurf ? 10 : -25 }), ladung = f.teile.find(q => q.ladung);
      for (let i = 0; i < (wurf ? 26 : 9); i++) this.teilchen.push({ x: p.x + zufall(-20, 20), y: p.y + zufall(-20, 20), vx: v.x * 60 - rx * zufall(500, 1100) + zufall(-120, 120), vy: v.y * 60 - ry * zufall(500, 1100) + zufall(-120, 120), r: zufall(9, wurf ? 15 : 19), rest: zufall(1.2, 2), f: STIL[ladung?.f ?? (wurf ? 'rot' : 'stift')], schwer: 1 });
      if (!this.vorrat) f.teile = f.teile.filter(q => !q.ladung);
      h.plopp(wurf ? 'Rückstoß!' : `Rückstoß ${3 - this.vorrat}`); ton({ form: 'rauschen', dauer: .3, laut: .35 }); ton({ von: 170, bis: 50, dauer: .25, form: 'square', laut: .15 }); if (!RUHIG) this.cameras.main.shake(120, .005);
    }
    h.kannWeg(this.vorrat);
  }
  // Luftwiderstand am Schirm: bremst stark gegen die Fahrtrichtung und stellt das Fahrzeug gerade
  bremseSchirm(dt) {
    this.schirm = Math.min(1, this.schirm + dt * 2.6); const b = this.auto.body, v = M.Body.getVelocity(b), tempo = Math.hypot(v.x, v.y) * 60, soll = 330 / Math.sqrt(this.auto.typ.kraft);
    const a = Math.min(3200, 1000 * WELT.g * (tempo / soll) ** 2) * this.schirm * dt, k = Math.max(0, 1 - a / Math.max(1, tempo));
    M.Body.setVelocity(b, { x: v.x * k, y: v.y * k });
    M.Body.setAngularVelocity(b, (M.Body.getAngularVelocity(b) * 60 * Math.exp(-3 * dt) - Phaser.Math.Angle.Wrap(b.angle) * 7 * dt) / 60);
  }
  maleSchirm(g) {
    if (this.schirm <= 0 || this.phase !== 'flug') return;
    const f = this.auto, v = M.Body.getVelocity(f.body), l = Math.hypot(v.x, v.y) || 1, q = this.schirm, w = Math.atan2(-v.y / l, -v.x / l), r = 74 * q, o = { x: f.x, y: f.y - 20 };
    const punkt = (a, m) => ({ x: o.x + Math.cos(w) * 130 * q + Math.cos(w + a) * m, y: o.y + Math.sin(w) * 130 * q + Math.sin(w + a) * m });
    const p = Array.from({ length: 13 }, (_, i) => punkt(-1.6 + 3.2 * i / 12, r));
    g.lineStyle(2, L('stift')); for (const i of [0, 4, 8, 12]) g.lineBetween(o.x, o.y, p[i].x, p[i].y);
    g.fillStyle(F('papier')).fillPoints(p, true).fillStyle(F('rot')).fillPoints([...p.slice(3, 10), punkt(0, 0)], true); kontur(g, p, true, 3, 'rot', 1);
  }
  abheben() {
    this.phase = 'flug'; this.hud.imFlug();
    const w = this.startW = this.auto.w;
    for (const f of this.wagen) {
      zentriere(f);
      const b = f.body = this.matter.add.fromVertices(f.x, f.y, [huelle(f)], { friction: .75 * WELT.reibung, frictionStatic: .5 * WELT.reibung, frictionAir: 0, restitution: .12, density: f === this.auto ? .001 : .0004, collisionFilter: { group: -1 }, label: 'fahrzeug' });
      b.wagen = f; M.Body.setAngle(b, f.w);
      M.Body.setVelocity(b, { x: Math.cos(w) * this.v / 60, y: Math.sin(w) * this.v / 60 });
      M.Body.setAngularVelocity(b, .006);
    }
    if (this.haenger) {
      const a = this.auto, q = this.haenger;
      this.gelenk = this.matter.add.constraint(a.body, q.body, 0, .8, { pointA: dreh(a.haken.x, a.haken.y, a.w), pointB: dreh(q.kupplung.x, q.kupplung.y, q.w), damping: .1 });
    }
    this.setzeRinge(); ton({ von: 500, bis: 180, dauer: .5, laut: .08 });
  }
  aufprall({ bodyA, bodyB, collision }) {
    const b = [bodyA, bodyB].find(q => q.wagen), f = b?.wagen;
    if (!f || this.phase === 'fertig' || b.isStatic) return;
    const n = collision.normal.y > 0 ? { x: -collision.normal.x, y: -collision.normal.y } : { ...collision.normal };
    const k = collision.supports[0], v = M.Body.getVelocity(b), o = M.Body.getAngularVelocity(b);
    const tempo = -((v.x - o * (k.y - b.position.y)) * n.x + (v.y + o * (k.x - b.position.x)) * n.y);
    const erster = f.erster; f.erster = false;
    if (erster && f === this.auto) { this.phase = 'boden'; this.schubRest = 0; this.drehung = Math.abs(b.angle - this.startW); this.landeX = b.position.x; this.hud.gelandet(); }
    // Bei mehreren Treffern im selben Moment zählt nur der stärkste
    if (tempo >= 4 && (!f.stoss || tempo > f.stoss.tempo)) f.stoss = { n, tempo, x: k.x, y: k.y, erster: erster || f.stoss?.erster };
  }
  verarbeiteStoss(f) {
    const { n, tempo, x, y, erster } = f.stoss, b = f.body, auto = f === this.auto;
    f.stoss = null;
    const nase = Math.abs(Phaser.Math.Angle.Wrap(f.w - Math.PI / 2));
    const steckt = auto && erster && nase < WERTE.nasenWinkel && tempo > 9;
    // Federung: Wer beim ersten Aufsetzen gerade auf den Rädern steht, macht viel weniger kaputt
    const gerade = erster && Math.cos(f.w) > .85 ? grenze(.5 + 2.2 * Math.abs(Phaser.Math.Angle.Wrap(f.w)), .5, 1) : 1;
    if (auto && gerade < .62) this.hud.plopp('Saubere Landung!');
    f.schaden = Math.min(100, f.schaden + gerade * (tempo - 3) * (steckt ? 3.6 : 2.2) / f.typ.robust * (auto ? 1 : .6));
    this.schaden = this.wagen.reduce((s, q) => s + q.schaden, 0);
    if (this.gelenk && (steckt || tempo > WERTE.kupplungReisst)) { this.matter.world.removeConstraint(this.gelenk); this.gelenk = null; ton({ von: 900, bis: 300, dauer: .1, form: 'square', laut: .1 }); }
    if (steckt) f.w = Math.PI / 2 + Phaser.Math.Angle.Wrap(f.w - Math.PI / 2) * .5;
    f.x = b.position.x; f.y = b.position.y;
    const ladung = f.teile.find(t => t.ladung && !t.offen);
    if (ladung && tempo > 7) {                             // Ziegel, Heu, Koffer und Müll fliegen raus
      const v = M.Body.getVelocity(b), farbe = ladung.f;
      ladung.p.forEach(p => { const q = inWelt(f, p); this.teilchen.push({ x: q.x, y: q.y, vx: v.x * 50 + zufall(-160, 260), vy: zufall(-820, -260), r: zufall(9, 16), rest: zufall(1.4, 2.4), f: STIL[farbe], schwer: 1 }); });
      f.teile = f.teile.filter(t => !t.ladung);
    }
    const v0 = M.Body.getVelocity(b);
    if (tempo > 5) for (const q of brichAb(f, tempo > 20 ? 4 : tempo > 13 ? 3 : tempo > 8 ? 2 : 1, { x, y })) {
      q.k = this.matter.add.fromVertices(q.x, q.y, [M.Vertices.hull(q.teile[0].p.map(p => ({ ...p })))], { restitution: .35, friction: .5 * WELT.reibung, density: .0005, collisionFilter: { group: -1 }, label: 'teil' });
      M.Body.setAngle(q.k, q.w); M.Body.setVelocity(q.k, { x: v0.x * zufall(.3, 1) + zufall(-4, 4), y: -zufall(5, 14) * Math.sqrt(WELT.g) }); M.Body.setAngularVelocity(q.k, zufall(-.3, .3));
      this.stuecke.push(q);
    }
    if (tempo > 9) for (const t of f.teile) if (t.f === 'glas') {      // Scheiben zersplittern
      t.f = 'stift'; const p = inWelt(f, t.p[0]);
      for (let i = 0; i < 9; i++) this.teilchen.push({ x: p.x + zufall(-10, 20), y: p.y, vx: v0.x * 40 + zufall(-200, 260), vy: zufall(-520, -60), r: zufall(4, 9), rest: zufall(.8, 1.8), f: STIL.glas, schwer: 1 });
    }
    verforme(f, n, tempo); const c = zentriere(f);
    M.Body.setVertices(b, huelle(f).map(p => dreh(p.x, p.y, f.w)));
    M.Body.setPosition(b, { x: f.x, y: f.y });
    if (this.gelenk) { const p = auto ? this.gelenk.pointA : this.gelenk.pointB; p.x -= c.x; p.y -= c.y; }
    if (steckt) {
      const unten = Math.max(...b.vertices.map(p => p.y));
      M.Body.setPosition(b, { x: f.x, y: f.y + boden(x) + 8 - unten }); M.Body.setStatic(b, true);
      this.landung = 'Steckt auf der Nase!'; this.steckt = true;
    }
    if (erster && Math.cos(f.w) > .85 && !steckt) {        // sauber auf den Rädern: rollt aus statt sich zu überschlagen
const v = M.Body.getVelocity(b);                      // ab hier rollt es auf einer festen Bahn, damit es an keiner Bodenkante hängen bleibt
      f.rollt = true; f.v = v.x * 60; f.huepf = 0; f.hv = -tempo * 60 * .16;
      f.tief = Math.max(...huelle(f).map(p => p.y)); M.Body.setStatic(b, true);
    }
    if (f.schaden > 45 && f.raeder.length > 1 && !steckt) this.radAb(f);
    const stark = grenze(tempo / 25, .2, 1), farbe = STIL[f.farbe ?? 'papier'];
    for (let i = 0; i < 34 * stark; i++) this.teilchen.push({ x, y, vx: zufall(-420, 520), vy: zufall(-760, -80) * stark, r: zufall(4, 13), rest: zufall(.5, 1.3), f: Math.random() < .4 ? farbe : Math.random() < .4 ? STIL.stift : WELT.staub, schwer: 1 });
    for (let i = 0; i < 12 * stark; i++) this.teilchen.push({ x: x + zufall(-40, 40), y, vx: zufall(-260, 260), vy: zufall(-120, -10), r: zufall(14, 34), rest: zufall(.3, .7), f: WELT.staub, wolke: 1 });
    ton({ form: 'rauschen', dauer: .5 * stark, laut: .4 * stark }); ton({ von: 120, bis: 35, dauer: .35, form: 'square', laut: .2 * stark }); ton({ von: 1900, bis: 700, dauer: .16, form: 'square', laut: .05 * stark });
    if (!RUHIG) this.cameras.main.shake(260 * stark, .014 * stark);
    if (auto && erster && tempo > 11) { this.lupe = .75; this.matter.world.engine.timing.timeScale = .3; }   // Zeitlupe, damit man die Teile fliegen sieht
    if (tempo > 9 && auto) { this.matter.world.pause(); this.time.delayedCall(WERTE.zeitstopp, () => this.matter.world.resume()); }
  }
  radAb(f) {
    const r = f.raeder.pop(), p = inWelt(f, r), v = M.Body.getVelocity(f.body);
    const k = this.matter.add.circle(p.x, p.y - 12, r.r, { restitution: .6, friction: .4, collisionFilter: { group: -1 }, label: 'rad' });
    M.Body.setVelocity(k, { x: v.x * 1.1 + 3, y: -9 }); this.raeder.push({ k, r: r.r });
  }
  hupe() { if (++this.hupen === 6) this.hud.melde(Erfolge.melde('hupe')); ton({ von: 330, dauer: .28, form: 'square', laut: .1 }); ton({ von: 415, dauer: .28, form: 'square', laut: .1 }); }

  update(_, ms) {
    if (this.lupe > 0) { this.lupe -= ms / 1000; if (this.lupe <= 0) this.matter.world.engine.timing.timeScale = 1; }
    const dt = Math.min(ms, 50) / 1000 * (this.lupe > 0 ? .3 : 1), T = this.tasten, f = this.auto, t = f.typ, h = this.hud;
    this.zeit += dt; this.kmh = Math.max(this.kmh, this.tempo / WERTE.pxProMeter * 3.6);
    if (f.farbe === 'regen') regenbogen();
    const gas = !!(T?.SPACE.isDown || T?.UP.isDown || T?.W.isDown || h.gas), neu = gas && !this.gasVorher;
    const x = (T?.RIGHT.isDown || T?.D.isDown || h.x > 0 ? 1 : 0) - (T?.LEFT.isDown || T?.A.isDown || h.x < 0 ? 1 : 0);
    if (this.phase === 'anfahrt') {
      this.schalte(gas, dt);
      this.v += (1000 * WELT.g * Math.sin(f.w) + (gas ? t.gas * (this.haenger?.typ.bremse ?? 1) : 0) - this.v * .1) * dt;
      const oben = this.s < SCHANZE.start + 300;
      if (!gas && oben && Math.abs(f.w) < .16) this.v *= 1 - Math.min(1, 3 * dt);   // oben steht man ohne Gas
      this.s += this.v * dt;
      if (oben && !gas && this.v < 5) { const w = this.warten; this.warten += dt; if (w < 15 && this.warten >= 15) h.melde(Erfolge.melde('angst')); }
      if (this.s < SCHANZE.start) { this.s = SCHANZE.start; this.v = Math.max(0, this.v); }
      this.wagen.forEach(q => q.raeder.forEach(r => r.roll += this.v * dt / r.r));
      this.stelleAufSchanze(); this.tempo = Math.abs(this.v);
      if (gas) t.kann === 'schub' ? this.flamme(.5) : this.qualm();
      Dauer.setze(gas ? .09 : .045, (42 + this.gang * 9 + this.nadel * 62) * t.ton + (gas ? 14 : 0), this.tempo / 1600 * .03);
      if (this.s - t.achse[0] >= SCHANZE.L - 4) this.abheben();
    } else {
      const b = f.body;
      for (const q of this.wagen) if (q.stoss) this.verarbeiteStoss(q);
      if (this.phase === 'flug') {
        const w = M.Body.getAngularVelocity(b) * 60;
        if (x) M.Body.setAngularVelocity(b, grenze(w + x * WERTE.drehen * t.wendig * (this.gelenk ? this.haenger.typ.wendig : 1) * dt * 60, -WERTE.drehMax, WERTE.drehMax) / 60);
        if (neu) this.faehigkeit();
        if (this.schubRest > 0) {
          this.schubRest -= dt;
          const v = M.Body.getVelocity(b), a = t.kraft * dt / 60;
          M.Body.setVelocity(b, { x: v.x + Math.cos(b.angle) * a, y: v.y + Math.sin(b.angle) * a }); this.flamme(1);
        }
        if (this.schirm > 0) this.bremseSchirm(dt);
        const s = Math.floor((Math.abs(b.angle - this.startW) + .5) / (2 * Math.PI));
        if (s > this.saltos) { this.saltos = s; h.plopp(`${s > 1 ? s + '. ' : ''}Salto! +${WERTE.saltoPunkte}`, 1); ton({ von: 500 + 90 * s, bis: 900 + 90 * s, dauer: .22 }); }
        this.pruefeRinge(dt);
      }
      let ruhig = true;
      for (const q of this.wagen) {
        q.x = q.body.position.x; q.y = q.body.position.y; q.w = q.body.angle;
        const v = q.rollt ? { x: q.v / 60, y: 0 } : q.body.isStatic ? { x: 0, y: 0 } : M.Body.getVelocity(q.body), tempo = Math.hypot(v.x, v.y) * 60;
        if (q === f) this.tempo = tempo;
        if (tempo > 25) ruhig = false;
        if (q.rollt) {                                     // Federung: hält auf den Rädern, solange es nicht zu schief steht
          const steil = (boden(q.x + 20) - boden(q.x - 20)) / 40, brems = WERTE.rollen * WELT.reibung * WELT.g * 1000 * dt;
          q.v += steil * 1000 * WELT.g * dt; q.v = Math.abs(q.v) <= brems ? 0 : q.v - Math.sign(q.v) * brems;
          q.hv += 1000 * WELT.g * dt; q.huepf = Math.min(0, q.huepf + q.hv * dt); if (q.huepf === 0) q.hv = q.hv > 90 ? -q.hv * .3 : 0;
          q.x += q.v * dt; q.w += Phaser.Math.Angle.Wrap(Math.atan(steil) - q.w) * (1 - Math.exp(-9 * dt)); q.y += (boden(q.x) - q.tief + 1 + q.huepf - q.y) * (1 - Math.exp(-25 * dt));
          M.Body.setPosition(q.body, { x: q.x, y: q.y }); M.Body.setAngle(q.body, q.w);
          q.raeder.forEach(r => r.roll += q.v * dt / r.r);
          if (tempo > 200 && Math.random() < dt * 26) this.teilchen.push({ x: q.x - 40, y: boden(q.x - 40), vx: zufall(-60, 60), vy: zufall(-90, -20), r: zufall(8, 20), rest: .5, f: WELT.staub, wolke: 1 });
        }
      }
      this.weite = Math.max(0, (f.x - SCHANZE.kante.x) / WERTE.pxProMeter);
      Dauer.setze(0, 60, this.phase === 'fertig' ? 0 : Math.min(.1, this.tempo / 2000 * .1));
      if (this.phase === 'boden') {
        this.seitLandung += dt; this.still = ruhig ? this.still + dt : 0;
        if (this.seitLandung > 3) for (const q of this.wagen) if (!q.body.isStatic && !q.rollt) {   // langes Weiterpurzeln ausbremsen
          const v = M.Body.getVelocity(q.body); M.Body.setVelocity(q.body, { x: v.x * Math.exp(-.8 * dt), y: v.y }); M.Body.setAngularVelocity(q.body, M.Body.getAngularVelocity(q.body) * Math.exp(-1.6 * dt));
        }
        if (this.still > .5 || this.seitLandung > (WELT.name === 'Eis' ? 15 : WERTE.maxZeit) / Math.sqrt(WELT.g)) this.fertig();
      }
      if (this.phase !== 'flug' && f.schaden > 40 && Math.random() < dt * 7) this.teilchen.push({ x: f.x + zufall(-20, 20), y: f.y - 14, vx: zufall(10, 40), vy: zufall(-110, -60), r: zufall(8, 20), rest: 1.3, f: STIL.grau, rauch: 1 });
    }
    this.gasVorher = gas;
    this.kamera(dt); this.maleBoden();
    const g = this.gf.clear();
    for (const q of this.wagen) { const luft = this.phase === 'anfahrt' ? 0 : boden(q.x) - q.y, a = grenze(1 - luft / 900, 0, 1); if (a > 0 && this.phase !== 'anfahrt') g.fillStyle(S.art === 'neon' ? knallig(num(q.farbe ?? 'papier')) : 0x1D2030, S.art === 'neon' ? .16 * a : .28 * a).fillEllipse(q.x, boden(q.x) + 9, 150 * (.5 + .5 * a), 13); }
    this.bewegeTeilchen(g, dt);
    if (this.tempo > 1100 && this.phase !== 'boden' && S.art !== 'blaupause') {   // Fahrtwind
      const v = this.phase === 'anfahrt' ? { x: Math.cos(f.w), y: Math.sin(f.w) } : (q => ({ x: q.x * 60 / this.tempo, y: q.y * 60 / this.tempo }))(M.Body.getVelocity(f.body)), t = Math.floor(this.zeit * 14);
      g.lineStyle(3, S.art === 'neon' ? 0x7FE3F5 : WELT.name === 'Mond' && S.art !== 'gemalt' ? 0xF3EEDF : misch(S.ui.stift, 0xFFFFFF, .35), .5 * grenze((this.tempo - 1100) / 500, 0, 1));
      for (let i = 0; i < 5; i++) { const q = (wuerfel(t + i * 9) - .5) * 150, z = -70 - 170 * wuerfel(t * 2 + i), l = 40 + 70 * wuerfel(t + i); g.lineBetween(f.x + v.x * z - v.y * q, f.y + v.y * z + v.x * q, f.x + v.x * (z - l) - v.y * q, f.y + v.y * (z - l) + v.x * q); }
    }
    this.maleRinge(g); this.maleSchirm(g);
    if (Fortschritt.brille) this.messung(g, dt); else if (this.tx) { this.tx.setVisible(false); this.ty.setVisible(false); }
    if (this.haenger) zeichne(g, this.haenger);
    zeichne(g, f);
    for (const q of this.stuecke) { q.x = q.k.position.x; q.y = q.k.position.y; q.w = q.k.angle; zeichne(g, q); }
    for (const { k, r } of this.raeder) zeichneRad(g, k.position.x, k.position.y, r, k.angle);
  }
  // Messbrille: Flugbahn und Geschwindigkeit in x- und y-Richtung wie im Physikheft
  messung(g, dt) {
    const f = this.auto, flug = this.phase === 'flug', m = 1 / this.zoom, dunkel = S.art === 'blaupause' || S.art === 'neon', c = dunkel ? 0xFFB057 : 0xC4301C, rand = dunkel ? 0x173767 : 0xFFFFFF;
    if (flug && (this.bahnT -= dt) <= 0) { this.bahnT = .1; this.bahn.push({ x: f.x, y: f.y }); }
    for (const p of this.bahn) { if (!dunkel) g.fillStyle(rand).fillCircle(p.x, p.y, 6 * m); g.fillStyle(c).fillCircle(p.x, p.y, 4 * m); }
    if (!this.tx) { [this.tx, this.ty] = [0, 1].map(() => schrift(this, 0, 0, '', 26, hex(c)).setDepth(9).setStroke(hex(rand), 6)); this.kHinten.ignore([this.tx, this.ty]); }
    this.tx.setVisible(flug); this.ty.setVisible(flug); if (!flug) return;
    const v = M.Body.getVelocity(f.body), pfeil = (dx, dy) => {
      const l = Math.hypot(dx, dy); if (l < 8 * m) return; const a = dx / l, b = dy / l, x = f.x + dx, y = f.y + dy;
      if (!dunkel) g.lineStyle(9 * m, rand).lineBetween(f.x, f.y, x - a * 8 * m, y - b * 8 * m);
      g.lineStyle(4 * m, c).lineBetween(f.x, f.y, x - a * 10 * m, y - b * 10 * m).fillStyle(c).fillTriangle(x, y, x - a * 16 * m - b * 8 * m, y - b * 16 * m + a * 8 * m, x - a * 16 * m + b * 8 * m, y - b * 16 * m - a * 8 * m);
    }, px = v.x * 6 * m, py = v.y * 6 * m, z = w => Math.round(Math.abs(w) * 60 / WERTE.pxProMeter);
    pfeil(px, 0); pfeil(0, py);
    this.tx.setText(`vx = ${z(v.x)} ${WELT.einheit}/s`).setScale(m).setPosition(f.x + px + 70 * m, f.y - 16 * m); this.ty.setText(`vy = ${z(v.y)} ${WELT.einheit}/s`).setScale(m).setPosition(f.x - 74 * m, f.y + (v.y < 0 ? Math.min(py, -62 * m) : Math.max(py, 62 * m)));
  }
  flamme(stark) {
    const f = this.auto, r = dreh(-1, 0, f.w), v = this.phase === 'anfahrt' ? this.tempo : this.tempo * .8;
    if (this.teilchen.length < 220) for (const d of f.duesen) {
      const p = inWelt(f, d);
      this.teilchen.push({ x: p.x, y: p.y, vx: r.x * (300 - v) + zufall(-50, 50), vy: r.y * (300 - v) + zufall(-50, 50), r: zufall(7, 14) * (.6 + stark * .9), rest: .3 * stark + .1, f: Math.random() < .5 ? STIL.rot : STIL.gelb });
      if (stark === 1) this.teilchen.push({ x: p.x, y: p.y, vx: r.x * 60 + zufall(-30, 30), vy: r.y * 60 + zufall(-30, 30), r: zufall(10, 22), rest: 1.1, f: STIL.papier, rauch: 1 });
    }
  }
  qualm() { if (Math.random() < .4) { const p = inWelt(this.auto, this.auto.duesen[0]); this.teilchen.push({ x: p.x, y: p.y, vx: zufall(-60, 20), vy: zufall(-120, -50), r: zufall(6, 13), rest: .7, f: STIL.grau, rauch: 1 }); } }
  bewegeTeilchen(g, dt) {
    this.teilchen = this.teilchen.filter(t => (t.rest -= dt) > 0);
    for (const t of this.teilchen) {
      if (t.schwer) t.vy += 1000 * WELT.g * dt;
      t.x += t.vx * dt; t.y += t.vy * dt;
      if (t.schwer && t.y > boden(t.x)) { t.y = boden(t.x); t.vy *= -.35; t.vx *= .6; }
      const r = t.r * Math.min(1, t.rest * 4);
      if (t.wolke && (S.art === 'neon' || S.art === 'blaupause')) { g.lineStyle(2, L(t.f), Math.min(.6, t.rest * 1.6)).strokeCircle(t.x, t.y, r); continue; }
      if (t.wolke) { g.fillStyle(P(t.f), Math.min(.6, t.rest * 1.4)).fillCircle(t.x, t.y, r); continue; }
      g.fillStyle(P(t.f), t.rauch ? Math.min(.7, t.rest) : 1);
      t.schwer ? g.fillTriangle(t.x - r, t.y, t.x + r, t.y - r * .4, t.x + r * .2, t.y - r) : g.fillCircle(t.x, t.y, t.rauch ? t.r * (1.8 - t.rest * .6) : r);
    }
  }
  kamera(dt) {
    const c = this.cameras.main, f = this.auto, luft = this.phase !== 'anfahrt', unten = this.phase === 'boden' || this.phase === 'fertig', a = 1 - Math.exp(-5 * dt);
    const hoch = Math.max(0, boden(f.x) - f.y);
    const zoom = this.lupe > 0 ? 1.3 : luft ? grenze(H * .74 / (hoch + 240), RX > 40 ? .56 : .43, unten ? .92 : .95) : .85 - .25 * grenze(this.tempo / 1500, 0, 1);
    this.zoom += (zoom - this.zoom) * (this.lupe > 0 ? .12 : a * .7);
    const zx = f.x + (unten ? 60 : 200 + this.tempo * .08);
    const zy = this.phase === 'fertig' ? f.y - H * .1 / this.zoom : luft ? Math.min(f.y + hoch * .5 - 20, f.y + H * .27 / this.zoom) : f.y + 40;
    if (!this.blick) { this.blick = { x: zx, y: zy }; this.zoom = zoom; }
    this.blick.x += (zx - this.blick.x) * a; this.blick.y += (zy - this.blick.y) * a;
    this.blick.x = Math.max(this.blick.x, f.x - 330 / this.zoom);
    this.blick.y = grenze(this.blick.y, f.y - H * .3 / this.zoom, f.y + H * .36 / this.zoom);
    c.setZoom(this.zoom * R).centerOn(this.blick.x, this.blick.y);
    const [, fern, bew, nah] = this.lage, tief = grenze((this.blick.y - 500) * .03, -20, 20), o = WELT.beweger.ort(this.zeit, H);
    fern.tilePositionX = this.blick.x * .05 * R; nah.tilePositionX = this.blick.x * .14 * R;
    fern.y = -20 - tief * .5; nah.y = -20 - tief; bew.setPosition(o.x, o.y).setRotation(o.w ?? 0);
  }
  fertig() {
    this.phase = 'fertig';
    const f = this.auto, oben = Math.cos(f.w), { fz, welt } = this.wahl;
    this.landung ||= oben > .5 ? 'Steht auf den Rädern' : oben < -.5 ? 'Liegt auf dem Dach' : Math.sin(f.w) > 0 ? 'Steht auf der Nase' : 'Steht auf dem Heck';
    const weite = Math.round(this.weite), schaden = Math.round(this.schaden), saltos = Math.floor((this.drehung + .5) / (2 * Math.PI)), ringe = this.getroffen;
    const punkte = weite + schaden * WERTE.schadenPunkte + saltos * WERTE.saltoPunkte + ringe * WERTE.ringPunkte + (ringe > 2 ? WERTE.ringBonus : 0);
    const alt = bestwert(schluessel('punkte')), best = bestwert(schluessel('punkte'), punkte);
    bestwert(schluessel('weite'), weite); bestwert('rocketcar-fz-' + fz, punkte);
    // Alles bleibt liegen: Wracks und abgebrochene Teile
    const id = this.registry.inc('sprung').get('sprung'), merke = (q, i, gross) => ({ welt, id: `${id}-${i}`, gross, x: q.x, y: q.y, wagen: { w: q.w, teile: q.teile, raeder: q.raeder } });
    this.registry.set('wracks', [...(this.registry.get('wracks') ?? []), ...this.wagen.map((q, i) => merke(q, i, true))].slice(-WERTE.wracks));
    const klein = [...this.stuecke, ...this.raeder.map(({ k, r }) => ({ x: k.position.x, y: k.position.y, w: k.angle, teile: [], raeder: [{ x: 0, y: 0, r, roll: 0 }] }))];
    this.registry.set('teile', [...(this.registry.get('teile') ?? []), ...klein.map((q, i) => merke(q, 't' + i, false))].slice(-WERTE.teile));
    [400, 500, 600, 800].forEach((v, i) => (i < 3 || punkte > alt) && this.time.delayedCall(i * 90, () => ton({ von: v, dauer: .16 })));
    const m = WERTE.pxProMeter, pinguin = WELT.name === 'Eis' && this.deko.list.some(d => d.texture?.key.includes('-deko0-') && Math.abs(d.x - f.x) < 75);
    const daten = { weite, perfekt: this.perfekt, ringe, schaden, punkte, pinguin, schadenAuto: Math.round(f.schaden), welt: WELT.name, fahrzeug: f.typ.name, anhaenger: this.haenger?.typ.name, kmh: this.kmh, steckt: this.steckt,
      lage: oben > .5 ? 'raeder' : oben < -.5 ? 'dach' : Math.sin(f.w) > 0 ? 'nase' : 'heck', teile: this.stuecke.length + this.raeder.length, rutsch: (f.x - this.landeX) / m,
      saltos, vorsprung: this.haenger ? (this.haenger.x - f.x) / m : 0 };
    const neues = Erfolge.nachSprung(daten), lohn = Fortschritt.nachSprung(daten, WELT);
    this.time.delayedCall(800, () => this.hud.melde([...lohn.melden, ...neues]));
    this.hud.ergebnis({ saltos, ringe, lohn, weite, schaden, punkte, best, neu: punkte > alt, landung: this.landung });
  }
}
