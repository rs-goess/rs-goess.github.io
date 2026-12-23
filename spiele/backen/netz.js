// Backen!: zusammen spielen auf zwei oder drei Geräten.
// Es gibt keinen eigenen Server und keine Tabelle: Die Geräte schicken sich über einen Kanal (Supabase Realtime) nur Änderungen am Spielstand.
// Übertragen werden Spielaktionen, Aussehen der Figur, ein zufälliger Tiername und feste Zurufe. Freier Text ist nicht vorgesehen und wird beim Empfang verworfen.
//
// Abgleich: Jedes Gerät hat den ganzen Stand S und eine Kopie „basis“ vom letzten gemeinsamen Stand. Verschickt wird der Unterschied.
// Mengen werden addiert, Stufen nehmen den höheren Wert, Sammlungen werden vereinigt. So geht nichts verloren, auch wenn ein Gerät allein weiterspielt.
// Ein Gerät führt: Es schickt ab und zu den ganzen Stand und lässt die Helfer arbeiten. Geht es weg, führt ein anderes.
const RAUM = { platz: 'backen-zusammen', zeichen: 'BCDFGHKLMNPRTWXYZ347', laenge: 6, leute: 3, takt: 3000, voll: 20000 };
const TIERNAME = ['Fuchs', 'Igel', 'Eule', 'Otter', 'Dachs', 'Biber', 'Luchs', 'Panda', 'Koala', 'Hamster', 'Waschbär', 'Pinguin'];
const ZURUF = [['herz', 'Super!'], ['schleife', 'Danke!'], ['korb', 'Hilf mir ernten!'], ['ofen', 'Ich backe etwas!'], ['stand', 'Ich gehe verkaufen!'], ['sahne', 'Wir brauchen Sahne!']];
const kopie = o => JSON.parse(JSON.stringify(o));

