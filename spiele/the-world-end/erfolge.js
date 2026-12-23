// Erfolge: jeder ist ein Linol-Stempel an der Stempelwand. Manche schenken einen Hut, viele zusammen ein Spaß-Extra.
// Neuer Erfolg: Zeile in ERFOLGE, Auslöser in spiel.js mit this.erfolg('id').
const ERFOLGE = [
  { id: 'erster', name: 'Erster Strich', text: 'Besiege einen Zombie.', bild: 'zahl1' },
  { id: 'z25', name: 'Viertelwand', text: 'Besiege 25 Zombies in einem Versuch.', bild: 'zahl25', hut: 'muetze' },
  { id: 'z50', name: 'Halbe Miete', text: 'Besiege 50 Zombies in einem Versuch.', bild: 'zahl50', hut: 'zylinder' },
  { id: 'z100', name: 'The world End', text: 'Besiege alle 100 Zombies. Öffnet Endlosmodus und U-Bahn.', bild: 'zahl100', hut: 'krone' },
  { id: 'heil', name: 'Ohne Kratzer', text: 'Besiege 40 Zombies, ohne ein einziges Mal getroffen zu werden.', bild: 'helm', hut: 'helm' },
  { id: 'serie', name: 'Akkordarbeit', text: 'Besiege 6 Zombies in Serie, mit höchstens 1,5 Sekunden Pause dazwischen.', bild: 'blitz' },
  { id: 'pistole', name: 'Altmodisch', text: 'Besiege 30 Zombies in einem Versuch nur mit der Pistole.', bild: 'pistole' },
  { id: 'doppelt', name: 'Zwei auf einen Streich', text: 'Besiege mit einem Schuss aus dem Langrohr zwei Zombies.', bild: 'langrohr' },
  { id: 'luft', name: 'Luftnummer', text: 'Besiege 10 Zombies in einem Versuch, während du in der Luft bist.', bild: 'springt' },
  { id: 'schnell', name: 'Schnelldruck', text: 'Besiege alle 100 Zombies in weniger als 2 Minuten 45.', bild: 'uhr' },
  { id: 'schuh', name: 'Retoure', text: 'Schieße in einem Versuch 10 fliegende Schuhe ab.', bild: 'schuh', hut: 'turnschuh' },
  { id: 'boss', name: 'Drei Meter Matsch', text: 'Besiege den Dreimeterzombie.', bild: 'kopf_boss', hut: 'huetchen' },
  { id: 'ubahn', name: 'Endstation', text: 'Schaffe die Mission in der U-Bahn.', bild: 'signalRot' },
  { id: 'endlos', name: 'Überstunden', text: 'Besiege 150 Zombies in einem Endlos-Lauf.', bild: 'zahl150' },
  { id: 'kraehe', name: 'Vogelscheuche', text: 'Verscheuche insgesamt 15 Krähen. Eine hat keine Angst mehr vor dir.', tipp: 'Auf den Laternen sitzt jemand.', bild: 'kraehe0', hut: 'kraehe', geheim: true },
  { id: 'kino', name: 'Kinoabend', text: 'Warte 8 Sekunden vor dem geschlossenen Kino, ohne zu schießen.', tipp: 'Der Film fängt gleich an. Bestimmt.', bild: 'brille', hut: 'brille', geheim: true },
  { id: 'polonaise', name: 'Polonaise', text: 'Lass 6 Zombies dicht hintereinander herlaufen, alle auf derselben Seite.', tipp: 'Alle in einer Reihe, bitte.', bild: 'party', hut: 'party', geheim: true },
  { id: 'null', name: 'Das war wohl nichts', text: 'Stirb, ohne einen einzigen Zombie besiegt zu haben.', tipp: 'Dafür muss man sich richtig dumm anstellen.', bild: 'tuete', hut: 'tuete', geheim: true },
  { id: 'nase', name: 'Kitzelig', text: 'Kitzle den Menschen auf dem Titelbild 10-mal.', tipp: 'Schon das Titelbild ist nicht ohne.', bild: 'nase', hut: 'nase', geheim: true },
  { id: 'frieden', name: 'Friedensnobelpreis', text: 'Überlebe 30 Sekunden am Stück, ohne zu schießen.', tipp: 'Vielleicht wollen sie nur reden.', bild: 'blume', geheim: true },
  { id: 'knapp', name: 'Aaaargh!', text: 'Stirb, wenn höchstens 10 Zombies fehlen.', tipp: 'Den wünscht man keinem.', bild: 'zahl99', geheim: true },
  { id: 'loecher', name: 'Löcher in die Luft', text: 'Schieße 40-mal hintereinander daneben.', tipp: 'Die Luft hat angefangen.', bild: 'loch', geheim: true },
  { id: 'bahn', name: 'Zug um Zug', text: 'Lass einen Zug 3 Zombies auf einmal mitnehmen.', tipp: 'Zurückbleiben, bitte!', bild: 'bahnbild', geheim: true },
  { id: 'ente', name: 'Badeschluss', text: 'Besiege insgesamt 20 Gullytaucher.', tipp: 'Da schwimmt noch jemand im Kanal.', bild: 'ente', hut: 'ente', geheim: true }
];
const HUETE = { muetze: 'Pudelmütze', zylinder: 'Zylinder', krone: 'Pappkrone', helm: 'Ritterhelm', kraehe: 'Krähe auf dem Kopf', brille: '3D-Brille', party: 'Partyhut', tuete: 'Papiertüte', nase: 'Clownsnase', turnschuh: 'Turnschuh', huetchen: 'Leitkegel', ente: 'Badeente' };
const EXTRAS = { konfetti: { name: 'Konfetti statt Blut', ab: 9 }, zhut: { name: 'Zombies feiern mit', ab: 18 } };

