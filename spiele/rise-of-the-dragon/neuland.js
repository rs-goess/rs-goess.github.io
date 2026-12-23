// Modelle für Sturminsel, Eisinsel, Höhle und die Sterne im freien Flug.
import * as T from './three.module.js?v=272bb4f5';
import { FARBE, Bauer, tintenStoff, flach, kugel, leucht, baueMoehre } from './bau.js?v=272bb4f5';

const KU = kugel(), zyl = (o, u, h, n = 8) => new T.CylinderGeometry(o, u, h, n), kegel = (r, h, n = 6) => new T.ConeGeometry(r, h, n), kasten = (x, y, z) => new T.BoxGeometry(x, y, z);
const fest = i => { const v = Math.sin(i * 91.7 + 4.1) * 43758.5; return v - Math.floor(v); };

// ---------- Sturmvogel, blickt nach -Z ----------
export function baueSturmvogel(farbe) {
  const g = new Bauer().teil(KU, farbe, [0, 0, 0], [], [.55, .5, 1.1]).teil(KU, farbe, [0, .32, -1.05], [], .42).teil(kegel(.18, .6, 6), FARBE.gelb, [0, .26, -1.6], [-Math.PI / 2, 0, 0]).teil(KU, FARBE.hell, [0, -.14, -.2], [], [.45, .4, .85])
    .teil(flach(kasten(.9, .08, .9)), farbe, [0, .08, 1.35], [-.12, 0, 0]).ohne(KU, FARBE.tinte, [.27, .42, -1.32], [], .08).ohne(KU, FARBE.tinte, [-.27, .42, -1.32], [], .08).teil(kegel(.12, .5, 5), FARBE.gefahr, [0, .78, -.9], [.7, 0, 0]).fertig();
  const fluegel = [-1, 1].map(s => { const f = new Bauer().teil(flach(kasten(1.7, .1, 1)), farbe, [s * .95, 0, 0]).teil(flach(kasten(1.2, .08, .65)), FARBE.tinte, [s * 2.25, 0, .16], [0, s * -.18, 0]).fertig(); f.position.set(s * .35, .18, -.1); g.add(f); return f; });
  g.scale.setScalar(1.5); return { gruppe: g, schlage(p, a = .75) { fluegel.forEach((f, i) => f.rotation.z = (i ? 1 : -1) * (Math.sin(p) * a + .12)); }, sitze() { fluegel.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * 1.25); } };
}
export function baueNest() {
  const b = new Bauer(); for (let i = 0; i < 30; i++) { const w = i / 30 * 6.283, h = .3 + fest(i) * .7; b.teil(zyl(.11, .13, 3.2, 5), i % 3 ? FARBE.holz : FARBE.erde, [Math.sin(w) * 2.9, h, Math.cos(w) * 2.9], [Math.PI / 2 + fest(i + 40) * .4 - .2, 0, -w + Math.PI / 2 + fest(i + 80) * .5], 1); }
  b.teil(zyl(2.8, 2.6, .35, 14), FARBE.erde, [0, .15, 0]); return b.fertig();
}

