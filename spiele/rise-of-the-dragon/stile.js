// Fünf Zeichenstile. Dieselbe Welt, andere Farbe, Linie und Schattierung. Umgeschaltet wird über gemeinsame Uniforms.
import * as T from './three.module.js?v=272bb4f5';
export const U = { uModus: { value: 0 }, uSonne: { value: 2.7 }, uZeit: { value: 0 }, uRand: { value: .0036 }, uTinte: { value: new T.Color('#1F2A37') }, uKaro: { value: 26 }, uDunkel: { value: 0 }, uHimmel: { value: new T.Color() } };

// himmel: Horizont und Dunst, oben: Himmel ganz oben, abend: beides im Endkampf
export const STILE = [
  { id: 'tinte', name: 'Tinte', probe: ['#DDE7DC', '#1F7A78'], himmel: '#DDE7DC', oben: '#C6DAD6', abend: '#A39A98', abendOben: '#7F7A80', tinte: '#1F2A37', rand: .0036, linie: '#465C2C', wind: '#F6F3E6', wasser: ['#9CC9CC', '#F6F3E6'] },
  { id: 'heft', name: 'Karoheft', probe: ['#FBFAF5', '#5B6470'], himmel: '#FAF9F4', oben: '#FAF9F4', abend: '#D3D1CC', abendOben: '#C6C4C0', tinte: '#2F353D', rand: .0042, dunst: [170, 420], linie: '#7D848C', wind: '#A9B2BC', wasser: ['#DCE6F0', '#8FA6C2'] },
  { id: 'pixel', name: 'Pixel', probe: ['#8CC9D9', '#2F8F5B'], himmel: '#BFE3E0', oben: '#2E8FD0', abend: '#9A7C8C', abendOben: '#4F4468', tinte: '#1B2233', rand: .0105, linie: '#3F6B2E', wind: '#FFFFFF', wasser: ['#4F9FD0', '#E8F6F8'], zeilen: 216 },
  { id: 'modern', name: 'Modern', probe: ['#F7C9A0', '#4C8FB8'], himmel: '#F6D9BC', oben: '#5E9CC4', abend: '#A06A6A', abendOben: '#33304E', tinte: '#2A3550', rand: 0, linie: '#5C7D3A', wind: '#FFFFFF', wasser: ['#6FB6D6', '#FFFFFF'] },
  { id: 'neon', name: 'Neon', probe: ['#141030', '#29E6C8'], himmel: '#3A1B58', oben: '#0A0A20', abend: '#571433', abendOben: '#12061A', tinte: '#29E6C8', rand: .0042, linie: '#3BE07F', wind: '#7DF3FF', wasser: ['#1D3C8F', '#7DF3FF'] }
];

