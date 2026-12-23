// Backen!: alle Bilder. Alles ist ein verziertes Plätzchen: brauner Keksrand, Zuckerguss, aufgespritzte Linien.
const MASS = {}, B = 960, H = 640, R = 50;   // Bildformat 3:2 fürs Tablet, Räume sind um R nach unten gerückt
function bild(s, key, w, h, malen, z = 2) {
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, Math.ceil(w * z), Math.ceil(h * z)), c = t.getContext();
    kulisse = KULISSE.test(key);
    if (stil === 'pixel' && !WEICH.test(key)) malePixel(t.canvas, c, w, h, z, malen, key);
    else {
      if (stil !== 'keks' && !WEICH.test(key)) faerbe(c);
      c.save(); c.scale(z, z); c.lineJoin = c.lineCap = 'round'; malen(c, w, h); c.restore();
      NACH[stil]?.(t.canvas, c, z, key);
    }
    t.refresh(); MASS[key] = 1 / z;
  }
  return key;
}
const zeig = (s, x, y, key, unten) => s.add.image(x, y, key).setScale(MASS[key]).setOrigin(.5, unten ? 1 : .5);
const wuerfel = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const Kreis = (x, y, r, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, 7); return p; };
const Eck = (x, y, w, h, r = 4) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const Weg = d => new Path2D(d);
const strich = (c, p, farbe, b = 2) => { c.strokeStyle = farbe; c.lineWidth = b; c.stroke(p); };
const fuell = (c, p, farbe) => { c.fillStyle = farbe; c.fill(p); };

const dunkel = f => /^#[0-9A-F]{6}$/i.test(f) && parseInt(f.slice(1, 3), 16) * .3 + parseInt(f.slice(3, 5), 16) * .59 + parseInt(f.slice(5, 7), 16) * .11 < 100;
function keks(c, p, guss, rand = 3, korn = null) {
  if (FORM[stil]) return FORM[stil].keks(c, p, guss, rand);
  c.save(); c.translate(0, rand); strich(c, p, 'rgba(110,50,25,.25)', rand * 2 + 2); c.restore();
  strich(c, p, '#96592A', rand * 2 + 1.6); strich(c, p, '#DBA462', rand * 2 - .6); fuell(c, p, guss);
  c.save(); c.clip(p);
  c.save(); c.translate(-1.5, -2); strich(c, p, 'rgba(122,20,64,.16)', 4); c.restore();
  c.save(); c.translate(1.2, 1.8); strich(c, p, dunkel(guss) ? 'rgba(255,255,255,.17)' : 'rgba(255,255,255,.5)', 2.4); c.restore();   // auf dunklem Guss sonst grau
  if (korn) {
    const [x, y, w, h] = korn, z = wuerfel(Math.round(x * 7 + w * 13 + h) + 11);
    for (let i = 0; i < w * h / 130; i++) { c.fillStyle = z() < .5 ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.35)'; c.fillRect(x + z() * w, y + z() * h, 1.3, 1.3); }
  }
  c.restore();
}
function spritz(c, p, b = 3, farbe = '#FFF7FA') { if (FORM[stil]) return FORM[stil].spritz(c, p, b, farbe); c.save(); c.translate(0, 1.2); strich(c, p, 'rgba(122,20,64,.22)', b); c.restore(); strich(c, p, farbe, b); }
function perlen(c, x1, y1, x2, y2, n, r = 2.4, farbe = '#FFF7FA') { for (let i = 0; i <= n; i++) keks0(c, Kreis(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, r), farbe); }
function keks0(c, p, farbe) { if (FORM[stil]) return FORM[stil].keks0(c, p, farbe); c.save(); c.translate(0, 1); fuell(c, p, 'rgba(122,20,64,.25)'); c.restore(); fuell(c, p, farbe); }
function blatt(c, x, y, w, l = 12, farbe = '#5E9468') { c.save(); c.translate(x, y); c.rotate(w); const p = Weg(`M0 0Q${l / 2} ${-l / 2} ${l} 0Q${l / 2} ${l / 2} 0 0Z`); strich(c, p, '#3F6E4B', 2); fuell(c, p, farbe); c.restore(); }

// Butterkeks mit Zackenrand: Fenster, Kacheln, Knöpfe
function butterkeks(c, w, h, guss, zacken = 8, tief = false) {
  const p = new Path2D(), r = zacken / 2 + 1, m = r + 2, nx = Math.round((w - 2 * m) / zacken), ny = Math.round((h - 2 * m) / zacken);
  p.rect(m, m, w - 2 * m, h - 2 * m);
  for (let i = 0; i <= nx; i++) for (const y of [m, h - m]) { const x = m + (w - 2 * m) * i / nx; p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); }
  for (let i = 0; i <= ny; i++) for (const x of [m, w - m]) { const y = m + (h - 2 * m) * i / ny; p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); }
  strich(c, p, '#96592A', 2.4); fuell(c, p, '#DBA462');
  const i = m + r * .7, g = Eck(i, i, w - 2 * i, h - 2 * i, 7);
  fuell(c, g, guss); strich(c, g, tief ? '#3B47A6' : 'rgba(150,89,42,.55)', tief ? 3 : 1.5);
}
const platte = (s, w, h, art) => bild(s, `platte_${w}_${h}_${art}`, w, h, c => FORM[stil] ? FORM[stil].platte(c, w, h, art) : butterkeks(c, w, h, { hell: '#FFF7FA', rosa: '#FCE4EC', wahl: '#F9B4CD', aus: '#F1DCD6' }[art], h < 60 ? 6 : 9, art === 'wahl'));

