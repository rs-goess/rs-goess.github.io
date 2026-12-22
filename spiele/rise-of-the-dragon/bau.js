// Alles, was man sieht: Tintenmaterial, Drache, Inseln, Mensch aus der Unterwelt.
// Feste Teile werden zu einer Form verschmolzen, damit Tablets wenig zeichnen müssen.
import * as T from './three.module.js';

export const FARBE = {
  himmel: '#DDE7DC', tinte: '#1F2A37', gras: '#7E9A4B', grasDunkel: '#5F7A38', fels: '#B98A5E', erde: '#7A5638', holz: '#C79A62',
  drache: '#1F7A78', dracheDunkel: '#175F62', haut: '#4FA08F', bauch: '#A9CDB4', mensch: '#E8B98F', hell: '#F6F3E6',
  gelb: '#F2B632', moehre: '#EE8F2E', gefahr: '#D2452D', dunkel: '#4A2A33'
};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// ---------- Material: zwei Farbstufen, im Schatten Tintenschraffur ----------
export const sonneStaerke = { value: 2.7 };
function tintenStoff(mehr = {}) {
  const m = new T.MeshToonMaterial({ vertexColors: true, ...mehr });
  m.onBeforeCompile = s => {
    s.uniforms.uSonne = sonneStaerke;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStrich;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStrich = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vStrich;\nuniform float uSonne;')
      .replace('#include <opaque_fragment>', `
        float hell = dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(diffuseColor.rgb, vec3(1.0)), 0.02) * 3.1416 / uSonne;
        float q = (vStrich.x * 0.9 + vStrich.y * 1.35 + vStrich.z * 0.75) * 2.6 + sin(vStrich.y * 1.7 + vStrich.x) * 0.25;
        float w = fwidth(q), l = abs(fract(q) - 0.5);
        float breit = hell < 0.35 ? 0.15 : 0.09;
        float strich = (1.0 - smoothstep(breit, breit + w * 1.3, l)) * (1.0 - smoothstep(0.18, 0.42, w));
        if (hell < 0.85) outgoingLight = mix(outgoingLight, vec3(0.013, 0.023, 0.038), strich * 0.42);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'tinte';
  return m;
}
export const TINTE = tintenStoff(), TINTE2 = tintenStoff({ side: T.DoubleSide });

// Tintenrand: dieselbe Form noch einmal von innen, am Bildschirm immer gleich breit.
const RAND = new T.MeshBasicMaterial({ color: FARBE.tinte, side: T.BackSide });
RAND.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec4 n4 = projectionMatrix * vec4(normalize(normalMatrix * normal), 0.0);
    gl_Position.xy += normalize(n4.xy + 1e-5) * min(gl_Position.w * 0.0036, 0.17);`);
};
function weicheNormalen(pos, nor) {
  const summe = new Map(), n = pos.length / 3, key = i => `${Math.round(pos[i * 3] * 400)},${Math.round(pos[i * 3 + 1] * 400)},${Math.round(pos[i * 3 + 2] * 400)}`;
  for (let i = 0; i < n; i++) { const k = key(i), s = summe.get(k) ?? [0, 0, 0]; for (let a = 0; a < 3; a++) s[a] += nor[i * 3 + a]; summe.set(k, s); }
  const aus = new Float32Array(pos.length);
  for (let i = 0; i < n; i++) { const s = summe.get(key(i)), l = Math.hypot(...s) || 1; for (let a = 0; a < 3; a++) aus[i * 3 + a] = s[a] / l; }
  return aus;
}

// Bauer sammelt Teile und macht daraus ein einziges Mesh (plus Tintenrand).
const hilf = new T.Object3D(), fc = new T.Color();
export class Bauer {
  constructor() { this.p = []; this.n = []; this.c = []; this.rp = []; this.rn = []; }
  teil(form, farbe, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], s = 1, linie = true) {
    const g = (form.index ? form.toNonIndexed() : form.clone());
    hilf.position.set(x, y, z); hilf.rotation.set(rx, ry, rz); Array.isArray(s) ? hilf.scale.set(...s) : hilf.scale.setScalar(s); hilf.updateMatrix();
    g.applyMatrix4(hilf.matrix);
    const p = g.attributes.position.array, n = g.attributes.normal.array, alt = g.attributes.color;
    for (let i = 0; i < p.length; i++) { this.p.push(p[i]); this.n.push(n[i]); if (linie) { this.rp.push(p[i]); this.rn.push(n[i]); } }
    fc.set(farbe ?? '#fff');
    for (let i = 0; i < p.length / 3; i++) alt ? this.c.push(alt.getX(i), alt.getY(i), alt.getZ(i)) : this.c.push(fc.r, fc.g, fc.b);
    return this;
  }
  ohne(form, farbe, p, r, s) { return this.teil(form, farbe, p, r, s, false); }
  fertig({ schatten = true, stoff = TINTE } = {}) {
    const f = (a, k = new T.BufferGeometry(), n = 'position') => k.setAttribute(n, new T.Float32BufferAttribute(a, 3));
    const g = f(this.p); f(this.n, g, 'normal'); f(this.c, g, 'color');
    const m = new T.Mesh(g, stoff); m.castShadow = schatten; m.receiveShadow = true;
    if (this.rp.length) { const r = f(this.rp); f(weicheNormalen(this.rp, this.rn), r, 'normal'); m.add(new T.Mesh(r, RAND)); }
    return m;
  }
}
export const flach = g => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
export const kugel = (a = 12, b = 9) => new T.SphereGeometry(1, a, b);
const zyl = (o, u, h, n = 8) => new T.CylinderGeometry(o, u, h, n), kegel = (r, h, n = 6) => new T.ConeGeometry(r, h, n), kasten = (x, y, z) => new T.BoxGeometry(x, y, z);
const KU = kugel(), KUK = kugel(8, 6);

