// Das Dorf: Zielen, Flug, Explosion, Hausteile, Krater, Schall. Rechnet in schritt(dt), damit ein Bot es testen kann.

const T = WERTE.teil, STUFE = 6, RAND = -120, EULE = { x: 70, y: 322 };
const HAEUSER = [
  { name: 'Bäckerei', x: 168, b: 3, h: 2, ton: 0xf0c9a0 }, { name: 'Rathaus', x: 266, b: 4, h: 3, ton: 0xe9a9a0 },
  { name: 'Kirche', x: 392, b: 3, h: 2, ton: 0xcfd6ea }, { name: 'Kirchturm', x: 466, b: 2, h: 5, ton: 0xcfd6ea },
  { name: 'Käserei', x: 542, b: 4, h: 2, ton: 0xf2dd8c }, { name: 'Feuerwehr', x: 658, b: 3, h: 2, ton: 0xe98a78 },
  { name: 'Bootshaus', x: 744, b: 2, h: 1, ton: 0xa9cfc4 }, { name: 'Mühle', x: 904, b: 2, h: 4, ton: 0xd8c6a4 }
];

// Was auf den Häusern prangt: [Spalte, Stockwerk, Bild]
const SCHILDER = { Bäckerei: [1, 1, 'brezel'], Rathaus: [2, 2, 'uhr'], Kirchturm: [0, 4, 'glocke'], Käserei: [1, 1, 'kaese'], Feuerwehr: [1, 0, 'tor'], Bootshaus: [0, 0, 'anker'] };
// Kein Gebäude, fliegt aber genauso: [x, Teile von unten nach oben mit Größe]
const BEIWERK = [[154, [['zwerg', .8]]], [252, [['stamm', 1], ['krone', 1.7]]], [377, [['stamm', 1], ['krone', 1.35]]], [528, [['stamm', 1], ['krone', 1.5]]], [648, [['laterne', 1.3]]], [970, [['stamm', 1], ['krone', 1.9]]], [1010, [['stamm', 1], ['krone', 1.4]]]];

const rechts = () => Math.min(BILD.r, WAND) - 15;       // weiter rechts steht die Felswand

