// Backen!: Zuckerdorf, Wunderbaum und das Blatt „Heute“. Inhalte stehen in tage.js.
Object.assign(MAL, {
  goldzucker(c) { keks(c, Weg('M20 4L33 13L29 31L20 37L11 31L7 13Z'), '#F2B035', 1.8); strich(c, Weg('M7 13L20 18L33 13M20 18V37'), '#FFE9A8', 1.8); fuell(c, Weg('M12 14L19 8L18 15Z'), '#FFF7DC'); },
  stempel(c) { keks(c, Kreis(20, 21, 15), '#F58DB3', 1.8); mini(c, 'herz', 20, 21, .62); },
  kalender(c) { keks(c, Eck(6, 8, 28, 27, 4), '#FFF7FA', 1.8); fuell(c, Eck(6, 8, 28, 9, 3), '#E8437F'); for (const x of [13, 27]) strich(c, Weg(`M${x} 5V11`), '#96592A', 3); mini(c, 'herz', 20, 26, .4); }
});
LAND.dorf = ['#FFF1F6', '#C9D4F2', '#F9C6D9', '#FCE6EE'];

// ---------- Gebäude, 250 × 260, Boden bei 246. Jede Bauphase bringt einen Teil dazu, der Rest ist gestrichelt vorgezeichnet. ----------
const FENSTER = (c, x, y, r = 11) => { keks(c, Eck(x - r, y - r, r * 2, r * 2.2, 5), '#FFE9A8', 1.8); spritz(c, Weg(`M${x} ${y - r}V${y + r * 1.2}M${x - r} ${y}H${x + r}`), 1.8); };
const TUER = (c, x, h, farbe = '#FFF7FA') => { keks(c, Weg(`M${x - 13} 0V${-h + 12}Q${x - 13} ${-h} ${x} ${-h}Q${x + 13} ${-h} ${x + 13} ${-h + 12}V0Z`), farbe, 2.2); mini(c, 'herz', x, -h + 18, .34); };
const ZACKEN = (c, x1, x2, y, farbe = '#FFF7FA') => spritz(c, Weg(`M${x1} ${y}` + Array.from({ length: Math.round((x2 - x1) / 12) }, () => `q6 10 12 0`).join('')), 4, farbe);
const RINGE = (c, p, farbe, y0, y1, n) => { c.save(); c.clip(p); for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / n; fuell(c, Eck(-60, y, 120, Math.abs(y1 - y0) / n * .5, 0), farbe); } c.restore(); };
// [Umrisse, malen]
const BAUTEIL = {
  cafe: [
    [[Eck(-72, -78, 144, 78, 5)], c => { keks(c, Eck(-72, -78, 144, 78, 5), '#F9C6D9', 3.5); TUER(c, 34, 50); }],
    [[Eck(-60, -60, 66, 40, 5)], c => { keks(c, Eck(-58, -58, 62, 38, 5), '#FFE9A8', 2.4); for (const [k, x] of [['erdbeere', -43], ['kirsche', -14]]) { c.save(); c.translate(x - 16, -52); c.scale(.5, .5); WAREBILD[k](c); c.restore(); } markise(c, -76, -80, 152, 8, '#E8437F', '#FFF7FA'); }],
    [[Weg('M-80 -80L-52 -132H52L80 -80Z')], c => { keks(c, Weg('M-80 -80L-52 -132H52L80 -80Z'), '#A8683C', 3.5); ZACKEN(c, -48, 48, -128); for (const x of [-34, 0, 34]) mini(c, 'herz', x, -100, .4); }],
    [[Weg('M-34 -132H26V-166Q26 -186 -4 -186Q-34 -186 -34 -166Z')], c => { keks(c, Weg('M26 -172Q46 -176 44 -158Q42 -144 24 -146'), 'rgba(0,0,0,0)', 3); keks(c, Weg('M-34 -178H28L22 -138Q-3 -128 -28 -138Z'), '#FFF7FA', 3); flausch(c, -3, -180, 28, 10, 10, '#FFFFFF', 1.8); mini(c, 'herz', -3, -157, .6); }],
    [[Eck(-118, -52, 38, 52, 6)], c => { strich(c, Weg('M-98 0V-66'), '#96592A', 5); keks(c, Weg('M-124 -58Q-98 -98 -72 -58Q-98 -66 -124 -58Z'), '#8F98D8', 2.4); keks(c, Kreis(-98, -26, 17, 5), '#FFF7FA', 1.8); mini(c, 'erdbeere', -102, -34, .4); for (let i = 0; i < 9; i++) keks0(c, Kreis(-72 + i * 18, -134 + (i % 2) * 4, 4), ['#F2B035', '#E8437F', '#8DBF95'][i % 3]); }]
  ],
  muehle: [
    [[Weg('M-46 0L-38 -70H38L46 0Z')], c => { keks(c, Weg('M-46 0L-38 -70H38L46 0Z'), '#FFF1DE', 3.5); TUER(c, 0, 48, '#8F98D8'); }],
    [[Weg('M-38 -70L-30 -134H30L38 -70Z')], c => { keks(c, Weg('M-38 -70L-30 -134H30L38 -70Z'), '#FFF1DE', 3.5); ZACKEN(c, -36, 36, -72, '#F58DB3'); FENSTER(c, 0, -102, 10); }],
    [[Weg('M-38 -134Q-34 -176 0 -180Q34 -176 38 -134Z')], c => { keks(c, Weg('M-38 -134Q-34 -176 0 -180Q34 -176 38 -134Z'), '#E8437F', 3.5); ZACKEN(c, -30, 30, -140); keks0(c, Kreis(0, -184, 5), '#F2B035'); }],
    [[Kreis(0, -146, 74)], c => { }],
    [[Eck(52, -34, 54, 34, 8)], c => { for (const [x, y] of [[66, 0], [94, 0], [80, -26]]) { keks(c, Weg(`M${x - 14} ${y}Q${x - 18} ${y - 22} ${x - 6} ${y - 28}H${x + 6}Q${x + 18} ${y - 22} ${x + 14} ${y}Z`), '#FFF7FA', 1.8); mini(c, 'herz', x, y - 13, .28); } flausch(c, -70, -8, 20, 12, 9, '#A5CFA9', 1.8); for (const x of [-80, -66, -58]) keks0(c, Kreis(x, -14, 3), '#F58DB3'); }]
  ],
  bahnhof: [
    [[Eck(-60, -66, 104, 66, 4)], c => { keks(c, Eck(-60, -66, 104, 66, 4), '#C9D4F2', 3.5); TUER(c, -8, 46); FENSTER(c, -40, -34, 10); FENSTER(c, 24, -34, 10); }],
    [[Weg('M-72 -66L-54 -104H38L56 -66Z')], c => { keks(c, Weg('M-72 -66L-54 -104H38L56 -66Z'), '#3B47A6', 3.5); ZACKEN(c, -56, 40, -100); }],
    [[Eck(46, -132, 40, 132, 4), Weg('M38 -132L66 -172L94 -132Z')], c => { keks(c, Eck(46, -132, 40, 132, 4), '#C9D4F2', 3.5); keks(c, Weg('M38 -132L66 -172L94 -132Z'), '#E8437F', 3.5); keks(c, Kreis(66, -108, 15), '#FFFFFF', 2.2); strich(c, Weg('M66 -108V-117M66 -108L73 -104'), '#7A1440', 2.4); FENSTER(c, 66, -56, 9); }],
    [[Eck(-120, -44, 54, 44, 8)], c => { strich(c, Weg('M-124 2H104'), '#96592A', 5); keks(c, Eck(-104, -26, 40, 20, 5), '#D7263D', 2); keks(c, Eck(-84, -46, 22, 26, 4), '#F2B035', 2); keks(c, Eck(-101, -44, 9, 20, 3), '#7A3B1E', 1.6); for (const x of [-96, -74]) keks(c, Kreis(x, -4, 7.5), '#8F98D8', 1.8); }],
    [[Weg('M-108 -52a9 9 0 1 1 18 0')], c => { flausch(c, -96, -58, 9, 7, 7, '#FFFFFF', 1.2); flausch(c, -84, -74, 13, 9, 8, '#FFFFFF', 1.2); flausch(c, -66, -94, 17, 11, 9, '#FFFFFF', 1.2); for (let i = 0; i < 7; i++) keks(c, Weg(`M${-52 + i * 15} -106h12l-6 11Z`), ['#F2B035', '#E8437F', '#8DBF95'][i % 3], .8); }]
  ],
  bruecke: [
    [[Eck(-100, -60, 26, 60, 4), Eck(74, -60, 26, 60, 4)], c => { for (const x of [-100, 74]) { keks(c, Eck(x, -64, 26, 64, 4), '#DBA462', 3); ZACKEN(c, x + 1, x + 25, -62); } }],
    [[Weg('M-108 -44Q0 -108 108 -44V-26Q0 -88 -108 -26Z')], c => { keks(c, Weg('M-112 -44Q0 -112 112 -44V-24Q0 -88 -112 -24Z'), '#C98545', 3.5); for (let i = -4; i < 5; i++) strich(c, Weg(`M${i * 22} ${-76 + i * i * 2}v18`), '#96592A', 2); }],
    [[Weg('M-100 -72Q0 -138 100 -72')], c => { for (let i = -4; i < 5; i++) { const x = i * 23, y = -78 + i * i * 2; keks(c, Eck(x - 3, y - 26, 6, 28, 3), '#FFF7FA', 1.2); } spritz(c, Weg('M-100 -72Q0 -140 100 -72'), 7, '#F58DB3'); }],
    [[Eck(-108, -124, 18, 60, 6), Eck(90, -124, 18, 60, 6)], c => { for (const x of [-98, 98]) { strich(c, Weg(`M${x} -64V-108`), '#96592A', 6); keks(c, Kreis(x, -116, 12), '#FFE9A8', 2); keks0(c, Kreis(x, -130, 4), '#E8437F'); } }],
    [[Weg('M-86 -112Q0 -150 86 -112')], c => { strich(c, Weg('M-88 -114Q0 -150 88 -114'), '#96592A', 1.6); for (let i = -3; i < 4; i++) mini(c, i % 2 ? 'herz' : 'rang', i * 25, -128 + i * i * 1.6, .5); for (const x of [-60, 60]) flausch(c, x, -4, 15, 9, 8, '#A5CFA9', 1.6); }]
  ],
  leuchtturm: [
    [[Weg('M-64 0Q-56 -26 -30 -26H30Q56 -26 64 0Z')], c => { flausch(c, 0, -10, 62, 18, 14, '#C9D4F2', 3); flausch(c, -30, -16, 16, 9, 8, '#E6EAF8', .8); }],
    [[Weg('M-32 -24L-26 -90H26L32 -24Z')], c => { const p = Weg('M-32 -24L-26 -90H26L32 -24Z'); keks(c, p, '#FFFFFF', 3.5); RINGE(c, p, '#E8437F', -90, -24, 2); c.save(); c.translate(0, -24); TUER(c, 0, 34); c.restore(); }],
    [[Weg('M-26 -90L-20 -152H20L26 -90Z')], c => { const p = Weg('M-26 -90L-20 -152H20L26 -90Z'); keks(c, p, '#FFFFFF', 3.5); RINGE(c, p, '#E8437F', -152, -90, 2); FENSTER(c, 0, -122, 8); }],
    [[Eck(-18, -184, 36, 32, 4), Weg('M-26 -184Q0 -218 26 -184Z')], c => { keks(c, Eck(-28, -158, 56, 8, 4), '#FFF7FA', 2); keks(c, Eck(-17, -184, 34, 28, 4), '#FFE9A8', 2.4); keks(c, Weg('M-26 -184Q0 -216 26 -184Z'), '#3B47A6', 3); keks0(c, Kreis(0, -206, 4.5), '#F2B035'); }],
    [[Weg('M20 -178L110 -206V-138L20 -162Z')], c => { c.save(); c.globalAlpha = .55; fuell(c, Weg('M18 -174L118 -208V-134L18 -162Z'), '#FFE9A8'); fuell(c, Weg('M-18 -174L-118 -208V-134L-18 -162Z'), '#FFE9A8'); c.restore(); keks(c, Kreis(0, -170, 9), '#FFFFFF', 1.4); for (const [x, y] of [[-70, -190], [64, -196], [88, -160]]) mini(c, 'rang', x, y, .34); }]
  ],
  schloss: [
    [[Eck(-60, -70, 120, 70, 4)], c => { keks(c, Eck(-60, -70, 120, 70, 4), '#F9C6D9', 3.5); for (let i = 0; i < 6; i++) keks(c, Eck(-60 + i * 21.500, -82, 13, 14, 3), '#F9C6D9', 1.8); TUER(c, 0, 52, '#A8683C'); }],
    [[Eck(-102, -118, 44, 118, 4), Weg('M-110 -118L-80 -170L-50 -118Z')], c => { keks(c, Eck(-102, -118, 44, 118, 4), '#FBE3F4', 3.5); keks(c, Weg('M-110 -118L-80 -170L-50 -118Z'), '#8F98D8', 3.5); ZACKEN(c, -104, -56, -116); FENSTER(c, -80, -76, 10); }],
    [[Eck(58, -118, 44, 118, 4), Weg('M50 -118L80 -170L110 -118Z')], c => { keks(c, Eck(58, -118, 44, 118, 4), '#FBE3F4', 3.5); keks(c, Weg('M50 -118L80 -170L110 -118Z'), '#8F98D8', 3.5); ZACKEN(c, 56, 104, -116); FENSTER(c, 80, -76, 10); }],
    [[Eck(-28, -160, 56, 82, 4), Weg('M-38 -160L0 -222L38 -160Z')], c => { keks(c, Eck(-28, -160, 56, 82, 4), '#F9C6D9', 3.5); keks(c, Weg('M-38 -160L0 -222L38 -160Z'), '#E8437F', 3.5); ZACKEN(c, -30, 30, -158); FENSTER(c, 0, -122, 12); }],
    [[Weg('M-80 -170V-196H-54ZM80 -170V-196H106Z')], c => { for (const [x, y, f] of [[-80, -170, '#F2B035'], [80, -170, '#F2B035'], [0, -222, '#D7263D']]) { strich(c, Weg(`M${x} ${y}v-22`), '#96592A', 3); keks(c, Weg(`M${x + 1} ${y - 22}l22 6l-22 7Z`), f, 1.4); } const z = wuerfel(9); for (let i = 0; i < 60; i++) { c.save(); c.translate(-98 + z() * 196, -6 - z() * 104); c.rotate(z() * 3); fuell(c, Eck(-1.6, -1.6, 3.2, 3.2, .7), ['#fff', '#F2B035', '#8F98D8'][i % 3]); c.restore(); } mini(c, 'rang', 0, -92, .7); }]
  ]
};
const dorfbild = (s, k, n) => bild(s, `haus_dorf_${k}_${n}`, 250, 260, c => {
  c.translate(125, 246);
  if (k === 'bruecke') { keks(c, Weg('M-72 4V-22Q-60 -28 -48 -22T-24 -22T0 -22T24 -22T48 -22T72 -22V4Z'), '#9DBBF0', 2); spritz(c, Weg('M-50 -10q8 -5 16 0t16 0M8 -8q8 -5 16 0t16 0'), 2, '#FFFFFF'); }
  c.save(); c.setLineDash([6, 6]); BAUTEIL[k].slice(n).forEach(([p]) => p.forEach(w => strich(c, w, 'rgba(59,71,166,.38)', 2))); c.restore();
  // Der Turm oder das Dach kann vor anderen Teilen liegen, deshalb in fester Reihenfolge malen
  BAUTEIL[k].slice(0, n).forEach(([, male]) => male(c));
}, 2);
const geruestbild = s => bild(s, 'tafel_geruest', 250, 200, c => { for (const x of [30, 125, 220]) { strich(c, Weg(`M${x} 196V20`), '#96592A', 7); strich(c, Weg(`M${x} 196V20`), '#EFC893', 4); } for (const y of [50, 110, 165]) keks(c, Eck(18, y, 214, 9, 4), '#DBA462', 1.6); strich(c, Weg('M30 165L125 110M125 110L220 50'), '#96592A', 3); mini(c, 'eimer', 80, 38, .7); mini(c, 'tuete', 170, 96, .8); });
const fluegelbild = s => bild(s, 'rotor_muehle', 160, 160, c => { c.translate(80, 80); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); keks(c, Eck(-9, -74, 18, 58, 4), '#FFF7FA', 1.8); strich(c, Weg('M0 -6V-72M-9 -58H9M-9 -44H9M-9 -30H9'), '#E8437F', 2.2); } keks(c, Kreis(0, 0, 9), '#F2B035', 1.8); });
const wunderbaum = (s, n) => bild(s, 'versteck_baum_' + n, 250, 270, c => {
  strich(c, Weg('M125 262Q118 200 125 150M125 190Q100 176 84 160M126 180Q150 168 166 150'), '#96592A', 24); strich(c, Weg('M125 262Q118 200 125 150M125 190Q100 176 84 160M126 180Q150 168 166 150'), '#DBA462', 17);
  for (const [x, y, a, b] of [[70, 130, 50, 38], [180, 126, 50, 38], [125, 76, 64, 52], [125, 128, 58, 40]]) flausch(c, x, y, a, b, 13, '#F9B4CD', 3);
  for (const [x, y] of [[100, 60], [150, 90], [66, 118], [178, 112], [124, 132]]) flausch(c, x, y, 17, 12, 8, '#FFFFFF', 0);
  [[70, 96], [180, 92], [125, 48], [98, 122], [152, 128], [50, 146], [202, 142], [96, 74], [156, 60]].slice(0, n).forEach(([x, y]) => { strich(c, Weg(`M${x} ${y - 24}V${y - 8}`), '#96592A', 1.6); mini(c, 'goldzucker', x, y, .82); });
  flausch(c, 90, 260, 24, 9, 8, '#A5CFA9', 1.8); flausch(c, 162, 261, 20, 8, 8, '#A5CFA9', 1.8);
}, 2.5);
const lampion = (s, an, i) => bild(s, `lampion_${an ? 1 : 0}_${i % 4}`, 50, 90, c => { strich(c, Weg('M25 88V28'), '#96592A', 7); strich(c, Weg('M25 88V28'), '#FFF1DE', 4); if (an) { const g = c.createRadialGradient(25, 22, 4, 25, 22, 24); g.addColorStop(0, 'rgba(255,225,130,.9)'); g.addColorStop(1, 'rgba(255,225,130,0)'); fuell(c, Kreis(25, 22, 24), g); } keks(c, Kreis(25, 22, 12, 13), an ? ['#FFD45E', '#F58DB3', '#9DBBF0', '#A9DDB5'][i % 4] : '#E6DDE4', 1.8); strich(c, Weg('M17 13Q25 9 33 13M17 31Q25 35 33 31'), an ? '#FFF7DC' : '#CFC3CC', 1.8); }, 3);

