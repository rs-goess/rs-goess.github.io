// Fahrphysik und Rennregeln ohne Grafik. Läuft im Browser und zum Testen auch in Node.
// Einheiten: Pixel und Sekunden, y zeigt nach unten. 26 Pixel stehen für 1 Meter.
const WERTE = {
  // Welt und Moped
  schwerkraft: 720, schritt: 1 / 120, pxProMeter: 26,
  radX: 44, radY: 20, radius: 18, traegheit: 2200,
  feder: 95, daempfung: 9, federweg: 16, kippDaempfung: 1.6,
  // Kippen: Knöpfe in der Luft und am Boden, dazu der leichte Zug durch Gas und Bremse in der Luft
  kippen: 19, kippenBoden: 9, kippenGas: 8,
  // Landung: ab dieser Flugzeit zählt sie. Bis zum ersten Winkel sauber (Stoß nach vorn), ab dem zweiten schief (kostet Tempo)
  landungAb: .3, sauber: .17, schief: .42, landeStoss: 55, landeBremse: .3,
  // Boost: Schub, Dauer, Ladungen am Start und höchstens, Gewinn je Flasche und Salto
  boostKraft: 400, boostDauer: 1.2, boostStart: 1, boostMax: 3, boostFlasche: .34, boostSalto: 1, saltoGeld: 10,
  // Tarnung: so lange dauert das Verstecken, so lange die Kontrolle
  tarnZeit: .9, kontrolle: 2.6,
  // Ausdauer
  ausdauer: 100, verbrauchGas: 10, verbrauchRollen: -2.5, flasche: 25, flaschenAbstand: 1250,
  // Gegner: Zuwachs je Sieg auf dieser Strecke, höchstens so viel mehr
  gegnerPlus: 10, gegnerMehr: 165,
  // Gegner: Patzer je Rennen, so stark gleicht er Abstand aus. Windschatten: Reichweite und Schub
  patzer: 3, gummi: .22, schattenVon: 90, schattenBis: 430, schattenSchub: 70,
  // Polizei: Einsatz irgendwo zwischen diesen Anteilen der Strecke, Startabstand, Tempo, Dauer
  polizeiAb: [.22, .5], polizeiAbstand: 560, polizeiPlus: 7, polizeiMehr: 90, polizeiDauer: 14,
  // Kontrolle voraus: so weit vorher steht das Schild
  kontrollSchild: 200 * 26,
  // Spezi im Sprungbogen: kleinere Portion, dafür viele. Im Rennen für die Ausdauer, auf der Endlostour gibt ein ganzer Bogen einen Boost
  bogenBoost: .12, bogenAusdauer: 7, tourBoost: .2,
  // Endlostour: Tank je Sekunde mit und ohne Gas, Abstand der Kanister am Anfang und später, Hüpfer
  tankGas: 3.6, tankRollen: 1.3, tankMehr: .25, kanisterErster: 4200, kanisterAb: 5000, kanisterBis: 6300, huepfen: 215, huepfPause: 1, meterProEuro: 10, kanisterGeld: 5,
  // Gegenwind und Meilensteine
  gegenwind: 85, meilenstein: 1000,
  // Geld
  sieg: 100, siegPlus: 10, niederlage: 30, strafe: 40, preise: [80, 160, 300]
};
// Mopeds: DDR Flitzer steht auf dem Bogen, die beiden anderen Namen sind ergänzt. teil = Aufschlag auf Tuningpreise
const MOPEDS = {
  flitzer: { name: 'DDR Flitzer', text: 'Dein erstes Moped', preis: 0, teil: 1, kraft: 420, vmax: 520, haft: .8, weich: 1, kipp: 1 },
  ziege: { name: 'Bergziege', text: 'Klettert und landet weich', preis: 600, teil: 1.5, kraft: 500, vmax: 545, haft: 1.05, weich: 1.4, kipp: .85 },
  falke: { name: 'Nachtfalke', text: 'Das schnellste von allen', preis: 1500, teil: 2, kraft: 510, vmax: 640, haft: .9, weich: 1.1, kipp: 1 }
};
// huegel = Höhe der Hügel, rampe = Höhe der Schanzen, geld = Preisgeld-Faktor, ab = Level
const STRECKEN = {
  dorf: { name: 'Dorfstraße', text: 'Sanfte Hügel am Nachmittag', ab: 1, laenge: 20000, huegel: .65, steil: .56, rampe: 70, gegner: 400, polizei: 395, geld: 1, zeit: 42, landungen: 4 },
  feld: { name: 'Feldweg', text: 'Rennen in den Sonnenuntergang', ab: 2, laenge: 22000, huegel: .85, steil: .55, rampe: 82, gegner: 385, polizei: 390, geld: 1.5, zeit: 47, landungen: 5 },
  bruch: { name: 'Steinbruch', text: 'Steil und mitten in der Nacht', ab: 4, laenge: 23000, huegel: 1, steil: .55, rampe: 96, gegner: 362, polizei: 385, geld: 2.2, zeit: 50, landungen: 6 }
};
// Die Endlostour ist für alle dieselbe Strecke, damit man Rekorde vergleichen kann.
const ENDLOS = { name: 'Endlostour', laenge: Infinity, saat: 1974 };
const TEILE = {
  motor: { name: 'Motor', wirkung: 'mehr Tempo' },
  reifen: { name: 'Reifen', wirkung: 'mehr Halt am Berg' },
  federung: { name: 'Federung', wirkung: 'weichere Landung' }
};
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));

