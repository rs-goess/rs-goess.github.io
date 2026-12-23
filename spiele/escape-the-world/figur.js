// Farben, Stellschrauben, Fähigkeiten und die gezeichnete Figur.
const STIL = {
  papier: 0xf4efe2, blei: 0x4a4a4d, blass: 0xa9a59b, kuli: 0x2b3f9e, rot: 0xc8322b, marker: 0xf2c230, feld: 0xf2c231       // feld: Markerfläche, auf der Text steht
};
const WERTE = {
  tempo: 190, klettern: 150, schieben: 60,      // Pixel je Sekunde
  sprung: 60, schwerkraft: 900,                 // Sprunghöhe in Pixeln
  zeit: 180, hinweisNach: 45,                   // Sekunden
  proPunkt: { tempo: .12, kraft: .5, nase: 9, geduld: 25, sprung: 16, leise: .14 }
};
const FAEHIGKEITEN = [
  ['tempo', 'Geschwindigkeit', 'Du läufst und kletterst schneller.'],
  ['kraft', 'Kraft', 'Du schiebst schwere Kisten schneller.'],
  ['nase', 'Spürnase', 'Der Tipp ist früher bereit.'],
  ['geduld', 'Geduld', 'Der Radiergummi braucht länger.'],
  ['auge', 'Adlerauge', 'Leere Verstecke sind durchgestrichen.'],
  ['sprung', 'Sprungkraft', 'Du springst höher und weiter.'],
  ['zeichnen', 'Zeichenkunst', 'Je Punkt rettet dich einmal ein Steg vorm Absturz.'],
  ['leise', 'Schleichen', 'Die Tintenkleckse werden langsamer.']
];
const LEER = { stil: 'gemalt', level: 0, fertig: false, weit: 0, erfolge: {}, sterne: {}, frei: 0, tipps: 0, lauf: { fehler: 0, ganz: true },   // weit: höchstes erreichtes Level, frei: Punkte zum Verteilen
  // sterne je Level: 1 nicht wegradiert, 2 ohne Tipp, 4 unter der Zielzeit, 8 Goldfeder, 16 geschafft
  punkte: { tempo: 0, kraft: 0, nase: 0, geduld: 0, auge: 0, sprung: 0, zeichnen: 0, leise: 0 },
  look: { person: 0, Haare: 0, Bart: 1, Oberteil: 1, Hose: 1, Schuhe: 2, Tasche: 1, Haut: 0, Extra: '' } };
const stand = structuredClone(LEER);             // Spielstand, liegt nur auf diesem Gerät
try { const alt = JSON.parse(localStorage.getItem('escape-the-world')); if (alt?.punkte && alt.look) Object.assign(stand, { stil: STILE[alt.stil] ? alt.stil : 'gemalt', level: alt.level | 0, fertig: !!alt.fertig, weit: Math.max(alt.weit | 0, alt.level | 0, alt.fertig ? 4 : 0), erfolge: alt.erfolge ?? {}, sterne: alt.sterne ?? {}, frei: alt.frei | 0, tipps: alt.tipps | 0, lauf: { ...LEER.lauf, ...(alt.lauf ?? { ganz: !alt.level }) }, punkte: { ...LEER.punkte, ...alt.punkte }, look: { ...LEER.look, ...alt.look } }); } catch { /* neu anfangen */ }
// Stände aus der Zeit mit fünf Leveln: Wer die geschafft hatte, darf in Level 6 weiter und bekommt den fünften Punkt nach.
if (stand.erfolge.entkommen && stand.weit === 4 && !(stand.sterne[4] & 16)) { stand.sterne[4] = (stand.sterne[4] | 0) | 16; stand.weit = 5; stand.frei++; if (stand.fertig) { stand.level = 5; stand.fertig = false; } }
function speichere() { try { localStorage.setItem('escape-the-world', JSON.stringify(stand)); } catch { /* ohne Speichern weiter */ } }
Spielstand.einrichten({ spiel: 'escape-the-world', titel: 'Escape The World', schluessel: ['escape-the-world'],
  lohnt: d => { const s = JSON.parse(d['escape-the-world']); return s.weit > 0 || s.level > 0 || Object.keys(s.erfolge ?? {}).length > 0; },
  kurz: d => { const s = JSON.parse(d['escape-the-world']); return `Level ${(s.level | 0) + 1}, ${Object.keys(s.erfolge ?? {}).length} Sticker`; },
  farben: { flaeche: '#f4efe2', text: '#3a3a3a', knopf: '#fffdf6', haupt: '#2b3f9e', hauptText: '#ffffff', rand: '#2b3f9e', schrift: '"Patrick Hand", cursive' } });
