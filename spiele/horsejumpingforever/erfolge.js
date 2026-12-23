// Erfolge: Liste, Zähler, Meldung im Spiel, Übersicht. erfolg(id) und zaehle(id) dürfen beliebig oft gerufen werden.

// lohn = Münzen. gibt = [Liste im Spielstand, Ware], die man nur so bekommt. zahl = so oft muss zaehle(id) kommen.
const ERFOLGE = [
  { id: 'erster', name: 'Abgehoben', text: 'Überspringe ein Hindernis', lohn: 50 },
  { id: 'serie10', name: 'Zehnerkarte', text: '10 perfekte Sprünge in Folge', lohn: 300 },
  { id: 'serie25', name: 'Uhrwerk', text: '25 perfekte Sprünge in Folge', lohn: 1500 },
  { id: 'punkte1', name: 'Vierstellig', text: '1.000 Punkte im Forever', lohn: 300 },
  { id: 'punkte5', name: 'Forever young', text: '5.000 Punkte im Forever', lohn: 1500 },
  { id: 'tempo', name: 'Vollgalopp', text: 'Im Forever fast Höchsttempo', lohn: 1500 },
  { id: 'welt', name: 'Einmal um die Welt', text: 'Alle vier Landschaften in einem Ritt', lohn: 800 },
  { id: 'sieg', name: 'Goldene Schleife', text: 'Gewinne das Wettrennen', lohn: 300 },
  { id: 'gross', name: 'Ganz großer Preis', text: 'Gewinne den Großen Preis', lohn: 1000 },
  { id: 'meister', name: 'Championat', text: 'Gewinne die Meisterschaft', lohn: 3000 },
  { id: 'nacht', name: 'Nachtreiter', text: 'Reite im Forever bis in die Dämmerung', lohn: 1500 },
  { id: 'auftrag', name: 'Auftragsbuch', text: 'Erledige 20 Aufträge', lohn: 1500 },
  { id: 'nullfehler', name: 'Nullfehlerritt', text: 'Ein Rennen ohne Abwurf', lohn: 500 },
  { id: 'farben', name: 'Farbenlehre', text: '20 Münzen jeder Farbe in einem Ritt', lohn: 300 },
  { id: 'wellness', name: 'Wellnesstag', text: 'Pferd satt, geputzt, Hufe sauber', lohn: 200 },
  { id: 'sparen', name: 'Sparstrumpf', text: 'Besitze 10.000 Münzen', lohn: 500 },
  { id: 'boxen', name: 'Volle Boxen', text: 'Besitze 4 Pferde', lohn: 1000 },
  { id: 'flach', geheim: 'Springen wird überbewertet', name: 'Flachlandpferd', text: 'Rennen ganz ohne Sprung beendet', lohn: 500 },
  { id: 'huepf', geheim: 'Hüpfen, einfach so', name: 'Flummi', text: '10 Sprünge in einem Ritt über gar nichts', lohn: 200, gibt: ['reiter', 'huhn', 'Neuer Reiter: Huhn'] },
  { id: 'abriss', geheim: 'Hier bleibt keine Stange liegen', name: 'Abrissfirma', text: '50 Hindernisse umgerannt', zahl: 50, lohn: 300, gibt: ['schmuckHat', 'bauhelm', 'Bauhelm fürs Pferd'] },
  { id: 'nass', geheim: 'Nicht jedes Pferd ist wasserscheu', name: 'Seepferdchen', text: '7 Mal im Wassergraben gelandet', zahl: 7, lohn: 200, gibt: ['schmuckHat', 'taucher', 'Taucherbrille fürs Pferd'] },
  { id: 'waesche', geheim: 'Da fehlt doch eine Socke', name: 'Waschtag', text: '5 Wäscheleinen abgeräumt', zahl: 5, lohn: 200, gibt: ['decken', 'schluepfer', 'Schlüpferdecke'] },
  { id: 'moehren', geheim: 'Gemüse, klein geschnitten', name: 'Möhrensalat', text: '7 Möhrenhindernisse umgerannt', zahl: 7, lohn: 300 },
  { id: 'voll', geheim: 'Einer geht noch', name: 'Nur ein Blättchen', text: 'Ein pappsattes Pferd weiter gefüttert', zahl: 6, lohn: 200 },
  { id: 'kuscheln', geheim: 'Pferde mögen das', name: 'Streichelzoo', text: '60 Mal gestreichelt', zahl: 60, lohn: 300 },
  { id: 'muffel', geheim: 'Es riecht nach Sieg', name: 'Müffelmeister', text: 'Mit völlig verdrecktem Pferd gewonnen', lohn: 600 },
  { id: 'letzter', geheim: 'Dabei sein ist alles', name: 'Von hinten Erster', text: 'Letzter im Großen Preis', lohn: 200 },
  { id: 'kunst', geheim: 'Kunstkenner gesucht', name: 'Vernissage', text: 'In allen fünf Stilen geritten', lohn: 500 },
  { id: 'zickzack', geheim: 'Kann sich nicht entscheiden', name: 'Slalompferd', text: '40 Bahnwechsel in einem Ritt', lohn: 300 }
];
const ZEBRA_AB = 12;
const erfolgZahl = () => ERFOLGE.filter(e => Stand.erfolge[e.id]).length;