// Boden als Höhenliste alle 20 Pixel, dazwischen gerade Stücke.
class Strecke {
  // zufall: Hügel und Schanzen liegen in jedem Rennen etwas anders
  constructor(art = STRECKEN.dorf, zufall = () => .5) {
    const laenge = art.laenge, f = [0, 1, 2].map(() => (zufall() - .5) * 5);
    this.laenge = laenge; this.dx = 20; this.start = -1200; this.y = [];
    this.rampen = [];
    for (let x = 1900, i = 0; x < laenge - 900; x += [1500, 1900, 1250][i++ % 3]) this.rampen.push({ x: x + (zufall() - .5) * 360, h: (art.rampe + 40 * x / laenge) * (.88 + zufall() * .3) });
    for (let x = this.start; x <= laenge + 1600; x += this.dx) {
      const an = klemme((x - 300) / 900, 0, 1) * klemme((laenge - x) / 500, 0, 1);
      const steil = art.huegel + .3 * klemme(x / laenge, 0, 1);
      let y = Math.sin(x / 410 + f[0]) * 62 + Math.sin(x / 173 + 1 + f[1]) * 20 + Math.sin(x / 1130 + f[2]) * 80;
      // Sprungschanzen: lange Auffahrt, kurze Kante. Werden zum Ziel hin höher.
      for (const r of this.rampen) {
        const k = x - r.x;
        if (k > -340 && k <= 0) y -= r.h * ((k + 340) / 340) ** 1.6;
        else if (k > 0 && k < 90) y -= r.h * (1 - k / 90) ** 2;
      }
      this.y.push(Math.max(420 + y * an * steil, (this.y.at(-1) ?? 420) - this.dx * art.steil));   // nicht steiler, als das erste Moped schafft
    }
  }
  hoehe(x) {
    const f = klemme((x - this.start) / this.dx, 0, this.y.length - 1.001), i = Math.floor(f);
    return this.y[i] + (this.y[i + 1] - this.y[i]) * (f - i);
  }
  steigung(x) { return (this.hoehe(x + 14) - this.hoehe(x - 14)) / 28; }
}

