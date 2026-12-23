// Alle Modelle entstehen hier aus einfachen Formen, Farbe steckt in den Eckpunkten.
import * as THREE from './three.module.js?v=c86dfd12';

export const STIL = {
  himmel: 0xcfe0dc, gras: 0x8d9f5c, baum: 0x5f7f3a, stamm: 0x5a4433, holz: 0xc79a5b, holzhell: 0xddb878,
  gefahr: 0xc8372d, gold: 0xe3b23c, dunkel: 0x2b2a28, papier: 0xf3eee2, blech: 0xb8bcb8, glas: 0x9fb9bb
};
export const RAEDER = [
  { name: 'Schnecke', top: 90, preis: 0, farbe: 0xe9dfc4, ton: 62, blatt: '#f3eee2', schrift: '#2b2a28' },
  { name: 'Förster', top: 130, preis: 300, farbe: 0x2f5d46, ton: 50, blatt: '#f3eee2', schrift: '#2f5d46' },
  { name: 'Kapitän', top: 180, preis: 900, farbe: 0x2b4f86, ton: 56, blatt: '#2b2a28', schrift: '#f3eee2' },
  { name: 'Hornisse', top: 240, preis: 2500, farbe: 0x34302d, ton: 72, blatt: '#2b2a28', schrift: '#e3b23c' }
];
export const RAMPE = { lang: 5, hoch: 1.1, halb: 1.2 };
const PI = Math.PI;

// Mischt Teile zu einer einzigen Form: ein Zeichenaufruf je Modell
class Bau {
  p = []; n = []; c = [];
  dazu(form, farbe, ort = [0, 0, 0], mass = [1, 1, 1], dreh = [0, 0, 0], korn = 0) {
    const g = form.index ? form.toNonIndexed() : form.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...ort), new THREE.Quaternion().setFromEuler(new THREE.Euler(...dreh)), new THREE.Vector3(...mass)));
    const a = g.attributes.position.array, f = new THREE.Color(farbe);
    this.p.push(a); this.n.push(g.attributes.normal.array);
    for (let i = 0; i < a.length; i += 9) {
      const h = 1 + (Math.random() - .5) * korn;
      for (let k = 0; k < 3; k++) this.c.push(f.r * h, f.g * h, f.b * h);
    }
    return this;
  }
  stab(von, bis, dicke, farbe, dicke2 = dicke) {
    const a = new THREE.Vector3(...von), b = new THREE.Vector3(...bis), d = b.clone().sub(a);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    return this.dazu(new THREE.CylinderGeometry(dicke2, dicke, d.length(), 8), farbe, a.add(b).multiplyScalar(.5).toArray(), [1, 1, 1], [e.x, e.y, e.z]);
  }
  rohr(punkte, dicke, farbe) {
    return this.dazu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map(p => new THREE.Vector3(...p))), 14, dicke, 7), farbe);
  }
  fertig() {
    const g = new THREE.BufferGeometry(), platt = l => { const r = new Float32Array(l.reduce((s, a) => s + a.length, 0)); let i = 0; for (const a of l) { r.set(a, i); i += a.length; } return r; };
    g.setAttribute('position', new THREE.BufferAttribute(platt(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(platt(this.n), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    return g;
  }
}
const kasten = new THREE.BoxGeometry(1, 1, 1), walze = new THREE.CylinderGeometry(1, 1, 1, 16), kugel = new THREE.SphereGeometry(1, 14, 10);

// Seitenansicht als Platte mit runder Kante, mittig um z = 0
function platte(punkte, dick, kante = .04, rund = true) {
  const v = punkte.map(p => new THREE.Vector2(...p)), s = new THREE.Shape(rund ? new THREE.CatmullRomCurve3(v.map(p => new THREE.Vector3(p.x, p.y, 0)), true).getPoints(28).map(p => new THREE.Vector2(p.x, p.y)) : v);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, dick - 2 * kante), bevelSize: kante, bevelThickness: kante, bevelSegments: 3, curveSegments: 8 });
  return g.translate(0, 0, -dick / 2 + kante);
}
const rechteck = (b, h, r) => [[-b + r, -h], [b - r, -h], [b, -h + r], [b, h - r], [b - r, h], [-b + r, h], [-b, h - r], [-b, -h + r]];

// Schaumflocken: Kugel mit Beulen
function flocke(fein, beulen) {
  const g = new THREE.IcosahedronGeometry(1, fein), a = g.attributes.position, v = new THREE.Vector3();
  const b = Array.from({ length: beulen }, () => new THREE.Vector3().randomDirection());
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i).normalize();
    let r = .82;
    for (const x of b) r += Math.max(0, v.dot(x) - .68) * .9;
    r += (Math.abs(Math.sin(Math.round(v.x * 99) * 12.98 + Math.round(v.y * 99) * 78.2 + Math.round(v.z * 99) * 37.7) * 43758) % 1) * .1;
    a.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  g.computeVertexNormals();
  return g;
}

export function baeume() {
  const laub = new Bau().stab([0, 0, 0], [0, 1.7, 0], .13, STIL.stamm, .08)
    .stab([0, 1.2, 0], [.5, 2.2, .1], .05, STIL.stamm).stab([0, 1.1, 0], [-.45, 2, -.1], .05, STIL.stamm)
    .dazu(flocke(2, 9), 0xffffff, [0, 2.9, 0], [1.6, 1.45, 1.6], [0, 0, 0], .5).dazu(walze, STIL.gras, [0, .02, 0], [.45, .1, .45]);
  const tanne = new Bau().stab([0, 0, 0], [0, 4.7, 0], .1, STIL.stamm, .03);
  for (let i = 0; i < 5; i++) {
    const g = new THREE.ConeGeometry(1.35 - i * .22, 1.35, 11, 1, true).toNonIndexed(), a = g.attributes.position;
    for (let k = 0; k < a.count; k++) if (a.getY(k) < 0) { const w = Math.round(Math.atan2(a.getX(k), a.getZ(k)) * 5), z = w % 2 ? 1.12 : .85; a.setX(k, a.getX(k) * z); a.setZ(k, a.getZ(k) * z); }
    g.computeVertexNormals();
    tanne.dazu(g, 0xffffff, [0, 1.2 + i * .78, 0], [1, 1, 1], [0, i, 0], .4);
  }
  const busch = new Bau().dazu(flocke(1, 6), 0xffffff, [0, .45, 0], [.95, .65, .95], [0, 0, 0], .5);
  return [laub.fertig(), tanne.fertig(), busch.fertig()];
}
export function wolke() {
  const b = new Bau();
  for (const [x, y, z, r] of [[0, 0, 0, 3], [2.9, -.4, .3, 2.2], [-2.8, -.5, -.2, 2.3], [.9, 1.1, -.5, 2.1]]) b.dazu(flocke(1, 7), 0xffffff, [x, y, z], [r, r * .7, r], [0, 0, 0], .08);
  return b.stab([0, 1, 0], [0, 45, 0], .035, 0x9aa5a2).fertig();
}
export function haus(wand, dach) {
  const b = new Bau().dazu(platte([[-2.4, 0], [2.4, 0], [2.4, 2.6], [0, 4.6], [-2.4, 2.6]], 6, .03, false), wand);
  for (const s of [-1, 1]) {
    b.dazu(kasten, dach, [s * 1.35, 3.75, 0], [3.5, .16, 6.6], [0, 0, -s * .695]);
    for (const z of [-1.7, 0, 1.7]) b.dazu(kasten, STIL.papier, [s * 2.42, 1.5, z], [.06, 1.1, .9]).dazu(kasten, 0x51666a, [s * 2.45, 1.5, z], [.06, .9, .7]);
    for (const x of [-1.2, 1.2]) b.dazu(kasten, 0x51666a, [x, 1.5, s * 3.02], [.7, .9, .06]);
    b.dazu(kasten, STIL.stamm, [0, .9, s * 3.02], [.8, 1.8, .06]);
  }
  return b.dazu(kasten, 0x9a5b48, [1, 4.5, 1.4], [.5, 1.5, .5]).dazu(kasten, STIL.gras, [0, 0, 0], [6, .12, 8]).fertig();
}
export const pfosten = () => new Bau().dazu(kasten, STIL.papier, [0, .5, 0], [.13, 1, .1]).dazu(kasten, STIL.dunkel, [0, .78, 0], [.14, .2, .11]).fertig();

