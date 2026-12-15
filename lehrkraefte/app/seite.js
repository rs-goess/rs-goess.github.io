/* KI im Kollegium – Ablauf der Lehrkräfte-Seite.
   Start und erste Schritte stehen in index.html, Pinnwand und Themenseiten entstehen aus daten.js. */
import { GRUPPEN, THEMEN, ERSTE_PROMPTS, NACHHAKEN, BEISPIELE } from './daten.js';
import { Papier, rgb } from './papier.js';
import { Objekte, icon } from './figuren.js';
import { Schrift } from './schrift.js';

const { gsap } = window; gsap.ticker.lagSmoothing(0);
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (t) => t.replace(/[&<>"]/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]));
const bild = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const reihe = (l, w) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(', ')} ${w} ${l[l.length - 1]}`);
const punkt = (e, el) => { if (e && e.clientX) return [e.clientX, e.clientY]; const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const themaVon = (id) => THEMEN.find((t) => t.id === id);

/* Farben je Ansicht: Grund, dunkler Ton und Papierbahnen. Themenseiten nehmen die Farben ihrer Gruppe. */
const TON = {
  start: { grund: '#DFE8E5', tief: '#17211E', papier: '#76D5A5' },
  neuling: { grund: '#FFCB45', tief: '#9A3D00', papier: '#FFB01F' },
  kollegium: { grund: '#DFE8E5', tief: '#17211E', papier: '#C9D6D2' },
};
const tonVon = (weg, t) => (t ? { ...GRUPPEN[t.gruppe], papier: GRUPPEN[t.gruppe].farbe } : TON[weg]);
/* Lage der vier Papierkanten als Anteil der Breite */
const LAGE = innerWidth < 900
  ? { start: { a: .62, b: .77, c: .91, d: 1.15 }, kollegium: { a: .6, b: .84, c: 1.08, d: 1.3 }, sonst: { a: .7, b: .86, c: 1.06, d: 1.3 } }
  : { start: { a: .47, b: .57, c: .68, d: .93 }, neuling: { a: .56, b: .72, c: .95, d: 1.2 }, kollegium: { a: .34, b: .62, c: .96, d: 1.2 }, sonst: { a: .5, b: .68, c: .9, d: 1.16 } };

/* ---------- Kopieren ---------- */
async function kopiere(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (f) { /* kein Zugriff */ } t.remove(); return ok;
  }
}
const sage = (t) => { const m = $('#meldung'); m.textContent = ''; setTimeout(() => { m.textContent = t; }, 30); };
const KOPIE = (n) => `<span class="marke-kopie"><span class="bereit">${bild('kopieren')}${n}</span><span class="fertig" aria-hidden="true">${bild('haken')}Kopiert</span></span>`;
const ANSEHEN = (p, id) => `<button class="ansehen" type="button" aria-expanded="false" aria-controls="${id}">Prompt ansehen${bild('auf')}</button>
    <div class="falte falte-text" id="${id}"><div><div class="prompt-text" tabindex="0" role="region" aria-label="Prompt ${esc(p.titel)}">${esc(p.text)}</div></div></div>`;
function taste(p, i, praefix) {
  const id = `${praefix}-${i}`;
  return `<div class="taste">
    <button class="taste-druck" type="button"><b>${esc(p.titel)}</b><span class="fragt">Fragt dich nach: ${esc(reihe(p.fragt, 'und'))}</span>${KOPIE('Kopieren')}</button>
    ${ANSEHEN(p, id)}
  </div>`;
}
/* Erste Schritte: nur der Titel, der Rest klappt beim Antippen auf */
const vorschlag = (p, i) => `<li class="vorschlag" data-motiv="${p.motiv}"><button class="vorschlag-kopf" type="button" aria-expanded="false" aria-controls="vorschlag-${i}">${esc(p.titel)}${bild('auf')}</button>
  <div class="falte" id="vorschlag-${i}"><div><div class="vorschlag-in"><p>${esc(p.sub)}. Füg den Prompt in die KI ein und beantworte ihre Fragen. Statt echter Namen nimmst du Platzhalter.</p>
    <div class="kopierer"><button class="taste-druck" type="button">${KOPIE('Prompt kopieren')}</button>${ANSEHEN(p, `erste-${i}`)}</div></div></div></div></li>`;
const saetze = () => NACHHAKEN.map((s) => `<li><button type="button" data-satz="${esc(s)}">${bild('kopieren')}${esc(s)}</button></li>`).join('');

/* ---------- Pinnwand ---------- */
/* Papierkanten, je Gruppe eine andere ruhige Welle */
const KANTEN = ['M0 70V34C240 2 470 2 760 26s470 34 680 6V70Z', 'M0 70V18c210 34 430 42 700 22S1190 0 1440 30V70Z', 'M0 70V40C260 60 450 26 720 14s520 6 720 34V70Z', 'M0 70V22C200 2 480 14 740 36s480 22 700-12V70Z', 'M0 70V30C180 54 420 46 690 24S1230 6 1440 38V70Z'];
const KOPF = { unterricht: 'uhr', pruefen: 'test', interaktiv: 'pad', organisieren: 'kalender', effektiv: 'blitz' };
const trenne = (s) => s.replace(/(Unterrichts|Leistungs)(?=[a-z])/, '$1­'); /* Trennstelle für schmale Spalten */
const zeile = (t) => `<li><a class="zeile" data-weg="${t.id}" href="#${t.id}"><strong>${esc(trenne(t.name))}</strong><span class="zeile-mehr"><span><small>${esc(t.kurz)}</small>${t.wer ? `<em>Fragen an ${reihe(t.wer, 'und')}</em>` : ''}</span></span></a></li>`;
const schichten = () => Object.entries(GRUPPEN).map(([g, x], i) => `<section class="schicht" data-gruppe="${g}" style="--hell:${x.grund};--tief:${x.tief}">
  <svg class="kante" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path d="${KANTEN[i]}"/></svg>
  <div class="schicht-in"><span class="feld-objekt" aria-hidden="true"></span><h2>${x.name}</h2><ul>${THEMEN.filter((t) => t.gruppe === g).map(zeile).join('')}</ul></div></section>`).join('');

/* ---------- Themenseite ---------- */
const EIN = 'Nur beim ersten Mal: Schalte in Claude unter <b>Einstellungen, Funktionen</b> den Punkt „Dateien erstellen und bearbeiten“ ein.';
const HOCH = 'Öffne in Claude links <b>Plugins</b>, wähle <b>Hinzufügen</b> und <b>Plugin hochladen</b> und zieh die ZIP-Datei ins Feld.';
const AUCH_PLUGIN = '<p class="begriff">Gut zu wissen: Claude nennt Skills inzwischen auch <b>Plugins</b>.</p>';
const liste = (l) => `<ol class="liste-nr">${l.map((x) => `<li>${x}</li>`).join('')}</ol>`;
const PROMPT_WEG = liste(['Kopier den Prompt.', 'Füg ihn in Claude, ChatGPT oder Gemini ein und schick ihn ab.', 'Beantworte die Rückfragen in Stichpunkten.']);
const notiz = (o) => (o.hinweis ? `<div class="notiz"><h3>${esc(o.hinweisTitel)}</h3><p>${esc(o.hinweis)}</p></div>` : '');
const verweis = (id) => `<a class="knopf" href="#${id}" data-weg="${id}">${esc(themaVon(id).name)}</a>`;

/* Bildanleitung zum Aufklappen. Den Schritt „Im Chat einrichten“ gibt es nur bei Skills mit Einrichtungs-Prompt. */
function bildanleitung(mitPrompt) {
  const v = $('#vorlage-hochladen').content.cloneNode(true); if (!mitPrompt) $$('[data-nur="prompt"]', v).forEach((x) => x.remove());
  $$('figure img', v).forEach((b) => { const a = document.createElement('a'); a.href = b.getAttribute('src'); a.target = '_blank'; a.rel = 'noopener'; b.replaceWith(a); a.append(b); });
  return v.firstElementChild.outerHTML;
}
function skillSchritte(s) {
  const laden = `<a class="knopf voll" href="dateien/skills/${s.zip}" download>${bild('laden')}Skill herunterladen</a>`;
  return liste(s.prompt ? [EIN, `Lade die Skill-Datei herunter und lass sie als ZIP, also nicht entpacken.<br>${laden}`, `Öffne einen neuen Chat auf claude.ai und zieh die ZIP-Datei hinein. ${s.zusatz || ''}`,
    `Füg den Einrichtungs-Prompt dazu ein und schick beides ab.<br><button class="knopf voll" type="button" data-prompt-datei="${s.prompt}">${bild('kopieren')}<span>Einrichtungs-Prompt kopieren</span></button>`,
    `Claude fragt nach: ${esc(s.fragt)}.${s.dauer ? ` Plane ${s.dauer} ein.` : ''}`, `Am Ende bekommst du deinen eigenen Skill als ZIP-Datei. ${HOCH}`]
    : [EIN, `Lade die Skill-Datei herunter und lass sie als ZIP, also nicht entpacken.<br>${laden}`, HOCH, 'Öffne einen neuen Chat und schreib, was du brauchst. Claude fragt kurz nach und baut dann los.'])
    + `<p class="danach-satz">Danach reicht in jedem neuen Chat ein Satz: <b>„${esc(s.danach)}“</b></p>${bildanleitung(!!s.prompt)}`;
}

/* Kurzer Satz, dann die Wahl zwischen zwei Wegen. Alles Weitere klappt erst auf. */
function themenseite(t) {
  const prompts = t.prompts || [], wege = [];
  const tasten = prompts.length ? `<div class="tasten">${prompts.map((p, i) => taste(p, i, t.id)).join('')}</div>` : '';
  const haupt = (t.links || []).filter((l) => l[2] === 'haupt'), neben = (t.links || []).filter((l) => l[2] !== 'haupt');
  const link = ([n, u, art]) => `<a class="knopf${art === 'haupt' ? ' voll' : ''}" href="${u}" ${art === 'datei' ? 'download' : 'target="_blank" rel="noopener"'}>${esc(n)}${bild(art === 'datei' ? 'laden' : 'extern')}</a>`;
  if (prompts.length && (t.skill || t.hochladen)) { const w = t.promptWahl; wege.push(['prompt', w ? w.name : 'Mit Prompt', w ? w.sub : 'Sofort ausprobieren, ohne etwas einzurichten', (w ? liste(w.schritte) : PROMPT_WEG) + tasten]); }
  if (t.skill) wege.push(['skill', 'Mit Skill', 'Einmal einrichten, danach reicht ein Satz', AUCH_PLUGIN + skillSchritte(t.skill)]);
  if (t.hochladen) wege.push(['skill', 'Fertigen Skill hochladen', 'Wenn du die ZIP-Datei schon hast', AUCH_PLUGIN + liste([EIN, 'Speichere die ZIP-Datei und entpacke sie nicht.', HOCH, 'Öffne einen neuen Chat und nenne die Aufgabe. Claude nutzt den Skill von selbst.']) + bildanleitung(false)]);
  if (t.werkzeug) {
    const w = t.werkzeug, k = t.promptWeg;
    wege.push(['prompt', w.name, w.sub, `${liste(w.schritte)}<div class="links haupt-links">${haupt.map(link).join('')}</div>${notiz(w)}`], ['skill', k.name, k.sub, liste(k.schritte) + tasten + notiz(k)]);
  }
  if (t.vorlage) { /* jede Überschrift der Vorlage ist ein Weg */
    const teile = []; for (const k of $(`#${t.vorlage}`).content.children) if (k.tagName === 'H2') teile.push([k.textContent, k.dataset.sub, '']); else teile[teile.length - 1][2] += k.outerHTML;
    teile.forEach(([n, sub, inhalt], i) => wege.push([i ? 'skill' : 'prompt', n, sub, inhalt]));
  }
  const wahl = wege.length ? `<div class="wege${wege.length < 2 ? ' einer' : ''}">${wege.map(([art, n, u, inhalt], i) => `<div class="weg weg-${art}"><button class="weg-kopf" type="button" aria-expanded="false" aria-controls="weg-${t.id}-${i}"><strong>${n}</strong><span>${u}</span>${bild('auf')}</button><div class="falte weg-falte" id="weg-${t.id}-${i}"><div><div class="weg-in">${inhalt}</div></div></div></div>`).join('')}</div>` : '';
  const direkt = prompts.length && !wahl ? `<div class="direkt">${tasten}<p class="so">Kopieren, in die KI einfügen und ihre Rückfragen beantworten.</p></div>` : '';
  const mehr = t.punkte || t.bild || neben.length ? `<details class="klappe mehr"><summary>Mehr dazu${bild('auf')}</summary><div class="klappe-in"><p>${esc(t.text)}</p>
    ${t.punkte ? `<ul class="punkte">${t.punkte.map((p) => `<li>${bild('haken')}<span>${esc(p)}</span></li>`).join('')}</ul>` : ''}
    ${neben.length ? `<div class="links">${neben.map(link).join('')}</div>` : ''}
    ${t.bild ? `<figure><img src="bilder/${t.bild[0]}" alt="${esc(t.bild[1])}" loading="lazy"><figcaption>${esc(t.bild[1])}</figcaption></figure>` : ''}</div></details>` : '';
  return `<a class="zurueck" href="#kollegium" data-weg="kollegium">${bild('zurueck')}Pinnwand</a>
    <span class="platz-motiv" aria-hidden="true"></span><h1 tabindex="-1">${esc(t.name)}</h1><p class="vor">${esc(t.satz)}</p>
    ${t.wer ? `<p class="wer"><span>Fragen dazu? <b>${reihe(t.wer, 'oder')}</b> hilft dir weiter.</span></p>` : ''}
    ${wahl}${direkt}${notiz(t)}${mehr}
    ${prompts.length ? `<div class="hilfe"><div><h2>Noch nicht zufrieden?</h2><p>Schreib einfach weiter, zum Beispiel:</p><ul class="saetze">${saetze()}</ul></div><div class="notiz"><h3>Ohne echte Namen</h3><p>Schreib keine Schülernamen in den Chat, erst recht nicht zusammen mit Noten. Nimm Platzhalter und setz die echten Angaben am Ende selbst ein.</p></div></div>` : ''}
    <div class="passt"><h2>${t.fertige ? 'Fertige Skills zum Übernehmen' : 'Passt dazu'}</h2><div class="links">${(t.fertige || t.weiter).map(verweis).join('')}</div></div>`;
}

