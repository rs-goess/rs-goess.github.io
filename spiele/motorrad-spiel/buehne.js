// Alles, was man sieht: Straße, Lenker, Rückspiegel, Garage.
import * as THREE from './three.module.js?v=4c1a82dd';
import * as M from './modelle.js?v=4c1a82dd';
import { ausgeben, stil, stilWaehlen, stilGroesse } from './stil.js?v=4c1a82dd';
const { STIL, RAEDER, WELTEN, WETTER } = M;
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const klemme = (w, a, b) => Math.min(b, Math.max(a, w));
const weich = t => t * t * (3 - 2 * t);
const $ = id => document.getElementById(id);

// ---------- Güte: startet scharf und wird stufenweise einfacher, wenn das Gerät ruckelt ----------
const STUFEN = [{ px: 1.5, spiegel: 2, schatten: true }, { px: 1.25, spiegel: 3, schatten: true }, { px: 1, spiegel: 4 }, { px: .8, spiegel: 0 }, { px: .65, spiegel: 0 }];
let stufe = 0, bilder = 0, dauer = 0;
export function gueteMessen(dt) {
  if (dt > .25 || document.hidden) { bilder = dauer = 0; return; }
  dauer += dt;
  if (++bilder < 50) return;
  if (dauer / bilder > .023 && stufe < STUFEN.length - 1) { stufe++; groesse(); }
  bilder = dauer = 0;
}

export const maler = new THREE.WebGLRenderer({ canvas: $('bild'), antialias: true, powerPreference: 'high-performance' });
maler.shadowMap.enabled = true; maler.shadowMap.type = THREE.PCFShadowMap; maler.shadowMap.autoUpdate = false;
const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(60, 1, .2, 420);
szene.background = new THREE.Color(0xb9a58a);
szene.fog = new THREE.Fog(STIL.himmel, 95, 215);
const lampen = ziel => {
  const h = new THREE.HemisphereLight(0xfffaf0, 0x9a8a6a, 1.7); ziel.add(h);
  const l = new THREE.DirectionalLight(0xffedcc, 2.3);
  l.position.set(-5, 8, 6); ziel.add(l, l.target);
  l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0006; l.shadow.normalBias = .05;
  return [h, l];
};
const licht = lampen(szene);
{ const k = licht[1].shadow.camera; k.left = -44; k.right = 44; k.top = 34; k.bottom = -34; k.near = 1; k.far = 130; }
// Licht zum Stil: Modern hat eine tiefe, warme Sonne
const RICHTUNG = { modell: [-5, 8, 6], modern: [-9, 4.6, 1.5] };
function sonneStellen() {
  const w = WELTEN[Math.max(0, weltNr)], m = stil() === 'modern', l = licht[1];
  l.position.set(...(RICHTUNG[stil()] ?? RICHTUNG.modell)).normalize().multiplyScalar(60).add(l.target.position.set(0, 0, -24));
  l.intensity = w.licht[1] * (m ? 1.7 : 1); licht[0].intensity = w.licht[0] * (m ? .62 : STUFEN[stufe].schatten ? 1.08 : 1);
  l.color.set(w.abend ? 0xffb98a : m ? 0xffc27a : 0xffedcc); licht[0].color.set(w.abend ? 0xb9c6e0 : m ? 0xc4d8ff : 0xfffaf0);
  l.castShadow = gLicht[1].castShadow = !!STUFEN[stufe].schatten;
  dunkel.material.opacity = STUFEN[stufe].schatten ? .4 : 1;
}
const glanz = new THREE.DirectionalLight(0xffffff, 0); glanz.position.set(2, 5, -14); szene.add(glanz);   // spiegelt sich auf nasser Straße

// Kurven und Hügel: Die Welt wird beim Zeichnen gebogen, gerechnet wird auf gerader Strecke.
const biegung = { value: new THREE.Vector2() };
function biegen(m) {
  m.onBeforeCompile = s => {
    s.uniforms.biegung = biegung;
    s.vertexShader = 'uniform vec2 biegung;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      mvPosition = modelMatrix * mvPosition;
      float weit = min(0., mvPosition.z);
      mvPosition.xy += biegung * weit * weit;
      mvPosition = viewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  return m;
}
const matt = biegen(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
const blank = biegen(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x777777 }));
const watte = biegen(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x666660, fog: false }));
const leucht = biegen(new THREE.MeshBasicMaterial({ vertexColors: true }));

// ---------- Landschaft ----------
const HINTEN = 60, RUNDE = 270;
const strasse = M.flaechen.strasse(), gras = M.flaechen.boden(WELTEN[0].boden), tisch = M.flaechen.tisch();
function boden(bild, breite, hoehe, kachelB, kachelL) {
  bild.repeat.set(breite / kachelB, RUNDE / kachelL);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, RUNDE, 1, 60).rotateX(-Math.PI / 2), biegen(new THREE.MeshPhongMaterial({ map: bild, specular: 0, shininess: 22 })));
  m.position.set(0, hoehe, HINTEN - RUNDE / 2); m.frustumCulled = false; m.receiveShadow = true;
  szene.add(m);
  return m.material;
}
const belag = boden(strasse, 9.8, 0, 9.8, 16);
const wiese = boden(gras, 72, -.06, 12, 12);
const kante = new THREE.Mesh(new THREE.BoxGeometry(72, 1.6, RUNDE, 1, 1, 60), biegen(new THREE.MeshLambertMaterial({ color: 0xc9b48c })));
kante.position.set(0, -.9, HINTEN - RUNDE / 2); kante.frustumCulled = false; szene.add(kante);
tisch.repeat.set(16, 16);
const platte = new THREE.Mesh(new THREE.PlaneGeometry(700, 500, 1, 60).rotateX(-Math.PI / 2), biegen(new THREE.MeshLambertMaterial({ map: tisch, fog: false })));
platte.position.set(0, -1.7, -120); platte.frustumCulled = false; szene.add(platte);
const wand = new THREE.Mesh(new THREE.PlaneGeometry(1300, 260), biegen(new THREE.MeshBasicMaterial({ map: M.flaechen.himmel(WELTEN[0].luft), fog: false })));
wand.position.set(0, 125, -235); { const uv = wand.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 260 / 150); }   // oben läuft die letzte Farbe weiter
wand.frustumCulled = false; szene.add(wand);
const huegel = [];
for (const [z, farbe, h, f] of [[-228, 0xa9bfae, 15, .021], [-222, 0x8fa987, 8, .034]]) {
  const s = new THREE.Shape(); s.moveTo(-300, -8);
  for (let x = -300; x <= 300; x += 6) s.lineTo(x, h + Math.sin(x * f) * h * .5 + Math.sin(x * f * 2.7 + 1) * h * .22);
  s.lineTo(300, -8);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), biegen(new THREE.MeshBasicMaterial({ color: farbe, fog: false })));
  m.position.z = z; m.frustumCulled = false; szene.add(m); huegel.push(m.material);
}

