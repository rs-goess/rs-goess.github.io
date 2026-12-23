// Kapitel 3: das Knödel-Imperium. Beginnt nach dem fünften Festmahl mit einem fünften Ort, der Fabrik.
// Dort wird aus Knödel + Füllung + Soße ein Gericht. Süß passt zu süß, herzhaft zu herzhaft, vier schräge Mischungen sind Geheimrezepte.
ORTE.fabrik = { x: 2880, name: 'Fabrik' };
const FUELLUNG = {
  erdbeere:  { name: 'Erdbeer', art: 'suess', wert: 6 },
  zwetschge: { name: 'Zwetschgen', art: 'suess', wert: 10 },
  marille:   { name: 'Marillen', art: 'suess', wert: 16 },
  nougat:    { name: 'Nougat', art: 'suess', wert: 30, braucht: 'nougat' },
  kaese:     { name: 'Käse', art: 'herzhaft', wert: 14, braucht: 'kaese' },
  pilz:      { name: 'Pilz', art: 'herzhaft', wert: 22, braucht: 'pilz' }
};
const SOSSE = {
  vanille: { name: 'Vanillesoße', art: 'suess', mal: 1.5, farbe: '#f3d77a' },
  himbeer: { name: 'Himbeersoße', art: 'suess', mal: 2, farbe: '#d6336c' },
  schoko:  { name: 'Schokosoße', art: 'suess', mal: 3, farbe: '#5a3420' },
  rahm:    { name: 'Rahmsoße', art: 'herzhaft', mal: 1.5, farbe: '#f7efdc' },
  tomate:  { name: 'Tomatensoße', art: 'herzhaft', mal: 2, farbe: '#d8432b' },
  braten:  { name: 'Bratensoße', art: 'herzhaft', mal: 3, farbe: '#8a5426' }
};
const GEHEIM = { 'kaese+schoko': 'Der Mäusetraum', 'erdbeere+braten': 'Omas Unfall', 'pilz+vanille': 'Waldeis', 'nougat+tomate': 'Das rote Rätsel' };
const MACHBAR = ['kaese', 'pilz', 'nougat'];   // diese Füllungen stellen Maschinen her, Obst kommt aus dem Garten
const REZEPTZAHL = Object.keys(FUELLUNG).length * Object.keys(SOSSE).length;
const WERTE3 = {
  portion: 10, kochen: .8, waehlen: .55, bekanntBonus: 150, geheimMal: 5, falschMal: .6,
  zutatTakt: .9, zutatMax: 150, kochbotTakt: 2.5, gartenbotTakt: 1, marktbotTakt: 6, marktbotMenge: 20, marktbotLohn: 60, tischRest: 60,
  drohneTakt: 4, drohneMenge: 20, spende: 25, vulkanPlatz: 70
};
// Bestellungen für das Luftschiff, jede braucht bestimmte Gerichte
const BESTELLUNGEN = [
  { ziel: 'Berghütte', braucht: { 'kaese+rahm': 50 }, taler: 3000 },
  { ziel: 'Eisdiele im Winter', braucht: { 'erdbeere+vanille': 100 }, taler: 7000 },
  { ziel: 'Pizzeria', braucht: { 'pilz+tomate': 150 }, taler: 16000 },
  { ziel: 'U-Boot', braucht: { 'zwetschge+himbeer': 150, 'kaese+tomate': 150 }, taler: 30000 },
  { ziel: 'Ritterburg', braucht: { 'pilz+braten': 200, 'nougat+himbeer': 100 }, taler: 50000 },
  { ziel: 'Mondstation', braucht: { 'marille+schoko': 120, 'kaese+braten': 120, 'nougat+schoko': 120 }, taler: 0 }
];
const STATION = { fuellung: 3010, sosse: 3225, kochen: 3450, schiff: 3700 };
Object.assign(KAUF, {
  kaese:     { kapitel: 3, bild: 'kaese', gruppe: 0, preis: 2000, name: 'Käserei', text: 'macht Käse, herzhaft', braucht: 'fabrik' },
  pilz:      { kapitel: 3, bild: 'pilz', gruppe: 0, preis: 12000, name: 'Pilzkeller', text: 'züchtet Pilze, herzhaft', braucht: 'fabrik' },
  nougat:    { kapitel: 3, bild: 'nougat', gruppe: 0, preis: 28000, name: 'Nougatbrunnen', text: 'sprudelt, süß', braucht: 'fabrik' },
  vanille:   { kapitel: 3, bild: 'sosse-vanille', gruppe: 1, preis: 1500, name: 'Vanillesoße', text: 'Wert mal 1,5', braucht: 'fabrik' },
  himbeer:   { kapitel: 3, bild: 'sosse-himbeer', gruppe: 1, preis: 9000, name: 'Himbeersoße', text: 'Wert mal 2', braucht: 'fabrik' },
  schoko:    { kapitel: 3, bild: 'sosse-schoko', gruppe: 1, preis: 26000, name: 'Schokosoße', text: 'Wert mal 3', braucht: 'fabrik' },
  rahm:      { kapitel: 3, bild: 'sosse-rahm', gruppe: 2, preis: 1500, name: 'Rahmsoße', text: 'Wert mal 1,5', braucht: 'fabrik' },
  tomate:    { kapitel: 3, bild: 'sosse-tomate', gruppe: 2, preis: 9000, name: 'Tomatensoße', text: 'Wert mal 2', braucht: 'fabrik' },
  braten:    { kapitel: 3, bild: 'sosse-braten', gruppe: 2, preis: 24000, name: 'Bratensoße', text: 'Wert mal 3', braucht: 'fabrik' },
  fabrik:    { kapitel: 3, bild: 'fabrikbild', gruppe: 3, preis: 1000, name: 'Knödelfabrik', text: 'kocht Gerichte mit Soße' },
  band:      { kapitel: 3, bild: 'zahnrad', gruppe: 3, preis: 12000, name: 'Turboband', text: '20 Gerichte auf einmal', braucht: 'fabrik' },
  kochbot:   { kapitel: 3, bild: 'roboter', gruppe: 3, preis: 20000, name: 'Kochroboter', text: 'kocht von selbst weiter', braucht: 'fabrik' },
  gartenbot: { kapitel: 4, bild: 'roboter', gruppe: 0, preis: 6000, name: 'Gartenroboter', text: 'pflanzt und erntet allein', braucht: 'garten' },
  marktbot:  { kapitel: 4, bild: 'roboter', gruppe: 1, preis: 9000, name: 'Marktroboter', text: 'bedient Kunden ohne dich', braucht: 'markt' },
  drohne:    { kapitel: 4, bild: 'drohne', gruppe: 1, preis: 24000, name: 'Lieferdrohnen', text: 'verkaufen Gerichte, Bestelltes bleibt da', braucht: 'fabrik' },
  vulkan:    { kapitel: 4, bild: 'vulkan', gruppe: 2, preis: 30000, name: 'Vulkanofen', text: '100 Knödel, alles doppelt so schnell', braucht: 'grossofen' },
  sofa:      { kapitel: 4, bild: 'sofa', gruppe: 2, preis: 15000, name: 'Streamer-Sofa', text: 'Fliegen spenden, statt zu klauen' },
  rohrpost:  { kapitel: 4, bild: 'rohrpost', gruppe: 3, preis: 3000, name: 'Rohrpost', text: 'wusch, sofort am anderen Ort' }
});
KAUF.statue = { kapitel: 4, legende: true, bild: 'statue', gruppe: 0, preis: 150000, name: 'Goldknödel', text: 'glänzt für immer im Schlosshof' };
const kapitel3 = Object.keys(KAUF).filter(k => KAUF[k].kapitel === 3), kapitel4 = Object.keys(KAUF).filter(k => KAUF[k].kapitel === 4);
// Ladenseiten: Waren, Überschriften, Name auf dem Knopf
const SEITEN = [
  [[...kapitel1, 'karren'], GRUPPEN, 'Küche und Waffen'], [kapitel2, GRUPPEN2, 'Garten, Markt und mehr'],
  [kapitel3, ['Füllungen', 'Süß', 'Herzhaft', 'Fabrik'], 'Fabrik und Soßen'], [kapitel4, ['Garten', 'Markt', 'Küche', 'Wege'], 'Automaten']
];
const gerichtName = key => { const [f, s] = key.split('+'); return GEHEIM[key] ?? `${FUELLUNG[f].name}knödel mit ${SOSSE[s].name}`; };
const gerichtWert = key => { const [f, s] = key.split('+'), F = FUELLUNG[f], S = SOSSE[s]; return Math.round(F.wert * S.mal * (GEHEIM[key] ? WERTE3.geheimMal / S.mal : F.art === S.art ? 1 : WERTE3.falschMal)); };
const kurzZahl = n => n < 10000 ? String(n) : n < 1e5 ? `${Math.floor(n / 100) / 10}`.replace('.', ',') + 'k' : n < 1e6 ? `${Math.floor(n / 1000)}`.replace('.', ',') + 'k' : `${Math.floor(n / 1e4) / 100}`.replace('.', ',') + ' Mio';

