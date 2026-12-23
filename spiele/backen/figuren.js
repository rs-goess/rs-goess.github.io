// Backen!: Menschen und Tiere. Jede Figur ist eine Gelenkpuppe aus einzelnen Teilen und bewegt sich selbst:
// atmen, schauen, winken, hüpfen, sich drehen, tanzen. c.mimik steuert sie: fuehle(laune), rede(ms), geht(ja), tu(was).
const jeans = L => L.kleidung === 1 ? '#7B4323' : '#3B4A8C';
// Zeichnet die ganze Figur oder nur einen Teil davon für die Gelenkpuppe
function malFigur(c, L, extra, teil) {
  const T = n => !teil || teil === n;
  const haut = LOOK.haut[L.haut], haar = LOOK.haar[L.haar], stoff = LOOK.kleidung[L.kleidung], junge = L.figur === 1, hose = L.kleidung % 2 === 1, frisur = junge ? -1 : L.frisur;   // Frisuren hinter dem Kopf gibt es nur beim Mädchen
  if (T('hinten') && frisur === 2) keks(c, Weg('M17 34Q15 8 36 8Q57 8 55 34L58 62Q36 70 14 62Z'), haar, 1.6);
  if (T('hinten') && frisur === 1) for (const x of [11, 61]) { keks(c, Kreis(x, 42, 6.5, 9), haar, 1.5); keks(c, Kreis(x, 55, 5, 7), haar, 1.5); fuell(c, Kreis(x, 49, 3), '#D7263D'); }
  if (T('hinten') && frisur === 3) keks(c, Kreis(36, 10.500, 7.500), haar, 1.6);
  for (const [x, n] of [[28, 'beinL'], [44, 'beinR']]) if (T(n)) { keks(c, Eck(x - 4, 82, 8, 14, 3), hose ? stoff : junge ? jeans(L) : haut, 1.4); keks(c, Kreis(x, 98, 6.5, 3.5), '#7A1440', 1); }
  for (const [a, b, n] of [[23, 11, 'armL'], [49, 61, 'armR']]) if (T(n)) { const p = Weg(`M${a} 62L${b} 77`), k = Weg(`M${a} 62L${a + (b - a) * .3} 66.500`); strich(c, p, '#96592A', 10); strich(c, p, haut, 7); if (!hose || junge) { strich(c, k, '#96592A', 11.500); strich(c, k, hose ? '#FFF7FA' : stoff, 9); } }
  if (T('rumpf')) {
    if (hose) { keks(c, Weg('M36 52Q22 52 21 64L20 88H52L51 64Q50 52 36 52Z'), '#FFF7FA', 1.6); keks(c, Weg('M25 66H47L52 89H37L36 84L35 89H20Z'), stoff, 1.4); strich(c, Weg('M27 66V55M45 66V55'), stoff, 3.4); }
    else if (junge) { keks(c, Weg('M21 76H51L52 89H37L36 84L35 89H20Z'), jeans(L), 1.4); keks(c, Weg('M36 52Q21 52 20 65L20 79Q36 83 52 79L52 65Q51 52 36 52Z'), stoff, 1.6); spritz(c, Weg('M21 68Q36 72 51 68'), 2.6); }
    else { keks(c, Weg('M36 52Q25 52 23 62L15 86Q36 95 57 86L49 62Q47 52 36 52Z'), stoff, 1.6); spritz(c, Weg('M17 84Q22 88 26 85.500Q31 90 36 87Q41 90 46 85.500Q50 88 55 84'), 2.6); }
    if (extra === 'schuerze') { keks(c, Weg('M28 60H44L49 84Q36 88 23 84Z'), '#FFF7FA', 1); mini(c, 'herz', 36, 73, .3); }
  }
  if (T('kopf')) { for (const x of [18.500, 53.500]) keks(c, Kreis(x, 38, 3, 3.600), haut, 1.4); keks(c, Kreis(36, 34, 18, 17.5), haut, 1.8); }
  if (!teil) malGesicht(c, 'mitte', 'laecheln', 0, junge);
  if (T('haar')) {
    const vorn = [ 'M17 33Q14 12 36 12Q58 12 55 33Q50 22 40 22Q30 28 17 33Z', 'M17 34Q14 13 36 13Q58 13 55 34Q52 22 36 19Q20 22 17 34Z', 'M17 36Q14 12 36 12Q58 12 55 36Q54 24 32 21Q24 28 17 36Z', 'M17 32Q16 12 36 12Q56 12 55 32Q46 20 36 21Q26 20 17 32Z' ][L.frisur];
    if (!junge) keks(c, Weg(vorn), haar, 1.2);
    else if (L.frisur === 2) for (const [x, y] of [[19, 27], [21, 19], [28, 14], [36, 12], [44, 14], [51, 19], [53, 27], [29, 21], [37, 20], [45, 21]]) { keks(c, Kreis(x, y, 5.6), haar, 1); strich(c, Weg(`M${x - 2.5} ${y + 1}q2.5 -4 5 0`), 'rgba(255,255,255,.3)', 1.2); }
    else if (L.frisur === 3) { for (const v of [-1, 1]) keks(c, Eck(36 + v * 17 - 2.5, 25, 5, 12, 2.5), haar, 1); keks(c, Weg('M18 27Q16 9 36 9Q56 9 54 27Q36 22 18 27Z'), stoff, 1.6); keks(c, Weg('M33 23Q50 20 62 27Q63 31 56 31Q46 26 33 28Z'), stoff, 1.4); fuell(c, Kreis(36, 9, 2.4), '#FFF7FA'); }
    else keks(c, Weg(L.frisur ? 'M17 34Q13 12 34 11Q58 9 55 34Q53 26 48 22Q36 27 26 19Q21 25 17 34Z' : 'M17 33Q14 22 19 18L17 10L26 13L30 6L36 11L44 6L46 13L55 11L53 18Q58 24 55 33Q52 26 47 23L42 28L37 22L31 28L27 23Q20 26 17 33Z'), haar, 1.3);
    if (!junge || L.frisur < 2) strich(c, Weg('M27 18.500Q32 15.500 38 16'), 'rgba(255,255,255,.45)', 2.200);
  }
  if (T('hut') && L.hut) mini(c, L.hut, 36, 9, .85);
  if (T('hut') && extra === 'muetze') { keks(c, Weg('M22 16Q12 2 26 1Q36 -6 46 1Q60 2 50 16Z'), '#FFF7FA', 1.5); keks(c, Eck(21, 13, 30, 6, 3), '#F9B4CD', 1); }
  if (T('bart') && extra === 'bart') keks(c, Weg('M36 42Q30 39 26 43.500Q31 47 36 44Q41 47 46 43.500Q42 39 36 42Z'), haar, .8);
  if (teil === 'rueck') { keks(c, Kreis(36, 33, 18.500, 18), junge && L.frisur === 3 ? stoff : haar, 1.8); strich(c, Weg('M27 24Q30 36 28 46M36 22V48M45 24Q42 36 44 46'), 'rgba(90,45,25,.3)', 1.500); }
}

