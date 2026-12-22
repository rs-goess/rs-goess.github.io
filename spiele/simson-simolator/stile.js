// Fünf Stile. Alle Figuren werden mit denselben Formen gezeichnet, nur Strich, Fläche, Farben und Auflösung wechseln.
const hsl = f => { const [r, g, b] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16) / 255), a = Math.max(r, g, b), k = Math.min(r, g, b), d = a - k, l = (a + k) / 2; return [d ? 60 * (a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const ausHsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), k = n => { const q = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); }; return '#' + k(0) + k(8) + k(4); };
const istHex = f => /^#[0-9a-f]{6}$/i.test(f);
const neonFarbe = f => { if (!istHex(f)) return f; const [h, s, l] = hsl(f); return s < .16 ? (l > .5 ? '#E6FBFF' : '#7FE9FF') : ausHsl(h, 1, .62); };
const modernFarbe = f => { if (!istHex(f)) return f; const [h, s, l] = hsl(f); return s < .12 ? (l < .3 ? '#2B2D42' : f) : ausHsl(h, Math.min(1, s * 1.45 + .08), Math.min(.93, l * 1.04)); };
const pixelFarbe = f => istHex(f) ? '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(f.slice(i, i + 2), 16) / 36) * 36).toString(16).padStart(2, '0')).join('') : f;
const gleich = f => f;

const STILE = {
  gemalt: { name: 'Gemalt', text: 'Bleistift wie auf dem Bogen', titel: '700 24px "Cabin Sketch"', schrift: '24px "Patrick Hand"', fuell: gleich, linie: gleich, rand: 1, korn: true },
  modern: {
    name: 'Modern', text: 'Klare Flächen, kräftige Farben', titel: '800 24px Outfit', schrift: '500 24px Outfit', fuell: modernFarbe, linie: modernFarbe, rand: .6,
    land: {
      dorf: { himmel: ['#5CC8F2', '#9BE0F5', '#D6F3EE', '#FFF6DC'], fern: '#8ED1B5', mitte: '#5DBB8A', boden: 0x3FA66B, tief: 0x2C8455, strich: 0x9BE36B },
      feld: { himmel: ['#FFD27A', '#FFC05C', '#FFAA4F', '#FF9446'], himmel2: ['#3A2E6E', '#A83F74', '#F2605A', '#FFA24D'], fern: '#E89B4C', mitte: '#CF7B3B', boden: 0xE0A93B, tief: 0xBD8327, strich: 0xFFE08A },
      bruch: { himmel: ['#1D2B53', '#27407A', '#3B62A0', '#6C93C4'], fern: '#34568C', mitte: '#46699C', boden: 0x7C8AA5, tief: 0x5D6A86, strich: 0xD5E3F5 }
    }
  },
  neon: {
    name: 'Neon', text: 'Leuchtröhren in der Nacht', titel: '24px "Tilt Neon"', schrift: '500 24px Outfit', linie: neonFarbe, rand: 0, spur: true,
    fuell: f => { if (!istHex(f)) return f; const [h, s] = hsl(f); return ausHsl(s < .16 ? 220 : h, .55, .13); },
    land: {
      dorf: { himmel: ['#070A18', '#0B1026', '#101838', '#1A2350'], fern: '#6A4DFF', mitte: '#00D5FF', boden: 0x0B1020, tief: 0x070A16, strich: 0x3CFF9A },
      feld: { himmel: ['#12071C', '#1D0B2B', '#33113C', '#54194A'], himmel2: ['#05030C', '#12061F', '#2A0B33', '#5A1540'], fern: '#FF4FA3', mitte: '#FF8A3C', boden: 0x160A18, tief: 0x0D060F, strich: 0xFFB03C },
      bruch: { himmel: ['#02060C', '#050C18', '#081526', '#0D2238'], fern: '#2F6BFF', mitte: '#7FE9FF', boden: 0x0A121C, tief: 0x060B12, strich: 0xE24BFF }
    }
  },
  pixel: {
    name: 'Pixel', text: 'Wie auf einer alten Konsole', titel: '24px VT323', schrift: '24px VT323', fuell: pixelFarbe, linie: pixelFarbe, rand: 1, pixel: 2,
    land: {
      dorf: { himmel: ['#6CB4FC', '#90D8FC', '#B4FCFC', '#D8FCFC'], fern: '#6CB490', mitte: '#489048', boden: 0x906C48, tief: 0x6C4824, strich: 0x48B448 },
      feld: { himmel: ['#FCD890', '#FCD86C', '#FCB448', '#FC9048'], himmel2: ['#24246C', '#6C246C', '#D84848', '#FC9048'], fern: '#B47848', mitte: '#906024', boden: 0xB4906C, tief: 0x906C24, strich: 0xFCD848 },
      bruch: { himmel: ['#000024', '#00244C', '#24486C', '#486C90'], fern: '#24486C', mitte: '#486C90', boden: 0x6C6C90, tief: 0x48486C, strich: 0xB4D8FC }
    }
  },
  blaupause: {
    name: 'Blaupause', text: 'Bauplan mit den echten Kräften', titel: '24px "Share Tech Mono"', schrift: '24px "Share Tech Mono"', rand: 0, kraefte: true,
    fuell: f => istHex(f) ? (hsl(f)[2] < .3 ? '#123C73' : '#1F5597') : f, linie: f => istHex(f) ? '#E9F3FF' : f,
    land: Object.fromEntries(['dorf', 'feld', 'bruch'].map((s, i) => { const h = ['#17498A', '#1A4F86', '#103560'][i]; return [s, { himmel: [h, h, h, h], ...(s === 'feld' ? { himmel2: ['#123B70', '#123B70', '#123B70', '#123B70'] } : {}), fern: '#8FB6E6', mitte: '#B9D3F2', boden: [0x123F7A, 0x14447A, 0x0C2B50][i], tief: [0x0F3568, 0x103A69, 0x092341][i], strich: 0xFFFFFF }]; }))
  }
};
let ART = STILE.gemalt;
const stilName = () => Object.keys(STILE).find(k => STILE[k] === ART);
const landVon = s => ({ ...LAND[s], ...ART.land?.[s] });
const zahlFarbe = f => parseInt(f.slice(1), 16);
const schriftIn = (groesse, titel) => (titel ? ART.titel : ART.schrift).replace(/\d+px/, groesse + 'px');