// ---------- Hindernisse: { form, blank, halb, lang, hoch } ----------
function kiste() {
  const b = new Bau();
  const eine = (x, z, g, w) => {
    const t = new Bau(), L = STIL.holzhell, D = 0xb48650;
    t.dazu(kasten, 0x6d5133, [0, .5, 0], [.86, .86, .86]);
    for (let i = 0; i < 5; i++) {
      const y = .1 + i * .2, f = i % 2 ? L : STIL.holz;
      for (const s of [-1, 1]) t.dazu(kasten, f, [0, y, s * .46], [1, .165, .07]).dazu(kasten, f, [s * .46, y, 0], [.07, .165, .9]);
      t.dazu(kasten, f, [-.4 + i * .2, 1, 0], [.165, .06, 1]);
    }
    for (const s of [-1, 1]) for (const u of [-1, 1]) t.dazu(kasten, D, [s * .45, .5, u * .51], [.12, 1, .05]);
    for (const u of [-1, 1]) t.dazu(kasten, D, [0, .5, u * .51], [.1, 1.12, .05], [0, 0, .7]);
    t.dazu(kasten, STIL.gefahr, [0, .5, 0], [1.03, .2, 1.1]);
    b.dazu(teilForm(t), 0xffffff, [x, 0, z], [g, g, g], [0, w, 0]);
    b.c.splice(-t.c.length, t.c.length, ...t.c);
  };
  eine(-.52, 0, 1, .06); eine(.54, .1, .92, -.16);
  return { form: b.fertig(), halb: 1, lang: .6, hoch: 1 };
}
const teilForm = b => { const g = b.fertig(); g.deleteAttribute('color'); return g; };

function ast() {
  const b = new Bau();
  b.rohr([[-2.9, .22, .1], [-1.4, .34, -.12], [0, .27, .08], [1.5, .38, -.05], [2.9, .24, .1]], .22, 0x6b5138);
  for (const [x, dx, h, z] of [[-2, -.6, .8, .3], [-.9, .5, .75, -.4], [.7, .6, .9, .35], [1.9, .5, .7, -.4], [2.3, .7, .5, .3]]) {
    b.stab([x, .3, 0], [x + dx, .3 + h * .6, z], .08, 0x6b5138, .03);
    b.dazu(flocke(1, 5), 0xa58a3f, [x + dx, .32 + h * .62, z], [.34, .26, .34], [0, 0, 0], .5);
  }
  for (const x of [-1.5, -.1, 1.25]) b.dazu(walze, STIL.gefahr, [x, .32, 0], [.28, .26, .28], [0, 0, PI / 2]).dazu(walze, STIL.papier, [x + .2, .32, 0], [.27, .14, .27], [0, 0, PI / 2]);
  return { form: b.fertig(), halb: 2.8, lang: .4, hoch: .7 };
}
// Blechauto nach der Randskizze: hoher Kasten, eckige Scheinwerfer, Grill, kurze Räder. Front zeigt nach +z.
function auto(klein) {
  const b = new Bau(), R = STIL.gefahr, P = STIL.papier;
  const seite = klein ? [[-1.8, .45], [1.8, .45], [1.8, 1.05], [.95, 1.18], [.55, 1.85], [-1.45, 1.85], [-1.75, 1.15]] : [[-1.8, .42], [1.8, .42], [1.82, 1.2], [1.66, 2.12], [-1.8, 2.12]];
  b.dazu(platte(seite, 2, .1, false), R, [0, 0, 0], [1, 1, 1], [0, -PI / 2, 0]);
  b.dazu(kasten, P, [0, klein ? 1.02 : 1.2, klein ? 0 : -.02], [2.02, .09, 3.45]);
  if (klein) {
    b.dazu(kasten, STIL.glas, [0, 1.5, .8], [1.55, .5, .05], [-.54, 0, 0]).dazu(kasten, STIL.glas, [0, 1.5, -1.62], [1.5, .42, .05], [.4, 0, 0]);
    for (const s of [-1, 1]) for (const z of [-.95, .02]) b.dazu(kasten, STIL.glas, [s * 1, 1.5, z], [.04, .42, .8]);
  } else {
    b.dazu(kasten, STIL.glas, [0, 1.68, 1.77], [1.6, .6, .05], [-.17, 0, 0]).dazu(kasten, STIL.glas, [0, 1.65, -1.82], [1.4, .5, .05]);
    for (const s of [-1, 1]) for (const z of [-1.2, -.3, .6]) b.dazu(kasten, STIL.glas, [s * 1, 1.66, z], [.04, .5, .72]);
    b.dazu(kasten, P, [0, 2.15, 0], [1.75, .06, 3.2]);
  }
  b.dazu(kasten, STIL.blech, [0, .48, 1.86], [2.06, .13, .12]).dazu(kasten, STIL.blech, [0, .48, -1.86], [2.06, .13, .12]);
  b.dazu(kasten, STIL.dunkel, [0, .8, 1.83], [.7, .26, .06]);
  for (let i = 0; i < 3; i++) b.dazu(kasten, STIL.blech, [0, .72 + i * .08, 1.86], [.72, .025, .05]);
  for (const s of [-1, 1]) {
    b.dazu(kasten, STIL.blech, [s * .7, .8, 1.83], [.4, .34, .07]).dazu(kasten, 0xfff2c4, [s * .7, .8, 1.86], [.31, .25, .07]);
    b.dazu(kasten, STIL.gold, [s * .74, .8, -1.84], [.28, .2, .07]);
    for (const z of [-1.1, 1.1]) b.dazu(walze, STIL.dunkel, [s * .82, .32, z], [.32, .26, .32], [0, 0, PI / 2]).dazu(walze, STIL.blech, [s * .85, .32, z], [.17, .25, .17], [0, 0, PI / 2]);
  }
  return { form: b.fertig(), blank: true, halb: 1, lang: 1.8, hoch: 1.9 };
}
export const schluessel = () => new Bau().stab([0, 0, 0], [0, 0, -.4], .05, STIL.gold)
  .dazu(new THREE.TorusGeometry(.17, .05, 6, 14), STIL.gold, [.18, 0, -.45]).dazu(new THREE.TorusGeometry(.17, .05, 6, 14), STIL.gold, [-.18, 0, -.45]).fertig();
