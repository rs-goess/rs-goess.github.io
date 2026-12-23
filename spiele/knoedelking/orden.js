// Orden: Erfolge mit Belohnung zum Anziehen. Gespeichert nur auf diesem Gerät.
// platz sagt, wo das Teil sitzt. Pro Platz trägt der Bäcker höchstens eines.
const ORDEN = {
  erster:   { name: 'Erster Knödel', text: 'Verkauf deinen ersten Knödel', teil: 'Kochmütze', bild: 'h-koch', platz: 'hut' },
  fliegen:  { name: 'Fliegenschreck', text: 'Erwisch 25 Fliegen', teil: 'Fliegenaugen', bild: 'b-fliege', platz: 'brille', zaehler: 25 },
  berg:     { name: 'Knödelberg', text: '40 Knödel auf dem Tisch', teil: 'Knödel auf dem Kopf', bild: 'h-knoedel', platz: 'hut' },
  reich:    { name: 'Geizhals', text: 'Hab 300 Taler auf einmal', teil: 'Zylinder', bild: 'h-zylinder', platz: 'hut' },
  streich:  { name: 'Drei auf einen Streich', text: 'Triff 3 Fliegen mit einem Schlag', teil: 'Stirnband', bild: 'h-stirnband', platz: 'hut' },
  king:     { name: 'Knödel King', text: 'Kauf alle neun Upgrades', teil: 'Krone', bild: 'h-krone', platz: 'hut' },
  schnell:  { name: 'Blitzbäcker', text: 'Werd King in unter 7 Minuten', teil: 'Rennshirt', bild: 'rumpf-rot', platz: 'shirt' },
  sauber:   { name: 'Hier klaut keiner', text: 'Werd King ohne geklauten Knödel', teil: 'Sheriffstern', bild: 'a-stern', platz: 'brust' },
  scrollen: { name: 'Nur noch einer', text: '50 Clips weitergewischt', teil: 'Viereckige Augen', bild: 'b-eckig', platz: 'brille', zaehler: 50, geheim: true },
  buffet:   { name: 'Buffet eröffnet', text: '10 Knödel klauen lassen', teil: 'Fliegenflügel', bild: 'fluegel', platz: 'ruecken', geheim: true },
  faust:    { name: 'Mit bloßer Hand', text: 'Große Fliege ohne Waffe besiegt', teil: 'Boxhandschuhe', bild: 'a-box', platz: 'hand', geheim: true },
  faul:     { name: 'Arbeitsverweigerung', text: '45 Sekunden nur rumgestanden', teil: 'Schlafmütze', bild: 'h-schlaf', platz: 'hut', geheim: true },
  stroh:    { name: 'Wohin damit?', text: '1000 Weizen im Arm', teil: 'Strohhut', bild: 'h-stroh', platz: 'hut', geheim: true },
  bauch:    { name: 'Nicht kitzeln!', text: 'Den Bauch 10-mal angetippt', teil: 'Goldener Nabel', bild: 'a-nabel', platz: 'nabel', geheim: true },
  sonne:    { name: 'Sonnenstich', text: 'Die Sonne 7-mal angetippt', teil: 'Sonnenbrille', bild: 'b-sonne', platz: 'brille', geheim: true },
  gaertner: { name: 'Grüner Daumen', text: '100 Früchte geerntet', teil: 'Blumenkranz', bild: 'h-kranz', platz: 'hut', zaehler: 100, neu: true },
  kunden:   { name: 'Kundenliebling', text: '25 Kunden bedient', teil: 'Fliege zum Umbinden', bild: 'a-schleife', platz: 'brust', zaehler: 25, neu: true },
  kaiser:   { name: 'Knödel Kaiser', text: 'Alle sieben Festmahle geschafft', teil: 'Kaisermantel', bild: 'umhang', platz: 'ruecken', neu: true },
  stream:   { name: 'Stream beendet', text: '25 Streamfliegen verscheucht', teil: 'Kopfhörer', bild: 'h-kopfhoerer', platz: 'hut', zaehler: 25, geheim: true, neu: true },
  stiefel:  { name: 'Größe 47', text: 'Alten Stiefel ausgegraben', teil: 'Stiefel als Hut', bild: 'h-stiefel', platz: 'hut', geheim: true, neu: true },
  legende:  { name: 'Knödel Legende', text: 'Alle sechs Bestellungen geliefert', teil: 'Sternenkrone', bild: 'h-stern', platz: 'hut', neu: true },
  rezepte:  { name: 'Kochbuch voll', text: 'Alle 36 Rezepte gekocht', teil: 'Kochtopf', bild: 'h-topf', platz: 'hut', neu: true },
  geheim:   { name: 'Verrückte Küche', text: 'Alle vier Geheimrezepte gefunden', teil: 'Soßenhut', bild: 'h-sosse', platz: 'hut', geheim: true, neu: true }
};
const ORDENZAHL = Object.keys(ORDEN).length, ERSTE = Object.keys(ORDEN).filter(k => !ORDEN[k].neu), ORDENBRETT = 'knoedelking-orden';
const Orden = {
  stand: { da: {}, z: {}, an: {}, ...speicher.lesen(ORDENBRETT) },
  schlange: [],
  sichern() { speicher.schreiben(ORDENBRETT, this.stand); },
  hat(k) { return !!this.stand.da[k]; },
  zahl() { return Object.keys(ORDEN).filter(k => this.hat(k)).length; },
  gib(szene, k) {
    if (this.hat(k)) return;
    const o = ORDEN[k], s = this.stand;
    s.da[k] = 1;
    s.an[o.platz] ??= k;                                   // sofort anziehen, wenn der Platz frei ist
    this.schlange.push({ titel: o.name, text: `Neu zum Anziehen: ${o.teil}`, bild: o.bild });
    if (!o.neu && ERSTE.every(k => this.hat(k))) { s.an.shirt = 'gold'; this.schlange.push({ titel: 'Alle 15 von Seite 1!', text: 'Neu zum Anziehen: Goldenes Shirt', bild: 'rumpf-gold' }); }
    this.sichern(); szene.figur?.kleide(); szene.ordenKnopf?.wort.setText(`Orden ${this.zahl()}/${ORDENZAHL}`); this.zeige(szene);
  },
  zaehle(szene, k, n = 1) { if (this.hat(k)) return; const z = this.stand.z; z[k] = (z[k] ?? 0) + n; if (z[k] >= ORDEN[k].zaehler) this.gib(szene, k); else this.sichern(); },
  // Schild fährt am Faden von oben herein. Mehrere kommen nacheinander, auch über einen Szenenwechsel hinweg.
  zeige(szene) {
    if (szene.ordenSchild || !this.schlange.length) return;
    const o = this.schlange[0], b = bild(szene, o.bild, -158, 0), [x, y] = szene.ordenOrt ?? [480, 122];
    b.gr(Math.min(1.3, 56 / (b.width / K - 20), 56 / (b.height / K - 20)));
    const c = szene.ordenSchild = szene.add.container(x, -80, [szene.add.rectangle(-150, -30, 1.5, 700, STIL.faden).setOrigin(.5, 1), szene.add.rectangle(150, -30, 1.5, 700, STIL.faden).setOrigin(.5, 1),
      bild(szene, schild(szene, 410, 82, 'gold'), 0, 0), bild(szene, schild(szene, 70, 66, 'hell'), -158, 0), b, gross(szene, 38, -14, o.titel, 20), schrift(szene, 38, 17, o.text, o.text.length > 36 ? 16 : 18)]).setDepth(850).setScrollFactor(0);
    [523, 659, 784, 1046].forEach((f, i) => szene.time.delayedCall(i * 90, () => ton({ von: f, dauer: .25, laut: .1 })));
    szene.tweens.add({ targets: c, y, duration: 450, ease: 'Back.easeOut', onComplete: () => szene.tweens.add({ targets: c, y: -80, delay: 2600, duration: 300, ease: 'Quad.easeIn', onComplete: () => { this.schlange.shift(); c.destroy(); szene.ordenSchild = null; this.zeige(szene); } }) });
  }
};

