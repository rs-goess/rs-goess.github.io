// Level 6 bis 15. Aufbau wie in raeume.js, Bausteine in bausteine.js, Rätsel in dialoge2.js.
// raetsel: Ding, das ein Rätsel in Großansicht öffnet. braucht: Nummer des Rätsels, das vorher gelöst sein muss.
function raetsel(s, nr, art, x, stock, frage, dialog, { braucht = null, fehlt = 'Nichts passiert. Hier fehlt noch etwas.', gib, satz, mehr = {} } = {}) {
  return { art, x, stock, an: () => s.geloest[nr], tot: () => braucht !== null && !s.geloest[braucht], frage: () => s.geloest[nr] ? null : frage,
    tun() { if (this.tot()) return s.sag(fehlt, true); s.zeig({ ...dialog, merk: this, gut: () => { if (gib) s.gib(gib); s.loese(nr); s.sag(satz); } }); }, ...mehr };
}
const naechstes = (s, ...l) => () => { const i = s.geloest.findIndex(g => !g), d = l[i < 0 ? 4 : i]; return typeof d === 'function' ? d() : d; };
const fangZiel = l => () => l.find(d => d.da);
const zahlenrad = (g, x, y, r, f = 0xb7c0cf) => { g.lineStyle(2, STIL.blass); maleZahnrad(g, x, y, r, f); };
const steine = (g, y0, y1, f) => { g.lineStyle(1.5, f); for (let y = y0, k = 0; y < y1; y += 26, k++) for (let x = 60 + (k % 2) * 28; x < 890; x += 56) if (g.z() > -.25) g.lineBetween(x, y, x + 34, y); };

