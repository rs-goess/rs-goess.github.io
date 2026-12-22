// Zeichenstile. Alles im Spiel wird aus Formen gemalt, also genügt es, Füllung und Strich an einer Stelle umzudeuten.
// fuell(farbe) = Füllfarbe, linie(farbe) = gezogene Linien, strich(farbe) = Umrisse als Liste [Breite, Farbe, Deckkraft].

const hsvFarbe = (h, s, v) => Phaser.Display.Color.HSVToRGB(h, s, v).color;
const alsHsv = c => { const f = Phaser.Display.Color.IntegerToRGB(c); return Phaser.Display.Color.RGBToHSV(f.r, f.g, f.b); };
const helle = c => ((c >> 16 & 255) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11) / 255;
const merke = f => { const m = new Map(); return c => { let e = m.get(c); if (e === undefined) m.set(c, e = f(c)); return e; }; };
const NACHT = 0x0b1022, PAPIER = 0xfbf8ef;
const leuchte = merke(c => { const { h, s, v } = alsHsv(c); return s < .16 ? (v > .5 ? 0xe8f6ff : 0x7f8fc4) : hsvFarbe(h, Math.max(.62, Math.min(.9, s * 1.3)), 1); });
const GLUT = [[0, 0x1a1220], [.3, 0x3b1c30], [.5, 0x7a2f38], [.68, 0xc8573c], [.84, 0xf09a50], [1, 0xffe2ac]];
const glut = c => { const L = helle(c); let i = 1; while (i < GLUT.length - 1 && L > GLUT[i][0]) i++; const [a, A] = GLUT[i - 1], [b, B] = GLUT[i]; return mixFarbe(A, B, Phaser.Math.Clamp((L - a) / (b - a), 0, 1)); };

const STILE = [
  { id: 'plakat', name: 'Plakat', text: 'Klare Flächen wie auf einem Turnierplakat', himmel: c => [c, mixFarbe(c, 0xffffff, .45)], rand: STIL.gefahr },
  { id: 'buntstift', name: 'Buntstift', text: 'Gemalt auf Karopapier, wie auf dem Entwurf', rand: 0x3c6fb0,
    fuell: merke(c => mixFarbe(c, PAPIER, .2)), linie: merke(c => mixFarbe(c, 0x3a3f4a, .15)), strich: merke(c => [[1.7, mixFarbe(c, 0x23262e, .62), .9]]),
    himmel: c => [mixFarbe(c, PAPIER, .35), mixFarbe(c, PAPIER, .8)], zittern: .8, absprung: [0xff9d1f, 0xfff35c] },
  { id: 'neon', name: 'Neon', text: 'Leuchtröhren bei Nacht', rand: 0xff2f92,
    fuell: merke(c => mixFarbe(NACHT, leuchte(c), .07 + .1 * helle(c))), linie: leuchte, strich: merke(c => [[6, leuchte(c), .2], [1.9, leuchte(c), 1]]),
    himmel: () => [0x080b1a, 0x1d1a44] },
  { id: 'abendrot', name: 'Abendrot', text: 'Scherenschnitt vor der letzten Sonne', rand: 0x7a2f38,
    fuell: merke(c => mixFarbe(glut(c), c, .1)), linie: merke(c => mixFarbe(glut(c), c, .1)), himmel: () => [0x8c3440, 0xffc46e], sonne: 74 },
  { id: 'pixel', name: 'Pixel', text: 'Wie auf einer alten Spielkonsole', himmel: c => [c, c], rand: STIL.gefahr, pixel: 4.2 }
];
let ART = STILE[0], umrissAus = 0, malZeit = 0;
const F = c => ART.fuell ? ART.fuell(c) : c;

