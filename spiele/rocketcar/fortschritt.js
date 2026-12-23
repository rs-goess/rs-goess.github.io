// Fortschritt: Medaillen je Welt, Schrottpunkte, gekaufte Fahrzeuge und Anhänger, Tuning, Messbrille.
const STUFEN = ['Bronze', 'Silber', 'Gold'], STUFENFARBE = [0xB9703C, 0xB4BDC9, 0xE3B23A], LEERFARBE = 0x8F8C82;
const HEIL = 30;                                           // „Heil“ heißt unter 30 % Schaden

// Ziele je Welt (Bronze, Silber, Gold). ab = so viele Medaillen öffnen die Welt. feld = Mitte des Zielfelds in m, ziel = erlaubter Abstand.
const ZIELE = {
  Berge: { ab: 0, punkte: [350, 550, 800], heil: [250, 380, 520], schrott: [60, 90, 115], feld: 350, ziel: [40, 20, 8] },
  'Wüste': { ab: 3, punkte: [350, 550, 800], heil: [220, 350, 480], schrott: [60, 90, 115], feld: 320, ziel: [40, 20, 8] },
  Eis: { ab: 7, punkte: [700, 1000, 1400], heil: [650, 950, 1250], schrott: [50, 80, 110], feld: 750, ziel: [60, 30, 12] },
  Mond: { ab: 18, punkte: [500, 900, 1250], heil: [400, 750, 1050], schrott: [50, 80, 110], feld: 500, ziel: [60, 30, 12] },
  Kinderzimmer: { ab: 12, punkte: [350, 550, 800], heil: [220, 330, 440], schrott: [60, 90, 115], feld: 320, ziel: [40, 20, 8] }
};
const AUFTRAEGE = [
  { id: 'punkte', name: 'Punkte', text: 'Weite, Schaden, Saltos und Ringe zählen zusammen', wert: e => e.punkte, zeig: z => `${z}`, lang: z => `${z} Punkte`, fehlt: d => `Noch ${d} ${d === 1 ? 'Punkt' : 'Punkte'}` },
  { id: 'heil', name: 'Heil', text: `Weit kommen, aber unter ${HEIL} % Schaden`, wert: e => e.schaden < HEIL ? e.weite : 0, zeig: (z, w) => `${z} ${w.einheit}`, lang: (z, w) => `${z} ${w.einheit}`, fehlt: (d, w) => `Heil gelandet: noch ${d} ${w.einheit}` },
  { id: 'schrott', name: 'Schrott', text: 'Möglichst viel kaputt machen, Anhänger zählt mit', wert: e => e.schaden, zeig: z => `${z} %`, lang: z => `${z} % Schaden`, fehlt: d => `Noch ${d} % Schaden` },
  { id: 'ziel', name: 'Zielfeld', text: 'Im markierten Feld liegen bleiben', klein: 1, wert: (e, z) => Math.round(Math.abs(e.weite - z.feld)), zeig: (z, w) => `± ${z} ${w.einheit}`, lang: (z, w) => `höchstens ${z} ${w.einheit} daneben`, fehlt: (d, w) => `Zielfeld: ${d} ${w.einheit} näher` }
];
const TUNING = [
  { id: 'motor', name: 'Motor', text: 'schneller auf der Schanze' },
  { id: 'kraft', name: 'Extra', text: 'mehr Kraft im Flug' },
  { id: 'blech', name: 'Blech', text: 'weniger Schaden' }];
const TUNINGPREIS = [150, 300, 600], MEDAILLENLOHN = [30, 60, 120];