// Gesicht als eigene Lage, damit es blinzeln, schauen und lachen kann. Ausschnitt 44 × 34, Mitte bei (36, 40).
// augen: mitte, links, rechts, halb, zu, froh, gross, traurig, herz, zwinkern   mund: laecheln, lachen, o, traurig, reden, gaehn, zunge
function malGesicht(c, augen, mund, tief = 0, junge = false) {
  for (const v of [-1, 1]) {
    const x = 36 + v * 7.900, y = 36.500, freude = ['froh', 'herz', 'zwinkern'].includes(augen);
    const rot = c.createRadialGradient(36 + v * 11.500, 43.500, 0, 36 + v * 11.500, 43.500, 5); rot.addColorStop(0, `rgba(240,90,130,${freude ? .8 : .5})`); rot.addColorStop(1, 'rgba(240,90,130,0)');
    fuell(c, Kreis(36 + v * 11.500, 43.500, 5, 4), rot); const zu = augen === 'zu' || augen === 'muede';
    const braue = augen === 'traurig' ? `M${x - 3} ${30 - v}Q${x} 29.400 ${x + 3} ${30 + v}` : `M${x - 3} ${30.500 + (v < 0 ? .6 : -.2)}Q${x} ${augen === 'gross' || freude ? 26.400 : 28} ${x + 3} ${30.500 + (v < 0 ? -.2 : .6)}`;
    strich(c, Weg(braue), 'rgba(90,45,25,.65)', junge ? 1.900 : 1.200);
    if (augen === 'herz') { mini(c, 'herz', x, y + .5, .27); continue; }
    if (zu) { strich(c, Weg(`M${x - 3.200} ${y + .5}Q${x} ${y + 3} ${x + 3.200} ${y + .5}`), '#5A2A1C', 1.500); continue; }
    if (augen === 'froh' || augen === 'zwinkern' && v > 0) { strich(c, Weg(`M${x - 3.300} ${y + 1.200}Q${x} ${y - 3.600} ${x + 3.300} ${y + 1.200}`), '#5A2A1C', 1.700); continue; }
    const g = augen === 'gross' ? 1.320 : 1.140, blick = { links: -1, rechts: 1 }[augen] ?? 0;
    c.save();
    if (augen === 'halb') { c.beginPath(); c.rect(x - 6, y - .2, 12, 8); c.clip(); }
    fuell(c, Kreis(x, y, 3.500 * g, 4.300 * g), '#FFFDFB');
    c.save(); c.clip(Kreis(x, y, 3.500 * g, 4.300 * g));
    fuell(c, Kreis(x + blick * 1.100, y + .3, 2.900 * g, 3.700 * g), '#5A2A1C'); fuell(c, Kreis(x + blick * 1.100, y + 1.900, 2 * g, 1.700 * g), '#A5613A');
    fuell(c, Kreis(x + blick * 1.100, y + .2, 1.500 * g, 1.900 * g), '#2B120C');
    fuell(c, Kreis(x + blick * .8 - 1, y - 1.500, 1.200 * g), '#fff'); fuell(c, Kreis(x + blick * .8 + 1.100, y + 1.700, .6 * g), '#fff'); c.restore(); c.restore();
    const o = augen === 'halb' ? y - .2 : y - 2.600 * g, b = augen === 'halb' ? 0 : 2.600;
    strich(c, Weg(`M${x - 3.300 * g} ${o}Q${x} ${o - b} ${x + 3.300 * g} ${o}`), '#5A2A1C', 1.300); if (!junge) strich(c, Weg(`M${x + v * 3.200 * g} ${o}l${v * 1.200} -.900`), '#5A2A1C', 1.100);
  }
  strich(c, Weg('M35.300 41.200Q36 41.900 36.700 41.200'), 'rgba(150,70,45,.55)', 1);
  const y = 44.500 + tief, lippe = '#A33A4C';
  if (mund === 'laecheln') strich(c, Weg(`M32.600 ${y}Q36 ${y + 3.400} 39.400 ${y}`), lippe, 1.500);
  if (mund === 'traurig') strich(c, Weg(`M33.400 ${y + 2}Q36 ${y - .4} 38.600 ${y + 2}`), lippe, 1.500);
  if (mund === 'lachen' || mund === 'reden') { const h = mund === 'lachen' ? 7 : 4, p = Weg(`M32 ${y - .6}Q36 ${y + .4} 40 ${y - .6}Q39.500 ${y + h - 1} 36 ${y + h - 1}Q32.500 ${y + h - 1} 32 ${y - .6}Z`); fuell(c, p, '#8C2338'); c.save(); c.clip(p); fuell(c, Kreis(36, y + h, 3.200, 2.600), '#F48BA0'); c.restore(); strich(c, p, lippe, 1.100); }
  if (mund === 'gaehn') { fuell(c, Kreis(36, y + 2, 3.200, 4), '#8C2338'); fuell(c, Kreis(36, y + 4.200, 2.200, 1.500), '#F08BA0'); }
  if (mund === 'zunge') { strich(c, Weg(`M32.200 ${y}Q36 ${y + 3.600} 39.800 ${y}`), lippe, 1.500); fuell(c, Weg(`M35.500 ${y + 1.600}H39Q39.400 ${y + 6} 37.200 ${y + 6}Q35.300 ${y + 6} 35.500 ${y + 1.600}Z`), '#F0708C'); }
  if (mund === 'o') { fuell(c, Kreis(36, y + 1.500, 1.900, 2.400), '#8C2338'); strich(c, Kreis(36, y + 1.500, 1.900, 2.400), lippe, 1); }
}
const gesichtsbild = (s, augen, mund, tief = 0, junge = false) => bild(s, `ges_${augen}_${mund}_${tief}${junge ? 'j' : ''}`, 44, 34, c => { c.translate(-14, -23); malGesicht(c, augen, mund, tief, junge); }, 6);