// ---------- Eisinsel: zwei Mauerringe um eine eingefrorene Riesenmöhre ----------
// Helle Blöcke schmelzen, dunkle nie.
export function baueEis() {
  const g = new T.Group(), fest_ = new Bauer(), bloecke = [], wandStoff = tintenStoff({ vertexColors: true });
  for (const [ring, R, n, breit, hoch, weich] of [[0, 12, 14, 5.4, 3.1, [2, 6, 10]], [1, 5.6, 8, 4.5, 3.5, [2, 7]]]) for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2, ort = [Math.cos(w) * R, 0, Math.sin(w) * R], dreh = Math.PI / 2 - w, b = { ring, R, w, halb: Math.PI / n, weich: weich.includes(i), hp: 2, weg: 0, x: ort[0], z: ort[2] };
    if (b.weich) { b.m = new Bauer().teil(kasten(breit, hoch, 1.3), '#D9F2F7', [0, hoch / 2, 0]).teil(kasten(breit * .55, .3, 1.36), '#FFFFFF', [-.5, hoch * .72, 0], [0, 0, .5]).teil(kasten(breit * .35, .22, 1.36), '#FFFFFF', [.9, hoch * .4, 0], [0, 0, .5]).fertig({ stoff: wandStoff }); b.m.position.set(...ort); b.m.rotation.y = dreh; g.add(b.m); }
    else { const h = hoch * (1 + fest(i + ring * 20) * .45); fest_.teil(kasten(breit, h, 1.5), '#6E9FBE', [ort[0], h / 2, ort[2]], [0, dreh, 0]).teil(flach(kegel(1, 1.5, 5)), '#A9CFE0', [ort[0], h + .5, ort[2]], [0, i, 0]); }
    bloecke.push(b);
  }
  g.add(fest_.fertig());
  const moehre = baueMoehre(); moehre.scale.setScalar(2.6); moehre.position.y = 3.6; g.add(moehre);
  const kern = new Bauer().teil(flach(new T.IcosahedronGeometry(2.6, 1)), '#BFE6F2', [0, 2.1, 0], [], [1, 1.05, 1]).fertig({ stoff: tintenStoff({ transparent: true, opacity: .5, depthWrite: false }), schatten: false }); g.add(kern);
  return { gruppe: g, bloecke, moehre, kern };
}
export function eisZapfen(b, zufall, umriss) {
  for (let i = 0; i < 16; i++) { const w = i / 16 * 6.283 + zufall(i + 600) * .3, r = umriss(w) * (.9 + zufall(i + 620) * .06), s = .5 + zufall(i + 640) * .9; b.teil(flach(kegel(.5 * s, 2.2 * s, 5)), i % 3 ? '#A9CFE0' : '#D9F2F7', [Math.cos(w) * r, .8 * s, Math.sin(w) * r], [zufall(i) * .4, 0, zufall(i + 9) * .4 - .2]); }
}