const Fortschritt = {
  stand: (() => {
    const K = 'spiel-rocketcar-fortschritt', leer = { med: {}, schrott: 0, welten: [], fz: [], anh: [], tuning: {}, frei: [], brille: null };
    const zahl = k => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
    try { const da = JSON.parse(localStorage.getItem(K)); if (da) return { ...leer, ...da }; } catch { /* unlesbar: neu aufbauen */ }
    // Spielstand von vor den Medaillen: Alles, was schon benutzt oder verdient war, bleibt offen.
    const alt = Erfolge.stand, best = WELTEN.map((_, i) => zahl('spiel-rocketcar-punkte' + (i ? '-' + i : ''))), fz = FAHRZEUGE.map((_, i) => zahl('spiel-rocketcar-fz-' + i));
    if (!alt.sprung && !best.some(Boolean) && !fz.some(Boolean)) return leer;
    WELTEN.forEach((w, i) => { if (best[i] || alt.welten.includes(w.name)) leer.welten.push(w.name); const n = ZIELE[w.name].punkte.filter(z => best[i] >= z).length; if (n) leer.med[w.name] = { punkte: n }; });
    FAHRZEUGE.forEach((f, i) => { if (fz[i] || alt.fz.includes(f.name)) leer.fz.push(f.name); });
    leer.anh = ANHAENGER.map(a => a.name);                 // Anhänger wurden früher nicht mitgezählt, deshalb bleiben alle
    leer.frei = Object.entries({ Rosa: 3, Badewanne: 6, Gold: 9, Bleistift: 13, 'Fliegendes Sofa': 17, Regenbogen: 22 }).filter(([, ab]) => alt.hat.length >= ab).map(([n]) => n);
    leer.schrott = Math.min(2000, 50 * Math.max(alt.sprung, best.filter(Boolean).length));
    try { localStorage.setItem(K, JSON.stringify(leer)); } catch { /* gilt dann nur bis zum Schließen */ }
    return leer;
  })(),
  sichern() { try { localStorage.setItem('spiel-rocketcar-fortschritt', JSON.stringify(this.stand)); } catch { /* gilt dann nur bis zum Schließen */ } },
  get medaillen() { return Object.values(this.stand.med).reduce((s, m) => s + Object.values(m).reduce((a, b) => a + b, 0), 0); },
  stufe(w, id) { return this.stand.med[w.name]?.[id] ?? 0; },
  inWelt(w) { return AUFTRAEGE.reduce((s, a) => s + this.stufe(w, a.id), 0); },
  weltOffen(w) { return this.stand.welten.includes(w.name) || this.medaillen >= ZIELE[w.name].ab; },
  // Belohnungen für Erfolge: Lacke und Geheimfahrzeuge
  verdient(p) { return !p.ab || p.ab <= Erfolge.zahl || this.stand.frei.includes(p.name); },
  hatFz(t) { return t.ab ? this.verdient(t) : !t.preis || this.stand.fz.includes(t.name); },
  hatAnh(a) { return !a.preis || this.stand.anh.includes(a.name); },
  zahle(preis) { if (this.stand.schrott < preis) return false; this.stand.schrott -= preis; return true; },
  kaufe(t) { if (!this.zahle(t.preis)) return false; (FAHRZEUGE.includes(t) ? this.stand.fz : this.stand.anh).push(t.name); this.sichern(); return true; },
  tuning(t, id) { return this.stand.tuning[t.name]?.[id] ?? 0; },
  tune(t, id) { const n = this.tuning(t, id); if (n > 2 || !this.zahle(TUNINGPREIS[n])) return false; (this.stand.tuning[t.name] ??= {})[id] = n + 1; this.sichern(); return true; },
  getunt(t) { const [m, k, b] = TUNING.map(q => this.tuning(t, q.id)); return { ...t, gas: t.gas * (1 + .04 * m), kraft: t.kraft * (1 + .1 * k), robust: t.robust * (1 + .13 * b) }; },
  get brille() { return this.stand.brille ?? S.art === 'blaupause'; },
  brilleUm() { this.stand.brille = !this.brille; this.sichern(); },

  // Nach jedem Sprung: neue Medaillen, verdiente Schrottpunkte und das nächste Ziel in Reichweite
  nachSprung(e, w) {
    const z = ZIELE[w.name], m = this.stand.med[w.name] ??= {}, zu = WELTEN.filter(q => !this.weltOffen(q)), melden = [];
    let lohn = e.schaden + 5 * e.teile, ziel = null;
    for (const a of AUFTRAEGE) {
      const v = a.wert(e, z), alt = m[a.id] ?? 0, n = z[a.id].filter(q => a.klein ? v <= q : v >= q).length;
      if (n > alt) { m[a.id] = n; for (let i = alt; i < n; i++) lohn += MEDAILLENLOHN[i]; melden.push({ kopf: `${STUFEN[n - 1]} in ${w.name}`, name: a.name, preis: 1 }); }
      const da = m[a.id] ?? 0; if (da > 2 || a.id === 'heil' && !v) continue;
      const d = Math.abs(z[a.id][da] - v), nah = d / (a.klein ? 150 : z[a.id][da]);
      if (!ziel || nah < ziel.nah) ziel = { nah, text: `${a.fehlt(d, w)} bis ${STUFEN[da]}` };
    }
    this.stand.schrott += lohn; this.sichern();
    for (const q of zu) if (this.weltOffen(q)) melden.push({ kopf: 'Neue Welt offen', name: q.name, preis: 1 });
    return { melden, lohn, ziel: ziel?.text ?? `Alle Medaillen in ${w.name} geholt!` };
  }
};

// Vier Felder mit dem nächsten Ziel und einem Streifen in Bronze, Silber, Gold
function medaillenleiste(szene, x, y, b, h, w) {
  const g = szene.add.graphics(), texte = [], bb = (b - 18) / 4;
  AUFTRAEGE.forEach((a, i) => {
    const n = Fortschritt.stufe(w, a.id), x0 = x + i * (bb + 6);
    g.fillStyle(S.ui.papier).fillRect(x0, y, bb, h);
    for (let j = 0; j < 3; j++) g.fillStyle(j < n ? STUFENFARBE[j] : LEERFARBE, j < n ? 1 : .35).fillRect(x0 + j * bb / 3, y + h - 9, bb / 3, 9).lineStyle(1.5, S.ui.stift).strokeRect(x0 + j * bb / 3, y + h - 9, bb / 3, 9);
    g.lineStyle(2, S.ui.stift).strokeRect(x0, y, bb, h);
    texte.push(schrift(szene, x0 + bb / 2, y + h * .22, a.name, 19), schrift(szene, x0 + bb / 2, y + h * .58, n > 2 ? 'Gold!' : a.zeig(ZIELE[w.name][a.id][n], w), 22));
  });
  return { weg: () => { g.destroy(); texte.forEach(t => t.destroy()); } };
}