RAEUME.push(
  // 6 Höhle: 1 Streichhölzer → 2 alle Fackeln → Licht, Wandbilder sichtbar ─┐  3 Runenpaare → Gitter zum zweiten Bild ─┴→ 4 Zahlenschloss
  s => {
    const zahl = [0, 0, 0, 0].map(() => zufall(2, 6)), brennt = new Set();
    const suche = verstecke(s, [{ x: 165, stock: 0, name: 'Steinhaufen', b: 62, h: 40 }, { x: 330, stock: 0, name: 'Eimer', b: 42, h: 46 }, { x: 800, stock: 1, name: 'Kiste', b: 60, h: 48 }], 'Streichhölzer', 'Streichhölzer! Jetzt alle vier Fackeln anzünden.');
    const fackeln = [[245, 0], [570, 0], [560, 1], [870, 1]].map(([x, stock], i) => ({ art: 'fackel', x, stock, an: () => brennt.has(i), licht: () => brennt.has(i), frage: () => brennt.has(i) ? null : 'Fackel anzünden',
      tun() { if (!s.tasche.includes('Streichhölzer')) return s.sag('Womit denn? Such erst Streichhölzer.', true); brennt.add(i); ton({ form: 'rauschen', dauer: .3 }); s.stille = 0; if (brennt.size === 4) { s.gib('Streichhölzer'); s.loese(1); s.sag('Alles hell! An den Wänden sind uralte Bilder.'); } else s.sag(`Fackel ${brennt.size} von 4 brennt.`); } }));
    const runen = raetsel(s, 2, 'runen', 440, 1, 'Runenstein ansehen', { art: 'paare' }, { satz: 'Der Stein glüht, das Gitter geht auf.' });
    const tuer = ausgang(s, 865, 'schlosstuer', 'Zahlenschloss ansehen', () => s.zeig({ art: 'schloss', loesung: zahl, gut: () => { s.loese(3); s.sag('Frische Luft! Raus hier.'); } })), hell = () => s.geloest[1];
    return {
      start: 80, leiter: 640, zahl, extra: zusatz(s, 'sprung', 1, 535, 0),
      dinge: [...suche, ...fackeln, runen, { art: 'bild', x: 745, stock: 0, formen: [0, 1], zahl, sichtbar: hell }, { art: 'bild', x: 150, stock: 1, formen: [2, 3], zahl, sichtbar: hell }, tuer],
      waende: [gitter(s, 2, 330, 1)], luecken: [{ stock: 0, x0: 410, x1: 495, art: 'wasser' }, { stock: 1, x0: 685, x1: 755, art: 'loch' }], dunkel: () => s.geloest[1] ? 0 : 140,
      naechstes: naechstes(s, () => suchZiel(suche), () => fackeln.find((_, i) => !brennt.has(i)), runen, tuer, tuer),
      kulisse(g) {
        waende(g, 0xb3a58f, 0xa8a08f); g.lineStyle(2, STIL.blass).fillStyle(0x8d8371, .8);
        for (const y of [56, 268]) for (let x = 70; x < 900; x += 52) { const h = 20 + (g.z() + .5) * 34; g.viel([[x, y], [x + 26 + g.z() * 10, y], [x + 12, y + h]]); }
        for (let i = 0; i < 9; i++) { const x = 90 + i * 98; g.viel(g.oval(x, 466, 70, 16, Math.PI, Math.PI * 2)); } g.lineStyle(2, 0xb9785a).strokeCircle(640, 330, 12).lineBetween(640, 342, 640, 368).lineBetween(640, 352, 622, 344).lineBetween(640, 352, 660, 340).lineBetween(530, 330, 560, 322).lineBetween(560, 322, 584, 332).lineBetween(534, 332, 530, 350).lineBetween(580, 334, 582, 350);
      },
      leben: [{ x: 500, y: 100, b: 60, h: 36, fassungen: 2, malen(g, i) { g.lineStyle(2, STIL.blei).fillStyle(0x6d6070).viel([[-4, 0], [-26, i ? -12 : 6], [-20, 6], [-10, 4], [0, 10], [10, 4], [20, 6], [26, i ? -12 : 6], [4, 0]]); }, tun(b, t, o) { o.zeig(Math.floor(t * 7) % 2); b.setPosition(480 + Math.sin(t * .7) * 300, 110 + Math.sin(t * 2.1) * 26); } }]
    };
  },
  // 7 Fabrik: 1 drei Zahnräder → 2 Stapelroboter → Bandschalter hat Strom → 3 Kiste übers Band → 4 Zahlenreihe
  s => {
    let rechts = false;
    const teile = sammle(s, [[170, 1, 130], [560, 1, 140], [690, 0, 130]], 'zahnrad', 'Zahnräder', 'Drei Zahnräder! Der Roboter oben braucht sie.');
    const robo = raetsel(s, 1, 'roboter', 810, 1, 'Stapelroboter ansehen', { art: 'hanoi', scheiben: 3 }, { braucht: 0, gib: 'Zahnräder', fehlt: 'Dem Roboter fehlen drei Zahnräder.', satz: 'Der Roboter arbeitet wieder. Der Bandschalter hat Strom!' });
    const schalter = { art: 'hebel', x: 385, stock: 1, tot: () => !s.geloest[1], an: () => rechts, frage: () => s.geloest[2] ? null : 'Förderband umschalten', tun() { if (!s.geloest[1]) return s.sag('Kein Strom. Erst muss der Roboter laufen.', true); rechts = !rechts; ton({ von: 200, bis: 500 }); s.sag(rechts ? 'Das Band läuft jetzt nach rechts. Schieb die Kiste drauf!' : 'Das Band läuft wieder nach links.'); s.stille = 0; } };
    const kiste = schiebekiste(s, 2, 235, 640, 'Die Kiste sitzt. Das Rolltor geht auf.');
    const pult = raetsel(s, 3, 'terminal', 795, 0, 'Prüfpult ansehen', { art: 'reihe', titel: 'Welche Nummer kommt als Nächstes vom Band?' }, { satz: 'Schichtende! Das Tor ist offen.', mehr: { zeichen: '1 2 ?' } });
    const tuer = ausgang(s, 868, 'tuer', 'Tor öffnen', () => s.sag('Zu. Das Prüfpult daneben steuert das Tor.', true));
    return {
      start: 90, leiter: 480, kiste, extra: zusatz(s, 'kraft', 2, 880, 1), dinge: [{ art: 'platte', x: 640, stock: 0, an: () => s.geloest[2] }, ...teile, robo, schalter, pult, tuer, kiste],
      waende: [gitter(s, 2, 735, 0)], luecken: [{ stock: 1, x0: 235, x1: 315, art: 'loch' }, { stock: 1, x0: 620, x1: 700, art: 'loch' }], baender: [{ stock: 0, x0: 300, x1: 560, v: () => rechts ? 70 : -90 }],
      naechstes: naechstes(s, fangZiel(teile), robo, () => rechts ? kiste : schalter, pult, tuer),
      kulisse(g) {
        waende(g, 0xc4ccd0, 0xd6cfc0); g.lineStyle(2, STIL.blass); for (const [x, y, r] of [[130, 130, 34], [184, 168, 22], [700, 120, 40], [764, 166, 24], [560, 340, 30], [250, 330, 38], [312, 366, 22]]) zahlenrad(g, x, y, r);
        g.fillStyle(0x8f9aa8).kasten(47, 70, 866, 12).kasten(47, 284, 866, 10).fillStyle(0xc98f7f).kasten(430, 82, 16, 60).kasten(330, 294, 14, 46).kasten(700, 294, 14, 70); fenster(g, 500, 100, 90, 60);
        for (let x = 60; x < 900; x += 40) g.lineStyle(4, 0xd9b45f).lineBetween(x, 462, x + 18, 452);
      },
      leben: [{ x: 600, y: 330, b: 60, h: 60, malen(g) { g.lineStyle(2, STIL.blass); maleZahnrad(g, 0, 0, 22, 0xd9b45f); }, tun(b, t) { b.setPosition(605, 352).setRotation(t * .8); } }]
    };
  },
  // 8 Museum: 1 Glühlampe → 2 Lichtstrahl → Lasertor aus → 3 Gemälde zusammensetzen → 4 Tresor
  s => {
    const suche = verstecke(s, [{ x: 165, stock: 0, name: 'Vase', b: 44, h: 60 }, { x: 700, stock: 0, name: 'Ritterhelm', b: 48, h: 46 }, { x: 860, stock: 1, name: 'Schirmständer', b: 40, h: 52 }], 'Lampe', 'Eine Lampe! Der Projektor unten hat keine.');
    const projektor = raetsel(s, 1, 'projektor', 625, 0, 'Projektor ansehen', { art: 'spiegel' }, { braucht: 0, gib: 'Lampe', fehlt: 'Dem Projektor fehlt eine Lampe.', satz: 'Volltreffer! Oben geht das Lasertor aus.' });
    const bild = raetsel(s, 2, 'gemaelde', 235, 1, 'Gemälde ansehen', { art: 'schiebe', bild: 'landschaft' }, { braucht: 1, satz: 'Wunderschön. Und hinter dem Bild klickt etwas am Tresor.' });
    const tresor = raetsel(s, 3, 'tresor', 110, 1, 'Tresor ansehen', { art: 'sudoku' }, { braucht: 2, fehlt: 'Der Tresor ist noch gesperrt. Vielleicht wegen des kaputten Bildes?', satz: 'Im Tresor lag der Schlüssel zum Ausgang!' });
    const tuer = ausgang(s, 868, 'tuer', 'Ausgang öffnen', () => s.sag('Zu. Der Schlüssel liegt bestimmt im Tresor.', true));
    return {
      start: 80, leiter: 775, extra: zusatz(s, 'leise', 1, 390, 0), dinge: [...suche, projektor, bild, tresor, tuer], waende: [{ ...gitter(s, 1, 680, 1), art: 'laser' }],
      waechter: [{ stock: 0, x0: 270, x1: 520, tempo: 85, zurueck: 85 }, { stock: 1, x0: 340, x1: 580, tempo: 95, zurueck: 725 }],
      naechstes: naechstes(s, () => suchZiel(suche), projektor, bild, tresor, tuer),
      kulisse(g) {
        waende(g, 0xd9c3b5, 0xc4cfd4); g.lineStyle(2, STIL.blass); g.fillStyle(0xc98f7f, .7).fillRect(47, 448, 866, 20);
        for (const [x, y, b, h, f] of [[320, 90, 70, 54, 0x9cc46a], [430, 84, 54, 70, 0x8f6aa8], [530, 92, 84, 52, 0x7fa8e8], [250, 300, 80, 56, 0xf08c7a], [480, 296, 60, 72, 0xd9b45f]]) g.fillStyle(0xb98f63).kasten(x, y, b, h).fillStyle(f, .8).kasten(x + 7, y + 7, b - 14, h - 14);
        for (const x of [390, 560]) g.fillStyle(0xf1ead8).kasten(x - 20, 420, 40, 48).fillEllipse(x, 402, 26, 34).strokeEllipse(x, 402, 26, 34);
        for (const x of [735, 790]) g.lineStyle(3, 0xd9b45f).lineBetween(x, 430, x, 466).strokeCircle(x, 427, 4); g.lineStyle(3, STIL.rot).zug([[735, 432], [762, 446], [790, 432]]);
      },
      leben: [{ x: 640, y: 120, b: 44, h: 60, malen(g) { g.lineStyle(2, STIL.blass).fillStyle(0xd9b45f).kasten(-16, -22, 32, 40).fillStyle(0xf6c8b0).fillCircle(0, -4, 9).strokeCircle(0, -4, 9); }, tun(b, t) { b.setPosition(640, 122).setRotation(Math.sin(t * 1.3) * .08); } }]
    };
  },
  // 9 Bahnhof: 1 drei Schnipsel → 2 Bahnhofsuhr → 3 Koffer auf die Platte → Schranke auf → 4 Gleisnummern nach Abfahrt
  s => {
    const nummern = mische([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), min = mische(Array.from({ length: 12 }, (_, i) => i * 5)).slice(0, 4).map((m, i) => m + 60 * (12 + (i * 7 + nummern[0]) % 5)), reihe = [0, 1, 2, 3].sort((a, b) => min[a] - min[b]), loesung = reihe.map(i => nummern[i]);
    const teile = sammle(s, [[230, 0, 145], [625, 0, 145], [755, 1, 145]], 'schnipsel', 'Fahrkarte', 'Die Fahrkarte ist komplett. Jetzt die Uhr stellen!');
    const uhr = raetsel(s, 1, 'standuhr', 822, 1, 'Bahnhofsuhr stellen', { art: 'uhr', satz: (n, m) => `Es ist ${n}. Dein Zug fährt in ${m} Minuten.\nStell die Uhr auf die Abfahrt.` }, { braucht: 0, gib: 'Fahrkarte', fehlt: 'Ohne Fahrkarte weißt du nicht, wann dein Zug fährt.', satz: 'Pünktlich! Die Gepäckwaage unten geht an.' });
    const kiste = schiebekiste(s, 2, 668, 790, 'Der Koffer ist verladen. Oben geht die Schranke auf.', 660); kiste.fest = () => s.geloest[2] || !s.geloest[1];
    let gelesen = false; const brett = { art: 'brett', x: 510, stock: 1, frage: () => 'Abfahrtstafel lesen', tun() { gelesen = true; s.stille = 0; s.zeig({ art: 'abfahrt', zeiten: min.map(m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} Uhr`) }); } };
    const tuer = ausgang(s, 868, 'schlosstuer', 'Bahnsteigsperre ansehen', () => s.zeig({ art: 'schloss', titel: 'Nummern der Züge, der früheste zuerst', wort: ['1.', '2.', '3.', '4.'], loesung, gut: () => { s.loese(3); s.sag('Bitte einsteigen!'); } }));
    return {
      start: 80, leiter: 700, kiste, zahl: loesung, extra: zusatz(s, 'tempo', 2, 75, 1, { ziel: [884, 1], zeit: 3.8 }),
      dinge: [{ art: 'platte', x: 790, stock: 0, an: () => s.geloest[2] }, ...teile, uhr, brett, ...nummern.map((zahl, nr) => ({ art: 'zug', x: 155 + nr * 88, stock: 1, nr, zahl })), tuer, kiste],
      waende: [gitter(s, 2, 610, 1)], luecken: [{ stock: 0, x0: 320, x1: 570, art: 'gleis' }], fahrer: [{ stock: 0, x0: 372, x1: 518, b: 92, tempo: 70 }],
      naechstes: naechstes(s, fangZiel(teile), uhr, kiste, () => gelesen ? tuer : brett, tuer),
      kulisse(g) {
        waende(g, 0xc9d3da, 0xddd2bd); g.lineStyle(2, STIL.blass).fillStyle(0x8f9aa8, .7).viel([[47, 56], [480, 92], [913, 56], [913, 74], [480, 112], [47, 74]]); for (let x = 90; x < 900; x += 90) g.lineBetween(x, 72, x, 100);
        g.fillStyle(0xfffdf6).fillCircle(330, 330, 24).strokeCircle(330, 330, 24).lineBetween(330, 330, 330, 314).lineBetween(330, 330, 342, 336); g.fillStyle(0x7f93ad).kasten(120, 300, 110, 30).schrift('Gleis 1', 175, 316, 22, 0xffffff); g.fillStyle(0xb98f63).kasten(620, 432, 60, 7).lineBetween(626, 439, 626, 466).lineBetween(674, 439, 674, 466);
        for (let x = 450; x < 560; x += 50) fenster(g, x, 296, 38, 60);
      },
      leben: [{ x: 0, y: 380, b: 160, h: 60, malen(g) { g.lineStyle(2, STIL.blass).fillStyle(0xc98f7f, .8).kasten(-70, -20, 96, 38).viel([[26, -20], [52, -4], [58, 18], [26, 18]]).fillStyle(0xc9dbe0); for (const x of [-60, -36, -12]) g.kasten(x, -12, 16, 14); }, tun(b, t) { const w = t % 16; b.setX(140 + w * 160).setVisible(w < 4.2); } }]
    };
  },
  // 10 Labor: 1 Messbecher → 2 Umfüllen → Tür zum Gang → 3 Klappe hinter dem Dampf → Tafel ─→ 4 Zeichenschloss
  s => {
    const w = mische([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), f = mische([0, 1, 2, 3]), zeilen = [[f[0], '+', f[0], w[f[0]] * 2], [f[0], '+', f[1], w[f[0]] + w[f[1]]], [f[1], '+', f[2], w[f[1]] + w[f[2]]], [f[2], '+', f[3], w[f[2]] + w[f[3]]]], formen = ['stern', 'mond', 'herz', 'quadrat'];
    const suche = verstecke(s, [{ x: 335, stock: 0, name: 'Bottich', b: 50, h: 50 }, { x: 450, stock: 0, name: 'Schublade', b: 64, h: 44 }, { x: 330, stock: 1, name: 'Kühlbox', b: 56, h: 46 }], 'Messbecher', 'Ein Messbecher! Am Mischtisch fehlt genau so einer.');
    const tisch = raetsel(s, 1, 'kolben', 565, 0, 'Mischtisch ansehen', { art: 'umfuellen' }, { braucht: 0, gib: 'Messbecher', fehlt: 'Ohne Messbecher geht hier nichts.', satz: 'Es dampft und zischt. Der Schalter oben hat jetzt Druck.' });
    const k = klappe(s, 2, 9, 440, 1, 765, 815, 1, () => !s.geloest[1]);
    let gelesen = false; const tafel = { art: 'formeln', x: 866, stock: 1, frage: () => 'Tafel lesen', tun() { gelesen = true; s.stille = 0; s.zeig({ art: 'formeln', zeilen, formen }); } };
    const tuer = ausgang(s, 868, 'schlosstuer', 'Zeichenschloss ansehen', () => s.zeig({ art: 'schloss', formen, loesung: w, titel: 'Welche Zahl hat jedes Zeichen?', gut: () => { s.loese(3); s.sag('Experiment geglückt. Raus hier!'); } }));
    return {
      start: 90, leiter: 200, zahl: w, extra: zusatz(s, 'zeichnen', 1, 100, 1), dinge: [...suche, tisch, k.schalter, k.rad, tafel, tuer],
      waende: [k.wand, takt(s, 550, 1, 'dampf', 2, 1.1), takt(s, 665, 1, 'dampf', 2, 1.1, 1.4)], tick: k.tick, neu: k.neu, zeilen,
      naechstes: naechstes(s, () => suchZiel(suche), tisch, () => s.figur.stock === 1 && s.figur.x > 765 ? k.rad : k.schalter, () => gelesen ? tuer : tafel, tuer),
      kulisse(g) {
        waende(g, 0xcfe0d8, 0xdcd8e6); g.lineStyle(1.4, STIL.blass); for (let x = 60; x < 912; x += 44) g.lineBetween(x, 400, x, 466); g.lineBetween(47, 400, 912, 400).lineBetween(47, 434, 912, 434);
        g.lineStyle(2, STIL.blass).fillStyle(0xb98f63).kasten(250, 340, 180, 8).kasten(640, 330, 160, 8); for (const [x, y, h, c] of [[270, 340, 30, 0x7fa8e8], [306, 340, 44, 0xf08c7a], [345, 340, 24, 0x9cc46a], [392, 340, 38, 0x8f6aa8], [665, 330, 40, 0x9cc46a], [710, 330, 26, 0xe8a040], [760, 330, 46, 0x7fa8e8]]) g.fillStyle(c, .8).viel([[x - 5, y - h], [x + 5, y - h], [x + 5, y - h * .6], [x + 14, y], [x - 14, y], [x - 5, y - h * .6]]);
        g.lineStyle(6, 0x8f9aa8).zug([[47, 84], [330, 84], [330, 110], [720, 110], [720, 84], [912, 84]]); g.lineStyle(2, STIL.blass).fillStyle(0xfffdf6).kasten(230, 130, 60, 76).lineBetween(240, 146, 280, 146).lineBetween(240, 160, 270, 160).lineBetween(240, 174, 278, 174);
      },
      leben: [{ x: 520, y: 330, b: 40, h: 90, malen(g) { g.lineStyle(2, STIL.blass).fillStyle(0x9cc46a); for (const [x, y, r] of [[-8, 20, 6], [6, 0, 8], [-4, -20, 5]]) g.fillCircle(x, y, r).strokeCircle(x, y, r); }, tun(b, t) { const w = t * .5 % 1; b.setPosition(700, 290 - w * 20).setAlpha(1 - w); } }]
    };
  },
  // 11 Spukhaus: keine Leiter, vier Türpaare. 1 Kerze → 2 Geheimschrift → 3 Kronleuchter → 4 Klopfgeist
  s => {
    // Abschnitte: 0 unten links, 1 unten Mitte, 2 unten rechts, 3 oben links, 4 oben rechts. Die Türen bilden immer eine Kette durch alle fünf.
    const orte = [[250], [385, 560], [690], [110, 335], [465, 700]], frei = orte.map(l => mische([...l])), kette = [0, ...mische([1, 3, 4]), 2], zeichen = mische([4, 5, 6, 7]);
    const portale = []; kette.slice(1).forEach((b, i) => { const a = kette[i], P = q => ({ art: 'portal', x: frei[q].pop(), stock: q > 2 ? 1 : 0, raum: q, form: zeichen[i], tun() { s.versetze(this.ziel.x, this.ziel.stock); if (++s.drehN === 12) erfolg('drehtuer'); }, frage: () => 'Durch die Spuktür gehen' }), u = P(a), v = P(b); u.ziel = v; v.ziel = u; portale.push(u, v); }); s.drehN = 0;
    const suche = verstecke(s, [{ x: 165, stock: 0, name: 'Sarg', b: 76, h: 40 }, { x: 475, stock: 0, name: 'Kessel', b: 56, h: 46 }, { x: 580, stock: 1, name: 'Uhrenkasten', b: 44, h: 84 }], 'Kerze', 'Eine Kerze! Jetzt siehst du viel weiter.');
    const buch = raetsel(s, 1, 'buch', 220, 1, 'Zauberbuch lesen', { art: 'geheim' }, { braucht: 0, fehlt: 'Zu dunkel zum Lesen. Du brauchst eine Kerze.', satz: 'Das Zauberwort! Irgendwo rasselt eine Kette.' });
    const winde = raetsel(s, 2, 'winde', 800, 1, 'Kronleuchter ansehen', { art: 'lichter', spalten: 3, an: lampen(3, 9, zufall(3, 4)) }, { braucht: 1, gib: 'Kerze', fehlt: 'Die Kette ist verhext. Es fehlt das Zauberwort.', satz: 'Festlich hell! Unten klopft es an der Wand.' });
    const geist = raetsel(s, 3, 'geist', 785, 0, 'Dem Klopfgeist zuhören', { art: 'morse' }, { braucht: 2, fehlt: 'Der Geist hat Angst im Dunkeln und sagt nichts.', satz: 'Der Geist freut sich und macht dir die Tür auf.' });
    const tuer = ausgang(s, 868, 'tuer', 'Haustür öffnen', () => s.sag('Verriegelt. Der Geist daneben hat den Schlüssel.', true)), feld = (x, stock) => stock ? (x < 400 ? 3 : 4) : x < 325 ? 0 : x < 625 ? 1 : 2;
    const zu = { offen: () => false, anteil: () => 0 };
    return {
      start: 80, leiter: null, dinge: [...portale, ...suche, buch, winde, geist, tuer], extra: zusatz(s, 'auge', 2, 885, 1), waende: [{ x: 325, stock: 0, ...zu }, { x: 625, stock: 0, ...zu }, { x: 400, stock: 1, ...zu }],
      dunkel: () => s.geloest[2] ? 0 : s.geloest[0] ? 230 : 125, portale, feld,
      naechstes() { const z = naechstes(s, () => suchZiel(suche), buch, winde, geist, tuer)(), a = kette.indexOf(feld(s.figur.x, s.figur.stock)), b = kette.indexOf(feld(z.x, z.stock)); return a === b ? z : portale[a < b ? a * 2 : a * 2 - 1]; },
      kulisse(g) {
        waende(g, 0xb9adc4, 0xb0b8b0); g.lineStyle(1.4, STIL.blass); for (let x = 70; x < 912; x += 34) g.lineBetween(x, 60, x, 250).lineBetween(x, 272, x, 452); g.lineStyle(2, STIL.blass).lineBetween(47, 236, 912, 236).lineBetween(47, 440, 912, 440);
        for (const [x, y] of [[150, 92], [640, 88], [100, 300], [520, 296]]) { g.fillStyle(0x3f3550).viel([[x - 20, y + 60], [x - 20, y + 14], [x, y - 6], [x + 20, y + 14], [x + 20, y + 60]]).fillStyle(STIL.marker).fillCircle(x + 6, y + 18, 7).lineBetween(x, y - 6, x, y + 60); }
        g.lineStyle(1.6, 0xf1ead8); for (const [x, y, q] of [[52, 58, 1], [908, 58, -1], [908, 270, -1]]) { for (let a = 0; a < 4; a++) g.lineBetween(x, y, x + q * Math.cos(a * .5) * 56, y + Math.sin(a * .5) * 56); for (const r of [20, 36, 50]) g.zug([0, 1, 2, 3].map(a => [x + q * Math.cos(a * .5) * r, y + Math.sin(a * .5) * r])); }
      },
      leben: [{ x: 500, y: 350, b: 50, h: 60, malen(g) { g.lineStyle(2, STIL.blass).fillStyle(0xf1ead8, .8).viel([[-16, 22], [-16, -8], [0, -24], [16, -8], [16, 22], [6, 14], [-4, 22]]).fillStyle(STIL.blei).fillCircle(-5, -6, 2.4).fillCircle(6, -6, 2.4); }, tun(b, t) { b.setPosition(480 + Math.sin(t * .37) * 330, 340 + Math.sin(t * 1.4) * 22).setAlpha(.35 + Math.sin(t) * .3); } }]
    };
  },
  // 12 Burg: 1 Zauberstift → 2 Brücke zeichnen → über den Graben; Wappenbuch oben → 3 Banner → Fallgitter → 4 Katapult oben
  s => {
    const bruecke = raetsel(s, 1, 'staffelei', 275, 0, 'Bauplan der Brücke ansehen', { art: 'strich' }, { braucht: 0, gib: 'Zauberstift', fehlt: 'Ein Bauplan für eine Brücke. Zum Zeichnen fehlt ein Zauberstift.', satz: 'Die gezeichnete Brücke ist echt! Lauf hinüber.' });
    const suche = verstecke(s, [{ x: 110, stock: 0, name: 'Heuhaufen', b: 70, h: 44 }, { x: 345, stock: 1, name: 'Truhe', b: 60, h: 40 }, { x: 735, stock: 1, name: 'Fass', b: 46, h: 58 }], 'Zauberstift', 'Ein Zauberstift! Was du damit zeichnest, wird echt.');
    const w = hebelfolge(s, 2, { art: 'banner', was: 'Banner', x: 585, schritt: 58, stock: 0, formen: ['stern', 'mond', 'blitz', 'herz'], namen: [['Der Stern', 'dem Stern', 'Stern'], ['Der Mond', 'dem Mond', 'Mond'], ['Der Blitz', 'dem Blitz', 'Blitz'], ['Das Herz', 'dem Herz', 'Herz']], tot: () => !s.geloest[1], totText: 'Die Seile sind noch fest.', satz: 'Trompeten! Das Katapult oben ist freigegeben.' });
    let gelesen = false; const buch = { art: 'buch', x: 885, stock: 1, an: () => gelesen, frage: () => 'Wappenbuch lesen', tun() { gelesen = true; s.stille = 0; s.zeig({ art: 'zettel', text: 'Die Banner des Königs:\n\n' + w.zettel }); } };
    const kata = raetsel(s, 3, 'katapult', 815, 1, 'Katapult ansehen', { art: 'waage', ...wiege() }, { braucht: 2, fehlt: 'Das Katapult ist gesperrt. Erst müssen die Banner stimmen.', satz: 'Wumms! Das Burgtor ist aufgeflogen.' });
    const tuer = ausgang(s, 868, 'tuer', 'Burgtor öffnen', () => s.sag('Verriegelt. Hier hilft nur etwas Großes, Schweres.', true));
    return {
      start: 65, leiter: 190, extra: zusatz(s, 'zeichnen', 2, 80, 1), dinge: [bruecke, ...suche, ...w.hebel, buch, kata, tuer], folge: w.folge, neu: w.neu,
      waende: [], luecken: [{ stock: 0, x0: 325, x1: 545, art: 'wasser', zu: () => s.geloest[1] }], waechter: [{ stock: 1, x0: 430, x1: 660, tempo: 100, zurueck: 270 }],
      naechstes: naechstes(s, () => suchZiel(suche), bruecke, () => gelesen ? w.naechster() : buch, kata, tuer),
      kulisse(g) {
        waende(g, 0xbfd3da, 0xcac3b4); steine(g, 280, 460, 0xa39c8d); wolke(g, 250, 90); wolke(g, 600, 80, 1.2); g.lineStyle(2, STIL.blass).fillStyle(0xb7b0a0);
        for (let x = 47; x < 900; x += 62) g.kasten(x, 214, 34, 48); for (const x of [470, 700]) g.fillStyle(0xb7b0a0).kasten(x - 34, 110, 68, 104).fillStyle(0xc98f7f).viel([[x - 42, 110], [x, 62], [x + 42, 110]]).fillStyle(0x3f4048).kasten(x - 7, 140, 14, 26);
        for (const x of [140, 440]) g.fillStyle(0x3f4048).viel([[x - 11, 360], [x - 11, 326], [x, 312], [x + 11, 326], [x + 11, 360]]);
      },
      leben: [{ x: 470, y: 80, b: 50, h: 30, fassungen: 2, malen(g, i) { g.lineStyle(2, STIL.blei).fillStyle(STIL.rot).viel([[-18, -10], [16, i ? -8 : -2], [-18, 6]]); }, tun(b, t, o) { o.zeig(Math.floor(t * 4) % 2); b.setPosition(489, 72); } }]
    };
  },
  // 13 Raumstation, wenig Schwerkraft: 1 drei Luftflaschen → 2 Andocken → 3 Sonnensegel → 4 Kabel
  s => {
    const teile = sammle(s, [[265, 0, 150], [120, 1, 165], [695, 0, 150]], 'luft', 'Luftflaschen', 'Genug Luft! Jetzt ans Steuerpult.');
    const pult = raetsel(s, 1, 'pult', 575, 1, 'Steuerpult ansehen', { art: 'irrgarten', was: 'das Raumschiff' }, { braucht: 0, gib: 'Luftflaschen', fehlt: 'Ohne Luft keine Konzentration. Sammle drei Flaschen.', satz: 'Angedockt! Das Sonnensegel klappt auf.' });
    const segel = raetsel(s, 2, 'segel', 860, 1, 'Sonnensegel ausrichten', { art: 'spiegel' }, { braucht: 1, fehlt: 'Das Segel ist noch eingeklappt.', satz: 'Sonnenstrom! Unten summt der Schaltkasten.' });
    const kasten = raetsel(s, 3, 'strom', 440, 0, 'Schaltkasten öffnen', { art: 'kabel' }, { braucht: 2, fehlt: 'Kein Strom vom Sonnensegel.', satz: 'Die Luftschleuse geht auf!' });
    const tuer = ausgang(s, 868, 'tuer', 'Luftschleuse öffnen', () => s.sag('Kein Strom. Das Kabel führt zum Schaltkasten.', true));
    return {
      start: 90, leiter: 480, schwer: .45, extra: zusatz(s, 'nase', 2, 70, 1), dinge: [...teile, pult, segel, kasten, tuer], waende: [],
      luecken: [{ stock: 0, x0: 185, x1: 345, art: 'all' }, { stock: 0, x0: 615, x1: 775, art: 'all' }, { stock: 1, x0: 215, x1: 375, art: 'loch' }, { stock: 1, x0: 645, x1: 790, art: 'loch' }],
      naechstes: naechstes(s, fangZiel(teile), pult, segel, kasten, tuer),
      kulisse(g) {
        waende(g, 0xc4c9dc, 0xb8c4d0); g.lineStyle(2, STIL.blass); for (const [x, y, r] of [[300, 140, 54], [720, 130, 58], [560, 350, 48], [120, 350, 42]]) { g.fillStyle(0x23264a).fillCircle(x, y, r).strokeCircle(x, y, r).fillStyle(0xffffff); for (let i = 0; i < 9; i++) g.fillCircle(x + g.z() * r * 1.3, y + g.z() * r * 1.3, 1.6); }
        g.fillStyle(0xe8a040).fillCircle(738, 118, 17).strokeCircle(738, 118, 17).lineStyle(3, 0xf6c8b0).lineBetween(708, 128, 768, 108); g.fillStyle(0x7fa8e8).fillCircle(552, 362, 20).fillStyle(0x9cc46a).fillEllipse(548, 358, 16, 9);
        g.lineStyle(2, STIL.blass).fillStyle(0x8f9aa8); for (let x = 60; x < 900; x += 105) g.kasten(x, 268, 70, 9).kasten(x, 57, 70, 9); for (let x = 420; x < 480; x += 14) g.fillStyle(x % 4 ? STIL.rot : STIL.marker).fillCircle(x, 100, 4);
      },
      leben: [{ x: 300, y: 140, b: 60, h: 50, malen(g) { g.lineStyle(2, STIL.blei).fillStyle(0xfffdf6).viel([[-18, 0], [-6, -10], [14, -6], [22, 0], [14, 6], [-6, 10]]).fillStyle(STIL.rot).viel([[-18, 0], [-28, -6], [-28, 6]]); }, tun(b, t) { b.setPosition(300 + Math.sin(t * .6) * 22, 140 + Math.cos(t * .45) * 14).setRotation(Math.sin(t * .6) * .4); } }]
    };
  },
  // 14 Uhrwerk: 1 Zahnrad → 2 Räderwerk → Wagen fährt über die Lücke → 3 Turmuhr → 4 Glockenspiel
  s => {
    const suche = verstecke(s, [{ x: 145, stock: 0, name: 'Werkzeugkasten', b: 62, h: 42 }, { x: 700, stock: 0, name: 'Ölfass', b: 48, h: 60 }, { x: 860, stock: 1, name: 'Schublade', b: 62, h: 44 }], 'Zahnrad', 'Ein Zahnrad! Das Räderwerk oben ist nicht vollständig.');
    const werk = raetsel(s, 1, 'raeder', 700, 1, 'Räderwerk ansehen', { art: 'raeder' }, { braucht: 0, gib: 'Zahnrad', fehlt: 'Im Räderwerk fehlt etwas Rundes mit Zähnen.', satz: 'Es dreht sich! Der Wagen über der Lücke fährt.' });
    const uhr = raetsel(s, 2, 'standuhr', 290, 1, 'Turmuhr stellen', { art: 'uhr', satz: (n, m) => `Als die Uhr stehen blieb, war es ${n}.\nSeitdem sind ${m} Minuten vergangen.` }, { braucht: 1, satz: 'Tick, tack! Die Glocken lassen sich läuten.' });
    const glocken = raetsel(s, 3, 'glocken', 120, 1, 'Glockenspiel spielen', { art: 'trommeln', folge: Array.from({ length: 5 }, () => zufall(0, 3)) }, { braucht: 2, fehlt: 'Die Glocken klemmen, solange die Uhr falsch geht.', satz: 'Ding, dang, dong! Unten springt die Tür auf.' });
    const tuer = ausgang(s, 868, 'tuer', 'Tür öffnen', () => s.sag('Sie öffnet sich nur beim richtigen Glockenschlag.', true));
    return {
      start: 80, leiter: 780, extra: zusatz(s, 'geduld', 2, 205, 1), dinge: [...suche, werk, uhr, glocken, tuer], waende: [takt(s, 500, 0, 'hammer', 1.9, 1), takt(s, 600, 0, 'hammer', 1.9, 1, 1.3)],
      baender: [{ stock: 0, x0: 210, x1: 430, v: () => -75 }], luecken: [{ stock: 1, x0: 360, x1: 620, art: 'loch' }], fahrer: [{ stock: 1, x0: 412, x1: 568, b: 92, tempo: 75, an: () => s.geloest[1] }],
      naechstes: naechstes(s, () => suchZiel(suche), werk, uhr, glocken, tuer),
      kulisse(g) {
        waende(g, 0xdccfae, 0xd2c4b4); for (const [x, y, r, f] of [[150, 340, 46, 0xd9b45f], [232, 380, 32, 0xb7c0cf], [620, 340, 50, 0xb98f63], [712, 330, 34, 0xd9b45f], [440, 130, 48, 0xb7c0cf], [524, 160, 30, 0xd9b45f], [800, 120, 40, 0xb98f63]]) zahlenrad(g, x, y, r, f);
        g.lineStyle(2, STIL.blass).fillStyle(0xfffdf6).fillCircle(400, 356, 36).strokeCircle(400, 356, 36).lineBetween(400, 356, 400, 330).lineBetween(400, 356, 418, 364);
      },
      leben: [{ x: 330, y: 330, b: 50, h: 130, malen(g) { g.lineStyle(3, STIL.blass).lineBetween(0, -60, 0, 40).fillStyle(STIL.marker).fillCircle(0, 48, 13).strokeCircle(0, 48, 13); }, tun(b, t) { b.setOrigin(.5, .04).setPosition(320, 290).setRotation(Math.sin(t * 2) * .3); } }]
    };
  },
  // 15 Radiergummi: 1 drei Fotoschnipsel → 2 eigenes Bild → 3 Kiste gegen das Band → 4 Tür zeichnen
  s => {
    const teile = sammle(s, [[290, 0, 150], [130, 1, 140], [870, 1, 150]], 'foto', 'Bildteile', 'Das bist ja du! Setz das Bild oben wieder zusammen.');
    const bild = raetsel(s, 1, 'rahmen', 520, 1, 'Zerrissenes Bild ansehen', { art: 'schiebe', bild: 'figur' }, { braucht: 0, gib: 'Bildteile', fehlt: 'Im Rahmen fehlen drei Teile.', satz: 'Du bist wieder ganz! Unten bleibt das Förderband stehen.' });
    const kiste = schiebekiste(s, 2, 690, 805, 'Die Kiste hält den Radiergummi auf Abstand. Zeichne dir jetzt eine Tür!', 688);
    const tuer = { art: 'zeichentuer', x: 868, stock: 0, tot: () => !s.geloest[2], offen: () => s.geloest[3], frage: () => s.geloest[3] ? 'Hinausgehen' : 'Tür zeichnen', tun() { if (s.geloest[3]) return s.raus(); if (!s.geloest[2]) { if (++s.geruettelt === 7) erfolg('tuer'); return s.sag('Der Radiergummi wischt hier alles sofort weg. Stell ihm etwas in den Weg.', true); } s.zeig({ art: 'strich', zug: ZUEGE[0], gut: () => { s.loese(3); s.sag('Eine echte Tür! Dahinter ist es hell. Lauf!'); } }); } };
    return {
      start: 75, leiter: 440, hast: 1.25, kiste, extra: zusatz(s, 'sprung', 3, 375, 1), dinge: [{ art: 'platte', x: 805, stock: 0, an: () => s.geloest[2] }, ...teile, bild, tuer, kiste], waende: [],
      luecken: [{ stock: 0, x0: 545, x1: 630, art: 'loch' }, { stock: 1, x0: 235, x1: 315, art: 'loch' }], waechter: [{ stock: 0, x0: 170, x1: 360, tempo: 90, zurueck: 75 }, { stock: 1, x0: 610, x1: 790, tempo: 110, zurueck: 470 }],
      baender: [{ stock: 0, x0: 700, x1: 780, v: () => s.geloest[1] ? 0 : -260 }],
      naechstes: naechstes(s, fangZiel(teile), bild, kiste, tuer, tuer),
      kulisse(g) {
        waende(g, 0xe9dfcf, 0xe9dfcf); g.lineStyle(1.1, 0xbcc8d0, .8); for (let y = 76; y < 466; y += 22) if (Math.abs(y - 265) > 6) g.lineBetween(47, y, 912, y); g.lineStyle(2, 0xc98f7f, .7).lineBetween(110, 57, 110, 466);
        g.lineStyle(2, STIL.blass).fillStyle(0xfffdf6); for (const [x, y, b] of [[230, 110, 150], [560, 90, 190], [160, 330, 170], [480, 380, 200], [650, 310, 130]]) g.viel(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [x + b / 2 + Math.cos(a) * b / 2 * (1 + g.z() * .3), y + 22 + Math.sin(a) * 24 * (1 + g.z() * .5)]; }), false);
        g.schrift('Escape The World', 700, 150, 30, STIL.blass).schrift('Level 100', 260, 312, 26, STIL.blass).schrift('Ende', 700, 380, 34, 0xc98f7f);
      },
      leben: [{ x: 700, y: 150, b: 120, h: 80, malen(g) { g.lineStyle(2.5, STIL.blass).fillStyle(0xe8a7a0).viel([[-46, -10], [30, -26], [44, 14], [-32, 30]]).lineBetween(-12, -17, 2, 23).lineBetween(14, 0, 22, -3).lineBetween(28, -4, 36, -7).lineBetween(16, 10, 34, 4); }, tun(b, t) { b.setPosition(600 + Math.sin(t * .8) * 220, 200 + Math.sin(t * 4) * 5).setRotation(Math.sin(t * 4) * .08); } }]
    };
  }
);