function maleOrden(s) {
  const T = (n, b, h, f) => teil(s, n, b, h, f), F = FARBE;
  // Hüte: unten in der Mitte ist der Punkt, der auf dem Kopf sitzt
  T('h-koch', 60, 50, c => { pappe(c, [[10, 30], [1, 20], [6, 6], [20, 5], [30, 0], [41, 5], [54, 6], [59, 20], [50, 30]], '#fff'); pappe(c, eck(9, 28, 42, 21), '#fff', { schatten: .5 }); });
  T('h-knoedel', 56, 50, c => { pappe(c, oval(28, 25, 25, 23), F.knoedel); linie(c, [[15, 14], [26, 8]], '#c98d5b', 4); });
  T('h-zylinder', 66, 56, c => { pappe(c, eck(13, 0, 40, 46), F.tinte, { striche: .15 }); pappe(c, eck(13, 32, 40, 9), F.feuer, { rand: 0, schatten: 0 }); pappe(c, eck(0, 44, 66, 10), F.tinte, { striche: .15 }); });
  T('h-stirnband', 70, 30, c => { pappe(c, [[50, 8], [69, 2], [64, 12], [70, 24], [50, 16]], F.feuer, { rand: 1.5 }); pappe(c, eck(8, 5, 46, 12), F.feuer, { rand: 1.5 }); });
  T('h-krone', 52, 36, c => { pappe(c, [[4, 35], [0, 8], [14, 20], [26, 0], [38, 20], [52, 8], [48, 35]], F.gold); for (const x of [13, 26, 39]) pappe(c, oval(x, 28, 3.5, 3.5, 8), F.knoedel, { rand: .5, schatten: 0 }); });
  T('h-schlaf', 76, 60, c => { pappe(c, [[8, 46], [14, 20], [34, 4], [56, 10], [68, 34], [52, 26], [50, 46]], F.shirt); for (const x of [20, 34, 47]) linie(c, [[x, 42], [x + 3, 16]], '#fff', 3); pappe(c, eck(5, 44, 48, 11), '#fff'); pappe(c, oval(68, 40, 7.5), '#fff', { schatten: .5 }); });
  T('h-stroh', 84, 38, c => { pappe(c, [[22, 28], [25, 4], [42, 0], [59, 4], [62, 28]], F.gold); pappe(c, eck(22, 18, 40, 8), F.feuer, { rand: 0, schatten: 0 }); pappe(c, oval(42, 30, 41, 7), F.gold); for (let x = 8; x < 78; x += 8) linie(c, [[x, 27], [x + 4, 33]], '#a87a1f', 1.2); });
  // Brillen: Mitte zwischen den Augen
  T('b-fliege', 54, 28, c => { for (const x of [13, 41]) { pappe(c, oval(x, 14, 13), F.feuer, { rand: 1.5 }); for (let i = -8; i <= 8; i += 4) { linie(c, [[x + i, 5], [x + i, 23]], 'rgba(60,0,0,.35)', 1); linie(c, [[x - 9, 14 + i], [x + 9, 14 + i]], 'rgba(60,0,0,.35)', 1); } } });
  T('b-eckig', 50, 24, c => { for (const x of [1, 27]) { pappe(c, eck(x, 1, 21, 21, .5), '#fff', { rand: 1 }); c.strokeStyle = F.tinte; c.lineWidth = 2.5; c.strokeRect(x + 1, 2, 19, 19); c.fillStyle = F.tinte; c.fillRect(x + 8, 9, 6, 6); } });
  T('b-sonne', 52, 22, c => { pappe(c, [[0, 0], [52, 0], [51, 12], [44, 21], [32, 21], [27, 7], [25, 7], [20, 21], [8, 21], [1, 12]], F.tinte, { rand: 1.5 }); for (const x of [7, 34]) linie(c, [[x, 13], [x + 6, 5]], '#8fa6b0', 2.5); });
  // Sonstiges
  T('a-stern', 26, 26, c => { pappe(c, zacken(13, 13, 6, 12, 6), F.gold, { rand: 1.5, schatten: .5 }); klammer(c, 13, 13, 2.5); });
  T('a-box', 28, 30, c => { pappe(c, [[4, 10], [3, 2], [13, 0], [25, 4], [27, 17], [20, 28], [6, 28], [1, 18]], F.feuer); pappe(c, eck(5, 0, 17, 6), '#fff', { rand: .5, schatten: 0 }); });
  T('a-nabel', 14, 14, c => { pappe(c, zacken(7, 7, 4, 7, 6), F.gold, { rand: .8, schatten: .4 }); });
  T('fragezeichen', 40, 44, c => wort(c, '?', 20, 23, 42, FARBE.grau));
}

