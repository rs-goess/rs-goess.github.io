// Musik aus einzelnen Tönen, Windrauschen nach Tempo. ton() und Klang kommen aus werkzeug.js.
let wind = null, schlag = 0, naechster = 0;
// iPads erlauben Ton nur direkt in der Berührung, deshalb hier und nicht im Spielschritt.
export function wecken() {
  try {
    const c = Klang.ctx ??= new AudioContext(); if (c.state !== 'running') c.resume();
    if (wind) return;
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let a = 0;
    for (let i = 0; i < d.length; i++) { a = a * .97 + (Math.random() * 2 - 1) * .03; d[i] = a * 6 * Math.min(1, i / 4000, (d.length - i) / 4000); }
    const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); q.buffer = b; q.loop = true; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .5; g.gain.value = 0;
    q.connect(f).connect(g).connect(c.destination); q.start(); wind = { f, g };
  } catch { /* ohne Ton weiterspielen */ }
}
const N = h => 220 * 2 ** (h / 12);
const AKKORDE = [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 9, 12, 17], [-5, 2, 7, 11]], WEG = [0, 1, 2, 3, 2, 1, 2, 1], LIED = [24, null, 23, 19, null, 21, null, null, 19, null, 16, 14, null, 16, null, null, 21, null, 19, 17, null, 16, 14, null, 14, 16, null, 19, null, null, null, null];
const BASS = [0, 0, 12, 0, 3, 0, 12, 10, 0, 0, 12, 0, -2, 0, 7, 8];
export function klangSchritt(dt, { tempo, fliegt, kampf, still }) {
  if (wind) { const z = still || Klang.aus || !fliegt ? 0 : Math.min(.16, .02 + Math.max(0, tempo - 9) * .008); wind.g.gain.value += (z - wind.g.gain.value) * Math.min(1, dt * 4); wind.f.frequency.value = 300 + tempo * 24; }
  if (still || Klang.ctx?.state !== 'running') return;
  naechster -= dt; if (naechster > 0) return; naechster += kampf ? .17 : .27; if (naechster < 0) naechster = 0; const i = schlag++;
  if (kampf) {
    ton({ von: N(BASS[i % 16] - 24), dauer: .16, form: 'sawtooth', laut: .045 }); if (i % 4 === 0) ton({ von: 110, bis: 40, dauer: .14, form: 'sine', laut: .14 }); if (i % 4 === 2) ton({ form: 'rauschen', dauer: .05, laut: .03 });
    if (i % 32 > 15 && i % 4 === 0) ton({ von: N([12, 15, 14, 7][i / 4 % 4]), dauer: .6, form: 'triangle', laut: .05 });
  } else {
    const a = AKKORDE[Math.floor(i / 8) % 4]; ton({ von: N(a[WEG[i % 8]] - 12), dauer: .7, laut: .032 });
    if (i % 128 > 31) { const m = LIED[i % 32]; if (m !== null) ton({ von: N(m - 5), dauer: .8, form: 'sine', laut: .045 }); }
  }
}
export const melodie = (hs, abstand = 110, laut = .13) => hs.forEach((h, i) => setTimeout(() => ton({ von: 262 * 2 ** (h / 12), dauer: .45, laut }), i * abstand));
