// Zeichenstile zum Umschalten. Jede Farbe im Spiel läuft durch den aktiven Stil S:
// fl = Fläche, li = Kontur zu dieser Fläche, punkt = kleine Dinge ohne Kontur (Funken, Sterne), ui = Knöpfe und Tafeln.
const num = f => typeof f === 'number' ? f : f[0] === '#' ? parseInt(f.slice(1), 16) : STIL[f];
const misch = (a, b, t) => [16, 8, 0].reduce((s, k) => s | Math.round((a >> k & 255) + ((b >> k & 255) - (a >> k & 255)) * t) << k, 0);
const helle = f => ((f >> 16 & 255) * .3 + (f >> 8 & 255) * .59 + (f & 255) * .11) / 255;
const knallig = f => {                                       // gleiche Farbe, aber leuchtend
  const c = Phaser.Display.Color.IntegerToColor(f), v = Phaser.Display.Color.RGBToHSV(c.red, c.green, c.blue);
  return v.s < .16 ? 0xCFEFFF : Phaser.Display.Color.HSVToRGB(v.h, Math.max(.62, Math.min(1, v.s * 1.5)), 1).color;
};
let EBENE = 0;                                               // 0 vorn, 1 ganz hinten: Hintergrund wird ruhiger

const STILE = [
  { id: 'quartett', name: 'Quartett', text: 'gedruckt wie eine Spielkarte', art: 'druck', fl: f => f, li: () => STIL.stift, punkt: f => f, schrift: STIL.schrift,
    ui: { papier: 0xF3EEDF, stift: 0x2E2F33, rot: 0xD8432B, gelb: 0xF0B429, blau: 0x3F63B5, grau: 0xB9B6AA, grund: 0xF0B429, grund2: 0xE5A01F, geheim: 0x2F4C8E, tinte: '#2E2F33', hell: '#F3EEDF', aufGelb: '#2E2F33', aufGrund: '#2E2F33', schild: '#F3EEDF', fahne: '#2E2F33' } },
  { id: 'gemalt', name: 'Gemalt', text: 'mit Buntstift auf Papier', art: 'gemalt', fl: f => misch(f, 0xFFFFFF, .6), li: f => misch(0x4A4B52, f, .12), punkt: f => misch(f, 0xFFFFFF, .2), schrift: 'Gemalt, Quartett, sans-serif',
    ui: { papier: 0xFFFFFF, stift: 0x55565C, rot: 0xDB5348, gelb: 0xF8D362, blau: 0x4A70C4, grau: 0xCFCFCB, grund: 0xFBFAF4, grund2: 0xDCE9F4, geheim: 0x3A5AA2, tinte: '#3B3C42', hell: '#FFFFFF', aufGelb: '#3B3C42', aufGrund: '#3B3C42', schild: '#2C3F75', fahne: '#3B3C42' } },
  { id: 'modern', name: 'Modern', text: 'glatte Flächen, Licht und Schatten', art: 'modern', fl: f => f === STIL.stift ? 0x2B3350 : misch(f, knallig(f), .22), li: f => misch(f, 0x1D2440, .5), punkt: f => f === STIL.stift ? 0x2B3350 : f, schrift: STIL.schrift,
    ui: { papier: 0xFFFFFF, stift: 0x2B3350, rot: 0xF0503F, gelb: 0xFFC83A, blau: 0x3F63DB, grau: 0xC9D0DE, grund: 0xCFE0F5, grund2: 0xB4CDED, geheim: 0x3450B4, tinte: '#2B3350', hell: '#FFFFFF', aufGelb: '#2B3350', aufGrund: '#2B3350', schild: '#FFFFFF', fahne: '#2B3350' } },
  { id: 'neon', name: 'Neon', text: 'Leuchtröhren bei Nacht', art: 'neon', fl: f => misch(f, 0x100D22, .86 + .06 * EBENE), li: f => misch(knallig(f), 0x100D22, EBENE * .62), punkt: f => misch(knallig(f), 0x100D22, EBENE * .3), schrift: STIL.schrift,
    ui: { papier: 0x1A1633, stift: 0x7FE3F5, rot: 0xFF4D86, gelb: 0xFFD447, blau: 0x52A8FF, grau: 0x4A4668, grund: 0x100D22, grund2: 0x1C1740, geheim: 0x241F47, tinte: '#E3F7FF', hell: '#100D22', aufGelb: '#100D22', aufGrund: '#7FE3F5', schild: '#E3F7FF', fahne: '#FFE79A' } },
  { id: 'blaupause', name: 'Blaupause', text: 'Bauplan mit Kraft und Tempo', art: 'blaupause', fl: f => misch(0x1C4A88, 0x3B73B8, helle(f) * .8 * (1 - EBENE * .5)), li: () => misch(0xEAF3FC, 0x1F4F90, EBENE * .6), punkt: () => misch(0xEAF3FC, 0x1F4F90, EBENE * .5), schrift: STIL.schrift,
    ui: { papier: 0x1C4A88, stift: 0xEAF3FC, rot: 0xFFB057, gelb: 0xA9CDF2, blau: 0xA9CDF2, grau: 0x4D7DB8, grund: 0x1F4F90, grund2: 0x255A9F, geheim: 0x173F75, tinte: '#EAF3FC', hell: '#173767', aufGelb: '#173767', aufGrund: '#EAF3FC', schild: '#EAF3FC', fahne: '#EAF3FC' } }
];
let S = STILE[0];
try { S = STILE.find(s => s.id === localStorage.getItem('spiel-rocketcar-stil')) ?? S; } catch { /* Voreinstellung */ }
function setzeStil(i) { S = STILE[i]; try { localStorage.setItem('spiel-rocketcar-stil', S.id); } catch { /* gilt bis zum Schließen */ } }
const F = f => S.fl(num(f)), L = f => S.li(num(f)), P = f => S.punkt(num(f));
const hex = n => '#' + n.toString(16).padStart(6, '0');

