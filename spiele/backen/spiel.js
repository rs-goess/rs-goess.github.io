// Backen!: Szenen und Ablauf. Inhalte stehen in daten.js, Bilder in bilder.js.
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const E = Phaser.Input.Events;

// ---------- Bausteine ----------
const text = (s, x, y, t, gr = 22, farbe = STIL.dunkel, dick = 500) =>
  s.add.text(x, y, t, { fontFamily: STIL.schrift, fontSize: gr >= 30 ? gr : Math.min(30, gr * G), color: farbe, fontStyle: String(dick), align: 'center' }).setOrigin(.5).setResolution(2);

// Was noch nicht gefunden ist, zeigt nur seinen Umriss
const schatten = b => b.setTint(STIL.umriss).setTintMode(Phaser.TintModes.FILL).setAlpha(stil === 'neon' ? .3 : .16);

// Butterkeks-Knopf, mit oder ohne Bild. Mindesthöhe 60, damit er sich am Tablet gut trifft.
function knopf(s, x, y, b, h, t, los, { an = true, gr = 23, bild: bd, zahl: marke, unter, sterne: st, quer } = {}) {
  const c = s.add.container(x, y).setDepth(500), art = ja => platte(s, b, h, ja ? 'wahl' : an ? 'hell' : 'aus'), f = zeig(s, 0, 0, art(false));
  c.add(f);
  if (bd && quer) {
    const i = zeig(s, -b / 2 + 40, 2, bd); i.setScale(i.scale * Math.min(b * .33 / i.displayWidth, (h - 24) / i.displayHeight));
    c.add([i, text(s, b / 2 - 45, 10, unter, 15, STIL.dunkel, 800)]); if (c.list[2].width > b * .42) c.list[2].setScale(b * .42 / c.list[2].width);
    if (marke) c.add([s.add.circle(b / 2 - 18, -h / 2 + 15, 14, STIL.pink), text(s, b / 2 - 18, -h / 2 + 16, marke, marke > 99 ? 12 : 15, '#fff', 800)]);
  } else if (bd) {
    const zwei = unter?.includes('\n'), i = zeig(s, 0, -h * (zwei ? .19 : .16), bd), g = Math.min((b - 34) / i.displayWidth, h * (zwei ? .42 : .5) / i.displayHeight);
    c.add([i.setScale(i.scale * g).setAlpha(an ? 1 : .45), text(s, 0, h * (zwei ? .15 : .21), t, 17, STIL.dunkel, 800), text(s, 0, h * (zwei ? .32 : .345), unter ?? '', 17, STIL.dunkel)]);
    if (zwei && G > 1) {   // am Handy bricht die Beschreibung um, statt winzig zu werden
      const [i, name, satz] = c.list.slice(1); i.y = -h * .25; name.y = h * .055; satz.setOrigin(.5, 0).setWordWrapWidth(b - 30).setLineSpacing(-3).y = name.y + 15; satz.setScale(Math.min(1, (h / 2 - 10 - satz.y) / satz.height));
    }
    for (let n = 0; n < (st ?? 0); n++) { const q = zeig(s, -b / 2 + 22 + n * 15, -h / 2 + 22, symbol(s, 'rang')); c.add(q.setScale(q.scale * .5)); }
    if (marke) c.add([s.add.circle(b / 2 - 20, -h / 2 + 20, 17 * G, STIL.pink), text(s, b / 2 - 20, -h / 2 + 21, marke, marke > 99 ? 14 : 18, '#fff', 800)]);
  } else c.add(text(s, 0, 1, t, gr, an ? STIL.blau : STIL.dunkel, 800).setAlpha(an ? 1 : .7));
  c.list.forEach(o => o.type === 'Text' && o.width > b - 32 && o.setScale((b - 32) / o.width));
  c.setSize(b, h).setInteractive({ useHandCursor: an });
  c.on(E.GAMEOBJECT_POINTER_DOWN, () => c.los());
  c.los = () => { if (!an) return; s.tweens.add({ targets: c, scale: { from: .93, to: 1 }, duration: 160, ease: 'Back.easeOut' }); los(); };
  c.wahl = ja => f.setTexture(art(ja));
  return c;
}

// Mit den Pfeilen durch beliebig angeordnete Knöpfe gehen. Erst ab der ersten Taste sichtbar, am Tablet stört die Markierung nicht.
class Wahl {
  constructor(knoepfe, i = 0) { this.k = knoepfe; this.i = i; this.an = !!Wahl.tastatur; this.zeig(); }
  zeig() { this.k.forEach((k, n) => k.wahl(this.an && n === this.i)); }
  tasten(t) {
    const r = t.links ? [-1, 0] : t.rechts ? [1, 0] : t.hoch ? [0, -1] : t.runter ? [0, 1] : null;
    if ((r || t.aktion) && !this.an) { this.an = Wahl.tastatur = true; this.zeig(); if (r) return; }
    if (r) {
      const a = this.k[this.i], vor = k => (k.x - a.x) * r[0] + (k.y - a.y) * r[1], quer = k => Math.abs((k.x - a.x) * r[1]) + Math.abs((k.y - a.y) * r[0]);
      const z = this.k.filter(k => k !== a && vor(k) > 5).sort((p, q) => vor(p) + quer(p) * 2 - vor(q) - quer(q) * 2)[0];
      if (z) { this.i = this.k.indexOf(z); this.zeig(); ton({ von: 420, bis: 460, dauer: .05, laut: .06 }); }
    }
    if (t.aktion) this.k[this.i].los();
  }
}

// Fenster: Punkte mit Bild werden Kacheln, ohne Bild breite Knöpfe darunter.
function fenster(s, titel, punkte, satz, davor = null) {   // davor: ein offenes Fenster, das danach wieder dran ist
  const K = punkte.filter(p => p.bild), L = punkte.filter(p => !p.bild), spalten = Math.max(1, G > 1 ? Math.min(8, K.length > 7 ? Math.ceil(K.length / 2) : K.length) : K.length > 10 ? 6 : K.length > 8 ? 5 : K.length > 6 ? 4 : K.length > 5 ? 3 : K.length), reihen = Math.ceil(K.length / spalten);
  const neben = L.filter(p => p.neben).length === 2, zeilen = L.length - (neben ? 1 : 0);   // zwei Knöpfe dürfen nebeneinander stehen
  const kb = G > 1 ? Math.floor(Math.min(spalten < 6 ? 236 : 164 * G, (B - 70) / spalten - 10)) : spalten > 5 ? 143 : 164, zh = G > 1 ? 74 : 62, b = Math.max(560, K.length ? spalten * (kb + 10) + (spalten > 5 ? 34 : 60) : 0), sz = satz ? text(s, B / 2, 0, satz, 20).setWordWrapWidth(b - 56).setDepth(902) : null, hs = sz ? Math.max(34, sz.height + 8) : 0, kh = Math.floor(Math.min(162 * G, (H - 118 - hs - zeilen * (zh + 10)) / Math.max(1, reihen) - 10)), h = 92 + hs + reihen * (kh + 10) + zeilen * (zh + 10) + 14, oben = H / 2 - h / 2;
  const teile = [s.add.rectangle(B / 2, H / 2, B, H, STIL.schleier, .35).setDepth(900).setInteractive(), zeig(s, B / 2, H / 2, platte(s, b, Math.round(h), 'rosa')).setDepth(901),
    text(s, B / 2, oben + 48, titel, 31, STIL.dunkel, 800).setDepth(902)];
  if (sz) teile.push(sz.setY(oben + 71 + hs / 2));
  const ruhe = s.ruhe ?? 250, bis = s.time.now + ruhe * 3; let ab = s.time.now + ruhe; const y0 = oben + 80 + hs;   // so lange zählt kein Tipp
  const zu = () => { teile.forEach(t => t.destroy()); s.dialog = davor; };
  const los = p => () => { if (s.time.now < ab) { ab = Math.min(bis, Math.max(ab, s.time.now + ruhe * .67)); return; } ton({ von: 420, bis: 620 }); zu(); p.los?.(); };
  const kn = [...K.map((p, i) => { const r = Math.floor(i / spalten), n = Math.min(spalten, K.length - r * spalten); return knopf(s, B / 2 + (i % spalten - (n - 1) / 2) * (kb + 10), y0 + kh / 2 + r * (kh + 10), kb, kh, p.text, los(p), p); }),
    ...L.map((p, i) => neben ? knopf(s, B / 2 + (i ? 1 : -1) * Math.min(b * .24, 200), y0 + reihen * (kh + 10) + 3 + zh / 2, Math.min(b * .45, 380), zh, p.text, los(p), p) : knopf(s, B / 2, y0 + reihen * (kh + 10) + 3 + zh / 2 + i * (zh + 10), 480, zh, p.text, los(p), p))];
  kn.forEach(k => k.setDepth(910)); teile.push(...kn); teile.forEach(t => { t.setScrollFactor(0, 0, true); if (davor) t.depth += 40; });
  if (ruhe > 250) s.tweens.add({ targets: kn, alpha: { from: .45, to: 1 }, duration: ruhe, ease: 'Quad.easeIn' });
  const punkteIn = [...K, ...L];
  s.dialog = new Wahl(kn, Math.max(0, punkteIn.findIndex(p => p.an !== false)));
}

function meldung(s, x, y, t, farbe = STIL.dunkel) {
  const m = text(s, x, y, t, 26, farbe, 800).setDepth(850).setStroke(STIL.weiss, 7);
  s.tweens.add({ targets: m, y: y - 54, duration: 1700, ease: 'Quad.easeOut' });
  s.tweens.add({ targets: m, alpha: 0, delay: 1000, duration: 700, onComplete: () => m.destroy() });
}
function funkeln(s, x, y, n = 10, farben = [0xe8437f, 0xffffff, 0xf2b035]) {
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2, r = 46 + (i % 3) * 16, st = s.add.image(x, y, symbol(s, 'stern')).setTint(farben[i % farben.length]).setScale(.2).setDepth(840);
    s.tweens.add({ targets: st, x: x + Math.cos(w) * r, y: y + Math.sin(w) * r * .8, angle: 140, scale: 0, duration: 520 + (i % 3) * 120, ease: 'Quad.easeOut', onComplete: () => st.destroy() });
  }
}
function glitzer(s, x, y, farbe = 0xffffff, gr = .22, fest) {
  const st = s.add.image(x, y, symbol(s, 'stern')).setTint(farbe).setScale(0).setDepth(830);
  if (fest) st.setScrollFactor(0);
  s.tweens.add({ targets: st, scale: gr, angle: 90, yoyo: true, duration: 260, onComplete: () => st.destroy() });
}
function fliege(s, key, x, y, zx, zy, danach, gr = 1) {
  const o = zeig(s, x, y, key).setDepth(845), sc = o.scale * gr;
  o.setScale(sc);
  s.tweens.add({ targets: o, x: zx, duration: 480, ease: 'Sine.easeInOut' });
  s.tweens.add({ targets: o, y: { value: Math.min(y, zy) - 60, duration: 240, ease: 'Quad.easeOut' }, onComplete: () => s.tweens.add({ targets: o, y: zy, duration: 240, ease: 'Quad.easeIn', onComplete: () => { o.destroy(); danach?.(); } }) });
}
const talerText = n => `${zahl(n)} Taler`;
// Im Bogen werfen
function wurf(s, o, x, y, hoehe, ms, danach) {
  const x0 = o.x, y0 = o.y;
  s.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: w => { if (!o.scene) return; const t = w.getValue(); o.x = x0 + (x - x0) * t; o.y = y0 + (y - y0) * t - hoehe * 4 * t * (1 - t); }, onComplete: () => danach?.() });
}
// Geheimer Erfolg: zählt mit und jubelt beim letzten Mal
function geheim(s, k, n = 1) {
  if (S.geheim.includes(k)) return;
  const G = GEHEIM[k]; S.gz[k] = (S.gz[k] || 0) + n; if (S.gz[k] < G.n) return;
  const geld = 50 * S.level; S.geheim.push(k); verdiene(geld); sichern(); s.urkunde(`Geheimer Erfolg: ${G.name}`, `${G.text}. +${talerText(geld)} und ein neuer Hut im Album`, G.bild);
}
const erfahre = n => { S.xp += n * (1 + .1 * dorfStufe('schloss')); }, fund = () => 1 + Math.floor(S.level / 3) + dorfStufe('bruecke');   // wer ein höheres Level hat, findet mehr auf einmal
// Verbesserungen kaufen, in der Küche und im Laden
function werkstatt(s, wo, titel, danach, zurueck) {
  fenster(s, titel, [...Object.entries(VERB).filter(([, v]) => v.wo === wo).map(([k, v]) => {
    const n = stufe(k), voll = n >= v.max, p = verbPreis(k);
    return { bild: symbol(s, k), text: v.name, zahl: n || '', unter: voll ? `${v.sagt(n)}\nFertig ausgebaut` : `${v.sagt(n + 1)}\n${talerText(p)}`, an: !voll && S.taler >= p, los: () => {
      S.taler -= p; S.up[k] = n + 1; if (k === 'gehilfe' && !n) S.markt = uhr(); if (k === 'automat' && !n) S.auto = uhr(); erfahre(5); sichern(); ton({ von: 400, bis: 1200, dauer: .3 }); danach?.(k); werkstatt(s, wo, titel, danach, zurueck); funkeln(s, s.cameras.main.scrollX + B / 2, 120, 16); s.hinweisZeile(`${v.name}: ${v.sagt(n + 1)}`);
    } };
  }), { text: 'Zurück', los: zurueck }], `Du hast ${talerText(S.taler)}`);
}

