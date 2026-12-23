// Backen!: Raum öffnen, Code eingeben, Mitspieler zeigen. Der Abgleich steht in netz.js.
const amSpielen = () => [...Netz.leute.values()].filter(l => !l.weg);
const WO = { Garten: 'im Garten', Kueche: 'in der Küche', Laden: 'im Laden', Markt: 'auf dem Markt', Dorf: 'im Zuckerdorf', Album: 'beim Album', Heute: 'beim Heute-Blatt', Avatar: 'beim Umziehen' };
const woIst = l => WO[l.ort] ?? (ORT[l.ort.slice(5)] ? 'auf Reisen' : 'unterwegs');

// Mitspieler laufen in derselben Szene mit
function mitspieler(s, zeit, ms) {
  if (!Netz.an) return; const ort = Netz.hier().ort; s.andere ??= new Map();
  for (const [id, f] of s.andere) { const l = Netz.leute.get(id); if (!l || l.weg || l.ort !== ort || !f.scene) { f.schild?.destroy(); f.blase?.forEach(o => o.destroy()); if (f.scene) { funkeln(s, f.x, f.y - 40, 6); f.destroy(); } s.andere.delete(id); } }
  for (const l of amSpielen()) {
    if (l.ort !== ort) continue; let f = s.andere.get(l.id); const aus = JSON.stringify(l.look);
    if (!f) { f = gestalt(s, l.x, l.y, figurbild(s, l.look, 'schuerze')); f.aus = aus; f.schild = text(s, l.x, l.y, TIERNAME[l.tier], 17, STIL.aufBlau, 800).setBackgroundColor(STIL.blau).setPadding(8, 3); s.andere.set(l.id, f); l.sprung = false; f.mimik.tu('winken', 1200); }
    if (f.aus !== aus) { f.aus = aus; f.mimik.anziehen(l.look, 'schuerze'); }
    const dx = l.x - f.x, dy = l.y - f.y, d = Math.hypot(dx, dy), v = WERTE.tempo * (1 + .12 * stufe('schuhe')) * Math.min(ms, 50) / 1000 * (d > 420 ? 2 : 1), geht = d > v;
    if (geht) { f.x += dx / d * v; f.y += dy / d * v; if (Math.abs(dx) > 6) f.scaleX = Math.sign(dx); } else if (l.tut) f.mimik.tu('pfluecken', 200);
    s.geh(f, geht, zeit); f.setDepth(f.y - .5); f.schild.setPosition(f.x, f.y + 14).setDepth(f.y + 1); f.blase?.forEach((o, i) => o.setPosition(f.x + (i ? i === 1 ? -o.breite : 18 : 0), f.y - 132));
  }
}
// Feste Zurufe statt Chat
function sprechblase(s, f, i) {
  f.blase?.forEach(o => o.destroy()); const [sym, t] = ZURUF[i], tx = text(s, 0, 0, t, 20, STIL.dunkel, 800), b = Math.ceil((tx.width + 84) / 20) * 20, p = zeig(s, 0, 0, platte(s, b, 56, 'hell')), q = zeig(s, 0, 0, symbol(s, sym)); q.breite = b / 2 - 32; q.setScale(q.scale * .85);
  f.blase = [p, q, tx]; f.blase.forEach((o, n) => o.setDepth(720 + n).setPosition(f.x + (n ? n === 1 ? -q.breite : 18 : 0), f.y - 132)); const meine = f.blase; f.mimik.tu('winken', 1300); f.mimik.rede(900);
  s.time.delayedCall(3200, () => { meine.forEach(o => o.destroy()); if (f.blase === meine) f.blase = null; });
}
Laufwelt.prototype.zeigRuf = function (l, i) { const f = this.andere?.get(l.id); if (!f) return false; sprechblase(this, f, i); return true; };
function zurufe(s) {
  fenster(s, 'Was möchtest du rufen?', [...ZURUF.map(([b, t], i) => ({ bild: symbol(s, b), text: t, los: () => { if (!Netz.rufe(i)) return; ton({ von: 520, bis: 830, dauer: .16 }); if (s.ich) sprechblase(s, s.ich, i); } })), { text: 'Zurück' }], amSpielen().length ? 'Die anderen sehen es sofort.' : 'Gerade ist niemand sonst da.');
}
function raumFenster(s, davor) {
  const da = amSpielen(), satz = Kanal.offen ? da.length ? da.map(l => `${TIERNAME[l.tier]} ist ${woIst(l)}`).join(', ') : 'Gerade bist du allein hier. Alles bleibt für die anderen gespeichert.' : 'Keine Verbindung. Spiel ruhig weiter, später wird alles zusammengefügt.';
  fenster(s, `Raum ${Netz.codeText(Netz.raum)}`, [{ text: 'Weiterspielen' }], `Du bist ${TIERNAME[Netz.tier]}. ${satz}`, davor);
}