/* ---------- Aufbau ---------- */
const ansichten = { start: $('.start'), neuling: $('.neuling'), kollegium: $('.kollegium') }, detail = $('.detail'), brett = ansichten.kollegium;
$('#erste-prompts').innerHTML = ERSTE_PROMPTS.map(vorschlag).join('');
$('#nachhaken').innerHTML = saetze(); $('.schichten', brett).innerHTML = schichten();

let papier = null, objekte = null;
try { papier = new Papier($('#wand'), { ruhig }); } catch (e) { document.documentElement.classList.add('ohne-3d'); }
try { objekte = new Objekte({ ruhig }); } catch (e) { /* ohne WebGL zeichnet figur() flache Bilder */ }
/* 3D-Überschrift der Pinnwand, entsteht erst beim ersten Öffnen */
let schrift = null, schriftVersucht = false;
function ueberschrift() {
  if (schriftVersucht || matchMedia('(forced-colors: active)').matches) return schrift; schriftVersucht = true;
  const h = $('h1', brett), text = h.textContent;
  try { schrift = new Schrift(h, { farben: Object.values(GRUPPEN).map((g) => g.grund), ruhig }); } catch (e) { h.textContent = text; }
  return schrift;
}
const wecke = () => { papier?.wecke(); objekte?.wecke(); };
const bewege = (ziel, werte) => gsap.to(ziel, { duration: ruhig ? 0 : .3, ease: 'power2.out', overwrite: 'auto', onUpdate: wecke, ...werte });