// Der Name steht für ein Aussehen. Gemalt wird erst, wenn eine Figur auftritt.
const AUSSEHEN = {};
const figurbild = (s, L, extra = '') => { const key = `fig_${L.figur ? 'j' : ''}${L.frisur}${L.haar}${L.haut}${L.kleidung}${L.hut ?? ''}${extra}`; AUSSEHEN[key] = { L: { ...L }, extra }; return key; };

// ---------- Tiere, 88 × 84, Pfoten unten bei 78 ----------
const FELL = { katze: ['#FFF4E6', '#F2AE68', '#FFFFFF'], hase: ['#F9D9E7', '#F3BFD5', '#FFFFFF'], hund: ['#EDBB84', '#B67444', '#FFF3E2'],
  kuh0: ['#FFFDFA', '#F39BBB', '#FFD3DE'], kuh1: ['#FFF8EE', '#A8683C', '#FFD3DE'], kuh2: ['#FFFDFA', '#9AA3DE', '#FFD3DE'], kuh3: ['#F4C592', '#FFF8EE', '#FFD9DF'] };
const istKuh = k => k.startsWith('kuh');
const TIERTEIL = {
  schwanz(c, k, [f, d, h]) {
    if (istKuh(k)) { const p = Weg('M17 52Q7 50 8 62'); strich(c, p, '#96592A', 6); strich(c, p, f, 3.400); flausch(c, 8, 66, 4.500, 5.500, 7, d, 1.2); }
    if (k === 'katze') { const p = Weg('M17 60Q2 56 5 40Q7 30 14 33'); strich(c, p, '#96592A', 14); strich(c, p, f, 10.5); const e = Weg('M5.500 40Q7 31 13 33.500'); strich(c, e, d, 10.500); }
    if (k === 'hase') flausch(c, 12, 58, 9, 9, 9, h, 1.4);
    if (k === 'hund') { flausch(c, 11, 46, 9, 10, 8, f, 1.5); flausch(c, 9, 41, 5, 5, 7, h, .6); }
  },
  beinA(c, k, [f, d, h]) { for (const x of [23, 43]) { keks(c, Eck(x - 5, 64, 10, 14, 5), k === 'katze' ? h : f, 1.3); strich(c, Weg(`M${x - 1} 75v2.500M${x + 2} 75v2.500`), 'rgba(90,45,25,.4)', 1); } },
  beinB(c, k, [f, d, h]) { for (const x of [32, 51]) { keks(c, Eck(x - 5, 65, 10, 13, 5), k === 'katze' ? h : f, 1.3); strich(c, Weg(`M${x - 1} 75v2.500M${x + 2} 75v2.500`), 'rgba(90,45,25,.4)', 1); } },
  leib(c, k, [f, d, h]) {
    if (istKuh(k)) { keks(c, Weg('M25 68Q26 77 32 76Q38 77 39 68Z'), h, 1.2); for (const x of [29.500, 34.500]) keks(c, Eck(x - 1.300, 74, 2.600, 4, 1.300), '#F58DB3', .5); flausch(c, 33, 55, 22, 15.500, 16, f, 1.7, 0); flausch(c, 23, 49, 8, 6.500, 7, d, .3); flausch(c, 38, 58, 6.500, 5, 7, d, .3); flausch(c, 17, 61, 4, 4, 6, d, .3); return; }
    flausch(c, 34, 58, 20, 14, 14, f, 1.7); if (k === 'katze') { flausch(c, 24, 50, 8, 5, 7, d, .3); flausch(c, 37, 47, 6, 3.500, 6, d, .3); }
    flausch(c, 47, 60, 9, 9, 9, h, .3); strich(c, Weg('M26 63q3 3 6 0M20 57q3 3 6 0M33 56q3 3 6 0'), 'rgba(150,89,42,.28)', 1.300);
  },
  ohrH(c, k, [f, d]) {
    if (k !== 'hase') return;
    for (const [x, w, l] of [[45, -.3, 14.5], [61, .36, 13.5]]) { c.save(); c.translate(x, 28); c.rotate(w); keks(c, Kreis(0, -l * .72, 6.500, l), f, 1.6); fuell(c, Kreis(0, -l * .68, 3.300, l * .7), '#F08DB4'); c.restore(); }
  },
  kopf(c, k, [f, d, h]) {
    if (istKuh(k)) {
      for (const v of [-1, 1]) { keks(c, Weg(`M${53 + v * 9} 20Q${53 + v * 9} 9 ${53 + v * 15} 9Q${53 + v * 17} 16 ${53 + v * 15} 22Z`), '#FFE9B8', 1.2); c.save(); c.translate(53 + v * 21, 27); c.rotate(v * .35); keks(c, Kreis(0, 0, 8, 4.800), v < 0 ? d : f, 1.3); fuell(c, Kreis(0, .5, 4.500, 2.300), '#F7A6C2'); c.restore(); }
      flausch(c, 53, 34, 19, 17, 15, f, 1.7); flausch(c, 43.500, 30, 8, 8.500, 8, d, .2); flausch(c, 53, 17.500, 7, 5, 7, d === '#FFF8EE' ? d : f, .8);
      keks(c, Kreis(53, 46, 14, 8.500), h, 1.4); strich(c, Weg('M37 55Q53 64 69 55'), '#3B47A6', 4); keks(c, Weg('M48.500 58H57.500L59.500 67H46.500Z'), '#F2B035', 1); fuell(c, Kreis(53, 67.500, 1.700), '#7A3B1E'); return;
    }
    if (k === 'katze') for (const v of [-1, 1]) { const x = 53 + v * 12; keks(c, Weg(`M${x - 8} 28Q${x + v * 3} 2 ${x + v * 5} 7Q${x + 8 + v} 14 ${x + 8} 29Z`), v < 0 ? d : f, 1.6); fuell(c, Weg(`M${x - 3} 25Q${x + v * 3} 11 ${x + v * 3.500} 13Q${x + 4 + v} 18 ${x + 4} 25Z`), '#F7A6C2'); }
    flausch(c, 53, 36, 21, 18, 16, f, 1.7);
    if (k === 'katze') { flausch(c, 43, 24, 8, 5.500, 7, d, .3); strich(c, Weg('M53 20v6M57.500 21l-1 5M49 21l.500 5'), d, 2.200); }
    if (k === 'hase') flausch(c, 53, 19, 7, 5, 7, h, .6);
    if (k === 'hund') { flausch(c, 53, 20, 8, 5, 7, h, .5); flausch(c, 62, 34, 7, 8, 8, h, .2); }
    flausch(c, 53, 46, 9.500, 6.500, 9, h, .3);
    if (k === 'katze') { strich(c, Weg('M38 53Q53 61 67 53'), '#E8437F', 4); keks(c, Kreis(53, 58.500, 3.200), '#F2B035', .8); }
    if (k === 'hund') { strich(c, Weg('M38 53Q53 61 67 53'), '#3B47A6', 4.500); keks(c, Weg('M47 56L59 56L53 65Z'), '#3B47A6', .7); }
    if (k === 'hase') { keks(c, Weg('M53 57Q44 51 44 57T53 58Q62 63 62 57T53 57Z'), '#8F98D8', .8); fuell(c, Kreis(53, 57.500, 2), '#FFFFFF'); }
  },
  ohrV(c, k, [f, d]) { if (k === 'hund') for (const v of [-1, 1]) { c.save(); c.translate(53 + v * 18, 26); c.rotate(-v * .3); flausch(c, 0, 9, 6.500, 13, 10, d, 1.5); c.restore(); } }
};
// Tiergesicht: auf, links, rechts, zu, froh, herz
function malTiergesicht(c, k, augen) {
  const froh = augen === 'froh' || augen === 'herz', blick = { links: -1, rechts: 1 }[augen] ?? 0;
  for (const v of [-1, 1]) {
    const x = 53 + v * 8.500, y = 36.500, r = c.createRadialGradient(53 + v * 14, 43.500, 0, 53 + v * 14, 43.500, 5.500); r.addColorStop(0, `rgba(240,90,130,${froh ? .75 : .5})`); r.addColorStop(1, 'rgba(240,90,130,0)'); fuell(c, Kreis(53 + v * 14, 43.500, 5.500, 4.500), r);
    if (augen === 'herz') { mini(c, 'herz', x, y, .33); continue; }
    if (augen === 'zu') { strich(c, Weg(`M${x - 4} ${y}Q${x} ${y + 4} ${x + 4} ${y}`), '#4A1F14', 1.8); continue; }
    if (augen === 'froh') { strich(c, Weg(`M${x - 4} ${y + 2}Q${x} ${y - 4.500} ${x + 4} ${y + 2}`), '#4A1F14', 2); continue; }
    fuell(c, Kreis(x, y, 4.800, 5.700), '#3B1A12'); fuell(c, Kreis(x + blick * .8, y + 2.700, 3.200, 2.300), '#8A4B2C'); fuell(c, Kreis(x - 1.500 + blick * 1.300, y - 2, 2), '#FFFFFF'); fuell(c, Kreis(x + 1.700 + blick, y + 1.800, 1), '#FFFFFF');
  }
  if (istKuh(k)) {
    for (const v of [-1, 1]) fuell(c, Kreis(53 + v * 5.500, 44, 1.600, 2.100), '#C85A7E');
    if (froh) { fuell(c, Weg('M48 48Q53 49.500 58 48Q57 53.500 53 53.500Q49 53.500 48 48Z'), '#8C2338'); fuell(c, Kreis(53, 52, 2.500, 1.500), '#F0708C'); } else strich(c, Weg('M48.500 49Q53 52.500 57.500 49'), '#A33A4C', 1.500); return;
  }
  if (k === 'hund') fuell(c, Kreis(53, 42.500, 3.200, 2.300), '#4A1F14'); else fuell(c, Weg('M50.500 41.500Q53 40.300 55.500 41.500Q55 44 53 44.600Q51 44 50.500 41.500Z'), '#E8437F');
  fuell(c, Kreis(52.200, 41.900, .8, .5), 'rgba(255,255,255,.8)');
  if (froh || k === 'hund') { fuell(c, Weg('M49.500 46.300Q53 48 56.500 46.300Q56 51.500 53 51.500Q50 51.500 49.500 46.300Z'), '#8C2338'); fuell(c, Kreis(53, 50, 2.200, 1.700), '#F0708C'); }
  strich(c, Weg('M48.500 45.800Q50.800 48.300 53 45.300Q55.200 48.300 57.500 45.800'), '#7A2A30', 1.300);
  if (k === 'hase' && !froh) keks(c, Eck(51.200, 47, 3.600, 3, .8), '#FFFFFF', .4);
  if (k === 'katze') strich(c, Weg('M36 41L28 39M36 45L28.500 46.500M70 41L78 39M70 45L77.500 46.500'), 'rgba(110,60,40,.65)', 1);
}
const tierbild = (s, k) => bild(s, 'tier_' + k, 88, 84, c => { for (const n of Object.keys(TIERTEIL)) TIERTEIL[n](c, k, FELL[k]); malTiergesicht(c, k, 'auf'); }, 4);
const tiergesicht = (s, k, augen) => bild(s, `lid_${k}_${augen}`, 88, 84, c => malTiergesicht(c, k, augen), 4);