const Stand = (() => {      // bleibt nur auf diesem Gerät
  const leer = { da: {}, hut: null, konfetti: false, zhut: false, kraehen: 0, enten: 0, beste: {}, stil: 'linol' };
  try { return { ...leer, ...JSON.parse(localStorage.getItem('spiel-the-world-end-erfolge') || '{}') }; } catch { return leer; }
})();
const sichern = () => { try { localStorage.setItem('spiel-the-world-end-erfolge', JSON.stringify(Stand)); } catch { /* dann nur bis zum Schließen */ } };
const FENSTER = { flaeche: '#3F4B46', text: '#e9e4cf', knopf: '#1D2423', haupt: '#F2C230', hauptText: '#1D2423', rand: '#F2C230', schrift: 'Linolschnitt, Arial, sans-serif' };
{
  const E = 'spiel-the-world-end-erfolge', R = 'spiel-the-world-end';
  Spielstand.einrichten({ spiel: 'the-world-end', titel: 'The world End', schluessel: [E, R],
    lohnt: d => +d[R] > 0 || Object.keys(JSON.parse(d[E] ?? '{}').da ?? {}).length > 0, kurz: d => `Rekord ${+(d[R] ?? 0)} Zombies, ${Object.keys(JSON.parse(d[E] ?? '{}').da ?? {}).length} Stempel`,
    farben: FENSTER });
}
const geschafft = () => ERFOLGE.filter(e => Stand.da[e.id]).length;
const hatHut = h => ERFOLGE.some(e => e.hut === h && Stand.da[e.id]);

function erfolg(s, id) {     // einmalig; liefert true, wenn neu
  if (Stand.da[id]) return false;
  const e = ERFOLGE.find(x => x.id === id); Stand.da[id] = 1;
  if (e.hut && !Stand.hut) Stand.hut = e.hut;                 // den ersten Hut gleich aufsetzen
  const n = geschafft(), extra = Object.entries(EXTRAS).find(([, x]) => x.ab === n);
  if (extra) Stand[extra[0]] = true;
  sichern();
  (s.neueErfolge ??= []).push(e);
  (s.meldungen ??= []).push({ bild: e.bild, titel: e.name, text: e.hut ? 'Neuer Hut: ' + HUETE[e.hut] : e.text });
  if (extra) s.meldungen.push({ bild: extra[0] === 'zhut' ? 'party' : 'blume', titel: `${n} Stempel!`, text: 'Neues Extra: ' + extra[1].name });
  s.hutZeigen?.(); melden(s);
  return true;
}
function melden(s) {         // eine Meldung nach der anderen, ohne das Spiel anzuhalten
  if (s.meldetGerade || !s.meldungen?.length) return;
  s.meldetGerade = true; const m = s.meldungen.shift(), y = s.scene.key === 'Spiel' ? 158 : 46;
  const fest = o => o.setScrollFactor(0).setDepth(70), t = m.text.length > 42 ? m.text.slice(0, m.text.lastIndexOf(' ', 40)) + ' …' : m.text;
  const alle = [fest(gib(s, 480, y, 'zettel')), ...stempel(s, 296, y, m.bild, true).map(fest), fest(schreibe(s, 345, y - 14, m.titel, 23, STIL.dunkelText).setOrigin(0, .5)), fest(schreibe(s, 345, y + 14, t, 18, STIL.dunkelText).setOrigin(0, .5))];
  [0, 4, 7].forEach((n, i) => s.time.delayedCall(i * 90, () => ton({ von: 392 * 2 ** (n / 12), dauer: .16, laut: .1 })));
  ton({ von: 90, bis: 50, dauer: .12, laut: .2 });
  if (!RUHIG) s.tweens.add({ targets: alle[1], scale: { from: 2.2 / Q, to: alle[1].scale }, duration: 160, ease: 'Quad.easeIn' });
  s.time.delayedCall(2600, () => { alle.forEach(o => o.destroy()); s.meldetGerade = false; melden(s); });
}

