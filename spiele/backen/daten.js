// Backen!: Inhalte, Preise und Spielstand. Hier drehen, wenn etwas zu teuer, zu schnell oder zu langsam ist.
const STIL = {
  schrift: 'Grandstander, sans-serif', dunkel: '#7A1440', blau: '#3B47A6', weiss: '#FFF7FA', rotT: '#D7263D',
  grund: 0xfce4ec, guss: 0xf9cfdd, pink: 0xe8437f, keks: 0xb9763b, rot: 0xd7263d, blauZ: 0x3b47a6, creme: 0xfff7fa, gold: 0xf2b035
};
const WERTE = {
  tempo: 240, reichweite: 66, jahreszeit: 120000,
  ruehren: 12, tasteRuehren: 1 / 36,            // Umdrehungen im Teig, Anteil je Tastendruck
  ofen: 8000, ofenSperre: 1500, goldBreite: .08, stueck: [2, 3, 4],
  felder: [0, 0, 0, 10, 20, 40, 70, 120, 250, 500, 900, 1600],   // Preis je Feld, die ersten drei gehören dir
  hausErnte: 9, haus: [0, 0, 40, 120, 350],      // Stufe 1 kostet Ernte, danach Taler
  flink: 4000, flinkeBeete: 6,                 // ganz am Anfang wachsen die ersten sechs Beete (zwei Runden) schneller
  melken: 950, sahne: 3, milch: 30000,         // Zeit je Kanne, Kannen je Kuh, so lange braucht eine Kuh, bis sie wieder voll ist
  kuh: [0, 45, 110, 260, 600, 1400, 3200, 7000],   // Preis je Kuh, die erste bekommst du geschenkt
  pfluecken: 850, ertrag: 3,                   // Zeit je Frucht, Früchte je Feld
  sterne: [20, 80, 250, 800, 2500], proStern: .2,   // gebackene Stück bis zum nächsten Rezeptstern, Preisaufschlag je Stern
  offline: 4 * 3600e3,                         // so lange arbeiten die Helfer höchstens allein weiter
  wunsch: 1.5, geduld: 16000,                  // Aufpreis für Wunschware, so lange wartet ein Kunde am Stand
  halt: 1000,                                  // so lange hält der Ofenwächter bei Goldbraun an
  freund: 5                     // Aufschlag bei Wunschware, Herzen bis ein Tier mitsucht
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
  kokos: { name: 'Kokosnuss', viele: 'Kokosnüsse', zeit: 32000 },
  ananas: { name: 'Ananas', viele: 'Ananas', zeit: 32000 },
  traube: { name: 'Zaubertraube', viele: 'Zaubertrauben', zeit: 40000 },
  sternfrucht: { name: 'Sternfrucht', viele: 'Sternfrüchte', zeit: 40000 },
  nuss: { name: 'Haselnuss', viele: 'Haselnüsse' },
  kristall: { name: 'Zuckerkristall', viele: 'Zuckerkristalle' },
  vanille: { name: 'Vanilleschote', viele: 'Vanilleschoten' },
  muschel: { name: 'Karamellmuschel', viele: 'Karamellmuscheln' },
  watte: { name: 'Zuckerwatte', viele: 'Zuckerwatten' },
  sahne: { name: 'Sahne', viele: 'Sahne' }
};
// Ein Rezept je Samen, so steht es auf dem Bogen. gar: Mitte der Goldzone im Ofen, teig: so wird gerührt.
const REZEPT = {
  erdbeere: { name: 'Erdbeerkuchen', braucht: { erdbeere: 6 }, preis: 5, form: 'torte', gar: .7, teig: 'kreis' },
  kuerbis: { name: 'Kürbismuffins', braucht: { kuerbis: 6 }, preis: 7, form: 'muffin', gar: .7, teig: 'kreis' },
  himbeere: { name: 'Himbeertorte', braucht: { himbeere: 7, sahne: 2, nuss: 1 }, preis: 10, form: 'torte', gar: .66, teig: 'wechsel' },
  zitrone: { name: 'Zitronenkekse', braucht: { zitrone: 6, kristall: 2 }, preis: 13, form: 'keks', gar: .74, teig: 'kneten' },
  heidelbeere: { name: 'Heidelbeertarte', braucht: { heidelbeere: 8, kristall: 1 }, preis: 17, form: 'torte', gar: .64, teig: 'wechsel' },
  kirsche: { name: 'Kirschtorte', braucht: { kirsche: 8, sahne: 3, vanille: 1 }, preis: 23, form: 'torte', gar: .7, teig: 'sachte' },
  kakao: { name: 'Schokobrownies', braucht: { kakao: 8, nuss: 1, vanille: 1 }, preis: 30, form: 'keks', gar: .76, teig: 'kneten' },
  kokos: { name: 'Kokosmakronen', braucht: { kokos: 8, muschel: 1 }, preis: 40, form: 'keks', gar: .62, teig: 'kneten' },
  ananas: { name: 'Ananastorte', braucht: { ananas: 9, sahne: 4, muschel: 2 }, preis: 52, form: 'torte', gar: .72, teig: 'wechsel' },
  traube: { name: 'Traubentarte', braucht: { traube: 9, watte: 1 }, preis: 68, form: 'torte', gar: .6, teig: 'sachte' },
  sternfrucht: { name: 'Sternentorte', braucht: { sternfrucht: 10, sahne: 5, watte: 2, vanille: 1 }, preis: 90, form: 'torte', gar: .74, teig: 'sachte' }
};
// Stammkunden: kommen immer wieder, sobald es ihr Lieblingsgebäck gibt. Herzen heben ihren Aufpreis.
const STAMM = {
  krokant: { name: 'Frau Krokant', mag: 'erdbeere', look: { figur: 0, frisur: 3, haar: 1, haut: 0, kleidung: 1 } },
  pudding: { name: 'Herr Pudding', mag: 'himbeere', look: { figur: 1, frisur: 2, haar: 0, haut: 1, kleidung: 3 } },
  baiser: { name: 'Tante Baiser', mag: 'zitrone', look: { figur: 0, frisur: 0, haar: 3, haut: 2, kleidung: 0 } },
  butterkeks: { name: 'Bauer Butterkeks', mag: 'kakao', look: { figur: 1, frisur: 3, haar: 1, haut: 0, kleidung: 2 } },
  kandis: { name: 'Kapitän Kandis', mag: 'kokos', look: { figur: 1, frisur: 1, haar: 2, haut: 3, kleidung: 1 } },
  praline: { name: 'Professorin Praline', mag: 'sternfrucht', look: { figur: 0, frisur: 2, haar: 2, haut: 1, kleidung: 3 } }
};
const STAMMHERZ = [2, 6, 12, 20, 30];           // Herzen bis zur nächsten Stufe, je Stufe 10 % mehr Aufpreis
const stammStufe = k => STAMMHERZ.filter(z => (S.stamm[k] || 0) >= z).length;
const ORT = {
  wald: { name: 'Puderzuckerwald', samen: ['kuerbis', 'himbeere'], sammeln: 'nuss', versteck: 'busch', leer: 'Nur Puderzucker' },
  berge: { name: 'Sahneberge', samen: ['zitrone', 'heidelbeere'], sammeln: 'kristall', versteck: 'sahne', leer: 'Nur Sahne', noetig: 'stiefel' },
  see: { name: 'Schokosee', samen: ['kirsche', 'kakao'], sammeln: 'vanille', versteck: 'schilf', leer: 'Nur Schokolade', noetig: 'boot' },
  strand: { name: 'Karamellstrand', samen: ['kokos', 'ananas'], sammeln: 'muschel', versteck: 'burg', leer: 'Nur Karamellsand', noetig: 'hut' },
  wolken: { name: 'Wolkenwiese', samen: ['traube', 'sternfrucht'], sammeln: 'watte', versteck: 'wolke', leer: 'Nur Luft und Zucker', noetig: 'ballon' }
};
const WARE = {
  katze: { name: 'Katze', preis: 25, art: 'tier' }, hase: { name: 'Hase', preis: 35, art: 'tier' }, hund: { name: 'Hund', preis: 45, art: 'tier' },
  wolle: { name: 'Wollknäuel', preis: 6, art: 'spielzeug' }, ente: { name: 'Quietscheente', preis: 9, art: 'spielzeug' }, ball: { name: 'Glitzerball', preis: 14, art: 'spielzeug' },
  buerste: { name: 'Bürste', preis: 6, art: 'pflege' }, schaum: { name: 'Schaumbad', preis: 10, art: 'pflege' }, schleife: { name: 'Schleife', preis: 14, art: 'pflege' },
  stiefel: { name: 'Wanderstiefel', preis: 25, art: 'reise', ort: 'berge' }, boot: { name: 'Boot', preis: 120, art: 'reise', ort: 'see' },
  hut: { name: 'Sonnenhut', preis: 450, art: 'reise', ort: 'strand' }, ballon: { name: 'Ballon', preis: 1500, art: 'reise', ort: 'wolken' },
  blumen: { name: 'Blumenkübel', preis: 40, art: 'deko' }, laterne: { name: 'Laterne', preis: 90, art: 'deko' }, bank: { name: 'Kuschelbank', preis: 180, art: 'deko' }, vogel: { name: 'Vogelhaus', preis: 320, art: 'deko' },
  windrad: { name: 'Windrad', preis: 600, art: 'deko' }, brunnen: { name: 'Sirupbrunnen', preis: 1100, art: 'deko' }, bogen: { name: 'Herzbogen', preis: 2000, art: 'deko' }, statue: { name: 'Muffinstatue', preis: 4000, art: 'deko' }
};
// Verbesserungen: Preis steigt je Stufe um den Faktor mal. sagt(n) beschreibt die Wirkung auf Stufe n.
const pz = f => Math.round(f * 100) + ' %';
const sek = ms => `${(ms / 1000).toFixed(ms < 9950 ? 1 : 0).replace('.', ',')} s`;
const VERB = {
  korb: { name: 'Erntekorb', wo: 'garten', max: 12, preis: 12, mal: 1.6, sagt: n => n === 3 ? 'erntet allein weiter' : `${(WERTE.pfluecken * .84 ** n / 1000).toFixed(2).replace('.', ',')} s je Frucht` },
  saatgut: { name: 'Saatgut', wo: 'garten', max: 12, preis: 25, mal: 1.75, sagt: n => `${WERTE.ertrag + n} Früchte je Feld` },
  duenger: { name: 'Zauberdünger', wo: 'garten', max: 10, preis: 20, mal: 1.7, sagt: n => `wächst ${pz(1 - .92 ** n)} schneller` },
  schuhe: { name: 'Flinke Schuhe', wo: 'garten', max: 6, preis: 15, mal: 1.8, sagt: n => `${pz(n * .12)} schneller laufen` },
  saemann: { name: 'Sämaschine', wo: 'garten', max: 1, preis: 60, mal: 1, sagt: () => 'sät nach der Ernte neu' },
  stand: { name: 'Marktstand', wo: 'garten', max: 30, preis: 35, mal: 1.7, ab: 12, dann: 1.35, sagt: n => `${pz(n * .1)} mehr Taler` },
  eimer: { name: 'Melkeimer', wo: 'weide', max: 10, preis: 18, mal: 1.65, sagt: n => n === 3 ? 'melkt allein weiter' : `${sek(WERTE.melken * .82 ** n)} je Kanne` },
  futter: { name: 'Kleefutter', wo: 'weide', max: 10, preis: 30, mal: 1.75, sagt: n => `${WERTE.sahne + n} Sahne je Kuh` },
  glocke: { name: 'Kuhglocke', wo: 'weide', max: 8, preis: 25, mal: 1.7, sagt: n => `nach ${sek(WERTE.milch * .86 ** n)} wieder voll` },
  melker: { name: 'Melkmaschine', wo: 'weide', max: 8, preis: 180, mal: 2, sagt: n => `melkt alle ${sek(melkTakt(n))}` },
  helfer: { name: 'Lebkuchenmann', wo: 'helfer', max: 8, preis: 150, mal: 2, sagt: n => n === 2 ? 'sät jetzt auch neu' : `erntet alle ${(helferTakt(n) / 1000).toFixed(1).replace('.', ',')} s` },
  gehilfe: { name: 'Markthilfe', wo: 'helfer', max: 8, preis: 200, mal: 2, sagt: n => `verkauft alle ${(gehilfeTakt(n) / 1000).toFixed(1).replace('.', ',')} s` },
  automat: { name: 'Backautomat', wo: 'helfer', max: 8, preis: 450, mal: 2.1, sagt: n => `backt alle ${sek(autoTakt(n))} ein Blech` },
  ofen: { name: 'Ofen', wo: 'kueche', max: 10, preis: 30, mal: 1.75, sagt: n => `backt in ${sek(WERTE.ofen * .85 ** n)}` },
  blech: { name: 'Backbleche', wo: 'kueche', max: 7, preis: 60, mal: 2.3, sagt: n => `${n + 1} Bleche auf einmal` },
  ruehrer: { name: 'Rührgerät', wo: 'kueche', max: 10, preis: 15, mal: 1.75, sagt: n => n === 3 ? 'rührt ab jetzt allein' : n > 3 ? `rührt allein in ${sek(ruehrZeit(n))}` : `${ruehrKraft(n).toFixed(1).replace('.', ',')}-mal so schnell` },
  waechter: { name: 'Ofenwächter', wo: 'kueche', max: 3, preis: 120, mal: 3.2, sagt: n => ['', 'nichts brennt mehr an', 'hält bei Goldbraun 1 s an', '1 Stück mehr je Blech'][n] },
  verzierer: { name: 'Verziermaschine', wo: 'kueche', max: 4, preis: 160, mal: 2.6, sagt: n => `${n} Stück extra je Blech` }
};
const stufe = k => S.up[k] || 0, verbPreis = k => { const { preis, mal, ab = 99, dann = 1 } = VERB[k], n = stufe(k); return Math.round(preis * mal ** Math.min(n, ab) * dann ** Math.max(0, n - ab)); };   // ab Stufe ab steigt der Preis langsamer
const ruehrKraft = n => 1.5 ** n, ruehrZeit = n => 9000 * .74 ** (n - 3), autoTakt = n => 22000 * .75 ** (n - 1), melkTakt = n => 12000 * .72 ** (n - 1);
const helferTakt = n => 2600 * .8 ** (n - 1), gehilfeTakt = n => 9000 * .75 ** (n - 1);
const pflueckZeit = () => WERTE.pfluecken * .84 ** stufe('korb'), ertrag = () => WERTE.ertrag + stufe('saatgut'), wachszeit = a => FRUCHT[a].zeit * .92 ** stufe('duenger') * (1 - .04 * dorfStufe('muehle'));
const ofenZeit = () => WERTE.ofen * .85 ** stufe('ofen'), rang = a => Object.keys(REZEPT).indexOf(a),
  goldHalb = a => WERTE.goldBreite * (1 - .045 * rang(a)) + .012 * stufe('ofen'), goldZone = a => [REZEPT[a].gar - goldHalb(a), REZEPT[a].gar + goldHalb(a)], gutZone = a => [REZEPT[a].gar - .22 - .012 * stufe('ofen'), Math.min(.98, REZEPT[a].gar + .2)],
  schuebe = (a, n) => Math.min(n, rang(a) > 7 ? 3 : rang(a) > 3 ? 2 : 1), bleche = () => 1 + stufe('blech');