// Leuchtende Dinge (Feuer, Gefahr) ohne Schatten
const licht = new Map();
export const leucht = f => licht.get(f) ?? licht.set(f, new T.MeshBasicMaterial({ color: f })).get(f);
export function mitRand(form, stoff) {
  const g = form.index ? form.toNonIndexed() : form, m = new T.Mesh(g, stoff), r = new T.BufferGeometry();
  r.setAttribute('position', g.attributes.position); r.setAttribute('normal', new T.BufferAttribute(weicheNormalen(g.attributes.position.array, g.attributes.normal.array), 3));
  m.add(new T.Mesh(r, RAND)); return m;
}

// ---------- Drache. Blickt nach -Z. Wirbelsäule ist ein einziger Schlauch. ----------
export function baueDrache() {
  const d = new T.Group(), kipp = new T.Group(), k = new T.Group(); d.add(kipp); kipp.add(k);
  const NS = 18, NK = 7, NH = 9, NR = NS + NK + NH, RU = 12;
  const rad = [...Array.from({ length: NS }, (_, i) => .07 + .53 * ((i + .2) / NS) ** .85), .7, .84, .93, .96, .92, .82, .69, ...Array.from({ length: NH }, (_, i) => .6 - .22 * (i / (NH - 1)) ** .7)];
  const mitte = Array.from({ length: NR }, () => V()), oben = mitte.map(() => V()), quer = mitte.map(() => V()), lang = mitte.map(() => V());
  const pos = new Float32Array(NR * RU * 3), nor = new Float32Array(NR * RU * 3), col = new Float32Array(NR * RU * 3), idx = [];
  for (let i = 0; i < NR; i++) for (let j = 0; j < RU; j++) {
    const s = Math.sin(j / RU * 6.2832 + .26);
    fc.set(s < -.42 ? (i % 2 ? FARBE.bauch : '#94BDA6') : s > .5 && i % 4 < 2 ? FARBE.dracheDunkel : FARBE.drache); fc.toArray(col, (i * RU + j) * 3);
    if (i < NR - 1) { const a = i * RU + j, b = i * RU + (j + 1) % RU; idx.push(a, a + RU, b, b, a + RU, b + RU); }
  }
  const dyn = (g, n, a) => { const b = new T.BufferAttribute(a, 3); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; };
  const leib = new T.BufferGeometry(), pA = dyn(leib, 'position', pos), nA = dyn(leib, 'normal', nor); leib.setAttribute('color', new T.BufferAttribute(col, 3)); leib.setIndex(idx);
  const leibBild = new T.Mesh(leib, TINTE), leibRand = new T.Mesh(leib, RAND); leibBild.castShadow = leibBild.receiveShadow = true; leibBild.frustumCulled = leibRand.frustumCulled = false; k.add(leibBild, leibRand);

  // Rückenzacken und Pfeilspitze
  const zack = []; for (let i = 5; i < NR - 1; i += 2) if (i < NS + 2 || i > NS + 5) zack.push(i);
  const zP = new Float32Array((zack.length * 4 + 8) * 9), zC = new Float32Array(zP.length); fc.set(FARBE.gelb); for (let i = 0; i < zC.length; i += 3) fc.toArray(zC, i);
  const zG = new T.BufferGeometry(), zA = dyn(zG, 'position', zP); dyn(zG, 'normal', new Float32Array(zP.length)); zG.setAttribute('color', new T.BufferAttribute(zC, 3));
  const zBild = new T.Mesh(zG, TINTE2); zBild.castShadow = true; zBild.frustumCulled = false; k.add(zBild);

  // Kopf: lange Schnauze, zwei Augen oben, zwei Hörner nach hinten
  const kopf = new T.Group(); k.add(kopf);
  const b = new Bauer().teil(KU, FARBE.drache, [0, 0, 0], [], [.52, .46, .6]).teil(zyl(.25, .42, 1.15, 10), FARBE.drache, [0, -.06, -.8], [-Math.PI / 2, 0, 0], [1, 1, .72])
    .teil(KU, FARBE.drache, [0, -.03, -1.36], [], [.27, .2, .2]);
  for (const s of [-1, 1]) {
    b.teil(KUK, FARBE.drache, [s * .15, .13, -1.36], [], .11).ohne(KUK, FARBE.tinte, [s * .16, .17, -1.44], [], .05);
    b.teil(KU, FARBE.hell, [s * .31, .3, -.2], [], .2).ohne(KUK, FARBE.tinte, [s * .37, .33, -.36], [], [.085, .11, .075]).ohne(KUK, FARBE.hell, [s * .39, .38, -.42], [], .028);
    b.teil(new T.SphereGeometry(1, 10, 5, 0, 6.3, 0, 1.25), FARBE.drache, [s * .31, .32, -.19], [.35, 0, -s * .3], .22);
    b.teil(zyl(.09, .15, .5, 7), FARBE.hell, [s * .3, .5, .3], [.95, 0, -s * .3]).teil(kegel(.09, .62, 7), FARBE.hell, [s * .39, .72, .74], [1.25, 0, -s * .12]);
    b.teil(flach(kegel(.2, .6, 4)), FARBE.haut, [s * .58, .02, .22], [.4, 0, -s * 1.7], [1, 1, .35]);
  }
  kopf.add(b.fertig());
  const kiefer = new Bauer().teil(zyl(.17, .32, 1.05, 8), FARBE.bauch, [0, 0, -.5], [-Math.PI / 2, 0, 0], [1, 1, .4]).fertig(); kiefer.position.set(0, -.3, -.2); kopf.add(kiefer);
  const flamme = baueFlamme(); flamme.position.set(0, -.2, -1.7); flamme.rotation.x = -.7; flamme.scale.setScalar(.6); flamme.visible = false; kopf.add(flamme);

  const beine = [[-.58, -.8, 1], [.58, -.8, 1], [-.64, .8, 1.15], [.64, .8, 1.15]].map(([x, z, s]) => {
    const m = new Bauer().teil(KU, FARBE.drache, [0, -.05, 0], [], [.32 * s, .42 * s, .4 * s]).teil(zyl(.2, .15, .55, 8), FARBE.drache, [0, -.45, .04]).teil(KU, FARBE.drache, [0, -.74, -.12], [], [.26, .15, .36]);
    for (const c of [-1, 0, 1]) m.teil(kegel(.06, .22, 5), FARBE.hell, [c * .14, -.77, -.5], [-1.6, 0, 0]);
    const f = m.fertig(); f.position.set(x, -.3, z); k.add(f); return f;
  });

  // Fächerflügel: Streben von der Schulter aus, dazwischen gewellter Rand
  const S = 6, laengen = [4.7, 4.6, 4.2, 3.65, 3.0, 2.3];
  const hP = new Float32Array(2 * (S - 1) * 2 * 9), hC = new Float32Array(hP.length), hG = new T.BufferGeometry(), hA = dyn(hG, 'position', hP); dyn(hG, 'normal', new Float32Array(hP.length));
  const c1 = new T.Color('#5DAE9A'), c2 = new T.Color('#469383'); for (let i = 0; i < hC.length / 9; i++) for (let j = 0; j < 3; j++) (i % 4 < 2 ? c1 : c2).toArray(hC, i * 9 + j * 3);
  hG.setAttribute('color', new T.BufferAttribute(hC, 3));
  const hautBild = new T.Mesh(hG, TINTE2); hautBild.castShadow = true; hautBild.frustumCulled = false; k.add(hautBild);
  const kP = new Float32Array(2 * (S - 1) * 2 * 6), kG = new T.BufferGeometry(), kA = dyn(kG, 'position', kP), kante = new T.LineSegments(kG, new T.LineBasicMaterial({ color: FARBE.tinte })); kante.frustumCulled = false; k.add(kante);
  const streben = new T.InstancedMesh(zyl(.55, 1, 1, 6).translate(0, .5, 0), new T.MeshToonMaterial(), S * 2); streben.frustumCulled = false; streben.castShadow = true; k.add(streben);
  for (let i = 0; i < S * 2; i++) streben.setColorAt(i, fc.set(i % S ? FARBE.dracheDunkel : FARBE.tinte));

  // Reiter mit gelbem Schal
  const r = new Bauer().teil(zyl(.2, .3, .62, 9), FARBE.hell, [0, .38, 0]).teil(KU, FARBE.mensch, [0, .95, 0], [], .26).teil(zyl(.2, .24, .14, 9), FARBE.gelb, [0, .7, 0])
    .teil(flach(kasten(.16, .07, .75)), FARBE.gelb, [.12, .68, .42], [.25, .2, 0]).teil(new T.SphereGeometry(1, 11, 7, 0, 6.3, 0, 1.7), FARBE.erde, [0, 1.0, .05], [.25, 0, 0], [.29, .27, .29]);
  for (const s of [-1, 1]) r.teil(zyl(.07, .07, .55, 6), FARBE.hell, [s * .25, .45, -.24], [1.1, 0, 0]).teil(KUK, FARBE.mensch, [s * .25, .32, -.5], [], .09).teil(zyl(.11, .09, .66, 6), FARBE.tinte, [s * .4, -.02, -.04], [0, 0, s * .75]).teil(KUK, FARBE.erde, [s * .68, -.27, -.1], [], [.12, .1, .2]);
  const reiter = r.fertig(); reiter.position.set(0, .98, -.25); k.add(reiter);

  const last = [0, 1, 2].map(i => { const m = baueMoehre(); m.scale.setScalar(.75); m.rotation.set(1.5, 0, .5 - i * .5); m.position.set((i - 1) * .42, 1.12, 1.0); m.visible = false; k.add(m); return m; });

  // Belohnungen: Hüte und Farben
  const huete = {
    party: new Bauer().teil(kegel(.34, .95, 10), FARBE.gelb, [0, .45, 0]).teil(zyl(.21, .26, .16, 10), FARBE.haut, [0, .42, 0]).teil(KUK, FARBE.hell, [0, .97, 0], [], .13),
    zylinder: new Bauer().teil(zyl(.62, .62, .07, 14), FARBE.tinte, [0, .04, 0]).teil(zyl(.4, .36, .75, 12), FARBE.tinte, [0, .42, 0]).teil(zyl(.385, .38, .16, 12), FARBE.gelb, [0, .16, 0]),
    moehre: new Bauer().teil(kegel(.24, 1.05, 9), FARBE.moehre, [0, .5, 0], [0, 0, .12]).teil(kegel(.08, .5, 5), FARBE.gras, [.25, .05, 0], [0, 0, -1.9]).teil(kegel(.08, .5, 5), FARBE.grasDunkel, [-.22, .05, .05], [0, 0, 1.9]),
    krone: (() => { const b = new Bauer().teil(zyl(.42, .36, .26, 10), FARBE.gelb, [0, .13, 0]); for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283; b.teil(kegel(.12, .42, 4), FARBE.gelb, [Math.sin(w) * .36, .42, Math.cos(w) * .36]).teil(KUK, FARBE.hell, [Math.sin(w) * .36, .65, Math.cos(w) * .36], [], .07); } return b; })()
  };
  for (const n in huete) { const h = huete[n] = huete[n].fertig(); h.position.set(0, .4, .1); h.rotation.x = .12; h.visible = false; kopf.add(h); }
  const PALETTE = { // drache, dunkel, haut hell, haut, haut dunkel, bauch, bauch dunkel
    '': [FARBE.drache, FARBE.dracheDunkel, '#5DAE9A', FARBE.haut, '#469383', FARBE.bauch, '#94BDA6'], pflaume: ['#74507F', '#553A60', '#B58ABB', '#A87CB0', '#9A6DA3', '#E3CBDD', '#CFB2CB'],
    blau: ['#3A6EA5', '#2A5380', '#8DB8DD', '#7FACD4', '#6F9DC7', '#D3E3EE', '#BCD2E2'], zebra: ['#F6F3E6', '#1F2A37', '#D9D5C6', '#CFCBBB', '#3A4552', '#FFFFFF', '#D9D5C6'], gold: ['#E0A526', '#A87512', '#F7DB85', '#F2CE66', '#E3B848', '#FFF1C4', '#F2DD9C']
  }, hex = (a, i) => fc.fromArray(a, i).getHexString();
  const gefaerbt = []; d.traverse(m => { const c = m.geometry?.attributes.color; if (c && !Object.values(huete).includes(m)) gefaerbt.push([c, c.array.slice()]); });
  const alt = PALETTE[''].map(f => new T.Color(f).getHexString());
  function kleide(hut, farbton) {
    for (const n in huete) huete[n].visible = n === hut; const neu = (PALETTE[farbton] ?? PALETTE['']).map(f => new T.Color(f));
    for (const [c, orig] of gefaerbt) { for (let i = 0; i < orig.length; i += 3) { const n = alt.indexOf(hex(orig, i)); if (n >= 0) neu[n].toArray(c.array, i); } c.needsUpdate = true; }
    for (let i = 0; i < S * 2; i++) if (i % S) streben.setColorAt(i, neu[1]); streben.instanceColor.needsUpdate = true;
  }

  const hoch = V(0, 1, 0), v = V(), w = V(), kopfOrt = V(), M = new T.Matrix4(), Q = new T.Quaternion(), SK = V(), spitzen = laengen.map(() => V()), wurzel = V();
  const dreieck = (A, n, a, b, c) => { a.toArray(A, n * 9); b.toArray(A, n * 9 + 3); c.toArray(A, n * 9 + 6); };
  return {
    gruppe: d, kopf, last, reiter, flamme, kleide,
    // z: {phase, schlag, falten, roll, nick, lauf, tempo, locker, zeit, fressen, stolz, maul}
    bewege(z) {
      k.position.y = -Math.sin(z.phase) * .17 * z.schlag; kipp.rotation.set(z.nick, 0, z.roll);
      // Wirbelsäule: Schwanz (Spitze zuerst), Rumpf, Hals
      let x = 0, y = .02, zz = 1.15, a = 0;
      for (let i = NS - 1; i >= 0; i--) {
        const n = NS - 1 - i, l = .43 * (1 - n / NS * .45);
        a += (n < 3 ? .05 : .17 + n * .029) * (1 - z.locker) + Math.sin(z.zeit * 2.2 - n * .45) * .05 * (.4 + z.locker) - z.roll * .05;
        x += Math.sin(a) * l; zz += Math.cos(a) * l; y += (n < 5 ? -.035 : .02) * (z.falten > .5 ? 1 : .4) + Math.sin(z.phase - n * .3) * .03 * z.schlag; mitte[i].set(x, y, zz);
      }
      for (let i = 0; i < NK; i++) mitte[NS + i].set(0, .02 + Math.sin(i / (NK - 1) * Math.PI) * .05, 1.0 - i * .34);
      const f = z.fressen, st = z.stolz;
      kopfOrt.set(-z.roll * .9, 1.55 - f * 1.0 + st * 1.2 - z.nick * .5 + Math.sin(z.phase + .6) * .1 * z.schlag, -2.75 - f * .35 + st * .7);
      for (let i = 0; i < NH; i++) {
        const t = (i + .6) / (NH - .4), u = 1 - t;
        mitte[NS + NK + i].set(3 * u * t * t * kopfOrt.x * .7 + t ** 3 * kopfOrt.x, u ** 3 * .06 + 3 * u * u * t * .12 + 3 * u * t * t * (kopfOrt.y - .25) + t ** 3 * (kopfOrt.y - .05), u ** 3 * -1.05 + 3 * u * u * t * -1.75 + 3 * u * t * t * (kopfOrt.z + .75) + t ** 3 * (kopfOrt.z + .25));
      }
      for (let i = 0; i < NR; i++) {
        lang[i].copy(mitte[Math.min(NR - 1, i + 1)]).sub(mitte[Math.max(0, i - 1)]).normalize(); quer[i].crossVectors(lang[i], hoch).normalize(); oben[i].crossVectors(quer[i], lang[i]);
        for (let j = 0; j < RU; j++) {
          const q = j / RU * 6.2832 + .26, c = Math.cos(q), s = Math.sin(q), n = (i * RU + j) * 3;
          for (let e = 0; e < 3; e++) { const g = 'xyz'[e], N = quer[i][g] * c + oben[i][g] * s; nor[n + e] = N; pos[n + e] = mitte[i][g] + N * rad[i] * (s < 0 ? .92 : 1); }
        }
      }
      pA.needsUpdate = nA.needsUpdate = true;
      let t = 0; const [e0, e1, e2, e3, e4] = ecken;
      for (const i of zack) {
        const g = .55 + rad[i] * .7, o = rad[i] * .9;
        e0.copy(mitte[i]).addScaledVector(oben[i], o).addScaledVector(lang[i], .24 * g); e1.copy(mitte[i]).addScaledVector(oben[i], o).addScaledVector(lang[i], -.24 * g);
        e2.copy(mitte[i]).addScaledVector(oben[i], o).addScaledVector(quer[i], .11 * g); e3.copy(mitte[i]).addScaledVector(oben[i], o).addScaledVector(quer[i], -.11 * g);
        e4.copy(mitte[i]).addScaledVector(oben[i], rad[i] + .42 * g).addScaledVector(lang[i], -.22 * g);
        dreieck(zP, t++, e0, e2, e4); dreieck(zP, t++, e2, e1, e4); dreieck(zP, t++, e1, e3, e4); dreieck(zP, t++, e3, e0, e4);
      }
      { // Pfeilspitze am Schwanzende
        const m = mitte[0], L = lang[0], q = quer[0], o = oben[0];
        e0.copy(m).addScaledVector(L, -1.0); e1.copy(m).addScaledVector(q, .5).addScaledVector(L, .22); e2.copy(m).addScaledVector(q, -.5).addScaledVector(L, .22); e3.copy(m).addScaledVector(o, .17); e4.copy(m).addScaledVector(o, -.17);
        for (const h of [e3, e4]) { dreieck(zP, t++, e0, e1, h); dreieck(zP, t++, e0, e2, h); dreieck(zP, t++, e1, m, h); dreieck(zP, t++, e2, m, h); }
      }
      zA.needsUpdate = true; zG.computeVertexNormals();
      kopf.position.copy(kopfOrt); kopf.rotation.set(-.1 - f * .55 + st * .5 - z.nick * .4, -z.roll * .5, -z.roll * .3); kiefer.rotation.x = -.06 - z.maul * .55;

      // Flügel
      let h = 0, l = 0;
      for (const s of [-1, 1]) {
        wurzel.set(s * .6, .5, -.5);
        for (let i = 0; i < S; i++) {
          const wi = (-.16 + i * .31) * (1 - z.falten) + (1.2 + i * .08) * z.falten, hub = Math.sin(z.phase - i * .28) * .72 * z.schlag + .2 + z.falten * .35, kurz = 1 - z.falten * .3;
          v.set(s * Math.cos(wi) * Math.cos(hub), Math.sin(hub), Math.sin(wi) * Math.cos(hub)).normalize();
          spitzen[i].copy(v).multiplyScalar(laengen[i] * kurz).add(wurzel);
          Q.setFromUnitVectors(hoch, v); const dick = i ? .06 : .13; M.compose(wurzel, Q, SK.set(dick, laengen[i] * kurz, dick)); streben.setMatrixAt((s < 0 ? 0 : S) + i, M);
        }
        for (let i = 0; i < S - 1; i++) {
          v.copy(spitzen[i]).add(spitzen[i + 1]).multiplyScalar(.5).lerp(wurzel, .15); w.copy(v);
          dreieck(hP, h++, wurzel, spitzen[i], w); dreieck(hP, h++, wurzel, w, spitzen[i + 1]);
          spitzen[i].toArray(kP, l); w.toArray(kP, l + 3); w.toArray(kP, l + 6); spitzen[i + 1].toArray(kP, l + 9); l += 12;
        }
      }
      hA.needsUpdate = kA.needsUpdate = streben.instanceMatrix.needsUpdate = true; hG.computeVertexNormals();
      beine.forEach((m, i) => { m.rotation.x = z.falten > .5 ? Math.sin(z.lauf + (i % 3 ? Math.PI : 0)) * .65 * z.tempo : 1.15; });
      reiter.rotation.x = -z.nick * .4 - z.tempo * .05; reiter.rotation.z = -z.roll * .35;
    }
  };
}
const ecken = [V(), V(), V(), V(), V()];

