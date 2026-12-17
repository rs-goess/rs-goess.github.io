/* Glatte 3D-Figuren. Eine Zeichenfläche liegt immer in der sichtbaren Ansicht und scrollt mit ihr.
   1 Einheit = 1 Pixel. Jede Figur folgt einem leeren Element auf der Seite.
   Neue Figur: Eintrag in FORM. Feld 100 × 100, letzte Zahl 1 = Zweitfarbe, die Zahl davor = wie weit das Teil nach vorn steht. */
import * as THREE from '../../assets/three/three.module.min.js';

const FORM = {
  idee(s) { s.flaeche([[35, 62], [65, 62], [62, 76], [38, 76]], 13); s.kreis(50, 36, 31, 15); s.bogen(50, 36, 17, Math.PI * 1.06, Math.PI * 1.5, 7, 19, 1); s.kasten(37, 79, 26, 7, 3.5, 13, 1); s.kasten(42, 89, 16, 7, 3.5, 13, 1); },
  uhr(s) { s.kreis(50, 50, 44, 13); s.zug([[50, 24], [50, 51], [68, 62]], 9, 19, 1); },
  blatt(s) { s.kasten(17, 5, 66, 90, 10, 12); s.kasten(29, 19, 28, 9, 4, 17, 1); s.kasten(29, 40, 42, 6.5, 3.2, 16, 1); s.kasten(29, 54, 42, 6.5, 3.2, 16, 1); s.kasten(29, 68, 25, 6.5, 3.2, 16, 1); },
  folie(s) { s.zug([[50, 66], [50, 80]], 7, 9); s.zug([[30, 94], [50, 78], [70, 94]], 7, 9); s.kasten(5, 8, 90, 61, 9, 13); s.kasten(22, 43, 13, 15, 3, 18, 1); s.kasten(43.5, 32, 13, 26, 3, 18, 1); s.kasten(65, 20, 13, 38, 3, 18, 1); },
  test(s) { s.kasten(17, 5, 66, 90, 10, 12); s.kasten(29, 18, 26, 8, 4, 16, 1); s.zug([[33, 59], [45, 71], [68, 43]], 10, 18, 1); },
  mikro(s) { s.bogen(50, 45, 29, .1, Math.PI - .1, 8, 10, 1); s.kasten(46, 74, 8, 16, 3, 10, 1); s.kasten(31, 86, 38, 9, 4.5, 12, 1); s.kasten(34, 4, 32, 58, 16, 20); },
  stift(s) { s.flaeche([[14, 60], [40, 86], [5, 95]], 10, 1); s.flaeche([[61, 13], [87, 39], [40, 86], [14, 60]], 14); s.flaeche([[68, 6], [74, 6], [94, 26], [94, 32], [84, 42], [58, 16]], 17, 1); },
  pad(s) { s.kasten(4, 22, 92, 54, 27, 15); s.kasten(17.5, 44.5, 27, 9, 3, 20, 1); s.kasten(26.5, 35.5, 9, 27, 3, 20, 1); s.kreis(65, 56, 6.5, 20, 1); s.kreis(78, 43, 6.5, 20, 1); },
  welle(s) { s.kasten(3, 46.5, 94, 7, 3.5, 8, 1); const p = []; for (let x = 8; x <= 92; x += 2) p.push([x, 50 - 32 * Math.sin((x - 8) / 84 * Math.PI * 2)]); s.zug(p, 12, 13); s.kreis(29, 18, 10, 20, 1); },
  handy(s) { s.kasten(24, 3, 52, 94, 12, 13); s.kasten(32, 14, 36, 60, 5, 15, 1); s.flaeche([[44, 32], [44, 56], [62, 44]], 19); s.kasten(42, 82, 16, 6, 3, 17, 1); },
  bus(s) { s.kreis(27, 76, 12, 17, 1); s.kreis(73, 76, 12, 17, 1); s.kasten(4, 18, 92, 57, 13, 15); s.kasten(14, 29, 17, 18, 4, 19, 1); s.kasten(36, 29, 17, 18, 4, 19, 1); s.kasten(58, 29, 28, 18, 4, 19, 1); },
  brief(s) { s.kasten(5, 18, 90, 64, 11, 13); s.zug([[16, 32], [50, 56], [84, 32]], 8, 18, 1); },
  kalender(s) { s.kasten(27, 4, 9, 20, 4.5, 18, 1); s.kasten(64, 4, 9, 20, 4.5, 18, 1); s.kasten(8, 13, 84, 80, 12, 13); s.kasten(20, 31, 60, 7, 3.5, 17, 1); s.zug([[33, 63], [45, 75], [68, 51]], 10, 18, 1); },
  baustein(s) { s.kasten(19, 22, 23, 22, 5, 12, 1); s.kasten(58, 22, 23, 22, 5, 12, 1); s.kasten(6, 36, 88, 50, 10, 17); },
  blase(s) { s.flaeche([[22, 62], [22, 94], [54, 66]], 13); s.kasten(5, 10, 90, 62, 20, 13); s.kreis(28, 41, 7, 18, 1); s.kreis(50, 41, 7, 18, 1); s.kreis(72, 41, 7, 18, 1); },
  sitzplan(s) { s.kasten(5, 6, 90, 88, 11, 12); s.kasten(27, 15, 46, 8, 4, 17, 1); for (const y of [35, 54, 73]) for (const x of [16, 41, 66]) s.kasten(x, y, 18, 11, 3.5, 18, 1); },
  mappe(s) { s.kasten(8, 12, 42, 30, 8, 9, 1); s.kasten(22, 19, 62, 40, 5, 11); s.kasten(5, 33, 90, 55, 11, 17); s.kasten(34, 56, 32, 9, 4.5, 21, 1); },
  fenster(s) { s.kasten(4, 12, 92, 76, 11, 13); s.kreis(16, 24, 3.6, 17, 1); s.kreis(27, 24, 3.6, 17, 1); s.kasten(38, 20.5, 46, 7, 3.5, 17, 1); s.kasten(15, 38, 32, 37, 4.5, 17, 1); s.kasten(54, 38, 31, 8, 4, 17, 1); s.kasten(54, 52.5, 31, 8, 4, 17, 1); s.kasten(54, 67, 20, 8, 4, 17, 1); },
  blitz(s) { s.flaeche([[60, 4], [17, 55], [45, 55], [37, 96], [83, 41], [54, 41]], 17); },
  haken(s) { s.kreis(50, 50, 45, 13); s.zug([[29, 52], [44, 67], [72, 35]], 12, 19, 1); },
};