// ---------- Bewegung ----------
const ZUFALL = l => l[Math.floor(Math.random() * l.length)];
// Gemeinsames für Menschen und Tiere: Laune, Taten, weiche Übergänge, Umdrehen
function regie(s, c, rig, taten, dauer, pose) {
  const z = { laune: null, bis: 0, zu: s.time.now + 600 + Math.random() * 2400, schau: 0, blick: 0, redet: 0, geht: false, tat: null, seit: 0, ende: 0, naechste: s.time.now + 1500 + Math.random() * 6000, ruhig: s.time.now, seite: 1, wende: 1, phi: 0 };
  const ist = {}, m = {
    fuehle(l, ms = 1300) { z.laune = l; z.bis = s.time.now + ms; if (z.tat !== 'tanzen') z.tat = null; return m; },
    rede(ms) { z.redet = s.time.now + ms; }, geht(ja) { z.geht = ja; },
    tu(n, ms = dauer[n] ?? 1200) { if (z.tat !== n || n !== 'pfluecken') z.seit = s.time.now; z.tat = n; z.ende = s.time.now + ms; z.ruhig = s.time.now; return m; },
    get tat() { return z.tat; }
  };
  const tick = (_, ms) => {
    if (!c.scene || s.pausiert) return;
    const t = s.time.now, dt = Math.min(ms, 60);
    if (t > z.bis) z.laune = null;
    if (z.tat && (t > z.ende || z.geht && z.tat !== 'tanzen' && z.tat !== 'pfluecken')) { z.tat = null; z.phi = 0; }
    if (z.geht || z.laune || t < z.redet) { z.ruhig = t; z.naechste = Math.max(z.naechste, t + 1500); }
    if (!z.tat && t > z.naechste) { if (!RUHIG) m.tu(ZUFALL(taten)); z.naechste = t + 3500 + Math.random() * 6500; }
    if (t > z.schau) { z.blick = ZUFALL([0, 0, 0, -1, 1]); z.schau = t + 900 + Math.random() * 1900; }
    const lid = t - z.zu; if (lid > 190) z.zu = t + (Math.random() < .18 ? 160 : 2200 + Math.random() * 3000);
    const seite = Math.sign(c.parentContainer?.scaleX ?? c.scaleX) || 1; if (seite !== z.seite) { z.seite = seite; z.wende = -1; }   // dreht sich um, statt umzuspringen
    z.wende = Math.min(1, z.wende + dt / 90);
    const ziel = pose(t, z, lid > 0 && lid < 150, ist), k = 1 - Math.exp(-dt / 55);
    for (const n in ziel) ist[n] = (ist[n] ?? ziel[n]) + (ziel[n] - (ist[n] ?? ziel[n])) * k;
    const dreh = Math.cos(z.phi) * z.wende; rig.setScale((Math.abs(dreh) < .12 ? .12 * (Math.sign(dreh) || 1) : dreh) * ist.sx * rig.gr, ist.sy * rig.gr).setAngle(ist.r); rig.y = ist.y;
    rig.stellen(ist, dreh < 0 && z.wende === 1, t, z);
    const boden = c.parentContainer?.list[0]; if (boden?.type === 'Ellipse') boden.setScale(Math.max(.55, 1 + ist.y * .014));
  };
  s.events.on(Phaser.Scenes.Events.UPDATE, tick);
  c.once(Phaser.GameObjects.Events.DESTROY, () => s.events.off(Phaser.Scenes.Events.UPDATE, tick));
  return m;
}
const huepf = (t, takt, hoch) => { const q = t % takt / takt; return { y: -Math.sin(q * Math.PI) * hoch, sy: q < .12 || q > .9 ? .9 : 1.04, sx: q < .12 || q > .9 ? 1.08 : .98 }; };