const flammForm = new T.LatheGeometry([[0, 0], [.34, .18], [.42, .45], [.3, .85], [.12, 1.25], [0, 1.6]].map(([x, y]) => new T.Vector2(x, y)), 8);
export function baueFlamme() { const g = new T.Group(), a = mitRand(flammForm, leucht(FARBE.gelb)); g.add(a); return g; }

const moehrenBau = (() => { const b = new Bauer().teil(kegel(.3, 1.3, 9), FARBE.moehre, [0, -.65, 0], [Math.PI, 0, 0]); for (let i = 0; i < 4; i++) b.teil(kegel(.12, .85, 5), i % 2 ? FARBE.gras : FARBE.grasDunkel, [.2 * Math.sin(i * 1.6) * -1, .4, .2 * Math.cos(i * 1.6)], [.5 * Math.cos(i * 1.6), 0, .5 * Math.sin(i * 1.6)]); return b; })();
const moehrenMuster = moehrenBau.fertig();
export const baueMoehre = () => moehrenMuster.clone();

// ---------- Inseln: gewellter Rand, flache Oberseite, zackiger Fels nach unten ----------
export function baueInsel({ x, y, z, r, tief, wellen, saat, oben = FARBE.gras, kante = FARBE.grasDunkel, fels = FARBE.fels, nah = true, schmuck }) {
  const g = new T.Group(); g.position.set(x, y, z);
  const umriss = w => r * (1 + wellen.reduce((s, [a, k, p]) => s + a * Math.sin(k * w + p), 0));
  const N = nah ? 48 : 24, zufall = i => { const v = Math.sin(i * 127.1 + saat * 311.7) * 43758.5; return v - Math.floor(v); };
  const ringe = [[1, 0, 0], [1.02, -.05, 0], [.98, -.1, .05], [.88, -.3, .13], [.68, -.52, .16], [.42, -.74, .16], [.14, -.92, .07], [0, -1, 0]];
  const pkt = (k, i) => { i %= N; const [f, h, zack] = ringe[k], w = i / N * Math.PI * 2, j = 1 + (zufall(k * 50 + i) - .5) * (k > 2 ? .2 : 0);
    return V(Math.cos(w) * umriss(w) * f * j, tief * (h - (i % 4 ? 0 : 1) * zack), Math.sin(w) * umriss(w) * f * j); };
  const p = [], c = [], c0 = new T.Color();
  const dazu = (f, ...pp) => { c0.set(f[0]).multiplyScalar(f[1]); for (const q of pp) { p.push(q.x, q.y, q.z); c.push(c0.r, c0.g, c0.b); } };
  for (let k = 0; k < ringe.length - 1; k++) for (let i = 0; i < N; i++) {
    const a = pkt(k, i), b = pkt(k, i + 1), d = pkt(k + 1, i), e = pkt(k + 1, i + 1), ton = k < 2 ? [kante, 1] : [fels, 1.1 - k * .08 - (zufall(k * 9 + i) > .68 ? .13 : 0)];
    dazu(ton, a, b, d); dazu(ton, b, e, d);
  }
  for (let i = 0; i < N; i++) { const a = pkt(0, i), b = pkt(0, i + 1), m = V(0, 0, 0), a2 = a.clone().multiplyScalar(.86), b2 = b.clone().multiplyScalar(.86); dazu([oben, .9], a, a2, b); dazu([oben, .9], b, a2, b2); dazu([oben, 1], a2, m, b2); }
  const form = new T.BufferGeometry(); form.setAttribute('position', new T.Float32BufferAttribute(p, 3)); form.setAttribute('color', new T.Float32BufferAttribute(c, 3)); form.computeVertexNormals();
  g.add(new Bauer().teil(form).fertig({ schatten: false }));
  if (nah) {
    const b = new Bauer(), stein = flach(new T.IcosahedronGeometry(1, 0));
    for (let i = 0; i < 5; i++) { const w = zufall(i + 300) * 6.28, q = 1.05 + zufall(i + 310) * .35, s = .5 + zufall(i + 320) * 1.3; b.teil(stein, fels, [Math.cos(w) * r * q * .8, -tief * (.45 + zufall(i + 330) * .4), Math.sin(w) * r * q * .8], [i, i * 2, 0], [s, s * 1.5, s]); }
    for (let i = 0; i < 7; i++) { const w = zufall(i + 400) * 6.28, s = .25 + zufall(i + 420) * .45; b.teil(stein, '#C9BFA5', [Math.cos(w) * umriss(w) * .9, s * .4, Math.sin(w) * umriss(w) * .9], [i, i, 0], [s, s * .8, s]); }
    schmuck?.(b, zufall); g.add(b.fertig());
    const st = [];
    for (let i = 0; i < 60; i++) { const w = zufall(i) * 6.28, q = Math.sqrt(zufall(i + 99)) * .92 * umriss(w), a = Math.cos(w) * q, e = Math.sin(w) * q;
      for (const o of [-.16, 0, .16]) st.push(a + o, .02, e, a + o * 2.2, .4 + zufall(i + o) * .3, e); }
    const sf = new T.BufferGeometry(); sf.setAttribute('position', new T.Float32BufferAttribute(st, 3)); g.add(new T.LineSegments(sf, new T.LineBasicMaterial({ color: '#465C2C' })));
  }
  return { gruppe: g, x, y, z, r, tief, umriss, abstand(px, pz) { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz); return { d, rand: umriss(Math.atan2(dz, dx)) }; } };
}

