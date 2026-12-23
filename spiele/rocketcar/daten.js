// Alles zum Einstellen: Farben, Werte, Fahrzeuge, Anhänger. Welten stehen in welten.js.

// Bild: 960 breit gedacht, Höhe passt sich dem Gerät an (540 bis 720). R = Schärfe für feine Displays.
const B = 960;
let H = 540, R = 1;
let BREIT = B, RX = 0;                                    // breite Handys: Bild wird breiter, die Bedienung bleibt um RX eingerückt in der Mitte

const STIL = {
  schrift: 'Quartett, "Arial Narrow", Arial, sans-serif', hell: '#2E2F33',
  papier: 0xF3EEDF, stift: 0x2E2F33, rot: 0xD8432B, gelb: 0xF0B429, blau: 0x3F63B5,
  gruen: 0x5E8F6B, orange: 0xE5822E, glas: 0xBFD9DE, grau: 0xB9B6AA, holz: 0xC98F55,
  rosa: 0xEE93AE, gold: 0xD9AE3C, regen: 0xD8432B
};
const css = f => hex(F(f));                                // Farbe im aktuellen Stil (stile.js)

const WERTE = {
  pxProMeter: 20, bodenY: 1150, nasenWinkel: .65,      // Nase höchstens so weit (rad) von senkrecht: bleibt stecken
  drehen: .16, drehMax: 4.2,                           // rad/s je Schritt, höchstens rad/s
  schadenPunkte: 2, zeitstopp: 80, wracks: 12, teile: 50,
  rollen: .5, kupplungReisst: 13, maxZeit: 12,
  gangzeit: .8, schaltKick: 115, saltoPunkte: 50, ringPunkte: 30, ringBonus: 60, ringRadius: 88   // Kick in px/s je perfektem Gang
};

