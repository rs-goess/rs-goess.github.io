// Rise of the Dragon. Drei Inseln mit je einer Aufgabe, jede macht den Drachen stärker, dann der Endkampf.
// Z.stufe: 0 klein, 1 gefüttert (fliegt höher), 2 Schub, 3 Feuerball
import * as T from './three.module.js';
import { FARBE, LINIEN, RAND, leucht, mitRand, baueDrache, baueInsel, baueBeet, baueKiste, baueMoehre, baueMensch, baueWindrad, baueSchale, baueFackel, baum, blumen, wolkenmeer, voegel, baueWasserfall, baueGras, baueSpur } from './bau.js';
import { U, STILE, baueHimmel, stilLesen, stilMerken } from './stile.js';
import { E, eingabeStart, lesen, loslassen, stickZeigen, tasten, stick } from './eingabe.js';
import { erfolg, erfolgeStart, album, stand, offen } from './erfolge.js';
import { wecken, klangSchritt, melodie } from './klang.js';

const WERTE = {
  tempo: 13, tempoSturz: 17, tempoSteig: 11.5, drehen: 1.7, sog: .5, neigen: .62, laufen: 8,
  groesse: [.85, 1.02, 1.18, 1.36], hoechstens: [24, 46, 46, 46], tiefstens: -30, weit: 150,
  moehren: 6, tragen: 3, ringTreffer: 7, fackelZeit: 27, glutZeit: 11,
  schubTempo: 36, schubDauer: .85, schubPause: 2.2,
  leben: 3, feuerPause: .4, feuerTempo: 46, bossLeben: 9, runde: 3, wurfPause: [2.5, 2.4, 2.1], kugelTempo: [15, 16, 17]
};
const $ = id => document.getElementById(id), wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), klemm = T.MathUtils.clamp, misch = T.MathUtils.lerp;
const weich = (a, b, k, dt) => misch(a, b, 1 - Math.exp(-k * dt)), winkel = w => Math.atan2(Math.sin(w), Math.cos(w));

// ---------- Bühne ----------
const maler = new T.WebGLRenderer({ canvas: $('bild'), antialias: true, powerPreference: 'high-performance' });
maler.shadowMap.enabled = true; maler.shadowMap.type = T.PCFShadowMap;
const welt = new T.Scene(), kamera = new T.PerspectiveCamera(55, 1, .4, 420);
const himmelHell = new T.Color(FARBE.himmel), himmelDunkel = new T.Color(), obenHell = new T.Color(), obenDunkel = new T.Color(), himmel = baueHimmel(); welt.add(himmel); let stil = STILE[0];
welt.background = himmelHell.clone(); welt.fog = new T.Fog(FARBE.himmel, 80, 300);
const sonne = new T.DirectionalLight('#FFF6E0', 2.7); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); sonne.shadow.normalBias = .07;
Object.assign(sonne.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 120 });
welt.add(sonne, sonne.target, new T.HemisphereLight('#FFFFFF', '#B9C2A0', 1.1));

// Bildschärfe passt sich dem Gerät an: ruckelt es, wird erst die Auflösung, dann der Schatten gespart.
const GUETE = [1.5, 1.25, 1, .8, .65]; let guete = 0, bildZeit = 1 / 60, bildZahl = 0;
function groesse() {
  const b = innerWidth, h = innerHeight; const schaerfe = stil.zeilen ? stil.zeilen / Math.min(h, b * .75) : Math.min(devicePixelRatio, GUETE[guete]); maler.setPixelRatio(schaerfe); maler.setSize(b, h, false); U.uKaro.value = Math.max(8, Math.round(Math.min(b, h) / 27 * schaerfe));
  kamera.aspect = b / h; kamera.fov = b < h ? 70 : 55; kamera.updateProjectionMatrix(); stickZeigen();
}
function gueteMessen(dt) {
  if (dt > .25) return; bildZeit = misch(bildZeit, dt, .05); if (++bildZahl < 80) return;
  if (bildZeit > 1 / 44 && guete < GUETE.length - 1) { guete++; bildZahl = 0; bildZeit = 1 / 60; if (guete === 2) for (const g of gras) g.count >>= 1; if (guete === 3) sonne.castShadow = false; if (guete === 4) for (const g of gras) g.visible = false; groesse(); }
}

const start = baueInsel({ x: 0, y: 0, z: 0, r: 13, tief: 19, saat: 1, wellen: [[.07, 2, .4], [.05, 5, 1], [.03, 9, 2]], schmuck: (b, z, u) => blumen(b, z, u, 9, ['#F6F3E6', '#B9A6D3']) });
const futter = baueInsel({ x: 42, y: 5, z: -78, r: 18, tief: 32, saat: 5, wellen: [[.12, 2, 2.6], [.08, 3, .6], [.03, 7, 1]], schmuck: (b, z, u) => blumen(b, z, u, 11, ['#F6F3E6', '#E9B7C0'], (x, y) => Math.hypot(x - 8, y - 2.5) < 7 || Math.hypot(x + 5, y + 6.5) < 3) });
const windInsel = baueInsel({ x: -76, y: 13, z: -34, r: 14, tief: 26, saat: 8, wellen: [[.1, 3, 1], [.06, 4, .3], [.03, 8, 1]], schmuck: (b, z, u) => { blumen(b, z, u, 10, ['#B9A6D3', '#F6F3E6', '#9DC3DA']); baum(b, -7, -5, 1.1); baum(b, -4, 7.5, .85); baum(b, -9.5, 2.5, .7); } });
const feuerInsel = baueInsel({ x: -42, y: 3, z: -146, r: 17, tief: 30, saat: 12, oben: '#A7805A', kante: '#7D5C44', fels: '#8A6A5C', wellen: [[.08, 2, 1.2], [.07, 5, .6], [.04, 9, 1]] });
const inseln = [start, futter, windInsel, feuerInsel];
const fern = [[-150, 16, -190, 15], [120, 28, -190, 20], [-140, -6, 60, 13], [115, 2, 40, 14], [40, 34, -240, 17]].map(([x, y, z, r], i) => baueInsel({ x, y, z, r, tief: r * 1.6, saat: i + 21, nah: false, wellen: [[.1, 2, i], [.06, 5, i * 2]] }));
for (const i of [...inseln, ...fern]) welt.add(i.gruppe);
const schwarm = voegel(7), wasser = baueWasserfall(3.4, 30), wasserW = 2.5; wasser.position.set(Math.cos(wasserW) * (windInsel.umriss(wasserW) - 2.5), 0, Math.sin(wasserW) * (windInsel.umriss(wasserW) - 2.5)); wasser.rotation.y = Math.PI / 2 - wasserW; windInsel.gruppe.add(wasser); welt.add(wolkenmeer(150), schwarm);

const beet = baueBeet(5, 3), kiste = baueKiste(), windrad = baueWindrad(), schale = baueSchale();
beet.gruppe.position.set(8, 0, 2.5); beet.gruppe.rotation.y = -.5; kiste.gruppe.position.set(-5, 0, -6.5); kiste.gruppe.rotation.y = .5; futter.gruppe.add(beet.gruppe, kiste.gruppe);
windrad.gruppe.position.set(5, 0, -6); windrad.gruppe.scale.setScalar(.8); windrad.gruppe.rotation.y = .5; windInsel.gruppe.add(windrad.gruppe); feuerInsel.gruppe.add(schale.gruppe);
const pflanzen = [0, 2, 5, 7, 9, 14].map(i => { const m = baueMoehre(); m.position.set(beet.plaetze[i][0], .55, beet.plaetze[i][1]); m.scale.setScalar(1.25); beet.gruppe.add(m); return { m, da: true, ort: V() }; });
const fackeln = [0, 1, 2, 3, 4].map(i => { const f = baueFackel(), w = i / 5 * Math.PI * 2 + .3; f.gruppe.position.set(Math.sin(w) * 10, 0, Math.cos(w) * 10); feuerInsel.gruppe.add(f.gruppe); return { ...f, rest: 0, ort: V(feuerInsel.x + Math.sin(w) * 10, feuerInsel.y, feuerInsel.z + Math.cos(w) * 10) }; });
futter.gruppe.updateMatrixWorld(true); for (const p of pflanzen) p.m.getWorldPosition(p.ort); const kisteOrt = kiste.gruppe.getWorldPosition(V());
const hindernisse = [[kisteOrt.x, kisteOrt.z, 2.7], [windInsel.x + 5, windInsel.z - 6, 1.2], [windInsel.x - 7, windInsel.z - 5, 1.2], [windInsel.x - 4, windInsel.z + 7.5, 1.1], [windInsel.x - 9.5, windInsel.z + 2.5, 1], [feuerInsel.x, feuerInsel.z, 3], ...fackeln.map(f => [f.ort.x, f.ort.z, 1.1])];

const gras = [baueGras(start, 420, [], '#8FA956', FARBE.grasDunkel), baueGras(futter, 520, [[8, 2.5, 6.6], [-5, -6.5, 3]], '#8FA956', FARBE.grasDunkel), baueGras(windInsel, 420, [[5, -6, 1], [Math.cos(wasserW) * 12, Math.sin(wasserW) * 12, 3]], '#9DB765', '#5F7A38'), baueGras(feuerInsel, 120, [[0, 0, 4]], '#C49A5E', '#7D5C44')];
const spuren = [-1, 1].map(s => { const m = baueSpur(); welt.add(m); return { s, m, dick: 0 }; });

