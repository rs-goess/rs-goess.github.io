// Erfolge und Belohnungen. test(e) bekommt nach jedem Sprung die Daten aus Spiel.fertig(), geheim = im Album nur "???".
// Erfolge mit sofort: 1 werden schon während der Fahrt gemeldet (Spiel ruft Erfolge.melde(name) auf).
const ERFOLGE = [
  { id: 'erster', name: 'Erster Schrott', text: 'Einmal springen', test: () => true },
  { id: 'dach', name: 'Dachdecker', text: 'Auf dem Dach landen', test: e => e.lage === 'dach' },
  { id: 'nase', name: 'Nasenbohrer', text: 'Mit der Nase stecken bleiben', test: e => e.steckt },
  { id: 'sanft', name: 'Butterweich', text: 'Auf Rädern, unter 30 % Schaden', test: e => e.lage === 'raeder' && e.schaden < 30 },
  { id: 'total', name: 'Totalschaden', text: '90 % Schaden am Fahrzeug', test: e => e.schadenAuto >= 90 },
  { id: 'doppelt', name: 'Doppelschrott', text: '120 % Schaden mit Anhänger', test: e => e.schaden >= 120 },
  { id: 'teile', name: 'Ersatzteillager', text: '7 Teile bei einem Crash verlieren', test: e => e.teile >= 7 },
  { id: 'weit', name: 'Überflieger', text: '300 Meter weit kommen', test: e => e.weite >= 300 },
  { id: 'mond', name: 'Raumfahrt', text: '600 Meter auf dem Mond', test: e => e.welt === 'Mond' && e.weite >= 600 },
  { id: 'rutsch', name: 'Rutschpartie', text: '300 Meter übers Eis rutschen', test: e => e.welt === 'Eis' && e.rutsch >= 300 },
  { id: 'salto', name: 'Salto', text: 'Ganze Drehung, auf Rädern landen', test: e => e.saltos >= 1 && e.lage === 'raeder' },
  { id: 'dreifach', name: 'Dreifachsalto', text: '3 Drehungen in einem Flug', test: e => e.saltos >= 3 },
  { id: 'blitzer', name: 'Geblitzt!', text: 'Schneller als 450 km/h', test: e => e.kmh >= 450 },
  { id: 'welten', name: 'Weltenbummler', text: 'In allen 5 Welten springen', test: (e, s) => s.welten.length >= 5 },
  { id: 'fuhrpark', name: 'Fuhrpark', text: 'Mit 5 Fahrzeugen springen', test: (e, s) => s.fz.length >= 5 },
  { id: 'platz', name: 'Schrottplatz', text: '25 Mal springen', test: (e, s) => s.sprung >= 25 },
  { id: 'gang', name: 'Rennschaltung', text: '3 Gänge perfekt geschaltet', test: e => e.perfekt >= 3 },
  { id: 'ringe', name: 'Ringmeister', text: 'Alle 3 Ringe in einem Flug', test: e => e.ringe >= 3 },
  // geheim
  { id: 'angst', geheim: 1, sofort: 1, name: 'Angsthase', text: '15 Sekunden oben gestanden' },
  { id: 'hupe', geheim: 1, sofort: 1, name: 'Hupkonzert', text: '6 Mal in einem Flug gehupt' },
  { id: 'falsch', geheim: 1, sofort: 1, name: 'Falsche Richtung', text: 'Rakete rückwärts gezündet' },
  { id: 'plumps', geheim: 1, name: 'Plumps', text: 'Weniger als 70 weit gekommen', test: e => e.weite < 70 },
  { id: 'schnaps', geheim: 1, name: 'Schnapszahl', text: 'Punkte aus lauter gleichen Ziffern', test: e => /^(\d)\1\1+$/.test(e.punkte) },
  { id: 'boot', geheim: 1, name: 'Wo ist das Wasser?', text: 'Mit dem Boot in die Wüste', test: e => e.welt === 'Wüste' && e.anhaenger === 'Boot' },
  { id: 'heu', geheim: 1, name: 'Mondkuhfutter', text: 'Heu auf den Mond geliefert', test: e => e.welt === 'Mond' && e.anhaenger === 'Heuwagen' },
  { id: 'pinguin', geheim: 1, name: 'Hallo, Pinguin!', text: 'Direkt beim Pinguin geparkt', test: e => e.pinguin },
  { id: 'ueberholt', geheim: 1, name: 'Überholt!', text: 'Vom eigenen Anhänger abgehängt', test: e => e.vorsprung >= 15 },
  { id: 'heck', geheim: 1, name: 'Moderne Kunst', text: 'Hochkant auf dem Heck stehen', test: e => e.lage === 'heck' }
];
const LACKE = [
  { name: 'Original', ab: 0 }, { name: 'Rosa', ab: 4, f: 'rosa' }, { name: 'Gold', ab: 13, f: 'gold' },
  { name: 'Bleistift', ab: 17, f: 'papier', alles: 1 }, { name: 'Regenbogen', ab: 25, f: 'regen' }
];