// Zieht an, was gerade ausgewählt ist. ohne nennt Plätze, die frei bleiben sollen.
function kleide(szene, c, ohne = []) {
  c.kleider?.forEach(o => o.destroy());
  const an = Orden.stand.an, neu = c.kleider = [], dazu = (wohin, i, vorn = true) => { vorn ? wohin.add(i) : wohin.addAt(i, 0); neu.push(i); return i; };
  const was = p => ohne.includes(p) ? null : ORDEN[an[p]]?.bild;
  if (was('brille')) dazu(c.kopf, bild(szene, was('brille'), 0, -24.5));
  const hut = was('hut');
  if (hut) { const h = szene.textures.get(hut).getSourceImage(), b = h.width / K - 20, t = h.height / K - 20; dazu(c.kopf, bild(szene, hut, { 'h-stirnband': 4, 'h-schlaf': 9, 'h-stiefel': 4 }[hut] ?? 0, { 'h-stirnband': -37, 'h-kopfhoerer': -8, 'h-kranz': -38 }[hut] ?? -44, b / 2, t)); }
  if (was('nabel')) dazu(c.bauch, bild(szene, 'a-nabel', 0, 9));
  if (was('hand')) for (const a of [c.armL, c.armR]) dazu(a.unten, bild(szene, 'a-box', 0, 27));
  if (was('ruecken') === 'umhang') dazu(c, bild(szene, 'umhang', 0, -116, 58, 4), false);
  else if (was('ruecken')) for (const r of [-1, 1]) dazu(c, bild(szene, 'fluegel', r * 14, -92, 9, 31).gr(1.9).setAngle(r * 48), false);
  c.rumpf.setTexture({ schnell: 'rumpf-rot', gold: 'rumpf-gold' }[an.shirt] ?? 'rumpf');
  c.stern?.destroy(); c.stern = null;
  if (was('brust') === 'a-schleife') { c.stern = bild(szene, 'a-schleife', 0, -120).gr(.8); c.add(c.stern); }
  else if (was('brust')) { c.stern = bild(szene, 'a-stern', 18, -113).gr(.6); c.add(c.stern); }
}