// ---------- Früchte und Zutaten, 40 × 40 ----------
const MAL = {
  erdbeere(c) { keks(c, Weg('M20 35C10 30 6 20 8 14Q14 8 20 11Q26 8 32 14C34 20 30 30 20 35Z'), '#D7263D', 1.6); c.fillStyle = '#FFE3A8'; for (const [x, y] of [[14, 18], [20, 17], [26, 18], [17, 24], [23, 24], [20, 30]]) c.fillRect(x - .8, y, 1.7, 2.6); for (const w of [-2.7, -2, -1.2, -.4]) blatt(c, 20, 11, w, 9); },
  kuerbis(c) { for (const x of [11, 29, 20]) keks(c, Kreis(x, 23, 9, 11), '#E98A35', 1.5); spritz(c, Weg('M20 14V32'), 1.2, '#F7B472'); strich(c, Weg('M20 12Q19 7 24 5'), '#5E9468', 4); },
  himbeere(c) { for (const [x, y] of [[13, 15], [20, 14], [27, 15], [15, 21], [25, 21], [20, 21], [17, 27], [23, 27], [20, 32]]) keks(c, Kreis(x, y, 4.4), '#E0457B', 1); for (const w of [-2.6, -1.6, -.5]) blatt(c, 20, 11, w, 8); },
  zitrone(c) { c.translate(20, 20); c.rotate(-.5); keks(c, Weg('M-16 0Q-12 -3 -10 -7Q0 -14 10 -7Q12 -3 16 0Q12 3 10 7Q0 14 -10 7Q-12 3 -16 0Z'), '#F6CF45', 1.6); spritz(c, Weg('M-6 -5Q0 -8 5 -5'), 2, '#FFF3B8'); blatt(c, 12, -6, -.8, 10); },
  heidelbeere(c) { for (const [x, y] of [[13, 24], [27, 24], [20, 15]]) { keks(c, Kreis(x, y, 7.5), '#5663B8', 1.5); strich(c, Weg(`M${x - 2.5} ${y - 2}L${x + 2.5} ${y + 2}M${x + 2.5} ${y - 2}L${x - 2.5} ${y + 2}`), '#2C3580', 1.4); } blatt(c, 22, 9, -.5, 11); },
  kirsche(c) { strich(c, Weg('M13 26Q15 12 25 6Q27 16 28 27'), '#5E9468', 2.4); keks(c, Kreis(12, 28, 7.5), '#B5173A', 1.5); keks(c, Kreis(28, 29, 7.5), '#B5173A', 1.5); blatt(c, 25, 7, .2, 11); },
  kakao(c) { c.translate(20, 20); c.rotate(.6); keks(c, Kreis(0, 0, 9, 16), '#A65B2A', 1.8); spritz(c, Weg('M0 -13V13M-5 -10Q-8 0 -5 10M5 -10Q8 0 5 10'), 1.4, '#D08C52'); },
  nuss(c) { keks(c, Weg('M20 34C8 30 8 18 12 14H28C32 18 32 30 20 34Z'), '#C98545', 1.6); keks(c, Weg('M9 16Q10 7 20 7Q30 7 31 16Q20 20 9 16Z'), '#8A5328', 1.2); spritz(c, Weg('M15 22Q15 27 18 30'), 1.8, '#EBB77D'); },
  kristall(c) { keks(c, Weg('M20 4L31 16L26 35H14L9 16Z'), '#DCE4FA', 1.4); strich(c, Weg('M9 16H31M20 4L16 16L20 35L24 16Z'), 'rgba(59,71,166,.45)', 1.2); },
  vanille(c) { strich(c, Weg('M8 34Q16 22 26 6'), '#5B3118', 5); strich(c, Weg('M14 35Q22 24 32 10'), '#7A4525', 5); keks(c, Kreis(14, 13, 4.5), '#FFF7FA', 1); fuell(c, Kreis(14, 13, 1.6), '#F2B035'); },
  taler(c) { keks(c, Kreis(20, 20, 13), '#F2B035', 2); strich(c, Kreis(20, 20, 9), '#C9861B', 1.4); keks0(c, Weg('M20 27C10 20 14 13 20 17C26 13 30 20 20 27Z'), '#E8437F'); },
  herz(c) { keks(c, Weg('M20 34C2 21 9 7 20 14C31 7 38 21 20 34Z'), '#E8437F', 1.8); },
  stern(c) { fuell(c, Weg('M20 2Q22 18 38 20Q22 22 20 38Q18 22 2 20Q18 18 20 2Z'), fest('#ffffff')); },
  samen(c) { keks(c, Eck(9, 7, 22, 27, 2), '#FFF7FA', 1.6); fuell(c, Eck(9, 7, 22, 7, 1), '#E8437F'); blatt(c, 20, 26, -2.4, 9); blatt(c, 20, 26, -.7, 9); strich(c, Weg('M20 31V25'), '#5E9468', 2); },
  kokos(c) { keks(c, Kreis(20, 21, 14), '#7B4A2A', 1.6); keks(c, Kreis(20, 19, 10.500, 9), '#FFFDF8', 1); fuell(c, Kreis(20, 20, 6.500, 5), '#EFE3D6'); strich(c, Weg('M8 27L11 29M13 32L16 33M29 30L31 28'), '#B27A4C', 1.6); },
  ananas(c) { for (const w of [-2.500, -2, -1.570, -1.100, -.6]) blatt(c, 20, 13, w, 12, '#6FA67A'); keks(c, Kreis(20, 25, 9.500, 11), '#F2B035', 1.6); c.save(); c.clip(Kreis(20, 25, 9.500, 11)); for (let i = -3; i < 6; i++) strich(c, Weg(`M${4 + i * 6} 38L${22 + i * 6} 12M${34 - i * 6} 38L${16 - i * 6} 12`), 'rgba(180,100,20,.55)', 1.200); c.restore(); },
  traube(c) { strich(c, Weg('M20 11V5'), '#5E9468', 3); for (const [x, y] of [[11, 15], [20, 14], [29, 15], [15, 22], [25, 22], [20, 23], [20, 31]]) keks(c, Kreis(x, y, 5.200), '#A86BC4', 1.1); for (const [x, y] of [[9.500, 13.500], [18.500, 12.500], [27.500, 13.500], [18.500, 29.500]]) fuell(c, Kreis(x, y, 1.300), 'rgba(255,255,255,.8)'); blatt(c, 21, 9, -.4, 12); },
  sternfrucht(c) { let d = ''; for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, q = i % 2 ? 8 : 15; d += `${i ? 'L' : 'M'}${20 + Math.cos(a) * q} ${20 + Math.sin(a) * q}`; } keks(c, Weg(d + 'Z'), '#F9DC5C', 2); for (let i = 0; i < 5; i++) { const a = -1.571 + i * 1.2566; fuell(c, Kreis(20 + Math.cos(a) * 4.500, 20 + Math.sin(a) * 4.500, 1.400, 1.400), '#B9822B'); } },
  muschel(c) { keks(c, Weg('M20 33Q4 26 7 14Q12 6 20 7Q28 6 33 14Q36 26 20 33Z'), '#E3A55C', 1.6); spritz(c, Weg('M20 31V10M18 30L12 12M22 30L28 12'), 1.600, '#FCE0B4'); },
  watte(c) { strich(c, Weg('M20 38V24'), '#fff', 3.500); strich(c, Weg('M20 38V24'), '#DBA462', 2); keks(c, Weg('M10 27Q2 20 9 14Q9 5 20 5Q31 5 31 14Q38 20 30 27Q20 31 10 27Z'), '#F7B6E0', 1.400); spritz(c, Weg('M12 19Q18 14 23 19M18 11Q24 9 27 14'), 1.800, '#FFE4F6'); },
  ei(c) { keks(c, Weg('M20 6Q31 12 31 24Q30 34 20 34Q10 34 9 24Q9 12 20 6Z'), '#FFF1DE', 1.400); },
  hut(c) { keks(c, Kreis(20, 27, 17, 6), '#F6CF78', 1.600); keks(c, Weg('M10 26Q10 10 20 10Q30 10 30 26Q20 30 10 26Z'), '#F6CF78', 1.600); strich(c, Weg('M10.500 23Q20 28 29.500 23'), '#E8437F', 4); },
  ballon(c) { strich(c, Weg('M12 22L16 31M28 22L24 31'), '#96592A', 1.400); keks(c, Kreis(20, 14, 12, 12), '#E8437F', 1.600); c.save(); c.clip(Kreis(20, 14, 12, 12)); fuell(c, Kreis(20, 14, 4, 13), '#FFF7FA'); c.restore(); keks(c, Eck(15, 31, 10, 7, 2), '#DBA462', 1.200); },
  rang(c) { let d = ''; for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, q = i % 2 ? 7.500 : 15; d += `${i ? 'L' : 'M'}${20 + Math.cos(a) * q} ${21 + Math.sin(a) * q}`; } keks(c, Weg(d + 'Z'), '#F2B035', 1.800); },
  tuete(c) { keks(c, Weg('M7 5Q20 0 33 5L23 32H17Z'), '#F9B4CD', 1.500); keks(c, Weg('M17 31H23L21 39H19Z'), '#B9C1DE', 1); spritz(c, Weg('M12 11Q20 15 28 11'), 2); },
  // Verbesserungen
  korb(c) { strich(c, Weg('M9 20Q9 5 20 5Q31 5 31 20'), '#96592A', 3.600); strich(c, Weg('M9 20Q9 5 20 5Q31 5 31 20'), '#DBA462', 1.800); mini(c, 'erdbeere', 14, 17, .42); mini(c, 'erdbeere', 25, 16, .42); keks(c, Weg('M6 20H34L31 35H9Z'), '#DBA462', 1.500); strich(c, Weg('M8 25H32M9 30H31M14 21L15 34M20 21V34M26 21L25 34'), '#B27637', 1.300); },
  duenger(c) { keks(c, Weg('M10 11H30L33 36H7Z'), '#F9B4CD', 1.600); keks(c, Eck(11, 6, 18, 6, 2), '#E8437F', 1); fuell(c, Eck(12, 18, 16, 12, 3), '#FFF7FA'); blatt(c, 20, 27, -2.300, 9); blatt(c, 20, 27, -.8, 9); },
  saatgut(c) { MAL.samen(c); }, schuhe(c) { MAL.stiefel(c); },
  saemann(c) { keks(c, Weg('M9 7H31L25 20H15Z'), '#E8437F', 1.500); keks(c, Eck(14, 20, 12, 7, 1), '#3B47A6', 1.200); for (const x of [12, 28]) { keks(c, Kreis(x, 31, 6), '#DBA462', 1.400); fuell(c, Kreis(x, 31, 2), '#7B4323'); } for (const x of [18, 22]) fuell(c, Kreis(x, 33, 1.200), '#7B4323'); },
  stand(c) { strich(c, Weg('M9 18V35M31 18V35'), '#96592A', 3); keks(c, Eck(6, 25, 28, 10, 2), '#F9B4CD', 1.300); for (let i = 0; i < 4; i++) keks(c, Weg(`M${5 + i * 7.500} 8h7.500v8q-3.700 5 -7.500 0Z`), i % 2 ? '#FFF7FA' : '#E8437F', .8); },
  helfer(c) { keks(c, Weg('M20 4Q28 4 28 12Q28 16 25 18L34 20Q36 25 31 25L26 25L29 34Q26 38 22 35L20 30L18 35Q14 38 11 34L14 25L9 25Q4 25 6 20L15 18Q12 16 12 12Q12 4 20 4Z'), '#C98545', 1.600); for (const x of [17, 23]) fuell(c, Kreis(x, 11, 1.300), '#4A2318'); strich(c, Weg('M17 14.500Q20 17 23 14.500'), '#fff', 1.400); keks0(c, Kreis(20, 22, 1.500), '#E8437F'); keks0(c, Kreis(20, 27, 1.500), '#E8437F'); },
  gehilfe(c) { c.save(); c.translate(6, 0); c.scale(.4, .4); malFigur(c, { frisur: 3, haar: 1, haut: 1, kleidung: 2 }, 'schuerze'); c.restore(); mini(c, 'taler', 32, 30, .45); },
  ofen(c) { keks(c, Eck(6, 6, 28, 29, 4), '#FFF7FA', 1.600); fuell(c, Eck(10, 16, 20, 14, 2), '#7A2A1C'); fuell(c, Kreis(20, 27, 7, 3), '#F2B035'); for (const x of [12, 20, 28]) fuell(c, Kreis(x, 11, 2), '#E8437F'); },
  blech(c) { keks(c, Weg('M4 26L10 14H30L36 26Q36 30 32 30H8Q4 30 4 26Z'), '#B9C1DE', 1.500); for (const [x, y] of [[14, 18], [20, 18], [26, 18], [12, 24], [20, 24], [28, 24]]) keks0(c, Kreis(x, y, 2.600, 2), '#E8437F'); },
  ruehrer(c) { strich(c, Weg('M20 4V16'), '#96592A', 6); strich(c, Weg('M20 4V16'), '#E8437F', 4); for (const w of [8, 4, 0]) { const q = Kreis(20, 26, w || .5, 11); strich(c, q, '#7C86B4', 2.200); strich(c, q, '#DDE3F5', 1.100); } },
  // Laden
  wolle(c) { keks(c, Kreis(19, 21, 12), '#E8437F', 1.6); spritz(c, Weg('M10 15Q20 12 29 24M8 21Q18 20 24 32M14 10Q26 16 30 18'), 1.5, '#FBC3D7'); strich(c, Weg('M28 29Q34 34 37 29'), '#E8437F', 2.4); },
  ente(c) { keks(c, Weg('M6 22Q10 34 22 34Q36 33 35 21Q28 24 24 21Z'), '#F6CF45', 1.6); keks(c, Kreis(17, 14, 8), '#F6CF45', 1.6); fuell(c, Weg('M10 13L2 16L10 18Z'), '#E98A35'); fuell(c, Kreis(15, 12, 1.5), '#7A1440'); },
  ball(c) { keks(c, Kreis(20, 20, 13), '#FFF7FA', 1.8); c.save(); c.clip(Kreis(20, 20, 13)); for (let i = 0; i < 3; i++) { c.fillStyle = ['#E8437F', '#3B47A6', '#F2B035'][i]; c.beginPath(); c.moveTo(20, 20); c.arc(20, 20, 14, i * 2.09, i * 2.09 + 1.05); c.fill(); } c.restore(); keks0(c, Kreis(20, 20, 3), '#fff'); },
  buerste(c) { c.translate(20, 20); c.rotate(-.7); keks(c, Eck(-17, -3, 16, 6, 3), '#E8437F', 1.5); keks(c, Eck(-1, -7, 18, 9, 4), '#E8437F', 1.5); strich(c, Weg('M2 4V11M6 4V11M10 4V11M14 4V11'), '#96592A', 1.8); },
  schaum(c) { keks(c, Eck(11, 14, 15, 21, 4), '#F9B4CD', 1.6); fuell(c, Eck(14, 7, 9, 6, 1), '#3B47A6'); fuell(c, Eck(13, 20, 11, 8, 2), '#FFF7FA'); for (const [x, y, r] of [[30, 12, 4], [34, 21, 3], [31, 29, 4.5]]) keks(c, Kreis(x, y, r), '#fff', .7); },
  schleife(c) { keks(c, Weg('M20 20Q8 6 5 14V27Q8 34 20 20Z'), '#D7263D', 1.6); keks(c, Weg('M20 20Q32 6 35 14V27Q32 34 20 20Z'), '#D7263D', 1.6); keks(c, Kreis(20, 20, 4), '#F27A8A', 1); },
  stiefel(c) { for (const x of [0, 13]) keks(c, Weg(`M${7 + x} 9H${16 + x}V24Q${24 + x} 25 ${24 + x} 32H${7 + x}Z`), x ? '#E8437F' : '#C72F68', 1.5); spritz(c, Weg('M22 14H28M22 19H28'), 1.5); },
  boot(c) { strich(c, Weg('M20 26V5'), '#96592A', 2.4); keks(c, Weg('M22 6L34 22H22Z'), '#F9B4CD', 1.2); keks(c, Weg('M4 25H36Q33 35 27 35H13Q7 35 4 25Z'), '#E8437F', 1.6); perlen(c, 9, 29, 31, 29, 5, 1.3); }
};
Object.assign(MAL, {
  streuer(c) { keks(c, Weg('M12 14H28L31 36H9Z'), '#FFF7FA', 1.8); keks(c, Weg('M11 14Q12 4 20 4Q28 4 29 14Z'), '#E8437F', 1.6); for (const x of [16, 20, 24]) fuell(c, Kreis(x, 9, 1.2), '#FFF7FA'); mini(c, 'herz', 20, 26, .35); },
  streusel_bunt(c) { ['#E8437F', '#3B47A6', '#F2B035', '#8DBF95', '#D7263D', '#E98A35', '#8F98D8'].forEach((f, i) => { c.save(); c.translate([11, 28, 20, 9, 30, 18, 26][i], [11, 10, 20, 25, 23, 32, 33][i]); c.rotate(i * 1.3); keks0(c, Eck(-5.5, -2, 11, 4, 2), f); c.restore(); }); },
  streusel_zucker(c) { for (const [x, y] of [[11, 12], [22, 9], [30, 17], [16, 22], [26, 27], [10, 30], [20, 34]]) keks(c, Kreis(x, y, 2.8), '#FFFFFF', .8); },
  streusel_stern(c) { for (const [x, y, g] of [[13, 13, .55], [28, 15, .45], [20, 28, .6]]) mini(c, 'rang', x, y, g); }
});
const symbol = (s, k) => bild(s, 'sy_' + k, 40, 40, c => MAL[k](c), 3);