function maleImperium(s) {
  const T = (n, b, h, f) => teil(s, n, b, h, f), F = FARBE;
  const punkt = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  T('kaese', 28, 26, c => { pappe(c, [[1, 14], [20, 2], [27, 12], [27, 24], [1, 24]], F.gold, { rand: 1.6, schatten: .5 }); for (const [x, y, r] of [[9, 18, 2.6], [18, 12, 2.2], [21, 20, 2.4]]) punkt(c, x, y, r, '#b97f1c'); });
  T('pilz', 28, 28, c => { pappe(c, eck(10, 13, 8, 14, .5), F.hell, { rand: 1.4 }); pappe(c, [[1, 16], [5, 6], [14, 1], [23, 6], [27, 16]], '#9a5b32', { rand: 1.6, schatten: .5 }); for (const [x, y] of [[9, 9], [17, 7], [20, 12]]) punkt(c, x, y, 1.8, '#f7e8cf'); });
  T('nougat', 28, 26, c => { for (const [x, y] of [[1, 13], [14, 13], [8, 2]]) pappe(c, eck(x, y, 13, 11), '#6b3f24', { rand: 1.4, schatten: .4 }); linie(c, [[11, 5], [18, 5]], '#b98256', 2); });
  for (const [k, u] of Object.entries(SOSSE)) {
    T('sosse-' + k, 40, 52, c => { pappe(c, eck(13, 0, 12, 12, .5), F.grau, { rand: 1.4 }); pappe(c, [[11, 10], [27, 10], [35, 24], [35, 50], [3, 50], [3, 24]], u.farbe, { rand: 2.2, schatten: .5 }); pappe(c, eck(8, 28, 22, 13), F.hell, { rand: 1, schatten: .2 }); });
    T('gericht-' + k, 48, 38, c => { pappe(c, oval(24, 29, 23, 8, 14), F.hell, { rand: 1.8, schatten: .5 }); for (const x of [15, 33]) pappe(c, oval(x, 20, 9, 9, 11), F.knoedel, { rand: 1.3, schatten: .3 }); pappe(c, [[5, 18], [10, 9], [24, 6], [38, 9], [43, 18], [38, 24], [33, 19], [27, 26], [21, 19], [14, 25]], u.farbe, { rand: 1.2, schatten: .3 }); });
  }
  T('fabrikbild', 90, 80, c => { pappe(c, eck(66, 4, 13, 50), F.ziegel, { rand: 2 }); pappe(c, [[4, 78], [4, 40], [24, 24], [24, 40], [46, 24], [46, 40], [68, 24], [86, 40], [86, 78]], F.grau, { rand: 2.5 }); pappe(c, oval(44, 58, 13), F.knoedel, { rand: 1.6 }); });
  T('halle', 980, 250, c => {
    for (const x of [120, 830]) pappe(c, [[x, 20], [x + 46, 20], [x + 54, 130], [x - 8, 130]], F.ziegel, { rand: 3 });
    const p = [[4, 250], [4, 110]]; for (let x = 4; x < 970; x += 162) p.push([x + 100, 58], [x + 162, 110]); p.push([976, 250]);
    pappe(c, p, F.grau, { rand: 3.5 });
    for (let x = 40; x < 940; x += 162) { pappe(c, eck(x + 6, 132, 88, 48), F.dia, { rand: 2.5, schatten: .4 }); linie(c, [[x + 50, 132], [x + 50, 180]], F.hell, 3); }
    linie(c, [[10, 196], [970, 196]], F.gold, 7);
  });
  T('automat', 120, 150, c => { pappe(c, [[18, 0], [102, 0], [84, 34], [36, 34]], F.feuer, { rand: 3 }); pappe(c, eck(8, 32, 104, 116), F.shirt, { rand: 3.5 }); pappe(c, eck(28, 48, 64, 56), F.hell, { rand: 2.5, schatten: .5 }); for (const x of [18, 102]) for (const y of [42, 138]) klammer(c, x, y, 3); });
  T('topf', 140, 130, c => { pappe(c, [[36, 122], [50, 100], [64, 118], [76, 98], [90, 118], [104, 106], [108, 128], [32, 128]], F.gold, { rand: 1.5 }); pappe(c, eck(2, 44, 136, 12), F.tinte, { rand: 2 }); pappe(c, [[14, 36], [126, 36], [118, 104], [22, 104]], F.grau, { rand: 3.5 }); pappe(c, eck(38, 52, 64, 44), F.hell, { rand: 2.5, schatten: .5 }); });
  T('band', 230, 74, c => { for (const x of [16, 198]) pappe(c, eck(x, 26, 16, 48), F.tinte, { rand: 2 }); pappe(c, eck(2, 6, 226, 24), F.tinte, { rand: 3, striche: .15 }); for (let x = 20; x < 222; x += 38) { pappe(c, oval(x, 18, 8, 8, 10), F.grau, { rand: 1.4 }); klammer(c, x, 18, 2); } });
  T('haube', 120, 84, c => { pappe(c, eck(10, 26, 100, 58), F.gold, { rand: 3 }); pappe(c, eck(44, 0, 32, 28), F.ziegel, { rand: 2.5 }); pappe(c, eck(24, 46, 72, 38), F.tinte, { rand: 2, schatten: .4 }); });
  T('luftschiff', 230, 150, c => {
    pappe(c, [[196, 40], [228, 14], [222, 60], [228, 100], [196, 76]], F.feuer, { rand: 3 });
    pappe(c, oval(106, 58, 104, 50, 22), F.knoedel, { rand: 4 }); linie(c, [[40, 34], [96, 18]], '#c98d5b', 6);
    for (const x of [78, 128]) linie(c, [[x, 104], [x, 120]], F.tinte, 3);
    pappe(c, eck(58, 116, 92, 30), F.holz, { rand: 3 }); for (const x of [76, 104, 132]) pappe(c, oval(x, 130, 7), F.dia, { rand: 1.2, schatten: .3 });
    pappe(c, eck(66, 46, 82, 30), F.hell, { rand: 2, schatten: .4 }); wort(c, 'Eilknödel', 107, 62, 15);
  });
  T('roboter', 64, 98, c => { linie(c, [[32, 12], [32, 2]], F.tinte, 3); punkt(c, 32, 3, 3.5, F.feuer); pappe(c, eck(12, 10, 40, 30), F.grau, { rand: 2.5 }); for (const x of [23, 41]) { punkt(c, x, 24, 6, '#fff'); punkt(c, x + 1, 25, 2.6, '#2b2a33'); } linie(c, [[24, 34], [40, 34]], F.tinte, 2.5); pappe(c, eck(8, 42, 48, 36), F.gold, { rand: 2.5 }); pappe(c, oval(32, 60, 10), F.knoedel, { rand: 1.4 }); for (const x of [17, 47]) { pappe(c, oval(x, 88, 9), F.tinte, { rand: 1.8 }); klammer(c, x, 88, 2.5); } });
  T('drohne', 76, 58, c => { for (const x of [14, 62]) { linie(c, [[x, 18], [x, 8]], F.tinte, 3); pappe(c, eck(x - 13, 4, 26, 5), F.grau, { rand: 1 }); } pappe(c, [[10, 18], [66, 18], [56, 32], [20, 32]], F.shirt, { rand: 2.5 }); pappe(c, eck(26, 34, 24, 20), F.holz, { rand: 2 }); linie(c, [[38, 34], [38, 54]], F.gold, 3); });
  T('vulkan', 80, 70, c => { pappe(c, [[2, 68], [28, 22], [52, 22], [78, 68]], '#6f5a50', { rand: 3 }); pappe(c, [[26, 24], [30, 6], [38, 16], [44, 0], [54, 24], [48, 40], [40, 28], [34, 44]], F.feuer, { rand: 2 }); });
  T('sofa', 96, 70, c => { pappe(c, eck(28, 0, 42, 28), F.tinte, { rand: 2.5 }); punkt(c, 49, 14, 6, F.feuer); pappe(c, eck(12, 28, 72, 28), '#4fae8f', { rand: 2.5 }); for (const x of [2, 78]) pappe(c, eck(x, 36, 17, 26), '#4fae8f', { rand: 2 }); pappe(c, eck(16, 46, 64, 16), '#77c9ae', { rand: 1.6, schatten: .4 }); });
  T('rohrpost', 60, 96, c => { pappe(c, eck(8, 14, 44, 76), F.dia, { rand: 3 }); pappe(c, eck(2, 0, 56, 16), F.gold, { rand: 2.5 }); pappe(c, eck(2, 82, 56, 13), F.gold, { rand: 2.5 }); pappe(c, [[30, 28], [44, 46], [35, 46], [35, 68], [25, 68], [25, 46], [16, 46]], F.hell, { rand: 1.5, schatten: .4 }); });
  T('h-stern', 70, 56, c => { pappe(c, [[8, 55], [2, 26], [19, 38], [35, 18], [51, 38], [68, 26], [62, 55]], '#6a5acd', { rand: 2.5 }); pappe(c, zacken(35, 13, 6, 13, 5), F.gold, { rand: 1.5 }); for (const x of [19, 35, 51]) punkt(c, x, 47, 2.6, '#ffe9a8'); });
  T('h-topf', 72, 44, c => { pappe(c, eck(0, 12, 72, 7), F.tinte, { rand: 1.5 }); pappe(c, [[10, 2], [62, 2], [58, 43], [14, 43]], F.grau, { rand: 2.5 }); });
  T('h-sosse', 58, 50, c => { pappe(c, [[4, 48], [2, 32], [12, 14], [29, 4], [46, 14], [56, 32], [54, 48], [46, 36], [38, 47], [30, 34], [22, 47], [13, 36]], SOSSE.schoko.farbe, { rand: 2 }); punkt(c, 29, 6, 5, F.feuer); });
}

