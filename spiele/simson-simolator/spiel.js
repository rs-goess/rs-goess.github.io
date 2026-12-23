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
  blende() { const f = zahlFarbe(landVon('dorf').himmel[3]); this.cameras.main.fadeIn(200, f >> 16, f >> 8 & 255, f & 255); }
  kamera() { this.cameras.main.setOrigin(0, 0).setZoom(Bild.fein); }
}

class Garage extends Szene {
  constructor() { super('Garage'); }
  create({ neu } = {}) {
    if (neu) bilderWeg(this);
    this.weg = false; this.kamera(); dinge(this); landschaft(this, 'dorf');
    this.hinten = this.add.container(); this.vorn = this.add.container();
    $('rennen').hidden = true; $('garage').hidden = false; $('garage').style.opacity = 1;
    erfolgePruefen().forEach(erfolgZeigen); garageZeigen(); this.passen(); this.aufbauen();
    this.blende();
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
      flaeche(c, kasten(74, -256, 134, 34), F.weiss, { eckig: true, rand: 2 }); c.fillStyle = ART.linie(F.stift); c.font = schriftIn(26, 1); c.textAlign = 'center'; c.fillText('Garage', 141, -230);
      strich(c, [[44, -150], [44, -104]], 3, '#8A8478'); flaeche(c, kasten(36, -106, 16, 12), '#8A8478', { eckig: true }); strich(c, [[66, -150], [66, -112]], 3, '#8A8478'); flaeche(c, kreis(66, -108, 6), '#8A8478');
    }, { Z: 2.5 });
    H.add(setze(this, gk, 0, y));
    g.fillStyle(zahlFarbe(ART.fuell('#CFC5B0'))).fillRect(0, y, b, h - y).lineStyle(2, zahlFarbe(ART.linie('#9A9080')), ART === STILE.gemalt ? 1 : .5);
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
    this.vorn.add([setze(this, 'schatten', 118, y - 2), setze(this, 'schatten', 298, y + 6), this.moped, this.figur]);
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
  sieg: n => [`Gewonnen${n}!`, 'Du warst vor dem Gegner im Ziel.'], zweiter: n => [`Zweiter Platz${n}`, 'Sterne gibt es nur für den Sieg. Saubere Landungen und Windschatten machen dich schneller.'],
  tank: n => [`Tank leer${n}!`, 'Hol die Kanister. Das Schild vor der Schanze zeigt dir das Tempo.'], schluss: n => [`Feierabend${n}!`, 'Schöne Tour.'],
  ueberschlag: n => [`Überschlag${n}!`, 'Halte in der Luft mit Vor und Zurück das Gleichgewicht.'], leer: n => [`Puste weg${n}!`, 'Nimm bergab das Gas weg, dann erholst du dich. Und sammle Spezi.'],
  polizei: n => [`Erwischt${n}!`, 'Dein Tuning war sichtbar. Versteck es vor der Kontrolle.']
};
const GEGNER = [['hemd', 4], ['hemd', 2], ['hemd', 3]];

