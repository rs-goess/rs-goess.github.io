/* Rhönschaf: schwarzer Kopf ohne Hörner, weiße Wolle, weiße Beine. Kommt als kleine Herde.
   Gezeichnet mit Blick nach rechts, Nullpunkt am Boden unter der Körpermitte. */
(function () {
  'use strict';
  const { P, B, S, auge, boden, baue, blinzeln, zuckt, zuf, SANFT } = Figur;
  const WOLLE = '#f3ecdc', WOLLE_S = '#e2d8c4', BEIN = '#f1eadb', BEIN_S = '#d8cfbe', KOPF = '#262224', KOPF_H = '#3a3436', HUF = '#4a413b', LOCKE = '#c3b69d';

  const locken = liste => liste.map(([x, y, g]) =>
    `<path d="M${x} ${y}c${4 * g} ${-11 * g} ${20 * g} ${-9 * g} ${18 * g} ${3 * g}c${-1 * g} ${8 * g} ${-12 * g} ${8 * g} ${-11 * g} ${1 * g}" fill="none" stroke="${LOCKE}" stroke-width="3" stroke-linecap="round"/>`).join('');

  function bein(saat, x, dunkel) {
    return S(B(saat), [[x - 17, -98], [x + 17, -98], [x + 14, -56], [x + 11, -26], [x + 14, -3], [x - 13, -3], [x - 11, -28], [x - 13, -58]], dunkel ? BEIN_S : BEIN, {
      innen: `<path d="M${x - 30} -17L${x + 30} -15V10H${x - 30}Z" fill="${HUF}"/><path d="M${x + 1} -16V4" stroke="#2c2622" stroke-width="2"/>`
    });
  }

  function zeichne() {
    const rumpf = B(201), hals = B(202), kopf = B(203), ohr = B(204), ohrF = B(205), kiefer = B(206), schwanz = B(209);
    rumpf.form(P.wolle(0, -146, 128, 78, rumpf.rnd, 17), WOLLE_S, { rand: 4, schatten: 1.3 });
    rumpf.form(P.wolle(-4, -158, 112, 60, rumpf.rnd, 15), WOLLE, {
      rand: 0, schatten: .35,
      innen: locken([[-84, -160, 1], [-46, -186, 1.1], [-40, -142, 1], [2, -168, 1.15], [40, -192, 1], [48, -146, 1.1], [-6, -126, .9], [-84, -128, .8], [80, -170, .9]])
    });
    hals.form(P.wolle(116, -205, 46, 56, hals.rnd, 12), WOLLE, { rand: 3.5, schatten: .8, innen: locken([[88, -196, 1], [108, -226, .95], [104, -168, .9]]) });
    /* Kopf: langer Nasenrücken, bis hinter die Ohren unbewollt */
    S(kopf, [[122, -246], [140, -274], [172, -278], [200, -258], [232, -232], [246, -212], [238, -194], [214, -188], [184, -194], [152, -202], [128, -218]], KOPF, {
      rand: 3.6, schatten: 1,
      innen: `<path d="${P.weich([[206, -236], [232, -236], [252, -214], [240, -188], [212, -186], [204, -206]], true)}" fill="${KOPF_H}"/>` +
        '<path d="M228 -220q7 -4 9 4" stroke="#8d8082" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M243 -203q-18 8 -38 -2" stroke="#8d8082" stroke-width="3" fill="none" stroke-linecap="round"/>'
    });
    const augen = auge(kopf, 179, -244, 14.5, { lid: KOPF });
    S(kiefer, [[190, -208], [214, -204], [238, -202], [232, -186], [210, -180], [190, -188]], KOPF_H, { schatten: .5 });
    const ohrform = [[150, -262], [134, -274], [108, -276], [82, -262], [90, -252], [116, -246], [140, -250]];
    S(ohr, ohrform, KOPF, { schatten: .9, innen: '<path d="M138 -261Q114 -270 94 -261Q116 -254 138 -258Z" fill="#6b5556"/>' });
    S(ohrF, Figur.schieb(ohrform, 18, -6), KOPF_H, { schatten: .6 });
    schwanz.form(P.wolle(-134, -138, 15, 36, schwanz.rnd, 9), WOLLE, { rand: 3, schatten: .7 });

    return [
      ...boden(160, 10),
      { name: 'beinHF', gelenk: [-62, -92], z: -3, bogen: bein(211, -62, true) },
      { name: 'beinVF', gelenk: [92, -92], z: -3, bogen: bein(212, 92, true) },
      { name: 'beinHN', gelenk: [-88, -92], z: -1, bogen: bein(213, -88) },
      { name: 'beinVN', gelenk: [64, -92], z: -1, bogen: bein(214, 64) },
      { name: 'rumpf', gelenk: [0, -120], z: 1, bogen: rumpf },
      { name: 'schwanz', an: 'rumpf', gelenk: [-124, -168], z: 1, bogen: schwanz },
      { name: 'hals', an: 'rumpf', gelenk: [92, -170], z: 2, bogen: hals },
      { name: 'kopf', an: 'hals', gelenk: [138, -236], z: 2, bogen: kopf },
      { name: 'ohrFL', an: 'kopf', gelenk: [164, -264], z: -1 },            /* L = Lage: Ohr hängt, Ohr selbst zuckt */
      { name: 'ohrF', an: 'ohrFL', gelenk: [164, -264], bogen: ohrF },
      { name: 'kiefer', an: 'kopf', gelenk: [188, -202], z: -1, bogen: kiefer },
      ...augen,
      { name: 'ohrL', an: 'kopf', gelenk: [146, -258], z: 4 },
      { name: 'ohr', an: 'ohrL', gelenk: [146, -258], bogen: ohr }
    ];
  }

  function schaf(teile, faktor) {
    const t = baue('rhoenschaf', teile, { faktor, hoch: 290, gang: { beine: { beinVN: 0, beinHF: 0, beinVF: 1, beinHN: 1 }, hals: 'hals' } }), k = t.teil;
    t.regungen = () => blinzeln(t, tl => {
      zuckt(tl, k.ohr, -16); zuckt(tl, k.ohrF, 12, '<0.1');
      tl.to(k.schwanz, { rotation: 11, duration: .16, repeat: 3, yoyo: true, ease: 'sine.inOut' }, '+=.6');
    });
    /* Fressen: erst senkt sich der Hals, der Kopf folgt, dann mahlt der Kiefer. */
    t.frisst = bissen => gsap.timeline(SANFT)
      .to(k.hals, { rotation: 44, duration: 1.1 }, 0)
      .to(k.kopf, { rotation: 12, duration: .9 }, .25)
      .to([k.ohrL, k.ohrFL], { rotation: -34, duration: .9 }, .35)
      .to(k.kiefer, { rotation: 11, duration: .17, repeat: bissen * 2 - 1, yoyo: true }, 1.2)
      .to(k.kopf, { y: '+=5', duration: .34, repeat: (bissen - 1) | 1, yoyo: true }, 1.2)
      .to(k.hals, { rotation: 0, duration: 1.2 }, '>0.1')
      .to(k.kopf, { rotation: 0, duration: 1 }, '<0.2')
      .to([k.ohrL, k.ohrFL], { rotation: 0, duration: 1 }, '<');
    /* Schauen und wiederkäuen */
    t.schaut = () => gsap.timeline(SANFT)
      .to(k.kopf, { rotation: -7, duration: .6 })
      .to(k.kiefer, { rotation: 9, duration: .3, repeat: 7, yoyo: true }, '<0.3')
      .to(k.kopf, { rotation: 0, duration: .7 }, '+=.8');
    return t;
  }

  /* Jedes Schaf kommt einzeln. Wer schon da ist, frisst am Beet oder stellt sich vor der Schultür an. */
  let teile = null;
  const schlange = [null, null, null], TUER = [[1500, 748], [1436, 750], [1372, 749]];     /* Plätze in der Schlange */

  function neu(e) {
    const t = schaf(teile || (teile = zeichne()), [1, .95, .82, .98, .7][e.nr || 0]), k = t.teil;   /* das dritte ist noch jung */
    let sitz = 'beet', warte = 0;
    const raus = () => { const i = schlange.indexOf(t); if (i >= 0) schlange[i] = null; };
    t.raeumAuf = raus;
    const hin = t.hin;
    t.hin = () => { raus(); sitz = 'beet'; hin(); };
    const umweg = () => t.ort.y < 860 ? [[1404, 800], [1404, 900]] : [];
    const drehe = blick => gsap.timeline().add(t.wende(blick, .25));

    /* Frisst an seiner Staude. Die wird kürzer und wächst langsam nach. */
    const frass = () => {
      const p = Buehne.lagen['staude' + e.staude], bissen = 4 + Math.floor(Math.random() * 4), tl = gsap.timeline().add(t.frisst(bissen), 0);
      if (p) tl.add(() => { gsap.killTweensOf(p); gsap.timeline().to(p, { scaleY: .5, duration: bissen * .34, ease: 'steps(4)' }).to(p, { scaleY: 1, duration: 50, ease: 'sine.in' }); }, 1.3);
      return tl;
    };
    const anstellen = () => {
      const i = schlange.indexOf(null), z = TUER[i]; schlange[i] = t; sitz = 'tuer'; warte = 5 + Math.floor(Math.random() * 6);
      const um = t.ort.x < 1380 ? [[1140, 972], [1396, 925], [1404, 800], z] : [[1404, 880], [1404, 790], z];
      return gsap.timeline().add(t.pfad(um, { tempo: 120 })).add(drehe(1), '>');
    };
    const warten = () => { warte--; return Math.random() < .5 ? t.schaut() : gsap.timeline(SANFT).to(k.hals, { rotation: -8, duration: .7 }).to(k.hals, { rotation: 0, duration: .8 }, '+=1.6'); };
    const zurueck = () => {
      const b = t.platz; raus(); sitz = 'beet';
      const um = b.x > 1380 ? [[1404, 800], [1404, 890], [b.x, b.y]] : [[1404, 800], [1392, 930], [1140, 985], [b.x, b.y]];
      return gsap.timeline().add(t.pfad(um, { tempo: 115 })).add(drehe(b.blick || 1), '>.1');
    };
    t.taten = { frass, anstellen, warten, zurueck, schaut: t.schaut };
    t.starte = function () {
      const weiter = () => {
        let was;
        if (sitz === 'tuer') was = warte <= 0 ? zurueck : warten;
        else was = !Figur.RUHIG && Math.random() < (schlange.some(Boolean) ? .3 : .12) && schlange.includes(null) ? anstellen : Math.random() < .68 ? frass : t.schaut;
        t.akt = gsap.timeline({ onComplete: weiter }).add(was(), zuf(.6, 2.6));
      };
      weiter();
    };
    t.kommt = () => {
      const p = t.platz, x = t.rand('links'); Object.assign(t.ort, { x, y: 962, blick: 1, h: 0 }); t.sofortRuhig();
      const um = p.x > 1380 ? [[1240, 984], [p.x, p.y]] : [[p.x - 260, p.y + 16], [p.x, p.y]];
      return gsap.timeline().add(t.pfad(um, { tempo: 150, schritt: 122 })).add(drehe(p.blick || 1), '>.1');
    };
    t.geht = () => { const u = umweg(); raus(); return gsap.timeline().add(t.ruhig(.4)).add(t.pfad([...u, [t.rand('links') - 40, 990]], { tempo: 150, schritt: 122 })); };
    /* Flucht: im Trab davon */
    t.flieht = () => { const u = umweg(); raus(); return gsap.timeline().add(t.ruhig(.2)).add(t.pfad([...u, [t.rand('links') - 60, 985]], { tempo: 560, schritt: 190, weite: 25, hub: 13, wipp: 11, ramp: .35 })); };
    return t;
  }

  Tiere.rhoenschaf = { name: 'Rhönschaf', neu };
})();