const Erfolge = {
  stand: (() => {
    const leer = { hat: [], welten: [], fz: [], sprung: 0 };
    try { return { ...leer, ...JSON.parse(localStorage.getItem('spiel-rocketcar-erfolge') ?? '{}') }; } catch { return leer; }
  })(),
  get zahl() { return this.stand.hat.length; },
  sichern() { try { localStorage.setItem('spiel-rocketcar-erfolge', JSON.stringify(this.stand)); } catch { /* gilt dann nur bis zum Schließen */ } },
  // Liefert die Meldungen für die Anzeige: neue Erfolge und dadurch freigeschaltete Belohnungen
  gib(liste) {
    const vorher = this.zahl, neu = liste.filter(e => !this.stand.hat.includes(e.id));
    this.stand.hat.push(...neu.map(e => e.id)); this.sichern();
    const preis = [...FAHRZEUGE.filter(f => f.ab).map(f => ({ ab: f.ab, name: f.name })), ...LACKE.filter(l => l.ab).map(l => ({ ab: l.ab, name: `Lack ${l.name}` }))];
    return [...neu.map(e => ({ kopf: e.geheim ? 'Geheimer Erfolg!' : 'Erfolg!', name: e.name, text: e.text })),
      ...preis.filter(p => p.ab > vorher && p.ab <= this.zahl && !Fortschritt.stand.frei.includes(p.name.replace('Lack ', ''))).map(p => ({ kopf: 'Neu in der Garage', name: p.name, preis: 1 }))];
  },
  melde(id) { return this.gib(ERFOLGE.filter(e => e.id === id)); },
  nachSprung(e) {
    const s = this.stand; s.sprung++;
    if (!s.welten.includes(e.welt)) s.welten.push(e.welt); if (!s.fz.includes(e.fahrzeug)) s.fz.push(e.fahrzeug);
    return this.gib(ERFOLGE.filter(x => x.test?.(e, s)));
  },
};
// Regenbogenlack wandert mit der Zeit durch die Farben
const regenbogen = () => { STIL.regen = Phaser.Display.Color.HSVToRGB((performance.now() / 2500) % 1, .62, .92).color; };

const fensterFarben = () => { const u = S.ui; return { flaeche: css(u.papier), text: u.tinte, knopf: css(u.papier), haupt: css(u.gelb), hauptText: u.aufGelb, rand: css(u.stift), schrift: 'Quartett, Arial, sans-serif' }; };
{
  const E = 'spiel-rocketcar-erfolge', welten = ['', '-1', '-2', '-3', '-4'], jeWelt = welten.flatMap(w => ['spiel-rocketcar-punkte' + w, 'spiel-rocketcar-weite' + w]);
  Spielstand.einrichten({ spiel: 'rocketcar', titel: 'Crash your Rocketcar', schluessel: [E, 'spiel-rocketcar-fortschritt', 'spiel-rocketcar-stil', ...jeWelt, ...FAHRZEUGE.map((_, i) => 'spiel-rocketcar-fz-' + i)],
    lohnt: d => JSON.parse(d[E] ?? '{}').hat?.length > 0 || jeWelt.some(k => +d[k] > 0),
    kurz: d => { const n = JSON.parse(d[E] ?? '{}').hat?.length ?? 0; return `${n} ${n === 1 ? 'Erfolg' : 'Erfolge'}, beste Punktzahl ${Math.max(0, ...welten.map(w => +(d['spiel-rocketcar-punkte' + w] ?? 0)))}`; },
    farben: fensterFarben });
}