function mensch(s, c, key) {
  const { L, extra } = AUSSEHEN[key], rig = s.add.container(0, 0), kopf = s.add.container(0, -55), HALS = 51; rig.gr = 1; let teile = {}, junge, bart;
  const teil = (n, art, px, py, wo, ex = extra, LL = L) => { const k = bild(s, `fig_t_${n}_${art}`, 72, 106, q => malFigur(q, LL, ex, n), 4), i = s.add.image(px - 36, py - 106 + (wo === kopf ? 55 : 0), k).setScale(MASS[k]).setOrigin(px / 72, py / 106); wo.add(i); return i; };
  const anziehen = (L, extra) => {
    kopf.removeAll(true); rig.list.slice().forEach(o => o !== kopf && o.destroy()); rig.remove(kopf); junge = L.figur === 1; bart = extra === 'bart'; const f = `${junge ? 'j' : ''}${L.kleidung}`, h = `${junge ? 'j' + (L.frisur === 3 ? L.kleidung : '') : ''}${L.frisur}${L.haar}`, mach = (n, art, px, py, wo = rig, ex = extra) => teil(n, art, px, py, wo, ex, L);
    teile = { hinten: mach('hinten', h, 36, HALS), beinL: mach('beinL', f + L.haut, 29, 80), beinR: mach('beinR', f + L.haut, 43, 80), armL: mach('armL', f + L.haut, 24, 62), armR: mach('armR', f + L.haut, 48, 62), rumpf: mach('rumpf', f + extra, 36, 84), ruecken: mach('rumpf', f, 36, 84, rig, '') };
    rig.add(kopf); Object.assign(teile, { kopf: mach('kopf', L.haut, 36, HALS, kopf), gesicht: zeig(s, 0, -11, gesichtsbild(s, 'mitte', 'laecheln', bart ? 2 : 0, junge)) }); kopf.add(teile.gesicht);
    if (bart) teile.bart = mach('bart', '' + L.haar, 36, HALS, kopf); teile.haar = mach('haar', h, 36, HALS, kopf); teile.rueck = mach('rueck', h, 36, HALS, kopf); if (L.hut || extra === 'muetze') teile.hut = mach('hut', (L.hut ?? '') + extra, 36, HALS, kopf);
    kopf.setScale(1.1); teile.hinten.setScale(teile.hinten.scale * 1.1);
  };
  anziehen(L, extra); c.add(rig);
  const pose = (t, z, lidZu) => {
    const p = { al: 4 + Math.sin(t / 520) * 4, ar: -4 - Math.sin(t / 520) * 4, bl: 0, br: 0, k: Math.sin(t / 1300) * 2.5, ky: 0, d: z.blick * .6, r: 0, y: 0, sx: 1, sy: 1 + Math.sin(t / 520) * .013 }, seit = t - z.seit;
    let augen = ['links', 'mitte', 'rechts'][z.blick + 1], mund = 'laecheln';
    if (z.geht) { const w = Math.sin(t / 88); Object.assign(p, { bl: w * 34, br: -w * 34, al: -w * 32 + 5, ar: w * 32 - 5, y: -Math.abs(Math.cos(t / 88)) * 4.5, d: .8, r: 3.5, k: Math.sin(t / 176) * 3 }); augen = 'rechts'; }
    else if (z.laune === 'froh') { const h = huepf(t, 330, 12), w = Math.sin(t / 75) * 16; Object.assign(p, h, { al: 128 + w, ar: -128 + w, bl: 12, br: -12, k: Math.sin(t / 105) * 7 }); }
    else if (z.laune === 'staunen') Object.assign(p, { al: 62, ar: -62, ky: -3, sy: 1.05, sx: .97, d: 0 });
    else if (z.laune === 'traurig') Object.assign(p, { al: -9, ar: 9, k: 9, ky: 3, sy: .96, y: 1, d: -.3 });
    else if (t < z.redet) Object.assign(p, { ar: -68 + Math.sin(t / 130) * 24, al: 14 + Math.sin(t / 210) * 12, k: Math.sin(t / 170) * 5, d: .3 });
    [augen, mund] = { froh: ['froh', 'lachen'], staunen: ['gross', 'o'], traurig: ['traurig', 'traurig'] }[z.laune] ?? [augen, mund];
    const T = z.tat;
    if (T === 'winken') { Object.assign(p, { ar: -138 + Math.sin(t / 85) * 24, k: -6, r: -3 }); augen = seit > 500 && seit < 900 ? 'zwinkern' : 'froh'; mund = 'lachen'; }
    if (T === 'huepfen') { Object.assign(p, huepf(seit, 430, 22), { al: 95, ar: -95, bl: 14, br: -14 }); augen = 'froh'; mund = 'lachen'; }
    if (T === 'drehen') { z.phi = Math.min(1, seit / 820) * Math.PI * 2; Object.assign(p, { al: 78, ar: -78, y: -Math.sin(Math.min(1, seit / 820) * Math.PI) * 9, br: -22 }); augen = 'froh'; }
    if (T === 'strecken') { Object.assign(p, { al: 158, ar: -158, sy: 1.06, sx: .96, ky: -2, k: Math.sin(t / 260) * 5 }); augen = 'zu'; mund = 'gaehn'; }
    if (T === 'gruebeln') { Object.assign(p, { ar: -148 + Math.sin(t / 60) * 9, k: 10, al: 18, d: -.5 }); augen = 'links'; mund = 'o'; }
    if (T === 'wippen') { const w = Math.sin(t / 150); Object.assign(p, { r: w * 5, k: -w * 9, br: -Math.max(0, w) * 20, al: 30 + w * 14, ar: -30 + w * 14 }); augen = 'froh'; }
    if (T === 'albern') { Object.assign(p, { al: 112 + Math.sin(t / 50) * 10, ar: -112 + Math.sin(t / 50) * 10, k: Math.sin(t / 120) * 12 }); augen = 'zwinkern'; mund = 'zunge'; }
    if (T === 'verliebt') { const w = Math.sin(t / 190); Object.assign(p, { al: 40, ar: -40, r: w * 5, k: w * 9 }); augen = 'herz'; mund = 'lachen'; }
    if (T === 'pfluecken') { const w = Math.sin(t / 62); Object.assign(p, { r: 11, y: 2 + Math.abs(w) * -2, al: -58 + w * 26, ar: -42 - w * 26, k: 7, d: .6, bl: 8, br: -8 }); augen = 'mitte'; }
    if (T === 'tanzen') {
      const takt = seit / 300, n = Math.floor(takt), q = takt % 1, w = Math.sin(takt * Math.PI), auf = n % 2 ? 1 : -1, bild = Math.floor(n / 4) % 4; z.phi = 0; p.y = -Math.abs(w) * 9; p.sy = q < .15 ? .92 : 1.03;
      if (bild === 0) Object.assign(p, { r: auf * 9, k: -auf * 12, al: auf > 0 ? 150 : 40, ar: auf > 0 ? -40 : -150, bl: auf > 0 ? 24 : 0, br: auf > 0 ? 0 : -24, d: auf * .8 });
      if (bild === 1) { if (n % 4 < 3) z.phi = (takt % 4) / 3 * Math.PI * 2; Object.assign(p, { al: 85, ar: -85, bl: 10, br: -18 }); }
      if (bild === 2) Object.assign(p, { al: 125 + auf * 35, ar: -125 + auf * 35, k: auf * 10, bl: 16, br: -16, d: -auf * .7, y: -Math.abs(w) * 15 });
      if (bild === 3) Object.assign(p, { al: -auf * 55, ar: -auf * 55, r: auf * 6, k: auf * 8, bl: auf * 26, br: auf * 26, d: auf });
      augen = n % 8 === 7 ? 'zwinkern' : 'froh'; mund = n % 8 === 5 ? 'zunge' : 'lachen';
    }
    if (t < z.redet) mund = ['reden', 'laecheln', 'lachen', 'reden', 'o'][Math.floor(t / 110) % 5];
    if (lidZu && ['mitte', 'links', 'rechts', 'gross', 'traurig'].includes(augen)) augen = 'zu';
    teile.gesicht.setTexture(gesichtsbild(s, augen, mund, bart ? 2 : 0, junge)); return p;
  };
  let altY = 0, haarW = 0;
  rig.stellen = (i, hinten, t, z) => {
    const q = teile; q.armL.setAngle(i.al); q.armR.setAngle(i.ar); q.beinL.setAngle(i.bl); q.beinR.setAngle(i.br);
    kopf.setPosition(i.d * 1.3, -55 + i.ky).setAngle(i.k); q.gesicht.x = i.d * 4.2; q.gesicht.scaleX = MASS[q.gesicht.texture.key] * (1 - Math.abs(i.d) * .1); q.haar.x = i.d * 1.4; if (q.bart) q.bart.x = i.d * 4.2; if (q.hut) q.hut.x = i.d * 1.4;
    haarW += ((i.y - altY) * 5 - i.r * .7 + (z.geht ? Math.sin(t / 88) * 7 : 0) - haarW) * .22; altY = i.y;   // Zöpfe schwingen nach
    q.hinten.setPosition(i.d * -1.5, -55 + i.ky).setAngle(i.k + haarW);
    q.gesicht.setVisible(!hinten); q.haar.setVisible(!hinten); q.bart?.setVisible(!hinten); q.rueck.setVisible(hinten); q.rumpf.setVisible(!hinten); q.ruecken.setVisible(hinten);
  };
  const m = regie(s, c, rig, ['winken', 'huepfen', 'drehen', 'strecken', 'gruebeln', 'wippen', 'wippen', 'albern'], { winken: 1500, huepfen: 860, drehen: 830, strecken: 1500, gruebeln: 1500, wippen: 2400, albern: 1200, verliebt: 1800, tanzen: 4800 }, pose);
  return Object.assign(m, { anziehen, rig, ohneBeine() { teile.beinL.setAlpha(0); teile.beinR.setAlpha(0); for (const o of [teile.rumpf, teile.ruecken]) o.setCrop(0, 0, 288, 330); } });
}