// ---------- Höhle: Eingang auf der Insel, der dunkle Raum liegt weit unter der Welt ----------
export function hoehlenTor(b) {
  const stein = flach(new T.IcosahedronGeometry(1, 0));
  for (let i = 0; i < 9; i++) { const w = i / 8 * Math.PI, s = 1.7 + fest(i + 5) * .6; b.teil(stein, i % 2 ? '#7C7280' : '#6D6470', [Math.cos(w) * 4, Math.sin(w) * 4.6 + .4, -7.5], [i, i * 2, 0], [s, s, s * 1.5]); }
  for (let i = 0; i < 6; i++) b.teil(stein, '#6D6470', [(i - 2.5) * 2, 2 + fest(i) * 2, -10.2], [i, 0, i], 2.5);
  b.ohne(new T.CircleGeometry(3.9, 18), '#15121C', [0, 2.2, -8.1]);
}
export const KRISTALLE = [[-17, -13], [16, -17], [-20, 9], [20, 7], [0, -3]];
export function baueHoehle(x, z) {
  const R = 27, g = new T.Group(), hindernisse = []; g.position.set(x, -400, z); g.visible = false;
  const boden = new Bauer(), form = new T.CircleGeometry(R + 1, 40).rotateX(-Math.PI / 2); boden.ohne(form, '#6B6068');
  for (let i = 0; i < 46; i++) { const w = fest(i + 11) * 6.283, r = Math.sqrt(fest(i + 60)) * R; boden.ohne(flach(new T.IcosahedronGeometry(1, 0)), '#7F7480', [Math.cos(w) * r, .03, Math.sin(w) * r], [0, i, 0], [.5 + fest(i) * .8, .12, .5]); }
  const waende = Array.from({ length: 12 }, () => new Bauer());   // Wand in Stücken, damit die vor der Kamera verschwinden können
  for (let i = 0; i < 48; i++) { const w = i / 48 * 6.283, s = 2 + fest(i + 130) * 1.6; waende[i >> 2].teil(flach(kegel(s, 7 + fest(i + 140) * 6, 5)), i % 2 ? '#5D5460' : '#6D6470', [Math.cos(w) * (R + 1.5), 2.5, Math.sin(w) * (R + 1.5)], [0, i, 0]); }
  let n = 0; for (let i = 0; n < 19 && i < 90; i++) {   // Tropfsteine, frei bleiben Eingang und Kristalle
    const w = fest(i + 200) * 6.283, r = 4 + fest(i + 260) * 19, a = Math.cos(w) * r, c = Math.sin(w) * r, s = 1 + fest(i + 300) * .8;
    if (Math.hypot(a, c - 21) < 7 || KRISTALLE.some(([kx, kz]) => Math.hypot(a - kx, c - kz) < 5.2) || hindernisse.some(([hx, hz]) => Math.hypot(a - hx, c - hz) < 6.4)) continue; n++;
    boden.teil(flach(kegel(1.15 * s, 5.5 * s, 7)), '#8A7D88', [a, 2.6 * s, c], [0, i, .06]).teil(flach(kegel(.7 * s, 2.4 * s, 6)), '#7C7280', [a + s, 1.1 * s, c + .5], [0, i, -.1]); hindernisse.push([a, c, 1.5 * s + .9]);
  }
  g.add(boden.fertig({ schatten: false })); const wand = waende.map((b, i) => { const m = b.fertig({ schatten: false }), w = (i + .4) / 12 * 6.283; g.add(m); return { m, x: x + Math.cos(w) * R, z: z + Math.sin(w) * R }; });
  const hell = new T.MeshBasicMaterial({ color: '#8FF0E4', fog: false }), matt = new T.MeshBasicMaterial({ color: '#4C5F6B' });
  const kristalle = KRISTALLE.map(([a, c], i) => {
    const k = new Bauer(); for (let j = 0; j < 5; j++) k.teil(flach(kegel(.42, 1.6 + fest(i * 5 + j) * 1.6, 5)), '#fff', [Math.cos(j * 1.26) * .55 * (j ? 1 : 0), 1, Math.sin(j * 1.26) * .55 * (j ? 1 : 0)], [Math.sin(j * 1.26) * .35, 0, -Math.cos(j * 1.26) * .35]);
    const m = k.fertig({ stoff: matt, schatten: false }); m.position.set(a, 0, c); g.add(m); hindernisse.push([a, c, 1.8]);
    const funkel = new T.Mesh(new T.OctahedronGeometry(.35), hell); funkel.position.set(a, 3.2, c); g.add(funkel);
    return { m, funkel, an: false, ort: new T.Vector3(x + a, -400, z + c), setze(an) { this.an = an; m.material = an ? hell : matt; } };
  });
  return { gruppe: g, x, y: -400, z, r: R, tief: 5, kristalle, wand, hindernisse: hindernisse.map(([a, c, r]) => [x + a, z + c, r]), umriss: () => R, abstand(px, pz) { return { d: Math.hypot(px - x, pz - z), rand: R }; } };
}

// ---------- 20 Sterne für den freien Flug ----------
export function baueSterne(orte) {
  const f = new T.Shape(); for (let i = 0; i < 10; i++) { const w = i / 10 * 6.283, r = i % 2 ? .62 : 1.4; f[i ? 'lineTo' : 'moveTo'](Math.sin(w) * r, Math.cos(w) * r); }
  const g = new T.ExtrudeGeometry(f, { depth: .4, bevelEnabled: false }).translate(0, 0, -.2), innen = new T.InstancedMesh(g, leucht(FARBE.gelb), orte.length), aussen = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: FARBE.tinte, side: T.BackSide }), orte.length), o = new T.Object3D(), m = new T.Group();
  innen.frustumCulled = aussen.frustumCulled = false; m.add(innen, aussen);
  m.zeige = (t, da) => orte.forEach((p, i) => { o.position.copy(p); o.position.y += Math.sin(t * 2 + i) * .3; o.rotation.y = t * 1.6 + i; o.scale.setScalar(da(i) ? 1.15 : 0); o.updateMatrix(); innen.setMatrixAt(i, o.matrix); o.scale.multiplyScalar(1.16); o.updateMatrix(); aussen.setMatrixAt(i, o.matrix); innen.instanceMatrix.needsUpdate = aussen.instanceMatrix.needsUpdate = true; });
  return m;
}
