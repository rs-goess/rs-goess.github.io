// Backen!: fünf Stile. Jedes Bild wird aus denselben Formen gezeichnet, ein Stil bestimmt Rand, Füllung, Farben und Schrift.
// Ausgangsfarben stehen als '#rrggbb' in bilder.js, ein Stil übersetzt sie. Fertige Stilfarben sind 'rgb(…)' und bleiben, wie sie sind.
const STILE = {
  keks: { name: 'Plätzchen', schrift: 'Grandstander', seite: '#fce4ec', werte: {} },
  gemalt: { name: 'Gemalt', schrift: 'Patrick', seite: '#fdf6e9', werte: { dunkel: '#4A2A3A', blau: '#2F5FA8', weiss: '#FFFDF6', rotT: '#C8323C', grund: 0xfdf6e9, pink: 0xe2507f, keks: 0x4a2a3a, rand: 0x4a2a3a, rot: 0xc8323c, blauZ: 0x2f5fa8, creme: 0xfffdf6, gold: 0xeeb03c, leer: 0xe9dfd2, schleier: 0x4a2a3a } },
  modern: { name: 'Modern', schrift: 'Quicksand', seite: '#e9f4ef', werte: { dunkel: '#26404A', blau: '#C8432A', weiss: '#FFFFFF', rotT: '#C8432A', grund: 0xe9f4ef, pink: 0xf2705a, keks: 0xb7cfc6, rand: 0xc4d8d0, rot: 0xc8432a, blauZ: 0x26404a, creme: 0xffffff, gold: 0xf4b63f, leer: 0xe3ece8, schleier: 0x26404a } },
  neon: { name: 'Neon', schrift: 'Grandstander', seite: '#120726', werte: { dunkel: '#FFE6FA', blau: '#6CF3FF', weiss: '#170B33', rotT: '#FF7CCB', aufBlau: '#170B33', grund: 0x120726, pink: 0xe0267f, keks: 0xff5fb8, rand: 0xff5fb8, rot: 0xff4d6d, blauZ: 0x6cf3ff, creme: 0x24124d, gold: 0xffc83d, leer: 0x3a2168, schleier: 0x05020f, umriss: 0xb48cff } },
  pixel: { name: 'Pixel', schrift: 'Jersey', seite: '#f7c9d9', werte: { dunkel: '#4A1238', blau: '#2B3A9E', weiss: '#FFF7FA', rotT: '#C81E3C', grund: 0xf7c9d9, rand: 0x4a1238, keks: 0x4a1238 } }
};
Object.assign(STIL, { rand: 0x96592a, leer: 0xf1dcd6, aufBlau: '#ffffff', schleier: 0x7a1440, umriss: 0x7a1440 });
const STIL_KEKS = { ...STIL }, STIL_ORT = 'backen-stil';
let stil = 'keks', kulisse = false;   // kulisse: Hintergründe, Häuser und Knöpfe färbt ein Stil kräftiger um als Früchte und Figuren
const nimmStil = k => {
  stil = STILE[k] ? k : 'keks';
  Object.assign(STIL, STIL_KEKS, STILE[stil].werte, { schrift: STILE[stil].schrift + ', sans-serif' });
  document.body.style.background = STILE[stil].seite; document.getElementById('quer').style.color = STIL.dunkel;
};
const merkeStil = () => { try { localStorage.setItem(STIL_ORT, stil); } catch { /* gilt dann nur bis zum Schließen */ } };
const alterStil = () => { try { return localStorage.getItem(STIL_ORT); } catch { return null; } };
const ladeSchrift = () => Promise.all([500, 800].map(g => document.fonts.load(`${g} 24px ${STILE[stil].schrift}`)));