// ---------- Grundszene: Kamera, Tasten, Anzeige, Pause ----------
class Basis extends Phaser.Scene {
  aufbau({ leiste = true } = {}) {
    this.dialog = null; this.imMenue = false; this.still = false; this.pausiert = null; this.jubel = false; this.karte = null;
    
    this.cameras.main.setOrigin(0, 0).setZoom(2).setScroll(-RX, 0);   // Räume stehen in der Mitte, Laufwelten stellen die Kamera selbst
    this.cameras.main.fadeIn(220, STIL.grund >> 16, STIL.grund >> 8 & 255, STIL.grund & 255);
    const T = this.T = this.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER,E,M,P');
    this.ab = this.time.now + 350;
    this.leiste = leiste ? this.anzeige() : null;
    if (T) { T.M.on('down', () => { Klang.aus = !Klang.aus; }); T.P.on('down', () => this.pause()); }
  }
  pause() {
    if (this.pausiert) { this.pausiert.forEach(o => o.destroy()); this.pausiert = null; this.tweens.resumeAll(); return; }
    this.tweens.pauseAll();
    this.pausiert = [this.add.rectangle(B / 2, H / 2, B, H, STIL.schleier, .45).setScrollFactor(0).setDepth(1000).setInteractive(), text(this, B / 2, H / 2, 'Pause\nTippen zum Weiterspielen', 40, '#FFF7FA', 800).setScrollFactor(0).setDepth(1001)];
    this.pausiert[0].on(E.GAMEOBJECT_POINTER_DOWN, () => this.pause());
  }
  lies() {
    const T = this.T, leer = { x: 0, y: 0 };
    if (!T) return leer;
    const an = (...n) => n.some(k => T[k].isDown) ? 1 : 0, neu = (...n) => n.map(k => Phaser.Input.Keyboard.JustDown(T[k])).some(Boolean);
    const t = { x: an('RIGHT', 'D') - an('LEFT', 'A'), y: an('DOWN', 'S') - an('UP', 'W'), hoch: neu('UP', 'W'), runter: neu('DOWN', 'S'), links: neu('LEFT', 'A'), rechts: neu('RIGHT', 'D'), aktion: neu('SPACE', 'ENTER') };
    return this.time.now < this.ab ? leer : t;
  }
  anzeige() {
    const fix = o => o.setScrollFactor(0, 0, true).setDepth(800);
    fix(zeig(this, B / 2, H - 25, platte(this, B, 54, 'hell')));
    const ziel = fix(text(this, B / 2, H - 25, '', 22, STIL.dunkel, 800));
    fix(knopf(this, B - 62 * G, 40 * G, Math.round(112 * G), Math.round(60 * G), 'Menü', () => this.menue(), { gr: 21 })).setDepth(905);   // auch über offenen Fenstern erreichbar
    let teile = [], alt = '';
    return () => {
      const z = naechstesZiel(); if (ziel.text !== z) { ziel.setText(z).setScale(1); if (ziel.width > B - 50) ziel.setScale((B - 50) / ziel.width); }
      const da = [['taler', zahl(S.taler)], ['rang', S.level], ...(waren() ? [['ware', waren()]] : []), ...zuletzt.filter(k => habe(k)).map(k => [k, habe(k)])], neu = da.join() + Math.floor(S.xp / xpZiel(S.level) * 20);
      if (neu === alt) return;
      alt = neu; teile.forEach(o => o.destroy()); teile = [];
      let x = 14; const inhalt = [];
      for (const [k, n] of da) { const i = zeig(this, x + 16, 38, k === 'ware' ? warenbild(this, 'erdbeere') : symbol(this, k)); i.setScale(i.scale * (k === 'ware' ? .58 : .84)); const t = text(this, x + 37, 39, n, 21 / G, STIL.dunkel, 800).setOrigin(0, .5); inhalt.push(fix(i), fix(t)); if (k === 'rang') { const b = 46, xb = x + 44 + t.width; inhalt.push(fix(this.add.rectangle(xb, 39, b, 12, 0xf1dcd6).setOrigin(0, .5).setStrokeStyle(2, STIL.keks)), fix(this.add.rectangle(xb + 1, 39, (b - 2) * Math.min(1, S.xp / xpZiel(S.level)), 9, STIL.gold).setOrigin(0, .5))); x += b + 8; } x += 50 + t.width; }
      const eng = Math.min(G, (B - (this.scene.key === 'Garten' ? 284 : 136) * G) / x); if (eng !== 1) { inhalt.forEach(o => { o.x *= eng; o.y = 38 * G + (o.y - 38) * eng; o.setScale(o.scale * eng); }); x *= eng; }   // volle Vorräte passen neben den Tonknopf
      teile = [fix(zeig(this, (x + 8) / 2 + 2, 38 * G, platte(this, Math.ceil((x + 8) / 20) * 20, Math.round(54 * G), 'hell'))).setDepth(799), ...inhalt];
    };
  }
  // Menü mitten im Spiel. Ein offenes Fenster bleibt darunter liegen.
  menue() {
    if (this.pausiert || this.still || this.imMenue) return;
    const davor = this.dialog, los = f => () => { this.imMenue = false; f?.(); };
    this.imMenue = true; sichern();
    fenster(this, 'Menü', [{ text: 'Weiterspielen', los: los() }, Netz.an ? { text: `Raum ${Netz.codeText(Netz.raum)}`, los: los(() => raumFenster(this, davor)) } : { text: 'Spielstand sichern oder laden', los: los(() => { sichern(); Spielstand.oeffnen(); }) },
      ...(window.Vollbild?.kann ? [{ text: Vollbild.text, los: los(() => Vollbild.schalten()) }] : []),
      { text: Klang.aus ? 'Ton einschalten' : 'Ton ausschalten', los: los(() => { Klang.aus = !Klang.aus; geheim(this, 'disko'); this.menue(); }) },
      { text: 'Zum Startbild', los: los(() => this.wechsel('Titel')) }], 'Dein Spiel speichert sich von selbst.', davor);
  }
  wechsel(ziel, daten) {
    if (this.still) return;
    this.still = true; sichern(); ton({ von: 300, bis: 480, dauer: .15, laut: .08 });
    this.cameras.main.fadeOut(180, 252, 228, 236);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.children.removeAll(true); raeumeAuf(this); });
    this.time.delayedCall(190, () => this.scene.start(ziel, daten ?? {}));   // ohne Angaben gäbe Phaser der Szene die vom letzten Mal
  }
  // Markthilfe verkauft überall weiter, sechs Stück je Sorte bleiben für Aufträge da
  arbeiten() {
    if (!imSpiel) return;
    const n = stufe('gehilfe'), jetzt = uhr(), leitet = Netz.leitet();   // zu mehreren arbeiten die Helfer nur auf einem Gerät
    if (n && leitet) {
      S.markt = Math.max(S.markt || jetzt, jetzt - offline()); let geld = 0, stk = 0;
      while (jetzt - S.markt >= gehilfeTakt(n)) {
        const a = Object.keys(REZEPT).reverse().find(k => ware(k) > 6); if (!a) { S.markt = jetzt; break; }
        S.markt += gehilfeTakt(n); S.ware[a]--; geld += preis(a); stk++;
      }
      if (stk) { verdiene(geld); S.verkauft += stk; zaehle('verkauf', stk); erfahre(stk); if (stk > 8) this.time.delayedCall(700, () => this.hinweisZeile(`Deine Markthilfe hat ${stk} Stück für ${talerText(geld)} verkauft`)); else if (this.scene.key === 'Garten') meldung(this, 160, 130, `+${talerText(geld)}`); }
    }
    if (leitet) { this.melkmaschine(jetzt); this.automat(jetzt); }
    if (leitet && S.xp >= xpZiel(S.level) && !this.dialog && !this.jubel && this.phase !== 'ofen') this.levelAuf();
    const summe = abzSumme();
    if (leitet && summe > (S.abz || 0)) {
      const alt = this.abzAlt ?? {}, k = Object.keys(ABZEICHEN).find(x => abzStufe(x) > (alt[x] ?? 0)) ?? 'ernte', geld = 20 * (summe - S.abz) * abzStufe(k) ** 2; S.abz = summe; verdiene(geld);
      this.urkunde(`Abzeichen: ${ABZEICHEN[k].name}, Stufe ${abzStufe(k)}`, `2 % mehr Taler für immer und ${talerText(geld)} Belohnung`, ABZEICHEN[k].bild);
    }
    this.abzAlt = Object.fromEntries(Object.keys(ABZEICHEN).map(k => [k, abzStufe(k)]));
    if (this.warTaler > 0 && S.taler === 0 && S.verkauft) geheim(this, 'pleite'); this.warTaler = S.taler;
    if (jetzt - (this.gesichert ?? 0) > 4000) { this.gesichert = jetzt; sichern(); }
  }
  // Die Melkmaschine geht reihum und melkt volle Kühe, auch wenn du woanders bist
  melkmaschine(jetzt) {
    const n = stufe('melker'); if (!n || !S.kuehe.length) return;
    S.melkt = Math.max(S.melkt || jetzt, jetzt - offline()); let summe = 0;
    while (jetzt - S.melkt >= melkTakt(n)) {
      S.melkt += melkTakt(n); const i = S.kuehe.findIndex((k, i) => i !== this.gemolken?.i && (k.rest || S.melkt - k.seit >= milchZeit())); if (i < 0) continue;
      const m = S.kuehe[i].rest || sahneMenge(); S.kuehe[i] = { seit: S.melkt }; plus('sahne', m); zaehle('melk', m); summe += m;
      if (jetzt - S.melkt < melkTakt(n) && this.kuehe?.[i]) { const k = this.kuehe[i]; meldung(this, k.x, k.y - 90, `+${m} Sahne`, STIL.blau); }
    }
    if (summe > 60) this.time.delayedCall(2300, () => this.hinweisZeile(`Deine Melkmaschine hat ${zahl(summe)} Sahne gemolken`));
  }
  // Der Backautomat backt überall weiter. Er nimmt nur, was doppelt da ist, damit für dich immer etwas bleibt.
  automat(jetzt) {
    const n = stufe('automat'); if (!n) return;
    S.auto = Math.max(S.auto || jetzt, jetzt - offline()); let stk = 0;
    while (jetzt - S.auto >= autoTakt(n)) {
      const a = S.samen.filter(a => S.gebacken[a] && Object.entries(REZEPT[a].braucht).every(([k, m]) => habe(k) >= m * 2)).sort((p, q) => REZEPT[q].preis - REZEPT[p].preis)[0]; if (!a) { S.auto = jetzt; break; }
      S.auto += autoTakt(n); Object.entries(REZEPT[a].braucht).forEach(([k, m]) => { S.hat[k] -= m; }); const m = 3 + stufe('verzierer'); S.ware[a] = ware(a) + m; S.stueck[a] = (S.stueck[a] || 0) + m; stk += m;
    }
    if (!stk) return;
    zaehle('back', stk); erfahre(stk); if (stk > 20) this.time.delayedCall(1500, () => this.hinweisZeile(`Dein Backautomat hat ${zahl(stk)} Stück gebacken`)); else if (this.scene.key === 'Garten') meldung(this, 850, 200, `+${stk} gebacken`);
  }
  urkunde(titel, satz, sym) {
    if (this.karte || !['wahl', undefined].includes(this.phase)) { this.time.delayedCall(1500, () => this.urkunde(titel, satz, sym)); return; }
    const k = this.karte = this.add.container(B / 2, -90, [zeig(this, 0, 0, platte(this, Math.round(640 * G), Math.round(104 * G), 'hell')), zeig(this, -266 * G, 0, symbol(this, sym)).setScale(.5 * G), text(this, 34 * G, -17 * G, titel, 25, STIL.rotT, 800), text(this, 34 * G, 19 * G, satz, 17)]);
    [k.list[2], k.list[3]].forEach(o => o.width > 500 * G && o.setScale(500 * G / o.width)); k.setDepth(960).setScrollFactor(0, 0, true);
    [659, 784, 988, 1319].forEach((f, i) => this.time.delayedCall(i * 80, () => ton({ von: f, dauer: .25 }))); this.tweens.add({ targets: k.list[1], angle: { from: -12, to: 12 }, yoyo: true, repeat: 6, duration: 180 });
    this.tweens.add({ targets: k, y: 112 * G, duration: 420, ease: 'Back.easeOut' }); this.tweens.add({ targets: k, y: -90, delay: 3200, duration: 320, ease: 'Quad.easeIn', onComplete: () => { k.destroy(); this.karte = null; } });
  }
  hinweisZeile(t) { const m = text(this, B / 2, H - 82, t, 24, STIL.blau, 800).setStroke(STIL.weiss, 9).setScrollFactor(0).setDepth(960); if (m.width > B - 30) m.setScale((B - 30) / m.width); this.tweens.add({ targets: m, alpha: 0, delay: 3200, duration: 600, onComplete: () => m.destroy() }); }
  levelAuf() {
    S.xp -= xpZiel(S.level); S.level++; const geld = Math.round(12 * S.level ** 1.5); verdiene(geld); sichern(); this.jubel = true;
    const y = 200, t = [this.add.image(B / 2, y, strahlenbild(this)).setTint(0xffd45e), zeig(this, B / 2, y - 10, symbol(this, 'rang')), text(this, B / 2, y - 6, S.level, 44, STIL.weiss, 800).setStroke(STIL.dunkel, 7), text(this, B / 2, y + 88, `Level ${S.level}! Geschenk: ${talerText(geld)}`, 32, STIL.dunkel, 800).setStroke(STIL.weiss, 9)];
    t.forEach((o, i) => o.setScrollFactor(0).setDepth(870 + i)); this.tweens.add({ targets: t[0], angle: 80, duration: 2600 });
    const g = t[1].scale * 3.4; this.tweens.add({ targets: t[1], scale: { from: 0, to: g }, duration: 420, ease: 'Back.easeOut' });
    [523, 659, 784, 1047].forEach((f, i) => this.time.delayedCall(i * 100, () => ton({ von: f, dauer: .3 })));
    this.tweens.add({ targets: t, alpha: 0, delay: 2100, duration: 450, onComplete: () => { t.forEach(o => o.destroy()); this.jubel = false; } });
  }
  // true: diese Runde nichts tun
  takt(t, ms) {
    this.leiste?.();
    if (this.pausiert) return true;
    if (S.haus) S.zeit += Math.min(ms, 100);
    this.arbeiten();
    if (this.dialog) { this.dialog.tasten(t); return true; }
    return this.still;
  }
}

// ---------- Laufen: antippen, Finger halten oder Pfeiltasten ----------
class Laufwelt extends Basis {
  start(x, y, breite, rand) {
    this.aufbau();
    this.breite = breite; this.rand = rand; this.weg = null; this.orte = []; this.finger = null;
    this.ich = gestalt(this, x, y, figurbild(this, S.look, 'schuerze'));
    this.begleiter = tiere().map((k, i) => Object.assign(gestalt(this, x - 46 - i * 40, y + 6, tierbild(this, k)), { art: k }));
    this.hinweis = text(this, 0, 0, '', 21, STIL.aufBlau, 800).setBackgroundColor(STIL.blau).setPadding(12, 7).setDepth(700);
    this.marke = this.add.ellipse(0, 0, 34, 13).setStrokeStyle(3, STIL.pink).setDepth(251).setVisible(false);
    this.wolken = [0, 1, 2].map(i => zeig(this, i * 520 + 100, 96 + i * 26, wolkenbild(this)).setScrollFactor(.4, 1).setDepth(1).setAlpha(.9));
    this.input.on(E.POINTER_DOWN, (p, ueber) => {
      if (this.dialog || this.pausiert || ueber.length) return;
      const { x, y } = p.positionToCamera(this.cameras.main), wo = this.wolken.find(w => Math.abs(w.x - this.cameras.main.scrollX * .4 - p.x / 2) < 62 && Math.abs(w.y - p.y / 2) < 30);
      const ort = this.orte.filter(o => o.text()).map(o => ({ o, d: o.feld?.contains(x, y) ? 0 : Math.hypot(o.x - x, o.y - (o.mitte ?? 18) - y) })).filter(e => e.d < 66).sort((a, b) => (a.o.nachrang ?? 0) - (b.o.nachrang ?? 0) || a.d - b.d)[0]?.o;
      if (wo && !ort) {   // Haus und Laden gehen vor
        ton({ von: 700, bis: 900, form: 'sine' }); this.tweens.add({ targets: wo, scaleX: { from: MASS.wolke * 1.3, to: MASS.wolke }, scaleY: { from: MASS.wolke * .7, to: MASS.wolke }, x: wo.x + 40, duration: 420, ease: 'Back.easeOut' }); geheim(this, 'wolke'); return; }
      // Antippen bringt die Figur zum Tanzen, die Tiere machen mit. Was man gerade tun kann, geht vor.
      const ich = this.ich, getroffen = Math.abs(x - ich.x) < 30 && y > ich.y - 104 && y < ich.y + 6;
      if (getroffen && !this.ernte && !this.laeuft && (!ort || ort.beet !== undefined && [1, 2].includes(this.stufe(ort.beet)))) { this.weg = null; tanzen(this, [ich, ...this.begleiter.filter(k => !k.spielt)]); return; }
      if (ort && this.anstellen?.(ort)) return;
      this.reihe = [];
      this.weg = ort ? { ort } : { x, y }; this.finger = ort ? null : p;
    });
    const los = p => { if (this.finger === p) this.finger = null; };
    this.input.on(E.POINTER_UP, los); this.input.on(E.POINTER_UP_OUTSIDE, los);
    this.kamera(1); this.andere = new Map();
    if (Netz.an) knopf(this, 74 * G, 108 * G, Math.round(128 * G), Math.round(62 * G), 'Rufen', () => { if (!this.dialog && !this.pausiert) zurufe(this); }, { gr: 22 }).setDepth(790).setScrollFactor(0, 0, true);
    if (Netz.an && this.registry.get('raumNeu')) { this.registry.set('raumNeu', false); this.time.delayedCall(700, () => fenster(this, `Euer Raumcode: ${Netz.codeText(Netz.raum)}`, [{ text: 'Los geht’s' }], 'Die anderen tippen im Startbild auf „Zusammen spielen“ und geben den Code ein. Du findest ihn immer im Menü.')); }
  }
  ort(o) { this.orte.push(o); return o; }
  kamera(f) { const c = this.cameras.main, z = Phaser.Math.Clamp(this.ich.x - B / 2, 0, this.breite - B); c.scrollX += (z - c.scrollX) * f; }
  nah() {
    return this.orte.filter(o => o.text()).map(o => ({ o, d: Math.hypot(o.x - this.ich.x, o.y - this.ich.y) })).filter(e => e.d < WERTE.reichweite)
      .sort((a, b) => (a.o.nachrang ?? 0) - (b.o.nachrang ?? 0) || a.d - b.d)[0]?.o;
  }
  update(zeit, ms) {
    const t = this.lies(), G = this.rand, ich = this.ich; mitspieler(this, zeit, ms);
    this.wolken.forEach((w, i) => { w.x += ms * (.004 + i * .002); if (w.x > this.breite) w.x = -80; });
    if (this.takt(t, ms)) { this.hinweis.setVisible(false); this.finger = null; return false; }
    let { x, y } = t, tun = null;
    if (x || y) this.weg = this.finger = null;
    if (this.finger?.isDown) { const p = this.finger.positionToCamera(this.cameras.main); this.weg = { x: p.x, y: p.y }; }
    const schritt = WERTE.tempo * (1 + .12 * stufe('schuhe')) * Math.min(ms, 50) / 1000, w = this.weg;
    if (w) {
      if (w.ort && !w.ort.text()) this.weg = null;
      const zx = Phaser.Math.Clamp(w.ort?.x ?? w.x, G.left, G.right), zy = Phaser.Math.Clamp(w.ort ? w.ort.y + (w.ort.davor ?? 0) : w.y, G.top, G.bottom);
      x = zx - ich.x; y = zy - ich.y;
      this.marke.setPosition(zx, zy);
      if (Math.hypot(x, y) <= schritt) { ich.setPosition(zx, zy); tun = w.ort; this.weg = null; x = y = 0; }
    }
    this.marke.setVisible(!!this.weg);
    const l = Math.hypot(x, y); this.laeuft = l > 0;
    this.steht = l || this.ernte ? 0 : (this.steht ?? 0) + ms; if (this.steht > 60000) { this.steht = 0; geheim(this, 'zwerg'); }
    if (l && Math.abs(x / l) > .5 && Math.sign(x) !== this.seite) { this.seite = Math.sign(x); this.wenden = [...(this.wenden ?? []), zeit].filter(q => zeit - q < 5000); if (this.wenden.length > 11) geheim(this, 'zickzack'); }
    if (l) {
      ich.x = Phaser.Math.Clamp(ich.x + x / l * schritt, G.left, G.right); ich.y = Phaser.Math.Clamp(ich.y + y / l * schritt, G.top, G.bottom);
      if (Math.abs(x / l) > .2) ich.scaleX = Math.sign(x);
    }
    this.geh(ich, l > 0, zeit);
    ich.setDepth(ich.y);
    this.begleiter.forEach((k, i) => {
      if (k.spielt) return;
      const vor = i ? this.begleiter[i - 1] : ich, dx = vor.x - k.x, dy = vor.y + 3 - k.y, d = Math.hypot(dx, dy), weit = d > (i ? 46 : 62);
      if (weit) { const v = schritt * (d > 160 ? 1.5 : .97); k.x += dx / d * v; k.y += dy / d * v; if (Math.abs(dx) > 4) k.scaleX = Math.sign(dx); }
      this.geh(k, weit, zeit + i * 300); k.setDepth(k.y);
    });
    this.kamera(1 - Math.pow(.0015, ms / 1000));
    const n = this.nah();
    this.hinweis.setVisible(!!n);
    if (n) { const b = this.hinweis.setText(n.text()).width / 2, sx = this.cameras.main.scrollX; this.hinweis.setPosition(Phaser.Math.Clamp(n.x, sx + b + 6, sx + B - b - 6), n.y - (n.hoch ?? 112)); }
    if (tun?.text()) tun.los(); else if (t.aktion && n) n.los();
    return true;
  }
  geh(c, laeuft, zeit) { const b = c.list[1]; c.mimik.geht(laeuft); if (c.mimik.rig) return void b.setY(3); b.y = 3 - (laeuft ? Math.abs(Math.sin(zeit / 85)) * 7 : 0); b.setAngle(laeuft ? Math.sin(zeit / 85) * 4 : 0); c.scaleY = laeuft ? 1 : 1 + Math.sin(zeit / 420) * .014; }
}

// ---------- Titel ----------
class Titel extends Basis {
  constructor() { super('Titel'); }
  create() {
    if (this.registry.get('stilNeu')) { this.registry.set('stilNeu', false); vergissBilder(this); }
    Netz.ende(); this.aufbau({ leiste: false }); imSpiel = false;
    zeig(this, 800 - RX, H / 2, landbild(this, 'garten', 1600, 1)); const breit = RX > 90, hx = breit ? 160 : 0;
    const h = zeig(this, 752 + hx, 490, hausbild(this, 4, 1), true); h.setScale(h.scale * 1.15);
    [['katze', 562], ['hase', 915], ['hund', 492]].forEach(([k, x], i) => { const g = gestalt(this, x + hx, 512 + i * 8, tierbild(this, k)); g.setScale(1.25 * (x > 700 ? -1 : 1), 1.25); this.tweens.add({ targets: g, scaleY: 1.3, yoyo: true, repeat: -1, duration: 700 + i * 130, ease: 'Sine.easeInOut' }); });
    const t = zeig(this, breit ? 215 : 302, 158, titelbild(this)); t.setScale(t.scale * .92);
    if (!RUHIG) this.tweens.add({ targets: t, angle: { from: -1.2, to: .8 }, yoyo: true, repeat: -1, duration: 2600, ease: 'Sine.easeInOut' });
    const alt = geladen(), neu = () => this.wechsel('Avatar', { neu: true });
    const p = [{ t: 'Neues Spiel', los: () => alt ? fenster(this, 'Neues Spiel anfangen?', [{ text: 'Doch weiterspielen', los: () => p[0].los() }, { text: 'Neues Spiel', los: neu }], 'Dein altes Spiel kannst du unter Spielstand zurückholen.') : neu() }, { t: 'Zusammen spielen', los: () => this.wechsel('Zusammen') }, { t: 'Spielstand', los: () => Spielstand.oeffnen() }];
    if (alt) p.unshift({ t: `Weiterspielen, Level ${alt.level}`, los: () => { S = alt; imSpiel = true; zuletzt = Object.keys(S.hat).filter(k => habe(k)).slice(-5); this.wechsel('Garten'); } });
    const kn = p.map((o, i) => knopf(this, ...(breit ? [215 + (i % 2 * 2 - 1) * 173, 372 + Math.floor(i / 2) * 94, 336, 84] : [290, (p.length > 3 ? 316 : 330) + i * (p.length > 3 ? 63 : 74), 340, p.length > 3 ? 60 : 70]), o.t, () => { ton({ von: 300, bis: 700 }); o.los(); }, { gr: 27 }));
    // Stil wählen: jede Kachel zeigt denselben Kuchen in ihrem Stil
    const stile = Object.entries(STILE).map(([k, o], i) => {
      const x = X(M + (i - 2) * 178), c = knopf(this, x, 584, W(170), 90, '', () => this.stilWechseln(k));
      const q = zeig(this, -50, 0, probebild(this, k)); q.setScale(q.scale * .9); q.x = W(-50); c.add([q, text(this, W(32), 1, o.name, 20, STIL.dunkel, 800)]); if (c.list[3].width > W(90)) c.list[3].setScale(W(90) / c.list[3].width);
      const w = c.wahl; c.wahl = ja => w(ja || k === stil); return c;
    });
    this.wahl = new Wahl([...kn, ...stile]);
  }
  stilWechseln(k) {
    if (k === stil || this.wechselt) return;
    this.wechselt = true; ton({ von: 400, bis: 1000, dauer: .25 }); nimmStil(k); merkeStil();
    const neu = () => { this.wechselt = false; this.registry.set('stilNeu', true); this.scene.restart(); }; ladeSchrift().then(neu, neu);
  }
  update(z, ms) { const t = this.lies(); if (this.takt(t, 0)) return; this.wahl.tasten(t); if (Math.random() < ms / 200) glitzer(this, 612 + (RX > 90 ? 160 : 0) + Math.random() * 280, 250 + Math.random() * 250); }
}