function tier(s, c, k) {
  const rig = s.add.container(0, 0), kopf = s.add.container(4, -36); rig.gr = istKuh(k) ? 1.15 : .86;
  const teil = (n, px, py, wo) => { const key = bild(s, `tier_t_${n}_${k}`, 88, 84, q => TIERTEIL[n](q, k, FELL[k]), 4), i = s.add.image(px - 44 - (wo === kopf ? 4 : 0), py - 84 + (wo === kopf ? 36 : 0), key).setScale(MASS[key]).setOrigin(px / 88, py / 84); wo.add(i); return i; };
  const q = { schwanz: teil('schwanz', 17, 60, rig), beinA: teil('beinA', 34, 68, rig), beinB: teil('beinB', 42, 68, rig), leib: teil('leib', 34, 74, rig) }; rig.add(kopf);
  q.ohrH = teil('ohrH', 53, 26, kopf); q.kopf = teil('kopf', 48, 48, kopf); q.gesicht = zeig(s, 0, 0, tiergesicht(s, k, 'auf')); q.gesicht.setPosition(-4, 36 - 42); kopf.add(q.gesicht); q.ohrV = teil('ohrV', 53, 24, kopf); c.add(rig);
  const pose = (t, z, lidZu) => {
    const p = { w: Math.sin(t / 260) * 9, k: Math.sin(t / 1100) * 3, ky: Math.sin(t / 480) * .8, o: Math.sin(t / 700) * 2, a: 0, d: z.blick * .5, r: 0, y: 0, sx: 1, sy: 1 + Math.sin(t / 480) * .018 }, seit = t - z.seit; let augen = ['links', 'auf', 'rechts'][z.blick + 1];
    if (z.geht) Object.assign(p, k === 'hase' ? huepf(t, 300, 13) : { y: -Math.abs(Math.sin(t / 92)) * 4 }, { a: Math.sin(t / 92) * 4.5, w: Math.sin(t / 92) * 16, r: Math.sin(t / 92) * 3, o: Math.sin(t / 92) * 9, d: .7 });
    else if (z.laune === 'froh' || z.tat === 'tanzen') { Object.assign(p, huepf(t, z.tat === 'tanzen' ? 300 : 340, 13), { w: Math.sin(t / 42) * 26, k: Math.sin(t / 95) * 9, o: Math.sin(t / 60) * 14 }); augen = Math.floor(t / 900) % 2 ? 'froh' : 'herz'; if (z.tat === 'tanzen') { z.phi = Math.floor(seit / 1200) % 2 ? seit % 1200 / 1200 * Math.PI * 2 : 0; p.r = Math.sin(seit / 95) * 7; } }
    else if (z.tat === 'huepfen') { Object.assign(p, huepf(seit, 400, 16), { o: 12, w: 20 }); augen = 'froh'; }
    else if (z.tat === 'schief') { p.k = 17; p.o = -10; }
    else if (z.tat === 'schuetteln') { Object.assign(p, { k: Math.sin(t / 26) * 11, r: Math.sin(t / 30) * 4, o: Math.sin(t / 26) * 24, w: Math.sin(t / 26) * 20 }); augen = 'zu'; }
    else if (z.tat === 'grasen') { Object.assign(p, { k: 24 + Math.sin(t / 130) * 5, ky: 11, w: Math.sin(t / 200) * 14 }); augen = 'zu'; }
    else if (z.tat === 'lecken') { Object.assign(p, { k: 14 + Math.sin(t / 110) * 6, ky: 5 }); augen = 'zu'; }
    else if (t - z.ruhig > 14000 && !z.tat && !istKuh(k)) { Object.assign(p, { ky: 9, k: 9, sy: .93 + Math.sin(t / 900) * .03, w: 0 }); augen = 'zu'; if (!RUHIG && t - (z.zzz ?? 0) > 1700) { z.zzz = t; traum(s, c); } }   // eingeschlafen
    if (lidZu && ['auf', 'links', 'rechts'].includes(augen)) augen = 'zu';
    q.gesicht.setTexture(tiergesicht(s, k, augen)); return p;
  };
  rig.stellen = (i, hinten) => {
    q.schwanz.setAngle(i.w); q.beinA.x = -10 + i.a; q.beinB.x = -2 - i.a; q.beinA.y = -16 - Math.max(0, i.a) * .7; q.beinB.y = -16 - Math.max(0, -i.a) * .7; kopf.setPosition(4 + i.d * 1.5, -36 + i.ky).setAngle(i.k); q.gesicht.x = -4 + i.d * 2.6; q.gesicht.setVisible(!hinten);
    q.ohrH.setAngle(i.o); q.ohrV.scaleY = MASS[q.ohrV.texture.key] * (1 + i.o * .008); q.ohrV.setAngle(i.o * .3);
  };
  return Object.assign(regie(s, c, rig, istKuh(k) ? ['grasen', 'grasen', 'grasen', 'schief', 'schuetteln'] : ['huepfen', 'schief', 'schief', 'schuetteln', 'lecken'], { grasen: 3200, huepfen: 800, schief: 1300, schuetteln: 700, lecken: 1500, tanzen: 4800 }, pose), { rig });
}
function traum(s, c) {
  const g = c.parentContainer ?? c, z = s.add.text(g.x + 20 * Math.sign(g.scaleX), g.y - 52, 'z', { fontFamily: STIL.schrift, fontSize: 20, color: STIL.blau, fontStyle: '800' }).setResolution(2).setDepth(g.depth + 1);
  s.tweens.add({ targets: z, x: z.x + 14, y: z.y - 34, alpha: 0, scale: 1.5, duration: 1600, onComplete: () => z.destroy() });
}

