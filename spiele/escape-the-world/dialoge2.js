// Rätsel der Level 6 bis 15, gleiche Regeln wie in dialoge.js. Alle Aufgaben sind gewürfelt und immer lösbar.
// d.fall enthält jeweils die gewürfelte Aufgabe; sie bleibt erhalten, wenn man das Rätsel schließt und wieder öffnet.
const fuss = (h, y, wort, zuText = zurueck) => { if (!finger && wort) h.text(330, y, wort, 24); h.schild(finger || !wort ? 480 : 640, y, zuText, h.zu); };
const raster = (d, c, sp, n) => { quer(d, c, n); if (c === 'ArrowDown') d.wahl = (d.wahl + sp) % n; if (c === 'ArrowUp') d.wahl = (d.wahl + n - sp) % n; };
const geloestIn = (s, d, h, ms = 700) => { d.ende = true; s.time.delayedCall(ms, h.fertig); };
const merke = (d, wuerfeln) => { const o = d.merk; o.fall ??= wuerfeln(); return d.fall = o.fall; };      // d.merk ist das Ding im Raum

// Lichtstrahl durch Spiegel: 5 × 4 Felder, 0 leer, 1 = „/“, 2 = „\“
function strahl(f, start) {
  let x = -1, y = start, dx = 1, dy = 0; const weg = [[x, y]], treffer = new Set();
  for (let n = 0; n < 60; n++) {
    x += dx; y += dy; weg.push([x, y]); if (x < 0 || x > 4 || y < 0 || y > 3) break;
    const m = f[y * 5 + x]; if (m) { treffer.add(y * 5 + x); [dx, dy] = m === 1 ? [-dy, -dx] : [dy, dx]; }
  }
  return { weg, ende: [x, y], treffer: treffer.size };
}
function spiegelFall() {
  for (;;) {
    const f = Array(20).fill(0); for (const i of mische([...Array(20).keys()]).slice(0, 9)) f[i] = zufall(1, 2);
    const start = zufall(0, 3), { ende, treffer } = strahl(f, start); if (treffer < 4 || ende[0] < 0) continue;
    const an = f.map(m => m && zufall(0, 1) ? 3 - m : m), jetzt = strahl(an, start).ende; if (jetzt + '' === ende + '' || an.filter((m, i) => m !== f[i]).length < 3) continue;
    return { f: an, start, ziel: ende };
  }
}
const ZIFFERN = [2, 3, 4, 5, 6, 7, 8, 9];
// Zahlenreihen mit genau einer einfachen Regel
function reihenFall() {
  const a = zufall(1, 9), b = zufall(2, 6), art = zufall(0, 4), l = [a];
  for (let i = 0; i < 5; i++) { const z = l.at(-1); l.push([z + b, z * 2, z + i + 1, z + (i % 2 ? -1 : b + 1), i ? z + l.at(-2) : z + b][art]); }
  const richtig = l.pop(), wahl = new Set([richtig]); while (wahl.size < 4) { const w = richtig + aus([-3, -2, -1, 1, 2, 3, 4, 5]); if (w > 0) wahl.add(w); }
  return { l, richtig, wahl: mische([...wahl]) };
}
// Sudoku mit vier Zeichen; Felder werden nur geleert, solange die Lösung eindeutig bleibt
function sudokuLoesungen(f, grenze = 2) {
  const i = f.indexOf(-1); if (i < 0) return 1; let n = 0; const x = i % 4, y = i >> 2;
  for (let v = 0; v < 4 && n < grenze; v++) { if (f.some((w, k) => w === v && (k % 4 === x || k >> 2 === y || (k % 4 >> 1) === x >> 1 && k >> 3 === y >> 1))) continue; const g = [...f]; g[i] = v; n += sudokuLoesungen(g, grenze - n); }
  return n;
}
function sudokuFall() {
  const z = mische([0, 1, 2, 3]), t = zufall(0, 1), basis = [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0], voll = basis.map((_, i) => z[t ? basis[(i % 4) * 4 + (i >> 2)] : basis[i]]), f = [...voll]; let leer = 0;
  for (const i of mische([...Array(16).keys()])) { if (leer === 9) break; const g = [...f]; g[i] = -1; if (sudokuLoesungen(g) === 1) { f[i] = -1; leer++; } }
  return { f, voll, fest: f.map(v => v >= 0) };
}
// Schiebebild: vom fertigen Bild aus rückwärts geschoben. Feld 8 ist die Lücke.
const nachbarn = i => [[i - 3, i > 2], [i + 3, i < 6], [i - 1, i % 3 > 0], [i + 1, i % 3 < 2]].filter(n => n[1]).map(n => n[0]);
function schiebeFall() { const f = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let l = 8, vor = -1; for (let n = 0; n < 12; n++) { const k = aus(nachbarn(l).filter(i => i !== vor)); [f[l], f[k]] = [f[k], f[l]]; vor = l; l = k; } return { f }; }
// Irrgarten 9 × 6 ohne Kreise; offen[i] sind die Richtungen wie bei den Kabeln (1 oben, 2 rechts, 4 unten, 8 links)
function irrFall() {
  const B = 9, offen = Array(54).fill(0), da = new Set([0]), weg = [0];
  while (weg.length) { const i = weg.at(-1), x = i % B, y = Math.floor(i / B), l = [[1, -B, y > 0, 4], [2, 1, x < 8, 8], [4, B, y < 5, 1], [8, -1, x > 0, 2]].filter(([, u, ok]) => ok && !da.has(i + u)); if (!l.length) { weg.pop(); continue; } const [zu, u, , her] = aus(l); offen[i] |= zu; offen[i + u] |= her; da.add(i + u); weg.push(i + u); }
  return { offen, ort: 0 };
}
const KRUEGE = [[8, 5, 3, 4], [7, 4, 3, 2], [10, 7, 3, 5], [7, 5, 2, 1], [9, 5, 4, 3], [12, 7, 5, 4], [8, 5, 3, 1], [10, 6, 4, 2]];
const WOERTER = ['KELLER', 'LATERNE', 'KATZE', 'SPIEGEL', 'KERZE', 'GEIST', 'TREPPE', 'FLEDERMAUS', 'SCHATTEN', 'VOLLMOND', 'SPINNE', 'KUTSCHE'];
const MORSE = { S: '...', O: '---', A: '.-', N: '-.', R: '.-.', K: '-.-' };
const STUNDEN = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
function uhrFall(satz) {
  const std = zufall(1, 11), [name, min] = aus([[`${STUNDEN[std] === 'eins' ? 'ein' : STUNDEN[std]} Uhr`, 0], [`Viertel nach ${STUNDEN[std]}`, 15], [`halb ${STUNDEN[(std + 1) % 12]}`, 30], [`Viertel vor ${STUNDEN[(std + 1) % 12]}`, 45]]), dazu = aus([10, 20, 25, 35, 40, 50]), t = (std * 60 + min + dazu) % 720;
  return { text: satz(name, dazu), ziel: t, zeit: 0 };
}

