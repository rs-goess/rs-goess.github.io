// Die eigene Show: fünf Feuerwerke auf einer Zeitleiste, Abspielen im Dorf, Applaus als Wertung.

const SHOW_DAUER = 10, SHOW_STERNE = [[50, 50], [70, 100], [90, 200]];   // Punkte, einmaliger Lohn
let werkPlatz = null;                              // welches Stück der Show gerade in der Werkstatt liegt
const showStueck = i => Stand.show[i];

// So lange fliegt ein Stück vom Zünden bis zum Knall
function flugzeit({ typ, hoehe }) {
  const h = WERTE.hoehen[hoehe];
  if (typ === 'boeller') return 1;
  if (typ === 'kugelbombe') return Math.sqrt(2 * h / WERTE.schwere);
  let t = 0, v = 50, weg = 0; while (weg < h) { v = Math.min(400, v + 330 / 60); weg += v / 60; t += 1 / 60; } return t;
}

// folge = was wirklich geplatzt ist, in dieser Reihenfolge
function applaus(folge, heil) {
  const nur = (f, werte) => [...new Set(werte)].length, da = folge.filter(f => f.farben.length), n = folge.length;
  const farben = nur(0, da.flatMap(f => f.farben)), formen = nur(0, da.filter(f => f.typ !== 'boeller').map(f => f.form)), hoehen = nur(0, da.filter(f => f.typ !== 'boeller').map(f => f.hoehe));
  const pausen = folge.slice(1).map((f, i) => f.zeit - folge[i].zeit), takt = pausen.filter(p => p >= .35 && p <= 2.6).length;
  const groesse = f => (f.typ === 'kugelbombe' ? 2 : f.typ === 'rakete' ? 1 : 0) * 10 + f.stuecke, ende = folge.at(-1);
  const finale = n >= 3 && ende.farben.length && folge.slice(0, -1).every(f => groesse(f) < groesse(ende));
  const zeilen = [
    ['Farben', Math.min(25, farben * 5), 25, `${farben} von 5 verschiedenen`],
    ['Formen', Math.min(20, formen * 5), 20, `${formen} von 4 verschiedenen`],
    ['Takt', takt * 5, 20, takt >= 4 ? 'Keine Lücke, kein Gedränge' : 'Zwischen zwei Knallen 0,5 bis 2,5 s'],
    ['Finale', finale ? 15 : 0, 15, finale ? 'Das Größte kam zum Schluss' : 'Das Größte gehört ans Ende'],
    ['Höhen', Math.min(10, hoehen * 5), 10, `${hoehen} von 2 verschiedenen`],
    ['Dorf', heil ? 10 : 0, 10, heil ? 'Alles steht noch' : 'Da ist etwas umgefallen']
  ];
  return { zeilen, punkte: zeilen.reduce((s, z) => s + z[1], 0) };
}

