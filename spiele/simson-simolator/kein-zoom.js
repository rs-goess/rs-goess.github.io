// Verhindert, dass Handys beim schnellen Tippen in die Seite hineinzoomen. Eigenständig, passt in jedes Spiel:
// <script src="kein-zoom.js"></script> und an Spielknöpfe, die nur auf pointer-Ereignisse hören, data-spielknopf schreiben,
// an die ganze Spielfläche data-spielfeld (normale Knöpfe darin bleiben anklickbar).
// Safari auf dem iPhone übergeht user-scalable=no und zum Teil touch-action. Sicher wirkt dort nur, die Berührung selbst abzufangen.
(() => {
  // Nicht mit capture: Phaser übergeht Berührungen, die schon vor ihm abgefangen wurden. So kommt erst das Spiel dran, dann der Zoom-Schutz.
  const ohnePassiv = { passive: false };
  const textfeld = t => t.closest?.('input, textarea, select');
  const spielflaeche = t => t.closest?.('[data-spielknopf], canvas') || t.closest?.('[data-spielfeld]') && !t.closest('button, a, label, input, [role=button]');
  const gezoomt = () => (window.visualViewport?.scale ?? 1) > 1.02;   // schon gezoomt: Herauszoomen erlauben
  let start = null, letztesTippen = -1e9;

  addEventListener('touchstart', e => {
    const t = e.changedTouches[0];
    start = { x: t.clientX, y: t.clientY, zeit: e.timeStamp };
    if (spielflaeche(e.target) && e.cancelable && !(gezoomt() && e.touches.length > 1)) e.preventDefault();
  }, ohnePassiv);

  // Zweites Tippen kurz nach dem ersten: Zoom abfangen, den Klick selbst auslösen, damit kein Knopfdruck verloren geht
  addEventListener('touchend', e => {
    const t = e.changedTouches[0], getippt = start && Math.hypot(t.clientX - start.x, t.clientY - start.y) < 14 && e.timeStamp - start.zeit < 500;
    const doppelt = e.timeStamp - letztesTippen < 450;
    letztesTippen = getippt ? e.timeStamp : -1e9;
    if (!getippt || !doppelt || !e.cancelable || textfeld(e.target)) return;
    e.preventDefault();
    const ziel = spielflaeche(e.target) ? null : e.target.closest?.('button, a, label, [role=button]') ?? e.target;
    if (ziel instanceof HTMLElement) ziel.click();
  }, ohnePassiv);

  // Aufziehen mit zwei Fingern
  addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable && !gezoomt()) e.preventDefault(); }, ohnePassiv);
  addEventListener('gesturestart', e => { if (!gezoomt()) e.preventDefault(); }, ohnePassiv);
  addEventListener('dblclick', e => e.preventDefault(), ohnePassiv);
})();