export function baueBeet(reihen, spalten) {
  const b = new Bauer(), br = spalten * 2.1 + .8, l = reihen * 2.1 + .8, plaetze = [];
  b.teil(kasten(br, .5, l), FARBE.erde, [0, .12, 0]);
  for (const s of [-1, 1]) b.teil(kasten(br + .5, .5, .25), FARBE.holz, [0, .22, s * l / 2]).teil(kasten(.25, .5, l + .2), FARBE.holz, [s * br / 2, .22, 0]);
  for (let i = 0; i < reihen; i++) for (let j = 0; j < spalten; j++) { const x = (j - (spalten - 1) / 2) * 2.1, z = (i - (reihen - 1) / 2) * 2.1; b.ohne(zyl(.42, .42, .06, 12), '#3E2A1D', [x, .37, z]); plaetze.push([x, z]); }
  const g = b.fertig(); return { gruppe: g, plaetze };
}
export function baueKiste() {
  const b = new Bauer().teil(kasten(3.6, .2, 3), FARBE.erde, [0, .1, 0]);
  for (const s of [-1, 1]) for (const h of [.42, 1.0, 1.42]) { const d = h > 1.2 ? .18 : .5; b.teil(kasten(3.7, d, .18), FARBE.holz, [0, h, s * 1.42]).teil(kasten(.18, d, 2.9), FARBE.holz, [s * 1.76, h, 0]); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) b.teil(kasten(.28, 1.7, .28), FARBE.erde, [s * 1.76, .85, t * 1.42]);
  const g = new T.Group(); g.add(b.fertig());
  const inhalt = []; for (let i = 0; i < 6; i++) { const m = baueMoehre(); m.position.set((i % 3 - 1) * .95, 1.75, i < 3 ? -.6 : .6); m.rotation.set(.25 * (i % 2 ? 1 : -1), i, .3 * (i % 3 - 1)); m.visible = false; g.add(m); inhalt.push(m); }
  return { gruppe: g, inhalt };
}
// Windschiefer Baum, Windrad, Feuerschale, Fackel
export function baum(b, x, z, s, neig = .35) {
  b.teil(zyl(.22, .4, 3, 7), FARBE.erde, [x + neig * 1.2 * s, 1.4 * s, z], [0, 0, -neig], s);
  const laub = flach(new T.IcosahedronGeometry(1, 1)); for (const [a, h, q, f] of [[1.6, 3.4, 1.5, FARBE.gras], [2.9, 3.7, 1.15, FARBE.grasDunkel], [2.2, 4.3, 1.1, '#93AC5C']]) b.teil(laub, f, [x + a * neig * 2.4 * s, h * s, z + (h % 1 - .5) * s], [a, h, 0], [q * 1.3 * s, q * .85 * s, q * s]);
}
export function baueWindrad() {
  const g = new Bauer().teil(zyl(.22, .42, 7, 8), FARBE.holz, [0, 3.5, 0]).teil(KU, FARBE.gelb, [0, 7, .55], [], .4).fertig(), b = new Bauer();
  for (let i = 0; i < 6; i++) { const w = i / 6 * 6.2832; b.teil(flach(kasten(1.1, 2.5, .08)), i % 2 ? FARBE.hell : FARBE.haut, [Math.sin(w) * 1.7, Math.cos(w) * 1.7, 0], [0, .45, -w]); }
  const rad = b.fertig(); rad.position.set(0, 7, .35); g.add(rad); return { gruppe: g, rad };
}
export function baueSchale() { const g = new Bauer().teil(zyl(2, 1.1, 1.1, 10), '#6E6259', [0, 1.35, 0]).teil(zyl(.6, 1.3, .9, 8), '#5A5049', [0, .45, 0]).ohne(zyl(1.75, 1.75, .1, 10), FARBE.moehre, [0, 1.92, 0]).fertig(), f = baueFlamme(); f.scale.setScalar(2.1); f.position.y = 1.8; g.add(f); return { gruppe: g, flamme: f }; }
export function baueFackel() { const g = new Bauer().teil(zyl(.16, .24, 3, 7), FARBE.erde, [0, 1.5, 0]).teil(zyl(.55, .28, .6, 8), '#6E6259', [0, 3.1, 0]).fertig(), f = baueFlamme(); f.position.y = 3.3; f.visible = false; g.add(f); return { gruppe: g, flamme: f }; }

