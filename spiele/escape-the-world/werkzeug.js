// Wiederverwendbar für alle Spiele. Nur ändern, wenn es allen Spielen hilft.

// Tastatur (Pfeile/WASD + Leertaste) und Touch (links ziehen, rechts tippen) in einem.
// In create(): this.ein = eingabe(this)   In update(): const {x, y, aktion} = this.ein.lesen()
function eingabe(szene) {
  const T = szene.input.keyboard?.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE');
  const E = Phaser.Input.Events, RADIUS = 60;
  let stick = null, getippt = false;
  szene.input.addPointer(2);
  szene.input.on(E.POINTER_DOWN, p => {
    if (p.wasTouch && p.x < szene.scale.width / 2) stick = { id: p.id, x0: p.x, y0: p.y, x: 0, y: 0 };
    else getippt = true;
  });
  szene.input.on(E.POINTER_MOVE, p => {
    if (stick?.id !== p.id) return;
    stick.x = Phaser.Math.Clamp((p.x - stick.x0) / RADIUS, -1, 1);
    stick.y = Phaser.Math.Clamp((p.y - stick.y0) / RADIUS, -1, 1);
  });
  const los = p => { if (stick?.id === p.id) stick = null; };
  szene.input.on(E.POINTER_UP, los);
  szene.input.on(E.POINTER_UP_OUTSIDE, los);
  return {
    lesen() {
      const an = (...n) => n.some(k => T?.[k].isDown) ? 1 : 0;
      let x = an('RIGHT', 'D') - an('LEFT', 'A') || stick?.x || 0;
      let y = an('DOWN', 'S') - an('UP', 'W') || stick?.y || 0;
      const l = Math.hypot(x, y);
      if (l > 1) { x /= l; y /= l; }
      const aktion = getippt || !!T && Phaser.Input.Keyboard.JustDown(T.SPACE);
      getippt = false;
      return { x, y, aktion };
    }
  };
}

// Kurze Klänge ohne Dateien. ton({von:400, bis:900, dauer:.12, form:'square'}); form 'rauschen' für Treffer.
const Klang = { ctx: null, aus: false };
function ton({ von = 440, bis = von, dauer = .12, form = 'triangle', laut = .15 } = {}) {
  if (Klang.aus) return;
  try {
    const c = Klang.ctx ??= new AudioContext(), t = c.currentTime, g = c.createGain();
    c.resume();
    g.gain.setValueAtTime(laut, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dauer);
    g.connect(c.destination);
    let q;
    if (form === 'rauschen') {
      const b = c.createBuffer(1, Math.ceil(c.sampleRate * dauer), c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      q = c.createBufferSource(); q.buffer = b;
    } else {
      q = c.createOscillator(); q.type = form;
      q.frequency.setValueAtTime(von, t);
      q.frequency.exponentialRampToValueAtTime(Math.max(1, bis), t + dauer);
    }
    q.connect(g); q.start(t); q.stop(t + dauer);
  } catch { /* ohne Ton weiterspielen */ }
}

// Bestwert nur auf diesem Gerät. bestwert('meinspiel', punkte) speichert und liefert den höchsten Wert.
function bestwert(spiel, punkte = 0) {
  try {
    const k = 'spiel-' + spiel, best = Math.max(punkte, Number(localStorage.getItem(k)) || 0);
    localStorage.setItem(k, best);
    return best;
  } catch { return punkte; }
}

// M = Ton an/aus, P = Pause. Einmal in create() der Spielszene aufrufen.
function pauseUndTon(szene) {
  const w = szene.scale.width, h = szene.scale.height;
  const text = szene.add.text(w / 2, h / 2, 'Pause', { fontFamily: STIL.schrift, fontSize: 64, color: STIL.hell })
    .setOrigin(.5).setDepth(1000).setScrollFactor(0).setVisible(false);
  const taste = e => {
    if (e.code === 'KeyM') Klang.aus = !Klang.aus;
    if (e.code === 'KeyP') {
      const ruht = szene.scene.isPaused();
      text.setVisible(!ruht);
      ruht ? szene.scene.resume() : szene.scene.pause();
    }
  };
  window.addEventListener('keydown', taste);
  szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.removeEventListener('keydown', taste));
}