// ---------- Avatar ----------
class Avatar extends Basis {
  constructor() { super('Avatar'); }
  create({ neu, look } = {}) {
    neu = neu && !imSpiel;   // mitten im Spiel nur umziehen, nie neu anfangen
    this.aufbau({ leiste: false });
    this.neu = neu; this.look = { ...(look ?? (neu ? LEER() : S).look) };
    zeig(this, M, H / 2, landbild(this, 'wald', 1500));
    text(this, M, 52, 'So siehst du aus', 40, STIL.dunkel, 800);
    zeig(this, X(190), 355, platte(this, W(290), 550, 'rosa')); zeig(this, X(652), 355, platte(this, W(590), 550, 'rosa'));
    this.puppe = person(this, X(190), 545, figurbild(this, this.look, 'schuerze')).setScale(3.3);
    this.add.zone(X(190), 370, 230, 360).setInteractive().on(E.GAMEOBJECT_POINTER_DOWN, () => { if (!this.dialog) tanzen(this, [this.puppe]); }); text(this, X(190), 590, 'Tipp mich an!', 20, STIL.blau, 800);
    const kn = [];
    Object.entries({ figur: 'Figur', frisur: 'Frisur', haar: 'Haarfarbe', haut: 'Hautfarbe', kleidung: 'Kleidung' }).forEach(([k, name], r) => {
      const y = 128 + r * 88, n = k === 'figur' ? 2 : 4;
      text(this, X(456), y, name, 24, STIL.dunkel, 800);
      for (let i = 0; i < n; i++) {
        const c = knopf(this, X(n === 2 ? 626 + i * 202 : 576 + i * 101), y, W(n === 2 ? 196 : 96), 84, '', () => { this.look[k] = i; ton({ von: 400 + i * 80, bis: 520 + i * 80 }); this.neuMalen(); });
        c.bd = zeig(this, n === 2 ? W(-52) : 0, 0, this.auswahl(k, i)); c.bd.setScale(c.bd.scale * .88); c.add(c.bd); if (n === 2) c.add(text(this, W(30), 1, ['Mädchen', 'Junge'][i], 21, STIL.dunkel, 800)); c.k = k; c.i = i; kn.push(c);
      }
    });
    kn.push(knopf(this, X(727), 576, W(400), 70, neu ? 'Los geht’s' : 'Fertig', () => { if (neu) { Spielstand.aufheben(); S = LEER(); } S.look = this.look; imSpiel = true; this.wechsel('Garten'); }, { gr: 28 }));
    this.kn = kn; this.wahl = new Wahl(kn);
    this.haken = {}; this.neuMalen();
  }
  auswahl(k, i) {
    const f = k === 'figur' ? i : this.look.figur ?? 0;
    return bild(this, `opt_${k}_${i}_${f}`, 72, 72, m => { if (k === 'haar' || k === 'haut') return keks(m, Kreis(36, 36, 22), LOOK[k][i], 3); if (k !== 'kleidung') m.translate(0, 4); else { m.translate(36, 36); m.scale(1.15, 1.15); m.translate(-36, -76); m.beginPath(); m.rect(0, 51, 72, 60); m.clip(); } malFigur(m, { ...LEER().look, ...(k === 'figur' && i ? { frisur: 0 } : {}), figur: f, [k]: i }); });
  }
  neuMalen() {
    for (const c of this.kn) if (c.k === 'frisur' || c.k === 'kleidung') c.bd.setTexture(this.auswahl(c.k, c.i));
        this.puppe.mimik.anziehen(this.look, 'schuerze'); this.puppe.mimik.fuehle('froh', 1100);
    this.tweens.add({ targets: this.puppe, scaleY: { from: 3.05, to: 3.3 }, duration: 260, ease: 'Back.easeOut' });
    for (const c of this.kn) if (c.k && (this.look[c.k] ?? 0) === c.i) (this.haken[c.k] ??= zeig(this, 0, 0, symbol(this, 'herz')).setDepth(920)).setPosition(c.x + W(c.k === 'figur' ? 82 : 34), c.y - 28);
  }
  update() { const t = this.lies(); if (!this.takt(t, 0)) this.wahl.tasten(t); }
}

