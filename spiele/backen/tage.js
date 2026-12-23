// Backen!: alles, was über mehrere Tage trägt. Tagesaufgaben, Stempelkarte, Zuckerdorf, Wunderbaum.
// Regel: Wer Tage auslässt, verliert nichts. Fertige Aufgaben von gestern werden gutgeschrieben, Stempel verfallen nie.
const STUNDE = 3600e3;
const TAGE = {
  ab: 5,                                        // ab diesem Level ist das Zuckerdorf offen
  karte: 10, lichter: 12,                       // Stempel je Karte, Lichter an der Dorfstraße
  baum: 80 * 60e3, baumMax: 9,                  // so lange wächst ein Goldzucker, so viele hängen höchstens am Baum
  bauzeit: [5 / 60, .5, 2, 5, 10],              // Stunden je Bauphase
  stueck: [6, 15, 35, 70, 120], kasse: [1, 3, 8, 20, 45],   // Backwaren je Sorte und Taler je Phase
  herzen: [1, 4, 8, 13, 19]                     // so viele Herzen öffnen das nächste Kapitel
};
FRUCHT.goldzucker = { name: 'Goldzucker', viele: 'Goldzucker' };
const AUFGABE = {
  ernte: { bild: 'korb', sagt: n => `${n} Früchte ernten`, ziel: () => S.felder * 8 },
  back: { bild: 'ruehrer', sagt: n => `${n} Stück backen`, ziel: () => 9 * bleche() },
  perfekt: { bild: 'ofen', sagt: n => `${n}-mal goldbraun backen`, ziel: () => 3 },
  verkauf: { bild: 'stand', sagt: n => `${n} Stück verkaufen`, ziel: () => 6 * bleche() },
  auftrag: { bild: 'rang', sagt: n => n === 1 ? '1 Auftrag erfüllen' : `${n} Aufträge erfüllen`, ziel: () => S.level > 7 ? 3 : 2 },
  suche: { bild: 'kristall', sagt: n => `${n} Schätze sammeln`, ziel: () => 4 * fund() },
  melk: { bild: 'sahne', sagt: n => `${n} Sahne melken`, ziel: () => 3 * sahneMenge() },
  liebe: { bild: 'schleife', sagt: n => `${n}-mal Tiere verwöhnen`, ziel: () => 3, geht: () => tiere().length }
};
const DORF = {
  cafe: { name: 'Café', x: 230, waren: ['erdbeere', 'kuerbis'], kasse: 60, sagt: n => `${3 * n} % mehr Taler` },
  muehle: { name: 'Mühle', x: 510, waren: ['kuerbis', 'himbeere'], kasse: 90, sagt: n => `Pflanzen wachsen ${4 * n} % schneller` },
  bahnhof: { name: 'Bahnhof', x: 1050, waren: ['zitrone', 'heidelbeere'], kasse: 150, sagt: n => `Aufträge bringen ${10 * n} % mehr` },
  bruecke: { name: 'Brücke', x: 1330, waren: ['heidelbeere', 'kirsche'], kasse: 220, sagt: n => `Beim Suchen ${n} mehr je Fund` },
  leuchtturm: { name: 'Leuchtturm', x: 1590, waren: ['kakao', 'kokos'], kasse: 320, sagt: n => `Helfer arbeiten allein ${4 + 2 * n} Stunden` },
  schloss: { name: 'Schloss', x: 1860, waren: ['ananas', 'traube', 'sternfrucht'], kasse: 500, sagt: n => `Level steigen ${10 * n} % schneller` }
};
// Die Leute im Dorf und das Rätsel um den goldenen Schneebesen
const LEUTE = {
  cafe: { name: 'Oma Zimt', mag: 'erdbeere', look: { frisur: 3, haar: 3, haut: 0, kleidung: 2 }, kapitel: [
    'Willkommen, Schätzchen! Früher roch das ganze Dorf nach Kuchen. Dann verschwand der goldene Schneebesen, und keiner hatte mehr Lust zu backen.',
    'Ob ich etwas gesehen habe? Ach wo. Ich weiß ja nicht einmal, wo meine Brille ist. Ach so, auf der Nase.',
    'An dem Abend damals habe ich noch Sahne geschlagen. Danach weiß ich nur, dass ich mir schnell die Haare hochgesteckt habe.',
    'Seit Jahren zwickt es mich am Kopf. Der Arzt sagt, das ist das Wetter. Ich sage, das ist der Dutt.',
    'Du hast das Café schöner gemacht, als es je war. Weißt du was? Ich glaube, der Schneebesen ist uns allen näher, als wir denken.'] },
  muehle: { name: 'Müller Krümel', mag: 'kuerbis', look: { figur: 1, frisur: 0, haar: 1, haut: 1, kleidung: 1 }, kapitel: [
    'Hatschi! Entschuldige, Mehlstaub. Ich bin Krümel. Ich mahle alles: Mehl, Zucker und einmal aus Versehen meinen Hut.',
    'Der Schneebesen? Ich habe Spuren gefunden! Weiße Spuren, durch die ganze Mühle! Sie führten genau zu mir. Es war Mehl.',
    'Nachts klappert etwas auf dem Weg vorbei. Kling, kling, kling. Wie Metall. Und es riecht dabei nach Zimt.',
    'Ich habe eine Falle gebaut, mit Kuchen als Köder. Am Morgen war der Kuchen weg. Gut, den habe ich selbst gegessen.',
    'Meine Flügel drehen sich wieder, dank dir. Von ganz oben sieht man etwas Goldenes blitzen, immer vor dem Café. Seltsam, oder?'] },
  bahnhof: { name: 'Schaffnerin Lakritz', mag: 'zitrone', look: { frisur: 1, haar: 2, haut: 2, kleidung: 1 }, kapitel: [
    'Fahrkarte, bitte! Ach, es fährt ja noch gar kein Zug. Dann eben nur ein Keks, bitte.',
    'Ich habe die Listen geprüft. In der Nacht, als der Schneebesen verschwand, ist niemand weggefahren. Er muss also noch im Dorf sein!',
    'Mein Zug fährt mit Himbeersirup. Er ist nie pünktlich, aber er schmeckt.',
    'Eine Dame ist gestern bei mir durch die Schranke. Es hat gepiept wie bei Metall. Sie hatte aber nur einen Korb dabei und einen großen Dutt.',
    'Pünktlich auf die Minute! Das ist noch nie passiert. Ich trage es in mein Buch ein, gleich neben den Fall mit dem piependen Dutt.'] },
  bruecke: { name: 'Baumeister Nougat', mag: 'heidelbeere', look: { figur: 1, frisur: 0, haar: 0, haut: 3, kleidung: 3 }, kapitel: [
    'Eine Brücke aus Lebkuchen hält genau so lange, bis jemand Hunger bekommt. Deshalb baue ich lieber zwei.',
    'Gesucht habe ich überall. Im Fluss lagen drei Gummistiefel, ein Regenschirm und ein sehr zufriedener Frosch. Kein Schneebesen.',
    'Mein Meister sagte immer: Miss zweimal, nasch einmal. Ich habe es mir andersherum gemerkt.',
    'Neulich ist Oma Zimt über die Brücke gelaufen, und ihr Haar hat die Sonne gespiegelt. Ich war kurz ganz geblendet.',
    'Fertig! Und sie hält sogar, wenn alle gleichzeitig hüpfen. Wir haben es probiert. Der Frosch auch.'] },
  leuchtturm: { name: 'Wärterin Minze', mag: 'kakao', look: { frisur: 2, haar: 1, haut: 0, kleidung: 3 }, kapitel: [
    'Psst, ich zähle Sterne. Vierhundertzwölf, vierhundertdreizehn. Jetzt habe ich mich verzählt. Hallo!',
    'Ich sehe von hier oben alles. Außer das, was direkt vor mir liegt. Das ist bei allen so, glaube ich.',
    'Mein Licht zeigt Schiffen den Weg. Hier fahren aber keine Schiffe. Dafür verläuft sich nie eine Möwe.',
    'Wenn mein Licht nachts über das Dorf wandert, blinkt vor dem Café etwas zurück. Einmal lang, zweimal kurz. Das heißt: Kuchen.',
    'Jetzt leuchtet es bis zum Schokosee! Ich habe das Licht auf das Blinken gerichtet. Es saß auf einem Kopf. Mehr sage ich nicht.'] },
  schloss: { name: 'König Baiser', mag: 'ananas', look: { figur: 1, frisur: 0, haar: 1, haut: 0, kleidung: 0, hut: 'stern' }, kapitel: [
    'Wir sind der König! Also ich. Das Wir ist nur, weil ich allein im Schloss wohne und es dann nicht so leer klingt.',
    'Der goldene Schneebesen gehörte meiner Urgroßmutter. Sie konnte damit Sahne schlagen, die bis zur Decke stand. Die Decke ist heute noch klebrig.',
    'Ich habe eine Belohnung ausgesetzt: das halbe Königreich. Gemeldet hat sich bisher nur der Frosch.',
    'Goldenes Blitzen vor dem Café, ein piepender Dutt, ein Kling, kling, kling in der Nacht. Du denkst doch nicht etwa, was ich denke?',
    'Er steckte die ganze Zeit in Oma Zimts Dutt! Sie hat gelacht, bis ihr die Tränen kamen. Behaltet ihn, habe ich gesagt. Ein Dorf, das wieder backt, braucht keinen Schatz.'] }
};