// x nach vorn, y nach oben negativ, Räder stehen auf y = 0. offen = nur Linie, ladung = fliegt beim ersten Aufprall weg.
// ab = bricht beim Crash ab, loch = darunter bleibt ein dunkles Loch, an = gehört zusammen (Tür mit Blitz drauf).
const FAHRZEUGE = [
  { name: 'Blitzauto', lack: 'gelb', nr: 'A1', gas: 560, extra: 'Raketendüsen', kann: 'schub', kraft: 1100, wendig: 1, robust: 1, achse: [-36, 38], r: 14, haken: [-60, -18], ton: 1.3,
    karte: { Masse: '1,1 t', Leistung: '480 PS', Rakete: '2 Düsen', Blech: '0,8 mm' },
    teile: [
      { f: 'gelb', p: [[-60, -14], [-66, -52], [-22, -62], [2, -60], [14, -40], [48, -42], [66, -36], [68, -26], [56, -14]] },
      { f: 'glas', p: [[-16, -55], [-2, -56], [6, -42], [-6, -36], [-18, -43]] },
      { f: 'gelb', ab: 1, loch: 1, an: 't', p: [[-26, -38], [24, -38], [24, -14], [-26, -14]] },
      { f: 'papier', an: 't', p: [[-20, -30], [2, -36], [-2, -28], [20, -32], [-14, -14], [-8, -24]] },
      { f: 'gelb', ab: 1, loch: 1, p: [[17, -43], [48, -45], [65, -38], [52, -35], [18, -36]] },
      { f: 'grau', ab: 1, p: [[56, -21], [74, -22], [74, -14], [56, -13]] },
      { f: 'stift', ab: 1, p: [[-68, -51], [-44, -53], [-42, -42], [-67, -40]] },
      { f: 'stift', ab: 1, p: [[-66, -35], [-42, -37], [-40, -26], [-65, -24]] },
      { f: 'papier', p: [[60, -35], [67, -33], [67, -27], [60, -28]] }],
    duesen: [[-69, -45], [-67, -29]] },
  { name: 'Raketenbus', lack: 'rot', nr: 'A2', gas: 500, preis: 500, extra: 'Rakete', kann: 'schub', kraft: 1500, wendig: .65, robust: 1.35, achse: [-60, 64], r: 16, haken: [-94, -22], ton: .8,
    karte: { Masse: '9,5 t', Leistung: '620 PS', Rakete: '1 große', Blech: '1,5 mm' },
    teile: [
      { f: 'rot', p: [[-92, -16], [-102, -44], [-94, -68], [-72, -78], [36, -74], [62, -62], [76, -42], [106, -34], [110, -24], [98, -16]] },
      { f: 'rot', ab: 1, p: [[-90, -70], [-98, -98], [-86, -96], [-72, -78]] },
      { f: 'glas', p: [[34, -62], [50, -58], [50, -44], [34, -46]] },
      { offen: 1, p: [[-98, -32], [-20, -31], [70, -30], [104, -29]] },
      { f: 'rot', ab: 1, loch: 1, p: [[4, -64], [27, -63], [27, -17], [4, -17]] },
      { f: 'rot', ab: 1, loch: 1, p: [[-40, -58], [-10, -58], [-10, -36], [-40, -36]] },
      { f: 'grau', ab: 1, p: [[92, -21], [116, -22], [116, -13], [92, -12]] },
      { f: 'papier', p: [[98, -33], [108, -31], [109, -25], [99, -26]] },
      { f: 'stift', ab: 1, p: [[-122, -56], [-110, -62], [-66, -54], [-52, -44], [-68, -42], [-116, -48]] }],
    duesen: [[-122, -52]] },
  { name: 'Laster', lack: 'blau', nr: 'B1', gas: 480, preis: 700, extra: 'Ziegelabwurf', kann: 'abwurf', kraft: 760, wendig: .6, robust: 1.1, achse: [-80, -42, 68], r: 17, haken: [-104, -24], ton: .6,
    karte: { Masse: '18 t', Leistung: '430 PS', Extra: 'Ziegelabwurf', Ladung: 'Ziegel' },
    teile: [
      { f: 'rot', ladung: 1, p: [[-100, -76], [-82, -92], [-60, -90], [-42, -104], [-10, -98], [6, -90], [28, -76]] },
      { f: 'stift', p: [[-104, -20], [-104, -34], [92, -34], [92, -20]] },
      { f: 'grau', p: [[-100, -34], [-110, -80], [36, -80], [32, -34]] },
      { offen: 1, p: [[-62, -78], [-60, -36]] }, { offen: 1, p: [[-16, -78], [-16, -36]] },
      { f: 'blau', p: [[42, -22], [42, -98], [80, -98], [96, -62], [100, -22]] },
      { f: 'glas', p: [[62, -90], [77, -90], [89, -62], [62, -62]] },
      { f: 'blau', ab: 1, loch: 1, p: [[54, -58], [80, -58], [80, -26], [54, -26]] },
      { f: 'grau', ab: 1, p: [[88, -24], [108, -25], [108, -14], [88, -13]] },
      { f: 'stift', ab: 1, p: [[43, -98], [43, -116], [50, -116], [50, -98]] },
      { f: 'grau', ab: 1, p: [[-114, -80], [-106, -80], [-98, -36], [-106, -36]] },
      { f: 'gelb', p: [[90, -42], [99, -41], [100, -32], [91, -33]] }],
    duesen: [[46, -118]] },
  { name: 'Kombi', lack: 'gruen', nr: 'B2', gas: 530, preis: 200, extra: 'Fallschirm', kann: 'schirm', kraft: 1, wendig: .95, robust: .8, achse: [-42, 44], r: 14, haken: [-72, -18], ton: 1,
    karte: { Masse: '1,4 t', Leistung: '90 PS', Extra: 'Fallschirm', Ladung: 'Koffer' },
    teile: [
      { f: 'holz', ladung: 1, p: [[-56, -68], [-54, -86], [-20, -86], [-18, -78], [8, -78], [10, -68]] },
      { f: 'gruen', p: [[-72, -14], [-76, -42], [-66, -68], [16, -68], [36, -44], [70, -38], [76, -26], [74, -14]] },
      { f: 'glas', p: [[-60, -62], [-34, -62], [-34, -44], [-66, -44]] },
      { f: 'glas', p: [[-28, -62], [12, -62], [26, -44], [-28, -44]] },
      { f: 'gruen', ab: 1, loch: 1, p: [[-30, -42], [16, -42], [14, -16], [-30, -16]] },
      { f: 'gruen', ab: 1, loch: 1, p: [[34, -46], [68, -40], [66, -35], [32, -38]] },
      { f: 'grau', ab: 1, p: [[66, -22], [84, -23], [84, -14], [66, -13]] },
      { f: 'grau', ab: 1, p: [[-82, -23], [-66, -22], [-66, -13], [-82, -14]] },
      { f: 'papier', p: [[66, -36], [74, -32], [74, -26], [66, -28]] }],
    duesen: [[-74, -14]] },
  { name: 'Müllwagen', lack: 'orange', nr: 'C1', gas: 470, preis: 900, extra: 'Müllkanone', kann: 'schuss', kraft: 300, wendig: .55, robust: 1.2, achse: [-76, -38, 66], r: 17, haken: [-108, -24], ton: .65,
    karte: { Masse: '15 t', Leistung: '320 PS', Extra: 'Müllkanone', Ladung: 'Müllsäcke' },
    teile: [
      { f: 'stift', ladung: 1, p: [[-128, -40], [-136, -60], [-124, -76], [-110, -78], [-106, -40]] },
      { f: 'orange', p: [[-104, -22], [-116, -84], [-92, -108], [34, -108], [36, -22]] },
      { offen: 1, p: [[-84, -106], [-94, -84], [-84, -24]] },
      { f: 'papier', p: [[-68, -72], [22, -72], [22, -56], [-68, -56]] },
      { f: 'papier', p: [[40, -20], [40, -88], [84, -88], [94, -54], [94, -20]] },
      { f: 'glas', p: [[52, -80], [79, -80], [87, -54], [52, -54]] },
      { f: 'papier', ab: 1, loch: 1, p: [[50, -50], [78, -50], [78, -23], [50, -23]] },
      { f: 'grau', ab: 1, p: [[84, -23], [104, -24], [104, -13], [84, -12]] },
      { f: 'orange', ab: 1, loch: 1, p: [[-74, -48], [-30, -48], [-30, -26], [-74, -26]] },
      { f: 'gelb', ab: 1, p: [[50, -88], [52, -98], [64, -98], [66, -88]] }],
    duesen: [[38, -108]] },
  // Geheimfahrzeuge: ab = so viele Erfolge braucht man
  { name: 'Badewanne', lack: 'papier', ab: 10, nr: '?1', gas: 520, extra: 'Dusche', kann: 'schub', kraft: 1300, wendig: 1.15, robust: .9, achse: [-40, 40], r: 13, haken: [-66, -18], ton: 1.7,
    karte: { Masse: '0,2 t', Leistung: '1 Ente', Rakete: 'Dusche', Ladung: 'Schaum' },
    teile: [
      { f: 'glas', ladung: 1, p: [[-60, -62], [-54, -80], [-36, -78], [-24, -90], [-4, -82], [10, -92], [28, -80], [46, -84], [56, -62]] },
      { f: 'gelb', ab: 1, p: [[8, -72], [6, -86], [18, -90], [20, -104], [34, -106], [40, -98], [50, -95], [40, -90], [40, -76], [30, -70]] },
      { f: 'papier', p: [[-62, -18], [-74, -58], [-80, -62], [-78, -69], [76, -69], [78, -62], [70, -56], [56, -18]] },
      { offen: 1, p: [[-73, -58], [70, -57]] },
      { f: 'grau', ab: 1, p: [[-76, -68], [-76, -102], [-58, -106], [-50, -96], [-57, -94], [-68, -96], [-69, -68]] },
      { f: 'gold', ab: 1, p: [[-52, -20], [-58, -30], [-44, -34], [-36, -20]] },
      { f: 'gold', ab: 1, p: [[34, -20], [40, -34], [54, -30], [50, -20]] }],
    duesen: [[-78, -46]] },
  { name: 'Fliegendes Sofa', lack: 'rot', ab: 20, nr: '?2', gas: 540, extra: 'Polsterrakete', kann: 'schub', kraft: 1600, wendig: .9, robust: 1.5, achse: [-52, 52], r: 13, haken: [-80, -20], ton: 1.1,
    karte: { Masse: '90 kg', Leistung: 'gemütlich', Rakete: 'im Polster', Ladung: 'Popcorn' },
    teile: [
      { f: 'papier', ladung: 1, p: [[-18, -58], [-24, -84], [-14, -90], [-4, -86], [6, -91], [12, -84], [6, -58]] },
      { f: 'rot', p: [[-78, -16], [-84, -64], [-76, -96], [-60, -102], [-52, -58], [58, -58], [62, -68], [82, -68], [82, -16]] },
      { f: 'rot', ab: 1, loch: 1, p: [[-50, -58], [-50, -44], [4, -44], [4, -58]] },
      { f: 'rot', ab: 1, loch: 1, p: [[6, -58], [6, -44], [58, -44], [58, -58]] },
      { f: 'gelb', ab: 1, p: [[-54, -60], [-48, -88], [-24, -82], [-30, -58]] },
      { f: 'blau', ab: 1, p: [[28, -58], [34, -82], [58, -76], [54, -58]] },
      { f: 'holz', ab: 1, p: [[-74, -16], [-72, -6], [-66, -6], [-64, -16]] }],
    duesen: [[-84, -40]] }
];