class OrdenSzene extends Phaser.Scene {
  constructor() { super('Orden'); }
  create({ seite = 0 }) {
    const h = MASS.hoehe, o = (h - 540) / 2;
    kamera(this); this.cameras.main.setBackgroundColor(STIL.grund);
    bild(this, 'leiste', 480, 0, 490, 2);
    gross(this, 300, 27, `Orden: ${Orden.zahl()} von ${ORDENZAHL}`, 26);
    knopf(this, 868, 28, 160, 48, 'Zurück', () => this.weg(), 'gold', 21);
    this.input.keyboard?.once(Phaser.Input.Keyboard.Events.KEY_DOWN + 'ESC', () => this.weg());
    knopf(this, 690, 28, 170, 48, seite ? 'Seite 1' : 'Seite 2', () => { ton({ von: 420, bis: 640, dauer: .1 }); this.scene.start('Orden', { seite: seite ? 0 : 1 }); }, 'hell', 19);
    this.daten = { seite }; this.karten = {};
    const b = 143, hoch = Math.min(170, (h - 92) / 3 - 8);
    Object.entries(ORDEN).filter(([, u]) => !!u.neu === !!seite).forEach(([k, u], i) => {
      const x = 80 + i % 5 * (b + 7), y = 84 + hoch / 2 + Math.floor(i / 5) * (hoch + 8), da = Orden.hat(k), zu = u.geheim && !da;
      const karte = bild(this, schild(this, b, Math.round(hoch), da ? 'gruen' : 'brei'), x, y).setAlpha(da ? 1 : .75);
      const sym = bild(this, zu ? 'fragezeichen' : u.bild, x, y - hoch * .27), gr = Math.min(1.2, 58 / (sym.width / K - 20), hoch * .36 / (sym.height / K - 20));
      sym.gr(gr); if (!da && !zu) sym.setTint(STIL.schatten).setTintMode(Phaser.TintModes.FILL).setAlpha(.45);
      schrift(this, x, y + hoch * .05, zu ? 'Geheim' : u.name, 16.5, STIL.dunkel, { wordWrap: { width: b - 8 } }).setOrigin(.5, .5);
      const stand = u.zaehler && !da && !zu ? ` (${Orden.stand.z[k] ?? 0})` : '';
      schrift(this, x, y + hoch * .31, zu ? 'Finde es heraus' : u.text + stand, 14.5, STIL.dunkel, { wordWrap: { width: b - 12 } });
      if (!da) return;
      const rahmen = this.add.rectangle(x, y, b + 4, hoch + 4).setStrokeStyle(4, STIL.rahmen);
      this.karten[k] = rahmen;
      karte.setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.trage(k, u.platz));
    });
    this.figur = baecker(this, 856, h - 118).setScale(1.6);
    this.text = schrift(this, 856, h - 74, Orden.zahl() ? 'Tipp auf einen Orden,\num das Teil an- oder\nauszuziehen.' : 'Jeder Orden schaltet\netwas zum Anziehen frei.', 17);
    if (!seite && ERSTE.every(k => Orden.hat(k))) knopf(this, 856, 90, 180, 44, 'Goldshirt', () => this.trage('gold', 'shirt'), 'hell', 17);
    this.male(); this.bauch = 0;
  }
  trage(k, platz) {
    const an = Orden.stand.an;
    if (an[platz] === k) an[platz] = ''; else an[platz] = k;
    Orden.sichern(); this.figur.kleide(); this.male(); ton({ von: 420, bis: 640, dauer: .1 });
    this.text.setText(k === 'gold' ? 'Goldenes Shirt' : ORDEN[k].teil);
    this.tweens.add({ targets: this.figur, scaleY: { from: 1.45, to: 1.6 }, duration: 260, ease: 'Back.easeOut' });
  }
  male() { for (const k in this.karten) this.karten[k].setVisible(Orden.stand.an[ORDEN[k].platz] === k); }
  update(t) { t /= 1000; const f = this.figur; f.armL.rotation = .12 + Math.sin(t * 2) * .06; f.armR.rotation = -f.armL.rotation; f.kopf.rotation = Math.sin(t * 1.5) * .05; }
  weg() { ton({ von: 500, bis: 300 }); this.scene.start('Titel'); }
}