/* Weiße Figuren, abgesetzt im dunklen Ton ihrer Gruppe */
const figur = (el, motiv, gruppe, haupt = '#ffffff', zweit = GRUPPEN[gruppe].tief) => ({ el, motiv, haupt, zweit });
const flach = (f) => { f.el.innerHTML = icon(f.motiv); f.el.style.setProperty('--farbe', f.haupt); f.el.style.setProperty('--zart', f.zweit); };
function zeigeFiguren(ziel, figuren) {
  if (!objekte) { figuren.forEach(flach); return; }
  ziel.dataset.hoch = ziel === ansichten.start ? Math.max(innerHeight, $('.buehne').offsetHeight) : '';
  objekte.zeige(figuren.length ? ziel : null, figuren);
}
const wechsleFigur = (el, motiv, gruppe) => { const f = figur(el, motiv, gruppe); if (objekte) objekte.wechsle(el, motiv, f.haupt, f.zweit); else flach(f); };

/* ---------- Pinnwand: Titel aufklappen, die Figur der Gruppe zeigt das Thema ---------- */
let warteFigur = 0;
function klappe(el, an) {
  if (an) $$('.zeile.offen', brett).forEach((x) => x !== el && x.classList.remove('offen')); el.classList.toggle('offen', an);
  const t = themaVon(el.dataset.weg), o = $('.feld-objekt', el.closest('.schicht')); clearTimeout(warteFigur);
  if (!an) { objekte?.hebe(o, false); return; }
  warteFigur = setTimeout(() => { wechsleFigur(o, t.motiv, t.gruppe); objekte?.hebe(o, true); }, 110);
}
$$('.zeile', brett).forEach((a) => {
  a.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && klappe(a, true)); a.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && klappe(a, false));
  a.addEventListener('focus', () => a.matches(':focus-visible') && klappe(a, true)); a.addEventListener('blur', () => klappe(a, false));
});