// Rampe: ein Holzlineal auf Streichhölzern
function rampe() {
  const b = new Bau(), { lang, hoch, halb } = RAMPE, w = Math.atan2(hoch, lang), l = Math.hypot(lang, hoch);
  const auf = (x, t, hoeher) => [x, t * hoch + hoeher - .06, -t * lang];
  b.dazu(kasten, STIL.holzhell, auf(0, .5, 0), [halb * 2, .12, l], [w, 0, 0]);
  for (let i = 0; i <= 40; i++) for (const s of [-1, 1]) {
    const m = i % 10 === 0 ? .5 : i % 5 === 0 ? .36 : .22;
    b.dazu(kasten, STIL.dunkel, auf(s * (halb - m / 2), .02 + i * .024, .065), [m, .015, .035], [w, 0, 0]);
  }
  for (const t of [.3, .55, .8]) for (const s of [-1, 1]) b.dazu(kasten, STIL.gold, auf(s * .24, t, .07), [.62, .02, .17], [w, s * -.6, 0]);
  b.dazu(kasten, STIL.gold, auf(0, .985, .02), [halb * 2 + .04, .16, .16], [w, 0, 0]);
  for (const s of [-1, 1]) {
    b.stab([s * (halb - .15), 0, -lang + .25], [s * (halb - .15), hoch - .1, -lang + .25], .07, STIL.holz).stab([s * (halb - .15), 0, -lang * .55], [s * (halb - .15), hoch * .5, -lang * .55], .07, STIL.holz);
  }
  b.stab([-halb + .15, .1, -lang + .25], [halb - .15, hoch - .2, -lang + .25], .06, STIL.holz);
  return { form: b.fertig() };
}
function kanister() {
  const b = new Bau();
  b.dazu(platte([[-.4, 0], [.4, 0], [.4, .95], [.22, 1.1], [-.4, 1.1]], .36, .05, false), STIL.gold, [0, .3, 0]);
  for (const s of [-1, 1]) for (const d of [-1, 1]) b.dazu(kasten, 0xc4922a, [0, .8, s * .185], [.09, .85, .03], [0, 0, d * .7]);
  for (const z of [-.09, .09]) b.rohr([[-.2, 1.4, z], [-.15, 1.55, z], [.12, 1.55, z], [.17, 1.4, z]], .035, STIL.dunkel);
  b.stab([-.32, 1.38, 0], [-.42, 1.56, 0], .09, STIL.dunkel);
  return { form: b.fertig(), blank: true, halb: .9, lang: .5, hoch: 1.5 };
}

export const bogen = () => {   // Highscore-Tor aus Streichhölzern mit Wimpeln
  const b = new Bau();
  for (const s of [-1, 1]) b.dazu(kasten, STIL.holzhell, [s * 5.6, 2.3, 0], [.2, 4.6, .2]).dazu(kugel, STIL.gold, [s * 5.6, 4.7, 0], [.22, .28, .22]);
  b.rohr([[-5.6, 4.5, 0], [-2.8, 4.1, 0], [0, 4, 0], [2.8, 4.1, 0], [5.6, 4.5, 0]], .03, STIL.dunkel);
  const wimpel = platte([[-.28, 0], [.28, 0], [0, -.7]], .03, .005, false);
  for (let i = -8; i <= 8; i++) if (Math.abs(i) > 2) b.dazu(wimpel, i % 2 ? STIL.gold : STIL.papier, [i * .62, 4 + (i * .62 / 5.6) ** 2 * .5, 0]);
  return b.fertig();
};