const hilf = new THREE.Object3D(), farbe = new THREE.Color();
function viele(form, stoff, zahl) { const m = new THREE.InstancedMesh(form, stoff, zahl); m.frustumCulled = false; m.castShadow = m.receiveShadow = stoff === matt; szene.add(m); return m; }
function hin(m, i, x, y, z, g = 1, gy = g, gz = g, dreh = 0) {
  hilf.position.set(x, y, z); hilf.scale.set(g, gy, gz); hilf.rotation.y = dreh; hilf.updateMatrix(); m.setMatrixAt(i, hilf.matrix);
}
const wieder = (s, runde = RUNDE) => HINTEN - ((s % runde) + runde) % runde;
// Straßenrand einer Welt aufbauen, die vorige wird weggeräumt
const DUNKEL = 250;
let rand = [], weltNr = -1;
function weltBauen(nr) {
  if (nr === weltNr) return;
  weltNr = nr;
  for (const r of rand) for (const m of r.netze) { szene.remove(m); m.geometry.dispose(); m.dispose(); }
  const w = WELTEN[nr];
  rand = M.randstuecke(nr).map(({ form, licht, zahl, lage, farbe: ton, farben, g, dreh, paar, versatz = 0, breit }) => {
    const netze = [viele(form, matt, zahl)];
    if (licht) netze.push(viele(licht, leucht, zahl));
    const plaetze = Array.from({ length: zahl }, (_, i) => {
      const seite = i % 2 ? 1 : -1;
      if (ton || farben) netze[0].setColorAt(i, farbe.set(ton ?? farben[i % farben.length]).offsetHSL((Math.random() - .5) * .05, 0, (Math.random() - .5) * .07));
      return { x: lage(seite, i), s: versatz + (paar ? (i >> 1) * paar : (i + Math.random() * .8) * RUNDE / zahl), g: g ? g() : .75 + Math.random() * .7, d: dreh ? dreh(seite) : Math.random() * 6 };
    });
    return { netze, plaetze, breit };
  });
  const neu = M.flaechen.boden(w.boden); neu.repeat.copy(gras.repeat); gras.image = neu.image; gras.dispose(); gras.needsUpdate = true;
  wand.material.map.dispose(); wand.material.map = M.flaechen.himmel(w.luft, w.sterne);
  belag.color.set(w.strasse);
  sonneStellen();
  scheinwerfer.intensity = w.abend ? 48 : 0; kegel.visible = !!w.abend;
  wolken.visible = !w.abend && !w.sterne; meer.visible = !!w.meer; erde.visible = !!w.sterne;
}
// Küste: Wasser links neben dem Strand. Mond: die Erde als bemalte Kugel am Faden
const meer = new THREE.Mesh(new THREE.PlaneGeometry(23, RUNDE, 1, 60).rotateX(-Math.PI / 2), biegen(new THREE.MeshPhongMaterial({ color: 0x3f9fb8, specular: 0x99c8d0, shininess: 60 })));
meer.position.set(-24.6, .03, HINTEN - RUNDE / 2); meer.frustumCulled = false; meer.receiveShadow = true; szene.add(meer);
const gischt = viele(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), biegen(new THREE.MeshBasicMaterial({ color: 0xf2fbfa, transparent: true, opacity: .75, depthWrite: false })), 60);
const erde = new THREE.Mesh(M.erde(), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })); erde.position.set(-62, 66, -190); erde.scale.setScalar(17); szene.add(erde);
const scheinwerfer = new THREE.SpotLight(0xfff0c8, 0, 75, .42, .7, 1); scheinwerfer.position.set(0, -.5, -1.7); scheinwerfer.target.position.set(0, -2.2, -22); kamera.add(scheinwerfer, scheinwerfer.target);
// Lichtflecken unter den Laternen
const kegel = viele(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), biegen(new THREE.MeshBasicMaterial({ map: M.flaechen.schein(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), 20);

// Wetter: Regenfäden, Styroporschnee, Sandkörner
const TROPFEN = 260;
const nieder = viele(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false }), TROPFEN);
const tropfen = Array.from({ length: TROPFEN }, () => ({ x: (Math.random() - .5) * 26, y: Math.random() * 10, z: 2 - Math.random() * 34, w: Math.random() * 6 }));
const FALL = { flusen: [.07, .05, .2, .5, 0xb9b0a4], staub: [.04, .04, .04, .3, 0xb9b9c0], meteor: [.06, 1.1, .06, 15, 0xffa845], regen: [.02, .6, .02, 19, 0xdfe9ec], schnee: [.07, .07, .07, 2.6, 0xffffff], sand: [.035, .03, .3, .8, 0xc99a58] };
const wt = { weit: 1, menge: 0, nass: 0, wind: 0 }, ton1 = new THREE.Color(), ton2 = new THREE.Color();
let fallArt = 'regen';
function wetterZeichnen(Z, dt) {
  const w = WELTEN[weltNr], ziel = WETTER[Z.wetter || 'klar'], k = dt ? Math.min(1, dt * .9) : 0;
  if (Z.s < 5) Object.assign(wt, { weit: ziel.weit, menge: ziel.menge, nass: ziel.nass, wind: ziel.wind });
  if (ziel.art && ziel.art !== fallArt) { wt.menge = 0; fallArt = ziel.art; }
  for (const n of ['weit', 'menge', 'nass', 'wind']) wt[n] += (ziel[n] - wt[n]) * k;
  // Dunst und Rückwand rücken mit der Sichtweite zusammen
  const truebe = 1 - wt.weit;
  ton1.set(w.himmel); if (fallArt !== 'sand' && !w.sterne) ton1.lerp(ton2.set(w.abend ? 0x4d5762 : 0xb4bec0), Math.min(.8, truebe * 1.6));
  szene.fog.color.copy(ton1); szene.fog.near = 95 * wt.weit * wt.weit; szene.fog.far = 215 * wt.weit;
  wand.material.color.set(0xffffff).lerp(ton1, Math.min(.85, truebe * 1.4));
  huegel.forEach((m, i) => m.color.set(w.huegel[i]).lerp(ton1, Math.min(1, truebe * 2)));
  belag.color.set(w.strasse).multiplyScalar(1 - wt.nass * .38); belag.specular.setScalar(wt.nass * .55); glanz.intensity = wt.nass * 1.3;
  const [b, h, t, tempo, f] = FALL[fallArt], zahl = Math.round(TROPFEN * wt.menge * (stufe > 2 ? .5 : 1));
  nieder.material.color.setHex(f); nieder.count = zahl;
  const drift = wt.wind * (Z.boe ?? 1) * 3;
  for (let i = 0; i < zahl; i++) {
    const p = tropfen[i];
    p.y -= tempo * dt; p.x += (drift + (fallArt === 'schnee' ? Math.sin(zeit * 1.5 + p.w) : 0)) * dt; p.z += (Z.art === 'fahrt' ? Z.v : 0) * dt * .8;
    if (p.y < 0) p.y += 10; if (p.z > 1) p.z -= 34; if (p.x > 13) p.x -= 26; if (p.x < -13) p.x += 26;
    hilf.rotation.set(['regen', 'meteor'].includes(fallArt) ? -Math.min(1.1, Z.v * .03) : 0, 0, -drift * .06); hilf.position.set(p.x + Z.x, ['sand', 'staub', 'flusen'].includes(fallArt) ? p.y * .5 : p.y, p.z); hilf.scale.set(b, h, t); hilf.updateMatrix(); nieder.setMatrixAt(i, hilf.matrix);
  }
  hilf.rotation.set(0, 0, 0); nieder.instanceMatrix.needsUpdate = true;
}
const pfosten = viele(M.pfosten(), matt, 20);
const wolken = viele(M.wolke(), watte, 8);
const dunkel = viele(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), biegen(new THREE.MeshBasicMaterial({ map: M.flaechen.schatten(), transparent: true, depthWrite: false })), DUNKEL);
const kruemel = viele(new THREE.BoxGeometry(.05, .1, .16), biegen(new THREE.MeshLambertMaterial()), 60);
const krumen = [];
export function streuen(zahl, x, y, z, farben, wucht) {
  for (let i = 0; i < zahl; i++) {
    if (krumen.length >= 60) krumen.shift();
    krumen.push({ x, y, z, vx: (Math.random() - .5) * wucht, vy: Math.random() * wucht * .8, vz: (Math.random() - .7) * wucht, t: 1.3, f: farben[i % farben.length] });
  }
}

