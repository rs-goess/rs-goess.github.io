// Handy-Modus: Auf Handys fragt eine Karte nach dem Vollbild und dreht das Spiel quer. Tablet und Computer merken davon nichts.
// Eigenständig, passt in jedes Spiel, als letztes Skript in index.html:
// <script src="handy.js" data-papier="#fff" data-tinte="#222" data-knopf="#fc3" data-knopftext="#222" data-schrift="Name"></script>
// Android: Vollbild mit festem Querformat. iPhone: Safari kennt für Webseiten kein Vollbild (Stand 12/2026),
// darum einmalig der Tipp mit dem Home-Bildschirm. Von dort gestartet, läuft das Spiel ohne Browserleisten.
(() => {
  const farbe = document.currentScript.dataset, wurzel = document.documentElement;
  const gross = wurzel.requestFullscreen ?? wurzel.webkitRequestFullscreen;
  const imVollbild = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const vomStartbildschirm = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const iphone = /iPhone|iPod/.test(navigator.userAgent);
  let kann = !!(gross && (document.fullscreenEnabled || document.webkitFullscreenEnabled)), tippZeigen = null, verzichten = () => {};
  const starten = () => gross.call(wurzel, { navigationUI: 'hide' });
  const schalten = async () => {
    if (!kann) return tippZeigen?.();
    // Phaser meldet schon das Aufsetzen des Fingers, das Vollbild gibt es aber erst beim Loslassen
    if (navigator.userActivation && !navigator.userActivation.isActive) await new Promise(r => { for (const n of ['touchend', 'mouseup', 'keyup']) addEventListener(n, r, { once: true, capture: true }); });
    try { if (imVollbild()) { verzichten(); await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document); } else await starten(); } catch { /* nicht erlaubt */ }
  };
  // Für Menüknöpfe: if (Vollbild.kann) knopf(Vollbild.text, Vollbild.schalten)
  window.Vollbild = { schalten, get echt() { return kann; }, get kann() { return !vomStartbildschirm && (kann || !!tippZeigen); }, get an() { return imVollbild(); }, get text() { return imVollbild() ? 'Vollbild beenden' : 'Vollbild'; } };

  // Eigener Hinweis eines Spiels ([data-querhinweis]) verschwindet, sobald <html> die Klasse „hochkant“ trägt.
  // Auf Handys setzt sie die Karte unten („Hochkant weiter“), auf Tablets ein Knopf im Hinweis. Quer gehalten fällt sie wieder weg.
  const erlaube = an => { if (document.documentElement.classList.toggle('hochkant', an) && an) dispatchEvent(new Event('resize')); };
  const hinweis = document.querySelector('[data-querhinweis]');
  if (hinweis) {
    const knopf = document.createElement('button');
    knopf.type = 'button'; knopf.textContent = 'Hochkant weiter'; knopf.onclick = () => erlaube(true);
    knopf.style.cssText = `display:block;margin:20px auto 0;min-height:58px;padding:8px 26px;border:0;border-radius:10px;font:inherit;font-size:23px;touch-action:manipulation;background:${farbe.knopf || '#fc3'};color:${farbe.knopftext || farbe.tinte || '#222'}`;
    (hinweis.firstElementChild ?? hinweis).append(knopf);
  }
  matchMedia('(orientation: portrait)').addEventListener('change', e => { if (!e.matches) erlaube(false); });

  const handy = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 500;
  if (!handy || window.top !== window) return;                       // eingebettet (Vorschau) ist Vollbild meist gesperrt

  const hochkant = () => innerHeight > innerWidth;
  const merk = (lager, k, w) => { try { return w === undefined ? window[lager].getItem(k) : window[lager].setItem(k, w); } catch { return null; } };
  let ohne = !!merk('sessionStorage', 'handy-ohne'), hochErlaubt = false, tippGesehen = !!merk('localStorage', 'handy-tipp');

  const halter = document.createElement('div');
  halter.id = 'handy-karte';
  halter.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:none;touch-action:none';
  const innen = halter.attachShadow({ mode: 'open' });
  innen.innerHTML = `<style>
    :host{font:400 19px/1.35 "${farbe.schrift || 'Arial'}",Arial,sans-serif;color:${farbe.tinte || '#222'};-webkit-user-select:none;user-select:none}
    *{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
    main{height:100%;background:${farbe.papier || '#fff'};display:flex;align-items:center;justify-content:center;gap:28px;padding:16px max(20px,env(safe-area-inset-right)) 16px max(20px,env(safe-area-inset-left))}
    svg{flex:none;width:112px;height:112px;fill:none;stroke:currentColor;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
    div{max-width:470px;display:grid;gap:12px;justify-items:start}
    h2{font:inherit;font-weight:700;font-size:28px;line-height:1.15}
    button{font:inherit;color:inherit;background:none;border:0;min-height:44px;padding:4px 0;text-decoration:underline;text-underline-offset:4px;touch-action:manipulation}
    #voll,#weiter{flex:none;font-weight:700;font-size:23px;min-height:58px;padding:8px 26px;border-radius:10px;text-decoration:none;background:${farbe.knopf || '#fc3'};color:${farbe.knopftext || farbe.tinte || '#222'}}
    button:active{transform:scale(.97)}
    [hidden]{display:none}
    .reihe{display:flex;flex-wrap:wrap;gap:4px 22px;align-items:center;max-width:none}
    @media(orientation:portrait){main{flex-direction:column;text-align:center}div{justify-items:center}.reihe{flex-direction:column}}
  </style>
  <main role="dialog" aria-labelledby="t">
    <svg viewBox="0 0 80 80" aria-hidden="true"><rect x="8" y="32" width="64" height="36" rx="6"/><path d="M62 46v8M22 22a26 26 0 0 1 36-2M58 10v11H47"/></svg>
    <div><h2 id="t"></h2><p id="p"></p><div class="reihe"><button id="voll">Vollbild starten</button><button id="weiter">Weiter zum Spiel</button><button id="ohne"></button></div></div>
  </main>`;
  document.body.append(halter);
  const $ = id => innen.getElementById(id);

  function welche() {                                                // welche Karte passt gerade? null: Spiel frei
    if (hochkant() && !hochErlaubt) return 'drehen';
    if (kann && !vomStartbildschirm && !ohne && !imVollbild()) return 'vollbild';
    if (iphone && !kann && !vomStartbildschirm && !tippGesehen) return 'tipp';
    return null;
  }
  let offen = null;
  verzichten = () => { ohne = true; merk('sessionStorage', 'handy-ohne', '1'); };          // im Menü beendet: nicht gleich wieder fragen
  if (iphone && !kann) tippZeigen = () => { tippGesehen = false; zeigen(); };
  function zeigen() {
    const k = welche();
    if (k === offen) return;
    anhalten(!!k); offen = k; halter.style.display = k ? 'block' : 'none';
    if (!k) return;
    const mitKnopf = kann && !vomStartbildschirm && !imVollbild();
    $('t').textContent = k === 'drehen' ? 'Dreh dein Handy quer' : k === 'tipp' ? 'So wird das Spiel größer' : 'Spiel im Vollbild';
    $('p').textContent = k === 'vollbild' ? 'Dann ist alles größer und keine Leiste stört.'
      : k === 'tipp' ? 'Tippe im Browser auf „Teilen“ (manchmal hinter den drei Punkten) und dann auf „Zum Home-Bildschirm“. Starte das Spiel von dort. Dort beginnt ein neuer Spielstand. Willst du deinen mitnehmen, sichere ihn vorher im Menü unter „Spielstand“ als Code.'
      : mitKnopf ? 'Oder starte das Vollbild, dann dreht sich das Spiel von selbst.' : 'Dreht sich nichts? Dann schalte die Ausrichtungssperre aus.';
    $('voll').hidden = !mitKnopf || k === 'tipp'; $('weiter').hidden = k !== 'tipp';
    $('ohne').hidden = k === 'tipp'; $('ohne').textContent = k === 'drehen' ? 'Hochkant weiter' : 'Ohne Vollbild';
  }

  // Solange die Karte offen ist, steht das Spiel still. Spiele ohne Phaser hören selbst auf das Ereignis „handy-pause“.
  function anhalten(an) {
    if (!an && document.querySelector('dialog[open]')) return;        // Menü ist offen: Spiel ruht weiter
    try { an ? window.spiel?.pause?.() : window.spiel?.resume?.(); } catch { /* Spiel lädt noch */ }
    try { if (Klang.ctx) an ? Klang.ctx.suspend() : Klang.ctx.resume(); } catch { /* ohne Ton */ }
    if (an) dispatchEvent(new Event('handy-pause'));
  }
  const querHalten = () => { try { screen.orientation?.lock?.('landscape')?.catch(() => {}); } catch { /* kann der Browser nicht */ } };

  $('voll').onclick = async () => {
    try { await starten(); }
    catch { kann = false; offen = null; zeigen(); }                  // nicht erlaubt: iPhone bekommt den Tipp, sonst normal weiterspielen
  };
  $('weiter').onclick = () => { tippGesehen = true; merk('localStorage', 'handy-tipp', '1'); zeigen(); };
  $('ohne').onclick = () => { if (offen === 'drehen') { hochErlaubt = true; erlaube(true); } else { ohne = true; merk('sessionStorage', 'handy-ohne', '1'); } zeigen(); };
  // Tippen auf der Karte darf nicht beim Spiel darunter ankommen
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click']) halter.addEventListener(n, e => e.stopPropagation());

  let warten;
  const spaeter = ms => { clearTimeout(warten); warten = setTimeout(() => {
    if (!hochkant()) hochErlaubt = false;                            // nächstes Mal hochkant: wieder anbieten
    zeigen();
  }, ms); };
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { if (imVollbild()) querHalten(); spaeter(imVollbild() ? 600 : 250); });   // erst drehen lassen
  addEventListener('resize', () => spaeter(imVollbild() ? 600 : 250));
  // Phaser legt sein Spiel erst nach den Schriften an: dann nachträglich anhalten
  const pruefer = setInterval(() => { if (window.spiel?.isRunning) { clearInterval(pruefer); if (offen) anhalten(true); } }, 200);
  setTimeout(() => clearInterval(pruefer), 15000);
  zeigen();
})();