// ---------- Die vier Motorräder, Seitenansicht, vorn ist +x ----------
// Lacke: 0 eigene Farbe, 1 Gold, 2 Karopapier (die Linien malt der Shader in buehne.js auf genau diese Farbe)
export const LACKE = [null, 0xe0a92e, 0xf4f1e6];
// Aussehen: einmal gekauft, auf jedem Motorrad verwendbar. Ändert nur das Bild, nie das Fahren.
// ich: gilt für den Fahrer und damit auf allen Motorrädern
export const OPTIK = [
  { id: 'lack', name: 'Lack', werte: [
    { id: '', name: 'Werkslack', preis: 0 }, { id: 'himmel', name: 'Himmelblau', preis: 60, farbe: 0x5fb0d6 }, { id: 'minze', name: 'Minze', preis: 60, farbe: 0x7fcfae }, { id: 'orange', name: 'Orange', preis: 80, farbe: 0xe8782a },
    { id: 'rosa', name: 'Rosa', preis: 80, farbe: 0xee86ac }, { id: 'kirsche', name: 'Kirschrot', preis: 120, farbe: 0xb01f2e }, { id: 'lila', name: 'Lila', preis: 120, farbe: 0x7b4bab }] },
  { id: 'muster', name: 'Muster', werte: [
    { id: '', name: 'Ohne', preis: 0 }, { id: 'streifen', name: 'Rennstreifen', preis: 120, nr: 1, farbe: 0xfdfaf0 }, { id: 'flammen', name: 'Flammen', preis: 220, nr: 2, farbe: 0xffb321 }, { id: 'punkte', name: 'Punkte', preis: 160, nr: 3, farbe: 0xfdfaf0 }] },
  { id: 'felge', name: 'Felgen', werte: [
    { id: '', name: 'Ab Werk', preis: 0 }, { id: 'weiss', name: 'Weiß', preis: 80, farbe: 0xf6f4ee }, { id: 'rot', name: 'Rot', preis: 80, farbe: 0xc8372d }, { id: 'tuerkis', name: 'Türkis', preis: 80, farbe: 0x2fb5b0 }, { id: 'gold', name: 'Gold', preis: 180, farbe: 0xd9a72e }] },
  { id: 'licht', name: 'Bodenlicht', werte: [
    { id: '', name: 'Aus', preis: 0 }, { id: 'blau', name: 'Blau', preis: 250, farbe: 0x2f8cff }, { id: 'gruen', name: 'Grün', preis: 250, farbe: 0x35e06a }, { id: 'pink', name: 'Pink', preis: 250, farbe: 0xff3fa4 }] },
  { id: 'auspuff', name: 'Auspuff', werte: [
    { id: '', name: 'Normal', preis: 0 }, { id: 'feuer', name: 'Feuer', preis: 300, farbe: 0xe8782a, kruemel: [0xffcf4d, 0xe8782a, 0xffe9a8] }, { id: 'konfetti', name: 'Konfetti', preis: 400, farbe: 0xee86ac, kruemel: [0xee86ac, 0x5fb0d6, 0xffcf4d, 0x7fcfae, 0xfdfaf0] }] },
  { id: 'helm', ich: true, name: 'Helm', werte: [
    { id: '', name: 'Weiß', preis: 0, farbe: 0xf3eee2 }, { id: 'schwarz', name: 'Schwarz', preis: 50, farbe: 0x2b2a28 }, { id: 'gelb', name: 'Gelb', preis: 50, farbe: 0xf4c81e }, { id: 'blau', name: 'Blau', preis: 50, farbe: 0x2b4f86 }, { id: 'rosa', name: 'Rosa', preis: 50, farbe: 0xee86ac }] },
  { id: 'aufsatz', ich: true, name: 'Aufsatz', werte: [
    { id: '', name: 'Ohne', preis: 0 }, { id: 'hase', name: 'Hasenohren', preis: 150, farbe: 0xfdfaf0 }, { id: 'iro', name: 'Irokese', preis: 180, farbe: 0xd8327c }, { id: 'propeller', name: 'Propeller', preis: 220, farbe: 0x2fb5b0 }, { id: 'krone', name: 'Krone', preis: 600, farbe: 0xe0a92e }] },
  { id: 'jacke', ich: true, name: 'Jacke', werte: [
    { id: '', name: 'Leder', preis: 0, farbe: 0x7a4a2b }, { id: 'weste', name: 'Warnweste', preis: 60, farbe: 0xd9e63a }, { id: 'jeans', name: 'Jeans', preis: 60, farbe: 0x4d74a3 }, { id: 'rosa', name: 'Rosa', preis: 60, farbe: 0xee86ac }, { id: 'schwarz', name: 'Schwarz', preis: 90, farbe: 0x33312f }] }
];
export function motorrad(nr, { farbe, felge } = {}) {
  const b = new Bau(), F = farbe ?? RAEDER[nr].farbe, W = felge ?? (nr === 3 ? STIL.gold : STIL.blech), D = STIL.dunkel, B = STIL.blech, G = STIL.gold;
  const m = [
    { r: .27, dick: .055, w: .56, kopf: [.36, .86], tank: [[-.12, .62], [.2, .66], [.3, .8], [.12, .87], [-.1, .8]], sitz: [[-.6, .74], [-.1, .76], [-.08, .83], [-.35, .86], [-.62, .83]] },
    { r: .33, dick: .065, w: .7, kopf: [.42, .98], tank: [[-.16, .74], [.3, .78], [.38, .94], [.18, 1.03], [-.12, .92]], sitz: [[-.72, .78], [-.14, .78], [-.12, .87], [-.45, .87], [-.74, .93]] },
    { r: .33, dick: .075, w: .74, kopf: [.44, 1], tank: [[-.18, .72], [.3, .76], [.4, .96], [.15, 1.08], [-.14, .95]], sitz: [[-.7, .84], [-.18, .78], [-.16, .88], [-.4, .92], [-.78, 1.02]] },
    { r: .33, dick: .09, w: .72, kopf: [.42, .94], tank: [[-.2, .76], [.26, .78], [.34, .94], [.08, 1.06], [-.16, .94]], sitz: [[-.62, .94], [-.2, .8], [-.18, .88], [-.5, 1.02], [-.82, 1.12]] }
  ][nr];
  const { r, dick, w, kopf } = m;
  for (const x of [-w, w]) {
    b.dazu(new THREE.TorusGeometry(r - dick, dick, 10, 30), D, [x, r, 0]);
    b.dazu(new THREE.TorusGeometry(r - dick * 2, .018, 6, 28), W, [x, r, 0], [1, 1, felge ? 3.4 : 2.2]);
    const n = nr === 3 ? 5 : 9;
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; b.stab([x, r, 0], [x + Math.cos(a) * (r - dick * 1.8), r + Math.sin(a) * (r - dick * 1.8), 0], nr === 3 ? .025 : felge ? .011 : .007, W); }
    b.dazu(walze, B, [x, r, 0], [.055, .16, .055], [PI / 2, 0, 0]);
    if (nr > 1) b.dazu(walze, B, [x, r, .075], [r * .45, .01, r * .45], [PI / 2, 0, 0]);
  }
  const blech = new THREE.TorusGeometry(r + .035, .022, 6, 16, PI * .62);
  b.dazu(blech, F, [w, r, 0], [1, 1, 3.6], [0, 0, PI * .27]).dazu(blech, F, [-w, r, 0], [1, 1, 3.8], [0, 0, PI * .3]);
  for (const s of [-1, 1]) {
    const z = s * .11;
    b.stab([w, r, z], [kopf[0], kopf[1], z], .024, B).stab([w - (w - kopf[0]) * .55, r + (kopf[1] - r) * .55, z], [kopf[0], kopf[1], z], .034, D);
    b.stab([-w, r, z], [-.2, r + .08, z], .026, D).stab([-w + .06, r + .05, z * 1.1], [-.42, .78, z * 1.1], .03, nr === 3 ? G : B);
    b.stab([kopf[0], kopf[1] - .1, z * .3], [-.22, r + .02, z * .7], .025, D).stab([-.22, r + .02, z * .7], [-.5, .8, z * .7], .022, D);
  }
  b.dazu(platte(m.tank, nr ? .3 : .24, .1), F).dazu(platte(m.sitz, .24, .05), nr === 1 ? 0x7a4a2b : D);
  // Motor mit Kühlrippen
  b.dazu(platte([[-.24, .24], [.2, .24], [.24, .42], [-.2, .48]], .26, .05), B);
  for (let i = 0; i < (nr ? 6 : 4); i++) b.dazu(kasten, i % 2 ? 0x8d918d : B, [.05 + i * .012, .47 + i * .042, 0], [.26 - i * .008, .02, .24], [0, 0, -.2]);
  b.dazu(walze, 0x8d918d, [-.06, .36, 0], [.1, .32, .1], [PI / 2, 0, 0]);
  // Auspuff
  for (const s of nr ? [-1, 1] : [1]) {
    const z = s * .17, hoch = nr === 3 ? .42 : 0;
    b.rohr([[.16, .5, z * .7], [.3, .36, z], [.14, .22, z], [-.3, .22 + hoch * .3, z]], .026, B);
    b.stab([-.3, .22 + hoch * .3, z], [-w - .1, .26 + hoch, z * 1.05], .045, nr === 3 ? D : B, .058);
  }
  // Lenker mit runden Spiegeln, Kuppel und Lampe
  const k = kopf[0] - .04, h = kopf[1] + .06;
  for (const s of [-1, 1]) {
    b.rohr([[k, h, 0], [k, h + .05, s * .14], [k - .06, h + .09, s * .3], [k - .12, h + .08, s * .38]], .017, B).stab([k - .08, h + .085, s * .3], [k - .14, h + .08, s * .42], .026, D);
    b.stab([k - .04, h + .08, s * .27], [k - .02, h + .27, s * .36], .01, D).dazu(walze, D, [k - .02, h + .31, s * .37], [.075, .025, .075], [0, 0, PI / 2]).dazu(walze, STIL.glas, [k - .035, h + .31, s * .37], [.062, .02, .062], [0, 0, PI / 2]);
  }
  const lampe = [kopf[0] + .13, kopf[1] - .04];
  if (nr < 2) b.dazu(kugel, F, [kopf[0] + .03, kopf[1] + .07, 0], [.14, .17, .16]).dazu(walze, B, [lampe[0], lampe[1], 0], [.1, .12, .1], [0, 0, PI / 2]);
  if (nr === 2) b.dazu(platte([[.32, .84], [.66, .88], [.7, .98], [.5, 1.2], [.36, 1.12]], .36, .13), F).dazu(platte([[.38, 1.12], [.56, 1.14], [.36, 1.38]], .26, .02), STIL.glas);
  if (nr === 3) b.dazu(platte([[-.3, .24], [.3, .2], [.44, .5], [.78, .84], [.66, 1], [.42, 1.1], [.3, .84], [-.05, .66]], .38, .12), F)
    .dazu(platte([[.38, 1.04], [.62, 1.02], [.32, 1.24]], .22, .02), STIL.glas).dazu(platte([[-.84, 1.06], [-.5, .92], [-.44, .8], [-.72, .92]], .26, .05), F);
  const lx = nr === 3 ? .75 : nr === 2 ? .68 : lampe[0] + .06, ly = nr > 1 ? .9 : lampe[1];
  for (const z of nr === 3 ? [-.08, .08] : [0]) b.dazu(walze, 0xfff2c4, [lx, ly, z], [nr === 3 ? .05 : .085, .03, nr === 3 ? .05 : .085], [0, 0, PI / 2]);
  b.dazu(kasten, 0x9c3a30, [-w - r * .55, r + .3, 0], [.05, .06, .1]);
  // Zierstreifen
  for (const s of [-1, 1]) b.stab([-.08, .86 + (nr ? .04 : -.05), s * (nr ? .152 : .122)], [.26, .88 + (nr ? .03 : -.1), s * (nr ? .152 : .122)], .009, nr === 0 ? 0xa86b3c : G);
  return b.fertig();
}

