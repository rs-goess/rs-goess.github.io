// Ausbau nach dem zweiten Test: Handkarren, Sonderwünsche im Schloss, Eilbestellungen, Proviant für den Mond, Weltall-Lieferungen.
const WERTE4 = {
  karrenMenge: 10, karrenWeg: 3.5, karrenLaden: 1, karrenAb: 5,
  wunschMenge: 5, wunschZeit: 25, trinkgeld: 40,
  eilZeit: 110, eilErste: 20, eilPause: 50, eilMal: 3, eilAb: 2,   // Eilbestellungen gibt es ab der dritten normalen Bestellung
  weltallMenge: 80, weltallMehr: 20, weltallHoechstens: 400, weltallMal: 2.5
};
const KARREN = 464, STATUE = 2712;
// Für die Mondstation muss man an jedem Ort noch einmal selbst anpacken
const PROVIANT = {
  kueche:  { n: 10, text: 'Weizen hacken' },
  garten:  { n: 8, text: 'im Hügel graben' },
  markt:   { n: 3, text: 'selbst verkaufen' },
  schloss: { n: 5, text: 'Siegel stempeln' },
  fabrik:  { n: 5, text: 'von Hand kochen' }
};
const MOND = BESTELLUNGEN.length - 1;
const WELTALL = ['Mars', 'Saturn', 'Milchstraße', 'Schwarzes Loch', 'Komet Klops', 'Galaxie nebenan'];
const REZEPTE = Object.keys(FUELLUNG).flatMap(f => Object.keys(SOSSE).map(o => `${f}+${o}`));
const NUR_NEU = ['king', 'schnell', 'sauber'];   // diese Orden gibt es nur in einem neuen Spiel

function maleAusbau(s) {
  const T = (n, b, h, f) => teil(s, n, b, h, f), F = FARBE;
  T('karren', 74, 50, c => { linie(c, [[4, 12], [20, 22]], F.holz, 5); pappe(c, [[14, 14], [72, 14], [64, 38], [22, 38]], F.holz, { rand: 2.5 }); linie(c, [[18, 26], [68, 26]], 'rgba(60,30,10,.35)', 2); pappe(c, oval(43, 38, 11), F.tinte, { rand: 2 }); klammer(c, 43, 38, 3); });
  T('statue', 90, 130, c => { pappe(c, eck(8, 96, 74, 32), F.grau, { rand: 3 }); wort(c, 'Legende', 45, 112, 14); pappe(c, eck(33, 74, 24, 24), F.gold, { rand: 2 }); pappe(c, oval(45, 42, 38, 36, 22), F.gold, { rand: 3.5 }); linie(c, [[24, 28], [42, 16]], '#fff3c0', 5); });
}

