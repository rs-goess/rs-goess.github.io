// Szenen: Garage (Bild) und Rennen. Regeln in fahrt.js, Grafik in zeichnen.js, Knöpfe in bedienung.js.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zahl = h => parseInt(h.slice(1), 16);
const mische = (a, b, t) => [16, 8, 0].reduce((s, v) => s | Math.round(((a >> v) & 255) + (((b >> v) & 255) - ((a >> v) & 255)) * t) << v, 0);
const zeichenAn = () => ({ ...Stand.an });
const Rennszene = () => window.spiel?.scene.isActive('Rennen') ? spiel.scene.getScene('Rennen') : null;

// Zweitakter: zwei Töne im Takt der Drehzahl
class Motor {
  start() {
    if (this.g || !Klang.ctx) return;
    const c = Klang.ctx; this.g = c.createGain(); this.g.gain.value = 0;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 2; this.f = f;
    this.o = ['sawtooth', 'square'].map((t, i) => { const o = c.createOscillator(); o.type = t; const g = c.createGain(); g.gain.value = i ? .35 : .6; o.connect(g).connect(f); o.start(); return o; });
    f.connect(this.g).connect(c.destination);
  }
  lauf(dreh, gas, boost) {
    this.start(); if (!this.g) return;
    const t = Klang.ctx.currentTime, h = 38 + dreh * 105 + (boost ? 45 : 0) + Math.random() * 5;
    this.o[0].frequency.setTargetAtTime(h, t, .06); this.o[1].frequency.setTargetAtTime(h / 2, t, .06);
    this.f.frequency.setTargetAtTime(gas ? 1300 : 600, t, .08); this.g.gain.setTargetAtTime(Klang.aus ? 0 : gas ? .05 : .025, t, .06);
  }
  still() { if (this.g) this.g.gain.setTargetAtTime(0, Klang.ctx.currentTime, .05); }
  ende() { if (!this.g) return; this.still(); const o = this.o; setTimeout(() => o.forEach(x => x.stop()), 300); this.g = null; }
}

class Szene extends Phaser.Scene {
  // Kamera rechnet in Spieleinheiten, gezeichnet wird in Gerätepunkten.
  kamera() { this.cameras.main.setOrigin(0, 0).setZoom(Bild.fein); }
}