// ---------- Farben umrechnen ----------
const zuHsl = f => {
  let m = /^#([0-9a-f]{6})$/i.exec(f), a = 1, r, g, b;
  if (m) { const n = parseInt(m[1], 16); [r, g, b] = [n >> 16, n >> 8 & 255, n & 255]; }
  else if (m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(f)) [r, g, b] = m.slice(1).map(x => parseInt(x, 16) * 17);
  else if (m = /^rgba\(([\d.]+), ?([\d.]+), ?([\d.]+), ?([\d.]+)\)$/.exec(f)) [r, g, b, a] = m.slice(1).map(Number);
  else return null;
  r /= 255; g /= 255; b /= 255; const o = Math.max(r, g, b), u = Math.min(r, g, b), d = o - u, l = (o + u) / 2;
  const h = !d ? 0 : o === r ? ((g - b) / d + 6) % 6 * 60 : o === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
  return [h, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l, a];
};
const ausHsl = (h, s, l, a = 1) => {
  s = Math.min(1, Math.max(0, s)); l = Math.min(1, Math.max(0, l)); h = (h % 360 + 360) % 360;
  const k = n => (n + h / 30) % 12, q = s * Math.min(l, 1 - l), w = n => Math.round(255 * (l - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return a < 1 ? `rgb(${w(0)} ${w(8)} ${w(4)} / ${a})` : `rgb(${w(0)} ${w(8)} ${w(4)})`;
};
const rosa = h => h > 295 || h < 8;
const fest = f => { const q = zuHsl(f); return q ? ausHsl(...q) : f; };   // Farbe behalten, wie sie ist

const FARBE = {
  gemalt(h, s, l, a, linie) {
    if (kulisse && !linie && l > .82) return ausHsl(s < .1 ? 42 : h, Math.min(s, .8), l + (1 - l) * .3, a);
    return ausHsl(h, s * 1.05, l, a);
  },
  modern(h, s, l, a) {
    if (!kulisse) return ausHsl(h, s, l, a);
    if (rosa(h) && s > .1) return l > .74 ? ausHsl(158, .38, l, a) : l > .45 ? ausHsl(10, .84, .66, a) : ausHsl(195, .32, .24, a);
    if (h > 210 && h < 260 && l < .6) return ausHsl(195, .36, .36, a);
    if (h > 18 && h < 42 && l > .35 && l < .75) return ausHsl(36, .5, l + (1 - l) * .42, a);
    if (h > 270 && h <= 295) return ausHsl(200, s * .6, l, a);
    return ausHsl(h, s, l, a);
  },
  neon(h, s, l, a, linie) {
    if (linie) return l < .42 ? ausHsl(h, .9, .62, a) : ausHsl(h, s < .15 ? 0 : 1, Math.max(.62, Math.min(l, .8)), a);
    if (!kulisse) return ausHsl(h, s * (h > 12 && h < 40 ? .82 : 1.05), l * .92, a);
    if (l > .72 && !(h > 18 && h < 45 && l < .8)) return ausHsl(s < .08 ? 262 : rosa(h) ? 290 : h > 200 ? 252 : h, .5, .085 + (1 - l) * .42, a);
    if (h > 18 && h < 45 && l > .42) return ausHsl(h, .45, l * .24, a);   // Holz und Wege
    if (l > .42) return ausHsl(h, Math.min(.75, s), l * .46, a);
    return ausHsl(h, .5, .07, a);
  },
  pixel(h, s, l, a) { return ausHsl(h, s * 1.12, l > .5 ? l : l * .95, a); }
};
const setzt = (f, linie) => { const u = FARBE[stil]; if (!u || typeof f !== 'string') return f; const q = zuHsl(f); return q ? u(...q, linie) : f; };
// Jede '#'-Farbe, die auf diese Leinwand kommt, geht durch den Stil
function faerbe(c) {
  for (const [n, linie] of [['fillStyle', false], ['strokeStyle', true]]) {
    const o = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, n);
    Object.defineProperty(c, n, { configurable: true, get() { return o.get.call(this); }, set(f) { o.set.call(this, setzt(f, linie)); } });
  }
}

// ---------- Formen: so sieht ein „Plätzchen“ in den anderen Stilen aus ----------
const leucht = f => { const [h, s, l] = zuHsl(f) ?? [320, 1, .8]; return s < .12 || l > .96 ? ausHsl(188, 1, .78) : l > .86 ? ausHsl(h, 1, .7) : ausHsl(h, Math.max(.85, s), Math.max(.6, Math.min(.72, l + .12))); };
const tiefer = (f, um = .16) => { const [h, s, l] = zuHsl(setzt(f)) ?? hslVonRgb(setzt(f)); return ausHsl(h, s, l - um); };
const hslVonRgb = f => { const n = /rgb\((\d+) (\d+) (\d+)/.exec(f); return n ? zuHsl(`rgba(${n[1]},${n[2]},${n[3]},1)`) : [0, 0, .5]; };
const FORM = {
  gemalt: {
    keks(c, p, guss, rand) {
      fuell(c, p, guss);
      c.save(); c.clip(p); c.lineWidth = 2.2;   // Buntstiftstriche
      const m = Math.min(1, rand / 3), w = 6 * m + 2; c.fillStyle = schraffur(c, w, tiefer(guss, .13)); c.globalAlpha = .5; c.fill(p); c.restore();
      const l = 'rgb(74 42 58)', b = Math.min(3.2, .9 + rand * .42);
      strich(c, p, l, b); c.save(); c.translate(b * .35, -b * .3); c.globalAlpha = .4; strich(c, p, l, b * .6); c.restore();
    },
    spritz(c, p, b, farbe) { strich(c, p, 'rgb(74 42 58 / .22)', b + 1.4); strich(c, p, farbe, b); },
    keks0(c, p, farbe) { fuell(c, p, farbe); strich(c, p, 'rgb(74 42 58 / .6)', .8); },
    platte(c, w, h, art) {
      const f = { hell: '#FFFDF6', rosa: '#FFF6E6', wahl: '#FFD9E2', aus: '#EBE2D6' }[art], p = Weg(`M7 8Q${w / 2} 4 ${w - 6} 7Q${w - 4} ${h / 2} ${w - 7} ${h - 7}Q${w / 2} ${h - 4} 6 ${h - 6}Q4 ${h / 2} 7 8Z`);
      fuell(c, p, fest(f)); strich(c, p, fest(art === 'wahl' ? '#2F5FA8' : '#4A2A3A'), art === 'wahl' ? 4 : 2.6); c.save(); c.translate(1.5, 1); c.globalAlpha = .4; strich(c, p, fest('#4A2A3A'), 1.4); c.restore();
    }
  },
  modern: {
    keks(c, p, guss, rand) {
      c.save(); c.translate(0, Math.min(4, rand)); fuell(c, p, 'rgb(38 64 74 / .13)'); c.restore();
      fuell(c, p, guss); const l = hslVonRgb(setzt(guss)); if (l[2] > .86) strich(c, p, ausHsl(kulisse ? 170 : l[0], .18, .76), Math.min(1.6, .5 + rand * .35));
      else strich(c, p, tiefer(guss, .07), Math.min(1.2, rand * .4));
    },
    spritz(c, p, b, farbe) { strich(c, p, farbe, b); },
    keks0(c, p, farbe) { fuell(c, p, farbe); },
    platte(c, w, h, art) {
      const f = { hell: '#FFFFFF', rosa: '#F3FAF7', wahl: '#FFE1DA', aus: '#E6EDEA' }[art], p = Eck(5, 4, w - 10, h - 11, Math.min(18, h * .28));
      c.save(); c.shadowColor = 'rgb(38 64 74 / .28)'; c.shadowBlur = 9; c.shadowOffsetY = 5; fuell(c, p, fest(f)); c.restore(); strich(c, p, fest(art === 'wahl' ? '#F2705A' : '#D5E3DD'), art === 'wahl' ? 4 : 1.4);
    }
  },
  neon: {
    glut(c, p, farbe, b, weit) { c.save(); c.shadowColor = farbe; c.shadowBlur = weit * c.getTransform().a; strich(c, p, farbe, b); c.restore(); strich(c, p, 'rgb(255 255 255 / .55)', b * .35); },
    keks(c, p, guss, rand) { fuell(c, p, guss); FORM.neon.glut(c, p, leucht(guss), Math.min(3.4, 1 + rand * .5), kulisse ? 4 + rand * 2 : 3); },
    spritz(c, p, b, farbe) { FORM.neon.glut(c, p, leucht(farbe), Math.max(1, b * .55), 4); },
    keks0(c, p, farbe) { fuell(c, p, leucht(farbe)); },
    platte(c, w, h, art) {
      const p = Eck(8, 8, w - 16, h - 16, Math.min(14, h * .24)); fuell(c, p, fest({ hell: '#1E0F42', rosa: '#170A34', wahl: '#4A1A6B', aus: '#1A1230' }[art]));
      FORM.neon.glut(c, p, fest({ hell: '#FF5FB8', rosa: '#A56BFF', wahl: '#6CF3FF', aus: '#5A4A80' }[art]), art === 'wahl' ? 3.4 : 2.2, 6);
    }
  },
  pixel: {
    keks(c, p, guss, rand) {
      const b = Math.max(3.4, Math.min(5, rand + 1.6)); strich(c, p, 'rgb(74 18 56)', b); fuell(c, p, guss);
      c.save(); c.clip(p); c.translate(-2, -2.4); strich(c, p, tiefer(guss, .13), 4); c.translate(4, 4.8); strich(c, p, 'rgb(255 255 255 / .55)', 3); c.restore();
    },
    spritz(c, p, b, farbe) { strich(c, p, farbe, Math.max(2.2, b)); },
    keks0(c, p, farbe) { fuell(c, p, farbe); },
    platte(c, w, h, art) {
      const f = { hell: '#FFF7FA', rosa: '#FBE0E9', wahl: '#F9B4CD', aus: '#E6D3D6' }[art], k = (r, farbe) => { c.fillStyle = fest(farbe); c.fillRect(r + 4, r, w - 2 * r - 8, h - 2 * r); c.fillRect(r, r + 4, w - 2 * r, h - 2 * r - 8); };
      k(4, art === 'wahl' ? '#2B3A9E' : '#4A1238'); k(8, '#D9935A'); k(12, f); c.fillStyle = fest('#F2C18E'); c.fillRect(12, 8, w - 24, 2); c.fillRect(8, 12, 2, h - 24);
    }
  }
};
const schraffuren = {};
function schraffur(c, w, farbe) {   // Muster aus schrägen Strichen, einmal je Farbe
  const k = Math.round(w) + farbe; let t = schraffuren[k];
  if (!t) { t = schraffuren[k] = document.createElement('canvas'); t.width = t.height = 48; const q = t.getContext('2d'), n = Math.max(3, Math.round(48 / w)); q.strokeStyle = farbe; q.lineWidth = 48 / n * .42; for (let i = -n; i <= 2 * n; i++) { q.beginPath(); q.moveTo(i * 48 / n, 48); q.lineTo(i * 48 / n + 48, 0); q.stroke(); } }
  return c.createPattern(t, 'repeat');
}

// ---------- Nachbearbeitung des fertigen Bilds ----------
let korn = null;
const WEICH = /^(weich_|strahlen)/, RUHIG_BILD = /^(ges_|lid_|platte_|weich_|strahlen|strudel|titel)/, KULISSE = /^(land_|marktplatz_|theke|kueche|ladenraum|haus_|bude_|beet_|weide|rotor_muehle|lampion|blase|rede|wolke|versteck_|wegweiser_|tafel|ofen_|klappe_|schuessel|titel|flocke_)/;
const NACH = {
  gemalt(t, c, z, key) {
    const W = t.width, H = t.height;
    if (!RUHIG_BILD.test(key)) {   // Kanten zittern lassen: Zeilen und Spalten leicht verschieben
      const a = document.createElement('canvas'); a.width = W; a.height = H; const q = a.getContext('2d'), grund = /^(land|markt|theke|kueche|laden)/.test(key), A = (/^(sy_|wa_|fig_|tier_)/.test(key) ? .45 : .95) * z, s = Math.max(2, Math.round(z * 1.5));
      const w = i => (Math.sin(i / (9 * z)) + .7 * Math.sin(i / (4.1 * z) + 1.7)) * A * .6;
      if (grund) q.drawImage(t, 0, 0); for (let y = 0; y < H; y += s) q.drawImage(t, 0, y, W, s, w(y), y, W, s);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (!grund) c.clearRect(0, 0, W, H); for (let x = 0; x < W; x += s) c.drawImage(a, x, 0, s, H, x, w(x + 77), s, H); c.restore();
    }
    if (/^(ges_|lid_|strudel|weich_|strahlen)/.test(key)) return;
    if (!korn) { korn = document.createElement('canvas'); korn.width = korn.height = 240; const q = korn.getContext('2d'), r = wuerfel(99); for (let i = 0; i < 2600; i++) { q.fillStyle = r() < .72 ? `rgba(255,253,246,${.12 + r() * .34})` : `rgba(90,50,60,${.05 + r() * .1})`; q.fillRect(r() * 240, r() * 240, 1 + r() * 2.4, 1 + r() * 1.2); } }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.scale(z * .6, z * .6); c.fillStyle = c.createPattern(korn, 'repeat'); c.fillRect(0, 0, W, H); c.restore();
  }
};
// Pixel: klein malen, Farben stufen, ohne Glätten vergrößern
const PUNKT = key => /^(ges_|lid_)/.test(key) ? 1.25 : /^(fig_|tier_|wa_|opt_)/.test(key) ? 1.6 : /^(sy_|flocke_)/.test(key) ? 1.7 : 2;
function malePixel(t, c, w, h, z, malen, key) {
  const g = PUNKT(key), a = document.createElement('canvas'); a.width = Math.ceil(w / g); a.height = Math.ceil(h / g);
  const q = a.getContext('2d', { willReadFrequently: true }); faerbe(q); q.scale(1 / g, 1 / g); q.lineJoin = q.lineCap = 'round'; malen(q, w, h);
  const d = q.getImageData(0, 0, a.width, a.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i + 3] > 95 ? 255 : 0; for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, Math.round(p[i + k] / 15) * 15); }
  q.putImageData(d, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(a, 0, 0, a.width * g * z, a.height * g * z); c.restore();
}
nimmStil(alterStil());