// Abzeichen: jede erreichte Stufe bringt 2 % mehr Taler.
const ABZEICHEN = {
  ernte: { name: 'Erntehand', bild: 'korb', ziele: [30, 150, 600, 2500, 10000], wort: 'geerntet' },
  back: { name: 'Backprofi', bild: 'ruehrer', ziele: [10, 60, 300, 1200, 5000], wort: 'gebacken' },
  perfekt: { name: 'Goldbraun', bild: 'ofen', ziele: [3, 15, 50, 150, 400], wort: 'mal perfekt' },
  verkauf: { name: 'Marktstar', bild: 'stand', ziele: [10, 60, 300, 1200, 5000], wort: 'verkauft' },
  auftrag: { name: 'Gute Seele', bild: 'herz', ziele: [1, 5, 20, 60, 150], wort: 'Aufträge' },
  suche: { name: 'Spürnase', bild: 'kristall', ziele: [5, 25, 80, 250, 700], wort: 'gefunden' },
  liebe: { name: 'Tierfreund', bild: 'schleife', ziele: [5, 15, 30, 80, 200], wort: 'mal gekümmert' },
  reich: { name: 'Schatzkiste', bild: 'taler', ziele: [100, 1000, 10000, 50000, 250000], wort: 'Taler verdient' }
};
// Geheime Erfolge: wie oft, was dahintersteckt, ein Hinweis im Album. Belohnung: Taler und das Bild als Hut.
const GEHEIM = {
  geduld: { name: 'Nerventest', n: 15, bild: 'erdbeere', text: 'Beim Wachsen gedrängelt', tipp: 'Geduld ist nicht deins' },
  kohle: { name: 'Kohlebäckerei', n: 3, bild: 'ofen', text: 'Dreimal im Ofen vergessen', tipp: 'Riecht es hier komisch?' },
  zwerg: { name: 'Gartenzwerg', n: 1, bild: 'hut', text: 'Eine Minute stillgestanden', tipp: 'Einfach mal nichts tun' },
  liebe: { name: 'Zu viel Liebe', n: 20, bild: 'herz', text: '20-mal gestreichelt', tipp: 'Noch mehr kuscheln' },
  ente: { name: 'Quietsch!', n: 10, bild: 'ente', text: '10-mal die Ente geworfen', tipp: 'Gelb und laut' },
  zickzack: { name: 'Drehwurm', n: 1, bild: 'ruehrer', text: 'Wild im Zickzack gerannt', tipp: 'Links, rechts, links, rechts' },
  pleite: { name: 'Pleitegeier', n: 1, bild: 'taler', text: 'Genau 0 Taler übrig', tipp: 'Alles muss raus' },
  waehler: { name: 'Wählerisch', n: 8, bild: 'schleife', text: '8-mal Aufträge getauscht', tipp: 'Nichts ist gut genug' },
  falsch: { name: 'Falsch geliefert', n: 8, bild: 'kuerbis', text: '8 Kunden das Falsche gegeben', tipp: 'Das hab ich nicht bestellt!' },
  wolke: { name: 'Wolkenschubser', n: 10, bild: 'watte', text: '10-mal an Wolken getippt', tipp: 'Schau mal nach oben' },
  disko: { name: 'DJ Backofen', n: 12, bild: 'ball', text: 'Ton an, Ton aus, Ton an', tipp: 'Mach mal Lärm, im Menü' },
  bart: { name: 'Finger weg!', n: 10, bild: 'helfer', text: 'Den Verkäufer gekitzelt', tipp: 'Der Schnurrbart ist echt' }
};
const LOOK = {   // figur 0 Mädchen, 1 Junge; ältere Spielstände ohne figur bleiben beim Mädchen
  haar: ['#6B3F22', '#E9B949', '#2E2230', '#E8437F'],
  haut: ['#FBDDC3', '#EDBE94', '#B97B4F', '#7A4A2E'],
  kleidung: ['#E8437F', '#3B47A6', '#D7263D', '#5E9468']
};