// ---------- Bilder ----------
const LUPE = { nase: [41, 39, 13], brille: [33, 36, 22], muetze: [30, 23, 32], zylinder: [30, 21, 34], krone: [31, 23, 28], helm: [28, 30, 42], party: [30, 18, 30], tuete: [30, 36, 34], kraehe: [28, 18, 40], turnschuh: [30, 22, 34], huetchen: [30, 19, 34], ente: [30, 20, 32] };   // Mitte und Größe des Motivs im Hutbild
function zeichen(s, x, y, bild, platz) {
  const q = s.textures.get(bild).getSourceImage(), l = LUPE[bild];
  return l ? s.add.image(x, y, bild).setOrigin(l[0] / 60, l[1] / 60).setScale(platz / l[2] / 6) : s.add.image(x, y, bild).setScale(platz / Math.max(q.width * (bild === 'pistole' ? .5 : .8), q.height));
}
function stempel(s, x, y, bild, an) {
  const r = gib(s, x, y, an ? 'stempelAn' : 'stempelAus'), b = zeichen(s, x, y, bild, 42);
  if (!an) b.setTint(STIL.zu).setTintMode(Phaser.TintModes.FILL).setAlpha(.7);
  return [r, b];
}
function erfolgBilder(s) {
  const G = '#F2C230', GL = '#FFE38A', H = '#E6E8D0', S = '#A9B39C', P = '#C8573F', K = { a: .35, rand: 1.6, dichte: 3, dicke: .6 };
  // Hüte: Kopfmitte liegt bei (30, 38), Kopfradius 10
  const hut = (n, f) => bild(s, n, 60, 60, c => { wuerfel.sow([n]); f(c); }, 6);
  hut('muetze', c => { flaeche(c, oval(29, 13, 5, 5), H, K); flaeche(c, [[19, 34], [20, 24], [26, 18], [34, 18], [40, 24], [41, 34]], '#5D8A4E', { ...K, licht: '#8DB87C' }); flaeche(c, [[17, 31], [43, 31], [43, 37], [17, 37]], H, { ...K, licht: S }); });
  hut('zylinder', c => { flaeche(c, [[21, 8], [40, 8], [38, 31], [22, 31]], '#39433F', { ...K, licht: '#7C8A80' }); flaeche(c, [[22, 26], [38.5, 26], [38, 31], [22, 31]], P, { ...K, rand: .8 }); flaeche(c, [[14, 30], [46, 30], [45, 34], [15, 34]], '#39433F', K); });
  hut('krone', c => flaeche(c, [[19, 33], [17, 16], [23, 23], [30, 13], [36, 23], [43, 16], [41, 33]], G, { ...K, licht: GL }));
  hut('helm', c => { flaeche(c, [[30, 22], [22, 20], [14, 10], [10, 14], [15, 26], [24, 28]], P, { ...K, licht: '#EE9A80' }); flaeche(c, [[18, 50], [17, 34], [22, 26], [31, 24], [40, 28], [44, 38], [42, 50]], S, { ...K, licht: H }); c.fillStyle = TINTE; pfad(c, kasten(29, 35, 14, 3)); c.fill(); for (const x of [31, 35, 39]) c.fillRect(x, 41, 1.6, 5); });
  hut('brille', c => { c.fillStyle = TINTE; c.fillRect(20, 34.5, 14, 2); flaeche(c, kasten(30, 33, 13, 7), H, { ...K, rand: 1.2 }); c.fillStyle = '#D2382B'; c.fillRect(31, 34.4, 4.6, 4.2); c.fillStyle = '#2459B8'; c.fillRect(37, 34.4, 4.6, 4.2); });
  hut('party', c => { flaeche(c, [[20, 32], [30, 6], [40, 32]], '#3F7F8C', { ...K, licht: '#8CC3CC' }); flaeche(c, oval(30, 7, 4, 4, 9), G, K); c.fillStyle = G; for (const [x, y] of [[29, 17], [26, 25], [34, 25]]) { pfad(c, oval(x, y, 1.6, 1.6, 7)); c.fill(); } });
  hut('tuete', c => { flaeche(c, [[17, 21], [21, 23], [25, 20], [30, 23], [35, 20], [39, 23], [43, 21], [44, 51], [16, 51]], '#B98F5E', { ...K, licht: '#D9B68A' }); c.fillStyle = TINTE; pfad(c, rauh(oval(31, 35, 2.6, 3), .4)); c.fill(); pfad(c, rauh(oval(39, 35, 2, 3), .4)); c.fill(); kerbe(c, 29, 45, 41, 43, 1.2); });
  hut('nase', c => { flaeche(c, oval(41, 39, 4.6, 4.6), '#E4452F', { ...K, licht: '#FF9A80' }); });
  hut('turnschuh', c => { c.translate(28, 24); c.rotate(-.12); schuh(c, 1.5); });
  hut('huetchen', c => { flaeche(c, [[17, 29], [44, 29], [44, 33], [17, 33]], '#D2382B', K); flaeche(c, [[21, 29], [28, 5], [33, 5], [40, 29]], '#E4663F', { ...K, licht: '#FF9A80' }); flaeche(c, [[24.3, 18], [26.8, 9.5], [34.2, 9.5], [36.7, 18]], H, { ...K, rand: .8 }); });
  hut('ente', c => { flaeche(c, [[13, 22], [18, 25], [27, 21], [40, 23], [42, 28], [36, 32], [22, 32], [16, 29]], G, { ...K, licht: GL }); flaeche(c, oval(37, 14, 7.6, 7.2, 13), G, { ...K, licht: GL }); flaeche(c, [[43, 13], [50, 15.5], [43, 18]], '#E4663F', { ...K, rand: 1.2 }); c.fillStyle = TINTE; pfad(c, oval(39.6, 12.4, 1.4, 1.6, 7)); c.fill(); });
  hut('kraehe', c => { c.translate(4, 1); c.scale(1.15, 1.05); flaeche(c, [[8, 20], [16, 13], [26, 12], [30, 7], [35, 8], [40, 12], [34, 14], [30, 21], [20, 24], [2, 25]], TINTE, { rand: 0, a: .4, licht: '#5C6A64', dichte: 4, dicke: .5 }); c.fillStyle = H; c.fillRect(31.5, 9.5, 1.8, 1.8); c.fillStyle = TINTE; c.fillRect(21, 22, 1.4, 6); c.fillRect(26, 21, 1.4, 6); });
  bild(s, 'uhr', 44, 44, c => { flaeche(c, kasten(19, 1, 6, 7), S, K); flaeche(c, oval(22, 24, 17, 17), H, { ...K, licht: S }); c.fillStyle = TINTE; kerbe(c, 22, 26, 22, 11, 2); kerbe(c, 20, 23, 34, 28, 2); });
  bild(s, 'blume', 44, 44, c => { c.fillStyle = '#5D8A4E'; kerbe(c, 22, 18, 20, 44, 3); kerbe(c, 21, 36, 34, 28, 4); for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283; flaeche(c, oval(22 + Math.cos(w) * 9, 15 + Math.sin(w) * 9, 4.4, 4.4, 9), H, { ...K, rand: 1 }); } flaeche(c, oval(22, 15, 5.5, 5.5), G, { ...K, rand: 1 }); });
  bild(s, 'bahnbild', 44, 44, c => { flaeche(c, [[6, 40], [6, 12], [12, 4], [32, 4], [38, 12], [38, 40]], S, { ...K, licht: H }); flaeche(c, kasten(11, 11, 22, 12), TINTE, { rand: 0 }); for (const x of [13, 31]) flaeche(c, oval(x, 31, 3.4, 3.4, 9), G, { ...K, rand: 1 }); c.fillStyle = TINTE; c.fillRect(18, 29, 8, 7); });
  bild(s, 'loch', 44, 44, c => { for (const [x, y, r] of [[14, 14, 7], [31, 20, 9], [16, 32, 8]]) { flaeche(c, oval(x, y, r, r, 9), TINTE, { rand: 1, a: 1.4 }); c.fillStyle = TINTE; for (let i = 0; i < 6; i++) { const w = i * 1.05; kerbe(c, x + Math.cos(w) * r, y + Math.sin(w) * r, x + Math.cos(w) * (r + 6), y + Math.sin(w) * (r + 6), 1); } } });
  bild(s, 'schloss', 44, 44, c => { schriftzugFrage(c); });
  for (const z of ['1', '25', '50', '99', '100', '150']) schrift(s, 'zahl' + z, z, 4.4);
  bild(s, 'stempelAn', 76, 76, c => { flaeche(c, oval(38, 38, 33, 33, 24), '#8E9A8C', { rand: 2.5, a: 1.1, licht: S, dichte: 5, tiefe: .3 }); c.lineWidth = 2.5; c.strokeStyle = G; pfad(c, rauh(oval(38, 38, 28, 28, 24), .7)); c.stroke(); });
  bild(s, 'stempelAus', 76, 76, c => { flaeche(c, oval(38, 38, 33, 33, 24), '#51605A', { rand: 1.5, a: 1.1 }); });
  bild(s, 'zettel', 470, 74, c => flaeche(c, [[4, 6], [466, 3], [464, 68], [6, 71]], H, { rand: 2.5, a: 1.2, licht: '#C9CDB8', dichte: 6, tiefe: .06 }));
  bild(s, 'taste', 260, 56, c => { flaeche(c, [[4, 4], [256, 3], [255, 52], [5, 53]], TINTE, { rand: 0, a: 1 }); c.lineWidth = 2.5; c.strokeStyle = G; pfad(c, rauh([[9, 9], [250, 8], [249, 47], [10, 48]], .7)); c.stroke(); });
  bild(s, 'konfetti', 8, 6, c => { c.fillStyle = '#fff'; pfad(c, rauh(kasten(1, 1, 6, 4), .4)); c.fill(); });
}
function schriftzugFrage(c) { c.lineWidth = 7; c.strokeStyle = '#8E9A8C'; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(12, 14); c.lineTo(17, 7); c.lineTo(28, 7); c.lineTo(32, 14); c.lineTo(22, 24); c.lineTo(22, 31); c.stroke(); c.fillStyle = '#8E9A8C'; c.fillRect(18, 35, 8, 7); }
const knopfText = (s, x, y, text, tun) => {
  const b = gib(s, x, y, 'taste').setInteractive(), t = schreibe(s, x, y, text, 22, '#F2C230');
  b.on('pointerdown', () => { s.ein.gesperrt = true; }).on('pointerup', tun); return [b, t];
};

