// Stile zum Umschalten: Die Szene wird erst in ein Zwischenbild gerechnet und dann eingefärbt, umrandet oder gerastert.
import * as THREE from './three.module.js?v=c86dfd12';

export const STILE = [
  { id: 'modell', name: 'Modellbau', text: 'Schaumflocken, Blech und Pappe', farbe: '#8d9f5c' },
  { id: 'bleistift', name: 'Gezeichnet', text: 'Buntstift auf Karopapier wie auf dem Bogen', farbe: '#f4f1e6' },
  { id: 'modern', name: 'Modern', text: 'Tiefe Sonne, lange Schatten, kräftige Farben', farbe: '#f0a04b' },
  { id: 'neon', name: 'Neon', text: 'Leuchtende Linien in der Nacht', farbe: '#ff3fa4' },
  { id: 'pixel', name: 'Pixel', text: 'Grobe Bildpunkte wie um 1990', farbe: '#4a8f4a' }
];

const KOPF = `
  uniform sampler2D bild, tiefe, schein; uniform vec2 px; uniform float nah, fern, zeit, horizont, punkt; varying vec2 vUv;
  float weite(vec2 u) { return nah * fern / (fern - texture2D(tiefe, u).r * (fern - nah)); }
  vec3 farbe(vec2 u) { return pow(clamp(texture2D(bild, u).rgb, 0., 1.), vec3(.4545)); }
  float zufall(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float rauschen(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
    return mix(mix(zufall(i), zufall(i + vec2(1, 0)), f.x), mix(zufall(i + vec2(0, 1)), zufall(i + 1.), f.x), f.y); }
  // Kanten: Knick in der Tiefe oder Farbsprung. 1/Tiefe ist auf ebenen Flächen linear, dort bleibt es ruhig.
  float kante(vec2 u, float r) {
    vec2 x = vec2(px.x * r, 0), y = vec2(0, px.y * r);
    float m = weite(u), t = abs(1. / weite(u - x) + 1. / weite(u + x) - 2. / m) + abs(1. / weite(u - y) + 1. / weite(u + y) - 2. / m);
    float f = length(farbe(u - x) - farbe(u + x)) + length(farbe(u - y) - farbe(u + y));
    return max(smoothstep(.03, .12, t * m), smoothstep(.16, .5, f) * .8);
  }`;
const NEONFARBE = `
  vec3 neon(vec3 c) {
    float h = max(c.r, max(c.g, c.b)), t = min(c.r, min(c.g, c.b)), satt = (h - t) / max(h, .05);
    vec3 n = clamp(mix(vec3(dot(c / max(h, .05), vec3(.33))), c / max(h, .05), 2.6), 0., 1.);
    return mix(vec3(.25, .85, 1.), n, smoothstep(.12, .35, satt));
  }`;