// ---------- Garten ----------
class Garten extends Laufwelt {
  constructor() { super('Garten'); }
  create({ von, wo } = {}) {
    const W = 1600, Eckig = Phaser.Geom.Rectangle; this.jz = jahreszeit();
    this.land = zeig(this, W / 2, H / 2, landbild(this, 'garten', W, this.jz)).setDepth(0);
    this.haus = this.add.container(760, 258).setDepth(258);
    zeig(this, 160, 272, budenbild(this, 'markt'), true).setDepth(259); zeig(this, 405, 272, budenbild(this, 'laden'), true).setDepth(259); zeig(this, 1300, 300, wegweiserbild(this), true).setDepth(259);
    const [x, y] = { Kueche: [760, 300], Laden: [430, 300], Markt: [180, 300], Land: [1260, 330] }[von] ?? [760, 330], [px, py] = wo ?? [x, y];
    this.start(px, py, W, new Eckig(40, 278, W - 80, 300));
    this.malHaus();
    this.ort({ x: 760, y: 282, hoch: 150, feld: new Eckig(620, 40, 280, 225), text: () => this.hausText(), los: () => this.hausTun() });
    this.ort({ x: 405, y: 282, hoch: 100, feld: new Eckig(310, 100, 190, 175), text: () => 'In den Laden', los: () => this.wechsel('Laden') });
    this.ort({ x: 160, y: 282, hoch: 100, feld: new Eckig(65, 100, 190, 175), text: () => 'Auf den Markt', los: () => this.wechsel('Markt') });
    this.ort({ x: 1300, y: 312, hoch: 150, feld: new Eckig(1230, 170, 145, 130), text: () => 'Reisen', los: () => this.reisen() });
    zeig(this, 578, 300, tafelbild(this), true).setDepth(300);
    this.ort({ x: 578, y: 306, hoch: 134, mitte: 60, text: () => S.verkauft > 0 && 'Aufträge', los: () => this.tafel() });
    for (const k of dekos()) { const [dx, dy] = { blumen: [932, 304], laterne: [282, 304], bank: [1012, 302], vogel: [1096, 300], windrad: [1190, 306], brunnen: [1432, 312], bogen: [1535, 312], statue: [1500, 480] }[k]; zeig(this, dx, dy, dekobild(this, k), true).setDepth(dy); if (k === 'windrad') this.rotor = zeig(this, dx, dy - 84, rotorbild(this)).setDepth(dy + 1); }
    this.reihe = []; this.ernte = null; this.ring = this.add.graphics().setDepth(705);
    this.beete = S.beete.map((_, i) => {
      const [bx, by] = beetLage(i);
      const b = { bx, by, boden: zeig(this, bx, by, beetbild(this, 'plan')).setDepth(250), pflanze: zeig(this, bx, by + 14, pflanzenbild(this, 'erdbeere', 1), true).setDepth(by + 6).setVisible(false), stand: null };
      b.preis = text(this, bx, by, '', 20, STIL.blau, 800).setDepth(252);
      b.marke = zeig(this, bx + 52, by - 26, symbol(this, 'korb')).setDepth(by + 8).setVisible(false); b.marke.setScale(b.marke.scale * .7);
      this.ort({ beet: i, x: bx, y: by, davor: 30, hoch: 104, mitte: 0, text: () => this.beetText(i), los: () => this.beetTun(i) });
      return b;
    });
    this.begleiter.forEach(k => this.ort({ get x() { return k.x; }, get y() { return k.y; }, mitte: 24, nachrang: 1, hoch: 72, text: () => !k.spielt && WARE[k.art].name, los: () => this.tierTun(k) }));
    this.weide();
    if (neuerTag()) this.time.delayedCall(900, () => { if (!this.karte) this.urkunde('Ein neuer Tag, ein neuer Stempel!', 'Schau auf dein Blatt „Heute“', 'stempel'); });
    if (S.tag.auf.length) { this.heute = knopf(this, B - 272 * G, 108 * G, Math.round(192 * G), Math.round(62 * G), 'Heute', () => { if (!this.dialog && !this.pausiert) this.wechsel('Heute'); }, { gr: 22 }).setDepth(790).setScrollFactor(0, 0, true); const i = zeig(this, -58 * G, 0, symbol(this, 'kalender')); i.setScale(i.scale * G); this.heute.list[1].x = 12 * G; this.punkt = this.add.circle(80 * G, -22 * G, 11 * G, STIL.pink).setStrokeStyle(2.5, 0xffffff); this.heute.add([i, this.punkt]); } else this.heute = null;
    this.saatKnopf();
    knopf(this, B - 196 * G, 40 * G, Math.round(124 * G), Math.round(62 * G), 'Album', () => { if (!this.dialog && !this.pausiert) this.wechsel('Album'); }).setDepth(790).setScrollFactor(0, 0, true);
    if (stufe('helfer')) { this.helfer = gestalt(this, 700, 350, helferbild(this)); this.helfer.t = 0; } else this.helfer = null;
    this.aufholen();
    this.wetter();
    if (komplett() && !S.fest) this.fest();
  }
  wetter() {
    this.fall?.destroy(); if (RUHIG) return;
    const j = this.jz;
    this.fall = this.add.particles(0, 0, flockenbild(this, j), { x: { min: -60, max: B + 60 }, y: j === 1 ? { min: 60, max: H } : -12, lifespan: j === 1 ? 1500 : 12000, frequency: j === 3 ? 170 : j === 1 ? 260 : 420, speedY: j === 1 ? { min: -12, max: -4 } : { min: 42, max: 72 }, speedX: { min: -18, max: 22 }, rotate: { min: 0, max: 360 }, scale: j === 1 ? { start: .6, end: 0 } : { min: .3, max: .75 } }).setScrollFactor(0).setDepth(760);
  }
  saatKnopf() {
    this.saat?.destroy(); if (S.samen.length < 2) return;
    this.saat = knopf(this, B - 84 * G, 142 * G, Math.round(150 * G), Math.round(124 * G), FRUCHT[S.saat].name, () => this.saatWahl(), { bild: symbol(this, S.saat), unter: 'Samen wechseln' }).setDepth(790).setScrollFactor(0, 0, true);
  }
  saatWahl() {
    if (this.dialog || this.pausiert || S.samen.length < 2) return;
    fenster(this, 'Was möchtest du säen?', S.samen.map(a => ({ bild: symbol(this, a), text: FRUCHT[a].name, unter: `für ${REZEPT[a].name}`, los: () => { S.saat = a; sichern(); this.saatKnopf(); } })));
  }
  update(zeit, ms) {
    const frei = super.update(zeit, ms);
    if (frei) { this.pfluecken(ms, zeit); this.melken(ms); } else this.ring.clear();
    this.kuehe.forEach((k, i) => { const v = i < S.kuehe.length && !!kuhVoll(S.kuehe[i]); k.kanne.setVisible(v); if (v) k.kanne.y = k.y - 92 + Math.sin(zeit / 260 + i) * 4; if (k.war !== v) { if (v && k.war !== undefined) k.mimik.fuehle('froh', 1300); k.war = v; } });
    // Was Mitspieler gebaut oder gekauft haben
    if (this.hausWar !== S.haus) { this.malHaus(true); if (!this.kuehe.length && S.haus) this.weide(); }
    while (S.haus && this.kuehe.length && this.kuehe.length < S.kuehe.length) this.kuhHin(this.kuehe.length, true);
    if (stufe('helfer') && !this.helfer) { this.helfer = gestalt(this, 700, 350, helferbild(this)); this.helfer.t = 0; }
    this.punkt?.setVisible(neuesHeute()); S.hier = uhr(); if (this.rotor) this.rotor.angle += ms * .05;
    if (frei && this.T?.E && Phaser.Input.Keyboard.JustDown(this.T.E)) this.saatWahl();
    if (jahreszeit() !== this.jz) {
      this.jz = jahreszeit(); this.cameras.main.flash(500, 255, 247, 250);
      { const l = landbild(this, 'garten', 1600, this.jz); this.land.setTexture(l); raeumeAuf(this, l); } this.malHaus(); this.wetter();
      meldung(this, this.ich.x, this.ich.y - 120, JAHR[this.jz] + '!', STIL.blau);
    }
    this.beete.forEach((b, i) => {
      const st = this.stufe(i), k = i < S.felder ? (S.beete[i] ? S.beete[i].art + st : 'leer') : i === S.felder ? 'neu' : 'plan';
      if (b.stand !== k) { b.stand = k; this.malBeet(b, i, st); }
      if (st === 3) { b.pflanze.setAngle(Math.sin(zeit / 500 + i) * 1.2); if (Math.random() < ms / 420) glitzer(this, b.bx + Phaser.Math.Between(-52, 52), b.by - Phaser.Math.Between(4, 52)); }
    });
    if (S.haus > 3 && Math.random() < ms / 160) glitzer(this, 760 + Phaser.Utils.Array.GetRandom([-86, 86]) + Phaser.Math.Between(-36, 36), 256 - Phaser.Math.Between(5, 160), [0xffffff, 0xf2b035][Math.random() * 2 | 0]);
  }
  // ---------- Weide: Kühe geben Sahne für die Torten ----------
  weide() {
    this.kuehe = []; this.gemolken = null; if (!S.haus) return;
    if (!S.kuehe.length) { S.kuehe.push({ seit: 0 }); sichern(); this.time.delayedCall(1200, () => this.hinweisZeile('Kuh Frieda ist auf deine Weide gezogen. Sie gibt Sahne für Torten.')); }
    zeig(this, 236, 470, weidebild(this)).setDepth(240); zeig(this, 418, 412, weideschild(this), true).setDepth(412);
    this.ort({ x: 418, y: 420, hoch: 108, mitte: 40, text: () => 'Herde und Melkgeräte', los: () => this.herde() });
    S.kuehe.forEach((_, i) => this.kuhHin(i));
  }
  kuhHin(i, neu) {
    const x = 96 + (i % 4) * 84 + (i > 3 ? 34 : 0), y = 462 + (i > 3 ? 84 : 0), k = gestalt(this, x, y, tierbild(this, 'kuh' + i % 4));
    k.scaleX = i % 3 === 1 ? -1 : 1; k.setDepth(y); k.kanne = zeig(this, x, y - 92, symbol(this, 'sahne')).setDepth(y + 60).setVisible(false); this.kuehe[i] = k;
    this.ort({ x, y, kuh: i, davor: 16, hoch: 118, mitte: 34, text: () => kuhVoll(S.kuehe[i]) ? (this.gemolken?.i === i ? 'Tippen hilft mit' : `${KUHNAME[i]} melken`) : `${KUHNAME[i]}: noch ${Math.max(1, Math.ceil((milchZeit() - uhr() + S.kuehe[i].seit) / 1000))} s`, los: () => this.melkTun(i) });
    if (neu) { k.y = y - 260; this.tweens.add({ targets: k, y, duration: 620, ease: 'Bounce.easeOut', onComplete: () => { funkeln(this, x, y - 30, 16); k.mimik.fuehle('froh', 2600); this.muh(); } }); }
  }
  muh() { ton({ von: 170, bis: 235, dauer: .28, form: 'sawtooth', laut: .05 }); this.time.delayedCall(240, () => ton({ von: 235, bis: 140, dauer: .5, form: 'sawtooth', laut: .05 })); }
  melkTun(i) {
    if (!kuhVoll(S.kuehe[i])) { this.kuehe[i].mimik.fuehle('froh', 900); this.muh(); meldung(this, this.kuehe[i].x, this.kuehe[i].y - 96, 'Muh! Gleich wieder', STIL.rotT); return; }
    if (this.gemolken?.i === i) { this.gemolken.t += melkZeit() * .4; ton({ form: 'rauschen', dauer: .06, laut: .07 }); } else { this.gemolken = { i, t: 0 }; this.ernte = null; }
  }
  melken(ms) {
    const e = this.gemolken; if (!e) return;
    if (this.laeuft || this.weg || !kuhVoll(S.kuehe[e.i])) return void (this.gemolken = null);
    const k = this.kuehe[e.i], q = S.kuehe[e.i]; e.t += ms; this.ich.mimik.tu('pfluecken', 160); k.mimik.tu('grasen', 200);
    if (e.t >= melkZeit()) {
      e.t -= melkZeit(); q.rest = (q.rest || sahneMenge()) - 1; plus('sahne'); zaehle('melk'); erfahre(.5); fliege(this, symbol(this, 'sahne'), k.x, k.y - 16, this.ich.x, this.ich.y - 50); ton({ form: 'rauschen', dauer: .12, laut: .09 }); ton({ von: 700, bis: 1000, dauer: .08, form: 'sine', laut: .08 }); meldung(this, k.x + 74, k.y - 74, '+1', STIL.blau);
      if (q.rest <= 0) {
        q.rest = 0; q.seit = uhr(); this.gemolken = null; sichern(); k.mimik.fuehle('froh', 1600); this.ich.mimik.fuehle('froh', 700); this.muh(); fliege(this, symbol(this, 'herz'), k.x, k.y - 60, k.x, k.y - 110, null, .8);
        if (stufe('eimer') >= 3) { const o = this.orte.filter(o => o.kuh !== undefined && kuhVoll(S.kuehe[o.kuh])).sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y))[0]; if (o) this.weg = { ort: o }; }
        return;
      }
    }
    this.kreis(this.ring, k.x, k.y - 104, 1 - ((q.rest || sahneMenge()) - Math.min(1, e.t / melkZeit())) / sahneMenge());
  }
  herde() {
    const n = S.kuehe.length, p = WERTE.kuh[n], zu = () => this.herde();
    fenster(this, `Deine Herde: ${n} ${n === 1 ? 'Kuh' : 'Kühe'}`, [
      { bild: tierbild(this, 'kuh' + n % 4), text: p ? KUHNAME[n] : 'Volle Weide', zahl: n, unter: p ? `Noch eine Kuh\n${talerText(p)}` : '8 Kühe, mehr\npassen nicht', an: !!p && S.taler >= p, los: () => { S.taler -= p; S.kuehe.push({ seit: 0 }); erfahre(10); sichern(); this.kuhHin(n, true); } },
      ...Object.entries(VERB).filter(([, v]) => v.wo === 'weide').map(([k, v]) => { const m = stufe(k), voll = m >= v.max, q = verbPreis(k); return { bild: symbol(this, k), text: v.name, zahl: m || '', unter: voll ? `${v.sagt(m)}\nFertig ausgebaut` : `${v.sagt(m + 1)}\n${talerText(q)}`, an: !voll && S.taler >= q, los: () => { S.taler -= q; S.up[k] = m + 1; if (k === 'melker' && !m) S.melkt = uhr(); erfahre(5); sichern(); ton({ von: 400, bis: 1200, dauer: .3 }); zu(); funkeln(this, this.cameras.main.scrollX + B / 2, 120, 16); this.hinweisZeile(`${v.name}: ${v.sagt(m + 1)}`); } }; }),
      { text: 'Zurück' }], `Du hast ${talerText(S.taler)}`);
  }
  // Angetippte Beete kommen der Reihe nach dran
  anstellen(ort) {
    const jetzt = this.ernte?.i ?? this.weg?.ort?.beet;
    if (ort.beet === undefined || jetzt === undefined || jetzt === ort.beet || ort.beet >= S.felder) return false;
    if (!this.reihe.includes(ort)) this.reihe.push(ort); ton({ von: 500, bis: 560, dauer: .05, laut: .07 }); return true;
  }
  // Ernten braucht Zeit: eine Frucht nach der anderen, jeder Tipp hilft mit
  pfluecken(ms, zeit) {
    const g = this.ring.clear(), e = this.ernte;
    this.beete.forEach((b, i) => b.marke.setVisible(this.reihe.some(o => o.beet === i)));
    if (e && (this.laeuft || this.weg || !S.beete[e.i])) this.ernte = null;
    else if (e) {
      e.t += ms; const b = this.beete[e.i], voll = ertrag();
      this.ich.mimik.tu('pfluecken', 160); b.pflanze.setAngle(Math.sin(zeit / 45) * 2.4);
      if (e.t >= pflueckZeit()) { e.t -= pflueckZeit(); this.pflueck(e.i, 1, this.ich); }
      if (this.ernte && S.beete[e.i]) this.kreis(g, b.bx, b.by - 74, 1 - ((S.beete[e.i].rest ?? voll) - Math.min(1, e.t / pflueckZeit())) / voll);
    }
    if (!this.ernte && !this.weg && !this.laeuft && this.reihe.length) this.weg = { ort: this.reihe.shift() };
    this.helfen(ms, zeit, g);
  }
  kreis(g, x, y, f) { g.fillStyle(STIL.rand).fillCircle(x, y, 21).fillStyle(STIL.creme).fillCircle(x, y, 18).fillStyle(STIL.pink).slice(x, y, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Phaser.Math.Clamp(f, .001, .999), false).fillPath().fillStyle(STIL.creme).fillCircle(x, y, 9); }
  pflueck(i, n, wer) {
    const f = S.beete[i], b = this.beete[i], a = f.art; f.rest = (f.rest ?? ertrag()) - n; plus(a, n); zaehle('ernte', n); erfahre(n * .5);
    for (let k = 0; k < Math.min(n, 5); k++) this.time.delayedCall(k * 60, () => fliege(this, symbol(this, a), b.bx + Phaser.Math.Between(-40, 40), b.by - 20, wer.x, wer.y - 50));
    ton({ form: 'rauschen', dauer: .05, laut: .07 }); ton({ von: 480 + (this.serie = (this.serie ?? 0) % 8 + 1) * 50, bis: 950, laut: .1 }); meldung(this, b.bx, b.by - 92, `+${n}`);
    if (f.rest > 0) return;
    const neu = wer === this.ich ? stufe('saemann') && S.saat : stufe('helfer') > 1 && a;
    S.beete[i] = neu ? { art: neu, seit: uhr() } : null; funkeln(this, b.bx, b.by - 16); sichern();
    if (wer !== this.ich) return;
    this.ernte = null; this.ich.mimik.fuehle('froh', 900);
    if (stufe('korb') >= 3 && !this.reihe.length) { const o = this.orte.filter(o => o.beet < S.felder && this.stufe(o.beet) === 3 && o.beet !== this.helfer?.ziel).sort((p, q) => Math.hypot(p.x - b.bx, p.y - b.by) - Math.hypot(q.x - b.bx, q.y - b.by))[0]; if (o) this.reihe.push(o); }
  }
  // Der Lebkuchenmann sucht sich reife Beete
  helfen(ms, zeit, g) {
    const h = this.helfer; if (!h) return;
    const n = stufe('helfer'), wart = !amSpielen().some(l => l.ort === 'Garten' && l.id < Netz.ich), belegt = this.ernte?.i ?? this.weg?.ort?.beet;
    if (h.ziel === undefined || this.stufe(h.ziel) !== 3 || h.ziel === belegt) { h.t = 0; h.ziel = this.beete.map((b, i) => ({ i, d: Math.hypot(b.bx - h.x, b.by - h.y) })).filter(o => o.i < S.felder && o.i !== belegt && this.stufe(o.i) === 3).sort((a, b) => a.d - b.d)[0]?.i; }
    let geht = false;
    if (h.ziel !== undefined) {
      const b = this.beete[h.ziel], dx = b.bx + 34 - h.x, dy = b.by + 26 - h.y, d = Math.hypot(dx, dy), v = (170 + n * 25) * Math.min(ms, 50) / 1000;
      if (d > v) { h.x += dx / d * v; h.y += dy / d * v; h.scaleX = Math.sign(dx) || 1; geht = true; }
      else if (!wart) h.t = Math.min(h.t + ms, helferTakt(n) * .9);      // auf dem anderen Gerät erntet er wirklich
      else { h.t += ms; this.kreis(g, b.bx, b.by - 74, h.t / helferTakt(n)); b.pflanze.setAngle(Math.sin(zeit / 45) * 2.4); if (h.t >= helferTakt(n)) { h.t = 0; this.pflueck(h.ziel, S.beete[h.ziel].rest ?? ertrag(), h); h.ziel = undefined; } }
    }
    this.geh(h, geht || h.t > 0, zeit); h.setDepth(h.y);
  }
  // Was der Lebkuchenmann geschafft hat, während du weg warst
  aufholen() {
    const n = stufe('helfer'), jetzt = uhr(), weg = Math.min(jetzt - (S.hier || jetzt), offline()); if (!n || weg < 3000) return;
    let kraft = Math.floor(weg / (helferTakt(n) + 700)), summe = 0;
    S.beete.forEach((b, i) => {
      if (!b || !kraft || i >= S.felder || !beetReif(b)) return;
      const runde = wachszeit(b.art) + helferTakt(n), mal = Math.min(kraft, n > 1 ? 1 + Math.floor(Math.min(jetzt - b.seit - wachszeit(b.art), weg) / runde) : 1), f = (b.rest ?? ertrag()) + (mal - 1) * ertrag();
      kraft -= mal; summe += f; plus(b.art, f); S.beete[i] = n > 1 ? { art: b.art, seit: jetzt - Math.random() * wachszeit(b.art) * .6 } : null;
    });
    if (summe) { zaehle('ernte', summe); erfahre(summe * .5); this.time.delayedCall(600, () => this.hinweisZeile(`Dein Lebkuchenmann hat ${zahl(summe)} Früchte geerntet`)); }
  }
  tafel() {
    while (S.auftraege.length < 3) S.auftraege.push(neuerAuftrag());
    fenster(this, 'Aufträge', [...S.auftraege.map((p, i) => {
      const teile = Object.entries(p), t = ([a, n]) => `${n}× ${REZEPT[a].name}`, lohn = auftragLohn(p), da = auftragDa(p);
      return { bild: warenbild(this, teile[0][0]), text: t(teile[0]), unter: `${teile[1] ? 'und ' + t(teile[1]) : da ? 'Alles da, liefern!' : `Du hast ${ware(teile[0][0])}`}\n${talerText(lohn)}`, an: da, los: () => {
        teile.forEach(([a, n]) => { S.ware[a] -= n; S.verkauft += n; }); verdiene(lohn); zaehle('auftrag'); erfahre(15 + S.level * 3); S.auftraege[i] = neuerAuftrag(); sichern(); this.ich.mimik.fuehle('froh', 2500);
        funkeln(this, 578, 230, 20); meldung(this, 578, 170, `Auftrag erfüllt! +${talerText(lohn)}`, STIL.rotT); for (let k = 0; k < 8; k++) this.time.delayedCall(k * 70, () => { ton({ von: 800 + k * 90, bis: 900 + k * 90, dauer: .08 }); fliege(this, symbol(this, 'taler'), 578, 240, this.cameras.main.scrollX + 34, 40); });
      } };
    }), { text: 'Andere Aufträge', neben: true, los: () => { S.auftraege = []; geheim(this, 'waehler'); this.tafel(); } }, { text: 'Zurück', neben: true }], 'Aufträge bringen fast doppelt so viel wie der Markt.');
  }
  stufe(i) { const b = S.beete[i]; return b ? Math.min(3, 1 + Math.floor((uhr() - b.seit) / beetZeit(b) * 2)) : 0; }
  malBeet(b, i, st) {
    b.boden.setTexture(beetbild(this, i < S.felder ? 'offen' : 'plan')); b.preis.setText(i === S.felder ? `Neues Feld\n${WERTE.felder[i]} Taler` : '');
    b.pflanze.setVisible(st > 0); if (!st) return;
    const k = pflanzenbild(this, S.beete[i].art, st), g = MASS[k];
    b.pflanze.setTexture(k).setAngle(0);
    this.tweens.add({ targets: b.pflanze, scaleX: { from: g * 1.2, to: g }, scaleY: { from: g * .55, to: g }, duration: 380, ease: 'Back.easeOut' });
    if (st === 3) ton({ von: 700, bis: 900, laut: .05 });
  }
  beetText(i) {
    if (i > S.felder) return ''; if (i === S.felder) return `Feld freischalten: ${talerText(WERTE.felder[i])}`;
    const s = this.stufe(i); return s === 0 ? `${FRUCHT[S.saat].name} säen` : s === 3 ? (this.ernte?.i === i ? 'Tippen hilft mit' : 'Ernten') : `Noch ${Math.max(1, Math.ceil((beetZeit(S.beete[i]) - uhr() + S.beete[i].seit) / 1000))} s`;
  }
  beetTun(i) {
    const b = this.beete[i], st = this.stufe(i);
    if (i === S.felder) {
      if (!this.zahle(WERTE.felder[i], b.bx, b.by - 60)) return;
      S.felder++; this.ich.mimik.fuehle('froh'); funkeln(this, b.bx, b.by, 14); ton({ von: 300, bis: 900, dauer: .3 }); meldung(this, b.bx, b.by - 50, 'Neues Feld!');
    } else if (st === 0) { S.beete[i] = { art: S.saat, seit: uhr() }; if (!S.verkauft && (S.zahl.saat || 0) < WERTE.flinkeBeete) S.beete[i].flink = true; zaehle('saat'); ton({ von: 300, bis: 160, form: 'sine' }); }
    else if (st === 3) {
      if (this.ernte?.i === i) this.ernte.t += pflueckZeit() * .4; else this.ernte = { i, t: 0 };
      return;
    } else { geheim(this, 'geduld'); ton({ von: 220, bis: 200, laut: .05 }); this.tweens.add({ targets: b.pflanze, angle: { from: -4, to: 4 }, yoyo: true, duration: 80, onComplete: () => b.pflanze.setAngle(0) }); }
    sichern();
  }
  zahle(n, x, y) {
    if (S.taler >= n) { S.taler -= n; return true; }
    this.ich.mimik.fuehle('traurig'); ton({ von: 220, bis: 180 }); meldung(this, x, y, `Dir fehlen noch ${talerText(n - S.taler)}`); return false;
  }

  malHaus(neu) {
    this.hausWar = S.haus;
    this.haus.removeAll(true); const h = zeig(this, 0, 14, hausbild(this, S.haus, this.jz), true).setOrigin(.5, 1); this.haus.add(h);
    if (!neu) return;
    this.ich.mimik.fuehle('staunen', 500); this.time.delayedCall(520, () => this.ich.mimik.fuehle('froh', 2200));
    const g = h.scale; h.y = -120; h.setAlpha(0);
    this.tweens.add({ targets: h, y: 14, alpha: 1, duration: 420, ease: 'Quad.easeIn', onComplete: () => {
      ton({ form: 'rauschen', dauer: .25 }); ton({ von: 400, bis: 1100, dauer: .45 }); for (const x of [680, 760, 840]) funkeln(this, x, 170, 12);
      this.tweens.add({ targets: h, scaleY: { from: g * .84, to: g }, duration: 420, ease: 'Back.easeOut' });
    } });
  }
  hausText() { return S.haus ? 'Dein Haus' : `Häuschen bauen: ${WERTE.hausErnte} Erdbeeren`; }
  hausTun() {
    if (!S.haus) {
      if (habe('erdbeere') < WERTE.hausErnte) { this.ich.mimik.fuehle('traurig'); ton({ von: 220, bis: 180 }); return meldung(this, 760, 230, `Du hast ${habe('erdbeere')} von ${WERTE.hausErnte} Erdbeeren`); }
      plus('erdbeere', -WERTE.hausErnte); S.haus = 1; sichern(); this.malHaus(true); return this.time.delayedCall(1300, () => this.weide());
    }
    const n = S.haus + 1, preis = WERTE.haus[n];
    fenster(this, 'Dein Haus', [
      { text: 'In die Küche', los: () => this.wechsel('Kueche') },
      ...(preis ? [{ text: `${HAUS[n]} bauen: ${talerText(preis)}`, an: S.taler >= preis, los: () => { S.taler -= preis; S.haus = n; sichern(); this.malHaus(true); if (komplett() && !S.fest) this.time.delayedCall(1500, () => this.fest()); } }] : []),
      { text: 'Umziehen', los: () => this.wechsel('Avatar') }, { text: 'Zurück' }], preis && S.taler < preis ? `Du hast ${talerText(S.taler)}` : '');
  }
  reisen() {
    fenster(this, 'Wohin möchtest du?', [...Object.entries(ORT).map(([k, o]) => {
      const frei = !o.noetig || besitzt(o.noetig);
      return { bild: symbol(this, o.sammeln), text: o.name, unter: frei ? `${o.samen.filter(a => S.samen.includes(a)).length} von 2 Samen` : `${WARE[o.noetig].name} ${o.noetig === 'stiefel' ? 'fehlen' : 'fehlt'}`, an: frei, los: () => this.wechsel('Land', { ort: k }) };
    }), { bild: symbol(this, 'rang'), text: 'Zuckerdorf', unter: dorfOffen() ? (baustelle() ? 'Hier wird gebaut' : 'Hilf beim Aufbau') : `ab Level ${TAGE.ab}`, an: dorfOffen(), los: () => this.wechsel('Dorf') }, { text: 'Zurück' }]);
  }
  tierTun(k) {
    const n = WARE[k.art].name, herz = (t, m = 1) => { S.herz[k.art] = Math.min(10, (S.herz[k.art] || 0) + m); zaehle('liebe'); erfahre(1); sichern(); k.mimik.fuehle('froh', 1800); this.ich.mimik.fuehle('froh', 1800); ton({ von: 500, bis: 760, form: 'sine', dauer: .3 }); fliege(this, symbol(this, 'herz'), k.x, k.y - 30, k.x, k.y - 90, null, .8); meldung(this, k.x, k.y - 80, S.herz[k.art] === WERTE.freund ? 'Beste Freunde! Hilft jetzt beim Suchen' : t, STIL.rotT); };
    const spiel = S.sachen.filter(a => WARE[a].art === 'spielzeug'), pflege = S.sachen.filter(a => WARE[a].art === 'pflege');
    fenster(this, `${n}: ${S.herz[k.art] || 0} von 10 Herzen`, [
      { text: 'Streicheln', los: () => { geheim(this, 'liebe'); herz({ katze: 'Schnurr', hase: 'Kuschel', hund: 'Wuff' }[k.art]); } },
      ...spiel.map(a => ({ bild: symbol(this, a), text: WARE[a].name, unter: 'Spielen', los: () => this.spielen(k, a, herz) })),
      ...pflege.map(a => ({ bild: symbol(this, a), text: WARE[a].name, unter: 'Pflegen', los: () => this.pflegen(k, a, herz) })),
      { text: 'Zurück' }], spiel.length + pflege.length ? '' : 'Spielzeug und Pflegesachen gibt es im Laden');
  }
  spielen(k, a, herz) {
    if (a === 'ente') { geheim(this, 'ente'); ton({ von: 1400, bis: 700, dauer: .15 }); }
    const zx = Phaser.Math.Clamp(k.x + (k.x < this.ich.x ? -190 : 190), 60, 1540), ball = zeig(this, k.x, k.y - 14, symbol(this, a)).setDepth(k.y + 1), r = Math.sign(zx - k.x);
    k.spielt = true; k.scaleX = r;
    this.tweens.add({ targets: ball, x: zx, angle: r * 540, duration: 900, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: k.list[1], y: -22, yoyo: true, repeat: 3, duration: 130, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: k, x: zx - r * 30, delay: 200, duration: 950, ease: 'Quad.easeInOut', onComplete: () => { ball.destroy(); k.spielt = false; herz('Das macht Spaß', 2); } });
  }
  pflegen(k, a, herz) {
    const b = zeig(this, k.x, k.y - 44, symbol(this, a)).setDepth(k.y + 2); k.spielt = true;
    if (a === 'schaum' && !RUHIG) for (let i = 0; i < 12; i++) { const o = this.add.circle(k.x + Phaser.Math.Between(-30, 30), k.y - 10, 5 + i % 4 * 2, 0xffffff, .85).setStrokeStyle(1.5, 0x8f98d8).setDepth(k.y + 3); this.tweens.add({ targets: o, y: o.y - 60 - i * 5, alpha: 0, delay: i * 70, duration: 900, onComplete: () => o.destroy() }); }
    this.tweens.add({ targets: b, x: { from: k.x - 24, to: k.x + 24 }, yoyo: true, repeat: 2, duration: 220, ease: 'Sine.easeInOut', onComplete: () => { b.destroy(); k.spielt = false; funkeln(this, k.x, k.y - 22, 14); herz('Glänzt wie Zuckerguss', 2); } });
  }
  fest() {
    S.fest = true; sichern(); this.weg = null; this.still = true;   // beim Fest kurz zuschauen, nicht weglaufen
    this.saat?.setVisible(false); this.hinweis.setVisible(false); this.ich.setPosition(690, 312); this.begleiter.forEach((k, i) => k.setPosition(640 - i * 46, 318)); this.kamera(1); [this.ich, ...this.begleiter].forEach(f => f.mimik.fuehle('froh', 9000));
    const gaeste = [0, 1, 2, 3, 4, 5].map(i => { const g = gestalt(this, 770 + i * 74, 322 + (i % 2) * 26, figurbild(this, { figur: i % 2, frisur: i % 4, haar: (i * 3 + 1) % 4, haut: (i + 1) % 4, kleidung: (i + 2) % 4 })); g.setDepth(g.y); g.mimik.fuehle('froh', 9000); this.tweens.add({ targets: g.list[1], y: -20, yoyo: true, repeat: 40, duration: 260 + i * 20, ease: 'Quad.easeOut' }); return g; });
    const wort = Object.keys(REZEPT); wort.forEach((a, i) => { const w = zeig(this, 500 + i * 56, 366, warenbild(this, a)).setDepth(395); gaeste.push(w); });
    this.time.addEvent({ delay: 260, repeat: 24, callback: () => { funkeln(this, 420 + Math.random() * 680, 80 + Math.random() * 180, 12); ton({ von: [523, 659, 784, 1047][Math.random() * 4 | 0], dauer: .35, form: 'sine', laut: .08 }); } });
    this.time.delayedCall(5200, () => { this.still = false; fenster(this, 'Alles gebacken, alles gebaut!', [{ text: 'Weiterspielen', los: () => { gaeste.forEach(g => g.destroy()); this.saat?.setVisible(true); } }, { text: 'Zum Titel', los: () => this.wechsel('Titel') }], 'Alle sind zu deinem Fest gekommen.'); });
  }
}

