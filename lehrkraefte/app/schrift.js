/* Überschrift aus dicken 3D-Buchstaben. Der echte Text bleibt stehen (Vorlesen, Suchen, Markieren) und wird nur unsichtbar.
   Die Buchstaben wiegen sich leicht, weichen dem Zeiger aus und hüpfen beim Antippen.
   Fehlt ein Zeichen in buchstaben.js oder gibt es kein WebGL, bleibt die normale Überschrift. */
import * as THREE from '../../assets/three/three.module.min.js';
import { GLYPHEN, MASS } from './buchstaben.js';

const RAND = { oben: 46, seite: 60, unten: 62 }, WEIT = 1500; /* WEIT = Abstand der Kamera, groß = wenig Verzerrung */

function umrisse(d) {
  const p = new THREE.ShapePath();
  for (const [, op, z] of d.matchAll(/([MLQ])([-\d ]+)/g)) {
    const q = z.trim().split(' ').map((x) => x / MASS.em);
    if (op === 'M') p.moveTo(...q); else if (op === 'L') p.lineTo(...q); else p.quadraticCurveTo(...q);
  }
  return p.toShapes();
}

export class Schrift {
  constructor(h1, { farben, vorn = '#0A110F', ruhig = false } = {}) {
    this.h1 = h1; this.ruhig = ruhig; this.zeiger = null; this.klar = false; this.sicht = true;
    const text = h1.textContent; if ([...text].some((z) => z !== ' ' && !GLYPHEN[z])) throw new Error('Zeichen fehlt');
    this.wort = document.createElement('span'); this.wort.className = 'wortlaut'; this.wort.textContent = text;
    const c = this.flaeche = document.createElement('canvas'); c.className = 'schrift'; c.setAttribute('aria-hidden', 'true');
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true });
    h1.replaceChildren(this.wort, c);
    r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.toneMapping = THREE.NoToneMapping;
    this.szene = new THREE.Scene(); this.kamera = new THREE.PerspectiveCamera(10, 1, 10, 6000); this.kamera.position.z = WEIT;

    const studio = new THREE.Scene(); studio.background = new THREE.Color(.6, .62, .64);
    const lampe = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
    lampe(7, 5, -4, 6, 5, 3.2); lampe(3, 8, 8, 1, 3, 1.6); lampe(9, 3, 0, -7, 3, .6);
    const p = new THREE.PMREMGenerator(r); this.szene.environment = p.fromScene(studio, .04).texture; p.dispose();
    const l = this.licht = new THREE.DirectionalLight(0xffffff, 1.25); l.castShadow = true; l.shadow.mapSize.set(2048, 512); l.shadow.radius = 12; l.shadow.blurSamples = 20; l.shadow.bias = -.001; l.shadow.normalBias = .6;
    this.szene.add(l, l.target);
    this.boden = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: .2, color: 0x0c1f1a })); this.boden.receiveShadow = true; this.szene.add(this.boden);

    const stoff = (f, glanz, spiegel) => new THREE.MeshPhysicalMaterial({ color: f, roughness: .55, clearcoat: glanz, clearcoatRoughness: .35, envMapIntensity: spiegel });
    const front = stoff(vorn, .06, .2), seiten = farben.map((f) => stoff(f, .3, .75)), formen = new Map(), worte = text.split(' ').length; let wort = 0;
    this.liste = [...text].flatMap((z, i) => {
      if (z === ' ') { wort++; return []; }
      if (!formen.has(z)) {
        const g = new THREE.ExtrudeGeometry(umrisse(GLYPHEN[z]), { depth: .17, bevelEnabled: true, bevelThickness: .012, bevelSize: .008, bevelOffset: -.008, bevelSegments: 3, curveSegments: 10 });
        g.computeBoundingBox(); const b = g.boundingBox; g.userData.mx = (b.min.x + b.max.x) / 2; g.translate(-g.userData.mx, -.3, -.12); formen.set(z, g);
      }
      const m = new THREE.Mesh(formen.get(z), [front, seiten[Math.min(farben.length - 1, Math.floor(wort * farben.length / worte))]]);
      m.castShadow = true; m.visible = false; this.szene.add(m);
      return [{ m, i, g: formen.get(z), x: 0, vx: 0, y: 0, vy: 0, hub: 0, vh: 0, kipp: 0, vk: 0 }];
    });

    this.bild = this.bild.bind(this);
    new ResizeObserver(() => { this.messe(); this.wecke(); }).observe(h1); document.fonts?.ready.then(() => { this.messe(); this.wecke(); });
    new IntersectionObserver(([e]) => { this.sicht = e.isIntersecting; if (this.sicht) this.wecke(); }).observe(h1);
    if (ruhig) return;
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => { this.zeiger = [e.clientX, e.clientY]; }, { passive: true });
    h1.addEventListener('pointerdown', (e) => this.huepf(e.clientX));
  }

  /* Wo jeder Buchstabe im echten Text steht. So stimmen Umbruch und Abstände immer. */
  messe() {
    const q = this.h1.getBoundingClientRect(), t = this.wort.firstChild; if (!q.width || !t) return;
    const fs = this.fs = parseFloat(getComputedStyle(this.h1).fontSize), w = document.createRange(); w.selectNodeContents(this.wort); const k = w.getBoundingClientRect();
    const B = Math.ceil(Math.min(k.width + 2 * RAND.seite, innerWidth - q.left)), H = Math.ceil(k.height + RAND.oben + RAND.unten), links = Math.max(k.left - RAND.seite, q.left) - q.left, oben = k.top - q.top - RAND.oben;
    this.flaeche.style.left = `${links}px`; this.flaeche.style.top = `${oben}px`; this.links = links; this.oben = oben;
    if (B !== this.B || H !== this.H) {
      this.B = B; this.H = H; this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.renderer.setSize(B, H);
      this.kamera.aspect = B / H; this.kamera.fov = 2 * Math.atan(H / 2 / WEIT) * 180 / Math.PI; this.kamera.updateProjectionMatrix(); this.boden.scale.set(B * 1.4, H * 1.8, 1); this.boden.position.z = -fs * .5;
      const l = this.licht, s = l.shadow.camera; l.position.set(-260, 420, 760); s.left = -B * .62; s.right = B * .62; s.top = H * .8; s.bottom = -H * .8; s.near = 1; s.far = 2400; s.updateProjectionMatrix();
    }
    for (const o of this.liste) {
      w.setStart(t, o.i); w.setEnd(t, o.i + 1); const r = w.getBoundingClientRect(), grund = r.top + r.height / 2 + (MASS.auf - MASS.ab) / MASS.em * fs / 2;
      o.px = r.left - q.left + o.g.userData.mx * fs; o.py = grund - q.top - .3 * fs; o.m.position.set(o.px - links - B / 2, H / 2 - (o.py - oben), 0); o.m.scale.setScalar(fs);
    }
    this.klar = true;
  }

  /** Buchstaben klappen nacheinander auf */
  auftritt() { if (this.ruhig) { this.wecke(); return; } this.h1.classList.add('plastisch'); const t = performance.now(); this.liste.forEach((o, n) => { o.ab = t + 40 + n * 24; o.kipp = -1.7; o.vk = 0; o.m.visible = false; }); this.wecke(); }
  huepf(x) { const q = this.h1.getBoundingClientRect(), t = performance.now(); for (const o of this.liste) o.sprung = t + Math.abs(q.left + o.px - x) * .55; this.wecke(); }

  wecke() { if (this.laeuft || !this.klar || this.sicht === false || !this.h1.offsetParent) return; this.laeuft = true; this.letzte = 0; this.renderer.setAnimationLoop(this.bild); }
  halt() { this.laeuft = false; this.renderer.setAnimationLoop(null); }

  bild(t) {
    if (!this.sicht || !this.h1.offsetParent) { this.halt(); return; }
    if (this.letzte && t - this.letzte < 14) return; /* höchstens etwa 60 Bilder je Sekunde */
    const dt = Math.min(.034, this.letzte ? (t - this.letzte) / 1000 : .016), s = t / 1000, jetzt = performance.now(), fs = this.fs; this.letzte = t;
    const q = this.zeiger && this.h1.getBoundingClientRect(), feder = (o, x, v, ziel, f, d) => { o[v] += ((ziel - o[x]) * f - o[v] * d) * dt; o[x] += o[v] * dt; };
    for (const [n, o] of this.liste.entries()) {
      let zx = .2, zy = -.3, hub = 0;
      if (!this.ruhig) {
        if (o.ab && jetzt < o.ab) continue;
        zy += .2 * Math.sin(s * 1.15 - n * .34); zx += .09 * Math.sin(s * .9 - n * .5 + 1); hub = .045 * fs * Math.sin(s * 1.15 - n * .34 + .8);
        if (q) { const dx = this.zeiger[0] - q.left - o.px, dy = this.zeiger[1] - q.top - o.py, nah = Math.exp(-(dx * dx + dy * dy) / (fs * fs * 5)); zy += Math.max(-1, Math.min(1, dx / fs / 1.6)) * .75 * nah; zx += Math.max(-1, Math.min(1, dy / fs)) * .5 * nah; hub += .34 * fs * nah; }
        if (o.sprung && jetzt > o.sprung) { o.sprung = 0; o.vh += fs * 7; o.vk -= 5; }
        feder(o, 'x', 'vx', zx, 70, 12); feder(o, 'y', 'vy', zy, 70, 12); feder(o, 'hub', 'vh', hub, 120, 13); feder(o, 'kipp', 'vk', 0, 95, 13);
      } else { o.x = zx; o.y = zy; }
      o.m.visible = true; o.m.rotation.set(o.x + o.kipp, o.y, 0); o.m.position.z = o.hub;
    }
    this.renderer.render(this.szene, this.kamera);
    if (!this.h1.classList.contains('plastisch')) this.h1.classList.add('plastisch');
    if (this.ruhig) this.halt();
  }
}