// Auswahl: fünf große Vorschaubilder, jedes in seinem Stil gezeichnet
class Stilwahl extends Phaser.Scene {
  constructor() { super('Stilwahl'); }
  create() {
    const jetzt = S, b = 176, h = H - 190, y = 96;
    this.cameras.main.setOrigin(0, 0).setZoom(R).setBackgroundColor(S.ui.grund);
    schrift(this, 24, 46, 'Wie soll dein Spiel aussehen?', 46, S.ui.aufGrund).setOrigin(0, .5);
    knopf(this, 858, 46, 160, 56, 'Garage', 'gelb', () => this.scene.start('Garage'), 30);
    const nr = (this.registry.get('wahl') ?? { fz: 0 }).fz, t = FAHRZEUGE[nr].ab > Erfolge.zahl ? FAHRZEUGE[0] : FAHRZEUGE[nr];
    STILE.forEach((s, i) => {
      S = s; const x = 24 + i * 184, an = s === jetzt, w = WELTEN[0];
      const n = textur(this, `probe-${H}-${s.id}`, b, h, c => {
        c.beginPath(); c.rect(0, 0, b, h); c.clip(); c.save(); const m = h / 620; c.scale(m, m); c.translate(-330, 0);
        malEbene(w.himmel, 1)(c, B, 540); malEbene(w.fern, .75)(c, 1440, 540); malEbene(w.nah, .4)(c, 1440, 540); c.restore();
        druck(c, [[-20, h * .8], [b * .5, h * .78], [b + 20, h * .81], [b + 20, h + 30], [-20, h + 30]], w.boden, { raster: .8 });
      });
      this.add.image(x, y, n).setOrigin(0).setScale(1 / R);
      const g = this.add.graphics(), f = baueWagen(t); f.x = x + b / 2; f.y = y + h * .785; f.w = -.02; zeichne(g, f, .72);
      S = jetzt;
      g.lineStyle(an ? 9 : 3, an ? S.ui.rot : S.ui.stift).strokeRect(x, y, b, h);
      schrift(this, x + b / 2, y + h + 26, s.name, 32, S.ui.aufGrund);
      this.add.text(x + b / 2, y + h + 44, s.text, { fontFamily: S.schrift, fontStyle: 'bold', fontSize: 18, color: S.ui.aufGrund, align: 'center', wordWrap: { width: b } }).setResolution(R).setOrigin(.5, 0);
      this.add.zone(x + b / 2, y + h / 2 + 30, b, h + 60).setInteractive({ useHandCursor: true }).on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => this.nimm(i));
    });
    this.input.keyboard?.on('keydown', e => {
      const i = STILE.indexOf(S);
      if (e.code === 'ArrowRight') this.nimm((i + 1) % STILE.length, true); if (e.code === 'ArrowLeft') this.nimm((i + STILE.length - 1) % STILE.length, true);
      if (['Escape', 'Space', 'Enter'].includes(e.code) && !e.repeat) this.scene.start('Garage');
    });
  }
  nimm(i, bleib) { setzeStil(i); ton({ von: 400, bis: 700 }); this.scene.start(bleib ? 'Stilwahl' : 'Garage'); }
}
