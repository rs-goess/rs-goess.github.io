// Größe an das Gerät anpassen: 960 breit, Höhe 540 (Breitbild) bis 720 (4:3-Tablet), scharf auf feinen Displays.
function messe() {
  const a = Math.max(innerWidth, innerHeight), b = Math.max(1, Math.min(innerWidth, innerHeight));
  H = Math.round(grenze(B * b / a, 540, 720));
  BREIT = Math.round(grenze(H * a / b, B, 1240)); RX = (BREIT - B) / 2;   // Handy: ganze Breite nutzen
  R = grenze(Math.min(devicePixelRatio || 1, 2) * a / BREIT, 1, 2);
}
messe();
addEventListener('contextmenu', e => e.preventDefault());        // langes Drücken auf GAS öffnet sonst ein Menü
Promise.all([document.fonts.load('700 30px Quartett'), document.fonts.load('700 30px Gemalt')]).catch(() => {}).then(() => {
  window.spiel = new Phaser.Game({
    type: Phaser.AUTO, parent: 'spiel', width: Math.round(BREIT * R), height: Math.round(H * R), backgroundColor: S.ui.grund,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'matter', matter: { gravity: { x: 0, y: 1 }, runner: { fps: 120 } } },
    scene: [Garage, Stilwahl, Album, Medaillen, Tuning, Spiel, Anzeige]
  });
  // Andere Bildschirmform (gedreht, geteilter Bildschirm): neu einrichten, aber nie mitten im Sprung
  addEventListener('resize', () => {
    const h = H, r = R, w = BREIT, x = RX; messe();
    const garage = ['Garage', 'Album', 'Stilwahl', 'Medaillen', 'Tuning'].some(n => spiel.scene.isActive(n));
    if ((Math.abs(h - H) < 8 && Math.abs(w - BREIT) < 8 && Math.abs(r - R) < .15) || !garage) { H = h; R = r; BREIT = w; RX = x; return; }
    spiel.textures.getTextureKeys().filter(n => /^(w-|probe|klein|garage|schild|fahne)/.test(n)).forEach(n => spiel.scene.getScene('Garage').textures.remove(n));
    spiel.scale.setGameSize(Math.round(BREIT * R), Math.round(H * R)); spiel.scene.getScenes(true)[0].scene.restart();
  });
});