class RennSzene extends Szene {
  constructor() { super('Rennen'); }
  create() {
    // Die Endlostour nutzt das Bild vom Feldweg, mit wechselnder Tageszeit und Dingen aus allen Gegenden
    const endlos = Stand.strecke === 'endlos', s = endlos ? 'feld' : Stand.strecke, L = this.L = landVon(s);
    if (endlos) L.deko = ['ballen', 'baum', 'haus', 'scheuche', 'baum', 'zaun', 'mast'];
    this.neuErfolg = []; this.pruefZeit = 0; this.wort = null; this.gebaut = -1;
    this.r = window.rennen = new Rennen({ siege: Stand.siege[s], tuning: Stand.mopeds[Stand.moped], moped: Stand.moped, strecke: Stand.strecke });
    this.alterRekord = Stand.rekord; this.rekordDa = !endlos || !Stand.rekord;
    this.vor = 2.4; this.vorbei = this.halt = false; this.serie = 0; this.takt = 0; this.kipp = 0; this.bilder = [0, 0]; this.nachlauf = 0;
    dinge(this); landschaft(this, s); if (endlos) landschaft(this, 'bruch');
    const fest = (o, d) => o.setScrollFactor(0).setDepth(d);
    this.himmel = fest(setze(this, 'himmel-' + s), -100); this.himmel2 = L.himmel2 ? fest(setze(this, 'himmel2-' + s), -99).setAlpha(0) : null;
    this.gestirn = s === 'feld' ? fest(setze(this, 'sonne'), -95) : s === 'bruch' ? fest(setze(this, 'mond'), -95) : null;
    this.wolken = s === 'bruch' ? [] : [0, 1, 2].map(i => fest(setze(this, 'wolke'), -93)); this.wolken.forEach((w, i) => w.setScale(w.scale * (.6 + i * .2)).setData('x', i * 430 + 80));
    this.voegel = s === 'bruch' ? [] : [0, 1, 2].map(i => fest(setze(this, 'vogel'), -92).setData('x', i * 46));
    this.fern = fest(this.add.tileSprite(0, 0, 10, 300, 'fern-' + s).setOrigin(0), -90).setTileScale(this.kachel = this.textures.get('fern-' + s).ursprung[2]);
    this.mitte = fest(this.add.tileSprite(0, 0, 10, 300, 'mitte-' + s).setOrigin(0), -80).setTileScale(this.kachel);
    this.boden = this.add.graphics(); this.licht = this.add.graphics().setDepth(2);
    this.korn = fest(this.add.tileSprite(0, 0, 10, 10, 'korn').setOrigin(0), 50);
    // Dinge am Rand, mit festem Zufall je Strecke
    const w = this.zufall = wuerfel(s.length * 31 + 5), S = this.r.s; this.deko = [];
    if (!endlos) for (let x = 500; x < this.r.art.laenge + 900; x += 330 + w() * 420) {
      const k = L.deko[Math.floor(w() * L.deko.length)], breit = DEKO[k][0] * .4;
      const d = setze(this, k, x, Math.max(S.hoehe(x - breit), S.hoehe(x + breit)) + 6).setDepth(-10).setVisible(false); this.deko.push(d.setScale(d.scale * (.85 + w() * .3)));
    }
    const zx = this.r.art.laenge; // Zuschauer am Start, am Ziel und an jeder dritten Schanze, Warnschilder vor den Schanzen
    this.leute = [-230, -160, 330, 390, 450, ...(endlos ? [] : [zx - 210, zx - 150, zx + 120, zx + 170, zx + 230, ...this.r.s.rampen.filter((_, i) => i % 3 === 1).flatMap(q => [q.x + 190, q.x + 240])])].filter(x => !this.r.flaschen.some(f => Math.abs(f.x - x) < 45)).map((x, i) => { const z = setze(this, 'zuschauer' + i * 3 % 4, x, 0).setDepth(-8); z.setScale(z.scale * .62).setData('y', S.hoehe(x) + 3); return z; });
    if (!endlos) for (const q of S.rampen) setze(this, 'schild', q.x - 430, S.hoehe(q.x - 430) + 6).setDepth(-7);
    // Kleines, das durch die Luft schwebt
    this.schweben = Array.from({ length: 12 }, (_, i) => fest(setze(this, s === 'bruch' ? 'glut' : 'blatt'), 7).setData('x', i * 137).setData('y', w()));
    this.spur = []; this.namen = ART.kraefte ? [['Tempo', '#FFE066'], ['Gewicht', '#FFA59A'], ['Boden', '#9CFFC0'], ['Antrieb', '#FFFFFF'], ['Boost', '#FFC46B']].map(([t, f]) => this.add.text(0, 0, t, { fontFamily: schriftIn(18).replace(/^.*?px /, ''), fontSize: 19, color: f, resolution: Bild.fein, stroke: '#123F7A', strokeThickness: 4 }).setOrigin(.5).setDepth(9)) : null;
    this.pfeile = this.add.graphics().setDepth(8);
    if (!endlos) setze(this, 'ziel', zx - 60, S.hoehe(zx) + 4).setDepth(-5);
    else if (Stand.rekord) setze(this, 'rekord', Stand.rekord * WERTE.pxProMeter, S.hoehe(Stand.rekord * WERTE.pxProMeter) + 5).setDepth(-5);
    if (this.r.sperre) {                                // Kontrolle voraus: Schild, Hütchen und Streife am Straßenrand
      const q = this.r.sperre.x, wo = (k, x, t) => setze(this, k, x, S.hoehe(x) + 5).setDepth(t).setRotation(Math.atan(S.steigung(x)) * .6);
      wo('schild-polizei', q - WERTE.kontrollSchild, -7); wo('huetchen', q - 230, 1); wo('huetchen', q - 150, 1); const p = wo('polizei-links', q + 30, -6); p.y -= 20;
    }
    this.nachtbild = endlos ? fest(setze(this, 'himmel-bruch'), -98).setAlpha(0) : null;
    this.sachen = []; this.dekoBis = 500; this.schanze = 0; this.nachbauen();
    const an = zeichenAn(), n = Stand.siege[s], gf = { ...NEUE_FIGUR, haut: n % 4, hose: 4, frisur: 1, [GEGNER[n % 3][0]]: GEGNER[n % 3][1] };
    this.schatten = [0, 1, 2].map(() => setze(this, 'schatten').setDepth(1));
    this.gegner = endlos ? null : baueMoped(this, { typ: 'gegner', figur: gf, an: { kopf: 'helm', helmfarbe: F.helm }, name: 'gegner' }).setDepth(3);
    this.polizei = this.add.container(0, 0, [this.blau = this.add.rectangle(-4, -49, 22, 9, zahl(F.licht)).setStrokeStyle(2, zahl(F.stift)), this.wagen = setze(this, 'polizei')]).setDepth(4).setVisible(false);
    this.moped = baueMoped(this, { typ: Stand.moped, tuning: Stand.mopeds[Stand.moped], figur: Stand.figur, an }).setDepth(5);
    this.teile = Array.from({ length: 36 }, () => ({ b: setze(this, 'kringel').setDepth(6).setVisible(false), t: 0 }));
    this.motor = new Motor(); this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.motor.ende());
    // Oberfläche
    loslassen(); $('garage').hidden = true; $('rennen').hidden = false; $('karte').hidden = true; $('griffe').hidden = false; $('mitte').textContent = '';
    $('rennen').classList.toggle('nacht', s === 'bruch'); $('rennen').classList.toggle('tour', endlos); $('g-tarn').hidden = endlos; $('g-sprung').hidden = !endlos; $('ausdauer').firstChild.data = endlos ? 'Tank' : 'Ausdauer'; $('g-tarn').className = 'griff'; $('tarntext').textContent = 'Tuning verstecken'; this.alt = {};
    if (endlos) this.meldung(Stand.rekord ? '' : 'Hol dir die Kanister, bevor der Tank leer ist.', 6);
    else this.meldung(Stand.rennen < 3 ? 'Leg das Moped in der Luft so, dass beide Räder zugleich aufsetzen.' : 'Extra-Sterne: ' + this.r.ziele.map(z => z.text).join(', '), 5);
    this.passen(); this.malen(0); this.blende();
  }
  // Flaschen und Kanister ins Bild setzen. Auf der Endlostour wächst alles mit, weit Zurückliegendes verschwindet.
  nachbauen() {
    const r = this.r, S = r.s, da = this.sachen;
    const neu = (key, x, y, tiefe) => { const o = setze(this, key, x, y).setDepth(tiefe); da.push(o); return o; };
    for (const f of r.flaschen) if (f.da && !f.b) { f.b = neu('flasche', f.x, f.y, 2); if (f.klein) f.b.setScale(f.b.scale * .86); }
    if (!r.endlos) return;
    for (const k of r.kanister) if (k.da && !k.b) k.b = neu(k.tempo ? 'kanister-ballon' : 'kanister', k.x, k.y, 2);
    const w = this.zufall, L = this.L;
    for (; this.dekoBis < r.gebaut; this.dekoBis += 330 + w() * 420) {
      const k = L.deko[Math.floor(w() * L.deko.length)], breit = DEKO[k][0] * .4, x = this.dekoBis, d = setze(this, k, x, Math.max(S.hoehe(x - breit), S.hoehe(x + breit)) + 6).setDepth(-10).setVisible(false);
      this.deko.push(d.setScale(d.scale * (.85 + w() * .3)));
    }
    for (let q; (q = S.rampen[this.schanze]) && q.x <= r.gebaut; this.schanze++) {
      const key = q.tempo ? tempoSchild(this, Math.round(q.tempo * 3.6 / WERTE.pxProMeter / 5) * 5) : null, x = q.x - (q.tempo ? 560 : 430);
      if (q.loch) neu('schild-loch', q.x - q.loch - 260, S.hoehe(q.x - q.loch - 260) + 6, -7);
      if (this.schanze > 0 && S.wind(q.x - 640) > 0) { const x0 = S.rampen[this.schanze - 1].x + 380; neu('windsack', x0, S.hoehe(x0) + 6, -7); }
      neu(key ? 'tempo-' + Math.round(q.tempo * 3.6 / WERTE.pxProMeter / 5) * 5 : 'schild', x, S.hoehe(x) + 6, -7);
      if (this.schanze % 3 === 1) for (const x of [q.x + 200, q.x + 250]) { const z = setze(this, 'zuschauer' + this.schanze * 3 % 4, x, 0).setDepth(-8); this.leute.push(z.setScale(z.scale * .62).setData('y', S.hoehe(x) + 3)); }
    }
    const alt = r.weitester - 7000, weg = l => l.filter(o => o.active && (o.x > alt || (o.destroy(), false)));
    this.sachen = weg(da); this.deko = weg(this.deko); this.leute = weg(this.leute);
  }
  // Kurzes Wort über dem Moped, zum Beispiel nach der Landung
  schwebetext(text, farbe) {
    this.wort ??= this.add.text(0, 0, '', { fontFamily: schriftIn(18, 1).replace(/^.*?px /, ''), fontSize: 34, color: '#FFFFFF', stroke: '#33302E', strokeThickness: 7, resolution: Bild.fein }).setOrigin(.5).setDepth(9);
    this.tweens.killTweensOf(this.wort); const m = this.r.moped; this.wort.setText(text).setTint(farbe).setPosition(m.x + 20, m.y - 118).setAlpha(1).setScale(ruhig ? 1 : 1.35);
    this.tweens.add({ targets: this.wort, scale: 1, duration: 120 }); this.tweens.add({ targets: this.wort, x: m.x + m.vx * .8 + 20, y: m.y - 165, duration: 800 }); this.tweens.add({ targets: this.wort, alpha: 0, delay: 550, duration: 250 });
  }
  huepfen() { if (this.vor <= 0 && !this.halt && !this.vorbei) this.r.huepfen(); }
  // Eingesammeltes steigt auf und verblasst
  nehmen(liste) { for (const f of liste) if (!f.da && f.b) { const b = f.b; f.b = null; this.tweens.add({ targets: b, y: b.y - 50, alpha: 0, duration: 260, onComplete: () => b.destroy() }); } }
  passen() {
    this.kamera(); const { b, h } = Bild;
    this.himmel.setDisplaySize(b, h); this.himmel2?.setDisplaySize(b, h); this.nachtbild?.setDisplaySize(b, h);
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
    const zaehl = { kanister: 'kanister', flasche: 'flaschen', freigabe: 'kontrollen', abgehaengt: 'abgehaengt', ueberschlag: 'stuerze' }[x];
    if (zaehl) Stand.zaehler[zaehl]++;
    const m = this.r.moped, p = m.punkt(-44, 34);
    if (x === 'flasche') {
      this.nehmen(this.r.flaschen);
      ton({ form: 'rauschen', dauer: .18, laut: .05 }); ton({ von: 500 + 60 * this.serie, bis: 900 + 60 * this.serie, dauer: .15 }); this.serie = Math.min(8, this.serie + 1);
    }
    if (x === 'kanister') { this.nehmen(this.r.kanister); this.meldung('Tank voll!'); [392, 523, 784].forEach((t, i) => this.time.delayedCall(i * 90, () => ton({ von: t, dauer: .16 }))); }
    if (x === 'huepfer') { ton({ von: 220, bis: 520, dauer: .14 }); this.streuen('staub', p.x, p.y, 3, { wild: 80 }); }
    if (x === 'landung') {
      const hart = klemme(m.stoss / 500, .3, 1); ton({ form: 'rauschen', dauer: .14, laut: .12 }); ton({ von: 110, bis: 50, dauer: .16, laut: .16 * hart });
      for (const rx of [-44, 44]) { const q = m.punkt(rx, 36); this.streuen('staub', q.x, q.y, 3 + Math.round(hart * 5), { vx: m.vx * .25 + rx * 2, wild: 150, gross: .9 + hart * .7 }); }
      this.kipp = .2; if (!ruhig) this.cameras.main.shake(90 + 90 * hart, .003 + .005 * hart);
    }
    if (x === 'sauber') { const n = this.r.serie; this.schwebetext(n > 1 ? `Sauber! x${n}` : 'Sauber!', 0xFFFFFF); ton({ von: 660 + n * 60, bis: 990 + n * 60, dauer: .14 }); }
    if (x === 'schief') { this.schwebetext('Schief!', 0xFF9A8C); ton({ von: 200, bis: 90, dauer: .2, form: 'sawtooth', laut: .06 }); }
    if (x === 'voraus') { this.meldung('Kontrolle in 200 m! Tuning verstecken oder 40 € zahlen', 5); $('g-tarn').classList.add('ruf'); ton({ von: 585, dauer: .2, form: 'square', laut: .03 }); }
    if (x === 'meile') { const k = this.r.meile; $('mitte').textContent = k * 1000 + ' m!'; this.time.delayedCall(1500, () => { if (!this.vorbei) $('mitte').textContent = ''; }); [523, 659, 784, 1047].forEach((t, i) => this.time.delayedCall(i * 90, () => ton({ von: t, dauer: .2 }))); this.streuen('zettel', m.x, m.y - 90, 12, { vx: m.vx, vy: -140, wild: 320, zeit: 1.4, fall: 300 }); if (k === 3) this.time.delayedCall(1600, () => this.meldung('Ab jetzt: Schlaglöcher und Gegenwind', 4)); if (k === 5) this.time.delayedCall(1600, () => this.meldung('Es wird Nacht. Licht an!', 4)); }
    if (x === 'boost') { ton({ form: 'rauschen', dauer: .5, laut: .12 }); ton({ von: 120, bis: 420, dauer: .5, form: 'sawtooth', laut: .06 }); }
    if (x === 'salto') { ton({ von: 600, bis: 1400, dauer: .3 }); this.meldung(`Salto! +${WERTE.saltoGeld} € und ein Boost`); }
    if (x === 'polizei') { this.meldung('Polizei! Abhängen oder Tuning verstecken', 4); $('g-tarn').classList.add('ruf'); }
    if (x === 'kontrolle') { this.meldung('Fahrzeugkontrolle ...', 3); ton({ von: 500, bis: 350, dauer: .3 }); }
    if (x === 'freigabe') this.meldung(this.r.sperre ? 'Durchgewunken. Decke wieder runter!' : 'Alles original. Gute Fahrt!', 3);
    if (x === 'abgehaengt') this.meldung('Polizei abgehängt!');
    if (['freigabe', 'abgehaengt', 'kontrolle'].includes(x)) $('g-tarn').classList.remove('ruf');
  }
  malen(dt) {
    const r = this.r, m = r.moped, cam = this.cameras.main, S = r.s, { b, h } = Bild, zeit = this.takt += dt, L = this.L;
    if (r.endlos && r.gebaut !== this.gebaut) { this.gebaut = r.gebaut; this.nachbauen(); }
    const weit = r.endlos ? .5 - .5 * Math.cos(m.x / 11000) : klemme(m.x / r.art.laenge, 0, 1), abend = L.himmel2 ? klemme((weit - .15) / .7, 0, 1) : 0, dunkel = r.endlos ? klemme((r.meter - 4900) / 250, 0, 1) : 0, nacht = r.art === STRECKEN.bruch || dunkel > .5;
    // Kamera
    const zx = m.x - b * .34 + m.vx * .1, zy = Math.min(m.y, S.hoehe(m.x) - 30) * .5 + m.y * .5 - h * (h < 620 ? .56 : .6);
    cam.setScroll(dt ? cam.scrollX + (zx - cam.scrollX) * (1 - Math.exp(-14 * dt)) : zx, dt ? cam.scrollY + (zy - cam.scrollY) * (1 - Math.exp(-6 * dt)) : zy);
    const sx = cam.scrollX, sy = cam.scrollY;
    // Himmel und Ferne
    const flach = ART === STILE.neon || ART === STILE.blaupause, daemmer = flach ? 0xFFFFFF : mische(0xFFFFFF, 0x8A6A78, abend);
    this.setz('n', ART.land ? flach || nacht || abend > .5 : nacht || abend > .5, v => $('rennen').classList.toggle('nacht', v));
    this.himmel2?.setAlpha(abend); this.nachtbild?.setAlpha(dunkel); if (dunkel > .5 && this.gestirn.texture.key === 'sonne') { const u = this.textures.get('mond').ursprung; this.gestirn.setTexture('mond').setOrigin(u[0], u[1]).setScale(u[2]); }
    if (this.gestirn) nacht ? this.gestirn.setPosition(b * .8, h * .24) : this.gestirn.setPosition(b * .68, h * (.2 + weit * .42));
    this.wolken.forEach((w, i) => w.setPosition(((w.getData('x') - sx * .03 - zeit * (4 + i)) % (b + 260) + b + 260) % (b + 260) - 130, h * (.17 + i * .07)));
    this.voegel.forEach((v, i) => { v.setPosition((v.getData('x') + zeit * 26 + sx * .02) % (b + 200) - 100, h * .3 + Math.sin(zeit * .7 + i) * 9 + i * 13); v.scaleY = v.scaleX * (.55 + Math.abs(Math.sin(zeit * 5 + i)) * .6); });
    for (const w of [...this.wolken, ...this.voegel]) w.setTint(daemmer);
    const hub = klemme(-(sy + h * .5 - 380) * .1, -40, 40);
    this.fern.setPosition(0, h * .5 - 90 + hub).setTint(dunkel > .5 && !flach ? 0x4A5570 : daemmer).tilePositionX = sx * .12 / this.kachel; this.mitte.setPosition(0, h * .5 - 40 + hub * 1.6).setTint(dunkel > .5 && !flach ? 0x5A6480 : daemmer).tilePositionX = sx * .28 / this.kachel;
    const dekoTint = flach ? 0xFFFFFF : nacht ? 0x9BA3BA : mische(0xFFFFFF, 0xA98A8C, abend);
    for (const d of this.deko) { const da = d.x > sx - 200 && d.x < sx + b + 200; d.setVisible(da); if (da) d.setTint(dekoTint).setAlpha(flach ? .42 : 1); }
    for (const z of this.leute) { const da = z.x > sx - 80 && z.x < sx + b + 80; z.setVisible(da); if (da) { const nah = Math.abs(z.x - m.x) < 420 && !ruhig; z.setTint(dekoTint).setPosition(z.x, z.getData('y') - (nah ? Math.abs(Math.sin(zeit * 9 + z.x)) * 13 : 0)).setRotation(Math.sin(zeit * (nah ? 8 : 2) + z.x) * .05); } }
    this.schweben.forEach((o, i) => { const v = nacht ? 8 : 34; o.setPosition(((o.getData('x') - sx * .6 - zeit * v) % (b + 60) + b + 60) % (b + 60) - 30, h * (.16 + o.getData('y') * .4) + Math.sin(zeit * 1.3 + i * 2) * 22).setAlpha(nacht ? .3 + .7 * Math.abs(Math.sin(zeit * 1.1 + i)) : .85); if (!nacht) o.rotation = zeit * 1.4 + i; });
    this.kamin = (this.kamin ?? 0) - dt;
    if (this.kamin < 0) { this.kamin = .45; for (const d of this.deko) if (d.visible && d.texture.key === 'haus') this.streuen('kringel', d.x + 57 * d.scaleX / d.texture.ursprung[2], d.y - 212 * d.scaleX / d.texture.ursprung[2], 1, { vx: 14, vy: -30, wild: 10, zeit: 1.6, gross: .7 }); }
    this.bodenMalen(sx, sy, Math.max(abend, dunkel));
    // Moped und Fahrer
    const an = this.moped, kippt = r.status === 'faehrt' && !r.kontrolle && this.vor <= 0 ? (Griff.vor ? .2 : Griff.zurueck ? -.22 : 0) : 0;
    this.lehn = (this.lehn ?? 0) + (kippt - (this.lehn ?? 0)) * Math.min(1, dt * 12); this.kipp = Math.max(0, this.kipp - dt);
    if (this.vorbei !== 'sturz') an.setPosition(m.x, m.y).setRotation(m.a);
    an.raeder.forEach((rad, i) => { rad.y = 20 - m.druck[i] * .5; rad.rotation = m.dreh; });
    const ruettel = m.boden && !ruhig ? Math.sin(zeit * 55) * .5 : 0;
    if (this.vorbei !== 'sturz') { an.fahrer.setPosition(-this.lehn * 14, this.kipp * 40 + ruettel).setRotation(this.lehn); an.jubel.setPosition(0, ruettel); }
    an.moped.y = ruettel * .5; if (an.blume) an.blume.rotation = Math.sin(zeit * 7) * .12 - klemme(m.vx / 1500, 0, .3); if (an.zwerg) { an.zwerg.y = -26 + ruettel * 2 - this.kipp * 60; an.zwerg.rotation = -.12 + Math.sin(zeit * 11) * .05; } if (an.fuchs) an.fuchs.rotation = -klemme(m.vx / 900, 0, .6) + Math.sin(zeit * 9) * .08;
    an.decke.setVisible(r.tarnung > 0).setAlpha(r.tarnung / WERTE.tarnZeit).setPosition(0, ruettel * .5 - (1 - r.tarnung / WERTE.tarnZeit) * 40);
    const fs = an.flamme.texture.ursprung[2]; an.flamme.setVisible(m.boost > 0).setScale(fs * (1 + Math.random() * .4), fs);
    // Gegner, Polizei
    const geg = r.gegner; if (this.vorbei) geg?.schritt(dt);
    if (geg) this.gegner.setPosition(geg.x, geg.y - 38 + Math.sin(zeit * 50) * .4).setRotation(geg.a + (geg.wackelt > 0 ? Math.sin(geg.wackelt * 16) * .16 * geg.wackelt : 0)).raeder.forEach(q => { q.rotation = geg.x / 20; });
    for (const k of r.kanister) if (k.b && k.tempo) k.b.rotation = Math.sin(zeit * 1.6 + k.x) * .06;
    const p = r.polizei; this.polizei.setVisible(!!p);
    if (p) {
      this.polizei.setPosition(p.x, p.y - 18).setRotation(p.a); if (this.wagen.texture.key !== (p.dreht ? 'polizei-links' : 'polizei')) this.wagen.setTexture('polizei-links');
      const a = Math.floor(r.polizeiZeit * 3) % 2; this.blau.setAlpha(p.dreht || a ? 1 : .3).setFillStyle(p.dreht ? 0x5A5550 : zahl(F.licht));
      if (a !== this.sirene && !p.dreht) { this.sirene = a; if (!r.kontrolle && !this.vorbei) ton({ von: a ? 585 : 440, dauer: .32, form: 'square', laut: .02 }); }
      if (!p.dreht && !r.kontrolle && !this.vorbei && this.meldZeit < .3) this.meldung(`Polizei hinter dir: ${Math.max(0, Math.round((m.x - 125 - p.x) / WERTE.pxProMeter))} m`, .3);
    }
    const o0 = this.schatten[0].texture.ursprung[2];
    [[m.x, m.y + 38], [geg?.x ?? -9999, geg?.y ?? 0], [p?.x ?? -9999, p?.y ?? 0]].forEach(([x, y], i) => { const o = S.hoehe(x), luft = Math.max(0, o - y); this.schatten[i].setPosition(x - abend * 26, o + 2).setRotation(Math.atan(S.steigung(x))).setScale(o0 * (1 + abend * .9) * klemme(1 - luft / 400, .4, 1), o0).setAlpha(nacht ? .5 : 1); });
    // Scheinwerfer bei Dämmerung und Nacht
    const hell = nacht ? .3 : klemme((abend - .55) * .9, 0, .3), l = this.licht.clear();
    if (hell > 0) for (const [o, w, y] of [...(this.vorbei === 'sturz' ? [] : [[m, m.a, m.y]]), ...(geg ? [[geg, geg.a, geg.y - 38]] : [])]) {
      const c = Math.cos(w), s = Math.sin(w), q = (lx, ly) => ({ x: o.x + lx * c - ly * s, y: y + lx * s + ly * c });
      l.fillStyle(0xF7E7A8, hell).fillPoints([q(50, -36), q(330, -58), q(340, 60)], true).fillStyle(0xF7E7A8, hell * .8).fillPoints([q(50, -36), q(200, -46), q(206, 22)], true);
    }
    // Fahrtwind: Linien beim Boost und bei hohem Tempo. Bei Gegenwind ziehen Böen durchs Bild, im Windschatten Striche hinter dem Gegner.
    const eile = klemme((m.vx - 520) / 200, 0, 1), linien = m.boost > 0 ? 16 : Math.round(eile * 7), lf = flach ? this.L.strich : 0xFFFFFF;
    if (r.wind > 0 || r.schatten) { l.lineStyle(2.5, lf, .55); for (let i = 0; i < 8; i++) { const x = r.wind > 0 ? sx + b - ((zeit * 620 + i * 173) % (b + 160)) : m.x + 60 + ((i * 61 - zeit * 500) % 200 + 200) % 200, y = r.wind > 0 ? sy + h * (.14 + (i * .37 % 1) * .4) : m.y - 60 + i * 11; l.lineBetween(x, y, x + (r.wind > 0 ? 90 : 34), y + (r.wind > 0 ? 6 : 0)); } }
    this.setz('w', r.wind > .3, v => v && !this.vorbei && this.meldung('Gegenwind!', 2)); this.setz('ws', !!r.schatten, v => v && !this.vorbei && this.meldZeit <= 0 && this.meldung('Windschatten!', 1.4));
    if (linien && !ruhig) { l.lineStyle(2.5, lf, m.boost > 0 ? .6 : .35); for (let i = 0; i < linien; i++) { const x = sx + Math.random() * b, y = sy + h * (.12 + Math.random() * .45); l.lineBetween(x, y, x + 60 + Math.random() * 110, y); } }
    if (ART.spur) {                                     // Neon: Lichtspur hinter dem Moped
      if (dt && this.vorbei !== 'sturz') { const q = m.punkt(-70, -8); this.spur.push(q); if (this.spur.length > 46) this.spur.shift(); }
      for (let i = 1; i < this.spur.length; i++) { const a = i / this.spur.length, p0 = this.spur[i - 1], p1 = this.spur[i]; l.lineStyle(9 * a, m.boost > 0 ? 0xFFB03C : 0xFF3CA0, a * .3).lineBetween(p0.x, p0.y, p1.x, p1.y).lineStyle(2.5, 0xFFFFFF, a * .8).lineBetween(p0.x, p0.y, p1.x, p1.y); }
    }
    if (ART.kraefte) this.kraefteMalen();
    // Qualm und Teilchen
    const gas = Griff.gas && !this.vorbei && this.vor <= 0;
    this.qualm = (this.qualm ?? 0) - dt;
    if (this.qualm < 0) { const q = m.punkt(-82, Stand.moped === 'ziege' ? -18 : 28); this.streuen(gas && m.boost > 0 ? 'zettel' : 'kringel', q.x, q.y, 1, { vx: m.vx * .4 - 50, vy: -36, wild: 26, zeit: .8, gross: .55 + (gas ? .3 : 0) }); this.qualm = gas ? .075 : .3; }
    for (const t of this.teile) if (t.t > 0) { t.t -= dt; t.vy += t.fall * dt; t.b.x += t.vx * dt; t.b.y += t.vy * dt; t.b.rotation += dt * 2; t.b.setAlpha(klemme(t.t / t.z * 1.4, 0, .9)).setScale(t.g * (t.fall ? 1 : 1.7 - t.t / t.z)); if (t.t <= 0) t.b.setVisible(false); }
    if (this.r.status === 'faehrt' && dt) this.motor.lauf(klemme(Math.abs(m.vx) / 620, 0, 1.2) + (gas && !m.boden ? .25 : 0), gas, m.boost > 0); else this.motor.still();
    this.anzeigen(p);
  }
  bodenMalen(sx, sy, abend) {
    const g = this.boden.clear(), L = this.L, S = this.r.s, { b, h } = Bild, x0 = Math.floor(sx / 20) * 20 - 20, x1 = x0 + b + 60, unten = sy + h + 20, oben = [];
    const neon = ART === STILE.neon, plan = ART === STILE.blaupause, gemalt = ART === STILE.gemalt;
    const dunkel = f => neon || plan ? f : mische(f, gemalt ? 0x54403F : mische(f, 0x2A1830, .6), abend), f1 = dunkel(L.boden), f2 = dunkel(L.tief);
    if (ART.pixel) {                                    // Klötzchen von 6 Einheiten
      for (let x = Math.floor(sx / 6) * 6; x < sx + b + 6; x += 6) {
        const y = Math.round(S.hoehe(x + 3) / 6) * 6, n = Math.abs(Math.round(x / 6)) % 7;
        g.fillStyle(f1).fillRect(x, y, 6, 60 + (n % 3) * 6).fillStyle(f2).fillRect(x, y + 48 + (n % 3) * 6, 6, unten - y).fillStyle(L.strich).fillRect(x, y - (n === 3 || n === 5 ? 6 : 0), 6, n % 2 ? 12 : 18);
      }
      return;
    }
    for (let x = x0; x <= x1; x += 20) oben.push({ x, y: S.hoehe(x) });
    const flaechig = (v, f) => g.fillStyle(f).fillPoints([...oben.map(p => ({ x: p.x, y: p.y + v + (v ? Math.sin(p.x / 70) * 7 : 0) })), { x: x1, y: unten }, { x: x0, y: unten }], true);
    flaechig(0, f1); flaechig(46, f2);
    if (neon) {
      g.lineStyle(1.5, L.strich, .16); for (let x = Math.floor(sx / 60) * 60; x < x1; x += 60) g.lineBetween(x, S.hoehe(x), x - 90, unten);
      for (const [d, a] of [[18, .08], [11, .16], [6, .35]]) g.lineStyle(d, L.strich, a).strokePoints(oben);
      g.lineStyle(2.6, 0xFFFFFF, .95).strokePoints(oben); return;
    }
    if (plan) {                                         // Boden schraffiert wie in der technischen Zeichnung
      g.lineStyle(1.4, 0xFFFFFF, .45); for (let x = Math.floor(sx / 15) * 15; x < x1 + 20; x += 15) g.lineBetween(x, S.hoehe(x), x - 15, S.hoehe(x) + 17);
      g.lineStyle(3, 0xFFFFFF).strokePoints(oben); return;
    }
    g.lineStyle(gemalt ? 4.5 : 11, L.strich).strokePoints(oben); g.lineStyle(gemalt ? 1.6 : 4, L.strich, gemalt ? .55 : 1);
    for (let x = Math.floor(sx / 17) * 17; x < x1; x += 17) {
      const z = Math.abs(Math.sin(x * 12.9898) * 43758.5) % 1, y = S.hoehe(x);
      if (z < (gemalt ? .5 : .3)) { g.lineBetween(x, y, x - 3, y - 7 - z * 9); g.lineBetween(x + 3, y, x + 5, y - 6 - z * 7); }
      else if (gemalt) g.lineBetween(x, y + 9 + z * 34, x + 8, y + 17 + z * 34);
    }
  }
  // Blaupause: Pfeile aus den Werten, mit denen das Spiel gerade wirklich rechnet
  kraefteMalen() {
    const g = this.pfeile.clear(), m = this.r.moped, K = .13;
    const pfeil = (i, x, y, dx, dy, farbe, seite = 1) => {
      const l = Math.hypot(dx, dy), t = this.namen[i]; t.setVisible(l > 14); if (l <= 14) return;
      const ux = dx / l, uy = dy / l, ex = x + dx, ey = y + dy;
      g.lineStyle(4, farbe).lineBetween(x, y, ex - ux * 8, ey - uy * 8).fillStyle(farbe).fillTriangle(ex, ey, ex - ux * 14 - uy * 7, ey - uy * 14 + ux * 7, ex - ux * 14 + uy * 7, ey - uy * 14 - ux * 7);
      t.setPosition(ex + ux * 14 + (Math.abs(uy) > .7 ? seite * 42 : ux * 26), ey + uy * 14);
    };
    if (this.vorbei === 'sturz') { this.namen.forEach(t => t.setVisible(false)); return; }
    pfeil(0, m.x, m.y - 88, m.vx * .22, m.vy * .22, 0xFFE066);
    pfeil(1, m.x, m.y, 0, WERTE.schwerkraft * K, 0xFFA59A, -1);
    const kraft = i => { const p = m.punkt(i ? 44 : -44, 20), s = this.r.s.steigung(p.x), n = Math.hypot(1, s); return { x: p.x - s / n * 18, y: p.y + 18 / n, nx: s / n, ny: -1 / n, tx: 1 / n, ty: s / n }; };
    // Bodenkräfte glätten, sonst zittern die Pfeile
    this.nn ??= [0, 0]; this.tt = (this.tt ?? 0) * .8 + m.T[0] * .2;
    for (const i of [0, 1]) { this.nn[i] = m.auf[i] ? this.nn[i] * .8 + Math.min(1100, m.N[i]) * .2 : 0; const k = kraft(i); pfeil(2, k.x, k.y, k.nx * this.nn[i] * K, k.ny * this.nn[i] * K, 0x9CFFC0); }
    const k = kraft(0); pfeil(3, k.x, k.y, k.tx * this.tt * K * 1.6, k.ty * this.tt * K * 1.6, 0xFFFFFF);
    pfeil(4, m.x - 150 * Math.cos(m.a), m.y - 150 * Math.sin(m.a), m.boost > 0 ? Math.cos(m.a) * 70 : 0, m.boost > 0 ? Math.sin(m.a) * 70 : 0, 0xFFC46B);
  }
  // HTML nur anfassen, wenn sich etwas ändert
  setz(k, wert, tun) { if (this.alt[k] !== wert) { this.alt[k] = wert; tun(wert); } }
  anzeigen(p) {
    const r = this.r, m = r.moped, W = WERTE, weg = $('weg'), w = this.breite ??= weg.offsetWidth, ort = x => Math.round(klemme(x / r.art.laenge, 0, 1) * w);
    this.setz('a', Math.round(r.ausdauer), v => { $('ausdauer').lastChild.style.setProperty('--v', v + '%'); $('ausdauer').classList.toggle('leer', v < 25); });
    this.setz('l', m.boden, v => $('griffe').classList.toggle('luft', !v));
    this.setz('t', Math.round(Math.abs(m.vx) * 3.6 / W.pxProMeter), v => { $('tempo').textContent = v + ' km/h'; });
    if (r.endlos) {
      const k = r.naechsterKanister, d = k ? Math.round((k.x - m.x) / W.pxProMeter) : 0;
      this.setz('m', r.meter, v => { $('meter').textContent = v + ' m'; });
      this.setz('r', Math.max(this.alterRekord, r.meter), v => { $('rekord').textContent = 'Rekord ' + v + ' m'; });
      this.setz('k', d > 0 ? d : 0, v => { $('sprit').textContent = v ? `Kanister in ${v} m` : 'Kanister hier!'; });
      if (!this.rekordDa && r.meter > this.alterRekord) { this.rekordDa = true; this.meldung('Neuer Rekord!', 3); [523, 659, 784, 1047].forEach((t, i) => this.time.delayedCall(i * 100, () => ton({ von: t, dauer: .2 }))); this.streuen('zettel', m.x, m.y - 90, 14, { vx: m.vx, vy: -120, wild: 300, zeit: 1.4, fall: 300 }); }
    } else {
    this.setz('i', ort(m.x), v => { weg.children[2].style.transform = `translateX(${v}px)`; });
    this.setz('g', ort(r.gegner.x), v => { weg.children[0].style.transform = `translateX(${v}px)`; });
    this.setz('p', p ? ort(p.x) : -1, v => { weg.children[1].hidden = v < 0; weg.children[1].style.transform = `translateX(${v}px)`; });
    }
    this.setz('b', `${r.boost.toFixed(2)}${r.tarnt}`, () => { [...$('g-boost').querySelectorAll('i')].forEach((e, i) => e.style.setProperty('--v', klemme(r.boost - i, 0, 1) * 100 + '%')); $('g-boost').classList.toggle('leer', r.boost < 1 || r.tarnt); });
  }
  schluss() {
    const r = this.r, st = r.status, m = r.moped, an = this.moped, sieg = st === 'sieg';
    this.vorbei = st === 'ueberschlag' ? 'sturz' : true; loslassen(); $('griffe').hidden = true; this.meldung(''); $('mitte').textContent = '';
    r.warPleite = Stand.geld <= 0;
    const geld = Math.max(-Stand.geld, r.geld()); Stand.geld += geld; Stand.rennen++; Stand.stile[stilName()] = 1; if (sieg) Stand.siege[Stand.strecke]++;
    const rekord = r.endlos && r.meter > this.alterRekord; rekordMerken(r);
    const neu = sterneGeben(r.sterne()); sichern(); this.erfolge(true);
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
      const tour = r.endlos ? `<div class="plus" style="justify-content:center">${r.meter} m</div><p>${rekord ? this.alterRekord ? `Neuer Rekord! Bisher waren es ${this.alterRekord} m.` : 'Dein erster Rekord steht.' : `Dein Rekord: ${Stand.rekord} m`}</p>` : '';
      karte(k.outerHTML + `<p>${u}</p>${tour}<div class="plus" style="justify-content:center">${geld < 0 ? '−' : geld ? '+' : ''}${Math.abs(geld)} €</div>${r.endlos ? `<p>${r.sterne() ? `${'★'.repeat(r.sterne())} für die Strecke` : 'Den ersten Stern gibt es bei 1000 m'}</p>` : `<p class="ziele">${[{ text: 'Sieg', ok: sieg }, ...r.ziele].map(z => `<span class="${sieg && z.ok ? 'ok' : ''}">${sieg && z.ok ? '★' : '☆'} ${z.text}</span>`).join('')}</p>`}${liste.map(n => `<p class="neu">${n}</p>`).join('')}`,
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
const schriftLaden = () => Promise.all([ART.titel, ART.schrift].map(f => document.fonts.load(f, 'Aä'))).catch(() => {});
// Stil wechseln: Schrift laden, alle Bilder wegwerfen, Garage neu zeichnen
async function stilWaehlen(k) {
  ART = STILE[k]; Stand.stil = k; document.documentElement.dataset.stil = k; sichern(); garageZeigen();
  await schriftLaden(); if (Stand.stil === k) spiel.scene.getScene('Garage').scene.restart({ neu: true });
}
let spaeter; addEventListener('resize', () => { clearTimeout(spaeter); spaeter = setTimeout(anpassen, 120); });
messen();
schriftLaden().then(() => {
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: Math.round(Bild.b * Bild.fein), height: Math.round(Bild.h * Bild.fein), backgroundColor: F.papier,
    scale: { mode: Phaser.Scale.NONE, zoom: Bild.k / Bild.fein }, input: { keyboard: false, mouse: false, touch: false }, audio: { noAudio: true }, banner: false,
    scene: [Garage, RennSzene]
  });
});