const TEILE = {
  Haare: ['kurz', 'lang', 'Zopf', 'Locken', 'Mütze'], Bart: ['ohne', 'Vollbart', 'Schnurrbart'],
  Oberteil: [0xe9e2d0, 0x7d9a6b, 0xb9785a, 0x7f93ad, 0xc9a86a], Hose: [0xdcd6c6, 0x5f6f86, 0x8a6f58, 0x6d6d70],
  Schuhe: [0xe9e2d0, 0x5a5a5e, 0x9a5f4b, 0x6f8a63], Tasche: ['ohne', 0xb08a5a, 0x7f93ad, 0x8f6a80],
  Extra: [], Haut: [0xf6e7d3, 0xe3bd94, 0xb98a62, 0x7d573c]
};
const PERSONEN = [
  { name: 'Mann', teile: ['Haare', 'Bart', 'Oberteil', 'Hose', 'Schuhe', 'Tasche', 'Extra'], vor: { Haare: 0, Bart: 1 } },
  { name: 'Frau', teile: ['Haare', 'Oberteil', 'Hose', 'Tasche', 'Schuhe', 'Extra'], vor: { Haare: 1, Bart: 0 } },
  { name: 'Eigener Charakter', teile: ['Haare', 'Bart', 'Haut', 'Oberteil', 'Hose', 'Tasche', 'Schuhe', 'Extra'], vor: {} }
];