// ---------- Küche ----------
// Ablauf: wahl, zutaten, ruehren, giessen, schieben, ofen, heraus, verzieren und wieder wahl.
class Kueche extends Basis {
  constructor() { super('Kueche'); }
  create() {
    zeig(this, M, H / 2, kuechenbild(this));
    this.phase = 'wahl'; this.winkel = null; this.dreh = 0; this.deko = []; this.zurueck = this.ruhe = null; this.waren = [];
    this.ofenbild = zeig(this, 725, 242, ofenbild(this, this.ofenArt())).setDepth(5);
    this.glut = this.add.image(725, 330, weich(this, 'glut', 'rgba(255,165,70,')).setScale(1.9, 1.3).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0).setDepth(9);
    this.klappe = zeig(this, 725, 392, klappenbild(this, this.ofenArt()), true).setDepth(10);
    this.strudel = zeig(this, 0, 0, strudelbild(this));
    this.topf = this.add.container(300, 352, [zeig(this, 0, 0, schuesselbild(this)), this.add.container(0, -31, [this.strudel]).setScale(.98, .2)]).setDepth(12);
    this.strudel.setVisible(false);
    this.loeffel = zeig(this, 300, 330, loeffelbild(this), true).setDepth(13);
    this.stange = this.add.graphics().setDepth(30); this.strahl = this.add.graphics().setDepth(14);
    this.aufbau();
    this.ansage = text(this, 420, 108, '', 30, STIL.dunkel, 800).setStroke(STIL.weiss, 8).setDepth(40);
    this.input.on(E.POINTER_DOWN, (p, u) => { if (this.dialog || this.pausiert || u.length) return; if (this.phase === 'ruehren') this.druck(p.positionToCamera(this.cameras.main)); else if (this.phase === 'ofen') this.heraus(); else if (this.phase === 'verzieren') this.ende(); else if (this.werk) this.beruehrt(p.positionToCamera(this.cameras.main), true); });
    this.input.on(E.POINTER_UP, () => { this.winkel = null; if (this.werk) this.werk.alt = null; });
    this.input.on(E.POINTER_MOVE, p => {
      if (this.werk && p.isDown && !this.dialog && !this.pausiert) this.beruehrt(p.positionToCamera(this.cameras.main));
      if (this.phase !== 'ruehren' || !p.isDown || this.dialog) return;
      const q = p.positionToCamera(this.cameras.main), w = Math.atan2((q.y - 330) * 1.6, q.x - 300);
      if (this.winkel !== null) { const d = Phaser.Math.Angle.Wrap(w - this.winkel); this.ruehren(Math.abs(d) / (Math.PI * 2) / WERTE.ruehren, false, Math.sign(d)); }
      this.winkel = w;
    });
    this.waehlen();
  }
  ofenArt() { return Math.min(5, Math.ceil(stufe('ofen') / 2)); }
  waehlen() {
    this.phase = 'wahl'; this.ansage.setText('');
    fenster(this, 'Was möchtest du backen?', [...S.samen.map(a => {
      const n = maxBleche(a), f = Object.entries(REZEPT[a].braucht).find(([k, m]) => habe(k) < m);
      return { bild: warenbild(this, a), text: REZEPT[a].name, zahl: ware(a) || '', an: n > 0, sterne: sterne(a), unter: n > 0 ? (bleche() > 1 ? `${n} ${n === 1 ? 'Blech' : 'Bleche'}` : 'Backen') : `Noch ${f[1] - habe(f[0])} ${f[1] - habe(f[0]) === 1 ? FRUCHT[f[0]].name : FRUCHT[f[0]].viele}`, los: () => this.zutaten(a, n) };
    }), { text: 'Küche verbessern', los: () => this.verbessern(), neben: true }, { text: 'Raus in den Garten', los: () => this.wechsel('Garten', { von: 'Kueche' }), neben: true }]);
  }
  verbessern() {
    werkstatt(this, 'kueche', 'Küche verbessern', k => {
      if (k !== 'ofen') return;
      const alt = this.ofenbild.texture.key; this.ofenbild.setTexture(ofenbild(this, this.ofenArt())); this.klappe.setTexture(klappenbild(this, this.ofenArt()));
      if (alt !== this.ofenbild.texture.key) { this.dampf(725, 300, 14, 2); ton({ von: 300, bis: 1200, dauer: .5 }); }
    }, () => this.waehlen());
  }

  // kleine Effekte
  dampf(x, y, n = 6, gr = 1) {
    if (RUHIG) return;
    for (let i = 0; i < n; i++) {
      const o = this.add.image(x + Phaser.Math.Between(-60, 60) * gr * .6, y + Phaser.Math.Between(-14, 14), weich(this, 'dampf', 'rgba(255,255,255,')).setScale(.2 * gr).setAlpha(.75).setDepth(32);
      this.tweens.add({ targets: o, y: y - Phaser.Math.Between(70, 170), x: o.x + Phaser.Math.Between(-30, 30), scale: Phaser.Math.FloatBetween(.5, 1) * gr, alpha: 0, delay: i * 35, duration: Phaser.Math.Between(700, 1300), ease: 'Sine.easeOut', onComplete: () => o.destroy() });
    }
  }
  spritzer(x, y, farbe, n = 8, weit = 70) {
    for (let i = 0; i < n; i++) { const o = this.add.circle(x, y, Phaser.Math.Between(2, 6), farbe).setStrokeStyle(1.5, 0xffffff, .6).setDepth(31), r = (i / (n - 1) - .5) * 2; wurf(this, o, x + r * weit, y + 26, 34 + Math.random() * 46, 420 + Math.random() * 160, () => o.destroy()); }
  }
  druecken(o, x = 1.12, y = .86, ms = 260) { this.tweens.add({ targets: o, scaleX: { from: x, to: 1 }, scaleY: { from: y, to: 1 }, duration: ms, ease: 'Back.easeOut' }); }
  tuer(auf, danach) {
    const g = MASS[this.klappe.texture.key]; ton(auf ? { von: 180, bis: 260, dauer: .12 } : { form: 'rauschen', dauer: .07, laut: .14 });
    this.tweens.add({ targets: this.klappe, scaleY: auf ? g * .14 : g, duration: auf ? 260 : 200, ease: auf ? 'Quad.easeOut' : 'Back.easeOut', onComplete: danach });
  }

  zutaten(a, n = 1) {
    n = Math.min(n, maxBleche(a)); if (n < 1) return this.waehlen();      // Backautomat oder Mitspieler waren schneller
    this.art = a; this.n = n; this.phase = 'zutaten'; this.fort = 0; this.soll = 1; this.fleck = 1; this.luft = .4;
    this.ansage.setText(n > 1 ? `${n} Bleche ${REZEPT[a].name}` : REZEPT[a].name);
    Object.entries(REZEPT[a].braucht).forEach(([k, z]) => plus(k, -z * n)); sichern();
    this.strudel.setVisible(true).setTint(0xfffaf0).setAlpha(0); this.topf.setVisible(true);
    const alle = Object.entries(REZEPT[a].braucht).flatMap(([k, z]) => Array(Math.min(z, 5)).fill(k)), reihe = ['mehl', 'ei', ...alle]; let da = 0;
    reihe.forEach((k, i) => this.time.delayedCall(i * 130, () => {
      const fertig = () => {
        this.druecken(this.topf, 1.07, .92, 200); this.strudel.setAlpha(Math.min(1, .35 + i * .15));
        if (k === 'mehl') { this.dampf(300, 318, 12, 1.1); ton({ form: 'rauschen', dauer: .2, laut: .07 }); }
        else { this.spritzer(300, 318, k === 'ei' ? 0xf6cf45 : this.farbe(), 7, 80); ton({ von: 300 + i * 35, bis: 190 + i * 35, form: 'sine', dauer: .09 }); }
        if (k === 'ei') for (const r of [-1, 1]) { const h = zeig(this, 300, 300, symbol(this, 'ei')).setDepth(31).setCrop(r < 0 ? 0 : 60, 0, 60, 120); this.tweens.add({ targets: h, angle: r * 200, duration: 520 }); wurf(this, h, 300 + r * 120, 420, 90, 520, () => h.destroy()); }
        if (++da === reihe.length) { this.phase = 'ruehren'; this.zurueck = knopf(this, 300, 549, 200, 62, 'Abbrechen', () => this.abbrechen()); this.ansage.setText(stufe('ruehrer') >= 3 ? 'Dein Rührgerät rührt, hilf mit!' : this.rat()); }
      };
      if (k === 'mehl') { const tu = zeig(this, 300, 150, symbol(this, 'tuete')).setOrigin(.5, 1).setDepth(33); tu.setScale(tu.scale * 1.7); this.tweens.add({ targets: tu, y: 142, angle: 5, yoyo: true, repeat: 2, duration: 90, onComplete: () => this.tweens.add({ targets: tu, y: 40, alpha: 0, duration: 260, onComplete: () => tu.destroy() }) }); const st = this.add.rectangle(300, 130, 34, 10, 0xffffff).setOrigin(.5, 0).setDepth(11); this.tweens.add({ targets: st, height: { from: 10, to: 180 }, duration: 260, onComplete: () => { fertig(); this.tweens.add({ targets: st, scaleX: 0, duration: 160, onComplete: () => st.destroy() }); } }); return; }
      const o = zeig(this, 330 + (i % 5) * 44, 190, symbol(this, k)).setDepth(33); this.tweens.add({ targets: o, angle: Phaser.Math.Between(-260, 260), duration: 460 });
      wurf(this, o, 262 + (i * 37) % 80, 318, 80, 460, () => { o.destroy(); fertig(); });
    }));
  }
  // Solange der Teig in der Schüssel ist, gibt es alle Zutaten zurück
  abbrechen() {
    if (this.phase !== 'ruehren') return;
    Object.entries(REZEPT[this.art].braucht).forEach(([k, z]) => plus(k, z * this.n)); sichern();
    this.ohneAbbruch(); this.winkel = null; this.fort = this.dreh = 0; this.stange.clear(); this.strudel.setVisible(false); this.druecken(this.topf); this.ruhe = 500; this.waehlen(); this.ruhe = null;
  }
  ohneAbbruch() { this.zurueck?.destroy(); this.zurueck = null; }
  farbe() { return { erdbeere: 0xf2a0b4, kuerbis: 0xf0a860, himbeere: 0xe98aae, zitrone: 0xf8e08a, heidelbeere: 0xa9afe0, kirsche: 0xd9788c, kakao: 0x8a5a3a, kokos: 0xf6ead8, ananas: 0xf8d878, traube: 0xc79ade, sternfrucht: 0x9d86dc }[this.art]; }
  misch(a, b, t) { const C = Phaser.Display.Color, f = C.Interpolate.ColorWithColor(C.ValueToColor(a), C.ValueToColor(b), 100, Phaser.Math.Clamp(t * 100, 0, 100)); return C.GetColor(f.r, f.g, f.b); }
  // Jeder Teig will anders behandelt werden: im Kreis, mit Richtungswechsel, kneten oder sachte
  get teigArt() { return REZEPT[this.art].teig; }
  rat() { return { kreis: 'Rühr mit dem Finger im Kreis', wechsel: 'Rühr im Kreis, folge den Pfeilen', kneten: 'Fester Teig: Tippe auf den hellen Fleck', sachte: 'Feiner Teig: Rühr ganz sachte' }[this.teigArt]; }
  flecken() { return [218, 300, 382][this.fleck]; }
  druck(q) {
    if (this.teigArt !== 'kneten') return this.ruehren(WERTE.tasteRuehren / 2);
    if (Math.abs(q.x - this.flecken()) > 46 || Math.abs(q.y - 322) > 80) return this.ruehren(WERTE.tasteRuehren / 3);
    this.kneten();
  }
  kneten() { const x = this.flecken(); this.fleck = (this.fleck + Phaser.Math.Between(1, 2)) % 3; this.druecken(this.topf, 1.1, .88, 200); ton({ von: 150, bis: 100, form: 'sine', dauer: .1 }); this.spritzer(x, 316, this.farbe(), 4, 40); this.ruehren(1 / 16); }
  // richtung: 1 im Uhrzeigersinn, -1 dagegen, ohne Angabe passt es immer
  ruehren(n, allein, richtung) {
    if (this.phase !== 'ruehren') return;
    const dreht = richtung || this.soll;
    if (!allein) {
      if (this.teigArt === 'kneten' && richtung) n *= .15;
      if (this.teigArt === 'wechsel' && dreht !== this.soll) { n *= .2; this.ansage.setText('Andersrum!'); }
      if (this.teigArt === 'sachte' && richtung) {
        const u = n * WERTE.ruehren, geht = Math.min(u, this.luft); this.luft -= geht; n = geht / WERTE.ruehren;
        if (u > geht) { this.hastig = (this.hastig || 0) + u - geht; if (this.hastig > 1) { this.hastig = 0; this.ansage.setText('Sachte, sonst spritzt es!'); this.spritzer(300, 312, this.farbe(), 8, 120); ton({ form: 'rauschen', dauer: .08, laut: .08 }); } }
      }
      n *= ruehrKraft(stufe('ruehrer'));
    }
    const vor = Math.floor(this.fort * 16), viertel = Math.floor(this.fort * 4);
    this.fort = Math.min(1, this.fort + n); this.dreh += n * WERTE.ruehren * Math.PI * 2 * dreht;
    if (this.teigArt === 'wechsel' && this.fort < 1 && Math.floor(this.fort * 4) > viertel) { this.soll *= -1; this.ansage.setText('Und jetzt andersrum!'); this.druecken(this.topf, 1.06, .94, 200); ton({ von: 700, bis: this.soll > 0 ? 950 : 480, dauer: .14 }); }
    if (Math.floor(this.fort * 16) > vor) {
      ton({ von: 200 + this.fort * 250, bis: 260 + this.fort * 250, form: 'sine', dauer: .08 });
      const x = 300 + Math.cos(this.dreh) * 70; this.spritzer(x, 316, this.misch(0xfffaf0, this.farbe(), this.fort), 3, 34);
      if (this.fort > .5) glitzer(this, 300 + Phaser.Math.Between(-90, 90), 318 + Phaser.Math.Between(-14, 14), 0xffffff, .3);
    }
    this.strudel.setTint(this.misch(0xfffaf0, this.farbe(), this.fort)).setRotation(this.dreh * .8).setAlpha(1);
    if (this.fort < 1) return;
    this.ohneAbbruch(); this.phase = 'giessen'; this.winkel = null; this.stange.clear(); this.ansage.setText('Und jetzt in die Form');
    ton({ von: 500, bis: 900, dauer: .2 }); funkeln(this, 300, 316, 12); this.giessen();
  }
  // Pfeile für die Richtung oder der Fleck zum Kneten
  zeichen(zeit, g) {
    if (this.teigArt === 'wechsel') for (let i = 0; i < 6; i++) {
      const w = zeit / 700 * this.soll + i * Math.PI / 3, x = 300 + Math.cos(w) * 146, y = 326 + Math.sin(w) * 58, r = Math.atan2(Math.cos(w) * 58 * this.soll, -Math.sin(w) * 146 * this.soll), p = (l, d) => [x + Math.cos(r + d) * l, y + Math.sin(r + d) * l];
      g.fillStyle(STIL.creme).fillTriangle(...p(23, 0), ...p(21, 2.3), ...p(21, -2.3)).fillStyle(STIL.blauZ).fillTriangle(...p(16, 0), ...p(14, 2.3), ...p(14, -2.3));
    } else if (this.teigArt === 'kneten') {
      const x = this.flecken(), k = 1 + Math.sin(zeit / 120) * .1; g.fillStyle(STIL.gold, .55).fillEllipse(x, 322, 74 * k, 40 * k).lineStyle(5, STIL.creme).strokeEllipse(x, 322, 74 * k, 40 * k).lineStyle(2.5, STIL.blauZ).strokeEllipse(x, 322, 84 * k, 48 * k);
    }
  }
  // Schüssel kippt, Teig fließt in die Backform
  giessen() {
    this.form = zeig(this, 508, 424, formbild(this), true).setDepth(20); const g = this.form.scale; this.form.setScale(0);
    this.tweens.add({ targets: this.form, scale: g, duration: 240, ease: 'Back.easeOut' });
    const teig = this.teig = zeig(this, 508, 408, teigling(this, REZEPT[this.art].form), true).setDepth(19).setTint(this.farbe()).setVisible(false), tg = teig.scale; this.tg = tg;
    this.tweens.add({ targets: this.topf, x: 392, y: 262, angle: 52, duration: 420, delay: 120, ease: 'Sine.easeInOut', onComplete: () => {
      teig.setVisible(true); ton({ von: 320, bis: 140, form: 'sine', dauer: .6, laut: .1 });
      this.tweens.addCounter({ from: 0, to: 1, duration: 640, onUpdate: w => {
        const t = w.getValue(), y0 = 288, kopf = y0 + 126 * Math.min(1, t * 4), fuss = t > .8 ? y0 + 126 * (t - .8) * 5 : y0, b = 13 + Math.sin(t * 26) * 2.5;
        this.strahl.clear().fillStyle(this.misch(this.farbe(), 0x7a1440, .22)).fillRoundedRect(500 - b / 2 - 1.5, fuss, b + 3, Math.max(4, kopf - fuss), 6).fillStyle(this.farbe()).fillRoundedRect(500 - b / 2, fuss, b, Math.max(4, kopf - fuss), 6);
        teig.scaleY = tg * (.08 + .52 * t); teig.scaleX = tg * (.96 + Math.sin(t * 22) * .03); this.strudel.setAlpha(1 - t * .8);
        if (Math.random() < .25) this.spritzer(500, 404, this.farbe(), 2, 26);
      }, onComplete: () => { this.strahl.clear(); this.strudel.setVisible(false); this.tweens.add({ targets: this.topf, x: 300, y: 352, angle: 0, duration: 380, ease: 'Back.easeOut' }); this.schieben(); } });
    } });
  }
  schieben() {
    this.phase = 'schieben'; this.ansage.setText('Ab in den Ofen');
    this.tuer(true, () => {
      this.dampf(725, 360, 3, .8); this.form.setVisible(false);
      const reihen = Math.min(3, this.n); this.waren = []; this.teig.setVisible(false);
      for (let i = 0; i < reihen; i++) {
        const o = zeig(this, 508, 408, teigling(this, REZEPT[this.art].form), true).setDepth(8).setTint(this.farbe()); o.g = this.tg * (reihen > 1 ? .72 : 1.12); o.setScale(this.tg, this.tg * .6); this.waren.push(o);
        this.time.delayedCall(i * 140, () => { ton({ von: 300, bis: 420, dauer: .08 });  this.tweens.add({ targets: o, scaleX: o.g, scaleY: o.g * .6, duration: 380 }); wurf(this, o, 725, [358, 314, 270][i], 60, 400, () => { if (i === reihen - 1) this.tuer(false, () => { this.form.destroy(); this.teig.destroy(); this.phase = 'ofen'; this.seit = 0; this.halt = 0; this.letzter = 0; const z = schuebe(this.art, this.n); this.schub = Array.from({ length: z }, (_, i) => ({ ab: i * .28, n: Math.floor(this.n / z) + (i < this.n % z ? 1 : 0), note: null })); this.puff = 0; this.tweens.add({ targets: this.glut, alpha: .7, duration: 500 }); this.ansage.setText(z > 1 ? `Achtung, ${z} Schübe nacheinander!` : 'Gut aufpassen, gleich ist es so weit'); }); }); });
      }
    });
  }
  gar(q) { return this.seit / ofenZeit() - q.ab; }                     // 0 roh, 1 verkohlt
  heraus(zwang) {
    if (this.phase !== 'ofen' || !zwang && this.seit < Math.max(Math.min(WERTE.ofenSperre, ofenZeit() * .3), this.letzter && this.letzter + Math.min(350, ofenZeit() * .15))) return;
    const a = this.art, q = this.schub.find(x => x.note === null), t = this.gar(q), in_ = ([u, o]) => t >= u && t <= o;
    q.note = in_(goldZone(a)) ? 2 : in_(gutZone(a)) ? 1 : 0; q.spaet = t > REZEPT[a].gar; this.letzter = this.seit; this.halt = 0;
    const offen = this.schub.filter(x => x.note === null).length;
    if (offen) {                                                       // der nächste Schub ist noch im Ofen
      const o = this.waren[offen]; this.tweens.add({ targets: o, y: o.y - 50, alpha: 0, duration: 260 }); this.dampf(725, 300, 5, 1);
      meldung(this, 725, 200, [q.spaet ? 'Etwas knusprig' : 'Noch etwas weich', 'Gut!', 'Goldbraun!'][q.note]); ton({ von: 800 + q.note * 200, bis: 1000 + q.note * 260, dauer: .14 }); return;
    }
    const noten = this.schub.map(x => x.note), note = Math.floor(noten.reduce((x, y) => x + y, 0) / noten.length), n = this.schub.reduce((m, x) => m + (WERTE.stueck[x.note] + (stufe('waechter') > 2 ? 1 : 0)) * x.n, 0), vor = sterne(a), erst = !S.gebacken[a];
    S.ware[a] = ware(a) + n; S.gebacken[a] = (S.gebacken[a] || 0) + 1; S.stueck[a] = (S.stueck[a] || 0) + n; zaehle('back', n); if (note === 2) zaehle('perfekt'); erfahre(n * 2); sichern();
    this.phase = 'heraus'; this.stange.clear();
    this.ansage.setText([!q.spaet ? 'Noch etwas weich, schmeckt trotzdem' : 'Etwas knusprig, schmeckt trotzdem', 'Gut gebacken!', 'Perfekt goldbraun!'][note]);
    ton({ von: 1180, dauer: .5, form: 'sine' }); this.time.delayedCall(130, () => ton({ von: 1480, dauer: .6, form: 'sine' }));
    this.tweens.add({ targets: this.glut, alpha: 0, duration: 500 });
    this.tuer(true, () => {
      this.dampf(725, 330, 18, 1.7); const k1 = warenbild(this, a, 1), g = MASS[k1];
      this.waren.slice(1).forEach(o => o.destroy()); const o = this.waren[0]; o.setTexture(k1).clearTint().setDepth(22).setScale(g * 1.4); this.topf.setVisible(false);
      this.tweens.add({ targets: o, scale: g * 2.9, duration: 560, ease: 'Sine.easeIn' });
      wurf(this, o, 300, 418, 150, 580, () => { this.dampf(300, 400, 8, 1.2); ton({ form: 'rauschen', dauer: .08, laut: .12 }); ton({ von: 170, bis: 90, form: 'sine', dauer: .15 }); this.tweens.add({ targets: o, scaleX: { from: g * 3.4, to: g * 2.9 }, scaleY: { from: g * 2.2, to: g * 2.9 }, duration: 420, ease: 'Elastic.easeOut' }); this.time.delayedCall(80, () => this.tuer(false)); this.selber(o, [a, n, note, erst, sterne(a) > vor]); });
    });
  }
  // Guss aufspritzen, Früchte drauf, Streusel, Applaus. Ein Tipp überspringt.
  verzieren(o, a, n, note, erst, neuerStern) {
    this.phase = 'verzieren'; const D = this.deko = [o], g = MASS[warenbild(this, a, 2)], zeiten = this.zeiten = [], nach = (ms, f) => zeiten.push(this.time.delayedCall(ms, f)), neu = x => { D.push(x); return x; };
    const kopf = 418 - 60 * 2.9;                                       // Oberkante der Ware
    nach(300, () => {
      const guss = neu(zeig(this, 300, 418, warenbild(this, a, 2), true).setDepth(23).setScale(g * 2.9).setCrop(0, 0, 320, 0)), tuete = neu(zeig(this, 210, kopf + 20, symbol(this, 'tuete')).setDepth(34)); tuete.setScale(tuete.scale * 2.1).setOrigin(.5, 1);
      this.tweens.add({ targets: tuete, x: 390, yoyo: true, repeat: 1, duration: 200, ease: 'Sine.easeInOut', onComplete: () => this.tweens.add({ targets: tuete, y: kopf - 160, alpha: 0, duration: 220 }) });
      this.tweens.addCounter({ from: 0, to: 300, duration: 800, ease: 'Sine.easeIn', onUpdate: w => guss.scene && guss.setCrop(0, 0, 320, w.getValue()) });
      for (let i = 0; i < 6; i++) nach(i * 130, () => { ton({ von: 420 + i * 50, bis: 520 + i * 50, form: 'sine', dauer: .1, laut: .09 }); this.spritzer(230 + (i * 61) % 150, kopf + 60, 0xffffff, 2, 20); });
    });
    const frucht = Object.keys(REZEPT[a].braucht), orte = [[-62, 74], [62, 76], [-22, 58], [26, 58], [0, 88]];
    orte.forEach(([x, y], i) => nach(1150 + i * 110, () => {
      const f = neu(zeig(this, 300 + x, kopf - 130, symbol(this, frucht[i > 2 && frucht[1] ? 1 : 0])).setDepth(35)); f.setScale(f.scale * 1.15);
      this.tweens.add({ targets: f, angle: i % 2 ? 360 : -360, duration: 300 });
      this.tweens.add({ targets: f, y: kopf + y, duration: 300, ease: 'Quad.easeIn', onComplete: () => { ton({ von: 520 + i * 90, bis: 620 + i * 90, dauer: .09 }); this.spritzer(f.x, f.y, 0xffffff, 4, 26); this.tweens.add({ targets: f, scaleY: { from: f.scaleY * .6, to: f.scaleY }, duration: 200, ease: 'Back.easeOut' }); } });
    }));
    nach(2060, () => {
      D.slice(1).forEach(x => x.setVisible(false)); this.applaus(o, a, n, note, erst, neuerStern);
    });
    nach(neuerStern || erst ? 4400 : 3500, () => this.ende());
  }
  // Strahlen, Konfetti und das Ergebnis. extra: Stücke für Handarbeit
  applaus(o, a, n, note, erst, neuerStern, extra = 0) {
    const g = MASS[warenbild(this, a, 2)], neu = x => { this.deko.push(x); return x; };
    const s = neu(this.add.image(300, 330, strahlenbild(this)).setDepth(15).setScale(0).setTint(note === 2 ? 0xffd45e : 0xffffff)); this.tweens.add({ targets: s, scale: .95, duration: 380, ease: 'Back.easeOut' }); this.tweens.add({ targets: s, angle: 90, duration: 4000 });
    if (!extra) o.setTexture(warenbild(this, a)); this.tweens.add({ targets: extra ? [] : o, scaleX: { from: g * 3.5, to: g * 2.9 }, scaleY: { from: g * 2.4, to: g * 2.9 }, duration: 520, ease: 'Elastic.easeOut' });
    const farben = [0xe8437f, 0xffffff, 0xf2b035, 0x3b47a6, 0x8dbf95];
    if (!RUHIG) for (let i = 0; i < 20 + note * 14; i++) { const r = neu(this.add.rectangle(300 + Phaser.Math.Between(-130, 130), 150 - Math.random() * 80, 4, 12, farben[i % 5]).setDepth(36).setAngle(Math.random() * 180)); this.tweens.add({ targets: r, angle: r.angle + 400, y: 420 + Math.random() * 10, duration: 600 + Math.random() * 500, ease: 'Quad.easeIn', onComplete: () => r.scene && this.tweens.add({ targets: r, alpha: 0, duration: 400 }) }); }
    funkeln(this, 300, 330, 12 + note * 8); [523, 659, 784, 1047].slice(0, 2 + note).forEach((f, i) => this.zeiten.push(this.time.delayedCall(i * 90, () => ton({ von: f, dauer: .3, form: 'triangle' }))));
    const z = neu(text(this, 300, 180, `${erst ? 'Neu gebacken!\n' : ''}${n + extra} Stück ${REZEPT[a].name}`, 30, note === 2 ? STIL.rotT : STIL.dunkel, 800).setStroke(STIL.weiss, 9).setDepth(41)); const zg = Math.min(1, 440 / z.width), schild = neu(zeig(this, 300, 180, platte(this, Math.round(z.width * zg) + 44, Math.round(z.height * zg) + 22, 'hell')).setDepth(40.5)), sg = schild.scale; this.tweens.add({ targets: schild, scale: { from: 0, to: sg }, duration: 320, ease: 'Back.easeOut' }); this.tweens.add({ targets: z, scale: { from: 0, to: zg }, duration: 320, ease: 'Back.easeOut' });
    if (neuerStern) { this.ansage.setText(`Neuer Stern! ${REZEPT[a].name} ist jetzt mehr wert`); for (let i = 0; i < sterne(a); i++) { const q = neu(zeig(this, 300 + (i - (sterne(a) - 1) / 2) * 46, extra ? 506 : 456, symbol(this, 'rang')).setDepth(42)); this.tweens.add({ targets: q, scale: { from: 0, to: q.scale * 1.2 }, delay: 200 + i * 120, duration: 300, ease: 'Back.easeOut' }); } }
  }

  // ---------- Selbst verzieren: glasieren, belegen, bestreuen ----------
  selber(o, daten) {
    this.phase = 'glasur'; this.deko = [o]; this.zeiten = [];
    const a = daten[0], k1 = warenbild(this, a, 1), k2 = warenbild(this, a, 2), W = this.werk = { o, daten, g: MASS[k1] * 4.6, x: 300, y: 474, alt: null, belag: 0, streusel: 0, teile: [] };
    this.tweens.killTweensOf(o); this.tweens.add({ targets: o, x: W.x, y: W.y, scale: W.g, duration: 360, ease: 'Back.easeOut', onComplete: () => W.guss?.setVisible(true) });
    // Glasur ist alles, was mit Guss anders aussieht als ohne
    const lies = k => { const c = document.createElement('canvas'); c.width = 320; c.height = 300; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(this.textures.get(k).getSourceImage(), 0, 0); return [c, x.getImageData(0, 0, 320, 300)]; };
    const [, p1] = lies(k1), [c2, p2] = lies(k2), q = p1.data, z = p2.data; W.punkte = []; W.flaeche = [];
    for (let i = 0; i < z.length; i += 4) {
      const x = i / 4 % 320, y = Math.floor(i / 1280), anders = z[i + 3] > 40 && Math.abs(q[i] - z[i]) + Math.abs(q[i + 1] - z[i + 1]) + Math.abs(q[i + 2] - z[i + 2]) + Math.abs(q[i + 3] - z[i + 3]) > 36;
      if (x % 10 === 5 && y % 10 === 5) { if (anders) W.punkte.push({ x, y, da: false }); if (z[i + 3] > 200) W.flaeche.push({ x, y }); }
      if (!anders) z[i + 3] = 0;
    }
    c2.getContext('2d').putImageData(p2, 0, 0); W.form = c2; W.maske = Object.assign(document.createElement('canvas'), { width: 320, height: 300 });
    if (this.textures.exists('glasur_live')) this.textures.remove('glasur_live');
    W.bild = this.textures.createCanvas('glasur_live', 320, 300); W.guss = this.add.image(W.x, W.y, 'glasur_live').setOrigin(.5, 1).setScale(W.g).setDepth(23).setVisible(false); this.deko.push(W.guss);
    W.tuete = zeig(this, W.x, W.y - 200, symbol(this, 'tuete')).setOrigin(.5, 1).setDepth(37); W.tuete.setScale(W.tuete.scale * 1.5); this.deko.push(W.tuete);
    this.ansage.setText('Streich die Glasur auf'); this.schale(GLASUR.map((f, i) => [glasurbild(this, i), () => { W.farbe = f; this.maleGuss(); }]), 0);
    this.knoepfe = [knopf(this, 510, 540, 130, 72, 'Weiter', () => this.weiter()), knopf(this, 790, 540, 240, 72, stufe('verzierer') ? 'Maschine, bitte!' : 'Schnell fertig', () => this.schnell())];
  }
  // Ablage mit Farben, Belag oder Streuseln
  schale(dinge, i = 0) {
    this.kacheln?.forEach(k => k.destroy());
    this.kacheln = dinge.map(([bd, los], n) => {
      const f = zeig(this, 0, 0, platte(this, 78, 78, 'hell')), b = zeig(this, 0, 0, bd), c = this.add.container(58 + n * 82, 540, [f, b]).setDepth(500); b.setScale(b.scale * 46 / Math.max(b.displayWidth, b.displayHeight));
      c.setSize(78, 78).setInteractive({ useHandCursor: true }).on(E.GAMEOBJECT_POINTER_DOWN, () => c.los());
      c.los = () => { this.kacheln.forEach(k => k.list[0].setTexture(platte(this, 78, 78, k === c ? 'wahl' : 'hell'))); los(); ton({ von: 500, bis: 640, dauer: .06, laut: .08 }); }; return c;
    });
    this.kacheln[i].los();
  }
  maleGuss() {
    const W = this.werk, c = W.bild.getContext(); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 320, 300); c.drawImage(W.form, 0, 0);
    if (W.farbe) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .78; c.fillStyle = W.farbe; c.fillRect(0, 0, 320, 300); c.globalAlpha = 1; }
    c.globalCompositeOperation = 'destination-in'; c.drawImage(W.maske, 0, 0); c.globalCompositeOperation = 'source-over'; W.bild.refresh();
  }
  // Finger auf dem Gebäck, in Bildpunkten der Ware
  beruehrt({ x, y }, neu) {
    const W = this.werk; if (y > 492) return;
    const f = W.g, u = (x - W.x) / f + 160, v = (y - W.y) / f + 300, drauf = W.flaeche.some(p => Math.hypot(p.x - u, p.y - v) < 13);
    if (this.phase === 'glasur') {
      W.tuete.setPosition(x, y - 4); const c = W.maske.getContext('2d'), von = W.alt ?? [u, v]; c.lineCap = 'round'; c.lineWidth = 62; c.beginPath(); c.moveTo(...von); c.lineTo(u + .1, v); c.stroke(); W.alt = [u, v];
      const n = Math.ceil(Math.hypot(u - von[0], v - von[1]) / 12); let frisch = 0;
      for (const p of W.punkte) if (!p.da) for (let i = 0; i <= n; i++) if (Math.hypot(p.x - u + (u - von[0]) * i / (n || 1), p.y - v + (v - von[1]) * i / (n || 1)) < 32) { p.da = true; frisch++; break; }
      this.maleGuss(); const teil = W.punkte.filter(p => p.da).length / W.punkte.length;
      if (frisch) { ton({ von: 300 + teil * 400, bis: 340 + teil * 400, form: 'sine', dauer: .07, laut: .08 }); if (Math.random() < .4) glitzer(this, x, y, 0xffffff, .3); }
      if (teil > .88) this.weiter();
    } else if (this.phase === 'belegen') {
      if (!neu) return; if (!drauf) return ton({ von: 220, bis: 190, dauer: .06, laut: .06 });
      const b = zeig(this, x, y - 90, symbol(this, W.belagArt)).setDepth(25 + y / 1000), g = b.scale * .92; b.setScale(g).setAngle(Phaser.Math.Between(-18, 18)); W.teile.push(b); this.deko.push(b); W.belag++;
      this.tweens.add({ targets: b, y: y - 4, duration: 190, ease: 'Quad.easeIn', onComplete: () => { ton({ von: 460 + W.belag * 45, bis: 560 + W.belag * 45, dauer: .09 }); this.tweens.add({ targets: b, scaleY: { from: g * .55, to: g }, scaleX: { from: g * 1.25, to: g }, duration: 260, ease: 'Back.easeOut' }); this.spritzer(x, y, 0xffffff, 4, 26); } });
      if (W.belag >= 14) this.time.delayedCall(450, () => this.phase === 'belegen' && this.weiter()); else this.ansage.setText(W.belag < 5 ? `Tippe auf das Gebäck: ${W.belag} von 5` : 'Sieht lecker aus! Noch mehr?');
    } else if (this.phase === 'streuen') {
      W.tuete.setPosition(x, y - 46).setAngle(180 + Math.sin(this.time.now / 45) * 16);
      for (let i = 0; i < 2 && W.streusel < 70; i++) {
        const dx = Phaser.Math.Between(-30, 30), dy = Phaser.Math.Between(-18, 18); if (!W.flaeche.some(p => Math.hypot(p.x - u - dx / f, p.y - v - dy / f) < 9)) continue;
        const r = W.sorte === 'zucker' ? this.add.circle(x + dx * .4, y - 40, 2.6, 0xffffff).setStrokeStyle(1, 0xd9c9e8) : W.sorte === 'bunt' ? this.add.rectangle(x + dx * .4, y - 40, 4, 11, [0xe8437f, 0xffffff, 0xf2b035, 0x3b47a6, 0x8dbf95][W.streusel % 5]).setAngle(Math.random() * 180) : this.add.image(x + dx * .4, y - 40, symbol(this, W.sorte)).setScale(.085).setTint(W.sorte === 'stern' ? 0xf2b035 : 0xffffff);
        r.setDepth(28); W.streusel++; this.deko.push(r); this.tweens.add({ targets: r, x: x + dx, y: y + dy, duration: 180, ease: 'Quad.easeIn' });
      }
      if (W.streusel % 6 < 2) ton({ form: 'rauschen', dauer: .04, laut: .05 });
      if (W.streusel >= 70) this.weiter();
    }
  }
  weiter() {
    const W = this.werk; if (!W || W.warte) return;
    if (this.phase === 'glasur') {
      if (!W.punkte.some(p => p.da)) return this.ansage.setText('Fahr mit dem Finger über das Gebäck');
      if (W.punkte.filter(p => p.da).length > W.punkte.length * .8) { W.maske.getContext('2d').fillRect(0, 0, 320, 300); this.maleGuss(); }
      this.phase = 'belegen'; W.tuete.setVisible(false); funkeln(this, W.x, W.y - 130, 14); ton({ von: 600, bis: 1000, dauer: .2 }); this.ansage.setText('Und jetzt belegen: Tippe auf das Gebäck');
      const frucht = Object.keys(REZEPT[W.daten[0]].braucht); this.schale([...frucht.filter(k => k !== 'sahne'), 'herz', 'rang'].map(k => [symbol(this, k), () => { W.belagArt = k; }]));
    } else if (this.phase === 'belegen') {
      if (W.belag < 1) return this.ansage.setText('Leg noch etwas Leckeres darauf');
      this.phase = 'streuen'; W.alt = null; W.tuete.setTexture(symbol(this, 'streuer')).setPosition(W.x, W.y - 250).setAngle(180).setVisible(true).setOrigin(.5, .5); this.ansage.setText('Zum Schluss: Streusel darüber');
      this.schale([['bunt', 'streusel_bunt'], ['zucker', 'streusel_zucker'], ['stern', 'streusel_stern'], ['herz', 'herz']].map(([k, b]) => [symbol(this, b), () => { W.sorte = k; }]));
    } else if (this.phase === 'streuen') {
      const [a, n, note, erst, stern] = W.daten, extra = this.n * (1 + stufe('verzierer')); this.phase = 'verzieren'; this.raeumeWerk(); W.tuete.setVisible(false); W.guss.setDepth(22.5);
      S.ware[a] += extra; S.stueck[a] += extra; zaehle('back', extra); erfahre(extra * 2); sichern();
      this.applaus(W.o, a, n, note, erst, stern, extra); this.ansage.setText(stern ? this.ansage.text : `Selbst verziert: ${extra} Stück extra`);
      this.zeiten.push(this.time.delayedCall(stern || erst ? 4400 : 3200, () => this.ende()));
    }
  }
  raeumeWerk() { this.kacheln?.forEach(k => k.destroy()); this.knoepfe?.forEach(k => k.destroy()); this.kacheln = this.knoepfe = null; this.werk = null; }
  // Wer es eilig hat, lässt die Küche verzieren
  schnell() {
    const W = this.werk; if (!W) return; const o = W.o; this.raeumeWerk(); this.deko.filter(x => x !== o).forEach(x => { this.tweens.killTweensOf(x); x.destroy(); }); this.deko = [o]; this.tweens.killTweensOf(o); this.ansage.setText('');
    const m = this.n * stufe('verzierer'), a = W.daten[0]; if (m) { S.ware[a] += m; S.stueck[a] += m; W.daten[1] += m; zaehle('back', m); sichern(); }
    this.tweens.add({ targets: o, x: 300, y: 418, scale: W.g / 4.6 * 2.9, duration: 220 }); this.verzieren(o, ...W.daten);
  }
  // Mit der Leertaste geht alles Schritt für Schritt
  tasteWerk() {
    const W = this.werk, p = this.phase === 'glasur' ? W.punkte.find(q => !q.da) : Phaser.Utils.Array.GetRandom(W.flaeche); W.alt = null;
    if (this.phase === 'belegen' && W.belag >= 6 || this.phase === 'streuen' && W.streusel >= 40) return this.weiter();
    for (let i = 0; i < (this.phase === 'streuen' ? 6 : 1); i++) this.beruehrt({ x: W.x + (p.x - 160) * W.g, y: Math.min(490, W.y + (p.y - 300) * W.g) }, true);
  }
  ende() {
    if (this.phase !== 'verzieren') return;
    this.zeiten.forEach(z => z.remove()); this.deko.forEach(o => { this.tweens.killTweensOf(o); o.destroy(); }); this.deko = [];
    this.topf.setVisible(true); this.druecken(this.topf); this.dreh = 0; this.ruhe = 900; this.waehlen(); this.ruhe = null;   // wer noch weitertippt, startet nichts
  }
  update(zeit, ms) {
    const t = this.lies(), g = this.stange;
    this.loeffel.setPosition(300 + Math.cos(this.dreh) * 62, 332 + Math.sin(this.dreh) * 12).setAngle(Math.cos(this.dreh) * 16).setVisible(['wahl', 'zutaten', 'ruehren'].includes(this.phase));
    if (this.takt(t, ms)) return;
    const leiste = (x, b, f) => { g.clear().fillStyle(STIL.rand).fillRoundedRect(x - 5, 465, b + 10, 38, 12).fillStyle(STIL.creme).fillRoundedRect(x, 470, b, 28, 8); f(); };
    if (this.phase === 'ruehren') {
      this.topf.setAngle(Math.sin(this.dreh) * 2.2);
      if (stufe('ruehrer') >= 3) this.ruehren(ms / ruehrZeit(stufe('ruehrer')), true);
      this.luft = Math.min(.4, this.luft + ms * .0016);
      if (t.links || t.rechts) this.ruehren(WERTE.tasteRuehren, false, this.teigArt === 'wechsel' ? (t.rechts ? 1 : -1) : 0); else if (t.hoch || t.runter || t.aktion) this.teigArt === 'kneten' && t.aktion ? this.kneten() : this.ruehren(WERTE.tasteRuehren);
      if (this.phase === 'ruehren') { leiste(170, 260, () => this.fort > .06 && g.fillStyle(STIL.pink).fillRoundedRect(170, 470, 260 * this.fort, 28, 8)); this.zeichen(zeit, g); }
    } else if (this.phase === 'ofen') {
      if (this.halt > 0) this.halt -= ms; else this.seit += Math.min(ms, 60);
      const q = this.schub.find(x => x.note === null), f = Phaser.Math.Clamp(this.gar(q), 0, 1), [a, b] = goldZone(this.art), mitte = f >= a && f <= b;
      if (stufe('waechter') > 1 && !q.gehalten && f >= (a + b) / 2) { q.gehalten = true; this.halt = WERTE.halt; ton({ von: 1500, dauer: .3, form: 'sine', laut: .12 }); }
      this.waren.forEach((o, i) => { o.setTint(f < .7 ? this.misch(this.farbe(), 0xe0a050, f / .7) : this.misch(0xe0a050, 0x6b3a1a, (f - .7) / .3)); const w = Math.sin(zeit / 170 + i) * .025; o.scaleY = o.g * (.6 + Math.min(f, .7) * .62 + w); o.scaleX = o.g * (1 - w * .5); });
      this.glut.setAlpha(.55 + Math.sin(zeit / 110) * .1 + (mitte ? .3 : 0));
      if (!RUHIG) this.ofenbild.setAngle(mitte ? Math.sin(zeit / 40) * .7 : 0);
      if ((this.puff += ms) > (mitte ? 170 : 420)) { this.puff = 0; this.dampf(f > .85 ? 725 : 700 + Math.random() * 60, 168, 2, .8); if (mitte) ton({ von: 1400, bis: 1500, dauer: .04, laut: .05 }); }
      leiste(595, 260, () => { g.fillStyle(mitte && zeit % 260 < 130 ? 0xffd45e : STIL.gold).fillRect(595 + 260 * a, 470, 260 * (b - a), 28); [...this.schub].reverse().forEach(x => { if (x.note !== null) return; const h = x === q ? 48 : 34, p = Phaser.Math.Clamp(this.gar(x), 0, 1); g.fillStyle(x === q ? STIL.blauZ : STIL.pink).fillRoundedRect(591 + 260 * p, 484 - h / 2, 9, h, 4); }); });
      if (f > a - .03 && Math.random() < ms / 70) glitzer(this, 725 + Phaser.Math.Between(-90, 90), 310 + Phaser.Math.Between(-60, 50), 0xffffff, .3);
      if (this.seit > Math.min(WERTE.ofenSperre, ofenZeit() * .3)) this.ansage.setText(mitte ? 'Jetzt!' : f < a ? 'Tippe, wenn der Zeiger im goldenen Bereich ist' : 'Schnell heraus damit!');
      if (stufe('waechter') && f >= gutZone(this.art)[1] - .01) this.heraus(true); else if (f >= 1) { geheim(this, 'kohle'); this.heraus(true); } else if (t.aktion) this.heraus();
    } else if (this.phase === 'verzieren' && t.aktion) this.ende(); else if (this.werk && t.aktion) this.tasteWerk();
    if (this.phase !== 'ofen') this.ofenbild.setAngle(0); if (this.phase !== 'ruehren' && this.phase !== 'giessen') this.topf.setAngle(0);
  }
}

