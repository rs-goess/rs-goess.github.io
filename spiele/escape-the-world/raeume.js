// Jeder Raum ist eine Funktion, die Rätsel, Dinge, Wände und Kulisse als Daten liefert.
// s = Spielszene: s.geloest[0..3], s.tasche, s.loese(nr), s.sag(text), s.nimm(name), s.gib(name), s.zeig(dialog), s.falsch(), s.raus()
// Ding: art (Aussehen in dinge.js), x, stock (0 unten, 1 oben), frage() = Text am Knopf oder null, tun()
const FORMEN = ['dreieck', 'kreis', 'quadrat', 'kreuz'], NAMEN = ['Dreieck', 'Kreis', 'Quadrat', 'Kreuz'];
const zufall = (a, b) => Phaser.Math.Between(a, b), mische = l => Phaser.Utils.Array.Shuffle(l);

// Verstecke: genau eines enthält den Fund. Adlerauge streicht leere vorab durch.
function verstecke(s, orte, fund, fundText) {
  const voll = zufall(0, orte.length - 1);
  const leer = mische(orte.map((_, i) => i).filter(i => i !== voll)).slice(0, stand.punkte.auge);
  return orte.map((o, i) => ({
    ...o, art: 'versteck', offen: false, leer: leer.includes(i), voll: i === voll,
    frage() { return this.offen || this.leer ? null : `${this.name} durchsuchen`; },
    tun() {
      this.offen = true; s.gesucht = (s.gesucht || 0) + 1; if (i === voll && s.gesucht === 1) erfolg('riecher');
      if (i === voll) { s.nimm(fund); s.sag(fundText); s.loese(0); } else { ton({ von: 220, bis: 160 }); s.sag('Hier ist nichts.'); this.leer = true; }
    }
  }));
}
const suchZiel = l => l.find(d => !d.offen && !d.leer);

// Schalter öffnet eine Klappe auf Zeit, dahinter stellt ein Rad sie für immer fest.
function klappe(s, nr, sek, schalterX, schalterStock, wandX, radX, stock) {
  let rest = 0;
  const auf = () => s.geloest[nr] || rest > 0;
  return {
    schalter: { art: 'hebel', x: schalterX, stock: schalterStock, an: () => rest > 0 || s.geloest[nr], frage: () => s.geloest[nr] ? null : 'Schalter umlegen', tun() { rest = sek; ton({ von: 300, bis: 600 }); s.sag('Die Klappe ist offen, aber nicht lange. Lauf!'); } },
    rad: { art: 'rad', x: radX, stock, an: () => s.geloest[nr], frage: () => s.geloest[nr] ? null : 'Klappe feststellen', tun() { s.loese(nr); s.sag('Jetzt bleibt die Klappe offen.'); } },
    wand: { x: wandX, stock, offen: auf, anteil: () => s.geloest[nr] ? 0 : rest / sek },
    tick(dt) { if (rest > 0 && !s.geloest[nr]) { const alt = Math.ceil(rest); rest = Math.max(0, rest - dt); if (Math.ceil(rest) !== alt) ton({ von: 700, dauer: .05 }); } },
    neu() { rest = 0; }
  };
}
function schiebekiste(s, nr, start, ziel, satz) { return { art: 'kiste', x: start, stock: 0, start, ziel, fest: () => s.geloest[nr], amZiel() { s.loese(nr); s.sag(satz); } }; }
function ausgang(s, x, art, zuFrage, zu) { return { art, x, stock: 0, offen: () => s.geloest[3], frage: () => s.geloest[3] ? 'Hinausgehen' : zuFrage, tun() { if (s.geloest[3]) return s.raus(); if (++s.geruettelt === 7) erfolg('tuer'); zu(); } }; }
const gras = (g, y, f = 0x9db07a) => { g.lineStyle(1.5, f); for (let x = 52; x < 910; x += 11) g.lineBetween(x, y, x + g.z() * 6, y - 7 - g.z() * 6); };
const fenster = (g, x, y, b, h) => { g.lineStyle(2, STIL.blass).fillStyle(0xc9dbe0, .8).kasten(x, y, b, h).lineBetween(x + b / 2, y, x + b / 2, y + h).lineBetween(x, y + h / 2, x + b, y + h / 2); };
const wolke = (g, x, y, m = 1) => { g.fillStyle(0xe3e8e6).lineStyle(1.8, STIL.blass); for (const [a, b, c] of [[-22, 4, 30], [22, 4, 30], [0, -3, 42]]) g.fillEllipse(x + a * m, y + b * m, c * m, 24 * m).bogen(x + a * m, y + b * m, c * m, 24 * m, 3.1, 6.3); g.lineBetween(x - 36 * m, y + 14 * m, x + 36 * m, y + 14 * m); };

