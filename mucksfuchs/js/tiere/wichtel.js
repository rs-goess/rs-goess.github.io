/* Wichtel: ein gemeinsamer Bauplan, dazu pro Wichtel ein eigener Unfug.
   Alle schauen nach rechts. Nullpunkt = Füße, etwa 260 hoch. Arm: 0 = hängt, -90 = nach vorn, -165 = nach oben.
   Wichtelei: alles, was die Wichtel im Raum verändern (Formel an der Tafel, Kritzeleien, Ampel, Uhr). */
(function () {
  'use strict';
  const { baue, blinzeln, zuf, RUHIG, SANFT } = Figur, { Blatt, doppelt, STRICH, hafte } = Wachs;
  const HAUT = '#f6c9a0', ROT = '#d63b30', BLAU = '#3a78c2', GELB = '#f3bd2e', GRUEN = '#3f9150', LILA = '#8a55a8', TUERKIS = '#2fa29a', ORANGE = '#ea8230', ROSA = '#e0679a', WEISS = '#f8f3e6', HOLZ = '#dcb272';
  const L = n => Buehne.lagen[n], eins = l => l[Math.floor(Math.random() * l.length)];

  /* =================== Wichtelei =================== */
  /* Die Formel: a bleibt stehen, b wird weggewischt, dann kommt der Unfug c. */
  const FORMELN = [['a² + b² = ', 'c²', 'Keks²'], ['E = m · ', 'c²', 'Käse²'], ['F = m · ', 'a', 'aua!'], ['U = R · ', 'I', 'Iiih!'], ['3 · 7 = ', '21', 'viel'], ['v = s : ', 't', 'Tee'], ['½ + ½ = ', '1', 'Pizza'], ['A = a · ', 'b', 'bäh'], ['2x = 10, x = ', '5', '?!'], ['Hausi: ', 'S. 42', 'keine!']];
  const formel = {
    id: 'formel', box: [2886, 250, 3336, 486], GR: 70, X: 2902, Y: 428, nr: 0, rest: '', wort: '', weg: 0, da: 1,
    masse() { return this.box; },
    malen(canvas, mass) { const [a, b, c, d] = this.box; canvas.width = Math.round((c - a) * mass); canvas.height = Math.round((d - b) * mass); canvas.style.cssText = `left:${a}px;top:${b}px;width:${c - a}px;height:${d - b}px`; this.x = canvas.getContext('2d', { willReadFrequently: true }); this.mass = mass; this.zeichne(); },
    breite(t) { if (!this.x) return 0; this.x.save(); this.x.setTransform(1, 0, 0, 1, 0, 0); this.x.font = `${this.GR}px Kreide`; const w = this.x.measureText(t).width; this.x.restore(); return w; },
    zeichne() {
      const x = this.x, m = this.mass, [a, b] = this.box; if (!x) return; const w = x.canvas.width, h = x.canvas.height;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(m, 0, 0, m, -a * m, -b * m);
      const wx = this.X + this.breite(this.rest), wb = this.breite(this.wort);
      x.font = `${this.GR}px Kreide`; x.fillStyle = '#fdfbee'; x.globalAlpha = .84; x.fillText(this.rest, this.X, this.Y);
      x.save(); x.beginPath(); x.rect(wx - 6, b, (wb + 12) * this.da, h / m); x.clip(); x.fillStyle = this.neu ? '#ffe27a' : '#fdfbee'; x.fillText(this.wort, wx, this.Y); x.restore();
      x.font = '42px Kreide'; x.fillStyle = '#f6b6c4'; x.fillText('Merke dir:', this.X, 316); x.fillRect(this.X, 325, 150, 3.4); x.globalAlpha = 1;
      if (this.weg) { x.globalCompositeOperation = 'destination-out'; x.lineWidth = 34; x.lineCap = x.lineJoin = 'round'; x.beginPath(); const n = 9, bis = n * this.weg; for (let i = 0; i <= Math.ceil(bis); i++) { const q = Math.min(i, bis), y = this.Y - 22 + (Math.round(q) % 2 ? 26 : -26); x[i ? 'lineTo' : 'moveTo'](wx - 8 + (wb + 16) * q / n, y); } x.stroke(); x.globalCompositeOperation = 'source-over'; }
      hafte(x, w, h);
    },
    stelle(nr, neu) { const f = FORMELN[nr]; this.nr = nr; this.rest = f[0]; this.neu = neu; this.wort = f[neu ? 2 : 1]; this.weg = 0; this.da = 1; this.zeichne(); },
    ort() { const wx = this.X + this.breite(this.rest); return [wx, this.breite(this.wort)]; }
  };

  /* Kritzelei, die Strich für Strich entsteht */
  class Kritzel {
    constructor(id, box, farben, bilder) { Object.assign(this, { id, box, farben, bilder, p: 0, bild: 0 }); }
    masse() { return this.box; }
    malen(canvas, mass) { this.canvas = canvas; this.mass = mass; this.zeichne(); }
    zeichne() {
      if (!this.canvas) return; const b = new Blatt(700 + this.bild, this.box), alle = this.bilder[this.bild], ges = alle.reduce((s, l) => s + l.l, 0); let rest = ges * this.p; this.stift = null;
      for (const z of alle) { if (rest <= 0) break; const p = [z.p[0]]; let r = rest; for (let i = 1; i < z.p.length && r > 0; i++) { const a = z.p[i - 1], c = z.p[i], l = Math.hypot(c[0] - a[0], c[1] - a[1]), f = Math.min(1, r / (l || 1)); p.push([a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f]); r -= l; } if (p.length > 1) b.linie(p, this.farben[z.f || 0], 7, { weich: false, spitz: false }); this.stift = p[p.length - 1]; rest -= z.l; }
      b.malen(this.canvas, this.mass);
    }
    setze(p) { if (Math.abs(p - this.p) < .012 && p !== 0 && p !== 1) return; this.p = p; this.zeichne(); }
  }
  const zug = (p, f) => { const q = p.length > 2 ? Wachs.kurve(p) : p; let l = 0; for (let i = 1; i < q.length; i++) l += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); return { p: q, f, l }; };
  const kreis = (x, y, r, f, s) => zug(Array.from({ length: 15 }, (_, i) => { const w = -1.57 + i / 14 * 6.283; return [x + Math.cos(w) * r, y + Math.sin(w) * r * (s || 1)]; }), f);
  const sonne = (x, y) => [kreis(x, y, 46, 0), ...Array.from({ length: 9 }, (_, i) => { const w = i / 9 * 6.283; return zug([[x + Math.cos(w) * 58, y + Math.sin(w) * 58], [x + Math.cos(w) * 78, y + Math.sin(w) * 78]], 0); }), kreis(x - 16, y - 10, 4, 0), kreis(x + 16, y - 10, 4, 0), zug([[x - 22, y + 10], [x, y + 26], [x + 22, y + 10]], 0)];
  const herz = (x, y) => [zug([[x, y + 50], [x - 56, y - 4], [x - 46, y - 48], [x - 14, y - 46], [x, y - 22], [x + 14, y - 46], [x + 46, y - 48], [x + 56, y - 4], [x, y + 50]], 0), kreis(x - 18, y - 10, 4, 0), kreis(x + 18, y - 10, 4, 0), zug([[x - 14, y + 10], [x, y + 20], [x + 14, y + 10]], 0)];
  const lehrer = (x, y) => [kreis(x, y, 40, 0), kreis(x - 15, y - 6, 12, 1), kreis(x + 15, y - 6, 12, 1), zug([[x - 3, y - 6], [x + 3, y - 6]], 1), zug([[x - 20, y + 16], [x, y + 28], [x + 20, y + 16]], 2), ...[-30, -14, 2, 18].map(d => zug([[x + d, y - 34], [x + d + 6, y - 56]], 0)), zug([[x, y + 40], [x, y + 116]], 0), zug([[x - 46, y + 48], [x, y + 70], [x + 58, y + 40]], 0), zug([[x - 32, y + 158], [x, y + 116], [x + 32, y + 158]], 0), zug([[x + 58, y + 40], [x + 92, y + 6]], 2)];
  const katze = (x, y) => [kreis(x, y, 48, 0, .85), zug([[x - 42, y - 22], [x - 40, y - 66], [x - 14, y - 40]], 0), zug([[x + 42, y - 22], [x + 40, y - 66], [x + 14, y - 40]], 0), kreis(x - 17, y - 6, 5, 2), kreis(x + 17, y - 6, 5, 2), zug([[x - 14, y + 14], [x - 6, y + 20], [x, y + 10], [x + 6, y + 20], [x + 14, y + 14]], 1), zug([[x - 24, y + 8], [x - 66, y + 2]], 0), zug([[x - 24, y + 14], [x - 66, y + 20]], 0), zug([[x + 24, y + 8], [x + 66, y + 2]], 0), zug([[x + 24, y + 14], [x + 66, y + 20]], 0)];
  const fenster = new Kritzel('fensterbild', [640, 330, 966, 546], ['#dfe9ff'], [sonne(850, 440), herz(850, 446)]);
  const board = new Kritzel('boardbild', [4510, 226, 4856, 500], ['#3a5fb8', '#37373f', '#d8392e'], [lehrer(4690, 300), katze(4690, 380)]);

  window.Wichtelei = {
    formel, fenster, board, FORMELN,
    /* Alles zurück auf Anfang: so verlässt die Klasse das Zimmer */
    alles() {
      formel.stelle(Math.floor(Math.random() * (FORMELN.length - 1)), false); [fenster, board].forEach(k => { k.bild = 0; k.setze(0); }); ampel(2);
      const j = new Date(); gsap.set(L('minute'), { rotation: j.getMinutes() * 6 }); gsap.set(L('stunde'), { rotation: (j.getHours() % 12) * 30 + j.getMinutes() / 2 });
      ['topf1', 'jacke', 'ranke', 'sessel2', 'stuhllehne', 'stuhlsitz'].forEach(n => { gsap.killTweensOf(L(n)); gsap.set(L(n), { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 }); });
      const d = dunkel(); gsap.killTweensOf(d); gsap.set(d, { opacity: 0 });
    }
  };
  const ampel = n => { for (let i = 0; i < 3; i++) gsap.set(L('ampel' + i), { opacity: i === n ? 1 : 0 }); ampel.an = n; };
  const dunkel = () => { const a = document.getElementById('abend'); return a.firstElementChild || a.appendChild(document.createElement('i')); };

  /* =================== Bauplan =================== */
  /* o: muetze, rock, hose (Farben), art: bart | zopf | kind, bartfarbe, hoch (Beinverlängerung), ding (Blatt-Funktion in der Hand), dingOrt, schatten, gr (feste Größe), z */
  let saat = 1000;
  function wichtel(id, o) {
    o = Object.assign({ muetze: ROT, rock: BLAU, hose: '#6a5a4c', art: 'bart', bartfarbe: '#fbf8ee', schuh: '#5a3b2a', hoch: 0, z: null, gr: null, mehr: [], faktor: 1, gang: {} }, o);
    const s = saat += 40, T = (n, f) => doppelt(s + n, f), H = -o.hoch, D = { dick: 4, breit: 8 };
    const y = v => v + H, pk = l => l.map(p => [p[0], y(p[1])]);
    const bein = (n, x) => T(n, b => { b.linie(pk([[x, -60], [x + 1, -34], [x, -12]]), STRICH, 19); b.linie(pk([[x, -60], [x + 1, -34], [x, -12]]), o.hose, 14, { druck: .95 }); b.flaeche(pk([[x - 11, -16], [x + 6, -18], [x + 24, -10], [x + 25, 0], [x - 12, 0]]), o.schuh, { weich: true, dick: 3.4, breit: 6, druck: .95 }); });
    const arm = (n, x) => T(n, b => { b.flaeche(pk([[x - 10, -112], [x + 10, -112], [x + 11, -74], [x - 9, -74]]), o.rock, Object.assign({ weich: true }, D)); b.linie(pk([[x - 10, -74], [x + 12, -74]]), '#fbf8ee', 7); b.rund(x + 1, y(-62), 11, 11, HAUT, { dick: 3.4, breit: 6 }); });
    const rumpf = T(3, b => { b.flaeche(pk([[-38, -44], [-32, -88], [-20, -118], [20, -118], [32, -88], [38, -44], [0, -36]]), o.rock, Object.assign({ weich: true, lagen: 2 }, D)); b.linie(pk([[-34, -70], [0, -66], [35, -70]]), '#5a3b2a', 8, { druck: .95 }); b.kasten(-2, y(-76), 16, 16, GELB, { dick: 3, breit: 5 }); });
    const kopf = T(4, b => {
      if (o.art === 'zopf') [[-30, 1], [34, -1]].forEach(([x, v]) => { b.linie(pk([[x, -142], [x - v * 10, -118], [x - v * 6, -92]]), STRICH, 17); b.linie(pk([[x, -142], [x - v * 10, -118], [x - v * 6, -92]]), o.bartfarbe, 12, { druck: .95 }); b.linie(pk([[x - v * 11, -102], [x - v * 2, -100]]), o.muetze, 7); });
      b.rund(4, y(-142), 35, 31, HAUT, { dick: 4, breit: 7, druck: .85 }); b.rund(-31, y(-140), 8, 10, HAUT, { dick: 3 });
      b.rund(-10, y(-128), 8, 6, '#ef8f78', { strich: null, papier: null, druck: .7, breit: 5 }); b.rund(35, y(-128), 6, 6, '#ef8f78', { strich: null, papier: null, druck: .7, breit: 5 });
      if (o.art === 'bart') b.flaeche(pk([[-30, -136], [-14, -124], [8, -128], [26, -124], [38, -134], [36, -104], [20, -84], [8, -70], [-6, -86], [-24, -106]]), o.bartfarbe, { weich: true, dick: 3.8, breit: 7, druck: .4 });
      b.linie(pk([[4, -115], [15, -107], [27, -114]]), o.art === 'bart' ? '#b0483f' : STRICH, 4.5);
      [[1, -143], [27, -144]].forEach(([x, v]) => b.rund(x, y(v), 12, 14, '#fffef8', { dick: 2.6, druck: .05 })); b.rund(19, y(-128), 10, 9, '#ee9a72', { dick: 3.2, breit: 5, druck: .95 });
    });
    const pu = n => T(n, b => [[4, -142], [29, -143]].forEach(([x, v]) => { b.rund(x, y(v), 5, 6.4, '#25213b', { strich: null, breit: 4, druck: 1 }); b.linie(pk([[x + 1, v - 3], [x + 2, v - 3]]), '#fff', 3, { weich: false }); }));
    const lid = T(6, b => [[1, -143], [27, -144]].forEach(([x, v]) => { b.rund(x, y(v), 13, 15, '#efb98c', { strich: null, breit: 5, druck: .95 }); b.linie(pk([[x - 11, v + 6], [x, v + 11], [x + 11, v + 6]]), STRICH, 3.4); }));
    const muetze = T(7, b => { b.flaeche(pk([[-38, -170], [46, -174], [27, -212], [2, -238], [-18, -228]]), o.muetze, Object.assign({ lagen: 2 }, D)); b.linie(pk([[-36, -169], [5, -166], [44, -173]]), STRICH, 19); b.linie(pk([[-36, -169], [5, -166], [44, -173]]), '#fbf8ee', 13, { druck: .7 }); });
    const zipfel = T(8, b => { b.flaeche(pk([[-20, -224], [4, -240], [-10, -262], [-38, -274], [-44, -266], [-30, -246]]), o.muetze, Object.assign({ weich: true, lagen: 2 }, D)); b.rund(-44, y(-268), 12, 12, '#fbf8ee', { dick: 3.4, druck: .4, breit: 6 }); });
    const teile = [{ name: 'alles', gelenk: [0, 0], z: 0 }];
    if (o.schatten) teile.unshift({ name: 'boden', gelenk: [0, 0], z: -9, bogen: new Blatt(s + 20).flaeche(Wachs.oval(0, 0, 58, 11), '#55701c', { strich: null, papier: null, druck: .62, breit: 7, winkel: 0 }) });
    if (!o.ohneBeine) teile.push({ name: 'beinF', an: 'alles', gelenk: [-10, y(-52)], z: -2, bogen: (o.stelze || bein)(1, -10) }, { name: 'beinN', an: 'alles', gelenk: [12, y(-52)], z: -1, bogen: (o.stelze || bein)(2, 12) });
    teile.push({ name: 'rumpf', an: 'alles', gelenk: [0, y(-48)], z: 1, bogen: rumpf }, { name: 'armF', an: 'rumpf', gelenk: [20, y(-106)], z: -1, bogen: arm(9, 20) },
      { name: 'kopf', an: 'rumpf', gelenk: [0, y(-116)], z: 2, bogen: kopf }, { name: 'pupille', an: 'kopf', gelenk: [14, y(-142)], z: 3, bogen: pu(5) }, { name: 'lid', an: 'kopf', gelenk: [14, y(-161)], z: 4, bogen: lid, grund: { scaleY: 0 } },
      { name: 'muetze', an: 'kopf', gelenk: [4, y(-162)], z: 5, bogen: muetze }, { name: 'zipfel', an: 'muetze', gelenk: [-8, y(-226)], z: -1, bogen: zipfel },
      { name: 'armN', an: 'rumpf', gelenk: [-18, y(-106)], z: 6, bogen: arm(10, -18) });
    if (o.ding) teile.push({ name: 'ding', an: 'armN', gelenk: [-17, y(-62)], z: o.dingZ || -1, bogen: T(11, b => o.ding(b, -17, y(-62))) });
    teile.push(...o.mehr.map(m => Object.assign({}, m, { bogen: m.male ? T(m.nr, m.male) : undefined })));
    const t = baue(id, teile, { faktor: o.faktor, z: o.z, hoch: 262 + o.hoch, schaerfe: 1, gang: Object.assign({ tempo: 130, schritt: 92, weite: 30, hub: 9, wipp: 5, dreh: 2.4, nick: 2, beine: o.ohneBeine ? {} : { beinF: 0, beinN: 1 }, hals: 'kopf' }, o.gang) });
    const k = t.teil; if (o.gr) t.gr = o.gr;

    /* Auftauchen hinter einer Kante (Fensterbrett, Ablage, Tisch) und blitzschnell wieder abtauchen */
    const kante = an => { t.el.style.clipPath = an ? `polygon(-900px -900px, 900px -900px, 900px ${o.kante || 3}px, -900px ${o.kante || 3}px)` : ''; };
    t.auf = d => gsap.timeline({ onStart: () => kante(true), onComplete: () => kante(false) }).fromTo(k.alles, { y: 290 + o.hoch }, { y: 0, duration: d || 1.1, ease: 'back.out(1.25)' });
    t.ab = d => gsap.timeline({ onStart: () => kante(true) }).to(k.alles, { y: 290 + o.hoch, duration: d || .28, ease: 'power2.in' });
    /* erst nur die Mütze und die Augen, dann der ganze Wichtel */
    t.lugt = () => gsap.timeline({ onStart: () => kante(true), onComplete: () => kante(false) }).fromTo(k.alles, { y: 290 + o.hoch }, { y: 128, duration: .8, ease: 'sine.out' }).to(k.pupille, { x: '+=3', duration: .25 }, '+=.3').to(k.pupille, { x: '-=6', duration: .3 }, '+=.5').to(k.pupille, { x: '+=3', duration: .2 }, '+=.4').to(k.alles, { y: 0, duration: .5, ease: 'back.out(1.4)' });
    const hin = t.hin; t.hin = () => { kante(false); hin(); };
    t.arm = (n, w, d, pos, e) => gsap.timeline().to(k[n], { rotation: w, duration: d || .35, ease: e || 'sine.inOut' });
    t.regungen = () => blinzeln(t, tl => tl.to(k.zipfel, { rotation: 16, duration: .5, repeat: 1, yoyo: true, ease: 'sine.inOut' }));
    t.winkt = () => gsap.timeline(SANFT).to(k.armF, { rotation: -150, duration: .35 }).to(k.armF, { rotation: -118, duration: .16, repeat: 5, yoyo: true }).to(k.armF, { rotation: 0, duration: .35 });
    t.kichert = () => gsap.timeline(SANFT).to(k.armN, { rotation: -128, duration: .3 }).to(k.kopf, { rotation: 7, duration: .3 }, '<').to(k.alles, { y: -5, duration: .09, repeat: 13, yoyo: true }).to(k.zipfel, { rotation: 24, duration: .18, repeat: 5, yoyo: true }, '<').to([k.armN, k.kopf], { rotation: 0, duration: .35 });
    t.tanzt = () => { const tl = gsap.timeline(SANFT).to(k.armN, { rotation: -140, duration: .3 }).to(k.armF, { rotation: -140, duration: .3 }, '<'); for (let i = 0; i < 4; i++) tl.to(k.rumpf, { rotation: i % 2 ? 9 : -9, duration: .28 }).to(k.alles, { y: -12, duration: .14, repeat: 1, yoyo: true }, '<').to(k.beinN, { rotation: i % 2 ? 26 : 0, duration: .2 }, '<').to(k.beinF, { rotation: i % 2 ? 0 : -26, duration: .2 }, '<'); return tl.add(t.ruhig(.35)); };
    t.bleibt = true; t.geht = () => gsap.timeline().add(t.ruhig(.3)).add(t.winkt()).add(t.ab(.7)); t.flieht = () => gsap.timeline().add(t.ab(.24)); t.taut = () => gsap.timeline().add(t.lugt()).add(t.kichert());
    t.kommt = () => gsap.timeline().add(t.lugt()).add(t.kichert());
    return t;
  }
  const art = (id, name, neu) => { Tiere[id] = { name, neu: e => neu(e) }; };
  /* Wert von 0 bis 1 laufen lassen */
  const lauf = (d, tun, ease) => { const p = { f: 0 }; return gsap.timeline().to(p, { f: 1, duration: d, ease: ease || 'none', onUpdate: () => tun(p.f) }); };
  const schritte = (t, x, y, c) => t.gehe(x, y, Object.assign({ tempo: 110 }, c));

  /* =================== An der Tafel =================== */
  const schwamm = (b, x, y) => { b.flaeche([[x - 16, y - 2], [x + 18, y - 4], [x + 20, y + 22], [x - 14, y + 24]], '#f2c84b', { dick: 3.4, breit: 6 }); b.linie([[x - 8, y + 6], [x - 7, y + 6]], '#b98a1f', 5, { weich: false }); b.linie([[x + 8, y + 14], [x + 9, y + 14]], '#b98a1f', 5, { weich: false }); };
  art('tafelwichtel', 'Tafelwichtel', () => {
    const t = wichtel('tafelwichtel', { muetze: ROT, rock: GRUEN, ding: schwamm, z: 9, gr: .7 }), k = t.teil;
    const kreide = { an: false };
    /* wischt das letzte Stück der Formel weg und schreibt Unfug hin */
    const pfusch = () => {
      if (formel.neu) return neueFormel();
      const [x, w] = formel.ort(); const tl = gsap.timeline().add(schritte(t, x - 34, 500)).add(t.wende(1, .2)).to(k.armN, { rotation: -150, duration: .35 });
      tl.add(lauf(1.9, f => { formel.weg = f; formel.zeichne(); t.ort.x = x - 34 + w * f; t.stelle(); gsap.set(k.armN, { rotation: -142 + Math.sin(f * 28) * 20 }); }))
        .to(k.armN, { rotation: 0, duration: .3 }).add(t.kichert(), '+=.2').add(schreibe());
      return tl;
    };
    const schreibe = () => {
      const tl = gsap.timeline(); let x = 0, w = 0;
      return tl.call(() => { formel.neu = true; formel.wort = FORMELN[formel.nr][2]; formel.weg = 0; formel.da = 0; formel.zeichne(); [x, w] = formel.ort(); })
        .to(k.ding, { opacity: 0, duration: .1 }).to(k.armF, { rotation: -140, duration: .3 })
        .add(lauf(2.2, f => { formel.da = f; formel.zeichne(); t.ort.x = x - 52 + w * f; t.stelle(); gsap.set(k.armF, { rotation: -140 + Math.sin(f * 50) * 9 }); }))
        .to(k.armF, { rotation: 0, duration: .3 }).to(k.ding, { opacity: 1, duration: .1 }).add(lauf(.7, f => { if (!f) return; t.ort.x += (Math.min(3296, x + w + 44) - t.ort.x) * .16; t.stelle(); })).add(t.wende(-1, .2)).add(t.tanzt());
    };
    /* ganze Zeile weg, neue Formel hin */
    const neueFormel = () => {
      let von = formel.X, w = 0; const alt = {};
      return gsap.timeline().add(schritte(t, formel.X - 10, 500)).add(t.wende(1, .2)).to(k.armN, { rotation: -150, duration: .3 })
        .call(() => { alt.t = formel.rest + formel.wort; formel.rest = ''; formel.wort = alt.t; formel.neu = false; w = formel.breite(alt.t); })
        .add(lauf(2.8, f => { formel.weg = f; formel.zeichne(); t.ort.x = von - 20 + w * f; t.stelle(); gsap.set(k.armN, { rotation: -142 + Math.sin(f * 36) * 20 }); }))
        .to(k.armN, { rotation: 0, duration: .3 }).add(schritte(t, formel.X - 20, 500)).add(t.wende(1, .2))
        .call(() => { const n = (formel.nr + 1 + Math.floor(Math.random() * (FORMELN.length - 1))) % FORMELN.length; formel.nr = n; formel.weg = 0; formel.neu = false; formel.rest = ''; formel.wort = FORMELN[n][0] + FORMELN[n][1]; formel.da = 0; w = formel.breite(formel.wort); })
        .to(k.ding, { opacity: 0, duration: .1 }).to(k.armF, { rotation: -140, duration: .3 })
        .add(lauf(2.8, f => { formel.da = f; formel.zeichne(); t.ort.x = von - 46 + w * f; t.stelle(); gsap.set(k.armF, { rotation: -140 + Math.sin(f * 60) * 9 }); }))
        .call(() => { formel.stelle(formel.nr, false); }).to(k.armF, { rotation: 0, duration: .3 }).to(k.ding, { opacity: 1, duration: .1 }).add(t.kichert());
    };
    t.taten = { pfusch, neueFormel }; t.repertoire = [[4, () => pfusch()], [1, t.tanzt], [1, t.winkt]];
    t.kommt = () => gsap.timeline().add(t.lugt()).add(t.kichert()).add(pfusch());
    /* Wer mitten im Wort flüchtet, lässt es stehen, wie es ist. */
    t.flieht = () => gsap.timeline().set(k.ding, { opacity: 1 }).add(t.ab(.24));
    return t;
  });

  art('ampelwichtel', 'Ampelwichtel', () => {
    const t = wichtel('ampelwichtel', { muetze: GRUEN, rock: ROT, art: 'kind', z: 9, gr: .6 }), k = t.teil;
    const schalte = () => { const tl = gsap.timeline().add(t.wende(-1, .2)); for (let i = 0; i < 4; i++) tl.to(k.armN, { rotation: -140 + i * 8, duration: .22 }).call(() => ampel(i === 3 ? 2 : eins([0, 1, 2].filter(n => n !== ampel.an)))).to(k.alles, { y: -7, duration: .1, repeat: 1, yoyo: true }).to(k.armN, { rotation: -100, duration: .2 }, '+=.35'); return tl.to(k.armN, { rotation: 0, duration: .3 }).add(t.kichert()); };
    t.repertoire = [[4, schalte], [1, t.tanzt], [1, t.winkt]]; t.kommt = () => gsap.timeline().add(t.lugt()).add(schalte()); t.taten = { schalte }; return t;
  });

  art('uhrenwichtel', 'Uhrenwichtel', () => {
    const t = wichtel('uhrenwichtel', { muetze: BLAU, rock: GELB, z: 9, gr: .67 }), k = t.teil;
    /* dreht die Zeiger weiter: Feierabend! */
    const dreht = () => { const r = eins([720, 1080, -720]); return gsap.timeline(SANFT).add(t.wende(-1, .2)).to(k.armN, { rotation: -112, duration: .3 }).to(L('minute'), { rotation: '+=' + r, duration: 3, ease: 'power2.inOut' }).to(L('stunde'), { rotation: '+=' + r / 12, duration: 3, ease: 'power2.inOut' }, '<').to(k.armN, { rotation: -80, duration: .18, repeat: 15, yoyo: true }, '<').to(k.rumpf, { rotation: 6, duration: .36, repeat: 7, yoyo: true }, '<').to([k.armN, k.rumpf], { rotation: 0, duration: .3 }).add(t.kichert()); };
    const bummelt = () => gsap.timeline().add(schritte(t, zuf(2180, 2480), 298)).add(t.winkt()).add(schritte(t, 2110, 298));
    t.repertoire = [[3, dreht], [2, bummelt], [1, t.tanzt]]; t.kommt = () => gsap.timeline().add(t.lugt()).add(dreht()); t.taten = { dreht, bummelt };
    const taut = t.taut; t.taut = () => { t.hin(); return taut(); }; return t;
  });

  art('drehwichtel', 'Drehwichtel', () => {
    const t = wichtel('drehwichtel', { muetze: ORANGE, rock: TUERKIS, art: 'zopf', bartfarbe: '#c9622c', gr: .72 }), k = t.teil, S = { x: 2050, y: 788 }, stuhl = () => [L('stuhllehne'), L('stuhlsitz')];
    t.z = 863; t.stelle();
    const kreiselt = () => {
      const runden = RUHIG ? 1 : 6;
      return gsap.timeline().to([k.armN, k.armF], { rotation: -96, duration: .4 }).to(k.armN, { rotation: 96, duration: .3 }, '<.1')
        .add(lauf(RUHIG ? 4 : 5.2, f => { const w = Math.cos(f * runden * 6.283), b = Math.abs(w) < .12 ? .12 * Math.sign(w || 1) : w; t.ort.blick = b; t.stelle(); gsap.set(L('stuhllehne'), { scaleX: b }); gsap.set(k.zipfel, { rotation: Math.sin(f * 3.14) * 42 }); gsap.set(k.rumpf, { rotation: Math.sin(f * 3.14) * -8 }); }, 'sine.inOut'))
        .add(t.ruhig(.4)).add(schwindelig());
    };
    const schwindelig = () => gsap.timeline(SANFT).to(k.kopf, { rotation: 16, duration: .4 }).to(k.kopf, { rotation: -14, duration: .5, repeat: 3, yoyo: true }).to(k.pupille, { x: '+=4', duration: .2, repeat: 7, yoyo: true }, '<').to(k.kopf, { rotation: 0, duration: .3 });
    t.repertoire = [[4, kreiselt], [1, t.winkt], [1, t.kichert]]; t.taten = { kreiselt }; t.bleibt = false;
    const start = () => { Object.assign(t.ort, { x: 1840, y: 912, blick: 1 }); t.z = 900; t.stelle(); };
    /* kommt hinter dem Pult hervor und springt auf den Stuhl */
    t.kommt = () => { start(); return gsap.timeline().add(schritte(t, 1968, 905, { von: [1760, 912] })).call(() => { t.z = 863; t.stelle(); }).add(t.springt(S.x, S.y, 70, .55)).to(stuhl(), { scaleY: .96, duration: .1, repeat: 1, yoyo: true }).add(kreiselt(), '+=.3'); };
    const weg = c => gsap.timeline().add(t.ruhig(.15)).to(L('stuhllehne'), { scaleX: 1, duration: .2 }, 0).add(t.springt(1975, 900, 50, .38)).call(() => { t.z = 900; t.stelle(); }).add(t.gehe(1740, 912, Object.assign({ von: [1975, 900] }, c)));
    t.geht = () => weg({ tempo: 130 }); t.flieht = () => weg({ tempo: 420, schritt: 130 }); return t;
  });

  /* =================== Fensterseite =================== */
  art('topfwichtel', 'Topfwichtel', () => {
    const t = wichtel('topfwichtel', { muetze: GRUEN, rock: ORANGE, z: 11, gr: .6 }), k = t.teil, topf = () => L('topf1'), AUF = 290;
    t.hoch = 300;
    /* Der Topf mit dem Gesicht bekommt Beine: darunter steckt der Wichtel. */
    const hebt = h => gsap.timeline().to(topf(), { y: -h, duration: .45, ease: 'back.out(1.6)' });
    const spaziert = () => {
      const x0 = t.ort.x, ziel = x0 < 330 ? zuf(390, 430) : 262; return gsap.timeline().add(hebt(58)).to([k.armN, k.armF], { rotation: -165, duration: .3 }, '<')
        .add(t.gehe(ziel, 575, { tempo: 90, mit: p => gsap.set(topf(), { x: t.ort.x - 262, y: -58 - Math.abs(Math.cos(p)) * 5, rotation: Math.sin(p) * 5 }) })).add(gsap.timeline().to(topf(), { rotation: 8, duration: .22, repeat: 5, yoyo: true, ease: 'sine.inOut' }));
    };
    const huepft = () => gsap.timeline().to(topf(), { y: -84, duration: .2, repeat: 5, yoyo: true, ease: 'sine.out' }).to(k.alles, { y: -26, duration: .2, repeat: 5, yoyo: true, ease: 'sine.out' }, '<');
    t.repertoire = [[4, spaziert], [2, huepft]]; t.taten = { spaziert };
    t.kommt = () => gsap.timeline().to(topf(), { rotation: 5, duration: .12, repeat: 7, yoyo: true }).add(gsap.timeline().fromTo(k.alles, { y: AUF }, { y: 0, duration: .6, ease: 'back.out(1.3)', onStart: () => { t.el.style.clipPath = 'polygon(-900px -900px,900px -900px,900px 3px,-900px 3px)'; }, onComplete: () => { t.el.style.clipPath = ''; } })).add(hebt(58), '<.1').to([k.armN, k.armF], { rotation: -165, duration: .3 }, '<').add(huepft());
    /* Lärm: Topf runter, ganz normale Zimmerpflanze */
    const runter = d => gsap.timeline().to(topf(), { y: 0, rotation: 0, duration: d, ease: 'power2.in' }).add(t.ab(d), 0);
    t.flieht = () => runter(.2); t.geht = () => gsap.timeline().add(t.ort.x > 300 ? spaziertHeim() : gsap.timeline()).add(runter(.5)); t.taut = t.kommt;
    const spaziertHeim = () => t.gehe(262, 575, { mit: () => gsap.set(topf(), { x: t.ort.x - 262 }) });
    t.schildOrt = () => [t.ort.x + (t.schub || 0), 400]; return t;
  });

  const malt = (t, K, x0, dauer) => {
    const k = t.teil; let von = 0;
    return gsap.timeline().call(() => { if (K.p > .5) K.bild = (K.bild + 1) % K.bilder.length; K.setze(0); von = t.ort.x; }).to(k.armF, { rotation: -120, duration: .3 })
      .add(lauf(dauer, f => {
        K.setze(f); const s = K.stift; if (!s) return; const ziel = s[0] - 46; t.ort.x += (Math.max(x0, ziel) - t.ort.x) * .14; t.ort.blick = 1; t.stelle();
        const dx = s[0] - t.ort.x - 10, dy = s[1] - (t.ort.y - 62); gsap.set(k.armF, { rotation: Math.max(-172, Math.min(-50, -Math.atan2(dx, dy) * 57.3)) }); gsap.set(k.kopf, { rotation: -8 });
      })).to([k.armF, k.kopf], { rotation: 0, duration: .3 }).add(t.kichert());
  };
  const stift = f => (b, x, y) => { b.linie([[x - 4, y + 12], [x + 8, y - 30]], STRICH, 14, { weich: false }); b.linie([[x - 4, y + 12], [x + 8, y - 30]], f, 9, { weich: false }); };
  art('fensterwichtel', 'Fensterwichtel', () => {
    const t = wichtel('fensterwichtel', { muetze: LILA, rock: ROSA, art: 'zopf', bartfarbe: '#f0c04a', z: 11, gr: .67 });
    const haucht = () => malt(t, fenster, 690, 6); t.repertoire = [[3, haucht], [2, t.tanzt], [1, t.winkt], [2, () => schritte(t, zuf(650, 900), 575)]]; t.taten = { haucht };
    t.kommt = () => gsap.timeline().add(t.lugt()).add(t.kichert()).add(haucht()); return t;
  });

  art('schwammwichtel', 'Surfwichtel', () => {
    const t = wichtel('schwammwichtel', { muetze: TUERKIS, rock: ORANGE, art: 'kind', z: 935, gr: .74, mehr: [{ name: 'brett', nr: 14, an: 'alles', gelenk: [0, 0], z: -3, male: b => { b.flaeche([[-64, -2], [66, -2], [60, 22], [-58, 22]], HOLZ, { dick: 4, breit: 7 }); b.flaeche([[-60, 18], [62, 18], [58, 34], [-56, 34]], '#5b5a68', { dick: 3.4, breit: 6 }); } }] }), k = t.teil;
    /* surft auf dem Tafelschwamm über die Schultische */
    const surft = () => { const x0 = t.ort.x, x1 = x0 < 1260 ? zuf(1330, 1390) : zuf(1120, 1180), r = Math.sign(x1 - x0); return gsap.timeline().add(t.wende(r, .2)).to(k.armN, { rotation: 88, duration: .3 }).to(k.armF, { rotation: -92, duration: .3 }, '<').to(k.alles, { rotation: -9, duration: .3 }, '<').add(lauf(1.5, f => { t.ort.x = x0 + (x1 - x0) * f; t.stelle(); gsap.set(k.rumpf, { rotation: Math.sin(f * 12) * 7 }); gsap.set(k.zipfel, { rotation: 30 + Math.sin(f * 30) * 8 }); }, 'power2.inOut')).to(k.alles, { rotation: 10, duration: .18 }, '-=.25').add(t.ruhig(.35)); };
    const sprung = () => gsap.timeline().to(k.alles, { y: -70, rotation: RUHIG ? 0 : 360, duration: .7, ease: 'sine.out' }).to(k.alles, { y: 0, duration: .32, ease: 'sine.in' }, '-=.22').set(k.alles, { rotation: 0 }).add(t.winkt());
    t.repertoire = [[4, surft], [2, sprung], [1, t.winkt]]; t.taten = { surft, sprung }; t.kommt = () => gsap.timeline().add(t.lugt()).add(surft()); return t;
  });

  /* =================== Waschbecken und Tür =================== */
  art('badewichtel', 'Badewichtel', () => {
    const blase = (nr, x, r) => ({ name: 'blase' + nr, nr: 14 + nr, an: 'alles', gelenk: [x, -150], z: 8, grund: { opacity: 0 }, male: b => { b.rund(x, -150, r, r, '#cfe6f5', { dick: 2.8, druck: .35, strich: '#5f8fc0', breit: 5 }); b.linie([[x - r * .4, -150 - r * .4], [x - r * .2, -150 - r * .6]], '#fff', 4, { weich: false }); } });
    const t = wichtel('badewichtel', { muetze: GELB, rock: HAUT, art: 'bart', z: 15, gr: .67, kante: 0, mehr: [blase(0, -40, 13), blase(1, 10, 18), blase(2, 48, 11), blase(3, -14, 9), { name: 'strahl', nr: 19, an: 'kopf', gelenk: [30, -122], z: 7, grund: { opacity: 0, scaleX: .2 }, male: b => { [[0, '#7fb6e6'], [7, '#bfe0f7']].forEach(([d, f]) => b.linie([[32, -122 + d], [74, -150 + d], [118, -142 + d], [150, -92 + d]], f, 8)); } }] }), k = t.teil;
    const blasen = () => { const tl = gsap.timeline().to(k.armN, { rotation: -130, duration: .3 }); [0, 1, 2, 3].forEach(i => tl.fromTo(k['blase' + i], { y: t.neutral['blase' + i].y, opacity: 0, scale: .3 }, { y: '-=' + zuf(90, 170), x: '+=' + zuf(-30, 30), opacity: 1, scale: 1.3, duration: 2, ease: 'sine.out' }, .3 + i * .45).to(k['blase' + i], { opacity: 0, scale: 1.7, duration: .12 }, 2.3 + i * .45).set(k['blase' + i], { x: t.neutral['blase' + i].x })); return tl.to(k.armN, { rotation: 0, duration: .3 }); };
    const spuckt = () => gsap.timeline(SANFT).to(k.kopf, { rotation: -14, duration: .4 }).to(k.strahl, { opacity: 1, scaleX: 1, duration: .25 }).to(k.strahl, { scaleY: 1.1, duration: .12, repeat: 7, yoyo: true }).to(k.strahl, { opacity: 0, duration: .2 }).to(k.kopf, { rotation: 0, duration: .3 }).set(k.strahl, { scaleX: .2, scaleY: 1 }).add(t.kichert());
    const taucht = () => gsap.timeline().add(t.ab(.6)).to({}, { duration: 1 }).add(t.auf(.7));
    t.repertoire = [[3, blasen], [3, spuckt], [1, taucht]]; t.taten = { blasen, spuckt }; t.kommt = () => gsap.timeline().add(t.lugt()).add(blasen()); return t;
  });

  art('lichtwichtel', 'Lichtwichtel', () => {
    const t = wichtel('lichtwichtel', { muetze: GELB, rock: LILA, z: 11, gr: .62 }), k = t.teil;
    /* Licht aus, Licht an. Langsam geblendet, damit nichts flackert. */
    const knipst = () => gsap.timeline(SANFT).to(k.armF, { rotation: -122, duration: .35 }).to(k.alles, { y: -10, duration: .12 }).to(dunkel(), { opacity: 1, duration: .6 }).to(k.alles, { y: 0, duration: .12 }, '<').to(k.kopf, { rotation: -8, duration: .5 }, '+=1.2').to(k.armF, { rotation: -105, duration: .2 }).to(k.armF, { rotation: -124, duration: .2 }).to(dunkel(), { opacity: 0, duration: .7 }).to([k.armF, k.kopf], { rotation: 0, duration: .3 }).add(t.kichert());
    t.repertoire = [[1, knipst], [2, t.tanzt], [2, t.winkt]]; t.taten = { knipst }; t.kommt = () => gsap.timeline().add(t.lugt()).add(knipst());
    t.flieht = () => gsap.timeline().add(t.ab(.24)).to(dunkel(), { opacity: 0, duration: .4 }, 0); return t;
  });

  art('kritzelwichtel', 'Kritzelwichtel', () => {
    const t = wichtel('kritzelwichtel', { muetze: ROSA, rock: BLAU, art: 'kind', z: 9, gr: .72, dingZ: 1 });
    const kritzelt = () => malt(t, board, 4530, 8); t.repertoire = [[3, kritzelt], [2, t.tanzt], [1, t.winkt], [1, () => schritte(t, zuf(4540, 4800), 508)]]; t.taten = { kritzelt };
    t.kommt = () => gsap.timeline().add(t.lugt()).add(kritzelt()); return t;
  });

  /* =================== Garderobe, Regal, Sessel =================== */
  art('jackenwichtel', 'Jackenwichtel', () => {
    const t = wichtel('jackenwichtel', { muetze: ROT, rock: '#55525f', z: 13, gr: .62 }), k = t.teil, j = () => L('jacke'), UNTEN = 235 / .62;
    const wackelt = () => gsap.timeline(SANFT).to(j(), { rotation: 6, duration: .3, repeat: 5, yoyo: true }).to(k.alles, { rotation: -5, duration: .3, repeat: 5, yoyo: true }, '<').to([j(), k.alles], { rotation: 0, duration: .3 });
    const taucht = () => gsap.timeline().to(k.alles, { y: UNTEN, duration: .3, ease: 'power2.in' }).to(j(), { scaleX: 1.1, duration: .12, repeat: 5, yoyo: true }).to(k.alles, { y: 0, duration: .45, ease: 'back.out(1.6)' }, '+=.5').add(t.winkt());
    t.repertoire = [[3, wackelt], [3, taucht], [1, t.winkt]]; t.taten = { wackelt, taucht };
    t.kommt = () => gsap.timeline().set(k.alles, { y: UNTEN }).to(j(), { rotation: 4, duration: .16, repeat: 7, yoyo: true }).to(j(), { rotation: 0, duration: .15 }).to(k.alles, { y: 0, duration: .5, ease: 'back.out(1.5)' }).add(t.kichert());
    const weg = d => gsap.timeline().to(k.alles, { y: UNTEN, duration: d, ease: 'power2.in' }).to(j(), { rotation: 0, scaleX: 1, duration: .2 }, '<'); t.flieht = () => weg(.2); t.geht = () => weg(.5); t.taut = t.kommt; return t;
  });

  /* Eine Pappschachtel, die nur dann eine Schachtel ist, wenn jemand hinschaut */
  art('kistenwichtel', 'Kistenwichtel', () => {
    const K = '#c79a62', D = '#a87c46', T = (n, f) => doppelt(8000 + n, f), fuss = (n, x) => T(n, b => { b.linie([[x, -38], [x, -10]], STRICH, 17, { weich: false }); b.linie([[x, -38], [x, -10]], '#6a5a4c', 12, { weich: false }); b.flaeche([[x - 12, -14], [x + 8, -16], [x + 26, -8], [x + 26, 0], [x - 12, 0]], '#5a3b2a', { weich: true, dick: 3.4, breit: 6 }); });
    const kiste = T(1, b => { b.kasten(-92, -150, 184, 124, K, { dick: 4.4, breit: 11, lagen: 2 }); b.linie([[-92, -88], [92, -88]], '#e8cf9a', 14, { weich: false }); b.linie([[-74, -44], [-46, -44]], D, 5); });
    const klappe = (n, v) => T(n, b => b.flaeche([[v * 92, -150], [v * 6, -150], [v * 22, -196], [v * 112, -190]], '#d8ad74', { dick: 4, breit: 9 }));
    const wer = T(4, b => { b.flaeche([[-40, -140], [44, -142], [22, -196], [-10, -236], [-22, -196]], ROT, { dick: 4, breit: 8, lagen: 2 }); b.rund(-12, -238, 12, 12, WEISS, { dick: 3.4, druck: .4 }); b.linie([[-40, -146], [44, -148]], STRICH, 19, { weich: false }); b.linie([[-40, -146], [44, -148]], WEISS, 13, { weich: false }); b.rund(2, -122, 36, 28, HAUT, { dick: 4, breit: 7 }); [[-10, -128], [16, -128]].forEach(([x, y]) => { b.rund(x, y, 9, 11, '#fffef8', { dick: 2.8, druck: .1 }); b.rund(x + 2, y + 1, 4.5, 5.5, '#25213b', { strich: null, breit: 4 }); }); });
    const t = baue('kistenwichtel', [{ name: 'boden', gelenk: [0, 0], z: -9, bogen: new Blatt(8020).flaeche(Wachs.oval(0, 0, 112, 14), '#55701c', { strich: null, papier: null, druck: .62, breit: 7, winkel: 0 }) },
      { name: 'rumpf', gelenk: [0, -30], z: 1, grund: { y: -4 } }, { name: 'klappeL', an: 'rumpf', gelenk: [-92, -150], z: -3, bogen: klappe(2, -1), grund: { rotation: 16 } }, { name: 'klappeR', an: 'rumpf', gelenk: [92, -150], z: -3, bogen: klappe(3, 1), grund: { rotation: -16 } },
      { name: 'kopf', an: 'rumpf', gelenk: [0, -60], z: -1, bogen: wer, grund: { y: 60 } }, { name: 'kiste', an: 'rumpf', gelenk: [0, -90], z: 1, bogen: kiste }, { name: 'beinF', gelenk: [-34, -34], z: -2, bogen: fuss(5, -34), grund: { scaleY: 0 } }, { name: 'beinN', gelenk: [38, -34], z: 0, bogen: fuss(6, 38), grund: { scaleY: 0 } }],
      { faktor: .95, hoch: 240, schaerfe: 1, gang: { beine: { beinF: 0, beinN: 1 }, tempo: 120, schritt: 90, weite: 26, wipp: 6, dreh: 3 } }), k = t.teil, DRIN = 60, beine = [k.beinF, k.beinN];
    /* Die Schachtel steht immer da, auch ohne Wichtel. */
    t.zeige = () => { t.el.style.display = ''; }; t.bleibt = true; t.raeumAuf = () => t.hin();
    const steh = an => gsap.timeline().to(k.rumpf, { y: an ? -34 : -4, duration: .3, ease: an ? 'back.out(2)' : 'power2.in' }).to(beine, { scaleY: an ? 1 : 0, duration: .2 }, an ? 0 : .08);
    const guckt = h => gsap.timeline().to(k.kopf, { y: DRIN - h, duration: .4, ease: 'back.out(1.6)' }).to(k.klappeL, { rotation: -14, duration: .3 }, '<').to(k.klappeR, { rotation: 14, duration: .3 }, '<');
    const zu = d => gsap.timeline().to(k.kopf, { y: DRIN, duration: d, ease: 'power2.in' }).to(k.klappeL, { rotation: 16, duration: d }, '<').to(k.klappeR, { rotation: -16, duration: d }, '<');
    const schleicht = () => { const p = t.platz.x, x = t.ort.x < p + 60 ? p + zuf(160, 300) : p - zuf(0, 60); return gsap.timeline().add(zu(.25)).add(steh(true)).add(t.gehe(x, 880 + zuf(-8, 8))).add(steh(false)).add(guckt(118), '+=.4'); };
    const spaeht = () => gsap.timeline(SANFT).add(guckt(118)).to(k.kopf, { rotation: -9, duration: .5 }).to(k.kopf, { rotation: 9, duration: .7 }, '+=.4').to(k.kopf, { rotation: 0, duration: .4 }, '+=.4').add(zu(.3)).add(guckt(80), '+=.8');
    t.regungen = () => gsap.timeline(); t.repertoire = [[4, schleicht], [2, spaeht]]; t.taten = { schleicht, spaeht };
    const hin = t.hin; t.hin = () => { const von = t.ort.x; hin(); if (t.gast) t.ort.x = von; t.stelle(); };
    t.kommt = () => gsap.timeline().to(k.rumpf, { rotation: 3, duration: .1, repeat: 5, yoyo: true }).add(spaeht()); t.taut = t.kommt;
    const plumps = d => gsap.timeline().add(zu(d)).add(steh(false), '<').to(k.rumpf, { rotation: 0, duration: .1 }, '<'); t.flieht = () => plumps(.18);
    t.geht = () => gsap.timeline().add(zu(.25)).add(steh(true)).add(t.gehe(t.platz.x, t.platz.y)).add(plumps(.3)); return t;
  });

  art('lianenwichtel', 'Schaukelwichtel', () => {
    const t = wichtel('lianenwichtel', { muetze: GRUEN, rock: GELB, art: 'zopf', bartfarbe: '#7a4a2a', z: 14, gr: .65 }), k = t.teil, [X, Y] = [5960, 262], r = () => L('ranke'), st = { l: 70, w: 0 };
    const setz = () => { const a = st.w / 57.3; t.ort.x = X + Math.sin(a) * st.l; t.ort.y = Y + Math.cos(a) * st.l + 80; t.stelle(); gsap.set(k.alles, { rotation: -st.w * .7 }); gsap.set(r(), { rotation: -st.w }); };
    t.fliegt = () => true; t.neutral.armN.rotation = t.neutral.armF.rotation = -172;
    const haengt = () => gsap.set([k.armN, k.armF], { rotation: -172 });
    const schwingt = () => { haengt(); return gsap.timeline().add(lauf(RUHIG ? 6 : 7, f => { st.w = Math.sin(f * 6.283 * 3) * 26 * Math.sin(f * 3.1416); gsap.set([k.beinN, k.beinF], { rotation: -Math.cos(f * 6.283 * 3) * 26 }); setz(); })); };
    const hin = t.hin; t.hin = () => { hin(); st.l = 170; st.w = 0; haengt(); setz(); };
    t.repertoire = [[4, schwingt], [1, () => gsap.timeline().to(k.armF, { rotation: -110, duration: .16, repeat: 5, yoyo: true }).to(k.armF, { rotation: -172, duration: .2 })]]; t.taten = { schwingt };
    /* rutscht von oben aus dem Blätterbusch herunter */
    t.kommt = () => { gsap.set(k.alles, { opacity: 0 }); return gsap.timeline().to(r(), { rotation: 4, duration: .14, repeat: 5, yoyo: true }).to(k.alles, { opacity: 1, duration: .15 }).add(gsap.timeline().fromTo(st, { l: -10 }, { l: 170, duration: 1.1, ease: 'sine.out', onUpdate: setz }), '<').add(schwingt()); };
    const hoch = d => gsap.timeline().to(st, { l: -20, w: 0, duration: d, ease: 'power1.in', onUpdate: setz }).to(k.alles, { opacity: 0, duration: .12 }, '>-.1'); t.flieht = () => hoch(.45); t.geht = () => hoch(1.1); t.taut = t.kommt; return t;
  });

  art('huepfwichtel', 'Hüpfwichtel', () => {
    const t = wichtel('huepfwichtel', { muetze: BLAU, rock: ROT, art: 'kind', gr: .77 }), k = t.teil, S = { x: 5474, y: 706 }; t.z = 795; t.stelle();
    const huepfe = (n, salto) => { const tl = gsap.timeline().to([k.armN, k.armF], { rotation: -120, duration: .2 }); for (let i = 0; i < n; i++) { const h = { f: 0 }, s = salto && i === n - 2 && !RUHIG; tl.to(h, { f: 1, duration: s ? .95 : .62, ease: 'none', onUpdate() { const f = h.f; t.ort.h = 4 * (s ? 190 : RUHIG ? 30 : 120) * f * (1 - f); t.stelle(); gsap.set([k.beinN, k.beinF], { rotation: i2 => (i2 ? 1 : -1) * Math.sin(f * 3.14) * 24 }); gsap.set([k.armN, k.armF], { rotation: -100 - Math.sin(f * 3.14) * 60 }); if (s) gsap.set(k.alles, { rotation: 360 * f, transformOrigin: '0px -70px' }); } }).to(L('sessel2'), { scaleY: .95, duration: .07, repeat: 1, yoyo: true }, '>-.03'); } return tl.set(k.alles, { rotation: 0, transformOrigin: '0px 0px' }).add(t.ruhig(.25)); };
    t.repertoire = [[3, () => huepfe(5)], [2, () => huepfe(5, true)], [1, t.winkt], [1, t.kichert]]; t.taten = { huepfe: () => huepfe(5, true) };
    /* klettert hinter der Lehne hoch */
    const hinten = y => { t.z = 785; Object.assign(t.ort, { x: S.x, y, h: 0 }); t.stelle(); };
    t.kommt = () => { hinten(800); return gsap.timeline().to(t.ort, { y: 640, duration: .8, ease: 'sine.out', onUpdate: t.stelle }).to({}, { duration: .5 }).to(t.ort, { y: 530, duration: .3, ease: 'sine.out', onUpdate: t.stelle }).call(() => { t.z = 795; }).to(t.ort, { y: S.y, duration: .3, ease: 'sine.in', onUpdate: t.stelle }).add(huepfe(4)); };
    const weg = d => gsap.timeline().add(t.ruhig(.12)).to(t.ort, { y: 525, duration: d * .5, ease: 'sine.out', onUpdate: t.stelle }).call(() => { t.z = 785; t.stelle(); }).to(t.ort, { y: 800, duration: d * .6, ease: 'sine.in', onUpdate: t.stelle });
    const hin = t.hin; t.hin = () => { hin(); t.z = 795; t.stelle(); }; t.flieht = () => weg(.45); t.geht = () => weg(1); t.taut = t.kommt; return t;
  });

  /* =================== Noch mehr Wichtel: Tische, Fensterbrett, Ablagen, Regal =================== */
  const dazu = (nr, name, an, x, y, z, male, grund) => ({ nr, name, an, gelenk: [x, y], z, male, grund }), UNSICHTBAR = { opacity: 0, scale: .2 };
  /* Teil aufploppen und wieder verschwinden lassen */
  const plopp = (el, halt) => gsap.timeline().to(el, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)' }).to(el, { opacity: 0, scale: .2, duration: .4, ease: 'sine.in' }, '+=' + halt);
  /* Teil steigt auf und verblasst: Noten, Dampf, Schnarcher */
  const steigt = (t, n, dx, dy, d) => { const o = t.neutral[n]; return gsap.timeline().fromTo(t.teil[n], { x: o.x, y: o.y, opacity: 0, scale: .4 }, { x: o.x + dx, y: o.y - dy, opacity: 1, scale: 1, duration: d * .6, ease: 'sine.out' }).to(t.teil[n], { opacity: 0, y: o.y - dy * 1.5, duration: d * .4, ease: 'sine.in' }).set(t.teil[n], { x: o.x, y: o.y }); };
  const stab = (b, p, f, d) => { b.linie(p, STRICH, d + 6, { weich: false }); b.linie(p, f, d, { weich: false }); };
  const frech = (id, name, o, tat) => art(id, name, () => {
    const t = wichtel(id, o), tut = tat(t, t.teil); t.repertoire = [[4, tut], [1, t.tanzt], [1, t.winkt], [1, t.kichert]]; t.taten = { tut };
    t.kommt = () => gsap.timeline().add(t.lugt()).add(tut()); return t;
  });
  const TISCH = { z: 935, gr: .74 };

  frech('sternwichtel', 'Sternguckerwichtel', { muetze: BLAU, rock: LILA, z: 11, gr: .64, dingZ: 1, ding: (b, x, y) => { stab(b, [[x, y - 26], [x, y + 34]], GELB, 20); stab(b, [[x, y + 30], [x, y + 66]], '#b4862c', 28); } }, (t, k) => () => gsap.timeline(SANFT).to(k.armN, { rotation: -128, duration: .5 }).to(k.kopf, { rotation: -12, duration: .5 }, '<').to(k.rumpf, { rotation: -8, duration: 1.4 }).to(k.rumpf, { rotation: 6, duration: 1.8 }).to(k.armF, { rotation: -140, duration: .3 }).to(k.alles, { y: -10, duration: .12, repeat: 5, yoyo: true }).to([k.armN, k.armF, k.kopf, k.rumpf], { rotation: 0, duration: .5 }));

  const note = (x, f) => b => { b.linie([[x + 8, -190], [x + 8, -232], [x + 26, -222]], STRICH, 5); b.rund(x, -188, 11, 8, f, { dick: 3 }); };
  frech('floetenwichtel', 'Flötenwichtel', { muetze: GRUEN, rock: GELB, art: 'zopf', bartfarbe: '#8a4a2a', z: 11, gr: .62, dingZ: 1, ding: (b, x, y) => stab(b, [[x - 4, y - 18], [x + 4, y + 70]], HOLZ, 9), mehr: [dazu(14, 'note0', 'alles', 70, -200, 9, note(70, ROT), { opacity: 0 }), dazu(15, 'note1', 'alles', 70, -200, 9, note(70, BLAU), { opacity: 0 }), dazu(16, 'note2', 'alles', 70, -200, 9, note(70, GRUEN), { opacity: 0 })] }, (t, k) => () => { const tl = gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: -112, duration: .4 }).to(k.rumpf, { rotation: 6, duration: .45, repeat: 9, yoyo: true }, .4); for (let i = 0; i < 6; i++) tl.add(steigt(t, 'note' + i % 3, 20 + i % 3 * 26, 90, 1.5), .5 + i * .62); return tl.to([k.armN, k.armF, k.rumpf], { rotation: 0, duration: .4 }); });

  frech('computerwichtel', 'Computerwichtel', { muetze: ORANGE, rock: BLAU, art: 'kind', z: 920, gr: .58 }, (t, k) => () => { const tl = gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: -60, duration: .3 }); for (let i = 0; i < 5; i++) tl.to(k.alles, { y: -34, duration: .2, ease: 'sine.out' }).to([k.beinN, k.beinF], { rotation: j => j ? 24 : -24, duration: .2 }, '<').to(k.alles, { y: 0, duration: .18, ease: 'sine.in' }).to([k.beinN, k.beinF], { rotation: 0, duration: .18 }, '<'); return tl.to([k.armN, k.armF], { rotation: 0, duration: .3 }); });

  const pinsel = (b, x, y) => { stab(b, [[x, y - 14], [x, y + 46]], HOLZ, 7); b.flaeche([[x - 9, y + 44], [x + 9, y + 44], [x + 4, y + 70], [x - 4, y + 70]], ROT, { weich: true, dick: 3 }); };
  const malt2 = (t, k, n) => () => { const tl = gsap.timeline(SANFT).to(k.armN, { rotation: -130, duration: .35 }); for (let i = 0; i < n; i++) tl.to(k.armN, { rotation: -108, duration: .16, repeat: 3, yoyo: true }).to(k['bild' + i], { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)' }, '<.2'); tl.to(k.armN, { rotation: 0, duration: .3 }).add(t.kichert()); for (let i = 0; i < n; i++) tl.to(k['bild' + i], { opacity: 0, scale: .2, duration: .35 }, i ? '<.1' : '+=1.6'); return tl; };
  frech('malerwichtel', 'Malerwichtel', { muetze: ROT, rock: WEISS, z: 9, gr: .66, dingZ: 1, ding: pinsel, mehr: [
    dazu(14, 'bild0', 'alles', 120, -190, -8, b => { b.rund(120, -190, 34, 34, GELB, { dick: 4 }); for (let i = 0; i < 8; i++) { const w = i * .785; b.linie([[120 + Math.cos(w) * 44, -190 + Math.sin(w) * 44], [120 + Math.cos(w) * 60, -190 + Math.sin(w) * 60]], ORANGE, 7); } }, UNSICHTBAR),
    dazu(15, 'bild1', 'alles', 128, -70, -8, b => b.flaeche([[128, -36], [94, -72], [100, -98], [118, -98], [128, -84], [138, -98], [156, -98], [162, -72]], ROT, { weich: true, dick: 4 }), UNSICHTBAR)] }, (t, k) => malt2(t, k, 2));

  const zettel = (x, y, f, txt) => b => { b.kasten(x - 34, y - 34, 68, 68, f, { dick: 3.4 }); b.linie(txt.map(p => [x + p[0], y + p[1]]), STRICH, 5); };
  frech('zettelwichtel', 'Zettelwichtel', { muetze: LILA, rock: ORANGE, art: 'zopf', bartfarbe: '#3f332c', z: 9, gr: .64, mehr: [dazu(14, 'bild0', 'alles', 108, -216, -8, zettel(108, -216, '#ffe27a', [[-16, 2], [-4, 14], [18, -14]]), UNSICHTBAR), dazu(15, 'bild1', 'alles', 118, -130, -8, zettel(118, -130, '#ffb3c7', [[-18, -6], [-8, 12], [8, 12], [18, -6]]), UNSICHTBAR), dazu(16, 'bild2', 'alles', 104, -46, -8, zettel(104, -46, '#b9e6a4', [[-16, 12], [0, -16], [16, 12]]), UNSICHTBAR)] }, (t, k) => malt2(t, k, 3));

  frech('buecherwichtel', 'Bücherwichtel', { muetze: ROT, rock: TUERKIS, z: 11, gr: .4, dingZ: 1, ding: (b, x, y) => { b.flaeche([[x - 34, y - 8], [x + 34, y - 8], [x + 34, y + 40], [x - 34, y + 40]], '#7d2e5c', { dick: 4 }); b.kasten(x - 26, y - 2, 52, 34, '#fffdf6', { dick: 3, druck: .12 }); } }, (t, k) => () => gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: -84, duration: .4 }).to(k.kopf, { rotation: 10, duration: .4 }, '<').to(k.kopf, { rotation: 16, duration: .7, repeat: 3, yoyo: true }).to(k.alles, { y: -6, duration: .09, repeat: 9, yoyo: true }).to([k.armN, k.armF, k.kopf], { rotation: 0, duration: .4 }));

  const zz = g => b => b.linie([[40 - g, -196 - g], [40 + g, -196 - g], [40 - g, -196 + g], [40 + g, -196 + g]], '#4a5fb0', 7, { weich: false });
  frech('schlafwichtel', 'Schlafwichtel', { muetze: BLAU, rock: ROSA, z: 11, gr: .44, mehr: [dazu(14, 'z0', 'alles', 40, -196, 9, zz(12), { opacity: 0 }), dazu(15, 'z1', 'alles', 40, -196, 9, zz(17), { opacity: 0 })] }, (t, k) => () => { const tl = gsap.timeline(SANFT).to(k.lid, { scaleY: 1, duration: .5 }).to(k.kopf, { rotation: 18, duration: .8 }, '<').to(k.rumpf, { scaleY: 1.05, duration: 1, repeat: 5, yoyo: true }); [0, 1, 0, 1].forEach((n, i) => tl.add(steigt(t, 'z' + n, 50, 80, 2), 1 + i * 1.2)); return tl.to(k.lid, { scaleY: 0, duration: .12 }).to(k.kopf, { rotation: 0, duration: .2, ease: 'back.out(3)' }, '<'); });

  const dampf = (nr, x) => dazu(nr, 'dampf' + (nr - 14), 'alles', x, -190, 9, b => b.linie([[x, -172], [x + 8, -184], [x - 6, -198], [x + 4, -212]], '#fffdf6', 7), { opacity: 0 });
  frech('teewichtel', 'Teewichtel', { muetze: GELB, rock: GRUEN, z: 15, gr: .64, dingZ: 1, ding: (b, x, y) => { b.rund(x - 6, y + 24, 10, 12, WEISS, { dick: 4 }); b.flaeche([[x - 4, y - 18], [x + 34, y - 18], [x + 34, y + 20], [x - 4, y + 20]], ROT, { dick: 4 }); }, mehr: [dampf(14, 56), dampf(15, 74)] }, (t, k) => () => gsap.timeline(SANFT).to(k.armN, { rotation: -70, duration: .5 }).add(steigt(t, 'dampf0', 4, 40, 1.6), .5).add(steigt(t, 'dampf1', -4, 46, 1.6), .9).to(k.armN, { rotation: -108, duration: .5 }, 2.2).to(k.kopf, { rotation: -14, duration: .5 }, '<').to(k.lid, { scaleY: 1, duration: .2 }, '<').to(k.lid, { scaleY: 0, duration: .15 }, '+=.8').to([k.armN, k.kopf], { rotation: 0, duration: .5 }).add(t.kichert()));

  frech('kekswichtel', 'Kekswichtel', Object.assign({ muetze: ORANGE, rock: GRUEN, dingZ: 1, ding: (b, x, y) => { b.rund(x + 2, y + 18, 26, 26, '#d79a52', { dick: 4 }); [[-8, 10], [10, 12], [0, 28]].forEach(p => b.rund(x + p[0], y + p[1], 4, 4, '#4a2c1c', { strich: null })); } }, TISCH), (t, k) => () => gsap.timeline(SANFT).to(k.armN, { rotation: -126, duration: .4 }).to(k.kopf, { rotation: 8, duration: .13, repeat: 11, yoyo: true }).to(k.ding, { scale: .55, duration: 1.4, ease: 'steps(4)' }, '<').to(k.armN, { rotation: 0, duration: .4 }).to(k.armF, { rotation: -70, duration: .2, repeat: 3, yoyo: true }).to(k.armF, { rotation: 0, duration: .2 }).to(k.ding, { scale: 1, duration: .3, ease: 'back.out(2)' }));

  const ball = (nr, f) => dazu(nr, 'ball' + (nr - 14), 'alles', 10, -150, 9, b => b.rund(10, -150, 14, 14, f, { dick: 3.6 }), { opacity: 0 });
  frech('jonglierwichtel', 'Jonglierwichtel', Object.assign({ muetze: TUERKIS, rock: ROT, art: 'kind', mehr: [ball(14, GELB), ball(15, BLAU), ball(16, ROSA)] }, TISCH), (t, k) => () => {
    const b = [0, 1, 2].map(i => k['ball' + i]), o = [0, 1, 2].map(i => t.neutral['ball' + i]);
    return gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: i => i ? -72 : 72, duration: .3 }).to(b, { opacity: 1, duration: .15 }).add(lauf(RUHIG ? 7 : 4.6, f => b.forEach((el, i) => { const w = (f * 5 + i / 3) % 2, hin = w < 1 ? w : 2 - w, u = w % 1; gsap.set(el, { x: o[i].x - 62 + 124 * hin, y: o[i].y + 50 - 560 * u * (1 - u) }); })), '<').to([k.armN, k.armF], { rotation: i => i ? -86 : 86, duration: .23, repeat: 17, yoyo: true }, '<').to(b, { opacity: 0, duration: .15 }).to([k.armN, k.armF], { rotation: 0, duration: .3 });
  });

  frech('trommelwichtel', 'Trommelwichtel', Object.assign({ muetze: ROT, rock: BLAU, dingZ: 1, ding: (b, x, y) => stab(b, [[x, y - 8], [x + 4, y + 62]], GELB, 8), mehr: [dazu(14, 'trommel', 'alles', 62, 0, 4, b => { b.flaeche([[28, -58], [98, -58], [94, 0], [32, 0]], ROT, { dick: 4.4, lagen: 2 }); b.rund(63, -58, 36, 10, WEISS, { dick: 4 }); b.linie([[32, -46], [46, -8], [62, -44], [78, -8], [94, -46]], GELB, 5, { weich: false }); })] }, TISCH), (t, k) => () => gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: -78, duration: .3 }).to(k.armN, { rotation: -42, duration: .12, repeat: 15, yoyo: true }).to(k.armF, { rotation: -46, duration: .12, repeat: 15, yoyo: true }, '<.12').to(k.trommel, { scaleY: .93, duration: .06, repeat: 27, yoyo: true }, '<').to(k.kopf, { rotation: 8, duration: .24, repeat: 7, yoyo: true }, '<').to([k.armN, k.armF], { rotation: 0, duration: .3 }));

  frech('turmwichtel', 'Balancierwichtel', Object.assign({ muetze: GRUEN, rock: LILA, art: 'zopf', bartfarbe: '#f0c04a', mehr: [['#3f7fc4', 0], [GELB, 1], ['#7d2e5c', 2]].map(([f, i]) => dazu(14 + i, 'buch' + i, i ? 'buch' + (i - 1) : 'muetze', 4, -230 - i * 22, i ? 1 : 6, b => { b.kasten(-42 + i * 6, -252 - i * 22, 92 - i * 12, 20, f, { dick: 4 }); b.linie([[-34 + i * 6, -242 - i * 22], [42 - i * 6, -242 - i * 22]], '#fffdf6', 4); })) }, TISCH), (t, k) => () => { const b = [k.buch0, k.buch1, k.buch2], tl = gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: i => i ? -86 : 86, duration: .4 }); [7, -9, 10, -8, 5, 0].forEach(w => tl.to(k.rumpf, { rotation: w * .7, duration: .6 }).to(b, { rotation: -w, duration: .6, stagger: .06 }, '<')); return tl.to(b, { rotation: 0, duration: .2 }).to([k.armN, k.armF], { rotation: 0, duration: .4 }); });

  frech('lupenwichtel', 'Lupenwichtel', Object.assign({ muetze: LILA, rock: GELB, dingZ: 1, ding: (b, x, y) => { stab(b, [[x, y - 4], [x, y + 34]], HOLZ, 9); b.rund(x, y + 58, 25, 25, '#d6ecf5', { dick: 6, druck: .3 }); } }, TISCH), (t, k) => () => gsap.timeline(SANFT).to(k.armN, { rotation: -118, duration: .5 }).to(k.kopf, { rotation: 8, duration: .5 }, '<').to(k.rumpf, { rotation: 10, duration: .8 }).to(k.rumpf, { rotation: -6, duration: 1 }).add(t.wende(-1, .25)).to(k.rumpf, { rotation: 9, duration: .9 }).add(t.wende(1, .25)).to([k.armN, k.kopf, k.rumpf], { rotation: 0, duration: .4 }));

  const funke = (nr, x, y, f) => dazu(nr, 'funke' + (nr - 14), 'alles', x, y, 9, b => b.flaeche(Array.from({ length: 10 }, (_, i) => { const w = -1.57 + i * .628, r = i % 2 ? 9 : 22; return [x + Math.cos(w) * r, y + Math.sin(w) * r]; }), f, { dick: 3.4 }), UNSICHTBAR);
  frech('zauberwichtel', 'Zauberwichtel', Object.assign({ muetze: '#4b3f9a', rock: '#4b3f9a', dingZ: 1, ding: (b, x, y) => { stab(b, [[x, y - 8], [x, y + 62]], '#35333f', 7); stab(b, [[x, y + 52], [x, y + 64]], WEISS, 7); }, mehr: [funke(14, 96, -210, GELB), funke(15, 136, -160, ROSA), funke(16, 88, -120, TUERKIS), funke(17, 140, -230, ORANGE)] }, TISCH), (t, k) => () => { const tl = gsap.timeline(SANFT).to(k.armN, { rotation: -150, duration: .5 }).to(k.armN, { rotation: -80, duration: .2, ease: 'power2.in' }); [0, 1, 2, 3].forEach(i => tl.add(plopp(k['funke' + i], .9), .75 + i * .16)); return tl.to(k.muetze, { y: '-=46', duration: .3, repeat: 1, yoyo: true }, 1.1).to(k.armN, { rotation: 0, duration: .4 }).add(t.kichert()); });

  frech('turnwichtel', 'Turnwichtel', Object.assign({ muetze: ROSA, rock: TUERKIS, art: 'kind' }, TISCH), (t, k) => () => { const tl = gsap.timeline(SANFT).to([k.armN, k.armF], { rotation: -165, duration: .4 }); if (!RUHIG) tl.set(k.alles, { transformOrigin: '0px -105px' }).to(k.alles, { rotation: 180, y: -24, duration: .5 }).to(k.beinN, { rotation: 32, duration: .4, repeat: 3, yoyo: true }).to(k.beinF, { rotation: -32, duration: .4, repeat: 3, yoyo: true }, '<').to(k.alles, { rotation: 360, y: 0, duration: .5 }).set(k.alles, { rotation: 0, transformOrigin: '0px 0px' }); else tl.to(k.rumpf, { rotation: 12, duration: .9, repeat: 3, yoyo: true }); return tl.to([k.armN, k.armF, k.beinN, k.beinF, k.rumpf], { rotation: 0, duration: .3 }).add(t.winkt()); });

  frech('ballonwichtel', 'Ballonwichtel', Object.assign({ muetze: BLAU, rock: ORANGE, mehr: [dazu(14, 'ballon', 'alles', 40, -190, -5, b => { b.linie([[40, -190], [46, -240], [38, -290]], STRICH, 4); b.rund(40, -346, 46, 56, ROT, { dick: 4.4, breit: 9, lagen: 2 }); b.linie([[22, -376], [16, -352]], '#ffd9d2', 8); }, { scale: 0 })] }, TISCH), (t, k) => () => gsap.timeline(SANFT).to(k.armF, { rotation: -160, duration: .4 }).to(k.ballon, { scale: 1, duration: 1.4, ease: 'steps(5)' }).to(k.alles, { y: RUHIG ? -20 : -120, duration: 2, ease: 'sine.inOut' }).to([k.beinN, k.beinF], { rotation: i => i ? 26 : -26, duration: .3, repeat: 7, yoyo: true }, '<').to(k.alles, { rotation: 5, duration: .7, repeat: 1, yoyo: true }, '<.6').to(k.ballon, { scale: 1.12, duration: .12 }).to(k.ballon, { scale: 0, duration: .06 }).to(k.alles, { y: 0, rotation: 0, duration: .4, ease: 'bounce.out' }).to([k.armF, k.beinN, k.beinF], { rotation: 0, duration: .3 }).add(t.kichert()));

  frech('schildwichtel', 'Pst-Wichtel', Object.assign({ muetze: GELB, rock: ROT, art: 'zopf', bartfarbe: '#c9622c', mehr: [dazu(14, 'schild', 'armF', 21, -62, -2, b => { stab(b, [[21, -70], [21, 60]], HOLZ, 8); b.kasten(-35, 58, 112, 66, '#fffdf6', { dick: 4.4 }); [[[-20, 18], [-20, -16], [-4, -16], [-4, 2], [-20, 2]], [[16, -8], [6, -8], [6, 4], [16, 6], [16, 16], [4, 16]], [[28, 16], [28, -16]], [[21, -6], [36, -6]]].forEach(l => b.linie(l.map(([x, y]) => [21 - x + 4, 91 - y]), ROT, 6, { weich: false })); })] }, TISCH), (t, k) => () => gsap.timeline(SANFT).to(k.armF, { rotation: -180, duration: .5 }).to(k.armN, { rotation: -122, duration: .4 }, '<').to(k.armF, { rotation: -168, duration: .35, repeat: 7, yoyo: true }).to([k.armN, k.armF], { rotation: 0, duration: .5 }));

  /* =================== Unterwegs im ganzen Zimmer =================== */
  const imBild = u => Buehne.kam + u;
  art('stelzenwichtel', 'Stelzenwichtel', () => {
    /* Der vermisste Tafelzirkel dient als Stelzen. */
    const stelze = (n, x) => doppelt(8100 + n, b => { const s = n === 1 ? -18 : 18; b.linie([[x, -222], [x + s, -6]], STRICH, 21, { weich: false }); b.linie([[x, -222], [x + s, -6]], '#fbf7ea', 15, { weich: false }); b.linie([[x + s * .2, -180], [x + s * .62, -90]], GELB, 9, { weich: false }); b.flaeche([[x + s - 13, -26], [x + s + 13, -26], [x + s + 9, 0], [x + s - 9, 0]], GELB, { dick: 3.4, breit: 6 }); b.flaeche([[x - 10, -236], [x + 22, -230], [x + 22, -216], [x - 12, -218]], '#5a3b2a', { weich: true, dick: 3, breit: 5 }); });
    const t = wichtel('stelzenwichtel', { muetze: LILA, rock: GRUEN, hoch: 170, stelze, gr: .72, schatten: true, gang: { tempo: 105, schritt: 170, weite: 15, hub: 16, wipp: 8, dreh: 4 } }), k = t.teil; t.z = 1086; t.stelle();
    const weiter = d => t.gehe(imBild(d), 1058), Y = 1058;
    const pendelt = () => weiter(t.ort.x + (t.schub || 0) - Buehne.kam > 960 ? zuf(420, 800) : zuf(1150, 1600));
    const wankt = () => gsap.timeline(SANFT).to(k.alles, { rotation: 8, duration: .5 }).to([k.armN, k.armF], { rotation: i => i ? -110 : 100, duration: .4 }, '<').to(k.alles, { rotation: -9, duration: .7 }).to(k.alles, { rotation: 5, duration: .5 }).to(k.alles, { rotation: 0, duration: .4 }).to([k.armN, k.armF], { rotation: 0, duration: .4 }, '<');
    /* Damit er nie die lange Runde läuft, wird seine Stelle immer auf das Bild bezogen. */
    const frisch = f => () => { t.ort.x += t.schub || 0; t.schub = 0; t.el.style.left = '0px'; return f(); };
    t.hin = () => { t.sofortRuhig(); t.ort.y = Y; }; t.repertoire = [[3, frisch(pendelt)], [2, wankt], [1, t.winkt]]; t.taten = { pendelt: frisch(pendelt), wankt }; t.bleibt = false;
    t.kommt = () => { const x = t.rand('rechts'); Object.assign(t.ort, { x, y: Y, blick: -1 }); t.stelle(); return gsap.timeline().add(weiter(zuf(1000, 1400))).add(wankt()); };
    const ab = c => gsap.timeline().add(t.ruhig(.2)).add(t.gehe(t.rand(t.ort.x - Buehne.kam > 960 ? 'rechts' : 'links'), Y, c)); t.geht = frisch(() => ab({})); t.flieht = frisch(() => ab({ tempo: 520, schritt: 230, weite: 22 })); return t;
  });

  art('fliegerwichtel', 'Fliegerwichtel', () => {
    const t = wichtel('fliegerwichtel', { muetze: ROT, rock: TUERKIS, art: 'kind', gr: .6, z: 1200, ohneBeine: true, mehr: [{ name: 'flieger', nr: 14, an: 'alles', gelenk: [0, -30], z: 8, male: b => { b.flaeche([[-120, -62], [170, -40], [-70, -14]], '#fbf8ee', { dick: 4, druck: .2 }); b.flaeche([[-96, -24], [170, -40], [-40, 26]], '#d9e2ee', { dick: 4, druck: .5 }); b.linie([[-74, -44], [-10, -38]], '#8fa6cc', 3); b.linie([[-74, -34], [10, -32]], '#8fa6cc', 3); b.linie([[-50, 4], [30, -18]], ROT, 5); } }] }), k = t.teil; t.hoch = 250; t.fliegt = () => true; t.bleibt = false;
    const st = { u: 960, y: 330, n: 0 }, setz = () => { t.ort.x = imBild(st.u); t.ort.y = st.y; t.stelle(); gsap.set(k.alles, { rotation: st.n }); };
    /* quer durchs Bild, auf und ab, am Rand wenden */
    const flug = (u, d, hoehe, ease) => { let a, y0; return lauf(d, f => { if (a == null) { a = st.u; y0 = st.y; } st.u = a + (u - a) * f; const w = Math.sin(f * 6.283); st.y = y0 + (hoehe - y0) * f + w * 46; st.n = Math.cos(f * 6.283) * 10; const b = Math.sign(u - a); t.ort.blick += Math.max(-.12, Math.min(.12, b - t.ort.blick)); setz(); }, ease || 'sine.inOut'); };
    const looping = () => { const b = Math.sign(t.ort.blick); let u0, y0; return lauf(RUHIG ? .1 : 1.9, f => { if (u0 == null) { u0 = st.u; y0 = st.y; } const w = f * 6.283; st.u = u0 + b * Math.sin(w) * 130 + b * f * 120; st.y = y0 - (1 - Math.cos(w)) * 95; st.n = -360 * f; setz(); }, 'sine.inOut').call(() => { st.n = 0; setz(); }); };
    const kreuzt = () => gsap.timeline().add(flug(st.u > 960 ? zuf(250, 560) : zuf(1360, 1680), 5.5, zuf(300, 520))); t.repertoire = [[4, kreuzt], [1, () => st.y > 330 ? looping() : kreuzt()], [1, () => gsap.timeline().add(kreuzt()).add(t.winkt(), 1)]]; t.taten = { kreuzt, looping };
    t.hin = () => t.sofortRuhig(); t.regungen = () => blinzeln(t, tl => tl.to(k.zipfel, { rotation: 26, duration: .16, repeat: 5, yoyo: true }));
    t.kommt = () => { Object.assign(st, { u: 2150, y: 260, n: 0 }); t.ort.blick = -1; setz(); return gsap.timeline().add(flug(700, 5, 430)).add(t.winkt(), 1.6); };
    t.geht = () => gsap.timeline().add(flug(t.ort.blick > 0 ? 2200 : -280, 3.6, 240)); t.flieht = () => gsap.timeline().add(flug(t.ort.blick > 0 ? 2260 : -340, 1.3, 130, 'power1.in')); return t;
  });

  art('wichtelkoenig', 'Wichtelkönig', () => {
    const M = '#a9a3a8', D = '#8b858d', S = 70, maus = [
      { name: 'schwanz', nr: 15, an: 'alles', gelenk: [-84, -40], z: -6, male: b => { b.linie([[-84, -40], [-130, -34], [-168, -62], [-196, -50]], STRICH, 11); b.linie([[-84, -40], [-130, -34], [-168, -62], [-196, -50]], '#e0a3a0', 7); } },
      ...[[-56, 16, -5], [52, 17, -5], [-40, 18, 2], [68, 19, 2]].map(([x, nr, z], i) => ({ name: 'pfote' + i, nr, an: 'alles', gelenk: [x, -28], z, male: b => b.flaeche([[x - 10, -32], [x + 10, -32], [x + 20, -4], [x + 14, 0], [x - 10, 0]], i < 2 ? D : M, { weich: true, dick: 3.6, breit: 6 }) })),
      { name: 'maus', nr: 20, an: 'alles', gelenk: [0, -50], z: 0, male: b => { b.flaeche([[-92, -44], [-70, -90], [-10, -104], [60, -94], [112, -62], [142, -38], [104, -18], [30, -14], [-60, -14]], M, { weich: true, dick: 4.4, breit: 10, lagen: 2 }); b.rund(72, -104, 25, 25, M, { dick: 4 }); b.rund(74, -102, 14, 14, '#e8b4ae', { dick: 2.8 }); b.rund(104, -64, 6, 7, '#25213b', { strich: null }); b.linie([[104, -67], [105, -67]], '#fff', 3, { weich: false }); b.rund(143, -40, 8, 7, '#d9746f', { dick: 3 }); b.linie([[124, -34], [158, -22]], D, 3); b.linie([[126, -42], [162, -44]], D, 3); } }];
    const t = wichtel('wichtelkoenig', { muetze: GELB, rock: LILA, hoch: S, ohneBeine: true, gr: .74, schatten: true, mehr: [...maus, { name: 'krone', nr: 21, an: 'muetze', gelenk: [4, -162 - S], z: 3, male: b => { b.flaeche([[-38, -176 - S], [-44, -216 - S], [-18, -196 - S], [4, -226 - S], [24, -198 - S], [50, -218 - S], [46, -178 - S]], '#ffd23c', { dick: 4.2, breit: 7, lagen: 2 }); [[-18, ROT], [4, BLAU], [26, GRUEN]].forEach(([x, f]) => b.rund(x, -186 - S, 5, 5, f, { dick: 2.2 })); } }], ding: (b, x, y) => { b.linie([[x + 8, y + 26], [x - 40, y - 62]], STRICH, 11, { weich: false }); b.linie([[x + 8, y + 26], [x - 40, y - 62]], '#ffd23c', 7, { weich: false }); b.rund(x - 43, y - 68, 13, 13, ROT, { dick: 3 }); }, gang: { beine: { pfote0: 0, pfote1: 1, pfote2: 1, pfote3: 0 }, tempo: 190, schritt: 110, weite: 30, hub: 8, wipp: 6, rumpf: 'rumpf', nick: 0 } }), k = t.teil, Y = 872;
    gsap.set(k.rumpf, { zIndex: -2 }); t.bleibt = false;
    const gnaedig = () => gsap.timeline(SANFT).to(k.armN, { rotation: -70, duration: .4 }).to(k.armN, { rotation: -100, duration: .3, repeat: 3, yoyo: true }).to(k.kopf, { rotation: -8, duration: .4 }, '<').to([k.armN, k.kopf], { rotation: 0, duration: .4 });
    const frisch = f => () => { t.ort.x += t.schub || 0; t.schub = 0; t.el.style.left = '0px'; return f(); };
    const reitet = frisch(() => t.gehe(imBild(t.ort.x - Buehne.kam > 960 ? zuf(300, 700) : zuf(1200, 1600)), Y));
    t.hin = () => { t.sofortRuhig(); t.ort.y = Y; }; t.repertoire = [[3, reitet], [3, gnaedig], [1, t.winkt]]; t.taten = { reitet, gnaedig };
    t.regungen = () => blinzeln(t, tl => tl.to(k.schwanz, { rotation: 14, duration: .4, repeat: 1, yoyo: true, ease: 'sine.inOut' }));
    t.kommt = () => { Object.assign(t.ort, { x: t.rand('links'), y: Y, blick: 1 }); t.stelle(); return gsap.timeline().add(t.gehe(imBild(zuf(700, 1100)), Y)).add(gnaedig()); };
    const ab = c => gsap.timeline().add(t.ruhig(.15)).add(t.gehe(t.rand(t.ort.x - Buehne.kam > 960 ? 'rechts' : 'links'), Y, c)); t.geht = frisch(() => ab({})); t.flieht = frisch(() => ab({ tempo: 700, schritt: 190 })); return t;
  });

  /* Das Schulgespenst kommt nur, wenn es richtig lange still war. */
  art('schulgespenst', 'Schulgespenst', () => {
    const T = (n, f) => doppelt(8300 + n, f), W = '#f4f2fb';
    const leib = T(1, b => b.flaeche([[-70, -20], [-82, -110], [-62, -210], [0, -256], [62, -210], [82, -110], [70, -20], [48, -44], [24, -14], [0, -42], [-24, -14], [-48, -44]], W, { weich: true, dick: 4.6, druck: .22, breit: 12, strich: '#5b4f8f' }));
    const ges = T(2, b => { [[-18, -178], [26, -178]].forEach(([x, y]) => { b.rund(x, y, 12, 17, '#2c2551', { strich: null, breit: 6 }); b.linie([[x + 4, y - 7], [x + 5, y - 7]], '#fff', 6, { weich: false }); }); b.rund(6, -138, 13, 16, '#2c2551', { strich: null, breit: 6 }); b.rund(-40, -152, 11, 8, '#f0a3ae', { strich: null, papier: null, druck: .6 }); b.rund(50, -152, 11, 8, '#f0a3ae', { strich: null, papier: null, druck: .6 }); });
    const arm = (n, v) => T(n, b => b.flaeche([[v * 66, -150], [v * 108, -160], [v * 124, -140], [v * 106, -122], [v * 70, -112]], W, { weich: true, dick: 4.2, druck: .22, strich: '#5b4f8f' }));
    const t = baue('schulgespenst', [{ name: 'rumpf', gelenk: [0, -120], z: 1, bogen: leib }, { name: 'kopf', an: 'rumpf', gelenk: [0, -170], z: 2, bogen: ges }, { name: 'armL', an: 'rumpf', gelenk: [-66, -132], z: -1, bogen: arm(3, -1) }, { name: 'armR', an: 'rumpf', gelenk: [66, -132], z: -1, bogen: arm(4, 1) }], { faktor: 1, z: 1190, hoch: 262, schaerfe: 1.1 }), k = t.teil; t.gr = .9; t.fliegt = () => true;
    const st = { u: 960, y: 560, w: 0 }, setz = () => { t.ort.x = imBild(st.u); t.ort.y = st.y + Math.sin(st.w) * 22; t.stelle(); };
    t.hin = () => { t.sofortRuhig(); gsap.set(k.rumpf, { opacity: .93 }); }; t.regungen = () => gsap.timeline({ repeat: -1 }).to(k.armL, { rotation: 22, duration: 1.1, repeat: 1, yoyo: true, ease: 'sine.inOut' }).to(k.armR, { rotation: -22, duration: 1.1, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0).to(k.rumpf, { scaleX: 1.05, duration: 1.1, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0);
    const schwebt = () => { const a = st.u, b = a > 960 ? zuf(350, 800) : zuf(1100, 1600), y0 = st.y, y1 = zuf(480, 720); return lauf(6, f => { st.u = a + (b - a) * f; st.y = y0 + (y1 - y0) * f; st.w = f * 12.566; const z = Math.sign(b - a); t.ort.blick += Math.max(-.08, Math.min(.08, z - t.ort.blick)); setz(); }, 'sine.inOut'); };
    const buh = () => gsap.timeline(SANFT).to(k.rumpf, { scaleX: 1.22, scaleY: 1.18, duration: .35, ease: 'back.out(2)' }).to([k.armL, k.armR], { rotation: i => i ? -50 : 50, duration: .3 }, '<').to(k.rumpf, { scaleX: 1, scaleY: 1, duration: .5 }, '+=.7').to([k.armL, k.armR], { rotation: 0, duration: .4 }, '<');
    t.repertoire = [[3, schwebt], [2, buh]]; t.taten = { schwebt, buh };
    t.kommt = () => { Object.assign(st, { u: zuf(700, 1200), y: 640, w: 0 }); t.ort.mal = .2; setz(); return gsap.timeline().fromTo(k.rumpf, { opacity: 0 }, { opacity: .93, duration: 2 }).to(t.ort, { mal: 1, duration: 2.4, ease: 'sine.out', onUpdate: setz }, 0).add(buh()); };
    const ab = d => gsap.timeline().to(k.rumpf, { opacity: 0, duration: d }).to(t.ort, { mal: .4, duration: d, ease: 'sine.in', onUpdate: setz }, 0); t.geht = () => ab(2); t.flieht = () => ab(.7); return t;
  });
})();
