// Erfolge: [Schlüssel, Name, Bedingung, Belohnung, geheimer Tipp oder null]. Belohnung ist ein Extra zum Anziehen (EXTRAS).
const ERFOLGE = [
  ['entkommen', 'Vom Blatt gelaufen', 'Schaff alle fünf Level.', 'Papierhut', null],
  ['flott', 'Schneller als Radieren', 'Ein Level in unter 45 Sekunden.', 'Flügelschuhe', null],
  ['makellos', 'Eins mit Stern', 'Alle Level am Stück ohne Fehler.', 'Umhang', null],
  ['zug', 'Ohne abzusetzen', 'Das Haus im ersten Versuch.', 'Bleistift im Haar', null],
  ['trommel', 'Taktgefühl', 'Fehlerlos und ohne Nachhören.', 'Kopfhörer', null],
  ['riecher', 'Richtiger Riecher', 'Der Fund im ersten Versteck.', 'Detektivhut', null],
  ['kruemel', 'Auf den letzten Krümel', 'Entkommen mit 10 Sekunden Rest.', 'Heiligenschein', null],
  ['radiert', 'Radiert und Spaß dabei', 'Lass dich wegradieren.', 'Radiergummi-Hut', 'Verlieren kann auch schön sein.'],
  ['still', 'Stillleben', 'Steh 40 Sekunden einfach nur da.', 'Sonnenbrille', 'Manchmal hilft nur Nichtstun.'],
  ['leiter', 'Sportunterricht', 'Klettere 12-mal in einem Level.', 'Stirnband', 'Hoch, runter, hoch, runter …'],
  ['mode', 'Modenschau', 'Zieh dich 30-mal um.', 'Propellermütze', 'Und was ziehst du morgen an?'],
  ['code', '1234? Im Ernst?', 'Probier 1234 als Zahlencode.', '1234-Schild', 'Das schlechteste Passwort.'],
  ['maulwurf', 'Maulwurf', 'Erst alle falschen Hügel graben.', 'Bauhelm', 'Wer braucht schon Schatzkarten?'],
  ['wand', 'Kopf durch die Wand', '6 Sekunden gegen ein Hindernis.', 'Clownsnase', 'Vielleicht gibt sie ja nach.'],
  ['tuer', 'Rüttel, rüttel', '7-mal an der Tür gerüttelt.', 'Fragezeichen', 'Und jetzt? Und jetzt? Und jetzt?'],
  ['steine', 'Viel hilft viel', 'Leg alle Steine auf die Waage.', 'Stein auf dem Kopf', 'Die Waage hält das schon aus.'],
  ['pause', 'Große Pause', 'Mach eine Minute lang Pause.', 'Pausenbrot', 'Auch Figuren haben Hunger.'],
  ['alle', 'Fleißbienchen', 'Sammle alle anderen Sticker.', 'Krone', null]
];
const extraVon = k => ERFOLGE.find(e => e[0] === k)?.[3];
const habe = () => ERFOLGE.filter(e => stand.erfolge[e[0]]);
const neueErfolge = [];                                            // wartet auf die Anzeige in der Szene „Meldung“
function erfolg(k) {
  if (stand.erfolge[k]) return;
  stand.erfolge[k] = true; stand.look.Extra ||= k; neueErfolge.push(k);
  if (habe().length === ERFOLGE.length - 1) erfolg('alle');
  speichere();
}