class Album extends Phaser.Scene {
  constructor() { super('Album'); }
  create() {
    uiKamera(this, S.art === 'neon' || S.art === 'blaupause' ? S.ui.grund : S.ui.blau);
    const tief = S.art === 'neon' || S.art === 'blaupause' ? S.ui.tinte : S.ui.hell;
    const n = Erfolge.zahl, hat = Erfolge.stand.hat, g = this.add.graphics();
    schrift(this, 24, 40, `Erfolge  ${n} von ${ERFOLGE.length}`, 46, tief).setOrigin(0, .5);
    knopf(this, 858, 40, 160, 56, 'Garage', 'gelb', () => this.scene.start('Garage'), 30);
    knopf(this, 672, 40, 180, 56, 'Spielstand', 'papier', () => Spielstand.oeffnen(), 30);
    // Leiste: Belohnungen nach Anzahl
    const lx = 24, lb = 912, ly = 88;
    g.fillStyle(S.ui.papier).fillRect(lx, ly, lb, 16).fillStyle(S.ui.gelb).fillRect(lx, ly, lb * n / ERFOLGE.length, 16).lineStyle(3, S.ui.stift).strokeRect(lx, ly, lb, 16);
    for (const p of [...FAHRZEUGE.filter(f => f.ab), ...LACKE.filter(l => l.ab)]) {
      const x = lx + lb * p.ab / ERFOLGE.length, da = Fortschritt.verdient(p);
      g.fillStyle(da ? S.ui.rot : S.ui.papier).fillCircle(x, ly + 8, 14).lineStyle(3, S.ui.stift).strokeCircle(x, ly + 8, 14);
      schrift(this, x, ly + 8, p.ab, 17, da ? S.ui.hell : S.ui.tinte); schrift(this, x, ly + 34, p.name, 18, tief);
    }
    const y0 = 142, zh = (H - y0 - 12) / 7, b = 222;
    ERFOLGE.forEach((e, i) => {
      const x = 24 + (i % 4) * 230, y = y0 + Math.floor(i / 4) * zh, h = zh - 7, da = hat.includes(e.id), zu = e.geheim && !da;
      g.fillStyle(da ? S.ui.gelb : zu ? S.ui.geheim : S.ui.papier, da || zu ? 1 : .82).fillRect(x, y, b, h).lineStyle(da ? 3.5 : 2, S.ui.stift).strokeRect(x, y, b, h);
      const c = zu ? (S.art === 'neon' || S.art === 'blaupause' ? S.ui.tinte : '#D5DEF3') : da ? S.ui.aufGelb : S.ui.tinte;
      schrift(this, x + 11, y + h * .32, zu ? '? ? ?' : e.name, 22, c).setOrigin(0, .5); passend(schrift(this, x + 11, y + h * .73, zu ? 'Geheim. Probier Quatsch!' : e.text, 19, c).setOrigin(0, .5), b - 18);
      if (da) g.lineStyle(6, S.ui.rot).beginPath().moveTo(x + b - 32, y + h * .3).lineTo(x + b - 24, y + h * .44).lineTo(x + b - 10, y + h * .14).strokePath();
    });
    this.input.keyboard?.on('keydown', e => ['Escape', 'Space', 'Enter', 'KeyE'].includes(e.code) && !e.repeat && this.scene.start('Garage'));
  }
}