// ---------- Unterschied zwischen zwei Ständen: p addieren, m Höchstwert, u vereinigen, s setzen ----------
const TEIL = {
  plusEinzeln: ['taler', 'verkauft', 'xp', 'stempel'],
  plusGruppe: { hat: () => FRUCHT, ware: () => REZEPT, stueck: () => REZEPT, gebacken: () => REZEPT, herz: () => WARE, freund: () => LEUTE, stamm: () => STAMM, zahl: null },
  hoch: { level: 999, haus: 4, felder: 12, abz: 999 },
  sammlung: { samen: () => REZEPT, sachen: () => WARE, gold: () => REZEPT, geheim: () => GEHEIM },
  setzen: ['markt', 'auto', 'melkt', 'baum', 'dorfDa', 'fest'],
  reihe: { beete: 12, kuehe: 8, auftraege: 3 },
  eigen: ['look', 'saat', 'hier', 'zeit', 'gz']         // bleibt auf jedem Gerät für sich
};
const gleichwertig = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
function unterschied(a, b) {
  const p = {}, m = {}, u = {}, s = {}, plus = (k, x = 0, y = 0) => { if (y - x) p[k] = Math.round((y - x) * 100) / 100; };
  for (const k of TEIL.plusEinzeln) plus(k, a[k], b[k]);
  for (const g of Object.keys(TEIL.plusGruppe)) for (const k of Object.keys({ ...a[g], ...b[g] })) plus(`${g}.${k}`, a[g][k], b[g][k]);
  for (const k of Object.keys(TEIL.hoch)) if (b[k] > a[k]) m[k] = b[k];
  for (const k of Object.keys(b.up)) if (b.up[k] > (a.up[k] || 0)) m['up.' + k] = b.up[k];
  for (const k of Object.keys(TEIL.sammlung)) { const neu = b[k].filter(x => !a[k].includes(x)); if (neu.length) u[k] = neu; }
  for (const k of TEIL.setzen) if (!gleichwertig(a[k], b[k])) s[k] = b[k];
  for (const k of Object.keys(TEIL.reihe)) b[k].forEach((x, i) => { if (!gleichwertig(a[k][i], x)) s[`${k}.${i}`] = x ?? null; });
  if (a.tag.am !== b.tag.am) s.tag = b.tag;
  else { b.tag.auf.forEach((x, i) => { if (!gleichwertig(a.tag.auf[i], x)) s['auf.' + i] = x; }); const neu = b.tag.besuch.filter(x => !a.tag.besuch.includes(x)); if (neu.length) u.besuch = neu; }
  for (const [k, q] of Object.entries(b.dorf)) {
    const w = a.dorf[k]; if (!w || w.n !== q.n || w.bis !== q.bis) { if (w || q.n || q.bis || Object.keys(q.gab).length) s['dorf.' + k] = q; }
    else for (const x of Object.keys(q.gab)) plus(`gab.${k}.${x}`, w.gab[x], q.gab[x]);
  }
  const d = {}; for (const [k, x] of Object.entries({ p, m, u, s })) if (Object.keys(x).length) d[k] = x;
  return Object.keys(d).length ? d : null;
}
// Nur bekannte Felder mit passenden Werten kommen durch. Der Schlüssel der Datenbank ist öffentlich, also könnte jeder etwas schicken.
const pruefe = (() => {
  const zahlOk = (x, max = 1e13) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= max, in_ = (liste, k) => typeof k === 'string' && Object.hasOwn(liste, k), ding = o => o && typeof o === 'object' && !Array.isArray(o);
  const mengen = (o, liste) => Object.fromEntries(Object.entries(ding(o) ? o : {}).filter(([k, n]) => in_(liste, k) && zahlOk(n) && n >= 0));
  const auf = q => ding(q) && in_(AUFGABE, q.art) && zahlOk(q.ziel) && q.ziel > 0 && zahlOk(q.start) ? { art: q.art, ziel: q.ziel, start: q.start, fertig: !!q.fertig } : undefined;
  const setz = {
    beete: x => x === null ? null : ding(x) && in_(REZEPT, x.art) && zahlOk(x.seit) ? { art: x.art, seit: x.seit, ...(zahlOk(x.rest) ? { rest: x.rest } : {}), ...(x.flink ? { flink: true } : {}) } : undefined,
    kuehe: x => ding(x) && zahlOk(x.seit) ? { seit: x.seit, ...(zahlOk(x.rest) ? { rest: x.rest } : {}) } : undefined,
    auftraege: x => { const o = mengen(x, REZEPT); return Object.keys(o).length ? o : undefined; },
    dorf: x => ding(x) && zahlOk(x.n, 5) && x.n >= 0 && zahlOk(x.bis) ? { n: Math.floor(x.n), gab: mengen(x.gab, REZEPT), bis: x.bis } : undefined
  };
  return d => {
    if (!ding(d)) return null; const r = { p: {}, m: {}, u: {}, s: {} };
    for (const [k, n] of Object.entries(ding(d.p) ? d.p : {})) {
      if (!zahlOk(n)) continue; const [g, x, y] = k.split('.');
      if (y !== undefined ? g === 'gab' && in_(DORF, x) && in_(REZEPT, y) : x === undefined ? TEIL.plusEinzeln.includes(g) : Object.hasOwn(TEIL.plusGruppe, g) && (TEIL.plusGruppe[g] ? in_(TEIL.plusGruppe[g](), x) : /^[a-z]{2,12}$/.test(x))) r.p[k] = n;
    }
    for (const [k, n] of Object.entries(ding(d.m) ? d.m : {})) { const [g, x] = k.split('.'); if (Number.isInteger(n) && n >= 0 && (x === undefined ? n <= (TEIL.hoch[g] ?? -1) : g === 'up' && in_(VERB, x) && n <= VERB[x].max)) r.m[k] = n; }
    for (const [k, l] of Object.entries(ding(d.u) ? d.u : {})) if (Array.isArray(l) && (k === 'besuch' || Object.hasOwn(TEIL.sammlung, k))) r.u[k] = l.filter(x => in_(k === 'besuch' ? LEUTE : TEIL.sammlung[k](), x));
    for (const [k, x] of Object.entries(ding(d.s) ? d.s : {})) {
      const [g, i] = k.split('.'); let w;
      if (k === 'tag') { if (ding(x) && /^\d{4}-\d{1,2}-\d{1,2}$/.test(x.am) && in_(REZEPT, x.rezept) && Array.isArray(x.auf)) { const l = x.auf.map(auf); if (l.length === 3 && l.every(Boolean)) w = { am: x.am, auf: l, rezept: x.rezept, besuch: (Array.isArray(x.besuch) ? x.besuch : []).filter(q => in_(LEUTE, q)) }; } }
      else if (g === 'auf') { if (/^[012]$/.test(i)) w = auf(x); }
      else if (g === 'dorf') { if (in_(DORF, i)) w = setz.dorf(x); }
      else if (Object.hasOwn(TEIL.reihe, g)) { if (/^\d{1,2}$/.test(i) && +i < TEIL.reihe[g]) w = setz[g](x); }
      else if (TEIL.setzen.includes(k)) w = k === 'dorfDa' || k === 'fest' ? !!x : zahlOk(x) ? x : undefined;
      if (w !== undefined) r.s[k] = w;
    }
    return r;
  };
})();
function anwenden(z, d) {
  for (const [k, n] of Object.entries(d.p ?? {})) {
    const [g, x, y] = k.split('.'), o = y ? (z.dorf[x] ??= { n: 0, gab: {}, bis: 0 }).gab : x ? z[g] : z, f = y ?? x ?? g;
    o[f] = Math.max(0, Math.round(((o[f] || 0) + n) * 100) / 100); if (g === 'herz') o[f] = Math.min(10, o[f]);
  }
  for (const [k, n] of Object.entries(d.m ?? {})) { const [g, x] = k.split('.'), o = x ? z.up : z, f = x ?? g; o[f] = Math.max(o[f] || 0, n); }
  for (const [k, l] of Object.entries(d.u ?? {})) { const o = k === 'besuch' ? z.tag.besuch : z[k]; for (const x of l) if (!o.includes(x)) o.push(x); }
  for (const [k, w] of Object.entries(d.s ?? {})) {
    const [g, i] = k.split('.'), x = w && typeof w === 'object' ? kopie(w) : w;
    if (g === 'dorf') z.dorf[i] = Object.assign(z.dorf[i] ?? {}, x);      // dasselbe Objekt behalten, ein offenes Fenster zeigt darauf
    else if (g === 'auf') { if (z.tag.auf[i]) z.tag.auf[i] = x; }
    else if (i !== undefined) { if (+i <= z[g].length) z[g][i] = x; }
    else z[k] = x;
  }
  return z;
}

