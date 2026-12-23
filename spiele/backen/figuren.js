// Backen!: Menschen und Tiere. Jede Figur ist eine Gelenkpuppe aus einzelnen Teilen und bewegt sich selbst:
// atmen, schauen, winken, hüpfen, sich drehen, tanzen. c.mimik steuert sie: fuehle(laune), rede(ms), geht(ja), tu(was).
const jeans = L => L.kleidung === 1 ? '#7B4323' : '#3B4A8C';
// Farbe heller (f > 0) oder dunkler (f < 0)
const ton2 = (hex, f) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)).toString(16).padStart(2, '0'); }).join('').toUpperCase();
// Zeichnet innerhalb einer Form weiter, für Falten, Schatten und Glanz
const innen = (c, p, f) => { c.save(); c.clip(p); f(); c.restore(); };
const HOCH = 8;   // Kopf und Rumpf sitzen höher als gezeichnet, darunter ist Platz für Beine mit Knien
// Teile der Gelenkpuppe. Arme und Beine hängen gerade herunter: Schulter (24, 61), Ellbogen (24, 70.5), Hüfte (30, 76), Knie (30, 87).
const MENSCHTEIL = {
  bein(c, L, seite) { const hose = L.kleidung % 2 === 1, junge = L.figur === 1, f = hose ? LOOK.kleidung[L.kleidung] : junge ? jeans(L) : LOOK.haut[L.haut], p = Eck(25.600, 72, 8.800, 18, 4.200); keks(c, p, f, 1.200); innen(c, p, () => fuell(c, Eck(31.500, 70, 5, 22, 1), 'rgba(90,30,50,.13)')); },
  fuss(c, L, seite) {
    const hose = L.kleidung % 2 === 1, junge = L.figur === 1, lang = hose || junge, f = hose ? LOOK.kleidung[L.kleidung] : junge ? jeans(L) : LOOK.haut[L.haut], p = Eck(26, 84, 8, 13, 3.600);
    keks(c, p, f, 1.200); innen(c, p, () => fuell(c, Eck(31.300, 82, 5, 16, 1), 'rgba(90,30,50,.13)'));
    if (lang) { spritz(c, Weg('M26.500 93.800H33.500'), 2.800, hose ? '#FFF7FA' : ton2(f, .35)); }
    else { keks(c, Eck(25.700, 91, 8.600, 6, 2), '#FFFFFF', .7); strich(c, Weg('M27 93h6'), '#F58DB3', .9); }
    const s = seite * .9, schuh = Weg(`M${24.300 + s} 102Q${23 + s} 96.500 ${27 + s} 96.200H${32.500 + s}Q${38.500 + s} 97 ${38 + s} 102Z`);
    if (lang) { keks(c, schuh, junge ? '#D7263D' : '#F2B035', 1); fuell(c, Eck(23.800 + s, 100.200, 14.600, 2.600, 1.300), '#FFFDF8'); strich(c, Weg(`M${29.500 + s} 97.500l3.500 .800M${30 + s} 99.200l3.800 .400`), '#FFFDF8', 1.100); }
    else { keks(c, schuh, '#A01C4C', 1); strich(c, Weg(`M${26.500 + s} 97.200Q${30 + s} 99.600 ${34 + s} 97.200`), '#D94A7C', 1.500); fuell(c, Kreis(30.200 + s, 98.500, 1), '#FFE9A8'); fuell(c, Kreis(35 + s, 99.400, 1.300, .8), 'rgba(255,255,255,.6)'); }
  },
  arm(c, L) {
    const haut = LOOK.haut[L.haut], stoff = LOOK.kleidung[L.kleidung], hose = L.kleidung % 2 === 1, junge = L.figur === 1; keks(c, Eck(20.700, 58.500, 6.600, 14.500, 3.300), haut, 1.100);
    if (hose) { const p = Eck(19.800, 57, 8.400, 11, 4); keks(c, p, '#FFF7FA', 1.100); innen(c, p, () => { for (const y of [60, 63.500, 67]) strich(c, Weg(`M18 ${y}h12`), ton2(stoff, .45), 1.300); }); }
    else if (junge) { keks(c, Weg('M19.400 69V61Q20 56.500 24 56.500Q28 56.500 28.600 61V69Z'), stoff, 1.100); spritz(c, Weg('M20 67.500H28'), 1.900); }
    else { flausch(c, 24, 61.500, 6, 5.200, 8, stoff, 1.200, .3); spritz(c, Weg('M20.600 66.300Q24 68 27.400 66.300'), 2); strich(c, Weg('M22 58.500q-1 2.500 0 5M26 58.500q1 2.500 0 5'), ton2(stoff, -.18), .9); }
  },
  hand(c, L) { const haut = LOOK.haut[L.haut]; keks(c, Weg('M21 69.500Q24 67.500 27 69.500L26.800 77Q24 79 21.200 77Z'), haut, 1.100); keks(c, Kreis(26.900, 79.300, 1.700, 2.400), haut, .9); keks(c, Kreis(23.700, 80.300, 3.700, 3.900), haut, 1.100); fuell(c, Kreis(23.700, 79.500, 2.700, 3.400), haut); strich(c, Weg('M22.600 82.700v-1.800M24.600 82.800v-1.700'), ton2(haut, -.25), .8); if (L.figur !== 1) strich(c, Weg('M21.300 75.600Q24 77 26.700 75.600'), '#F2B035', 1.200); },
  rumpf(c, L, extra, hinten) {
    const stoff = LOOK.kleidung[L.kleidung], hose = L.kleidung % 2 === 1, junge = L.figur === 1, tief = ton2(stoff, -.18), haut = LOOK.haut[L.haut]; keks(c, Eck(32, 48, 8, 9, 3), ton2(haut, -.1), 1);
    if (hose) {
      const hemd = Weg('M36 53Q24 53 22.500 62L22 76H50L49.500 62Q48 53 36 53Z'); keks(c, hemd, '#FFF7FA', 1.300); innen(c, hemd, () => { for (let y = 56; y < 76; y += 3.600) strich(c, Weg(`M18 ${y}q18 2.500 36 0`), ton2(stoff, .45), 1.300); });
      const latz = Weg('M27.500 63.500H44.500L45.500 71Q51 73 51.500 87Q44 90 36.800 87.500L36 84.500L35.200 87.500Q28 90 20.500 87Q21 73 26.500 71Z'); keks(c, latz, stoff, 1.200);
      innen(c, latz, () => { strich(c, Weg('M36 74V90M23 80q4 1.500 6 0M49 80q-4 1.500 -6 0'), tief, 1); strich(c, Weg('M28.500 65H43.500'), 'rgba(255,255,255,.5)', .8); });
      strich(c, Weg('M28.500 65.500L27 54.500M43.500 65.500L45 54.500'), '#96592A', 4.600); strich(c, Weg('M28.500 65.500L27 54.500M43.500 65.500L45 54.500'), stoff, 3);
      if (!hinten) { for (const x of [28.700, 43.300]) keks0(c, Kreis(x, 65.700, 1.600), '#F2B035'); const t = Weg('M31.500 68.500H40.500V73.500Q36 77.500 31.500 73.500Z'); fuell(c, t, ton2(stoff, .16)); c.setLineDash([1.300, 1.100]); strich(c, t, '#FFF7FA', .8); c.setLineDash([]); mini(c, 'herz', 36, 72, .17); }
    } else if (junge) {
      const h = Weg('M21.800 76H50.200L51 87Q44 90 36.800 87.500L36 84.500L35.200 87.500Q28 90 21 87Z'); keks(c, h, jeans(L), 1.200); strich(c, Weg('M36 78V84M24.500 80q3 3.500 6 0M41.500 80q3 3.500 6 0'), ton2(jeans(L), .4), .9);
      const p = Weg('M36 53Q23.500 53 22 63L21 78.500Q36 83 51 78.500L50 63Q48.500 53 36 53Z'); keks(c, p, stoff, 1.400); innen(c, p, () => { strich(c, Weg('M18 67.500Q36 72 54 67.500'), '#FFF7FA', 5); strich(c, Weg('M18 67.500Q36 72 54 67.500'), ton2(stoff, .5), 1.300); strich(c, Weg('M25 77q2.500 -2 2 -5M47 77q-2.500 -2 -2 -5'), tief, 1.100); });
      if (!hinten) { strich(c, Weg('M30 54.500Q36 60 42 54.500'), '#96592A', 3.400); strich(c, Weg('M30 54.500Q36 60 42 54.500'), '#FFF7FA', 2.200); }
    } else {
      const p = Weg('M36 53Q25.500 53 24.500 61L25.500 73.500Q36 76.500 46.500 73.500L47.500 61Q46.500 53 36 53Z'); keks(c, p, stoff, 1.300); innen(c, p, () => { strich(c, Weg('M29 74q1.500 -7 .500 -12M43 74q-1.500 -7 -.500 -12'), tief, 1); });
      if (hinten) spritz(c, Weg('M36 57V72'), 1.200, ton2(stoff, .4)); else { for (const v of [-1, 1]) keks(c, Weg(`M36 55.500Q${36 + v * 4} 60.500 ${36 + v * 8.500} 58.500Q${36 + v * 9} 54.500 ${36 + v * 6} 53Z`), '#FFF7FA', .8); keks0(c, Kreis(36, 57, 1.700), '#F2B035'); }
    }
  },
  // Rock schwingt für sich
  rock(c, L, extra, hinten) {
    if (L.kleidung % 2 === 1 || L.figur === 1) return; const stoff = LOOK.kleidung[L.kleidung], p = Weg('M25.500 71Q36 74 46.500 71Q51 77 56 86.500Q52.500 90.500 49 87.500Q46 92 42.300 88.500Q39.500 92.500 36 89Q32.500 92.500 29.700 88.500Q26 92 23 87.500Q19.500 90.500 16 86.500Q21 77 25.500 71Z');
    flausch(c, 36, 87.500, 18, 4, 13, '#FFFFFF', .9); keks(c, p, stoff, 1.400);
    innen(c, p, () => { for (const [x, u] of [[31, 26], [36, 36], [41, 46]]) { strich(c, Weg(`M${x} 74Q${(x + u) / 2} 80 ${u} 91`), ton2(stoff, -.18), 1.500); strich(c, Weg(`M${x + 1.600} 75Q${(x + u) / 2 + 2} 81 ${u + 3} 91`), 'rgba(255,255,255,.22)', 1.500); } strich(c, Weg('M14 84.500Q36 91 58 84.500'), '#FFF7FA', 1.700); for (let x = 19; x < 56; x += 5.500) fuell(c, Kreis(x, 81.500 + 2.200 * (1 - ((x - 36) / 20) ** 2), 1), '#FFF7FA'); });
    spritz(c, Weg('M25.500 72Q36 75.500 46.500 72'), 2.600); if (hinten) schleifchen(c, 36, 74, 1.250, '#FFF7FA');
  },
  schuerze(c, L, extra, hinten) {
    if (extra !== 'schuerze' || hinten) return; const hose = L.kleidung % 2 === 1, junge = L.figur === 1;
    if (hose || junge) { const p = Weg('M27 74Q36 77 45 74L47 86.500Q36 90.500 25 86.500Z'); keks(c, p, '#FFF7FA', .9); strich(c, Weg('M26 84.500Q36 88 46 84.500'), '#F58DB3', 1.100); mini(c, 'herz', 36, 80, .24); return; }
    const p = Weg('M29.500 61.500Q36 64 42.500 61.500L43.500 72.500Q48.500 78 49 85Q36 90 23 85Q23.500 78 28.500 72.500Z'); keks(c, p, '#FFF7FA', .9); innen(c, p, () => { strich(c, Weg('M28 73.500Q36 76 44 73.500'), '#F9B4CD', 2.200); strich(c, Weg('M31 76q-2 5 -3 11M41 76q2 5 3 11'), 'rgba(122,20,64,.12)', 1.200); }); strich(c, Weg('M23.500 83.500Q36 88.300 48.500 83.500'), '#F58DB3', 1.200); mini(c, 'herz', 36, 80, .3); fuell(c, Kreis(36, 67.500, .9), '#F58DB3');
  },
  zopf(c, L) { const haar = LOOK.haar[L.haar], p = Weg('M12 37Q3 41 4.500 51Q5.500 60 10.500 64Q17.500 59 18 49Q18 40 12 37Z'); keks(c, p, haar, 1.400); innen(c, p, () => { strich(c, Weg('M11 39Q6 48 9.500 62M14 40Q13.500 50 11 62'), ton2(haar, -.22), 1.300); strich(c, Weg('M8.500 43Q6.500 48 8 53'), 'rgba(255,255,255,.42)', 1.900); }); schleifchen(c, 12, 38.500, 1, '#D7263D'); },
  hinten(c, L) {
    if (L.figur === 1) return; const haar = LOOK.haar[L.haar], tief = ton2(haar, -.22);
    if (L.frisur === 2) { const p = Weg('M17 34Q15 8 36 8Q57 8 55 34Q56 48 60 58Q61 66 54 66Q50 70 45 66.500Q40 70.500 36 67Q32 70.500 27 66.500Q22 70 18 66Q11 66 12 58Q16 48 17 34Z'); keks(c, p, haar, 1.600); innen(c, p, () => strich(c, Weg('M20 40Q20 56 17 65M27 46Q28 58 25 68M45 46Q44 58 47 68M52 40Q52 56 55 65'), tief, 1.500)); }
    if (L.frisur === 3) { keks(c, Kreis(36, 9.500, 8.500, 8), haar, 1.600); strich(c, Weg('M30.500 9Q36 3 41 8Q38 13 33.500 10.500'), tief, 1.400); fuell(c, Kreis(33, 5.500, 2.400, 1.300), 'rgba(255,255,255,.4)'); keks(c, Eck(29.500, 14, 13, 3.600, 1.800), '#D7263D', .7); }
  },
  kopf(c, L) {
    const haut = LOOK.haut[L.haut]; for (const x of [18, 54]) { keks(c, Kreis(x, 38.500, 3.200, 3.900), haut, 1.300); fuell(c, Kreis(x, 38.800, 1.500, 2.100), ton2(haut, -.16)); }
    const p = Weg('M36 16.500Q54.500 16.500 54.300 34.500Q54 43 47 48.500Q41 52.300 36 52.300Q31 52.300 25 48.500Q18 43 17.700 34.500Q17.500 16.500 36 16.500Z'); keks(c, p, haut, 1.700); innen(c, p, () => { strich(c, Weg('M16 26Q22 21 36 23Q50 21 56 26'), ton2(haut, -.14), 5); fuell(c, Kreis(29, 31, 7, 4), 'rgba(255,255,255,.16)'); });
  },
  haar(c, L) {
    const haar = LOOK.haar[L.haar], stoff = LOOK.kleidung[L.kleidung], junge = L.figur === 1, tief = ton2(haar, -.24), glanz = 'rgba(255,255,255,.42)', straehnen = (p, w, g) => innen(c, p, () => { strich(c, Weg(w), tief, 1.100); strich(c, Weg(g), glanz, 2.300); });
    if (!junge) {
      const p = Weg(['M15.500 40Q11.500 11 36 10.500Q60.500 11 56.500 40Q53.500 42 52.800 37Q53.500 29 48 23.500Q41 29.500 30 29Q24 29.500 20.500 32Q19 37 19.300 40Q17 42.500 15.500 40Z', 'M16.500 36Q13 11 36 11Q59 11 55.500 36Q53 30 47.500 25Q42 28 37 22Q32 28.500 24.500 25.500Q19.500 30 16.500 36Z', 'M16 38Q12.500 10 36 10Q59.500 10 56 38Q53.500 31 50.500 26.500Q46 30 40.500 28.500Q42 25 41 22Q36 29.500 23.500 28.500Q19 32 16 38Z', 'M16.500 34Q14 10.500 36 10.500Q58 10.500 55.500 34Q53 27 46 22.500Q37 27.500 26 23.500Q19.500 27.500 16.500 34Z'][L.frisur]); keks(c, p, haar, 1.300);
      straehnen(p, ['M36 11Q33 20 24 29M40 11Q45 17 48 24M30 12Q22 19 19 31', 'M36 11Q36 17 37 23M31 12Q24 18 21 28M41 12Q48 18 51 28', 'M42 11Q43 17 41 23M34 11Q27 19 20 28M46 12Q52 19 53 29', 'M36 11Q33 17 27 23M41 11Q45 17 49 24'][L.frisur], 'M22.500 20.500Q27 15 34 14.500M38.500 14.800Q41 15 43 16');
      if (L.frisur === 0) { schleifchen(c, 51, 17, 1.050, '#D7263D'); } if (L.frisur === 2) { strich(c, Weg('M18 24Q24 11.500 36 11.500Q48 11.500 54 24'), '#96592A', 4.200); strich(c, Weg('M18 24Q24 11.500 36 11.500Q48 11.500 54 24'), '#F58DB3', 2.700); keks(c, Kreis(49, 16.500, 2.700), '#FFF7FA', .6); fuell(c, Kreis(49, 16.500, 1), '#F2B035'); }
      if (L.frisur === 3) for (const v of [-1, 1]) strich(c, Weg(`M${36 + v * 18.300} 32q${v * 1.600} 5 ${v * .4} 9`), haar, 2);
    } else if (L.frisur === 2) for (const [x, y] of [[18.500, 28], [20, 20], [26, 14], [34, 11], [42, 12], [49.500, 17], [53.500, 26], [28, 22], [36.500, 19.500], [45, 22]]) { keks(c, Kreis(x, y, 5.800), haar, 1); strich(c, Weg(`M${x - 2.800} ${y + 1.500}a3 3 0 1 1 4 1.500`), tief, 1); strich(c, Weg(`M${x - 2.500} ${y - 1.800}q1.500 -2 3.500 -1.500`), glanz, 1.300); }
    else if (L.frisur === 3) {
      for (const v of [-1, 1]) keks(c, Weg(`M${36 + v * 19.500} 25Q${36 + v * 20} 34 ${36 + v * 17} 37.500Q${36 + v * 15} 31 ${36 + v * 14.500} 25Z`), haar, .9); keks(c, Weg('M23 25Q30 30.500 38 26Q30 23 23 25Z'), haar, .6);
      const k = Weg('M17.500 27Q15 8 36 8Q57 8 54.500 27Q36 21 17.500 27Z'); keks(c, k, stoff, 1.500); innen(c, k, () => { strich(c, Weg('M36 8Q28 14 27 25M36 8Q44 14 45 25'), ton2(stoff, -.2), 1.200); strich(c, Weg('M22 18Q25 12.500 30 11'), glanz, 2.400); }); keks(c, Weg('M31 23.500Q50 19 64 27.500Q64 31.500 56.500 31Q45 25.500 31 28Z'), ton2(stoff, -.1), 1.200); keks(c, Kreis(36, 8, 2.200), '#FFF7FA', .7); mini(c, 'herz', 36, 17, .27);
    } else {
      const p = Weg(L.frisur ? 'M16.500 36Q12 10.500 34 9.500Q60 8 55.500 36Q53.500 28 49 23.500Q45 27 40 27.500L41 24Q34 27.500 27 20.500Q20.500 26 16.500 36Z' : 'M16.500 35Q12.500 24 17 18.500L13.500 10.500L23.500 12.500L27.500 4L35 9.500L44 3.500L47 11.500L57.500 9L55 17.500Q60 24 55.500 35Q53 27.500 48.500 24L43.500 30L38 23.500L31.500 30L27 24Q20.500 27 16.500 35Z'); keks(c, p, haar, 1.300);
      straehnen(p, L.frisur ? 'M30 10Q25 14 25 21M38 9.500Q46 14 50 24M44 10Q52 15 53 26' : 'M27 10Q28 17 27 23M36 10Q39 16 38 22M46 11Q47 17 48.500 23M20 15Q20 21 19 27', 'M21.500 19.500Q24.500 14.500 30 13M35 12.800Q38 12.500 40 13.500');
    }
  },
  rueck(c, L) { const f = L.figur === 1 && L.frisur === 3 ? LOOK.kleidung[L.kleidung] : LOOK.haar[L.haar], p = Weg('M36 11Q56.500 11 55.500 34Q55 51 36 51.500Q17 51 16.500 34Q15.500 11 36 11Z'); keks(c, p, f, 1.700); innen(c, p, () => { strich(c, Weg('M30 14Q25 32 28 50M36 13V52M42 14Q47 32 44 50M22 20Q18 32 21 46M50 20Q54 32 51 46'), ton2(f, -.22), 1.300); strich(c, Weg('M23 22Q28 16 35 16'), 'rgba(255,255,255,.4)', 2.600); }); },
  hut(c, L, extra) { if (L.hut) mini(c, L.hut, 36, 8, .9); if (extra === 'muetze') { keks(c, Weg('M22 16Q12 2 26 1Q36 -6 46 1Q60 2 50 16Z'), '#FFF7FA', 1.500); keks(c, Eck(21, 13, 30, 6, 3), '#F9B4CD', 1); } },
  bart(c, L, extra) { if (extra === 'bart') { const h = LOOK.haar[L.haar]; keks(c, Weg('M36 42Q30 39 25 44Q31 48 36 44.500Q41 48 47 44Q42 39 36 42Z'), h, .8); strich(c, Weg('M29 43.500q3 1.500 6 -.300M43 43.500q-3 1.500 -6 -.300'), ton2(h, -.25), .8); } }
};
function schleifchen(c, x, y, g, f) { c.save(); c.translate(x, y); c.scale(g, g); for (const v of [-1, 1]) { keks(c, Weg(`M0 0Q${v * 3} -4.500 ${v * 5.500} -3Q${v * 6.500} 0 ${v * 5.500} 3Q${v * 3} 4 0 0Z`), f, .7); strich(c, Weg(`M${v * 1.500} 0L${v * 4} -.500`), 'rgba(90,20,50,.28)', .8); } keks(c, Kreis(0, 0, 1.700), f, .6); c.restore(); }
// Ganze Figur in Ruhe, für Auswahlkacheln und Symbole
function malFigur(c, L, extra = '') {
  const T = (n, dx = 0, dy = 0, ...a) => { c.save(); c.translate(dx, dy); MENSCHTEIL[n](c, L, ...a); c.restore(); }, o = -HOCH, spiegel = f => { c.save(); c.translate(72, 0); c.scale(-1, 1); f(); c.restore(); };
  T('hinten', 0, o); for (const [dx, s] of [[.5, -1], [11.500, 1]]) { T('bein', dx, 0, s); T('fuss', dx, 0, s); }
  T('rumpf', 0, o, extra); T('rock', 0, o, extra); T('schuerze', 0, o, extra);
  const arm = () => { c.save(); c.translate(24, 61 + o); c.rotate(.4); c.translate(-24, -61); MENSCHTEIL.hand(c, L); MENSCHTEIL.arm(c, L); c.restore(); }; arm(); spiegel(arm);
  if (L.figur !== 1 && L.frisur === 1) { T('zopf', 0, o); spiegel(() => T('zopf', 0, o)); }
  T('kopf', 0, o); c.save(); c.translate(0, o); malGesicht(c, 'mitte', 'laecheln', 0, L.figur === 1); c.restore(); T('haar', 0, o); T('hut', 0, o, extra); T('bart', 0, o, extra);
}

