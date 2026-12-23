// Bausteine für die Räume: gewürfelte Lösungen mit eindeutigen Hinweisen, Verstecke, Klappen, Kisten, Zusatzwege.
const FORMEN = ['dreieck', 'kreis', 'quadrat', 'kreuz', 'stern', 'mond', 'blitz', 'herz'], NAMEN = ['Dreieck', 'Kreis', 'Quadrat', 'Kreuz', 'Stern', 'Mond', 'Blitz', 'Herz'];
const zufall = (a, b) => Phaser.Math.Between(a, b), mische = l => Phaser.Utils.Array.Shuffle(l), aus = l => l[zufall(0, l.length - 1)];

// Wählt aus wahren Sätzen zwei bis drei so aus, dass genau ein Fall übrig bleibt und kein Satz überflüssig ist.
// saetze: [Text, Prüfung(fall)], faelle: alle denkbaren Lösungen, wahr: die gewürfelte
function hinweise(saetze, faelle, wahr, hoechstens = 3) {
  const gut = saetze.filter(([, p]) => p(wahr)), uebrig = l => faelle.filter(f => l.every(([, p]) => p(f))).length;
  for (let versuch = 0; ; versuch++) {
    let l = []; for (const h of mische(gut)) { if (uebrig([...l, h]) < uebrig(l)) l.push(h); if (uebrig(l) === 1) break; }
    for (const h of [...l]) { const ohne = l.filter(x => x !== h); if (uebrig(ohne) === 1) l = ohne; }
    if (uebrig(l) === 1 && l.length > 1 && l.length <= hoechstens + Math.floor(versuch / 200)) return l.map(h => h[0]);
  }
}
const permutationen = l => l.length < 2 ? [l] : l.flatMap((x, i) => permutationen([...l.slice(0, i), ...l.slice(i + 1)]).map(p => [x, ...p]));
function reihenHinweise(folge, namen) {              // namen: [Nominativ, Dativ] je Hebel, z. B. ['Der Kreis', 'dem Kreis']
  const s = [];
  namen.forEach(([n], a) => {
    s.push([`${n} kommt nicht zuerst.`, f => f[0] !== a], [`${n} kommt nicht zuletzt.`, f => f[3] !== a], [`${n} kommt zuletzt.`, f => f[3] === a], [`${n} kommt zuerst.`, f => f[0] === a]);
    namen.forEach(([, m], b) => a !== b && s.push([`${n} kommt direkt nach ${m}.`, f => f.indexOf(a) === f.indexOf(b) + 1], [`${n} kommt irgendwann nach ${m}.`, f => f.indexOf(a) > f.indexOf(b)]));
  });
  return hinweise(s, permutationen([0, 1, 2, 3]), folge);
}
// Lampen: von „alles an“ aus rückwärts gedrückt, darum immer lösbar
function lampen(sp, n, drucke) {
  const an = Array(n).fill(1); for (const i of mische([...Array(n).keys()]).slice(0, drucke)) an.forEach((_, k) => { if (Math.abs(k % sp - i % sp) + Math.abs(Math.floor(k / sp) - Math.floor(i / sp)) < 2) an[k] ^= 1; });
  return an.filter(x => !x).length < 2 ? lampen(sp, n, drucke) : an;
}
// Fünf Steine und ein Ziel, das nur auf eine Art zu erreichen ist
function wiege() {
  for (;;) {
    const steine = mische([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).sort((a, b) => a - b), summen = Array.from({ length: 32 }, (_, m) => steine.reduce((a, g, i) => a + (m >> i & 1) * g, 0));
    const gut = summen.map((z, m) => [z, m]).filter(([z, m]) => m.toString(2).replace(/0/g, '').length === 3 && z >= 11 && z <= 20 && summen.filter(x => x === z).length === 1);
    if (gut.length) return { steine, ziel: aus(gut)[0] };
  }
}

// Verstecke: genau eines enthält den Fund, dort schaut ein Zipfel heraus. Adlerauge streicht leere vorab durch.
function verstecke(s, orte, fund, fundText, nr = 0) {
  const voll = zufall(0, orte.length - 1);
  const leer = mische(orte.map((_, i) => i).filter(i => i !== voll)).slice(0, stand.punkte.auge);
  return orte.map((o, i) => ({
    ...o, art: 'versteck', offen: false, leer: leer.includes(i), voll: i === voll,
    frage() { return this.offen || this.leer ? null : `${this.name} durchsuchen`; },
    tun() {
      this.offen = true; s.gesucht = (s.gesucht || 0) + 1; if (i === voll && s.gesucht === 1) erfolg('riecher');
      if (i === voll) { s.nimm(fund); s.loese(nr); s.sag(fundText); } else { ton({ von: 220, bis: 160 }); s.sag('Hier ist nichts. Schau genau: Irgendwo schaut etwas heraus.'); this.leer = true; }
    }
  }));
}
const suchZiel = l => l.find(d => d.voll && !d.offen);

// Drei Teile, die im Raum schweben. Man holt sie im Vorbeigehen oder mit einem Sprung.
function sammle(s, orte, art, was, fertig, nr = 0) {
  const l = orte.map(([x, stock, hoehe]) => ({ art: 'fang', was: art, x, stock, hoehe, da: true, hol() {
    this.da = false; const n = l.filter(d => !d.da).length; ton({ von: 500 + n * 120, bis: 900 + n * 120, dauer: .15 });
    if (n === l.length) { s.nimm(was); s.loese(nr); s.sag(fertig); } else s.sag(`${was}: ${n} von ${l.length}`); s.stille = 0;
  } }));
  return l;
}

// Schalter öffnet eine Klappe auf Zeit, dahinter stellt ein Rad sie für immer fest.
function klappe(s, nr, sek, schalterX, schalterStock, wandX, radX, stock, tot = () => false) {
  let rest = 0;
  const auf = () => s.geloest[nr] || rest > 0;
  return {
    schalter: { art: 'hebel', x: schalterX, stock: schalterStock, tot, an: () => rest > 0 || s.geloest[nr], frage: () => s.geloest[nr] ? null : 'Schalter umlegen', tun() { if (tot()) return s.sag('Nichts passiert. Hier fehlt noch Strom.', true); rest = sek; ton({ von: 300, bis: 600 }); s.sag('Die Klappe ist offen, aber nicht lange. Lauf!'); } },
    rad: { art: 'rad', x: radX, stock, an: () => s.geloest[nr], frage: () => s.geloest[nr] ? null : 'Klappe feststellen', tun() { s.loese(nr); s.sag('Jetzt bleibt die Klappe offen.'); } },
    wand: { x: wandX, stock, offen: auf, anteil: () => s.geloest[nr] ? 0 : rest / sek },
    tick(dt) { if (rest > 0 && !s.geloest[nr]) { const alt = Math.ceil(rest); rest = Math.max(0, rest - dt); if (Math.ceil(rest) !== alt) ton({ von: 700, dauer: .05 }); } },
    neu() { rest = 0; }
  };
}
function schiebekiste(s, nr, start, ziel, satz, min = 140) { return { art: 'kiste', x: start, stock: 0, start, ziel, min, fest: () => s.geloest[nr], amZiel() { s.loese(nr); s.sag(satz); } }; }
function ausgang(s, x, art, zuFrage, zu) { return { art, x, stock: 0, offen: () => s.geloest[3], frage: () => s.geloest[3] ? 'Hinausgehen' : zuFrage, tun() { if (s.geloest[3]) return s.raus(); if (++s.geruettelt === 7) erfolg('tuer'); zu(); } }; }
const gitter = (s, nr, x, stock) => ({ x, stock, offen: () => s.geloest[nr], anteil: () => 0 });

// Vier Hebel in der richtigen Reihenfolge. Die Folge ist gewürfelt, der Zettel passt immer dazu.
function hebelfolge(s, nr, { x, schritt = 56, stock, formen, namen, tot, totText, satz, art = 'hebel', was = 'Hebel' }) {
  const folge = mische([0, 1, 2, 3]); let gezogen = [];
  const hebel = formen.map((f, i) => ({ art, form: f, farbe: i, x: x + i * schritt, stock, an: () => s.geloest[nr] || gezogen.includes(i), tot,
    frage: () => s.geloest[nr] || gezogen.includes(i) ? null : `${was} ${namen[i][2]} ziehen`,
    tun() {
      if (tot()) return s.sag(totText, true);
      gezogen.push(i); ton({ von: 300 + gezogen.length * 80 });
      if (gezogen.length < 4) return;
      if (gezogen.every((h, n) => h === folge[n])) { s.loese(nr); s.sag(satz); } else { s.falsch(); s.sag('Falsche Reihenfolge, alles springt zurück.'); }
      gezogen = [];
    } }));
  return { hebel, folge, zettel: reihenHinweise(folge, namen).join('\n'), neu() { gezogen = []; }, naechster: () => hebel[gezogen.every((h, n) => h === folge[n]) ? folge[gezogen.length] : folge.find(h => !gezogen.includes(h))] };
}
const NAMEN_FORM = [['Das Dreieck', 'dem Dreieck', 'Dreieck'], ['Der Kreis', 'dem Kreis', 'Kreis'], ['Das Quadrat', 'dem Quadrat', 'Quadrat'], ['Das Kreuz', 'dem Kreuz', 'Kreuz']];

// Wand, die im Takt auf und zu geht (Dampf, Hammer)
const takt = (s, x, stock, art, auf, zu, versatz = 0) => ({ x, stock, art, offen: () => (s.uhr + versatz) % (auf + zu) < auf, anteil: () => 0 });

// Zusatzweg: In jedem Raum liegt eine Goldfeder, an die man nur mit der passenden Fähigkeit kommt. Freiwillig.
const ZUSATZ = {
  tempo: ['Schnappknopf drücken', 'Die Truhe schnappt zu schnell zu.'], kraft: ['Verklemmte Kiste aufbrechen', 'Die Kiste klemmt fest.'],
  nase: ['Hier schnuppern', 'Irgendetwas riecht hier nach Gold, aber wo genau?'], geduld: ['Knospe ansehen', 'Die Knospe öffnet sich nur, wenn man lange warten kann.'],
  auge: ['Winzige Schrift lesen', 'Da steht etwas, aber viel zu klein.'], sprung: ['', ''], zeichnen: ['Gestrichelten Schrank fertig zeichnen', 'Der Schrank ist nur gestrichelt. Du kannst ihn noch nicht zu Ende zeichnen.'],
  leise: ['Am schlafenden Klecks vorbeischleichen', 'Der kleine Klecks wacht sofort auf, wenn du näher kommst.']
};
function zusatz(s, k, stufe, x, stock, { ziel = null, zeit = 0 } = {}) {
  const name = FAEHIGKEITEN.find(f => f[0] === k)[1], da = () => s.feder;
  if (k === 'sprung') return { dinge: [{ art: 'fang', was: 'feder', x, stock, hoehe: stufe > 2 ? 200 : 172, da: true, hol() { this.da = false; s.holFeder(k); } }], tick() {} };
  let rest = 0, still = 0;
  const ding = { art: 'zusatz', k, x, stock, an: () => da() || rest > 0, frage: () => da() ? null : ZUSATZ[k][0], tun() {
    if (k === 'tempo') { rest = zeit; ton({ von: 300, bis: 700 }); return s.sag(`Die Truhe ist ${zeit.toFixed(1).replace('.', ',')} Sekunden offen. Mit ${name} ${stufe} schaffst du es.`); }
    if (stand.punkte[k] < stufe) return s.sag(`${ZUSATZ[k][1]} Dafür brauchst du ${name} ${stufe}.`, true);
    if (k === 'geduld') { still = .01; return s.sag('Bleib jetzt ganz ruhig stehen, bis sie blüht.'); }
    s.holFeder(k);
  } };
  const dinge = [ding];
  if (k === 'tempo') dinge.push({ art: 'truhe', x: ziel[0], stock: ziel[1], offen: () => rest > 0 || da(), frage: () => !da() && rest > 0 ? 'Feder nehmen' : null, tun() { s.holFeder(k); } });
  return { dinge, anteil: () => k === 'geduld' ? still / 8 : k === 'tempo' ? rest / zeit : 0, ort: ding,
    tick(dt) {
      if (rest > 0 && !da()) rest = Math.max(0, rest - dt);
      if (still > 0 && !da()) { if (s.art !== 'steht' || s.nah !== ding) { still = 0; s.sag('Zu ungeduldig. Die Knospe geht wieder zu.', true); } else if ((still += dt) >= 8) s.holFeder(k); }
    } };
}

const gras = (g, y, f = 0x9db07a) => { g.lineStyle(1.5, f); for (let x = 52; x < 910; x += 11) g.lineBetween(x, y, x + g.z() * 6, y - 7 - g.z() * 6); };
const fenster = (g, x, y, b, h) => { g.lineStyle(2, STIL.blass).fillStyle(0xc9dbe0, .8).kasten(x, y, b, h).lineBetween(x + b / 2, y, x + b / 2, y + h).lineBetween(x, y + h / 2, x + b, y + h / 2); };
const wolke = (g, x, y, m = 1) => { g.fillStyle(0xe3e8e6).lineStyle(1.8, STIL.blass); for (const [a, b, c] of [[-22, 4, 30], [22, 4, 30], [0, -3, 42]]) g.fillEllipse(x + a * m, y + b * m, c * m, 24 * m).bogen(x + a * m, y + b * m, c * m, 24 * m, 3.1, 6.3); g.lineBetween(x - 36 * m, y + 14 * m, x + 36 * m, y + 14 * m); };
const waende = (g, oben, unten) => g.fillStyle(oben, .5).fillRect(47, 56, 866, 208).fillStyle(unten, .5).fillRect(47, 267, 866, 202);

// Titel, Zielzeit für den Zeitstern in Sekunden, Begrüßung
const RAUMINFO = [
  ['Das Zimmer', 30, 'Such den Weg hinaus. Alles in Blau kannst du benutzen.'],
  ['Das Schulhaus', 55, 'Ein Schulhaus. Und wieder ist die Tür zu.'],
  ['Die Stadt', 35, 'Die Stadt ist dunkel. Wo kommt der Strom her?'],
  ['Die Insel', 40, 'Wasser ringsum. Aber da liegt ein Floß.'],
  ['Der Blattrand', 45, 'Der Rand des Blattes! Gleich bist du draußen.'],
  ['Die Höhle', 40, 'Unter dem Blatt liegt noch ein Blatt! Und es ist stockdunkel.'],
  ['Die Fabrik', 65, 'Das Förderband läuft falsch herum. Sammle die Zahnräder ein.'],
  ['Das Museum', 45, 'Vorsicht, Tintenkleckse halten Wache. Spring über sie hinweg.'],
  ['Der Bahnhof', 45, 'Wo sind die Schnipsel der Fahrkarte? Ein Karren fährt übers Gleis.'],
  ['Das Labor', 50, 'Hier zischt und blubbert es. Lauf nicht in den Dampf.'],
  ['Das Spukhaus', 35, 'Keine Leiter! Türen mit gleichem Zeichen gehören zusammen.'],
  ['Die Burg', 70, 'Die Zugbrücke fehlt. Dann musst du sie eben zeichnen.'],
  ['Die Raumstation', 50, 'Hier bist du federleicht. Spring über die Luken.'],
  ['Das Uhrwerk', 50, 'Alles tickt und hämmert. Bring das Werk in Gang.'],
  ['Der Radiergummi', 50, 'Das letzte Blatt. Der Radiergummi ist wütend und schneller als sonst!']
];