// ---------- Spielstand ----------
const LEER = () => ({
  look: { frisur: 1, haar: 0, haut: 0, kleidung: 0 }, taler: 0, hat: {}, ware: {}, samen: ['erdbeere'], saat: 'erdbeere',
  beete: Array(12).fill(null), felder: 3, up: {}, zahl: {}, stueck: {}, xp: 0, level: 1, auftraege: [], geheim: [], gz: {}, abz: 0, hier: 0, markt: 0, auto: 0, melkt: 0, kuehe: [], tag: { am: '', auf: [], rezept: null, besuch: [] }, stempel: 0, gold: [], dorf: {}, dorfDa: false, freund: {}, stamm: {}, baum: 0, haus: 0, sachen: [], herz: {}, gebacken: {}, verkauft: 0, zeit: 0, fest: false
});
let S = LEER();
let versatz = 0; const uhr = () => Date.now() + versatz;     // beim Zusammenspielen gilt die Uhr des führenden Geräts
const SPEICHER = 'backen-1';
// Gespeichert wird nur in einem laufenden Spiel. Auf dem Startbild ist S noch leer und würde den echten Stand überschreiben.
let imSpiel = false;
const sichern = () => { if (!imSpiel) return; if (Netz.an) return Netz.merken(); try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch { /* ohne Speichern weiterspielen */ } };
const begonnen = d => !!(d.haus || d.taler || d.verkauft || Object.values(d.hat ?? {}).some(Boolean) || d.beete?.some(Boolean));   // leere Stände zählen nicht
const kurzstand = d => `Level ${d.level ?? 1}, ${Math.floor(d.taler).toLocaleString('de-DE')} Taler`;
Spielstand.einrichten({
  spiel: 'backen', titel: 'Backen!', schluessel: [SPEICHER],
  lohnt: d => { const s = JSON.parse(d[SPEICHER]); return Array.isArray(s.beete) && Array.isArray(s.samen) && Array.isArray(s.sachen) && Number.isFinite(s.taler) && begonnen(s); },
  kurz: d => kurzstand(JSON.parse(d[SPEICHER])),
  farben: () => ({ flaeche: STIL.weiss, text: STIL.dunkel, knopf: 'transparent', haupt: STIL.blau, hauptText: STIL.aufBlau, rand: '#' + STIL.keks.toString(16).padStart(6, '0'), schrift: STIL.schrift })
});
function geladen() {
  try {
    const neu = JSON.parse(localStorage.getItem(SPEICHER)); if (!neu || !begonnen(neu)) return null;
    const g = { ...LEER(), ...neu };
    for (const k in g.hat) g.hat[k] = Math.max(0, g.hat[k] || 0);
    g.beete = Array.from({ length: 12 }, (_, i) => neu.beete[i] ?? null);   // Stände aus der Fassung mit 8 Feldern
    if (!neu.stueck) { for (const [a, n] of Object.entries(g.gebacken)) g.stueck[a] = n * 3; g.zahl = { verkauf: g.verkauft, back: Object.values(g.stueck).reduce((x, y) => x + y, 0) }; }
    return g;
  } catch { return null; }
}
const zahl = n => Math.floor(n).toLocaleString('de-DE');
let zuletzt = [];                                       // zuletzt veränderte Vorräte, für die Anzeige oben
const habe = k => S.hat[k] || 0, ware = k => S.ware[k] || 0, besitzt = k => S.sachen.includes(k);
const plus = (k, n = 1) => { S.hat[k] = habe(k) + n; zuletzt = [k, ...zuletzt.filter(z => z !== k)].slice(0, 5); };
const zaehle = (k, n = 1) => { S.zahl[k] = (S.zahl[k] || 0) + n; };
const reicht = a => Object.entries(REZEPT[a].braucht).every(([k, n]) => habe(k) >= n);
const waren = () => Object.keys(REZEPT).reduce((n, a) => n + ware(a), 0);
const jahreszeit = () => Math.floor(S.zeit / WERTE.jahreszeit) % 4;
const tiere = () => S.sachen.filter(k => WARE[k].art === 'tier');
const komplett = () => S.haus >= 4 && Object.keys(REZEPT).every(a => S.gebacken[a]) && tiere().length === 3;
const maxBleche = a => Math.min(bleche(), ...Object.entries(REZEPT[a].braucht).map(([k, n]) => Math.floor(habe(k) / n)));
const abzStufe = k => ABZEICHEN[k].ziele.filter(z => (S.zahl[k] || 0) >= z).length, abzSumme = () => Object.keys(ABZEICHEN).reduce((n, k) => n + abzStufe(k), 0);
const dekos = () => S.sachen.filter(k => WARE[k].art === 'deko');
const bonus = () => (1 + .1 * stufe('stand')) * (1 + .02 * abzSumme() + .02 * S.geheim.length) * (1 + .03 * dekos().length) * (1 + .03 * dorfStufe('cafe')) * (1 + .02 * lichter());
const sterne = a => WERTE.sterne.filter(z => (S.stueck[a] || 0) >= z).length;
const preis = a => Math.round(REZEPT[a].preis * (1 + WERTE.proStern * sterne(a)) * bonus() * (goldStueck(a) ? 1.5 : 1) * (S.tag.rezept === a && S.tag.am === heute() ? 2 : 1));
const verdiene = n => { S.taler += n; zaehle('reich', n); };
const xpZiel = n => Math.round(30 * n ** 1.7);
const orte = () => Object.keys(ORT).filter(k => !ORT[k].noetig || besitzt(ORT[k].noetig));
const beetLage = i => i < 8 ? [535 + (i % 4) * 160, 410 + Math.floor(i / 4) * 108] : [1175 + (i % 2) * 160, 410 + Math.floor((i - 8) / 2) * 108];
const KUHNAME = ['Frieda', 'Rosalie', 'Keks', 'Berta', 'Vanilla', 'Muffin', 'Zimti', 'Schnute'];
const milchZeit = () => WERTE.milch * .86 ** stufe('glocke'), melkZeit = () => WERTE.melken * .82 ** stufe('eimer'), sahneMenge = () => WERTE.sahne + stufe('futter');
const kuhVoll = k => k.rest || uhr() - k.seit >= milchZeit();
const beetZeit = b => b.flink ? Math.min(WERTE.flink, wachszeit(b.art)) : wachszeit(b.art);
const beetReif = b => !!b && (b.reif || uhr() - b.seit >= beetZeit(b));
function neuerAuftrag() {
  const da = S.samen.filter(a => S.gebacken[a]), arten = Math.random() < .45 && da.length > 1 ? 2 : 1, posten = {};
  for (let i = 0; i < arten; i++) { const a = da[Math.floor(Math.random() ** .7 * da.length)] ?? 'erdbeere'; posten[a] = (posten[a] || 0) + 2 + Math.floor(Math.random() * (2 + S.level / 3) * (1 + stufe('blech') * .4)); }
  return posten;
}
const auftragLohn = p => Math.round(Object.entries(p).reduce((n, [a, m]) => n + m * preis(a), 0) * 1.8 * (1 + .1 * dorfStufe('bahnhof')));
const auftragDa = p => Object.entries(p).every(([a, n]) => ware(a) >= n);