/* ---------- SVG, nur wenn kein WebGL da ist ---------- */
const z = (x) => +x.toFixed(1);
export function icon(name) {
  let s = ''; const k = (t) => (t ? 'b' : 'a');
  (FORM[name] || FORM.blase)({
    kasten: (x, y, b, h, r, _, t) => { s += `<rect class="${k(t)}" x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}"/>`; },
    kreis: (x, y, r, _, t) => { s += `<circle class="${k(t)}" cx="${x}" cy="${y}" r="${r}"/>`; },
    zug: (p, b, _, t) => { s += `<path class="${k(t)} zug" stroke-width="${b}" d="M${p.map((q) => q.map(z).join(' ')).join('L')}"/>`; },
    flaeche: (p, _, t) => { s += `<path class="${k(t)} eck" d="M${p.map((q) => q.join(' ')).join('L')}Z"/>`; },
    bogen: (x, y, r, v, b, w, _, t) => { s += `<path class="${k(t)} zug" stroke-width="${w}" d="M${z(x + r * Math.cos(v))} ${z(y + r * Math.sin(v))}A${r} ${r} 0 0 1 ${z(x + r * Math.cos(b))} ${z(y + r * Math.sin(b))}"/>`; },
  });
  return `<svg class="icon" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
}

/* ---------- 3D ---------- */
/* Umriss eines dicken Linienzugs mit runden Enden und runden Außenecken */
function umriss(p, b) {
  const R = b / 2, seite = (q) => {
    const aus = [];
    for (let i = 0; i < q.length; i++) {
      const w = (a, c) => Math.atan2(c[1] - a[1], c[0] - a[0]);
      if (i === q.length - 1) { const a = w(q[i - 1], q[i]) - Math.PI / 2; for (let k = 0; k < 10; k++) { const x = a + Math.PI * k / 10; aus.push([q[i][0] + R * Math.cos(x), q[i][1] + R * Math.sin(x)]); } break; }
      if (!i) { const a = w(q[0], q[1]) - Math.PI / 2; aus.push([q[0][0] + R * Math.cos(a), q[0][1] + R * Math.sin(a)]); continue; }
      const a1 = w(q[i - 1], q[i]), a2 = w(q[i], q[i + 1]); let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      if (d > .15) for (let k = 0; k <= 8; k++) { const x = a1 - Math.PI / 2 + d * k / 8; aus.push([q[i][0] + R * Math.cos(x), q[i][1] + R * Math.sin(x)]); }
      else { const x = a1 + d / 2 - Math.PI / 2, l = R / Math.cos(d / 2); aus.push([q[i][0] + l * Math.cos(x), q[i][1] + l * Math.sin(x)]); }
    }
    return aus;
  };
  return [...seite(p), ...seite([...p].reverse())];
}

function modell(name, haupt, zweit) {
  const g = new THREE.Group(), K = 1.35; /* K = Rundung der Kanten */
  const dazu = (form, hoehe, t, hinten = 0) => {
    const geo = new THREE.ExtrudeGeometry(form, { depth: Math.max(1, hoehe - hinten - 2 * K * 1.6), bevelEnabled: true, bevelThickness: K * 1.6, bevelSize: K * 1.6, bevelOffset: -K * 1.6, bevelSegments: 7, curveSegments: 28 });
    const m = new THREE.Mesh(geo, t ? zweit : haupt); m.position.z = hinten + K * 1.6 - 8; m.castShadow = m.receiveShadow = true; g.add(m);
  };
  const aus = (punkte) => new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x - 50, 50 - y)));
  const rund = (x, y, b, h, r) => {
    const f = new THREE.Shape(), l = x - 50, o = 50 - y, re = l + b, u = o - h; r = Math.min(r, b / 2 - .01, h / 2 - .01);
    f.moveTo(l + r, u); f.lineTo(re - r, u); f.absarc(re - r, u + r, r, -Math.PI / 2, 0); f.lineTo(re, o - r); f.absarc(re - r, o - r, r, 0, Math.PI / 2);
    f.lineTo(l + r, o); f.absarc(l + r, o - r, r, Math.PI / 2, Math.PI); f.lineTo(l, u + r); f.absarc(l + r, u + r, r, Math.PI, Math.PI * 1.5); return f;
  };
  /* Aufgesetzte Teile beginnen erst im Körper, damit von hinten nichts durchscheint */
  const tief = (h, t) => (t && h > 14 ? 6 : 0);
  (FORM[name] || FORM.blase)({
    kasten: (x, y, b, h, r, H, t) => dazu(rund(x, y, b, h, r), H, t, tief(H, t)),
    kreis: (x, y, r, H, t) => { const f = new THREE.Shape(); f.absarc(x - 50, 50 - y, r, 0, Math.PI * 2); dazu(f, H, t, tief(H, t)); },
    zug: (p, b, H, t) => dazu(aus(umriss(p, b)), H, t, tief(H, t)),
    flaeche: (p, H, t) => dazu(aus(p), H, t),
    bogen: (x, y, r, v, b, w, H, t) => { const p = []; for (let i = 0; i <= 28; i++) { const a = v + (b - v) * i / 28; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } dazu(aus(umriss(p, w)), H, t, tief(H, t)); },
  });
  return g;
}

export class Objekte {
  constructor({ ruhig = false } = {}) {
    this.ruhig = ruhig; this.liste = []; this.zeiger = { x: 0, y: 0 };
    const c = this.flaeche = document.createElement('canvas'); c.className = 'objekte'; c.setAttribute('aria-hidden', 'true');
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true });
    r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.toneMapping = THREE.NoToneMapping;
    this.szene = new THREE.Scene(); this.kamera = new THREE.PerspectiveCamera(24, 1, 10, 12000);

    /* Lichtstudio: große weiche Flächen, die sich im Material spiegeln */
    const studio = new THREE.Scene(); studio.background = new THREE.Color(.62, .64, .66);
    const lampe = (w, h, x, y, zz, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, zz); m.lookAt(0, 0, 0); studio.add(m); };
    lampe(7, 5, -4, 6, 5, 3.4); lampe(3, 8, 8, 1, 3, 1.7); lampe(9, 3, 0, -7, 3, .5);
    const p = new THREE.PMREMGenerator(r); this.szene.environment = p.fromScene(studio, .04).texture; p.dispose();

    const l = this.licht = new THREE.DirectionalLight(0xffffff, 1.15); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 11; l.shadow.blurSamples = 20; l.shadow.bias = -.0012; l.shadow.normalBias = 1.2;
    this.szene.add(l, l.target);
    this.boden = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: .3, color: 0x0c1f1a })); this.boden.receiveShadow = true; this.szene.add(this.boden);

    this.bild = this.bild.bind(this); this.lager = new Map();
    addEventListener('resize', () => { this.groesse(); this.wecke(); });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !ruhig) addEventListener('pointermove', (e) => { this.zeiger.x = e.clientX; this.zeiger.y = e.clientY; this.da = true; this.wecke(); }, { passive: true });
  }

  stoff(farbe, glanz = .5) {
    const k = farbe + glanz; if (!this.lager.has(k)) this.lager.set(k, new THREE.MeshPhysicalMaterial({ color: farbe, roughness: .42, clearcoat: glanz, clearcoatRoughness: .25, envMapIntensity: .62 })); return this.lager.get(k);
  }

  /** wirt = Element, in dem die Zeichenfläche liegt; liste = [{ el, motiv, haupt, zweit }] */
  zeige(wirt, liste) {
    for (const o of this.liste) this.weg(o.gruppe);
    this.liste = []; this.wirt = wirt;
    if (!wirt) { this.flaeche.remove(); return; }
    wirt.prepend(this.flaeche);
    this.liste = liste.map((o, i) => ({ dreh: { x: 0, y: 0, vx: 0, vy: 0 }, gross: 0, vg: 0, ziel: 1, start: performance.now() + 120 + i * 70, hub: 0, vh: 0, heb: 0, drall: this.ruhig ? 0 : -1.5, vd: 0, schraeg: 1, ...o, gruppe: this.baue(o) }));
    if (this.ruhig) for (const o of this.liste) o.gross = 1;
    this.groesse(); this.wecke();
  }

  baue(o) { const g = modell(o.motiv, this.stoff(o.haupt), this.stoff(o.zweit)); this.szene.add(g); return g; }
  weg(g) { this.szene.remove(g); g.traverse((m) => m.geometry && m.geometry.dispose()); }

  /** Objekt dreht sich weg, das nächste dreht sich herein. */
  wechsle(el, motiv, haupt, zweit) {
    const o = this.liste.find((x) => x.el === el); if (!o || (o.motiv === motiv && !o.neu)) return;
    if (this.ruhig) { this.weg(o.gruppe); Object.assign(o, { motiv, haupt, zweit }); o.gruppe = this.baue(o); } else o.neu = { motiv, haupt, zweit };
    this.wecke();
  }
  hebe(el, an) { const o = this.liste.find((x) => x.el === el); if (o) { o.heb = an ? 1 : 0; this.wecke(); } }
  stups(el) { const o = this.liste.find((x) => x.el === el); if (o && !this.ruhig) { o.vd += 9; o.vh += 300; this.wecke(); } }

  groesse() {
    if (!this.wirt) return; const q = this.wirt.getBoundingClientRect(), B = this.B = Math.round(q.width), H = this.H = Math.round(Math.min(q.height, this.wirt.dataset.hoch ? +this.wirt.dataset.hoch : 1e5));
    if (!B || !H) return;
    const r = this.renderer; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(B, H);
    this.kamera.aspect = B / H; this.kamera.position.z = H / 2 / Math.tan(12 * Math.PI / 180); this.kamera.updateProjectionMatrix();
    this.boden.scale.set(B * 2, H * 2, 1);
    const l = this.licht, g = Math.max(B, H) * .62; l.position.set(-g * .45, g * .75, g * 1.5); const k = l.shadow.camera; k.left = k.bottom = -g * 1.1; k.right = k.top = g * 1.1; k.near = 1; k.far = g * 4; k.updateProjectionMatrix();
  }

  wecke() { this.still = 0; if (!this.laeuft && this.wirt) { this.laeuft = true; this.letzte = 0; this.renderer.setAnimationLoop(this.bild); } }

  bild(t) {
    const dt = Math.min(.034, this.letzte ? (t - this.letzte) / 1000 : .016); this.letzte = t; let unruhe = 0;
    const W = this.wirt.getBoundingClientRect(), feder = (o, x, v, ziel, f, d) => { o[v] += ((ziel - o[x]) * f - o[v] * d) * dt; o[x] += o[v] * dt; unruhe = Math.max(unruhe, Math.abs(ziel - o[x]) * 3, Math.abs(o[v]) * .2); };
    const jetzt = performance.now(); let tiefst = 0;
    for (const o of this.liste) {
      const q = o.el.getBoundingClientRect(), s = q.width / 100 * (q.width > 300 ? .78 : .9), mx = q.left + q.width / 2, my = q.top + q.height / 2;
      /* Jede Figur dreht sich erst herein, wenn man sie sieht */
      if (!o.gesehen) { if (q.top > innerHeight * .94 || q.bottom < 0) { o.gruppe.visible = false; continue; } o.gesehen = true; o.start = Math.max(o.start, jetzt); }
      if (jetzt < o.start) { unruhe = 1; o.gruppe.visible = false; continue; } o.gruppe.visible = true;
      if (o.neu) { o.drall += dt * 13; if (o.drall > 1.5) { this.weg(o.gruppe); Object.assign(o, o.neu, { neu: null, drall: -1.5, vd: 5 }); o.gruppe = this.baue(o); } unruhe = 1; } else feder(o, 'drall', 'vd', 0, 70, 13);
      feder(o, 'gross', 'vg', 1, 130, 18);
      feder(o, 'hub', 'vh', o.heb * 26 * Math.max(.6, s), 190, 16);
      const nx = this.da ? Math.max(-1, Math.min(1, (this.zeiger.x - mx) / 620)) : 0, ny = this.da ? Math.max(-1, Math.min(1, (this.zeiger.y - my) / 620)) : 0;
      feder(o.dreh, 'y', 'vy', -.44 * o.schraeg + nx * .42, 60, 13); feder(o.dreh, 'x', 'vx', .22 * o.schraeg + ny * .3, 60, 13);
      const g = o.gruppe, k = s * Math.max(.001, o.gross); g.scale.set(k, k, k * 1.55); g.rotation.set(o.dreh.x, o.dreh.y + o.drall, 0);
      g.position.set(mx - W.left - this.B / 2, this.H / 2 - (my - W.top), o.hub + 8 * s); tiefst = Math.max(tiefst, s);
    }
    this.boden.position.z = -tiefst * 52;
    this.renderer.render(this.szene, this.kamera);
    this.still = unruhe > .01 ? 0 : this.still + 1; if (this.still > 12) { this.laeuft = false; this.renderer.setAnimationLoop(null); }
  }
}
