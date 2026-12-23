// Menü mitten im Spiel: Weiterspielen, Spielstand, Vollbild, Ton. Nutzt spielstand.js und handy.js.
// Spielmenue.oeffnen({ farben, spielstand: () => ..., ton: () => ..., mehr: [['Zum Start', () => ...]], weiter: () => ... })
// Solange das Menü offen ist, steht das Spiel still.
const Spielmenue = (() => {
  let feld = null, M = null;
  const knopf = (text, tun, haupt) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, className: haupt ? 'haupt' : '', onclick: e => tun(e.currentTarget) });
  const tonText = () => Klang.aus ? 'Ton ist aus' : 'Ton ist an';
  function malen() {
    const titel = Object.assign(document.createElement('h2'), { textContent: 'Pause' });
    feld.replaceChildren(titel, knopf('Weiterspielen', () => feld.close(), true),
      knopf('Spielstand', () => { M.spielstand?.(); Spielstand.oeffnen(); }),
      ...(window.Vollbild?.kann ? [knopf(Vollbild.text, () => { if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) feld.close(); Vollbild.schalten(); })] : []),
      knopf(tonText(), b => { M.ton ? M.ton() : Klang.aus = !Klang.aus; b.textContent = tonText(); }),
      ...(M.mehr ?? []).map(([t, tun]) => knopf(t, () => { M.weiter = null; feld.close(); tun(); })));
  }
  function bauen() {
    document.head.append(Object.assign(document.createElement('style'), { textContent: `
.spielmenue{box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 16px);overflow:auto;padding:14px 18px 18px;border:3px solid var(--rand);border-radius:16px;background:var(--flaeche);color:var(--text);font:500 19px/1.25 var(--schrift);touch-action:pan-y;user-select:none;-webkit-user-select:none}
.spielmenue[open]{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.spielmenue::backdrop{background:rgba(0,0,0,.5)}
.spielmenue h2{grid-column:1/-1;margin:0;font:inherit;font-size:28px;font-weight:700;text-align:center}
.spielmenue button{min-height:54px;padding:6px 12px;border:2px solid var(--rand);border-radius:12px;background:var(--knopf);color:inherit;font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation}
.spielmenue .haupt{grid-column:1/-1;background:var(--haupt);color:var(--hauptText)}
.spielmenue button:last-child:nth-child(odd){grid-column:1/-1}
.spielmenue button:focus-visible{outline:3px solid var(--haupt);outline-offset:2px}` }));
    feld = document.createElement('dialog'); feld.className = 'spielmenue'; document.body.append(feld);
    for (const n of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'touchstart', 'touchmove']) feld.addEventListener(n, e => e.stopPropagation());   // das Spiel darunter hört nicht mit
    feld.addEventListener('close', () => { window.spiel?.resume?.(); M.weiter?.(); });
    for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => feld.open && malen());
  }
  return {
    oeffnen(o) {
      if (feld?.open) return;
      M = { ...o }; if (!feld) bauen();
      for (const [k, w] of Object.entries(typeof o.farben === 'function' ? o.farben() : o.farben)) feld.style.setProperty('--' + k, w);
      malen(); window.spiel?.pause?.(); feld.showModal();
    }
  };
})();
