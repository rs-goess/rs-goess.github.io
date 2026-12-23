// Rätsel in Großansicht. Jede Funktion bekommt (s, d, h) und setzt d.zeichne(g), d.taste(code), bei Bedarf d.tick(dt), d.ziehen(x, y).
// h.knopf(x, y, b, h, tun) unsichtbare Fläche, h.schild(x, y, text, tun, breite) beschrifteter Knopf, h.text(...), h.fertig() gelöst, h.zu() schließen.
const FELD = { x: 200, y: 44, b: 560, h: 430 };
const quer = (d, c, n) => { if (c === 'ArrowLeft') d.wahl = (d.wahl + n - 1) % n; if (c === 'ArrowRight') d.wahl = (d.wahl + 1) % n; };
const ok = c => c === 'Space' || c === 'Enter';
const zurueck = finger ? 'Zurück' : 'Esc: Zurück';

// Gewürfelter Weg von links oben nach rechts unten durch 4 × 3 Felder, der Rest ist Zierde: immer lösbar
function kabelweg() {
  for (;;) {
    const M = Array(12).fill(0), da = new Set([0]); let i = 0, von = 8;
    while (i !== 11) {
      const x = i % 4, y = i >> 2, l = [[1, -4, y > 0], [2, 1, x < 3], [4, 4, y < 2], [8, -1, x > 0]].filter(([, u, ok]) => ok && !da.has(i + u)); if (!l.length) break;
      const [zu, u] = aus(l); M[i] = von | zu; von = { 1: 4, 2: 8, 4: 1, 8: 2 }[zu]; i += u; da.add(i);
    }
    if (i !== 11 || von === 2 || da.size < 6 || da.size > 10) continue;
    M[11] = von | 2; return M.map(m => m || aus([5, 3, 3]));
  }
}
// Figuren, die sich in einem Zug zeichnen lassen: höchstens zwei Punkte mit ungerader Linienzahl
const ZUEGE = [
  { name: 'das Haus', P: [[380, 370], [580, 370], [580, 230], [380, 230], [480, 140]], K: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [2, 4]] },
  { name: 'das Boot', P: [[360, 310], [600, 310], [550, 375], [410, 375], [480, 140]], K: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1]] },
  { name: 'den Drachen', P: [[480, 135], [590, 215], [480, 295], [370, 215], [480, 375]], K: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 1], [2, 4], [1, 4], [4, 3]] },
  { name: 'die Sanduhr', P: [[380, 145], [580, 145], [480, 255], [380, 370], [580, 370]], K: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]] },
  { name: 'den Umschlag', P: [[360, 180], [600, 180], [600, 350], [360, 350], [480, 265]], K: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1]] }
];
const DIALOGE = {
  zettel(s, d, h) {
    h.text(480, 235, d.text, 30, STIL.blei, { align: 'center' }); h.schild(480, 420, finger ? 'Weiter' : 'Leertaste: Weiter', h.zu, 220);
    d.zeichne = () => {}; d.taste = h.zu;
  },
  pause(s, d, h) {
    d.wahl = 0;
    const was = [['Weiterspielen', h.zu], ['', () => { Klang.aus = !Klang.aus; ton(); male(); }], ['Raum neu anfangen', () => s.scene.restart({ level: s.level })], ['Figur ändern', () => s.scene.start('Figur')], ['Spielstand', () => Spielstand.oeffnen()], ...(window.Vollbild?.kann ? [[Vollbild.text, () => { h.zu(); Vollbild.schalten(); }]] : [])];
    const X = i => 354 + (i % 2) * 252, Y = i => 176 + Math.floor(i / 2) * 92;
    const texte = was.map(([t, tun], i) => { h.knopf(X(i), Y(i), 240, 78, tun); return h.text(X(i), Y(i), t, 28); });
    const male = () => texte[1].setText(Klang.aus ? 'Ton einschalten' : 'Ton ausschalten');
    male(); h.text(480, 88, 'Pause', 40); let lang = 0; d.tick = dt => { if ((lang += dt) > 60) erfolg('pause'); };
    d.zeichne = g => was.forEach((_, i) => { g.lineStyle(i === d.wahl && !finger ? 5 : 2.5, STIL.kuli).strokeRoundedRect(X(i) - 120, Y(i) - 39, 240, 78); });
    d.taste = c => { if (c === 'ArrowDown') d.wahl = (d.wahl + 1) % was.length; if (c === 'ArrowUp') d.wahl = (d.wahl + was.length - 1) % was.length; if (c === 'Escape' || c === 'KeyP') h.zu(); else if (ok(c)) was[d.wahl][1](); };
  },
  schloss(s, d, h) {
    const X = i => 324 + i * 104; d.wahl = 0; d.wert = [0, 0, 0, 0];
    const ziffern = d.wert.map((_, i) => h.text(X(i), 268, '0', 60, STIL.blei));
    const dreh = (i, um) => { d.wahl = i; d.wert[i] = (d.wert[i] + um + 10) % 10; ziffern[i].setText(d.wert[i]); ton({ von: 600, dauer: .04 }); };
    const pruefe = () => { if (d.wert.join('') === '1234') erfolg('code'); return d.wert.every((w, i) => w === d.loesung[i]) ? h.fertig() : s.falsch(); };
    d.wert.forEach((_, i) => { h.knopf(X(i), 200, 96, 68, () => dreh(i, 1)); h.knopf(X(i), 336, 96, 68, () => dreh(i, -1)); });
    h.text(480, 80, d.titel ?? (d.haeuser ? 'Vom kleinsten zum größten Haus' : 'Zahlenschloss'), 32);
    h.schild(385, 425, finger ? 'Prüfen' : 'Leertaste: Prüfen', pruefe, 220); h.schild(620, 425, zurueck, h.zu);
    d.zeichne = g => d.wert.forEach((_, i) => {
      const x = X(i), w = i === d.wahl && !finger;
      g.lineStyle(2.5, STIL.blei); if (d.haeuser) g.fillStyle(0xd9c3a5).viel(hausForm(x, 156, 30, 24 + i * 8)); else if (d.wort) g.schrift(d.wort[i], x, 142, 28); else zeichneForm(g, (d.formen ?? FORMEN)[i], x, 138, 15);
      g.lineStyle(w ? 5 : 2.5, w ? STIL.kuli : STIL.blei).fillStyle(0xf4efe2).kasten(x - 38, 235, 76, 66);
      g.lineStyle(2, STIL.kuli).fillStyle(STIL.kuli).viel([[x - 20, 222], [x + 20, 222], [x, 192]]).viel([[x - 20, 314], [x + 20, 314], [x, 344]]);
    });
    d.taste = c => {
      quer(d, c, 4); if (c === 'ArrowUp') dreh(d.wahl, 1); if (c === 'ArrowDown') dreh(d.wahl, -1);
      const z = /^(?:Digit|Numpad)(\d)$/.exec(c); if (z) { dreh(d.wahl, +z[1] - d.wert[d.wahl]); d.wahl = Math.min(3, d.wahl + 1); }
      if (ok(c)) pruefe(); if (c === 'Escape') h.zu();
    };
  },
  lichter(s, d, h) {
    const n = d.an.length, sp = d.spalten, R = 34, X = i => 480 + (i % sp - (sp - 1) / 2) * 96, Y = i => (n > sp ? 178 : 262) + Math.floor(i / sp) * 82;
    d.wahl = 0;
    const druck = i => {
      if (d.ende) return; d.wahl = i;
      d.an.forEach((_, k) => { const a = Math.abs(k % sp - i % sp) + Math.abs(Math.floor(k / sp) - Math.floor(i / sp)); if (a < 2) d.an[k] ^= 1; });
      ton({ von: 350 + d.an.filter(Boolean).length * 60, dauer: .1 });
      if (d.an.every(Boolean)) { d.ende = true; s.time.delayedCall(500, h.fertig); }
    };
    h.text(480, 94, 'Bring alle Lampen zum Leuchten.\nJede schaltet auch ihre Nachbarn um.', 27, STIL.blei, { align: 'center' });
    d.an.forEach((_, i) => h.knopf(X(i), Y(i), 90, 80, () => druck(i)));
    if (!finger) h.text(340, 428, 'Leertaste: Drücken', 24); h.schild(finger ? 480 : 620, 428, zurueck, h.zu);
    d.zeichne = g => d.an.forEach((a, i) => g.lineStyle(i === d.wahl && !finger ? 6 : 3, STIL.kuli).fillStyle(a ? STIL.marker : 0xc2bdb0).fillCircle(X(i), Y(i), R).strokeCircle(X(i), Y(i), R));
    d.taste = c => { quer(d, c, n); if (c === 'ArrowDown') d.wahl = (d.wahl + sp) % n; if (c === 'ArrowUp') d.wahl = (d.wahl + n - sp) % n; if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  kabel(s, d, h) {                                 // Kabelstücke drehen: 1 oben, 2 rechts, 4 unten, 8 links
    const sp = 4, M = kabelweg(), G = 82, X = i => 480 + (i % sp - 1.5) * G, Y = i => 180 + Math.floor(i / sp) * G;
    const dreh = m => (m << 1 | m >> 3) & 15;
    const voll = f => { const da = new Set(), los = (i, von) => { if (!(f[i] & von) || da.has(i)) return; da.add(i); const x = i % sp, y = i / sp | 0; if (f[i] & 1 && y > 0) los(i - sp, 4); if (f[i] & 4 && y < 2) los(i + sp, 1); if (f[i] & 2 && x < 3) los(i + 1, 8); if (f[i] & 8 && x > 0) los(i - 1, 2); }; los(0, 8); return da; };
    const fertig = f => voll(f).has(11) && !!(f[11] & 2);
    do d.f = M.map(m => { for (let k = zufall(0, 3); k; k--) m = dreh(m); return m; }); while (voll(d.f).size > 3 || fertig(d.f));
    d.wahl = 0; d.loesung = M;
    const druck = i => { if (d.ende) return; d.wahl = i; d.f[i] = dreh(d.f[i]); ton({ von: 300 + voll(d.f).size * 45, dauer: .06 }); if (fertig(d.f)) { d.ende = true; s.time.delayedCall(600, h.fertig); } };
    h.text(480, 90, finger ? 'Tipp auf die Kabel, bis der Strom rechts ankommt.' : 'Dreh die Kabel, bis der Strom rechts ankommt.', 27, STIL.blei);
    M.forEach((_, i) => h.knopf(X(i), Y(i), G - 2, G - 2, () => druck(i)));
    if (!finger) h.text(340, 432, 'Leertaste: Drehen', 24); h.schild(finger ? 480 : 620, 432, zurueck, h.zu);
    d.zeichne = g => {
      const da = voll(d.f);
      g.lineStyle(8, STIL.marker).lineBetween(X(0) - 82, Y(0), X(0) - 42, Y(0)).lineStyle(8, d.ende ? STIL.marker : STIL.blass).lineBetween(X(3) + 42, Y(11), X(3) + 82, Y(11));
      d.f.forEach((m, i) => {
        const x = X(i), y = Y(i);
        g.lineStyle(i === d.wahl && !finger ? 4 : 1.5, i === d.wahl && !finger ? STIL.kuli : STIL.blass).fillStyle(0xf4efe2).kasten(x - 38, y - 38, 76, 76);
        for (const [b, u, v] of [[1, 0, -38], [2, 38, 0], [4, 0, 38], [8, -38, 0]]) if (m & b) { g.lineStyle(11, STIL.kuli).lineBetween(x, y, x + u, y + v); if (da.has(i)) g.lineStyle(5, STIL.marker).lineBetween(x, y, x + u, y + v); }
      });
    };
    d.taste = c => { quer(d, c, 12); if (c === 'ArrowDown') d.wahl = (d.wahl + sp) % 12; if (c === 'ArrowUp') d.wahl = (d.wahl + 12 - sp) % 12; if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  trommeln(s, d, h) {
    const X = i => 312 + i * 112, T = [262, 330, 392, 523], F = [0xc98f7f, 0x86a06c, 0x7f93ad, 0xd9b45f];
    let vor = null, dran = 0, n = 3; d.wahl = 0; d.hell = -1;            // erst 3, dann 4, dann 5 Schläge
    const schlag = i => { d.hell = i; d.rest = .28; ton({ von: T[i], bis: T[i] * .8, dauer: .3, laut: .25 }); s.dialogNeu(); };
    const titel = h.text(480, 92, '', 29, STIL.blei);
    const spiel = () => { vor = 0; d.warte = .5; dran = 0; titel.setText(`Hör gut zu: ${n} Schläge`); };
    const druck = i => {
      if (vor !== null || d.ende) return; d.wahl = i; schlag(i);
      if (i !== d.folge[dran]) { s.patzer = true; s.falsch(); s.time.delayedCall(700, () => s.dialog === d && spiel()); return void (vor = 99); }
      if (++dran === n) { if (n === d.folge.length) { d.ende = true; if (!s.patzer) erfolg('trommel'); titel.setText('Genau so!'); s.time.delayedCall(500, h.fertig); } else { n++; vor = 99; s.time.delayedCall(700, () => s.dialog === d && spiel()); } }
    };
    d.tick = dt => {
      if (d.hell >= 0 && (d.rest -= dt) <= 0) { d.hell = -1; s.dialogNeu(); }
      if (vor === null || vor === 99 || (d.warte -= dt) > 0) return;
      if (vor < n) { schlag(d.folge[vor++]); d.warte = .55; } else { vor = null; titel.setText('Jetzt du!'); }
    };
    d.bereit = () => vor === null; d.schritte = () => n;
    d.folge.slice(0, 4).forEach((_, i) => h.knopf(X(i), 260, 108, 190, () => druck(i)));
    h.schild(370, 425, 'Noch mal hören', () => { if (vor === null && !d.ende) { s.patzer = true; spiel(); } }, 200); h.schild(610, 425, zurueck, h.zu);
    d.zeichne = g => [70, 92, 114, 136].forEach((l, i) => {
      const x = X(i), y = 340 - l, an = d.hell === i;
      g.lineStyle(i === d.wahl && !finger ? 5 : 2.5, STIL.kuli).fillStyle(F[i]).viel([[x - 44, y], [x + 44, y], [x + 34, 345], [x - 34, 345]]).fillStyle(an ? STIL.marker : 0xf1ead8).fillEllipse(x, y, 90, an ? 34 : 28).strokeEllipse(x, y, 90, an ? 34 : 28);
      if (an) for (let a = -2.6; a < -.4; a += .5) g.lineBetween(x + Math.cos(a) * 54, y + Math.sin(a) * 28, x + Math.cos(a) * 70, y + Math.sin(a) * 42);
    });
    d.taste = c => { quer(d, c, 4); const z = /^Digit([1-4])$/.exec(c); if (z) druck(+z[1] - 1); if (ok(c)) druck(d.wahl); if (c === 'Escape') h.zu(); };
    spiel();
  },
  waage(s, d, h) {
    const X = i => 304 + i * 88; d.wahl = 0; d.drauf = d.steine.map(() => 0); d.schief = -1;
    const ziel = () => Phaser.Math.Clamp((d.steine.reduce((a, g, i) => a + g * d.drauf[i], 0) - d.ziel) / 14, -1, 1);
    const druck = i => { if (d.ende) return; d.wahl = i; d.drauf[i] ^= 1; if (d.drauf.every(Boolean)) erfolg('steine'); ton({ von: 260 - d.steine[i] * 12, bis: 140, dauer: .12, laut: .2 }); if (ziel() === 0) { d.ende = true; s.time.delayedCall(900, h.fertig); } };
    d.tick = dt => { const z = ziel(); if (Math.abs(z - d.schief) > .004) { d.schief += (z - d.schief) * Math.min(1, dt * 6); if (Math.abs(z - d.schief) <= .004) d.schief = z; s.dialogNeu(); } };
    h.text(480, 80, 'Bring die Waage ins Gleichgewicht.', 29, STIL.blei);
    d.steine.forEach((_, i) => h.knopf(X(i), 362, 86, 78, () => druck(i)));
    if (!finger) h.text(340, 440, 'Leertaste: Stein auflegen', 24); h.schild(finger ? 480 : 620, 440, zurueck, h.zu);
    const stein = (g, x, y, w) => { const r = 9 + w * 2.1; g.lineStyle(2.5, STIL.kuli).fillStyle(0xa8a39a).viel([[x - r, y], [x - r * .8, y - r * .9], [x - r * .2, y - r * 1.3], [x + r * .6, y - r * 1.1], [x + r, y - r * .3], [x + r * .8, y]]); };
    d.zeichne = g => {
      const k = d.schief * 34, L = [350, 172 - k], R = [610, 172 + k];
      g.lineStyle(4, STIL.blei).lineBetween(480, 304, 480, 160).lineBetween(430, 306, 530, 306).lineBetween(...L, ...R);
      for (const [x, y] of [L, R]) g.lineStyle(2, STIL.blei).lineBetween(x, y, x - 50, y + 84).lineBetween(x, y, x + 50, y + 84).fillStyle(0xd9b45f).viel([[x - 62, y + 84], [x + 62, y + 84], [x + 40, y + 98], [x - 40, y + 98]]);
      g.lineStyle(2.5, STIL.blei).fillStyle(0x8fb8b0).viel([[L[0] - 24, L[1] + 62], [L[0] - 12, L[1] + 44], [L[0] + 12, L[1] + 44], [L[0] + 24, L[1] + 62], [L[0], L[1] + 83]]).lineBetween(L[0] - 24, L[1] + 62, L[0] + 24, L[1] + 62);
      let x = R[0] - 44; d.steine.forEach((w, i) => { const r = 9 + w * 2.1; if (d.drauf[i]) { stein(g, x + r * .8, R[1] + 84, w); x += r * 1.1; } else stein(g, X(i), 392, w); if (i === d.wahl && !finger) g.lineStyle(3, STIL.kuli).strokeRect(X(i) - 40, 326, 80, 74); });
    };
    d.taste = c => { quer(d, c, 5); if (ok(c)) druck(d.wahl); if (c === 'Escape' && !d.ende) h.zu(); };
  },
  strich(s, d, h) {                                // Figur in einem Zug, ohne eine Linie doppelt
    const { P, K, name } = d.zug ?? (d.zug = aus(ZUEGE)); d.kanten = K;
    d.weg = []; d.punkte = P;
    const frei = (a, b) => { const i = K.findIndex(k => k.includes(a) && k.includes(b)); return i >= 0 && !d.weg.some((p, n) => n && p !== d.weg[n - 1] && K[i].includes(p) && K[i].includes(d.weg[n - 1])); };
    const zu = i => {
      if (d.ende) return; const l = d.weg.at(-1);
      if (l === i) return; if (l !== undefined && !frei(l, i)) return;
      d.weg.push(i); ton({ form: 'rauschen', dauer: .1, laut: .08 }); ton({ von: 380 + d.weg.length * 45, dauer: .07 }); s.dialogNeu();
      if (d.weg.length === K.length + 1) { d.ende = true; if (!s.abgesetzt) erfolg('zug'); s.time.delayedCall(700, h.fertig); } else if (P.every((_, j) => j === i || !frei(i, j))) { s.abgesetzt = true; hinweis.setText('Sackgasse. Fang noch mal an.').setColor(css(F(STIL.rot))); }
    };
    const neu = () => { if (d.ende) return; if (d.weg.length > 1) s.abgesetzt = true; d.weg = []; hinweis.setText(satz).setColor(css(F(STIL.blei))); s.dialogNeu(); };
    const satz = `Zeichne ${name} in einem Zug, keine Linie doppelt.`, hinweis = h.text(480, 82, satz, 27, STIL.blei);
    d.ziehen = (x, y) => { d.finger = [x, y]; const i = P.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 34); if (i >= 0) zu(i); };
    h.schild(385, 432, 'Neu anfangen', neu, 200); h.schild(620, 432, zurueck, h.zu);
    if (!finger) P.forEach(([x, y], i) => h.text(x + (x < 480 ? -34 : 34), y, i + 1, 22, STIL.blass));
    d.zeichne = g => {
      g.lineStyle(2, STIL.blass, .7); K.forEach(([a, b]) => g.lineBetween(...P[a], ...P[b]));
      g.lineStyle(6, STIL.kuli); d.weg.forEach((p, i) => i && g.lineBetween(...P[d.weg[i - 1]], ...P[p]));
      P.forEach(([x, y], i) => g.lineStyle(3, STIL.kuli).fillStyle(d.weg.at(-1) === i ? STIL.marker : 0xf4efe2).fillCircle(x, y, 15).strokeCircle(x, y, 15));
    };
    d.taste = c => { const z = /^Digit([1-5])$/.exec(c); if (z) zu(+z[1] - 1); if (c === 'Backspace') neu(); if (c === 'Escape' && !d.ende) h.zu(); };
  }
};