const FERTIG = {
  bleistift: `
    void main() {
      float s = floor(zeit * 5.);
      vec2 p = gl_FragCoord.xy / punkt, w = (vec2(rauschen(p * .035 + s * 7.), rauschen(p * .035 + 40. + s * 3.)) - .5) * px * 5. * punkt;
      vec3 papier = vec3(.957, .945, .902);
      vec2 k = mod(p, 24.);
      vec3 blatt = mix(papier, vec3(.56, .66, .81), (1. - step(1., k.x) * step(1., k.y)) * .5);
      vec3 c = farbe(vUv + w); float hell = dot(c, vec3(.3, .59, .11));
      c = clamp(mix(vec3(hell), c, 1.45), 0., 1.);
      float strich = rauschen(vec2((p.x + p.y) * .035, (p.x - p.y) * .42)), quer = rauschen(vec2((p.x * .8 - p.y) * .03 + 9., (p.x + p.y * .8) * .45));
      float deck = smoothstep(.2, .8, strich + (1. - hell) * .75 - .02) * .9;
      vec3 b = mix(blatt, c * (.86 + .22 * strich), deck);
      b *= 1. - smoothstep(.45, .8, quer) * smoothstep(.5, .12, hell) * .45;
      float e = max(kante(vUv + w, punkt), kante(vUv - w * .9 + px * 1.2, punkt) * .6);
      gl_FragColor = vec4(mix(b, vec3(.17, .17, .2), e * (.62 + .38 * rauschen(p * .5))), 1.);
    }`,
  modern: `
    void main() {
      vec3 c = texture2D(bild, vUv).rgb, l = vec3(0);
      l = texture2D(schein, vUv).rgb;
      c = c * 1.32 + l * .6;
      c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
      c = pow(c, vec3(.4545)); float h = dot(c, vec3(.3, .59, .11));
      c = mix(vec3(h), c, 1.22) + vec3(.022, .006, -.012) * smoothstep(.3, .9, h) + vec3(-.015, 0., .03) * smoothstep(.4, 0., h);
      vec2 v = vUv - .5; c *= 1. - dot(v, v) * .55;
      gl_FragColor = vec4(c, 1.);
    }`,
  neon: NEONFARBE + `
    void main() {
      float z = weite(vUv), e = kante(vUv, punkt); vec3 c = farbe(vUv), l = vec3(0);
      l = texture2D(schein, vUv).rgb;
      vec3 b = c * mix(.1, .5, smoothstep(1.6, 1.2, z)) * vec3(.6, .55, 1.25) + vec3(.02, .012, .05);
      float himmel = smoothstep(190., 215., z);
      if (himmel > 0.) {   // Nachthimmel mit gestreifter Sonne
        float y = vUv.y - horizont; vec2 q = vec2((vUv.x - .5) * px.y / px.x, y - .13);
        vec3 n = mix(vec3(.42, .06, .36), vec3(.03, .015, .09), smoothstep(0., .42, y));
        float sonne = smoothstep(.172, .168, length(q)) * step(.16 - y * .5, fract(y * 34.) + step(.17, y));
        n = mix(n, mix(vec3(1., .22, .5), vec3(1., .78, .25), smoothstep(-.12, .16, q.y)), sonne);
        b = mix(b, n, himmel); e *= 1. - himmel;
      }
      gl_FragColor = vec4(b + neon(c) * e * (1. - smoothstep(110., 210., z)) + l * 1.7, 1.);
    }`,
  pixel: `
    void main() {
      vec2 g = 1. / px, q = floor(vUv * g); vec3 c = farbe((q + .5) * px);
      float h = dot(c, vec3(.3, .59, .11)); c = clamp(mix(vec3(h), c, 1.35), 0., 1.);
      int x = int(mod(q.x, 4.)), y = int(mod(q.y, 4.)), i = x + y * 4;
      float m = float(i == 0 ? 0 : i == 1 ? 8 : i == 2 ? 2 : i == 3 ? 10 : i == 4 ? 12 : i == 5 ? 4 : i == 6 ? 14 : i == 7 ? 6 : i == 8 ? 3 : i == 9 ? 11 : i == 10 ? 1 : i == 11 ? 9 : i == 12 ? 15 : i == 13 ? 7 : i == 14 ? 13 : 5) / 16. - .47;
      gl_FragColor = vec4(floor(c * 7. + m * .8 + .5) / 7., 1.);
    }`
};
const WEICH = `uniform vec2 weg; void main() { vec3 l = texture2D(schein, vUv).rgb * .2;
  for (int i = 1; i < 7; i++) { float f = float(i); l += (texture2D(schein, vUv + weg * f).rgb + texture2D(schein, vUv - weg * f).rgb) * .165 * exp(-f * f / 14.); }
  gl_FragColor = vec4(l, 1.); }`;