// Langer Text mit Figur, zum Weitertippen
function erzaehl(s, k, n, danach) {
  const L = LEUTE[k];
  fenster(s, `${L.name}, Kapitel ${n + 1} von 5`, [{ text: n < 4 ? 'Bis bald!' : 'Wie schön!', los: danach }], ' ');
  const bz = G > 1 ? 260 : 0, tx = B / 2 + 110, d = s.dialog, alt = d.k[0], teile = [zeig(s, B / 2, H / 2, platte(s, 760 + bz, 400, 'rosa')).setDepth(904), text(s, B / 2, 168, `${L.name}, Kapitel ${n + 1} von 5`, 28, STIL.dunkel, 800).setDepth(905), person(s, B / 2 - 260 - bz / 2, 440, figurbild(s, L.look)).setScale(2.1).setDepth(906), text(s, tx, 300, L.kapitel[n], 23).setOrigin(.5).setWordWrapWidth(470 + bz).setAlign('left').setLineSpacing(5).setDepth(906)];
  teile.forEach(t => t.setScrollFactor(0, 0, true)); teile[2].mimik.rede(3600); alt.setPosition(tx, 462).setDepth(910); alt.once(Phaser.GameObjects.Events.DESTROY, () => teile.forEach(t => t.destroy()));
}

