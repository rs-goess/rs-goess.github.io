// Alle Aufträge der Reihe nach. pruefe(e, merk) liefert true, einen Hinweis oder nichts.
// e ist ein Ereignis aus dem Dorf (platzt, gehoert, echo, haus, show), merk ein leerer Zettel je Auftrag.

const gleich = (a, b) => a.length === b.length && a.every(x => b.includes(x));
function amHimmel(e, { farben, form, hoehe }) {
  if (e.art !== 'platzt' || e.typ === 'boeller') return;
  if (e.tief) return 'Das ist zu früh angestoßen. Ziel in den freien Himmel.';
  if (farben && !gleich(e.farben, farben)) return `Das war ${farbwort(e.farben)}. Gewünscht ist ${farbwort(farben)}.`;
  if (form && e.form !== form) return `Farbe stimmt! Aber die Form soll ${FORMEN[form]} sein.`;
  if (hoehe && e.hoehe !== hoehe) return `Fast! Die Höhe soll „${HOEHEN[hoehe]}“ sein.`;
  return true;
}
const WAND = 950;                                  // hier steht die Felswand und wirft den Schall zurück
const MUEHLE = { x: 928, y: 372 };
const sek = m => m / WERTE.schall;

const AUFTRAEGE = [
  // ---------- Dorffest ----------
  { text: 'Das Dorffest beginnt: Zeig eine rote Kugel am Himmel.', tipp: 'Welcher Stoff leuchtet rot? Probier es in der Werkstatt aus.', pruefe: e => amHimmel(e, { farben: ['Sr'], form: 'kugel' }) },
  { text: 'Ein Böller soll genau 680 m von der Eule entfernt knallen.', tipp: 'Der Schall schafft 340 m in jeder Sekunde. Die Striche am Boden helfen beim Messen.',
    pruefe: e => e.art !== 'gehoert' || e.typ !== 'boeller' ? undefined : Math.abs(e.weite - 680) <= 30 ? true : `Das waren ${Math.round(e.weite)} m. ${e.weite < 680 ? 'Weiter weg!' : 'Näher ran!'}` },
  { text: 'Alle wollen einen grünen Ring sehen, ganz hoch oben.', tipp: 'Höhe und Form stellst du in der Werkstatt ein.', pruefe: e => amHimmel(e, { farben: ['Ba'], form: 'ring', hoehe: 'hoch' }) },
  { text: 'Der Kirchturm ist baufällig. Leg ihn um!', tipp: 'Ein Böller auf den Boden daneben gräbt auch das Fundament weg.', heil: true, pruefe: e => e.art === 'haus' && e.name === 'Kirchturm' ? true : undefined },
  { text: 'Jetzt eine Palme in Blau und Weiß.', tipp: 'Was du zuerst einfüllst, leuchtet außen. Der Rest kommt nach innen.', pruefe: e => amHimmel(e, { farben: ['Cu', 'Mg'], form: 'palme' }) },
  { text: 'Eine Kugelbombe soll im Bogen fliegen und über dem Teich platzen.', tipp: 'Starte weit links vom Teich und zieh schräg. Die Kugelbombe fliegt eine Parabel.',
    pruefe: e => {
      if (e.art !== 'platzt' || e.typ !== 'kugelbombe') return;
      if (e.tief) return 'Zu früh angestoßen. Ziel steiler.';
      if (e.x < TEICH.l - 10 || e.x > TEICH.r + 10) return e.x < TEICH.l ? 'Zu kurz. Zieh schräger oder starte weiter rechts.' : 'Zu weit. Starte weiter links.';
      return Math.abs(e.x - e.startX) > 110 ? true : 'Über dem Teich, ja! Aber starte weiter weg, damit ein Bogen entsteht.';
    } },
  // ---------- Meisterprüfung ----------
  { text: 'Ein rotes Herz mit Glitzer, genau über dem Rathaus.', tipp: 'Das Rathaus ist das Haus mit der Uhr. Glitzer ist ein Effekt zum Einfüllen.',
    pruefe: e => { const erg = amHimmel(e, { farben: ['Sr'], form: 'herz' }); if (erg !== true) return erg; return !e.effekte.includes('glitzer') ? 'Schönes Herz! Es fehlt nur noch der Glitzer.' : Math.abs(e.x - 314) > 50 ? 'Schön, aber nicht über dem Rathaus.' : true; } },
  { text: 'Zwei Knalle von zwei Orten sollen gleichzeitig bei der Eule ankommen.', tipp: 'Die Orte müssen mindestens 150 m auseinander liegen. Welchen Böller zündest du zuerst?',
    pruefe: (e, merk) => {
      if (e.art !== 'gehoert') return;
      const vor = merk.vor, d = vor && e.zeit - vor.zeit; merk.vor = e;
      if (!vor || d > 4) return;
      if (d > .25) return `Sie kamen ${komma(d)} s nacheinander an. Der weiter entfernte muss früher los.`;
      return Math.abs(e.weite - vor.weite) >= 150 ? true : 'Gleichzeitig, ja! Aber die Orte liegen zu dicht beieinander.';
    } },
  { text: 'Echo! Zwischen Knall und Echo sollen genau 3 Sekunden liegen.', tipp: 'Die Felswand steht 880 m von der Eule entfernt. Das Echo läuft erst zur Wand und dann den ganzen Weg zurück.', echo: true,
    pruefe: e => e.art !== 'echo' || e.typ !== 'boeller' ? undefined : Math.abs(e.echo - 3) <= .18 ? true : `Das Echo kam ${komma(e.echo)} s nach dem Knall. ${e.echo < 3 ? 'Weiter weg von der Wand!' : 'Näher an die Wand!'}` },
  { text: 'Die Eule soll den Knall nach 2 s hören, die Mühle nach 1 s.', tipp: 'Rechne beide Entfernungen aus. Am Boden klappt es nicht, du musst nach oben.', ohr: MUEHLE,
    pruefe: e => {
      if (e.art !== 'gehoert') return;
      const a = sek(e.weite), b = sek(Math.hypot(e.x - MUEHLE.x, e.y - MUEHLE.y));
      return Math.abs(a - 2) <= .12 && Math.abs(b - 1) <= .13 ? true : `Eule ${komma(a)} s, Mühle ${komma(b)} s. Gesucht sind 2,0 s und 1,0 s.`;
    } },
  { text: 'Eine rote Rakete und eine grüne Kugelbombe sollen im selben Moment platzen.', tipp: 'Fülle beide in der Werkstatt. Dann miss: Wer braucht länger nach oben?',
    pruefe: (e, merk) => {
      if (e.art !== 'platzt' || e.typ === 'boeller') return;
      const soll = e.typ === 'rakete' ? 'Sr' : 'Ba';
      if (!gleich(e.farben, [soll])) return `Die ${TYPEN[e.typ]} soll ${stoff(soll).wort} sein.`;
      merk[e.typ] = e.zeit; if (merk.rakete === undefined || merk.kugelbombe === undefined) return;
      const d = merk.rakete - merk.kugelbombe; if (Math.abs(d) > 5) return;
      return Math.abs(d) <= .35 ? true : `Die ${d > 0 ? 'Rakete' : 'Kugelbombe'} kam ${komma(Math.abs(d))} s zu spät.`;
    } },
  { text: 'Es soll am Himmel platzen, genau 510 m von der Eule entfernt.', tipp: 'Nach wie vielen Sekunden muss der Knall ankommen? Schräg gemessen, nicht am Boden!',
    pruefe: e => e.art !== 'gehoert' || e.typ === 'boeller' || e.tief ? undefined : Math.abs(e.weite - 510) <= 22 ? true : `Das waren ${Math.round(e.weite)} m. ${e.weite < 510 ? 'Weiter weg!' : 'Näher ran!'}` },
  { text: 'Trommelschlag: Die Eule soll drei Knalle im Abstand von je 1 Sekunde hören.', tipp: 'Zähl gleichmäßig mit. Oder zünde alle drei zugleich an drei passenden Orten!',
    pruefe: (e, merk) => {
      if (e.art !== 'gehoert') return;
      const z = merk.zeiten ??= [], d = e.zeit - (z.at(-1) ?? -99);
      if (Math.abs(d - 1) > .25) { merk.zeiten = [e.zeit]; return d > 4 ? undefined : `Das waren ${komma(d)} s Abstand. Gesucht ist 1,0 s. Neuer Anfang!`; }
      z.push(e.zeit); return z.length >= 3 ? true : 'Passt! Weiter so.';
    } },
  { text: 'Wirf mit einem einzigen Schuss zwei Gebäude um, ohne Fantasie.', tipp: 'Ein Krater nimmt beiden Nachbarn den Halt. Mit „Dum Bum“ wird es kräftiger.', heil: true, pruefe: e => e.art === 'haus' && !e.magie && e.streich >= 2 ? true : undefined },
  { text: 'Schieß eine Kugelbombe über den Kirchturm. Sie soll über der Käserei platzen.', tipp: 'Die Käserei steht rechts vom Turm. Starte links von der Kirche.', heil: true,
    pruefe: e => {
      if (e.art !== 'platzt' || e.typ !== 'kugelbombe') return;
      if (e.startX > 392) return 'Starte links von der Kirche.';
      if (e.tief) return 'Angestoßen. Ziel steiler.';
      return e.x < 538 ? 'Zu kurz.' : e.x > 642 ? 'Zu weit.' : true;
    } },
  { text: 'Alle sechs Farben in einer Kugelbombe, und kein Haus darf wackeln.', tipp: 'Sechs Fächer, sechs Stoffe. Kracht etwas ein, bau das Dorf wieder auf.', heil: true,
    pruefe: e => e.art !== 'platzt' || e.typ !== 'kugelbombe' ? undefined : e.farben.length < 6 ? `Das waren erst ${e.farben.length} Farben.` : e.heil ? true : 'Alle Farben, aber das Dorf ist nicht mehr heil. Bau es auf und schieß höher.' },
  { text: 'Baue eine Show, die mit Rot, Weiß und Blau beginnt, in dieser Reihenfolge.', tipp: 'Unten auf „Show“ tippen, Raketen füllen und auf die Zeitleiste legen.',
    pruefe: e => e.art !== 'show' ? undefined : ['Sr', 'Mg', 'Cu'].every((s, i) => gleich(e.folge[i]?.farben ?? [], [s])) ? true : `Deine Show begann mit: ${e.folge.slice(0, 3).map(f => farbwort(f.farben)).join(', dann ')}.` },
  { text: 'Das große Finale: eine Show mit mindestens 80 Punkten Applaus.', tipp: 'Viele Farben, viele Formen, ein guter Takt und am Ende das Größte.',
    pruefe: e => e.art !== 'show' ? undefined : e.punkte >= 80 ? true : `${e.punkte} Punkte. Die Tafel nach der Show zeigt, was noch fehlt.` }
];
const FEST = 6;                                    // so viele Aufträge hat das Dorffest, danach kommt die Meisterprüfung

// Wenn alles geschafft ist, wünscht sich das Dorf immer wieder etwas Neues
function neuerWunsch() {
  const z = Phaser.Utils.Array.GetRandom, farben = Phaser.Utils.Array.Shuffle(STOFFE.map(s => s.id)).slice(0, z([1, 2, 2, 3])), form = z(['kugel', 'ring', 'palme', 'herz']), hoehe = z([null, 'mittel', 'hoch']);
  return { farben, form, hoehe };
}
function auftragJetzt() {
  if (AUFTRAEGE[Stand.auftrag]) return AUFTRAEGE[Stand.auftrag];
  const w = Stand.wunsch ??= neuerWunsch();
  return { text: `Wunsch aus dem Dorf: ${FORMEN[w.form]} in ${w.farben.map(i => stoff(i).wort).join(', ')}${w.hoehe ? `, Höhe ${w.hoehe}` : ''}.`, tipp: 'Oder zünde einfach, was du willst.', pruefe: e => amHimmel(e, w), wunsch: true };
}
