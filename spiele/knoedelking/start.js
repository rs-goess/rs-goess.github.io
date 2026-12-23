// Schriften zuerst laden, sonst malt der Browser die Schilder in einer Ersatzschrift.
Promise.race([Promise.all(['20px Titel', 'bold 20px Text', '20px Hand', '20px Modern', '20px Neon', '20px Pixel'].map(f => document.fonts.load(f, 'Knödel♥'))), new Promise(r => setTimeout(r, 3000))]).catch(() => {}).then(() => {
  messen();
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: 960 * K, height: MASS.hoehe * K, backgroundColor: '#8a5f38',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: document.documentElement },
    render: { antialiasGL: false },   // Kanten sind in den Bildern schon weich, das spart auf schwachen Geräten viel Rechenzeit
    scene: [Laden, Titel, OrdenSzene, StilSzene, Spiel, Ende]
  });
  // Andere Bildschirmform (gedreht, Vollbild, geteilter Bildschirm): Bühne neu aufbauen, Spielstand bleibt.
  let warten;
  addEventListener('resize', () => { clearTimeout(warten); warten = setTimeout(() => {
    const alt = MASS.hoehe;
    if (hochkant()) return;
    messen();
    if (Math.abs(alt - MASS.hoehe) < 8) return;
    spiel.scale.setGameSize(960 * K, MASS.hoehe * K);
    for (const z of spiel.scene.getScenes(true)) { if (z.fertig) continue; z.scene.restart(z.s ? { stand: z.s } : z.daten); }
  }, 250); });
  addEventListener('touchend', () => Klang.ctx?.resume());   // iPad gibt den Ton erst beim Loslassen frei
});
