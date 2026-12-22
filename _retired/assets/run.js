/* Shared by the pages that run a service on a phone: a countdown, a chime, keeping the screen on, and one-tap feedback.
   Load the service's config.js and mk.js first. */
(function (M) {
  'use strict';
  var R = window.RUN = {}, audio = null;
  R.el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  R.clock = function (s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };

  // What this phone remembers, for the person using it only. A private window may refuse, so every use is guarded.
  R.load = function (k, or) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? or : v; } catch (x) { return or; } };
  R.save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) { /* it still works, it just forgets */ } };

  // Phones only allow sound after a tap, so ready() is called from the button that starts a timer.
  R.ready = function () { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (x) { audio = null; } };
  R.chime = function () {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    if (!audio) return;
    [660, 880].forEach(function (f, i) {
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.22;
      o.frequency.value = f; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.start(t); o.stop(t + 0.65);
    });
  };

  // A countdown that stays right when the screen has been off: it works from the time it should end.
  R.countdown = function (seconds, tick, done) {
    var end = 0, left = seconds, id = 0, c = {};
    function now() { left = (end - Date.now()) / 1000; if (left <= 0) { left = 0; c.stop(); tick(0); done(); } else tick(left); }
    c.start = function () { if (id || left <= 0) return; end = Date.now() + left * 1000; id = setInterval(now, 250); tick(left); };
    c.stop = function () { clearInterval(id); id = 0; };
    c.running = function () { return !!id; };
    return c;
  };

  var lock = null, want = false;
  function hold() { if (want && navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () { /* the screen dims as usual */ }); }
  R.awake = function (on) { want = on; if (on) hold(); else if (lock) { lock.release(); lock = null; } };
  document.addEventListener('visibilitychange', hold);

  // How was it? One tap goes where the service's forms go (see site.js), with no name and no email address.
  R.verdict = function (box, about) {
    if (!M.signupUrl) return;
    var fs = M.signupUrl === 'formsubmit', wrap = R.el('div', 'r-verdict'), chips = R.el('div', 'chips'), said = R.el('small', '', 'One tap. We don’t get your name.');
    wrap.appendChild(R.el('p', '', 'How was it?')); wrap.appendChild(chips); wrap.appendChild(said); said.setAttribute('aria-live', 'polite');
    ['Loved it', 'It was OK', 'Not for us'].forEach(function (words) {
      var b = R.el('button', '', words); b.type = 'button';
      b.addEventListener('click', function () {
        var all = chips.querySelectorAll('button'), data = { service: M.name, kind: 'feedback', email: '', message: about + '. Verdict: ' + words };
        var off = function (v) { Array.prototype.forEach.call(all, function (x) { x.disabled = v; }); };
        off(true); b.setAttribute('aria-pressed', 'true');
        if (fs) { delete data.email; data._subject = M.name + ': new feedback'; data._template = 'table'; data._captcha = 'false'; }
        fetch(fs ? 'https://formsubmit.co/ajax/' + M.address() : M.signupUrl, { method: 'POST', referrerPolicy: 'origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); said.textContent = 'Thanks. That helps us make it better.'; })
          .catch(function () { off(false); b.removeAttribute('aria-pressed'); said.textContent = 'That didn’t send. Tap to try again when you have signal.'; });
      });
      chips.appendChild(b);
    });
    box.appendChild(wrap);
  };
})(window.MK);