Object.assign(DIALOGE, {
  spiegel(s, d, h) {
    const o = merke(d, spiegelFall), X = i => 480 + (i - 2) * 66, Y = j => 156 + j * 66; d.wahl = o.f.findIndex(Boolean);
    const druck = i => { if (d.ende || !o.f[i]) return; d.wahl = i; o.f[i] = 3 - o.f[i]; const r = strahl(o.f, o.start); ton({ von: 300 + r.treffer * 70, dauer: .07 }); if (r.ende + '' === o.ziel + '') geloestIn(s, d, h, 900); };
    h.text(480, 70, 'Dreh die Spiegel, bis der Strahl den Stern trifft.', 27, STIL.blei);
    o.f.forEach((m, i) => m && h.knopf(X(i % 5), Y(Math.floor(i / 5)), 64, 64, () => druck(i))); fuss(h, 440, 'Leertaste: Drehen');
    const P = ([x, y]) => [X(x) + (x < 0 ? 12 : x > 4 ? -12 : 0), Y(y) + (y < 0 ? 20 : y > 3 ? -20 : 0)];
    d.zeichne = g => {
      g.lineStyle(1.3, STIL.blass).strokeRect(X(0) - 33, Y(0) - 33, 330, 264); g.fillStyle(0xb7c0cf).kasten(X(-1) - 24, Y(o.start) - 12, 34, 24);
      const r = strahl(o.f, o.start); g.lineStyle(5, STIL.rot).zug(r.weg.map(P)); g.lineStyle(2.5, STIL.blei).fillStyle(d.ende ? STIL.marker : 0xfffdf6); maleStern(g, ...P(o.ziel), 15);
      o.f.forEach((m, i) => { if (!m) return; const x = X(i % 5), y = Y(Math.floor(i / 5)), q = m === 1 ? 1 : -1; if (i === d.wahl && !finger) g.lineStyle(3, STIL.kuli).strokeRect(x - 30, y - 30, 60, 60); g.lineStyle(8, STIL.kuli).lineBetween(x - 21, y + 21 * q, x + 21, y - 21 * q).lineStyle(3, 0xc9dbe0).lineBetween(x - 20, y + 20 * q, x + 20, y - 20 * q); });
    };
    d.taste = c => { const v = d.wahl; raster(d, c, 5, 20); if (v !== d.wahl && !o.f[d.wahl]) { const hin = c === 'ArrowLeft' || c === 'ArrowUp' ? -1 : 1; do d.wahl = (d.wahl + hin + 20) % 20; while (!o.f[d.wahl]); } if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  hanoi(s, d, h) {
    const n = d.scheiben ?? 3, o = merke(d, () => ({ t: [Array.from({ length: n }, (_, i) => n - i), [], []] })), X = i => 304 + i * 176; d.wahl = 0; d.hand = -1;
    const druck = i => {
      if (d.ende) return; d.wahl = i; const t = o.t;
      if (d.hand < 0) { if (t[i].length) { d.hand = i; ton({ von: 400, bis: 600, dauer: .07 }); } return; }
      if (d.hand === i) { d.hand = -1; return; }
      if (t[i].length && t[i].at(-1) < t[d.hand].at(-1)) return ton({ von: 180, bis: 120, dauer: .15, form: 'square', laut: .06 });
      t[i].push(t[d.hand].pop()); d.hand = -1; ton({ von: 300, bis: 200, dauer: .1 }); if (t[2].length === n) geloestIn(s, d, h);
    };
    h.text(480, 92, 'Bring den Turm ganz nach rechts.\nNie eine große Scheibe auf eine kleine legen.', 26, STIL.blei, { align: 'center' });
    [0, 1, 2].forEach(i => h.knopf(X(i), 270, 172, 210, () => druck(i))); fuss(h, 435, 'Leertaste: Nehmen, Ablegen');
    d.zeichne = g => [0, 1, 2].forEach(i => {
      const x = X(i); g.lineStyle(i === d.wahl && !finger ? 5 : 3, i === d.wahl && !finger ? STIL.kuli : STIL.blei).lineBetween(x - 76, 372, x + 76, 372).lineBetween(x, 372, x, 210); if (i === 2) g.fillStyle(STIL.marker), maleStern(g, x, 192, 10);
      o.t[i].forEach((w, k) => { const oben = d.hand === i && k === o.t[i].length - 1, b = 34 + w * 26, y = (oben ? 178 : 344 - k * 28); g.lineStyle(2.5, STIL.kuli).fillStyle([0, 0xd9b45f, 0xc98f7f, 0x86a06c, 0x7f93ad][w]).kasten(x - b / 2, y, b, 26); });
    });
    d.taste = c => { quer(d, c, 3); const z = /^Digit([1-3])$/.exec(c); if (z) druck(z[1] - 1); if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  reihe(s, d, h) {
    const o = merke(d, () => ({ r: 0, ...reihenFall() })); d.wahl = 0; const X = i => 312 + i * 112;
    h.text(480, 80, d.titel ?? 'Welche Zahl kommt als Nächstes?', 30, STIL.blei);
    const zahlen = [0, 1, 2, 3, 4, 5].map(i => h.text(258 + i * 88, 192, '', 40, STIL.blei)), wahl = [0, 1, 2, 3].map(i => h.text(X(i), 330, '', 40));
    const male = () => { zahlen.forEach((t, i) => t.setText(i < 5 ? o.l[i] : d.ende ? o.richtig : '?')); wahl.forEach((t, i) => t.setText(o.wahl[i])); };
    const druck = i => {
      if (d.ende) return; d.wahl = i;
      if (o.wahl[i] !== o.richtig) { s.falsch(); o.r = Math.max(0, o.r - 1); } else { o.r++; ton({ von: 500, bis: 900, dauer: .15 }); if (o.r === 3) { geloestIn(s, d, h); return male(); } }
      Object.assign(o, reihenFall()); male();
    };
    [0, 1, 2, 3].forEach(i => h.knopf(X(i), 330, 100, 86, () => druck(i))); fuss(h, 440, 'Leertaste: Nehmen'); male();
    d.zeichne = g => { for (let i = 0; i < 6; i++) g.lineStyle(2.5, STIL.blei).fillStyle(i < 5 ? 0xf4efe2 : STIL.feld).kasten(258 + i * 88 - 38, 156, 76, 72); for (let i = 0; i < 4; i++) g.lineStyle(i === d.wahl && !finger ? 5 : 2.5, STIL.kuli).strokeRoundedRect(X(i) - 48, 288, 96, 84); for (let i = 0; i < 3; i++) { g.lineStyle(2, STIL.blei).fillStyle(i < o.r ? STIL.marker : 0xe4dfd0).fillCircle(450 + i * 30, 256, 9).strokeCircle(450 + i * 30, 256, 9); } };
    d.taste = c => { quer(d, c, 4); if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  schiebe(s, d, h) {
    const o = merke(d, schiebeFall), T = 92, X = i => 480 + (i % 3 - 1) * T, Y = i => 244 + (Math.floor(i / 3) - 1) * T; d.wahl = 0;
    const druck = i => { if (d.ende) return; const l = o.f.indexOf(8); if (!nachbarn(l).includes(i)) return; [o.f[l], o.f[i]] = [o.f[i], o.f[l]]; ton({ form: 'rauschen', dauer: .07, laut: .1 }); if (o.f.every((v, k) => v === k)) geloestIn(s, d, h, 900); };
    h.text(480, 76, finger ? 'Schieb die Teile an ihren Platz.' : 'Pfeile: Teile in die Lücke schieben', 27, STIL.blei); o.f.forEach((_, i) => h.knopf(X(i), Y(i), T, T, () => druck(i))); fuss(h, 438);
    const bild = d.bild === 'figur' ? (g, x, y, b) => { g.fillStyle(0xcfe0b0).fillRect(x, y, b, b); zeichneFigur(g, x + b / 2, y + b * 1.02, stand.look, { m: b / 124 }); } : (g, x, y, b) => maleLandschaft(g, x, y, b, b);
    d.zeichne = g => o.f.forEach((v, i) => {
      if (v === 8 && !d.ende) return; const x = X(i) - T / 2, y = Y(i) - T / 2;
      g.c.save(); g.c.beginPath(); g.c.rect(x, y, T, T); g.c.clip(); bild(g, x - v % 3 * T, y - Math.floor(v / 3) * T, T * 3); g.c.restore(); g.lineStyle(2.5, STIL.kuli).strokeRect(x + 1, y + 1, T - 2, T - 2);
      if (!d.ende) g.lineStyle(1.5, STIL.blei).fillStyle(0xfffdf6).fillCircle(x + 14, y + 14, 10).schrift(v + 1, x + 14, y + 15, 17);
    });
    d.taste = c => { const l = o.f.indexOf(8), von = { ArrowLeft: l % 3 < 2 ? l + 1 : -1, ArrowRight: l % 3 ? l - 1 : -1, ArrowUp: l < 6 ? l + 3 : -1, ArrowDown: l > 2 ? l - 3 : -1 }[c]; if (von >= 0) druck(von); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  sudoku(s, d, h) {
    const o = merke(d, sudokuFall), T = 66, X = i => 480 + (i % 4 - 1.5) * T, Y = i => 252 + (Math.floor(i / 4) - 1.5) * T; d.wahl = Math.max(0, o.fest.indexOf(false));
    const hinweis = h.text(480, 84, '', 25, STIL.blei, { align: 'center' }), satz = 'Jede Reihe, jede Spalte und jeder Block\nenthält alle vier Zeichen genau einmal.'; hinweis.setText(satz);
    const druck = i => { if (d.ende || o.fest[i]) return; d.wahl = i; o.f[i] = o.f[i] === 3 ? -1 : o.f[i] + 1; ton({ von: 420 + o.f[i] * 60, dauer: .06 }); const voll = !o.f.includes(-1); if (o.f.every((v, k) => v === o.voll[k])) geloestIn(s, d, h); hinweis.setText(voll && !d.ende ? 'Irgendwo ist ein Zeichen doppelt.' : satz); };
    o.f.forEach((_, i) => !o.fest[i] && h.knopf(X(i), Y(i), T, T, () => druck(i))); fuss(h, 438, 'Leertaste: Zeichen wechseln');
    d.zeichne = g => {
      o.f.forEach((v, i) => { g.lineStyle(1.8, STIL.blei).fillStyle(o.fest[i] ? 0xe4dfd0 : 0xfffdf6).kasten(X(i) - T / 2, Y(i) - T / 2, T, T); if (v >= 0) { g.lineStyle(3.5, o.fest[i] ? STIL.blei : STIL.kuli); zeichneForm(g, FORMEN[v], X(i), Y(i), 17); } });
      g.lineStyle(4.5, STIL.blei).strokeRect(X(0) - T / 2, Y(0) - T / 2, T * 4, T * 4).lineBetween(480, 252 - T * 2, 480, 252 + T * 2).lineBetween(480 - T * 2, 252, 480 + T * 2, 252);
      if (!finger) g.lineStyle(5, STIL.kuli).strokeRect(X(d.wahl) - T / 2 + 3, Y(d.wahl) - T / 2 + 3, T - 6, T - 6);
    };
    d.taste = c => { raster(d, c, 4, 16); if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  uhr(s, d, h) {
    const o = merke(d, () => uhrFall(d.satz)); h.text(480, 92, o.text, 26, STIL.blei, { align: 'center' });
    const um = m => { if (!d.ende) { o.zeit = (o.zeit + m + 720) % 720; ton({ von: 700, dauer: .04 }); } }, pruefe = () => { if (d.ende) return; if (o.zeit === o.ziel) geloestIn(s, d, h); else s.falsch(); };
    for (const [x, t, m] of [[270, 'Stunde', 60], [690, 'Minuten', 5]]) { h.text(x, 262, t, 26, STIL.blei); h.schild(x, 205, '+', () => um(m), 100); h.schild(x, 320, '−', () => um(-m), 100); }
    h.schild(385, 432, finger ? 'Prüfen' : 'Leertaste: Prüfen', pruefe, 220); h.schild(620, 432, zurueck, h.zu);
    d.zeichne = g => {
      const x = 480, y = 268, r = 112; g.lineStyle(4, STIL.blei).fillStyle(0xfffdf6).fillCircle(x, y, r).strokeCircle(x, y, r);
      for (let i = 0; i < 60; i += 5) { const a = i * Math.PI / 30 - Math.PI / 2; g.lineStyle(3, STIL.blei).lineBetween(x + Math.cos(a) * 101, y + Math.sin(a) * 101, x + Math.cos(a) * 109, y + Math.sin(a) * 109); g.schrift(i / 5 || 12, x + Math.cos(a) * 85, y + Math.sin(a) * 85 + 1, 21); }
      const z = (a, l, w, f) => g.lineStyle(w, f).lineBetween(x, y, x + Math.sin(a) * l, y - Math.cos(a) * l); z(o.zeit / 720 * Math.PI * 2, 50, 9, STIL.kuli); z(o.zeit % 60 / 60 * Math.PI * 2, 73, 5, STIL.rot); g.fillStyle(STIL.blei).fillCircle(x, y, 6);
    };
    d.taste = c => { if (c === 'ArrowRight') um(5); if (c === 'ArrowLeft') um(-5); if (c === 'ArrowUp') um(60); if (c === 'ArrowDown') um(-60); if (ok(c)) pruefe(); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  irrgarten(s, d, h) {
    const o = merke(d, irrFall), T = 50, B = 9, X = i => 480 + (i % B - 4) * T, Y = i => 254 + (Math.floor(i / B) - 2.5) * T;
    const geh = r => { if (d.ende || !(o.offen[o.ort] & r)) return false; o.ort += { 1: -B, 2: 1, 4: B, 8: -1 }[r]; ton({ von: 420 + o.ort * 4, dauer: .03, laut: .07 }); if (o.ort === 53) geloestIn(s, d, h, 500); return true; };
    h.text(480, 78, finger ? `Zieh ${d.was} mit dem Finger zum Stern.` : `Pfeile: ${d.was} zum Stern steuern`, 27, STIL.blei); fuss(h, 440);
    d.ziehen = (x, y) => { for (let n = 0; n < 12; n++) { const u = Math.round((x - X(o.ort)) / T), v = Math.round((y - Y(o.ort)) / T); if (Math.abs(u) + Math.abs(v) > 4) break; if (!(u && geh(u > 0 ? 2 : 8) || v && geh(v > 0 ? 4 : 1))) break; } s.dialogNeu(); };
    d.zeichne = g => {
      o.offen.forEach((m, i) => { const x = X(i) - T / 2, y = Y(i) - T / 2; g.lineStyle(3.5, STIL.blei); if (!(m & 1)) g.lineBetween(x, y, x + T, y); if (!(m & 8)) g.lineBetween(x, y, x, y + T); if (i % B === 8) g.lineBetween(x + T, y, x + T, y + T); if (i >= 45) g.lineBetween(x, y + T, x + T, y + T); });
      g.lineStyle(2.5, STIL.blei).fillStyle(STIL.marker); maleStern(g, X(53), Y(53), 15); g.lineStyle(3, STIL.kuli).fillStyle(0x7fa8e8).viel([[X(o.ort) + 17, Y(o.ort)], [X(o.ort) - 13, Y(o.ort) - 13], [X(o.ort) - 6, Y(o.ort)], [X(o.ort) - 13, Y(o.ort) + 13]]);
    };
    d.taste = c => { const r = { ArrowUp: 1, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 8 }[c]; if (r) geh(r); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  umfuellen(s, d, h) {
    const o = merke(d, () => { const [a, b, c, z] = aus(KRUEGE); return { gross: [a, b, c], ziel: z, voll: [a, 0, 0] }; }), X = i => 316 + i * 164; d.wahl = 0; d.hand = -1;
    const zahlen = o.gross.map((_, i) => h.text(X(i), 376, '', 28, STIL.blei)), male = () => zahlen.forEach((t, i) => t.setText(`${o.voll[i]} von ${o.gross[i]}`));
    const druck = i => { if (d.ende) return; d.wahl = i; if (d.hand < 0) { if (o.voll[i]) d.hand = i; return; } if (d.hand !== i) { const m = Math.min(o.voll[d.hand], o.gross[i] - o.voll[i]); if (m) { o.voll[d.hand] -= m; o.voll[i] += m; ton({ von: 300, bis: 700, dauer: .25 }); } if (o.voll.includes(o.ziel)) geloestIn(s, d, h, 900); } d.hand = -1; male(); };
    h.text(480, 84, `In einem Glas ${o.ziel === 1 ? 'muss' : 'müssen'} genau ${o.ziel} Becher sein.\nTipp erst das volle Glas an, dann das andere.`, 25, STIL.blei, { align: 'center' });
    o.gross.forEach((_, i) => h.knopf(X(i), 260, 150, 260, () => druck(i))); h.schild(385, 437, 'Von vorn', () => { if (!d.ende) { o.voll = [o.gross[0], 0, 0]; d.hand = -1; male(); } }, 180); h.schild(620, 437, zurueck, h.zu); male();
    d.zeichne = g => o.gross.forEach((v, i) => {
      const x = X(i), H = 14 + v * 16, y = 352 - (d.hand === i ? 14 : 0), f = [0x7fa8e8, 0x9cc46a, 0xf08c7a][i], w = o.voll[i] * 16; if (w) g.fillStyle(0x7fa8e8).fillRect(x - 38, y - w, 76, w);
      g.lineStyle(i === d.wahl && !finger || d.hand === i ? 5 : 3, STIL.kuli).zug([[x - 40, y - H], [x - 40, y], [x + 40, y], [x + 40, y - H]]); g.lineStyle(1.5, STIL.blei); for (let k = 1; k < v; k++) g.lineBetween(x + 26, y - k * 16, x + 38, y - k * 16);
    });
    d.taste = c => { quer(d, c, 3); if (ok(c)) druck(d.wahl); if (c === 'KeyN') { o.voll = [o.gross[0], 0, 0]; d.hand = -1; male(); } if (c === 'Escape' && !d.ende) h.zu(); };
  },
  formeln(s, d, h) {                               // zeigt nur die Rechnung mit Zeichen, eingegeben wird am Schloss
    const Y = i => 140 + i * 62; h.text(480, 78, 'Jedes Zeichen steht für eine Zahl.', 28, STIL.blei); fuss(h, 432, '', finger ? 'Weiter' : 'Leertaste: Weiter');
    d.zeichne = g => d.zeilen.forEach(([a, op, b, e], i) => { g.lineStyle(3.5, STIL.kuli); zeichneForm(g, d.formen[a], 340, Y(i), 17); g.schrift(op, 400, Y(i), 38); zeichneForm(g, d.formen[b], 460, Y(i), 17); g.schrift('=', 525, Y(i), 38).schrift(e, 595, Y(i), 40); });
    d.taste = h.zu;
  },
  geheim(s, d, h) {
    const o = merke(d, () => { const wort = aus(WOERTER); let k = zufall(3, 12) * aus([1, -1]); return { wort, k, dreh: 0 }; }), um = (t, n) => [...t].map(b => String.fromCharCode((b.charCodeAt(0) - 65 + n + 52) % 26 + 65)).join(''), geheim = um(o.wort, o.k);
    h.text(480, 84, 'Dreh die Scheibe, bis unten ein Wort steht.', 27, STIL.blei); h.text(480, 138, geheim, 40, STIL.blei); const klar = h.text(480, 352, '', 44), dreh = n => { if (d.ende) return; o.dreh = (o.dreh + n + 26) % 26; klar.setText(um(geheim, o.dreh)); ton({ von: 500 + o.dreh * 12, dauer: .05 }); }; dreh(0); d.klar = () => um(geheim, o.dreh);
    const pruefe = () => { if (d.ende) return; if (d.klar() === o.wort) geloestIn(s, d, h); else s.falsch(); };
    h.schild(270, 246, '‹', () => dreh(-1), 90); h.schild(690, 246, '›', () => dreh(1), 90); h.schild(385, 432, finger ? 'Das ist es' : 'Leertaste: Das ist es', pruefe, 220); h.schild(620, 432, zurueck, h.zu);
    d.zeichne = g => { const x = 480, y = 246; g.lineStyle(3, STIL.blei).fillStyle(0xe6d29a).fillCircle(x, y, 78).strokeCircle(x, y, 78).fillStyle(0xfffdf6).fillCircle(x, y, 50).strokeCircle(x, y, 50); for (let i = 0; i < 26; i += 2) { const a = i / 26 * Math.PI * 2 - Math.PI / 2, b = a - o.dreh / 26 * Math.PI * 2; g.schrift(String.fromCharCode(65 + i), x + Math.cos(a) * 65, y + Math.sin(a) * 65, 17).schrift(String.fromCharCode(65 + i), x + Math.cos(b) * 38, y + Math.sin(b) * 38, 15, STIL.kuli); } };
    d.taste = c => { if (c === 'ArrowRight') dreh(1); if (c === 'ArrowLeft') dreh(-1); if (ok(c)) pruefe(); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  morse(s, d, h) {
    const o = merke(d, () => ({ wort: mische(Object.keys(MORSE)).slice(0, 3).join('') })), B = Object.keys(MORSE), X = i => 300 + i % 3 * 180, Y = i => 262 + Math.floor(i / 3) * 78; let vor = [], zeit = .6, da = ''; d.wahl = 0; d.hell = false;
    const spiel = () => { vor = [...o.wort].flatMap(b => [...[...MORSE[b]].flatMap(z => [[true, z === '.' ? .18 : .55], [false, .2]]), [false, .75]]); zeit = .5; d.hell = false; }, eingabe = h.text(590, 158, '', 44);
    const zeig = () => eingabe.setText([0, 1, 2].map(i => da[i] ?? '_').join(' '));
    const druck = i => { if (d.ende) return; d.wahl = i; if (B[i] !== o.wort[da.length]) { da = ''; s.falsch(); spiel(); } else { da += B[i]; ton({ von: 600 + da.length * 100, dauer: .1 }); if (da.length === 3) geloestIn(s, d, h); } zeig(); };
    d.tick = dt => { if (d.ende || !(vor.length || d.hell)) return; if ((zeit -= dt) > 0) return; const n = vor.shift(); const alt = d.hell; d.hell = !!n?.[0]; zeit = n?.[1] ?? 0; if (d.hell) ton({ von: 170, bis: 120, dauer: n[1], form: 'square', laut: .08 }); if (alt !== d.hell) s.dialogNeu(); };
    h.text(480, 78, 'Drei Buchstaben: kurz und lang geklopft.', 28, STIL.blei); B.forEach((b, i) => { h.knopf(X(i), Y(i), 172, 68, () => druck(i)); h.text(X(i) - 54, Y(i), b, 34); }); zeig(); d.stand = () => da.length;
    h.schild(370, 432, 'Noch mal', spiel, 170); h.schild(600, 432, zurueck, h.zu); spiel();
    d.zeichne = g => { g.lineStyle(3, STIL.blei).fillStyle(d.hell ? STIL.marker : 0x8f8f8c).fillCircle(400, 158, 34).strokeCircle(400, 158, 34); B.forEach((b, i) => { g.lineStyle(i === d.wahl && !finger ? 5 : 2.5, STIL.kuli).strokeRoundedRect(X(i) - 83, Y(i) - 33, 166, 66); let x = X(i) - 24; g.fillStyle(STIL.blei); for (const z of MORSE[b]) { const l = z === '.' ? 9 : 26; g.fillRect(x, Y(i) - 4, l, 9); x += l + 9; } }); };
    d.taste = c => { raster(d, c, 3, 6); if (/^Key[A-Z]$/.test(c) && B.includes(c[3])) druck(B.indexOf(c[3])); if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  raeder(s, d, h) {                                // auf drei Stifte Zahnräder stecken, die genau ineinandergreifen
    const R = g => 16 + g * 9, o = merke(d, () => { let l; do l = Array.from({ length: 5 }, () => zufall(1, 4)); while (new Set(l).size < 3); return { l, da: [l[0], 0, 0, 0, l[4]] }; });
    const P = [[0, 250]]; for (let i = 1; i < 5; i++) { const a = R(o.l[i - 1]) + R(o.l[i]), y = i % 2 ? .42 : -.42; P.push([P[i - 1][0] + Math.cos(y) * a, P[i - 1][1] + Math.sin(y) * a]); } const mitte = 480 - P[4][0] / 2; P.forEach(p => p[0] += mitte); d.P = P; d.wahl = 1; let t = 0;
    const passt = i => !o.da[i] || !o.da[i + 1] ? 0 : Math.sign(o.da[i] + o.da[i + 1] - o.l[i] - o.l[i + 1]) || 2;       // 1 zu groß, −1 zu klein, 2 genau
    const druck = i => { if (d.ende) return; d.wahl = i; o.da[i] = (o.da[i] + 1) % 5; ton({ von: 250 + o.da[i] * 60, dauer: .08 }); if ([0, 1, 2, 3].every(k => passt(k) === 2)) geloestIn(s, d, h, 1600); };
    d.tick = dt => { if (d.ende && !ruhig) { t += dt; s.dialogNeu(); } };
    h.text(480, 90, 'Tipp auf die Stifte: Jedes Rad muss seine\nNachbarn berühren, ohne sie zu überlappen.', 26, STIL.blei, { align: 'center' }); [1, 2, 3].forEach(i => h.knopf(P[i][0], P[i][1], 78, 90, () => druck(i))); fuss(h, 432, 'Leertaste: Radgröße');
    d.zeichne = g => P.forEach(([x, y], i) => { const v = o.da[i], fest = i === 0 || i === 4; g.lineStyle(i === d.wahl && !finger ? 4 : 2.5, fest ? STIL.blei : [i - 1, i].some(k => passt(k) === 1) ? STIL.rot : STIL.kuli); if (v) maleZahnrad(g, x, y, R(v) - 1, fest ? 0xb7c0cf : 0xd9b45f, (i % 2 ? -t : t) * 40 / R(v)); else g.fillStyle(0xfffdf6).fillCircle(x, y, 9).strokeCircle(x, y, 9); });
    d.taste = c => { if (c === 'ArrowRight') d.wahl = d.wahl % 3 + 1; if (c === 'ArrowLeft') d.wahl = (d.wahl + 1) % 3 + 1; if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  paare(s, d, h) {
    const M = ['stern', 'mond', 'blitz', 'herz', 'kreis', 'dreieck'], o = merke(d, () => ({ k: mische([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]), weg: Array(12).fill(false) })), X = i => 324 + i % 4 * 104, Y = i => 168 + Math.floor(i / 4) * 92; let auf = [], rest = 0; d.wahl = 0; d.offen = () => auf;
    const druck = i => { if (d.ende || rest > 0 || o.weg[i] || auf.includes(i)) return; d.wahl = i; auf.push(i); ton({ von: 400 + o.k[i] * 60, dauer: .12 }); if (auf.length < 2) return; if (o.k[auf[0]] === o.k[auf[1]]) { for (const a of auf) o.weg[a] = true; auf = []; ton({ von: 700, bis: 1000, dauer: .2 }); if (o.weg.every(Boolean)) geloestIn(s, d, h); } else rest = .85; };
    d.tick = dt => { if (rest > 0 && (rest -= dt) <= 0) { auf = []; s.dialogNeu(); } }; d.bereit = () => rest <= 0;
    h.text(480, 84, 'Finde alle Paare.', 30, STIL.blei); o.k.forEach((_, i) => h.knopf(X(i), Y(i), 98, 86, () => druck(i))); fuss(h, 440, 'Leertaste: Umdrehen');
    d.zeichne = g => o.k.forEach((v, i) => { const da = o.weg[i] || auf.includes(i); g.lineStyle(i === d.wahl && !finger ? 5 : 2.5, STIL.kuli).fillStyle(o.weg[i] ? STIL.feld : da ? 0xfffdf6 : 0xa8a39a).kasten(X(i) - 44, Y(i) - 38, 88, 76); if (da) { g.lineStyle(3.5, STIL.blei); zeichneForm(g, M[v], X(i), Y(i), 20); } });
    d.taste = c => { raster(d, c, 4, 12); if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  abfahrt(s, d, h) {
    h.text(480, 84, 'Abfahrt', 36, STIL.blei); d.zeiten.forEach((z, i) => h.text(560, 156 + i * 58, z, 34, STIL.blei)); fuss(h, 432, '', finger ? 'Weiter' : 'Leertaste: Weiter');
    d.zeichne = g => d.zeiten.forEach((_, i) => { g.lineStyle(3.5, STIL.kuli); zeichneForm(g, FORMEN[i], 410, 156 + i * 58, 16); g.lineStyle(1.5, STIL.blass).lineBetween(340, 185 + i * 58, 640, 185 + i * 58); }); d.taste = h.zu;
  }
});