// Extras an der Figur. X, Y, linie kommen aus zeichneFigur, Kopfmitte ist (0, -84) mit Radius 15.
const EXTRAS = {
  entkommen(g, { P, f }) { g.fillStyle(0xfffdf6).viel(P([-24, -94], [24, -94], [18, -102], [0, -120], [-18, -102])); f(-18, -102, 18, -102); },
  flott(g, { P, w }) { for (const s of [-1, 1]) { const x = s * 8 + w * s * 10 + s * 9; g.fillStyle(0xffffff).viel(P([x, -5], [x + s * 6, -18], [x + s * 15, -20], [x + s * 12, -13], [x + s * 17, -11], [x + s * 10, -5])); } },
  makellos(g, { P }) { g.fillStyle(STIL.rot).viel(P([-13, -70], [13, -70], [25, -16], [8, -21], [-8, -14], [-25, -20])); },
  zug(g, { P }) { g.fillStyle(STIL.marker).viel(P([8, -92], [31, -104], [33, -100], [10, -88])).fillStyle(STIL.blei).viel(P([31, -104], [37, -105], [33, -100])); },
  trommel(g, { P, X, Y, m }) { g.bogen(X(0), Y(-86), 37 * m, 38 * m, Math.PI, Math.PI * 2); g.fillStyle(STIL.kuli); for (const s of [-1, 1]) g.viel(P([s * 14, -92], [s * 21, -92], [s * 21, -77], [s * 14, -77])); },
  riecher(g, { P }) { g.fillStyle(0xb98f63).viel(P([-24, -92], [24, -92], [15, -97], [12, -110], [-12, -110], [-15, -97])).fillStyle(0x6b5a48).viel(P([-15, -97], [15, -97], [14, -101], [-14, -101])); },
  kruemel(g, { X, Y, m }) { g.lineStyle(3.5 * Math.max(1, m * .7), STIL.marker).strokeEllipse(X(0), Y(-111), 30 * m, 8 * m); },
  radiert(g, { P, f }) { g.fillStyle(0xe8a7a0).viel(P([-17, -95], [13, -95], [19, -111], [-11, -111])); f(-6, -95, 0, -111); },
  still(g, { P, f, b }) { g.fillStyle(STIL.blei).viel(P([-11 + b, -90], [-1 + b, -90], [-2 + b, -83], [-9 + b, -83])).viel(P([1 + b, -90], [11 + b, -90], [9 + b, -83], [2 + b, -83])); f(-15, -89, 15, -89); },
  leiter(g, { P }) { g.fillStyle(STIL.rot).viel(P([-15, -96], [15, -96], [15, -91], [-15, -91])).viel(P([-14, -94], [-25, -98], [-23, -90])); },
  mode(g, { P, X, Y, m, w }) { g.fillStyle(STIL.kuli).viel(g.oval(X(0), Y(-92), 32 * m, 26 * m, Math.PI, Math.PI * 2)).fillStyle(STIL.marker).viel(P([-7, -92], [7, -92], [0, -105])); const u = 14 - Math.abs(w) * 9; g.lineBetween(X(0), Y(-105), X(0), Y(-111)).fillStyle(STIL.rot).viel(P([-u, -113], [0, -110], [u, -113], [0, -111])); },
  code(g, { P, X, Y, m }) { g.fillStyle(0xfffdf6).viel(P([-12, -63], [12, -63], [12, -50], [-12, -50])).schrift('1234', X(0), Y(-56), 12 * m, STIL.kuli); },
  maulwurf(g, { P, X, Y, m }) { g.fillStyle(STIL.marker).viel(g.oval(X(0), Y(-94), 36 * m, 34 * m, Math.PI, Math.PI * 2)).viel(P([-22, -94], [24, -94], [24, -91], [-22, -91])); },
  wand(g, { X, Y, m, b }) { g.fillStyle(STIL.rot).fillCircle(X(b), Y(-82), 5 * m).strokeCircle(X(b), Y(-82), 5 * m); },
  tuer(g, { X, Y, m }) { g.schrift('?', X(24), Y(-101), 27 * m, STIL.kuli); },
  steine(g, { P }) { g.fillStyle(0xa8a39a).viel(P([-15, -97], [-17, -106], [-6, -114], [8, -112], [16, -104], [14, -97])); },
  pause(g, { P, h }) { g.fillStyle(0xd9a860).viel(P([27, h - 7], [47, h - 7], [44, h + 5], [30, h + 5])).fillStyle(0x86a06c).viel(P([26, h - 3], [48, h - 3], [47, h], [27, h])); },
  alle(g, { P }) { g.fillStyle(STIL.marker).viel(P([-15, -96], [15, -96], [18, -114], [8, -105], [0, -117], [-8, -105], [-18, -114])); }
};

// Liegt immer über allem und zeigt neue Sticker nacheinander.
class Meldung extends Phaser.Scene {
  constructor() { super('Meldung'); }
  create() { this.cameras.main.setOrigin(0).setZoom(SCHARF); this.zeigt = false; this.input.enabled = false; }
  update() {
    if (this.zeigt || !neueErfolge.length) return;
    this.zeigt = true;
    const k = neueErfolge.shift(), [, name, , lohn] = ERFOLGE.find(e => e[0] === k);
    const b = blatt(this, 230, 0, 508, 100, g => { g.lineStyle(3, STIL.blei).fillStyle(0xffffff).viel([[6, 8], [498, 4], [502, 90], [8, 94]], false).fillStyle(STIL.feld).viel([[6, 8], [498, 4], [502, 90], [8, 94]]).fillStyle(0xfffdf6).kasten(16, 14, 70, 70); zeichneFigur(g, 51, 81, { ...stand.look, Extra: k }, { m: .55 }); });
    const t = [text(this, 104, 32, `Neuer Sticker: ${name}`, 28), text(this, 104, 66, `Neu zum Anziehen: ${lohn}`, 23, STIL.blei)].map(x => x.setOrigin(0, .5));
    const alles = this.add.container(0, -120, [b.bild.setPosition(0, 0), ...t]).setX(230);
    [523, 659, 784, 1046].forEach((v, i) => this.time.delayedCall(i * 80, () => ton({ von: v, dauer: .2 })));
    this.tweens.add({ targets: alles, y: 8, duration: ruhig ? 1 : 350, ease: 'Back.Out', hold: 2600, yoyo: true, onComplete: () => { alles.destroy(); b.bild = null; b.weg(); this.zeigt = false; } });
  }
}