// Endlose Strecke: wächst beim Fahren nach vorn. Hügel und Schanzen werden langsam größer.
class Endlosstrecke {
  constructor() {
    Object.assign(this, { laenge: Infinity, dx: 20, start: -1200, y: [], rampen: [] });
    let n = ENDLOS.saat; this.wuerfel = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647;
    this.wachsen(4000);
  }
  wachsen(bis) {
    const schwer = x => 1 - Math.exp(-Math.max(0, x) / 45000);
    for (let x = this.start + this.y.length * this.dx; x <= bis; x += this.dx) {
      for (let l; (l = this.rampen.at(-1)?.x ?? 0) < x + 1500;) { const x1 = l ? l + 1500 + this.wuerfel() * 700 : 1900; const nr = this.rampen.length; this.rampen.push({ x: x1, h: 72 + 62 * schwer(x1) + this.wuerfel() * 16, loch: x1 > 80000 && nr % 4 !== 2 && nr % 3 ? 800 : 0 }); }
      let ruhe = 1, y = 0;
      for (let i = this.rampen.length - 1; i >= 0 && this.rampen[i].x > x - 900; i--) {
        const k = x - this.rampen[i].x, h = this.rampen[i].h;
        if (k > -340 && k <= 0) y -= h * ((k + 340) / 340) ** 1.7; else if (k > 0 && k < 90) y -= h * (1 - k / 90) ** 2;
        ruhe = Math.min(ruhe, .5 + .5 * klemme((k < 0 ? -k - 300 : k - 350) / 300, 0, 1));   // um die Schanzen herum flacher
      }
      // Schlaglöcher ab 3 km, mit Schild davor
      if (x > 78000) for (const q of this.rampen) { if (q.x < x - 900) continue; if (q.x > x + 1500) break; if (q.loch) { const d = Math.abs(x - q.x + q.loch); if (d < 55) y += 20 * Math.cos(d / 55 * 1.5708); } }
      y += (Math.sin(x / 410) * 62 + Math.sin(x / 173 + 1) * 20) * ruhe * (.6 + .5 * schwer(x)) + Math.sin(x / 1130) * 80;
      // nie steiler bergauf, als das erste Moped ohne Tuning schafft
      this.y.push(Math.max(420 + y * klemme((x - 300) / 900, 0, 1), (this.y.at(-1) ?? 420) - this.dx * .52));
    }
  }
  hoehe(x) {
    if (x > this.start + (this.y.length - 3) * this.dx) this.wachsen(x + 2000);
    const f = Math.max(0, (x - this.start) / this.dx), i = Math.floor(f);
    return this.y[i] + (this.y[i + 1] - this.y[i]) * (f - i);
  }
  steigung(x) { return (this.hoehe(x + 14) - this.hoehe(x - 14)) / 28; }
  // Gegenwind: ab 3 km weht er in jedem vierten Stück zwischen zwei Schanzen, 0 bis 1
  wind(x) {
    if (x < 78000) return 0;
    const i = this.rampen.findIndex(q => q.x > x); if (i < 1 || i % 4 !== 2) return 0;
    const a = this.rampen[i - 1].x + 350, b = this.rampen[i].x - 500; return klemme(Math.min(x - a, b - x) / 120, 0, 1);
  }
}
// Flugbahn eines Mopeds, das eine Schanze mit diesem Tempo nimmt. Daraus entstehen die Bögen aus Flaschen und die Plätze der Kanister.
function flugbahn(s, kante, tempo) {
  const m = new Moped(s, { motor: 0, reifen: 3, federung: 1 }), bahn = [];
  m.x = kante - 400; m.a = Math.atan(s.steigung(m.x)); m.y = s.hoehe(m.x) - 34; m.vx = tempo; m.vy = tempo * Math.tan(m.a);
  for (let t = 0; t < 4; t += WERTE.schritt) {
    if (!bahn.length) { const k = tempo / Math.hypot(m.vx, m.vy); m.vx *= k; m.vy *= k; }
    const d = m.a - Math.atan(s.steigung(m.x + m.vx * .3));
    if (m.schritt(WERTE.schritt, { vor: d < -.15, zurueck: d > .15 })) break;
    if (m.boden ? bahn.length > 12 : m.x > kante - 30) { if (m.boden) break; bahn.push({ x: m.x, y: m.y - 15 }); }
  }
  return bahn;
}

// Fangfläche des n-ten Kanisters: wird bis etwa 3 km enger
const fang = n => { const k = 1 - .4 * klemme((n - 3) / 9, 0, 1); return { x: 58 * k, y: 64 * k }; };
// Kommt das erste Moped ohne Tuning mit einem Boost an diesen Platz hinter der Schanze?
function schaffbar(s, kante, p, f) {
  for (const ab of [650, 500, 380, 260, 150]) {
    const m = new Moped(s, { motor: 0, reifen: 0, federung: 0 }); let boost = 1;
    m.x = kante - 1300; m.a = Math.atan(s.steigung(m.x)); m.y = s.hoehe(m.x) - 34; m.vx = 230;
    for (let t = 0; t < 14 && m.x < p.x + 60; t += WERTE.schritt) {
      if (boost && kante - m.x < ab) { boost = 0; m.boost = WERTE.boostDauer; }
      m.boost = Math.max(0, m.boost - WERTE.schritt);
      const d = m.a + m.w * .22 - Math.atan(s.steigung(m.x + Math.max(60, m.vx * .35)));
      if (m.schritt(WERTE.schritt, { gas: true, vor: d < -.12, zurueck: d > .12 })) break;
      if (Math.abs(p.x - m.x) < f.x * .85 && Math.abs(p.y - (m.y - 15)) < f.y * .85) return true;
    }
  }
  return false;
}