Object.assign(Spiel.prototype, {
  seiten() { return this.s.kaiser ? 4 : 2; },
  hatFuellung(f) { return FUELLUNG[f].braucht ? this.hat(f) : this.arten().includes(f); },
  zutat(f) { return MACHBAR.includes(f) ? this.s.zutaten[f] : this.s.obst[f]; },
  gerichtzahl() { return Object.values(this.s.gerichte).reduce((a, n) => a + n, 0); },
  bestellt() { const b = this.auftrag().braucht, r = {}; for (const k in b) { const n = b[k] - (this.s.geladen[k] ?? 0); if (n > 0) r[k] = n; } return r; },
  frei(k) { return Math.max(0, this.s.gerichte[k] - (this.bestellt()[k] ?? 0) - (this.eil?.key === k ? this.eil.menge : 0)); },   // Bestelltes wird nie verkauft
  richteImperium() {
    const s = this.s;
    if (s.fest >= FESTE.length) s.kaiser = true;
    s.zutaten = { kaese: 0, pilz: 0, nougat: 0, ...s.zutaten };
    s.gerichte ??= {}; s.geladen ??= {}; s.rezepte ??= {}; s.bestellung ??= 0;
    if (!FUELLUNG[s.wahlF]) s.wahlF = 'erdbeere'; if (!SOSSE[s.wahlS]) s.wahlS = null;
    Object.assign(this, { zutatZeit: 0, kochbotZeit: 0, gartenbotZeit: 0, marktbotZeit: 0, drohneZeit: 0, bandZeit: 0, leisteOrt: '' });
  },

  baueFabrik() {
    const b = MASS.boden, t = this.fabrikTeile = [], add = o => { t.push(o); return o; };
    this.bauplatz = this.add.container(3360, b - 218, [bild(this, schild(this, 440, 46, 'hell'), 0, 0), schrift(this, 0, 0, 'Bauplatz für deine Knödelfabrik, kauf sie im Laden', 20)]);
    add(bild(this, 'halle', 3360, b + 8, 490, 250));
    add(bild(this, 'automat', STATION.fuellung, b + 14, 60, 148)).setDepth(11); add(bild(this, 'topf', STATION.sosse, b + 16, 70, 128)).setDepth(11);
    add(bild(this, 'band', STATION.kochen, b + 20, 115, 74)).setDepth(11); add(bild(this, 'haube', STATION.kochen, b - 44, 60, 84)).setDepth(13);
    this.schiff = add(bild(this, 'luftschiff', STATION.schiff, b - 30, 107, 146)).setDepth(11);
    this.zeigF = add(bild(this, 'erdbeere', STATION.fuellung, b - 58)).gr(1.5).setDepth(12); this.zeigS = add(bild(this, 'sosse-rahm', STATION.sosse, b - 40)).gr(.78).setDepth(12);
    this.bandTeile = [0, 1, 2, 3].map(() => add(bild(this, 'knoedel', STATION.kochen, b - 58)).setDepth(12));
    const tafel = (x, br, h, g) => add(this.add.container(x, b - 222, [bild(this, schild(this, br, h, 'hell'), 0, 0), schrift(this, 0, 0, '', g)]).setDepth(14)).list[1];
    this.gerichtTafel = tafel(3225, 440, 60, 18); this.auftragTafel = tafel(3662, 340, 60, 16);
    this.kochbot = bild(this, 'roboter', 3345, b + 26, 32, 96).setDepth(14); this.gartenbot = bild(this, 'roboter', 1200, b + 40, 32, 96).setDepth(21); this.marktbot = bild(this, 'roboter', -850, b + 28, 32, 96).setDepth(19);
    this.drohnen = [0, 1].map(() => bild(this, 'drohne', 3500, b - 270).setDepth(15)); this.sofa = bild(this, 'sofa', 445, b + 8, 48, 68).setDepth(4);
    this.weiser.push(...[[2850, 'fabrik', 1], [2915, 'schloss', -1]].map(([x, ziel, r]) => Object.assign(this.add.container(x, b - 6, [bild(this, 'wegweiser', 0, 0, 62, 104).gr(r * .8, .8), gross(this, -r * 4, -64, ORTE[ziel].name, 14)]).setDepth(12), { ziel })));
  },
  zeigeFabrik() {
    const da = this.hat('fabrik'); this.fabrikTeile.forEach(o => (o.parentContainer ?? o).setVisible(da)); this.bauplatz.setVisible(!da);
    this.kochbot.setVisible(this.hat('kochbot')); this.gartenbot.setVisible(this.hat('gartenbot')); this.marktbot.setVisible(this.hat('marktbot')); this.sofa.setVisible(this.hat('sofa'));
    this.drohnen.forEach(o => o.setVisible(this.hat('drohne')));
    this.weiser.forEach(w => { if (w.x > 2800) w.setVisible(!!this.s.kaiser); });
    if (this.s.kaiser) this.nascher.setX(552 + 89 + 36);
    this.ortKnoepfe.forEach((k, i) => { k.setVisible(k.ort !== 'fabrik' || !!this.s.kaiser); if (this.s.kaiser) k.setX(552 + i * 89).setScale(.92); });
  },

  fabrikMoeglich(x) {
    const s = this.s;
    if (!this.hat('fabrik')) return null;
    if (Math.abs(x - STATION.fuellung) < 90) return ['andere Füllung', () => this.waehleWeiter('wahlF', Object.keys(FUELLUNG).filter(f => this.hatFuellung(f))), WERTE3.waehlen];
    if (Math.abs(x - STATION.sosse) < 90) { const da = Object.keys(SOSSE).filter(k => this.hat(k)); return da.length ? ['andere Soße', () => this.waehleWeiter('wahlS', da), WERTE3.waehlen] : ['kauf erst eine Soße']; }
    if (Math.abs(x - STATION.kochen) < 110) { const f = this.kochHindernis(); return f ? [f] : ['kochen', () => this.koche(), WERTE3.kochen]; }
    if (Math.abs(x - STATION.schiff) < 110) {
      if (this.schiffWeg) return ['fliegt gerade'];
      if (this.eilBereit()) return ['Eilbestellung abgeben', () => this.gibEil(), WERTE.griff];
      const fehlt = Object.keys(this.bestellt());
      if (!fehlt.length) return this.proviantOffen().length ? ['erst den Proviant holen'] : ['Abflug!', () => { this.liefere(); this.speichern(); }, WERTE.griff];
      return fehlt.some(k => s.gerichte[k] > 0) ? ['einladen', () => this.ladeEin(), WERTE.griff] : ['Bestelltes erst kochen'];
    }
    return null;
  },
  waehleWeiter(feld, liste) {
    this.s[feld] = liste[(liste.indexOf(this.s[feld]) + 1) % liste.length]; this.griff(); ton({ von: 500, bis: 620, dauer: .08, laut: .1 });
  },
  kochHindernis() {
    const s = this.s;
    if (!s.wahlS || !this.hat(s.wahlS)) return 'erst eine Soße wählen';
    if (!this.hatFuellung(s.wahlF)) return 'erst eine Füllung wählen';
    if (!s.tisch) return 'keine Knödel auf dem Tisch';
    if (!this.zutat(s.wahlF)) return `${FUELLUNG[s.wahlF].name} ist leer`;
    return null;
  },
  koche(allein) {
    const s = this.s, key = `${s.wahlF}+${s.wahlS}`, n = Math.min(s.tisch, this.zutat(s.wahlF), WERTE3.portion * (this.hat('band') ? 2 : 1));
    s.tisch -= n; (MACHBAR.includes(s.wahlF) ? s.zutaten : s.obst)[s.wahlF] -= n; s.gerichte[key] = (s.gerichte[key] ?? 0) + n;
    this.bandZeit = 1;
    if (!allein) { this.schwung = 1; this.art = 'kneten'; this.packeProviant('fabrik'); }
    if (this.ort() === 'fabrik') { ton({ form: 'rauschen', dauer: .3, laut: .05 }); ton({ von: 160, bis: 420, dauer: .25, laut: .07 }); this.plus(STATION.kochen, MASS.boden - 130, `+${n}`); this.puste(STATION.kochen, MASS.boden - 130, .4, 1, 70); }
    if (!s.rezepte[key]) this.entdecke(key);
  },
  entdecke(key) {
    const s = this.s, [f, o] = key.split('+'), geheim = GEHEIM[key], bonus = WERTE3.bekanntBonus * (geheim ? 20 : 1);
    s.rezepte[key] = 1; s.taler += bonus;
    this.melde(geheim ? `Geheimrezept: ${geheim}!` : `Neues Rezept: ${Object.keys(s.rezepte).length} von ${REZEPTZAHL}`,
      geheim ? `Verrückt lecker, +${bonus} Taler` : `${FUELLUNG[f].art === SOSSE[o].art ? 'Mmh, passt super' : 'Äh, mutig'}, +${bonus} Taler`, 'gericht-' + o);
    if (Object.keys(GEHEIM).every(k => s.rezepte[k])) Orden.gib(this, 'geheim');
    if (Object.keys(s.rezepte).length >= REZEPTZAHL) Orden.gib(this, 'rezepte');
  },
  ladeEin() {
    const s = this.s;
    for (const [k, n] of Object.entries(this.bestellt())) { const g = Math.min(n, s.gerichte[k] ?? 0); if (g) { s.gerichte[k] -= g; s.geladen[k] = (s.geladen[k] ?? 0) + g; } }
    this.griff(); [330, 440].forEach((f, i) => this.time.delayedCall(i * 80, () => ton({ von: f, dauer: .15 })));
    if (!Object.keys(this.bestellt()).length && !this.proviantOffen().length) this.liefere();
    this.speichern();
  },
  liefere() {
    const s = this.s, a = this.auftrag(); s.bestellung++; const legende = !s.legende && s.bestellung >= BESTELLUNGEN.length; s.geladen = {}; s.taler += a.taler;
    const y = this.schiff.y; this.schiffWeg = true; ton({ von: 80, bis: 320, dauer: 1.2, laut: .1 });
    this.tweens.add({ targets: this.schiff, y: y - 520, x: '-=160', angle: -8, duration: 1900, ease: 'Quad.easeIn', onComplete: () => {
      if (legende) return;
      this.tweens.add({ targets: this.schiff, y, x: STATION.schiff, angle: 0, delay: 900, duration: 1500, ease: 'Quad.easeOut', onComplete: () => { this.schiffWeg = false; } });
    } });
    if (!legende && s.bestellung === MOND) this.melde('Letzte Bestellung: der Mond!', 'Pack an allen fünf Orten selbst mit an', 'luftschiff');
    if (!legende) { this.muenzen(10, STATION.schiff, MASS.boden - 60); return this.melde(`${a.ziel} ist satt!`, `Bezahlt mit ${a.taler} Talern`, 'gericht-' + Object.keys(a.braucht)[0].split('+')[1]); }
    s.legende = true; this.speichern(); this.fertig = true;
    this.time.delayedCall(2100, () => vorhang(this, true, () => this.scene.start('Ende', { zeit: s.zeit, geklaut: s.geklaut, legende: true, kaiser: true })));
  },
  verkaufeGerichte(hoechstens = Infinity) {   // liefert den Erlös, Bestelltes bleibt liegen
    let geld = 0;
    for (const k in this.s.gerichte) { const n = Math.min(this.frei(k), hoechstens); if (n > 0) { this.s.gerichte[k] -= n; hoechstens -= n; geld += n * gerichtWert(k); } }
    return geld;
  },
  freieGerichte() { return Object.keys(this.s.gerichte).some(k => this.frei(k) > 0); },

  imperiumSchritt(dt) {
    const s = this.s, takt = (feld, dauer) => (this[feld] += dt) >= dauer && ((this[feld] = 0), true);
    if (!s.kaiser) return;
    if (takt('zutatZeit', WERTE3.zutatTakt)) for (const z of MACHBAR) if (this.hat(z)) s.zutaten[z] = Math.min(WERTE3.zutatMax, s.zutaten[z] + 1);
    if (this.hat('kochbot') && takt('kochbotZeit', WERTE3.kochbotTakt) && s.tisch > WERTE3.portion && !this.kochHindernis()) this.koche(true);
    if (this.hat('gartenbot') && takt('gartenbotZeit', WERTE3.gartenbotTakt)) {
      const i = s.beete.findIndex((b, i) => i < this.beetzahl() && (!b || b.rest <= 0)), b = s.beete[i];
      if (i >= 0) {
        this.gartenbotZiel = BEETE[i];
        if (b) { s.obst[b.art] += OBST[b.art].menge; s.beete[i] = null; Orden.zaehle(this, 'gaertner', OBST[b.art].menge); }
        else { const art = this.arten().reduce((a, q) => s.obst[q] < s.obst[a] ? q : a); s.beete[i] = { art, rest: OBST[art].zeit }; }   // pflanzt, wovon am wenigsten da ist
      }
    }
    if (this.hat('marktbot') && takt('marktbotZeit', WERTE3.marktbotTakt) && s.tisch >= WERTE3.marktbotMenge + WERTE3.tischRest) { s.tisch -= WERTE3.marktbotMenge; s.taler += WERTE3.marktbotLohn; if (this.ort() === 'markt') this.plus(-850, MASS.boden - 100, `+${WERTE3.marktbotLohn}`); }
    if (this.hat('drohne') && takt('drohneZeit', WERTE3.drohneTakt)) { const g = this.verkaufeGerichte(WERTE3.drohneMenge); if (g) { s.taler += g; if (this.ort() === 'fabrik') { this.plus(3500, MASS.boden - 285, `+${g} Taler`); this.muenzen(4, 3500, MASS.boden - 260); } } }
  },
  zeichneFabrik(t) {
    const s = this.s, b = MASS.boden, hier = this.ort();
    if (hier !== this.leisteOrt) { this.leisteOrt = hier; this.legeVorrat(); }
    if (this.hat('gartenbot')) { const d = (this.gartenbotZiel ?? BEETE[0]) + 34 - this.gartenbot.x; this.gartenbot.x += d * .06; this.gartenbot.setAngle(Math.sin(t * 9) * Math.min(4, Math.abs(d) * .1)); }
    this.marktbot.setAngle(Math.sin(t * 3) * 3); this.kochbot.setAngle(this.bandZeit > 0 ? Math.sin(t * 22) * 5 : Math.sin(t * 2) * 1.5);
    this.drohnen.forEach((o, i) => o.setPosition(3300 + i * 260 + Math.sin(t * .7 + i * 2) * 150, b - 285 + Math.sin(t * 2.4 + i) * 9).setAngle(Math.cos(t * .7 + i * 2) * 6));
    if (hier !== 'fabrik' || !this.hat('fabrik')) return;
    this.bandZeit = Math.max(0, this.bandZeit - .012);
    this.zeigF.setTexture(s.wahlF); this.zeigS.setVisible(!!s.wahlS); if (s.wahlS) this.zeigS.setTexture('sosse-' + s.wahlS);
    this.bandTeile.forEach((o, i) => { const u = (1 - this.bandZeit) * 1.6 - i * .15, fertig = u > .5; o.setVisible(this.bandZeit > 0 && u > 0 && u < 1).setTexture(fertig && s.wahlS ? 'gericht-' + s.wahlS : 'knoedel'); o.setPosition(STATION.kochen - 105 + 210 * u, b - (fertig ? 62 : 58)).setOrigin(.5); });
    if (!this.schiffWeg) this.schiff.y = b - 30 + Math.sin(t * 1.5) * 5;
    const key = s.wahlS && `${s.wahlF}+${s.wahlS}`, bekannt = key && s.rezepte[key];
    this.gerichtTafel.setText(key ? `${bekannt ? gerichtName(key) : `${FUELLUNG[s.wahlF].name} und ${SOSSE[s.wahlS].name}`}\n${bekannt ? `je ${gerichtWert(key)} Taler, ${s.gerichte[key] ?? 0} auf Lager` : 'noch nie gekocht!'} · Rezepte ${Object.keys(s.rezepte).length}/${REZEPTZAHL}` : 'Wähle Füllung und Soße, dann kochen');
    const a = this.auftrag();
    const posten = Object.entries(this.bestellt()).map(([k, n]) => { const [f, o] = k.split('+'); return `${n} ${FUELLUNG[f].name}+${SOSSE[o].name.replace('soße', '')}`; });
    this.auftragTafel.setText(a ? `Bestellung ${s.bestellung + 1}${s.legende ? '' : ` von ${BESTELLUNGEN.length}`}: ${a.ziel}\n${posten.length ? posten.slice(0, 2).join(', ') : this.proviantOffen().length ? 'Gerichte an Bord, es fehlt der Proviant' : 'Alles an Bord, bereit zum Abflug'}${posten[2] ? `,\n${posten[2]}` : ''}` : 'Alle Bestellungen geliefert.\nDie ganze Welt isst Knödel!').setFontSize((posten.length > 1 ? 14 : 16) * STIL.groesser).setLineSpacing(posten.length > 2 ? -4 : 0);
  },
  legeVorrat() {   // zuerst immer die ungefüllten Knödel; in der Fabrik dann die Zutaten, sonst Samen, Obst und gefüllte Knödel
    const fabrik = this.ort() === 'fabrik' && this.hat('fabrik'), zeigt = [];
    for (const v of this.vorrat) {
      const an = v.pur || (v.zutat ? fabrik && this.hat(v.zutat) : v.art ? this.hat('garten') && this.arten().includes(v.art) && (!fabrik || v.obst) : this.hat('garten') && !fabrik && !this.hat('gartenbot'));
      v.setVisible(!!an); if (an) zeigt.push(v);
    }
    if (this.klein) { const reihe = Math.max(4, Math.ceil(zeigt.length / 2)); return zeigt.forEach((v, i) => v.setScale(1.3).setPosition(48 + i % reihe * 84, 86 + Math.floor(i / reihe) * 46)); }
    zeigt.forEach((v, i) => v.setX(40 + i * Math.min(68, 434 / (zeigt.length - 1 || 1))));
  }
});