const heute = () => { const d = new Date(uhr()); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const goldStueck = a => S.gold.includes(a);
const bauStand = k => S.dorf[k] ??= { n: 0, gab: {}, bis: 0 };
const dorfStufe = k => S.dorf[k]?.n ?? 0, dorfOffen = () => S.level >= TAGE.ab;
const lichter = () => Math.min(TAGE.lichter, Math.floor(S.stempel / TAGE.karte));
const offline = () => WERTE.offline + dorfStufe('leuchtturm') * 2 * STUNDE;
const geschafft = q => (S.zahl[q.art] || 0) - q.start;
const tagesLohn = () => Math.round(25 * S.level ** 1.4);
// Neuer Tag: drei neue Aufgaben, ein Rezept, das doppelt bringt, ein Stempel fürs Vorbeischauen
function neuerTag() {
  if (!S.verkauft || S.tag.am === heute() || !Netz.leitet()) return false;
  for (const q of S.tag.auf) if (!q.fertig && geschafft(q) >= q.ziel) aufgabeLohn(q);
  const topf = Object.keys(AUFGABE).filter(k => AUFGABE[k].geht?.() ?? true), auf = [];
  while (auf.length < 3) { const art = topf.splice(Math.floor(Math.random() * topf.length), 1)[0]; auf.push({ art, ziel: AUFGABE[art].ziel(), start: S.zahl[art] || 0, fertig: false }); }
  const da = S.samen.filter(a => S.gebacken[a]);
  S.tag = { am: heute(), auf, rezept: da[Math.floor(Math.random() * da.length)], besuch: [] };
  stempeln(); sichern(); return true;
}
// Jeder fünfte Stempel bringt Goldzucker, jede volle Karte ein Licht im Dorf
function stempeln() {
  S.stempel++; const p = S.stempel % TAGE.karte;
  if (p === 5) plus('goldzucker', 4); if (p === 0) plus('goldzucker', 8);
}
function aufgabeLohn(q) { q.fertig = true; verdiene(tagesLohn()); erfahre(10 + S.level * 2); stempeln(); }
const neuesHeute = () => S.tag.auf.some(q => !q.fertig && geschafft(q) >= q.ziel);

const baumReif = () => S.baum ? Math.max(0, Math.min(TAGE.baumMax, Math.floor((uhr() - S.baum) / TAGE.baum))) : 0;
const goldPreis = a => 4 + 2 * Object.keys(REZEPT).indexOf(a);
const bauKosten = (k, n = dorfStufe(k)) => ({ waren: Object.fromEntries(DORF[k].waren.map(a => [a, TAGE.stueck[n]])), taler: DORF[k].kasse * TAGE.kasse[n] });
const bauFehlt = k => { const g = bauStand(k).gab; return Object.entries(bauKosten(k).waren).map(([a, n]) => [a, n - (g[a] || 0)]).filter(([, n]) => n > 0); };
const baustelle = () => Object.keys(DORF).find(k => S.dorf[k]?.bis);
function bauFertig() {
  const k = baustelle(); if (!k || uhr() < S.dorf[k].bis) return null;
  S.dorf[k] = { n: S.dorf[k].n + 1, gab: {}, bis: 0 }; erfahre(20 * S.dorf[k].n * S.level); sichern(); return k;
}
const dauerText = ms => { const m = Math.max(1, Math.ceil(ms / 60e3)); return m < 60 ? `${m} min` : m % 60 && m < 600 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.round(m / 60)} h`; };
const kapitel = k => TAGE.herzen.filter(h => (S.freund[k] || 0) >= h).length;
const dorfFertig = () => Object.keys(DORF).every(k => dorfStufe(k) === 5);
function dorfZiel() {
  if (!dorfOffen()) return null;
  if (!S.dorfDa) return 'Neu: Reise ins Zuckerdorf und hilf beim Wiederaufbau';
  if (baumReif() >= TAGE.baumMax) return 'Der Wunderbaum im Zuckerdorf hängt voller Goldzucker';
  const b = baustelle(); if (b) return null;
  const k = Object.keys(DORF).filter(k => dorfStufe(k) < 5 && DORF[k].waren.every(a => S.gebacken[a])).sort((p, q) => dorfStufe(p) - dorfStufe(q))[0];
  if (k) return `Zuckerdorf: Bring Backwaren für ${{ cafe: 'das Café', muehle: 'die Mühle', bahnhof: 'den Bahnhof', bruecke: 'die Brücke', leuchtturm: 'den Leuchtturm', schloss: 'das Schloss' }[k]}, Phase ${dorfStufe(k) + 1} von 5`;
  const g = Object.keys(REZEPT).find(a => S.gebacken[a] && !goldStueck(a)); return g ? `Vergolde am Wunderbaum: ${REZEPT[g].name} (${goldPreis(g)} Goldzucker)` : null;
}