// Fahrer als Modellfigur, in denselben Maßen wie das Motorrad: schaut nach +x
export function fahrer(nr, { helm = STIL.papier, jacke = 0x7a4a2b, aufsatz = '' } = {}) {
  const b = new Bau(), JACKE = jacke, HOSE = 0x3f5878, D = STIL.dunkel, P = STIL.papier;
  const [lx, ly] = [[.36, .86], [.42, .98], [.44, 1], [.42, .94]][nr];                                   // Lenkkopf wie in motorrad()
  const [hx, hy] = [[-.32, .94], [-.34, .97], [-.34, 1.01], [-.33, 1.03]][nr], [sx, sy] = [[-.14, 1.4], [-.14, 1.44], [-.08, 1.45], [.02, 1.4]][nr];
  const neig = Math.atan2(sx - hx, sy - hy), rund = new THREE.CapsuleGeometry(1, 1, 4, 12);
  b.dazu(rund, JACKE, [(hx + sx) / 2, (hy + sy) / 2, 0], [.145, .165, .19], [0, 0, -neig]).dazu(kugel, HOSE, [hx, hy - .02, 0], [.17, .12, .19]);
  b.dazu(walze, P, [hx + (sx - hx) * .62, hy + (sy - hy) * .62, 0], [.15, .07, .197], [0, 0, -neig]);   // heller Streifen, von hinten gut zu sehen
  for (const s of [-1, 1]) {
    const knie = [hx + .42, hy - .16, s * .22], fuss = [hx + .2, .3, s * .21], elle = [sx + .1, sy - .27, s * .32], hand = [lx - .17, ly + .14, s * .37];
    b.stab([hx, hy - .02, s * .1], knie, .085, HOSE, .07).dazu(kugel, HOSE, knie, [.072, .072, .072]).stab(knie, fuss, .068, HOSE, .05);
    b.dazu(kasten, D, [fuss[0] + .05, fuss[1] - .04, fuss[2]], [.25, .1, .1]);
    b.dazu(kugel, JACKE, [sx, sy - .03, s * .17], [.085, .085, .085]).stab([sx, sy - .03, s * .17], elle, .066, JACKE, .055).dazu(kugel, JACKE, elle, [.056, .056, .056]).stab(elle, hand, .054, JACKE, .042).dazu(kugel, D, hand, [.055, .05, .06]);
  }
  const k = [sx + .07, sy + .25];
  b.stab([sx, sy, 0], [k[0], k[1], 0], .06, D).dazu(kugel, helm, [k[0], k[1], 0], [.165, .165, .15]).dazu(kugel, D, [k[0] + .045, k[1] - .005, 0], [.135, .08, .128]);
  if (!aufsatz) b.dazu(new THREE.TorusGeometry(1, .16, 6, 22), RAEDER[nr].farbe === helm || nr === 3 ? STIL.gold : RAEDER[nr].farbe, [k[0], k[1], 0], [.158, .158, .2]);
  const oben = k[1] + .14;
  if (aufsatz === 'hase') for (const s of [-1, 1]) b.dazu(kugel, 0xfdfaf0, [k[0] - .02, oben + .17, s * .08], [.035, .2, .055], [s * .18, 0, .15]).dazu(kugel, 0xee9ab4, [k[0] - .045, oben + .17, s * .083], [.02, .15, .034], [s * .18, 0, .15]);
  if (aufsatz === 'iro') for (let i = 0; i < 7; i++) { const a = -.5 + i * .36; b.dazu(new THREE.ConeGeometry(.055, .2, 6), 0xd8327c, [k[0] - Math.sin(a) * .23, k[1] + Math.cos(a) * .23, 0], [1, 1, .55], [0, 0, a]); }
  if (aufsatz === 'propeller') { b.stab([k[0], oben, 0], [k[0], oben + .13, 0], .014, STIL.gold).dazu(kugel, STIL.gold, [k[0], oben + .14, 0], [.03, .03, .03]); for (const s of [-1, 1]) b.dazu(kugel, s < 0 ? 0xe8782a : 0x2fb5b0, [k[0], oben + .13, s * .15], [.045, .012, .14], [0, 0, s * .4]); }
  if (aufsatz === 'krone') { b.dazu(walze, STIL.gold, [k[0], oben + .035, 0], [.12, .09, .12]); for (let i = 0; i < 6; i++) { const a = i / 3 * PI, c = [k[0] + Math.cos(a) * .1, oben + .12, Math.sin(a) * .1]; b.dazu(new THREE.ConeGeometry(.045, .12, 5), STIL.gold, c).dazu(kugel, STIL.gefahr, [c[0], c[1] + .06, c[2]], [.02, .02, .02]); } }
  return { form: b.fertig(), sitz: hy };
}