class Heft extends Phaser.Scene {
  constructor() { super('Heft'); }
  create() {
    buehne(this);
    text(this, 330, 34, `Stickerheft: ${habe().length} von ${ERFOLGE.length}`, 38);
    schild(this, 830, 34, finger ? 'Zurück' : 'Esc: Zurück', () => this.scene.start('Titel'), 190, 50, 27);
    const X = i => 18 + i % 3 * 310, Y = i => 72 + Math.floor(i / 3) * 77;
    blatt(this, 0, 0, 960, 540, g => ERFOLGE.forEach(([k], i) => {
      const x = X(i), y = Y(i), da = stand.erfolge[k];
      g.lineStyle(da ? 2.5 : 1.5, da ? STIL.blei : STIL.blass).fillStyle(da ? STIL.feld : 0xf4efe2).kasten(x, y, 302, 70);
      if (da) { g.fillStyle(0xfffdf6).kasten(x + 5, y + 5, 58, 60); zeichneFigur(g, x + 34, y + 63, { ...stand.look, Extra: k }, { m: .48 }); } else g.schrift('?', x + 34, y + 36, 42, STIL.blass);
    }));
    ERFOLGE.forEach(([k, name, was, lohn, tipp], i) => {
      const da = stand.erfolge[k], x = X(i) + 71, y = Y(i), zeile = (dy, t, gr, f) => text(this, x, y + dy, t, gr, f).setOrigin(0, .5).setLineSpacing(-6);
      zeile(17, !da && tipp ? 'Geheim' : name, 23, da ? STIL.kuli : STIL.blei); zeile(46, da ? `${was}\n${lohn}` : tipp ?? was, 18, STIL.blei);
    });
    tasten(this, c => { if (c === 'Escape' || ok(c)) this.scene.start('Titel'); });
  }
}

// Stilauswahl: jede Karte ist in ihrem eigenen Stil gezeichnet.
class Stile extends Phaser.Scene {
  constructor() { super('Stile'); }
  create() {
    buehne(this); this.wahl = Object.keys(STILE).indexOf(stand.stil); this.fest = false;
    text(this, 400, 36, 'Wie soll das Spiel aussehen?', 38);
    schild(this, 830, 36, finger ? 'Zurück' : 'Esc: Zurück', () => this.scene.start('Titel'), 190, 50, 27);
    const jetzt = stil, ort = i => i < 3 ? [28 + i * 306, 76] : [181 + (i - 3) * 306, 304];
    Object.entries(STILE).forEach(([k, st], i) => {
      const [x, y] = ort(i); stil = st;
      blatt(this, x, y, 292, 216, g => {
        g.lineStyle(3, STIL.blei).fillStyle(STIL.papier).kasten(4, 4, 284, 208);
        g.fillStyle(0xcfd9c4, .6).fillRect(8, 8, 276, 150).lineStyle(2, STIL.blass).lineBetween(8, 150, 284, 150);
        g.fillStyle(0xc9dbe0, .8).kasten(20, 26, 52, 46).lineBetween(46, 26, 46, 72).lineBetween(20, 49, 72, 49);
        for (const [d, dx] of [[{ art: 'schlosstuer', offen: () => false, frage: () => 1 }, 240], [{ art: 'kiste', fest: () => false, frage: () => 1 }, 180]]) verschoben(g, dx, 158, () => maleDing(g, d));
        verschoben(g, 40, 158, () => maleDing(g, { art: 'versteck', name: 'Kommode', b: 56, h: 44, frage: () => 1 }));
        zeichneFigur(g, 116, 158, stand.look, { m: 1.15, blick: 1 });
        g.lineStyle(3, STIL.blei).lineBetween(6, 159, 286, 159).schrift(st.name, 146, 178, 29, STIL.kuli).schrift(st.satz, 146, 200, 17, STIL.blei);
      });
    });
    stil = jetzt;
    this.rahmen = this.add.graphics();
    Object.keys(STILE).forEach((k, i) => { const [x, y] = ort(i); knopf(this, x + 146, y + 108, 292, 216, () => { this.wahl = i; this.nimm(); }); });
    tasten(this, c => { if (c === 'ArrowRight' || c === 'ArrowDown') this.wahl = (this.wahl + 1) % 5; if (c === 'ArrowLeft' || c === 'ArrowUp') this.wahl = (this.wahl + 4) % 5; if (ok(c)) this.nimm(); if (c === 'Escape') this.scene.start('Titel'); this.zeige(); });
    this.zeige = () => { const [x, y] = ort(this.wahl); this.rahmen.clear().lineStyle(6, F(STIL.rot)).strokeRect(x - 2, y - 2, 298, 220); };
    this.zeige();
  }
  async nimm() {
    if (this.fest) return; this.fest = true; this.zeige(); ton({ von: 400, bis: 900 });
    stand.stil = Object.keys(STILE)[this.wahl]; speichere();
    await nimmStil(stand.stil); this.scene.start('Titel');
  }
}
function verschoben(g, x, y, tun) { g.c.save(); g.c.translate(x, y); tun(); g.c.restore(); }