// ---------- Backwaren, 64 × 60 ----------
function mini(c, k, x, y, g) { c.save(); c.translate(x - 20 * g, y - 20 * g); c.scale(g, g); MAL[k](c); c.restore(); }
let LAGE = 3;   // 1 nur gebacken, 2 mit Guss, 3 fertig verziert
const GUSS = 'M7 27Q32 12 57 27Q58 36 52 35Q49 43 45 37Q40 46 35 39Q30 47 26 39Q20 45 17 36Q12 42 11 34Q6 34 7 27Z';
function torte(c, teig, guss, k, creme = '#FFF7FA') {
  keks(c, Weg('M7 28V44Q32 58 57 44V28Z'), teig, 1.8);
  if (LAGE < 2) return keks(c, Kreis(32, 28, 25, 9), teig, 1.4);
  spritz(c, Weg('M8 38Q32 51 56 38'), 3.5, creme); keks(c, Weg(GUSS), guss, 1.4);
  if (LAGE > 2) for (const [x, y] of [[18, 26], [46, 26], [32, 29], [32, 20]]) mini(c, k, x, y - 3, .4);
}
function tarte(c, fuellung, beere) {
  keks(c, Weg('M5 28L12 45Q32 54 52 45L59 28Z'), '#DBA462', 1.8); strich(c, Weg('M14 34L18 46M25 37L27 49M39 37L37 49M50 34L46 46'), '#B27637', 1.8);
  keks(c, Kreis(32, 27, 27, 10), LAGE < 2 ? '#EBC083' : fuellung, 1.6);
  if (LAGE > 2) for (const [x, y] of [[17, 26], [27, 22], [38, 22], [47, 26], [32, 30], [23, 30], [41, 30]]) keks(c, Kreis(x, y - 1, 4), beere, .8);
}
const WAREBILD = {
  erdbeere: c => torte(c, '#EBC083', '#F7A6C2', 'erdbeere'),
  himbeere: c => torte(c, '#D9A05E', '#FFF7FA', 'himbeere', '#E0457B'),
  kirsche: c => torte(c, '#8A5328', '#FFF7FA', 'kirsche'),
  ananas: c => torte(c, '#F0C878', '#FFE38C', 'ananas'),
  sternfrucht: c => torte(c, '#C9A0E0', '#4A56B8', 'sternfrucht', '#F9DC5C'),
  heidelbeere: c => tarte(c, '#8F98D8', '#5663B8'), traube: c => tarte(c, '#D9B3EA', '#A86BC4'),
  kuerbis(c) { for (const [x, y] of [[18, 0], [46, 0], [32, 8]]) { keks(c, Weg(`M${x - 11} ${28 + y}L${x - 8} ${46 + y}H${x + 8}L${x + 11} ${28 + y}Z`), '#F9B4CD', 1.3); strich(c, Weg(`M${x - 4} ${32 + y}V${44 + y}M${x + 4} ${32 + y}V${44 + y}`), '#E8437F', 1.3); keks(c, Kreis(x, 24 + y, 13, 9), '#E98A35', 1.4); if (LAGE > 1) spritz(c, Weg(`M${x - 8} ${24 + y}Q${x - 3} ${18 + y} ${x + 1} ${24 + y}T${x + 8} ${22 + y}`), 2.6); if (LAGE > 2) mini(c, 'kuerbis', x, 14 + y, .28); } },
  zitrone(c) { for (const [x, y, r] of [[20, 24, 14], [44, 24, 14], [32, 40, 14]]) { keks(c, Kreis(x, y, r), LAGE < 2 ? '#EBC083' : '#FBE58B', 2.2); if (LAGE > 2) { strich(c, Kreis(x, y, 9), '#fff', 2); strich(c, Weg(`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}`), '#fff', 1.5); } } },
  kakao(c) { for (const [x, y] of [[20, 34], [44, 34], [32, 20]]) { keks(c, Eck(x - 13, y - 9, 26, 19, 4), '#6B3A1E', 1.6); if (LAGE > 1) spritz(c, Weg(`M${x - 9} ${y - 3}L${x - 3} ${y + 5}L${x + 2} ${y - 4}L${x + 8} ${y + 4}`), 2, '#F9B4CD'); if (LAGE > 2) mini(c, 'nuss', x, y - 5, .25); } },
  kokos(c) { for (const [x, y] of [[18, 38], [46, 38], [32, 18]]) { keks(c, Weg(`M${x - 13} ${y + 10}Q${x - 13} ${y - 13} ${x} ${y - 13}Q${x + 13} ${y - 13} ${x + 13} ${y + 10}Z`), LAGE < 2 ? '#E8C08C' : '#FFFDF8', 1.600); if (LAGE > 1) spritz(c, Weg(`M${x - 8} ${y}l4 -3M${x} ${y - 6}l4 3M${x + 3} ${y + 3}l4 -3M${x - 5} ${y + 6}l4 1`), 1.500, '#EAD9C6'); if (LAGE > 2) keks(c, Weg(`M${x - 13} ${y + 10}V${y + 5}q6 4 13 0t13 0V${y + 10}Z`), '#6B3A1E', .8); } }
};
const warenbild = (s, k, lage = 3) => bild(s, `wa_${k}_${lage}`, 64, 60, c => { LAGE = lage; WAREBILD[k](c); LAGE = 3; }, 5);
// Glasurfarben zum Aussuchen, die erste ist die vom Rezept
const GLASUR = [null, '#F58DB3', '#9DBBF0', '#A9DDB5', '#7B4323'];
const glasurbild = (s, i) => bild(s, 'glasur_' + i, 40, 40, c => { keks(c, Weg('M6 18Q8 35 20 35Q32 35 34 18Z'), '#FFF7FA', 1.8); if (i) keks(c, Kreis(20, 17, 14, 6), GLASUR[i], 1.4); else { keks(c, Kreis(20, 17, 14, 6), '#FFF3E0', 1.4); mini(c, 'herz', 20, 17, .32); } });
const teigling = (s, form) => bild(s, 'form_' + form, 150, 60, c => {
  const o = '#8f8f8f';
  if (form === 'torte') { const p = Weg('M15 55V34Q18 12 75 10Q132 12 135 34V55Q75 62 15 55Z'); strich(c, p, o, 3); fuell(c, p, '#fff'); fuell(c, Kreis(62, 24, 30, 6), 'rgba(255,255,255,.9)'); strich(c, Weg('M40 40Q75 46 110 38'), '#d8d8d8', 3); }
  else for (const x of [27, 75, 123]) { const p = form === 'muffin' ? Weg(`M${x - 14} 56L${x - 18} 34Q${x - 20} 12 ${x} 12Q${x + 20} 12 ${x + 18} 34L${x + 14} 56Z`) : Eck(x - 20, 34, 40, 21, 9); strich(c, p, o, 3); fuell(c, p, '#fff'); }
}, 3);