Object.assign(Spiel.prototype, {
  richteAusbau() {
    const s = this.s;
    s.tisch += s.karrenLadung ?? 0; s.karrenLadung = 0;   // unterwegs gespeichert: Ladung kommt zurück auf den Tisch
    s.proviant = { kueche: 0, garten: 0, markt: 0, schloss: 0, fabrik: 0, ...s.proviant };
    Object.assign(this, { karrenZeit: 0, wunsch: null, wunschPause: 1, eil: null, eilPause: WERTE4.eilErste, schiffWeg: false });
  },
  baueAusbau() {
    const b = MASS.boden;
    this.karrenLast = [-13, 1, 15, -6, 8].map((x, i) => bild(this, 'knoedel', x + 6, i > 2 ? -36 : -26).gr(.7));
    this.karren = this.add.container(KARREN, b + 26, [bild(this, 'kunde0', -34, 4, 38, 160).gr(.62), ...this.karrenLast, bild(this, 'karren', 6, 0, 43, 48)]).setDepth(19);
    this.statue = bild(this, 'statue', STATUE, b + 30, 45, 128).setDepth(12);
    this.wunschBild = this.add.container(0, b - 164, [bild(this, schild(this, 104, 44, 'gold'), 0, 0), bild(this, 'knoedel', -28, -3), gross(this, 14, -4, '', 18), this.add.rectangle(-44, 15, 88, 4, zahl(FARBE.gruen)).setOrigin(0, .5)]).setDepth(15).setVisible(false);
  },
  zeigeAusbau2() { this.karren.setVisible(this.hat('karren')); this.statue.setVisible(this.hat('statue')); },

  // ---------- Tisch ----------
  tischMax() { return this.hat('vulkan') ? 1000 : this.hat('grossofen') ? 400 : 100; },
  // Knödel, die für das nächste Festmahl oder die Fabrik liegen bleiben sollen
  reserve() { return this.s.kaiser ? WERTE3.tischRest : this.s.king ? this.fehlt().knoedel ?? 0 : 0; },

  // ---------- Handkarren ----------
  karrenSchritt(dt) {
    const s = this.s, w = WERTE4;
    if (!this.hat('karren')) return;
    if (this.karrenZeit < w.karrenLaden) {
      if ((this.karrenZeit += dt) < w.karrenLaden) return;
      const n = Math.min(w.karrenMenge, s.tisch - this.reserve());
      if (s.karrenAus || n < w.karrenAb) { this.karrenZeit = w.karrenLaden - .3; return; }
      s.tisch -= n; s.karrenLadung = n; return;
    }
    const vorher = this.karrenZeit - w.karrenLaden, t = vorher + dt; this.karrenZeit += dt;
    if (vorher < w.karrenWeg && t >= w.karrenWeg) {
      let geld = 0; for (let i = 0; i < s.karrenLadung; i++) geld += this.hat('zauber') && Math.random() < WERTE.chance ? WERTE.bonusTaler : 1;
      s.taler += geld;
      if (this.ort() === 'kueche' || this.ort() === 'markt') { this.muenzen(geld, this.ort() === 'markt' ? KASSE - 90 : 10, MASS.boden - 50); this.plus(this.ort() === 'markt' ? KASSE - 90 : 70, MASS.boden - 200, `+${geld}`); }
      s.karrenLadung = 0;
    }
    if (t >= w.karrenWeg * 2) this.karrenZeit = 0;
  },
  tippeKarren(x, y) {
    if (!this.hat('karren') || this.ort() !== 'kueche' || this.karrenZeit >= WERTE4.karrenLaden || Math.abs(x - KARREN) > 34 || y < MASS.boden - 5 || y > MASS.boden + 45) return false;
    this.s.karrenAus = !this.s.karrenAus; this.plus(KARREN, MASS.boden - 70, this.s.karrenAus ? 'Karren wartet' : 'Karren fährt'); ton({ von: 300, bis: this.s.karrenAus ? 200 : 500, dauer: .12 });
    return true;
  },

  // ---------- Sonderwünsche beim Festmahl ----------
  wunschSchritt(dt) {
    const s = this.s;
    if (!s.wunschRest || this.ort() !== 'schloss') return;   // die Gäste warten, solange man etwas holt
    if (this.wunsch) { if ((this.wunsch.zeit -= dt) <= 0) { this.wunsch = null; this.wunschPause = 1; ton({ von: 240, bis: 160, dauer: .2, laut: .06 }); } return; }
    if ((this.wunschPause -= dt) > 0) return;
    const da = ['knoedel', ...OBSTARTEN].filter(a => this.vorratVon(a) >= WERTE4.wunschMenge), i = Math.floor(Math.random() * Math.min(5, s.fest + 1));
    this.wunsch = { gast: i, art: da.length ? einer(da) : 'knoedel', zeit: WERTE4.wunschZeit };
    ton({ von: 520, bis: 780, dauer: .15 }); this.tweens.add({ targets: this.gaeste[i], y: '-=16', yoyo: true, repeat: 1, duration: 120 });
  },
  wunschMoeglich(x) {
    const w = this.wunsch;
    if (!w) return ['gleich ruft ein Gast'];
    if (Math.abs(this.gaeste[w.gast].x - x) > 52) return ['ein Gast ruft, geh hin'];
    const fehlt = WERTE4.wunschMenge - this.vorratVon(w.art);
    return fehlt > 0 ? [`dir fehlen noch ${fehlt}`] : ['servieren', () => this.serviere(), WERTE.griff];
  },
  serviere() {
    const s = this.s, w = this.wunsch, geld = WERTE4.trinkgeld * s.fest;
    this.nimm(w.art, WERTE4.wunschMenge); s.taler += geld; this.wunsch = null; this.wunschPause = 1.2; this.griff();
    const g = this.gaeste[w.gast]; this.plus(g.x, MASS.boden - 170, `Mmh! +${geld}`); this.muenzen(4, g.x, MASS.boden - 80);
    this.tweens.add({ targets: g, y: '-=22', yoyo: true, repeat: 1, duration: 130 });
    if (--s.wunschRest <= 0) this.festFertig();
    this.speichern();
  },

  // ---------- Eilbestellungen ----------
  eilSchritt(dt) {
    const s = this.s, w = WERTE4;
    if (!this.hat('fabrik') || !s.legende && (s.bestellung < w.eilAb || s.bestellung >= MOND)) { this.eil = null; return; }
    if (this.eil) { if ((this.eil.rest -= dt) <= 0) { this.eil = null; this.eilPause = w.eilPause; this.melde('Zu spät!', 'Die nächste Eilbestellung kommt bald', 'luftschiff'); } return; }
    if ((this.eilPause -= dt) > 0) return;
    const menge = s.legende ? 60 : this.hat('band') ? 40 : 20;
    const belegt = s.legende ? [] : Object.keys(this.bestellt()).map(k => k.split('+')[0]);   // nimmt der normalen Bestellung keine Zutat weg
    const geht = REZEPTE.filter(k => { const [f, o] = k.split('+'); return this.hatFuellung(f) && this.hat(o) && FUELLUNG[f].art === SOSSE[o].art && this.zutat(f) >= menge && !belegt.includes(f) && !this.bestellt()[k]; });
    if (!geht.length) { this.eilPause = 5; return; }
    const key = einer(geht), lohn = Math.round(gerichtWert(key) * menge * w.eilMal / 100) * 100;
    this.eil = { key, menge, rest: w.eilZeit, lohn };
    this.melde('Eilbestellung!', `${menge} ${this.gerichtKurz(key)}, dafür ${kurzZahl(lohn)} Taler`, 'gericht-' + key.split('+')[1]);
  },
  eilBereit() { return !!this.eil && (this.s.gerichte[this.eil.key] ?? 0) >= this.eil.menge; },
  gibEil() {
    const s = this.s, e = this.eil; s.gerichte[e.key] -= e.menge; s.taler += e.lohn; this.eil = null; this.eilPause = WERTE4.eilPause; this.griff();
    this.muenzen(10, STATION.schiff, MASS.boden - 60); this.plus(STATION.schiff, MASS.boden - 190, `+${kurzZahl(e.lohn)} Taler`); this.melde('Pünktlich geliefert!', `Bonus: ${kurzZahl(e.lohn)} Taler`, 'taler'); this.speichern();
  },
  gerichtKurz(key) { const [f, o] = key.split('+'); return `${FUELLUNG[f].name}+${SOSSE[o].name.replace('soße', '')}`; },

  // ---------- Lieferungen ----------
  auftrag(n = this.s.bestellung) {   // nach der Mondstation geht es endlos weiter ins Weltall
    if (n < BESTELLUNGEN.length) return BESTELLUNGEN[n];
    const k = n - BESTELLUNGEN.length, w = WERTE4, menge = Math.min(w.weltallHoechstens, w.weltallMenge + k * w.weltallMehr);
    const a = (k * 7 + 3) % REZEPTE.length, b = (k * 11 + 20) % REZEPTE.length, keys = [REZEPTE[a], REZEPTE[b === a ? (b + 1) % REZEPTE.length : b]];
    return { ziel: WELTALL[k % WELTALL.length], braucht: Object.fromEntries(keys.map(q => [q, menge])), taler: Math.round(keys.reduce((g, q) => g + gerichtWert(q) * menge, 0) * w.weltallMal / 100) * 100 };
  },
  proviantOffen() { return this.s.kaiser && this.s.bestellung === MOND ? Object.keys(PROVIANT).filter(o => this.s.proviant[o] < PROVIANT[o].n) : []; },
  packeProviant(o) {
    if (!this.proviantOffen().includes(o)) return;
    const s = this.s, p = PROVIANT[o]; if (++s.proviant[o] < p.n) return;
    const offen = this.proviantOffen(); ton({ von: 520, bis: 1040, dauer: .25 });
    this.melde(offen.length ? `Proviant: ${5 - offen.length} von 5 fertig` : 'Proviant komplett!', offen.length ? `Es fehlt noch: ${offen.map(q => ORTE[q].name).join(', ')}` : 'Jetzt alles ins Luftschiff und los', 'luftschiff');
  },

  // ---------- Anzeige ----------
  zweiteZeile() {   // Eilbestellung, Proviant oder der nächste Orden
    const s = this.s, e = this.eil;
    if (s.kaiser && e) return `Eilig: ${e.menge} ${this.gerichtKurz(e.key)}, ${Math.ceil(e.rest)} s`;
    const offen = this.proviantOffen(), hier = this.ort();
    if (offen.length) return offen.includes(hier) ? `Proviant: ${PROVIANT[hier].text} ${s.proviant[hier]}/${PROVIANT[hier].n}` : `Proviant fehlt: ${offen.map(o => ORTE[o].name).join(', ')}`;
    if (!s.legende) return null;
    const rest = Object.keys(ORDEN).filter(k => !Orden.hat(k)), k = rest.find(k => !ORDEN[k].geheim && !NUR_NEU.includes(k)) ?? rest.find(k => ORDEN[k].geheim) ?? rest[0];
    return k ? ORDEN[k].geheim ? 'Es fehlt noch ein geheimer Orden' : `Als Nächstes: ${ORDEN[k].text}` : null;
  },
  ausbauSchritt(dt) { this.karrenSchritt(dt); this.wunschSchritt(dt); this.eilSchritt(dt); },
  zeichneAusbau(t) {
    const s = this.s, b = MASS.boden, w = WERTE4;
    if (this.hat('karren')) {
      const u = Math.max(0, this.karrenZeit - w.karrenLaden) / w.karrenWeg, hin = u < 1, rollt = u > 0 && u < 2;
      this.karren.x = KARREN + (KASSE - 90 - KARREN) * (hin ? u : 2 - u); this.karren.setScale(rollt && hin ? -1 : 1, 1).setRotation(rollt ? Math.sin(t * 12) * .02 : 0).setAlpha(s.karrenAus && !rollt ? .6 : 1);
      this.karrenLast.forEach((k, i) => k.setVisible(i < Math.ceil(s.karrenLadung / 2)));
    }
    const q = this.wunsch; this.wunschBild.setVisible(!!q);
    if (q) { const [, was, text, balken] = this.wunschBild.list; this.wunschBild.setPosition(this.gaeste[q.gast].x, b - 164 + Math.sin(t * 5) * 2); was.setTexture(q.art === 'knoedel' ? 'knoedel' : 'knoedel-' + q.art); text.setText(`${w.wunschMenge}x`); balken.setScale(Math.max(0, q.zeit / w.wunschZeit), 1); }
    // zweite Zeile; am Handy teilen sich beide Schilder einen Platz und wechseln sich ab
    const zeile = this.zweiteZeile(), ziel = this.ziel(), dran = !this.klein || !zeile || t % 8 < (this.eil ? 2 : 4);
    this.zielBild.setVisible(!!ziel && dran); this.zweitBild.setVisible(!!zeile && (!this.klein || !dran || !ziel));
    if (zeile) passe(this.zweitText.setText(zeile), 274);
  }
});
