/* Live-Quiz: gemeinsame Hilfen für index.html (Mitspielen) und leiten.html (Beamer).
   Datenbank: Supabase-Projekt der Bestenliste, nur über Funktionen quiz_* (kein direkter Tabellenzugriff). */
window.LQ = (function () {
  var URL_ = 'https://sliitqxickadcoghewli.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_yWD0GRsIhkx9TGn6SSOCbg_1L0bj2v7';
  function rpc(name, daten) {
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 8000);
    return fetch(URL_ + name, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(daten), signal: ctl.signal })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
          if (r.ok) return j;
          throw new Error(r.status === 404 ? 'fehlt' : (j && j.message) || 'Fehler ' + r.status);
        });
      }, function () { throw new Error('offline'); })
      .finally(function () { clearTimeout(to); });
  }
  var TEXTE = {
    offline: 'Keine Verbindung. Probier es gleich nochmal.', fehlt: 'Das Live-Quiz wird gerade noch eingerichtet.',
    'Raum fehlt': 'Diesen Code gibt es nicht. Schau nochmal an die Tafel.', 'Quiz vorbei': 'Dieses Quiz ist schon vorbei.',
    'Name Länge': 'Der Spitzname braucht 2 bis 16 Zeichen.', 'Name nicht erlaubt': 'Dieser Name geht nicht. Nimm bitte einen anderen.',
    'Name vergeben': 'Den Namen hat schon jemand. Nimm einen anderen.', 'Raum voll': 'Der Raum ist voll (60 Plätze).',
    'Zu viele Räume': 'Gerade wurden sehr viele Räume geöffnet. Warte ein paar Minuten.'
  };
  function fehler(e) { return TEXTE[e.message] || 'Das hat nicht geklappt (' + e.message + ').'; }
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* {kJ|kg} wird ein echter Bruch, W_s ein tiefgestellter Index, *m* kursiv; Zahl und Einheit bleiben zusammen */
  function fmt(x) {
    return esc(x).replace(/(\d) (?=°C|k?g\b|kJ|kW|m\b|s\b|l\b|min\b|\{|\d{3}\b)/g, '$1\u00a0').replace(/\*(\w)\*/g, '<i>$1</i>')
      .replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '<span class="bruch"><span>$1</span><span>$2</span></span>')
      .replace(/([A-Za-zϑ])_([a-z0-9]+)/g, '<i>$1</i><sub>$2</sub>');
  }
  function zahl(x) { return Number(x).toLocaleString('de-DE', { maximumFractionDigits: 2 }); }
  function lies(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function merk(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function wach() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) {} }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && window.LQ.aktiv) wach(); });
  return { rpc: rpc, fehler: fehler, esc: esc, fmt: fmt, zahl: zahl, lies: lies, merk: merk, wach: wach, aktiv: false, BUCHSTABEN: ['A', 'B', 'C', 'D'] };
})();