class Moped {
  constructor(strecke, tuning, art = MOPEDS.flitzer) {
    this.s = strecke;
    this.art = art; this.tuning = tuning; this.boost = 0;
    this.einstellen(tuning);
    Object.assign(this, { x: 0, vx: 0, vy: 0, a: 0, w: 0, druck: [0, 0], auf: [true, true], N: [0, 0], T: [0, 0], boden: false, dreh: 0 });
    this.y = strecke.hoehe(0) - WERTE.radY - WERTE.radius + 4;
  }
  einstellen(t) {
    const a = this.art;
    this.kraft = a.kraft + t.motor * 55; this.vmax = a.vmax + t.motor * 60;
    this.haft = a.haft + t.reifen * .14; this.weich = a.weich + t.federung * .3; this.kipp = a.kipp;
  }
  punkt(lx, ly) {
    const c = Math.cos(this.a), s = Math.sin(this.a);
    return { x: this.x + lx * c - ly * s, y: this.y + lx * s + ly * c };
  }
  huepfen() { const c = Math.cos(this.a), s = Math.sin(this.a); this.vx += s * WERTE.huepfen; this.vy -= c * WERTE.huepfen; }
  schritt(dt, { gas, bremse, vor, zurueck } = {}) {
    const W = WERTE;
    let fx = 0, fy = W.schwerkraft, m = 0;
    this.boden = false; this.stoss = 0;
    for (const i of [0, 1]) {                          // 0 = hinten, 1 = vorn
      const p = this.punkt(i ? W.radX : -W.radX, W.radY);
      const st = this.s.steigung(p.x), n = Math.hypot(1, st), nx = st / n, ny = -1 / n, tx = 1 / n, ty = st / n;
      const tief = (p.y + W.radius - this.s.hoehe(p.x)) / n;
      this.druck[i] = klemme(tief, 0, W.federweg); this.auf[i] = tief > 0; this.N[i] = this.T[i] = 0;
      if (tief <= 0) continue;
      this.boden = true;
      const rx = p.x - this.x, ry = p.y - this.y;
      const vx = this.vx - this.w * ry, vy = this.vy + this.w * rx;
      const vn = vx * nx + vy * ny, vt = vx * tx + vy * ty;
      const hart = Math.max(0, tief - W.federweg) * W.feder * 5;
      const N = Math.max(0, W.feder * tief + hart - W.daempfung * this.weich * vn);
      this.stoss = Math.max(this.stoss, -vn);
      let T = -vt * .12;                               // Rollwiderstand
      if (gas && !i) T += this.kraft * Math.max(0, 1 - vt / this.vmax);
      if (bremse) T -= vt > 8 ? 380 : vt > -110 ? 150 : 0;  // im Stand langsam rückwärts
      T = klemme(T, -this.haft * N, this.haft * N);
      this.N[i] = N; this.T[i] = T;
      const Fx = nx * N + tx * T, Fy = ny * N + ty * T;
      fx += Fx; fy += Fy;
      m += rx * ny * N - ry * nx * N + (rx * ty - ry * tx) * T * .45;
    }
    if (this.boost > 0) { fx += Math.cos(this.a) * W.boostKraft; fy += Math.sin(this.a) * W.boostKraft; }
    const kipp = (vor ? 1 : 0) - (zurueck ? 1 : 0), zug = (bremse ? 1 : 0) - (gas ? 1 : 0);
    let dw = m / W.traegheit - this.w * W.kippDaempfung * (this.boden ? 2 : 1);
    dw += this.boden ? kipp * W.kippenBoden : (kipp * W.kippen + zug * W.kippenGas) * this.kipp;
    this.vx += fx * dt; this.vy += fy * dt; this.w = klemme(this.w + dw * dt, -6, 6);
    this.x += this.vx * dt; this.y += this.vy * dt; this.a += this.w * dt;
    this.dreh += this.vx * dt / W.radius;
    const kopf = this.punkt(-6, -58);
    return kopf.y > this.s.hoehe(kopf.x);              // true = Überschlag
  }
}

// Fahrer ohne eigene Physik: folgt dem Boden, bergauf langsamer, bergab schneller.
class Verfolger {
  constructor(strecke, x, tempo) { Object.assign(this, { s: strecke, x, tempo, v: 0, a: 0 }); this.y = strecke.hoehe(x); }
  schritt(dt) {
    const ziel = this.tempo * klemme(1 + this.s.steigung(this.x) * .55, .6, 1.3);
    this.v += klemme(ziel - this.v, -400 * dt, 300 * dt);
    this.x += this.v * dt; this.legen();
  }
  // Der Gegner: gleicht großen Abstand etwas aus, bremst sich bei einem Patzer aus, gibt im letzten Drittel alles
  rennen(dt, ich, laenge) {
    const W = WERTE, d = ich - this.x, schluss = this.x > laenge * .67;
    if (this.patzer?.length && this.x > this.patzer[0]) { this.patzer.shift(); this.wackelt = 1.5; }
    this.wackelt = Math.max(0, (this.wackelt ?? 0) - dt);
    const t = this.tempo; this.tempo = t * (1 + klemme(d / 900, -1, 1) * W.gummi * (schluss ? .5 : 1) + (schluss ? .025 : 0) - (this.s.steigung(this.x) < -.12 ? -.05 : 0)) * (this.wackelt > 0 ? .55 : 1);
    this.schritt(dt); this.tempo = t;
  }
  legen() {
    const yh = this.s.hoehe(this.x - 40), yv = this.s.hoehe(this.x + 40);
    this.y = (yh + yv) / 2; this.a = Math.atan2(yv - yh, 80);
  }
}