// ---------- Laden mit Verkäufer ----------
class Laden extends Basis {
  constructor() { super('Laden'); }
  create() {
    zeig(this, M, H / 2, ladenbild(this));
    const v = figurbild(this, { figur: 1, frisur: 1, haar: 0, haut: 1, kleidung: 1 }, 'bart'); this.mann = person(this, 480, 440, v).setScale(2.6); this.mann.mimik.ohneBeine();
    this.tweens.add({ targets: this.mann, scaleY: this.mann.scaleY * 1.015, yoyo: true, repeat: -1, duration: 1300, ease: 'Sine.easeInOut' });
    this.aufbau();
    this.add.zone(480, 300, 150, 190).setInteractive().on(E.GAMEOBJECT_POINTER_DOWN, () => { if (this.dialog) return; geheim(this, 'bart'); this.mann.mimik.fuehle('froh', 1200); this.sag(['Hihi, das kitzelt!', 'Finger weg vom\nSchnurrbart!', 'Der ist echt,\nwirklich!'][Math.floor(Math.random() * 3)]); });
    this.blase = zeig(this, 535 + 165 * G, 150, bild(this, 'rede', 330, 130, c => keks(c, Weg('M30 8H306Q322 8 322 24V88Q322 104 306 104H70L22 122L40 98Q22 98 22 84V24Q22 8 30 8Z'), '#FFFFFF', 3))); this.blase.scaleX *= G; this.blase.scaleY *= (1 + G) / 2;
    this.satz = text(this, 537 + 167 * G, 141, '', 22);
    this.sag('Willkommen! Schau dich\nin Ruhe um.');
    const g = (art, t, k, i) => knopf(this, X(78 + i * 134), 502, W(130), 150, t, () => this.regal(art, t), { bild: warensymbol(this, k), unter: '' });
    const w = (wo, t, k, i, satz) => knopf(this, X(78 + i * 134), 502, W(130), 150, t, () => werkstatt(this, wo, t, () => this.sag(satz), () => this.sag('Sonst noch etwas?')), { bild: symbol(this, k), unter: '' });
    this.wahl = new Wahl([w('garten', 'Werkzeug', 'korb', 0, 'Gute Wahl! Das spart\ndir viel Zeit.'), w('helfer', 'Helfer', 'helfer', 1, 'Alle drei sind fleißig,\nversprochen!'), g('tier', 'Haustiere', 'katze', 2), g('spielzeug', 'Spielzeug', 'wolle', 3), g('pflege', 'Tierpflege', 'buerste', 4), g('reise', 'Reise', 'stiefel', 5), g('deko', 'Gartendeko', 'blumen', 6),
      knopf(this, links(90), 110 * G, Math.round(150 * G), Math.round(66 * G), 'Raus', () => this.wechsel('Garten', { von: 'Laden' }))]);
  }
  sag(t) { this.satz.setText(t); this.mann.mimik.rede(500 + t.length * 28); this.tweens.add({ targets: [this.satz], scale: { from: .9, to: 1 }, duration: 220, ease: 'Back.easeOut' }); [0, 1, 2].forEach(i => this.time.delayedCall(i * 90, () => ton({ von: 190 + i * 30, bis: 230, dauer: .07, form: 'sine', laut: .1 }))); }
  regal(art, titel) {
    fenster(this, titel, [...Object.entries(WARE).filter(([, w]) => w.art === art).map(([k, w]) => {
      const zuFrueh = (art === 'spielzeug' || art === 'pflege') && !tiere().length;
      return { bild: warensymbol(this, k), text: w.name, unter: besitzt(k) ? 'Gehört dir' : zuFrueh ? 'Erst ein Tier' : art === 'reise' ? `${ORT[w.ort].name}\n${talerText(w.preis)}` : art === 'deko' ? `3 % mehr Taler\n${talerText(w.preis)}` : talerText(w.preis), an: !besitzt(k) && !zuFrueh && S.taler >= w.preis, los: () => this.kaufen(k) };
    }), { text: 'Zurück', los: () => this.sag('Sonst noch etwas?') }], `Du hast ${talerText(S.taler)}`);
  }
  kaufen(k) {
    S.taler -= WARE[k].preis; S.sachen.push(k); sichern();
    ton({ von: 900, bis: 1300, dauer: .1 }); this.time.delayedCall(110, () => ton({ von: 1300, bis: 1700, dauer: .25 }));
    const b = zeig(this, 480, 372, warensymbol(this, k)).setDepth(50), g = b.scale;
    this.tweens.add({ targets: b, scale: { from: 0, to: g * 1.9 }, duration: 380, ease: 'Back.easeOut' }); this.tweens.add({ targets: b, y: 660, delay: 1300, duration: 380, ease: 'Quad.easeIn', onComplete: () => b.destroy() });
    funkeln(this, 480, 372, 16);
    this.sag({ tier: 'Pass gut auf ihn auf!'.replace('ihn', k === 'katze' ? 'sie' : 'ihn'), spielzeug: 'Da wird sich aber\njemand freuen.', pflege: 'Damit glänzt das Fell\nwie Zuckerguss.', deko: 'Das wird deinen Garten\nverzaubern!', reise: { boot: 'Am Schokosee wachsen\nKirschen und Kakao.', stiefel: 'In den Bergen gibt es\nZitronen, habe ich gehört.', hut: 'Am Karamellstrand wird\nes richtig warm.', ballon: 'Grüß mir die Wolken!\nDort wachsen Sterne.' }[k] }[WARE[k].art]);
  }
  update(z, ms) { const t = this.lies(); if (!this.takt(t, ms)) this.wahl.tasten(t); }
}