// Schilder am Highscore
const tor = new THREE.Mesh(M.bogen(), matt); tor.frustumCulled = false; szene.add(tor);
const schildMat = biegen(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
const schild = new THREE.Mesh(new THREE.PlaneGeometry(3, .9), schildMat); schild.position.set(0, 3.55, .06); schild.frustumCulled = false; tor.add(schild);
export function torMalen(best) {
  schildMat.map?.dispose();
  schildMat.map = M.malen(512, 154, (c, b, h) => {
    c.fillStyle = '#f3eee2'; c.fillRect(0, 0, b, h); c.strokeStyle = '#2b2a28'; c.lineWidth = 10; c.strokeRect(5, 5, b - 10, h - 10);
    c.fillStyle = '#2b2a28'; c.textAlign = 'center'; c.font = '600 84px Schild,Arial'; c.fillText(`Highscore ${best} m`, b / 2, 106, b - 40);
  });
  schildMat.needsUpdate = true;
}

const FORM = M.dinge(), uhrwerk = M.schluessel();
export const MASSE = Object.fromEntries(Object.entries({ ...FORM, ...M.ARTEN }).map(([k, { form, blank, bau, ...rest }]) => [k, rest]));
// Bahnübergang: Teile werden einmal gebaut und wiederverwendet
const bahnForm = [], signalRot = biegen(new THREE.MeshBasicMaterial({ color: 0x4a1512 }));
let schrankenForm, zugForm;
const lampenForm = new THREE.CircleGeometry(.2, 18);
function bahnBauen() {
  const g = new THREE.Group(), dazu = (form, stoff, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(form, stoff); m.position.set(x, y, z); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  dazu(bahnForm[weltNr] ??= M.bahnuebergang(weltNr), matt);
  schrankenForm ??= M.schranke(); zugForm ??= M.zug();
  const arme = [[-5.5, 4.5], [5.5, 4.5], [-5.5, -4.5], [5.5, -4.5]].map(([x, z]) => { const m = dazu(schrankenForm, matt, x, 1, z); m.rotation.y = x > 0 ? Math.PI : 0; return m; });
  dazu(lampenForm, signalRot, 5.9, 2.05, 5.72);
  const zug = dazu(zugForm, blank); zug.visible = false;
  g.userData.bahn = { arme, zug };
  szene.add(g);
  return g;
}
function bahnZeichnen(d) {
  const { arme, zug } = d.g.userData.bahn;
  for (const a of arme) a.rotation.z = (1 - d.zu) * 1.35;
  zug.visible = d.zug > -26 && d.zug < 26 + M.ZUGLANG; zug.position.x = d.zug;
  signalRot.color.setHex(d.t >= 0 && d.zu + (d.t < d.ab + 2) > 0 && (ruhig || d.t % .9 < .55) ? 0xff3b28 : 0x4a1512);
}
export function dingBauen(art, umgedreht) {
  if (art === 'bahn') return bahnBauen();
  const a = FORM[art] ??= { ...M.ARTEN[art], form: M.ARTEN[art].bau() }, m = new THREE.Mesh(a.form, a.blank ? blank : matt);
  m.frustumCulled = false; m.castShadow = a.typ !== 'fleck'; m.receiveShadow = true;
  if (umgedreht) m.rotation.y = Math.PI;
  if (art === 'karte') m.scale.setScalar(1.25);
  if (a.typ === 'auto' && !a.ohne) {
    const k = new THREE.Mesh(uhrwerk, blank); k.position.set(0, 1.05, -a.lang); k.frustumCulled = false;
    m.add(k); m.userData.schluessel = k;
  }
  szene.add(m);
  return m;
}
export const dingWeg = m => szene.remove(m);

// ---------- Lenker aus der Sicht des Fahrers (Form nach der Skizze) ----------
const lenker = new THREE.Group(); kamera.add(lenker); szene.add(kamera);
const lack = new THREE.MeshPhongMaterial({ shininess: 90, specular: 0x888888 }), gummi = new THREE.MeshPhongMaterial({ color: 0x2e2c2a, shininess: 25, specular: 0x444444 });
const chrom = new THREE.MeshPhongMaterial({ color: STIL.blech, shininess: 120, specular: 0xffffff }), messing = new THREE.MeshPhongMaterial({ color: STIL.gold, shininess: 90, specular: 0xffe0a0 });
const scheibe = new THREE.MeshPhongMaterial({ color: 0xbfd6d6, transparent: true, opacity: .28, shininess: 140, side: THREE.DoubleSide, depthWrite: false });
function haube(b, hoch, spitz, dick) {
  const s = new THREE.Shape(); s.moveTo(-b, -.34).bezierCurveTo(-b * .95, hoch * .6, -b * spitz, hoch, 0, hoch).bezierCurveTo(b * spitz, hoch, b * .95, hoch * .6, b, -.34);
  return new THREE.ExtrudeGeometry(s, { depth: dick, bevelSize: .025, bevelThickness: .035, bevelSegments: 5, curveSegments: 24 });
}
// Schmuck aus den Erfolgen
// optik(i): gewähltes Aussehen für Motorrad i als { lack, muster, … } mit den Einträgen aus M.OPTIK
export const schmuck = { lack: 0, ente: false, optik: () => ({}), figur: false };
const lackFarbe = i => M.LACKE[schmuck.lack] ?? schmuck.optik(i).lack?.farbe ?? RAEDER[i].farbe;
// Muster auf allem, was die Lackfarbe trägt. orte: quer, flamme (nach hinten), zacke, u, v in Metern
const muster = { uMuster: { value: 0 }, uLack: { value: new THREE.Color() }, uZwei: { value: new THREE.Color() } };
function bemustern(m, name, orte, nurLack) {
  const vorher = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    vorher.call(m, s); Object.assign(s.uniforms, muster);
    s.vertexShader = 'varying vec3 vOrt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrt = position;');
    s.fragmentShader = 'varying vec3 vOrt; uniform int uMuster; uniform vec3 uLack, uZwei;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (uMuster > 0${nurLack ? ' && distance(vColor.rgb, uLack) < .004' : ''}) {
        float quer = ${orte.quer}, flamme = ${orte.flamme}, zacke = ${orte.zacke}; vec2 uv = ${orte.uv};
        if (uMuster == 1 && abs(abs(quer) - .035) < .02) diffuseColor.rgb = uZwei;
        if (uMuster == 2) {
          float t = flamme - .2 + .17 * abs(fract(zacke / .1) * 2. - 1.) + .03 * sin(zacke * 40.);
          if (t > 0.) diffuseColor.rgb = mix(uZwei, vec3(.8, .1, .02), smoothstep(.03, .2, t));
        }
        if (uMuster == 3 && length(fract(uv / .075) - .5) < .27) diffuseColor.rgb = uZwei;
        if (uMuster == 4) { vec2 k = fract(uv / .05); if (min(k.x, k.y) < .11) diffuseColor.rgb = vec3(.27, .4, .63); }
        if (uMuster == 5) diffuseColor.rgb = pow(.55 + .45 * cos(6.283 * (uv.x * 1.1 + uv.y * .7 + vec3(0., .67, .33))), vec3(1.6));
      }`);
  };
  m.customProgramCacheKey = () => name;
  return m;
}
function musterSetzen(i) {
  const m = schmuck.optik(i).muster;
  muster.uMuster.value = schmuck.lack > 1 ? schmuck.lack + 2 : schmuck.lack ? 0 : m?.nr ?? 0;
  muster.uLack.value.set(lackFarbe(i)); muster.uZwei.value.set(m?.farbe ?? 0xffffff);
}
bemustern(lack, 'haube', { quer: 'vOrt.x * .6', flamme: '.3 - vOrt.y * 1.3', zacke: 'vOrt.x * .8', uv: 'vOrt.xy' }, false);
const ente = new THREE.Mesh(M.ente(), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x666666 }));
ente.scale.setScalar(.085); lenker.add(ente);
const hauben = RAEDER.map(({ bau: i }) => {
  const g = new THREE.Group(), [b, h, sp] = [[.31, .2, .75], [.33, .24, .6], [.37, .25, .7], [.36, .29, .3]][i];
  const zier = new THREE.Mesh(haube(b + .012, h + .012, sp, .02), i === 0 ? chrom : i === 1 ? chrom : messing); zier.position.z = -.03;
  g.add(new THREE.Mesh(haube(b, h, sp, .05), lack), zier);
  if (i > 1) { const s = new THREE.Mesh(haube(b * .86, h + (i === 2 ? .13 : .09), sp, .005), scheibe); s.position.z = -.08; g.add(s); }
  g.position.set(0, -.46, -1.12); lenker.add(g);
  return g;
});
function strecke(punkte, dick, stoff) { lenker.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map(p => new THREE.Vector3(...p))), 18, dick, 10), stoff)); }
const rueckBild = new THREE.WebGLRenderTarget(384, 192), rueck = new THREE.PerspectiveCamera(34, 2, .3, 90), glaeser = [];
const leerSpiegel = new THREE.MeshBasicMaterial({ color: 0xb4c9c6 }), vollSpiegel = new THREE.MeshBasicMaterial({ map: rueckBild.texture });
for (const s of [-1, 1]) {
  strecke([[s * .2, -.5, -1.06], [s * .34, -.43, -1.04], [s * .5, -.33, -1.02], [s * .57, -.29, -1]], .019, chrom);
  strecke([[s * .46, -.352, -1.02], [s * .52, -.318, -1.01], [s * .62, -.262, -.99]], .031, gummi);
  strecke([[s * .43, -.33, -1.05], [s * .52, -.27, -1.07], [s * .63, -.23, -1.05]], .009, chrom);
  strecke([[s * .4, -.37, -1.05], [s * .33, -.31, -1.09], [s * .2, -.36, -1.12]], .007, gummi);
  strecke([[s * .47, -.34, -1.03], [s * .53, -.26, -1.05], [s * .63, -.2, -1.04]], .01, gummi);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.097, .014, 10, 36), gummi); ring.position.set(s * .65, -.13, -1.02); lenker.add(ring);
  const form = new THREE.CircleGeometry(.092, 32), uv = form.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, (s < 0 ? 1 : .5) - uv.getX(i) * .5);   // spiegelverkehrt, je Seite eine Hälfte
  const glas = new THREE.Mesh(form, leerSpiegel); glas.position.set(s * .65, -.13, -1.018); lenker.add(glas); glaeser.push(glas);
}
const blatt = Object.assign(document.createElement('canvas'), { width: 640, height: 250 }), stift = blatt.getContext('2d'), blattBild = new THREE.CanvasTexture(blatt);
blattBild.colorSpace = THREE.SRGBColorSpace;
const instrument = new THREE.Mesh(new THREE.PlaneGeometry(.54, .211), new THREE.MeshBasicMaterial({ map: blattBild, transparent: true }));
instrument.position.set(0, -.455, -1.0); instrument.layers.set(1); kamera.layers.enable(1); lenker.add(instrument);
let zuletzt = '';
export const instrumentNeu = () => { zuletzt = ''; };
function instrumentMalen(Z, rad) {
  if (stil() === 'neon') rad = { ...rad, blatt: '#120e2c', schrift: '#7ffaf4', rand: '#ff3fa4' };
  const kmh = Math.round(Z.v * 3.6), m = Math.floor(Z.s), neu = kmh + '/' + m + rad.name;
  if (zuletzt === neu) return;
  zuletzt = neu;
  const c = stift;
  c.setTransform(1.25, 0, 0, 1.25, 0, 0); c.clearRect(0, 0, 512, 200);
  c.beginPath(); c.moveTo(100, 10);
  c.bezierCurveTo(170, 10, 200, 34, 256, 34); c.bezierCurveTo(312, 34, 342, 10, 412, 10);
  c.bezierCurveTo(530, 10, 530, 190, 412, 190); c.bezierCurveTo(342, 190, 312, 166, 256, 166);
  c.bezierCurveTo(200, 166, 170, 190, 100, 190); c.bezierCurveTo(-18, 190, -18, 10, 100, 10);
  c.fillStyle = rad.blatt; c.fill(); c.lineWidth = 9; c.strokeStyle = rad.rand ?? (rad.blatt === '#2b2a28' ? '#e3b23c' : '#2b2a28'); c.stroke();
  // Tempobogen
  c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = 'rgba(130,125,115,.4)'; c.beginPath(); c.arc(125, 103, 74, Math.PI * .8, Math.PI * 2.2); c.stroke();
  c.strokeStyle = rad.schrift; c.beginPath(); c.arc(125, 103, 74, Math.PI * .8, Math.PI * (.8 + 1.4 * Math.min(1, kmh / rad.top)) + .001); c.stroke();
  c.fillStyle = rad.schrift; c.textAlign = 'center';
  c.font = '600 78px Schild,Arial'; c.fillText(kmh, 125, 122); c.fillText(m, 372, 116, 170);
  c.font = '600 32px Schild,Arial'; c.fillText('km/h', 125, 158); c.fillText('Meter', 372, 156);
  blattBild.needsUpdate = true;
}

// ---------- Garage: das ganze Motorrad auf einem Sockel ----------
const garage = new THREE.Scene(), auge = new THREE.PerspectiveCamera(30, 1, .1, 60), dreh = new THREE.Group();
garage.background = new THREE.Color(0xc4d3c8); garage.add(dreh);
const gLicht = lampen(garage); { const k = gLicht[1].shadow.camera; k.left = k.bottom = -4.5; k.right = k.top = 4.5; k.near = 1; k.far = 26; gLicht[1].shadow.mapSize.set(1024, 1024); gLicht[1].shadow.normalBias = .015; }
const tisch2 = M.flaechen.tisch(); tisch2.repeat.set(5, 5);
const flaeche = new THREE.Mesh(new THREE.PlaneGeometry(26, 20).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tisch2 })); flaeche.position.set(0, -.2, -2); garage.add(flaeche);
const gMatt = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), gBlank = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 80, specular: 0x777777 });
const sockel = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, .16, 48), new THREE.MeshPhongMaterial({ color: 0x8a5a36, shininess: 30 })); sockel.position.y = -.09;
const filz = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .02, 48), new THREE.MeshLambertMaterial({ color: STIL.gras })); 
dreh.add(sockel, filz);
const grund = new THREE.MeshBasicMaterial({ map: M.flaechen.schatten(), transparent: true, depthWrite: false });
for (const [y, a, b, ziel] of [[.013, 1, .34, dreh], [-.19, 1.7, 1.6, garage]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), grund); m.position.y = y; m.scale.set(a, 1, b); ziel.add(m); }
M.baeume().forEach((f, i) => { for (const [x, z, g] of [[[-3.4, -3.2, .5], [4.1, -4.2, .6]], [[-2.3, -4, .5], [3, -3.6, .42]], [[2.4, -2.4, .4], [-4.4, -2.6, .5]]][i]) { const m = new THREE.Mesh(f, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: [STIL.baum, 0x466b45, 0x78903f][i] })); m.position.set(x, -.2, z); m.scale.setScalar(g); garage.add(m); } });
for (const [art, x, z, g, d] of [['auto', 2.1, -1.7, .3, -.7], ['kiste', -2, -1.6, .4, .4], ['kanister', -1.5, -1.15, .3, .5]]) { const m = new THREE.Mesh(FORM[art].form, FORM[art].blank ? gBlank : gMatt); m.position.set(x, -.2, z); m.scale.setScalar(g); m.rotation.y = d; garage.add(m); }
const formen = {};
function radForm(i) {
  const farbe = lackFarbe(i), felge = schmuck.optik(i).felge?.farbe;
  return formen[[i, farbe, felge]] ??= M.motorrad(i, { farbe, felge });
}
function figur(i) {
  const o = schmuck.optik(i), helm = o.helm?.farbe, jacke = o.jacke?.farbe, aufsatz = o.aufsatz?.id;
  return formen[['fahrer', i, helm, jacke, aufsatz]] ??= M.fahrer(i, { helm, jacke, aufsatz });
}
const radLage = { quer: 'vOrt.z', flamme: 'vOrt.x', zacke: 'vOrt.y', uv: 'vOrt.xy' };
const gRad = bemustern(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 80, specular: 0x777777 }), 'garage', radLage, true);
const wRad = bemustern(biegen(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x777777 })), 'strasse', radLage, true);
// Bodenlicht: heller Fleck unter der Maschine
const lichtBild = M.flaechen.weich(), bodenlicht = ziel => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: lichtBild, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  m.frustumCulled = false; m.renderOrder = 2; ziel.add(m); return m;
};
function lichtSetzen(m, i) { const f = schmuck.optik(i).licht?.farbe; m.visible = f !== undefined; if (m.visible) m.material.color.set(f); }
const ente2 = new THREE.Mesh(ente.geometry, ente.material); ente2.scale.setScalar(.2); ente2.position.set(.45, .01, .66); ente2.rotation.y = 2.6; dreh.add(ente2);
export const huepfen = () => { sprung = 1; };
const raeder = RAEDER.map((_, i) => { const m = new THREE.Mesh(radForm(i), gRad); m.visible = false; dreh.add(m); return m; });
const gLichtfleck = bodenlicht(dreh); gLichtfleck.position.y = .024; gLichtfleck.scale.set(1.02, 1, .62);
const gMensch = new THREE.Mesh(raeder[0].geometry, gBlank); dreh.add(gMensch);
const liegend = RAEDER.map((_, i) => { const m = new THREE.Mesh(raeder[i].geometry, wRad); m.visible = false; m.frustumCulled = false; m.castShadow = true; szene.add(m); return m; });
let drehung = -.45, gezeigt = -1, sprung = 0;
let farbWelt = -1;
function garageZeichnen(dt, wahl, welt) {
  if (welt !== farbWelt) { farbWelt = welt; garage.background.set(WELTEN[welt].himmel).multiplyScalar(.93); filz.material.color.set(WELTEN[welt].boden[0]); }
  if (wahl !== gezeigt) { raeder.forEach((m, i) => { m.visible = i === wahl; }); gezeigt = wahl; sprung = ruhig ? 0 : 1; }
  sprung = Math.max(0, sprung - dt * 3.5);
  musterSetzen(wahl); raeder[wahl].geometry = radForm(wahl); lichtSetzen(gLichtfleck, wahl); ente2.visible = schmuck.ente;
  raeder[wahl].position.y = .01 + sprung * sprung * .25;
  gMensch.visible = schmuck.figur; if (schmuck.figur) { gMensch.geometry = figur(wahl).form; gMensch.position.y = raeder[wahl].position.y; }
  if (!ruhig) drehung += dt * .35;
  dreh.rotation.y = drehung;
  // Motorrad mittig in den Platz setzen, den die Tafel frei lässt
  const B = innerWidth, H = innerHeight, t = $('tafel').getBoundingClientRect(), quer = B > H;
  const fb = quer ? B - t.right : B, fh = quer ? H : Math.max(80, t.top), hoehe = Math.max(2.6 * H / fb, (schmuck.figur ? 2.8 : 1.9) * H / fh), mitte = schmuck.figur ? .95 : .5;   // mit Fahrer mehr Platz nach oben
  auge.aspect = B / H; auge.position.set(0, mitte + hoehe * .28, hoehe / 2 / Math.tan(Math.PI / 12)); auge.lookAt(0, mitte, 0);
  auge.setViewOffset(B, H, quer ? -t.right / 2 : 0, quer ? 0 : (H - fh) / 2, B, H);
  garage.traverse(m => { if (m.isMesh && m.material !== grund && m !== gLichtfleck) m.castShadow = m.receiveShadow = true; });
  gLicht[1].position.set(...(stil() === 'modern' ? [-6, 5, 5] : [-5, 8, 6]));
  maler.shadowMap.needsUpdate = true;
  ausgeben(garage, auge, zeit, .78);
}

// ---------- Ansicht von hinten: ganzes Motorrad mit Fahrer ----------
const hinten = new THREE.Group(), maschine = new THREE.Mesh(raeder[0].geometry, wRad), mensch = new THREE.Mesh(raeder[0].geometry, blank);
const lichtfleck = bodenlicht(hinten); lichtfleck.position.y = .035; lichtfleck.scale.set(1.15, 1, 1.75); biegen(lichtfleck.material);
let puff = 0;
const ruecklicht = new THREE.Mesh(new THREE.BoxGeometry(.16, .08, .04), biegen(new THREE.MeshBasicMaterial({ color: 0x7a1c16 })));
const ente3 = new THREE.Mesh(ente.geometry, ente.material); ente3.scale.setScalar(.15);   // fährt auf dem Gepäckplatz mit
for (const m of [maschine, mensch, ruecklicht, ente3]) { m.frustumCulled = false; m.castShadow = m !== ruecklicht; hinten.add(m); }
hinten.position.z = -1; hinten.rotation.order = 'YXZ'; szene.add(hinten);
let sicht = 0, folgeX = 0, folgeY = 0, nick = 0;   // sicht 0: vom Fahrersitz, 1: von hinten
export function sichtSetzen(n) {
  sicht = n ? 1 : 0;
  (sicht ? kamera : lenker).add(instrument);
  instrument.scale.setScalar(1); instrument.position.set(0, -.455, -1);
  scheinwerfer.position.set(0, sicht ? -.55 : -.5, sicht ? -6 : -1.7); scheinwerfer.target.position.y = sicht ? 1.4 : -2.2;
}
function hintenZeichnen(Z, dt, wahl, kipp, blick) {
  hinten.visible = sicht === 1;
  if (!sicht) return;
  maschine.geometry = radForm(wahl); lichtSetzen(lichtfleck, wahl);
  const f = figur(wahl), seite = Z.seite || 1, schraeg = ruhig ? 0 : klemme(-Z.vx * .06 + neigung * .5, -.55, .55);
  mensch.geometry = f.form;
  maschine.rotation.y = mensch.rotation.y = Math.PI / 2;
  const steil = Z.luft ? klemme(Z.vy * .05, -.2, .3) : Z.y > .02 && Z.art !== 'ausblick' ? Math.atan(M.RAMPE.hoch / M.RAMPE.lang) : 0;
  nick += ((ruhig ? 0 : steil) - nick) * Math.min(1, dt * 12);
  hinten.position.x = Z.x; hinten.position.y = Z.y - Z.stoss * .05;
  hinten.rotation.set(nick * (1 - kipp), ruhig ? 0 : klemme(-Z.vx * .035, -.25, .25), 0);
  maschine.rotation.z = 0; maschine.position.set(0, kipp * .14, 0);
  // Schräglage um die Aufstandslinie. Beim Unfall fällt nur die Maschine um, der Fahrer landet daneben auf dem Hosenboden.
  maschine.rotation.x = 0; maschine.quaternion.setFromAxisAngle(LAENGS, schraeg * (1 - kipp) - seite * kipp * 1.45).multiply(QUER);
  mensch.quaternion.setFromAxisAngle(LAENGS, schraeg * 1.12 * (1 - kipp)).multiply(QUER);
  mensch.position.set(seite * kipp * 1.6, Math.sin(kipp * Math.PI) * .7 - kipp * (f.sitz - .2), kipp * .3);
  const w = [.56, .7, .74, .72][wahl], heck = ente3.position.set(0, [.88, .93, 1.02, 1.12][wahl], w).applyAxisAngle(LAENGS, schraeg);
  ente3.visible = schmuck.ente && !kipp; ente3.rotation.set(0, 0, schraeg); heck.y += Z.stoss * .06;
  // Feuer oder Konfetti aus dem Auspuff, solange man Gas gibt
  const bunt = schmuck.optik(wahl).auspuff?.kruemel;
  if (bunt && Z.gibtGas && Z.art === 'fahrt' && !ruhig && (puff += dt) > .035) {
    puff = 0;
    for (const s of [-1, 1]) {
      if (krumen.length >= 60) krumen.shift();
      krumen.push({ x: Z.x + s * .2, y: Z.y + .42, z: w - .5, vx: s * .5 + (Math.random() - .5) * 1.4, vy: 1 + Math.random() * 1.8, vz: 3 + Math.random() * 3 - Z.v, t: .55, f: bunt[Math.floor(Math.random() * bunt.length)] });
    }
  }
  ruecklicht.visible = !kipp; ruecklicht.position.set(0, .68, w + .24).applyAxisAngle(LAENGS, schraeg); ruecklicht.rotation.z = schraeg;
  ruecklicht.material.color.setHex(Z.bremst ? 0xff3b28 : 0x7a1c16);
  const gross = innerHeight < 520 ? .88 : .62;
  instrument.scale.setScalar(gross); instrument.position.y = -Math.tan(blick * Math.PI / 360) + .106 * gross + .02;
}
const LAENGS = new THREE.Vector3(0, 0, 1), QUER = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);

// ---------- Tempo spürbar machen: Windstreifen am Rand und leichtes Rütteln ----------
const STREIFEN = 26;
const wind = viele(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false }), STREIFEN);
const zuege = Array.from({ length: STREIFEN }, (_, i) => ({ w: i * 2.4, r: 3.4 + i * 37 % 10 * .32, z: -4 - i * 53 % 34 }));
function windZeichnen(Z, dt) {
  const eil = ruhig || Z.art !== 'fahrt' ? 0 : klemme((Z.v * 3.6 - 85) / 110, 0, 1);
  wind.visible = eil > 0;
  if (!eil) return 0;
  wind.material.opacity = .3 + eil * .4; wind.count = Math.ceil(STREIFEN * Math.min(1, .3 + eil));
  zuege.forEach((p, i) => {
    p.z += Z.v * 1.5 * dt; if (p.z > 0) { p.z = p.z % 38 - 38; p.w += 1.7; }
    hin(wind, i, Z.x + Math.cos(p.w) * p.r * 1.35, Math.max(.3, 2.2 + Z.y + Math.sin(p.w) * p.r * .7), p.z, .03, .03, 1.6 + eil * 3.6);
  });
  wind.instanceMatrix.needsUpdate = true;
  return eil;
}

// ---------- Bild ----------
let neigung = 0, takt = 0, zeit = 0;
export function zeichnen(Z, dt, wahl, best, ort, welt) {
  zeit += dt;
  if (Z.art === 'menue') { garageZeichnen(dt, wahl, welt); return; }
  weltBauen(welt); wetterZeichnen(Z, dt);
  const S = Z.s, rad = RAEDER[wahl];
  Z.stoss = Math.max(0, (Z.stoss || 0) - dt * 4);
  // Unfall: erst zur Seite kippen, dann hebt sich der Blick und man sieht den Tisch
  const aus = Z.art === 'ausblick', kipp = aus && Z.sturz && !ruhig ? 1 - (1 - Math.min(1, Z.zeit / .5)) ** 3 : 0;
  const hoch = aus && !ruhig ? weich(klemme((Z.zeit - (Z.sturz ? .75 : .1)) / 1.1, 0, 1)) : 0;
  const kurve = Math.sin(S / 210) * .6 + Math.sin(S / 87 + 1) * .4, an = Math.min(1, S / 150) * (1 - hoch);
  biegung.value.set(kurve * .0011 * an, (Math.sin(S / 170) * .5 + .4) * .00018 * an);
  neigung += ((ruhig ? 0 : -Z.vx * .024 - kurve * an * Z.v * .0012) - neigung) * Math.min(1, dt * 9);
  const eil = windZeichnen(Z, dt), ruettel = Z.luft ? 0 : eil * eil * .016;
  // Am Handy sitzt man etwas höher und der Lenker ist kleiner, damit mehr Straße zu sehen ist
  const handy = innerHeight < 520 && kamera.aspect > 1.4, sitz = handy ? .3 : 0;
  kamera.position.set(Z.x * (1 - hoch) + Math.sin(zeit * 47) * ruettel, 1.45 + sitz + Math.sin(zeit * 61) * ruettel + Z.y - kipp * .8 * (1 - hoch) - Z.stoss * .2 + hoch * 30, hoch * 27);
  kamera.rotation.set(-.06 - sitz * .1 + (Z.luft && !ruhig ? klemme(Z.vy * .012, -.06, .06) : 0) - hoch * .62, 0, neigung * (1 - hoch) - (Z.seite || 1) * kipp * .85 * (1 - hoch));
  if (sicht) {   // Kamera hängt etwas träge hinter dem Motorrad
    const k = Math.min(1, dt * 7);
    if (S < 1) { folgeX = Z.x; folgeY = 0; }
    folgeX += (Z.x * .86 - folgeX) * k; folgeY += (Z.y * .75 - folgeY) * k;
    kamera.position.set(folgeX * (1 - hoch) + Math.sin(zeit * 47) * ruettel, 2.75 + folgeY + Math.sin(zeit * 61) * ruettel - Z.stoss * .1 + hoch * 28, 3.9 + hoch * 23);
    kamera.rotation.set(-.2 - hoch * .48, 0, neigung * .35 * (1 - hoch));
  }
  lenker.visible = !sicht && hoch < .04; instrument.visible = hoch < .04 && !(sicht && aus);
  liegend.forEach((m, i) => { m.visible = !sicht && hoch > .04 && i === wahl; });
  musterSetzen(wahl); liegend[wahl].geometry = radForm(wahl);
  liegend[wahl].position.set(Z.x, Z.sturz ? .15 : 0, 0); liegend[wahl].rotation.set(Z.sturz ? -1.45 : 0, Math.PI / 2 + (Z.sturz ? .5 : 0), 0); 
  lenker.rotation.z = neigung * .8;
  const blick = 60 + (ruhig ? 0 : klemme(Z.v * 3.6 / 240, 0, 1) * (sicht ? 18 : 24)) * (1 - hoch), klein = Math.min(1, kamera.aspect / 1.25) * (handy ? .78 : 1);
  if (Math.abs(kamera.fov - blick) > .05) { kamera.fov = blick; kamera.updateProjectionMatrix(); }
  hintenZeichnen(Z, dt, wahl, aus && Z.sturz ? (ruhig ? 1 : kipp) : 0, blick);
  lenker.scale.setScalar(klein);
  lenker.position.set(0, -.606 * (1 - klein) + Z.stoss * -.05 + (ruhig || Z.luft ? 0 : Math.sin(S * 2.1) * .0015), 1.05 * (klein - Math.tan(Math.PI / 6) / Math.tan(blick * Math.PI / 360)));
  hauben.forEach((h, i) => { h.visible = i === wahl; }); lack.color.setHex(lackFarbe(wahl));
  ente.visible = schmuck.ente; ente.position.set(0, [-.245, -.205, -.195, -.155][rad.bau] + Z.stoss * .05, -1.1); ente.rotation.set(Z.luft && !ruhig ? -.3 : 0, ruhig ? 0 : -neigung * 2.5, ruhig ? 0 : Math.sin(zeit * 7) * .05);
  instrumentMalen(Z, rad);

  // Landschaft vorbeiziehen
  strasse.offset.y = S / 16 % 1; gras.offset.y = S / 12 % 1;
  gischt.visible = meer.visible;
  if (meer.visible) { for (let i = 0; i < 60; i++) { const z = wieder(i * 4.5 - S), q = ruhig ? 0 : Math.sin(zeit * .9 + i * .7); hin(gischt, i, i % 3 ? -13.2 + q * .35 : -17 - i * 7 % 15, .045, z, i % 3 ? .55 + q * .15 : .16, 1, i % 3 ? 4.7 : 2.4); } gischt.instanceMatrix.needsUpdate = true; }
  if (erde.visible && !ruhig) erde.rotation.y = zeit * .02;
  let n = 0;
  const gleise = Z.dinge.filter(d => d.art === 'bahn').map(d => S - d.s);
  for (const { netze, plaetze, breit } of rand) {
    plaetze.forEach((b, i) => {
      const z = wieder(b.s - S);
      const g = gleise.some(q => Math.abs(q - z) < breit * b.g + 2.6) ? 0 : b.g;   // Gleis frei halten
      for (const m of netze) hin(m, i, b.x, 0, z, g, g, g, b.d);
      if (g && n < DUNKEL - 40) hin(dunkel, n++, b.x + .7 * b.g, -.03, z - .4, breit * b.g, 1, breit * b.g * .8);
    });
    for (const m of netze) m.instanceMatrix.needsUpdate = true;
  }
  if (kegel.visible) { for (let i = 0; i < 20; i++) hin(kegel, i, i % 2 ? 4.7 : -4.7, .03, wieder(6 + (i >> 1) * 27 - S), 3.6, 1, 4.6); kegel.instanceMatrix.needsUpdate = true; }
  for (let i = 0; i < 20; i++) hin(pfosten, i, i % 2 ? 5.35 : -5.35, -.05, wieder((i >> 1) * 27 - S));
  pfosten.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 8; i++) hin(wolken, i, (i * 53 % 130) - 65, 24 + i * 7 % 15, -20 - ((i * 25 - S * .12) % 200 + 200) % 200, .8 + i % 3 * .35);
  wolken.instanceMatrix.needsUpdate = true;
  for (const d of Z.dinge) {
    d.g.position.set(d.x, d.hoehe ?? ((d.art === 'kanister' || d.typ === 'extra') && !ruhig ? .12 + Math.sin(zeit * 4) * .08 : 0), S - ort(d));
    if (d.art === 'kanister' || d.art === 'karte' || d.typ === 'extra') d.g.rotation.y = zeit * 1.8;
    if (d.art === 'bahn') bahnZeichnen(d);
    if (d.g.userData.schluessel) d.g.userData.schluessel.rotation.z = -zeit * 5;
    const auto = d.typ === 'auto', lang = d.art === 'rampe';
    if (n < DUNKEL && !d.flach) hin(dunkel, n++, d.x + .15, .02, d.g.position.z - (lang ? 2.7 : 0), (d.halb || 1.3) * 1.35, 1, auto ? d.lang + .7 : lang ? 3 : .95);
  }
  if (sicht && n < DUNKEL) hin(dunkel, n++, Z.x, .025, -1, .55, 1, 1.25);
  while (n < DUNKEL) hin(dunkel, n++, 0, -99, 0, 0);
  dunkel.instanceMatrix.needsUpdate = true;
  tor.visible = best > 100 && best - S < 210 && best - S > -50; tor.position.z = S - best;
  for (const k of krumen) { k.t -= dt; k.vy -= 9.81 * dt; k.x += k.vx * dt; k.y = Math.max(.06, k.y + k.vy * dt); k.z += k.vz * dt + (aus ? 0 : Z.v * dt); }
  for (let i = krumen.length; i--;) if (krumen[i].t <= 0) krumen.splice(i, 1);
  for (let i = 0; i < 60; i++) { const k = krumen[i]; if (k) { hin(kruemel, i, k.x, k.y, k.z, Math.min(1, k.t * 2), undefined, undefined, i); kruemel.setColorAt(i, farbe.set(k.f)); } else hin(kruemel, i, 0, -99, 0, 0); }
  kruemel.instanceMatrix.needsUpdate = true; if (kruemel.instanceColor) kruemel.instanceColor.needsUpdate = true;

  maler.shadowMap.needsUpdate = true;
  const alle = STUFEN[stufe].spiegel;
  for (const g of glaeser) g.material = alle ? vollSpiegel : leerSpiegel;
  if (alle && lenker.visible && takt++ % alle === 0) {
    lenker.visible = false;
    rueck.position.set(Z.x, 1.6 + Z.y, 1); rueck.rotation.set(0, Math.PI, 0);
    const hg = szene.background; szene.background = szene.fog.color;
    maler.setRenderTarget(rueckBild); maler.render(szene, rueck); maler.setRenderTarget(null);
    szene.background = hg; lenker.visible = true;
  }
  ausgeben(szene, kamera, ruhig ? 0 : zeit, .5 - Math.tan(kamera.rotation.x) / Math.tan(kamera.fov * Math.PI / 360) / 2, true);
}
export function stilSetzen(n) { stilWaehlen(n); instrumentNeu(); sonneStellen(); }
export function groesse() {
  maler.setPixelRatio(Math.min(devicePixelRatio, STUFEN[stufe].px));
  maler.setSize(innerWidth, innerHeight, false);
  stilGroesse(maler, innerWidth, innerHeight, maler.getPixelRatio() * (stil() !== 'modell' && stufe > 1 ? .85 : 1), stufe < 2);
  if (weltNr >= 0) sonneStellen();
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
}
export const gueteStufe = () => stufe;
addEventListener('resize', groesse);
groesse();