// ---------- Kanal: das Nötigste aus dem Realtime-Protokoll ----------
const Kanal = {
  ws: null, ref: 0, versuche: 0,
  auf(name, ich) {
    this.zu(); this.name = 'realtime:' + name; this.ich = ich; this.will = true;
    let ws; try { ws = this.ws = new WebSocket(`${window.NETZ_ORT ?? 'wss://sliitqxickadcoghewli.supabase.co/realtime/v1/websocket'}?apikey=sb_publishable_yWD0GRsIhkx9TGn6SSOCbg_1L0bj2v7&vsn=1.0.0`); } catch { return this.spaeter(); }
    ws.onopen = () => { this.join = this.schick('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: ich, enabled: true }, private: false } }); this.puls = setInterval(() => this.schick('heartbeat', {}, 'phoenix'), 25000); };
    ws.onmessage = e => {
      if (ws !== this.ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.topic !== this.name) return;
      if (m.event === 'phx_reply' && m.ref === this.join) { if (m.payload?.status !== 'ok') return ws.close(); this.versuche = 0; this.offen = true; this.schick('presence', { type: 'presence', event: 'track', payload: {} }); Netz.verbunden(); }
      else if (m.event === 'presence_state') Netz.anwesend(Object.keys(m.payload ?? {}), [], true);
      else if (m.event === 'presence_diff') Netz.anwesend(Object.keys(m.payload?.joins ?? {}), Object.keys(m.payload?.leaves ?? {}));
      else if (m.event === 'broadcast' && m.payload?.event === 'b') Netz.empfang(m.payload.payload);
      else if (m.event === 'phx_close' || m.event === 'phx_error') ws.close();
    };
    ws.onclose = () => { if (ws !== this.ws) return; this.weg(); Netz.getrennt(); if (this.will) this.spaeter(); };
  },
  weg() { clearInterval(this.puls); clearTimeout(this.wieder); this.offen = false; this.ws = null; },
  spaeter() { clearTimeout(this.wieder); this.wieder = setTimeout(() => this.will && this.auf(this.name.slice(9), this.ich), [1000, 2000, 5000, 10000, 20000][Math.min(4, this.versuche++)] + Math.random() * 600); },
  schick(event, payload, topic = this.name) { if (this.ws?.readyState !== 1) return; const ref = String(++this.ref); this.ws.send(JSON.stringify({ topic, event, payload, ref, join_ref: this.join ?? ref })); return ref; },
  sende(p) { if (this.offen) this.schick('broadcast', { type: 'broadcast', event: 'b', payload: p }); },
  zu() { this.will = false; const ws = this.ws; this.weg(); this.join = undefined; ws?.close(); }
};

const Netz = {
  an: false, fuehrt: false, leute: new Map(), da: new Set(),
  // ---------- gemeinsamer Stand auf diesem Gerät, getrennt vom eigenen Spiel ----------
  gemerkt() {
    try {
      const d = JSON.parse(localStorage.getItem(RAUM.platz)); if (!this.codeOk(d?.raum) || !d.S || !d.basis) return null;
      d.S = { ...LEER(), ...d.S }; d.basis = { ...LEER(), ...d.basis }; return d;
    } catch { return null; }
  },
  merken() { if (!this.an || !this.bereit) return; try { localStorage.setItem(RAUM.platz, JSON.stringify({ raum: this.raum, ich: this.ich, tier: this.tier, seq: this.seq, ack: this.ack, offen: this.offen, basis: this.basis, S })); } catch { /* ohne Speichern weiterspielen */ } },
  codeOk: c => typeof c === 'string' && c.length === RAUM.laenge && [...c].every(z => RAUM.zeichen.includes(z)),
  neuerCode: () => [...crypto.getRandomValues(new Uint32Array(RAUM.laenge))].map(n => RAUM.zeichen[n % RAUM.zeichen.length]).join(''),
  codeText: c => c.slice(0, 3) + ' ' + c.slice(3),

  // d: { raum, S, basis, ich, tier, seq, ack, offen }. sucht: Wir kennen den Raum noch nicht und brauchen jemanden, der den Stand schickt.
  start(d, sucht = null) {
    this.ende(); Object.assign(this, { an: true, raum: d.raum, ich: d.ich ?? this.neuerCode() + this.neuerCode(), tier: d.tier ?? Math.floor(Math.random() * TIERNAME.length), seq: d.seq ?? 0, ack: d.ack ?? {}, offen: d.offen ?? [], fremd: [], basis: d.basis ?? kopie(d.S), sucht, bereit: !sucht, fuehrt: !sucht, wartet: false, schmutzig: false, zuletzt: 0, zuletztVoll: 0, ort: '', gemeldet: '' });
    this.leute.clear(); this.da.clear(); S = d.S; versatz = 0;
    if (!sucht) { imSpiel = true; this.merken(); } else this.frist = setTimeout(() => this.scheitern(Kanal.offen ? 'leer' : 'netz'), 9000);
    this.uhrwerk = setInterval(() => this.takt(), 500); Kanal.auf('backen-' + this.raum, this.ich);
  },
  ende() {
    if (!this.an) return; if (this.bereit) { this.abgleich(true); this.merken(); }
    this.an = this.fuehrt = false; clearInterval(this.uhrwerk); clearTimeout(this.frist); clearTimeout(this.warten); Kanal.zu(); this.leute.clear(); this.da.clear(); versatz = 0;
  },
  scheitern(grund) { const f = this.sucht; this.an = false; clearInterval(this.uhrwerk); clearTimeout(this.frist); clearTimeout(this.warten); Kanal.zu(); f?.(grund); },
  leitet() { return !this.an || this.fuehrt; },
  allein() { return this.da.size === 0; },

  // ---------- wer ist da ----------
  verbunden() { this.da.clear(); this.leute.forEach(l => { l.weg = true; }); },
  anwesend(neu, weg, erste) {
    if (!this.an) return;
    for (const id of weg) if (this.da.delete(id)) { const l = this.leute.get(id); if (l) { l.weg = true; this.sage(`${TIERNAME[l.tier]} macht eine Pause`); } }
    for (const id of neu) if (id !== this.ich && /^[A-Z0-9]{12}$/.test(id)) this.da.add(id);
    if (erste) {
      if (this.allein()) { if (this.sucht) { setTimeout(() => this.sucht && this.allein() && this.scheitern('leer'), 1500); } else this.fuehrt = true; return; }
      this.fuehrt = false; this.gruesse(); return;
    }
    if (!this.sucht && !this.fuehrt && !this.wartet && !this.da.has(this.chef)) this.waehle();
  },
  getrennt() { this.da.clear(); if (!this.sucht) this.fuehrt = true; },      // allein weiterspielen, die Helfer arbeiten weiter
  gruesse() {
    this.wartet = true; Kanal.sende({ a: 'hallo', von: this.ich, wer: this.wer(), b: this.reife() });
    clearTimeout(this.warten); this.warten = setTimeout(() => { this.wartet = false; if (!this.sucht && this.an) this.waehle(); }, 3500);
  },
  waehle() { if ([...this.da].every(id => id > this.ich)) { this.fuehrt = true; this.sendeVoll(); } },
  reife() { return Object.values(this.basis.zahl).reduce((a, b) => a + b, 0) + this.basis.xp / 1e6; },   // wie weit der letzte gemeinsame Stand war
  wer() { return { tier: this.tier, look: S.look }; },
  nimmWer(id, w) {
    if (!w || !Number.isInteger(w.tier) || !TIERNAME[w.tier]) return null; const n = (x, m) => Number.isInteger(x) && x >= 0 && x < m ? x : 0, L = w.look ?? {}, look = { figur: n(L.figur, 2), frisur: n(L.frisur, 4), haar: n(L.haar, 4), haut: n(L.haut, 4), kleidung: n(L.kleidung, 4) };
    if (Object.values(GEHEIM).some(g => g.bild === L.hut)) look.hut = L.hut;
    const l = this.leute.get(id) ?? { id, ort: '', x: 0, y: 0 }, neu = !this.leute.has(id) || l.weg; Object.assign(l, { tier: w.tier, look, weg: false }); this.leute.set(id, l);
    if (neu) this.sage(`${TIERNAME[l.tier]} ist da!`); return l;
  },

  // ---------- senden ----------
  takt() {
    if (!this.an || !this.bereit || !Kanal.offen || this.allein() || this.wartet) return;
    // Wer den Garten sieht, hält ihn für alle wach, sonst holt der Lebkuchenmann später doppelt auf
    if ([...this.leute.values()].some(l => !l.weg && l.ort === 'Garten')) S.hier = uhr();
    const t = Date.now(); if (t - this.zuletzt < RAUM.takt) return;
    this.abgleich();
    if (this.fuehrt && this.schmutzig && t - this.zuletztVoll > RAUM.voll) this.sendeVoll();
  },
  hier() { const s = window.spiel?.scene.getScenes(true)[0], o = s ? (s.scene.key === 'Land' ? 'Land:' + s.name : s.scene.key) : '', i = s?.ich; return { ort: o, x: Math.round(i?.x ?? 0), y: Math.round(i?.y ?? 0), tut: !!(s?.ernte || s?.gemolken) }; },
  abgleich(schnell) {
    if (!Kanal.offen || this.allein() || this.wartet) return;
    const d = unterschied(this.basis, S), h = this.hier(), w = JSON.stringify(this.wer()), alt = this.ort || {}, bewegt = h.ort !== alt.ort || h.tut !== alt.tut || Math.hypot(h.x - alt.x, h.y - alt.y) > 40;
    if (!d && !bewegt && w === this.gemeldet && !schnell) return; if (!d && schnell) return;
    const m = { a: 'neu', von: this.ich, t: uhr(), h };
    if (d) { this.basis = anwenden(this.basis, d); m.seq = ++this.seq; m.d = d; this.offen.push({ seq: m.seq, d }); this.offen = this.offen.slice(-40); this.schmutzig = true; }
    if (w !== this.gemeldet) { m.wer = this.wer(); this.gemeldet = w; }
    this.ort = h; this.zuletzt = Date.now(); Kanal.sende(m);
  },
  sendeVoll(an) {
    this.abgleich(true); this.basis = kopie(S); this.schmutzig = false; this.zuletztVoll = Date.now(); this.ack[this.ich] = this.seq;
    const leute = { [this.ich]: { ...this.wer(), h: this.hier() } }; for (const l of this.leute.values()) if (!l.weg) leute[l.id] = { tier: l.tier, look: l.look, h: { ort: l.ort, x: l.x, y: l.y } };
    Kanal.sende({ a: 'voll', von: this.ich, t: uhr(), an, d: unterschied(LEER(), S), zeit: S.zeit, ack: this.ack, leute, b: this.reife() }); this.merken();
  },
  rufe(i) { if (Date.now() - (this.gerufen ?? 0) < 2500) return false; this.gerufen = Date.now(); Kanal.sende({ a: 'ruf', von: this.ich, i }); return true; },

  // ---------- empfangen ----------
  empfang(m) {
    if (!this.an || !m || typeof m.von !== 'string' || !/^[A-Z0-9]{12}$/.test(m.von) || m.von === this.ich) return;
    try { this['bei_' + m.a]?.(m); } catch (e) { console.warn('Nachricht verworfen', e); }
  },
  nimmOrt(l, h) { if (!l || !h || typeof h.ort !== 'string' || h.ort.length > 14 || !Number.isFinite(h.x) || !Number.isFinite(h.y)) return; if (l.ort !== h.ort) l.sprung = true; l.ort = h.ort; l.x = h.x; l.y = h.y; l.tut = !!h.tut; },
  bei_hallo(m) {
    this.da.add(m.von); if (!this.fuehrt) return;
    const aktiv = [...this.leute.values()].filter(l => !l.weg && l.id !== m.von);
    if (aktiv.length >= RAUM.leute - 1) return Kanal.sende({ a: 'nein', von: this.ich, an: m.von });
    const belegt = [this.tier, ...aktiv.map(l => l.tier)]; let tier = m.wer?.tier; if (belegt.includes(tier)) tier = TIERNAME.findIndex((_, i) => !belegt.includes(i));
    if (!this.nimmWer(m.von, { ...m.wer, tier })) return;
    if (Number.isFinite(m.b) && m.b > this.reife() + 1e-6 && m.b < 1e12) { this.fuehrt = false; this.chef = m.von; Kanal.sende({ a: 'du', von: this.ich, an: m.von }); return; }   // der andere hat zuletzt länger gemeinsam gespielt
    this.sendeVoll(m.von);
  },
  bei_du(m) { if (m.an !== this.ich || this.sucht) return; clearTimeout(this.warten); this.wartet = false; this.fuehrt = true; this.sendeVoll(); },
  bei_nein(m) { if (m.an === this.ich && this.wartet) { const f = this.sucht; if (f) this.scheitern('besetzt'); else { this.sage('Im Raum sind schon drei. Du spielst hier allein weiter.'); clearTimeout(this.warten); this.wartet = false; this.fuehrt = true; Kanal.zu(); this.da.clear(); } } },
  bei_voll(m) {
    const d = pruefe(m.d); if (!d) return; this.da.add(m.von);
    // Zwei führen gleichzeitig: Der weitere Stand gewinnt, bei Gleichstand die kleinere Kennung
    if (this.fuehrt && !this.wartet && (this.reife() > m.b || this.reife() === m.b && this.ich < m.von)) return this.sendeVoll();
    clearTimeout(this.warten); this.wartet = false; this.fuehrt = false; this.chef = m.von;
    if (Number.isFinite(m.t) && Math.abs(m.t - uhr()) > 3000) versatz = m.t - Date.now();
    const ack = {}; for (const [id, n] of Object.entries(m.ack ?? {})) if (/^[A-Z0-9]{12}$/.test(id) && Number.isInteger(n)) ack[id] = n;
    const meins = this.bereit ? unterschied(this.basis, S) : null, z = anwenden(LEER(), d);
    this.offen = this.offen.filter(o => o.seq > (ack[this.ich] ?? 0)); this.offen.forEach(o => anwenden(z, o.d));
    this.fremd = this.fremd.filter(f => { if (f.seq !== (ack[f.von] ?? 0) + 1) return false; ack[f.von] = f.seq; anwenden(z, f.d); return true; });
    this.ack = ack; this.basis = kopie(z); if (meins) anwenden(z, meins);
    const vorher = { level: S.level };
    for (const k of Object.keys(z)) if (!TEIL.eigen.includes(k)) { if (k === 'dorf') for (const [x, q] of Object.entries(z.dorf)) S.dorf[x] = Object.assign(S.dorf[x] ?? {}, q); else S[k] = z[k]; }
    if (Number.isFinite(m.zeit)) S.zeit = Math.max(0, m.zeit);
    for (const [id, l] of Object.entries(m.leute ?? {}).slice(0, RAUM.leute + 1)) if (/^[A-Z0-9]{12}$/.test(id)) { if (id === this.ich) { if (TIERNAME[l.tier]) this.tier = l.tier; } else if (this.da.has(id) || id === m.von) this.nimmOrt(this.nimmWer(id, l), l.h); }
    if (this.sucht) { const f = this.sucht; this.sucht = null; clearTimeout(this.frist); this.bereit = true; imSpiel = true; f(null); } else this.freude(vorher);
    this.offen.forEach(o => Kanal.sende({ a: 'neu', von: this.ich, t: uhr(), h: this.hier(), seq: o.seq, d: o.d })); this.merken();
  },
  bei_neu(m) {
    let l = this.leute.get(m.von); if (m.wer) l = this.nimmWer(m.von, m.wer) && this.leute.get(m.von); if (!l || !this.bereit) return;
    l.weg = false; this.nimmOrt(l, m.h); if (!Number.isInteger(m.seq)) return;
    const alt = this.ack[m.von] ?? 0; if (m.seq <= alt) return;
    if (m.seq > alt + 1) { if (this.fuehrt && Date.now() - this.zuletztVoll > 2000) this.sendeVoll(); return; }      // etwas ging verloren: ganzer Stand, dann schickt der andere es noch einmal
    const d = pruefe(m.d); if (!d) return; this.ack[m.von] = m.seq; this.fremd = [...this.fremd, { von: m.von, seq: m.seq, d }].slice(-30);
    const vorher = { level: S.level }; anwenden(S, d); anwenden(this.basis, d); this.schmutzig = true; this.erzaehle(l, d); this.freude(vorher);
  },
  bei_ruf(m) { const l = this.leute.get(m.von); if (!l || !ZURUF[m.i] || Date.now() - (l.rief ?? 0) < 1500) return; l.rief = Date.now(); l.ruf = m.i; const s = this.szene(); if (!s) return; ton({ von: 620, bis: 930, dauer: .16 }); if (!s.zeigRuf?.(l, m.i)) this.sage(`${TIERNAME[l.tier]}: ${ZURUF[m.i][1]}`); },

  // ---------- erzählen, was die anderen tun ----------
  szene() { const s = window.spiel?.scene.getScenes(true)[0]; return s && !s.still && s.hinweisZeile && imSpiel ? s : null; },
  sage(t) { const s = this.szene(); if (!s) return; this.reihe = [...(this.reihe ?? []), t].slice(-4); if (this.redet) return; const los = () => { const x = this.reihe?.shift(), q = this.szene(); this.redet = !!x && !!q; if (this.redet) { q.hinweisZeile(x); setTimeout(los, 2200); } }; los(); },
  freude(vorher) { if (S.level > vorher.level) { this.sage(`Zusammen Level ${S.level} erreicht!`); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => ton({ von: f, dauer: .25 }), i * 100)); } },
  erzaehle(l, d) {
    const n = TIERNAME[l.tier];
    for (const k of d.u?.samen ?? []) this.sage(`${n} hat neue Samen gefunden: ${FRUCHT[k].name}`);
    for (const k of d.u?.sachen ?? []) this.sage(`${n} hat etwas gekauft: ${WARE[k].name}`);
    for (const k of d.u?.gold ?? []) this.sage(`${n} hat ein Rezept vergoldet: ${REZEPT[k].name}`);
    for (const [k, x] of Object.entries(d.m ?? {})) { if (k === 'haus') this.sage(`${n} hat gebaut: ${HAUS[x]}`); else if (k === 'felder') this.sage(`${n} hat ein Feld freigeschaltet`); else if (k.startsWith('up.')) this.sage(`${n} hat verbessert: ${VERB[k.slice(3)].name}, Stufe ${x}`); }
    if (d.s?.fest) this.sage(`Alles geschafft! ${n} feiert das große Fest`);
    if (d.p?.['zahl.auftrag'] > 0) this.sage(`${n} hat einen Auftrag erfüllt`);
    for (const [k, q] of Object.entries(d.s ?? {})) if (k.startsWith('dorf.') && q.bis) this.sage(`${n} baut im Zuckerdorf: ${DORF[k.slice(5)].name}`);
  }
};
// Weggelegtes Tablet: abmelden, damit ein anderes Gerät führt. Beim Zurückkommen wieder dazu.
document.addEventListener('visibilitychange', () => {
  if (!Netz.an || Netz.sucht) return;
  if (document.hidden) { Netz.abgleich(true); Netz.merken(); Kanal.zu(); Netz.getrennt(); Netz.pausiert = true; } else if (Netz.pausiert) { Netz.pausiert = false; Kanal.auf('backen-' + Netz.raum, Netz.ich); }
});
window.addEventListener('pagehide', () => { if (Netz.an && Netz.bereit) { Netz.abgleich(true); Netz.merken(); } });