// Ringe im Bogen um die Windinsel, fließende Punkte zeigen den Weg zum nächsten
const ringForm = new T.TorusGeometry(6.2, .42, 6, 32), RINGE = 7;
const ringe = Array.from({ length: RINGE }, (_, i) => { const w = .5 - i / RINGE * 5.4, p = V(windInsel.x + Math.cos(w) * 33, 20 + Math.sin(i * 1.15) * 3.5 + i * .8, windInsel.z + Math.sin(w) * 33), m = mitRand(ringForm, leucht(FARBE.hell)); m.position.copy(p); m.rotation.y = -w; m.visible = false; welt.add(m); return { m, p, w, n: V(Math.sin(w), 0, -Math.cos(w)) }; });

const PN = 10, wegPunkte = new T.InstancedMesh(new T.IcosahedronGeometry(.24, 1), leucht(FARBE.gelb), PN); wegPunkte.frustumCulled = false; wegPunkte.visible = false; welt.add(wegPunkte);

const drache = baueDrache(), boss = baueMensch(); welt.add(drache.gruppe, boss.gruppe);
const BOSS = V(-14, 9, -72), BOSS_TIEF = 9, BOSS_HOCH = 31;
const schlund = new T.Mesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: FARBE.gefahr, fog: false })), innen = new T.Mesh(schlund.geometry, new T.MeshBasicMaterial({ color: '#2A161C', fog: false }));
innen.position.y = .4; innen.scale.setScalar(.84); schlund.add(innen); schlund.position.set(BOSS.x, -36, BOSS.z); welt.add(schlund);
const fleck = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: FARBE.tinte, transparent: true, opacity: .3, depthWrite: false })); welt.add(fleck);

const vorrat = (n, bau) => Array.from({ length: n }, () => { const m = bau(); m.visible = false; welt.add(m); return { m, v: V(), rest: 0 }; }), ballForm = new T.IcosahedronGeometry(1, 1);
const feuer = vorrat(8, () => { const m = mitRand(ballForm, leucht(FARBE.gelb)); m.scale.setScalar(.65); return m; }), kugeln = vorrat(24, () => mitRand(ballForm, leucht(FARBE.gefahr)));
const TN = 150, teilchen = Array.from({ length: TN }, () => ({ p: V(), v: V(), rest: 0, dauer: 1, g: 0, s: 1 })), teilchenBild = new T.InstancedMesh(new T.IcosahedronGeometry(.28, 0), new T.MeshBasicMaterial(), TN); teilchenBild.frustumCulled = false; welt.add(teilchenBild);
const hilfe = new T.Object3D(), farbe = new T.Color(); let tNr = 0; for (let i = 0; i < TN; i++) teilchenBild.setColorAt(i, farbe.set('#fff'));
function puff(ort, n, f, { wucht = 5, g = -6, dauer = .7, s = 1 } = {}) {
  for (let i = 0; i < n; i++) { const t = teilchen[tNr]; t.p.copy(ort); t.v.randomDirection().multiplyScalar(wucht * (.4 + Math.random() * .8)); t.rest = t.dauer = dauer * (.6 + Math.random() * .6); t.g = g; t.s = s * (.6 + Math.random() * .8); teilchenBild.setColorAt(tNr, farbe.set(f)); tNr = (tNr + 1) % TN; }
  teilchenBild.instanceColor.needsUpdate = true;
}
const WN = 46, windPunkte = Array.from({ length: WN }, () => V((Math.random() - .5) * 90, (Math.random() - .5) * 50, (Math.random() - .5) * 90)), windBild = new T.InstancedMesh(new T.BoxGeometry(.05, .05, 2.6), new T.MeshBasicMaterial({ color: FARBE.hell }), WN); windBild.frustumCulled = false; welt.add(windBild);

// ---------- Zustand und Anzeige ----------
const Z = {}, ort = V(), blick = V(), kamOrt = V(0, 8, 14), ziel = V(), v = V(), v1 = V(), v2 = V(), stoss = V(); let pause = false;
E.spielt = () => Z.modus !== 'tafel' && !pause;
const speicher = { lesen() { try { return JSON.parse(localStorage.getItem('spiel-rise-of-the-dragon')) ?? {}; } catch { return {}; } }, schreiben(o) { try { localStorage.setItem('spiel-rise-of-the-dragon', JSON.stringify(o)); } catch { /* ohne Speichern weiter */ } } };
function neu(stufe = 0, zeit = 0) {
  Object.assign(Z, {
    modus: 'tafel', zeit: Z.zeit ?? 0, spielzeit: zeit, stufe, gr: stufe / 3, grVon: stufe / 3, wachs: 9, gier: 0, gierRate: 0, nick: 0, roll: 0, tempo: 0, phase: 0, schlag: 0, falten: 1, lauf: 0, lauftempo: 0, abheben: 0,
    getragen: 0, inKiste: 0, fuettern: 0, bissen: 0, ring: -1, verfehlt: 0, luft: 0, vonInsel: null, sinkt: null, glut: 0, staunen: 0, schub: 0, schubPause: 0, feuerPause: 0, maul: 0, stolz: 0, fressen: 0,
    leben: WERTE.leben, schutz: 0, ruck: 0, stopp: 0, stauchen: 0, kampf: 'keiner', kampfBald: 0, bossLeben: WERTE.bossLeben, bossZeit: 0, rundeZeit: 0, wurf: 2, ausholen: 0, bossSchutz: 0, schild: false, bossTreffer: 0, dunkel: 0, kamGier: 0, ende: false, siegZeit: 0, geflogen: 0, seite: 0, geholt: 0, treffer: 0, abgewehrt: 0, dreh: 0, gefaucht: 0, still: 0, verweht: 0, draussen: false, tief: 0, gekitzelt: 0, landungen: [], unten: new Set()
  });
  Z.hilfe = speicher.lesen().hilfe !== false; Z.insel = [start, futter, windInsel, feuerInsel][stufe]; ort.set(Z.insel.x + 1, Z.insel.y, Z.insel.z + 6); stoss.set(0, 0, 0); BOSS.y = BOSS_TIEF;
  for (const p of pflanzen) { p.da = stufe === 0; p.m.visible = p.da; } for (const f of fackeln) f.rest = stufe === 3 ? 1e9 : 0;
  for (const k of [...feuer, ...kugeln]) { k.rest = 0; k.m.visible = false; } for (const n of ['blitz', 'gelernt']) $(n).getAnimations().forEach(a => a.cancel());
  lastZeigen(); bossZeigen(); hinweis(''); auftrag(''); Z.sprung = true;
}
function tafel(titel, zeilen = [], wahl = []) {
  if (titel) wahl = [...wahl, [`Erfolge (${stand()})`, () => { $('tafel').hidden = $('leiste').hidden = true; album(() => { $('leiste').hidden = false; tafel(titel, zeilen, wahl.slice(0, -1)); }); }]];
  $('tafel').hidden = !titel; stickZeigen(); if (!titel) return; $('titel').textContent = titel;
  $('text').replaceChildren(...zeilen.map(z => Object.assign(document.createElement('p'), { textContent: z })));
  $('wahl').replaceChildren(...wahl.map(([t, f]) => { const b = Object.assign(document.createElement('button'), { textContent: t }); b.onclick = f; return b; })); Z.wahl = wahl[0]?.[1]; $('pauseknopf').hidden = true;
}
function losgehts(stufe, zeit) { neu(stufe, zeit); Z.modus = 'boden'; pause = false; loslassen(); tafel(''); $('pauseknopf').hidden = false; melodie([0, 7], 90); if (stufe === 3) Z.kampfBald = 2; $('bild').focus({ preventScroll: true }); }
const ORTE = ['spiel-rise-of-the-dragon', 'spiel-rise-of-the-dragon-erfolge', 'spiel-rise-of-the-dragon-stil'];
Spielstand.einrichten({ spiel: 'rise-of-the-dragon', titel: 'Rise of the Dragon', schluessel: ORTE,
  lohnt: d => { const s = JSON.parse(d[ORTE[0]] ?? '{}'), e = JSON.parse(d[ORTE[1]] ?? '{}'); return s.stufe > 0 || s.beste > 0 || e.hat?.length > 0; },
  kurz: d => { const s = JSON.parse(d[ORTE[0]] ?? '{}'), n = JSON.parse(d[ORTE[1]] ?? '{}').hat?.length ?? 0; return `${s.stufe > 0 ? `${s.stufe} von 4 Aufgaben, ` : ''}${n} ${n === 1 ? 'Erfolg' : 'Erfolge'}`; },
  farben: () => { const w = getComputedStyle(document.body), v = n => w.getPropertyValue('--' + n).trim(); return { flaeche: v('hell'), text: v('tinte'), knopf: v('hell'), haupt: v('gelb'), hauptText: v('tinte'), rand: v('tinte'), schrift: w.fontFamily }; } });