// Zeichnet die Figur mit den Füßen auf (x, y), etwa 100 Pixel hoch bei m = 1. Vorlage ist die Skizze vom Bogen.
function zeichneFigur(g, x, y, look, { m = 1, gang = 0, laeuft = false, blick = 0, zu = false, jubel = false } = {}) {
  const w = laeuft ? Math.sin(gang) : 0, hub = laeuft ? Math.abs(Math.cos(gang)) * 2 : 0;
  const X = a => x + a * m, Y = b => y + (b - hub) * m, st = 2 * Math.max(1, m * .8);
  const linie = (a, b, c, d) => g.lineBetween(X(a), Y(b), X(c), Y(d));
  const T = (n) => TEILE[n][look[n]];
  const hut = ['entkommen', 'riecher', 'mode', 'maulwurf', 'radiert', 'z_zeichnen', 'drehtuer', 'federn'].includes(look.Extra), extra = () => { g.lineStyle(st, STIL.blei); EXTRAS[look.Extra](g, { X, Y, m, w, f: linie, b: blick * 3, h: -70 + w * 5, P: (...p) => p.map(([a, b]) => [X(a), Y(b)]) }); };
  g.lineStyle(st, STIL.blei);
  if (look.Extra === 'makellos') extra();                         // Umhang hinter dem Körper
  for (const s of [-1, 1]) {                                     // Beine und Schuhe
    const f = s * 8 + w * s * 10, hoch = laeuft ? Math.max(0, w * s) * 5 : 0;
    g.fillStyle(T('Hose')).flaeche([[s * 1, -36], [s * 12, -36], [f + s * 4, -5 - hoch], [f - s * 4, -5 - hoch]].map(([a, b]) => [X(a), Y(b)]));
    linie(s * 1, -34, f - s * 4, -5 - hoch); linie(s * 12, -36, f + s * 4, -5 - hoch);
    g.fillStyle(T('Schuhe')).fillEllipse(X(f + s * 3 + blick * 2), Y(-3 - hoch), 17 * m, 7 * m).strokeEllipse(X(f + s * 3 + blick * 2), Y(-3 - hoch), 17 * m, 7 * m);
  }
  if (look.Haare === 1) g.fillStyle(0x6b5a48).fillRoundedRect(X(-16), Y(-96), 32 * m, 36 * m, 9 * m);
  g.fillStyle(T('Oberteil')).fillRect(X(-13), Y(-70), 26 * m, 38 * m).strokeRect(X(-13), Y(-70), 26 * m, 38 * m);
  for (const s of [-1, 1]) {                                     // Arme mit Strichfingern
    const hx = s * (jubel ? 25 : 31), hy = jubel ? -98 : -70 + w * s * 5;
    linie(s * 13, -64, hx, hy);
    for (const [a, b] of [[7, -6], [9, 0], [6, 6]]) linie(hx, hy, hx + s * a, hy + b);
  }
  if (look.Tasche) {
    g.lineStyle(st * 1.3, STIL.blei); linie(-12, -69, 12, -46);
    g.lineStyle(st, STIL.blei).fillStyle(T('Tasche')).fillRoundedRect(X(6), Y(-48), 16 * m, 13 * m, 3 * m).strokeRoundedRect(X(6), Y(-48), 16 * m, 13 * m, 3 * m);
    linie(6, -43, 22, -43);
  }
  g.fillStyle(T('Haut')).fillCircle(X(0), Y(-84), 15 * m).strokeCircle(X(0), Y(-84), 15 * m);
  if (zu) for (const s of [-1, 1]) linie(s * 5 + blick * 3 - 3, -87, s * 5 + blick * 3 + 3, -86);
  else for (const s of [-1, 1]) g.fillStyle(0xffffff).fillEllipse(X(s * 5 + blick * 3), Y(-87), 6 * m, 4 * m).strokeEllipse(X(s * 5 + blick * 3), Y(-87), 6 * m, 4 * m);
  g.strokeCircle(X(blick * 4), Y(-82), 1.3 * m);
  linie(-5 + blick * 3, -77, 5 + blick * 3, -77);
  g.lineStyle(st * .8, STIL.blei);
  if (look.Bart === 1) for (let i = -5; i <= 5; i++) { const a = Math.PI / 2 + i * .22; linie(Math.cos(a) * 13, -84 + Math.sin(a) * 12, Math.cos(a) * 18, -84 + Math.sin(a) * 18); }
  if (look.Bart === 2) for (const s of [-1, 1]) { linie(blick * 3, -80, s * 7 + blick * 3, -78); linie(blick * 3, -79, s * 8 + blick * 3, -80); }
  if (look.Haare < 4 && !hut) for (let i = -8; i <= 8; i++) {
    const a = -Math.PI / 2 + i * .17, l = look.Haare === 3 ? 0 : 20;
    if (look.Haare === 3) g.strokeCircle(X(Math.cos(a) * 16), Y(-84 + Math.sin(a) * 16), 3.4 * m);
    else linie(Math.cos(a) * 12, -84 + Math.sin(a) * 12, Math.cos(a + .12) * l, -84 + Math.sin(a + .12) * l);
  }
  if (look.Haare === 2) { for (let i = 0; i < 4; i++) g.fillStyle(0x6b5a48).fillEllipse(X(-blick * 16 - (blick ? 0 : 17)), Y(-88 + i * 8), 8 * m, 9 * m); }
  if (look.Haare === 4 && !hut) { g.fillStyle(0x7f93ad).viel(g.oval(X(0), Y(-89), 33 * m, 34 * m, Math.PI, Math.PI * 2)); g.fillRect(X(-17), Y(-91), 34 * m, 6 * m).strokeRect(X(-17), Y(-91), 34 * m, 6 * m); }
  if (EXTRAS[look.Extra] && look.Extra !== 'makellos') extra();
}

// Laufbilder als Bögen: 0 bis 5 Gehen, 6 und 7 Stehen, 8 bis 11 Klettern. Links schaut die Figur gespiegelt.
function figurBild(s, x, y, m = 1) {
  const malen = (g, i) => zeichneFigur(g, 0, 0, stand.look, i < 6 ? { m, gang: i / 6 * Math.PI * 2, laeuft: true, blick: 1 } : i < 8 || i > 11 ? { m, blick: 1, zu: i === 12, jubel: i === 13 } : { m, gang: (i - 8) / 4 * Math.PI * 2, laeuft: true });
  const b = 100 * m, f = blatt(s, x, y, b, 122 * m, malen, { ax: b / 2, ay: 112 * m, fassungen: 14 });
  return {
    ...f, bild: f.bild,
    setze(px, py, art, gang, blick = 1, t = 0) {
      f.zeig(art === 'geht' ? Math.floor((gang / (Math.PI * 2) % 1) * 6) : art === 'klettert' ? 8 + Math.floor((gang / (Math.PI * 2) % 1) * 4) : art === 'jubelt' ? 13 : t % 3.7 < .13 ? 12 : 6 + (ruhig ? 0 : Math.floor(t * 2.5) % 2));
      f.bild.setFlipX(blick < 0).setPosition(px - b / 2, py - 112 * m);
    }
  };
}