// ---------- Mensch aus der Unterwelt ----------
export function baueMensch() {
  const g = new T.Group(), m = new T.Group(); g.add(m);
  const fels = new Bauer().teil(flach(kegel(4.4, 8, 9)), FARBE.dunkel, [0, -4, 0], [Math.PI, 0, 0]);
  for (let i = 0; i < 9; i++) { const w = i / 9 * 6.28, h = 1.2 + (i * 7 % 4) * .45; fels.teil(flach(kegel(.55, h * 2, 5)), i % 2 ? FARBE.dunkel : '#5C343C', [Math.sin(w) * 3.7, h * .4, Math.cos(w) * 3.7], [Math.cos(w) * .35, 0, -Math.sin(w) * .35]); }
  g.add(fels.fertig({ schatten: false }));
  const mantel = new T.CylinderGeometry(.95, 2.8, 5.3, 18, 3, true), mp = mantel.attributes.position;
  for (let i = 0; i < mp.count; i++) { const w = Math.atan2(mp.getX(i), mp.getZ(i)), tiefe = (2.65 - mp.getY(i)) / 5.3, falte = 1 + Math.cos(w * 9) * .07 * tiefe; mp.setX(i, mp.getX(i) * falte); mp.setZ(i, mp.getZ(i) * falte); if (tiefe > .95 && Math.cos(w * 9) < 0) mp.setY(i, mp.getY(i) + .55); }
  const leib = new Bauer().teil(flach(mantel), FARBE.dunkel, [0, 2.7, .35]).teil(zyl(.85, 1.2, 4.7, 10), FARBE.tinte, [0, 2.6, -.7]).teil(kasten(2.2, .38, 1.1), FARBE.gefahr, [0, 2.75, -1.2]).teil(kasten(.6, .6, .3), FARBE.hell, [0, 2.75, -1.75]);
  for (let i = 0; i < 4; i++) leib.ohne(KUK, FARBE.hell, [0, 3.4 + i * .42, -1.52 + i * .07], [], .1);
  for (const s of [-1, 1]) leib.teil(KU, FARBE.dunkel, [s * 1.0, 4.95, -.1], [], [.75, .55, .8]).teil(flach(kegel(.28, 1.1, 5)), FARBE.gefahr, [s * 1.45, 5.45, -.1], [0, 0, -s * .5]);
  m.add(leib.fertig());
  const kragen = new Bauer(); for (let i = 0; i < 9; i++) { const w = (i / 8 - .5) * 3.7; kragen.teil(flach(kegel(.52, 2.1, 4)), i % 2 ? FARBE.gefahr : '#B23A27', [Math.sin(w) * 1.25, 5.9, .1 + Math.cos(w) * 1.15], [Math.cos(w) * .4, 0, -Math.sin(w) * .4], [1, 1, .6]); } m.add(kragen.fertig());
  const ko = new Bauer().teil(kugel(14, 10), FARBE.mensch, [0, 0, 0], [], [.88, 1.02, .9]).teil(new T.SphereGeometry(1, 14, 7, 0, 6.3, 0, 1.45), FARBE.tinte, [0, .1, .13], [.2, 0, 0], [1, 1.02, .98]).teil(kegel(.17, .55, 6), '#DDA67B', [0, -.08, -.98], [-1.9, 0, 0])
    .teil(kegel(.4, 1.5, 8), FARBE.tinte, [0, -1.1, -.62], [Math.PI + .15, 0, 0]);
  for (const s of [-1, 1]) ko.ohne(KUK, FARBE.hell, [s * .34, .1, -.78], [], [.2, .15, .12]).ohne(KUK, FARBE.gefahr, [s * .33, .1, -.88], [], .09).ohne(kasten(.52, .13, .16), FARBE.tinte, [s * .36, .34, -.86], [0, 0, s * .42]).teil(kegel(.12, .75, 5), FARBE.tinte, [s * .38, -.38, -.86], [0, 0, s * 1.2]);
  for (let i = 0; i < 9; i++) { const w = i / 9 * 6.283; ko.teil(flach(kegel(.2, i % 2 ? .6 : 1.05, 4)), FARBE.gefahr, [Math.sin(w) * .74, 1.02, Math.cos(w) * .74 + .1]); }
  const kopf = ko.fertig(); kopf.position.set(0, 6.4, -.2); m.add(kopf);
  const arme = [-1, 1].map(s => { const b = new Bauer().teil(zyl(.4, .78, 2.5, 9), FARBE.dunkel, [0, -1.2, 0]).teil(KU, FARBE.mensch, [0, -2.65, 0], [], .36); for (const f of [-1, 0, 1]) b.teil(zyl(.09, .07, .5, 5), FARBE.mensch, [f * .2, -3.0, -.08], [.2, 0, -f * .2]); const a = b.fertig(); a.position.set(s * 1.15, 4.85, -.3); m.add(a); return a; });
  const schild = new T.Mesh(new T.IcosahedronGeometry(6.6, 1), new T.MeshBasicMaterial({ color: FARBE.gefahr, wireframe: true })); schild.position.y = 3.5; g.add(schild);
  return { gruppe: g, mensch: m, kopf, arme, schild };
}