// ---------- Welten und Wetter ----------
// haft: Bodenhaftung 0 bis 1 · weit: Sichtweite 0 bis 1 · wind: seitlicher Schub in m/s
export const WETTER = {
  klar: { name: 'trocken', haft: 1, weit: 1, menge: 0, nass: 0, wind: 0 },
  regen: { name: 'Regen, nasse Straße', haft: .62, weit: .85, menge: .55, nass: 1, wind: 0, art: 'regen', fleck: 'pfuetze' },
  sturm: { name: 'Sturm mit Regen', haft: .52, weit: .7, menge: 1, nass: 1, wind: 1.5, art: 'regen', fleck: 'pfuetze' },
  nebel: { name: 'Nebel', haft: .8, weit: .52, menge: 0, nass: .5, wind: 0 },
  sand: { name: 'Sandsturm', haft: .75, weit: .6, menge: 1, nass: 0, wind: 1.8, art: 'sand', fleck: 'wehe' },
  schnee: { name: 'Schneefall', haft: .48, weit: .75, menge: .8, nass: .3, wind: 0, art: 'schnee', fleck: 'eis' },
  glatt: { name: 'Glatteis', haft: .34, weit: 1, menge: 0, nass: .8, wind: 0, fleck: 'eis' }
};
// wetter: eins je Level, danach wiederholen sich die letzten drei
export const WELTEN = [
  { name: 'Landstraße', faktor: 1, ab: 0, himmel: 0xcfe0dc, luft: ['#9cc4c9', '#cfe0dc', '#e9e6d2'], huegel: [0xa9bfae, 0x8fa987], boden: ['#8d9f5c', '#7c9150', '#a3b06b', '#6f8547', '#b7b877'], strasse: 0xffffff, licht: [1.7, 2.3], wetter: ['klar', 'klar', 'regen', 'klar', 'sturm', 'regen'] },
  { name: 'Wüste', faktor: 1.3, ab: 1500, himmel: 0xecd9b2, luft: ['#86b4c2', '#e6d8b8', '#f4dcae'], huegel: [0xd9b182, 0xc28d5c], boden: ['#d9b57a', '#cda568', '#e6c890', '#c2985c', '#efd6a4'], strasse: 0xf2dcc0, licht: [1.8, 2.6], wetter: ['klar', 'sand', 'klar', 'sand', 'klar', 'sand'] },
  { name: 'Winterberge', faktor: 1.6, ab: 1800, himmel: 0xdde8ec, luft: ['#a3c2d6', '#dde8ec', '#f5f4ef'], huegel: [0xc3d3dc, 0xe8eef0], boden: ['#eceff0', '#dfe6ea', '#f8f9f8', '#d3dde3', '#ffffff'], strasse: 0xd9e2e8, licht: [1.8, 1.8], wetter: ['klar', 'schnee', 'glatt', 'schnee', 'klar', 'glatt'] },
  { name: 'Stadt am Abend', faktor: 2, ab: 2000, himmel: 0x5d6b78, luft: ['#3c4860', '#7a7482', '#d0946e'], huegel: [0x4d5a68, 0x3f4a57], boden: ['#8f8a80', '#827d74', '#9a958a', '#77736b', '#a29c90'], strasse: 0xb9bcc4, licht: [.85, .8], abend: true, wetter: ['klar', 'regen', 'nebel', 'sturm', 'regen', 'nebel'] }
];
const neben = (nah, streu) => seite => seite * (nah + Math.random() ** 1.7 * streu);
function kaktus() {
  const b = new Bau(), K = 0x5d8050, arm = (p, d) => b.rohr(p, d, K);
  b.dazu(new THREE.CapsuleGeometry(.3, 2.3, 4, 9), K, [0, 1.45, 0], [1, 1, 1], [0, 0, 0], .25);
  arm([[0, 1.2, 0], [.6, 1.25, 0], [.75, 1.6, 0], [.75, 2.2, 0]], .17); arm([[0, 1.6, 0], [-.5, 1.65, 0], [-.65, 1.95, 0], [-.65, 2.4, 0]], .15);
  for (const [x, y] of [[0, 2.95], [.75, 2.25], [-.65, 2.45]]) b.dazu(flocke(0, 2), 0xd98a6a, [x, y, 0], [.18, .14, .18]);
  return b.fertig();
}
const fels = () => new Bau().dazu(flocke(1, 5), 0xb98a5e, [0, .5, 0], [1.3, .9, 1], [0, 0, 0], .35).dazu(flocke(1, 4), 0xa87a50, [1.1, .25, .4], [.6, .5, .6], [0, 0, 0], .35).fertig();
function lehmhaus() {
  const b = new Bau();
  for (const [x, z, br, h, t] of [[0, 0, 5, 3, 5], [2.6, .8, 3, 2.1, 3.4]]) {
    b.dazu(platte([[-br / 2, 0], [br / 2, 0], [br / 2 - .15, h], [-br / 2 + .15, h]], t, .12, false), 0xe0b98a, [x, 0, z]).dazu(kasten, 0xc99d6c, [x, h, z], [br - .5, .1, t - .5]);
    for (const s of [-1, 1]) for (let i = -1; i < 2; i++) b.stab([x + i * br * .28, h - .4, z + s * (t / 2 - .1)], [x + i * br * .28, h - .4, z + s * (t / 2 + .3)], .08, STIL.stamm);
    for (const s of [-1, 1]) b.dazu(kasten, 0x4d6e78, [x, h * .5, z + s * t / 2], [.7, .7, .1]).dazu(kasten, 0x4d6e78, [x + s * br / 2 * .97, h * .5, z], [.12, .7, .7]);
  }
  return b.fertig();
}
function schneetanne() {
  const b = new Bau().stab([0, 0, 0], [0, 4.7, 0], .1, STIL.stamm, .03);
  for (let i = 0; i < 5; i++) {
    b.dazu(new THREE.ConeGeometry(1.4 - i * .23, 1.35, 10, 1, true), 0x4d6f5c, [0, 1.2 + i * .78, 0], [1, 1, 1], [0, i, 0], .35);
    b.dazu(new THREE.ConeGeometry(1.2 - i * .2, 1.1, 9, 1, true), 0xf4f8f8, [0, 1.42 + i * .78, 0], [1, 1, 1], [0, i + .4, 0], .06);
  }
  return b.fertig();
}
function schneemann() {
  const b = new Bau();
  for (const [y, r] of [[.5, .6], [1.3, .44], [1.9, .3]]) b.dazu(kugel, 0xf7fafa, [0, y, 0], [r, r * .93, r], [0, 0, 0], .05);
  b.dazu(walze, STIL.dunkel, [0, 2.15, 0], [.34, .05, .34]).dazu(walze, STIL.dunkel, [0, 2.36, 0], [.22, .4, .22]);
  b.stab([0, 1.9, .25], [0, 1.86, .65], .06, 0xd98a3c, .01);
  for (const s of [-1, 1]) b.stab([s * .35, 1.35, 0], [s * 1, 1.75, .1], .035, STIL.stamm).dazu(kugel, STIL.dunkel, [s * .11, 1.98, .26], [.04, .04, .04]);
  for (const y of [1.15, 1.4]) b.dazu(kugel, STIL.dunkel, [0, y, .43], [.045, .045, .045]);
  return b.fertig();
}
function stadthaus(etagen, wand, dach) {
  const b = new Bau(), licht = new Bau(), h = etagen * 2.6 + .8, tief = 8;
  b.dazu(kasten, wand, [0, h / 2, 0], [6, h, tief]).dazu(kasten, dach, [0, h + .1, 0], [6.4, .35, tief + .4]).dazu(kasten, 0x6d675f, [0, .5, 0], [6.12, 1, tief + .12]);
  b.dazu(platte([[-3.1, 0], [3.1, 0], [2.2, 1.7], [-2.2, 1.7]], tief, .05, false), dach, [0, h + .2, 0]).dazu(kasten, 0x7d5446, [1.4, h + 2, 1.5], [.7, 1.6, .7]);
  for (const s of [-1, 1]) for (let e = 0; e < etagen; e++) for (let i = 0; i < 3; i++) {
    const y = 2 + e * 2.6, z = (i - 1) * 2.4, an = Math.random() < .55;
    b.dazu(kasten, 0xcfc6b4, [s * 3.02, y, z], [.1, 1.6, 1.15]);
    (an ? licht : b).dazu(kasten, an ? [0xffd98a, 0xffe7b0, 0xf6c56c][i] : 0x44525c, [s * 3.06, y, z], [.1, 1.35, .9]);
    b.dazu(kasten, 0xcfc6b4, [s * 3.12, y, z], [.04, 1.35, .06]);
  }
  for (let e = 0; e < etagen; e++) for (const x of [-1.6, 1.6]) for (const s of [-1, 1]) licht.dazu(kasten, 0xffe0a0, [x, 2 + e * 2.6, s * (tief / 2 + .02)], [.9, 1.3, .06]);
  return { form: b.fertig(), licht: licht.fertig() };
}
function laterne() {
  const b = new Bau().stab([0, 0, 0], [0, 4.3, 0], .07, STIL.dunkel, .05).dazu(walze, STIL.dunkel, [0, .2, 0], [.16, .4, .16]);
  b.rohr([[0, 4.2, 0], [0, 4.7, .0], [.5, 4.9, 0], [1, 4.7, 0]], .045, STIL.dunkel).dazu(new THREE.ConeGeometry(.36, .3, 12, 1, true), STIL.dunkel, [1, 4.65, 0]);
  return { form: b.fertig(), licht: new Bau().dazu(kugel, 0xffe3a0, [1, 4.5, 0], [.2, .2, .2]).fertig() };
}
// Je Welt: was am Straßenrand steht. seite: -1 links, 1 rechts
export function randstuecke(nr) {
  const [laub, tanne, busch] = baeume(), hauslage = (x, streu) => (s, i) => s * (x + i % 3 * streu);
  const haeuser = liste => liste.map(([form, x], i) => ({ form, zahl: 2, lage: hauslage(x, 2), g: () => 1, dreh: () => (Math.random() - .5) * .5, versatz: i * 45, breit: 4.4 }));
  if (nr === 1) return [
    { form: kaktus(), zahl: 54, lage: neben(7.2, 24), breit: 1 }, { form: fels(), zahl: 46, lage: neben(7.4, 24), breit: 1.6 },
    { form: busch, zahl: 44, lage: neben(6.2, 12), farbe: 0xa89a58, breit: 1.1, g: () => .5 + Math.random() * .5 },
    ...haeuser([[lehmhaus(), 17], [lehmhaus(), 20]])];
  if (nr === 2) return [
    { form: schneetanne(), zahl: 104, lage: neben(7.4, 24), breit: 1.5 }, { form: busch, zahl: 36, lage: neben(6.2, 9), farbe: 0xf2f6f7, breit: 1.1 },
    { form: schneemann(), zahl: 5, lage: s => s * 7.2, g: () => 1.1, dreh: s => s * -.7, breit: .8 },
    ...haeuser([[haus(0x9a6b45, 0xf2f6f7), 18], [haus(0xb58a5c, 0xf2f6f7), 20]])];
  if (nr === 3) return [
    ...[[3, 0xc9a783, 0x7d4f42], [4, 0xa9b0a4, 0x565d63], [2, 0xd6c49b, 0x86604a], [5, 0xb98f7e, 0x4f555c]].map(([e, w, d], i) => ({ ...stadthaus(e, w, d), zahl: 8, lage: s => s * 14.5, g: () => 1, dreh: s => s < 0 ? 0 : Math.PI, paar: 67.5, versatz: i * 16.9, breit: 4.6 })),
    { ...laterne(), zahl: 20, lage: s => s * 5.9, g: () => 1, dreh: s => s < 0 ? 0 : Math.PI, paar: 27, versatz: 6, breit: .5 },
    { form: laub, zahl: 20, lage: s => s * 7.7, farbe: 0x5a7050, g: () => .75, paar: 27, versatz: 19, breit: 1.6 }];
  return [
    { form: laub, zahl: 64, lage: neben(7.6, 24), farbe: STIL.baum, breit: 1.9 }, { form: tanne, zahl: 44, lage: neben(7.6, 24), farbe: 0x466b45, breit: 1.5 }, { form: busch, zahl: 40, lage: neben(6.1, 6), farbe: 0x78903f, breit: 1.1 },
    ...haeuser([[haus(0xefe0c2, 0x9a5b48), 18], [haus(0xd9c9a3, 0x5f6a6d), 20], [haus(0xe8d6d0, 0x7a4a3a), 19]])];
}

