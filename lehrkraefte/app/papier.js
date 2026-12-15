/* Hintergrund aus Papierbahnen mit weichen Schatten, gezeichnet mit three.js.
   Beim Scrollen wandern die Bahnen langsamer als der Inhalt, jede in eigenem Tempo.
   flut = neue Grundfarbe läuft vom Klickpunkt aus, welle = Stoß beim Antippen. Ruht, sobald sich nichts bewegt. */
import * as THREE from '../../assets/three/three.module.min.js';

export const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const anteil = (f) => f.map((k) => k / 255);

/* Grundfarbe, die vom Klickpunkt aus über die Fläche läuft */
const GRUND = /* glsl */`
  uniform vec3 uG0, uG1; uniform vec2 uP, uB; uniform float uR, uDpr;
  vec2 pix() { return vec2(gl_FragCoord.x / uDpr, uB.y - gl_FragCoord.y / uDpr); }
  float flut() { return smoothstep(uR, uR - 1.5, distance(pix(), uP)); }
  vec3 grund() { return mix(uG0, uG1, flut()); }`;
const STOSS = /* glsl */`
  uniform vec4 uW[3]; /* x, y, Zeit, Kraft */
  float stoss(vec2 p) { float s = 0.; for (int i = 0; i < 3; i++) { float d = distance(p, uW[i].xy) - uW[i].z * 900.; s += exp(-d * d / 5200.) * uW[i].w * max(0., 1. - uW[i].z / 1.2); } return s; }`;
const BLATT = /* glsl */`precision highp float; ${GRUND} ${STOSS} uniform vec4 uX; uniform float uY; uniform vec3 uTief, uAkzent; uniform vec2 uN;
      float korn(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
      float kante(vec2 p, float x, float a, float w, float ph, float v) { float y = p.y + uY * v; float k = min(uB.x, uB.y * 1.5);
        return (p.x - x * uB.x - k * a * (sin(y * w / uB.y + ph) + .38 * sin(y * w * 2.1 / uB.y + ph * 2.3)) + uN.x * v * 26. + stoss(p) * 14.) / sqrt(1. + pow(k * a * w / uB.y * cos(y * w / uB.y + ph), 2.)); }
      vec3 blatt(vec3 c, vec3 f, vec2 p, float x, float a, float w, float ph, float v, float h) {
        float s = kante(p + vec2(h * .55, -h * .5), x, a, w, ph, v); c = mix(c, pow(c, vec3(1.5)) * .72, .42 * smoothstep(-h * 1.3, h * .5, s));
        float d = kante(p, x, a, w, ph, v); f *= 1. + .05 * exp(-max(d, 0.) * .5); return mix(c, f, smoothstep(-.6, .6, d)); }
      void main() {
        vec2 p = pix(); vec3 g = grund(), c = g;
        c = blatt(c, mix(g, vec3(1.), .34), p, uX.x, .075, 2.7, .6, .16, 34.);
        c = blatt(c, mix(g, uAkzent, .36), p, uX.y, .09, 3.1, 2.4, .3, 40.);
        c = blatt(c, uAkzent, p, uX.z, .07, 2.5, 4.1, .46, 46.);
        c = blatt(c, mix(uAkzent, uTief, .34), p, uX.w, .06, 3.4, 5.2, .64, 46.);
        gl_FragColor = vec4(c + (korn(gl_FragCoord.xy) - .5) * .012, 1.);
      }`;

