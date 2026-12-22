// Spielstand, Zubehör und Level. Bleibt nur auf diesem Gerät.
const ZUBEHOER = {
  cap: { name: 'Kappe', preis: 60, platz: 'kopf' }, helm: { name: 'Helm', preis: 120, platz: 'kopf' },
  brille: { name: 'Sonnenbrille', preis: 80, platz: 'brille' }, schal: { name: 'Schal', preis: 90, platz: 'schal' },
  fuchs: { name: 'Fuchsschwanz', preis: 150, platz: 'fuchs' },
  // Nur als Belohnung für Erfolge
  topf: { name: 'Kochtopf', platz: 'kopf' }, zwerg: { name: 'Gartenzwerg', platz: 'zwerg' }, blume: { name: 'Sonnenblume', platz: 'blume' }, gold: { name: 'Goldlack', platz: 'gold' }
};
// Belohnung beim Erreichen eines Levels
const LEVEL = {
  2: { geld: 50, text: 'Neue Strecke: Feldweg. Dazu 50 €' }, 3: { ding: 'brille', text: 'Geschenk: Sonnenbrille' },
  4: { geld: 100, text: 'Neue Strecke: Steinbruch. Dazu 100 €' }, 5: { ding: 'fuchs', text: 'Geschenk: Fuchsschwanz' }
};
const levelLohn = l => LEVEL[l] ?? { geld: 150, text: '150 € Prämie' };
const sterneBis = l => 2 + l;                             // Sterne bis zum nächsten Level
const ohneTuning = () => ({ motor: 0, reifen: 0, federung: 0 });

const Stand = {
  geld: 0, level: 1, sterne: 0, siege: { dorf: 0, feld: 0, bruch: 0 }, strecke: 'dorf', moped: 'flitzer', mopeds: { flitzer: ohneTuning() },
  figur: { ...NEUE_FIGUR }, besitz: [], an: { kopf: null, brille: false, schal: false, fuchs: false, zwerg: false, blume: false, gold: false },
  erfolge: {}, zaehler: { flaschen: 0, stuerze: 0, kontrollen: 0, abgehaengt: 0 }, tonAus: false, rennen: 0, stile: {}, stil: 'gemalt'
};
try {
  const a = JSON.parse(localStorage.getItem('simson-stand')) ?? {};
  if (typeof a.siege === 'number') { Stand.geld = a.geld | 0; Stand.siege.dorf = a.siege; Object.assign(Stand.mopeds.flitzer, a.tuning); }  // Stand aus dem Prototyp
  else for (const k in Stand) if (k in a) Stand[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? { ...Stand[k], ...a[k] } : a[k];
} catch { /* neuer Stand */ }
Klang.aus = Stand.tonAus;
ART = STILE[Stand.stil] ?? STILE.gemalt; document.documentElement.dataset.stil = stilName();
const sichern = () => { try { localStorage.setItem('simson-stand', JSON.stringify(Stand)); } catch { /* ohne Speicher weiterspielen */ } };
const tuningPreis = k => { const p = WERTE.preise[Stand.mopeds[Stand.moped][k]]; return p && Math.round(p * MOPEDS[Stand.moped].teil / 10) * 10; };
// Sterne gutschreiben, liefert die Texte erreichter Level
function sterneGeben(n) {
  const neu = []; Stand.sterne += n;
  while (Stand.sterne >= sterneBis(Stand.level)) {
    Stand.sterne -= sterneBis(Stand.level); Stand.level++;
    const l = levelLohn(Stand.level); let text = l.text;
    if (l.ding && Stand.besitz.includes(l.ding)) { Stand.geld += 100; text = '100 € Prämie'; }
    else if (l.ding) Stand.besitz.push(l.ding);
    Stand.geld += l.geld ?? 0; neu.push(`Level ${Stand.level}! ${text}`);
  }
  return neu;
}