class Zusammen extends Basis {
  constructor() { super('Zusammen'); }
  create() {
    this.aufbau({ leiste: false }); zeig(this, B / 2, H / 2, landbild(this, 'wolken', 1500)); zeig(this, B / 2, 350, platte(this, 900, 540, 'rosa'));
    text(this, B / 2, 44, 'Zusammen spielen', 38, STIL.dunkel, 800).setStroke(STIL.weiss, 8); this.teile = []; this.code = null; this.start();
    this.input.keyboard?.on('keydown', e => { if (this.code === null || this.dialog || this.still) return; const z = e.key.toUpperCase(); if (e.key === 'Backspace') this.tippe(null); else if (z.length === 1 && RAUM.zeichen.includes(z)) this.tippe(z); });
  }
  leer() { this.teile.forEach(o => o.destroy()); this.teile = []; }
  dazu(...o) { this.teile.push(...o); return o[0]; }
  start() {
    this.leer(); this.code = null; const alt = Netz.gemerkt(), kn = [], K = (x, y, b, t, los, o) => { const k = knopf(this, x, y, b, 76, t, los, { gr: 26, ...o }); kn.push(k); return this.dazu(k); };
    this.dazu(text(this, B / 2, 138, 'Zwei oder drei Kinder bauen eine Bäckerei auf,\njedes an seinem eigenen Gerät.', 24, STIL.dunkel, 800));
    [[230, { ...LEER().look, frisur: 3, haar: 3, haut: 1, kleidung: 1 }], [480, geladen()?.look ?? LEER().look], [730, { figur: 1, frisur: 1, haar: 0, haut: 3, kleidung: 3 }]].forEach(([x, l], i) => { const g = gestalt(this, x, 300, figurbild(this, l, 'schuerze')); g.setScale(1.1); this.dazu(g); this.time.delayedCall(300 + i * 260, () => g.scene && g.mimik.tu('winken', 1500)); });
    let y = alt ? 356 : 380;
    if (alt) { K(B / 2, y, 560, `Weiter in Raum ${Netz.codeText(alt.raum)}, Level ${alt.S.level}`, () => { Netz.start(alt); this.los({ kennt: true }); }); y += 88; }
    K(B / 2 - 145, y, 270, 'Raum öffnen', () => this.oeffnen(alt)); K(B / 2 + 145, y, 270, 'Code eingeben', () => this.eingabe(alt));
    K(B / 2, y + 88, 270, 'Zurück', () => this.wechsel('Titel'));
    this.dazu(text(this, B / 2, 596, 'Kein Chat, keine Namen: Alle heißen wie ein Tier. Dein eigenes Spiel bleibt, wie es ist.', 18)); this.wahl = new Wahl(kn);
  }
  warnung(alt, weiter) { if (!alt || !begonnen(alt.S)) return weiter(); fenster(this, 'Neuer Raum?', [{ text: 'Neuer Raum', los: weiter }, { text: 'Zurück' }], `Raum ${Netz.codeText(alt.raum)} wird dann auf diesem Gerät vergessen. Schreib dir den Code auf, wenn ihr dort weiterspielen wollt.`); }
  oeffnen(alt) {
    this.warnung(alt, () => {
      const eigen = geladen(), neu = S0 => { const raum = Netz.neuerCode(); Netz.start({ raum, S: S0 }); this.los({ neu: true }); };
      const frisch = () => neu({ ...LEER(), look: eigen?.look ?? LEER().look }); if (!eigen) return frisch();
      this.time.delayedCall(10, () => fenster(this, 'Womit fangt ihr an?', [{ text: 'Ganz neue Bäckerei', los: frisch }, { text: `Kopie von meinem Spiel, Level ${eigen.level}`, los: () => neu(eigen) }, { text: 'Zurück' }], 'Dein eigenes Spiel bleibt so oder so erhalten.'));
    });
  }
  eingabe(alt) {
    this.leer(); this.code = ''; const kn = []; this.dazu(text(this, B / 2, 124, 'Tippe den Raumcode ein', 27, STIL.dunkel, 800)); this.felder = [];
    for (let i = 0; i < RAUM.laenge; i++) { const x = 258 + i * 82 + (i > 2 ? 34 : 0); this.dazu(zeig(this, x, 196, platte(this, 76, 86, 'hell'))); this.felder.push(this.dazu(text(this, x, 198, '', 44, STIL.rotT, 800))); }
    [...RAUM.zeichen].forEach((z, i) => { const k = knopf(this, 111 + (i % 10) * 82, 314 + Math.floor(i / 10) * 84, 78, 78, z, () => this.tippe(z), { gr: 32 }); kn.push(k); this.dazu(k); });
    for (const [x, b, t, f] of [[200, 210, 'Zurück', () => this.start()], [430, 210, 'Löschen', () => this.tippe(null)], [710, 310, 'Beitreten', () => this.beitreten(alt)]]) { const k = knopf(this, x, 500, b, 76, t, f, { gr: 26 }); kn.push(k); this.dazu(k); }
    this.meldung = this.dazu(text(this, B / 2, 578, 'Den Code sieht man im Raum unter „Menü“.', 21)); this.wahl = new Wahl(kn);
  }
  tippe(z) { if (this.sucht) return; this.code = z ? (this.code + z).slice(0, RAUM.laenge) : this.code.slice(0, -1); ton({ von: 400 + this.code.length * 60, bis: 560 + this.code.length * 60, dauer: .06 }); this.felder.forEach((f, i) => f.setText(this.code[i] ?? '')); }
  beitreten(alt) {
    if (this.sucht) return; if (this.code.length < RAUM.laenge) return void this.meldung.setText('Der Code hat sechs Zeichen.');
    if (alt?.raum === this.code) { Netz.start(alt); return this.los({ kennt: true }); }
    this.warnung(alt, () => {
      this.sucht = true; this.meldung.setText('Ich suche den Raum …'); const look = geladen()?.look ?? LEER().look;
      Netz.start({ raum: this.code, S: { ...LEER(), look } }, f => {
        this.sucht = false; if (!this.scene.isActive()) return;
        if (f) return void this.meldung.setText({ leer: 'In diesem Raum ist gerade niemand. Stimmt der Code?', netz: 'Keine Verbindung zum Internet.', besetzt: 'In diesem Raum sind schon drei.' }[f]);
        this.los();
      });
    });
  }
  // Wer noch keine Figur hat, sucht sich zuerst eine aus
  los({ neu = false, kennt = !!geladen() } = {}) { zuletzt = Object.keys(S.hat).filter(k => habe(k)).slice(-5); this.registry.set('raumNeu', neu); this.wechsel(kennt ? 'Garten' : 'Avatar'); }
  update() { const t = this.lies(); if (!this.takt(t, 0)) this.wahl.tasten(t); }
}