class ShowBau extends Phaser.Scene {
  constructor() { super('ShowBau'); }
  create() {
    menue(this); werkPlatz = null; this.wahl ??= 0; this.zug = null;
    const u = BILD.u;
    schrift(this, 480, 30, 'Deine Show', 40);
    this.karten = Stand.show.map((s, i) => {
      const k = knopf(this, bx(112 + i * 184), 124, bw(172), 128, '', () => { this.wahl = i; ton({ von: 420 + i * 60, dauer: .06 }); this.neu(); }, 20);
      k.text.setY(46); k.bild = this.add.graphics(); k.add(k.bild); return k;
    });
    this.g = this.add.graphics();
    schrift(this, 480, 214, 'Wann? Kreis: hier wird gezündet. Stern: hier platzt es.', 20, STIL.blass);
    schrift(this, 480, 330, 'Wo?', 20, STIL.blass);
    this.zahlen = Array.from({ length: SHOW_DAUER / 2 + 1 }, (_, i) => schrift(this, this.zeitX(i * 2), 304, `${i * 2} s`, 16, STIL.blass));
    this.nummern = Stand.show.map((_, i) => [schrift(this, 0, 0, i + 1, 20), schrift(this, 0, 0, i + 1, 20)]);
    knopf(this, bx(170), 470, bw(200), 62, 'Zurück', () => this.zurueck(), 26);
    this.fuellKnopf = knopf(this, bx(460), 470, bw(300), 62, '', () => { werkPlatz = this.wahl; wechsel(this, 'Werkstatt'); }, 26);
    knopf(this, bx(780), 470, bw(260), 62, 'Show starten', () => { this.zurueck(); this.scene.get('Dorf').showStarten(); }, 28).waehlen(true);
    this.best = schrift(this, 480, u - 14, Stand.showBest ? `Bester Applaus bisher: ${Stand.showBest} von 100` : 'Tipp eine Karte an, dann schieb sie auf den Leisten hin und her.', 18, STIL.wahl);
    const E = Phaser.Input.Events;                 // irgendwo auf der Leiste ziehen bewegt das gewählte Stück
    this.input.on(E.POINTER_DOWN, p => { this.zug = Math.abs(p.worldY - 262) < 38 ? 't' : Math.abs(p.worldY - 384) < 44 ? 'x' : null; this.schieben(p); });
    this.input.on(E.POINTER_MOVE, p => p.isDown && this.schieben(p));
    const los = () => { this.zug = null; }; this.input.on(E.POINTER_UP, los); this.input.on(E.POINTER_UP_OUTSIDE, los);
    this.input.keyboard?.on('keydown', e => { if (e.code === 'Escape') this.zurueck(); });
    this.neu();
  }
  zeitX(t) { return bx(70 + t / SHOW_DAUER * 820); }
  ortX(x) { return bx(70 + (x - 135) / 810 * 820); }
  schieben(p) {
    if (!this.zug) return;
    const k = Phaser.Math.Clamp((p.worldX - bx(70)) / (bx(890) - bx(70)), 0, 1), s = showStueck(this.wahl);
    if (this.zug === 't') s.t = Math.round(k * SHOW_DAUER * 10) / 10; else s.x = Math.round(135 + k * 810);
    this.neu();
  }
  neu() {
    const g = this.g.clear(), kr = STIL.kreide, links = bx(70), rechts = bx(890);
    Stand.show.forEach((s, i) => {
      const k = this.karten[i], b = k.bild.clear(), lagen = inhalt(s).lagen.map(l => stoff(l).farbe);
      k.waehlen(i === this.wahl); k.text.setText(`${i + 1}  ${TYPEN[s.typ]}`);
      b.fillStyle(STIL.papier); b.fillRect(-44, -56, 88, 84); maleStern(b, 0, -14, 36, s.typ === 'boeller' ? 'kugel' : s.form, lagen.length ? lagen : [STIL.blass], 45);
    });
    g.fillStyle(STIL.himmel); g.fillRect(links - 20, 232, rechts - links + 40, 58); g.fillRect(links - 20, 346, rechts - links + 40, 76); g.lineStyle(2, kr, .5);
    for (let t = 0; t <= SHOW_DAUER; t++) g.lineBetween(this.zeitX(t), t % 2 ? 280 : 272, this.zeitX(t), 290);
    g.lineBetween(links - 20, 418, rechts + 20, 418); g.lineStyle(2, kr, .35);
    for (const h of HAEUSER) { const a = this.ortX(h.x), b = this.ortX(h.x + h.b * T), y = 418 - h.h * 9; g.strokeRect(a, y, b - a, h.h * 9); g.lineBetween(a, y, (a + b) / 2, y - 9); g.lineBetween((a + b) / 2, y - 9, b, y); }
    const punkt = (x, y, i) => { const an = i === this.wahl; g.fillStyle(an ? STIL.wahl : STIL.knopf); g.lineStyle(2.5, kr); g.fillCircle(x, y, an ? 17 : 13); g.strokeCircle(x, y, an ? 17 : 13); };
    [...Stand.show.keys()].sort((a, b) => (a === this.wahl) - (b === this.wahl)).forEach(i => {
      const s = showStueck(i), a = this.zeitX(s.t), b = Math.min(rechts + 14, this.zeitX(s.t + flugzeit(s))), y = 252;
      g.lineStyle(2.5, i === this.wahl ? STIL.wahl : kr, i === this.wahl ? 1 : .5); g.lineBetween(a, y, b, y); maleStern(g, b, y, i === this.wahl ? 13 : 9, 'kugel', [huelle(s)[0]], 14);
      punkt(a, y, i); punkt(this.ortX(s.x), 392, i);
      this.nummern[i].forEach((n, k) => n.setPosition(k ? this.ortX(s.x) : a, k ? 392 : y).setColor(css(i === this.wahl ? STIL.papier : kr)).setDepth(i === this.wahl ? 3 : 2));
    });
    this.fuellKnopf.text.setText(`Nummer ${this.wahl + 1} befüllen`);
  }
  zurueck() { sichern(); this.scene.stop(); const d = this.scene.get('Dorf'); this.scene.resume('Dorf'); d.leiste(); d.lohn(0); }
}

class Applaus extends Phaser.Scene {
  constructor() { super('Applaus'); }
  create({ zeilen, punkte, lohn }) {
    menue(this); this.cameras.main.setBackgroundColor(STIL.papier);
    schrift(this, 480, 38, punkte >= 90 ? 'Das Dorf tobt!' : punkte >= 70 ? 'Großer Applaus!' : punkte >= 50 ? 'Schöner Applaus' : 'Höflicher Applaus', 44);
    const g = this.add.graphics();
    zeilen.forEach(([name, hat, von, text], i) => {
      const y = 100 + i * 44; schrift(this, bx(130), y, name, 24).setOrigin(0, .5); g.fillStyle(STIL.knopf); g.fillRect(bx(250), y - 11, bw(200), 22); g.fillStyle(STIL.wahl); g.fillRect(bx(250), y - 11, bw(200) * hat / von, 22);
      schrift(this, bx(470), y, `${hat} von ${von}`, 20).setOrigin(0, .5); schrift(this, bx(572), y, text, 20, STIL.blass).setOrigin(0, .5);
    });
    schrift(this, 480, 378, `${punkte} von 100 Punkten${lohn ? `, ${lohn} Taler für dich` : ''}`, 34, STIL.wahl);
    schrift(this, 480, 414, SHOW_STERNE.some(([p]) => p > punkte) ? `Nächste Stufe bei ${SHOW_STERNE.find(([p]) => p > punkte)[0]} Punkten` : 'Mehr geht kaum.', 20, STIL.blass);
    const zu = tu => { this.scene.stop(); this.scene.resume('Dorf'); tu?.(); }, d = this.scene.get('Dorf');
    knopf(this, bx(210), 474, bw(250), 66, 'Ins Dorf', () => zu(), 26);
    knopf(this, bx(480), 474, bw(250), 66, 'Noch einmal', () => zu(() => d.showStarten()), 26);
    knopf(this, bx(750), 474, bw(250), 66, 'Show ändern', () => zu(() => d.showBauen()), 26).waehlen(true);
  }
}
