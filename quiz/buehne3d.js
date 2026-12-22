/* Live-Quiz: 3D-Winterbühne für Lobby, Rangliste und Siegerehrung (three.js aus assets/three/).
   Läuft nur am Beamer-Gerät und nur, wenn sie zu sehen ist; während der Fragen steht sie still.
   Bleibt sie nicht flüssig, spart sie von selbst: erst Auflösung, dann Schnee, zuletzt Standbild.
   Ohne Grafikkarte (oder mit „Effekte aus“) bleibt es beim gemalten Hintergrund aus quiz.css. */
window.Buehne = (function () {
  var T, renderer, scene, cam, el, laeuft = false, modus = '', t = 0, letzte = 0, raf = 0, stufe = 0, mess = [], tick = [], podest = null, bereit = null, warte = null, mond;
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, erzwinge = /[?&]3d=1/.test(location.search);
  var schnee, konfetti, ziel, blick;
  var KAM = { winter: [[0, 2.5, 11], [0, 2.9, 0]], podest: [[0, 3.1, 10.2], [0, 2.2, 0]] };

  function lade(canvas) {
    if (bereit) return bereit;
    el = canvas;
    bereit = import(new URL('../assets/three/three.module.min.js', document.baseURI).href).then(function (m) {
      T = m; renderer = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !erzwinge });
      baue(); addEventListener('resize', groesse); groesse(); return true;
    }).catch(function () { el.hidden = true; return false; });
    return bereit;
  }
  function groesse() {
    if (!renderer) return; var w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1.5, 1, .7, .7, .7][stufe])); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = cam.aspect < 1.2 ? 58 : 38; cam.updateProjectionMatrix();
    schnee.material.uniforms.gr.value = konfetti.material.uniforms.gr.value = h * renderer.getPixelRatio();
    if (!laeuft && modus) renderer.render(scene, cam);
  }
  function zufall(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  function baue() {
    var Z = zufall(77), himmel = new T.Color('#16264F');
    scene = new T.Scene(); scene.background = himmel; scene.fog = new T.Fog('#22376B', 13, 34);
    cam = new T.PerspectiveCamera(38, 1.6, .1, 80); ziel = new T.Vector3().fromArray(KAM.winter[0]); blick = new T.Vector3().fromArray(KAM.winter[1]); cam.position.copy(ziel); cam.lookAt(blick);
    scene.add(new T.HemisphereLight('#A9C4FF', '#2B3A6B', 1.7));
    var mondlicht = new T.DirectionalLight('#DCE7FF', 2.1); mondlicht.position.set(-6, 9, 6); scene.add(mondlicht);
    var warm = new T.PointLight('#FFB04A', 26, 12, 1.8); warm.position.set(4.4, 1.3, 2.6); scene.add(warm);
    tick.push(function () { warm.intensity = 26 + Math.sin(t * 7) * 1.6 + Math.sin(t * 11.3) * 1.2; });

    var hoehe = function (x, z) { var r = Math.hypot(x, z * .9); return Math.max(0, r - 4.5) * .07 + Math.sin(x * .55 + z * .3) * .22 * Math.min(1, r / 6) + Math.sin(z * .7 - x * .2) * .16 * Math.min(1, r / 6); };
    var g = new T.PlaneGeometry(60, 40, 64, 42); g.rotateX(-Math.PI / 2); var p = g.attributes.position;
    for (var i = 0; i < p.count; i++) p.setY(i, hoehe(p.getX(i), p.getZ(i) - 6) + Z() * .05);
    g.computeVertexNormals();
    var boden = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#E9F1FF', roughness: 1, flatShading: true })); boden.position.z = -6; scene.add(boden);

    mond = new T.Mesh(new T.CircleGeometry(1.25, 40), new T.MeshBasicMaterial({ color: '#FFF3CF', fog: false })); mond.position.set(9.6, 11.2, -24); scene.add(mond);
    var st = new Float32Array(180 * 3); for (i = 0; i < 180; i++) { st[i * 3] = (Z() - .5) * 60; st[i * 3 + 1] = 5 + Z() * 16; st[i * 3 + 2] = -28; }
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(st, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: '#DDE8FF', size: .09, fog: false })));

    /* Tannen: drei Kegel je Baum, alles in drei Zeichenaufrufen */
    var orte = []; for (i = 0; i < 46; i++) { var x = (Z() - .5) * 34, z = -3 - Z() * 15; if (Math.abs(x) < 4.6 && z > -8) x += x < 0 ? -5 : 5; orte.push([x, z, .75 + Z() * .85]); }
    orte.push([-6.2, .4, 1.5], [6.9, -.8, 1.45]);
    var M = new T.Matrix4(), q = new T.Quaternion(), gruen = new T.Color();
    [[1.05, 1.5, .95, '#2C6A5A'], [.8, 1.3, 1.75, '#347A66'], [.52, 1.1, 2.5, '#EAF3FF']].forEach(function (k) {
      var im = new T.InstancedMesh(new T.ConeGeometry(k[0], k[1], 7), new T.MeshStandardMaterial({ roughness: 1, flatShading: true }), orte.length);
      orte.forEach(function (o, n) { M.compose(new T.Vector3(o[0], hoehe(o[0], o[1]) + k[2] * o[2], o[1]), q.setFromAxisAngle(new T.Vector3(0, 1, 0), n), new T.Vector3(o[2], o[2], o[2])); im.setMatrixAt(n, M); im.setColorAt(n, gruen.set(k[3]).offsetHSL(0, 0, (n % 5 - 2) * .012)); });
      scene.add(im);
    });
    /* Lichterketten an den beiden vorderen Tannen */
    var F = ['#FFC94D', '#FF6B6B', '#6FD3FF', '#8CE88A'], L = [];
    orte.slice(-2).forEach(function (o) { for (var a = 0; a < 26; a++) { var u = a / 26, r = (1.02 - u * .72) * o[2], w = u * 15; L.push([o[0] + Math.cos(w) * r, hoehe(o[0], o[1]) + (.55 + u * 2.05) * o[2], o[1] + Math.sin(w) * r]); } });
    F.forEach(function (f, k) {
      var teil = L.filter(function (_, n) { return n % 4 === k; }), im = new T.InstancedMesh(new T.IcosahedronGeometry(.075, 1), new T.MeshBasicMaterial({ color: f }), teil.length), basis = new T.Color(f);
      teil.forEach(function (o, n) { M.makeTranslation(o[0], o[1], o[2]); im.setMatrixAt(n, M); }); scene.add(im);
      tick.push(function () { im.material.color.copy(basis).multiplyScalar(.62 + .38 * Math.sin(t * 2.2 + k * 1.57)); });
    });

    scene.add(schneemann(hoehe)); laterne(hoehe);

    /* Schnee und Konfetti fallen im Shader, das kostet den Prozessor nichts */
    schnee = punkte(900, 'attribute vec4 a; uniform float t, gr; varying float s; void main(){ vec3 p = position; p.y = mod(p.y - t*(.5+a.x*.7), 11.); p.x += sin(t*.6+a.y*6.28)*.5; vec4 m = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = gr*(.035+a.z*.05)/-m.z; s = .55+a.w*.45; }',
      'varying float s; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(1.,1.,1.,s*smoothstep(.5,.15,d)); }', function (k) { return [(Z() - .5) * 26, Z() * 11, 7 - Z() * 20]; });
    konfetti = punkte(420, 'attribute vec4 a; uniform float t, gr; varying vec3 c; varying float w; void main(){ vec3 p = position; float z = t*(.75+a.x*.5); p.x += (a.y-.5)*7.*(1.-exp(-z*1.6)); p.y += 5.4*(1.-exp(-z*1.9))-z*z*.42+a.z*1.6; p.x += sin(z*3.+a.w*20.)*.18; vec4 m = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = gr*.13/-m.z; w = z*7.+a.w*30.; float h = floor(a.w*5.); c = h<1.?vec3(1.,.79,.3):h<2.?vec3(1.,.42,.42):h<3.?vec3(.43,.83,1.):h<4.?vec3(.55,.91,.54):vec3(.72,.56,1.); }',
      'varying vec3 c; varying float w; void main(){ vec2 q = gl_PointCoord-.5; float s = sin(w*.4), k = cos(w*.4); q = mat2(k,-s,s,k)*q; if(abs(q.x)>.22 || abs(q.y)>.4*abs(cos(w))+.04) discard; gl_FragColor = vec4(c,1.); }', function (k) { return [k % 2 ? -3.4 : 3.4, .4, 1.2]; });
    konfetti.visible = false;
  }
  function punkte(n, vs, fs, ort) {
    var Z = zufall(n), p = new Float32Array(n * 3), a = new Float32Array(n * 4), g = new T.BufferGeometry();
    for (var i = 0; i < n; i++) { p.set(ort(i), i * 3); a.set([Z(), Z(), Z(), Z()], i * 4); }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 4));
    var m = new T.Points(g, new T.ShaderMaterial({ uniforms: { t: { value: 0 }, gr: { value: 700 } }, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false }));
    m.frustumCulled = false; scene.add(m); return m;
  }
  function mesh(geo, f, x, y, z, p) { var m = new T.Mesh(geo, new T.MeshStandardMaterial(Object.assign({ color: f, roughness: .85 }, p || {}))); m.position.set(x, y, z); return m; }
  function schneemann(hoehe) {
    var g = new T.Group(), W = '#FFFFFF', S = '#22263B';
    g.add(mesh(new T.SphereGeometry(.85, 24, 18), W, 0, .7, 0), mesh(new T.SphereGeometry(.6, 24, 18), W, 0, 1.75, 0), mesh(new T.SphereGeometry(.43, 24, 18), W, 0, 2.55, 0));
    g.add(mesh(new T.CylinderGeometry(.5, .5, .06, 20), S, 0, 2.9, 0), mesh(new T.CylinderGeometry(.31, .33, .5, 20), S, 0, 3.15, 0), mesh(new T.CylinderGeometry(.335, .34, .12, 20), '#E0475B', 0, 2.99, 0));
    var n = mesh(new T.ConeGeometry(.075, .5, 10), '#F28C28', 0, 2.55, .62); n.rotation.x = Math.PI / 2; g.add(n);
    [[-.15, 2.68, .38], [.15, 2.68, .38], [0, 1.95, .58], [0, 1.7, .61], [0, 1.45, .54]].forEach(function (o) { g.add(mesh(new T.SphereGeometry(.05, 10, 8), S, o[0], o[1], o[2])); });
    var schal = mesh(new T.TorusGeometry(.4, .11, 8, 24), '#E0475B', 0, 2.22, 0); schal.rotation.x = Math.PI / 2; g.add(schal);
    function arm(s) { var a = new T.Group(), h = mesh(new T.CylinderGeometry(.03, .045, 1.05, 6), '#6B4226', 0, .52, 0), f = mesh(new T.CylinderGeometry(.018, .025, .3, 5), '#6B4226', .09, .95, 0); f.rotation.z = -.7; a.add(h, f); a.position.set(s * .5, 1.85, 0); a.rotation.z = -s * 1.15; g.add(a); return a; }
    arm(-1); var r = arm(1); tick.push(function () { r.rotation.z = -.62 + Math.sin(t * 3.4) * .26 * (Math.sin(t * .55) > 0 ? 1 : .12); g.rotation.z = Math.sin(t * 1.7) * .018; });
    g.position.set(5.2, hoehe(5.2, 1) - .1, 1); g.rotation.y = -.35; return g;
  }
  function laterne(hoehe) {
    var x = 3.75, z = 2.5, y = hoehe(x, z), g = new T.Group();
    g.add(mesh(new T.BoxGeometry(.5, .07, .5), '#2A2F45', 0, .05, 0), mesh(new T.BoxGeometry(.5, .07, .5), '#2A2F45', 0, .77, 0), mesh(new T.ConeGeometry(.36, .26, 4), '#2A2F45', 0, .93, 0, { flatShading: true }));
    g.children[2].rotation.y = Math.PI / 4;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (o) { g.add(mesh(new T.BoxGeometry(.045, .7, .045), '#2A2F45', o[0] * .21, .4, o[1] * .21)); });
    g.add(mesh(new T.CylinderGeometry(.09, .09, .3, 12), '#FFF1D6', 0, .22, 0));
    var f = new T.Mesh(new T.SphereGeometry(.07, 10, 10), new T.MeshBasicMaterial({ color: '#FFC94D' })); f.position.y = .46; g.add(f);
    tick.push(function () { f.scale.set(1, 1.7 + Math.sin(t * 13) * .18, 1); }); g.position.set(x, y, z); scene.add(g);
  }

  /* ---------- Siegerpodest ---------- */
  function textur(nr) {
    var c = document.createElement('canvas'), x = new T.CanvasTexture(c), bild = new Image(); c.width = c.height = 256; x.colorSpace = T.SRGBColorSpace;
    bild.onload = function () { x.image.getContext('2d').drawImage(bild, 0, 0, 256, 256); x.needsUpdate = true; if (!laeuft) renderer.render(scene, cam); };
    bild.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatar(nr)); return x;
  }
  function zahl(n) { var c = document.createElement('canvas'); c.width = c.height = 128; var k = c.getContext('2d'); k.fillStyle = '#16264F'; k.font = '800 104px Lexend, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(n, 64, 70); var x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return x; }
  function bauePodest(P) {
    var g = new T.Group(), F = ['#FFC94D', '#D7E2F2', '#E59A5C'], H = [2.35, 1.6, 1.05], X = [0, -2.35, 2.35], AB = [2.7, 1.3, .3];
    podest = { g: g, start: t, teile: [] };
    P.slice(0, 3).forEach(function (p, i) {
      var s = new T.Group(), k = mesh(new T.BoxGeometry(2, H[i], 1.7), '#CFE4FF', 0, H[i] / 2, 0, { roughness: .35 }), d = mesh(new T.BoxGeometry(2.14, .16, 1.84), F[i], 0, H[i] + .08, 0, { roughness: .45 });
      var z = new T.Mesh(new T.PlaneGeometry(.95, .95), new T.MeshBasicMaterial({ map: zahl(p.platz), transparent: true })); z.position.set(0, H[i] - .56, .86);
      var rand = new T.MeshStandardMaterial({ color: F[i], roughness: .4 }), seite = new T.MeshBasicMaterial({ map: textur(p.avatar) });
      var m = new T.Mesh(new T.CylinderGeometry(.68, .68, .13, 48), [rand, seite, seite]); m.geometry.rotateY(Math.PI / 2); m.geometry.rotateX(Math.PI / 2);
      m.position.set(0, H[i] + 1, .1); s.add(k, d, z, m); s.position.set(X[i], -4, 0); g.add(s);
      podest.teile.push({ s: s, m: m, ab: AB[i], h: H[i], el: p.el });
    });
    scene.add(g);
  }
  function aus4(u) { u = Math.min(1, Math.max(0, u)); return 1 - Math.pow(1 - u, 4); }
  function podestTick() {
    var u = t - podest.start, v = new T.Vector3();
    podest.teile.forEach(function (p, i) {
      var a = aus4((u - p.ab) / 1.1), n = Math.max(0, u - p.ab);
      p.s.position.y = -4 + a * 4; p.m.rotation.y = (1 - aus4(n / 2.4)) * Math.PI * 4 + (n > 2.4 ? Math.sin((n - 2.4) * .9) * .32 : 0); p.m.position.y = p.h + 1 + Math.sin(t * 1.6 + i) * .05;
      if (p.el) { v.set(p.s.position.x, p.s.position.y + p.h + 1.82, 0).project(cam); p.el.style.transform = 'translate(-50%,-100%) translate(' + ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px)'; p.el.style.opacity = Math.min(1, Math.max(0, (n - .5) * 3)); }
    });
    konfetti.visible = u > 3.3 && u < 11; konfetti.material.uniforms.t.value = Math.max(0, u - 3.3);
  }

  function schritt(j) {
    if (!laeuft) return; raf = requestAnimationFrame(schritt);
    var roh = j - letzte, d = Math.min(.05, roh / 1000); letzte = j; t += d;
    var k = KAM[modus], w = 1 - Math.exp(-d * 1.8), q = innerWidth / innerHeight < 1.2 ? 1.25 : 1;
    ziel.lerp(new T.Vector3(k[0][0] + Math.sin(t * .16) * (modus === 'podest' ? .35 : .9), k[0][1] + Math.sin(t * .22) * .12, k[0][2] * q), w); blick.lerp(new T.Vector3().fromArray(k[1]), w);
    cam.position.copy(ziel); cam.lookAt(blick); cam.updateMatrixWorld();
    tick.forEach(function (f) { f(); }); schnee.material.uniforms.t.value = t; if (podest) podestTick();
    renderer.render(scene, cam);
    /* Selbst sparen: im Mittel unter etwa 38 Bilder pro Sekunde → eine Stufe runter */
    if (roh < 400) mess.push(roh);
    if (mess.length >= 50) { var m = mess.slice(8).reduce(function (a, b) { return a + b; }, 0) / 42; mess = []; if (m > 26 && !erzwinge) sparen(); }
  }
  /* Im Hintergrund bremst der Browser selbst. Wurde nur deshalb gespart, geht es beim Zurückkommen wieder von vorn los. */
  var fremd = false;
  addEventListener('focus', function () { if (!fremd) return; fremd = false; stufe = 0; mess = []; schnee.geometry.setDrawRange(0, Infinity); groesse(); if (warte && !laeuft && !ruhig) { laeuft = true; letzte = performance.now(); raf = requestAnimationFrame(schritt); } });
  function sparen() {
    if (!document.hasFocus()) fremd = true;
    stufe++; if (stufe === 3) schnee.geometry.setDrawRange(0, 300);
    if (stufe >= 4 && modus !== 'podest') { laeuft = false; cancelAnimationFrame(raf); }        // Standbild
    groesse();
  }
  function zeige(m, P) {
    warte = m;
    return lade(document.getElementById('buehne3d')).then(function (ok) {
      if (!ok || warte !== m) return ok;
      el.hidden = false; if (podest) { scene.remove(podest.g); podest = null; konfetti.visible = false; }
      modus = m; mond.visible = m !== 'podest'; if (m === 'podest') bauePodest(P);
      if (ruhig || (stufe >= 4 && m !== 'podest')) { var k = KAM[m]; cam.position.fromArray(k[0]); cam.lookAt(new T.Vector3().fromArray(k[1])); cam.updateMatrixWorld(); if (podest) { podest.start = t - 20; podestTick(); } renderer.render(scene, cam); return true; }
      if (!laeuft) { laeuft = true; mess = []; letzte = performance.now(); raf = requestAnimationFrame(schritt); }
      return true;
    });
  }
  function halt() { warte = null; laeuft = false; cancelAnimationFrame(raf); var c = document.getElementById('buehne3d'); if (c) c.hidden = true; }
  /* Reine Rechenzeit pro Bild in ms, unabhängig vom Bildschirmtakt (zum Prüfen in der Konsole) */
  function probe(n) { var g = renderer.getContext(), px = new Uint8Array(4), a = performance.now(); for (var i = 0; i < n; i++) { renderer.render(scene, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return (performance.now() - a) / n; }
  return { zeige: zeige, halt: halt, probe: probe, stand: function () { return { laeuft: laeuft, stufe: stufe, modus: modus, aufrufe: renderer ? renderer.info.render.calls : 0, dreiecke: renderer ? renderer.info.render.triangles : 0 }; } };
})();
