/* Pinnwand als Papierblock. Jedes Thema ist ein Blatt: Umblättern hebt das oberste ab, darunter liegt das nächste.
   Reihenfolge und Sätze stehen in daten.js (FOLGE). Mit der Maus blättert eine Raste am Rad ein Blatt weiter, am Handy wischt man.
   Ohne WebGL oder ohne Bilder bleibt alles bedienbar: dann liegt statt des Blocks ein einfaches Bild oder ein beschriftetes Blatt da. */
import * as THREE from '../../assets/three/three.module.min.js';
import { THEMEN, GRUPPEN, FOLGE } from './daten.js';

const BLAETTER = FOLGE.map(([id, brauche]) => ({ ...THEMEN.find((t) => t.id === id), brauche })), N = BLAETTER.length, B = 2.1, H = 2.97;
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const esc = (t) => t.replace(/[&<>"]/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));
const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sanft = (x) => { x = klemme(x); return x * x * (3 - 2 * x); }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const schmal = () => innerWidth < 860;
/* BLATTBILDER: Bilder, die schon in der Seite stecken (Vorschau). Klappt das nicht, kommt die Datei dran. */
const pfad = (id, groesse, versuch = 0) => (!versuch && window.BLATTBILDER?.[`${groesse}/${id}`]) || `app/blaetter/${groesse}/${id}.webp${versuch > 1 ? `?v=${versuch}` : ''}`;

/* ---------- Bilder: mehrere Versuche, und bis dahin steht der Name auf dem Blatt ---------- */
const hole = (adresse) => new Promise((ok, nein) => {
  const b = new Image(), uhr = setTimeout(() => { b.onload = b.onerror = null; b.src = ''; nein(new Error('zu langsam')); }, 15000); b.decoding = 'async';
  b.onload = () => { clearTimeout(uhr); (b.decode ? b.decode().catch(() => {}) : Promise.resolve()).then(() => ok(b)); };
  b.onerror = () => { clearTimeout(uhr); nein(new Error('nicht geladen')); };
  b.src = adresse;
});
function texturen(R, fertig) {
  const klein = schmal(), groesse = klein ? 'mittel' : 'gross', weite = klein ? 3 : N, liste = Array(N), namen = Array(N), laeuft = new Map(); let mitte = 0;
  const textur = (b) => { const t = new THREE.Texture(b); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
  async function versuche(i) {
    for (let v = 0; v < 6; v++) {
      try {
        const b = await hole(pfad(BLAETTER[i].id, groesse, v)); if (Math.abs(i - mitte) > weite + 1) return;
        liste[i] = textur(b); R.initTexture(liste[i]); fertig(); return;
      } catch (e) { await warte(250 * 2 ** v); }
    }
  }
  const lade = (i) => { if (i < 0 || i >= N || liste[i]) return Promise.resolve(); if (!laeuft.has(i)) laeuft.set(i, versuche(i).finally(() => laeuft.delete(i))); return laeuft.get(i); };
  /* Blatt mit dem Namen des Themas, solange das Bild unterwegs ist */
  const name = (i) => {
    if (namen[i]) return namen[i];
    const c = document.createElement('canvas'), x = c.getContext('2d'), worte = BLAETTER[i].name.split(' '); c.width = 530; c.height = 750; x.fillStyle = '#fff'; x.fillRect(0, 0, 530, 750); x.fillStyle = '#14214a';
    let g = 66; do { g -= 2; x.font = `${g}px LMD, sans-serif`; } while (g > 24 && worte.some((w) => x.measureText(w).width > 430));
    let zeile = '', y = 130; for (const w of worte) { const neu = zeile ? `${zeile} ${w}` : w; if (x.measureText(neu).width > 430) { x.fillText(zeile, 50, y); y += g * 1.14; zeile = w; } else zeile = neu; } x.fillText(zeile, 50, y);
    return (namen[i] = textur(c));
  };
  return {
    lade, liste, von: (i) => liste[i] || name(i),
    /* erst die Nachbarn; am Handy bleiben nur die nächsten Blätter im Speicher */
    async um(i) {
      mitte = i; if (klein) liste.forEach((t, j) => { if (t && Math.abs(j - i) > weite + 1) { t.dispose(); delete liste[j]; } });
      await Promise.all([0, 1, -1].map((d) => lade(i + d)));
      for (let d = 2; d <= weite && mitte === i; d++) { await Promise.all([lade(i + d), lade(i - d)]); await warte(40); }
    },
  };
}

/* Papier: vorn der Druck, hinten weiß mit leicht durchscheinendem Druck */
function papier() {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = mix(vec3(1.), diffuseColor.rgb, .06);'); };
  return m;
}
/* Rollt ein Blatt von der unteren rechten Ecke her nach oben ab. t = 0 liegt flach, t = 1 ist weg. */
function rolle(g, t, lupf) {
  const p = g.attributes.position.array, f = g.userData.flach, phi = .5 * (1 - sanft(t * 1.5)) + .06, sx = -Math.sin(phi), sy = Math.cos(phi);
  const min = -(B / 2) * Math.sin(phi) - (H / 2) * sy, max = -min, r = .2 + .34 * sanft(t * 1.4) + lupf * .05, c = min + lupf * .34 + t * (max - min + 3.1);
  for (let i = 0; i < p.length; i += 3) {
    const x = f[i], y = f[i + 1], s = c - (x * sx + y * sy); let du = 0, z = 0;
    if (s > 0) { if (s < Math.PI * r) { du = s - r * Math.sin(s / r); z = r * (1 - Math.cos(s / r)); } else { du = 2 * s - Math.PI * r; z = 2 * r + (s - Math.PI * r) * .12; } }
    p[i] = x + du * sx; p[i + 1] = y + du * sy; p[i + 2] = z;
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}
/* Weicher Schatten aus zwei Verläufen (der Weichzeichner der Zeichenfläche fehlt in Safari) */
function schattenBild() {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 340;
  const verlauf = (bx, by) => { const g = x.createLinearGradient(0, 0, bx, by); for (let i = 0; i <= 24; i++) { const k = i / 24; g.addColorStop(k, `rgba(20,33,74,${sanft(Math.min(k, 1 - k) / .34).toFixed(3)})`); } return g; };
  x.fillStyle = verlauf(256, 0); x.fillRect(0, 0, 256, 340); x.globalCompositeOperation = 'destination-in'; x.fillStyle = verlauf(0, 340); x.fillRect(0, 0, 256, 340);
  return new THREE.CanvasTexture(c);
}

export function block(ort, { ruhig, oeffne }) {
  const rahmen = $('.rahmen', ort), spur = $('.spur', ort), buehne = $('.stapel-buehne', ort), leinwand = $('canvas', buehne), rad = $('.rad', ort), text = $('.dazu-text', ort), los = $('.los', ort);
  const weiter = $('.weiter', ort), zurueck = $('.vorher', ort), leiter = $('.leiter', ort), alle = $('.alle', ort), fenster = $('.fensterlicht i', ort), wurzel = document.documentElement;
  const finger = matchMedia('(pointer: coarse)').matches; /* Finger: Browser scrollt selbst und rastet ein. Maus: eigene Feder. */
  ort.classList.toggle('finger', finger);
  spur.innerHTML = BLAETTER.map((_, i) => `<i style="top:calc(${i} * var(--schritt))"></i>`).join(''); rahmen.style.height = `calc(${N - 1} * var(--schritt) + 100lvh)`;
  rad.innerHTML = BLAETTER.map((t) => `<li><span>${esc(t.brauche)}</span></li>`).join(''); leiter.innerHTML = BLAETTER.map((t) => `<i data-name="${esc(t.name)}"></i>`).join('');
  $('.alle-liste', ort).innerHTML = Object.entries(GRUPPEN).map(([g, x]) => `<section><h3>${esc(x.name)}</h3><ul>${BLAETTER.filter((t) => t.gruppe === g).map((t) => `<li><a href="#${t.id}" data-weg="${t.id}"><img src="${pfad(t.id, 'mini')}" alt="" width="200" height="283" decoding="async"><span><b>${esc(t.name)}</b><small>${esc(t.kurz)}</small></span></a></li>`).join('')}</ul></section>`).join('');
  const worte = $$('li', rad), striche = $$('i', leiter), marken = $$('i', spur);
  let sichtbar = false, laeuft = 0, aktiv = -1, frisch = true, p = 0, mx = 0, my = 0, zx = 0, zy = 0, lupf = 0, lupfZiel = 0, auftritt = ruhig ? 1 : 0, vor = -1, letzte = 0, rast = 1, wink = 0, geblaettert = false, merkPlatz = 0, vorschau = 1;

  /* ---------- Weg: Platz 0 … N-1 ist ein Blatt, Platz N die Übersicht ---------- */
  let schritt = 1, ende = 1;
  const lage = (i) => (i >= N ? ende : i * schritt), ortJetzt = () => scrollY / schritt, platz = () => (scrollY > (lage(N - 1) + ende) / 2 ? N : klemme(Math.round(ortJetzt()), 0, N - 1));
  const merkeGeblaettert = () => { if (!geblaettert) { geblaettert = true; ort.classList.add('geblaettert'); } };
  const feder = { an: false, ziel: 0, y: 0, v: 0 };
  const stoppe = () => { if (feder.an) { feder.an = false; wurzel.style.scrollSnapType = ''; } };
  function geh(i) {
    i = klemme(i, 0, N); merkeGeblaettert(); const z = lage(i); if (ruhig) { scrollTo(0, z); return; }
    if (!feder.an) { feder.y = scrollY; feder.v = 0; if (finger) wurzel.style.scrollSnapType = 'none'; }
    /* weite Sprünge (Leiste am Rand) zeigen nur das letzte Umblättern */
    if (Math.abs(z - feder.y) > schritt * 4) { feder.y = z - Math.sign(z - feder.y) * schritt; feder.v = 0; p = feder.y / schritt; }
    feder.ziel = i; feder.an = true; frisch = true;
  }
  function blaettere(r) {
    const jetzt = ortJetzt(), von = feder.an ? feder.ziel : platz(), gegen = feder.an && Math.sign(von - jetzt) === -r;
    geh(klemme(gegen ? (r > 0 ? Math.ceil(jetzt) : Math.floor(jetzt)) : von + r, Math.max(0, Math.round(jetzt) - 3), Math.round(jetzt) + 3));
  }
  /* Direkt zur Übersicht, ohne durch alle Blätter zu fahren */
  function zurUebersicht() {
    stoppe(); scrollTo({ top: ende, behavior: 'instant' }); $('h2', alle).focus({ preventScroll: true });
    if (!ruhig) alle.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  function zumStapel() { stoppe(); p = merkPlatz; scrollTo({ top: lage(merkPlatz), behavior: 'instant' }); auftritt = ruhig ? 1 : 0; frisch = true; $('h1', ort).focus({ preventScroll: true }); }

  /* Mausrad: eine Raste = ein Blatt. Touchpad: eine Wischbewegung = ein Blatt, der Nachlauf zählt nicht. */
  let sperre = 0, summe = 0, zuletzt = 0, staerke = 0, spitze = 0;
  addEventListener('wheel', (e) => {
    if (!sichtbar || ruhig || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const r = Math.sign(e.deltaY), t = performance.now();
    if (scrollY > ende + 1 || (r > 0 && scrollY >= ende - 1 && !feder.an)) return; /* in der Übersicht scrollt der Browser */
    e.preventDefault(); if (feder.an && feder.ziel === N && r > 0) return;
    if (e.deltaMode === 1 || (e.wheelDeltaY && Math.abs(e.wheelDeltaY) % 120 === 0 && Math.abs(e.deltaY) > 30)) { if (t > sperre) { sperre = t + 130; blaettere(r); } return; }
    const d = Math.abs(e.deltaY), neu = t - zuletzt > 160; if (neu) sperre = spitze = 0; if (neu || Math.sign(summe) !== r) summe = 0;
    if ((t > sperre && d >= spitze * .8) || (t > sperre - 260 && d > staerke * 1.6 && d > 24)) { summe += e.deltaY; if (Math.abs(summe) > 30) { summe = 0; sperre = t + 620; spitze = d; blaettere(r); } }
    zuletzt = t; staerke = d; spitze = Math.max(spitze, d);
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (!sichtbar || e.altKey || e.ctrlKey || e.metaKey || scrollY > ende - 2 || e.target.closest('input,textarea,summary')) return;
    const r = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.closest('a,button') ? (e.shiftKey ? -1 : 1) : 0);
    if (r) { e.preventDefault(); blaettere(r); }
  });
  addEventListener('touchstart', () => stoppe(), { passive: true });
  addEventListener('pointerdown', (e) => { if (e.target === wurzel) stoppe(); }, { passive: true });
  /* Rollbalken losgelassen: auf dem nächsten Blatt einrasten */
  let ruhe = 0;
  addEventListener('scroll', () => {
    if (!sichtbar) return; if (scrollY > schritt * .3) merkeGeblaettert(); if (finger) return; clearTimeout(ruhe);
    ruhe = setTimeout(() => { if (!sichtbar || feder.an || scrollY >= ende - 2) return; const i = platz(); if (Math.abs(scrollY - lage(i)) > 2) geh(i); }, 220);
  }, { passive: true });
  weiter.addEventListener('click', () => ((feder.an ? feder.ziel : platz()) >= N - 1 ? zurUebersicht() : blaettere(1))); zurueck.addEventListener('click', () => blaettere(-1));
  $('.zu-allen', ort).addEventListener('click', zurUebersicht); $('.zum-stapel', ort).addEventListener('click', zumStapel);
  leiter.addEventListener('click', (e) => { const i = striche.indexOf(e.target); if (i >= 0) geh(i); });

  /* ---------- 3D ---------- */
  let R, S, K, stapel, oben, unten, licht, tex, matO, matU, webgl = true, ersatz = null;
  try { R = new THREE.WebGLRenderer({ canvas: leinwand, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { webgl = false; }
  function flachbild(an) {
    if (an && !ersatz) { ersatz = new Image(); ersatz.className = 'ersatz'; ersatz.alt = ''; buehne.insertBefore(ersatz, leinwand); ersatz.addEventListener('click', (e) => oeffne(BLAETTER[aktiv].id, e)); }
    if (ersatz) ersatz.hidden = !an; leinwand.hidden = an; if (an && aktiv >= 0) ersatz.src = pfad(BLAETTER[aktiv].id, 'mittel');
  }
  if (webgl) {
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; S = new THREE.Scene(); K = new THREE.PerspectiveCamera(26, 1, .1, 40);
    S.add(new THREE.HemisphereLight(0xffffff, 0xeef2f8, 2.35));
    const gr = schmal() ? 1024 : 2048; licht = new THREE.DirectionalLight(0xffffff, 1); licht.castShadow = true; licht.shadow.mapSize.set(gr, gr); licht.shadow.radius = 7; licht.shadow.bias = -.0006; licht.shadow.normalBias = .02; licht.shadow.intensity = .62;
    Object.assign(licht.shadow.camera, { left: -2.6, right: 2.6, top: 4.4, bottom: -2.6, near: .5, far: 14 }); S.add(licht, licht.target);
    stapel = new THREE.Group(); S.add(stapel);
    const weich = new THREE.Mesh(new THREE.PlaneGeometry(B * 1.78, H * 1.56), new THREE.MeshBasicMaterial({ map: schattenBild(), transparent: true, opacity: .42, depthWrite: false })); weich.position.set(.16, -.2, -.42); stapel.add(weich);
    /* Der Rest des Stapels, jedes Blatt ein wenig verrutscht */
    const kante = new THREE.MeshLambertMaterial({ color: 0xeef1f5 }), dick = new THREE.BoxGeometry(B, H, .014);
    for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(dick, kante); m.position.set(Math.sin(i * 12.9) * .011, Math.cos(i * 7.3) * .012, -.02 - i * .0215); m.rotation.z = Math.sin(i * 4.1) * .0075; m.receiveShadow = true; stapel.add(m); }
    matO = papier(); matU = papier(); unten = new THREE.Mesh(new THREE.PlaneGeometry(B, H), matU); unten.position.z = -.006; unten.receiveShadow = true;
    const g = new THREE.PlaneGeometry(B, H, 22, 70); g.userData.flach = g.attributes.position.array.slice(); oben = new THREE.Mesh(g, matO); oben.castShadow = oben.receiveShadow = true; oben.frustumCulled = false; stapel.add(unten, oben);
    tex = texturen(R, () => { frisch = true; });
    /* Nimmt das Gerät der Seite den Grafikspeicher weg, zeigt sie das flache Bild, bis er zurück ist */
    leinwand.addEventListener('webglcontextlost', (e) => { e.preventDefault(); webgl = false; flachbild(true); });
    leinwand.addEventListener('webglcontextrestored', () => { webgl = true; flachbild(false); mass(); });
  } else flachbild(true);

  /* ---------- Anordnung ---------- */
  let weltB, weltH, hochM = .47, mitteM = .335;
  function mass() {
    schritt = marken[1].offsetTop || 1; ende = alle.offsetTop; const b = buehne.clientWidth, h = buehne.clientHeight; if (!webgl || !b) return;
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(b, h, false); K.aspect = b / h; K.position.z = 9; weltH = 18 * Math.tan(THREE.MathUtils.degToRad(13)); weltB = weltH * K.aspect; K.updateProjectionMatrix();
    const o = 74, frei = $('.satzbau', ort).getBoundingClientRect().top - buehne.getBoundingClientRect().top - o; hochM = Math.min(.56, frei * .86 / h); mitteM = (o + frei * .47) / h; frisch = true;
  }

  /* ---------- Bild ---------- */
  function schreibe(q) {
    const i = klemme(Math.round(q), 0, N - 1), m = schmal();
    worte.forEach((li, k) => {
      const d = k - q, s = li.style; if (d < -1 || d > 2.6) { s.visibility = 'hidden'; return; }
      s.visibility = 'visible'; s.transform = `translateY(${d * (d < 0 ? 45 : m ? 60 : 100)}%)`; s.opacity = d < 0 ? 1 - sanft(-d * 2.6) : m ? 1 - sanft(d * 1.7) : d < 1 ? 1 - .87 * sanft(d) : vorschau * .13 * klemme(2 - d * .72);
    });
    fenster.style.transform = `translate3d(${(Math.sin(q * .85) * 2.6).toFixed(3)}vw,${(Math.cos(q * .6) * 1.8 - 1.8).toFixed(3)}vh,0)`;
    if (i === aktiv) return; aktiv = i; const t = BLAETTER[i];
    text.innerHTML = t.zitat ? `<q>${esc(t.zitat[0])}</q><span class="von">${esc(t.zitat[1])}</span>` : `<span>${esc(t.satz)}</span>`;
    /* Das zweite blasse Wort bleibt weg, wenn der Text darunter den Platz braucht */
    if (!m) { const w = $('.rad', ort).getBoundingClientRect(); vorschau = klemme((text.firstElementChild.getBoundingClientRect().top - w.top - w.height * 2) / w.height * 2 - 1); }
    los.href = `#${t.id}`; los.dataset.weg = t.id; zurueck.disabled = i === 0; $('span', weiter).textContent = i === N - 1 ? 'Alle Themen' : 'Umblättern';
    striche.forEach((s, k) => s.classList.toggle('da', k === i)); worte.forEach((li, k) => li.setAttribute('aria-hidden', k !== i)); if (ersatz && !ersatz.hidden) ersatz.src = pfad(t.id, 'mittel');
  }
  /* Am Handy: kurze Ruhe auf jedem Blatt, dazwischen wird geblättert */
  const raste = (x) => { const g = Math.floor(x), f = x - g; return g + (ruhig ? Math.round(f) : klemme((f - .12) / .76)); };
  function bild(t) {
    if (!sichtbar) { laeuft = 0; return; } laeuft = requestAnimationFrame(bild);
    const dt = klemme((t - letzte) / 1000, .001, .05), zieh = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), alt = [p, rast, lupf]; letzte = t;
    if (feder.an) { /* kritisch gedämpfte Feder: weich los, weich an, jederzeit umlenkbar */
      const z = lage(feder.ziel), w = 8; for (let n = 0; n < 4; n++) { feder.v += (-w * w * (feder.y - z) - 2 * w * feder.v) * dt / 4; feder.y += feder.v * dt / 4; }
      const fertig = Math.abs(feder.y - z) < .6 && Math.abs(feder.v) < 12; if (fertig) feder.y = z; scrollTo(0, feder.y); p = klemme(feder.y / schritt, 0, N - 1); if (fertig) stoppe();
    } else { const roh = klemme(ortJetzt(), 0, N - 1); p = ruhig ? roh : zieh(p, roh, finger ? 11 : 16); if (Math.abs(p - roh) < .0004) p = roh; }
    rast = zieh(rast, (finger && !feder.an) || ruhig ? 1 : 0, 9);
    if (wink && t > wink) { lupfZiel = t > wink + 620 ? 1 : 3.4; if (t > wink + 620) wink = 0; }
    zx = zieh(zx, mx, 5); zy = zieh(zy, my, 5); lupf = zieh(lupf, lupfZiel, 8); if (auftritt < 1) { auftritt = Math.min(1, auftritt + dt / 1.1); frisch = true; }
    const drueben = scrollY > (lage(N - 1) + ende) / 2; if (drueben !== wurzel.classList.contains('uebersicht')) wurzel.classList.toggle('uebersicht', drueben);
    if (!drueben) merkPlatz = klemme(Math.round(p), 0, N - 1);
    if (!frisch && Math.abs(p - alt[0]) < .0002 && Math.abs(rast - alt[1]) < .001 && Math.abs(lupf - alt[2]) < .0015 && Math.abs(mx - zx) + Math.abs(my - zy) < .002) return; if (scrollY > rahmen.offsetHeight) return; frisch = false;
    const g = p + (raste(p) - p) * rast, q = Math.abs(g - Math.round(g)) < .0006 ? Math.round(g) : g; schreibe(q); if (!webgl) return;
    const i = Math.min(N - 1, Math.floor(q)), f = i === N - 1 ? 0 : q - i; if (i !== vor) { vor = i; tex.um(i); }
    for (const [m, b] of [[matO, tex.von(i)], [matU, tex.von(Math.min(N - 1, i + 1))]]) if (m.map !== b) { if (!m.map) m.needsUpdate = true; m.map = b; }
    rolle(oben.geometry, f, i === N - 1 ? 0 : lupf * (1 - klemme(f * 4)));
    const m = schmal(), a = 1 - Math.pow(1 - auftritt, 4), hoch = m ? hochM : Math.min(.79, .5 * K.aspect), x = m ? 0 : weltB * .25, y = m ? weltH * (.5 - mitteM) : -weltH * .012;
    stapel.scale.setScalar(hoch * weltH / H); stapel.position.set(x, y - (1 - a) * weltH * .9, 0); stapel.rotation.set(-.2 + zy * .07 - (1 - a) * .5, (m ? -.2 : -.3) + zx * .1, (m ? .05 : .075) + (1 - a) * .2);
    licht.position.set(x - 3.4, y + 4.6, 6.4); licht.target.position.set(x, y, 0); R.render(S, K);
  }

  /* Wo auf dem Block ist der Zeiger? Die untere rechte Ecke blättert um, der Rest öffnet das Thema. */
  const strahl = new THREE.Raycaster(), zeiger = new THREE.Vector2();
  const treffer = (e) => {
    if (!webgl) return null; const q = leinwand.getBoundingClientRect(); zeiger.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2);
    strahl.setFromCamera(zeiger, K); const t = strahl.intersectObject(unten)[0]; return t ? (t.uv.x > .66 && t.uv.y < .2 && aktiv < N - 1 ? 'ecke' : 'blatt') : null;
  };
  addEventListener('pointermove', (e) => {
    if (!sichtbar || e.pointerType !== 'mouse' || scrollY > lage(N - 1) + 4) return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (e.target !== leinwand) return;
    const t = treffer(e); leinwand.style.cursor = t ? 'pointer' : ''; if (!wink) lupfZiel = t === 'ecke' ? 3 : t ? 1.7 : 1;
  }, { passive: true });
  leinwand.addEventListener('click', (e) => { const t = treffer(e); if (t === 'ecke') blaettere(1); else if (t) oeffne(BLAETTER[aktiv].id, e); });
  weiter.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !wink) lupfZiel = 2.4; }); weiter.addEventListener('pointerleave', () => { if (!wink) lupfZiel = 1; });
  addEventListener('resize', () => { if (!sichtbar) return; const i = platz(), vorher = schritt; mass(); if (!finger && vorher !== schritt && i < N) { stoppe(); scrollTo(0, lage(i)); } });

  return {
    /** Ansicht ist eingeblendet und steht schon an der richtigen Stelle */
    zeige() {
      sichtbar = true; wurzel.classList.add('im-block'); mass(); p = klemme(ortJetzt(), 0, N - 1); rast = finger || ruhig ? 1 : 0; vor = -1; aktiv = -1; frisch = true; lupfZiel = 1; auftritt = ruhig || scrollY >= ende - 2 ? 1 : 0; schreibe(p);
      wink = !ruhig && !geblaettert ? performance.now() + 2300 : 0; if (!laeuft) { letzte = performance.now(); laeuft = requestAnimationFrame(bild); } document.fonts.load('40px LMD').then(mass);
    },
    verstecke() { sichtbar = false; stoppe(); wurzel.classList.remove('im-block', 'uebersicht'); },
    /** Scrollhöhe eines Themas, für den Weg zurück von einer Themenseite */
    hoeheVon(id) { mass(); return lage(Math.max(0, BLAETTER.findIndex((t) => t.id === id))); },
    geh, info: () => ({ p, aktiv, feder: feder.an, geladen: BLAETTER.map((_, i) => (tex?.liste[i] ? 1 : 0)).join(''), ...(R ? R.info.render : {}) }),
  };
}
