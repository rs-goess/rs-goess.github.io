// Fünf Stile. Das Spiel zeichnet immer mit denselben Farbnamen; F(farbe) übersetzt sie in den gewählten Stil,
// und stift.js zieht Linien und Flächen je nach stil.zug anders.
const css = f => '#' + f.toString(16).padStart(6, '0');
const kanal = f => [f >> 16 & 255, f >> 8 & 255, f & 255], zuFarbe = l => l.reduce((s, v) => s << 8 | Math.max(0, Math.min(255, Math.round(v))), 0);
const misch = (a, b, t) => { const x = kanal(a), y = kanal(b); return zuFarbe(x.map((v, i) => v + (y[i] - v) * t)); };      // t = Anteil von b
const satt = (f, k, hell = 1) => { const c = kanal(f), m = (c[0] + c[1] + c[2]) / 3; return zuFarbe(c.map(v => (m + (v - m) * k) * hell)); };
const PALETTE = [0xf6efd8, 0xffffff, 0x2b2b3a, 0x6b6b7a, 0xa8a69c, 0xd8d2c0, 0x2446c8, 0x7fa8e8, 0xc9e2f0, 0xd8362f, 0xf08c7a, 0xf6c8b0, 0xf7c52c, 0xe8a040, 0xb87333, 0x7a4a28, 0xe0bd88, 0x4f8f3f, 0x4f8a70, 0x9cc46a, 0xcfe0b0, 0x4a9aa8, 0x8f6aa8, 0xfffdf6, 0xf0d9a0];
const naechste = new Map();                       // nächste Palettenfarbe, gemerkt
function pixelFarbe(f) { if (!naechste.has(f)) { const c = kanal(f); naechste.set(f, PALETTE.reduce((b, p) => { const q = kanal(p), d = (c[0] - q[0]) ** 2 * .9 + (c[1] - q[1]) ** 2 * 1.4 + (c[2] - q[2]) ** 2 * .7; return d < b[0] ? [d, p] : b; }, [1e9, 0])[1]); } return naechste.get(f); }

const STILE = {
  gemalt: { name: 'Gemalt', satz: 'Bleistift und Buntstift', zug: 'stift', schrift: '"Patrick Hand"', gr: 1, tisch: '#8d7b63', schatten: 0x4a4a4d, korn: .05, farbe: f => f },
  modern: { name: 'Modern', satz: 'Klare Farben, klare Kanten', zug: 'glatt', schrift: 'Dosis', gr: .92, tisch: '#1d3557', schatten: 0x1d2b3a, korn: 0,
    fest: { papier: 0xf1f4f0, karte: 0xffffff, blei: 0x23313f, blass: 0x9db0b8, kuli: 0x1c5bd8, rot: 0xe5383b, marker: 0xffc02e, feld: 0xffd873 }, farbe: f => satt(f, 1.75, 1.04) },
  kreide: { name: 'Kreidetafel', satz: 'Bunte Kreide auf Grün', zug: 'kreide', schrift: '"Patrick Hand"', gr: 1, tisch: '#6e4a2c', schatten: 0x0c1a14, korn: .07,
    fest: { papier: 0x27493c, karte: 0x1d392f, blei: 0xf3f0e6, blass: 0x8fa89c, kuli: 0x9fd8ff, rot: 0xff8d80, marker: 0xffe27a, feld: 0x5d6b3c }, farbe: f => misch(0x27493c, satt(f, 1.5, 1.12), .55) },
  neon: { name: 'Neon', satz: 'Leuchtreklame bei Nacht', zug: 'neon', schrift: '"Tilt Neon"', gr: .84, tisch: '#05060f', schatten: 0x03040a, korn: 0,
    fest: { papier: 0x0d1024, karte: 0x161b38, blei: 0xf0eaff, blass: 0x55608f, kuli: 0x3fe3ff, rot: 0xff3f6e, marker: 0xffe24a, feld: 0x57431c }, farbe: f => misch(0x0d1024, satt(f, 2.6), .3), leucht: f => satt(f, 3.4, 1.25) },
  pixel: { name: 'Pixel', satz: 'Wie auf der alten Konsole', zug: 'pixel', schrift: '"Jersey 10"', gr: 1.04, tisch: '#2b2b3a', schatten: 0x2b2b3a, korn: 0,
    fest: { papier: 0xf6efd8, karte: 0xfffdf6, blei: 0x2b2b3a, blass: 0xa8a69c, kuli: 0x2446c8, rot: 0xd8362f, marker: 0xf7c52c, feld: 0xf7c52c }, farbe: f => pixelFarbe(satt(f, 1.7)) }
};
let stil = STILE.gemalt;
const NAMENFARBE = { 0xf4efe2: 'papier', 0xfffdf6: 'karte', 0x4a4a4d: 'blei', 0xa9a59b: 'blass', 0x2b3f9e: 'kuli', 0xc8322b: 'rot', 0xf2c230: 'marker', 0xf2c231: 'feld' };
function F(f) { const n = NAMENFARBE[f]; return stil.fest && n ? stil.fest[n] : f === 0xffffff && stil.zug !== 'pixel' ? f : stil.farbe(f); }
async function nimmStil(k) {
  stil = STILE[k] ?? STILE.gemalt;
  if (document.body) document.documentElement.style.background = document.body.style.background = stil.tisch;
  await Promise.all(Object.values(STILE).map(s => document.fonts.load(`24px ${s.schrift}`))).catch(() => {});   // alle, wegen der Vorschau
}