export const KOPF = `
varying vec3 vStrich; varying float vOben;
uniform int uModus; uniform float uSonne; uniform float uKaro; uniform vec3 uTinte;
float strichLinie(float q, float breit) { float w = fwidth(q), l = abs(fract(q) - 0.5); return (1.0 - smoothstep(breit, breit + w * 1.3, l)) * (1.0 - smoothstep(0.18, 0.42, w)); }
float karo(vec2 p) { vec2 k = mod(p, uKaro); return 1.0 - step(max(1.0, uKaro / 24.0), min(k.x, k.y)); }
vec3 neonTon(vec3 c) { float m = max(max(c.r, c.g), max(c.b, 0.02)), n = min(min(c.r, c.g), c.b); return mix(c / m, (c - n * 0.85) / max(m - n * 0.85, 0.02), 0.75); }
float korn4(vec2 p) { ivec2 i = ivec2(mod(p, 4.0)); int b = ((i.x ^ i.y) & 1) * 8 + (i.y & 1) * 4 + (((i.x ^ i.y) >> 1) & 1) * 2 + ((i.y >> 1) & 1); return (float(b) + 0.5) / 16.0; }
`;
// Schattierung je Stil. hell: 1 Sonne, .7 abgewandt, 0 Schlagschatten.
export const FARBTON = `
  vec3 basis = diffuseColor.rgb; float hell = dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(basis, vec3(1.0)), 0.02) * 3.1416 / uSonne;
  vec3 zumAuge = normalize(vViewPosition); float flanke = 1.0 - clamp(dot(normal, zumAuge), 0.0, 1.0);
  float q1 = (vStrich.x * 0.9 + vStrich.y * 1.35 + vStrich.z * 0.75) * 2.6 + sin(vStrich.y * 1.7 + vStrich.x) * 0.25;
  if (uModus == 0) {
    #ifndef WOLKE
      if (hell < 0.85) outgoingLight = mix(outgoingLight, vec3(0.013, 0.023, 0.038), strichLinie(q1, hell < 0.35 ? 0.15 : 0.09) * 0.42);
    #endif
  } else if (uModus == 1) {
    vec3 papier = mix(vec3(0.955, 0.947, 0.905), vec3(0.50, 0.63, 0.78), karo(gl_FragCoord.xy) * 0.5), blei = vec3(0.085, 0.10, 0.125);
    float mx = max(max(basis.r, basis.g), basis.b), mn = min(min(basis.r, basis.g), basis.b), bunt = smoothstep(0.80, 0.90, (mx - mn) / max(mx, 0.001)) * step(0.02, mx);
    float q2 = (vStrich.x * -1.1 + vStrich.y * 1.2 + vStrich.z * 0.9) * 2.9 + 0.3, q3 = (vStrich.x * 0.5 - vStrich.y * 0.4 + vStrich.z * 1.3) * 5.2 + sin(vStrich.x * 2.0) * 0.2;
    float ton = 1.0 - pow(dot(basis, vec3(0.3, 0.55, 0.15)), 0.42);
    #ifdef WOLKE
      ton = 0.0; papier = mix(papier, blei, smoothstep(0.80, 0.93, flanke) * 0.45);
    #endif
    vec3 stift = mix(papier, pow(basis, vec3(0.92)) * papier, 0.72 + 0.28 * strichLinie(q3, 0.3)); papier = mix(papier, stift, bunt);
    if (vOben > 0.9) ton *= 0.35; float d = ton * (1.0 - bunt * 0.7) + (hell < 0.85 ? 0.22 : 0.0) + (hell < 0.35 ? 0.3 : 0.0);
    float s = strichLinie(q1, 0.04 + d * 0.16) * smoothstep(0.12, 0.3, d) * 0.7; s = max(s, strichLinie(q2, 0.03 + d * 0.13) * smoothstep(0.42, 0.62, d) * 0.6); s = max(s, smoothstep(0.62, 0.9, d) * 0.72);
    outgoingLight = mix(papier, blei, s);
  } else if (uModus == 2) {
    outgoingLight = basis * (hell > 0.85 ? vec3(1.08, 1.04, 0.94) : hell > 0.35 ? vec3(0.62, 0.68, 0.80) : vec3(0.34, 0.40, 0.56));
  } else if (uModus == 3) {
    vec3 L = directionalLights[0].direction; float nl = dot(normal, L), frei = clamp(hell / 0.66, 0.0, 1.0), sonne = clamp(nl * 0.85 + 0.15, 0.0, 1.0) * frei, h = normal.y * 0.5 + 0.5;
    vec3 nah = mix(vec3(0.42, 0.33, 0.34), vec3(0.44, 0.54, 0.72), h);
    outgoingLight = basis * (nah + vec3(1.12, 0.90, 0.64) * sonne) * (uSonne / 2.7);
    outgoingLight += vec3(1.0, 0.72, 0.48) * pow(flanke, 3.0) * 0.20 + vec3(1.0, 0.9, 0.75) * pow(max(dot(normal, normalize(L + zumAuge)), 0.0), 38.0) * 0.16 * frei;
  } else {
    vec3 n = neonTon(basis); float kante = pow(flanke, 2.2), netz = 0.0;
    #ifdef WOLKE
      n = vec3(0.55, 0.12, 0.75); outgoingLight = vec3(0.020, 0.009, 0.045) + n * kante * 0.32;
    #else
      if (vOben > 0.9) netz = max(strichLinie(vStrich.x * 0.5 + 0.5, 0.022), strichLinie(vStrich.z * 0.5 + 0.5, 0.022)); else netz = strichLinie(vStrich.y * 0.7, 0.03) * 0.6;
      outgoingLight = basis * 0.10 + vec3(0.006, 0.006, 0.020) + n * (kante * 0.75 + netz * 0.30 + (hell > 0.85 ? 0.10 : 0.0));
    #endif
  }
  #include <opaque_fragment>`;
export const RASTER = `#include <dithering_fragment>
  if (uModus == 2) gl_FragColor.rgb = floor(gl_FragColor.rgb * 9.0 + korn4(gl_FragCoord.xy) * 0.7 + 0.15) / 9.0;`;

