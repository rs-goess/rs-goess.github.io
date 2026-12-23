// Vier Stile zum Umschalten. Jeder hat Farben, Schrift und eine eigene Malweise, das Spiel darunter bleibt gleich.

const STILE = {
  kratz: { ...STIL, name: 'Kratzbild', mass: 1, tier: STIL.papier },
  gemalt: { name: 'Gemalt', schrift: 'Pinsel, sans-serif', mass: 1.02, papier: 0x2b2540, himmel: 0x463c6b, berg: 0x4b3f6e, boden: 0x5f7a4a, kreide: 0xfff6e2, blass: 0xc9bbd6, knopf: 0x5b4a7a, wahl: 0xffcf5a, wasser: 0x5b9cc0, tier: 0x9a6844 },
  neon: { name: 'Neon', schrift: 'Neonroehre, sans-serif', mass: .84, papier: 0x0a0716, himmel: 0x160e30, berg: 0x0a0716, boden: 0x0a0716, kreide: 0xe6fbff, blass: 0x9d94d0, knopf: 0x1c1340, wahl: 0xff7bdc, wasser: 0x0e5f86, tier: 0x0a0716 },
  pixel: { name: 'Pixel', schrift: 'Pixelschrift, monospace', mass: 1.12, papier: 0x181425, himmel: 0x262b44, berg: 0x3a4466, boden: 0x733e39, kreide: 0xffffff, blass: 0xa9b6ca, knopf: 0x3a4466, wahl: 0xfeae34, wasser: 0x0099db, tier: 0xb86f50 }
};
const STIL_KEY = 'spiel-feuerwerk-simulator-stil';
function stilSetzen(id) { if (!STILE[id]) id = 'kratz'; Object.assign(STIL, STILE[id], { id }); STIL.hell = css(STIL.kreide); try { localStorage.setItem(STIL_KEY, id); } catch { /* gilt bis zum Schließen */ } }
let gemerkt = 'kratz'; try { gemerkt = localStorage.getItem(STIL_KEY) || 'kratz'; } catch { /* Kratzbild */ }
stilSetzen(gemerkt);
const tx = name => `${STIL.id}:${name}`;           // jede Textur gibt es je Stil

// Stellschrauben fürs Malen der Hausteile. Alles Helle nimmt später die Hausfarbe an.
const MALART = {
  kratz: { haus: '#484848', linie: '#ffffff', glas: '#ffe9a0', tuer: '#242424', schild: '#242424', dach: '#33303a', baum: '#25332b', blatt: '#8cc894', schein: 0, dick: 1, mond: ['#f4ead2', '#b9ad8c', '#1b1a24'] },
  gemalt: { haus: '#e4dcd2', linie: '#5c4854', glas: '#ffe08a', tuer: '#8f6c5c', schild: '#fff6e2', dach: '#a8707a', baum: '#4f7d4c', blatt: '#8fb765', schein: 0, dick: 1, mond: ['#fff0c4', '#e8cf95', '#5c4854'] },
  neon: { haus: '#1a1a1a', linie: '#ffffff', glas: '#ffe36b', tuer: '#0c0c0c', schild: '#0c0c0c', dach: '#141414', baum: '#07150f', blatt: '#4dffa6', schein: 5, dick: 1.3, mond: ['#24104a', '#ff7bdc', '#e6fbff'] },
  pixel: { haus: '#d0d0d0', linie: '#4a4458', glas: '#fee761', tuer: '#5a3a3a', schild: '#ffffff', dach: '#94606a', baum: '#265c42', blatt: '#63c74d', schein: 0, dick: 1.7, mond: ['#fff3c0', '#e4c878', '#3a4466'] }
};