const meldungen = [];
function erfolg(id) {
  if (Stand.erfolge[id]) return;
  const e = ERFOLGE.find(e => e.id === id);
  Stand.erfolge[id] = true; Stand.muenzen += e.lohn;
  if (e.gibt && !Stand[e.gibt[0]].includes(e.gibt[1])) Stand[e.gibt[0]] = [...Stand[e.gibt[0]], e.gibt[1]];
  meldungen.push({ kopf: (e.geheim ? 'Geheimer Erfolg: ' : 'Erfolg: ') + e.name, text: `${e.text}. ${zahl(e.lohn)} Münzen${e.gibt ? '\n' + e.gibt[2] : ''}` });
  if (erfolgZahl() >= ZEBRA_AB && !Stand.pferde.includes('zebra')) { Stand.pferde = [...Stand.pferde, 'zebra']; meldungen.push({ kopf: 'Ein Zebra zieht ein!', text: `${ZEBRA_AB} Erfolge geschafft. Es wartet im Pferdeshop` }); }
  sichern();
}
function zaehle(id) {
  const e = ERFOLGE.find(e => e.id === id), n = Stand.zaehler[id] = (Stand.zaehler[id] || 0) + 1;
  if (n >= e.zahl) erfolg(id);
}

// Läuft immer über allen anderen Szenen und zeigt eine Meldung nach der anderen
class Meldung extends Phaser.Scene {
  constructor() { super({ key: 'Meldung', active: true }); }
  create() { this.zeigt = false; }
  update() {
    if (this.zeigt || !meldungen.length) return;
    this.zeigt = true; kamera(this);
    const m = meldungen.shift(), lang = m.text.includes('\n'), h = lang ? 100 : 78, oben = this.scene.isActive('Ende'), k = this.add.container(480, oben ? BILD.o - 60 : BILD.u + 60);   // auf der Ergebnistafel oben, damit die Knöpfe frei bleiben
    const g = this.add.graphics(); g.fillStyle(STIL.weiss); g.fillRect(-235, -h / 2, 470, h); g.lineStyle(5, STIL.muenze); g.strokeRect(-235, -h / 2, 470, h);
    maleSchleife(g, -195, -8, 1, 1.2); eck(g, STIL.gefahr, Array.from({ length: 10 }, (_, i) => { const a = i * .6283 - 1.571, r = i % 2 ? 4.5 : 11; return { x: -195 + r * Math.cos(a), y: -8 + r * Math.sin(a) }; }));
    const a = schrift(this, -158, lang ? -28 : -15, m.kopf, 22, STIL.gefahr, 'titel').setOrigin(0, .5), b = schrift(this, -158, lang ? 15 : 17, m.text, 17, STIL.tinte).setOrigin(0, .5);
    for (const t of [a, b]) if (t.width > 385) t.setScale(385 / t.width);
    k.add([g, a, b]);
    KLANG.kauf();
    this.tweens.add({ targets: k, y: oben ? BILD.o + h / 2 + 8 : BILD.u - h / 2 - 14, duration: 320, ease: 'Back.Out' });
    this.tweens.add({ targets: k, y: oben ? BILD.o - 80 : BILD.u + 80, delay: 2600, duration: 260, ease: 'Quad.In', onComplete: () => { k.destroy(); this.zeigt = false; } });
  }
}