{
  const G = Phaser.GameObjects.Graphics.prototype, alt = {};
  for (const n of ['fillStyle', 'lineStyle', 'fillPoints', 'fillCircle', 'strokePoints', 'strokeCircle']) alt[n] = G[n];
  // g.roh = nie umdeuten (Münzen, Anzeigen). g.stil = auch außerhalb von Ritt und Koppel umdeuten (Stilvorschau).
  const gilt = g => !g.roh && ART.fuell && (g.stil || (g.imSpiel ??= ['Spiel', 'Pflege'].includes(g.scene.sys.settings.key)));
  G.fillStyle = function (c, a = 1) { this.fF = c; this.fA = a; return alt.fillStyle.call(this, gilt(this) ? ART.fuell(c) : c, a); };
  G.lineStyle = function (b, c, a = 1) { this.lL = [b, c, a]; return alt.lineStyle.call(this, b, gilt(this) ? ART.linie(c) : c, a); };
  const umriss = (g, ziehe) => {
    if (umrissAus || !ART.strich || g.fA < .5 || !gilt(g)) return;
    const l = g.lL;
    for (const [b, c, a] of ART.strich(g.fF)) { alt.lineStyle.call(g, b, c, a); ziehe(); }
    if (l) g.lineStyle(...l);
  };
  const zittrig = pts => !ART.zittern ? pts : pts.map((p, i) => ({ x: p.x + ART.zittern * Math.sin(p.y * .31 + i * .6 + malZeit * 2.1), y: p.y + ART.zittern * Math.sin(p.x * .27 + malZeit * 1.7) }));
  G.fillPoints = function (p, ...r) { alt.fillPoints.call(this, p, ...r); umriss(this, () => alt.strokePoints.call(this, zittrig(p), true)); return this; };
  G.fillCircle = function (x, y, r) { alt.fillCircle.call(this, x, y, r); if (r >= 4) umriss(this, () => alt.strokeCircle.call(this, x, y, r)); return this; };
  // Gliedmaßen: Umriss als größere Form darunter, sonst sähe man an jedem Gelenk Kreise
  G.gliedUmriss = function (farbe, male) {
    if (umrissAus || !ART.strich || !gilt(this)) return male(0);
    umrissAus++;
    for (const [b, c, a] of ART.strich(farbe)) { alt.fillStyle.call(this, c, a); this.fertigeFarbe = true; male(b * .75); }
    this.fertigeFarbe = false; this.fillStyle(farbe); male(0);
    umrissAus--;
  };
}

// Papier und Schraffur für den Buntstift, Farbstufen für Pixel. Alles unter der Bedienung (Tiefe unter grenze).
function stilUeberzug(sz, grenze) {
  if (ART.id === 'buntstift') {
    if (!sz.textures.exists('schraffur')) {
      const g = sz.make.graphics({}, false); g.roh = true;
      for (let i = 0; i < 150; i++) { const x = i * 97 % 512, y = i * 211 % 512, l = 40 + i * 13 % 60; g.lineStyle(1.5 + i % 3, 0xffffff, .16 + i % 4 * .05); for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) g.lineBetween(x + a, y + b, x + a + l, y + b - l * .8); }
      g.generateTexture('schraffur', 512, 512); g.clear();
      g.lineStyle(2, 0x7fa9c9, .3); for (let i = 0; i <= 512; i += 64) { g.lineBetween(i, 0, i, 512); g.lineBetween(0, i, 512, i); }
      g.generateTexture('karo', 512, 512); g.destroy();
    }
    sz.schraffur = sz.add.tileSprite(480, 270, 2600, 1700, 'schraffur').setScale(.5).setDepth(grenze - .2);
    sz.add.tileSprite(480, 270, 2600, 1700, 'karo').setScale(.5).setDepth(grenze - .1);
  }
  if (ART.pixel && sz.renderer.type === Phaser.WEBGL) {
    // zweite Kamera für die Bedienung, damit Schrift und Knöpfe scharf bleiben
    const welt = sz.cameras.main, vorn = sz.cameras.add(0, 0, sz.scale.width, sz.scale.height, false, 'vorn');
    const filter = welt.filters.internal.addPixelate(1); welt.filters.internal.addQuantize({ steps: [9, 9, 9, 1] });
    const passe = () => { vorn.setSize(sz.scale.width, sz.scale.height).setZoom(BILD.f).centerOn(480, 270); filter.amount = Math.max(0, ART.pixel * BILD.f - 2); };
    passe(); sz.pixelPasse = passe;
    sz.trenne = () => { for (const o of sz.children.list) o.cameraFilter = o.depth >= grenze ? welt.id : vorn.id; };
  } else sz.trenne = sz.pixelPasse = null;
}
function stilTakt(sz, dt) {                        // Buntstift: der Strich lebt, sechsmal je Sekunde neu
  const vorher = Math.floor(malZeit); if (!RUHIG) malZeit += dt * 6;
  if (sz.schraffur && Math.floor(malZeit) !== vorher) sz.schraffur.setTilePosition(Math.floor(malZeit) % 3 * 170, Math.floor(malZeit) % 2 * 230);
  sz.trenne?.();
}
const TEXTUREN = [];
let texturStil = '';
function stilBereit(sz) {                          // vor dem Aufbau der Szene: Texturen im gewählten Stil
  ART = STILE.find(s => s.id === Stand.stil) || STILE[0];
  if (texturStil !== ART.id) for (const t of TEXTUREN.splice(0)) sz.textures.remove(t);
  texturStil = ART.id; maleTexturen(sz);
}