function schaetze(c, z, farbe) {                   // Steine, Ammonit und Knochen im Boden
  c.strokeStyle = c.fillStyle = farbe; c.lineWidth = 2.4;
  c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * .34, r = 2 + i * .32; c.lineTo(330 + Math.cos(a) * r, 446 + Math.sin(a) * r); } c.stroke();
  c.lineWidth = 6; strich(c, 590, 448, 624, 443, z, 0); for (const [x, y] of [[588, 444], [588, 452], [626, 439], [626, 447]]) { c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); }
}
const verlauf = (c, y1, y2, stufen) => { const v = c.createLinearGradient(0, y1, 0, y2); stufen.forEach(([p, f]) => v.addColorStop(p, f)); return v; };
const fleck = (c, x, y, r, f, a, hart = .15) => { const v = c.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, f); v.addColorStop(hart, f); v.addColorStop(1, f + '00'); c.globalAlpha = a; c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; };
const bergzug = (c, dx, dy) => zug(c, [[-112, 330 + dy], ...KAMM.map(([x, y]) => [x + dx, y + dy]), [1072, 330 + dy], [1072, 700], [-112, 700]]);

const LAND = {
  gemalt: {
    himmel(c, z) {
      c.fillStyle = verlauf(c, -116, 430, [[0, '#23265a'], [.45, '#5a4688'], [.75, '#b8688c'], [1, '#f3ae7e']]); c.fillRect(HIMMEL.x, HIMMEL.y, HIMMEL.b, HIMMEL.h);
      for (let i = 0; i < 90; i++) { const y = -116 + z() * 500; fleck(c, HIMMEL.x + z() * HIMMEL.b, y, 30 + z() * 90, ['#ffffff', '#1d1b4a', '#ff9fb0'][i % 3], .05); }
      c.lineWidth = 16; for (let i = 0; i < 130; i++) { const x = HIMMEL.x + z() * HIMMEL.b, y = -116 + z() * 520; c.globalAlpha = .045; c.strokeStyle = i % 2 ? '#fff' : '#2a1f55'; strich(c, x, y, x + 60 + z() * 120, y - 8 + z() * 16, z, 8); } c.globalAlpha = 1;
      for (const [dx, dy, f, r] of [[-70, -34, '#8a629a', '#6d4b80'], [0, 0, '#574a80', '#3c3263']]) { bergzug(c, dx, dy); c.fillStyle = f; c.fill(); c.save(); c.clip(); for (let i = 0; i < 60; i++) fleck(c, HIMMEL.x + z() * HIMMEL.b, 250 + dy + z() * 180, 20 + z() * 50, i % 2 ? '#ffffff' : r, .08); c.restore(); c.globalAlpha = .55; c.strokeStyle = r; c.lineWidth = 3.5; c.stroke(); c.globalAlpha = 1; }
    },
    erde(c, z) {
      c.fillStyle = verlauf(c, 335, 640, [[0, '#6d8a4e'], [.33, '#5d6b45'], [.5, '#6a4f45'], [1, '#3f2f3c']]); c.fillRect(ERDE.x, ERDE.y, ERDE.b, ERDE.h);
      for (let i = 0; i < 190; i++) fleck(c, ERDE.x + z() * ERDE.b, 340 + z() * 420, 14 + z() * 44, ['#2f2430', '#c9a077', '#8aa35c'][i % 3], .1);
      for (let i = 0; i < 20; i++) { const x = z() * 1050, y = 456 + z() * 190; fleck(c, x, y, 6 + z() * 9, '#a69aa6', .75, .8); } schaetze(c, z, '#f3e2c4');
    }, gras: ['#9cc067', '#8a6250'], dick: 7
  },
  neon: {
    himmel(c, z) {
      c.fillStyle = verlauf(c, -116, 430, [[0, '#05030f'], [.6, '#170b38'], [1, '#5b1569']]); c.fillRect(HIMMEL.x, HIMMEL.y, HIMMEL.b, HIMMEL.h);
      c.fillStyle = '#ffffff'; c.globalAlpha = .025; for (let y = -116; y < 430; y += 5) c.fillRect(HIMMEL.x, y, HIMMEL.b, 1.5); c.globalAlpha = 1;
      for (const [dx, dy, f] of [[-70, -34, '#7a3dff'], [0, 0, '#25d9ff']]) { bergzug(c, dx, dy); c.fillStyle = '#0b0620'; c.fill(); c.save(); c.clip(); c.strokeStyle = f; c.lineWidth = 1.2; for (let k = 1; k < 6; k++) { c.globalAlpha = .3 - k * .045; zug(c, KAMM.map(([x, y]) => [x + dx, y + dy + k * 15]), false); c.stroke(); } c.restore(); c.save(); c.shadowColor = f; c.shadowBlur = 16; c.lineWidth = 2.6; c.strokeStyle = f; zug(c, KAMM.map(([x, y]) => [x + dx, y + dy]), false); c.stroke(); c.stroke(); c.restore(); }
    },
    erde(c, z) {
      c.fillStyle = '#0c0719'; c.fillRect(ERDE.x, ERDE.y, ERDE.b, ERDE.h); c.strokeStyle = '#ff3fc4'; c.lineWidth = 1.6; c.globalAlpha = .5; c.shadowColor = '#ff3fc4'; c.shadowBlur = 8;
      for (let i = -24; i <= 24; i++) strich(c, 480 + i * 34, 330, 480 + i * 34 * 3.4, 770, z, 0);
      for (let k = 0, y = 436; y < 770; k++, y += 9 + k * 5) strich(c, ERDE.x, y, ERDE.x + ERDE.b, y, z, 0);
      c.globalAlpha = .9; c.shadowColor = '#7dffb0'; schaetze(c, z, '#7dffb0'); c.shadowBlur = 0; c.globalAlpha = 1;
    }, gras: ['#25d9ff', '#ff9a3c'], dick: 3, schein: 14
  },
  pixel: {
    himmel(c, z) {
      [['#181425', -116], ['#1f2036', 40], ['#262b44', 130], ['#313857', 210], ['#3f4a72', 275], ['#5a6394', 330]].forEach(([f, y], i, l) => { c.fillStyle = f; c.fillRect(HIMMEL.x, y, HIMMEL.b, 700); if (i) { for (let x = HIMMEL.x; x < 1072; x += 12) { c.fillRect(x, y - 6, 6, 6); c.fillRect(x + 6, y - 18, 6, 6); } } });
      for (const [dx, dy, f, s] of [[-70, -34, '#4b5688', '#8b9bb4'], [0, 0, '#2c3354', '#5a6988']]) { bergzug(c, dx, dy); c.fillStyle = f; c.fill(); c.save(); c.clip(); c.fillStyle = s; for (const [x, y] of KAMM) if (y < 300) { zug(c, [[x + dx - 40, y + dy + 26], [x + dx, y + dy - 6], [x + dx + 40, y + dy + 26], [x + dx + 20, y + dy + 20], [x + dx + 6, y + dy + 32], [x + dx - 12, y + dy + 18]]); c.fill(); } c.restore(); }
      c.fillStyle = '#1e2440'; for (let x = HIMMEL.x; x < 1072; x += 18) { const h = 14 + z() * 22; zug(c, [[x, 424], [x + 9, 412 - h], [x + 18, 424]]); c.fill(); }
    },
    erde(c, z) {
      c.fillStyle = '#733e39'; c.fillRect(ERDE.x, ERDE.y, ERDE.b, 180); c.fillStyle = '#5a2f35'; c.fillRect(ERDE.x, 490, ERDE.b, 300);
      for (let i = 0; i < 420; i++) { c.fillStyle = ['#3e2731', '#8f563b', '#b86f50'][i % 3]; const b = 6 + Math.floor(z() * 3) * 3; c.fillRect(Math.round((ERDE.x + z() * ERDE.b) / 3) * 3, Math.round((345 + z() * 420) / 3) * 3, b, 6); }
      for (let i = 0; i < 16; i++) { const x = Math.round(z() * 340) * 3, y = Math.round((458 + z() * 180) / 3) * 3; c.fillStyle = '#5a6988'; c.fillRect(x, y, 18, 12); c.fillStyle = '#8b9bb4'; c.fillRect(x + 3, y, 12, 4); } schaetze(c, z, '#ead4aa');
    }, gras: ['#63c74d', '#b86f50'], dick: 9
  }
};

