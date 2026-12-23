// Fahrphysik und Rennregeln ohne Grafik. Läuft im Browser und zum Testen auch in Node.
// Einheiten: Pixel und Sekunden, y zeigt nach unten. 26 Pixel stehen für 1 Meter.
const WERTE = {
  // Welt und Moped
  schwerkraft: 720, schritt: 1 / 120, pxProMeter: 26,
  radX: 44, radY: 20, radius: 18, traegheit: 2200,
  feder: 95, daempfung: 9, federweg: 16, kippDaempfung: 1.6,
  // Kippen: Knöpfe in der Luft und am Boden, dazu der leichte Zug durch Gas und Bremse in der Luft
  kippen: 19, kippenBoden: 9, kippenGas: 7,
  // Boost: Schub, Dauer, Ladungen am Start und höchstens, Gewinn je Flasche und Salto
  boostKraft: 400, boostDauer: 1.2, boostStart: 1, boostMax: 3, boostFlasche: .34, boostSalto: 1, saltoGeld: 10,
  // Tarnung: so lange dauert das Verstecken, so lange die Kontrolle
  tarnZeit: .9, kontrolle: 2.6,
  // Ausdauer
  ausdauer: 100, verbrauchGas: 7.5, verbrauchRollen: .8, flasche: 25, flaschenAbstand: 1250,
  // Gegner: Zuwachs je Sieg auf dieser Strecke, höchstens so viel mehr
  gegnerPlus: 13, gegnerMehr: 165,
  // Polizei: Einsatz irgendwo zwischen diesen Anteilen der Strecke, Startabstand, Tempo, Dauer
  polizeiAb: [.22, .5], polizeiAbstand: 560, polizeiPlus: 7, polizeiMehr: 90, polizeiDauer: 16,
  // Spezi im Sprungbogen: kleinere Portion, dafür viele. Im Rennen für die Ausdauer, auf der Endlostour gibt ein ganzer Bogen einen Boost
  bogenBoost: .12, bogenAusdauer: 7, tourBoost: .2,
  // Endlostour: Tank je Sekunde mit und ohne Gas, Abstand der Kanister am Anfang und später, Hüpfer
  tankGas: 3.6, tankRollen: 1.3, kanisterErster: 4200, kanisterAb: 5000, kanisterBis: 6300, huepfen: 215, huepfPause: 1, meterProEuro: 14,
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
  dorf: { name: 'Dorfstraße', text: 'Sanfte Hügel am Nachmittag', ab: 1, laenge: 20000, huegel: .65, rampe: 70, gegner: 330, polizei: 350, geld: 1 },
  feld: { name: 'Feldweg', text: 'Rennen in den Sonnenuntergang', ab: 2, laenge: 22000, huegel: .85, rampe: 82, gegner: 336, polizei: 356, geld: 1.5 },
  bruch: { name: 'Steinbruch', text: 'Steil und mitten in der Nacht', ab: 4, laenge: 23000, huegel: 1, rampe: 96, gegner: 346, polizei: 352, geld: 2.2 }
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
  constructor(art = STRECKEN.dorf) {
    const laenge = art.laenge;
    this.laenge = laenge; this.dx = 20; this.start = -1200; this.y = [];
    this.rampen = [];
    for (let x = 1900, i = 0; x < laenge - 900; x += [1500, 1900, 1250][i++ % 3]) this.rampen.push({ x, h: art.rampe + 40 * x / laenge });
    for (let x = this.start; x <= laenge + 1600; x += this.dx) {
      const an = klemme((x - 300) / 900, 0, 1) * klemme((laenge - x) / 500, 0, 1);
      const steil = art.huegel + .3 * klemme(x / laenge, 0, 1);
      let y = Math.sin(x / 410) * 62 + Math.sin(x / 173 + 1) * 20 + Math.sin(x / 1130) * 80;
      // Sprungschanzen: lange Auffahrt, kurze Kante. Werden zum Ziel hin höher.
      for (const r of this.rampen) {
        const k = x - r.x;
        if (k > -340 && k <= 0) y -= r.h * ((k + 340) / 340) ** 1.6;
        else if (k > 0 && k < 90) y -= r.h * (1 - k / 90) ** 2;
      }
      this.y.push(420 + y * an * steil);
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
      for (let l; (l = this.rampen.at(-1)?.x ?? 0) < x + 1500;) { const x1 = l ? l + 1500 + this.wuerfel() * 700 : 1900; this.rampen.push({ x: x1, h: 72 + 62 * schwer(x1) + this.wuerfel() * 16 }); }
      let ruhe = 1, y = 0;
      for (let i = this.rampen.length - 1; i >= 0 && this.rampen[i].x > x - 900; i--) {
        const k = x - this.rampen[i].x, h = this.rampen[i].h;
        if (k > -340 && k <= 0) y -= h * ((k + 340) / 340) ** 1.7; else if (k > 0 && k < 90) y -= h * (1 - k / 90) ** 2;
        ruhe = Math.min(ruhe, .5 + .5 * klemme((k < 0 ? -k - 300 : k - 350) / 300, 0, 1));   // um die Schanzen herum flacher
      }
      y += (Math.sin(x / 410) * 62 + Math.sin(x / 173 + 1) * 20) * ruhe * (.6 + .5 * schwer(x)) + Math.sin(x / 1130) * 80;
      // nie steiler bergauf, als das erste Moped ohne Tuning schafft
      this.y.push(Math.max(420 + y * klemme((x - 300) / 900, 0, 1), (this.y.at(-1) ?? 420) - this.dx * .56));
    }
  }
  hoehe(x) {
    if (x > this.start + (this.y.length - 3) * this.dx) this.wachsen(x + 2000);
    const f = Math.max(0, (x - this.start) / this.dx), i = Math.floor(f);
    return this.y[i] + (this.y[i + 1] - this.y[i]) * (f - i);
  }
  steigung(x) { return (this.hoehe(x + 14) - this.hoehe(x - 14)) / 28; }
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

// Kommt das erste Moped ohne Tuning mit einem Boost an diesen Platz hinter der Schanze?
function schaffbar(s, kante, p) {
  for (const ab of [650, 500, 380, 260, 150]) {
    const m = new Moped(s, { motor: 0, reifen: 0, federung: 0 }); let boost = 1;
    m.x = kante - 1300; m.a = Math.atan(s.steigung(m.x)); m.y = s.hoehe(m.x) - 34; m.vx = 230;
    for (let t = 0; t < 14 && m.x < p.x + 60; t += WERTE.schritt) {
      if (boost && kante - m.x < ab) { boost = 0; m.boost = WERTE.boostDauer; }
      m.boost = Math.max(0, m.boost - WERTE.schritt);
      const d = m.a + m.w * .22 - Math.atan(s.steigung(m.x + Math.max(60, m.vx * .35)));
      if (m.schritt(WERTE.schritt, { gas: true, vor: d < -.12, zurueck: d > .12 })) break;
      if (Math.abs(p.x - m.x) < 48 && Math.abs(p.y - (m.y - 15)) < 54) return true;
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
  legen() {
    const yh = this.s.hoehe(this.x - 40), yv = this.s.hoehe(this.x + 40);
    this.y = (yh + yv) / 2; this.a = Math.atan2(yv - yh, 80);
  }
}

class Rennen {
  constructor({ siege = 0, tuning = { motor: 0, reifen: 0, federung: 0 }, moped = 'flitzer', strecke = 'dorf', zufall = Math.random } = {}) {
    const W = WERTE;
    const endlos = this.endlos = strecke === 'endlos', S = this.art = endlos ? ENDLOS : STRECKEN[strecke];
    this.siege = siege; this.s = endlos ? new Endlosstrecke() : new Strecke(S); this.moped = new Moped(this.s, tuning, MOPEDS[moped]);
    this.polizeiAb = endlos ? Infinity : S.laenge * (W.polizeiAb[0] + (W.polizeiAb[1] - W.polizeiAb[0]) * zufall());
    this.gegner = endlos ? null : new Verfolger(this.s, 60, S.gegner + Math.min(W.gegnerMehr, siege * W.gegnerPlus));
    this.polizei = null; this.polizeiWar = false; this.polizeiZeit = 0;
    this.boost = W.boostStart; this.salto = 0; this.saltos = 0; this.luftWinkel = 0;
    this.tarnt = false; this.tarnung = 0; this.kontrolle = 0; this.kontrollen = 0;
    // Messwerte für die Erfolge
    this.werte = { tempo: 0, luft: 0, flug: 0, rad: 0, einrad: 0, saltoMax: 0, decken: 0, steht: 0, rueckwaerts: false };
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
        let tempo = n < 2 ? 0 : Math.min(560, 400 + (n - 2) * 24), bahn, p = { x: q.x - 620, y: s.hoehe(q.x - 620) - 40 };
        for (; tempo; tempo -= 30) {
          bahn = flugbahn(s, q.x, tempo); p = bahn[Math.floor(bahn.length * Math.min(.58, .4 + n * .025))];
          if (tempo < 400 || schaffbar(s, q.x, p)) break;       // zu schwer fürs erste Moped: näher an die Schanze hängen
        }
        q.tempo = tempo;                                         // für das Schild vor der Schanze
        this.kanister.push({ ...p, tempo, kante: q.x, da: true });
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
    this.boost--; this.moped.boost = WERTE.boostDauer; this.meldungen.push('boost');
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
    if (!this.kontrolle) this.ausdauer = Math.max(0, this.ausdauer - (this.endlos ? e.gas ? W.tankGas : W.tankRollen : e.gas ? W.verbrauchGas : W.verbrauchRollen) * dt);
    this.huepfZeit = Math.max(0, this.huepfZeit - dt);
    if (this.endlos) {
      if (m.x > this.weitester) { this.weitester = m.x; if (this.gebaut < m.x + 3500) this.nachschub(); }
      for (const k of this.kanister) if (k.da && Math.abs(k.x - m.x) < 58 && Math.abs(k.y - (m.y - 15)) < 64) {
        k.da = false; if (this.ausdauer <= 3) w.reserve = true; w.kanister = (w.kanister ?? 0) + 1; this.ausdauer = W.ausdauer; this.meldungen.push('kanister'); this.nachschub();
      }
    }
    for (const f of this.flaschen) if (f.da && Math.abs(f.x - m.x) < 62 && Math.abs(f.y - (m.y - 15)) < 72) {
      f.da = false; if (!this.endlos) this.ausdauer = Math.min(W.ausdauer, this.ausdauer + (f.klein ? W.bogenAusdauer : W.flasche));
      this.boost = Math.min(W.boostMax, this.boost + (this.endlos ? W.tourBoost : f.klein ? W.bogenBoost : W.boostFlasche)); this.meldungen.push('flasche');
    }
    this.gegner?.schritt(dt);
    this.streife(dt);
    this.stand = this.ausdauer <= 0 && Math.abs(m.vx) < 12 ? this.stand + dt : 0;
    // Tank leer: vorbei, sobald es 2 Sekunden nicht mehr vorwärts geht. Sonst schaukelt das Moped ewig im Tal.
    if (this.endlos && this.ausdauer <= 0) { if (m.vx > 12) this.rollt = this.zeit; if (this.zeit - (this.rollt ??= this.zeit) > 2 || this.zeit - (this.leerSeit ??= this.zeit) > 12) this.stand = 1; } else this.leerSeit = this.rollt = undefined;
    if (this.status === 'faehrt' && this.stand > .8) return this.ende(this.endlos ? 'tank' : 'leer');
    if (this.status === 'faehrt' && m.x >= this.art.laenge) this.ende(this.gegner.x < this.art.laenge ? 'sieg' : 'zweiter');
  }
  streife(dt) {
    const W = WERTE, m = this.moped;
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
  geld() {
    const W = WERTE;
    if (this.endlos) return this.saltos * W.saltoGeld + Math.floor(this.meter / W.meterProEuro / 5) * 5;
    return this.status === 'polizei' ? -W.strafe : this.saltos * W.saltoGeld + Math.round(this.art.geld * ({ sieg: W.sieg + Math.min(10, this.siege) * W.siegPlus, zweiter: W.niederlage }[this.status] ?? W.niederlage / 2) / 5) * 5;
  }
}
if (typeof module !== 'undefined') module.exports = { WERTE, MOPEDS, STRECKEN, ENDLOS, Strecke, Endlosstrecke, Moped, Rennen };