class Dorf extends Phaser.Scene {
  constructor() { super('Dorf'); }
  create({ los = false } = {}) {
    kamera(this); bilderMalen(this);
    this.modus = los ? 'spiel' : 'titel';
    this.pausiert = this.sicher = false; this.time.timeScale = 1; this.zielX = 600; this.winkel = 0; this.ziel = null;
    this.funken = []; this.flieger = []; this.schall = []; this.teile = []; this.uhr = null; this.zeit = 0; this.zaeh = 0; this.auto = .6; this.blitz = 0; this.wunder = []; this.spaeter = []; this.rufe = 0; this.show = null; this.merk = {}; this.merkFuer = -1; this.guete = 1; this.last = 16;
    this.welt = this.add.layer(); this.pixel = null;      // alles außer der Anzeige, damit der Pixelstil nur die Welt rastert
    this.cameras.main.setBackgroundColor(STIL.papier);
    this.inWelt(this.add.image(480, 270, tx('himmel')).setScale(.8));
    this.wolken = [[120, 60, .9], [430, 150, .7], [900, 40, .8]].map(([x, y, m]) => this.inWelt(this.add.image(x, y, tx('wolke')).setScale(m / 2)));
    this.mond = this.inWelt(this.add.image(MOND.x, MOND.y, tx(Stand.erfolge.mond ? 'mondBoese' : 'mond')).setScale(.5));
    this.inWelt(this.add.image(WAND - 6, 424, tx('fels')).setOrigin(0, 1).setScale(1 / 1.5).setDepth(.5));
    this.boden = this.inWelt(this.add.image(ERDE.x, ERDE.y, tx('erde')).setOrigin(0).setScale(.8).setDepth(1));
    this.ruhe = this.kraterHier = this.streich = this.entenZahl = this.enteHoch = 0;
    this.rotor = this.inWelt(this.add.graphics().setDepth(4));
    this.glut = this.inWelt(this.add.graphics().setDepth(4.5)); if (STIL.id === 'neon') this.glut.setBlendMode(Phaser.BlendModes.ADD);
    this.leucht = this.inWelt(this.add.graphics().setDepth(5));
    this.eule = this.inWelt(this.add.graphics().setDepth(6));
    this.uhrText = schrift(this, 20, EULE.y - 58, '', 22).setOrigin(0, .5).setDepth(8);
    this.haeuser = []; this.fertig = this.tastet = false; this.bodenNeu(); this.haeuserBauen();
    this.anzeige();
    this.input.addPointer(2);
    const E = Phaser.Input.Events;
    this.input.on(E.POINTER_DOWN, (p, ueber) => {
      if (ueber.length || this.pausiert || this.modus !== 'spiel' || this.show || p.worldY > BILD.u - 88) return;
      if (Math.hypot(p.worldX - this.ente.x, p.worldY - this.ente.y + 5) < 24) return this.quietschen();
      this.ziel = { id: p.id, x0: p.worldX, y0: p.worldY, x: Phaser.Math.Clamp(p.worldX, 135, rechts()), y: p.worldY, w: 0 };
    });
    this.input.on(E.POINTER_MOVE, p => {
      if (this.ziel?.id !== p.id) return;
      const dx = p.worldX - this.ziel.x0, dy = p.worldY - this.ziel.y0;
      this.ziel.w = Math.hypot(dx, dy) < 28 ? 0 : Phaser.Math.Clamp(Math.atan2(dx, -dy), -1.25, 1.25);
      if (Stand.typ === 'boeller') { this.ziel.x = Phaser.Math.Clamp(p.worldX, 135, rechts()); this.ziel.y = p.worldY; }
    });
    const hoch = p => { if (this.ziel?.id !== p.id) return; const z = this.ziel; this.ziel = null; this.zuenden(z.x, z.w, z.y); };
    this.input.on(E.POINTER_UP, hoch); this.input.on(E.POINTER_UP_OUTSIDE, hoch);
    this.input.keyboard?.on('keydown', e => this.taste(e));
    const weg = () => { if (document.hidden && this.modus === 'spiel') this.pause(true); };
    document.addEventListener('visibilitychange', weg);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.anordnen, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.scale.off(Phaser.Scale.Events.RESIZE, this.anordnen, this); document.removeEventListener('visibilitychange', weg); });
    this.anordnen();
    if (los) this.auftragZeigen();
  }

  inWelt(o) { this.welt.add(o); return o; }

  // ---------- Dorf und Boden ----------
  grund(x) {                                       // unbeschädigter Boden
    if (x < 140) return 420 - 82 * (.5 + .5 * Math.cos(Math.PI * Phaser.Math.Clamp((x - 60) / 80, 0, 1)));
    if (x > TEICH.l && x < TEICH.r) return 420 + 26 * Math.sin(Math.PI * (x - TEICH.l) / (TEICH.r - TEICH.l));
    return 420;
  }
  bodenNeu() { this.hoehe = Array.from({ length: 212 }, (_, i) => this.grund(RAND + i * STUFE)); this.bodenMalen(); }
  bodenBei(x) {
    const i = Phaser.Math.Clamp((x - RAND) / STUFE, 0, this.hoehe.length - 1.001), k = Math.floor(i);
    return this.hoehe[k] + (this.hoehe[k + 1] - this.hoehe[k]) * (i - k);
  }
  graben(x, r) {
    for (let i = 0; i < this.hoehe.length; i++) {
      const d = Math.abs(RAND + i * STUFE - x) / r;
      if (d < 1) this.hoehe[i] += r * .62 * (1 - d * d); else if (d < 1.45) this.hoehe[i] -= r * .13 * Math.sin((d - 1) / .45 * Math.PI);
      this.hoehe[i] = Phaser.Math.Clamp(this.hoehe[i], this.grund(RAND + i * STUFE) - 11, 468);   // Wall und Tiefe begrenzen
    }
    this.bodenMalen(); if (this.modus === 'spiel') { Stand.krater++; if (++this.kraterHier >= 10) erfolg(this, 'krater'); }
  }
  bodenMalen() {                                   // Erdmuster entlang der Bodenlinie ausschneiden
    const t = this.textures.get(tx('erde')), c = t.getContext(), linie = () => this.hoehe.forEach((y, i) => c.lineTo(RAND + i * STUFE, y));
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height); c.setTransform(1.25, 0, 0, 1.25, -ERDE.x * 1.25, -ERDE.y * 1.25);
    c.fillStyle = css(STIL.wasser); c.fillRect(TEICH.l + 6, 427, TEICH.r - TEICH.l - 12, 41);
    c.save(); c.beginPath(); c.moveTo(RAND, 780); linie(); c.lineTo(1160, 780); c.closePath(); c.clip(); c.drawImage(this.textures.get(tx('erdmuster')).getSourceImage(), ERDE.x, ERDE.y, ERDE.b, ERDE.h);
    if (STIL.id !== 'kratz') { c.restore(); bodenSaum(c, this); return t.refresh(); }
    const z = zufall(77); c.lineWidth = 2; c.strokeStyle = bunt(c, 960);      // in Kratern liegt die bunte Schicht frei
    for (let i = 0; i < this.hoehe.length; i++) { const x = RAND + i * STUFE, tief = this.hoehe[i] - this.grund(x); if (tief > 3) for (let k = 0; k < 3; k++) strich(c, x + z() * 6, this.hoehe[i], x + z() * 6, this.hoehe[i] + 6 + tief * .5 * z(), z); }
    c.restore(); c.strokeStyle = css(STIL.kreide); c.lineWidth = 2.6; c.beginPath(); linie(); c.stroke();
    c.lineWidth = 1.4; c.globalAlpha = .7;                                   // Grashalme, wo der Boden heil ist
    for (let x = RAND; x < 1140; x += 9) if (Math.abs(this.bodenBei(x) - this.grund(x)) < 1 && (x < TEICH.l || x > TEICH.r)) strich(c, x, this.bodenBei(x), x + 3, this.bodenBei(x) - 4 - z() * 4, z, 1);
    c.globalAlpha = 1; t.refresh();
  }
  get ente() { return { x: 846 + Math.sin(this.zeit * .5) * 14, y: 424 + Math.sin(this.zeit * 2) * 1.2 }; }
  quietschen() {
    this.enteHoch = 1; ton({ von: 900, bis: 1700, dauer: .09, form: 'square', laut: .05 }); setTimeout(() => ton({ von: 1500, bis: 800, dauer: .12, form: 'square', laut: .05 }), 100);
    if (++this.entenZahl >= 5) erfolg(this, 'ente');
  }
  haeuserBauen() {
    for (const h of HAEUSER) {
      const haus = { ...h, teile: [], kaputt: false };
      const setz = (art, s, z) => {
        const x = h.x + (s + .5) * T, y = 420 - (z + .5) * T;
        const b = this.inWelt(this.add.image(x, y, tx('t-' + art)).setScale(1 / 3.5).setTint(h.ton).setDepth(3));
        const t = { b, x, y, hx: x, hy: y, s, z, fest: true, ruht: true, vx: 0, vy: 0, dreh: 0, haus };
        haus.teile.push(t); this.teile.push(t);
      };
      for (let z = 0; z < h.h; z++) for (let s = 0; s < h.b; s++) { const w = SCHILDER[h.name]; setz(w && w[0] === s && w[1] === z ? w[2] : z === 0 && s === (h.b >> 1) ? 'tuer' : (s + z) % 2 || h.b === 2 ? 'fenster' : z % 2 ? 'balken' : 'wand', s, z); }
      for (let k = 0; h.b - 2 * k > 0; k++) {
        const n = h.b - 2 * k;
        if (n === 1) setz('spitze', k, h.h + k); else for (let s = 0; s < n; s++) setz(s === 0 ? 'dachL' : s === n - 1 ? 'dachR' : 'dach', s + k, h.h + k);
      }
      this.haeuser.push(haus);
    }
    this.beiwerk = BEIWERK.map(([x, liste]) => {
      const haus = { teile: [] }; let y = 422;
      liste.forEach(([art, m], z) => { const h = T * m; y -= h / 2; const b = this.inWelt(this.add.image(x, y, tx('t-' + art)).setScale(m / 3.5).setDepth(z ? 2.6 : 2.5)), t = { b, x, y, hx: x, hy: y, s: 0, z, fest: true, ruht: true, vx: 0, vy: 0, dreh: 0, haus, art }; haus.teile.push(t); this.teile.push(t); y -= h / 2 - (z ? 0 : 8); });
      return haus;
    });
    this.zwerg = this.teile.find(t => t.art === 'zwerg');
  }
  aufbauen() {
    this.bodenNeu(); this.kraterHier = 0;
    for (const h of this.haeuser) h.kaputt = false;
    for (const t of this.teile) if (!t.fest) {
      Object.assign(t, { x: t.hx, y: t.hy, fest: true, ruht: true, vx: 0, vy: 0, dreh: 0 });
      this.tweens.add({ targets: t.b, x: t.hx, y: t.hy, rotation: 0, duration: 500 + t.z * 90, ease: 'Cubic.easeInOut' });
    }
    [262, 330, 392, 523].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .15, laut: .08 }), i * 90));
  }
  loesen(t, vx = (Math.random() - .5) * 40, vy = 0) {
    if (t.fest) this.tweens.killTweensOf(t.b);
    t.fest = t.ruht = false; t.vx += vx; t.vy += vy; t.dreh = (Math.random() - .5) * 9;
  }
  stuetzen() {                                     // was keinen Halt mehr hat, fällt
    for (const h of [...this.haeuser, ...this.beiwerk]) {
      for (const t of [...h.teile].sort((a, b) => a.z - b.z)) {
        if (!t.fest) continue;
        const haelt = t.z === 0 ? this.bodenBei(t.x) < 427 : h.teile.some(u => u.fest && u.z === t.z - 1 && u.s === t.s);
        if (!haelt) this.loesen(t);
      }
      if (h.name && !h.kaputt && h.teile.filter(t => !t.fest).length >= h.teile.length / 2) {
        h.kaputt = true; if (this.modus === 'spiel') { Stand.haeuser++; this.lohn(LOHN.haus); if (++this.streich >= 3 && !this.magie) erfolg(this, 'streich'); if (this.haeuser.every(x => x.kaputt)) erfolg(this, 'platt'); }
        if (this.modus === 'spiel') { this.rufen(`${h.name} umgepurzelt!`, h.x + h.b * T / 2, 300); this.melden({ art: 'haus', name: h.name, streich: this.streich, magie: this.magie }); }
      }
    }
  }

  // ---------- Zünden, Flug, Explosion ----------
  zuenden(x, w = 0, y = 200, typ = Stand.typ, werk = Stand.werk[typ], show = false) {
    if (this.flieger.length > 5 || this.wunder.length > 1) return;
    const f = { typ, werk: { ...werk, fuellung: [...werk.fuellung] }, x, y: this.bodenBei(x) - 6, startX: x, w, weg: 0, tempo: 50, frei: false };
    if (typ === 'boeller') Object.assign(f, { y: Phaser.Math.Clamp(y, BILD.o + 90, this.bodenBei(x) - 10), vx: 0, vy: 0, frei: true });
    if (typ === 'kugelbombe') { const v = Math.sqrt(2 * WERTE.schwere * WERTE.hoehen[werk.hoehe]); f.vx = Math.sin(w) * v; f.vy = -Math.cos(w) * v; }
    this.flieger.push(f);
    if (this.modus === 'spiel') {
      Stand.schuesse++; if (!show) this.lohn(LOHN.schuss); this.streich = this.ruhe = 0; this.magie = this.wunder.length > 0 || werk.fuellung.some(i => WUNDER[i]) || this.flieger.length > 1;
      erfolg(this, 'erstes'); if (!werk.fuellung.length) erfolg(this, 'luft');
    }
    if (typ !== 'boeller') this.schallen(f.x, f.y, [typ === 'rakete' ? 'start' : 'plopp']);
  }
  bewegen(f, dt) {                                 // liefert true, wenn der Flug zu Ende ist
    if (f.typ === 'brocken') { f.x += f.vx * dt; f.y += f.vy * dt; return false; }
    if (f.typ === 'rakete') {
      f.tempo = Math.min(400, f.tempo + 330 * dt); f.weg += f.tempo * dt;
      f.x += Math.sin(f.w) * f.tempo * dt; f.y -= Math.cos(f.w) * f.tempo * dt;
      return f.weg >= WERTE.hoehen[f.werk.hoehe];
    }
    f.vy += (f.typ === 'boeller' ? 420 : WERTE.schwere) * dt; f.x += f.vx * dt; f.y += f.vy * dt;
    return f.typ === 'kugelbombe' && f.vy >= 0;    // platzt am höchsten Punkt der Parabel
  }
  anstoss(f) {
    if (f.y >= this.bodenBei(f.x) - 3) return true;
    const im = this.teile.some(t => t.fest && Math.abs(t.x - f.x) < T / 2 + 3 && Math.abs(t.y - f.y) < T / 2 + 3);
    if (!f.frei) { if (!im && f.y < this.bodenBei(f.x) - 12) f.frei = true; return false; }   // Start vor einem Haus ist erlaubt
    return im;
  }
  platzen(f, tief) {
    const { x, y, typ, werk } = f, { lagen, farben, effekte, wunder } = inhalt(werk), hat = e => effekte.includes(e);
    this.funkeln(x, y, typ, werk, 1);
    if (hat('dumbum')) this.spaeter.push({ t: .21, tu: () => this.funkeln(x, y, typ, werk, .45) });
    this.leuchten(x, y, huelle(werk)[0], typ);
    this.wucht(x, y, WERTE.wucht[typ] * (hat('dumbum') ? 1.2 : 1), WERTE.krater[typ]);
    if (wunder) this.wunder.push({ art: wunder, x, y, t: 0, spur: [], zaehler: 0, links: x > 520 });
    if (!RUHIG && this.modus === 'spiel' && (tief || typ !== 'rakete' || wunder)) this.cameras.main.shake(wunder ? 300 : typ === 'kugelbombe' ? 260 : 160, .004);
    const weite = Math.hypot(x - EULE.x, y - EULE.y), e = { typ, farben, effekte, stuecke: werk.fuellung.length, zeit: this.zeit, heil: this.teile.every(t => t.fest), form: werk.form, hoehe: werk.hoehe, x, y, startX: f.startX, weite, tief: !!tief };
    this.schallen(x, y, ['knall', ...(typ === 'kugelbombe' ? ['wumm', 'nach'] : []), ...effekte, ...(wunder ? [wunder] : [])], e);
    if (this.modus !== 'spiel') return;
    if (farben.length >= STOFFE.length) erfolg(this, 'regenbogen');
    if (e.form === 'bild' && typ !== 'boeller' && JSON.stringify(Stand.bild) !== JSON.stringify(SMILEY)) erfolg(this, 'kunst');
    if (wunder === 'drache') erfolg(this, 'drache');
    if (this.wunder.some(w => w.art === 'drache') && this.wunder.some(w => w.art === 'loch')) erfolg(this, 'duell');
    if (Math.hypot(x - MOND.x, y - MOND.y) < 52) { this.mond.setTexture(tx('mondBoese')); erfolg(this, 'mond'); }
    if (weite < 120) erfolg(this, 'eule');
    if (this.show) this.show.folge.push(e);
    this.melden({ ...e, art: 'platzt' });
  }
  rauchen(x, y, m) {
    for (let i = 0; i < 3; i++) {
      const b = this.inWelt(this.add.image(x + (Math.random() - .5) * 60 * m, y + (Math.random() - .5) * 40 * m, tx('rauch')).setDepth(2).setScale(.5 * m).setAlpha(.2).setTint(STIL.blass).setRotation(Math.random() * 6));
      this.tweens.add({ targets: b, x: b.x + 40 + Math.random() * 40, y: b.y - 20, scale: 1.7 * m, alpha: 0, duration: 2600 + Math.random() * 900, onComplete: () => b.destroy() });
    }
  }
  leuchten(x, y, farbe, typ) {                     // Himmel hellt auf, das Dorf bekommt farbigen Schein
    const m = { rakete: 1, kugelbombe: 1.6, boeller: .7 }[typ], ruhig = RUHIG ? .4 : 1;
    if (this.blitz < .06) { this.blitz = .2 * Math.min(1.2, m) * ruhig; this.blitzFarbe = farbe; }   // nie schnell hintereinander blitzen
    const schein = (px, py, b, h, a, dauer, tiefe) => { const s = this.inWelt(this.add.image(px, py, tx('schein')).setDepth(tiefe).setDisplaySize(b, h).setTint(farbe).setAlpha(a * ruhig).setBlendMode(Phaser.BlendModes.ADD)); this.tweens.add({ targets: s, alpha: 0, duration: dauer, ease: 'Quad.easeOut', onComplete: () => s.destroy() }); };
    schein(x, y, 620 * m, 620 * m, .5, 1500, 2.2);
    schein(x, 400, 1000 * m, 190, .6 * Phaser.Math.Clamp(1.25 - (420 - y) / 600, .5, 1), 2000, 4.2);
  }
  funkeln(x, y, typ, werk, m) {                    // jede Farbschicht ein Kranz aus Funken, die erste außen
    this.rauchen(x, y, typ === 'kugelbombe' ? 2.4 : 1.7);
    const { lagen, effekte } = inhalt(werk), hat = i => effekte.includes(i), form = typ === 'boeller' ? 'kugel' : werk.form, n = lagen.length || 1, palme = form === 'palme', bild = form === 'bild', gross = typ === 'kugelbombe';
    const R = { rakete: 150 + 7 * n, kugelbombe: 235, boeller: 88 }[typ] * m, brems = palme ? 1.5 : 2.3, dauer = { rakete: 2.4, kugelbombe: 3, boeller: 1.5 }[typ] * (palme ? 1.2 : 1) * (hat('glitzer') ? 1.25 : 1) * (hat('goldregen') ? 1.45 : 1);
    const voll = this.funken.length > 700 ? .45 : this.funken.length > 400 ? .7 : 1, menge = this.guete * voll;                 // viele Funken am Himmel: neue Sterne sparsamer
    const je = Math.min(palme ? 81 : gross ? 104 : 76, (gross ? 300 : 230) / n) * menge;
    const art = { knister: hat('knistern') ? .6 : gross ? .22 : 0, dreh: hat('heuler') ? 4.5 : 0, glitzer: hat('glitzer'), gold: hat('goldregen') };
    let nr = 0;
    const funke = (s, k, farbe, l) => this.funken.push({ x, y, tx: x, ty: y, lag: !bild, vx: s.x * R * k * brems, vy: s.y * R * k * brems, farbe, t: Math.random() * .1, l, zug: .05, d: gross ? 1.35 : 1.1, g: palme ? 78 : bild ? 16 : 52, brems, ...art, dreh: bild ? 0 : art.dreh, punkt: bild, tochter: hat('tochter') && ++nr % 9 === 0 });
    if (bild) return Stand.bild.forEach((strich, i) => strich.forEach(s => funke(s, .95, lagen.length ? stoff(lagen[i % n]).farbe : STIL.blass, dauer * 1.15)));
    for (let i = 0; i < n; i++) {
      const r = lagenRadius(i, n), farbe = lagen.length ? stoff(lagen[i]).farbe : STIL.blass;
      for (const s of sterne(form, Math.max(12, Math.round(je * (.4 + .6 * r) * (lagen.length ? 1 : .4))))) funke(s, r * (form === 'kugel' ? .94 + Math.random() * .1 : palme ? .8 + Math.random() * .4 : 1), farbe, dauer * (.8 + Math.random() * .35));
    }
  }
  wucht(x, y, R, krater) {
    for (const t of this.teile) {
      const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < R) { const k = (1 - d / R) * 300 + 60; this.loesen(t, dx / d * k, dy / d * k - 90); }
    }
    const grund = this.bodenBei(x);
    if (y > grund - 32) {
      this.graben(x, krater);
      for (let i = 0; i < 20; i++) this.funken.push({ x, y: grund, vx: (Math.random() - .5) * 220, vy: -60 - Math.random() * 190, farbe: STIL.blass, t: 0, l: .9, zug: .05, g: 380, brems: .2 });
    }
    this.stuetzen();
  }

  // ---------- Fantasie-Stücke: liefern true, wenn sie vorbei sind ----------
  zaubern(w, dt) {
    w.t += dt;
    if (w.art === 'drache') {                      // schlängelt sich durchs Dorf und zurück
      const r = (w.links ? -1 : 1) * (w.t < 2.4 ? 1 : -1);
      w.x += r * 300 * dt; w.y += ((345 + Math.sin(w.t * 5) * 48) - w.y) * Math.min(1, dt * 4); w.r = r;
      w.spur.unshift({ x: w.x, y: w.y }); w.spur.length = Math.min(w.spur.length, 46);
      let traf = false;
      for (const t of this.teile) { const dx = t.x - w.x, dy = t.y - w.y; if ((t.fest || t.ruht) && Math.hypot(dx, dy) < 40) { this.loesen(t, r * 200 + dx * 3, -130 + dy * 2); traf = true; } }
      if (traf) this.stuetzen();
      this.funken.push({ x: w.x, y: w.y, vx: -r * 60, vy: (Math.random() - .5) * 90, farbe: WUNDER.drache.farbe, t: 0, l: .8, zug: .12, g: 30, brems: 1 });
      return w.t > 4.8;
    }
    if (w.art === 'loch') {
      if (w.t < 2.4) {
        for (const t of this.teile) { const dx = w.x - t.x, dy = w.y - t.y, d = Math.hypot(dx, dy) || 1; if (d < 290 && (!t.fest || d < 120 + w.t * 90)) { if (t.fest || t.ruht) this.loesen(t); const k = 1500 * dt; t.vx = t.vx * .97 + dx / d * k; t.vy = t.vy * .97 + dy / d * k - 520 * dt; } }
        this.stuetzen(); return false;
      }
      for (const t of this.teile) { const dx = t.x - w.x, dy = t.y - w.y, d = Math.hypot(dx, dy) || 1; if (!t.fest && d < 150) { t.vx = dx / d * 380; t.vy = dy / d * 380 - 160; } }
      this.schallen(w.x, w.y, ['knall', 'dumbum']); this.leuchten(w.x, w.y, WUNDER.loch.farbe, 'kugelbombe'); return true;
    }
    if (w.t > .5 + w.zaehler * .22 && w.zaehler < 12) {
      const x = 150 + (w.zaehler * 7 % 12 + Math.random()) / 12 * 790; w.zaehler++;
      this.flieger.push({ typ: 'brocken', x: x - 170, y: BILD.o - 20, vx: 170, vy: 380, startX: x, frei: true });
    }
    return w.zaehler >= 12;
  }

  // ---------- Schall: läuft mit 340 m/s zur Eule, erst dort hört man ihn ----------
  schallen(x, y, klang, e) {
    this.schall.push({ x, y, klang, e, r: 0, weite: Math.hypot(x - EULE.x, y - EULE.y) });
    if (!e) return;
    this.uhr = this.schall.at(-1);
    if (this.modus === 'spiel' && Stand.auftrag >= 8) {   // Echo: als käme der Schall von einem Spiegelbild hinter der Wand
      const sx = 2 * WAND - x, weite = Math.hypot(sx - EULE.x, y - EULE.y);
      this.schall.push({ x: sx, y, klang: ['echo'], e: null, echo: { ...e, echo: sek(weite - e.weite) }, r: 0, weite });
    }
  }
  gehoert(s) {
    if (this.modus === 'spiel') for (const k of s.klang) KNALL[k](Phaser.Math.Clamp(1.1 - s.weite / 1400, .4, 1));
    if (s.echo && auftragJetzt().echo && !this.fertig) { this.lauscht = .5; this.uhrText.setText(`Echo ${komma(s.echo.echo)} s nach dem Knall`); this.uhrWeg = 5; this.melden({ ...s.echo, art: 'echo', zeit: this.zeit }); }
    if (!s.e) return;
    this.lauscht = .5;
    if (this.uhr === s) { this.uhr = null; this.uhrText.setText(`${komma(s.weite / WERTE.schall)} s · 340 m/s = ${Math.round(s.weite)} m`); this.uhrWeg = 5; }
    if (this.modus !== 'spiel') return;
    if (s.e.typ === 'boeller' && Math.abs(s.weite - 680) <= 5) erfolg(this, 'ohr');
    this.melden({ ...s.e, art: 'gehoert', zeit: this.zeit });
  }

  update(_, ms) {
    if (this.pausiert) return;
    this.last += (Math.min(ms, 100) - this.last) * .03;     // zähes Gerät: erst weniger Funken, dann weniger Schärfe
    this.guete = Phaser.Math.Clamp(this.guete + (this.last > 26 ? -.004 : this.last < 20 ? .001 : 0), .35, 1);
    this.zaeh = ms > 40 ? this.zaeh + ms / 1000 : 0;
    if (this.zaeh > 2 && schaerfe > .5) { this.zaeh = 0; schaerfe -= .25; einpassen(); }
    this.schritt(Math.min(.05, ms / 1000)); this.malen();
  }
  schritt(dt) {
    this.zeit += dt;
    if (this.modus === 'titel' && (this.auto -= dt) < 0) {
      this.auto = 2.1; const z = Phaser.Utils.Array.GetRandom;
      const typ = z(['rakete', 'kugelbombe']);
      this.zuenden(Phaser.Math.Between(180, 840), (Math.random() - .5) * .3, 0, typ, { fuellung: [z(STOFFE).id, z(STOFFE).id, z(['glitzer', 'knistern', 'heuler'])], form: z(['kugel', 'ring', 'palme', 'herz']), hoehe: 'hoch' });
    }
    for (const f of [...this.flieger]) {
      const fertig = this.bewegen(f, dt), an = this.anstoss(f);
      if (f.typ !== 'boeller' && f.frei !== null) this.funken.push({ x: f.x, y: f.y, vx: (Math.random() - .5) * 20, vy: 30, farbe: STIL.kreide, t: 0, l: .35, zug: .12, g: 0, brems: 1 });
      if (fertig || an) { this.flieger.splice(this.flieger.indexOf(f), 1); if (f.typ === 'brocken') { this.wucht(f.x, f.y, 62, 30); this.schallen(f.x, f.y, ['knall']); } else this.platzen(f, an && f.typ !== 'boeller'); }
    }
    if (this.show) this.showSchritt(dt);
    for (const s of [...this.schall]) if ((s.r += WERTE.schall * dt) >= s.weite) { this.schall.splice(this.schall.indexOf(s), 1); this.gehoert(s); }
    if (this.uhr) this.uhrText.setText(`${komma(this.uhr.r / WERTE.schall)} s`);
    else if (this.uhrWeg > 0 && (this.uhrWeg -= dt) <= 0) this.uhrText.setText('');
    for (const s of [...this.spaeter]) if ((s.t -= dt) <= 0) { this.spaeter.splice(this.spaeter.indexOf(s), 1); s.tu(); }
    this.wunder = this.wunder.filter(w => !this.zaubern(w, dt));
    const nachzug = 1 - Math.exp(-dt / .5);
    for (const p of this.funken) { p.t += dt; if (p.lag) { p.tx += (p.x - p.tx) * nachzug; p.ty += (p.y - p.ty) * nachzug; } if (p.dreh) { const c = Math.cos(p.dreh * dt), q = Math.sin(p.dreh * dt), a = p.vx; p.vx = a * c - p.vy * q; p.vy = a * q + p.vy * c; } const k = Math.exp(-p.brems * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    const neu = [];
    for (const p of this.funken) if (p.gold && p.t > .8) { p.farbe = 0xf7c83e; p.gold = false; p.glitzer = true; p.g = 62; } else if (p.tochter && p.t > .85) {   // kleiner Stern aus einem Funken
      p.tochter = false; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; neu.push({ x: p.x, y: p.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, farbe: i % 3 ? p.farbe : STIL.kreide, t: 0, l: 1.1, zug: .1, g: 40, brems: 2.6 }); }
    }
    for (const p of this.funken) if (p.t >= p.l && p.knister && Math.random() < p.knister) for (let i = 0; i < 3; i++) neu.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 130, vy: (Math.random() - .5) * 130, farbe: STIL.kreide, t: 0, l: .15 + Math.random() * .3, zug: .08, g: 40, brems: 2 });
    this.funken = this.funken.filter(p => p.t < p.l).concat(neu);
    for (const t of this.teile) {
      if (t.fest) continue;
      const g = this.bodenBei(t.x) - T * .4;
      if (t.ruht) { if (t.y < g - 3) t.ruht = false; else continue; }
      t.vy += 520 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.b.rotation += t.dreh * dt;
      if (t.x < 10 || t.x > 1050) { t.x = Phaser.Math.Clamp(t.x, 10, 1050); t.vx *= -.5; }
      if (t.y >= g) {
        if (t.vy > 170 && this.funken.length < 900) for (const s of [-1, 1]) this.funken.push({ x: t.x, y: g + 8, vx: s * (30 + Math.random() * 50), vy: -20 - Math.random() * 30, farbe: STIL.blass, t: 0, l: .5, zug: .06, g: 60, brems: 2 });
        t.y = g; t.vy *= -.32; t.vx *= .55; t.dreh *= .5; if (Math.abs(t.vy) < 35) { t.ruht = true; t.vx = t.vy = 0; } }
      t.b.setPosition(t.x, t.y);
    }
    if (tafeln.liste.length && !tafeln.laeuft) naechsteTafel(this);
    this.ruhe += dt; this.enteHoch = Math.max(0, this.enteHoch - dt * 3);
    if (this.modus === 'spiel') { if (this.ruhe > 40) erfolg(this, 'schlaf'); if (!this.zwerg.fest && this.zwerg.y < 170) erfolg(this, 'zwerg'); }
    this.wolken.forEach((w, i) => { w.x += (4 + i * 2) * dt; if (w.x > 1180) w.x = -220; });
    this.blitz = Math.max(0, this.blitz - dt * .28); this.lauscht = Math.max(0, (this.lauscht || 0) - dt);
  }

  // ---------- Zeichnen, jedes Bild neu ----------
  malen() {
    const g = this.leucht.clear(), h = this.glut.clear(), funke = FUNKEN[STIL.id];
    if (this.blitz) { h.fillStyle(this.blitzFarbe, this.blitz * .6); h.fillRect(BILD.l, BILD.o, BILD.B, BILD.H); }
    for (const p of this.funken) {
      const k = Math.max(.12, 1 - (p.t / p.l) ** 4); p.d ??= 1;
      if (p.glitzer && p.t > .5 && Math.sin(p.t * 26 + p.vx) < 0) continue;
      if (p.x > TEICH.l + 8 && p.x < TEICH.r - 8 && p.y < 415) { h.lineStyle(2, p.farbe, k * .55); h.lineBetween(p.x - 4, 428 + (420 - p.y) * .045, p.x + 4, 428 + (420 - p.y) * .045); }   // Spiegelung im Teich
      if (p.punkt) { if (STIL.id === 'neon') { h.fillStyle(p.farbe, k * .2); h.fillCircle(p.x, p.y, 12); } h.fillStyle(p.farbe, k); h.fillCircle(p.x, p.y, 4.6); continue; }
      p.lag ? funke(h, p, k, p.x - p.tx, p.y - p.ty) : funke(h, p, k, p.vx * p.zug, p.vy * p.zug);
    }
    for (const f of this.flieger) if (f.typ === 'brocken') { g.lineStyle(5, WUNDER.meteore.farbe, .7); g.lineBetween(f.x, f.y, f.x - 28, f.y - 62); g.fillStyle(STIL.blass); g.fillCircle(f.x, f.y, 9); g.lineStyle(2, STIL.kreide); g.strokeCircle(f.x, f.y, 9); } else maleWerk(g, f.x, f.y, .38, f.typ, huelle(f.werk));
    for (const w of this.wunder) this.wunderMalen(g, w);
    if (this.modus === 'spiel') for (const s of this.schall) if (s.e) { g.lineStyle(2, STIL.kreide, .4); g.strokeCircle(s.x, s.y, s.r); }
    const a = this.modus === 'spiel' && auftragJetzt();
    if (a?.echo) for (const s of this.schall) if (s.echo && s.r > s.x - WAND) { const w = Math.acos((s.x - WAND) / s.r); g.lineStyle(3, STIL.wahl, .6); g.beginPath(); g.arc(s.x, s.y, s.r, Math.PI - w, Math.PI + w); g.strokePath(); }
    this.wandText.setVisible(!!a?.echo); if (a?.echo) { g.fillStyle(STIL.wahl); for (let y = 190; y < 415; y += 16) g.fillRect(WAND - 1, y, 3, 9); }
    if (a?.ohr) { g.lineStyle(3, STIL.wahl); g.strokeCircle(a.ohr.x, a.ohr.y, 15 + Math.sin(this.zeit * 4) * 2); }
    this.zielMalen(g);
    const e = this.eule.clear(), schlaeft = this.ruhe > 38 && this.modus === 'spiel';
    maleEule(e, EULE.x, EULE.y, Stand.hut, this.lauscht > 0 ? 1.35 : 1, schlaeft || this.zeit % 4 < .15);
    if (schlaeft) for (let i = 0; i < 3; i++) { const k = (this.zeit * .5 + i / 3) % 1, a = EULE.x + 20 + k * 22, b = EULE.y - 24 - k * 40, s = 3 + k * 5; e.lineStyle(2, STIL.kreide, 1 - k); e.strokePoints([{ x: a - s, y: b - s }, { x: a + s, y: b - s }, { x: a - s, y: b + s }, { x: a + s, y: b + s }]); }
    const q = this.ente; maleEnte(e, q.x, q.y, this.enteHoch * 6);
    e.lineStyle(1.5, STIL.kreide, .5); for (let i = 0; i < 3; i++) { const x = 818 + i * 24 + Math.sin(this.zeit + i) * 4; e.lineBetween(x, 432 + i % 2 * 4, x + 12, 432 + i % 2 * 4); }
    const m = this.haeuser.at(-1), r = this.rotor.clear();
    if (!m.kaputt) { r.lineStyle(3, STIL.kreide); for (let i = 0; i < 4; i++) { const a = this.zeit * .7 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), mx = m.x + T, my = 420 - T * 3.6; r.lineBetween(mx, my, mx + c * 46, my + s * 46); r.strokePoints([{ x: mx + c * 14, y: my + s * 14 }, { x: mx + c * 14 - s * 11, y: my + s * 14 + c * 11 }, { x: mx + c * 46 - s * 11, y: my + s * 46 + c * 11 }, { x: mx + c * 46, y: my + s * 46 }]); } }
  }
  wunderMalen(g, w) {
    if (w.art === 'loch') {
      const r = 26 * Math.min(1, w.t * 3);
      for (let i = 0; i < 5; i++) { g.lineStyle(2.5, i % 2 ? STIL.kreide : WUNDER.loch.farbe, .8); const a = w.t * (5 - i * .5) + i * 1.3; g.beginPath(); g.arc(w.x, w.y, r + 8 + i * 9, a, a + 2.2); g.strokePath(); }
      g.fillStyle(0x08070c); g.fillCircle(w.x, w.y, r); g.lineStyle(3, STIL.kreide); g.strokeCircle(w.x, w.y, r);
    } else if (w.art === 'drache' && w.spur.length > 3) {
      const f = WUNDER.drache.farbe, r = w.r;
      w.spur.forEach((p, i) => { if (i % 3 === 0) { const b = 13 * (1 - i / 48); g.fillStyle(STIL.papier); g.fillCircle(p.x, p.y, b); g.lineStyle(2.5, f); g.strokeCircle(p.x, p.y, b); g.lineBetween(p.x, p.y - b, p.x - r * 5, p.y - b - 9); } });
      const h = w.spur[12] ?? w.spur.at(-1), s = Math.sin(w.t * 16) * 26;
      g.fillStyle(STIL.papier); g.lineStyle(2.5, f); const fl = [{ x: h.x, y: h.y - 8 }, { x: h.x - r * 40, y: h.y - 34 + s }, { x: h.x - r * 26, y: h.y - 14 + s * .4 }, { x: h.x - r * 48, y: h.y - 4 + s * .5 }]; g.fillPoints(fl, true); g.strokePoints(fl, true);
      g.fillStyle(f); g.fillTriangle(w.x + r * 34, w.y - 2, w.x - r * 2, w.y - 17, w.x - r * 2, w.y + 13);
      g.lineStyle(3, f); g.lineBetween(w.x - r * 2, w.y - 14, w.x - r * 16, w.y - 28); g.fillStyle(STIL.papier); g.fillCircle(w.x + r * 8, w.y - 6, 3);
      g.lineStyle(3, 0xf08a34); for (const k of [-9, 0, 9]) g.lineBetween(w.x + r * 38, w.y, w.x + r * (62 + Math.random() * 16), w.y + k);
    }
  }
  zielMalen(g) {
    if (this.modus !== 'spiel' || this.show || !this.ziel && !this.tastet) return;
    const z = this.ziel ?? { x: this.zielX, w: this.winkel, y: 200 }, typ = Stand.typ, werk = Stand.werk[typ];
    g.fillStyle(STIL.wahl);
    if (typ === 'boeller') { const y = Phaser.Math.Clamp(z.y, BILD.o + 90, 400); maleWerk(g, z.x, y, .6, typ, huelle(werk)); for (let k = y + 20; k < this.bodenBei(z.x); k += 14) g.fillCircle(z.x, k, 2); return; }
    const f = { typ, werk, x: z.x, y: this.bodenBei(z.x) - 6, w: z.w, weg: 0, tempo: 50 }, v = Math.sqrt(2 * WERTE.schwere * WERTE.hoehen[werk.hoehe]);
    f.vx = Math.sin(z.w) * v; f.vy = -Math.cos(z.w) * v;
    for (let i = 1; i < 200; i++) { const aus = this.bewegen(f, .02); if (i % 4 === 0) g.fillCircle(f.x, f.y, 2.5); if (aus) break; }
    g.lineStyle(2.5, STIL.wahl); g.strokeCircle(f.x, f.y, 10);
  }

  // ---------- Anzeige ----------
  stil(id) { stilSetzen(id); ton({ von: 420, bis: 840, dauer: .12 }); sichern(); this.scene.restart({ los: this.modus === 'spiel' }); }
  lohn(n) { Stand.taler += n; this.talerText?.setText(`${Stand.taler} Taler`); }
  anzeige() {
    const D = 20, spiel = this.modus === 'spiel';
    this.auftragText = schrift(this, 0, 0, '', 25, STIL.kreide, { align: 'left', wordWrap: { width: 600 } }).setOrigin(0).setDepth(D);
    this.hinweis = schrift(this, 0, 0, '', 20, STIL.wahl, { align: 'left', wordWrap: { width: 600 } }).setOrigin(0).setDepth(D);
    this.talerText = schrift(this, 0, 0, `${Stand.taler} Taler`, 26, STIL.wahl).setOrigin(1, .5).setDepth(D).setVisible(spiel);
    this.typKnoepfe = Object.entries(TYPEN).map(([id, name]) => { const k = knopf(this, 0, 0, 150, 66, name, () => { Stand.typ = id; this.leiste(); ton({ von: 500, dauer: .06 }); }, 22).setDepth(D); k.id = id; k.bild = this.add.graphics(); k.text.setX(19); k.add(k.bild); return k; });
    this.werkKnopf = knopf(this, 0, 0, 150, 66, 'Werkstatt', () => this.werkstatt(), 26).setDepth(D);
    this.bauKnopf = knopf(this, 0, 0, 130, 66, 'Dorf\naufbauen', () => this.aufbauen(), 21).setDepth(D);
    this.showKnopf = knopf(this, 0, 0, 116, 66, 'Show', () => this.show ? this.showAbbrechen() : this.showBauen(), 27).setDepth(D);
    this.massstab(D); this.wandText = schrift(this, WAND + 6, 172, 'Felswand', 20, STIL.wahl, { stroke: css(STIL.papier), strokeThickness: 4 }).setOrigin(1, .5).setDepth(D - 1).setVisible(false);
    this.tonKnopf = knopf(this, 0, 0, 84, 56, '', () => { Klang.aus = !Klang.aus; this.leiste(); }, 20).setDepth(D);
    this.erfolgKnopf = knopf(this, 0, 0, 92, 56, 'Erfolge', () => { this.ziel = null; sichern(); this.scene.pause(); this.scene.launch('Erfolge'); this.scene.bringToTop('Erfolge'); }, 20).setDepth(D);
    this.standKnopf = knopf(this, 0, 0, 130, 56, 'Spielstand', () => Spielstand.oeffnen(), 20).setDepth(D).setVisible(!spiel);
    this.pauseKnopf = knopf(this, 0, 0, 84, 56, 'Pause', () => this.pause(!this.pausiert), 20).setDepth(D + 11);
    this.pauseBild = this.add.container(480, 270, [this.add.rectangle(0, 0, 1300, 900, STIL.papier, .8), schrift(this, 0, -90, 'Pause', 64), knopf(this, 0, 10, 280, 70, 'Weiter', () => this.pause(false), 28), knopf(this, -150, 95, 280, 70, `Stil: ${STIL.name}`, () => { const l = Object.keys(STILE); this.stil(l[(l.indexOf(STIL.id) + 1) % l.length]); }, 26), knopf(this, 150, 95, 280, 70, 'Spielstand', () => Spielstand.oeffnen(), 26), ...(window.Vollbild?.kann ? [this.vollKnopf = knopf(this, 150, 180, 280, 70, Vollbild.text, () => { this.pause(false); Vollbild.schalten(); }, 26)] : []), this.neuKnopf = knopf(this, window.Vollbild?.kann ? -150 : 0, 180, 280, 70, 'Neues Spiel', () => { if (!this.sicher) { this.sicher = true; return this.neuKnopf.text.setText('Wirklich alles löschen?'); } Spielstand.aufheben(); Stand = neuesSpiel(); sichern(); this.scene.restart({ los: true }); }, 24)]).setDepth(D + 10).setVisible(false);
    for (const k of [...this.typKnoepfe, this.werkKnopf, this.bauKnopf, this.showKnopf, this.pauseKnopf]) k.setVisible(spiel);
    if (!spiel) {
      this.titel = this.add.container(480, 0, [schrift(this, -34, 150, 'Feuerwerk Simulator', 70, STIL.kreide, { stroke: css(STIL.papier), strokeThickness: 10 }),
        knopf(this, 0, 260, 300, 80, Stand.schuesse ? 'Weiterspielen' : 'Los zum Dorffest', () => { ton({ von: 300, bis: 700 }); this.scene.restart({ los: true }); }, 32)]).setDepth(D);
      this.stilKnoepfe = Object.entries(STILE).map(([id, s]) => { const k = knopf(this, 0, 0, 180, 60, s.name, () => this.stil(id), 26).setDepth(D).waehlen(id === STIL.id); k.text.setFontFamily(s.schrift).setFontSize(26 * s.mass); return k; });
      this.warnung = schrift(this, 480, 0, 'Nur im Spiel: Feuerwerk baut man nie selbst, das ist lebensgefährlich.', 21, STIL.kreide).setDepth(D);
    }
    this.leiste();
  }
  leiste() {
    for (const k of this.typKnoepfe) { k.waehlen(k.id === Stand.typ); k.bild.clear(); maleWerk(k.bild, -54, k.id === 'boeller' ? 2 : 0, k.id === 'boeller' ? .42 : .55, k.id, huelle(Stand.werk[k.id])); }
    this.tonKnopf.text.setText(Klang.aus ? 'Ton aus' : 'Ton an');
  }
  anordnen() {
    kamera(this); const { l, r, o, u } = BILD, y = u - 44;
    if (STIL.id === 'pixel' && this.renderer.type === Phaser.WEBGL) { if (!this.pixel) { this.welt.enableFilters(); this.pixel = this.welt.filters.internal.addPixelate(1); } this.pixel.amount = Math.max(0, 3 * BILD.f - 2); }
    this.typKnoepfe.forEach((k, i) => k.setPosition(480 - 362 + i * 158, y)); this.werkKnopf.setPosition(480 + 112, y); this.showKnopf.setPosition(480 + 253, y); this.bauKnopf.setPosition(480 + 384, y);
    this.pauseKnopf.setPosition(r - 56, o + 42); this.tonKnopf.setPosition(this.modus === 'spiel' ? r - 150 : r - 56, o + 42);
    this.talerText.setPosition(r - 14, o + 90);
    this.erfolgKnopf.setPosition(this.modus === 'spiel' ? r - 247 : r - 153, o + 42);
    this.standKnopf.setPosition(r - 270, o + 42);
    this.auftragText.setPosition(l + 18, o + 12); this.hinweis.setPosition(l + 18, o + 12 + this.auftragText.height);
    this.warnung?.setPosition(480, u - 22); this.stilKnoepfe?.forEach((k, i) => k.setPosition(192 + i * 192, u - 74));
  }
  rufen(text, x, y) {
    y -= this.rufe++ % 5 * 30;
    const t = schrift(this, Phaser.Math.Clamp(x, BILD.l + 370, BILD.r - 120), y, text, 28, STIL.wahl, { stroke: css(STIL.papier), strokeThickness: 6 }).setDepth(19);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1900, ease: 'Quad.easeIn', onComplete: () => { t.destroy(); this.rufe = Math.max(0, this.rufe - 1); } });
  }
  auftragZeigen(tipp) {
    const a = auftragJetzt();
    this.auftragText.setText(a.wunsch ? a.text : `${Stand.auftrag + 1} von ${AUFTRAEGE.length}: ${a.text}`);
    this.hinweis.setText(tipp ?? a.tipp); this.anordnen();
  }
  melden(e) {
    if (this.show) return;                         // während der Show zählt nur die Show
    if (this.merkFuer !== Stand.auftrag) { this.merkFuer = Stand.auftrag; this.merk = {}; }
    const a = auftragJetzt(), erg = !this.fertig && a.pruefe(e, this.merk);
    if (!erg) return;
    if (erg !== true) { if (!a.wunsch) this.auftragZeigen(erg); return; }
    this.fertig = true; const n = a.wunsch ? LOHN.wunsch : Stand.auftrag < FEST ? LOHN.auftrag : LOHN.meister; this.lohn(n); this.hinweis.setText(`Geschafft! ${n} Taler für dich.`);
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .2, laut: .1 }), 200 + i * 90));
    this.spaeter.push({ t: 2.6, tu: () => {
      this.fertig = false; if (a.wunsch) { Stand.wunsch = null; if (++Stand.wuensche >= 5) erfolg(this, 'wuensche'); } else {
        if (Stand.auftrag === 7) erfolg(this, 'doppel'); if (a.echo) erfolg(this, 'echo');
        if (++Stand.auftrag === FEST) erfolg(this, 'fest'); if (Stand.auftrag === AUFTRAEGE.length) erfolg(this, 'meister');
      }
      sichern();
      if (this.show) return;                       // schon wieder eine Show gestartet: nicht stören
      if (auftragJetzt().heil && this.teile.some(t => !t.fest)) this.aufbauen();
      const kann = UPGRADES.some(u => !Stand.kauf[u.id] && u.preis <= Stand.taler);
      this.auftragZeigen(kann && !this.gesagt ? 'Du hast genug Taler für ein Upgrade. Schau in die Werkstatt!' : undefined); this.gesagt ||= kann;
      if (!a.wunsch && (Stand.auftrag === FEST || Stand.auftrag === AUFTRAEGE.length)) { this.ziel = null; this.scene.pause(); this.scene.launch('Ende'); }
    } });
  }
  // Meterleiste: Strich alle 100 m, gemessen von der Eule bis zum Boden
  massstab(D) {
    this.leistenBild = this.add.graphics().setDepth(D - 1).setVisible(this.modus === 'spiel'); this.leistenText = [];
    for (let m = 100; m <= 900; m += 50) {
      const x = EULE.x + Math.sqrt(Math.max(0, m * m - (420 - EULE.y) ** 2)), voll = m % 100 === 0; if (x > 958) break;
      const y = this.grund(x) + 5; this.leistenBild.lineStyle(voll ? 3 : 2, STIL.kreide, voll ? 1 : .6); this.leistenBild.lineBetween(x, y, x, y + (voll ? 13 : 8));
      if (voll && m > 100) this.leistenText.push(schrift(this, x, 447, `${m} m`, 17, STIL.kreide, { stroke: css(STIL.papier), strokeThickness: 4 }).setDepth(D - 1).setVisible(this.modus === 'spiel'));
    }
  }

  // ---------- Show: spielt Stand.show ab und zählt mit ----------
  showBauen() { this.ziel = null; sichern(); this.scene.pause(); this.scene.launch('ShowBau'); this.scene.bringToTop('ShowBau'); }
  showStarten() {
    this.aufbauen(); this.flieger = []; this.schall = []; this.wunder = []; this.uhr = null; this.merk = {};
    this.show = { t: -1.4, plan: Stand.show.map(s => ({ ...s })).sort((a, b) => a.t - b.t), folge: [], ruhe: 0 };
    this.auftragText.setText('Deine Show läuft'); this.hinweis.setText('Zurücklehnen und zuschauen.'); this.showKnopf.text.setText('Abbrechen'); this.showKnopf.text.setFontSize(groesse(20));
  }
  showAbbrechen() { this.show = null; this.showKnopf.text.setText('Show').setFontSize(groesse(27)); this.auftragZeigen(); }
  showSchritt(dt) {
    const s = this.show; s.t += dt;
    if (s.ende) { if ((s.ende -= dt) <= 0) this.showTafel(s); return; }
    while (s.plan[0]?.t <= s.t) { const p = s.plan.shift(); this.zuenden(p.x, 0, 210, p.typ, p, true); }
    if (s.plan.length || this.flieger.length || this.wunder.length || this.schall.some(x => x.e)) return;
    if ((s.ruhe += dt) < 1.2) return;
    Object.assign(s, applaus(s.folge, this.teile.every(t => t.fest)), { ende: 2.4 });
    KNALL.applaus(.3 + s.punkte / 100); this.hinweis.setText(`${s.punkte} Punkte Applaus!`);
    for (const h of this.haeuser) for (const t of h.teile) if (t.fest) this.tweens.add({ targets: t.b, y: t.hy - 4 - s.punkte * .12, duration: 130, delay: h.x % 7 * 30, yoyo: true, repeat: Math.round(s.punkte / 14), ease: 'Sine.easeOut', onStop: () => t.b.setY(t.y) });   // die Häuser hüpfen vor Freude
  }
  showTafel(s) {
    const { punkte, zeilen, folge } = s, vorher = Stand.showBest; this.showAbbrechen();
    const lohn = SHOW_STERNE.reduce((n, [p, l]) => n + (punkte >= p && vorher < p ? l : 0), 0); this.lohn(lohn);
    Stand.showBest = Math.max(vorher, punkte); sichern();
    if (punkte >= 50) erfolg(this, 'show'); if (punkte >= 90) erfolg(this, 'ovation'); if (folge.length === 5 && folge.every(f => !f.stuecke)) erfolg(this, 'luftnummer');
    this.melden({ art: 'show', punkte, folge });
    this.scene.pause(); this.scene.launch('Applaus', { zeilen, punkte, lohn }); this.scene.bringToTop('Applaus');
  }
  werkstatt() { werkPlatz = null; this.ziel = null; this.scene.pause(); this.scene.launch('Werkstatt'); this.scene.bringToTop('Werkstatt'); }
  pause(an) { this.pausiert = an; this.sicher = false; this.neuKnopf.text.setText('Neues Spiel'); this.vollKnopf?.text.setText(Vollbild.text); sichern(); this.ziel = null; this.pauseBild.setVisible(an); this.pauseKnopf.setVisible(!an); an ? this.time.timeScale = 0 : this.time.timeScale = 1; }
  taste(e) {
    if (e.code === 'KeyM') { Klang.aus = !Klang.aus; return this.leiste(); }
    if (this.modus !== 'spiel') return;
    if (e.code === 'KeyP') return this.pause(!this.pausiert);
    if (this.pausiert) return;
    const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code);
    if (i >= 0) { Stand.typ = Object.keys(TYPEN)[i]; this.leiste(); }
    if (e.code === 'KeyW') this.werkstatt();
    if (e.code.startsWith('Arrow')) {
      this.tastet = true;
      if (e.code === 'ArrowLeft') this.zielX = Math.max(135, this.zielX - 10); if (e.code === 'ArrowRight') this.zielX = Math.min(rechts(), this.zielX + 10);
      if (e.code === 'ArrowUp') this.winkel = Math.max(-1.25, this.winkel - .06); if (e.code === 'ArrowDown') this.winkel = Math.min(1.25, this.winkel + .06);
    }
    if (e.code === 'Space' && !e.repeat && !this.show) this.zuenden(this.zielX, this.winkel);
  }
}
