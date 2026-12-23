// Erfolge: offene und versteckte. Jeder bringt Taler, ihre Anzahl schaltet Hüte für die Eule frei.

const ERFOLGE = [
  { id: 'erstes', name: 'Es hat Bumm gemacht', text: 'Zünde zum ersten Mal.', lohn: 20 },
  { id: 'flammen', name: 'Flammenforscher', text: 'Teste alle sechs Stoffe an der Flamme.', lohn: 50 },
  { id: 'fest', name: 'Festmeister', text: 'Schaffe die ersten sechs Aufträge.', lohn: 100 },
  { id: 'ohr', name: 'Physik im Ohr', text: 'Ein Böller, 680 m entfernt, höchstens 5 m daneben.', lohn: 80 },
  { id: 'regenbogen', name: 'Regenbogenbombe', text: 'Alle sechs Stoffe in einer Hülle.', lohn: 60 },
  { id: 'streich', name: 'Drei auf einen Streich', text: 'Ein Schuss, drei Gebäude, ohne Fantasie.', lohn: 80 },
  { id: 'platt', name: 'Flachland', text: 'Lass alle acht Gebäude umpurzeln.', lohn: 80 },
  { id: 'krater', name: 'Mondlandschaft', text: 'Zehn Krater, ohne aufzubauen.', lohn: 60 },
  { id: 'kunst', name: 'Himmelsmaler', text: 'Zünde ein selbst gemaltes Bild.', lohn: 60 },
  { id: 'drache', name: 'Drachenmama', text: 'Lass einen Drachen schlüpfen.', lohn: 60 },
  { id: 'wuensche', name: 'Wunschfee', text: 'Erfülle fünf Wünsche aus dem Dorf.', lohn: 100 },
  { id: 'doppel', name: 'Zwei auf einen Schlag', text: 'Zwei Knalle, die zugleich ankommen.', lohn: 60 },
  { id: 'echo', name: 'Hallo, hallo, hallo', text: 'Löse den Auftrag mit dem Echo.', lohn: 60 },
  { id: 'meister', name: 'Feuerwerksmeister', text: 'Schaffe alle 18 Aufträge.', lohn: 200 },
  { id: 'show', name: 'Vorhang auf', text: 'Eine Show mit 50 Punkten.', lohn: 50 },
  { id: 'ovation', name: 'Das Dorf tobt', text: 'Eine Show mit 90 Punkten.', lohn: 100 },
  { id: 'luft', name: 'Heiße Luft', text: 'Eine völlig leere Hülle gezündet. Respekt.', lohn: 40, geheim: true },
  { id: 'mond', name: 'Mondkitzler', text: 'Direkt vor seiner Nase. Er ist jetzt beleidigt.', lohn: 80, geheim: true },
  { id: 'zwerg', name: 'Zwergenraumfahrt', text: 'Der Gartenzwerg flog höher als 250 m.', lohn: 100, geheim: true },
  { id: 'ente', name: 'Quietschkonzert', text: 'Fünfmal auf die Ente gedrückt.', lohn: 40, geheim: true },
  { id: 'eule', name: 'Tinnitus', text: 'Knall direkt neben der Eule. Sie sagt nur noch „Hä?“', lohn: 50, geheim: true },
  { id: 'schlaf', name: 'Gute Nacht', text: 'So lange nichts gezündet, bis die Eule schlief.', lohn: 40, geheim: true },
  { id: 'duell', name: 'Drache gegen Loch', text: 'Beide zugleich am Himmel. Wer hat gewonnen?', lohn: 100, geheim: true },
  { id: 'luftnummer', name: 'Luftnummer', text: 'Eine Show aus fünf leeren Hüllen.', lohn: 60, geheim: true }
];
const erfolgZahl = () => ERFOLGE.filter(e => Stand.erfolge[e.id]).length;