/* ---------- Erste Schritte: immer nur ein Schritt offen ---------- */
const neu = ansichten.neuling, zeigeMotiv = (motiv) => { const el = $('.platz-motiv', neu); if (objekte) objekte.wechsle(el, motiv, '#17211E', '#FFCB45'); else flach({ el, motiv, haupt: '#17211E', zweit: '#FFCB45' }); };
const inSicht = (el) => setTimeout(() => { const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 90) el.scrollIntoView({ block: r.height > innerHeight - 170 || r.top < 70 ? 'start' : 'nearest', behavior: ruhig ? 'auto' : 'smooth' }); }, ruhig ? 0 : 340);
const schalte = (kopf, an) => { kopf.setAttribute('aria-expanded', an); $(`#${kopf.getAttribute('aria-controls')}`).classList.toggle('auf', an); };
let weitester = 1;
function oeffneSchritt(n) {
  weitester = Math.max(weitester, n);
  $$('.schritt', neu).forEach((s) => { const i = +s.dataset.schritt, an = i === n; s.classList.toggle('offen', an); s.classList.toggle('fertig', !an && i < weitester); schalte($('.schritt-kopf', s), an); if (an) { zeigeMotiv(s.dataset.motiv); inSicht(s); } });
  if (n === 3) $('.hinweise', neu).hidden = false;
}
function waehleVorschlag(kopf) {
  const an = kopf.getAttribute('aria-expanded') !== 'true'; $$('.vorschlag-kopf', neu).forEach((k) => { schalte(k, an && k === kopf); k.parentElement.classList.toggle('offen', an && k === kopf); });
  zeigeMotiv(an ? kopf.parentElement.dataset.motiv : 'haken'); if (an) inSicht(kopf.parentElement);
}