const VORSTUFE = {   // ein Viertel der Auflösung, daraus entsteht das Leuchten
  modern: `void main() { vec3 c = texture2D(bild, vUv).rgb; gl_FragColor = vec4(min(c, 2.) * smoothstep(.7, 1.3, max(c.r, max(c.g, c.b))) * smoothstep(1.6, 2.4, weite(vUv)), 1.); }`,
  neon: NEONFARBE + `void main() { gl_FragColor = vec4(neon(farbe(vUv)) * kante(vUv, 1.6 * punkt) * (1. - smoothstep(110., 210., weite(vUv))), 1.); }`
};

let maler, id = 'modell', fein = true, masse = [1, 1, 1];
const daten = { bild: { value: null }, tiefe: { value: null }, schein: { value: null }, px: { value: new THREE.Vector2() }, nah: { value: 1 }, fern: { value: 1 }, zeit: { value: 0 }, horizont: { value: .5 }, punkt: { value: 1 }, weg: { value: new THREE.Vector2() } };
const blatt = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), leinwand = new THREE.Scene(), blick = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stoffe = {};
blatt.frustumCulled = false; leinwand.add(blatt);
const stoff = (n, text) => stoffe[n] ??= new THREE.ShaderMaterial({ uniforms: daten, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: KOPF + text });
let voll, halb, halb2;
function neuBauen() {
  voll?.depthTexture?.dispose(); voll?.dispose(); halb?.dispose(); halb2?.dispose(); voll = halb = halb2 = null;
  if (id === 'modell') return;
  const [b, h, px] = masse, klein = id === 'pixel', hoehe = klein ? 236 : Math.round(h * px), breite = klein ? Math.round(236 * b / h) : Math.round(b * px);
  voll = new THREE.WebGLRenderTarget(breite, hoehe, { type: THREE.HalfFloatType, samples: fein && !klein ? 4 : 0, minFilter: klein ? THREE.NearestFilter : THREE.LinearFilter, magFilter: klein ? THREE.NearestFilter : THREE.LinearFilter });
  voll.depthTexture = new THREE.DepthTexture(breite, hoehe);
  if (VORSTUFE[id]) [halb, halb2] = [0, 1].map(() => new THREE.WebGLRenderTarget(breite >> 2, hoehe >> 2, { type: THREE.HalfFloatType }));
  daten.px.value.set(1 / breite, 1 / hoehe); daten.punkt.value = Math.max(1, px);
}
export const stil = () => id;
export function stilWaehlen(neu) { id = STILE.some(s => s.id === neu) ? neu : 'modell'; if (maler) neuBauen(); }
export function stilGroesse(m, b, h, px, f) { maler = m; masse = [b, h, px]; fein = f; neuBauen(); }
function durchgang(n, text, ziel) { blatt.material = stoff(n, text); maler.setRenderTarget(ziel); maler.render(leinwand, blick); }
// scharf: Teile auf Ebene 1 (der Tacho) kommen ohne Filter obendrauf, damit man sie immer lesen kann
export function ausgeben(szene, kamera, zeit, horizont, scharf) {
  if (id === 'modell') { maler.render(szene, kamera); return; }
  if (scharf) kamera.layers.set(0);
  maler.setRenderTarget(voll); maler.render(szene, kamera);
  Object.entries({ bild: voll.texture, tiefe: voll.depthTexture, nah: kamera.near, fern: kamera.far, zeit, horizont }).forEach(([k, w]) => { daten[k].value = w; });
  if (halb) {
    daten.schein.value = null; durchgang(id + '1', VORSTUFE[id], halb);
    daten.schein.value = halb.texture; daten.weg.value.set(1.2 / halb.width, 0); durchgang('weich', WEICH, halb2);
    daten.schein.value = halb2.texture; daten.weg.value.set(0, 1.2 / halb.height); durchgang('weich', WEICH, halb);
    daten.schein.value = halb.texture;
  }
  durchgang(id, FERTIG[id], null);
  if (!scharf) return;
  const grund = szene.background; szene.background = null; maler.autoClear = false; maler.clearDepth(); kamera.layers.set(1);
  maler.render(szene, kamera);
  szene.background = grund; maler.autoClear = true; kamera.layers.enableAll();
}
