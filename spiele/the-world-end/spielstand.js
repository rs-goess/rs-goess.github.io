// Spielstand sichern und laden, für alle Spiele. Ohne Server, ohne Namen: Code zum Kopieren oder Datei.
// Einbinden: in index.html VOR den Skripten des Spiels laden, dann einmal
//   Spielstand.einrichten({ spiel: 'backen', titel: 'Backen!', schluessel: ['backen-1'] });
// und einen Knopf mit Spielstand.oeffnen() ins Startmenü setzen. Mehr in werkstatt/SPIELSTAND.md.
const Spielstand = (() => {
  const UEBERGABE = 'spielstand-laden', DAVOR = '-davor';
  let O = null, feld = null;
  const lies = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const schreib = (k, w) => { try { localStorage.setItem(k, w); return true; } catch { return false; } };

  // Ein geladener Stand wird erst nach dem Neuladen eingesetzt, bevor das Spiel startet. So kann das alte Spiel ihn beim Schließen nicht überschreiben.
  try {
    const neu = JSON.parse(sessionStorage.getItem(UEBERGABE)); sessionStorage.removeItem(UEBERGABE);
    if (neu) for (const [k, w] of Object.entries(neu)) if (w === null) localStorage.removeItem(k); else localStorage.setItem(k, w);
  } catch { /* nichts zu übergeben */ }

  const geht = () => { try { localStorage.setItem('spielstand-probe', '1'); localStorage.removeItem('spielstand-probe'); return true; } catch { return false; } };
  const jetzt = (ende = '') => Object.fromEntries(O.schluessel.map(k => [k, lies(k + ende)]).filter(([, w]) => w !== null));
  const lohnt = d => { if (!Object.keys(d).length) return false; try { return O.lohnt ? !!O.lohnt(d) : true; } catch { return false; } };
  const kurz = d => { try { return O.kurz?.(d) ?? ''; } catch { return ''; } };

  // ---------- Code: Spielname, Prüfzahl, gepackter Stand ----------
  const kopf = () => O.spiel.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const pruefzahl = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
  const strom = async (bytes, s) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(s)).arrayBuffer());
  const zuText = b => { let t = ''; for (const x of b) t += String.fromCharCode(x); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const zuBytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function packen(d) {
    const roh = new TextEncoder().encode(JSON.stringify({ zeit: Date.now(), daten: d }));
    let art = 'A', b = roh; if (window.CompressionStream) try { b = await strom(roh, new CompressionStream('deflate-raw')); art = 'B'; } catch { b = roh; }
    const t = art + zuText(b); return `${kopf()}.${pruefzahl(t)}.${t}`;
  }
  async function auspacken(code) {
    const m = /([A-Z0-9]+)\.([a-z0-9]+)\.([AB])([\w-]+)/.exec(code.replace(/\s+/g, ''));
    if (!m) throw Error('Das ist kein Spielstand. Kopiere den ganzen Code.');
    if (m[1] !== kopf()) throw Error(`Dieser Spielstand gehört nicht zu ${O.titel}`);
    if (pruefzahl(m[3] + m[4]) !== m[2]) throw Error('Der Code ist nicht vollständig. Kopiere ihn noch einmal ganz.');
    if (m[3] === 'B' && !window.DecompressionStream) throw Error('Dieser Browser ist zu alt für den Code. Nimm einen neueren.');
    let p; try { let b = zuBytes(m[4]); if (m[3] === 'B') b = await strom(b, new DecompressionStream('deflate-raw')); p = JSON.parse(new TextDecoder().decode(b)); } catch { throw Error('Der Spielstand lässt sich nicht lesen'); }
    const d = Object.fromEntries(O.schluessel.filter(k => typeof p.daten?.[k] === 'string').map(k => [k, p.daten[k]]));   // nur bekannte Einträge
    if (!lohnt(d)) throw Error('In diesem Spielstand ist noch nichts drin');
    return { d, zeit: p.zeit };
  }

  // ---------- Einsetzen, mit Rückweg ----------
  function aufheben() { const d = jetzt(); if (!lohnt(d)) return false; O.schluessel.forEach(k => { const w = lies(k); if (w !== null) schreib(k + DAVOR, w); }); return true; }
  function einsetzen(d) {
    const neu = {}, da = jetzt(), hebtAuf = lohnt(da);
    for (const k of O.schluessel) { neu[k] = d[k] ?? null; if (hebtAuf) neu[k + DAVOR] = da[k] ?? null; }
    try { sessionStorage.setItem(UEBERGABE, JSON.stringify(neu)); } catch { for (const [k, w] of Object.entries(neu)) if (w !== null) schreib(k, w); }
    location.reload();
  }

  // ---------- Fenster ----------
  const el = (art, text, eigen = {}) => Object.assign(document.createElement(art), text ? { textContent: text } : {}, eigen);
  const knopf = (text, los, haupt) => el('button', text, { type: 'button', className: haupt ? 'haupt' : '', onclick: los });
  const datum = z => new Date(z).toLocaleString('de-DE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  function zeige(titel, ...teile) { feld.replaceChildren(el('h2', titel), ...teile.filter(Boolean)); feld.scrollTop = 0; }
  const reihe = (...k) => { const r = el('div'); r.className = 'reihe'; r.append(...k.filter(Boolean)); return r; };
  const melder = () => { const p = el('p'); p.className = 'meldung'; p.setAttribute('role', 'status'); return p; };

  function start() {
    O.vorher?.(); const d = jetzt(), da = lohnt(d), davor = jetzt(DAVOR), kd = kurz(d);
    zeige('Spielstand',
      !geht() && el('p', 'Dieser Browser speichert nichts, zum Beispiel weil du im privaten Modus bist. Sichere dein Spiel als Code, bevor du schließt.'),
      el('p', da ? `Dein Spiel wird auf diesem Gerät von selbst gespeichert${kd ? `: ${kd}` : ''}.` : 'Hier ist noch kein Spiel gespeichert.'),
      reihe(da && knopf('Sichern', sichernSeite, true), knopf('Laden', ladenSeite, !da)),
      lohnt(davor) && reihe(knopf(`Voriges Spiel zurückholen${kurz(davor) ? ` (${kurz(davor)})` : ''}`, () => frage(davor))),
      reihe(knopf('Zurück', schliessen)));
  }
  async function sichernSeite() {
    const code = await packen(jetzt()), m = melder(), t = el('textarea', '', { value: code, readOnly: true, rows: 3 }); t.setAttribute('aria-label', 'Dein Code');
    t.onfocus = () => t.select();
    const kopiere = async () => { try { await navigator.clipboard.writeText(code); } catch { t.focus(); t.select(); if (!document.execCommand('copy')) { m.textContent = 'Kopieren geht hier nicht. Halte den Code gedrückt und wähle Kopieren.'; return; } } m.textContent = 'Kopiert. Füge den Code in eine Notiz oder Nachricht an dich ein.'; };
    const datei = () => { const a = el('a', '', { href: URL.createObjectURL(new Blob([code], { type: 'text/plain' })), download: `${O.spiel}-spielstand-${new Date().toLocaleDateString('sv-SE')}.txt` }); feld.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); m.textContent = 'Die Datei liegt bei deinen Downloads.'; };
    zeige('Sichern', el('p', 'Damit spielst du auf einem anderen Gerät weiter, oder wenn der Browser deine Daten gelöscht hat.'), t, reihe(knopf('Code kopieren', kopiere, true), knopf('Als Datei speichern', datei)), m, reihe(knopf('Zurück', start)));
  }
  function ladenSeite() {
    const m = melder(), t = el('textarea', '', { rows: 3, placeholder: 'Code hier einfügen', autocapitalize: 'off', spellcheck: false }); t.setAttribute('aria-label', 'Code');
    const pruefe = async c => { m.textContent = ''; try { const { d, zeit } = await auspacken(c); frage(d, zeit); } catch (e) { m.textContent = e.message; } };
    const wahl = el('input', '', { type: 'file', accept: '.txt,text/plain', hidden: true, onchange: async () => { if (wahl.files[0]) pruefe(await wahl.files[0].slice(0, 2e6).text()); wahl.value = ''; } });
    zeige('Laden', el('p', 'Füge deinen Code ein oder öffne deine Datei.'), t, wahl, reihe(knopf('Code laden', () => pruefe(t.value), true), knopf('Datei öffnen', () => wahl.click())), m, reihe(knopf('Zurück', start)));
  }
  function frage(d, zeit) {
    zeige('Diesen Spielstand laden?', el('p', [kurz(d), zeit && `gesichert am ${datum(zeit)}`].filter(Boolean).join(', ')),
      lohnt(jetzt()) && el('p', `Dein jetziges Spiel${kurz(jetzt()) ? ` (${kurz(jetzt())})` : ''} wird aufgehoben. Du kannst es unter Spielstand zurückholen.`),
      reihe(knopf('Laden', () => einsetzen(d), true), knopf('Abbrechen', start)));
  }
  const schliessen = () => feld.close();
  function bauen() {
    const F = { flaeche: '#fff', text: '#222', knopf: '#eee', haupt: '#2a5db0', hauptText: '#fff', rand: '#999', schrift: 'sans-serif', ...(typeof O.farben === 'function' ? O.farben() : O.farben) };
    if (!feld) {
      document.head.append(el('style', `
.spielstand{box-sizing:border-box;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:18px 22px;border:3px solid var(--rand);border-radius:16px;background:var(--flaeche);color:var(--text);font:500 18px/1.4 var(--schrift);overscroll-behavior:contain;touch-action:pan-y;user-select:text;-webkit-user-select:text}
.spielstand::backdrop{background:rgba(0,0,0,.5)}
.spielstand h2{margin:0 0 8px;font-size:26px;line-height:1.2}.spielstand p{margin:0 0 12px;overflow-wrap:anywhere}
.spielstand .reihe{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 10px}
.spielstand button{flex:1 1 180px;min-height:52px;padding:8px 14px;border:2px solid var(--rand);border-radius:12px;background:var(--knopf);color:inherit;font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation}
.spielstand button.haupt{background:var(--haupt);border-color:var(--haupt);color:var(--hauptText)}
.spielstand button:focus-visible,.spielstand textarea:focus-visible{outline:3px solid var(--haupt);outline-offset:2px}
.spielstand textarea{box-sizing:border-box;width:100%;margin:0 0 12px;padding:10px;border:2px solid var(--rand);border-radius:10px;background:#fff;color:#222;font:16px/1.3 monospace;resize:none;word-break:break-all}
.spielstand .meldung{min-height:1.4em;font-weight:700}`));
      feld = el('dialog', '', { className: 'spielstand' }); (O.wohin ?? document.body).append(feld);
      for (const e of ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'touchstart', 'touchmove']) feld.addEventListener(e, x => x.stopPropagation());   // das Spiel darunter hört nicht mit
      feld.addEventListener('close', () => O.nachher?.());
    }
    for (const [k, w] of Object.entries(F)) feld.style.setProperty('--' + k, w);
  }
  return {
    einrichten(o) {
      O = o;
      // Bitte an den Browser, die Daten nicht aufzuräumen. Firefox würde dafür nachfragen, deshalb dort nicht.
      if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});
    },
    oeffnen() { bauen(); start(); if (!feld.open) feld.showModal(); },
    aufheben,          // vor „Neues Spiel“ rufen: hebt das alte Spiel zum Zurückholen auf
    get offen() { return !!feld?.open; }
  };
})();
