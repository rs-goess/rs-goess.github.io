/* Licht: eine Welt nur aus Lichtpunkten. Kein Punkt entsteht oder verschwindet.
   Solange ein Tier fort ist, treiben seine Punkte als Plankton durchs Wasser. Kommt es, sammeln sie sich zu seiner Gestalt.
   WebGL zeichnet alle Punkte auf einmal. Fehlt es, malt ein einfaches Canvas jeden dritten. */
(function () {
  'use strict';
  const { zuf, RUHIG } = Figur, rnd = Papier.zufall(2026), PI2 = Math.PI * 2, FELD = 8;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- Formen aus Punkten ---------- */
  /* weiche Linie durch die Punkte, in n gleich lange Schritte geteilt. Liefert [x, y, u]. */
  function kurve(p, n, zu) {
    const fein = [], m = p.length, at = i => zu ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))];
    for (let i = 0; i < (zu ? m : m - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < 14; j++) { const t = j / 14, t2 = t * t, t3 = t2 * t; fein.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } }
    fein.push(zu ? fein[0] : p[m - 1]); const l = [0]; for (let i = 1; i < fein.length; i++) l.push(l[i - 1] + Math.hypot(fein[i][0] - fein[i - 1][0], fein[i][1] - fein[i - 1][1]));
    const aus = [], ges = l[l.length - 1]; let k = 1; for (let i = 0; i < n; i++) { const z = ges * (zu ? i / n : i / Math.max(1, n - 1)); while (k < l.length - 1 && l[k] < z) k++; const q = (z - l[k - 1]) / (l[k] - l[k - 1] || 1), a = fein[k - 1], b = fein[k]; aus.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, z / ges]); } return aus;
  }
  const drin = (x, y, p) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) w = !w; } return w; };
  /* Auf schwachen Geräten weniger, dafür etwas größere Punkte */
  const schwach = Math.min(innerWidth, innerHeight) < 560 || (navigator.hardwareConcurrency || 4) < 4, DICHTE = schwach ? .55 : 1;
  class Form {
    constructor() { this.p = []; }
    punkt(x, y, farbe, gr, o) { o = o || {}; const f = typeof farbe === 'string' ? rgb(farbe) : farbe; this.p.push({ x, y, f, gr: gr * (schwach ? 1.25 : 1), hell: o.hell == null ? 1 : o.hell, teil: o.teil || 0, u: o.u || 0, wogt: o.wogt || 0 }); return this; }
    linie(pkt, n, farbe, gr, o) { o = o || {}; const z = o.zitter == null ? 1.6 : o.zitter; kurve(pkt, Math.max(3, Math.round(n * DICHTE)), o.zu).forEach(([x, y, u]) => this.punkt(x + (rnd() - .5) * z * 2, y + (rnd() - .5) * z * 2, o.nach ? mische(farbe, o.nach, u) : farbe, gr * (o.duenn ? 1 - u * o.duenn : 1) * (.8 + rnd() * .4), Object.assign({}, o, { u: o.u == null ? u : o.u }))); return this; }
    umriss(pkt, n, farbe, gr, o) { return this.linie(pkt, n, farbe, gr, Object.assign({ zu: true }, o)); }
    flaeche(pkt, n, farbe, gr, o) { const p = kurve(pkt, 80, true), xs = p.map(a => a[0]), ys = p.map(a => a[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); let i = 0, v = 0; n = Math.round(n * DICHTE); while (i < n && v++ < n * 40) { const x = a + rnd() * (b - a), y = c + rnd() * (d - c); if (!drin(x, y, p)) continue; i++; this.punkt(x, y, o && o.nach ? mische(farbe, o.nach, (x - a) / (b - a)) : farbe, gr * (.6 + rnd() * .7), Object.assign({}, o, { hell: (o && o.hell || .5) * 1.35 })); } return this; }
    auge(x, y, r, o) { o = o || {}; for (let i = 0; i < 12; i++) { const w = i / 12 * PI2; this.punkt(x + Math.cos(w) * r, y + Math.sin(w) * r, o.farbe || '#fff2c0', r * .42, Object.assign({ hell: .9 }, o)); } return this.punkt(x + r * .15, y, '#ffffff', r * .75, o); }
  }
  const mische = (a, b, q) => { const x = rgb(a), y = rgb(b); return x.map((v, i) => v + (y[i] - v) * q); };

  /* ---------- Zeichnen ---------- */
  const canvas = document.createElement('canvas'); canvas.id = 'licht'; canvas.setAttribute('aria-hidden', 'true'); document.getElementById('fenster').insertBefore(canvas, Buehne.el);
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' }), zwei = gl ? null : canvas.getContext('2d');
  let prog, ort = {}, fest, bewegt, festN = 0, schaerfe = 1, bereit = false;
  const VS = 'attribute vec4 a;attribute vec4 f;uniform vec4 v;uniform vec2 g;uniform float z;uniform float d;varying vec4 c;void main(){float w=a.w;vec2 p=a.xy;if(w>0.){float s=sin(z*.9+p.x*.013+p.y*.021);p.x+=s*w;p.y+=cos(z*.7+p.x*.017)*w*.25;}vec2 q=(p*v.z+v.xy)/g*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);gl_PointSize=min(a.z*3.9*v.z*d,250.);float t=.78+.22*sin(z*(1.+fract(f.w*7.))+f.w*40.);c=vec4(f.rgb*t*1.55,1.);}';
  const FS = 'precision mediump float;varying vec4 c;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float k=exp(-r*13.)+exp(-r*3.2)*.26*(1.-r);vec3 l=c.rgb*k+vec3(1.)*exp(-r*30.)*.45*max(c.r,max(c.g,c.b));gl_FragColor=vec4(l,clamp(max(l.r,max(l.g,l.b)),0.,1.));}';
  function richte() {
    if (!gl) return; const s = (t, q) => { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, s(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    ['a', 'f'].forEach(n => { ort[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(ort[n]); }); ['v', 'g', 'z', 'd'].forEach(n => { ort[n + '_'] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.clearColor(0, 0, 0, 0); fest = gl.createBuffer(); bewegt = gl.createBuffer();
    if (szene) { gl.bindBuffer(gl.ARRAY_BUFFER, fest); gl.bufferData(gl.ARRAY_BUFFER, szene, gl.STATIC_DRAW); } if (feld) { gl.bindBuffer(gl.ARRAY_BUFFER, bewegt); gl.bufferData(gl.ARRAY_BUFFER, feld, gl.DYNAMIC_DRAW); }
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); bereit = false; }); canvas.addEventListener('webglcontextrestored', () => { richte(); bereit = true; });

  let szene = null, feld = null, uhr = 0, breite = 0, hoehe = 0;
  const tiere = [], mit = [];             // mit: Dinge, die immer da sind und sich bewegen (U-Boot, Blasen)

  /* ---------- Ein Tier aus Licht. Es versteht alles, was das Spiel von einem Tier erwartet. ---------- */
  /* o: form, biege(p, zeit, t) verschiebt p.x / p.y, hoch = halbe Höhe, faktor */
  function lichttier(name, o) {
    const t = Figur.baue(name, [{ name: 'rumpf', gelenk: [0, 0] }], { faktor: o.faktor || 1, z: 900, hoch: o.hoch }); t.form = o.form.p; t.biege = o.biege; t.glanz = false; t.bleibt = false;
    Object.assign(t, { g: 0, knall: 0, w: 0, zeit: zuf(0, 50), hub: o.hub == null ? 14 : o.hub, hell: 1, farbe: null, misch: 0 });
    t.form.forEach(p => { p.hx = zuf(-380, 2300); p.hy = zuf(-220, 1180); p.ph = zuf(0, PI2); p.d = rnd(); p.tempo = zuf(.5, 1.3); p.klein = 1.4 + rnd() * rnd() * 2.4; p.matt = .12 + rnd() * .34; });
    t.hin = () => { t.ort.x = t.platz.x; t.ort.y = t.platz.y; t.ort.blick = t.platz.blick || 1; t.ort.h = 0; t.ort.mal = 1; t.stelle(); Object.assign(t, { g: 1, knall: 0, w: 0, hell: 1, misch: 0 }); if (o.neu) o.neu(t); };
    /* Schwimmen: in weichem Bogen zum Ziel, vorher wenden, dabei die Nase neigen */
    t.schwimm = (x, y, d, ease) => { const p = { f: 0 }; let a; return gsap.timeline().to(p, { f: 1, duration: d, ease: ease || 'sine.inOut', onUpdate() { a = a || { x: t.ort.x, y: t.ort.y }; const f = p.f, dx = x - a.x, s = Math.sin(f * Math.PI); t.ort.x = a.x + dx * f; t.ort.y = a.y + (y - a.y) * f; if (Math.abs(dx) > 20 && !o.steht) { const b = Math.sign(dx) - t.ort.blick; t.ort.blick += Math.max(-.05, Math.min(.05, b)); } t.w = Math.atan2(y - a.y, Math.abs(dx) + 60) * s * .7; t.stelle(); } }); };
    const p0 = () => t.platz, weit = o.weit || 130;
    t.wandert = () => { const p = p0(), x = t.ort.x > p.x ? p.x - zuf(weit * .5, weit) : p.x + zuf(weit * .5, weit); return t.schwimm(x, p.y + zuf(-40, 40), zuf(4.5, 6.5)); };
    t.sammelt = d => gsap.timeline().fromTo(t, { g: 0 }, { g: 1, duration: d, ease: 'none' });
    t.kommt = () => { const p = p0(), v = (p.blick || 1) * (o.anlauf == null ? 220 : o.anlauf); t.ort.x = p.x - v; t.stelle(); t.g = 0; return gsap.timeline().add(t.sammelt(RUHIG ? 1.5 : 3.6)).add(t.schwimm(p.x, p.y, 3.4, 'sine.out'), .9); };
    t.geht = () => gsap.timeline().to(t, { g: 0, duration: 3.6, ease: 'none' }).add(t.schwimm(t.ort.x + 160 * Math.sign(t.ort.blick), t.ort.y - 30, 3.6), 0);
    /* Flucht: die Gestalt zerspringt in ihre Punkte */
    t.flieht = () => gsap.timeline().to(t, { knall: 1, duration: .5, ease: 'power2.out' }).to(t, { g: 0, duration: 1.5, ease: 'none' }, .12).set(t, { knall: 0 });
    t.schildOrt = () => [t.ort.x, t.ort.y - o.hoch * t.mass - 34];
    tiere.push(t); return t;
  }

  /* ---------- Bild für Bild ---------- */
  const tmp = { x: 0, y: 0, teil: 0, u: 0, i: 0, ph: 0 }, PL = rgb('#5f95c9');
  function schreibe(n, x, y, gr, r, g, b, ph) { feld[n] = x; feld[n + 1] = y; feld[n + 2] = gr; feld[n + 3] = 0; feld[n + 4] = r; feld[n + 5] = g; feld[n + 6] = b; feld[n + 7] = ph; }
  function rechne(dt) {
    let n = 0;
    for (const t of tiere) {
      const da = t.el.style.display !== 'none' ? Math.min(1, t.g) * (t.el.style.opacity === '' ? 1 : +t.el.style.opacity) : 0, starr = t.akt && t.akt.paused(); if (!starr) t.zeit += dt; const T = t.zeit, s = t.mass || 1, sx = s * t.ort.blick, co = Math.cos(t.w), si = Math.sin(t.w), ox = t.ort.x, oy = t.ort.y + Math.sin(T * .8) * t.hub, m = t.misch, mf = t.farbe;
      for (let i = 0; i < t.form.length; i++, n += FELD) {
        const p = t.form[i], fx = p.hx + Math.sin(uhr * .11 * p.tempo + p.ph) * 90, fy = p.hy + Math.cos(uhr * .09 * p.tempo + p.ph * 1.7) * 60;
        let k = da > 0 ? Math.max(0, Math.min(1, da * 1.6 - p.d * .6)) : 0;
        if (!k) { schreibe(n, fx, fy, p.klein, PL[0] * p.matt, PL[1] * p.matt, PL[2] * p.matt, p.ph); continue; }
        k = k * k * (3 - 2 * k); tmp.x = p.x; tmp.y = p.y; tmp.teil = p.teil; tmp.u = p.u; tmp.i = i; tmp.ph = p.ph; tmp.hell = 1; if (t.biege) t.biege(tmp, T, t);
        let x = ox + (tmp.x * co - tmp.y * si) * sx, y = oy + (tmp.x * si + tmp.y * co) * s; x += Math.sin(T * 1.7 + p.ph) * 1.1; y += Math.cos(T * 1.5 + p.ph * 2) * 1.1;
        if (t.knall) { const w = p.ph, r = t.knall * (60 + p.d * 260); x += Math.cos(w) * r; y += Math.sin(w) * r; }
        const b = Math.sin(k * Math.PI) * 130; x = fx + (x - fx) * k + Math.cos(p.ph * 3) * b; y = fy + (y - fy) * k + Math.sin(p.ph * 3) * b;
        const h = p.hell * t.hell * tmp.hell; let r = p.f[0], g = p.f[1], bl = p.f[2]; if (m) { r += (mf[0] - r) * m; g += (mf[1] - g) * m; bl += (mf[2] - bl) * m; }
        schreibe(n, x, y, p.klein + (p.gr * s - p.klein) * k, PL[0] * p.matt + (r * h - PL[0] * p.matt) * k, PL[1] * p.matt + (g * h - PL[1] * p.matt) * k, PL[2] * p.matt + (bl * h - PL[2] * p.matt) * k, p.ph);
      }
    }
    for (const d of mit) n = d.schreibe(n, uhr, dt, schreibe);
    return n;
  }
  function zeichne() {
    const dpr = Math.min(devicePixelRatio || 1, schwach ? 1.25 : 1.5), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr); if (w !== breite || h !== hoehe) { canvas.width = breite = w; canvas.height = hoehe = h; }
    if (zwei) {
      zwei.setTransform(1, 0, 0, 1, 0, 0); zwei.clearRect(0, 0, w, h); zwei.globalCompositeOperation = 'lighter'; const q = Buehne.skala * dpr, vx = Buehne.versatz * dpr, vy = Buehne.hochkant * dpr;
      [szene, feld].forEach(a => { for (let i = 0; i < a.length; i += FELD * 3) { const g = Math.max(1, a[i + 2] * q * 1.3); if (a[i + 2] > 30) continue; const m = Math.max(a[i + 4], a[i + 5], a[i + 6]); if (m < .03) continue; const f = 255 / m; zwei.fillStyle = `rgba(${a[i + 4] * f | 0},${a[i + 5] * f | 0},${a[i + 6] * f | 0},${Math.min(1, m * 1.15).toFixed(2)})`; zwei.fillRect(a[i] * q + vx - g / 2, a[i + 1] * q + vy - g / 2, g, g); } }); return;
    }
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(ort.v_, Buehne.versatz, Buehne.hochkant, Buehne.skala, 0); gl.uniform2f(ort.g_, innerWidth, innerHeight); gl.uniform1f(ort.z_, uhr); gl.uniform1f(ort.d_, dpr);
    const bind = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(ort.a, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(ort.f, 4, gl.FLOAT, false, 32, 16); };
    bind(fest); gl.drawArrays(gl.POINTS, 0, festN); bind(bewegt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, feld); gl.drawArrays(gl.POINTS, 0, feld.length / FELD);
  }
  function starte(form) {
    szene = new Float32Array(form.p.length * FELD); festN = form.p.length; form.p.forEach((p, i) => szene.set([p.x, p.y, p.gr, p.wogt, p.f[0] * p.hell, p.f[1] * p.hell, p.f[2] * p.hell, rnd() * PI2], i * FELD));
    feld = new Float32Array((tiere.reduce((s, t) => s + t.form.length, 0) + mit.reduce((s, d) => s + d.n, 0)) * FELD); richte(); bereit = true; let halb = false, letzteB = 0;
    gsap.ticker.add((z, ms) => {
      if (!bereit || document.hidden) return; const steht = gsap.globalTimeline.paused(); if (steht && breite && letzteB === innerWidth + innerHeight) return; letzteB = innerWidth + innerHeight;
      /* 30 Bilder genügen schwachen Geräten */
      if (schwach && (halb = !halb)) return; const dt = steht ? 0 : Math.min(.06, ms / 1000) * (schwach ? 2 : 1) * (RUHIG ? .45 : 1); uhr += dt; rechne(dt); zeichne();
    });
  }
  window.Licht = { Form, kurve, lichttier, starte, mit, mische, rgb, rnd, DICHTE, get uhr() { return uhr; }, get webgl() { return !!gl; } };
})();