function titelbild() {
  const s = speicher.lesen(), gut = s.stufe > 0 && s.stufe < 4; neu(0); pause = false;
  tafel('Rise of the Dragon', ['Auf jeder Insel wartet eine Aufgabe, die deinen Drachen stärker macht. Am Ende kommt der Mensch aus der Unterwelt.', E.touch ? 'Links ziehen zum Lenken, rechts sind die Knöpfe.' : 'Pfeiltasten lenken. F hebt ab und landet. Leertaste benutzt Dinge und spuckt Feuer, Umschalt ist Schub.'],
    [...(gut ? [['Weiterspielen', () => losgehts(s.stufe, s.zeit || 0)], ['Neu anfangen', () => { Spielstand.aufheben(); losgehts(0, 0); }]] : [['Losfliegen', () => losgehts(0, 0)]]), hilfeKnopf(), ['Spielstand', () => Spielstand.oeffnen()]]);
}
// Die Flughilfe zieht sanft zum Ziel und hält die Höhe. Wer selbst fliegen will, schaltet sie aus.
function hilfeKnopf() { return [`Flughilfe: ${Z.hilfe ? 'an' : 'aus'}`, e => { Z.hilfe = !Z.hilfe; speicher.schreiben({ ...speicher.lesen(), hilfe: Z.hilfe }); e.currentTarget.textContent = hilfeKnopf()[0]; }]; }
function pausieren() {
  if (Z.modus === 'tafel' || offen()) return; pause = !pause; loslassen();
  if (pause) { hinweis(''); auftrag(''); tafel('Pause', [], [['Weiter', pausieren], hilfeKnopf(), ['Zum Anfang', titelbild], ['Spielstand', () => Spielstand.oeffnen()]]); } else { tafel(''); $('pauseknopf').hidden = false; $('bild').focus({ preventScroll: true }); }
}
function tonWechseln() { Klang.aus = !Klang.aus; $('tonknopf').classList.toggle('aus', Klang.aus); }
let hinweisText = null, zielText = null, knopfText = null;
const hinweis = t => { if (t !== hinweisText) $('hinweis').textContent = hinweisText = t; };
const auftrag = t => { if (t !== zielText) $('ziel').textContent = zielText = t; };
// Name der Aktion: am Tablet steht er auf dem Knopf, an der Tastatur im Hinweis.
function aktionName(t, bereit = true) {
  if (t !== knopfText) { $('aktion').lastElementChild.textContent = knopfText = t; $('aktion').dataset.bild = /^(Feuer|Fauchen)$/.test(t) ? 'feuer' : 'hand'; }
  $('aktion').classList.toggle('leer', !bereit); if (bereit && !E.touch && Z.modus === 'boden') hinweis(`Leertaste: ${t}`);
}
let startText = null;
function startKnopf(t) { if (t === startText) return; startText = t; $('start').hidden = !t; if (t) { $('start').lastElementChild.textContent = t; $('start').classList.toggle('landen', t === 'Landen'); } }
function lastZeigen() { kiste.inhalt.forEach((m, i) => m.visible = i < Z.inKiste); drache.last.forEach((m, i) => m.visible = i < Z.getragen); }
function meldung(t) { $('gelernt').textContent = t; $('gelernt').animate([{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], 3200); }
function bossZeigen() {
  const an = Z.kampf === 'laeuft'; $('boss').hidden = $('herz').hidden = !an; if (!an) return;
  $('boss').innerHTML = Array.from({ length: WERTE.bossLeben }, (_, i) => `<i class="${i < Z.bossLeben ? '' : 'weg'}"></i>`).join('');
  $('herz').innerHTML = Array.from({ length: WERTE.leben }, (_, i) => `<svg viewBox="0 0 30 30"><path d="M15 27C5 19 2 14 3 9C5 2 13 3 15 9C17 3 25 2 27 9C28 14 25 19 15 27Z" fill="${i < Z.leben ? '#1F7A78' : 'none'}" stroke="#1F2A37" stroke-width="2.5"/></svg>`).join('');
}
function zeitBalken(a) { $('zeit').hidden = a === null; if (a !== null) $('zeit').firstChild.style.transform = `scaleX(${klemm(a, 0, 1)})`; }
const inselUnter = (p, f = 1) => inseln.find(i => { const a = i.abstand(p.x, p.z); return a.d < a.rand * f; }), ruettel = s => { if (!wenigBewegung) Z.ruck = Math.min(1, Z.ruck + s); };
const maul = () => drache.kopf.localToWorld(v2.set(0, -.15, -1.6)), naechsteInsel = () => [futter, windInsel, feuerInsel, null][Z.stufe];

function aufsteigen(stufe) {
  Object.assign(Z, { stufe, grVon: Z.gr, wachs: 0, stolz: 1 }); speicher.schreiben({ ...speicher.lesen(), stufe, zeit: Math.round(Z.spielzeit) });
  meldung(['', 'Er ist gewachsen und fliegt jetzt höher!', 'Dein Drache kann jetzt Schub!', 'Dein Drache spuckt jetzt Feuer!'][stufe]); melodie([0, 4, 7, 12, 16]); ruettel(.4); puff(v1.copy(ort).setY(ort.y + 2), 34, FARBE.gelb, { wucht: 11, dauer: .9 });
}

function stilSetzen(s) {
  stil = s; U.uModus.value = STILE.indexOf(s); U.uRand.value = s.rand; [welt.fog.near, welt.fog.far] = s.dunst ?? [80, 300]; U.uTinte.value.set(s.tinte); RAND.visible = s.rand > 0; himmelHell.set(s.himmel); himmelDunkel.set(s.abend); obenHell.set(s.oben); obenDunkel.set(s.abendOben);
  for (const [m, art] of LINIEN) m.color.set(art === 'gras' ? s.linie : s.tinte); windBild.material.color.set(s.wind); wasser.farben.a.value.set(s.wasser[0]); wasser.farben.b.value.set(s.wasser[1]); for (const p of spuren) p.m.material.color.set(s.wind); innen.material.color.set(s.id === 'heft' ? '#4B525C' : '#2A161C');
  document.body.dataset.stil = s.id; groesse(); document.querySelectorAll('#stile button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === s.id));
}
$('stile').append(...STILE.map(s => { const b = document.createElement('button'), i = document.createElement('i'); b.dataset.id = s.id; i.style.background = `linear-gradient(135deg,${s.probe[0]} 50%,${s.probe[1]} 50%)`; b.append(i, s.name); b.onclick = () => { stilSetzen(s); stilMerken(s.id); ton({ von: 500, bis: 760, dauer: .1 }); }; return b; }));

// ---------- Fliegen ----------
function fliegen(e, dt) {
  Z.abheben = Math.max(0, Z.abheben - dt); Z.geflogen += dt; Z.luft += dt; Z.schub = Math.max(0, Z.schub - dt); Z.schubPause = Math.max(0, Z.schubPause - dt);
  const insel = inselUnter(ort, .96), hoehe = insel ? ort.y - insel.y : 99, decke = WERTE.hoechstens[Z.stufe]; if (insel !== Z.vonInsel) Z.vonInsel = null;
  const kannLanden = insel && hoehe > 0 && Z.kampf === 'keiner'; startKnopf(kannLanden && Z.luft > 2.5 ? 'Landen' : null);
  if (e.start && kannLanden && Z.luft > 2.5) Z.sinkt = Z.sinkt ? null : insel; if (Z.sinkt) return sinken(e, dt);
  const lx = feinfuehlig(e.x), ly = feinfuehlig(e.y); let nickZiel = ly * WERTE.neigen, gierRate = -lx * WERTE.drehen;
  if (Z.hilfe && Z.abheben <= 0) { const z = flugZiel(); if (z) {
    const weit = Math.hypot(z.x - ort.x, z.z - ort.z), dw = winkel(Math.atan2(-(z.x - ort.x), -(z.z - ort.z)) - Z.gier);
    if (Math.abs(dw) < 1 && weit > 4) gierRate += klemm(dw * 1.6, -WERTE.sog, WERTE.sog) * (1 - Math.abs(lx) * .6);
    if (Math.abs(ly) < .2) nickZiel = klemm(Math.atan2(z.y - ort.y, Math.max(8, weit * .7)), -.4, .45);
  } }
  if (Z.abheben > 0) nickZiel = .55; else if (insel && insel !== Z.vonInsel && hoehe > 0 && hoehe < 7 && ly < .15 && Z.kampf !== 'laeuft' && Z.ring < 0) nickZiel = Math.min(nickZiel, -.42);
  hinweis(''); if (ort.y > decke) { nickZiel = Math.min(nickZiel, -.15); if (Z.stufe === 0 && ly > .3) hinweis('Höher schafft er es noch nicht.'); }
  if (ort.y < WERTE.tiefstens) nickZiel = .6;
  const mx = ort.x + 14, mz = ort.z + 70, weit = Math.hypot(mx, mz);   // am Rand der Welt dreht der Wind den Drachen zurück
  if (weit > WERTE.weit) { gierRate = klemm(winkel(Math.atan2(mx, mz) - Z.gier) * 2, -2, 2); hinweis('Der Wind bläst dich zurück.'); if (!Z.draussen) { Z.draussen = true; if (++Z.verweht === 3) erfolg('weht'); } } else if (weit < WERTE.weit - 12) Z.draussen = false;
  if (Z.schub > 0) gierRate *= .55;
  Z.gierRate = weich(Z.gierRate, gierRate, 6, dt); Z.gier += Z.gierRate * dt; Z.nick = weich(Z.nick, nickZiel, 4.5, dt); Z.roll = weich(Z.roll, Z.gierRate * .42, 6, dt);
  Z.tempo = Z.schub > 0 ? weich(Z.tempo, WERTE.schubTempo, 9, dt) : weich(Z.tempo, (Z.nick < -.15 ? WERTE.tempoSturz : Z.nick > .2 ? WERTE.tempoSteig : WERTE.tempo) * (1 - Math.abs(lx) * .3), Z.tempo > 22 ? 3 : 1.8, dt);
  blick.set(-Math.sin(Z.gier) * Math.cos(Z.nick), Math.sin(Z.nick), -Math.cos(Z.gier) * Math.cos(Z.nick)); const alt = v.copy(ort).clone();
  ort.addScaledVector(blick, Z.tempo * dt).addScaledVector(stoss, dt); stoss.multiplyScalar(Math.exp(-3 * dt));
  const kraft = Z.schub > 0 ? .1 : Z.nick > .12 ? 1 : Z.nick < -.15 ? .12 : .55, vorher = Math.sin(Z.phase); Z.schlag = weich(Z.schlag, kraft, 4, dt); Z.phase += dt * (3.5 + kraft * 7);
  if (vorher < 0 && Math.sin(Z.phase) >= 0 && kraft > .3) ton({ von: 150, bis: 70, dauer: .16, form: 'sine', laut: .06 * kraft });
  Z.falten = weich(Z.falten, Z.schub > 0 ? .4 : 0, 7, dt);

  for (const i of inseln) {
    const a = i.abstand(ort.x, ort.z), unter = i.y - ort.y;
    if (a.d < a.rand * .97 && unter > -.35 && unter < 2.5 && Z.abheben <= 0) return landen(i);
    if (unter <= -.2 || unter > i.tief) continue; const r = a.rand * (1 - unter / i.tief) + 1.6; if (a.d >= r) continue;
    if (unter < 4) { ort.y += 16 * dt; Z.nick = Math.max(Z.nick, .3); continue; }   // knapp unter der Kante: hochhelfen
    const nx = (ort.x - i.x) / (a.d || 1), nz = (ort.z - i.z) / (a.d || 1); ort.x = i.x + nx * r; ort.z = i.z + nz * r; Z.gier += klemm(winkel(Math.atan2(-nx, -nz) - Z.gier), -1, 1) * Math.min(1, 5 * dt);
    if (Z.schutz <= 0) { ton({ form: 'rauschen', dauer: .12, laut: .12 }); ruettel(.3); puff(ort, 6, FARBE.fels); Z.schutz = .5; }
  }
  if (Z.kampf !== 'keiner') {
    const m = bossMitte().clone(), d = m.distanceTo(ort);
    if (Z.schild && Z.schub > 0 && d < 9.5) schildBrechen(m); else if (d < (Z.schild ? 9 : 6)) ort.addScaledVector(v.copy(ort).sub(m).normalize(), 30 * dt);
  }
  if (Z.ring >= 0) ringFlug(alt, dt); flugErfolge(dt);
  if (e.schub && Z.stufe >= 2 && Z.schubPause <= 0) { Z.schub = WERTE.schubDauer; Z.schubPause = WERTE.schubPause; ruettel(.15); ton({ form: 'rauschen', dauer: .5, laut: .16 }); ton({ von: 160, bis: 520, dauer: .4, form: 'sine', laut: .12 }); puff(ort, 12, FARBE.hell, { wucht: 6, g: 0, dauer: .5 }); }
  if (e.aktion && Z.abheben <= .5) speien();
  aktionName(Z.stufe === 3 ? 'Feuer' : 'Fauchen');
}
// Kleine Fingerbewegungen lenken wenig, große voll. Tasten bleiben direkt.
const feinfuehlig = a => E.touch ? Math.sign(a) * Math.max(0, (Math.abs(a) - .12) / .88) ** 1.35 : a;
const zielOrt = V();
function flugZiel() {   // wohin die Flughilfe zieht
  if (Z.ring >= 0) return zielOrt.copy(ringe[Z.ring].p);
  if (Z.kampf !== 'keiner') return Z.kampf === 'laeuft' && !Z.schild ? zielOrt.copy(BOSS).setY(BOSS.y + 5) : null;
  const i = naechsteInsel(); return i && i !== Z.vonInsel ? zielOrt.set(i.x, i.y + (Math.hypot(i.x - ort.x, i.z - ort.z) < i.r + 8 ? 5 : 9), i.z) : null;
}
function sinken(e, dt) {   // Knopf Landen: der Drache segelt von selbst hinunter
  const i = Z.sinkt, a = i.abstand(ort.x, ort.z), h = ort.y - i.y; if (e.y > .5) { Z.sinkt = null; return; }
  Z.tempo = weich(Z.tempo, 4, 4, dt); Z.gierRate = weich(Z.gierRate, -e.x * WERTE.drehen, 6, dt); Z.gier += Z.gierRate * dt; Z.nick = weich(Z.nick, .12, 4, dt); Z.roll = weich(Z.roll, Z.gierRate * .3, 6, dt); Z.schlag = weich(Z.schlag, .8, 4, dt); Z.phase += dt * 10; Z.falten = weich(Z.falten, 0, 7, dt);
  blick.set(-Math.sin(Z.gier), 0, -Math.cos(Z.gier)); ort.addScaledVector(blick, Z.tempo * dt); if (a.d > a.rand * .8) { ort.x -= (ort.x - i.x) / a.d * 7 * dt; ort.z -= (ort.z - i.z) / a.d * 7 * dt; }
  ort.y -= Math.min(11, 2.5 + h * 1.4) * dt; aktionName(Z.stufe === 3 ? 'Feuer' : 'Fauchen'); if (e.aktion) speien(); if (ort.y <= i.y + .1) landen(i);
}
function flugErfolge(dt) {
  Z.dreh = Math.abs(Z.gierRate) < .7 || Z.dreh * Z.gierRate < 0 ? 0 : Z.dreh + Z.gierRate * dt; if (Math.abs(Z.dreh) > Math.PI * 10) erfolg('dreh');
  Z.tief = ort.y < WERTE.tiefstens + 6 ? Z.tief + dt : 0; if (Z.tief > 8) erfolg('tief');
  for (const i of inseln) if (!Z.unten.has(i) && ort.y < i.y - i.tief + 1 && Math.hypot(ort.x - i.x, ort.z - i.z) < 7) { Z.unten.add(i); ton({ von: 330 + Z.unten.size * 80, dauer: .2 }); if (Z.unten.size === 4) erfolg('unten'); else { Z.trost = `Unten durch! ${Z.unten.size} von 4 Inseln.`; Z.trostZeit = 2.5; } }
  if (schwarm.nah(ort)) { if (!Z.vogel) { puff(ort, 14, FARBE.hell, { wucht: 6, g: -2 }); ton({ von: 1500, bis: 2300, dauer: .12 }); } Z.vogel = true; erfolg('vogel'); } else Z.vogel = false;
}
function landen(i) {
  Z.landungen = [...Z.landungen.slice(-5), Z.zeit]; if (Z.landungen.length === 6 && Z.zeit - Z.landungen[0] < 30) erfolg('flummi'); Z.dreh = Z.tief = 0;
  if (Z.ring >= 0) ringeAus('Fast! Heb noch einmal ab, dann kommen die Ringe wieder.');
  Object.assign(Z, { modus: 'boden', insel: i, sinkt: null, vonInsel: null, stauchen: 1, lauftempo: Math.min(8, Z.tempo * .5), schub: 0 }); ort.y = i.y; stoss.set(0, 0, 0);
  puff(v1.copy(ort), 12, '#C9CFA6', { wucht: 5, g: -2, dauer: .5 }); ton({ von: 130, bis: 55, dauer: .18, form: 'sine', laut: .22 }); ruettel(.15);
}
function abheben() {
  Object.assign(Z, { modus: 'flug', luft: 0, vonInsel: Z.insel, abheben: 1, tempo: 11, nick: .35, stauchen: -.8, glut: 0 }); ort.y += .5; puff(v1.copy(ort), 10, '#C9CFA6', { g: -2, dauer: .5 }); ton({ von: 90, bis: 260, dauer: .3, form: 'sine', laut: .18 });
  if (Z.insel === windInsel && Z.stufe === 1) { Z.ring = Z.verfehlt = 0; ringe.forEach(r => r.m.visible = true); }
}
function speien() {
  if (Z.feuerPause > 0) return; Z.feuerPause = WERTE.feuerPause; Z.maul = 1; const m = maul().clone();
  if (Z.stufe < 3) { puff(m, 6, '#8B9490', { wucht: 2, g: 2, dauer: .6 }); ton({ form: 'rauschen', dauer: .14, laut: .07 }); if (++Z.gefaucht === 20) erfolg('husten'); return; }
  const f = feuer.find(x => x.rest <= 0); if (!f) return; f.rest = 1.7; f.m.visible = true; f.m.position.copy(m); f.v.copy(blick);
  if (Z.kampf === 'laeuft') { v1.copy(BOSS).setY(BOSS.y + 3.5).sub(m).normalize(); if (v1.dot(blick) > .7) f.v.copy(v1); }   // Zielhilfe: ungefähr reicht
  f.v.multiplyScalar(WERTE.feuerTempo); ton({ von: 420, bis: 110, dauer: .22, form: 'sawtooth', laut: .1 }); puff(m, 5, FARBE.gelb, { wucht: 3, g: 0, dauer: .3 });
}
function ringFlug(alt, dt) {
  const r = ringe[Z.ring], a = alt.sub(r.p).dot(r.n), b = v1.copy(ort).sub(r.p).dot(r.n), nah = v1.length();
  if (a * b <= 0 && nah < WERTE.ringTreffer || nah < 4.5) {
    r.m.visible = false; puff(r.p, 16, FARBE.gelb, { wucht: 9, g: 0 }); ton({ von: 392 * 1.122 ** Z.ring, bis: 588 * 1.122 ** Z.ring, dauer: .25, laut: .16 }); Z.ring++; Z.tempo += 2;
    if (Z.ring === RINGE) { Z.ring = -1; Z.stopp = .1; aufsteigen(2); if (!Z.verfehlt) erfolg('ringe'); }
  } else if (a * b < 0 && nah < 24) { Z.verfehlt++; Z.trost = 'Knapp vorbei! Dreh um, der Ring wartet auf dich.'; Z.trostZeit = 2.5; ton({ von: 300, bis: 210, dauer: .2 }); }
  else if (nah > 13) { const w = Math.atan2(ort.x - r.p.x, ort.z - r.p.z); r.m.rotation.y += winkel(w - r.m.rotation.y) * Math.min(1, 3 * dt); r.n.set(Math.sin(r.m.rotation.y), 0, Math.cos(r.m.rotation.y)); }   // der Ring dreht sich dem Drachen zu
}
function ringeAus(t) { Z.ring = -1; ringe.forEach(r => r.m.visible = false); Z.trost = t; Z.trostZeit = 4; ton({ von: 300, bis: 150, dauer: .4 }); }

// ---------- Am Boden ----------
function laufen(e, dt) {
  const i = Z.insel, staerke = Math.hypot(e.x, e.y);
  if (staerke > .15) { Z.gier += klemm(winkel(Z.kamGier + Math.atan2(-e.x, e.y) - Z.gier), -1, 1) * Math.min(1, 8 * dt); Z.kamGier -= e.x * 1.1 * dt; }
  Z.lauftempo = weich(Z.lauftempo, staerke * WERTE.laufen, 7, dt); const lv = Math.sin(Z.lauf); Z.lauf += Z.lauftempo * 1.5 * dt; if (lv < 0 && Math.sin(Z.lauf) >= 0 && Z.lauftempo > 2) ton({ von: 95, bis: 60, dauer: .06, form: 'sine', laut: .08 });
  blick.set(-Math.sin(Z.gier), 0, -Math.cos(Z.gier)); ort.addScaledVector(blick, Z.lauftempo * dt); ort.y = i.y; Z.nick = weich(Z.nick, 0, 8, dt); Z.roll = weich(Z.roll, 0, 8, dt); Z.falten = weich(Z.falten, 1, 6, dt); Z.schlag = weich(Z.schlag, 0, 6, dt); Z.phase += dt * 2;
  for (const [x, z, r] of hindernisse) { const dx = ort.x - x, dz = ort.z - z, d = Math.hypot(dx, dz) || 1; if (d < r) { ort.x = x + dx / d * r; ort.z = z + dz / d * r; } }
  const a = i.abstand(ort.x, ort.z);
  const kante = a.d > a.rand * .93; if (kante) { const k = a.rand * .93 / a.d; ort.x = i.x + (ort.x - i.x) * k; ort.z = i.z + (ort.z - i.z) * k; }   // am Rand bleibt er stehen, losgeflogen wird nur mit dem eigenen Knopf
  Z.still = staerke > .1 || e.aktion || Z.kampf !== 'keiner' ? 0 : Z.still + dt; if (Z.still > 40) erfolg('faul');
  let tun = null, name = 'Benutzen', satz = ''; const vor = (o, r = 1.6) => Math.hypot(ort.x + blick.x * r - o.x, ort.z + blick.z * r - o.z);
  if (i === futter && Z.stufe === 0) {
    const kd = Math.hypot(ort.x - kisteOrt.x, ort.z - kisteOrt.z); let nah = null, nd = 3.2; for (const p of pflanzen) if (p.da) { const d = vor(p.ort); if (d < nd) { nd = d; nah = p; } }
    if (kd < 5.8 && Z.getragen) { tun = ablegen; name = 'Ablegen'; } else if (kd < 5.8 && Z.inKiste === WERTE.moehren) { tun = () => { Z.modus = 'fressen'; Z.fuettern = Z.bissen = 0; }; name = 'Füttern'; }
    else if (nah && Z.getragen < WERTE.tragen) { tun = () => ernten(nah); name = 'Ernten'; }
    else satz = nah ? 'Mehr als drei kann er nicht tragen. Ab zur Kiste!' : Z.inKiste === WERTE.moehren ? 'Die Kiste ist voll. Geh hin und füttere ihn.' : Z.getragen === WERTE.tragen || Z.getragen + Z.inKiste === WERTE.moehren ? 'Bring die Möhren zur Kiste.' : 'Hol die Möhren aus dem Beet.';
  } else if (i === windInsel && Z.stufe === 1) satz = 'Heb ab und flieg durch alle sieben Ringe. Die gelben Punkte zeigen dir den Weg.';
  else if (i === feuerInsel && Z.stufe === 2) {
    const f = fackeln.reduce((b, f) => vor(f.ort, 1.2) < vor(b.ort, 1.2) ? f : b), sd = Math.hypot(ort.x - feuerInsel.x, ort.z - feuerInsel.z);
    if (Z.glut > 0 && f.rest <= 0 && vor(f.ort, 1.2) < 3.4) { tun = () => zuenden(f); name = 'Anzünden'; } else if (sd < 5.6 && Z.glut < WERTE.glutZeit - 1) { tun = glutHolen; name = 'Feuer holen'; }
    else satz = Z.glut > 0 ? 'Zünde alle fünf Fackeln an, bevor die erste wieder ausgeht.' : 'Hol Feuer aus der Schale in der Mitte.';
  } else if (Z.kampfBald <= 0 && Z.kampf === 'keiner' && naechsteInsel()) satz = i === start && Z.stufe === 0 ? '' : ['Dein Drache hat Hunger. Flieg zur Futterinsel.', 'Weiter zur Windinsel, sie liegt weiter oben.', 'Weiter zur Feuerinsel.'][Z.stufe];
  else if (Z.kampf === 'laeuft') satz = 'Heb wieder ab, er wartet!';
  if (satz) hinweis(kante && Z.lauftempo > 1 ? 'Hier geht es steil hinunter. Zum Losfliegen heb ab.' : satz + (E.touch || !/^(Heb|Flieg|Weiter|Dein)/.test(satz) ? '' : ' (Abheben: F)')); else if (E.touch || !tun) hinweis('');
  aktionName(name, !!tun); startKnopf('Abheben'); if (e.start) abheben(); else if (e.aktion && tun) tun();
}
function ernten(p) { p.da = p.m.visible = false; Z.getragen++; Z.stauchen = .6; lastZeigen(); puff(p.ort, 9, FARBE.erde, { wucht: 4 }); ton({ von: 300 + Z.getragen * 90, bis: 520 + Z.getragen * 120, dauer: .12 }); }
function ablegen() { Z.inKiste += Z.getragen; Z.getragen = 0; lastZeigen(); puff(v1.copy(kisteOrt).setY(kisteOrt.y + 2), 10, FARBE.moehre); ton({ von: 220, bis: 180, dauer: .1, form: 'square', laut: .08 }); ton({ von: 520, bis: 700, dauer: .18 }); }
function fressen(dt) {
  Z.fuettern += dt; Z.lauftempo = 0; hinweis(''); Z.gier += winkel(Math.atan2(-(kisteOrt.x - ort.x), -(kisteOrt.z - ort.z)) - Z.gier) * Math.min(1, 6 * dt); const n = Math.min(WERTE.moehren, Math.floor(Z.fuettern / .3));
  if (n > Z.bissen) { Z.bissen = n; Z.inKiste--; lastZeigen(); puff(maul(), 6, FARBE.moehre, { wucht: 3 }); ton({ von: 240 * 1.122 ** (n * 2), dauer: .11, form: 'square', laut: .07 }); }
  if (Z.fuettern > 2.1) { aufsteigen(1); erfolg('satt'); Z.modus = 'staunen'; Z.staunen = 1.7; }
}
function glutHolen() { if (fackeln.every(f => f.rest <= 0)) Z.geholt = 0; Z.geholt++; Z.glut = WERTE.glutZeit; Z.maul = .6; puff(maul(), 10, FARBE.gelb, { wucht: 4, g: 2 }); ton({ form: 'rauschen', dauer: .3, laut: .12 }); ton({ von: 200, bis: 420, dauer: .25 }); }
function zuenden(f) {
  f.rest = WERTE.fackelZeit; Z.maul = 1; const n = fackeln.filter(f => f.rest > 0).length; puff(v1.copy(f.ort).setY(f.ort.y + 4), 14, FARBE.gelb, { g: 2 }); ton({ von: 262 * 1.19 ** n, bis: 392 * 1.19 ** n, dauer: .22 });
  if (n === 5) { for (const f of fackeln) f.rest = 1e9; Z.glut = 0; zeitBalken(null); aufsteigen(3); if (Z.geholt === 1) erfolg('fackeln'); Z.modus = 'staunen'; Z.staunen = 2; Z.kampfBald = 1.2; }
}

// ---------- Endkampf ----------
function kampfAn() { Object.assign(Z, { kampf: 'kommt', bossZeit: 0, bossLeben: WERTE.bossLeben, leben: WERTE.leben, wurf: 2.5, schild: false }); BOSS.y = BOSS_TIEF; ton({ von: 60, bis: 38, dauer: 1.6, form: 'sawtooth', laut: .16 }); ruettel(.7); }
const bossMitte = () => v1.copy(BOSS).setY(BOSS.y + 3.5), rundeJetzt = () => Math.min(2, Math.floor((WERTE.bossLeben - Z.bossLeben) / WERTE.runde));
function kampf(dt) {
  Z.bossZeit += dt; Z.rundeZeit += dt; Z.bossSchutz = Math.max(0, Z.bossSchutz - dt); Z.dunkel = weich(Z.dunkel, Z.kampf === 'besiegt' ? 0 : 1, 1.2, dt);
  if (Z.kampf === 'kommt' && Z.bossZeit > 3) { Z.kampf = 'laeuft'; Z.rundeZeit = 0; bossZeigen(); }
  if (Z.kampf === 'laeuft') {
    const r = rundeJetzt(); BOSS.y = weich(BOSS.y, r === 2 ? BOSS_HOCH : BOSS_TIEF, 1.3, dt); if (Z.modus === 'flug') Z.wurf -= dt; Z.ausholen = Z.wurf < .7 ? 1 - Math.max(0, Z.wurf) / .7 : Math.max(0, Z.ausholen - dt * 4);
    if (Z.wurf <= 0) { werfen(r); Z.wurf = WERTE.wurfPause[r]; }
    if (Z.modus === 'flug') hinweis(Z.schild ? `Sein Schild hält Feuer ab. Ramm es mit Schub${E.touch ? '' : ' (Umschalt)'}!` : Z.rundeZeit > 8 ? '' : r === 0 ? `Flieg auf ihn zu und spuck Feuer${E.touch ? '' : ' (Leertaste)'}. Weich den roten Kugeln aus.` : r === 1 ? 'Das Schild ist weg. Jetzt Feuer!' : 'Er flieht nach oben. Flieg ihm nach!');
  }
  if (Z.kampf === 'besiegt') {
    Z.siegZeit += dt; hinweis(Z.siegZeit < 4 ? 'Er stürzt zurück in die Unterwelt!' : '');
    if (Math.random() < dt * 14 && Z.siegZeit < 2.6) { bossMitte(); v1.x += (Math.random() - .5) * 5; v1.y += (Math.random() - .5) * 6; puff(v1, 6, FARBE.gelb); ton({ form: 'rauschen', dauer: .15, laut: .08 }); }
    if (Z.siegZeit > 4.8 && !Z.ende) {
      const s = Math.round(Z.spielzeit), alt = speicher.lesen().beste, beste = Math.min(s, alt || 1e9), uhr = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; speicher.schreiben({ ...speicher.lesen(), stufe: 0, zeit: 0, beste }); Object.assign(Z, { ende: true, modus: 'tafel' }); auftrag(''); hinweis(''); zeitBalken(null);
      tafel('Geschafft!', ['Der Mensch ist zurück in der Unterwelt. Aus deinem kleinen Haustier ist ein großer Drache geworden.', `Deine Zeit: ${uhr(s)}${alt ? `, Bestzeit: ${uhr(beste)}` : ''}`], [['Noch einmal', titelbild]]);
    }
  }
}
function werfen(runde) {
  const von = bossMitte().clone(); von.y += 3.5; const tempo = WERTE.kugelTempo[runde], r = V().copy(blick).multiplyScalar(Z.tempo * von.distanceTo(ort) / tempo * .5).add(ort).sub(von).normalize(), O = V(0, 1, 0);
  const wurf = (dx, dy = 0) => { const k = kugeln.find(k => k.rest <= 0); if (!k) return; k.rest = 7; k.m.visible = true; k.m.position.copy(von); k.v.copy(r).applyAxisAngle(O, dx); k.v.y += dy; k.v.normalize().multiplyScalar(tempo); };
  [[0], [-.24, 0, .24], [-.48, -.24, 0, .24, .48]][runde].forEach(w => wurf(w)); if (runde === 2) { wurf(0, .25); wurf(0, -.25); } ton({ von: 200, bis: 70, dauer: .35, form: 'sawtooth', laut: .12 });
}
function schildBrechen(m) {
  Z.schild = false; Z.schub = 0; Z.stopp = .12; Z.rundeZeit = 0; Z.wurf = 2.6; Z.bossTreffer = 1; ruettel(.8); stoss.copy(ort).sub(m).normalize().multiplyScalar(38); Z.schutz = 1.2; Z.gestossen = 1.2;
  for (let i = 0; i < 5; i++) puff(v.copy(m).add(v2.randomDirection().multiplyScalar(6)), 9, FARBE.gefahr, { wucht: 9 }); ton({ form: 'rauschen', dauer: .4, laut: .25 }); melodie([12, 7, 16], 70);
}
function getroffen() {
  if (Z.schutz > 0 || Z.schub > 0 || Z.kampf !== 'laeuft') return; Z.leben--; Z.treffer++; Z.schutz = 1.8; Z.gestossen = 0; Z.stopp = .08; ruettel(.6); puff(ort, 14, FARBE.gefahr); ton({ form: 'rauschen', dauer: .25, laut: .22 }); ton({ von: 300, bis: 80, dauer: .3, form: 'square', laut: .1 }); $('blitz').animate([{ opacity: .35 }, { opacity: 0 }], 260);
  if (Z.leben <= 0) {   // zurück auf die letzte Insel, die geschaffte Runde bleibt
    const r = rundeJetzt(); Object.assign(Z, { modus: 'boden', insel: feuerInsel, leben: WERTE.leben, bossLeben: WERTE.bossLeben - r * WERTE.runde, schild: r === 1, wurf: 3, rundeZeit: 0, lauftempo: 0, nick: 0, roll: 0, schub: 0, trost: 'Er war stärker. Ruh dich kurz aus, dann noch einmal!', trostZeit: 5, sprung: true });
    ort.set(feuerInsel.x + 3, feuerInsel.y, feuerInsel.z + 6); stoss.set(0, 0, 0); for (const k of kugeln) { k.rest = 0; k.m.visible = false; } Z.gier = Z.kamGier = Math.atan2(-(BOSS.x - ort.x), -(BOSS.z - ort.z));
  }
  bossZeigen();
}
function geschosse(dt) {
  for (const f of feuer) if (f.rest > 0) {
    f.rest -= dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += dt * 9; f.m.scale.setScalar(.68 + Math.sin(Z.zeit * 40) * .1); if (Math.random() < dt * 40) puff(f.m.position, 1, FARBE.gelb, { wucht: 1, g: 1, dauer: .35 });
    for (const k of kugeln) if (k.rest > 0 && k.m.position.distanceTo(f.m.position) < 2.6) { k.rest = f.rest = 0; k.m.visible = false; puff(k.m.position, 12, FARBE.gelb); if (++Z.abgewehrt === 8) erfolg('abwehr'); ton({ von: 700, bis: 300, dauer: .12 }); }
    const d = f.m.position.distanceTo(bossMitte());
    if (Z.kampf === 'laeuft' && f.rest > 0 && Z.schild && d < 7) { f.rest = 0; puff(f.m.position, 8, '#8B9490', { g: 1 }); ton({ von: 900, bis: 500, dauer: .08, form: 'square', laut: .06 }); if (++Z.gekitzelt === 10) erfolg('kitzel'); }
    else if (Z.kampf === 'laeuft' && f.rest > 0 && d < 4.2) {
      f.rest = 0; puff(f.m.position, 16, FARBE.gelb, { wucht: 8 });
      if (Z.bossSchutz <= 0) {
        Z.bossLeben--; Z.stopp = .07; ruettel(.25); ton({ von: 180, bis: 60, dauer: .25, form: 'square', laut: .15 }); Z.bossTreffer = 1;
        if (Z.bossLeben <= 0) { Z.kampf = 'besiegt'; for (const k of kugeln) { k.rest = 0; k.m.visible = false; } ruettel(.8); melodie([0, 5, 9, 12, 17, 21], 150); erfolg('sieg'); if (!Z.treffer) erfolg('kratzer'); if (Z.spielzeit < 240) erfolg('blitz'); }
        else if (Z.bossLeben % WERTE.runde === 0) { Z.bossSchutz = 1.6; Z.wurf = 2.4; Z.rundeZeit = 0; Z.schild = rundeJetzt() === 1; ton({ von: 90, bis: 300, dauer: .6, form: 'sawtooth', laut: .12 }); }
        bossZeigen();
      }
    }
    if (f.rest <= 0) f.m.visible = false;
  }
  for (const k of kugeln) if (k.rest > 0) { k.rest -= dt; k.m.position.addScaledVector(k.v, dt); k.m.rotation.y += dt * 5; k.m.scale.setScalar(1.05 + Math.sin(Z.zeit * 14) * .1); if (Z.modus === 'flug' && k.m.position.distanceTo(v1.copy(ort).setY(ort.y + .5)) < 2) { k.rest = 0; getroffen(); } if (k.rest <= 0) k.m.visible = false; }
}

// ---------- Ein Schritt ----------
function schritt(echt) {
  const e = lesen(); Z.zeit += echt; let dt = echt; if (Z.stopp > 0) { Z.stopp -= echt; dt *= .05; }
  Z.schutz = Math.max(0, Z.schutz - dt); Z.feuerPause = Math.max(0, Z.feuerPause - dt);
  if (Z.modus === 'tafel') { Z.phase += dt * (Z.ende ? 6 : 2); Z.schlag = Z.ende ? .6 : 0; Z.nick = weich(Z.nick, 0, 2, dt); Z.roll = weich(Z.roll, 0, 2, dt); if (e.aktion && !E.touch && !offen()) Z.wahl?.(); }
  else {
    if (Z.kampf !== 'besiegt') Z.spielzeit += echt;
    if (Z.modus === 'flug') fliegen(e, dt); else if (Z.modus === 'boden') laufen(e, dt); else if (Z.modus === 'fressen') fressen(dt);
    else { Z.staunen -= dt; hinweis(''); Z.lauftempo = 0; if (Z.stufe === 3 && Z.staunen > .5) { Z.maul = 1; if (Math.random() < dt * 40) puff(maul(), 2, FARBE.gelb, { wucht: 7, g: 3, dauer: .5 }); } if (Z.staunen <= 0) Z.modus = 'boden'; }
    if (Z.modus === 'flug' && Z.kampf === 'keiner' && Z.geflogen < 9) hinweis(`${E.touch ? 'Links hoch' : 'Pfeil hoch'} steigt, runter sinkt. Über einer Insel kannst du landen${E.touch ? '' : ' (F)'}.`);
    Z.glut = Math.max(0, Z.glut - dt); if (Z.stufe === 2) for (const f of fackeln) if (f.rest > 0) { f.rest -= dt; if (f.rest <= 0) { puff(v1.copy(f.ort).setY(f.ort.y + 3.6), 8, '#8B9490', { g: 2, wucht: 2 }); ton({ form: 'rauschen', dauer: .2, laut: .08 }); } }
    const brennt = Z.stufe === 2 ? fackeln.filter(f => f.rest > 0) : [], n = naechsteInsel();
    zeitBalken(brennt.length ? Math.min(...brennt.map(f => f.rest)) / WERTE.fackelZeit : null);
    auftrag(Z.kampf === 'kommt' ? 'Die Wolken reißen auf!' : Z.kampf !== 'keiner' || Z.modus === 'fressen' || Z.modus === 'staunen' || !n ? '' : Z.ring >= 0 ? `Ringe: ${Z.ring} von ${RINGE}` : Z.modus === 'boden' && Z.insel === futter && Z.stufe === 0 ? `Möhren in der Kiste: ${Z.inKiste} von ${WERTE.moehren}` : Z.modus === 'boden' && Z.insel === feuerInsel && Z.stufe === 2 ? `Fackeln: ${brennt.length} von 5` : ['Flieg zur Futterinsel', 'Flieg hoch zur Windinsel', 'Flieg zur Feuerinsel'][Z.stufe]);
    if (Z.trostZeit > 0) { Z.trostZeit -= dt; hinweis(Z.trost); }
    if (Z.kampfBald > 0 && (Z.kampfBald -= dt) <= 0) kampfAn(); if (Z.kampf !== 'keiner') kampf(dt); geschosse(dt);
    $('aktion').hidden = Z.modus === 'fressen' || Z.modus === 'staunen'; if (Z.modus !== 'flug' && Z.modus !== 'boden') startKnopf(null); $('schub').hidden = Z.stufe < 2 || Z.modus !== 'flug'; $('schub').classList.toggle('leer', Z.schubPause > 0);
  }
  klangSchritt(echt, { tempo: Z.tempo, fliegt: Z.modus === 'flug', kampf: Z.kampf === 'laeuft' || Z.kampf === 'kommt', still: false }); darstellen(dt, echt);
}

function darstellen(dt, echt) {
  // Wachsen mit leichtem Überschwingen, der Schwanz rollt sich mit auf
  if (Z.wachs < 1) { Z.wachs = Math.min(1, Z.wachs + dt / .8); const t = Z.wachs - 1; Z.gr = misch(Z.grVon, Z.stufe / 3, 1 + 2.7 * t ** 3 + 1.7 * t ** 2); }
  Z.stolz = weich(Z.stolz, Z.modus === 'staunen' ? 1 : 0, 5, echt); Z.maul = weich(Z.maul, 0, 5, echt); Z.fressen = weich(Z.fressen, Z.modus === 'fressen' ? 1 + Math.sin(Z.fuettern * 21) * .16 : 0, 12, echt);
  const g = misch(WERTE.groesse[0], WERTE.groesse[3], Z.gr), s0 = Z.stauchen = weich(Z.stauchen, 0, 9, echt), s = 1 - s0 * .22 * Math.cos(s0 * 3);
  drache.gruppe.scale.set(g / Math.sqrt(s), g * s, g / Math.sqrt(s)); drache.gruppe.position.copy(ort); drache.gruppe.position.y += misch(.2, 1.12 * g, Z.falten); drache.gruppe.rotation.y = Z.gier;
  drache.gruppe.visible = !(Z.schutz > 0 && Z.kampf === 'laeuft' && !(Z.gestossen > 0) && Math.floor(Z.zeit * 14) % 2); Z.gestossen = Math.max(0, (Z.gestossen ?? 0) - dt);
  drache.bewege({ phase: Z.phase, schlag: Z.schlag, falten: Z.falten, roll: Z.roll, nick: Z.nick, lauf: Z.lauf, tempo: Math.min(1, Z.lauftempo / 5), locker: Z.gr * .74, zeit: Z.zeit, fressen: Z.fressen, stolz: Z.stolz, maul: Z.maul });
  drache.flamme.visible = Z.glut > 0; if (Z.glut > 0) drache.flamme.scale.set(.6, (.35 + Z.glut / WERTE.glutZeit * .5) * (1 + Math.sin(Z.zeit * 23) * .12), .6);
  windrad.rad.rotation.z -= dt * (Z.stufe === 1 ? 3.2 : 1); schale.flamme.scale.set(2, 2.1 + Math.sin(Z.zeit * 11) * .25, 2); schale.flamme.rotation.y = Z.zeit;
  fackeln.forEach((f, i) => { f.flamme.visible = f.rest > 0; f.flamme.scale.set(1, klemm(f.rest / 12, .35, 1.1) * (1 + Math.sin(Z.zeit * 13 + i * 2) * .14), 1); });
  if (Z.ring >= 0) ringe.forEach((r, i) => { r.m.material = leucht(i === Z.ring ? FARBE.gelb : FARBE.hell); r.m.scale.setScalar(i === Z.ring ? 1 + Math.sin(Z.zeit * 6) * .05 : .85); });
  wegPunkte.visible = Z.ring >= 0 && Z.modus === 'flug'; if (wegPunkte.visible) { const r = ringe[Z.ring].p; for (let i = 0; i < PN; i++) { const t = (i + Z.zeit * 1.5 % 1) / PN; hilfe.position.copy(ort).addScaledVector(blick, 5 + 6 * t * (1 - t)).lerp(r, t); hilfe.rotation.set(0, 0, 0); hilfe.scale.setScalar(Math.sin(t * Math.PI) * 1.2); hilfe.updateMatrix(); wegPunkte.setMatrixAt(i, hilfe.matrix); } wegPunkte.instanceMatrix.needsUpdate = true; }
  schwarm.fliege(Z.zeit); for (const p of pflanzen) if (p.da) p.m.rotation.z = Math.sin(Z.zeit * 2 + p.ort.x) * .06;

  // Mensch aus der Unterwelt
  const auf = Z.kampf === 'kommt' ? klemm(Z.bossZeit / 2.8, 0, 1) : Z.kampf === 'laeuft' ? 1 : Z.kampf === 'besiegt' ? 1 - klemm((Z.siegZeit - 1.4) / 2.2, 0, 1) ** 2 : 0; boss.gruppe.visible = auf > 0; Z.bossTreffer = weich(Z.bossTreffer, 0, 8, echt);
  boss.gruppe.position.set(BOSS.x, misch(-46, BOSS.y - .5, 1 - (1 - auf) ** 3) + Math.sin(Z.zeit * 1.3) * .5, BOSS.z); boss.mensch.rotation.y = Math.atan2(-(ort.x - BOSS.x), -(ort.z - BOSS.z)); boss.mensch.rotation.x = Z.bossTreffer * .35 + (Z.kampf === 'besiegt' ? Z.siegZeit * .2 : 0);
  boss.kopf.rotation.x = klemm((ort.y - BOSS.y - 6) * .02, -.4, .4); boss.arme.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(Z.ausholen * 2.7 + .2, 0, s * (.25 + Math.sin(Z.zeit * 2) * .05 + Z.ausholen * .25)); });
  boss.schild.visible = Z.schild; boss.schild.rotation.set(Z.zeit * .4, Z.zeit * .7, 0); boss.schild.scale.setScalar(1 + Math.sin(Z.zeit * 5) * .03);
  schlund.visible = auf > .01; schlund.scale.setScalar(Math.max(.01, Math.min(1, auf * 2.2) * (15 + Math.sin(Z.zeit * 3) * .6)));
  welt.background.copy(himmelHell).lerp(himmelDunkel, Z.dunkel); welt.fog.color.copy(welt.background); himmel.position.copy(kamOrt); himmel.material.uniforms.uUnten.value.copy(welt.background); himmel.material.uniforms.uOben.value.copy(obenHell).lerp(obenDunkel, Z.dunkel); U.uDunkel.value = Z.dunkel; U.uZeit.value = Z.zeit; U.uSonne.value = sonne.intensity = 2.7 - Z.dunkel * .7;

  teilchen.forEach((t, i) => { if (t.rest > 0) { t.rest -= dt; t.v.y += t.g * dt; t.p.addScaledVector(t.v, dt); } hilfe.position.copy(t.p); hilfe.rotation.set(t.rest * 5, t.rest * 3, 0); hilfe.scale.setScalar(Math.max(0, t.rest / t.dauer) * t.s); hilfe.updateMatrix(); teilchenBild.setMatrixAt(i, hilfe.matrix); }); teilchenBild.instanceMatrix.needsUpdate = true;
  windBild.visible = Z.modus === 'flug';
  if (windBild.visible) { hilfe.rotation.order = 'YXZ'; windPunkte.forEach((w, i) => { for (const [a, b] of [['x', 45], ['y', 25], ['z', 45]]) { const d = w[a] - ort[a]; if (d > b) w[a] -= 2 * b; else if (d < -b) w[a] += 2 * b; } hilfe.position.copy(w); hilfe.rotation.set(Z.nick * .5, Z.gier, 0); hilfe.scale.set(1, 1, klemm((Z.tempo - 8) / 6, .2, 4)); hilfe.updateMatrix(); windBild.setMatrixAt(i, hilfe.matrix); }); hilfe.rotation.order = 'XYZ'; windBild.instanceMatrix.needsUpdate = true; }
  drache.gruppe.updateMatrixWorld(true); for (const p of spuren) { p.dick = weich(p.dick, Z.modus === 'flug' && (Z.schub > 0 || Math.abs(Z.roll) > .4 || Z.nick < -.3) ? (Z.schub > 0 ? .3 : .13) : 0, 6, echt); if (echt) p.m.weiter(drache.fluegelspitze(p.s, v), p.dick); }
  const unten = inselUnter(ort, .97); fleck.visible = !!unten && ort.y > unten.y - .1 && (!sonne.castShadow || ort.y - unten.y > 2); if (fleck.visible) { fleck.position.set(ort.x, unten.y + .06, ort.z); fleck.scale.setScalar(1.7 * g); }

  // Kamera: schräg von oben wie in der Skizze
  if (Z.modus === 'flug') Z.kamGier += winkel(Z.gier - Z.kamGier) * (1 - Math.exp(-4.2 * echt)); const hoch = innerWidth < innerHeight ? 1.25 : 1;
  if (Z.modus === 'tafel' && !Z.ende) { const w = Math.sin(Z.zeit * .12) * .35 + 2.55, ab = 10 * hoch, vor = hoch > 1 ? 0 : 3.2; kamOrt.set(ort.x + Math.sin(w) * ab, ort.y + 4.2, ort.z + Math.cos(w) * ab); ziel.set(ort.x - Math.cos(w) * vor, ort.y + (hoch > 1 ? -.4 : 2.2), ort.z + Math.sin(w) * vor); }
  else {
    let [ab, h, vor] = Z.modus === 'flug' ? [11.5 * g + 1, 7.2 * g, Z.kampf === 'laeuft' ? 15 : 11] : Z.modus === 'fressen' || Z.modus === 'staunen' ? [9.5 * g + 1, 4.6 * g, 1.5] : Z.modus === 'tafel' ? [15, 6, 3] : [11.5 * g + 1.5, 9.5 * g, 2.5];
    ab *= hoch; h *= hoch; const sx = Math.sin(Z.kamGier + Z.stolz * .8), cz = Math.cos(Z.kamGier + Z.stolz * .8);
    v1.set(ort.x + sx * ab, ort.y + h - (Z.modus === 'flug' ? Z.nick * 5 : 0), ort.z + cz * ab); v2.set(ort.x - sx * vor, ort.y + 1.2 + Z.stolz * 1.4 + (Z.modus === 'flug' ? Z.nick * 7 : 0), ort.z - cz * vor);
    Z.seite = weich(Z.seite, Z.kampf === 'laeuft' && Z.modus === 'flug' ? 4.2 : 0, 2, echt); for (const p of [v1, v2]) { p.x += cz * Z.seite; p.z -= sx * Z.seite; }   // im Kampf über die Schulter
    if (Z.kampf === 'kommt') v2.lerp(v.set(BOSS.x, boss.gruppe.position.y + 3, BOSS.z), klemm(Math.min(Z.bossZeit, 3 - Z.bossZeit) * 1.2, 0, .85));
    const k = Z.sprung ? 1 : 1 - Math.exp(-(Z.modus === 'flug' ? 9 : 5) * echt); Z.sprung = false; kamOrt.lerp(v1, k); ziel.lerp(v2, k);
  }
  kamera.position.copy(kamOrt); Z.ruck = Math.max(0, Z.ruck - 1.5 * echt); const r = Z.ruck ** 2; if (r) kamera.position.add(v.set(Math.sin(Z.zeit * 71), Math.sin(Z.zeit * 83 + 1), Math.sin(Z.zeit * 97 + 2)).multiplyScalar(r * .7)); kamera.lookAt(ziel);
  const fov = (innerWidth < innerHeight ? 70 : 55) + (wenigBewegung ? 0 : klemm((Z.tempo - 22) * .8, 0, 11)) * (Z.modus === 'flug' ? 1 : 0); if (Math.abs(fov - kamera.fov) > .05) { kamera.fov = weich(kamera.fov, fov, 8, echt); kamera.updateProjectionMatrix(); }
  sonne.target.position.copy(ort); sonne.position.copy(ort).add(v.set(18, 48, 14)); wegweiser();
}
function wegweiser() {
  const p = $('pfeil'), i = naechsteInsel(), nach = Z.modus !== 'flug' && !(Z.modus === 'boden' && Z.insel !== i && Z.kampf === 'keiner' && Z.kampfBald <= 0) || Z.kampf === 'besiegt' ? null : Z.kampf !== 'keiner' ? v.copy(BOSS).setY(BOSS.y + 10) : Z.ring >= 0 ? v.copy(ringe[Z.ring].p).setY(ringe[Z.ring].p.y + 6) : i ? v.set(i.x, i.y + 7, i.z) : null;
  p.toggleAttribute('hidden', !nach); if (!nach) return; kamera.updateMatrixWorld(); const hinten = v1.copy(nach).applyMatrix4(kamera.matrixWorldInverse).z > 0; nach.project(kamera);
  let x = nach.x, y = nach.y; if (hinten) { x = -x; y = -y; const l = Math.max(Math.abs(x), Math.abs(y), .01); x /= l; y /= l; }
  const draussen = hinten || Math.abs(x) > .9 || Math.abs(y) > .8, bx = klemm(x, -.9, .9), by = klemm(y, -.4, .7), dreh = draussen ? Math.atan2(-y * innerHeight, x * innerWidth) : Math.PI / 2, wipp = draussen ? 0 : Math.sin(Z.zeit * 5) * 5 - 18;
  p.style.transform = `translate(${(bx + 1) / 2 * innerWidth}px,${(1 - by) / 2 * innerHeight + wipp}px) rotate(${dreh}rad)`;
}

erfolgeStart(drache.kleide); eingabeStart({ pause: pausieren, ton: tonWechseln, wecken }); addEventListener('resize', groesse); titelbild(); stilSetzen(STILE[stilLesen()]);
addEventListener('handy-pause', () => { if (!pause) pausieren(); });      // Karte aus handy.js liegt über dem Spiel
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!pause) pausieren(); Klang.ctx?.suspend(); } else Klang.ctx?.resume(); });
const uhr = new T.Timer(); uhr.connect(document);
maler.setAnimationLoop(() => { uhr.update(); const roh = uhr.getDelta(), dt = klemm(roh, 0, .05); gueteMessen(roh); if (!pause) schritt(dt); else klangSchritt(dt, { tempo: 0, still: true }); maler.render(welt, kamera); });
window.spiel = { STILE, stilSetzen, kleide: drache.kleide, Z, ort, BOSS, WERTE, inseln, futter, windInsel, feuerInsel, pflanzen, fackeln, ringe, kisteOrt, kugeln, tasten, stick, E, schritt, maler, losgehts, titelbild, guete: () => guete, malen: () => maler.render(welt, kamera), halt: () => maler.setAnimationLoop(null) };