// Alle Medaillen einer Welt mit Erklärung
class Medaillen extends Phaser.Scene {
  constructor() { super('Medaillen'); }
  create() {
    uiKamera(this, S.ui.grund);
    const w = WELTEN[this.registry.get('wahl').welt], z = ZIELE[w.name], g = this.add.graphics(), zurueck = () => this.scene.start('Garage');
    schrift(this, 24, 44, `${w.name}: ${Fortschritt.inWelt(w)} von 12 Medaillen`, 46, S.ui.aufGrund).setOrigin(0, .5);
    knopf(this, 858, 44, 160, 56, 'Garage', 'gelb', zurueck, 30);
    const h = (H - 100) / 4;
    AUFTRAEGE.forEach((a, i) => {
      const y = 88 + i * h, n = Fortschritt.stufe(w, a.id);
      g.fillStyle(S.ui.papier).fillRect(24, y, 912, h - 12).lineStyle(3, S.ui.stift).strokeRect(24, y, 912, h - 12);
      schrift(this, 42, y + h * .28, a.name, 32).setOrigin(0, .5); schrift(this, 42, y + h * .62, a.text, 21).setOrigin(0, .5);
      z[a.id].forEach((q, j) => {
        const x = 500 + j * 160, da = j < n, m = y + (h - 12) / 2;
        g.fillStyle(da ? STUFENFARBE[j] : LEERFARBE, da ? 1 : .3).fillCircle(x, m - 14, 20).lineStyle(3, S.ui.stift).strokeCircle(x, m - 14, 20);
        if (da) g.lineStyle(5, 0x2E2F33).beginPath().moveTo(x - 9, m - 14).lineTo(x - 2, m - 6).lineTo(x + 10, m - 22).strokePath();
        schrift(this, x, m + 24, a.zeig(q, w), 24);
      });
    });
    this.input.keyboard?.on('keydown', e => ['Escape', 'Space', 'Enter', 'KeyG'].includes(e.code) && !e.repeat && zurueck());
  }
}

class Tuning extends Phaser.Scene {
  constructor() { super('Tuning'); }
  create() {
    uiKamera(this, S.ui.grund);
    const wahl = this.registry.get('wahl'), t = FAHRZEUGE[wahl.fz], g = this.add.graphics(), zurueck = () => this.scene.start('Garage');
    schrift(this, 24, 44, `Tuning: ${t.name}`, 46, S.ui.aufGrund).setOrigin(0, .5);
    schrift(this, 756, 44, `${Fortschritt.stand.schrott} Schrott`, 30, S.ui.aufGrund).setOrigin(1, .5);
    knopf(this, 858, 44, 160, 56, 'Garage', 'gelb', zurueck, 30);
    const f = baueWagen(t, LACKE[wahl.lack ?? 0]); f.x = 480; f.y = 226; zeichne(g, f, 1.1); g.lineStyle(4, S.ui.stift).lineBetween(300, 226, 660, 226);
    const h = (H - 256) / 3;
    TUNING.forEach((q, i) => {
      const y = 244 + i * h, n = Fortschritt.tuning(t, q.id), preis = TUNINGPREIS[n], mitte = y + (h - 10) / 2;
      g.fillStyle(S.ui.papier).fillRect(24, y, 912, h - 10).lineStyle(3, S.ui.stift).strokeRect(24, y, 912, h - 10);
      schrift(this, 42, mitte - 14, q.id === 'kraft' ? t.extra : q.name, 30).setOrigin(0, .5); schrift(this, 42, mitte + 16, q.id === 'kraft' && t.kann === 'schirm' ? 'bremst stärker' : q.text, 21).setOrigin(0, .5);
      for (let j = 0; j < 3; j++) g.fillStyle(j < n ? S.ui.rot : S.ui.grau, j < n ? 1 : .5).fillRect(400 + j * 66, mitte - 16, 56, 32).lineStyle(3, S.ui.stift).strokeRect(400 + j * 66, mitte - 16, 56, 32);
      if (n > 2) schrift(this, 812, mitte, 'Voll ausgebaut', 28);
      else knopf(this, 812, mitte, 220, Math.min(60, h - 24), `${preis} Schrott`, Fortschritt.stand.schrott >= preis ? 'rot' : 'papier', () => this.kaufe(t, q.id), 28).t.setAlpha(Fortschritt.stand.schrott >= preis ? 1 : .55);
    });
    this.input.keyboard?.on('keydown', e => { if (e.repeat) return; if (['Escape', 'Space', 'Enter', 'KeyT'].includes(e.code)) zurueck(); const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0) this.kaufe(t, TUNING[i].id); });
  }
  kaufe(t, id) {
    if (Fortschritt.tune(t, id)) { [420, 560, 740].forEach((v, i) => setTimeout(() => ton({ von: v, dauer: .14 }), i * 70)); this.scene.restart(); }
    else ton({ von: 160, bis: 110, dauer: .15, form: 'square', laut: .06 });
  }
}
