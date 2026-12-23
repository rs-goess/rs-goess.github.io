// Tastatur, Maus und Touch. Links ziehen lenkt, rechts sind die Knöpfe.
// Abheben und Landen (start) ist überall getrennt vom Benutzen (aktion): eigener Knopf, eigene Taste F.
const $ = id => document.getElementById(id);
export const tasten = new Set(), stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
export const E = { touch: matchMedia('(pointer: coarse)').matches, aktion: false, schub: false, start: false, spielt: () => false };
const LENK = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1] };

function geraet(touch) { E.touch = touch; document.body.classList.toggle('touch', touch && E.spielt()); stickZeigen(); }
export function stickZeigen() {
  const s = $('stick'), an = stick.id !== null, sicht = E.touch && E.spielt(); s.style.display = sicht ? 'block' : 'none'; s.classList.toggle('an', an);
  document.body.classList.toggle('touch', sicht); if (!sicht) return;
  const x = an ? stick.x0 : Math.max(135, innerWidth * .11), y = an ? stick.y0 : innerHeight - 135;
  s.style.left = x + 'px'; s.style.top = y + 'px'; s.firstChild.style.transform = `translate(${stick.x * 58}px,${-stick.y * 58}px)`;
}
export function loslassen() { tasten.clear(); Object.assign(stick, { id: null, x: 0, y: 0 }); E.aktion = E.schub = E.start = false; stickZeigen(); }

export function eingabeStart({ pause, ton, wecken }) {
  addEventListener('keydown', e => {
    if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return;
    if (LENK[e.code] || e.code === 'Space') e.preventDefault();
    wecken(); if (e.repeat) return; if (E.touch) geraet(false);
    tasten.add(e.code);
    if (e.code === 'Space' || e.code === 'Enter') E.aktion = true;
    if (e.code === 'KeyF') E.start = true;
    if (/^Shift|KeyX/.test(e.code)) E.schub = true;
    if (e.code === 'KeyM') ton(); if (e.code === 'KeyP' || e.code === 'Escape') pause();
  });
  addEventListener('keyup', e => tasten.delete(e.code)); addEventListener('blur', () => loslassen()); addEventListener('contextmenu', e => e.preventDefault());
  for (const n of ['pointerdown', 'pointerup', 'touchend']) addEventListener(n, wecken, true);
  const b = $('bild');
  b.addEventListener('pointerdown', e => {
    b.focus({ preventScroll: true }); const maus = e.pointerType === 'mouse'; if (E.touch === maus) geraet(!maus);
    if (!E.spielt()) { return; }
    if (maus) { E.aktion = true; return; }
    if (e.clientX < innerWidth * .5 && stick.id === null) { Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); try { b.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } stickZeigen(); }
    else E.aktion = true;
  });
  b.addEventListener('pointermove', e => {
    if (e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const weg = Math.hypot(dx, dy);
    if (weg > 95) { const zu = 1 - 95 / weg; stick.x0 += dx * zu; stick.y0 += dy * zu; dx = e.clientX - stick.x0; dy = e.clientY - stick.y0; }   // der Stick wandert mit dem Daumen mit
    const x = dx / 70, y = dy / 70, l = Math.hypot(x, y), k = l < .12 ? 0 : 1 / Math.max(1, l);
    stick.x = x * k; stick.y = -y * k; stickZeigen();
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { if (e.pointerId === stick.id) { Object.assign(stick, { id: null, x: 0, y: 0 }); stickZeigen(); } });
  for (const [id, was] of [['aktion', 'aktion'], ['schub', 'schub'], ['start', 'start']]) {
    const k = $(id); k.addEventListener('pointerdown', e => { e.preventDefault(); E[was] = true; k.classList.add('an'); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) k.addEventListener(n, () => k.classList.remove('an'));
    k.addEventListener('click', e => { if (e.detail === 0) E[was] = true; });
  }
  $('pauseknopf').onclick = pause; $('tonknopf').onclick = ton;
  if (window.Vollbild?.kann) { $('voll').hidden = false; $('voll').onclick = Vollbild.schalten; }
}
export function lesen() {
  let x = stick.x, y = stick.y; for (const t of tasten) if (LENK[t]) { x += LENK[t][0]; y += LENK[t][1]; }
  const l = Math.max(1, Math.hypot(x, y)), r = { x: x / l, y: y / l, aktion: E.aktion, schub: E.schub, start: E.start }; E.aktion = E.schub = E.start = false; return r;
}