// ---------- Bahnübergang: Gleis quer zur Straße, Berge mit Tunnel, Baken, Schranken, Zug ----------
export function bahnuebergang(nr) {
  const b = new Bau(), berg = [0x7f9650, 0xc89a66, 0xf0f4f5, 0x77736b][nr], R = STIL.gefahr, P = STIL.papier;
  b.dazu(kasten, 0x8d867a, [0, -.03, 0], [52, .1, 3.4]);
  for (let x = -24; x <= 24; x += .8) if (Math.abs(x) > 5) b.dazu(kasten, STIL.stamm, [x, .05, 0], [.3, .1, 2.6]);
  for (const z of [-.75, .75]) b.dazu(kasten, STIL.blech, [0, .11, z], [52, .12, .11]);
  for (const z of [-1.25, 0, 1.25]) b.dazu(kasten, STIL.holz, [0, .05, z], [10, .1, z ? .8 : 1.3]);
  for (const s of [-1, 1]) {
    b.dazu(flocke(2, 8), berg, [s * 33, -.5, 0], [9.5, 8, 9], [0, 0, 0], .3);
    b.dazu(platte([[-2.2, 0], [2.2, 0], [2.2, 3.2], [1.4, 4.4], [0, 4.8], [-1.4, 4.4], [-2.2, 3.2]], .8, .05, false), 0xa39b8c, [s * 23.6, 0, 0], [1, 1, 1], [0, PI / 2, 0]);
    b.dazu(platte([[-1.7, 0], [1.7, 0], [1.7, 3], [1, 4], [0, 4.3], [-1, 4], [-1.7, 3]], .8, .02, false), 0x1d1b1a, [s * 23.5, 0, 0], [1, 1, 1], [0, PI / 2, 0]);
    // Andreaskreuz, je Fahrtrichtung rechts
    const x = s * 5.9, z = s * 5.6;
    b.stab([x, 0, z], [x, 3.3, z], .07, P);
    for (const d of [-1, 1]) b.dazu(kasten, P, [x, 2.9, z + s * .08], [1.5, .22, .05], [0, 0, d * .6]).dazu(kasten, R, [x + .6 * .8, 2.9 + d * .6 * .55, z + s * .09], [.3, .22, .06], [0, 0, d * .6]).dazu(kasten, R, [x - .6 * .8, 2.9 - d * .6 * .55, z + s * .09], [.3, .22, .06], [0, 0, d * .6]);
    b.dazu(kasten, STIL.dunkel, [x, 2.05, z + s * .04], [.62, .62, .14]);
    b.dazu(kasten, 0x6d675f, [s * 5.5, .45, 4.5], [.5, .9, .5]).dazu(kasten, 0x6d675f, [s * 5.5, .45, -4.5], [.5, .9, .5]);
  }
  // Baken: drei, zwei, ein Streifen bei 240, 160 und 80 Metern
  [80, 160, 240].forEach((z, i) => { b.dazu(kasten, P, [5.7, .95, z], [.42, 1.5, .08]); for (let k = 0; k <= i; k++) b.dazu(kasten, R, [5.7, .5 + k * .38, z + .02], [.44, .16, .08], [0, 0, .45]); });
  return b.fertig();
}
// Schild vor dem Bahnübergang: Dreieck mit Lok, darunter ein roter Schrägstrich je 100 m
function bake(n) {
  const b = new Bau().stab([0, 0, 0], [0, 2.9, 0], .05, STIL.blech).dazu(kasten, STIL.papier, [0, 1, .06], [.62, 1.5, .05]);
  for (let i = 0; i < n; i++) b.dazu(kasten, STIL.gefahr, [0, 1.42 - i * .42, .09], [.66, .15, .03], [0, 0, .5]);
  const dreieck = new THREE.CylinderGeometry(1, 1, .06, 3), hin = [PI / 2, PI, 0];
  b.dazu(dreieck, STIL.gefahr, [0, 2.55, .05], [.86, 1, .86], hin).dazu(dreieck, STIL.papier, [0, 2.55, .09], [.6, 1, .6], hin);
  b.dazu(kasten, STIL.dunkel, [-.05, 2.46, .13], [.42, .16, .03]).dazu(kasten, STIL.dunkel, [.1, 2.6, .13], [.14, .2, .03]).dazu(kasten, STIL.dunkel, [-.17, 2.6, .13], [.07, .16, .03]);
  for (const x of [-.18, 0, .12]) b.dazu(walze, STIL.dunkel, [x, 2.35, .13], [.06, .03, .06], [PI / 2, 0, 0]);
  return { form: b.fertig(), halb: .3, hoch: 3, lang: .1 };
}
export function schranke() {   // Drehpunkt links, zeigt nach +x
  const b = new Bau().dazu(kasten, STIL.dunkel, [-.5, 0, 0], [.7, .3, .24]);
  for (let i = 0; i < 9; i++) b.dazu(kasten, i % 2 ? STIL.papier : STIL.gefahr, [.3 + i * .6, 0, 0], [.6, .17, .1]);
  return b.fertig();
}
export const ZUGLANG = 29;
export function zug() {        // fährt nach +x, Spitze bei x = 0
  const b = new Bau(), S = 0x2f3335, G = STIL.gold, N = 0x3d6b50, liegend = [0, 0, PI / 2];
  const rad = (x, r) => { for (const s of [-1, 1]) b.dazu(walze, S, [x, r + .15, s * .78], [r, .12, r], [PI / 2, 0, 0]).dazu(walze, 0x9c3a30, [x, r + .15, s * .82], [r * .6, .12, r * .6], [PI / 2, 0, 0]); };
  b.dazu(kasten, S, [-3, .75, 0], [5.6, .3, 1.7]).dazu(walze, S, [-2.1, 1.75, 0], [.8, 3.6, .8], liegend);
  for (const x of [-.8, -2, -3.2]) b.dazu(walze, G, [x, 1.75, 0], [.82, .08, .82], liegend);
  b.dazu(walze, 0x4a4f51, [-.28, 1.75, 0], [.6, .1, .6], liegend).dazu(kasten, 0x9c3a30, [-.15, .7, 0], [.2, .35, 1.9]);
  b.dazu(walze, S, [-.95, 2.85, 0], [.2, .9, .2]).dazu(walze, G, [-.95, 3.3, 0], [.27, .1, .27]).dazu(kugel, G, [-2.2, 2.6, 0], [.3, .35, .3]);
  b.dazu(kasten, N, [-4.8, 2, 0], [1.7, 2.1, 1.8]).dazu(kasten, S, [-4.8, 3.12, 0], [2, .14, 2.1]);
  for (const s of [-1, 1]) b.dazu(kasten, 0xffe7b0, [-4.8, 2.45, s * .9], [.9, .7, .06]).dazu(kasten, STIL.blech, [-2.6, .62, s * .92], [2.6, .1, .06]);
  b.dazu(kugel, 0xfff2c4, [-.2, 2.35, 0], [.17, .17, .17]);
  for (const x of [-1.2, -2.3, -3.4]) rad(x, .52);
  rad(-4.8, .36);
  // Dampf aus Watte
  b.stab([-.95, 3.3, 0], [-1.7, 4.3, 0], .02, S);
  for (const [x, y, r] of [[-1.3, 3.9, .42], [-1.9, 4.45, .6], [-2.8, 4.8, .75]]) b.dazu(flocke(1, 6), 0xf7f7f4, [x, y, 0], [r * 1.2, r, r], [0, 0, 0], .08);
  for (let i = 0; i < 4; i++) {
    const x = -8.7 - i * 5.8, f = i % 2 ? 0x8c5a37 : N;
    b.dazu(kasten, S, [x, .75, 0], [5.3, .25, 1.6]).dazu(kasten, f, [x, 1.75, 0], [5.2, 1.8, 1.85]).dazu(kasten, STIL.papier, [x, 1.3, 0], [5.22, .14, 1.88]).dazu(platte([[-1.05, 0], [1.05, 0], [.7, .35], [-.7, .35]], 5.4, .03, false), 0x6d675f, [x, 2.65, 0], [1, 1, 1], [0, PI / 2, 0]);
    for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) b.dazu(kasten, 0xffe7b0, [x + k, 2.05, s * .93], [.66, .7, .05]);
    b.dazu(kasten, S, [x + 2.9, .75, 0], [.6, .12, .2]); rad(x - 1.7, .34); rad(x + 1.7, .34);
  }
  return b.fertig();
}