const ANHAENGER = [
  { name: 'ohne' },
  { name: 'Wohnwagen', preis: 150, bremse: .9, wendig: .8, robust: .6, achse: [-4], r: 13, kupplung: [88, -18],
    teile: [
      { offen: 1, p: [[56, -20], [88, -18]] },
      { f: 'papier', p: [[-66, -14], [-72, -54], [-58, -84], [40, -84], [60, -56], [58, -14]] },
      { f: 'blau', p: [[-70, -40], [59, -40], [59, -30], [-69, -30]] },
      { f: 'glas', p: [[-48, -72], [-14, -72], [-14, -50], [-52, -50]] },
      { f: 'papier', ab: 1, loch: 1, p: [[10, -18], [10, -74], [34, -74], [35, -18]] },
      { f: 'grau', ab: 1, p: [[-40, -84], [-38, -94], [-12, -94], [-10, -84]] }] },
  { name: 'Heuwagen', preis: 250, bremse: .92, wendig: .75, robust: .8, achse: [-44, 40], r: 13, kupplung: [100, -18],
    teile: [
      { offen: 1, p: [[66, -22], [100, -18]] },
      { f: 'gelb', ladung: 1, p: [[-66, -36], [-68, -66], [-38, -68], [-36, -92], [28, -94], [30, -68], [62, -66], [62, -36]] },
      { offen: 1, ladung: 1, p: [[-66, -60], [60, -60]] },
      { f: 'holz', p: [[-74, -24], [-74, -36], [70, -36], [70, -24]] },
      { f: 'holz', ab: 1, p: [[-78, -34], [-78, -62], [-71, -62], [-71, -34]] },
      { f: 'holz', ab: 1, p: [[64, -34], [64, -62], [71, -62], [71, -34]] }] },
  { name: 'Boot', preis: 350, bremse: .94, wendig: .85, robust: .7, achse: [-14], r: 12, kupplung: [96, -18],
    teile: [
      { offen: 1, p: [[-60, -22], [96, -18]] },
      { f: 'rot', p: [[-70, -54], [-60, -26], [36, -24], [84, -60]] },
      { f: 'papier', p: [[-72, -64], [-70, -52], [80, -56], [90, -68]] },
      { f: 'glas', p: [[-6, -64], [4, -84], [34, -80], [40, -66]] },
      { f: 'holz', ab: 1, p: [[-50, -62], [-50, -74], [-26, -74], [-26, -62]] },
      { f: 'stift', ab: 1, p: [[-86, -66], [-86, -44], [-76, -40], [-74, -66]] }] }
];
