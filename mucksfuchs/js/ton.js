/* Ton: misst nur, wie laut es ist (0–100). Der Klang wird nie gespeichert und verlässt den Browser nicht.
   Zwei Quellen mit gleichem Verhalten: das Mikrofon und der Regler im Testmodus. */
(function () {
  'use strict';

  /* Umrechnung: -68 dB (stiller Raum, gutes Mikrofon) = 0, -14 dB (lautes Rufen) = 100 */
  const STILL = -68, LAUT = -14;

  const MELDUNG = {
    abgelehnt: ['Das Mikrofon ist gesperrt.', 'Klicke in der Adresszeile auf das Mikrofon- oder Schloss-Symbol, erlaube das Mikrofon und drücke noch einmal auf Start.'],
    fehlt: ['Es wurde kein Mikrofon gefunden.', 'Stecke ein Mikrofon oder eine Webcam an und drücke noch einmal auf Start.'],
    belegt: ['Das Mikrofon wird gerade von einem anderen Programm benutzt.', 'Schließe zum Beispiel Teams oder Zoom und drücke noch einmal auf Start.'],
    unsicher: ['Auf dieser Adresse gibt der Browser das Mikrofon nicht frei.', 'Öffne das Spiel über eine Adresse, die mit https beginnt.'],
    weg: ['Die Verbindung zum Mikrofon ist abgebrochen.', 'Prüfe das Kabel und drücke auf Weiter.'],
    sonst: ['Das Mikrofon lässt sich nicht starten.', 'Lade die Seite neu oder versuche es in einem anderen Browser.']
  };
  function fehler(art) { const e = new Error(MELDUNG[art][0]); e.art = art; e.hilfe = MELDUNG[art][1]; return e; }

  async function mikrofon(beiAbbruch) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw fehler(window.isSecureContext ? 'sonst' : 'unsicher');
    /* Der Kontext muss noch im Klick entstehen, sonst bleibt er auf dem iPad stumm. */
    const K = window.AudioContext || window.webkitAudioContext, ctx = new K();
    const weiter = () => ctx.resume().catch(() => {});
    weiter();
    let strom;
    try {
      strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      ctx.close();
      throw fehler({ NotAllowedError: 'abgelehnt', SecurityError: 'abgelehnt', NotFoundError: 'fehlt', OverconstrainedError: 'fehlt', NotReadableError: 'belegt', AbortError: 'belegt' }[e.name] || 'sonst');
    }
    const messer = ctx.createAnalyser(); messer.fftSize = 2048;
    ctx.createMediaStreamSource(strom).connect(messer);     /* kein Ausgang: nichts wird abgespielt */
    const daten = new Float32Array(messer.fftSize), spur = strom.getAudioTracks()[0];
    let zu = false;
    spur.addEventListener('ended', () => { if (!zu) beiAbbruch(fehler('weg')); });
    const wach = () => { if (!document.hidden && ctx.state !== 'running') weiter(); };
    document.addEventListener('visibilitychange', wach);
    return {
      art: 'mikrofon',
      pegel() {
        wach();
        messer.getFloatTimeDomainData(daten);
        let s = 0; for (let i = 0; i < daten.length; i++) s += daten[i] * daten[i];
        const db = 10 * Math.log10(s / daten.length + 1e-9);
        return Math.max(0, Math.min(100, (db - STILL) / (LAUT - STILL) * 100));
      },
      schluss() { zu = true; spur.stop(); document.removeEventListener('visibilitychange', wach); ctx.close(); }
    };
  }

  /* Testmodus: Lautstärke vom Regler, dazu ein kurzer Knall */
  function probe() {
    let wert = 8, knall = 0;
    return {
      art: 'probe', setze(v) { wert = v; }, knalle() { knall = performance.now() + 250; },
      pegel() { return performance.now() < knall ? 100 : wert; }, schluss() {}
    };
  }

  window.Ton = { mikrofon, probe };
})();