// ---------- Figuren, 72 × 104, Füße unten ----------
const jeans = L => L.kleidung === 1 ? '#7B4323' : '#3B4A8C';
function malFigur(c, L, extra, ohneGesicht) {
  const haut = LOOK.haut[L.haut], haar = LOOK.haar[L.haar], stoff = LOOK.kleidung[L.kleidung], junge = L.figur === 1, hose = L.kleidung % 2 === 1, frisur = junge ? -1 : L.frisur;   // Frisuren hinter dem Kopf gibt es nur beim Mädchen
  if (frisur === 2) keks(c, Weg('M17 34Q15 8 36 8Q57 8 55 34L58 62Q36 70 14 62Z'), haar, 1.6);
  if (frisur === 1) for (const x of [11, 61]) { keks(c, Kreis(x, 42, 6.5, 9), haar, 1.5); keks(c, Kreis(x, 55, 5, 7), haar, 1.5); fuell(c, Kreis(x, 49, 3), '#D7263D'); }
  if (frisur === 3) keks(c, Kreis(36, 10.500, 7.500), haar, 1.6);
  for (const x of [28, 44]) { keks(c, Eck(x - 4, 82, 8, 14, 3), hose ? stoff : junge ? jeans(L) : haut, 1.4); keks(c, Kreis(x, 98, 6.5, 3.5), '#7A1440', 1); }
  for (const [a, b] of [[22, 12], [50, 60]]) { const p = Weg(`M${a} 62L${b} 75`); strich(c, p, '#96592A', 10); strich(c, p, haut, 7); }
  if (hose) { keks(c, Weg('M36 52Q22 52 21 64L20 88H52L51 64Q50 52 36 52Z'), '#FFF7FA', 1.6); keks(c, Weg('M25 66H47L52 89H37L36 84L35 89H20Z'), stoff, 1.4); strich(c, Weg('M27 66V55M45 66V55'), stoff, 3.4); }
  else if (junge) { keks(c, Weg('M21 76H51L52 89H37L36 84L35 89H20Z'), jeans(L), 1.4); keks(c, Weg('M36 52Q21 52 20 65L20 79Q36 83 52 79L52 65Q51 52 36 52Z'), stoff, 1.6); spritz(c, Weg('M21 68Q36 72 51 68'), 2.6); }
  else { keks(c, Weg('M36 52Q25 52 23 62L15 86Q36 95 57 86L49 62Q47 52 36 52Z'), stoff, 1.6); spritz(c, Weg('M17 84Q22 88 26 85.500Q31 90 36 87Q41 90 46 85.500Q50 88 55 84'), 2.6); }
  if (extra === 'schuerze') { keks(c, Weg('M28 60H44L49 84Q36 88 23 84Z'), '#FFF7FA', 1); mini(c, 'herz', 36, 73, .3); }
  keks(c, Kreis(36, 34, 18, 17.5), haut, 1.8);
  const vorn = [ 'M17 33Q14 12 36 12Q58 12 55 33Q50 22 40 22Q30 28 17 33Z', 'M17 34Q14 13 36 13Q58 13 55 34Q52 22 36 19Q20 22 17 34Z', 'M17 36Q14 12 36 12Q58 12 55 36Q54 24 32 21Q24 28 17 36Z', 'M17 32Q16 12 36 12Q56 12 55 32Q46 20 36 21Q26 20 17 32Z' ][L.frisur];
  if (!junge) keks(c, Weg(vorn), haar, 1.2);
  else if (L.frisur === 2) for (const [x, y] of [[19, 27], [21, 19], [28, 14], [36, 12], [44, 14], [51, 19], [53, 27], [29, 21], [37, 20], [45, 21]]) { keks(c, Kreis(x, y, 5.6), haar, 1); strich(c, Weg(`M${x - 2.5} ${y + 1}q2.5 -4 5 0`), 'rgba(255,255,255,.3)', 1.2); }
  else if (L.frisur === 3) { for (const v of [-1, 1]) keks(c, Eck(36 + v * 17 - 2.5, 25, 5, 12, 2.5), haar, 1); keks(c, Weg('M18 27Q16 9 36 9Q56 9 54 27Q36 22 18 27Z'), stoff, 1.6); keks(c, Weg('M33 23Q50 20 62 27Q63 31 56 31Q46 26 33 28Z'), stoff, 1.4); fuell(c, Kreis(36, 9, 2.4), '#FFF7FA'); }
  else keks(c, Weg(L.frisur ? 'M17 34Q13 12 34 11Q58 9 55 34Q53 26 48 22Q36 27 26 19Q21 25 17 34Z' : 'M17 33Q14 22 19 18L17 10L26 13L30 6L36 11L44 6L46 13L55 11L53 18Q58 24 55 33Q52 26 47 23L42 28L37 22L31 28L27 23Q20 26 17 33Z'), haar, 1.3);
  if (L.hut) mini(c, L.hut, 36, 9, .85);
  if (extra === 'muetze') { keks(c, Weg('M22 16Q12 2 26 1Q36 -6 46 1Q60 2 50 16Z'), '#FFF7FA', 1.5); keks(c, Eck(21, 13, 30, 6, 3), '#F9B4CD', 1); }
  if (!ohneGesicht) malGesicht(c, 'mitte', 'laecheln', 0, junge);
  if (extra === 'bart') keks(c, Weg('M36 42Q30 39 26 43.500Q31 47 36 44Q41 47 46 43.500Q42 39 36 42Z'), haar, .8);
}
const figurbild = (s, L, extra = '') => bild(s, `fig_${L.figur ? 'j' : ''}${L.frisur}${L.haar}${L.haut}${L.kleidung}${L.hut ?? ''}${extra}`, 72, 106, c => malFigur(c, L, extra, true), 4);

// Gesicht als eigene Lage, damit es blinzeln, schauen und lachen kann. Ausschnitt 44 × 34, Mitte bei (36, 40).
// augen: mitte, links, rechts, halb, zu, froh, gross, traurig   mund: laecheln, lachen, o, traurig, reden
function malGesicht(c, augen, mund, tief = 0, junge = false) {
  for (const v of [-1, 1]) {
    const x = 36 + v * 7.500, y = 37;
    const rot = c.createRadialGradient(36 + v * 11.500, 43.500, 0, 36 + v * 11.500, 43.500, 5); rot.addColorStop(0, 'rgba(240,90,130,.5)'); rot.addColorStop(1, 'rgba(240,90,130,0)');
    fuell(c, Kreis(36 + v * 11.500, 43.500, 5, 4), rot);
    const braue = augen === 'traurig' ? `M${x - 3} ${30 - v}Q${x} 29.400 ${x + 3} ${30 + v}` : `M${x - 3} ${30.500 + (v < 0 ? .6 : -.2)}Q${x} ${augen === 'gross' || augen === 'froh' ? 27.400 : 28.600} ${x + 3} ${30.500 + (v < 0 ? -.2 : .6)}`;
    strich(c, Weg(braue), 'rgba(90,45,25,.65)', junge ? 1.900 : 1.200);
    if (augen === 'zu') { strich(c, Weg(`M${x - 3.200} ${y + .5}Q${x} ${y + 3} ${x + 3.200} ${y + .5}`), '#5A2A1C', 1.500); continue; }
    if (augen === 'froh') { strich(c, Weg(`M${x - 3.300} ${y + 1.200}Q${x} ${y - 3.600} ${x + 3.300} ${y + 1.200}`), '#5A2A1C', 1.700); continue; }
    const g = augen === 'gross' ? 1.180 : 1, blick = { links: -1, rechts: 1 }[augen] ?? 0;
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
  if (mund === 'o') { fuell(c, Kreis(36, y + 1.500, 1.900, 2.400), '#8C2338'); strich(c, Kreis(36, y + 1.500, 1.900, 2.400), lippe, 1); }
}
const gesichtsbild = (s, augen, mund, tief = 0, junge = false) => bild(s, `ges_${augen}_${mund}_${tief}${junge ? 'j' : ''}`, 44, 34, c => { c.translate(-14, -23); malGesicht(c, augen, mund, tief, junge); }, 6);
// Augenlider der Tiere, liegen nur beim Blinzeln und Freuen über den gemalten Augen
const lidbild = (s, k, froh) => bild(s, `lid_${k}_${froh ? 1 : 0}`, 62, 54, c => {
  const [x, y, f] = { katze: [40, 24, '#FFF7FA'], hase: [41, 25, '#F3CFE0'], hund: [40, 23, '#D79A62'] }[k];
  for (const d of [-5, 5]) { fuell(c, Kreis(x + d, y, 2.700, 3.100), f); strich(c, Weg(froh ? `M${x + d - 2.300} ${y + 1}Q${x + d} ${y - 2.600} ${x + d + 2.300} ${y + 1}` : `M${x + d - 2.300} ${y}Q${x + d} ${y + 2} ${x + d + 2.300} ${y}`), '#4A1230', 1.300); }
}, 4);

const TIER = {
  katze(c) { strich(c, Weg('M10 38Q-1 30 6 18'), '#96592A', 8); strich(c, Weg('M10 38Q-1 30 6 18'), '#FFF7FA', 5); keks(c, Kreis(24, 38, 16, 11), '#FFF7FA', 1.7); keks(c, Weg('M28 22L27 7L37 14H43L53 7L52 22Q53 35 40 35Q27 35 28 22Z'), '#FFF7FA', 1.7); fuell(c, Weg('M30 13L31 19L35 15ZM50 13L49 19L45 15Z'), '#F9B4CD'); keks(c, Weg('M16 29Q22 26 27 30Q22 36 16 33Z'), '#E9A15A', .4); gesicht(c, 40, 24); strich(c, Weg('M29 26L23 25M29 28L23 30M51 26L57 25M51 28L57 30'), '#96592A', 1); },
  hase(c) { keks(c, Kreis(9, 38, 5), '#fff', 1.4); keks(c, Kreis(23, 37, 15, 12), '#F3CFE0', 1.7); for (const [x, w] of [[35, -.15], [44, .2]]) { c.save(); c.translate(x, 18); c.rotate(w); keks(c, Kreis(0, -9, 4, 11), '#F3CFE0', 1.6); fuell(c, Kreis(0, -9, 1.8, 7), '#E8437F'); c.restore(); } keks(c, Kreis(40, 26, 12, 10.500), '#F3CFE0', 1.7); gesicht(c, 41, 25); fuell(c, Eck(39.500, 31, 4, 4, 1), '#fff'); },
  hund(c) { strich(c, Weg('M9 34Q3 26 7 20'), '#96592A', 8); strich(c, Weg('M9 34Q3 26 7 20'), '#D79A62', 5); keks(c, Kreis(24, 38, 16, 11), '#D79A62', 1.7); keks(c, Kreis(40, 24, 13, 12), '#D79A62', 1.7); keks(c, Kreis(41, 29, 7, 5), '#FFF1DE', .6); for (const x of [27, 53]) keks(c, Kreis(x, 24, 4.500, 10), '#8A5328', 1.5); gesicht(c, 40, 23); fuell(c, Kreis(41, 27, 2.6, 2), '#4A1230'); }
};
function gesicht(c, x, y) { for (const d of [-5, 5]) { fuell(c, Kreis(x + d, y, 1.9, 2.3), '#4A1230'); fuell(c, Kreis(x + d + .6, y - .8, .7), '#fff'); } fuell(c, Kreis(x, y + 4, 1.6, 1.2), '#E8437F'); strich(c, Weg(`M${x - 3} ${y + 6.500}Q${x} ${y + 9} ${x + 3} ${y + 6.500}`), '#7A1440', 1.2); }
const tierbild = (s, k) => bild(s, 'tier_' + k, 62, 54, c => { for (const x of [15, 22, 31, 37]) keks(c, Eck(x - 2.500, 42, 5, 8, 2), { katze: '#FFF7FA', hase: '#F3CFE0', hund: '#D79A62' }[k], 1.2); TIER[k](c); }, 4);
const warensymbol = (s, k) => WARE[k].art === 'tier' ? tierbild(s, k) : WARE[k].art === 'deko' ? dekobild(s, k) : symbol(s, k);

// ---------- Gartendeko, 110 × 130, Füße unten ----------
const DEKO = {
  blumen(c) { for (const [x, h, f] of [[34, 40, '#E8437F'], [55, 54, '#FFF7FA'], [76, 42, '#F2B035']]) { strich(c, Weg(`M55 96Q${x} 90 ${x} ${96 - h + 12}`), '#5E9468', 3); for (let k = 0; k < 6; k++) keks0(c, Kreis(x + Math.cos(k * 1.047) * 9, 96 - h + Math.sin(k * 1.047) * 9, 6), f); fuell(c, Kreis(x, 96 - h, 5), '#7A1440'); } keks(c, Weg('M28 92H82L75 124H35Z'), '#F9B4CD', 3); perlen(c, 34, 102, 76, 102, 6, 2.500); },
  laterne(c) { strich(c, Weg('M55 124V46'), '#96592A', 9); strich(c, Weg('M55 124V46'), '#DBA462', 5); keks(c, Weg('M40 20H70L76 50H34Z'), '#FFE9A8', 3); keks(c, Weg('M34 20L55 6L76 20Z'), '#E8437F', 2.500); fuell(c, Kreis(55, 36, 7, 9), '#F2B035'); keks(c, Eck(40, 116, 30, 9, 3), '#F9B4CD', 2); },
  bank(c) { for (const x of [18, 86]) keks(c, Eck(x, 92, 7, 32, 2), '#DBA462', 2); keks(c, Weg('M10 66Q55 34 100 66V86H10Z'), '#E8437F', 3); for (const x of [32, 55, 78]) mini(c, 'herz', x, 70, .4); keks(c, Eck(8, 86, 94, 13, 5), '#F9B4CD', 3); },
  vogel(c) { strich(c, Weg('M55 124V72'), '#96592A', 9); strich(c, Weg('M55 124V72'), '#DBA462', 5); keks(c, Eck(32, 38, 46, 40, 3), '#F9B4CD', 3); keks(c, Weg('M24 42L55 12L86 42Z'), '#3B47A6', 3); keks(c, Kreis(55, 56, 8), '#7A1440', 1.600); keks(c, Kreis(74, 84, 9, 7), '#F6CF45', 1.400); fuell(c, Weg('M82 82L89 84L82 87Z'), '#E98A35'); fuell(c, Kreis(77, 82, 1.400), '#4A2318'); },
  windrad(c) { keks(c, Weg('M42 124L49 44H61L68 124Z'), '#FFF7FA', 3); keks(c, Weg('M46 46Q55 30 64 46Z'), '#E8437F', 2.500); keks(c, Weg('M49 124V108Q55 100 61 108V124Z'), '#DBA462', 1.600); },
  brunnen(c) { keks(c, Kreis(55, 108, 44, 15), '#F9B4CD', 3); keks(c, Kreis(55, 104, 36, 10), '#C9743A', 2); keks(c, Eck(49, 66, 12, 38, 3), '#FFF7FA', 2); keks(c, Kreis(55, 66, 22, 7), '#F9B4CD', 2.500); fuell(c, Kreis(55, 64, 16, 4), '#C9743A'); spritz(c, Weg('M55 60Q52 34 36 58M55 60Q58 34 74 58'), 3.500, '#E09A5A'); },
  bogen(c) { const q = Weg('M18 124V58Q18 16 55 16Q92 16 92 58V124'); strich(c, q, '#96592A', 14); strich(c, q, '#FFF7FA', 10); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 + i / 12), x = 55 + Math.cos(a) * 37, y = 56 + Math.sin(a) * 40; keks0(c, Kreis(x, y, 6), i % 2 ? '#E8437F' : '#F9B4CD'); } for (const x of [18, 92]) for (const y of [76, 96, 114]) blatt(c, x - 5, y, -.6, 14); mini(c, 'herz', 55, 16, .9); },
  statue(c) { keks(c, Eck(24, 102, 62, 22, 4), '#DBA462', 3); keks(c, Weg('M32 62L38 102H72L78 62Z'), '#F2B035', 3); strich(c, Weg('M45 68L48 98M55 68V98M65 68L62 98'), '#C9861B', 2.500); keks(c, Weg('M24 64Q18 44 38 42Q42 20 58 22Q74 24 74 42Q92 46 86 64Q55 76 24 64Z'), '#FFD777', 3); keks(c, Kreis(55, 20, 7), '#D7263D', 2); }
};
const dekobild = (s, k) => bild(s, 'deko_' + k, 110, 130, c => DEKO[k](c), 3);
const rotorbild = s => bild(s, 'rotor', 90, 90, c => { c.translate(45, 45); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); keks(c, Weg('M-3 -4L-8 -38H8L3 -4Z'), i % 2 ? '#F9B4CD' : '#E8437F', 1.800); } keks(c, Kreis(0, 0, 5), '#F2B035', 1.500); }, 3);
const tafelbild = s => bild(s, 'tafel', 110, 130, c => { for (const x of [22, 88]) { strich(c, Weg(`M${x} 126V40`), '#96592A', 9); strich(c, Weg(`M${x} 126V40`), '#DBA462', 5); } keks(c, Eck(10, 30, 90, 66, 4), '#C98545', 4); for (const [x, y, w, f] of [[18, 40, -.05, '#FFF7FA'], [48, 38, .06, '#FCE4EC'], [72, 44, -.04, '#FFF7FA']]) { c.save(); c.translate(x, y); c.rotate(w); fuell(c, Eck(0, 0, 23, 34, 2), 'rgba(80,30,20,.3)'); fuell(c, Eck(-1, -1.500, 23, 34, 2), f); strich(c, Weg('M3 20H18M3 25H15'), '#C9A0B0', 1.600); mini(c, 'herz', 10, 9, .32); fuell(c, Kreis(10, 0, 2.200), '#D7263D'); c.restore(); } keks(c, Weg('M4 30L55 8L106 30Z'), '#E8437F', 3); }, 3);
const helferbild = s => bild(s, 'tier_helfer', 62, 72, c => { c.translate(1, 4); c.scale(1.500, 1.700); c.translate(0, -2); MAL.helfer(c); }, 4);