function flachMalen(sz) {                          // Himmel, Erde, Wolke, Rauch für alle Stile außer Kratzbild
  const L = LAND[STIL.id], id = STIL.id;
  leinwand(sz, 'himmel', HIMMEL.b, HIMMEL.h, 1.25, (c, z) => { c.translate(-HIMMEL.x, -HIMMEL.y); L.himmel(c, z); });
  leinwand(sz, 'erdmuster', ERDE.b, ERDE.h, 1.25, (c, z) => { c.translate(-ERDE.x, -ERDE.y); L.erde(c, z); });
  leinwand(sz, 'wolke', 170, 60, 2, (c, z) => {
    if (id === 'neon') { c.strokeStyle = '#b79bff'; c.shadowColor = '#7a3dff'; c.shadowBlur = 16; c.lineWidth = 2; c.globalAlpha = .7; c.beginPath(); c.moveTo(24, 46); c.arc(45, 34, 16, 2.4, 5); c.arc(80, 28, 22, 3.6, 5.9); c.arc(118, 36, 14, 4.2, 7.6); c.closePath(); c.stroke(); return; }
    for (const [x, y, r] of [[45, 34, 20], [80, 28, 25], [118, 35, 18]]) if (id === 'pixel') { c.fillStyle = '#8b9bb4'; c.fillRect(x - r, y - r / 2, r * 2, r); c.fillStyle = '#c0cbdc'; c.fillRect(x - r * .7, y - r * .7, r * 1.4, r); } else for (let i = 0; i < 4; i++) fleck(c, x + z() * 12 - 6, y + z() * 8 - 4, r * .9, '#ffdfe0', .3, .6);
  });
}
function bodenSaum(c, dorf) {                      // Grasnarbe, in Kratern durch nackte Erde ersetzt
  const L = LAND[STIL.id]; c.lineWidth = L.dick; if (L.schein) c.shadowBlur = L.schein;
  for (const heil of [true, false]) {
    c.strokeStyle = c.shadowColor = L.gras[heil ? 0 : 1]; c.beginPath();
    for (let i = 1; i < dorf.hoehe.length; i++) { const x = RAND + i * STUFE; if ((Math.abs(dorf.hoehe[i] - dorf.grund(x)) < 2) !== heil) continue; c.moveTo(x - STUFE, dorf.hoehe[i - 1] + L.dick * .3); c.lineTo(x, dorf.hoehe[i] + L.dick * .3); }
    c.stroke();
  }
  c.shadowBlur = 0;
}