export function wolkenmeer(anzahl) {
  const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshToonMaterial({ color: '#F6F3E6' }), anzahl), o = new T.Object3D();
  for (let i = 0; i < anzahl; i++) {
    const w = i * 2.39996, q = Math.sqrt(i / anzahl) * 240, s = 14 + (Math.sin(i * 3.7) + 1) * 7;
    o.position.set(-15 + Math.cos(w) * q, -48 + Math.sin(i * 7.3) * 3, -65 + Math.sin(w) * q); o.scale.set(s, s * .42, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  }
  m.frustumCulled = false; return m;
}
export function voegel(n) {
  const g = new T.BufferGeometry(), a = new Float32Array(n * 12), A = new T.BufferAttribute(a, 3); g.setAttribute('position', A);
  const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: FARBE.tinte })); m.frustumCulled = false; m.nah = p => { for (let i = 0; i < n; i++) if (Math.hypot(a[i * 12 + 3] - p.x, a[i * 12 + 4] - p.y, a[i * 12 + 5] - p.z) < 5) return true; return false; };
  m.fliege = t => { for (let i = 0; i < n; i++) { const w = t * .09 + i * .16 + (i > 3 ? 2.4 : 0), R = 58 + (i % 4) * 5, x = -15 + Math.cos(w) * R, z = -65 + Math.sin(w) * R, y = 26 + (i % 3) * 2 + Math.sin(t + i) * 1.5, f = Math.sin(t * 6 + i * 1.3) * .7 + .25, c = Math.cos(w), s = Math.sin(w); a.set([x + c * 1.3, y + f, z + s * 1.3, x, y, z, x, y, z, x - c * 1.3, y + f, z - s * 1.3], i * 12); } A.needsUpdate = true; };
  return m;
}
