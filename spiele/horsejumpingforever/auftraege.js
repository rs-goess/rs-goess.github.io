// Aufträge: immer drei, sie zählen je Ritt. Ein erledigter Auftrag zahlt sofort und wird vor dem nächsten Ritt ersetzt.
// Jede Sorte wird bei jedem Mal eine Stufe schwerer (Stand.stufen). wert(S, platz) = Fortschritt im laufenden Ritt.

const imRennen = (S, platz, id) => platz && (!id || S.rennen.id === id);
const AUFTRAEGE = [
  { id: 'serie', ziele: [5, 8, 12, 18, 25], lohn: [300, 600, 1000, 1800, 3000], text: n => `${n} perfekte Sprünge in Folge`, wert: S => S.bestSerie },
  { id: 'perfekt', ziele: [12, 20, 35, 55, 80], lohn: [300, 600, 1000, 1800, 3000], text: n => `${n} perfekte Sprünge in einem Ritt`, wert: S => S.perfekte },
  { id: 'muenzen', ziele: [800, 1800, 3500, 6000, 9000], lohn: [300, 500, 900, 1500, 2500], text: n => `Sammle ${zahl(n)} Münzen in einem Ritt`, wert: S => S.verdient },
  { id: 'weit', ziele: [20, 35, 55, 85, 115], lohn: [400, 700, 1200, 2200, 3500], text: n => `Schaffe ${n} Reihen im Forever`, wert: S => S.rennen.reihen ? 0 : S.weite },
  { id: 'heil', ziele: [1, 1, 1], lohn: [600, 1200, 2500], text: (n, st) => ['Ein Rennen ohne Abwurf', 'Großer Preis ohne Abwurf', 'Großer Preis: ohne Abwurf aufs Treppchen'][st], wert: (S, p) => imRennen(S, p, ['', 'gross', 'gross'][stufeVon('heil')]) && !S.abwuerfe && S.spruenge && (stufeVon('heil') < 2 || p <= 3) ? 1 : 0 },
  { id: 'sieg', ziele: [1, 1, 1], lohn: [600, 1500, 3000], text: (n, st) => ['Gewinne ein Rennen', 'Unter die ersten zwei im Großen Preis', 'Gewinne den Großen Preis'][st], wert: (S, p) => imRennen(S, p, ['', 'gross', 'gross'][stufeVon('sieg')]) && p <= [1, 2, 1][stufeVon('sieg')] ? 1 : 0 },
  { id: 'moehre', ziele: [2, 4, 7], lohn: [300, 600, 1200], text: n => `Überspringe ${n} Möhrenhindernisse`, wert: S => S.sauber.moehren || 0 },
  { id: 'wasser', ziele: [2, 4, 7], lohn: [300, 600, 1200], text: n => `Überspringe ${n} Wassergräben`, wert: S => (S.sauber.graben || 0) + (S.sauber.breit || 0) },
  { id: 'pink', ziele: [15, 30, 60], lohn: [300, 600, 1200], text: n => `Sammle ${n} pinke Münzen`, wert: S => S.farben[2] },
  { id: 'tuerkis', ziele: [15, 30, 60], lohn: [300, 600, 1200], text: n => `Sammle ${n} türkise Münzen`, wert: S => S.farben[0] }
];
const auftragArt = id => AUFTRAEGE.find(a => a.id === id);
const stufeVon = id => Math.min(Stand.stufen[id] || 0, auftragArt(id).ziele.length - 1);
// Stufe steht im Auftrag selbst, damit ein erledigter nicht nachträglich schwerer aussieht
const auftragVon = A => { const a = auftragArt(A.id); return { text: a.text(a.ziele[A.st], A.st), ziel: a.ziele[A.st], lohn: a.lohn[A.st] }; };

function neuerAuftrag(ohne) {
  const frei = AUFTRAEGE.filter(a => !ohne.includes(a.id)), id = Phaser.Utils.Array.GetRandom(frei).id;
  return { id, st: stufeVon(id) };
}
function auftraegeNeu() {                          // Lücken und Erledigtes ersetzen, alter Fortschritt beginnt neu
  let L = Stand.auftraege.filter(A => auftragArt(A.id));
  const waren = L.map(A => A.id);
  L = L.map(A => A.fertig ? null : { id: A.id, st: A.st });
  if (!waren.length) L = [{ id: 'serie', st: stufeVon('serie') }, { id: 'pink', st: stufeVon('pink') }, { id: 'sieg', st: stufeVon('sieg') }];   // die ersten drei passen für Anfänger
  Stand.auftraege = L.map(A => A || (A = neuerAuftrag(waren), waren.push(A.id), A)); sichern();
}
function auftragTauschen(i) {
  Stand.auftraege[i] = neuerAuftrag(Stand.auftraege.map(A => A.id)); Stand.tausch = false; sichern();
}
function auftraegePruefen(S, platz = 0) {
  for (const A of Stand.auftraege) {
    if (A.fertig) continue;
    const D = auftragVon(A); A.war = Math.max(A.war || 0, auftragArt(A.id).wert(S, platz));
    if (A.war < D.ziel) continue;
    A.fertig = true; Stand.stufen[A.id] = (Stand.stufen[A.id] || 0) + 1; Stand.muenzen += D.lohn;
    if (S.modus !== 'ende') meldungen.push({ kopf: 'Auftrag erledigt!', text: `${D.text}. ${zahl(D.lohn)} Münzen` });
    if (++Stand.auftragZahl >= 20) erfolg('auftrag');
    sichern();
  }
}