// ---------- Beete ----------
const beetbild = (s, art) => bild(s, 'beet_' + art, 140, 66, c => {
  const p = Eck(9, 9, 122, 46, 20);
  if (art === 'plan') { c.setLineDash([7, 7]); strich(c, p, 'rgba(59,71,166,.45)', 2.4); return; }
  keks(c, p, '#7B4323', 5); strich(c, Weg('M22 23Q70 17 118 23M18 33Q70 28 122 33M22 44Q70 39 118 44'), 'rgba(60,25,10,.4)', 3);
  const z = wuerfel(5); for (let i = 0; i < 26; i++) { c.fillStyle = ['#A8683C', '#5B2E15', '#F9B4CD'][i % 3]; c.fillRect(18 + z() * 104, 16 + z() * 32, 3, 2); }
});
const pflanzenbild = (s, art, st) => bild(s, `pfl_${art}_${st}`, 130, 76, c => {
  for (const x of [28, 65, 102]) {
    if (st === 1) { strich(c, Weg(`M${x} 68V58`), '#5E9468', 3); blatt(c, x, 59, -2.500, 11); blatt(c, x, 59, -.6, 11); continue; }
    if (art === 'zitrone' || art === 'kirsche' || art === 'kakao') { strich(c, Weg(`M${x} 70V48`), '#96592A', 5); keks(c, Weg(`M${x - 15} 48Q${x - 20} 34 ${x - 9} 31Q${x} 20 ${x + 9} 31Q${x + 20} 34 ${x + 15} 48Q${x} 56 ${x - 15} 48Z`), '#79AE83', 1.5); }
    else { for (const w of [-2.900, -2.300, -1.570, -.8, -.2]) blatt(c, x, 66, w, st === 3 ? 21 : 16, '#6FA67A'); }
    if (st === 3) for (const [dx, dy] of art === 'kuerbis' ? [[0, 56]] : [[-9, 50], [9, 52], [0, 38]]) mini(c, art, x + dx, dy, art === 'kuerbis' ? .8 : .48);
  }
}, 3);

// ---------- Haus: die Skizze vom Bogen, zwei Spitztürme, Fenster, Tür in der Mitte ----------
const hausbild = (s, stufe, jz) => bild(s, `haus_${stufe}_${jz}`, 320, 270, c => {
  c.translate(160, 256);
  const turm = x => [Eck(x - 40, -150, 80, 150, 3), Weg(`M${x - 52} -150L${x} -226L${x + 52} -150Z`)], bau = [turm(-86), turm(86)];
  c.save(); c.setLineDash([6, 6]);
  if (stufe < 2) bau[0].forEach(p => strich(c, p, 'rgba(59,71,166,.4)', 2)); if (stufe < 3) bau[1].forEach(p => strich(c, p, 'rgba(59,71,166,.4)', 2));
  if (stufe < 1) strich(c, Eck(-46, -92, 92, 92, 3), 'rgba(59,71,166,.4)', 2);
  c.restore();
  if (stufe < 1) return;
  const schraffur = (x, y, w, h) => { c.save(); c.clip(Eck(x, y, w, h, 3)); for (let i = -h; i < w; i += 13) strich(c, Weg(`M${x + i} ${y + h}L${x + i + h * .8} ${y}`), 'rgba(255,255,255,.2)', 4); c.restore(); };
  const winter = jz === 3, dach = winter ? '#FFFFFF' : ['#FBC3D7', '#FFF7FA', '#E9A15A'][jz];
  keks(c, Eck(-50, -94, 100, 94, 3), '#E8437F', 4, [-50, -94, 100, 94]); schraffur(-50, -94, 100, 94);
  spritz(c, Weg('M-50 -92Q-42 -78 -34 -90Q-26 -74 -17 -90Q-8 -76 0 -90Q8 -74 17 -90Q26 -78 34 -90Q42 -76 50 -92'), 6, winter ? '#fff' : '#FFF7FA');
  [2, 3].forEach((n, i) => {
    if (stufe < n) return;
    const x = i ? 86 : -86, [wand, spitze] = bau[i];
    keks(c, wand, '#E8437F', 4, [x - 40, -150, 80, 150]); schraffur(x - 40, -150, 80, 150);
    keks(c, spitze, dach, 4, [x - 52, -226, 104, 76]);
    c.save(); c.clip(spitze); for (let r = 0; r < 4; r++) spritz(c, Weg(Array.from({ length: 9 }, (_, k) => `M${x - 54 + k * 13} ${-206 + r * 18}q6.500 9 13 0`).join('')), 2, winter ? '#DDE3F5' : '#E8437F'); c.restore();
    perlen(c, x - 50, -149, x + 50, -149, 10, 3.6);
    keks(c, Eck(x - 15, -122, 30, 30, 2), '#FFE9A8', 2.4); spritz(c, Weg(`M${x} -120V-94M${x - 13} -107H${x + 13}`), 2.6);
    keks0(c, Kreis(x, -230, 5), '#D7263D');
    perlen(c, x - 32, -6, x + 32, -6, 7, 3);
  });
  keks(c, Weg('M-19 0V-46Q-19 -64 0 -64Q19 -64 19 -46V0Z'), '#FFF7FA', 3); spritz(c, Weg('M0 -60V-2'), 1.6, '#F9B4CD'); mini(c, 'herz', 0, -42, .45); fuell(c, Kreis(12, -26, 2.6), '#F2B035');
  // Jahreszeit am Haus
  const z = wuerfel(17 + jz), fuesse = [[-36, -4], [36, -4], ...(stufe > 1 ? [[-112, -4], [-62, -4]] : []), ...(stufe > 2 ? [[112, -4], [62, -4]] : [])];
  if (jz === 0) for (const [x, y] of [...fuesse, [-44, -92], [0, -96], [44, -92]]) { for (let k = 0; k < 5; k++) keks0(c, Kreis(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 5, 3.6), z() < .5 ? '#fff' : '#FBC3D7'); fuell(c, Kreis(x, y, 2.6), '#F2B035'); }
  if (jz === 1) for (const [x, y] of [...fuesse, [-38, -96], [-13, -97], [13, -97], [38, -96]]) mini(c, 'erdbeere', x, y, .5);
  if (jz === 2) { for (const [x, y] of fuesse) mini(c, 'kuerbis', x, y - 4, .62); for (let k = 0; k < 9; k++) blatt(c, -46 + k * 11, -96 + z() * 5, z() * 6, 12, ['#E98A35', '#D7263D', '#F2B035'][k % 3]); }
  if (winter) { for (const [x] of fuesse) { const p = Weg(`M${x} 0V-24Q${x} -34 ${x + 8} -30`); strich(c, p, '#96592A', 7.500); strich(c, p, '#fff', 5); c.save(); c.setLineDash([4, 6]); strich(c, p, '#D7263D', 5); c.restore(); } for (let k = 0; k < 10; k++) keks0(c, Kreis(-45 + k * 10, -96, 5 + z() * 4), '#fff'); keks(c, Kreis(0, -74, 0.1), '#fff', .1); }
  if (stufe > 3) { for (let k = 0; k < 170; k++) { const x = -122 + z() * 244, y = -4 - z() * (Math.abs(x) > 48 ? 195 : 88); if (Math.abs(x) > 50 && Math.abs(Math.abs(x) - 86) > 36 - Math.max(0, -y - 150) * .5) continue; c.save(); c.translate(x, y); c.rotate(z() * 3); fuell(c, Eck(-1.500, -1.500, 3, 3, .6), ['#fff', '#F2B035', '#FFD9E6', '#8F98D8'][k % 4]); c.restore(); } spritz(c, Weg('M-40 -66q6 -9 10 0t10 0M20 -66q6 -9 10 0t10 0'), 2.600, '#F2B035'); }
});