class Dorf extends Laufwelt {
  constructor() { super('Dorf'); }
  create() {
    const W = 2040, R4 = Phaser.Geom.Rectangle; const fertig = bauFertig();
    if (!S.baum) S.baum = uhr() - 3 * TAGE.baum;   // beim ersten Besuch hängt schon etwas
    zeig(this, W / 2, H / 2, landbild(this, 'dorf', W)).setDepth(0);
    this.start(120, 400, W, new R4(40, 300, W - 80, 250));
    zeig(this, 62, 400, wegweiserbild(this, 'Garten'), true).setDepth(400);
    this.ort({ x: 62, y: 408, hoch: 150, mitte: 60, text: () => 'Zurück in den Garten', los: () => this.wechsel('Garten', { von: 'Land' }) });
    this.heim = knopf(this, B - 84 * G, 112 * G, Math.round(150 * G), Math.round(66 * G), 'Heim', () => { if (!this.dialog && !this.pausiert) this.wechsel('Garten', { von: 'Land' }); }).setDepth(790).setScrollFactor(0, 0, true);
    this.bau = {}; this.leute = {};
    for (const k of Object.keys(DORF)) this.baue(k);
    this.baumbild = zeig(this, 780, 470, wunderbaum(this, baumReif()), true).setDepth(466);
    this.ort({ x: 780, y: 486, hoch: 250, mitte: 110, text: () => baumReif() ? `Wunderbaum: ${baumReif()} Goldzucker pflücken` : 'Wunderbaum', los: () => this.baumTun() });
    for (let i = 0; i < TAGE.lichter; i++) zeig(this, 150 + i * 158, 592, lampion(this, i < lichter(), i), true).setDepth(592);
    if (!S.dorfDa) { S.dorfDa = true; sichern(); this.time.delayedCall(700, () => fenster(this, 'Willkommen im Zuckerdorf!', [{ text: 'Ich helfe mit!' }], 'Bring Backwaren zu den Baustellen, dann bauen die Leute.')); }
    if (fertig) this.time.delayedCall(900, () => this.feier(fertig));
  }
  baue(k) {
    const D = DORF[k], n = dorfStufe(k), offen = !!S.dorf[k]?.bis; this.bau[k]?.forEach(o => o.destroy()); const teile = this.bau[k] = [zeig(this, D.x, 300, dorfbild(this, k, n), true).setDepth(262)];
    if (k === 'muehle' && n > 3) { const f = zeig(this, D.x, 300 - 160, fluegelbild(this)).setDepth(263); this.fluegel = f; teile.push(f); }
    if (offen) { teile.push(zeig(this, D.x, 300, geruestbild(this), true).setDepth(264)); [-60, 50].forEach((dx, i) => { const w = gestalt(this, D.x + dx, 316, figurbild(this, { figur: 1, frisur: 3, haar: i, haut: i * 2, kleidung: 3 - i * 2 })); w.setScale(.8).setDepth(317); w.arbeitet = true; teile.push(w); }); }
    if (!this.orte.some(o => o.bau === k)) this.ort({ bau: k, x: D.x, y: 306, hoch: 190, feld: new Phaser.Geom.Rectangle(D.x - 105, 70, 210, 225), text: () => S.dorf[k]?.bis ? `${D.name}: noch ${dauerText(S.dorf[k].bis - uhr())}` : dorfStufe(k) === 5 ? `${D.name}, fertig gebaut` : `${D.name}: Phase ${dorfStufe(k) + 1} von 5`, los: () => this.bauTun(k) });
    if (n && !this.leute[k]) {
      const f = this.leute[k] = gestalt(this, D.x + 78, 350, figurbild(this, LEUTE[k].look)); f.setDepth(350); f.heim = D.x + 78; f.wart = 0;
      f.blase = zeig(this, f.x + 34, 238, kundenblase(this)).setDepth(351); f.blase.setScale(f.blase.scale * .5); f.wunsch = zeig(this, f.x + 35, 234, warenbild(this, LEUTE[k].mag)).setDepth(352); f.wunsch.setScale(f.wunsch.scale * .55);
      this.ort({ get x() { return f.x; }, y: 352, hoch: 130, mitte: 50, nachrang: -1, text: () => S.tag.besuch.includes(k) ? `Mit ${LEUTE[k].name} reden` : `${LEUTE[k].name} etwas schenken`, los: () => this.besuch(k) });
    }
  }
  bauTun(k) {
    const D = DORF[k], n = dorfStufe(k), q = bauStand(k), zurueck = { text: 'Zurück' };
    if (n === 5) return fenster(this, `${D.name} ist fertig`, [zurueck], D.sagt(5));
    if (q.bis) return fenster(this, `${D.name} wird gebaut`, [zurueck], `Noch ${dauerText(q.bis - uhr())}. Du kannst ruhig weggehen, hier wird weitergebaut.`);
    const K = bauKosten(k), fehlt = bauFehlt(k), da = fehlt.filter(([a]) => ware(a)), b = baustelle();
    fenster(this, `${D.name}, Phase ${n + 1} von 5`, [
      ...Object.entries(K.waren).map(([a, m]) => { const g = Math.min(m, q.gab[a] || 0); return { bild: S.gebacken[a] ? warenbild(this, a) : symbol(this, 'samen'), text: S.gebacken[a] ? REZEPT[a].name : 'Neues Rezept', unter: `${g} von ${m}\n${g >= m ? 'Alles da' : `Du hast ${ware(a)}`}`, an: g < m && ware(a) > 0, los: () => { const x = Math.min(m - g, ware(a)); this.gib(k, [[a, x]]); this.bauTun(k); } }; }),
      fehlt.length ? { text: da.length ? 'Alles Vorhandene bringen' : 'Back erst noch etwas dafür', an: da.length > 0, los: () => { this.gib(k, da.map(([a, m]) => [a, Math.min(m, ware(a))])); this.bauTun(k); } }
        : { text: b ? `Erst wird ${DORF[b].name} fertig` : `Bauen für ${talerText(K.taler)}`, an: !b && S.taler >= K.taler, los: () => { S.taler -= K.taler; q.bis = uhr() + TAGE.bauzeit[n] * STUNDE; sichern(); this.baue(k); ton({ von: 300, bis: 900, dauer: .4 }); funkeln(this, D.x, 200, 18); this.ich.mimik.fuehle('froh', 1800); meldung(this, D.x, 130, `Fertig in ${dauerText(q.bis - uhr())}`, STIL.blau); } }, zurueck],
      `Danach: ${D.sagt(n + 1)}${fehlt.length || S.taler >= K.taler ? '' : `. Dir fehlen noch ${talerText(K.taler - S.taler)}`}`);
  }
  gib(k, liste) {
    const q = bauStand(k); for (const [a, m] of liste) { S.ware[a] -= m; q.gab[a] = (q.gab[a] || 0) + m; erfahre(m * 2); for (let i = 0; i < Math.min(m, 5); i++) this.time.delayedCall(i * 90, () => fliege(this, warenbild(this, a), this.ich.x, this.ich.y - 60, DORF[k].x, 220, null, .6)); }
    sichern(); ton({ von: 500, bis: 900, dauer: .2 });
  }
  feier(k) {
    const n = dorfStufe(k), D = DORF[k]; this.baue(k); this.leute[k].mimik.tu('tanzen'); ton({ form: 'rauschen', dauer: .2 }); for (let i = 0; i < 4; i++) this.time.delayedCall(i * 260, () => { funkeln(this, D.x + (i % 2 ? 50 : -50), 120 + i * 30, 14); ton({ von: [523, 659, 784, 1047][i], dauer: .3 }); });
    this.urkunde(`${D.name}: Phase ${n} von 5 ist fertig!`, D.sagt(n), 'rang'); if (dorfFertig()) this.time.delayedCall(4200, () => { tanzen(this, [this.ich, ...Object.values(this.leute), ...this.begleiter], 9600); this.urkunde('Das ganze Zuckerdorf steht!', 'Du hast ein Dorf wieder aufgebaut', 'herz'); });
  }
  besuch(k) {
    const L = LEUTE[k], h = S.freund[k] || 0, kap = kapitel(k), naechst = TAGE.herzen[kap], schon = S.tag.besuch.includes(k); this.leute[k].mimik.fuehle('froh', 900);
    const gabe = [L.mag, ...Object.keys(REZEPT).filter(a => a !== L.mag && ware(a) > 0).sort((a, b) => ware(b) - ware(a))].slice(0, 4);
    fenster(this, L.name, [...(schon ? [] : gabe.map(a => ({ bild: warenbild(this, a), text: S.gebacken[a] ? REZEPT[a].name : '???', zahl: ware(a) || '', unter: a === L.mag ? 'Lieblingskuchen\n2 Herzen' : '1 Herz', an: ware(a) > 0, los: () => {
      S.ware[a]--; S.freund[k] = h + (a === L.mag ? 2 : 1); S.tag.besuch.push(k); erfahre(10); const neu = kapitel(k) > kap; if (neu) plus('goldzucker', 2 + kap); sichern();
      this.leute[k].mimik.tu('verliebt'); this.ich.mimik.fuehle('froh', 1500); fliege(this, warenbild(this, a), this.ich.x, this.ich.y - 50, this.leute[k].x, 290, null, .7); fliege(this, symbol(this, 'herz'), this.leute[k].x, 280, this.leute[k].x, 220); ton({ von: 500, bis: 1000, form: 'sine', dauer: .3 });
      if (neu) this.time.delayedCall(1100, () => { const dank = () => this.urkunde('Neues Kapitel', `${L.name} schenkt dir ${2 + kap} Goldzucker`, 'goldzucker'); if (this.dialog) dank(); else erzaehl(this, k, kap, dank); }); else meldung(this, this.leute[k].x, 210, naechst ? `Noch ${naechst - S.freund[k]} Herzen bis zur nächsten Geschichte` : 'Danke, das ist lieb!', STIL.rotT);
    } }))), ...(kap ? [{ text: kap > 1 ? 'Geschichten noch einmal hören' : 'Geschichte noch einmal hören', los: () => this.nochmal(k, 0, kap) }] : []), { text: 'Zurück' }], schon ? 'Danke für heute! Morgen freue ich mich wieder über etwas.' : `${h} Herzen${naechst ? `, bei ${naechst} erzählt ${L.name} weiter` : ''}`);
  }
  nochmal(k, n, bis) { erzaehl(this, k, n, () => { if (n + 1 < bis) this.nochmal(k, n + 1, bis); }); }
  baumTun() {
    const n = baumReif();
    if (n) {
      plus('goldzucker', n); S.baum = n >= TAGE.baumMax ? uhr() : S.baum + n * TAGE.baum; erfahre(n * 3); sichern(); this.baumbild.setTexture(wunderbaum(this, 0)); this.tweens.add({ targets: this.baumbild, angle: { from: -2, to: 2 }, yoyo: true, repeat: 2, duration: 90, onComplete: () => this.baumbild.setAngle(0) });
      for (let i = 0; i < n; i++) this.time.delayedCall(i * 110, () => { fliege(this, symbol(this, 'goldzucker'), 700 + (i * 53) % 160, 300 + (i * 31) % 80, this.ich.x, this.ich.y - 50); ton({ von: 800 + i * 70, bis: 1200 + i * 70, dauer: .12 }); }); this.ich.mimik.fuehle('froh', 1600); return meldung(this, 780, 230, `+${n} Goldzucker`, STIL.rotT);
    }
    const da = Object.keys(REZEPT).filter(a => S.gebacken[a]);
    fenster(this, 'Rezepte vergolden', [...da.map(a => ({ bild: warenbild(this, a), text: REZEPT[a].name, unter: goldStueck(a) ? 'Vergoldet' : `${goldPreis(a)} Goldzucker`, an: !goldStueck(a) && habe('goldzucker') >= goldPreis(a), los: () => { plus('goldzucker', -goldPreis(a)); S.gold.push(a); erfahre(40); sichern(); vergolde(this, a); this.urkunde(`${REZEPT[a].name} ist jetzt aus Gold!`, 'Bringt für immer die Hälfte mehr Taler', 'goldzucker'); funkeln(this, 780, 300, 24, [0xf2b035, 0xffffff, 0xffe9a8]); } })), { text: 'Zurück' }],
      `Du hast ${habe('goldzucker')} Goldzucker. Gold bringt die Hälfte mehr. Am Baum wächst neuer in ${dauerText(TAGE.baum - (uhr() - S.baum))}.`);
  }
  update(zeit, ms) {
    super.update(zeit, ms);
    if (this.fluegel?.active) this.fluegel.angle += ms * .03;
    const n = baumReif(); if (n !== this.baumN) { this.baumN = n; this.baumbild.setTexture(wunderbaum(this, n)); }
    if (n && Math.random() < ms / 260) glitzer(this, 780 + Phaser.Math.Between(-90, 90), 330 + Phaser.Math.Between(-90, 60), 0xf2b035, .3);
    if (Math.random() < ms / 500 && lichter()) { const i = Math.floor(Math.random() * lichter()); glitzer(this, 150 + i * 158, 525, 0xffe9a8, .3); }
    for (const [k, f] of Object.entries(this.leute)) {   // schlendern vor ihrem Haus auf und ab
      if (!f.ziel && (f.wart -= ms) < 0) f.ziel = f.heim + Phaser.Math.Between(-60, 70);
      if (f.ziel) { const d = f.ziel - f.x; if (Math.abs(d) < 3 || Math.abs(f.x - this.ich.x) < 90) { f.ziel = 0; f.wart = 2500 + Math.random() * 4500; } else { f.x += Math.sign(d) * ms * .035; f.scaleX = Math.sign(d); } }
      this.geh(f, !!f.ziel, zeit); const w = !S.tag.besuch.includes(k); f.blase.setVisible(w).setX(f.x + 34); f.wunsch.setVisible(w).setX(f.x + 35);
    }
    for (const t of Object.values(this.bau)) for (const o of t) if (o.arbeitet) o.mimik.tu('pfluecken', 200);
    for (const k of Object.keys(DORF)) { const q = S.dorf[k], w = `${q?.n || 0},${!!q?.bis}`; this.gebaut ??= {}; if (this.gebaut[k] !== undefined && this.gebaut[k] !== w) this.baue(k); this.gebaut[k] = w; }   // auch, was Mitspieler bauen
    if (baustelle() && !this.dialog && !this.still && !this.karte) { const k = bauFertig(); if (k) this.feier(k); }
  }
}
// Vergoldete Ware wird neu gemalt, überall
function vergolde(s, a) { for (const l of [1, 2, 3]) { const k = `wa_${a}_${l}`; if (s.textures.exists(k)) { s.textures.remove(k); delete MASS[k]; } } }