/* ---------- Klicks ---------- */
let finger = false; addEventListener('pointerdown', (e) => { finger = e.pointerType === 'touch'; }, { capture: true, passive: true });
const alleP = new Map([...ERSTE_PROMPTS.map((x, i) => [`erste-${i}`, x]), ...THEMEN.flatMap((t) => (t.prompts || []).map((x, i) => [`${t.id}-${i}`, x]))]), dateien = new Map();
const laden = (d) => { if (!dateien.has(d)) dateien.set(d, fetch(`dateien/prompts/${d}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((t) => t.slice(t.indexOf('\n---\n') + 5).trim())); return dateien.get(d); };
const stoss = (e, el, k = 1) => papier?.welle(...punkt(e, el), k);
const alsKopiert = (el, ms, danach) => { el.classList.add('kopiert'); clearTimeout(el.uhr); el.uhr = setTimeout(() => { el.classList.remove('kopiert'); danach?.(); }, ms); };
const zeichen = (el, n) => $('use', el).setAttribute('href', `#i-${n}`);

document.addEventListener('click', async (e) => {
  const z = (s) => e.target.closest(s); let el;
  if ((el = z('.taste-druck'))) {
    const t = el.parentElement, f = $('.falte-text', t), p = alleP.get(f.id);
    if (await kopiere(p.text)) { alsKopiert(t, 2400); sage(`Prompt ${p.titel} kopiert`); stoss(e, el); } else { f.classList.add('auf'); $('.ansehen', t).setAttribute('aria-expanded', 'true'); sage('Kopieren hat nicht geklappt. Markiere den Text und kopiere ihn von Hand.'); }
  } else if ((el = z('.schritt-kopf, [data-weiter]'))) {
    const n = +(el.dataset.weiter || el.closest('.schritt').dataset.schritt); oeffneSchritt(n); stoss(e, el, .7); if (el.dataset.weiter) $(`[data-schritt="${n}"] .schritt-kopf`, neu).focus({ preventScroll: true });
  } else if ((el = z('.vorschlag-kopf'))) { waehleVorschlag(el); stoss(e, el, .5);
  } else if (z('.kis a')) { setTimeout(() => oeffneSchritt(3), 500); /* die KI öffnet sich im neuen Tab, hier geht es mit dem Prompt weiter */
  } else if ((el = z('.ansehen'))) { el.setAttribute('aria-expanded', el.nextElementSibling.classList.toggle('auf'));
  } else if ((el = z('[data-satz]'))) { if (await kopiere(el.dataset.satz)) { zeichen(el, 'haken'); alsKopiert(el, 1600, () => zeichen(el, 'kopieren')); sage('Satz kopiert'); stoss(e, el, .6); }
  } else if ((el = z('[data-prompt-datei]'))) {
    const text = await laden(el.dataset.promptDatei).catch(() => null), s = $('span', el);
    if (!text || !await kopiere(text)) { open(`dateien/prompts/${el.dataset.promptDatei}`, '_blank', 'noopener'); return; }
    s.textContent = 'Kopiert, jetzt im Chat einfügen'; zeichen(el, 'haken'); sage('Einrichtungs-Prompt kopiert'); stoss(e, el); alsKopiert(el, 2600, () => { s.textContent = 'Einrichtungs-Prompt kopieren'; zeichen(el, 'kopieren'); });
  } else if ((el = z('.weg-kopf'))) {
    const an = el.getAttribute('aria-expanded') !== 'true';
    $$('.weg', detail).forEach((w) => { const k = $('.weg-kopf', w), o = an && k === el; k.setAttribute('aria-expanded', o); w.classList.toggle('offen', o); $('.weg-falte', w).classList.toggle('auf', o); });
    $('.wege', detail).classList.toggle('gewaehlt', an); stoss(e, el, .7);
  } else if ((el = z('a[data-weg]'))) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
    /* Mit dem Finger: erst aufklappen, beim zweiten Tipp öffnen */
    if (finger && el.classList.contains('zeile') && !el.classList.contains('offen')) { klappe(el, true); stoss(e, el, .5); return; }
    const w = el.dataset.weg; if (w !== jetzt) { merke.set(jetzt, scrollY); history.pushState({}, '', w === 'start' ? location.pathname + location.search : `#${w}`); }
    geheZu(w, { von: punkt(e, el), scroll: el.classList.contains('zurueck') ? merke.get(w) || 0 : 0 });
  }
});

/* ---------- Startbild: ein Durchgang durch die Beispiele, danach per Klick ---------- */
const knopf = $('.relief-start'), satz = $('.satz'); let nr = 0, uhr = null;
const beispiel = (i) => {
  nr = (i + BEISPIELE.length) % BEISPIELE.length; const [motiv, gruppe, text] = BEISPIELE[nr]; wechsleFigur(knopf, motiv, gruppe); papier?.farben(rgb(TON.start.tief), rgb(GRUPPEN[gruppe].grund));
  satz.classList.add('wechsel'); setTimeout(() => { $('span', satz).textContent = text; satz.classList.remove('wechsel'); }, ruhig ? 0 : 170);
};
const halt = () => { uhr?.kill(); uhr = null; };
const reigen = () => { halt(); if (ruhig) return; let n = 0; const w = () => { if (++n > BEISPIELE.length) return; if (scrollY < innerHeight * .6) beispiel(nr + 1); uhr = gsap.delayedCall(2.9, w); }; uhr = gsap.delayedCall(3.4, w); };
knopf.addEventListener('click', (e) => { halt(); stoss(e, knopf, 1.1); objekte?.stups(knopf); beispiel(nr + 1); });
$$('.tuer').forEach((t) => t.addEventListener('pointerenter', halt));

/* Vordergrund und Hintergrund bewegen sich beim Scrollen verschieden schnell */
const buehnenbild = $('.buehne-bild');
const rolle = () => { buehnenbild.style.transform = !ruhig && innerWidth > 900 ? `translateY(${scrollY * .16}px)` : ''; if (objekte?.wirt) objekte.wecke(); };
addEventListener('scroll', () => { merke.set(jetzt, scrollY); rolle(); }, { passive: true });

/* ---------- Ansichten ---------- */
let jetzt = null, lauf = 0; const merke = new Map(); history.scrollRestoration = 'manual';
const wegAus = (h) => { const w = decodeURIComponent(h.replace('#', '')).replace(/^p-/, ''); return ansichten[w] || themaVon(w) ? w : 'start'; };
const leiste = $('.leiste'), hell = $('ul', leiste).cloneNode(true); hell.className = 'hell'; hell.setAttribute('aria-hidden', 'true'); $$('a', hell).forEach((a) => { a.tabIndex = -1; a.removeAttribute('data-weg'); }); leiste.append(hell);
const stelle = () => {
  const ziel = jetzt === 'start' || jetzt === 'neuling' ? jetzt : 'kollegium', ul = $('ul', leiste);
  for (const a of $$('a', ul)) if (a.dataset.weg === ziel) { a.setAttribute('aria-current', 'page'); const l = a.offsetLeft; hell.style.clipPath = `inset(0 ${ul.offsetWidth - l - a.offsetWidth}px 0 ${l}px round 13px)`; } else a.removeAttribute('aria-current');
};
const figurenVon = (weg, t, ziel) => (t ? [figur($('.platz-motiv', ziel), t.motiv, t.gruppe)]
  : weg === 'start' ? [figur(knopf, BEISPIELE[0][0], BEISPIELE[0][1])]
    : weg === 'neuling' ? [figur($('.platz-motiv', ziel), $('.schritt.offen', ziel).dataset.motiv, 'unterricht', '#17211E', '#FFCB45')]
      : $$('.schicht', ziel).map((s) => figur($('.feld-objekt', s), KOPF[s.dataset.gruppe], s.dataset.gruppe)));

function auftritt(weg, ziel, erster) {
  const t = $('h1', ziel), d = erster ? .1 : 0, film = gsap.timeline({ defaults: { ease: 'power4.out', clearProps: 'transform,opacity' }, onUpdate: wecke });
  if (weg !== 'kollegium' || !schrift) film.from(t, { y: 26, opacity: 0, duration: erster ? .8 : .5 }, d);
  /* Die Bögen schieben sich übereinander, der unterste hat den weitesten Weg */
  if (weg === 'kollegium') { film.from($$('.schicht', ziel), { y: (i) => 50 + i * 34, duration: .75, stagger: .045 }, d); return; }
  const rest = $$(weg === 'start' ? '.buehne .vor, .tueren' : '.vor, .schritt, .fragen, .wer, .wege, .direkt', ziel).filter((x) => x.getBoundingClientRect().top < innerHeight);
  if (rest.length) film.from(rest, { y: 14, opacity: 0, duration: .45, stagger: { amount: .22, ease: 'power1.in' } }, d + .08);
}

function geheZu(weg, { von = [innerWidth / 2, innerHeight / 2], scroll = 0, erster = false } = {}) {
  if (weg === jetzt) { scrollTo({ top: 0, behavior: ruhig ? 'auto' : 'smooth' }); return; }
  const n = ++lauf, t = themaVon(weg), ton = tonVon(weg, t), alt = $('.ansicht:not([hidden])'), ziel = t ? detail : ansichten[weg], wurzel = document.documentElement;
  jetzt = weg; halt(); wurzel.style.setProperty('--grund', ton.grund); wurzel.style.setProperty('--tief', ton.tief); $('meta[name=theme-color]').content = ton.grund;
  document.title = weg === 'start' ? 'KI im Kollegium' : `${t ? t.name : weg === 'neuling' ? 'Erste Schritte' : 'Pinnwand'} | KI im Kollegium`; stelle();
  if (papier) { if (erster) { papier.grundZiel = rgb(ton.grund); papier.groesse(); } else { papier.flut(rgb(ton.grund), ...von); papier.welle(...von, 1.2); } }
  const tausche = () => {
    if (n !== lauf) return; $$('.ansicht').forEach((s) => { s.hidden = true; gsap.set(s, { clearProps: 'opacity' }); }); $$('.zeile.offen').forEach((x) => x.classList.remove('offen')); wurzel.classList.remove('direktlink');
    if (t) detail.innerHTML = themenseite(t);
    ziel.hidden = false; scrollTo({ top: scroll, behavior: 'instant' });
    if (weg === 'kollegium' && ueberschrift()) { schrift.messe(); if (scroll) schrift.wecke(); else schrift.auftritt(); }
    if (weg === 'start') { nr = 0; $('span', satz).textContent = BEISPIELE[0][2]; reigen(); }
    zeigeFiguren(ziel, figurenVon(weg, t, ziel)); rolle();
    if (papier) { papier.farben(rgb(ton.tief), rgb(ton.papier)); bewege(papier.lage, { ...(LAGE[weg] || LAGE.sonst), duration: ruhig || erster ? 0 : 1.1, ease: 'power3.inOut' }); }
    if (!ruhig && !scroll && !(erster && weg === 'start')) auftritt(weg, ziel, erster); /* die Startseite steht beim Laden schon da */
    if (!erster) $('h1', ziel).focus({ preventScroll: true });
  };
  if (erster || ruhig || !alt) tausche(); else gsap.to(alt, { opacity: 0, duration: .14, ease: 'power1.out', overwrite: true, onComplete: tausche });
}
const folge = () => { const w = wegAus(location.hash); if (w !== jetzt) geheZu(w, { scroll: merke.get(w) || 0 }); };
addEventListener('popstate', folge); addEventListener('resize', stelle); document.fonts.ready.then(() => { stelle(); wecke(); });
geheZu(wegAus(location.hash), { erster: true });