// Himmel als Kugel um die Kamera
export function baueHimmel() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { ...U, uUnten: { value: new T.Color() }, uOben: { value: new T.Color() }, uSonneOrt: { value: new T.Vector3(.36, .17, -.92).normalize() } },
    vertexShader: 'varying vec3 vR; void main(){ vR = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); }',
    fragmentShader: `varying vec3 vR; uniform int uModus; uniform float uKaro, uZeit, uDunkel; uniform vec3 uUnten, uOben, uSonneOrt, uTinte;
      float zufall(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float rausch(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(zufall(i), zufall(i + vec2(1,0)), f.x), mix(zufall(i + vec2(0,1)), zufall(i + vec2(1,1)), f.x), f.y); }
      void main(){
        vec3 r = normalize(vR); float h = clamp(r.y, 0.0, 1.0), s = acos(clamp(dot(r, uSonneOrt), -1.0, 1.0)); vec3 c = mix(uUnten, uOben, smoothstep(0.02, 0.75, h));
        vec3 q = r - uSonneOrt * dot(r, uSonneOrt); float w = atan(q.y, q.x);
        if (uModus == 0) {
          float wisch = rausch(vec2(atan(r.x, r.z) * 5.0, h * 26.0) + vec2(uZeit * 0.015, 0.0)) * rausch(vec2(atan(r.x, r.z) * 14.0, h * 60.0)); c = mix(c, vec3(0.93, 0.91, 0.82), smoothstep(0.26, 0.55, wisch) * smoothstep(0.03, 0.2, h) * 0.6 * (1.0 - uDunkel));
          c = mix(c, vec3(0.90, 0.62, 0.16), (1.0 - smoothstep(0.070, 0.073, s)) * (1.0 - uDunkel)); c = mix(c, uTinte, (1.0 - smoothstep(0.0018, 0.0035, abs(s - 0.072))) * 0.8);
          float strahl = step(0.5, fract(w * 14.0 / 6.28318 + 0.25)) * 0.0 + (1.0 - smoothstep(0.06, 0.10, abs(fract(w * 14.0 / 6.28318) - 0.5))); c = mix(c, uTinte, strahl * step(0.088, s) * (1.0 - step(0.115, s)) * 0.7);
        } else if (uModus == 1) {
          vec2 k = mod(gl_FragCoord.xy, uKaro); c = mix(c, vec3(0.50, 0.63, 0.78), (1.0 - step(max(1.0, uKaro / 24.0), min(k.x, k.y))) * 0.6);
          c = mix(c, vec3(0.90, 0.62, 0.16), (1.0 - smoothstep(0.070, 0.073, s)) * 0.7 * step(0.35, fract((r.x + r.y) * 60.0))); c = mix(c, uTinte, 1.0 - smoothstep(0.0018, 0.0035, abs(s - 0.072)));
          c = mix(c, uTinte, (1.0 - smoothstep(0.06, 0.10, abs(fract(w * 11.0 / 6.28318) - 0.5))) * step(0.09, s) * (1.0 - step(0.13, s)) * 0.8);
        } else if (uModus == 2) {
          float b = floor(smoothstep(0.0, 0.7, h) * 7.0) / 7.0; c = mix(uUnten, uOben, b); c = mix(c, vec3(1.0, 0.93, 0.62), 1.0 - step(0.085, max(abs(q.y), length(q.xz)) + step(0.0, -dot(r, uSonneOrt))));
        } else if (uModus == 3) {
          c = mix(c, vec3(1.0, 0.78, 0.50), exp(-s * 3.2) * 0.75 * (1.0 - uDunkel * 0.7)); c = mix(c, vec3(1.0, 0.95, 0.82), 1.0 - smoothstep(0.050, 0.062, s));
          float z = rausch(vec2(atan(r.x, r.z) * 3.0 + uZeit * 0.006, h * 16.0)) * 0.6 + rausch(vec2(atan(r.x, r.z) * 9.0, h * 40.0)) * 0.4; c = mix(c, vec3(1.0, 0.92, 0.84), smoothstep(0.52, 0.8, z) * smoothstep(0.02, 0.25, h) * 0.5);
        } else {
          vec2 g = vec2(atan(r.x, r.z) * 60.0, r.y * 60.0); float st = step(0.985, zufall(floor(g))) * (1.0 - smoothstep(0.05, 0.22, length(fract(g) - 0.5))); c += st * smoothstep(0.05, 0.3, h) * (0.5 + 0.5 * sin(uZeit * 2.0 + zufall(floor(g)) * 90.0));
          c = mix(c, vec3(1.0, 0.16, 0.42), exp(-s * 7.0) * 0.5); c = mix(c, mix(vec3(1.0, 0.22, 0.45), vec3(1.0, 0.72, 0.22), smoothstep(-0.12, 0.12, q.y)), 1.0 - smoothstep(0.128, 0.131, s));
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        ${'if (uModus == 2) gl_FragColor.rgb = floor(gl_FragColor.rgb * 12.0 + 0.5) / 12.0;'}
      }` });
  const k = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); k.frustumCulled = false; k.renderOrder = -10; return k;
}
const KEY = 'spiel-rise-of-the-dragon-stil';
export const stilLesen = () => { try { return Math.max(0, STILE.findIndex(s => s.id === localStorage.getItem(KEY))); } catch { return 0; } };
export const stilMerken = id => { try { localStorage.setItem(KEY, id); } catch { /* ohne Speichern weiter */ } };