// ---------- Heute: Aufgaben, Rezept des Tages, Stempelkarte ----------
class Heute extends Basis {
  constructor() { super('Heute'); }
  create() {
    zeig(this, M, H / 2, landbild(this, 'wolken', 1500)); this.aufbau({ leiste: false }); zeig(this, M, 350, platte(this, W(940), 560, 'rosa'));
    text(this, X(360), 42, 'Heute in deiner Bäckerei', 34, STIL.dunkel, 800).setStroke(STIL.weiss, 8);
    const kn = [knopf(this, X(860), 40, W(170), 68, 'Garten', () => this.wechsel('Garten', { von: 'Album' }))], a = S.tag.rezept, klein = (t, w) => t.setScale(Math.min(1, w / t.width));
    zeig(this, X(142), 230, platte(this, W(232), 280, 'wahl')); text(this, X(142), 118, 'Rezept des Tages', 21, STIL.dunkel, 800); const w = zeig(this, X(142), 204 - 24 * (G - 1), warenbild(this, a)); w.setScale(w.scale * 1.9); this.tweens.add({ targets: w, y: '-=8', yoyo: true, repeat: -1, duration: 900, ease: 'Sine.easeInOut' });
    klein(text(this, X(142), 286 - 36 * (G - 1), REZEPT[a].name, 23, STIL.rotT, 800), W(196)); text(this, X(142), 324, `Bringt heute doppelt:\n${talerText(preis(a))} je Stück`, 18);
    S.tag.auf.forEach((q, i) => {
      const x = X(372 + i * 222), A = AUFGABE[q.art], n = Math.min(q.ziel, geschafft(q)), da = n >= q.ziel; zeig(this, x, 230, platte(this, W(212), 280, q.fertig ? 'aus' : 'hell')); const b = zeig(this, x, 158, symbol(this, A.bild)); b.setScale(b.scale * 2).setAlpha(q.fertig ? .5 : 1);
      klein(text(this, x, 220, A.sagt(q.ziel), 19, STIL.dunkel, 800), W(182)); this.add.rectangle(x, 252, 160, 15, STIL.leer).setStrokeStyle(2, STIL.keks); if (n > 0) this.add.rectangle(x - 79, 252, 158 * n / q.ziel, 12, STIL.pink).setOrigin(0, .5);
      if (q.fertig) text(this, x, 316, 'Geschafft!', 24, STIL.blau, 800); else { text(this, x, 280, `${zahl(n)} von ${q.ziel}`, 17); kn.push(knopf(this, x, 328, W(186), 66, da ? 'Abholen' : `+${zahl(tagesLohn())} Taler`, () => { aufgabeLohn(q); sichern(); [523, 784, 1047].forEach((f, j) => ton({ von: f, dauer: .2 + j * .1 })); this.scene.restart({ gestempelt: true }); }, { an: da, gr: 21 })); }
    });
    const p = S.stempel % TAGE.karte, nr = Math.floor(S.stempel / TAGE.karte) + 1; text(this, M, 398, `Stempelkarte ${nr}`, 25, STIL.dunkel, 800);
    for (let i = 0; i < TAGE.karte; i++) {
      const x = X(77 + i * 89.5), da = i < p; zeig(this, x, 466, platte(this, W(84), 84, 'hell')); const b = zeig(this, x, 466, symbol(this, da ? 'stempel' : i === 4 ? 'goldzucker' : i === 9 ? 'rang' : 'stempel')); b.setScale(b.scale * (da ? 1.25 : 1)); if (!da) b.setAlpha(i === 4 || i === 9 ? .6 : .13);
      if (da) b.setAngle((i * 37) % 24 - 12); if (da && i === p - 1 && this.scene.settings.data?.gestempelt) { const g = b.scale; this.tweens.add({ targets: b, scale: { from: g * 3, to: g }, alpha: { from: 0, to: 1 }, duration: 320, ease: 'Quad.easeIn', onComplete: () => { funkeln(this, x, 466, 14); ton({ form: 'rauschen', dauer: .1 }); } }); }
    }
    text(this, M, 540, 'Beim 5. Stempel gibt es 4 Goldzucker, bei voller Karte 8 und ein Licht im Zuckerdorf.', 19);
    text(this, M, 574, `Stempel verfallen nie. ${lichter()} von ${TAGE.lichter} Lichtern brennen, jedes bringt 2 % mehr Taler.`, 19);
    this.wahl = new Wahl(kn, kn.length > 1 ? 1 : 0);
  }
  update(z, ms) { const t = this.lies(); if (!this.takt(t, ms)) this.wahl.tasten(t); }
}
