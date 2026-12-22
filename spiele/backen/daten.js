// Backen!: Inhalte, Preise und Spielstand. Hier drehen, wenn etwas zu teuer, zu schnell oder zu langsam ist.
const STIL = {
  schrift: 'Grandstander, sans-serif', dunkel: '#7A1440', blau: '#3B47A6', weiss: '#FFF7FA', rotT: '#D7263D',
  grund: 0xfce4ec, guss: 0xf9cfdd, pink: 0xe8437f, keks: 0xb9763b, rot: 0xd7263d, blauZ: 0x3b47a6, creme: 0xfff7fa, gold: 0xf2b035
};
const WERTE = {
  tempo: 240, reichweite: 66, jahreszeit: 120000,
  ruehren: 4, tasteRuehren: 1 / 14,            // Umdrehungen im Teig, Anteil je Tastendruck
  ofen: 6000, ofenSperre: 1500, gold: [.62, .78], gut: [.48, .9], stueck: [2, 3, 4],
  felder: [0, 0, 0, 10, 15, 22, 30, 40],       // Preis je Feld, die ersten drei gehören dir
  hausErnte: 3, haus: [0, 0, 30, 55, 80],      // Stufe 1 kostet Ernte, danach Taler
  trinkgeld: .5, freund: 5                     // Aufschlag bei Wunschware, Herzen bis ein Tier mitsucht
};
const JAHR = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
const HAUS = ['', 'Häuschen', 'Linker Turm', 'Rechter Turm', 'Glitzerguss'];

const FRUCHT = {
  erdbeere: { name: 'Erdbeere', viele: 'Erdbeeren', zeit: 15000 },
  kuerbis: { name: 'Kürbis', viele: 'Kürbisse', zeit: 18000 },
  himbeere: { name: 'Himbeere', viele: 'Himbeeren', zeit: 18000 },
  zitrone: { name: 'Zitrone', viele: 'Zitronen', zeit: 22000 },
  heidelbeere: { name: 'Heidelbeere', viele: 'Heidelbeeren', zeit: 22000 },
  kirsche: { name: 'Kirsche', viele: 'Kirschen', zeit: 26000 },
  kakao: { name: 'Kakao', viele: 'Kakao', zeit: 26000 },
  nuss: { name: 'Haselnuss', viele: 'Haselnüsse' },
  kristall: { name: 'Zuckerkristall', viele: 'Zuckerkristalle' },
  vanille: { name: 'Vanilleschote', viele: 'Vanilleschoten' }
};
// Ein Rezept je Samen, so steht es auf dem Bogen.
const REZEPT = {
  erdbeere: { name: 'Erdbeerkuchen', braucht: { erdbeere: 3 }, preis: 5, form: 'torte' },
  kuerbis: { name: 'Kürbismuffins', braucht: { kuerbis: 2 }, preis: 6, form: 'muffin' },
  himbeere: { name: 'Himbeertorte', braucht: { himbeere: 3, nuss: 1 }, preis: 8, form: 'torte' },
  zitrone: { name: 'Zitronenkekse', braucht: { zitrone: 2, kristall: 2 }, preis: 9, form: 'keks' },
  heidelbeere: { name: 'Heidelbeertarte', braucht: { heidelbeere: 3, kristall: 1 }, preis: 10, form: 'torte' },
  kirsche: { name: 'Kirschtorte', braucht: { kirsche: 3, vanille: 1 }, preis: 12, form: 'torte' },
  kakao: { name: 'Schokobrownies', braucht: { kakao: 3, nuss: 1, vanille: 1 }, preis: 14, form: 'keks' }
};
const ORT = {
  wald: { name: 'Puderzuckerwald', samen: ['kuerbis', 'himbeere'], sammeln: 'nuss', versteck: 'busch', leer: 'Nur Puderzucker' },
  berge: { name: 'Sahneberge', samen: ['zitrone', 'heidelbeere'], sammeln: 'kristall', versteck: 'sahne', leer: 'Nur Sahne', noetig: 'stiefel' },
  see: { name: 'Schokosee', samen: ['kirsche', 'kakao'], sammeln: 'vanille', versteck: 'schilf', leer: 'Nur Schokolade', noetig: 'boot' }
};
const WARE = {
  katze: { name: 'Katze', preis: 25, art: 'tier' }, hase: { name: 'Hase', preis: 35, art: 'tier' }, hund: { name: 'Hund', preis: 45, art: 'tier' },
  wolle: { name: 'Wollknäuel', preis: 6, art: 'spielzeug' }, ente: { name: 'Quietscheente', preis: 9, art: 'spielzeug' }, ball: { name: 'Glitzerball', preis: 14, art: 'spielzeug' },
  buerste: { name: 'Bürste', preis: 6, art: 'pflege' }, schaum: { name: 'Schaumbad', preis: 10, art: 'pflege' }, schleife: { name: 'Schleife', preis: 14, art: 'pflege' },
  stiefel: { name: 'Wanderstiefel', preis: 25, art: 'reise', text: 'für die Sahneberge' }, boot: { name: 'Boot', preis: 50, art: 'reise', text: 'für den Schokosee' }
};
const LOOK = {
  frisur: ['Kurz', 'Zöpfe', 'Lang', 'Dutt'],
  haar: ['#6B3F22', '#E9B949', '#2E2230', '#E8437F'],
  haut: ['#FBDDC3', '#EDBE94', '#B97B4F', '#7A4A2E'],
  kleidung: ['#E8437F', '#3B47A6', '#D7263D', '#5E9468']
};