// ---------- Stempelwand ----------
class Wand extends Phaser.Scene {
  constructor() { super('Wand'); }
  create({ zurueck = 'Titel' } = {}) {
    kamera(this); this.add.rectangle(480, 270, 960, 1200, STIL.wand);
    const g = this.add.graphics().fillStyle(FZ(0x3F4B46)); for (let y = -200, i = 0; y < 760; y += 30, i++) { g.fillRect(0, y, 960, 2); for (let x = i % 2 * 38; x < 960; x += 76) g.fillRect(x, y, 2, 30); }
    schreibe(this, 250, 36, `Stempelwand: ${geschafft()} von ${ERFOLGE.length}`, 30, STIL.gelbText).setOrigin(0, .5);
    const zu = gib(this, 916, 38, 'kZurueck').setInteractive(); zu.on('pointerup', () => this.scene.start(zurueck));
    this.ein = { gesperrt: false };                      // knopfText sperrt damit sonst das Starten
    knopfText(this, 745, 38, 'Spielstand', () => Spielstand.oeffnen());
    this.input.keyboard?.on('keydown', e => ['Escape', 'Backspace', 'Space'].includes(e.code) && this.scene.start(zurueck));

    // links: der Mensch mit Hut
    gib(this, 118, 462, 'menschVorn').setOrigin(.5, 1).setScale(2.3 / SCHARF.menschVorn); this.hutBild = this.add.image(118, 0, 'muetze');
    this.hutName = schreibe(this, 118, 492, '', 20);

    // rechts: Stempel, antippen zeigt, wofür es sie gibt
    this.info = schreibe(this, 590, 386, 'Tippe auf einen Stempel.', 19).setWordWrapWidth(670).setLineSpacing(3);
    this.wahl = this.add.graphics();
    ERFOLGE.forEach((e, i) => {
      const x = 285 + i % 6 * 122, y = 98 + Math.floor(i / 6) * 74, an = !!Stand.da[e.id], verdeckt = e.geheim && !an;
      const [r, bildchen] = stempel(this, x, y, verdeckt ? 'schloss' : e.bild, an); r.setScale(.9 / Q); bildchen.setScale(bildchen.scale * .9);
      r.setInteractive().on('pointerdown', () => {
        ton({ von: 160, bis: 90, dauer: .07, laut: .12 }); this.wahl.clear().lineStyle(4, STIL.gelb).strokeCircle(x, y, 36);
        this.info.setText(verdeckt ? `Geheim. ${e.tipp}` : `${e.name}: ${e.text}${e.hut ? ` Belohnung: ${HUETE[e.hut]}.` : ''}`).setColor(an ? STIL.gelbText : STIL.hell);
      });
    });

    // unten: Hüte und Extras
    this.rahmen = this.add.graphics();
    this.plaetze = [null, ...Object.keys(HUETE)].map((h, i) => {
      const x = 246 + i * 56.5, y = 450, da = !h || hatHut(h);
      const feld = this.add.rectangle(x, y, 52, 58, FZ(0x5C6A64)).setStrokeStyle(2, STIL.tinte).setInteractive();
      if (h) { const b = zeichen(this, x, y, h, h === 'nase' || h === 'brille' ? 28 : 40); if (!da) b.setTint(STIL.zu).setTintMode(Phaser.TintModes.FILL); } else schreibe(this, x, y, 'ohne', 18);
      feld.on('pointerdown', () => {
        if (da) { Stand.hut = h; sichern(); this.zeigen(); ton({ von: 300, bis: 520, dauer: .08, laut: .1 }); }
        else { const e = ERFOLGE.find(q => q.hut === h); this.info.setColor(STIL.hell).setText(e.geheim ? `Diesen Hut gibt es für einen geheimen Stempel. ${e.tipp}` : `${HUETE[h]}: gibt es für „${e.name}“.`); }
      });
      return { h, x, y };
    });
    this.schalter = Object.entries(EXTRAS).map(([k, x], i) => {
      const X = 398 + i * 362, da = geschafft() >= x.ab, b = this.add.rectangle(X, 510, 345, 44, FZ(0x5C6A64)).setStrokeStyle(2, STIL.tinte).setInteractive(), t = schreibe(this, X, 510, '', 19);
      b.on('pointerdown', () => { if (!da) return this.info.setColor(STIL.hell).setText(`${x.name}: gibt es ab ${x.ab} Stempeln.`); Stand[k] = !Stand[k]; sichern(); this.zeigen(); ton({ von: 300, bis: 520, dauer: .08, laut: .1 }); });
      return () => t.setText(da ? `${x.name}: ${Stand[k] ? 'an' : 'aus'}` : `Extra ab ${x.ab} Stempeln`).setColor(da && Stand[k] ? STIL.gelbText : STIL.hell);
    });
    this.zeigen();
  }
  zeigen() {
    this.rahmen.clear().lineStyle(4, STIL.gelb).setDepth(5); const p = this.plaetze.find(q => q.h === Stand.hut) ?? this.plaetze[0]; this.rahmen.strokeRect(p.x - 27, p.y - 30, 54, 60);
    hutVorn(this.hutBild, 118, 462, 2.3); this.hutName.setText(HUETE[Stand.hut] ?? 'ohne Hut'); this.schalter.forEach(f => f());
  }
}
function hutVorn(b, x, y, k) {        // y = Unterkante des Menschen von vorn. Brille und Nase rücken in die Gesichtsmitte.
  b.setVisible(!!Stand.hut); if (!Stand.hut) return;
  const mitte = { brille: -6.5, nase: -11, tuete: -5, helm: -5 }[Stand.hut] ?? 0;
  b.setTexture(Stand.hut).setOrigin(.5, 38 / 60).setScale(k / 6).setPosition(x + mitte * k, y - (Stand.hut === 'nase' ? 85 : 86) * k);
}