class Erfolge extends Tafel {
  constructor() { super('Erfolge'); }
  create() {
    this.bretter('Erfolge'); this.seite ??= 0;
    const { o, u } = BILD, geheime = ERFOLGE.filter(e => e.geheim), offene = ERFOLGE.filter(e => !e.geheim), n = erfolgZahl();
    const fertig = l => l.filter(e => Stand.erfolge[e.id]).length;
    const zebra = { id: 'zebra', name: 'Zebra im Stall', text: `Schaffe ${ZEBRA_AB} Erfolge, egal welche`, stand: `${Math.min(n, ZEBRA_AB)} / ${ZEBRA_AB}`, da: Stand.pferde.includes('zebra') };
    // Am Handy werden aus der langen Liste zwei Seiten, sonst stünden die Zeilen ineinander
    const bekannt = [...offene, zebra], eng = (u - o - 140) / Math.ceil(bekannt.length / 3) < 76, je = eng ? 12 : 99;
    const seiten = []; for (let i = 0; i < bekannt.length; i += je) seiten.push([eng ? `Bekannte, Seite ${i / je + 1}` : `Bekannte ${fertig(offene)} von ${offene.length}`, bekannt.slice(i, i + je)]);
    seiten.push([`Geheime ${fertig(geheime)} von ${geheime.length}`, geheime]); this.seite = Math.min(this.seite, seiten.length - 1);
    const tb = this.W / seiten.length; seiten.forEach(([t], i) => knopf(this, this.L + (i + .5) * tb, o + 98, tb - 10, 48, t, () => { this.seite = i; ton({ von: 400, bis: 600 }); this.scene.restart(); }, i === this.seite ? STIL.muenze : STIL.weiss, 22));
    const liste = seiten[this.seite][1], reihen = Math.ceil(liste.length / 3), h = Math.min(120, (u - o - 140) / reihen - 10);
    liste.forEach((e, i) => {
      const B = (this.W - 20) / 3, x = this.L + i % 3 * (B + 10), y = o + 134 + Math.floor(i / 3) * (h + 10), da = e.da || Stand.erfolge[e.id], g = this.add.graphics();
      g.fillStyle(da ? STIL.sandHell : 0x9a7650); g.fillRect(x, y, B, h); g.lineStyle(4, da ? STIL.muenze : STIL.tinte); g.strokeRect(x, y, B, h);
      if (da) maleSchleife(g, x + 32, y + h / 2 - 9, 1, .95); else { g.lineStyle(3, 0x6b4527); g.strokeCircle(x + 32, y + h / 2 - 4, 17); }
      const farbe = da ? STIL.tinte : STIL.weiss, zeige = da || !e.geheim;
      const t = [schrift(this, x + 60, y + h * .3, zeige ? e.name : '???', 20, da ? STIL.gefahr : STIL.weiss, 'titel'), schrift(this, x + 60, y + h * .58, zeige ? e.text : e.geheim, h > 80 ? 17 : 15, farbe)];
      const lohn = e.lohn ? `${zahl(e.lohn)} Münzen${e.gibt && da ? ' + ' + e.gibt[2] : e.gibt ? ' + Überraschung' : ''}` : 'Belohnung: ein Zebra';
      t.push(schrift(this, x + 60, y + h * .82, lohn + (e.stand ? `, ${e.stand}` : e.zahl && !da && Stand.zaehler[e.id] ? `, ${Stand.zaehler[e.id]} / ${e.zahl}` : ''), h > 80 ? 16 : 14, da ? 0x6b4527 : 0xf6d047));
      for (const s of t) { s.setOrigin(0, .5); passt(s, B - 70); }
    });
    this.tasten(['ESC', 'SPACE'], () => this.zurueck());
  }
}

// Wer vor den Erfolgen schon gewonnen oder gesammelt hat, bekommt sie nachträglich
if (Stand.plaetze.wett === 1) erfolg('sieg');
if (Stand.plaetze.gross === 1) erfolg('gross');
if (Stand.muenzen >= 10000) erfolg('sparen');
if (Stand.pferde.length >= 4) erfolg('boxen');