// Figur ohne Schatten. c.mimik steuert sie.
function person(s, x, y, key) {
  const c = s.add.container(x, y);
  if (key === 'tier_helfer') { c.add(zeig(s, 0, 0, key, true)); c.mimik = { fuehle() {}, geht() {}, rede() {}, tu() {} }; }
  else c.mimik = key.startsWith('tier_') ? tier(s, c, key.slice(5)) : mensch(s, c, key);
  return c;
}
function gestalt(s, x, y, key) { const k = person(s, 0, 3, key), c = s.add.container(x, y, [s.add.ellipse(0, -1, 44, 13, 0x7a1440, .2), k]); c.mimik = k.mimik; return c; }
// Alle zusammen tanzen, mit Musik
function tanzen(s, wer, ms = 4800) {
  if (s.tanzBis > s.time.now) return; s.tanzBis = s.time.now + ms; wer.forEach((f, i) => s.time.delayedCall(i * 90, () => f.scene && f.mimik.tu('tanzen', ms)));
  const lied = [523, 659, 784, 659, 698, 880, 784, 0, 587, 698, 880, 698, 659, 784, 1047, 1047];
  lied.forEach((f, i) => s.time.delayedCall(i * 300, () => { if (f) ton({ von: f, dauer: .22, laut: .1 }); ton({ von: i % 2 ? 196 : 131, dauer: .12, form: 'sine', laut: .12 }); if (i % 2 === 0 && wer[0].scene) { const w = wer[Math.floor(Math.random() * wer.length)]; glitzer(s, w.x + (Math.random() - .5) * 90, w.y - 40 - Math.random() * 90, [0xe8437f, 0xf2b035, 0xffffff][i % 3], .32); } }));
}