// ---------- Markt ----------
class Markt extends Basis {
  constructor() { super('Markt'); }
  create() {
    zeig(this, M, H / 2, marktbild(this, jahreszeit())); zeig(this, M, H - 80, thekenbild(this)).setDepth(30);
    this.aufbau(); this.zwei = S.verkauft >= 10; this.kunden = [null, null]; this.raus = knopf(this, links(90), 110 * G, Math.round(150 * G), Math.round(66 * G), 'Raus', () => this.wechsel('Garten', { von: 'Markt' }));
    this.bummler = [0, 1].map(i => { const g = gestalt(this, 200 + i * 500, 362, figurbild(this, this.jemand())); g.setScale(.8); g.mimik.geht(true); g.v = i ? -.03 : .024; return g; });
    this.auslage(); this.naechster(500); if (this.zwei) this.naechster(1700, 1);
  }
  jemand() { const z = () => Phaser.Math.Between(0, 3); return { figur: z() % 2, frisur: z(), haar: z(), haut: z(), kleidung: z() }; }
  auslage() {
    this.kacheln?.forEach(k => k.destroy()); this.leer?.destroy(); this.leer = null;
    const da = Object.keys(REZEPT).filter(ware), viele = da.length > (RX > 90 ? 7 : 6), b = Math.min(W(142), 196), oben = Math.ceil(da.length / 2), i = this.wahl?.i ?? 0;
    this.kacheln = da.map((a, n) => Object.assign(knopf(this, M + (viele ? n % oben - ((n < oben ? oben : da.length - oben) - 1) / 2 : n - (da.length - 1) / 2) * (b + 10), viele ? (n < oben ? 470 : 550) : 508, b, viele ? 76 : 146, REZEPT[a].name, () => this.gib(a), { bild: warenbild(this, a), zahl: ware(a), unter: talerText(preis(a)), sterne: sterne(a), quer: viele }).setDepth(60), { a }));
    if (!da.length) this.leer = text(this, M, 508, S.verkauft ? 'Dein Stand ist leer. Back etwas Neues!' : 'Dein Stand ist noch leer. Back zuerst etwas in deiner Küche.', 25, STIL.dunkel, 800);
    this.wahl = new Wahl([...this.kacheln, this.raus], Math.min(i, da.length ? da.length - 1 : 0));
  }
  // Bis zu zwei Kunden stehen gleichzeitig am Stand. Wer nicht bedient wird, geht freundlich wieder.
  get kunde() { return this.kunden.find(k => k?.da); }
  naechster(warte = 350, p = 0) {
    this.kunden[p] = null; if (!waren()) return;
    this.time.delayedCall(warte, () => {
      if (this.kunden[p] || !waren()) return;
      const da = Object.keys(REZEPT).filter(ware), treu = Object.keys(STAMM).filter(k => S.samen.includes(STAMM[k].mag) && !this.kunden.some(q => q?.stamm === k)), stamm = S.verkauft > 5 && treu.length && Math.random() < .35 ? Phaser.Utils.Array.GetRandom(treu) : null;
      const w = Phaser.Utils.Array.GetRandom(Math.random() < .85 ? da : S.samen), menge = Phaser.Math.Between(1, Math.min(3 + stufe('stand'), Math.max(1, ware(w)))), x = this.platz(p);
      const g = gestalt(this, 1020 + RX, 468, figurbild(this, stamm ? STAMM[stamm].look : this.jemand())); g.setScale(1.7).setDepth(20 - p);
      const k = this.kunden[p] = { g, w, menge, p, x, stamm, da: false, geduld: WERTE.geduld };
      g.scaleX = -1.7; g.mimik.geht(true);
      this.tweens.add({ targets: g, x, duration: 850, ease: 'Sine.easeOut', onComplete: () => {
        g.mimik.geht(false);
        const bl = zeig(this, x + 132, 268, kundenblase(this)).setDepth(24), i = zeig(this, x + (menge > 1 ? 156 : 136), 260, warenbild(this, w)).setDepth(25);
        k.balken = this.add.graphics().setDepth(26); k.teile = [bl, i, k.balken, ...(menge > 1 ? [text(this, x + 92, 262, `${menge}×`, 30, STIL.dunkel, 800).setDepth(25)] : [])];
        if (stamm) { const Q = STAMM[stamm], t = text(this, x + 40, 186, `${Q.name}\n${S.stamm[stamm] ? 'liebt ' + REZEPT[Q.mag].name : 'liebt etwas Bestimmtes'}`, 18, STIL.dunkel, 800).setDepth(26); k.teile.push(zeig(this, x + 40, 186, platte(this, Math.ceil((t.width + 40) / 20) * 20, Math.ceil(t.height / 10) * 10 + 20, 'hell')).setDepth(25), t); }
        k.da = true; this.tweens.add({ targets: k.teile, alpha: { from: 0, to: 1 }, duration: 160 }); ton({ von: 500, bis: 640, form: 'sine', laut: .1 });
      } });
    });
  }
  platz(p) { return this.zwei ? [250, 610][p] : 480; }
  geht(k, froh) { k.g.mimik.geht(true); this.tweens.add({ targets: k.g, x: -80 - RX, delay: froh ? 420 : 200, duration: 800 + RX, ease: 'Sine.easeIn', onComplete: () => k.g.destroy() }); }
  // Die Ware geht an den, der sie sich wünscht, sonst an den, der sie liebt, sonst an den, der am längsten wartet
  gib(a) {
    if (!ware(a)) return; const da = this.kunden.filter(k => k?.da).sort((p, q) => p.geduld - q.geduld), liebt = k => k.stamm && STAMM[k.stamm].mag === a, k = da.find(k => k.w === a) ?? da.find(liebt) ?? da[0]; if (!k) return;
    const wunsch = a === k.w, herz = liebt(k), gut = wunsch || herz, n = gut ? Math.min(k.menge, ware(a)) : 1, geld = Math.round(n * preis(a) * (gut ? WERTE.wunsch + (k.stamm ? .1 * stammStufe(k.stamm) : 0) : 1)), vor = k.stamm && stammStufe(k.stamm);
    if (!gut) geheim(this, 'falsch'); k.g.mimik.fuehle(gut ? 'froh' : 'staunen', 3000); k.da = false; S.ware[a] -= n; verdiene(geld); S.verkauft += n; zaehle('verkauf', n); erfahre(n + (gut ? 2 : 0));
    if (herz || wunsch && k.stamm) S.stamm[k.stamm] = (S.stamm[k.stamm] || 0) + (herz ? 2 : 1);
    sichern(); k.teile.forEach(o => o.destroy());
    const von = this.kacheln.find(o => o.a === a)?.x ?? 480;
    fliege(this, warenbild(this, a), von, 480, k.x, 370, () => {
      meldung(this, k.x, 250, `+${talerText(geld)}`); meldung(this, k.x, 210, herz ? 'Mein Lieblingsgebäck!' : wunsch ? 'Genau das wollte ich!' : 'Nehm ich auch gern', gut ? STIL.rotT : STIL.blau);
      for (let i = 0; i < 3; i++) this.time.delayedCall(i * 80, () => { ton({ von: 900 + i * 200, bis: 1000 + i * 200, dauer: .09 }); fliege(this, symbol(this, 'taler'), k.x, 330, 34 - RX, 40); });
      if (gut) funkeln(this, k.x, 320, 12); if (k.stamm && gut) fliege(this, symbol(this, 'herz'), k.x + 60, 330, k.x, 200);
      if (k.stamm && stammStufe(k.stamm) > vor) this.urkunde(`${STAMM[k.stamm].name} mag dich noch lieber`, `Zahlt jetzt ${Math.round((WERTE.wunsch - 1 + .1 * stammStufe(k.stamm)) * 100)} % Aufpreis`, 'herz');
      this.tweens.add({ targets: k.g.list[1], y: -18, yoyo: true, repeat: 1, duration: 130 });
      this.geht(k, true); this.naechster(750, k.p);
    });
    this.auslage();
  }
  warten(ms) {
    for (const k of this.kunden) {
      if (!k?.da) continue; k.geduld -= ms; const f = Math.max(0, k.geduld / WERTE.geduld), x = k.x + 84;
      k.balken.clear().fillStyle(STIL.rand).fillRoundedRect(x - 3, 303, 102, 16, 8).fillStyle(STIL.creme).fillRoundedRect(x, 306, 96, 10, 5); if (f > .08) k.balken.fillStyle(f > .3 ? STIL.gold : STIL.pink).fillRoundedRect(x, 306, 96 * f, 10, 5);
      if (f > 0) continue;
      k.da = false; k.teile.forEach(o => o.destroy()); meldung(this, k.x, 230, 'Bis zum nächsten Mal!', STIL.blau); this.geht(k); this.naechster(900, k.p);
    }
  }
  update(z, ms) {
    this.bummler.forEach((g, i) => { g.x += g.v * ms; g.scaleX = .8 * Math.sign(g.v); if (g.x < -50 - RX && g.v < 0 || g.x > 1010 + RX && g.v > 0) g.v *= -1;  });
    const t = this.lies(); if (!this.takt(t, ms)) { this.warten(Math.min(ms, 60)); this.wahl.tasten(t); }
  }
}