// Funken in der Malweise des Stils. k = Leuchtkraft, x y = Schweif
const FUNKEN = {                                   // p.d = Dicke, große Explosionen malen kräftiger
  kratz(g, p, k, x, y) { g.lineStyle(1.6 * p.d, p.farbe, k * .6); g.lineBetween(p.x, p.y, p.x - x, p.y - y); g.lineStyle(3.2 * p.d, p.farbe, k); g.lineBetween(p.x, p.y, p.x - x * .4 - 1, p.y - y * .4 - 1); },
  gemalt(g, p, k, x, y) { g.lineStyle(7 * p.d, p.farbe, k * .28); g.lineBetween(p.x, p.y, p.x - x, p.y - y); g.lineStyle(5 * p.d, p.farbe, k * .9); g.lineBetween(p.x, p.y, p.x - x * .3 - .5, p.y - y * .3); },
  neon(g, p, k, x, y) { g.lineStyle(11 * p.d, p.farbe, k * .13); g.lineBetween(p.x, p.y, p.x - x, p.y - y); g.lineStyle(3.4 * p.d, p.farbe, k * .9); g.lineBetween(p.x, p.y, p.x - x * .8, p.y - y * .8 - 1); g.fillStyle(0xffffff, k); g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); },
  pixel(g, p, k, x, y) { g.fillStyle(p.farbe, k > .35 ? 1 : .6); g.fillRect(p.x - 3, p.y - 3, 6, 6); g.fillStyle(p.farbe, k * .6); g.fillRect(p.x - x * .6 - 2, p.y - y * .6 - 2, 4, 4); }
};
