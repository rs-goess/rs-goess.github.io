/* Spiel: entscheidet, wer wann kommt, wann es zu laut ist und wer flieht.
   takt(dt, pegel) wird zehnmal in der Sekunde aufgerufen. Alle Zeiten in Sekunden. */
(function () {
  'use strict';
  const zuf = Figur.zuf, RUHIG = Figur.RUHIG;

  /* Feste Zeiten. Was die Lehrkraft einstellen kann, steht unten in s. */
  const ZEIT = {
    halten: .3,          // Sprechpausen unter 0,3 s zählen noch als laut
    innehalten: 1.6,     // so lange stehen alle still, bevor das erste Tier flieht
    beruhigt: 1.2,       // so lange muss es leiser sein, dann bleiben die übrigen da
    klarAb: 5,           // so lange muss es leise sein, bis wieder Tiere kommen
    flucht: [.5, 1.3]    // Abstand zwischen zwei Fluchten
  };

  function neu(level, o) {
    const bau = level.tiere.map(e => {
      const t = Tiere[e.art].neu(e);
      if (e.platz) t.platz = e.platz;
      if (e.klein) { t.faktor *= e.klein; t.stelle(); }            // Jungtier
      if (e.selten && t.glanz !== false) Effekt.schimmer(t);
      return { e, t, name: Tiere[e.art].name, ort: 'weg', seit: 0, starr: false };
    });
    const traktor = level.feldweg && Traktor.neu(level.feldweg);
    /* Einstellbar: ziel = Grenze 0–100, erstes / abstand in s, hoechstens = Tiere zugleich, fluchtAb = s Dauerlärm */
    const s = { bau, phase: 'klar', ziel: 42, erstes: 15, abstand: 30, hoechstens: bau.length, fluchtAb: 4, schilder: true, probe: false, laeuft: false };
    let reihe, laerm, stille, spitze, spitzeBis, uhr, dauerRuhe, besuchUhr, rueckUhr, fluchtUhr, traktorUhr, zuletztWeg, fluechtlinge, gewarnt, genannt;
    const etwa = v => zuf(v * .85, v * 1.15);

    /* ---------- Auftritt, Bleiben, Abgang ---------- */
    const los = (b, tl, danach) => { b.t.akt = gsap.timeline({ onComplete: danach }).add(tl); };
    const blende = (b, an) => gsap.timeline().to(b.t.el, { opacity: an ? 1 : 0, duration: 1.4, ease: 'sine.inOut' });
    const glanz = (b, an) => { if (b.t.schimmer) b.t.schimmer.paused(!an); };
    const weg = b => { b.t.halt(); b.t.zeige(false); gsap.set(b.t.el, { opacity: 1 }); Effekt.ohneAusruf(b.t, true); glanz(b, false); b.starr = false; b.ort = 'weg'; };

    function komm(b) {
      b.t.halt(); b.ort = 'kommt'; b.seit = uhr; glanz(b, true);
      const da = () => {
        b.ort = 'da'; b.t.lebe(); b.t.starte();
        /* Namensschild nur beim ersten Besuch einer Art */
        if (!genannt.has(b.name) && (!level.sichtbar || level.sichtbar(b))) { genannt.add(b.name); if (s.schilder) o.schild(b); }
      };
      b.t.hin();
      if (RUHIG) { gsap.set(b.t.el, { opacity: 0 }); b.t.zeige(true); los(b, blende(b, true), da); return; }
      const tl = b.t.kommt(); b.t.zeige(true); b.t.lebe();
      los(b, tl, da);
    }
    function geh(b) {
      b.t.halt(); b.ort = 'geht'; zuletztWeg = b;
      los(b, RUHIG ? blende(b, false) : b.t.geht(), () => weg(b));
    }
    function flieh(b) {
      b.t.halt(); b.ort = 'flieht'; b.starr = false; Effekt.ohneAusruf(b.t);
      const bleibt = b.t.bleibt;
      fluechtlinge.push(b);
      los(b, RUHIG && !bleibt ? blende(b, false) : b.t.flieht(), () => { if (bleibt) b.ort = 'versteckt'; else weg(b); });
    }
    function zurueck(b) {
      if (b.ort === 'versteckt') { b.t.halt(); b.ort = 'kommt'; b.seit = uhr; los(b, b.t.taut(), () => { b.ort = 'da'; b.t.lebe(); b.t.starte(); }); }
      else komm(b);
    }

    /* ---------- Zu laut: alle halten mitten in der Bewegung inne ---------- */
    const hier = () => bau.filter(b => b.ort === 'da' || b.ort === 'kommt');
    function warne() {
      gewarnt = true; fluchtUhr = ZEIT.innehalten;
      hier().forEach(b => {
        /* Wer gerade fliegt, kann nicht stehen bleiben und trägt nur das Zeichen. */
        const luft = b.t.kreist || (b.t.fliegt ? b.t.fliegt() : b.t.ort.h > 26);
        b.starr = true; if (b.t.akt && !luft) b.t.akt.pause();
        Effekt.ausruf(b.t, zuf(0, .22));
      });
    }
    function entspanne() {
      gewarnt = false;
      bau.forEach(b => { if (!b.starr) return; b.starr = false; Effekt.ohneAusruf(b.t); if (b.t.akt) b.t.akt.resume(); });
    }

    /* ---------- Wer kommt als Nächstes? Immer genau ein Tier. ---------- */
    const auf = () => bau.filter(b => b.ort !== 'weg' && b.ort !== 'geht');
    function mische() {
      const [erstes, ...rest] = bau.filter(b => !b.e.geduld);
      if (s.probe) return [erstes, ...rest, ...bau.filter(b => b.e.geduld)];
      rest.sort(() => Math.random() - .5);
      const alle = [erstes, ...rest.filter(b => !b.e.selten)];
      /* Seltene verstecken sich irgendwo in der Reihe, aber nie unter den ersten fünf. */
      rest.filter(b => b.e.selten).forEach(b => alle.splice(5 + Math.floor(Math.random() * (alle.length - 4)), 0, b));
      return alle;
    }
    function naechstes() {
      const geduldig = bau.find(b => b.e.geduld && b.ort === 'weg' && dauerRuhe >= b.e.geduld[s.abstand <= 90 ? 0 : 1] * 60);
      if (geduldig) return geduldig;
      /* Rundum-Welten suchen selbst aus, damit neue Gäste dort auftauchen, wo man gerade hinschaut. */
      if (level.waehle) return level.waehle(bau.filter(b => b.ort === 'weg' && !fluechtlinge.includes(b) && (!b.e.geduld || s.probe && bau.every(x => x.e.geduld || x.ort !== 'weg')) && b !== zuletztWeg && (!b.e.selten || uhr > 90 && Math.random() < .3 || s.probe)));
      while (reihe.length && reihe[0].ort !== 'weg') reihe.shift();
      if (reihe.length) return reihe.shift();
      const frei = bau.filter(b => b.ort === 'weg' && !fluechtlinge.includes(b) && (!b.e.geduld || s.probe) && b !== zuletztWeg && (!b.e.selten || s.probe || Math.random() < .3));
      return frei[Math.floor(Math.random() * frei.length)];
    }
    function besuch() {
      const b = naechstes();
      /* Ist der Hof voll, zieht zuerst das Tier weiter, das am längsten da war. */
      if (b && auf().length >= s.hoechstens) {
        const alt = bau.filter(x => x.ort === 'da' && !x.e.geduld).sort((x, y) => x.seit - y.seit)[0];
        if (alt) geh(alt);
      }
      if (b) komm(b);
      return b;
    }

    /* ---------- Takt: Lautstärke auswerten ---------- */
    function takt(dt, pegel) {
      if (!s.laeuft) return;
      uhr += dt;
      if (level.takt) level.takt(dt, s, spitze > s.ziel, pegel);
      if (pegel >= spitze || uhr > spitzeBis) { spitze = pegel; spitzeBis = uhr + ZEIT.halten; }
      const laut = spitze > s.ziel;
      s.laut = laut;
      /* Ein Knall füllt das Lärmkonto nur ein wenig, Dauerlärm füllt es ganz. */
      laerm = Math.max(0, Math.min(s.fluchtAb + .5, laerm + (laut ? dt : -dt * .6)));
      stille = laut ? 0 : stille + dt;
      if (traktor && (traktorUhr -= dt) <= 0) { traktor.faehrt(); traktorUhr = zuf(130, 240); }

      if (s.phase === 'klar') {
        if (laerm >= s.fluchtAb) { s.phase = 'laut'; dauerRuhe = 0; warne(); return; }
        if (laut) return;
        dauerRuhe += dt;
        /* Immer nur ein Tier zur selben Zeit unterwegs auf den Hof */
        if (bau.some(b => b.ort === 'kommt' && uhr - b.seit < 15)) { rueckUhr = Math.max(.5, rueckUhr - dt); besuchUhr = Math.max(.5, besuchUhr - dt); return; }
        if (fluechtlinge.length) {
          if ((rueckUhr -= dt) > 0) return;
          const b = fluechtlinge[0];
          if (b.ort === 'flieht') return;             // ist noch unterwegs
          fluechtlinge.shift(); zurueck(b);
          /* Rückkehrer kommen schneller als neue Tiere, aber auch einzeln. */
          rueckUhr = etwa(Math.max(5, Math.min(25, s.abstand * .3)));
        } else if ((besuchUhr -= dt) <= 0) {
          besuch(); besuchUhr = etwa(s.abstand);
        }
      } else {
        if (stille >= ZEIT.klarAb) {
          s.phase = 'klar'; laerm = 0; entspanne();
          /* Sie trauen sich langsam zurück: wer sich versteckt hat zuerst, dann die übrigen. */
          fluechtlinge.sort((a, b) => (b.t.bleibt ? 1 : 0) - (a.t.bleibt ? 1 : 0));
          rueckUhr = zuf(4, 8); besuchUhr = Math.max(besuchUhr, etwa(s.erstes));
          return;
        }
        if (stille > ZEIT.beruhigt) { if (gewarnt) entspanne(); return; }   // wird es leiser, bleibt der Rest da
        if (!laut) return;
        if (!gewarnt) { warne(); return; }
        if ((fluchtUhr -= dt) <= 0) {
          let da = hier();
          if (level.sichtbar) { const im = da.filter(level.sichtbar, level); if (im.length) da = im; }
          /* Steht die Lärmquelle im Bild, fliehen zuerst die, die ihr am nächsten sind. */
          if (level.abstandZumLaerm) da = da.sort((a, b) => level.abstandZumLaerm(a) - level.abstandZumLaerm(b)).slice(0, 4);
          if (da.length) flieh(da[Math.floor(Math.random() * da.length)]);
          /* Je voller der Hof, desto schneller geht es. */
          fluchtUhr = zuf(...ZEIT.flucht) / Math.max(1, hier().length / 12);
        }
      }
    }

    function beginne() {
      bau.forEach(b => { weg(b); if (b.t.raeumAuf) b.t.raeumAuf(); });
      if (level.beginne) level.beginne();
      Object.values(Buehne.lagen).forEach(l => { if (/^staude|^laub/.test(l.dataset.id)) { gsap.killTweensOf(l); gsap.set(l, { scaleY: 1, rotation: 0 }); } });
      if (traktor) traktor.weg();
      genannt = new Set(); gewarnt = false;
      reihe = mische(); laerm = stille = spitze = spitzeBis = uhr = dauerRuhe = 0; fluechtlinge = []; zuletztWeg = null;
      besuchUhr = etwa(s.erstes); rueckUhr = 0; traktorUhr = zuf(25, 60); s.phase = 'klar'; s.laeuft = true; s.pause = false;
      gsap.globalTimeline.play();
    }
    const halte = an => { s.pause = an; s.laeuft = !an; if (an) gsap.globalTimeline.pause(); else gsap.globalTimeline.play(); };
    /* Wird der Abstand verkürzt, soll niemand mehr auf die alte Zeit warten. */
    s.neuerAbstand = () => { if (uhr) besuchUhr = Math.min(besuchUhr, etwa(s.abstand)); };
    s.zahl = () => bau.filter(b => b.ort === 'da').length;
    s.stand = () => ({ phase: s.phase, laut: !!s.laut, laerm: +laerm.toFixed(2), gewarnt, ruhe: Math.round(dauerRuhe), naechstes: Math.round(besuchUhr), hier: bau.filter(b => b.ort !== 'weg').map(b => b.e.art + ':' + b.ort + (b.starr ? '!' : '')) });
    return Object.assign(s, { takt, beginne, halte, besuch, komm, geh, flieh, zurueck, weg, warne, entspanne, traktor, ZEIT, art: n => bau.find(b => b.e.art === n) });
  }

  window.Spiel = { neu };
})();