// Gesicht als eigene Lage, damit es blinzeln, schauen und lachen kann. Ausschnitt 44 × 34, Mitte bei (36, 40).
// augen: mitte, links, rechts, halb, zu, froh, gross, traurig, herz, zwinkern   mund: laecheln, lachen, o, traurig, reden, gaehn, zunge
function malGesicht(c, augen, mund, tief = 0, junge = false) {
  for (const v of [-1, 1]) {
    const x = 36 + v * 7.900, y = 36.500, freude = ['froh', 'herz', 'zwinkern'].includes(augen);
    const rot = c.createRadialGradient(36 + v * 11.500, 43.500, 0, 36 + v * 11.500, 43.500, 5); rot.addColorStop(0, `rgba(240,90,130,${freude ? .8 : .5})`); rot.addColorStop(1, 'rgba(240,90,130,0)');
    fuell(c, Kreis(36 + v * 11.500, 43.500, 5, 4), rot); const zu = augen === 'zu' || augen === 'muede';
    const braue = augen === 'traurig' ? `M${x - 2.600} ${28.800 - v * 1.100}Q${x} 27.800 ${x + 2.600} ${28.800 + v * 1.100}` : `M${x - 2.600} ${29 - v * .700}Q${x} ${augen === 'gross' || freude ? 25 : 26.700} ${x + 2.600} ${29 + v * .700}`;
    strich(c, Weg(braue), 'rgba(90,45,25,.65)', junge ? 1.900 : 1.200);
    if (augen === 'herz') { mini(c, 'herz', x, y + .5, .27); continue; }
    if (zu) { strich(c, Weg(`M${x - 3.200} ${y + .5}Q${x} ${y + 3} ${x + 3.200} ${y + .5}`), '#5A2A1C', 1.500); continue; }
    if (augen === 'froh' || augen === 'zwinkern' && v > 0) { strich(c, Weg(`M${x - 3.300} ${y + 1.200}Q${x} ${y - 3.600} ${x + 3.300} ${y + 1.200}`), '#5A2A1C', 1.700); continue; }
    const g = augen === 'gross' ? 1.420 : 1.260, blick = { links: -1, rechts: 1 }[augen] ?? 0;
    c.save();
    if (augen === 'halb') { c.beginPath(); c.rect(x - 6, y - .2, 12, 8); c.clip(); }
    fuell(c, Kreis(x, y, 3.500 * g, 4.300 * g), '#FFFDFB');
    c.save(); c.clip(Kreis(x, y, 3.500 * g, 4.300 * g));
    fuell(c, Kreis(x + blick * 1.100, y + .3, 2.900 * g, 3.700 * g), '#4A2115'); fuell(c, Kreis(x + blick * 1.100, y + 1.700, 2.300 * g, 2 * g), '#A5613A'); fuell(c, Kreis(x + blick * 1.100, y + 2.700, 1.500 * g, .9 * g), '#D9935A');
    fuell(c, Kreis(x + blick * 1.100, y + .2, 1.500 * g, 1.900 * g), '#2B120C');
    fuell(c, Kreis(x + blick * .8 - 1, y - 1.500, 1.200 * g), '#fff'); fuell(c, Kreis(x + blick * .8 + 1.100, y + 1.700, .6 * g), '#fff'); c.restore(); c.restore();
    const o = augen === 'halb' ? y - .2 : y - 2.100 * g, b = augen === 'halb' ? 0 : 5;
    strich(c, Weg(`M${x - 3.300 * g} ${o}Q${x} ${o - b} ${x + 3.300 * g} ${o}`), '#5A2A1C', 1.300); if (!junge) { strich(c, Weg(`M${x + v * 3.100 * g} ${o}l${v * 1.700} -1.100M${x + v * 2.300 * g} ${o - 1.300}l${v * 1.200} -1.300`), '#5A2A1C', 1); }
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
const FEDER = { y: [2600, 88], sy: [900, 34], sx: [900, 34], bl: [900, 48], br: [900, 48], kl: [900, 48], kr: [900, 48], al: [300, 21], ar: [300, 21], el: [230, 15], er: [230, 15], k: [170, 17], ky: [260, 24], d: [150, 21], r: [240, 22], ro: [120, 8], w: [420, 26], o: [260, 12], hx: [150, 20], sonst: [420, 38] };
function regie(s, c, rig, taten, dauer, pose) {
  const z = { laune: null, bis: 0, zu: s.time.now + 600 + Math.random() * 2400, schau: 0, blick: 0, redet: 0, geht: false, tat: null, seit: 0, ende: 0, naechste: s.time.now + 1500 + Math.random() * 6000, ruhig: s.time.now, seite: 1, wende: 1, phi: 0 };
  const ist = {}, v = {}, m = {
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
    const ziel = pose(t, z, lid > 0 && lid < 150, ist);
    // Jedes Gelenk hängt an einer Feder: Arme und Zöpfe schwingen nach, der Körper folgt straff
    for (let rest = dt; rest > 0; rest -= 12) { const h = Math.min(rest, 12) / 1000; for (const n in ziel) { const [f, d] = FEDER[n] ?? FEDER.sonst; if (ist[n] === undefined) { ist[n] = ziel[n]; v[n] = 0; } v[n] += ((ziel[n] - ist[n]) * f - v[n] * d) * h; ist[n] += v[n] * h; } }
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
  const { L, extra } = AUSSEHEN[key], rig = s.add.container(0, 0), kopf = s.add.container(0, -55 - HOCH), RX = 14, RY = 26, BW = 100, BH = 134; rig.gr = .95; let q = {}, junge, bart;
  // Ein Teil als Bild, Drehpunkt bei (px, py) der Zeichnung. an: Behälter und die Stelle darin
  const anziehen = (L, extra) => {
    kopf.removeAll(true); rig.remove(kopf); rig.removeAll(true); junge = L.figur === 1; bart = extra === 'bart'; const st = `${junge ? 'j' : ''}${L.kleidung}`, fr = `${junge ? 'j' : ''}${L.frisur}${L.haar}${junge && L.frisur === 3 ? L.kleidung : ''}`;
    const teil = (n, art, px, py, wo, x, y, ...a) => { const k = bild(s, `fig_t_${n}_${art}`, BW, BH, m => { m.translate(RX, RY); MENSCHTEIL[n](m, L, ...a); }, 4), i = s.add.image(x, y, k).setScale(MASS[k]).setOrigin((px + RX) / BW, (py + RY) / BH); wo.add(i); return i; };
    const glied = (x, y, wo = rig) => { const g = s.add.container(x, y); wo.add(g); return g; };
    q = {}; q.hinten = teil('hinten', fr, 36, 38, rig, 0, -68 - HOCH);
    for (const [n, x, v] of [['L', -5.500, -1], ['R', 5.500, 1]]) { const g = q['bein' + n] = glied(x, -30), u = q['knie' + n] = glied(0, 11, g); teil('fuss', st + L.haut + (v > 0 ? 'r' : 'l'), 30, 87, u, 0, 0, v); teil('bein', st + L.haut, 30, 76, g, 0, 0, v); }
    q.rumpf = teil('rumpf', st + L.haut, 36, 84, rig, 0, -22 - HOCH, extra); q.ruecken = teil('rumpf', st + L.haut + 'h', 36, 84, rig, 0, -22 - HOCH, extra, true);
    q.rock = teil('rock', st, 36, 70, rig, 0, -36 - HOCH, extra); q.rockH = teil('rock', st + 'h', 36, 70, rig, 0, -36 - HOCH, extra, true); q.schuerze = teil('schuerze', st + extra, 36, 70, rig, 0, -36 - HOCH, extra);
    for (const [n, v] of [['L', 1], ['R', -1]]) { const g = q['arm' + n] = glied(-12 * v, -45 - HOCH); g.scaleX = v; const u = q['hand' + n] = glied(0, 9.500, g); teil('hand', (junge ? 'j' : '') + L.haut, 24, 70.500, u, 0, 0); teil('arm', st + L.haut, 24, 61, g, 0, 0); }
    rig.add(kopf); const K = (n, art, ...a) => teil(n, art, 36, 51, kopf, 0, 0, ...a);
    if (!junge && L.frisur === 1) for (const [n, v] of [['zopfL', 1], ['zopfR', -1]]) { const g = q[n] = glied(-24 * v, -13, kopf); g.scaleX = v; teil('zopf', '' + L.haar, 12, 38, g, 0, 0); }
    q.kopf = K('kopf', '' + L.haut); q.gesicht = zeig(s, 0, -11, gesichtsbild(s, 'mitte', 'laecheln', bart ? 2 : 0, junge)); kopf.add(q.gesicht);
    if (bart) q.bart = K('bart', '' + L.haar, extra); q.haar = K('haar', fr + (junge ? '' : 'v')); q.rueck = K('rueck', fr); if (L.hut || extra === 'muetze') q.hut = K('hut', (L.hut ?? '') + extra, extra);
    kopf.setScale(1.12); q.hinten.setScale(q.hinten.scale * 1.12); if (q.weg) q.weg();
  };
  anziehen(L, extra); c.add(rig);
  // al, ar Arme (0 hängt, 180 oben), el, er Ellbogen, bl, br Beine, kl, kr Knie, k Kopf, d Blick zur Seite, r Neigung, hx Hüfte, ro Rock
  const pose = (t, z, lidZu) => {
    const atem = Math.sin(t / 560), last = Math.sin(t / 2100), p = { al: 20 + atem * 3 + last * 3, ar: 20 + atem * 3 - last * 3, el: -14 + atem * 3, er: -14 + atem * 3, bl: last * 2.500, br: last * 2.500, kl: 0, kr: 0, k: Math.sin(t / 1500) * 2.500 - last * 2, ky: atem * .5, d: z.blick * .7, r: last * 1.300, hx: last * 1.200, y: 0, sx: 1, sy: 1 + atem * .011, ro: 0 }, seit = t - z.seit;
    let augen = ['links', 'mitte', 'rechts'][z.blick + 1], mund = 'laecheln';
    if (z.geht) { // ein Schritt: Ferse vor, Knie beugt beim Durchziehen, Arme gegengleich, Körper federt
      const f = t / 92, w = Math.sin(f), u = Math.cos(f); Object.assign(p, { bl: w * 25, br: -w * 25, kl: Math.max(0, -u) * 56, kr: Math.max(0, u) * 56, al: 14 - w * 30, ar: 14 - w * 30, el: -26 - Math.max(0, w) * 16, er: 24 + Math.max(0, -w) * 26, y: -Math.abs(u) * 4.500, sy: 1 - Math.abs(w) * .03, d: .85, r: 4 + w * 1.500, hx: w * .8, k: -2 - w * 2.500, ro: -w * 7 }); augen = Math.floor(t / 1900) % 4 ? 'rechts' : 'mitte'; }
    else if (z.laune === 'froh') { const h = huepf(t, 380, 15), w = Math.sin(t / 95); Object.assign(p, h, { al: 142 + w * 14, ar: 142 - w * 14, el: 12 + w * 18, er: 12 - w * 18, bl: 10, br: -10, kl: h.y < -5 ? 34 : 6, kr: h.y < -5 ? 34 : 6, k: w * 6, ro: h.y * .5 }); }
    else if (z.laune === 'staunen') Object.assign(p, { al: 40, ar: 40, el: -128, er: -128, ky: -2.500, sy: 1.040, sx: .98, d: 0, r: -2 });
    else if (z.laune === 'traurig') Object.assign(p, { al: 8, ar: 8, el: -4, er: -4, k: 10, ky: 3, sy: .97, d: -.3, r: 2, bl: -3, br: 3 });
    else if (t < z.redet) { const w = Math.sin(t / 190); Object.assign(p, { ar: 34 + w * 10, er: -96 + Math.sin(t / 130) * 24, al: 24, el: -30 + w * 12, k: Math.sin(t / 210) * 5, d: .3 }); }
    [augen, mund] = { froh: ['froh', 'lachen'], staunen: ['gross', 'o'], traurig: ['traurig', 'traurig'] }[z.laune] ?? [augen, mund];
    const T = z.tat;
    if (T === 'winken') { Object.assign(p, { ar: 132, er: 34 + Math.sin(t / 92) * 30, al: 42, el: -104, k: -7, r: -3, hx: -1.500, bl: 0, br: -6 }); augen = seit > 600 && seit < 1000 ? 'zwinkern' : 'froh'; mund = 'lachen'; }
    if (T === 'huepfen') { const aus = seit % 520 < 110, h = huepf(seit, 520, 25); Object.assign(p, h, { al: aus ? -16 : 118, ar: aus ? -16 : 118, el: aus ? -10 : 20, er: aus ? -10 : 20, bl: aus ? 0 : 20, br: aus ? 0 : -20, kl: aus ? 20 : 52, kr: aus ? 20 : 20, ro: h.y * .6 }); augen = 'froh'; mund = 'lachen'; }
    if (T === 'drehen') { const f = Math.min(1, seit / 900); z.phi = (f < .5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2) * Math.PI * 2; Object.assign(p, { al: 86, ar: 86, el: 10, er: 10, y: -Math.sin(f * Math.PI) * 8, br: -26, kr: 60, ro: 0, sx: 1 }); p.weit = 1; augen = 'froh'; mund = 'lachen'; }
    if (T === 'strecken') { Object.assign(p, { al: 166, ar: 172, el: 16, er: -30, sy: 1.050, sx: .97, ky: -2, k: 7 + Math.sin(t / 300) * 4, r: Math.sin(t / 500) * 4 }); augen = 'zu'; mund = 'gaehn'; }
    if (T === 'gruebeln') { Object.assign(p, { ar: 30, er: -138 + Math.sin(t / 160) * 5, al: 34, el: -88, k: 9, d: -.5, hx: 1.500, br: -7 }); augen = 'links'; mund = seit < 900 ? 'o' : 'laecheln'; }
    if (T === 'wippen') { const w = Math.sin(t / 170); Object.assign(p, { r: w * 5, hx: w * 2.500, k: -w * 9, bl: w * 5, br: w * 5, kr: Math.max(0, w) * 26, kl: Math.max(0, -w) * 26, al: 44, ar: 44, el: -100 + w * 8, er: -100 - w * 8, ro: -w * 9 }); augen = 'froh'; }
    if (T === 'haende') { Object.assign(p, { al: 56, ar: 56, el: -112, er: -112, hx: Math.sin(t / 420) * 2, k: Math.sin(t / 420) * -4, r: 0 }); augen = seit > 900 && seit < 1300 ? 'zwinkern' : 'mitte'; }
    if (T === 'klatschen') { const w = Math.abs(Math.sin(t / 95)); Object.assign(p, { al: 22 + w * 20, ar: 22 + w * 20, el: -118 + w * 12, er: -118 + w * 12, y: -w * 3, k: Math.sin(t / 190) * 6 }); augen = 'froh'; mund = 'lachen'; }
    if (T === 'kichern') { Object.assign(p, { ar: 34, er: -146, al: 24, el: -70, k: 8 + Math.sin(t / 45) * 2.500, y: Math.sin(t / 45) * .9, sy: .98, r: 3 }); augen = 'froh'; mund = 'lachen'; }
    if (T === 'albern') { const w = Math.sin(t / 70) * 10; Object.assign(p, { al: 112, ar: 112, el: 92 + w, er: 92 - w, k: Math.sin(t / 140) * 13, bl: 9, br: -9 }); augen = 'zwinkern'; mund = 'zunge'; }
    if (T === 'verliebt') { const w = Math.sin(t / 210); Object.assign(p, { al: 30, ar: 30, el: -130, er: -130, r: w * 5, hx: w * 2, k: w * 9, kr: 12 + w * 12, ro: -w * 8 }); augen = 'herz'; mund = 'lachen'; }
    if (T === 'pfluecken') { const w = Math.sin(t / 78), v = Math.cos(t / 78); Object.assign(p, { r: 12, y: 3, bl: 14, br: -14, kl: 18, kr: 30, al: -44 + w * 22, ar: 66 + w * 22, el: -26 - v * 24, er: 14 - v * 24, k: 6 + w * 3, d: .7, ro: w * 5 }); augen = 'rechts'; }
    if (T === 'tanzen') {
      const takt = seit / 300, n = Math.floor(takt), f = takt % 1, w = Math.sin(takt * Math.PI), auf = n % 2 ? 1 : -1, bild = Math.floor(n / 4) % 4; z.phi = 0; p.y = -Math.abs(w) * 7; p.sy = f < .15 ? .94 : 1.020; p.ro = -auf * 10;
      if (bild === 0) Object.assign(p, { r: auf * 8, hx: auf * 3.500, k: -auf * 12, al: auf > 0 ? 160 : 48, ar: auf > 0 ? 48 : 160, el: auf > 0 ? 10 : -100, er: auf > 0 ? -100 : 10, bl: auf > 0 ? 22 : 0, br: auf > 0 ? 0 : -22, kr: auf > 0 ? 0 : 20, kl: auf > 0 ? 20 : 0, d: auf * .8 });
      if (bild === 1) { if (n % 4 < 3) z.phi = (takt % 4) / 3 * Math.PI * 2; Object.assign(p, { al: 95, ar: 95, el: 20, er: 20, br: -22, kr: 54 }); p.weit = 1; }
      if (bild === 2) Object.assign(p, { al: 130 + auf * 30, ar: 130 - auf * 30, el: 30, er: 30, k: auf * 10, bl: auf > 0 ? 34 : 4, br: auf > 0 ? -4 : -34, kl: auf > 0 ? -8 : 10, kr: auf > 0 ? 10 : -8, d: -auf * .7, y: -Math.abs(w) * 13 });
      if (bild === 3) Object.assign(p, { al: 40 - auf * 30, ar: 40 + auf * 30, el: -96, er: -96, r: auf * 6, hx: -auf * 4, k: auf * 8, kl: auf > 0 ? 34 : 0, kr: auf > 0 ? 0 : 34, d: auf });
      augen = n % 8 === 7 ? 'zwinkern' : 'froh'; mund = n % 8 === 5 ? 'zunge' : 'lachen';
    }
    if (t < z.redet) mund = ['reden', 'laecheln', 'lachen', 'reden', 'o'][Math.floor(t / 110) % 5];
    if (lidZu && ['mitte', 'links', 'rechts', 'gross', 'traurig'].includes(augen)) augen = 'zu';
    p.weit ??= 0; q.gesicht.setTexture(gesichtsbild(s, augen, mund, bart ? 2 : 0, junge)); return p;
  };
  // Haare hängen an eigenen Federn und reagieren auf jede Bewegung des Körpers
  let altY = 0, altK = 0, haarW = 0, haarV = 0;
  rig.stellen = (i, hinten, t, z) => {
    q.armL.setAngle(i.al); q.armR.setAngle(-i.ar); q.handL.setAngle(i.el); q.handR.setAngle(i.er); q.beinL.setAngle(i.bl - i.r); q.beinR.setAngle(i.br - i.r); q.knieL.setAngle(i.kl); q.knieR.setAngle(i.kr);
    const hx = i.hx, oben = -HOCH; for (const [o, y] of [[q.rumpf, -22], [q.ruecken, -22], [q.rock, -36], [q.rockH, -36], [q.schuerze, -36]]) o.setPosition(hx, y + oben); q.armL.x = -12 + hx + i.d * .8; q.armR.x = 12 + hx + i.d * .8; q.beinL.x = -5.500 + hx * .6; q.beinR.x = 5.500 + hx * .6;
    for (const o of [q.rock, q.rockH, q.schuerze]) { o.setAngle(i.ro * (o === q.schuerze ? .7 : 1)); o.scaleX = MASS[o.texture.key] * (1 + i.weit * .22 + Math.abs(i.ro) * .004); } q.schuerze.x = hx + i.d * 1.500;
    kopf.setPosition(hx * .7 + i.d * 1.300, -55 + oben + i.ky).setAngle(i.k); q.gesicht.x = i.d * 4.200; q.gesicht.scaleX = MASS[q.gesicht.texture.key] * (1 - Math.abs(i.d) * .1); q.haar.x = i.d * 1.600; if (q.bart) q.bart.x = i.d * 4.200; if (q.hut) q.hut.x = i.d * 1.600;
    const stoss = (i.y - altY) * 26 - (i.k - altK) * 9; altY = i.y; altK = i.k; haarV += stoss - haarW * .1 - haarV * .13; haarW = Phaser.Math.Clamp(haarW + haarV * .28, -38, 38);
    if (q.zopfL) { const weh = z.geht ? 9 + Math.sin(t / 92) * 6 : 0, eng = Phaser.Math.Clamp; q.zopfL.setAngle(eng(-i.k * .8 + haarW * .6 + weh, -12, 42)); q.zopfR.setAngle(eng(-i.k * .8 - haarW * .6 + weh, -42, 12)); q.zopfL.x = -24 - i.d * 1.200; q.zopfR.x = 24 - i.d * 1.200; }
    q.hinten.setPosition(hx * .7 + i.d * -1.500, -68 + oben + i.ky).setAngle(i.k * .6 + haarW * .22 + (z.geht ? 4 : 0));
    for (const [n, ja] of [['gesicht', !hinten], ['haar', !hinten], ['bart', !hinten], ['rumpf', !hinten], ['rock', !hinten], ['schuerze', !hinten], ['rueck', hinten], ['ruecken', hinten], ['rockH', hinten]]) q[n]?.setVisible(ja);
  };
  const m = regie(s, c, rig, ['winken', 'huepfen', 'drehen', 'strecken', 'gruebeln', 'wippen', 'wippen', 'haende', 'haende', 'klatschen', 'kichern', 'albern'], { winken: 1700, huepfen: 1040, drehen: 920, strecken: 1700, gruebeln: 1900, wippen: 2400, haende: 2200, klatschen: 1200, kichern: 1300, albern: 1300, verliebt: 1800, tanzen: 4800 }, pose);
  return Object.assign(m, { anziehen, rig, ohneBeine() { q.weg = () => { for (const o of [q.beinL, q.beinR, q.rock, q.rockH, q.schuerze]) o.setAlpha(0); for (const o of [q.rumpf, q.ruecken]) o.setCrop(0, 0, BW * 4, (82.500 + RY) * 4); }; q.weg(); } });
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