// ---------- Spielstand ----------
const LEER = () => ({
  look: { frisur: 1, haar: 0, haut: 0, kleidung: 0 }, taler: 0, hat: {}, ware: {}, samen: ['erdbeere'], saat: 'erdbeere',
  beete: Array(8).fill(null), felder: 3, haus: 0, sachen: [], herz: {}, gebacken: {}, verkauft: 0, zeit: 0, fest: false
});
let S = LEER();
const SPEICHER = 'backen-1';
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch { /* ohne Speichern weiterspielen */ } };
function geladen() {
  try {
    const neu = JSON.parse(localStorage.getItem(SPEICHER));
    if (neu) return { ...LEER(), ...neu };
    const alt = JSON.parse(localStorage.getItem('backen-prototyp'));   // Stand aus dem Prototyp übernehmen
    if (!alt) return null;
    return { ...LEER(), taler: alt.taler, hat: alt.vorrat, samen: alt.samen, haus: alt.haus, gebacken: alt.gebacken,
      sachen: [alt.katze && 'katze', alt.spielzeug && 'wolle', alt.pflege && 'buerste'].filter(Boolean) };
  } catch { return null; }
}
const habe = k => S.hat[k] || 0, ware = k => S.ware[k] || 0, besitzt = k => S.sachen.includes(k);
const plus = (k, n = 1) => { S.hat[k] = habe(k) + n; };
const reicht = a => Object.entries(REZEPT[a].braucht).every(([k, n]) => habe(k) >= n);
const waren = () => Object.keys(REZEPT).reduce((n, a) => n + ware(a), 0);
const jahreszeit = () => Math.floor(S.zeit / WERTE.jahreszeit) % 4;
const tiere = () => S.sachen.filter(k => WARE[k].art === 'tier');
const komplett = () => S.haus >= 4 && Object.keys(REZEPT).every(a => S.gebacken[a]) && tiere().length === 3;

function naechstesZiel() {
  const fehlt = (o) => ORT[o].samen.find(a => !S.samen.includes(a));
  if (S.haus === 0) return habe('erdbeere') >= WERTE.hausErnte ? 'Bring die Erdbeeren zum Bauplatz' : `Säe und ernte ${WERTE.hausErnte} Erdbeeren für dein erstes Häuschen`;
  if (!S.gebacken.erdbeere) return habe('erdbeere') >= 3 ? 'Geh ins Haus und back einen Erdbeerkuchen' : 'Ernte 3 Erdbeeren für einen Kuchen';
  if (!S.verkauft) return 'Verkauf deinen Kuchen auf dem Markt, links im Garten';
  if (fehlt('wald')) return 'Such im Puderzuckerwald nach neuen Samen, für jeden gibt es ein Rezept';
  if (S.felder < 4) return `Schalte ein neues Feld frei (${WERTE.felder[3]} Taler)`;
  if (S.haus < 2) return `Bau den linken Turm (${WERTE.haus[2]} Taler)`;
  if (!besitzt('stiefel')) return `Kauf im Laden Wanderstiefel für die Sahneberge (${WARE.stiefel.preis} Taler)`;
  if (fehlt('berge')) return 'Such in den Sahnebergen nach neuen Samen';
  if (!tiere().length) return 'Hol dir im Laden ein Haustier';
  if (!S.sachen.some(k => WARE[k].art === 'spielzeug') || !S.sachen.some(k => WARE[k].art === 'pflege')) return 'Kauf Spielzeug und etwas zur Pflege für dein Tier';
  if (S.haus < 3) return `Bau den rechten Turm (${WERTE.haus[3]} Taler)`;
  if (!besitzt('boot')) return `Kauf ein Boot für den Schokosee (${WARE.boot.preis} Taler)`;
  if (fehlt('see')) return 'Such am Schokosee nach neuen Samen';
  const r = Object.keys(REZEPT).find(a => !S.gebacken[a]);
  if (r) return `Back zum ersten Mal: ${REZEPT[r].name}`;
  if (S.haus < 4) return `Überzieh dein Haus mit Glitzerguss (${WERTE.haus[4]} Taler)`;
  if (tiere().length < 3) return 'Hol dir alle drei Haustiere';
  return 'Alles geschafft! Back, sammle und verkauf, so lange du magst';
}