export class Papier {
  constructor(flaeche, { ruhig = false } = {}) {
    this.ruhig = ruhig; this.grund = [223, 232, 229]; this.zeiger = { nx: 0, ny: 0, px: 0, py: 0 }; this.wellen = [];
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: flaeche, antialias: true, powerPreference: 'high-performance' }); r.autoClear = true;
    this.szene = new THREE.Scene(); this.kamera = new THREE.OrthographicCamera();
    this.u = { uG0: { value: new THREE.Vector3() }, uG1: { value: new THREE.Vector3() }, uP: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uR: { value: 1e5 }, uDpr: { value: 1 }, uY: { value: 0 }, uN: { value: new THREE.Vector2() },
      uW: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0)) }, uTief: { value: new THREE.Vector3(.09, .13, .12) }, uAkzent: { value: new THREE.Vector3(.07, .63, .4) } };
    /* x = Lage der vier Kanten (Anteil der Breite), seite.js verschiebt sie je Ansicht */
    this.lage = { a: .46, b: .6, c: .76, d: .92 }; this.u.uX = { value: new THREE.Vector4() };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BLATT, depthTest: false, depthWrite: false }));
    m.frustumCulled = false; this.szene.add(m);
    this.bild = this.bild.bind(this); this.stufe = 0; this.messung = [];
    let w = innerWidth, h = innerHeight;
    addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 130) return; w = innerWidth; h = innerHeight; this.groesse(); this.wecke(); });
    addEventListener('scroll', () => this.wecke(), { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.halt(); else this.wecke(); });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !ruhig) {
      addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; Object.assign(this.zeiger, { nx: e.clientX / innerWidth * 2 - 1, ny: e.clientY / innerHeight * 2 - 1 }); this.wecke(); }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { Object.assign(this.zeiger, { nx: 0, ny: 0 }); this.wecke(); });
    }
  }
  groesse() {
    const B = this.B = innerWidth, H = this.H = Math.max(innerHeight, document.documentElement.clientHeight), d = Math.min(devicePixelRatio || 1, this.stufe ? 1 : 1.75);
    this.renderer.setPixelRatio(d); this.renderer.setSize(B, H, false); this.u.uDpr.value = this.renderer.domElement.width / B; this.u.uB.value.set(B, H);
    const g = anteil(this.grundZiel || this.grund); this.u.uG0.value.set(...g); this.u.uG1.value.set(...g); this.u.uR.value = 1e5;
  }
  flut(farbe, x, y) {
    if (this.grundZiel && farbe.every((k, i) => k === this.grundZiel[i])) return;
    this.grundZiel = farbe; this.u.uG0.value.copy(this.u.uG1.value); this.u.uG1.value.set(...anteil(farbe)); this.u.uP.value.set(x, y); this.u.uR.value = this.ruhig ? 1e5 : 0; this.wecke();
  }
  welle(x, y, kraft = 1) { if (this.ruhig) return; this.wellen.unshift({ x, y, t: 0, kraft }); this.wellen.length = Math.min(3, this.wellen.length); this.wecke(); }
  farben(tief, akzent) { this.zielTief = anteil(tief); this.zielAkzent = anteil(akzent); if (!this.warFarbe || this.ruhig) { this.warFarbe = true; this.u.uTief.value.set(...this.zielTief); this.u.uAkzent.value.set(...this.zielAkzent); } this.wecke(); }
  wecke() { this.still = 0; if (!this.laeuft && !document.hidden) { this.laeuft = true; this.letzte = 0; this.renderer.setAnimationLoop(this.bild); } }
  halt() { this.laeuft = false; this.renderer.setAnimationLoop(null); }
  bild(jetzt) {
    const roh = this.letzte ? Math.max(0, jetzt - this.letzte) / 1000 : 1 / 60, dt = Math.min(.1, roh), u = this.u, z = this.zeiger; this.letzte = jetzt; let ruhe = true;
    if (u.uR.value < 1e4) { u.uR.value += dt * Math.max(1600, Math.hypot(this.B, this.H) * 1.5); if (u.uR.value > Math.hypot(this.B, this.H) + 60) u.uR.value = 1e5; ruhe = false; }
    for (let i = 0; i < 3; i++) { const w = this.wellen[i], v = u.uW.value[i]; if (w) { w.t += dt; v.set(w.x, w.y, w.t, w.kraft); } else v.set(0, 0, 9, 0); }
    if (this.wellen.length) { this.wellen = this.wellen.filter((w) => w.t < 1.2); ruhe = false; }
    const q = Math.min(1, dt * 5); z.px += (z.nx - z.px) * q; z.py += (z.ny - z.py) * q; u.uN.value.set(z.px, z.py);
    if (Math.abs(z.nx - z.px) + Math.abs(z.ny - z.py) > .003) ruhe = false;
    for (const [n, ziel] of [['uTief', this.zielTief], ['uAkzent', this.zielAkzent]]) if (ziel) { const v = u[n].value; if (Math.abs(v.x - ziel[0]) + Math.abs(v.y - ziel[1]) + Math.abs(v.z - ziel[2]) > .004) { v.x += (ziel[0] - v.x) * q; v.y += (ziel[1] - v.y) * q; v.z += (ziel[2] - v.z) * q; ruhe = false; } else v.set(...ziel); }
    u.uY.value = this.ruhig ? 0 : scrollY;
    const l = this.lage; u.uX.value.set(l.a, l.b, l.c, l.d);
    this.renderer.render(this.szene, this.kamera);
    if (this.stufe < 1 && roh < .4) { this.messung.push(roh); if (this.messung.length > 49) { const m = this.messung.sort((a, b) => a - b)[25]; this.messung = []; if (m > .027) { this.stufe++; this.groesse(); } } }
    this.still = ruhe ? this.still + 1 : 0; if (this.still > 20) this.halt();
  }
}