// ---------- Kleine Bauten im Garten ----------
const markise = (c, x, y, w, n, a, b) => { const t = w / n; for (let i = 0; i < n; i++) keks(c, Weg(`M${x + i * t} ${y}h${t}v22q${-t / 2} 13 ${-t} 0Z`), i % 2 ? b : a, 1.4); };
const budenbild = (s, art) => bild(s, 'bude_' + art, 200, 170, c => {
  if (art === 'laden') {
    keks(c, Eck(24, 50, 152, 108, 4), '#F9CFDD', 4, [24, 50, 152, 108]); keks(c, Eck(36, 82, 72, 48, 3), '#FFE9A8', 2.4);
    mini(c, 'wolle', 54, 114, .7); mini(c, 'ente', 88, 114, .7); keks(c, Weg('M122 158V96Q122 84 142 84Q162 84 162 96V158Z'), '#FFF7FA', 2.4); fuell(c, Kreis(155, 124, 2.600), '#F2B035');
    markise(c, 18, 46, 164, 7, '#E8437F', '#FFF7FA'); keks(c, Eck(48, 14, 104, 28, 6), '#FFF7FA', 2.400); schild(c, 'Laden', 100, 29);
  } else {
    strich(c, Weg('M30 60V156M170 60V156'), '#96592A', 9); strich(c, Weg('M30 60V156M170 60V156'), '#DBA462', 5);
    keks(c, Eck(22, 108, 156, 48, 4), '#F9B4CD', 4, [22, 108, 156, 48]); perlen(c, 32, 120, 168, 120, 12, 2.800);
    for (const [k, x] of [['erdbeere', 54], ['kuerbis', 100], ['zitrone', 146]]) { c.save(); c.translate(x - 22, 72); c.scale(.7, .7); WAREBILD[k](c); c.restore(); }
    markise(c, 16, 44, 168, 7, '#3B47A6', '#FFF7FA'); keks(c, Eck(48, 12, 104, 28, 6), '#FFF7FA', 2.400); schild(c, 'Markt', 100, 27);
  }
});
function schild(c, t, x, y, gr = 20) { c.font = `800 ${gr}px ${STIL.schrift}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fest(STIL.dunkel); c.fillText(t, x, y); }
const wegweiserbild = (s, wort = 'Reisen') => bild(s, 'wegweiser_' + wort, 130, 130, c => { strich(c, Weg('M60 124V14'), '#96592A', 11); strich(c, Weg('M60 124V14'), '#DBA462', 7); keks(c, Weg('M18 20H98L116 34L98 48H18Z'), '#F9B4CD', 2.600); schild(c, wort, 62, 35, 19); keks(c, Weg('M104 58H36L20 70L36 82H104Z'), '#FFF7FA', 2.600); mini(c, 'herz', 66, 70, .4); });

const versteckbild = (s, art) => bild(s, 'versteck_' + art, 100, 84, c => {
  if (art === 'busch') { for (const [x, y, r] of [[28, 54, 20], [72, 54, 20], [50, 40, 26], [50, 58, 20]]) keks(c, Kreis(x, y, r), '#EE79A3', 2.500, [x - r, y - r, 2 * r, 2 * r]); for (const [x, y] of [[36, 38], [62, 44], [50, 58], [26, 56], [74, 58]]) keks0(c, Kreis(x, y, 3), '#FFF7FA'); }
  if (art === 'sahne') { keks(c, Weg('M10 76Q4 60 22 56Q18 40 38 38Q36 20 54 10Q56 22 62 34Q80 36 78 54Q96 60 90 76Q50 84 10 76Z'), '#FFFFFF', 2.500, [10, 20, 80, 56]); spritz(c, Weg('M24 60Q50 70 78 58M40 42Q52 48 62 40'), 3, '#F3D6E4'); }
  if (art === 'burg') { keks(c, Weg('M12 78L20 40H34V50H44V26H58V50H68V40H82L90 78Z'), '#E9B26A', 2.500, [12, 26, 78, 52]); spritz(c, Weg('M18 66Q50 74 84 66'), 2.500, '#FBDDB0'); keks(c, Weg('M42 78V66Q51 56 60 66V78Z'), '#96592A', 1.200); strich(c, Weg('M51 26V8'), '#96592A', 2.500); keks(c, Weg('M51 8L68 14L51 20Z'), '#E8437F', 1.200); }
  if (art === 'wolke') { keks(c, Weg('M10 74Q-2 60 14 52Q14 30 36 34Q50 12 68 28Q92 30 86 52Q102 62 90 74Q50 82 10 74Z'), '#FFFFFF', 2.500, [10, 24, 80, 50]); spritz(c, Weg('M28 54Q40 44 50 56M58 46Q70 38 78 52'), 3.500, '#F3CDEB'); }
  if (art === 'schilf') { for (const [x, h, w] of [[24, 44, -6], [38, 60, -2], [52, 66, 2], [66, 54, 5], [78, 40, 8]]) { strich(c, Weg(`M${x} 78Q${x} ${78 - h / 2} ${x + w} ${78 - h}`), '#6FA67A', 4); keks(c, Eck(x + w - 4, 74 - h, 8, 20, 4), '#6B3A1E', 1.300); } for (const x of [30, 46, 60, 72]) blatt(c, x, 78, -1.570 + (x - 50) / 60, 32); }
}, 3);

// ---------- Hintergründe ----------
const LAND = {
  garten: [['#FFF3F6', '#F6AFC9', '#F9C6D9', '#FCE0E9'], ['#FFECEF', '#F08FB4', '#F5ABC6', '#FBD3E0'], ['#FDEDDF', '#DF9270', '#EDB08F', '#F8DCCB'], ['#EDF0FB', '#D9C9E8', '#EADDF1', '#FBF7FC']],
  wald: ['#FCEAF1', '#F2AEC8', '#F7C9DA', '#FFF4F8'], berge: ['#E9ECFA', '#F4E1EC', '#FBEFF5', '#EFF1FB'], see: ['#FDE9DC', '#F2B7A2', '#F7CDBB', '#FBE3D6'], strand: ['#FFF0D9', '#F9D2A8', '#FBE0C0', '#FCE7C6'], wolken: ['#EADDF8', '#D9C2F0', '#F3D3EC', '#FBF3FE']
};
function huegel(c, W, y, h, farbe, seed, stufe) {
  const z = wuerfel(seed); let d = `M-10 ${y}`;
  for (let x = -10; x < W + stufe; x += stufe) { const b = h * (.6 + z() * .6); d += `q${stufe / 2} ${-b} ${stufe} 0`; }
  const p = Weg(d + `V660H-10Z`); keks(c, p, farbe, 3); return p;
}
function baum(c, x, y, g, farbe) {
  c.save(); c.translate(x, y); c.scale(g, g);
  strich(c, Weg('M0 0V-44'), '#96592A', 13); strich(c, Weg('M0 0V-44'), '#DBA462', 8.500);
  keks(c, Weg('M-34 -44Q-50 -66 -30 -80Q-28 -108 0 -108Q28 -108 30 -80Q50 -66 34 -44Q0 -30 -34 -44Z'), farbe, 3, [-40, -106, 80, 66]);
  spritz(c, Weg('M-24 -84Q-12 -70 0 -84T24 -84M-34 -60Q-17 -46 0 -60T34 -60'), 4.500); c.restore();
}
function streusel(c, W, y0, y1, n, farben, seed) { const z = wuerfel(seed); for (let i = 0; i < n; i++) { c.save(); c.translate(z() * W, y0 + z() * (y1 - y0)); c.rotate(z() * 6); fuell(c, Eck(-4, -1.200, 8, 2.400, 1.200), farben[i % farben.length]); c.restore(); } }
function pfad(c, d, b = 34) { const p = Weg(d); strich(c, p, 'rgba(150,89,42,.35)', b + 5); strich(c, p, setzt('#EFC893', false), b); c.save(); c.setLineDash([2, 17]); strich(c, p, 'rgba(150,89,42,.4)', b * .5); c.restore(); }

const landbild = (s, ort, W, jz = 0) => bild(s, `land_${ort}_${jz}`, W, H, c => {
  const [himmel, fern, nah, boden] = ort === 'garten' ? LAND.garten[jz] : LAND[ort], z = wuerfel(31);
  c.fillStyle = himmel; c.fillRect(0, 0, W, H);
  if (ort === 'berge') for (let i = 0; i < 7; i++) { const x = 90 + i * 240, h = 120 + z() * 60; keks(c, Weg(`M${x - 150} 240Q${x - 70} ${230 - h * .5} ${x - 26} ${220 - h}Q${x - 6} ${196 - h} ${x + 16} ${204 - h}Q${x + 2} ${214 - h} ${x + 22} ${230 - h}Q${x + 76} ${230 - h * .5} ${x + 150} 240Z`), i % 2 ? '#FFFFFF' : '#FDF1F6', 3.500, [x - 100, 100, 200, 130]); spritz(c, Weg(`M${x - 70} ${214 - h * .3}Q${x} ${236 - h * .3} ${x + 66} ${210 - h * .3}M${x - 36} ${214 - h * .7}Q${x} ${230 - h * .7} ${x + 34} ${210 - h * .7}`), 5, '#F6D9E6'); }
  huegel(c, W, 205, 70, fern, 7, 260); huegel(c, W, 225, 46, nah, 23, 190);
  if (ort === 'garten') { const f = [['#F8A9C6', '#FBC3D7'], ['#8DBF95', '#A5CFA9'], ['#E98A35', '#D7603D'], ['#FFFFFF', '#F1F3FC']][jz]; for (const [x, g, i] of [[40, .9, 0], [292, .8, 1], [520, .74, 0], [1010, .8, 1], [1130, .95, 0], [1440, 1, 1], [1560, .85, 0]]) baum(c, x, 246, g, f[i]); }
  if (ort === 'wald') for (let i = 0; i < Math.ceil(W / 88); i++) baum(c, 30 + i * 88 + z() * 24, 236 + z() * 16, .9 + z() * .5, ['#F7A6C2', '#FFF7FA', '#EE79A3'][i % 3]);
  const kante = Weg(`M-10 250${Array.from({ length: Math.ceil(W / 40) + 1 }, () => 'q20 -9 40 0').join('')}V660H-10Z`); keks(c, kante, boden, 3);
  if (ort === 'strand') {
    const f = Weg(`M-10 212${Array.from({ length: Math.ceil(W / 60) + 1 }, () => 'q30 -7 60 0').join('')}V286${`H${W + 10}`}V286${Array.from({ length: Math.ceil(W / 60) + 1 }, () => 'q-30 9 -60 0').join('')}Z`);
    keks(c, f, '#D98B3F', 5); for (let i = 0; i < W / 40; i++) { const x = z() * W, y = 224 + z() * 50; strich(c, Weg(`M${x} ${y}q12 -6 24 0t24 0`), z() < .5 ? '#F3B566' : '#FBD79A', 3.500); }
    for (let i = 0; i < 7; i++) { const x = 120 + i * 230 + z() * 60, y = 300; const st = Weg(`M${x} ${y}Q${x + 6} ${y - 70} ${x + 26} ${y - 118}`); strich(c, st, '#96592A', 13); strich(c, st, '#DBA462', 9); for (const w of [-2.900, -2.300, -1.500, -.7, -.15, .4]) { c.save(); c.translate(x + 26, y - 118); c.rotate(w); keks(c, Weg('M0 0Q26 -16 54 6Q26 6 0 0Z'), i % 2 ? '#F7A6C2' : '#8DBF95', 2); c.restore(); } mini(c, 'kokos', x + 20, y - 106, .5); mini(c, 'kokos', x + 34, y - 104, .5); }
  }
  if (ort === 'wolken') {
    ['#F28BB0', '#F2B035', '#8DBF95', '#6F7BD0'].forEach((f, i) => { const q = Weg(`M${W * .5 - 330 + i * 16} 260A${330 - i * 16} ${230 - i * 16} 0 0 1 ${W * .5 + 330 - i * 16} 260`); strich(c, q, f, 15); });
    for (let i = 0; i < 12; i++) { const x = 40 + i * 135 + z() * 50, y = 214 + z() * 40, g = .9 + z() * .6; c.save(); c.translate(x, y); c.scale(g, g); keks(c, Weg('M-50 14Q-64 2 -46 -8Q-44 -26 -22 -22Q-8 -42 14 -28Q36 -34 42 -14Q64 -12 54 10Q40 18 -50 14Z'), ['#FFFFFF', '#FBE3F4', '#EBDDFB'][i % 3], 2.500); spritz(c, Weg('M-26 -4Q-12 -14 0 -2M10 -8Q24 -16 34 -2'), 4, '#F6D3EC'); c.restore(); }
    for (let i = 0; i < 26; i++) mini(c, 'stern', z() * W, 20 + z() * 150, .3 + z() * .4);
  }
  if (ort === 'see') {
    const f = Weg(`M-10 232${Array.from({ length: Math.ceil(W / 80) + 1 }, () => 'q40 -8 80 0').join('')}V292${`H${W + 10}`}V292${Array.from({ length: Math.ceil(W / 80) + 1 }, () => 'q-40 9 -80 0').join('')}Z`);
    keks(c, f, '#7B4323', 5); for (let i = 0; i < W / 45; i++) { const x = z() * W, y = 244 + z() * 40; strich(c, Weg(`M${x} ${y}q14 -6 28 0t28 0`), z() < .5 ? '#A8683C' : '#8F5530', 3.500); }
    for (let i = 0; i < W / 130; i++) { const x = 60 + i * 130 + z() * 40, y = 226, h = 56 + z() * 40, q = ['#E8437F', '#FFF7FA', '#F2B035'][i % 3]; strich(c, Weg(`M${x} ${y}V${y - h}`), '#fff', 6); keks(c, Kreis(x, y - h, 21), q, 2.500); let d = `M${x} ${y - h}`; for (let a = 0; a < 15; a += .5) d += `L${x + Math.cos(a) * a * 1.150} ${y - h + Math.sin(a) * a * 1.150}`; spritz(c, Weg(d), 3, i % 3 === 1 ? '#E8437F' : '#FFF7FA'); }
  }
  streusel(c, W, ort === 'see' ? 310 : 268, 590, W / 11, ort === 'garten' ? [['#fff', '#F6AFC9', '#A5CFA9'], ['#fff', '#E8437F', '#F2B035'], ['#E98A35', '#D7263D', '#F2B035'], ['#fff', '#D9C9E8', '#C9D4F2']][jz] : ['#fff', '#F6AFC9', '#E9C3A0'], 71);
  if (ort === 'garten') { pfad(c, 'M150 290H1290', 26); pfad(c, 'M160 262V290', 40); pfad(c, 'M405 262V290', 40); pfad(c, 'M760 256V290', 40); }
  else pfad(c, `M-20 450Q${W * .25} 400 ${W * .5} 455T${W + 20} 440`);
}, 1.5);
const wolkenbild = s => bild(s, 'wolke', 120, 54, c => { keks(c, Weg('M14 46Q0 40 12 30Q14 16 32 20Q44 2 62 14Q82 6 88 24Q112 24 106 42Q100 48 60 48Z'), '#FFFFFF', 1.500); spritz(c, Weg('M30 32Q42 24 52 34M62 26Q74 20 82 32'), 2.500, '#F9D9E5'); });
const flockenbild = (s, jz) => bild(s, 'flocke_' + jz, 16, 16, c => { if (jz === 0) keks0(c, Weg('M3 8Q8 1 13 8Q8 13 3 8Z'), '#F6AFC9'); if (jz === 1) fuell(c, Weg('M8 1Q9 7 15 8Q9 9 8 15Q7 9 1 8Q7 7 8 1Z'), '#fff'); if (jz === 2) blatt(c, 2, 8, 0, 12, '#E98A35'); if (jz === 3) keks0(c, Kreis(8, 8, 3.500), '#fff'); });

// ---------- Räume ----------
const kuechenbild = s => bild(s, 'kueche', B, H, c => { c.translate(0, R);
  c.fillStyle = '#FBD8E4'; c.fillRect(0, -R, B, H);
  for (let y = -1; y < 6; y++) for (let x = 0; x < 17; x++) { const p = Eck(x * 60 - (y % 2) * 30 + 2, y * 60 + 2, 56, 56, 6); fuell(c, p, (x + y) % 2 ? '#F9CBDB' : '#FCE1EA'); }
  keks(c, Eck(70, 98, 170, 130, 6), '#DDEBFA', 5); huegelklein(c); spritz(c, Weg('M155 100V226M72 163H238'), 5); keks(c, Weg('M60 92H250V118Q226 138 202 118Q179 138 155 118Q131 138 108 118Q84 138 60 118Z'), '#E8437F', 2.500); perlen(c, 70, 100, 240, 100, 12, 2.600);
  keks(c, Eck(290, 150, 240, 12, 3), '#DBA462', 2); for (const [x, f, h] of [[318, '#E8437F', 46], [364, '#FFF7FA', 38], [410, '#3B47A6', 50], [456, '#F2B035', 36], [502, '#F9B4CD', 44]]) { keks(c, Eck(x - 15, 147 - h, 30, h, 5), f, 1.800); keks(c, Eck(x - 12, 141 - h, 24, 8, 3), '#DBA462', 1); fuell(c, Eck(x - 9, 160 - h * .75 - 13, 18, 12, 2), 'rgba(255,255,255,.7)'); }
  keks(c, Eck(-10, 372, 980, 280, 2), '#DBA462', 4); strich(c, Weg('M0 420H960M0 470H960M180 374V420M520 374V420M860 374V420M330 420V470M700 420V470'), 'rgba(150,89,42,.4)', 2.500);
  keks(c, Eck(-10, 356, 980, 20, 2), '#FFF7FA', 3);
  // Teller unter der Schüssel
  keks(c, Kreis(300, 364, 118, 17), '#F9B4CD', 3); strich(c, Kreis(300, 362, 92, 11), '#FFF7FA', 2);
});
function huegelklein(c) { c.save(); c.clip(Eck(70, 98, 170, 130, 6)); keks(c, Weg('M60 200Q100 160 150 196Q200 160 250 200V240H60Z'), '#F6AFC9', 1.500); c.restore(); }
// Ofen: fünf Gestalten, je zwei Stufen eine neue. 330 × 360, Unterkante bei 356, Garraum 218 × 156 um (165, 235).
const OFENART = [['#FFF7FA', '#E8437F'], ['#F9B4CD', '#7A1440'], ['#8F98D8', '#FFF7FA'], ['#D7263D', '#F2B035'], ['#F2B035', '#FFF7FA'], ['#3B2A6B', '#F9DC5C']];
const ofenbild = (s, n) => bild(s, 'ofen_' + n, 330, 360, c => {
  const [f, k] = OFENART[n];
  if (n > 0) { keks(c, Eck(222, 18, 34, 90, 3), f, 4); keks(c, Eck(214, 12, 50, 14, 4), k, 3); }
  if (n > 2) keks(c, Weg('M30 108Q165 30 300 108Z'), f, 5); if (n > 3) { keks(c, Weg('M130 62L138 26L152 46L165 18L178 46L192 26L200 62Z'), '#F9DC5C', 3); for (const x of [138, 165, 192]) keks0(c, Kreis(x, x === 165 ? 18 : 26, 5), '#D7263D'); }
  keks(c, Eck(30, 104, 270, 250, n > 2 ? 22 : 10), f, 5, [30, 104, 270, 250]);
  if (n === 1) perlen(c, 42, 344, 288, 344, 16, 4); if (n === 2) for (const x of [50, 280]) for (const y of [180, 220, 260, 300]) mini(c, 'herz', x, y, .5); if (n > 2) spritz(c, Weg('M42 176Q50 190 42 204T42 232T42 260T42 288T42 316M288 176Q280 190 288 204T288 232T288 260T288 288T288 316'), 5, k); if (n > 4) for (const [x, y] of [[60, 130], [272, 128], [76, 86], [250, 90]]) mini(c, 'stern', x, y, .6);
  for (const x of [80, 130, 180, 230]) { keks(c, Kreis(x + 10, 132, 11), k, 1.800); spritz(c, Weg(`M${x + 10} 132V124`), 2.400, f); }
  keks(c, Eck(56, 158, 218, 156, 8), '#4A0C24', 4); const g = c.createRadialGradient(165, 300, 10, 165, 250, 130); g.addColorStop(0, '#A8401C'); g.addColorStop(1, '#5A1A1C'); fuell(c, Eck(62, 164, 206, 144, 5), g);
  strich(c, Weg('M66 296H264M66 252H264M66 208H264'), 'rgba(217,130,63,.75)', 3);
}, 3);
const klappenbild = (s, n) => bild(s, 'klappe_' + n, 236, 176, c => { const [f, k] = OFENART[n]; const p = new Path2D(); p.roundRect(8, 8, 220, 160, 9); p.roundRect(28, 34, 180, 112, 7); c.save(); c.shadowColor = 'rgba(80,20,40,.4)'; c.shadowBlur = 5; c.fillStyle = f; c.fill(p, 'evenodd'); c.restore(); strich(c, Eck(8, 8, 220, 160, 9), '#96592A', 3); strich(c, Eck(28, 34, 180, 112, 7), '#96592A', 3); fuell(c, Eck(29, 35, 178, 110, 6), 'rgba(255,190,120,.16)'); strich(c, Weg('M44 128L92 44M62 134L104 60'), 'rgba(255,255,255,.28)', 8); keks(c, Eck(58, 13, 120, 11, 5), k, 2); }, 3);
const weich = (s, key, farbe, gr = 128) => bild(s, 'weich_' + key, gr, gr, c => { const g = c.createRadialGradient(gr / 2, gr / 2, 0, gr / 2, gr / 2, gr / 2); g.addColorStop(0, farbe + '1)'); g.addColorStop(.45, farbe + '.55)'); g.addColorStop(1, farbe + '0)'); c.fillStyle = g; c.fillRect(0, 0, gr, gr); }, 1);
const strudelbild = s => bild(s, 'strudel', 200, 200, c => { fuell(c, Kreis(100, 100, 98), '#fff'); c.save(); c.clip(Kreis(100, 100, 98)); for (const [b, f, o] of [[16, '#dcdcdc', 0], [7, '#ffffff', .5], [6, '#c9c9c9', 3.140]]) { let d = ''; for (let a = 0; a < 17; a += .2) d += `${d ? 'L' : 'M'}${100 + Math.cos(a + o) * a * 6} ${100 + Math.sin(a + o) * a * 6}`; strich(c, Weg(d), f, b); } c.restore(); });
const strahlenbild = s => bild(s, 'strahlen', 400, 400, c => { c.translate(200, 200); for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); const g = c.createLinearGradient(0, 0, 0, -195); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(1, 'rgba(255,240,190,0)'); fuell(c, Weg('M0 0L-24 -198H24Z'), g); } }, 1.500);
const formbild = s => bild(s, 'backform', 170, 50, c => { keks(c, Weg('M8 8L18 40Q85 48 152 40L162 8Z'), '#B9C1DE', 3); spritz(c, Weg('M20 18Q85 26 150 18'), 2.500, '#E3E8F8'); }, 3);
const schuesselbild = s => bild(s, 'schuessel', 240, 130, c => { keks(c, Weg('M12 32Q20 116 80 122H160Q220 116 228 32Z'), '#FFF7FA', 4, [12, 32, 216, 90]); for (const x of [54, 98, 142, 186]) mini(c, 'herz', x, 82, .5); keks(c, Kreis(120, 32, 108, 24), '#F3D3DF', 3); });
const teigbild = s => bild(s, 'teig', 200, 44, c => { fuell(c, Kreis(100, 22, 96, 19), '#fff'); strich(c, Weg('M40 22Q70 10 100 20T160 20M60 30Q100 38 140 28'), '#e4e4e4', 4); });
const loeffelbild = s => bild(s, 'loeffel', 30, 150, c => keks(c, Weg('M11 6Q15 0 19 6L18 104Q26 112 25 126Q23 144 15 144Q7 144 5 126Q4 112 12 104Z'), '#C98545', 2));

const ladenbild = s => bild(s, 'ladenraum', B, H, c => { c.translate(0, R);
  c.fillStyle = '#FCE1EA'; c.fillRect(0, -R, B, H); for (let x = 0; x < B; x += 64) { c.fillStyle = '#F9CBDB'; c.fillRect(x, -R, 32, 450); }
  for (const [y, reihe] of [[150, ['wolle', 'schaum', 'ente', 'schleife', 'ball', 'buerste', 'wolle', 'boot', 'ente', 'stiefel']], [248, ['stiefel', 'ball', 'buerste', 'schaum', 'schleife', 'ente', 'schaum', 'wolle', 'schleife', 'ball']]]) {
    keks(c, Eck(30, y, 900, 14, 3), '#DBA462', 3); reihe.forEach((k, i) => { if (i < 4 || i > 5) mini(c, k, i < 4 ? 64 + i * 84 : 646 + (i - 6) * 84, y - 32, 1.450); });
  }
  keks(c, Eck(362, 36, 236, 320, 8), '#F6AFC9', 4); spritz(c, Weg('M372 60Q392 80 412 60T452 60T492 60T532 60T588 60'), 5);
  keks(c, Eck(-10, 340, 980, 310, 3), '#E8437F', 5, [0, 340, 960, 250]); keks(c, Eck(-10, 326, 980, 24, 3), '#FFF7FA', 4); perlen(c, 10, 372, 950, 372, 47, 4);
  // Kasse
  keks(c, Eck(672, 268, 96, 60, 6), '#3B47A6', 3); keks(c, Eck(684, 240, 72, 26, 4), '#FFE9A8', 2.400); schild(c, 'Taler', 720, 254, 17); for (let i = 0; i < 8; i++) keks0(c, Kreis(692 + (i % 4) * 19, 288 + Math.floor(i / 4) * 17, 5), '#FFF7FA');
});
const marktbild = (s, jz) => bild(s, 'marktplatz_' + jz, B, H, c => { c.translate(0, R);
  const [himmel, fern, nah, boden] = LAND.garten[jz]; c.fillStyle = himmel; c.fillRect(0, -R, B, H);
  huegel(c, 960, 190, 60, fern, 9, 240);
  for (const [x, f, d, h] of [[40, '#F9B4CD', '#E8437F', 120], [190, '#FFF7FA', '#3B47A6', 150], [660, '#FBD3A6', '#D7263D', 140], [820, '#F9B4CD', '#FFF7FA', 118]]) { keks(c, Eck(x, 270 - h, 104, h, 3), f, 4, [x, 270 - h, 104, h]); keks(c, Weg(`M${x - 12} ${270 - h}L${x + 52} ${210 - h}L${x + 116} ${270 - h}Z`), d, 4); for (const dx of [18, 62]) { keks(c, Eck(x + dx, 288 - h, 24, 26, 2), '#FFE9A8', 2); spritz(c, Weg(`M${x + dx + 12} ${289 - h}v24`), 2); } }
  keks(c, Weg('M-10 262H970V560H-10Z'), boden, 3); streusel(c, 960, 280, 400, 60, ['#fff', '#F6AFC9', '#F2B035'], 5);
  strich(c, Weg('M0 60Q240 120 480 66T960 60'), '#96592A', 2.500); for (let i = 0; i < 24; i++) { const x = 20 + i * 40, t = x / 960, y = 62 + Math.sin(t * Math.PI * 2) * (t < .5 ? 26 : 5) + 8; keks(c, Weg(`M${x - 11} ${y}h22l-11 22Z`), ['#E8437F', '#FFF7FA', '#3B47A6', '#F2B035'][i % 4], 1.300); }
});
const thekenbild = s => bild(s, 'theke', B, 290, c => { c.translate(0, -365);
  keks(c, Eck(-10, 392, 980, 260, 3), '#F9B4CD', 5, [0, 392, 960, 200]); keks(c, Eck(-10, 376, 980, 22, 3), '#FFF7FA', 4);
});
const kundenblase = s => bild(s, 'blase', 150, 100, c => { keks(c, Weg('M20 8H130Q142 8 142 22V62Q142 76 130 76H62L44 94L46 76H20Q8 76 8 62V22Q8 8 20 8Z'), '#FFFFFF', 2); });

// ---------- Titel: Schriftzug wie auf dem Bogen, blaue Linie, rosa Schatten, rotes Ausrufezeichen, schiefer Rahmen ----------
const titelbild = s => bild(s, 'titel', 620, 230, c => {
  keks(c, Weg('M26 20L598 12L590 196Q300 208 44 216Z'), '#FFF7FA', 6, [30, 16, 560, 190]); strich(c, Weg('M42 34L582 27L575 184Q300 194 57 202Z'), '#F28BB0', 3);
  c.font = `800 142px ${STIL.schrift}`; c.textBaseline = 'alphabetic'; c.textAlign = 'center';
  const wort = 'Backen', x0 = [98, 186, 262, 340, 416, 494], w = [-.07, .05, -.04, .06, -.05, .04];
  [...wort].forEach((b, i) => { c.save(); c.translate(x0[i], 158 + (i % 2) * 6); c.rotate(w[i]); c.lineWidth = 9; c.strokeStyle = c.fillStyle = fest('#F28BB0'); c.strokeText(b, 6, 7); c.fillText(b, 6, 7); c.lineWidth = 8; c.strokeStyle = fest(STIL.blau); c.strokeText(b, 0, 0); c.fillStyle = fest(STIL.weiss); c.fillText(b, 0, 0); c.restore(); });
  keks(c, Weg('M536 52Q552 44 568 54L556 132Q551 138 546 132Z'), '#D7263D', 2.500); keks(c, Kreis(550, 158, 11), '#D7263D', 2.500);
});

// Große Hintergründe wieder freigeben, Tablets haben wenig Bildspeicher.
const raeumeAuf = (s, behalte) => s.textures.getTextureKeys().filter(k => /^(land|marktplatz)_/.test(k) && k !== behalte).forEach(k => s.textures.remove(k));

// Stilwechsel: alle Bilder verwerfen, sie werden im neuen Stil neu gemalt
const vergissBilder = s => { Object.keys(MASS).forEach(k => { if (s.textures.exists(k)) s.textures.remove(k); delete MASS[k]; }); };
// Kostprobe fürs Startmenü: ein Kuchen im jeweiligen Stil
const probebild = (s, k) => { const alt = stil; stil = k; const key = bild(s, 'wa_probe_' + k, 64, 60, c => WAREBILD.erdbeere(c), 4); stil = alt; return key; };