class Garage extends Szene {
  constructor() { super('Garage'); }
  create() {
    this.weg = false; this.kamera(); dinge(this); landschaft(this, 'dorf');
    this.hinten = this.add.container(); this.vorn = this.add.container();
    $('rennen').hidden = true; $('garage').hidden = false; $('garage').style.opacity = 1;
    erfolgePruefen().forEach(erfolgZeigen); garageZeigen(); this.passen(); this.aufbauen();
    this.cameras.main.fadeIn(200, 239, 230, 210);
    if (Stand.rennen === 0 && !Stand.figur.name) reiter = 'strecke';
  }
  passen() {
    this.kamera();
    const { b, h } = Bild, y = this.boden = h - 118;
    this.hinten.removeAll(true);
    const w = setze(this, 'himmel-dorf').setDisplaySize(b, h), g = this.add.graphics(), H = this.hinten;
    H.add([w, setze(this, 'fern-dorf', 0, y - 230), setze(this, 'mitte-dorf', -300, y - 180), g]);
    // Haus wie auf dem Bogen: links Ziegelwand bis zum Rand, unten Pflaster, rechts der Wolkenbaum
    H.add([setze(this, 'baum', 352, y + 4)]);
    const wand = Math.min(400, y - 78), gk = 'garage-' + wand;
    if (!this.textures.exists(gk)) bild(this, gk, 320, wand + 20, 10, wand + 12, c => {
      flaeche(c, kasten(-8, -wand, 296, wand + 2), F.ziegel, { eckig: true, rand: 2.4 });
      for (let q = 17 - wand, i = 0; q < 0; q += 17, i++) { strich(c, [[-8, q], [288, q]], 1, '#8E543B', { mal: 1 }); for (let x = i % 2 * 17; x < 286; x += 34) if (zuf() > .22) strich(c, [[x, q], [x, q - 16]], zuf() > .8 ? 2 : 1, '#8E543B', { mal: 1 }); }
      flaeche(c, kasten(22, -196, 238, 198), '#4A4542', { hatch: F.stift, eckig: true, abstand: 4, rand: 3 });
      for (let i = 0; i < 4; i++) flaeche(c, kasten(22, -210 + i * 8, 238, 8), '#CDBB9A', { eckig: true, rand: 1.3 });
      flaeche(c, kasten(74, -256, 134, 34), F.weiss, { eckig: true, rand: 2 }); c.fillStyle = F.stift; c.font = '700 26px "Cabin Sketch"'; c.textAlign = 'center'; c.fillText('Garage', 141, -230);
      strich(c, [[44, -150], [44, -104]], 3, '#8A8478'); flaeche(c, kasten(36, -106, 16, 12), '#8A8478', { eckig: true }); strich(c, [[66, -150], [66, -112]], 3, '#8A8478'); flaeche(c, kreis(66, -108, 6), '#8A8478');
    }, { Z: 2.5 });
    H.add(setze(this, gk, 0, y));
    g.fillStyle(0xCFC5B0).fillRect(0, y, b, h - y).lineStyle(2, 0x9A9080);
    for (let q = y + 2, i = 0; q < h; q += 24, i++) { g.lineBetween(0, q, b, q); for (let x = i % 2 * 24; x < b; x += 48) g.lineBetween(x, q, x - 6, q + 24); }
  }
  aufbauen(wackeln) {
    const alt = Object.keys(this.textures.list).filter(k => /^(fahrer-ich|steht-)/.test(k));
    this.vorn.removeAll(true);
    const y = this.boden + 6, an = zeichenAn(), sk = 'steht-' + JSON.stringify([Stand.figur, Stand.an]);
    this.moped = baueMoped(this, { typ: Stand.moped, tuning: Stand.mopeds[Stand.moped], figur: Stand.figur, an }).setScale(1.25).setPosition(118, y - 47);
    this.moped.fahrer.setVisible(false);
    bild(this, sk, 150, 190, 75, 182, c => stehend(c, Stand.figur, an), { Z: 3, rand: 2 });
    this.figur = setze(this, sk, 298, y + 8);
    this.vorn.add([setze(this, 'schatten', 118, y - 2).setScale(1.2, 1), setze(this, 'schatten', 298, y + 6).setScale(.6, .9), this.moped, this.figur]);
    for (const k of alt) if (!k.startsWith(this.moped.fahrer.texture.key) && k !== sk) this.textures.remove(k);
    if (!ruhig) this.tweens.add({ targets: this.figur, scaleY: this.figur.scaleY * 1.015, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (wackeln) this.tweens.add({ targets: this.moped, y: y - 58, duration: 90, yoyo: true });
  }
  los() {
    if (this.weg) return;
    this.weg = true; $('garage').style.opacity = 0; $('garage').style.pointerEvents = 'none';
    ton({ von: 60, bis: 170, dauer: .6, form: 'sawtooth', laut: .08 });
    // Wunsch vom Bogen: Das Moped fährt von allein aus der Garage heraus.
    this.figur.setVisible(false); this.moped.fahrer.setVisible(true);
    this.tweens.add({ targets: this.moped, x: Bild.b + 160, duration: 1200, ease: 'Quad.easeIn', onComplete: () => { $('garage').style.pointerEvents = ''; this.scene.start('Rennen'); } });
    this.tweens.add({ targets: this.moped.raeder, rotation: 40, duration: 1200, ease: 'Quad.easeIn' });
  }
}

const ERGEBNIS = {
  sieg: n => [`Gewonnen${n}!`, 'Du warst vor dem Gegner im Ziel.'], zweiter: n => [`Zweiter Platz${n}`, 'Der Gegner war schneller. Heb dir Boost für den Schluss auf.'],
  ueberschlag: n => [`Überschlag${n}!`, 'Halte in der Luft mit Vor und Zurück das Gleichgewicht.'], leer: n => [`Puste weg${n}!`, 'Sammle mehr Paulaner Spezi für deine Ausdauer.'],
  polizei: n => [`Erwischt${n}!`, 'Dein Tuning war sichtbar. Versteck es vor der Kontrolle.']
};
const GEGNER = [['hemd', 4], ['hemd', 2], ['hemd', 3]];

class RennSzene extends Szene {
  constructor() { super('Rennen'); }
  create() {
    const s = Stand.strecke, L = this.L = LAND[s];
    this.neuErfolg = []; this.pruefZeit = 0;
    this.r = window.rennen = new Rennen({ siege: Stand.siege[s], tuning: Stand.mopeds[Stand.moped], moped: Stand.moped, strecke: s });
    this.vor = 2.4; this.vorbei = this.halt = false; this.serie = 0; this.takt = 0; this.kipp = 0; this.bilder = [0, 0]; this.nachlauf = 0;
    dinge(this); landschaft(this, s);
    const fest = (o, d) => o.setScrollFactor(0).setDepth(d);
    this.himmel = fest(setze(this, 'himmel-' + s), -100); this.himmel2 = L.himmel2 ? fest(setze(this, 'himmel2-' + s), -99).setAlpha(0) : null;
    this.gestirn = s === 'feld' ? fest(setze(this, 'sonne'), -95) : s === 'bruch' ? fest(setze(this, 'mond'), -95) : null;
    this.wolken = s === 'bruch' ? [] : [0, 1, 2].map(i => fest(setze(this, 'wolke'), -93).setScale(.5 * (.6 + i * .2)).setData('x', i * 430 + 80));
    this.voegel = s === 'bruch' ? [] : [0, 1, 2].map(i => fest(setze(this, 'vogel'), -92).setData('x', i * 46));
    this.fern = fest(this.add.tileSprite(0, 0, 10, 300, 'fern-' + s).setOrigin(0), -90).setTileScale(1 / 1.5);
    this.mitte = fest(this.add.tileSprite(0, 0, 10, 300, 'mitte-' + s).setOrigin(0), -80).setTileScale(1 / 1.5);
    this.boden = this.add.graphics(); this.licht = this.add.graphics().setDepth(2);
    this.korn = fest(this.add.tileSprite(0, 0, 10, 10, 'korn').setOrigin(0), 50);
    // Dinge am Rand, mit festem Zufall je Strecke
    const w = wuerfel(s.length * 31 + 5), S = this.r.s; this.deko = [];
    for (let x = 500, i = 0; x < this.r.art.laenge + 900; x += 330 + w() * 420, i++) {
      const k = L.deko[Math.floor(w() * L.deko.length)], breit = DEKO[k][0] * .4;
      this.deko.push(setze(this, k, x, Math.max(S.hoehe(x - breit), S.hoehe(x + breit)) + 6).setDepth(-10).setScale(.5 * (.85 + w() * .3)).setVisible(false));
    }
    const zx = this.r.art.laenge; setze(this, 'ziel', zx - 60, S.hoehe(zx) + 4).setDepth(-5);
    this.flaschen = this.r.flaschen.map(f => setze(this, 'flasche', f.x, f.y).setDepth(2));
    const an = zeichenAn(), n = Stand.siege[s], gf = { ...NEUE_FIGUR, haut: n % 4, hose: 4, frisur: 1, [GEGNER[n % 3][0]]: GEGNER[n % 3][1] };
    this.schatten = [0, 1, 2].map(() => setze(this, 'schatten').setDepth(1));
    this.gegner = baueMoped(this, { typ: 'gegner', figur: gf, an: { kopf: 'helm', helmfarbe: F.helm }, name: 'gegner' }).setDepth(3);
    this.polizei = this.add.container(0, 0, [this.blau = this.add.rectangle(-4, -49, 22, 9, zahl(F.licht)).setStrokeStyle(2, zahl(F.stift)), this.wagen = setze(this, 'polizei')]).setDepth(4).setVisible(false);
    this.moped = baueMoped(this, { typ: Stand.moped, tuning: Stand.mopeds[Stand.moped], figur: Stand.figur, an }).setDepth(5);
    this.teile = Array.from({ length: 36 }, () => ({ b: setze(this, 'kringel').setDepth(6).setVisible(false), t: 0 }));
    this.motor = new Motor(); this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.motor.ende());
    // Oberfläche
    loslassen(); $('garage').hidden = true; $('rennen').hidden = false; $('karte').hidden = true; $('griffe').hidden = false; $('mitte').textContent = '';
    $('rennen').classList.toggle('nacht', s === 'bruch'); $('g-tarn').className = 'griff'; $('tarntext').textContent = 'Tuning verstecken'; this.alt = {};
    this.meldung(Stand.rennen ? '' : 'Gas halten. In der Luft mit Vor und Zurück ausbalancieren.', 6);
    this.passen(); this.malen(0); this.cameras.main.fadeIn(200, 239, 230, 210);
  }
  passen() {
    this.kamera(); const { b, h } = Bild;
    this.himmel.setDisplaySize(b, h); this.himmel2?.setDisplaySize(b, h);
    for (const t of [this.fern, this.mitte]) t.setSize(b, 300);
    this.korn.setSize(b, h);
  }
  meldung(text, dauer = 2.5) { $('meldung').textContent = text; $('meldung').hidden = !text; this.meldZeit = dauer; }
  boosten() {
    if (this.vor > 0 || this.halt || this.vorbei) return;
    if (!this.r.boosten()) { ton({ von: 160, bis: 120 }); if (this.r.tarnt) this.meldung('Boost ist versteckt'); }
  }
  tarnen() {
    if (this.vor > 0 || this.halt || this.vorbei || this.r.kontrolle > 0) return;
    this.r.tarnen(); ton(this.r.tarnt ? { von: 600, bis: 250, dauer: .2 } : { von: 250, bis: 600, dauer: .2 });
    $('g-tarn').classList.toggle('tarnt', this.r.tarnt); $('tarntext').textContent = this.r.tarnt ? 'Tuning versteckt' : 'Tuning verstecken';
  }
  streuen(key, x, y, n, { vx = 0, vy = -60, wild = 60, zeit = .7, fall = 0, gross = 1 } = {}) {
    for (const t of this.teile) {
      if (t.t > 0) continue;
      if (n-- <= 0) return;
      const u = this.textures.get(key).ursprung;
      t.b.setTexture(key).setOrigin(u[0], u[1]).setPosition(x, y).setVisible(true).setRotation(Math.random() * 6);
      Object.assign(t, { t: zeit * (.7 + Math.random() * .6), z: zeit, vx: vx + (Math.random() - .5) * wild, vy: vy + (Math.random() - .5) * wild, fall, g: u[2] * gross });
    }
  }
  update(_, ms) {
    if (this.halt) return;
    const dt = Math.min(ms / 1000, .05), r = this.r, m = r.moped;
    this.messen(ms);
    if (this.vor > 0) {
      const a = Math.ceil(this.vor / .8), n = Math.ceil((this.vor -= dt) / .8);
      if (n !== a || !$('mitte').textContent) { $('mitte').textContent = n > 0 ? n : 'Los!'; ton({ von: n > 0 ? 400 : 800 }); }
      if (n <= 0) this.time.delayedCall(600, () => { if (!this.vorbei) $('mitte').textContent = ''; });
    } else if (!this.vorbei) { r.weiter(dt, Griff); for (const x of r.meldungen.splice(0)) this.ereignis(x); if (r.status !== 'faehrt') this.schluss(); }
    else if (r.status !== 'ueberschlag' && this.nachlauf < 3) {   // nach dem Ziel oder der Kontrolle ausrollen
      this.nachlauf += dt; this.rest = (this.rest ?? 0) + dt;
      while (this.rest > WERTE.schritt) { this.rest -= WERTE.schritt; m.boost = 0; m.schritt(WERTE.schritt, { bremse: m.vx > 12 }); if (m.boden) m.vx *= .985; }
      if (r.polizei) { r.polizei.x += (m.x - 125 - r.polizei.x) * Math.min(1, 5 * dt); r.polizei.legen(); r.polizeiZeit += dt; }
    }
    if (!this.vorbei && this.vor <= 0 && (this.pruefZeit += dt) > .3) { this.pruefZeit = 0; this.erfolge(); }
    if (this.meldZeit > 0 && (this.meldZeit -= dt) <= 0) this.meldung('');
    this.malen(dt);
  }
  // Zu langsames Gerät: ab der nächsten Szene in einfacher Auflösung zeichnen
  messen(ms) {
    if (ms > 200 || Stand.grob) return;
    this.bilder[0]++; this.bilder[1] += ms;
    if (this.bilder[0] === 240) { if (this.bilder[1] / 240 > 27) { Stand.grob = true; anpassen(); } this.bilder = [0, 0]; }
  }
  erfolge(leise) { for (const e of erfolgePruefen(this.r)) { this.neuErfolg.push(e); if (!leise) erfolgZeigen(e); } }
  ereignis(x) {
    const zaehl = { flasche: 'flaschen', freigabe: 'kontrollen', abgehaengt: 'abgehaengt', ueberschlag: 'stuerze' }[x];
    if (zaehl) Stand.zaehler[zaehl]++;
    const m = this.r.moped, p = m.punkt(-44, 34);
    if (x === 'flasche') {
      this.r.flaschen.forEach((f, i) => { const b = this.flaschen[i]; if (!f.da && b.active && !b.weg) { b.weg = true; this.tweens.add({ targets: b, y: b.y - 50, alpha: 0, duration: 260, onComplete: () => b.destroy() }); } });
      ton({ form: 'rauschen', dauer: .18, laut: .05 }); ton({ von: 500 + 60 * this.serie, bis: 900 + 60 * this.serie, dauer: .15 }); this.serie = Math.min(8, this.serie + 1);
    }
    if (x === 'landung') { ton({ form: 'rauschen', dauer: .12, laut: .1 }); this.streuen('staub', p.x, p.y, 5, { wild: 120 }); this.kipp = .16; }
    if (x === 'boost') { ton({ form: 'rauschen', dauer: .5, laut: .12 }); ton({ von: 120, bis: 420, dauer: .5, form: 'sawtooth', laut: .06 }); }
    if (x === 'salto') { ton({ von: 600, bis: 1400, dauer: .3 }); this.meldung(`Salto! +${WERTE.saltoGeld} € und ein Boost`); }
    if (x === 'polizei') { this.meldung('Polizei! Abhängen oder Tuning verstecken', 4); $('g-tarn').classList.add('ruf'); }
    if (x === 'kontrolle') { this.meldung('Fahrzeugkontrolle ...', 3); ton({ von: 500, bis: 350, dauer: .3 }); }
    if (x === 'freigabe') this.meldung('Alles original. Gute Fahrt!', 3);
    if (x === 'abgehaengt') this.meldung('Polizei abgehängt!');
    if (['freigabe', 'abgehaengt', 'kontrolle'].includes(x)) $('g-tarn').classList.remove('ruf');
  }
  malen(dt) {
    const r = this.r, m = r.moped, cam = this.cameras.main, S = r.s, { b, h } = Bild, zeit = this.takt += dt, L = this.L;
    const weit = klemme(m.x / r.art.laenge, 0, 1), abend = L.himmel2 ? klemme((weit - .15) / .7, 0, 1) : 0, nacht = r.art === STRECKEN.bruch;
    // Kamera
    const zx = m.x - b * .34 + m.vx * .1, zy = Math.min(m.y, S.hoehe(m.x) - 30) * .5 + m.y * .5 - h * (h < 620 ? .44 : .5);
    cam.setScroll(dt ? cam.scrollX + (zx - cam.scrollX) * (1 - Math.exp(-14 * dt)) : zx, dt ? cam.scrollY + (zy - cam.scrollY) * (1 - Math.exp(-6 * dt)) : zy);
    const sx = cam.scrollX, sy = cam.scrollY;
    // Himmel und Ferne
    const daemmer = mische(0xFFFFFF, 0x8A6A78, abend);
    this.setz('n', nacht || abend > .5, v => $('rennen').classList.toggle('nacht', v));
    this.himmel2?.setAlpha(abend);
    if (this.gestirn) nacht ? this.gestirn.setPosition(b * .8, h * .24) : this.gestirn.setPosition(b * .68, h * (.2 + weit * .42));
    this.wolken.forEach((w, i) => w.setPosition(((w.getData('x') - sx * .03 - zeit * (4 + i)) % (b + 260) + b + 260) % (b + 260) - 130, h * (.17 + i * .07)));
    this.voegel.forEach((v, i) => { v.setPosition((v.getData('x') + zeit * 26 + sx * .02) % (b + 200) - 100, h * .3 + Math.sin(zeit * .7 + i) * 9 + i * 13); v.scaleY = .5 * (.55 + Math.abs(Math.sin(zeit * 5 + i)) * .6); });
    for (const w of [...this.wolken, ...this.voegel]) w.setTint(daemmer);
    const hub = klemme(-(sy + h * .5 - 380) * .1, -40, 40);
    this.fern.setPosition(0, h * .5 - 90 + hub).setTint(daemmer).tilePositionX = sx * .12 * 1.5; this.mitte.setPosition(0, h * .5 - 40 + hub * 1.6).setTint(daemmer).tilePositionX = sx * .28 * 1.5;
    const dekoTint = nacht ? 0x9BA3BA : mische(0xFFFFFF, 0xA98A8C, abend);
    for (const d of this.deko) { const da = d.x > sx - 200 && d.x < sx + b + 200; d.setVisible(da); if (da) d.setTint(dekoTint); }
    // Boden
    const g = this.boden.clear(), x0 = Math.floor(sx / 20) * 20 - 20, x1 = x0 + b + 60, unten = sy + h + 20, oben = [];
    for (let x = x0; x <= x1; x += 20) oben.push({ x, y: S.hoehe(x) });
    const flaechig = (v, f) => g.fillStyle(f).fillPoints([...oben.map(p => ({ x: p.x, y: p.y + v + (v ? Math.sin(p.x / 70) * 7 : 0) })), { x: x1, y: unten }, { x: x0, y: unten }], true);
    flaechig(0, mische(L.boden, 0x6B5150, abend)); flaechig(46, mische(L.tief, 0x54403F, abend));
    g.lineStyle(4.5, L.strich).strokePoints(oben); g.lineStyle(1.6, L.strich, .55);
    for (let x = Math.floor(sx / 17) * 17; x < x1; x += 17) {
      const z = Math.abs(Math.sin(x * 12.9898) * 43758.5) % 1, y = S.hoehe(x);
      if (z < .5) { g.lineBetween(x, y, x - 3, y - 7 - z * 9); g.lineBetween(x + 3, y, x + 5, y - 6 - z * 7); }
      else g.lineBetween(x, y + 9 + z * 34, x + 8, y + 17 + z * 34);
    }
    // Moped und Fahrer
    const an = this.moped, kippt = r.status === 'faehrt' && !r.kontrolle && this.vor <= 0 ? (Griff.vor ? .2 : Griff.zurueck ? -.22 : 0) : 0;
    this.lehn = (this.lehn ?? 0) + (kippt - (this.lehn ?? 0)) * Math.min(1, dt * 12); this.kipp = Math.max(0, this.kipp - dt);
    if (this.vorbei !== 'sturz') an.setPosition(m.x, m.y).setRotation(m.a);
    an.raeder.forEach((rad, i) => { rad.y = 20 - m.druck[i] * .5; rad.rotation = m.dreh; });
    const ruettel = m.boden && !ruhig ? Math.sin(zeit * 55) * .5 : 0;
    if (this.vorbei !== 'sturz') { an.fahrer.setPosition(-this.lehn * 14, this.kipp * 40 + ruettel).setRotation(this.lehn); an.jubel.setPosition(0, ruettel); }
    an.moped.y = ruettel * .5; if (an.blume) an.blume.rotation = Math.sin(zeit * 7) * .12 - klemme(m.vx / 1500, 0, .3); if (an.zwerg) { an.zwerg.y = -26 + ruettel * 2 - this.kipp * 60; an.zwerg.rotation = -.12 + Math.sin(zeit * 11) * .05; } if (an.fuchs) an.fuchs.rotation = -klemme(m.vx / 900, 0, .6) + Math.sin(zeit * 9) * .08;
    an.decke.setVisible(r.tarnung > 0).setAlpha(r.tarnung / WERTE.tarnZeit).setPosition(0, ruettel * .5 - (1 - r.tarnung / WERTE.tarnZeit) * 40);
    an.flamme.setVisible(m.boost > 0).setScale(.33 * (1 + Math.random() * .4), .33);
    // Gegner, Polizei
    const geg = r.gegner; if (this.vorbei) geg.schritt(dt);
    this.gegner.setPosition(geg.x, geg.y - 38 + Math.sin(zeit * 50) * .4).setRotation(geg.a); this.gegner.raeder.forEach(q => { q.rotation = geg.x / 20; });
    const p = r.polizei; this.polizei.setVisible(!!p);
    if (p) {
      this.polizei.setPosition(p.x, p.y - 18).setRotation(p.a); if (this.wagen.texture.key !== (p.dreht ? 'polizei-links' : 'polizei')) this.wagen.setTexture('polizei-links');
      const a = Math.floor(r.polizeiZeit * 3) % 2; this.blau.setAlpha(p.dreht || a ? 1 : .3).setFillStyle(p.dreht ? 0x5A5550 : zahl(F.licht));
      if (a !== this.sirene && !p.dreht) { this.sirene = a; if (!r.kontrolle && !this.vorbei) ton({ von: a ? 585 : 440, dauer: .32, form: 'square', laut: .02 }); }
      if (!p.dreht && !r.kontrolle && !this.vorbei && this.meldZeit < .3) this.meldung(`Polizei hinter dir: ${Math.max(0, Math.round((m.x - 125 - p.x) / WERTE.pxProMeter))} m`, .3);
    }
    [[m.x, m.y + 38], [geg.x, geg.y], [p?.x ?? -9999, p?.y ?? 0]].forEach(([x, y], i) => { const o = S.hoehe(x), luft = Math.max(0, o - y); this.schatten[i].setPosition(x - abend * 26, o + 2).setRotation(Math.atan(S.steigung(x))).setScale((1 + abend * .9) * klemme(1 - luft / 400, .4, 1), 1).setAlpha(nacht ? .5 : 1); });
    // Scheinwerfer bei Dämmerung und Nacht
    const hell = nacht ? .3 : klemme((abend - .55) * .9, 0, .3), l = this.licht.clear();
    if (hell > 0) for (const [o, w, y] of [...(this.vorbei === 'sturz' ? [] : [[m, m.a, m.y]]), [geg, geg.a, geg.y - 38]]) {
      const c = Math.cos(w), s = Math.sin(w), q = (lx, ly) => ({ x: o.x + lx * c - ly * s, y: y + lx * s + ly * c });
      l.fillStyle(0xF7E7A8, hell).fillPoints([q(50, -36), q(330, -58), q(340, 60)], true).fillStyle(0xF7E7A8, hell * .8).fillPoints([q(50, -36), q(200, -46), q(206, 22)], true);
    }
    // Qualm und Teilchen
    const gas = Griff.gas && !this.vorbei && this.vor <= 0;
    this.qualm = (this.qualm ?? 0) - dt;
    if (this.qualm < 0) { const q = m.punkt(-82, Stand.moped === 'ziege' ? -18 : 28); this.streuen(gas && m.boost > 0 ? 'zettel' : 'kringel', q.x, q.y, 1, { vx: m.vx * .4 - 50, vy: -36, wild: 26, zeit: .8, gross: .55 + (gas ? .3 : 0) }); this.qualm = gas ? .075 : .3; }
    for (const t of this.teile) if (t.t > 0) { t.t -= dt; t.vy += t.fall * dt; t.b.x += t.vx * dt; t.b.y += t.vy * dt; t.b.rotation += dt * 2; t.b.setAlpha(klemme(t.t / t.z * 1.4, 0, .9)).setScale(t.g * (t.fall ? 1 : 1.7 - t.t / t.z)); if (t.t <= 0) t.b.setVisible(false); }
    if (this.r.status === 'faehrt' && dt) this.motor.lauf(klemme(Math.abs(m.vx) / 620, 0, 1.2) + (gas && !m.boden ? .25 : 0), gas, m.boost > 0); else this.motor.still();
    this.anzeigen(p);
  }
  // HTML nur anfassen, wenn sich etwas ändert
  setz(k, wert, tun) { if (this.alt[k] !== wert) { this.alt[k] = wert; tun(wert); } }
  anzeigen(p) {
    const r = this.r, m = r.moped, W = WERTE, weg = $('weg'), w = this.breite ??= weg.offsetWidth, ort = x => Math.round(klemme(x / r.art.laenge, 0, 1) * w);
    this.setz('a', Math.round(r.ausdauer), v => { $('ausdauer').lastChild.style.setProperty('--v', v + '%'); $('ausdauer').classList.toggle('leer', v < 25); });
    this.setz('t', Math.round(Math.abs(m.vx) * 3.6 / W.pxProMeter), v => { $('tempo').textContent = v + ' km/h'; });
    this.setz('i', ort(m.x), v => { weg.children[2].style.transform = `translateX(${v}px)`; });
    this.setz('g', ort(r.gegner.x), v => { weg.children[0].style.transform = `translateX(${v}px)`; });
    this.setz('p', p ? ort(p.x) : -1, v => { weg.children[1].hidden = v < 0; weg.children[1].style.transform = `translateX(${v}px)`; });
    this.setz('b', `${r.boost.toFixed(2)}${r.tarnt}`, () => { [...$('g-boost').querySelectorAll('i')].forEach((e, i) => e.style.setProperty('--v', klemme(r.boost - i, 0, 1) * 100 + '%')); $('g-boost').classList.toggle('leer', r.boost < 1 || r.tarnt); });
  }
  schluss() {
    const r = this.r, st = r.status, m = r.moped, an = this.moped, sieg = st === 'sieg';
    this.vorbei = st === 'ueberschlag' ? 'sturz' : true; loslassen(); $('griffe').hidden = true; this.meldung(''); $('mitte').textContent = '';
    r.warPleite = Stand.geld <= 0;
    const geld = Math.max(-Stand.geld, r.geld()); Stand.geld += geld; Stand.rennen++; if (sieg) Stand.siege[Stand.strecke]++;
    const neu = sterneGeben(sieg ? 3 : st === 'zweiter' ? 2 : 1); sichern(); this.erfolge(true);
    if (sieg) { an.fahrer.setVisible(false); an.jubel.setVisible(true); [523, 659, 784, 1047].forEach((t, i) => this.time.delayedCall(i * 130, () => ton({ von: t, dauer: .25 }))); this.streuen('zettel', m.x, m.y - 120, 24, { vx: m.vx * .5, vy: -160, wild: 420, zeit: 1.8, fall: 300 }); }
    else ton({ von: 300, bis: 80, dauer: .5, form: 'sawtooth' });
    if (st === 'ueberschlag') {                            // Fahrer fliegt im Bogen ins Gras
      if (!ruhig) this.cameras.main.shake(160, .008);
      this.streuen('staub', m.x, m.y - 20, 10, { wild: 220 });
      const f = an.fahrer, ab = m.punkt(0, 0); an.remove(f); f.setPosition(ab.x, ab.y).setRotation(m.a).setDepth(6);
      const zx = m.x + 130 + klemme(m.vx * .25, 0, 120), zy = r.s.hoehe(zx) - 4;
      this.tweens.add({ targets: f, x: zx, duration: 800 }); this.tweens.add({ targets: f, rotation: 6.283 - .1, duration: 800 });
      this.tweens.add({ targets: f, y: Math.min(ab.y, zy) - 110, duration: 330, ease: 'Quad.out', onComplete: () => this.tweens.add({ targets: f, y: zy, duration: 470, ease: 'Quad.in', onComplete: () => { this.streuen('staub', zx, zy, 6); ton({ form: 'rauschen', dauer: .15, laut: .12 }); } }) });
      this.tweens.add({ targets: an, y: r.s.hoehe(m.x) - 26, rotation: m.a > 0 ? Math.PI : -Math.PI, duration: 350, ease: 'Quad.in' });
    }
    this.time.delayedCall(sieg ? 1700 : 1400, () => {
      const [t, u] = ERGEBNIS[st](Stand.figur.name ? ', ' + Stand.figur.name : ''), k = document.createElement('h2'); k.textContent = t;
      const liste = [...neu, ...this.neuErfolg.map(e => `${e.geheim ? 'Geheimer Erfolg' : 'Erfolg'}: ${e.name}, ${e.lohn}`)], mehr = liste.length - 2;
      if (mehr > 1) liste.splice(2, mehr, `und ${mehr} weitere, schau in der Garage`);
      stempel.length = 0; $('erfolg').hidden = true;
      karte(k.outerHTML + `<p>${u}</p><div class="plus" style="justify-content:center">${geld < 0 ? '−' : geld ? '+' : ''}${Math.abs(geld)} €</div>${r.saltos ? `<p>${r.saltos} Salto${r.saltos > 1 ? 's' : ''} geschafft</p>` : ''}${liste.map(n => `<p class="neu">${n}</p>`).join('')}`,
        [['Garage', 'los', zurGarage], ['Gleich nochmal', '', () => this.scene.restart()]]);
    });
  }
}

function anpassen() {
  if (document.activeElement?.tagName === 'INPUT') return;   // Bildschirmtastatur soll das Bild nicht stauchen
  messen();
  if (!window.spiel?.isBooted) return;
  spiel.scale.setZoom(Bild.k / Bild.fein); spiel.scale.resize(Math.round(Bild.b * Bild.fein), Math.round(Bild.h * Bild.fein));
  Object.assign(spiel.canvas.style, { width: Bild.b * Bild.k + 'px', height: Bild.h * Bild.k + 'px' });
  for (const s of spiel.scene.getScenes(true)) { s.breite = null; s.passen(); if (s.aufbauen && !s.weg) s.aufbauen(); }
}
let spaeter; addEventListener('resize', () => { clearTimeout(spaeter); spaeter = setTimeout(anpassen, 120); });
messen();
Promise.all(['24px "Patrick Hand"', '700 24px "Cabin Sketch"'].map(f => document.fonts.load(f))).catch(() => {}).then(() => {
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: Math.round(Bild.b * Bild.fein), height: Math.round(Bild.h * Bild.fein), backgroundColor: F.papier,
    scale: { mode: Phaser.Scale.NONE, zoom: Bild.k / Bild.fein }, input: { keyboard: false, mouse: false, touch: false }, audio: { noAudio: true }, banner: false,
    scene: [Garage, RennSzene]
  });
});