function naechstesZiel() {
  const fehlt = o => ORT[o].samen.find(a => !S.samen.includes(a)), T = n => `(${zahl(n)} Taler)`;
  if (S.haus === 0) return habe('erdbeere') >= WERTE.hausErnte ? 'Bring die Erdbeeren zum Bauplatz' : `Säe und ernte ${WERTE.hausErnte} Erdbeeren für dein erstes Häuschen`;
  if (!S.gebacken.erdbeere) return habe('erdbeere') >= 6 ? 'Geh ins Haus und back einen Erdbeerkuchen' : 'Ernte 6 Erdbeeren für einen Kuchen';
  if (!S.verkauft) return 'Verkauf deinen Kuchen auf dem Markt, links im Garten';
  if (!stufe('korb')) return `Kauf im Laden einen Erntekorb, dann erntest du schneller ${T(VERB.korb.preis)}`;
  if (fehlt('wald')) return 'Such im Puderzuckerwald nach neuen Samen, für jeden gibt es ein Rezept';
  if (S.haus && !S.zahl.melk) return 'Neu: Melk deine Kuh Frieda auf der Weide links im Garten';
  if (S.felder < 4) return `Schalte ein neues Feld frei ${T(WERTE.felder[3])}`;
  if (S.haus < 2) return `Bau den linken Turm ${T(WERTE.haus[2])}`;
  if (!S.zahl.auftrag) return 'Erfülle einen Auftrag an der Tafel neben dem Haus';
  { const t = S.samen.find(a => !S.gebacken[a] && REZEPT[a].braucht.sahne); if (t && habe('sahne') < REZEPT[t].braucht.sahne) return `Melk Sahne für deine erste ${REZEPT[t].name}`; }
  if (!stufe('ofen')) return `Verbessere in der Küche deinen Ofen ${T(VERB.ofen.preis)}`;
  if (!besitzt('stiefel')) return `Kauf im Laden Wanderstiefel für die Sahneberge ${T(WARE.stiefel.preis)}`;
  if (fehlt('berge')) return 'Such in den Sahnebergen nach neuen Samen';
  if (!tiere().length) return 'Hol dir im Laden ein Haustier';
  if (!stufe('blech')) return `Kauf in der Küche ein zweites Backblech ${T(VERB.blech.preis)}`;
  if (S.kuehe.length < 2) return `Kauf eine zweite Kuh, am Schild auf der Weide ${T(WERTE.kuh[1])}`;
  if (S.haus < 3) return `Bau den rechten Turm ${T(WERTE.haus[3])}`;
  if (!besitzt('boot')) return `Kauf ein Boot für den Schokosee ${T(WARE.boot.preis)}`;
  if (fehlt('see')) return 'Such am Schokosee nach neuen Samen';
  if (dorfOffen() && !S.dorfDa) return dorfZiel();
  if (!stufe('helfer')) return `Stell im Laden den Lebkuchenmann ein, er erntet für dich ${T(VERB.helfer.preis)}`;
  if (!stufe('ruehrer')) return `Kauf in der Küche ein Rührgerät ${T(VERB.ruehrer.preis)}`;
  if (S.haus < 4) return `Überzieh dein Haus mit Glitzerguss ${T(WERTE.haus[4])}`;
  if (!besitzt('hut')) return `Kauf einen Sonnenhut für den Karamellstrand ${T(WARE.hut.preis)}`;
  if (fehlt('strand')) return 'Such am Karamellstrand nach neuen Samen';
  if (!besitzt('ballon')) return `Kauf einen Ballon für die Wolkenwiese ${T(WARE.ballon.preis)}`;
  if (fehlt('wolken')) return 'Such auf der Wolkenwiese nach neuen Samen';
  if (dorfOffen() && !S.dorfDa) return dorfZiel();
  const r = Object.keys(REZEPT).find(a => !S.gebacken[a]);
  if (r) return `Back zum ersten Mal: ${REZEPT[r].name}`;
  if (tiere().length < 3) return 'Hol dir alle drei Haustiere';
  const s = Object.keys(REZEPT).find(a => sterne(a) < 5);
  for (const k of ['ruehrer', 'melker', 'waechter', 'verzierer', 'automat']) if (!stufe(k)) return `Neu ${{ kueche: 'in der Küche', weide: 'auf der Weide', helfer: 'im Laden bei den Helfern' }[VERB[k].wo]}: ${VERB[k].name} ${T(VERB[k].preis)}`;
  if (dekos().length < 8) return 'Schmück deinen Garten mit Deko aus dem Laden';
  const d = dorfZiel(); if (d) return d;
  return s ? `Sammle alle Sterne: ${REZEPT[s].name} hat ${sterne(s)} von 5` : 'Alles geschafft! Du bist Backmeister';
}