// Rutschige Stellen und die Geldkarte aus der Skizze
function fleck(farbe, rand, hoch) {
  const g = new THREE.CircleGeometry(1, 22), a = g.attributes.position;
  for (let i = 1; i < a.count; i++) { const w = (i - 1) / 22 * 2 * PI, r = 1 + Math.sin(w * 3 + 1) * .1 + Math.sin(w * 5) * .07; a.setXYZ(i, Math.cos(w) * r, Math.sin(w) * r, 0); }
  g.rotateX(-PI / 2);
  return { form: new Bau().dazu(g, rand, [0, .025, 0], [1.35, 1, 2.7]).dazu(g, farbe, [0, .04, 0], [1.2, 1, 2.5]).fertig(), blank: true, halb: 1.1, lang: 2.3, hoch };
}
function karte() {
  const b = new Bau(), ei = new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(PI / 2);
  b.dazu(platte(rechteck(.36, .55, .12), .1, .03, false), STIL.gold);
  return { form: b.dazu(ei, STIL.dunkel, [-.2, .36, 0], [.09, .13, .12], [0, 0, -.5]).dazu(ei, STIL.papier, [.14, .38, 0], [.13, .07, .12]).dazu(kasten, STIL.papier, [0, -.2, 0], [.46, .16, .115]).fertig(), blank: true, halb: .8, lang: 1, hoch: 9 };
}
export const dinge = () => ({ bake1: bake(1), bake2: bake(2), bake3: bake(3), kiste: kiste(), ast: ast(), auto: auto(false), auto2: auto(true), rampe: rampe(), kanister: kanister(), karte: karte(),
  pfuetze: fleck(0x7f98a3, 0x4a4b4c, .3), eis: fleck(0xcfe8f2, 0xeef6f9, .3), wehe: fleck(0xe3c48c, 0xcfab70, .3) });

export function ente() {   // Gummiente mit Helm, schaut nach -z
  const E = 0xf4c81e, b = new Bau().dazu(kugel, E, [0, .42, .05], [.46, .4, .6]).dazu(kugel, E, [0, 1, -.2], [.34, .33, .34]);
  b.dazu(kugel, E, [0, .6, .62], [.2, .16, .26], [-.7, 0, 0]).dazu(kugel, 0xe0762a, [0, .93, -.56], [.19, .06, .2]);
  for (const s of [-1, 1]) b.dazu(kugel, E, [s * .42, .46, .1], [.1, .22, .34]).dazu(kugel, STIL.dunkel, [s * .15, 1.06, -.49], [.05, .06, .04]);
  return b.dazu(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI * .5), 0x2b4f86, [0, 1.08, -.17], [.38, .34, .39]).dazu(kasten, STIL.papier, [0, 1.3, -.17], [.1, .26, .6]).fertig();
}

// ---------- Gemalte Oberflächen ----------
export function malen(b, h, tu, wiederholen) {
  const c = Object.assign(document.createElement('canvas'), { width: b, height: h }), t = new THREE.CanvasTexture(c);
  tu(c.getContext('2d'), b, h);
  t.colorSpace = THREE.SRGBColorSpace;
  if (wiederholen) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return t;
}
const w = (a, b) => a + Math.random() * (b - a);
export const flaechen = {
  strasse: () => malen(1024, 1024, (c, b, h) => {   // graue Pappe, 9,8 m × 16 m
    c.fillStyle = '#77736e'; c.fillRect(0, 0, b, h);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '40,36,32' : '205,198,186'},${w(.05, .22)})`; c.fillRect(w(0, b), w(0, h), w(1, 9), w(1, 3)); }
    for (let x = 0; x < b; x += 21) { c.fillStyle = 'rgba(40,36,32,.07)'; c.fillRect(x, 0, 9, h); }
    c.fillStyle = '#f3eee2';
    for (const x of [22, b - 36]) c.fillRect(x, 0, 14, h);
    for (const y of [60, 572]) for (const x of [.337, .663]) { c.save(); c.translate(b * x, y + 96); c.rotate(w(-.012, .012)); c.fillRect(-8, -96, 16, 192); c.restore(); }
  }, true),
  boden: farben => malen(512, 512, (c, b, h) => {  // Streugras, Sand, Schnee, Pflaster
    c.fillStyle = farben[0]; c.fillRect(0, 0, b, h);
    for (let i = 0; i < 9000; i++) { c.fillStyle = farben[i % 5]; c.fillRect(w(0, b), w(0, h), w(1, 3), w(2, 8)); }
  }, true),
  tisch: () => malen(512, 512, (c, b, h) => {
    c.fillStyle = '#a9794c'; c.fillRect(0, 0, b, h);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = `rgba(${i % 2 ? '70,40,18' : '220,170,115'},.13)`; c.fillRect(i * 128, 0, 128, h);
      for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(80,46,22,${w(.06, .22)})`; c.lineWidth = w(.6, 2.2); const x = i * 128 + w(4, 124); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + w(-6, 6), h * .3, x + w(-6, 6), h * .7, x, h); c.stroke(); }
      c.fillStyle = 'rgba(50,28,12,.6)'; c.fillRect(i * 128, 0, 2, h);
    }
  }, true),
  himmel: luft => malen(1024, 256, (c, b, h) => {     // bemalte Rückwand
    const g = c.createLinearGradient(0, 0, 0, h); luft.forEach((f, i) => g.addColorStop([0, .75, 1][i], f));
    c.fillStyle = g; c.fillRect(0, 0, b, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${Math.random() < .6 ? '255,255,255' : '120,170,178'},${w(.01, .06)})`; c.fillRect(w(-60, b), w(0, h), w(60, 260), w(3, 12)); }
  }),
  karo: () => malen(64, 64, c => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#8fa9cf'; c.fillRect(0, 0, 64, 4); c.fillRect(0, 0, 4, 64); }, true),
  weich: () => malen(64, 64, c => {
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }),
  schein: () => malen(64, 64, c => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,205,120,.5)'); g.addColorStop(1, 'rgba(255,205,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }),
  schatten: () => malen(64, 64, c => {
    const g = c.createRadialGradient(32, 32, 6, 32, 32, 31); g.addColorStop(0, 'rgba(30,26,18,.6)'); g.addColorStop(.6, 'rgba(30,26,18,.35)'); g.addColorStop(1, 'rgba(30,26,18,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  })
};