class Rennen {
  constructor({ siege = 0, tuning = { motor: 0, reifen: 0, federung: 0 }, moped = 'flitzer', strecke = 'dorf', zufall = Math.random } = {}) {
    const W = WERTE;
    const endlos = this.endlos = strecke === 'endlos', S = this.art = endlos ? ENDLOS : STRECKEN[strecke];
    this.siege = siege; this.zufall = zufall; this.s = endlos ? new Endlosstrecke() : new Strecke(S, zufall); this.moped = new Moped(this.s, tuning, MOPEDS[moped]);
    this.polizeiAb = endlos ? Infinity : S.laenge * (W.polizeiAb[0] + (W.polizeiAb[1] - W.polizeiAb[0]) * zufall());
    this.gegner = endlos ? null : new Verfolger(this.s, 60, S.gegner + Math.min(W.gegnerMehr, siege * W.gegnerPlus));
    if (this.gegner) this.gegner.patzer = Array.from({ length: W.patzer }, (_, i) => S.laenge * (.14 + .25 * i + zufall() * .2));
    // Mal jagt die Streife, mal wartet sie weiter vorn auf eine Kontrolle
    this.sperre = !endlos && zufall() < .5 ? { x: S.laenge * (.42 + zufall() * .3), da: true } : null;
    this.wind = 0; this.schatten = false; this.serie = 0; this.schiefe = 0; this.meile = 0;
    this.polizei = null; this.polizeiWar = false; this.polizeiZeit = 0;
    this.boost = W.boostStart; this.salto = 0; this.saltos = 0; this.luftWinkel = 0;
    this.tarnt = false; this.tarnung = 0; this.kontrolle = 0; this.kontrollen = 0;
    // Messwerte für die Erfolge
    this.werte = { tempo: 0, luft: 0, flug: 0, sauber: 0, boosts: 0, rad: 0, einrad: 0, saltoMax: 0, decken: 0, steht: 0, rueckwaerts: false };
    this.ausdauer = W.ausdauer; this.zeit = 0; this.rest = 0; this.stand = 0;
    this.status = 'faehrt';                            // sieg, zweiter, ueberschlag, leer, polizei, auf der Endlostour auch tank
    this.flaschen = []; this.kanister = []; this.weitester = 0; this.huepfZeit = 0;
    if (endlos) { this.gebaut = 0; this.naechster = W.kanisterErster; this.nachschub(); }
    else {
      for (let x = 1100, i = 0; x < S.laenge - 600; x += W.flaschenAbstand, i++)
        this.flaschen.push({ x, y: this.s.hoehe(x) - (i % 3 === 2 ? 95 : 45), da: true });
      this.s.rampen.forEach((q, i) => { if (i % 2) this.bogen(flugbahn(this.s, q.x, 430), 3); });
    }
    this.meldungen = [];                               // Ereignisse für Klang und Anzeige
  }
  // Flaschen gleichmäßig auf eine Flugbahn legen. Wer sie alle will, muss genau so springen.
  bogen(bahn, n) {
    for (let i = 0; i < n; i++) { const p = bahn[Math.round(bahn.length * (.12 + .76 * i / (n - 1)))]; if (p && !this.flaschen.some(f => Math.hypot(f.x - p.x, f.y - p.y) < 42)) this.flaschen.push({ ...p, da: true, klein: true }); }
  }
  // Endlostour: Flaschen und Kanister für die nächsten Schanzen legen
  nachschub() {
    const W = WERTE, s = this.s;
    while (this.gebaut < this.weitester + 4500 || !this.kanister.some(k => k.x > this.weitester + 60)) {
      const i = this.schanze = (this.schanze ?? -1) + 1; s.hoehe((s.rampen[i]?.x ?? this.gebaut + 2200) + 2200);
      const q = s.rampen[i], n = this.kanister.length;
      if (q.x > this.naechster) {
        // Die ersten zwei stehen am Boden. Danach hängen sie in der Luft, und das nötige Tempo steigt bis zu einem, das nur mit Boost geht.
        const f = fang(n), p0 = { x: q.x - 620, y: s.hoehe(q.x - 620) - 40 }; let tempo = n < 2 ? 0 : Math.min(560, 400 + (n - 2) * 24), bahn, p = p0;
        for (; tempo; tempo -= 20) {
          // Platz auf der Flugbahn suchen, an dem man mit deutlich weniger Tempo vorbeifliegt. Dann stimmt das Schild.
          bahn = flugbahn(s, q.x, tempo); const langsam = flugbahn(s, q.x, tempo - 95), trifft = b => langsam.some(l => Math.abs(l.x - b.x) < f.x && Math.abs(l.y - b.y) < f.y);
          p = null; for (let a = .4; a < .8 && !p; a += .04) { const b = bahn[Math.floor(bahn.length * a)]; if (b && s.hoehe(b.x) - b.y > 50 + f.y && (n < 7 || !trifft(b)) && schaffbar(s, q.x, b, f)) p = b; }
          if (p || tempo < 380) break;                          // zu schwer fürs erste Moped: langsamer probieren
        }
        if (!p) { p = p0; tempo = 0; }
        q.tempo = tempo;                                         // für das Schild vor der Schanze
        this.kanister.push({ ...p, f, tempo, kante: q.x, da: true });
        this.naechster = q.x + W.kanisterAb + (W.kanisterBis - W.kanisterAb) * (1 - Math.exp(-n / 6));
        if (tempo) this.bogen(bahn.filter(b => b.x < p.x - 60), 2); else this.bogen(flugbahn(s, q.x, 400), 5);
      } else this.bogen(flugbahn(s, q.x, [380, 440, 410, 480][i % 4]), 5);
      const x = q.x - 760; if (i % 2 === 0) this.flaschen.push({ x, y: s.hoehe(x) - 45, da: true });
      this.gebaut = q.x;
    }
    // Weit hinten Liegengebliebenes vergessen
    const alt = this.weitester - 6000; if (this.flaschen[0]?.x < alt) this.flaschen = this.flaschen.filter(f => f.x > alt);
  }
  get meter() { return Math.max(0, Math.floor(this.weitester / WERTE.pxProMeter)); }
  get naechsterKanister() { return this.kanister.find(k => k.da && k.x > this.moped.x - 200); }
  huepfen() {
    if (this.status !== 'faehrt' || this.huepfZeit > 0 || !this.moped.boden) return false;
    this.huepfZeit = WERTE.huepfPause; this.moped.huepfen(); this.werte.huepfer = (this.werte.huepfer ?? 0) + 1; this.meldungen.push('huepfer'); return true;
  }
  // e = { gas, bremse, vor, zurueck }
  weiter(sekunden, e) {
    this.rest = Math.min(this.rest + sekunden, .1);
    while (this.rest >= WERTE.schritt && this.status === 'faehrt') { this.rest -= WERTE.schritt; this.takt(WERTE.schritt, e); }
  }
  boosten() {
    if (this.status !== 'faehrt' || this.tarnt || this.tarnung > 0 || this.kontrolle > 0 || this.moped.boost > 0 || this.boost < 1) return false;
    this.boost--; this.werte.boosts++; this.moped.boost = WERTE.boostDauer; this.meldungen.push('boost');
    return true;
  }
  // Schalter: Tuning verstecken. Versteckt fährt das Moped wie ab Werk, ohne Boost.
  tarnen(an = !this.tarnt) {
    if (this.kontrolle > 0) return;
    this.tarnt = an; if (an) { this.moped.boost = 0; this.werte.decken++; }
    this.moped.einstellen(an ? { motor: 0, reifen: 0, federung: 0 } : this.moped.tuning);
  }
  get getarnt() { return this.tarnung >= WERTE.tarnZeit; }
  takt(dt, e) {
    const W = WERTE, m = this.moped;
    this.zeit += dt;
    if (this.kontrolle > 0) e = { bremse: m.vx > 10 };
    else if (this.ausdauer <= 0) e = { ...e, gas: false };
    m.boost = Math.max(0, m.boost - dt);
    this.tarnung = klemme(this.tarnung + (this.tarnt ? dt : -dt * 2), 0, W.tarnZeit);
    const warInLuft = !m.boden;
    if (m.schritt(dt, e)) return this.ende('ueberschlag');
    if (this.kontrolle > 0 && m.boden) m.vx *= 1 - 3 * dt;
    const w = this.werte;
    w.tempo = Math.max(w.tempo, Math.abs(m.vx) * 3.6 / W.pxProMeter);
    if (warInLuft && m.boden && w.luft > W.landungAb) this.landen(m);
    if (!m.boden) w.luft += dt; else { w.flug = Math.max(w.flug, w.luft); w.luft = 0; }
    w.rad = m.auf[0] && !m.auf[1] && m.vx > 40 ? w.rad + dt : 0; w.einrad = Math.max(w.einrad, w.rad);
    w.steht = Math.abs(m.vx) < 10 && !this.kontrolle ? w.steht + dt : 0;
    // Salto: eine volle Drehung in der Luft
    if (!m.boden) this.luftWinkel += m.w * dt;
    else if (warInLuft) {
      const n = Math.round(Math.abs(this.luftWinkel) / 6.283);
      if (Math.abs(this.luftWinkel) > 5) { this.werte.saltoMax = Math.max(this.werte.saltoMax, n); this.saltos += n; this.boost = Math.min(W.boostMax, this.boost + n * W.boostSalto); this.meldungen.push('salto'); }
      if (m.stoss > 220) this.meldungen.push('landung');
      this.luftWinkel = 0;
      m.a = Math.atan2(Math.sin(m.a), Math.cos(m.a));
    }
    if (m.x < -300) { w.rueckwaerts = true; m.x = -300; m.vx = Math.max(0, m.vx); }
    // Auf der Endlostour ist this.ausdauer der Tank
    if (!this.kontrolle) this.ausdauer = klemme(this.ausdauer - (this.endlos ? (e.gas ? W.tankGas : W.tankRollen) * (1 + W.tankMehr * klemme((this.meter - 3000) / 5000, 0, 1)) : e.gas ? W.verbrauchGas : W.verbrauchRollen) * dt, 0, W.ausdauer);
    this.huepfZeit = Math.max(0, this.huepfZeit - dt);
    if (this.endlos) {
      if (m.x > this.weitester) { this.weitester = m.x; if (this.gebaut < m.x + 3500) this.nachschub(); }
      for (const k of this.kanister) if (k.da && Math.abs(k.x - m.x) < k.f.x && Math.abs(k.y - (m.y - 15)) < k.f.y) {
        k.da = false; if (this.ausdauer <= 3) w.reserve = true; w.kanister = (w.kanister ?? 0) + 1; this.ausdauer = W.ausdauer; this.meldungen.push('kanister'); this.nachschub();
      }
    }
    for (const f of this.flaschen) if (f.da && Math.abs(f.x - m.x) < 62 && Math.abs(f.y - (m.y - 15)) < 72) {
      f.da = false; if (!this.endlos) this.ausdauer = Math.min(W.ausdauer, this.ausdauer + (f.klein ? W.bogenAusdauer : W.flasche));
      this.boost = Math.min(W.boostMax, this.boost + (this.endlos ? W.tourBoost : f.klein ? W.bogenBoost : W.boostFlasche)); this.meldungen.push('flasche');
    }
    if (this.gegner) {
      this.gegner.rennen(dt, m.x, this.art.laenge);
      const vor = this.gegner.x - m.x; this.schatten = m.boden && vor > W.schattenVon && vor < W.schattenBis;
      if (this.schatten && e.gas) m.vx += W.schattenSchub * dt;
    }
    if (this.endlos) {
      this.wind = this.s.wind(m.x) * klemme(1 + (this.s.steigung(m.x) + .15) / .15, 0, 1); if (this.wind) m.vx -= W.gegenwind * this.wind * dt;
      if (this.meter >= (this.meile + 1) * W.meilenstein) { this.meile++; this.meldungen.push('meile'); }
    }
    this.streife(dt);
    this.stand = this.ausdauer <= 0 && Math.abs(m.vx) < 12 ? this.stand + dt : 0;
    // Tank leer: vorbei, sobald es 2 Sekunden nicht mehr vorwärts geht. Sonst schaukelt das Moped ewig im Tal.
    if (this.endlos && this.ausdauer <= 0) { if (m.vx > 12) this.rollt = this.zeit; if (this.zeit - (this.rollt ??= this.zeit) > 2 || this.zeit - (this.leerSeit ??= this.zeit) > 12) this.stand = 1; } else this.leerSeit = this.rollt = undefined;
    // Rennen: Schluss, wenn man im Tal festsitzt, nach 6 s mit leerer Ausdauer oder nach 15 s, sobald der Gegner im Ziel ist
    if (!this.endlos) { if (m.x > (this.weit ?? 0) + 40) { this.weit = m.x; this.haengt = 0; } else if (!this.kontrolle) { this.haengt = (this.haengt ?? 0) + dt; if (this.haengt > (this.ausdauer <= 0 ? 6 : this.gegner.x >= this.art.laenge ? 15 : 1e9)) this.stand = 1; } }
    if (this.status === 'faehrt' && this.stand > .8) return this.ende(this.endlos ? 'tank' : 'leer');
    if (this.status === 'faehrt' && m.x >= this.art.laenge) this.ende(this.gegner.x < this.art.laenge ? 'sieg' : 'zweiter');
  }
  // Wer beide Räder zugleich aufsetzt, bekommt einen Stoß nach vorn. Mehrere hintereinander zählen als Serie.
  landen(m) {
    const W = WERTE, d = Math.abs(Math.atan2(Math.sin(m.a - Math.atan(this.s.steigung(m.x))), Math.cos(m.a - Math.atan(this.s.steigung(m.x)))));
    if (d < W.sauber) { this.serie++; this.werte.sauber++; m.vx += W.landeStoss + Math.min(4, this.serie) * 6; this.meldungen.push('sauber'); }
    else { this.serie = 0; if (d > W.schief) { this.schiefe++; m.vx *= 1 - W.landeBremse; this.meldungen.push('schief'); } }
  }
  // Kontrolle voraus: mit verstecktem Tuning wird man durchgewunken
  sperren() {
    const q = this.sperre, m = this.moped; if (!q?.da) return;
    if (!q.gemeldet && m.x > q.x - WERTE.kontrollSchild) { q.gemeldet = true; this.meldungen.push('voraus'); }
    if (m.x < q.x) return;
    if (!this.getarnt) return this.ende('polizei');
    q.da = false; this.kontrollen++; this.meldungen.push('freigabe');
  }
  streife(dt) {
    const W = WERTE, m = this.moped;
    if (this.sperre) return this.sperren();
    if (!this.polizeiWar && m.x > this.polizeiAb) {
      this.polizeiWar = true;
      this.polizei = new Verfolger(this.s, m.x - W.polizeiAbstand, this.art.polizei + Math.min(W.polizeiMehr, this.siege * W.polizeiPlus));
      this.polizei.v = this.polizei.tempo; this.meldungen.push('polizei');
    }
    const p = this.polizei;
    if (!p) return;
    this.polizeiZeit += dt;
    if (p.dreht) {                                     // nach der Kontrolle umdrehen und zurückfahren
      p.dreht += dt; p.x -= Math.min(320, p.dreht * 260) * dt; p.legen();
      if (p.dreht > 4) this.polizei = null;
    } else if (this.kontrolle > 0) {
      p.v = 0; p.x += (m.x - 125 - p.x) * Math.min(1, 6 * dt); p.legen();
      if ((this.kontrolle -= dt) <= 0) { this.kontrolle = 0; this.kontrollen++; p.dreht = .01; this.meldungen.push('freigabe'); }
    } else {
      p.schritt(dt);
      if (p.x > m.x - 125) {
        if (!m.boden) p.x = m.x - 125;
        else if (this.getarnt) { this.kontrolle = W.kontrolle; this.meldungen.push('kontrolle'); }
        else return this.ende('polizei');
      } else if (this.polizeiZeit > W.polizeiDauer) { this.polizei = null; this.meldungen.push('abgehaengt'); }
    }
  }
  ende(status) { this.status = status; this.meldungen.push(status); }
  // Zusatzziele des Rennens. Sie zählen nur mit einem Sieg.
  get ziele() {
    const z = this.art.zeit; return [
      { text: '1 Salto', ok: this.saltos > 0 }, { text: `${this.art.landungen} saubere Landungen`, ok: this.werte.sauber >= this.art.landungen }, { text: `unter ${z} s`, ok: this.zeit < z }];
  }
  sterne() { return this.endlos ? Math.min(3, Math.floor(this.meter / 1000)) : this.status === 'sieg' ? 1 + this.ziele.filter(z => z.ok).length : 0; }
  geld() {
    const W = WERTE;
    if (this.endlos) return this.saltos * W.saltoGeld + Math.floor(this.meter / 50) * 50 / W.meterProEuro + (this.werte.kanister ?? 0) * W.kanisterGeld;
    return this.status === 'polizei' ? -W.strafe : this.saltos * W.saltoGeld + Math.round(this.art.geld * ({ sieg: W.sieg + Math.min(10, this.siege) * W.siegPlus, zweiter: W.niederlage }[this.status] ?? W.niederlage / 2) / 5) * 5;
  }
}
if (typeof module !== 'undefined') module.exports = { WERTE, MOPEDS, STRECKEN, ENDLOS, Strecke, Endlosstrecke, Moped, Rennen };
