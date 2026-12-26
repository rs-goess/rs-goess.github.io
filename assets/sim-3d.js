/* Räumliche Teile für die Simulationen (Stand 26.12.2026). Nach assets/sim.js und assets/sim-em.js laden, nutzt assets/three/.
   D3.start(…) statt SIM.start(…). Ein räumlicher Teil wird mit D3.teil({ … }) angelegt und hat statt bild():
     kamera: { ziel: [x, y, z], ab: Abstand, az: Drehung in Grad, el: Höhe in Grad }
     baue(szene, T): einmal die Gegenstände anlegen (T = three.js)
     stelle(T): vor jedem Bild alles auf den aktuellen Stand bringen
     ueber(p): Beschriftung als SVG-Text; p([x, y, z]) gibt den Bildpunkt [x, y]
   Ziehen dreht die Ansicht. Räume: x nach rechts, y nach oben, z zum Betrachter hin. */
var D3 = (function () {
  'use strict';
  var T = null, stand = 0, ren, cam, canvas, akt = null, letzt = null, GRAU = '#8A949C';
  var stil = document.createElement('style');
  stil.textContent = '#stage canvas{position:absolute;left:0;top:0;width:100%;border-radius:12px;pointer-events:none}#stage svg{position:relative;z-index:1}.halo{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}';
  document.head.appendChild(stil);
  function lade() {
    if (stand) return; stand = 1;
    import(new URL('../assets/three/three.module.min.js', document.baseURI).href).then(function (m) {
      ren = new m.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      T = m; cam = new T.PerspectiveCamera(30, 1.8, 0.1, 100); stand = 2; SIM.neu();
    }).catch(function () { stand = 3; SIM.neu(); });
  }
  function punkt(v) { var q = new T.Vector3(v[0], v[1], v[2]).project(cam); return [(q.x + 1) * 380, (1 - q.y) * akt.h / 2]; }
  function teil(o) {
    var k = o.kamera, zieh = o.zieh;
    o.k = { az: k.az, el: k.el }; o.drei = true;
    o.bild = function () {
      akt = o; lade();
      if (stand !== 2) return SIM.text(380, o.h / 2, stand === 3 ? 'Dein Browser kann das räumliche Bild leider nicht zeigen.' : 'Das räumliche Bild wird geladen …', 'lbl');
      canvas.hidden = false;
      if (!o.szene) {
        o.szene = new T.Scene(); o.szene.add(new T.HemisphereLight('#ffffff', '#b9c4cc', 2.4));
        var l = new T.DirectionalLight('#ffffff', 2.2); l.position.set(3, 6, 5); o.szene.add(l); o.baue(o.szene, T);
      }
      var svg = document.querySelector('#svg'), w = svg.clientWidth || 760, h = Math.round(w * o.h / 760), pr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas._w !== w || canvas._h !== h) { ren.setPixelRatio(pr); ren.setSize(w, h, false); canvas.style.height = h + 'px'; canvas._w = w; canvas._h = h; }
      var a = o.k.az * Math.PI / 180, e = o.k.el * Math.PI / 180, ab = k.ab;
      cam.aspect = 760 / o.h; cam.updateProjectionMatrix();
      cam.position.set(k.ziel[0] + ab * Math.sin(a) * Math.cos(e), k.ziel[1] + ab * Math.sin(e), k.ziel[2] + ab * Math.cos(a) * Math.cos(e));
      cam.lookAt(k.ziel[0], k.ziel[1], k.ziel[2]); cam.updateMatrixWorld();
      o.stelle(T); ren.render(o.szene, cam);
      return '<rect data-zieh="kamera" x="0" y="0" width="760" height="' + o.h + '" fill="transparent"' + (window.innerWidth < 600 ? ' style="touch-action:pan-y"' : '') + '/>' + o.ueber(punkt);
    };
    o.zieh = function (n, x, y) {
      if (n !== 'kamera') return zieh && zieh(n, x, y);
      if (letzt) { o.k.az -= (x - letzt[0]) * 0.4; o.k.el = SIM.clamp(o.k.el + (y - letzt[1]) * 0.35, k.elMin === undefined ? -25 : k.elMin, 89); }
      letzt = [x, y];
    };
    return o;
  }
  function start(c) {
    c.teile.forEach(function (t) { if (!t.drei) { var b = t.bild; t.bild = function () { canvas.hidden = true; return b(); }; } });
    canvas = document.createElement('canvas'); canvas.hidden = true;
    SIM.start(c);
    document.querySelector('#stage').prepend(canvas);
    document.querySelector('#svg').addEventListener('pointerdown', function () { letzt = null; }, true);
    window.addEventListener('resize', function () { SIM.neu(); });
  }
  /* Knöpfe für feste Blickrichtungen: [[Text, Drehung, Höhe], …] */
  function ansichten(gib, liste) {
    return { html: '<span class="lab">Blick (oder im Bild ziehen)</span><span class="seg">' + liste.map(function (l, i) { return '<button type="button" data-i="' + i + '">' + l[0] + '</button>'; }).join('') + '</span>',
      an: function (e) { e.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var l = liste[+b.dataset.i]; gib().k.az = l[1]; gib().k.el = l[2]; SIM.neu(); }; }); },
      neu: function (e) { e.querySelectorAll('button').forEach(function (b) { var l = liste[+b.dataset.i], an = Math.abs(gib().k.az - l[1]) < 0.5 && Math.abs(gib().k.el - l[2]) < 0.5; b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); }); } };
  }
  /* ---------- Bausteine ---------- */
  var V = function (a) { return new T.Vector3(a[0], a[1], a[2]); };
  var mat = function (f, mehr) { return new T.MeshStandardMaterial(Object.assign({ color: f, roughness: 0.55, metalness: 0.1 }, mehr)); };
  var glas = function (f, d) { return new T.MeshStandardMaterial({ color: f, transparent: true, opacity: d, roughness: 0.2, depthWrite: false }); };
  var mesh = function (g, m, pos) { var o = new T.Mesh(g, m); if (pos) o.position.set(pos[0], pos[1], pos[2]); return o; };
  var quader = function (b, h, t, m, pos) { return mesh(new T.BoxGeometry(b, h, t), m, pos); };
  var kurve = function (pts, zu, sp) { return new T.CatmullRomCurve3(pts.map(V), !!zu, 'catmullrom', sp === undefined ? 0.5 : sp); };
  var rohr = function (c, r, m, n, seiten) { return mesh(new T.TubeGeometry(c, n || 60, r, seiten || 8, c.closed), m); };
  /* Zylinder zwischen zwei Punkten */
  var stab = function (a, b, r, m, n) {
    var A = V(a), B = V(b), o = mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), n || 20), m);
    o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o;
  };
  var kapsel = function (a, b, r, m) { var g = new T.Group(); g.add(stab(a, b, r, m)); [a, b].forEach(function (q) { g.add(mesh(new T.SphereGeometry(r, 18, 12), m, q)); }); return g; };
  /* Pfeil, der sich mit .setze(von, nach) verändern lässt */
  var pfeil = function (farbe, r) {
    var m = new T.MeshBasicMaterial({ color: farbe }), g = new T.Group(), s = mesh(new T.CylinderGeometry(r, r, 1, 14), m), k = mesh(new T.ConeGeometry(r * 2.6, r * 6, 18), m);
    g.add(s, k);
    g.setze = function (a, b) {
      var A = V(a), d = V(b).sub(A), l = d.length(); g.visible = l > 0.02; if (!g.visible) return;
      var kl = Math.min(r * 6, l * 0.6); g.position.copy(A); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      s.scale.y = l - kl; s.position.y = (l - kl) / 2; k.scale.y = kl / (r * 6); k.position.y = l - kl / 2;
    };
    return g;
  };
  /* Feldlinie mit Pfeilspitzen an den Stellen an (0 bis 1); rueck dreht die Richtung um */
  var feldlinie = function (pts, zu, an, rueck, r) {
    var c = kurve(pts, zu), g = new T.Group(), m = new T.MeshBasicMaterial({ color: GRAU }); r = r || 0.018;
    g.add(rohr(c, r, m, Math.min(160, pts.length * 2), 6));
    (an || [0.5]).forEach(function (u) { var k = mesh(new T.ConeGeometry(r * 4, r * 12, 12), m), t = c.getTangentAt(u); k.position.copy(c.getPointAt(u)); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), rueck ? t.negate() : t); g.add(k); });
    return g;
  };
  /* Kompassnadel, Nordpol rot, zeigt mit .richte([x, y, z]) in Feldrichtung */
  var nadel = function (l) {
    var g = new T.Group();
    [['#D8433B', 1], ['#3E9B57', -1]].forEach(function (q) { var k = mesh(new T.ConeGeometry(l * 0.17, l / 2, 4), mat(q[0])); k.rotation.z = -q[1] * Math.PI / 2; k.position.x = q[1] * l / 4; k.scale.z = 0.45; g.add(k); });
    g.richte = function (v) { g.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), V(v).normalize()); };
    return g;
  };
  /* Elektronen auf einer Kurve: .stelle(Weg) schiebt sie weiter (Weg in Raumeinheiten, negativ = rückwärts) */
  var elektronen = function (c, abstand, r) {
    var l = c.getLength(), n = Math.max(1, Math.round(l / abstand)), g = new T.InstancedMesh(new T.SphereGeometry(r, 12, 8), mat('#8FD3F4', { emissive: '#2F8FC4', emissiveIntensity: 0.45 }), n), M = new T.Matrix4();
    g.frustumCulled = false; c.arcLengthDivisions = Math.max(200, n * 8); c.updateArcLengths();
    g.stelle = function (weg) { for (var i = 0; i < n; i++) { var u = (((i + weg / abstand) / n) % 1 + 1) % 1, q = c.getPointAt(u); M.makeTranslation(q.x, q.y, q.z); g.setMatrixAt(i, M); } g.instanceMatrix.needsUpdate = true; };
    g.stelle(0); return g;
  };
  /* Linke Faust um die y-Achse: Daumen nach +y, Finger umschließen einen Zylinder mit Radius R */
  var faust = function (R) {
    var g = new T.Group(), h = mat('#F2C9A0', { roughness: 0.8 }), y = [0.4, 0.13, -0.14, -0.4], f = 0.145;
    y.forEach(function (q, i) {
      var pts = [], lang = [4.0, 4.3, 4.1, 3.6][i] * Math.min(1, 0.75 / R + 0.35); for (var t = 0; t <= 24; t++) { var w = lang * t / 24; pts.push([R * Math.cos(w), q, R * Math.sin(w)]); }
      g.add(rohr(kurve(pts), f, h, 40, 12), mesh(new T.SphereGeometry(f, 14, 10), h, pts[24]), kapsel([R, q, 0], [R + 0.05, q * 0.9, -0.95], f, h));
    });
    g.add(quader(0.2, 0.86, 0.95, h, [R + 0.03, 0, -0.45]), kapsel([R + 0.05, 0, -0.95], [R + 0.08, 0, -1.4], 0.36, h), kapsel([R + 0.08, 0, -1.55], [R + 0.1, 0, -2.3], 0.44, mat('#0E7490')));
    g.add(kapsel([R + 0.02, 0.3, -0.75], [R - 0.05, 0.72, -0.3], 0.18, h), kapsel([R - 0.05, 0.72, -0.3], [R - 0.12, 1.35, -0.18], 0.16, h));
    return g;
  };
  var leeren = function (g) { while (g.children.length) { var c = g.children[0]; g.remove(c); c.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); } };
  /* Beschriftung mit weißem Rand */
  var wort = function (q, s, cls, anker) { return SIM.text(q[0], q[1], s, 'halo ' + (cls || 'lbl'), anker); };
  return { start: start, teil: teil, ansichten: ansichten, V: V, mat: mat, glas: glas, mesh: mesh, quader: quader, kurve: kurve, rohr: rohr, stab: stab, kapsel: kapsel, pfeil: pfeil, feldlinie: feldlinie, nadel: nadel, elektronen: elektronen, faust: faust, leeren: leeren, wort: wort };
})();
