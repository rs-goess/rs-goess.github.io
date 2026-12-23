// Start, Bildgröße, Freigabe des Tons. Alle Szenen sind hier schon geladen.

function einpassen() {
  messen();
  const w = Math.round(BILD.B * BILD.f), h = Math.round(BILD.H * BILD.f);
  if (window.spiel && (spiel.scale.width !== w || spiel.scale.height !== h)) spiel.scale.setGameSize(w, h);
}
let warten;                                      // iPads melden beim Drehen erst die alte Größe, darum zweimal messen
addEventListener('resize', () => { clearTimeout(warten); warten = setTimeout(() => { einpassen(); warten = setTimeout(einpassen, 400); }, 80); });
// iPad: Ton wird erst durch das Loslassen des Fingers freigegeben
addEventListener('touchend', () => { if (Klang.ctx?.state !== 'running') ton({ laut: .0011, dauer: .02 }); }, { passive: true });
document.addEventListener('contextmenu', e => e.preventDefault());

// Schriften zuerst laden, sonst malt Phaser die ersten Texte in der Ersatzschrift
Promise.race([Promise.all(['40px Kratz', '40px Pinsel', '40px Neonroehre', '40px Pixelschrift'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => {
  messen();
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: Math.round(BILD.B * BILD.f), height: Math.round(BILD.H * BILD.f),
    backgroundColor: STIL.papier,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [Dorf, Werkstatt, Laden, Malbrett, Erfolge, ShowBau, Applaus, Ende]
  });
});