const RAEUME = [
  // 1 Glühbirne → 2 Lampe zeigt Bild ─┐
  // 3 Schalter und Klappe → Bild ─────┴→ 4 Zahlenschloss
  s => {
    const zahl = FORMEN.map(() => zufall(2, 6)), k = klappe(s, 2, 4, 850, 1, 330, 225, 1);
    const suche = verstecke(s, [
      { x: 190, stock: 0, name: 'Kommode', b: 70, h: 56 }, { x: 330, stock: 0, name: 'Regal', b: 56, h: 96 }, { x: 720, stock: 0, name: 'Karton', b: 60, h: 42 }
    ], 'Glühbirne', 'Eine Glühbirne! Ab in die Tasche.');
    const lampe = { art: 'lampe', x: 435, stock: 0, an: () => s.geloest[1], frage: () => s.geloest[1] ? null : 'Lampe untersuchen',
      tun() { if (!s.tasche.includes('Glühbirne')) return s.sag('In der Lampe fehlt die Glühbirne.', true); s.gib('Glühbirne'); s.loese(1); s.sag('Licht! Schau dir das Bild genau an.'); } };
    const tuer = ausgang(s, 860, 'schlosstuer', 'Zahlenschloss ansehen', () => s.zeig({ art: 'schloss', loesung: zahl, gut: () => { s.loese(3); s.sag('Die Tür ist offen. Raus hier!'); } }));
    return {
      titel: 'Das Zimmer', start: 90, leiter: 600, zahl,
      dinge: [...suche, lampe, { art: 'bild', x: 508, stock: 0, formen: [0, 1], zahl, sichtbar: () => s.geloest[1] }, k.schalter, k.rad,
        { art: 'bild', x: 120, stock: 1, formen: [2, 3], zahl, sichtbar: () => true }, tuer],
      waende: [k.wand], tick: k.tick, neu: k.neu,
      naechstes: () => !s.geloest[0] ? suchZiel(suche) : !s.geloest[1] ? lampe : !s.geloest[2] ? (s.figur.stock === 1 && s.figur.x < 330 ? k.rad : k.schalter) : tuer,
      kulisse(g) {
        g.fillStyle(0xe9cfae, .45).fillRect(47, 56, 866, 208).fillStyle(0xcfd9c4, .45).fillRect(47, 267, 866, 202);
        g.lineStyle(1.3, 0xc4a888); for (let x = 70; x < 910; x += 40) g.lineBetween(x, 60, x, 252);
        g.lineStyle(2, STIL.blass).lineBetween(47, 250, 913, 250).lineBetween(47, 456, 913, 456);
        fenster(g, 690, 300, 96, 74); g.fillStyle(0xc98f7f).viel([[676, 292], [706, 292], [690, 382], [676, 382]]).viel([[800, 292], [770, 292], [786, 382], [800, 382]]);
        g.fillStyle(0x9fb0bd).kasten(400, 205, 180, 34).fillStyle(0xf1ead8).kasten(404, 188, 44, 20).fillStyle(0x9a7d5c).kasten(392, 170, 10, 92).kasten(580, 190, 10, 72);
        g.fillStyle(0xf1ead8).fillCircle(700, 125, 27).strokeCircle(700, 125, 27).lineBetween(700, 125, 700, 106).lineBetween(700, 125, 713, 131);
        g.fillStyle(0xd9b45f).kasten(440, 85, 92, 62).lineBetween(448, 138, 474, 104).lineBetween(474, 104, 490, 124).lineBetween(490, 124, 506, 110).lineBetween(506, 110, 526, 138);
        g.fillStyle(0xb9785a, .7).fillEllipse(470, 466, 270, 12).strokeEllipse(470, 466, 270, 12);
      },
      leben: [                                             // schlafende Katze auf dem Bett, Uhrpendel
        { x: 520, y: 193, b: 70, h: 34, malen(g) { g.lineStyle(2, STIL.blei).fillStyle(0xd99a5b).viel(g.oval(0, 6, 48, 22)).viel(g.oval(-20, 3, 18, 16)).viel([[-27, -3], [-26, -11], [-20, -5]]).viel([[-19, -5], [-14, -11], [-13, -2]]).lineBetween(-25, 4, -21, 5).bogen(20, 8, 24, 12, -1, 2.4); }, tun(b, t) { b.setScale(1 / SCHARF, (1 + Math.sin(t * 2) * .05) / SCHARF); } },
        { x: 700, y: 158, b: 30, h: 60, malen(g) { g.lineStyle(2, STIL.blass).lineBetween(0, -26, 0, 12).fillStyle(STIL.marker).fillCircle(0, 17, 6).strokeCircle(0, 17, 6); }, tun(b, t) { b.setOrigin(.5, .05).setY(150).setRotation(Math.sin(t * 2.6) * .28); } }]
    };
  },
  // 1 Schlüssel → Spind mit Zettel ─┐
  // 2 Kiste auf die Platte → Strom ─┴→ 3 Hebelfolge → Gitter auf → 4 Lichterreihe
  s => {
    const folge = [2, 1, 0, 3];                          // Quadrat, Kreis, Dreieck, Kreuz (folgt eindeutig aus dem Zettel)
    let gezogen = [], gelesen = false;
    const suche = verstecke(s, [
      { x: 110, stock: 0, name: 'Pult', b: 80, h: 52 }, { x: 120, stock: 1, name: 'Bücherregal', b: 60, h: 100 }, { x: 330, stock: 1, name: 'Papierkorb', b: 34, h: 40 }
    ], 'Schlüssel', 'Ein kleiner Schlüssel. Wo passt der?');
    const spind = { art: 'spind', x: 420, stock: 1, offen: () => gelesen, frage: () => gelesen ? 'Zettel lesen' : 'Spind öffnen',
      tun() {
        if (!gelesen && !s.tasche.includes('Schlüssel')) return s.sag('Abgeschlossen. Hier fehlt ein Schlüssel.', true);
        if (!gelesen) { s.gib('Schlüssel'); gelesen = true; ton({ von: 500, bis: 800 }); s.stille = 0; }
        s.zeig({ art: 'zettel', text: 'Die vier Hebel:\n\nDas Kreuz kommt zuletzt.\nDer Kreis kommt direkt nach dem Quadrat.\nDas Dreieck kommt nicht zuerst.' });
      } };
    const kiste = schiebekiste(s, 1, 390, 600, 'Die Platte rastet ein. Oben summt es, die Hebel haben Strom.');
    const hebel = FORMEN.map((f, i) => ({ art: 'hebel', form: f, x: 530 + i * 56, stock: 1, an: () => s.geloest[2] || gezogen.includes(i), tot: () => !s.geloest[1],
      frage: () => s.geloest[2] || gezogen.includes(i) ? null : `Hebel ${NAMEN[i]} ziehen`,
      tun() {
        if (!s.geloest[1]) return s.sag('Nichts passiert. Der Hebel hat keinen Strom.', true);
        gezogen.push(i); ton({ von: 300 + gezogen.length * 80 });
        if (gezogen.length < 4) return;
        if (gezogen.every((h, n) => h === folge[n])) { s.loese(2); s.sag('Das Gitter geht auf.'); } else { s.falsch(); s.sag('Falsche Reihenfolge, alle Hebel springen zurück.'); }
        gezogen = [];
      } }));
    const tafel = { art: 'tafel', x: 865, stock: 1, an: () => s.geloest[3], frage: () => s.geloest[3] ? null : 'Lichterkasten ansehen',
      tun() { s.zeig({ art: 'lichter', spalten: 4, an: [0, 1, 0, 1], gut: () => { s.loese(3); s.sag('Unten klickt die Tür. Schnell hin!'); } }); } };
    const tuer = ausgang(s, 860, 'tuer', 'Tür öffnen', () => s.sag('Zu. Ein Kabel führt nach oben zum Lichterkasten.', true));
    return {
      titel: 'Das Schulhaus', start: 185, leiter: 240, kiste,
      dinge: [{ art: 'platte', x: 600, stock: 0, an: () => s.geloest[1] }, ...suche, spind, ...hebel, tafel, tuer, kiste],
      waende: [{ x: 775, stock: 1, offen: () => s.geloest[2], anteil: () => 0 }],
      tick() {}, neu() { gezogen = []; if (!s.geloest[1]) kiste.x = kiste.start; },
      naechstes: () => !s.geloest[0] ? suchZiel(suche) : !gelesen ? spind : !s.geloest[1] ? kiste : !s.geloest[2] ? hebel[folge.find(h => !gezogen.includes(h))] : !s.geloest[3] ? tafel : tuer,
      kulisse(g) {
        g.fillStyle(0xd8dcc6, .5).fillRect(47, 56, 866, 208).fillStyle(0xe6d7a8, .45).fillRect(47, 267, 866, 202);
        g.fillStyle(0x7d9a86, .9).lineStyle(2.5, 0x9a7d5c).kasten(420, 292, 250, 104).fillStyle(0x9a7d5c).kasten(420, 396, 250, 7);
        g.lineStyle(2, 0xf1ead8).lineBetween(445, 325, 530, 325).lineBetween(445, 345, 505, 345).strokeCircle(605, 338, 24).lineBetween(605, 338, 622, 321);
        fenster(g, 705, 298, 84, 70); fenster(g, 180, 86, 96, 66);
        g.lineStyle(2, STIL.blass).lineBetween(500, 96, 740, 96); for (let x = 530; x < 730; x += 56) g.lineBetween(x, 96, x, 116);
        g.fillStyle(0xb98f63).kasten(470, 428, 80, 8).kasten(690, 428, 80, 8).lineBetween(480, 436, 474, 468).lineBetween(540, 436, 546, 468).lineBetween(700, 436, 694, 468).lineBetween(760, 436, 766, 468);
        g.lineStyle(1.3, STIL.blass); for (let x = 60; x < 910; x += 50) g.lineBetween(x, 258, x + 28, 258);
        g.fillStyle(0xc98f7f).kasten(330, 90, 44, 56).fillStyle(0x7f93ad).kasten(382, 100, 36, 44);
      },
      leben: [{ x: 0, y: 0, b: 50, h: 30, malen(g) { g.lineStyle(2, STIL.blei).fillStyle(0xfffdf6).viel([[-20, -4], [21, 0], [-14, 10], [-9, 2]]).lineBetween(-9, 2, 21, 0); }, tun(b, t) { const w = t * .55, r = Math.cos(w) > 0; b.setPosition(480 + Math.sin(w) * 380, 290 + Math.sin(t * 1.7) * 16).setFlipX(!r).setRotation(Math.sin(t * 1.7 + 1) * .2); } }]
    };
  },
  // 1 Sicherung → 2 Kabel im Stromkasten → Hausnummern leuchten ─┐
  // 3 Schalter oben, Klappe unten → Schild „klein bis groß“ ─────┴→ 4 Zahlenschloss
  s => {
    const nummern = mische([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), hoch = mische([62, 82, 102, 124]), k = klappe(s, 2, 8, 110, 1, 745, 798, 0);
    const loesung = [62, 82, 102, 124].map(h => nummern[hoch.indexOf(h)]);
    const suche = verstecke(s, [
      { x: 150, stock: 0, name: 'Mülltonne', b: 46, h: 60 }, { x: 235, stock: 0, name: 'Briefkasten', b: 40, h: 74 }, { x: 520, stock: 1, name: 'Blumenkasten', b: 78, h: 34 }, { x: 850, stock: 1, name: 'Taubenschlag', b: 60, h: 80 }
    ], 'Sicherung', 'Eine Sicherung. Die gehört in einen Stromkasten.');
    const kasten = { art: 'strom', x: 380, stock: 1, an: () => s.geloest[1], frage: () => s.geloest[1] ? null : 'Stromkasten öffnen',
      tun() { if (!s.tasche.includes('Sicherung')) return s.sag('Im Stromkasten fehlt eine Sicherung.', true); s.zeig({ art: 'kabel', gut: () => { s.gib('Sicherung'); s.loese(1); s.sag('Unten in der Straße gehen die Lichter an.'); } }); } };
    const tuer = ausgang(s, 865, 'schlosstuer', 'Zahlenschloss ansehen', () => s.zeig({ art: 'schloss', haeuser: true, loesung, gut: () => { s.loese(3); s.sag('Offen! Weiter, raus aus der Stadt!'); } }));
    return {
      titel: 'Die Stadt', start: 80, leiter: 640, zahl: loesung,
      dinge: [...nummern.map((n, i) => ({ art: 'haus', x: 330 + i * 72, stock: 0, h: hoch[i], nr: n, sichtbar: () => s.geloest[1] })), ...suche, kasten, k.schalter, k.rad, tuer],
      waende: [k.wand], tick: k.tick, neu: k.neu,
      naechstes: () => !s.geloest[0] ? suchZiel(suche) : !s.geloest[1] ? kasten : !s.geloest[2] ? (s.figur.stock === 0 && s.figur.x > 745 ? k.rad : k.schalter) : tuer,
      kulisse(g) {
        g.fillStyle(0xbfd3da, .55).fillRect(47, 56, 866, 208).fillStyle(0xaab8bd, .5).fillRect(47, 267, 866, 202);
        wolke(g, 220, 100, 1.2); wolke(g, 640, 88); wolke(g, 780, 130, .8);
        g.lineStyle(1.8, STIL.blass);
        for (const [x, b, h, f] of [[180, 70, 88, 0xc9a08c], [262, 54, 120, 0xb7b39a], [440, 60, 100, 0xa7b3bd], [570, 44, 76, 0xc9a08c], [690, 80, 116, 0xb7b39a]]) { g.fillStyle(f, .8).kasten(x, 262 - h, b, h); for (let u = x + 9; u < x + b - 12; u += 18) for (let v = 270 - h; v < 246; v += 24) g.strokeRect(u, v, 9, 12); }
        g.fillStyle(0x8f8f8c, .6).fillRect(47, 450, 866, 18); for (let x = 70; x < 900; x += 60) g.lineStyle(2.5, 0xf1ead8).lineBetween(x, 460, x + 28, 460);
        g.lineStyle(2.5, STIL.blass).lineBetween(700, 450, 700, 320).lineBetween(700, 320, 676, 326).fillStyle(0xe0c67a).fillEllipse(672, 330, 20, 12);
      },
      leben: [
        { x: 0, y: 443, b: 110, h: 50, malen(g) { g.lineStyle(2, STIL.blass).fillStyle(0xc98f7f, .8).viel([[-46, 12], [-46, -4], [-26, -6], [-14, -20], [18, -20], [30, -4], [46, 0], [46, 12]]).fillStyle(0xc9dbe0).kasten(-12, -16, 13, 11).kasten(5, -16, 12, 11).fillStyle(0x5a5a5e).fillCircle(-26, 13, 8).strokeCircle(-26, 13, 8).fillCircle(27, 13, 8).strokeCircle(27, 13, 8); }, tun(b, t) { const w = t % 14; b.setX(w < 5 ? 105 + w * 150 : -200).setVisible(w < 5 && b.x > 100 && b.x < 860); } },
        { x: 500, y: 84, b: 90, h: 44, fassungen: 2, malen(g, i) { g.lineStyle(2, STIL.blei); for (const [x, y] of [[-24, 4], [0, -8], [24, 6]]) g.lineBetween(x - 9, y - (i ? 6 : -3), x, y).lineBetween(x, y, x + 9, y - (i ? 6 : -3)); }, tun(b, t, o) { o.zeig(Math.floor(t * 4) % 2); b.setPosition(110 + (t * 34) % 740, 86 + Math.sin(t) * 9); } }]
    };
  },
  // 1 Schaufel → 2 richtiger Sandhügel (Schatzkarte) → Edelstein ─┐
  // 3 Trommeln nachspielen → Gitter auf ──────────────────────────┴→ 4 Waage ausgleichen → Floß
  s => {
    let gegraben = [];
    const suche = verstecke(s, [
      { x: 170, stock: 0, name: 'Fass', b: 46, h: 58 }, { x: 110, stock: 1, name: 'Truhe', b: 64, h: 44 }, { x: 490, stock: 1, name: 'Korb', b: 44, h: 36 }
    ], 'Schaufel', 'Eine Schaufel! Irgendwo hier liegt etwas vergraben.');
    const karte = { art: 'karte', x: 220, stock: 1, frage: () => s.geloest[1] ? null : 'Schatzkarte lesen',
      tun() { s.zeig({ art: 'zettel', text: 'Vier Sandhügel, ein Schatz.\n\nEr liegt nicht ganz außen.\nRechts neben ihm liegt\nkein Hügel mit Muschel.' }); } };
    const huegel = [0, 1, 2, 3].map(i => ({ art: 'huegel', x: 430 + i * 86, stock: 0, muschel: i === 2, loch: () => gegraben.includes(i), frage: () => s.geloest[1] || gegraben.includes(i) ? null : 'Hier graben',
      tun() {
        if (!s.tasche.includes('Schaufel')) return s.sag('Mit bloßen Händen? Such erst eine Schaufel.', true);
        gegraben.push(i); if (gegraben.length === 3 && i !== 2) erfolg('maulwurf'); ton({ form: 'rauschen', dauer: .25 });
        if (i === 2) { s.gib('Schaufel'); s.nimm('Edelstein'); s.loese(1); s.sag('Ein schwerer Edelstein! Wozu der wohl gut ist?'); } else { s.falsch(); s.strafe(10); s.sag('Nur Sand, und das Graben hat Zeit gekostet.'); }
      } }));
    const trommeln = { art: 'trommeln', x: 600, stock: 1, an: () => s.geloest[2], frage: () => s.geloest[2] ? null : 'Trommeln spielen',
      tun() { s.zeig({ art: 'trommeln', folge: Array.from({ length: 5 }, () => zufall(0, 3)), gut: () => { s.loese(2); s.sag('Das Gitter hört auf den Rhythmus und geht auf.'); } }); } };
    const waage = { art: 'waage', x: 820, stock: 1, an: () => s.geloest[3], frage: () => s.geloest[3] ? null : 'Waage ansehen',
      tun() { if (!s.tasche.includes('Edelstein')) return s.sag('Die linke Schale ist leer. Da gehört etwas Schweres hinein.', true); s.zeig({ art: 'waage', steine: [2, 3, 4, 6, 9], ziel: 14, gut: () => { s.gib('Edelstein'); s.loese(3); s.sag('Im Gleichgewicht. Unten löst sich das Seil vom Floß!'); } }); } };
    const floss = ausgang(s, 850, 'floss', 'Floß losmachen', () => s.sag('Das Seil läuft nach oben zur Waage. So geht es nicht los.', true));
    return {
      titel: 'Die Insel', start: 80, leiter: 330,
      dinge: [...suche, karte, ...huegel, trommeln, waage, floss],
      waende: [{ x: 715, stock: 1, offen: () => s.geloest[2], anteil: () => 0 }], tick() {}, neu() {},
      naechstes: () => !s.geloest[0] ? suchZiel(suche) : !s.geloest[1] ? huegel[2] : !s.geloest[2] ? trommeln : !s.geloest[3] ? waage : floss,
      kulisse(g) {
        g.fillStyle(0xbfd9dc, .6).fillRect(47, 56, 866, 208).fillStyle(0xe8d3a0, .6).fillRect(47, 267, 866, 202);
        g.fillStyle(0xe6b84f, .8).lineStyle(2, STIL.blass).fillCircle(760, 104, 27).strokeCircle(760, 104, 27);
        g.fillStyle(0x7fa9b5, .7).fillRect(47, 200, 866, 62); g.lineStyle(1.8, 0xf1ead8); for (let i = 0; i < 26; i++) g.lineBetween(60 + i * 33, 214 + (i % 3) * 16, 80 + i * 33, 214 + (i % 3) * 16);
        wolke(g, 420, 92, 1.1); wolke(g, 180, 80, .8);
        for (const [x, y, h] of [[270, 262, 120], [660, 468, 150], [400, 262, 90]]) {
          g.fillStyle(0xa98660).lineStyle(2, STIL.blass).viel([[x - 6, y], [x + 7, y], [x + 16, y - h], [x + 8, y - h]]);
          g.fillStyle(0x86a06c); for (const a of [-2.9, -2.3, -.9, -.3, .3, 2.8]) g.viel([[x + 12, y - h], [x + 12 + Math.cos(a) * 28, y - h + Math.sin(a) * 18 - 9], [x + 12 + Math.cos(a) * 56, y - h + Math.sin(a) * 26 + 10], [x + 12 + Math.cos(a) * 26, y - h + Math.sin(a) * 12 + 2]]);
        }
        g.fillStyle(0x7fa9b5, .7).viel([[770, 468], [800, 446], [912, 440], [912, 468]], false);
        gras(g, 262);
      },
      leben: [
        { x: 560, y: 205, b: 80, h: 60, malen(g) { g.lineStyle(2, STIL.blei).fillStyle(0xb98f63).viel([[-28, 6], [28, 6], [18, 18], [-18, 18]]).fillStyle(0xfffdf6).viel([[-2, 2], [-2, -26], [20, 2]]).fillStyle(0xc98f7f).viel([[-6, 2], [-6, -18], [-22, 2]]); }, tun(b, t) { b.setPosition(560 + Math.sin(t * .13) * 130, 200 + Math.sin(t * 1.5) * 3).setRotation(Math.sin(t * 1.5) * .06); } },
        { x: 700, y: 455, b: 50, h: 34, fassungen: 2, malen(g, i) { g.lineStyle(2, STIL.blei).fillStyle(0xd0604a).viel(g.oval(0, 4, 24, 15)); for (const s of [-1, 1]) g.lineBetween(s * 11, 6, s * 17, i ? 12 : 9).lineBetween(s * 9, 9, s * 13, i ? 11 : 14).lineBetween(s * 10, 0, s * 17, i ? -7 : -4).fillCircle(s * 18, i ? -9 : -6, 3.5).lineBetween(s * 4, -3, s * 4, -8); }, tun(b, t, o) { o.zeig(Math.floor(t * 7) % 2); b.setX(560 + Math.sin(t * .5) * 170); } }]
    };
  },
  // 1 Bleistift ───────────────────────┐
  // 2 Kiste auf die Platte → Gitter auf ┴→ 3 Haus in einem Zug zeichnen → Strom → 4 Lichterfeld → Blattrand
  s => {
    const suche = verstecke(s, [
      { x: 120, stock: 0, name: 'Mäppchen', b: 84, h: 34 }, { x: 120, stock: 1, name: 'Heftstapel', b: 72, h: 60 }, { x: 390, stock: 1, name: 'Anspitzer', b: 46, h: 40 }, { x: 540, stock: 1, name: 'Farbkasten', b: 74, h: 30 }
    ], 'Bleistift', 'Ein Bleistift! Damit kann man sich selbst weiterhelfen.');
    const kiste = schiebekiste(s, 1, 380, 590, 'Die Platte rastet ein, oben geht das Gitter auf.');
    const staffelei = { art: 'staffelei', x: 820, stock: 1, an: () => s.geloest[2], frage: () => s.geloest[2] ? null : 'Zeichnung ansehen',
      tun() { if (!s.tasche.includes('Bleistift')) return s.sag('Ein halb fertiges Haus. Zum Zeichnen fehlt ein Bleistift.', true); s.zeig({ art: 'strich', gut: () => { s.gib('Bleistift'); s.loese(2); s.sag('Im gezeichneten Haus geht Licht an. Unten flackert es auch.'); } }); } };
    const feld = { art: 'feld', x: 740, stock: 0, an: () => s.geloest[3], tot: () => !s.geloest[2], frage: () => s.geloest[3] ? null : 'Lichterfeld ansehen',
      tun() { if (!s.geloest[2]) return s.sag('Dunkel. Hier fehlt noch Strom.', true); s.zeig({ art: 'lichter', spalten: 3, an: [0, 1, 1, 1, 0, 1, 1, 1, 0], gut: () => { s.loese(3); s.sag('Das Papier reißt auf. Dahinter ist die echte Welt!'); } }); } };
    const rand = ausgang(s, 865, 'riss', 'Blattrand untersuchen', () => s.sag('Hier ist das Blatt zu Ende. Noch hält das Papier.', true));
    return {
      titel: 'Der Blattrand', start: 250, leiter: 250, kiste,
      dinge: [{ art: 'platte', x: 590, stock: 0, an: () => s.geloest[1] }, ...suche, staffelei, feld, rand, kiste],
      waende: [{ x: 700, stock: 1, offen: () => s.geloest[1], anteil: () => 0 }], tick() {}, neu() { if (!s.geloest[1]) kiste.x = kiste.start; },
      naechstes: () => !s.geloest[1] && s.geloest[0] ? kiste : !s.geloest[0] ? suchZiel(suche) : !s.geloest[2] ? staffelei : !s.geloest[3] ? feld : rand,
      kulisse(g) {
        g.lineStyle(1.2, 0xa9bccb, .9); for (let x = 60; x < 912; x += 18) g.lineBetween(x, 57, x, 468); for (let y = 66; y < 468; y += 18) g.lineBetween(47, y, 912, y);
        g.lineStyle(2, 0xc98f7f).lineBetween(690, 57, 690, 468);
        g.lineStyle(2, STIL.blass).fillStyle(0xe6b84f, .8).fillCircle(330, 105, 24).strokeCircle(330, 105, 24); for (let a = 0; a < 6.2; a += .7) g.lineBetween(330 + Math.cos(a) * 32, 105 + Math.sin(a) * 32, 330 + Math.cos(a) * 44, 105 + Math.sin(a) * 44);
        g.fillStyle(0xc98f7f, .8).viel([[430, 380], [480, 330], [530, 380]]).fillStyle(0xe6d7a8).kasten(440, 380, 80, 70).fillStyle(0x9a7d5c).kasten(470, 410, 20, 40);
        g.fillStyle(0x86a06c, .8).fillCircle(640, 350, 32).strokeCircle(640, 350, 32).fillStyle(0xa98660).kasten(634, 382, 12, 68);
        g.schrift('Mathe  S. 47  Nr. 3', 560, 90, 24, STIL.blass).schrift('Hausi!!', 500, 128, 24, 0xc98f7f).schrift('2D Spiel', 340, 330, 26, STIL.blass);
        g.strokeRect(150, 296, 54, 54).lineBetween(168, 296, 168, 350).lineBetween(186, 296, 186, 350).lineBetween(150, 314, 204, 314).lineBetween(150, 332, 204, 332).schrift('X', 159, 305, 16, STIL.blass).schrift('O', 177, 323, 16, STIL.blass).schrift('X', 195, 341, 16, STIL.blass);
      },
      leben: [
        { x: 600, y: 180, b: 60, h: 44, fassungen: 2, malen(g, i) { const w = i ? 8 : 17; g.lineStyle(2, STIL.blei).fillStyle(0x8f6aa8).viel(g.oval(-w * .6, -5, w, 17)).viel(g.oval(w * .6, -5, w, 17)).fillStyle(0xd99a5b).viel(g.oval(-w * .5, 8, w * .8, 12)).viel(g.oval(w * .5, 8, w * .8, 12)).lineBetween(0, -12, 0, 13).lineBetween(0, -12, -5, -19).lineBetween(0, -12, 5, -19); }, tun(b, t, o) { o.zeig(Math.floor(t * 6) % 2); b.setPosition(560 + Math.sin(t * .4) * 120, 175 + Math.sin(t * 1.3) * 34); } },
        { x: 330, y: 420, b: 90, h: 60, fassungen: 2, malen(g, i) { g.lineStyle(2.2, STIL.blass).strokeCircle(-14, -14, 9).lineBetween(-14, -5, -14, 10).lineBetween(-14, 10, -22, 24).lineBetween(-14, 10, -6, 24).lineBetween(-14, 0, -25, i ? -10 : 5).lineBetween(-14, 0, -3, i ? 5 : -10); }, tun(b, t, o) { o.zeig(Math.floor(t * 2.5) % 2); } }]
    };
  }
];