const tafeln = { liste: [], laeuft: null };         // Tafeln erscheinen nacheinander links, damit der Himmel frei bleibt
function erfolg(sz, id) {
  const e = ERFOLGE.find(x => x.id === id);
  if (Stand.erfolge[id]) return;
  Stand.erfolge[id] = true; Stand.taler += e.lohn; sichern(); sz.lohn?.(0);
  tafeln.liste.push({ e, hut: Object.values(HUETE).some(n => n && n === erfolgZahl()) }); naechsteTafel(sz);
}
function naechsteTafel(sz) {
  if (tafeln.laeuft || !tafeln.liste.length) return;
  const { e, hut } = tafeln.liste.shift(), x = BILD.l + 184, y = sz.hinweis ? sz.hinweis.y + sz.hinweis.height + 38 : BILD.o + 122;
  const t = tafeln.laeuft = sz.add.container(x - 360, y, [sz.add.rectangle(0, 0, 336, 62, STIL.wahl).setStrokeStyle(3, STIL.papier), schrift(sz, 0, -13, `Erfolg: ${e.name}`, 23, STIL.papier), schrift(sz, 0, 14, hut ? `${e.lohn} Taler und ein neuer Hut für die Eule` : `${e.lohn} Taler für dich`, 17, STIL.papier)]).setDepth(40);
  const frei = () => { if (tafeln.laeuft === t) tafeln.laeuft = null; };
  t.once(Phaser.GameObjects.Events.DESTROY, frei);
  sz.tweens.add({ targets: t, x, duration: 280, ease: 'Back.easeOut' });
  sz.tweens.add({ targets: t, x: x - 360, delay: 2600, duration: 260, onComplete: () => { t.destroy(); naechsteTafel(sz); } });
  [659, 784, 988, 1319].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .16, laut: .09 }), i * 75));
}

class Erfolge extends Phaser.Scene {
  constructor() { super('Erfolge'); }
  create() {
    menue(this); const n = erfolgZahl();
    schrift(this, 480, 38, `Erfolge: ${n} von ${ERFOLGE.length}`, 42);
    this.seite = Math.min(this.seite ?? 0, Math.ceil(ERFOLGE.length / 12) - 1);
    ERFOLGE.slice(this.seite * 12, this.seite * 12 + 12).forEach((e, i) => {
      const x = bx(166 + i % 3 * 314), y = 114 + Math.floor(i / 3) * 80, da = Stand.erfolge[e.id], zu = e.geheim && !da;
      this.add.rectangle(x, y, bw(304), 73, da ? STIL.wahl : STIL.himmel).setStrokeStyle(2, STIL.kreide, da ? 1 : .4);
      schrift(this, x, y - 20, zu ? '???' : e.name, 21, da ? STIL.papier : STIL.kreide);
      schrift(this, x, y + 13, zu ? 'Versteckt. Probier Unsinn aus!' : e.text, 16.5, da ? STIL.papier : STIL.blass, { wordWrap: { width: bw(296) }, lineSpacing: -3 });
    });
    const seiten = Math.ceil(ERFOLGE.length / 12);
    knopf(this, bx(850), 38, bw(170), 50, `Seite ${this.seite + 1} von ${seiten}`, () => { this.seite = (this.seite + 1) % seiten; this.scene.restart(); }, 20);
    schrift(this, bx(92), 468, 'Hüte für\ndie Eule', 21);
    Object.entries(HUETE).forEach(([hut, ab], i) => {
      const k = knopf(this, bx(206 + i * 106), 468, bw(98), 92, '', () => { if (n < ab) return ton({ von: 200, bis: 140, dauer: .2 }); Stand.hut = hut; sichern(); this.scene.restart(); }).waehlen(Stand.hut === hut), g = this.add.graphics();
      if (n >= ab) maleEule(g, bx(206 + i * 106), 482, hut); else { k.setAlpha(.5); k.text.setText(`ab ${ab}\nErfolgen`).setFontSize(groesse(18)); }
    });
    knopf(this, bx(830), 468, bw(210), 66, 'Zurück', () => { this.scene.stop(); const d = this.scene.get('Dorf'); this.scene.resume('Dorf'); d.lohn(0); }, 28).waehlen(true);
  }
}