// ---------- Sammelorte ----------
class Land extends Laufwelt {
  constructor() { super('Land'); }
  create({ ort = 'wald' } = {}) {
    const W = 1500, O = this.O = ORT[ort]; this.name = ort;
    zeig(this, W / 2, H / 2, landbild(this, ort, W)).setDepth(0);
    this.start(110, 450, W, new Phaser.Geom.Rectangle(40, 312, W - 80, 266));
    const t = text(this, B / 2, 112 * G, O.name, 38, STIL.dunkel, 800).setStroke(STIL.weiss, 9).setScrollFactor(0).setDepth(790);
    this.tweens.add({ targets: t, alpha: 0, delay: 2200, duration: 700, onComplete: () => t.destroy() });
    zeig(this, 62, 440, wegweiserbild(this, 'Garten'), true).setDepth(440);
    this.ort({ x: 62, y: 450, hoch: 150, mitte: 60, text: () => 'Zurück in den Garten', los: () => this.wechsel('Garten', { von: 'Land' }) });
    this.heim = knopf(this, B - 84 * G, 112 * G, Math.round(150 * G), Math.round(66 * G), 'Heim', () => { if (!this.dialog && !this.pausiert) this.wechsel('Garten', { von: 'Land' }); }).setDepth(790).setScrollFactor(0, 0, true);
    const fehlt = O.samen.find(a => !S.samen.includes(a)), stellen = [[330, 380], [510, 520], [720, 370], [930, 510], [1140, 390], [1370, 500]], treffer = Phaser.Math.Between(2, 5), sammel = Phaser.Utils.Array.Shuffle([0, 1, 2, 3, 4, 5].filter(i => i !== treffer)).slice(0, 3);
    this.stellen = stellen.map(([x, y], i) => {
      const o = { x, y, b: zeig(this, x, y + 4, versteckbild(this, O.versteck), true).setDepth(y), inhalt: fehlt && i === treffer ? fehlt : ort === 'wald' && (sammel.includes(i) || i === treffer) ? O.sammeln : null, leer: false };
      this.ort({ x, y, davor: 26, hoch: 104, mitte: 34, text: () => !o.leer && 'Nachsehen', los: () => this.suchen(o) }); return o;
    });
    // Berge: Kristalle liegen herum. See: Vanille treibt auf dem Fluss vorbei.
    this.lose = [];
    if (ort === 'berge' || ort === 'strand') for (const [x, y] of Phaser.Utils.Array.Shuffle([[420, 470], [620, 400], [620, 560], [830, 440], [1040, 420], [1040, 560], [1250, 450], [1260, 560]]).slice(0, 5)) this.lose.push(zeig(this, x, y, symbol(this, O.sammeln)).setDepth(y));
    if (ort === 'see' || ort === 'wolken') for (let i = 0; i < 4; i++) { const o = zeig(this, 500 + i * 330, 268, symbol(this, O.sammeln)).setDepth(252); o.v = -.05 - i * .008; this.lose.push(o); this.ort({ get x() { return o.x; }, y: 300, hoch: 88, mitte: 32, text: () => o.active && o.x > 60 && o.x < W - 40 && (ort === 'see' ? 'Herausfischen' : 'Fangen'), los: () => this.nimm(o) }); }
    this.begleiter.filter(k => (S.herz[k.art] || 0) >= WERTE.freund).forEach((k, i) => this.time.delayedCall(2600 + i * 900, () => { if (!this.still) { plus(O.sammeln, fund()); zaehle('suche', fund()); sichern(); meldung(this, k.x, k.y - 60, `${WARE[k.art].name} hat etwas gefunden: +${fund()}`, STIL.blau); ton({ von: 600, bis: 1000 }); } }));
  }
  nimm(o) {
    if (!o.active) return;
    const k = this.O.sammeln; this.ich.mimik.fuehle('froh', 900); plus(k, fund()); zaehle('suche', fund()); erfahre(1); sichern(); fliege(this, symbol(this, k), o.x, o.y, this.ich.x, this.ich.y - 60); funkeln(this, o.x, o.y, 8); meldung(this, o.x, o.y - 40, `+${fund()} ${fund() === 1 ? FRUCHT[k].name : FRUCHT[k].viele}`); ton({ von: 600, bis: 1100 }); o.destroy();
  }
  suchen(o) {
    o.leer = true; ton({ form: 'rauschen', dauer: .15, laut: .08 });
    this.tweens.add({ targets: o.b, angle: { from: -7, to: 7 }, yoyo: true, repeat: 2, duration: 70, onComplete: () => o.b.setAngle(0).setAlpha(.55) });
    const k = o.inhalt; this.ich.mimik.fuehle(k ? 'froh' : 'staunen', k ? 1800 : 900);
    if (!k) return meldung(this, o.x, o.y - 90, this.O.leer);
    if (k === this.O.sammeln) { plus(k, fund()); zaehle('suche', fund()); erfahre(1); sichern(); fliege(this, symbol(this, k), o.x, o.y - 40, this.ich.x, this.ich.y - 60); ton({ von: 600, bis: 1100 }); return meldung(this, o.x, o.y - 90, `+${fund()} ${fund() === 1 ? FRUCHT[k].name : FRUCHT[k].viele}`); }
    S.samen.push(k); S.saat = k; erfahre(10); zaehle('suche'); sichern(); this.weg = null;
    ton({ von: 500, bis: 1300, dauer: .5 }); funkeln(this, o.x, o.y - 40, 20);
    fenster(this, `Neuer Samen: ${FRUCHT[k].name}`, [{ bild: symbol(this, 'samen'), text: FRUCHT[k].name, unter: 'zum Säen' }, { bild: warenbild(this, k), text: REZEPT[k].name, unter: 'neues Rezept' }, { text: 'Super!' }], 'Du brauchst: ' + Object.entries(REZEPT[k].braucht).map(([z, n]) => `${n} ${n === 1 ? FRUCHT[z].name : FRUCHT[z].viele}`).join(', '));
  }
  update(zeit, ms) {
    const frei = super.update(zeit, ms);
    this.lose = this.lose.filter(o => o.active);
    for (const o of this.lose) {
      if (o.v) { o.x += o.v * ms; o.y = 268 + Math.sin(zeit / 400 + o.v * 900) * 4; o.setAngle(Math.sin(zeit / 700 + o.v * 500) * 14); if (o.x < -40) o.x = 1540; }
      else if (frei && Math.hypot(o.x - this.ich.x, o.y - this.ich.y) < 40) { this.nimm(o); continue; }
      if (Math.random() < ms / 900) glitzer(this, o.x + Phaser.Math.Between(-16, 16), o.y + Phaser.Math.Between(-16, 10));
    }
    const o = this.stellen.find(b => !b.leer && b.inhalt && b.inhalt !== this.O.sammeln);
    if (o && Math.hypot(o.x - this.ich.x, o.y - this.ich.y) < 340 && Math.random() < ms / 200) glitzer(this, o.x + Phaser.Math.Between(-40, 40), o.y - Phaser.Math.Between(5, 70), 0xf2b035, .28);
  }
}

// ---------- Album: Abzeichen, Rezepte, Vorrat ----------
class Album extends Basis {
  constructor() { super('Album'); }
  create({ tab = 'abzeichen' } = {}) {
    zeig(this, M, H / 2, landbild(this, 'wolken', 1500)); this.aufbau({ leiste: false }); zeig(this, M, 350, platte(this, W(940), 560, 'rosa'));
    const kn = [['abzeichen', 'Abzeichen'], ['rezepte', 'Rezepte'], ['vorrat', 'Vorrat'], ['geheim', 'Geheim']].map(([k, t], i) => knopf(this, X(92 + i * 158), 40, W(152), 68, t, () => { if (k !== tab) this.scene.restart({ tab: k }); }));
    kn.push(knopf(this, X(724), 40, W(136), 68, 'Start', () => { sichern(); this.wechsel('Titel'); }), knopf(this, X(872), 40, W(144), 68, 'Garten', () => this.wechsel('Garten', { von: 'Album' }))); this.wahl = new Wahl(kn, 5);
    const satz = t => text(this, M, 108, t, 22, STIL.dunkel, 800), balken = (x, y, b, f) => { this.add.rectangle(x, y, b, 14, STIL.leer).setStrokeStyle(2, STIL.keks); this.add.rectangle(x - b / 2 + 1, y, Math.max(0, (b - 2) * Math.min(1, f)), 11, STIL.pink).setOrigin(0, .5); };
    const reihe = (x, y, n) => { for (let i = 0; i < 5; i++) { const q = zeig(this, x + (i - 2) * 24, y, symbol(this, 'rang')); q.setScale(q.scale * .62 * G); if (i >= n) q.setTint(0xb0a0a8).setAlpha(.35); } };
    if (tab === 'abzeichen') {
      satz(`Level ${S.level}. Alle Abzeichen zusammen bringen dir ${pz(.02 * abzSumme())} mehr Taler.`);
      Object.entries(ABZEICHEN).forEach(([k, a], i) => { const x = X(144 + (i % 4) * 224), y = 238 + Math.floor(i / 4) * 236, n = abzStufe(k), z = a.ziele[Math.min(n, 4)], w = S.zahl[k] || 0; zeig(this, x, y, platte(this, W(214), 222, 'hell')); const b = zeig(this, x, y - 52, symbol(this, a.bild)); b.setScale(b.scale * 1.9); if (!n) b.setAlpha(.5); text(this, x, y + 8, a.name, 21, STIL.dunkel, 800); reihe(x, y + 36, n); balken(x, y + 62, 160, w / z); text(this, x, y + 84, n > 4 ? `${zahl(w)} ${a.wort}` : `${zahl(w)} von ${zahl(z)} ${a.wort}`, 15).setScale(Math.min(1, W(186) / text(this, -900, 0, `${zahl(w)} von ${zahl(z)} ${a.wort}`, 15).width)); });
    } else if (tab === 'rezepte') {
      satz('Viel gebacken gibt Sterne. Jeder Stern bringt 20 % mehr Taler.');
      Object.keys(REZEPT).forEach((a, i) => { const x = X(104 + (i % 6) * 150), y = 238 + Math.floor(i / 6) * 236, da = S.samen.includes(a), n = sterne(a), w = S.stueck[a] || 0, z = WERTE.sterne[Math.min(n, 4)]; zeig(this, x, y, platte(this, W(144), 222, da ? 'hell' : 'aus')); const b = zeig(this, x, y - 52, warenbild(this, a)); b.setScale(b.scale * 1.35); if (!da) schatten(b); const t = text(this, x, y + 8, da ? REZEPT[a].name : '???', 17, STIL.dunkel, 800); if (t.width > W(106)) t.setScale(W(106) / t.width); if (!da) return; reihe(x, y + 34, n); balken(x, y + 58, 112, w / z); text(this, x, y + 80, `${zahl(w)} Stück, ${zahl(preis(a))} T`, 17); });
    } else if (tab === 'geheim') {
      satz(`${S.geheim.length} von 12 gefunden. Tippe auf einen Erfolg, um ihn als Hut zu tragen.`);
      Object.entries(GEHEIM).forEach(([k, g], i) => {
        const x = X(104 + (i % 6) * 150), y = 238 + Math.floor(i / 6) * 236, da = S.geheim.includes(k), an = S.look.hut === g.bild;
        const c = zeig(this, x, y, platte(this, W(144), 222, an ? 'wahl' : da ? 'hell' : 'aus')), b = zeig(this, x, y - 46 - 20 * (G - 1), symbol(this, g.bild)); b.setScale(b.scale * 1.8); if (!da) schatten(b);
        const passt = (o, w) => o.setScale(Math.min(1, w / o.width)); passt(text(this, x, y + 18 - 30 * (G - 1), da ? g.name : '???', 18, STIL.dunkel, 800), W(120)); text(this, x, y + 58, da ? g.text : g.tipp, 16).setWordWrapWidth(W(112));
        if (da) c.setInteractive({ useHandCursor: true }).on(E.GAMEOBJECT_POINTER_DOWN, () => { S.look = { ...S.look, hut: an ? undefined : g.bild }; sichern(); ton({ von: 500, bis: 900 }); this.scene.restart({ tab }); });
      });
    } else {
      satz('Das hast du alles gesammelt.');
      Object.keys(FRUCHT).forEach((k, i) => { const x = X(104 + (i % 6) * 150), y = 206 + Math.floor(i / 6) * 156, n = habe(k); zeig(this, x, y, platte(this, W(144), 148, n ? 'hell' : 'aus')); const b = zeig(this, x, y - 26, symbol(this, k)); b.setScale(b.scale * 1.35).setAlpha(n ? 1 : .35); b.y -= 14 * (G - 1); const vt = text(this, x, y + 27 - 9 * (G - 1), n ? FRUCHT[k].viele : '', 17); if (vt.width > W(118)) vt.setScale(W(118) / vt.width); text(this, x, y + 48 + 5 * (G - 1), zahl(n), 22, STIL.dunkel, 800); });
    }
  }
  update(z, ms) { const t = this.lies(); if (!this.takt(t, ms)) this.wahl.tasten(t); }
}

// Bildschirm gedreht, Vollbild an oder aus: Breite neu messen und die Szene neu aufbauen, sobald nichts mehr läuft
const ruhtGerade = s => s && !s.still && !s.ernte && !s.imMenue && !s.pausiert && !s.karte && !s.sucht && !s.code && !s.gemolken && ['wahl', undefined].includes(s.phase) && (!s.dialog || s.phase === 'wahl');
let passend = null;
function anpassen() {
  clearTimeout(passend); if (!window.spiel?.isRunning) return;
  const s = spiel.scene.getScenes(true)[0]; if (!ruhtGerade(s) || document.querySelector('dialog[open]')) { passend = setTimeout(anpassen, 500); return; }
  if (!messen()) return;
  sichern(); spiel.scale.setGameSize(B * 2, H * 2);
  s.scene.restart({ ...s.scene.settings.data, ...(s.scene.key === 'Garten' ? { wo: [s.ich.x, s.ich.y] } : s.scene.key === 'Avatar' ? { look: s.look } : {}) });
}
window.addEventListener('resize', () => { clearTimeout(passend); passend = setTimeout(anpassen, 350); });

// iPad: Klang darf erst nach dem Loslassen des Fingers starten
window.addEventListener('touchend', () => Klang.ctx?.resume(), { passive: true });
window.addEventListener('pagehide', sichern);
document.addEventListener('visibilitychange', () => document.hidden && sichern());   // am Handy oft das letzte Zeichen vor dem Schließen
const starten = () => {
  messen();
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: B * 2, height: H * 2, backgroundColor: '#fce4ec', disableContextMenu: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, fps: { smoothStep: true },
    scene: [Titel, Avatar, Garten, Kueche, Laden, Markt, Land, Album, Dorf, Heute, Zusammen]
  });
};
// erst starten, wenn alle Skripte da sind
const bereit = () => document.readyState === 'complete' ? starten() : window.addEventListener('load', starten, { once: true });
ladeSchrift().then(bereit, bereit);
