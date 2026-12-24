/* MK Ride: the page. The week itself is worked out in week.js. Everything a family types stays in the address after the #,
   which browsers never send to a server, so the link they share is the only copy. */
(function () {
  'use strict';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  var RUNS = { am: 'To school', pm: 'Home' }, MOST = 5, HOME = 'https://mkbeta.co.uk/ride/';
  var $ = function (id) { return document.getElementById(id); };
  var all = function () { return [true, true, true, true, true]; };
  var fam = function () { return { name: '', kids: 1, seats: 3, can: { am: all(), pm: all() } }; };
  var state = { am: true, pm: true, fams: [fam(), fam()] }, week = null;

  /* ---------- The plan, in the link ---------- */
  var bits = function (a) { return a.reduce(function (n, v, i) { return n + (v ? 1 << i : 0); }, 0); };
  var unbits = function (n) { return DAYS.map(function (d, i) { return !!(n & (1 << i)); }); };
  function pack() {
    var data = [1, (state.am ? 1 : 0) + (state.pm ? 2 : 0)].concat(state.fams.map(function (f) { return [f.name.trim(), f.kids, f.seats, bits(f.can.am), bits(f.can.pm)]; }));
    var bytes = new TextEncoder().encode(JSON.stringify(data)), s = '';
    bytes.forEach(function (b) { s += String.fromCharCode(b); });
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unpack(code) {
    try {
      var s = atob(code.replace(/-/g, '+').replace(/_/g, '/')), data = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, function (c) { return c.charCodeAt(0); })));
      var num = function (v, lo, hi, or) { v = Math.round(Number(v)); return v >= lo && v <= hi ? v : or; };
      var rows = data.slice(2, 2 + MOST);
      if (data[0] !== 1 || rows.length < 2) return null;
      var runs = num(data[1], 1, 3, 3);
      return { am: !!(runs & 1), pm: !!(runs & 2), fams: rows.map(function (r) {
        return { name: String(r[0] || '').slice(0, 20), kids: num(r[1], 1, 5, 1), seats: num(r[2], 1, 6, 3), can: { am: unbits(num(r[3], 0, 31, 31)), pm: unbits(num(r[4], 0, 31, 31)) } };
      }) };
    } catch (e) { return null; }
  }

  /* ---------- Drawing ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function label(i) { return state.fams[i].name.trim() || (i ? 'Family ' + (i + 1) : 'You'); }
  function runs() { return ['am', 'pm'].filter(function (r) { return state[r]; }); }

  function number(f, key, word, lo, hi) {
    var box = el('div', 'num'), out = el('output', '', f[key]), set = function (by) { return function () { f[key] += by; out.textContent = f[key]; less.disabled = f[key] <= lo; more.disabled = f[key] >= hi; changed(); }; };
    var less = el('button', '', '−'), more = el('button', '', '+');
    less.type = more.type = 'button';
    less.setAttribute('aria-label', 'Fewer ' + word.toLowerCase()); more.setAttribute('aria-label', 'More ' + word.toLowerCase());
    less.disabled = f[key] <= lo; more.disabled = f[key] >= hi;
    less.onclick = set(-1); more.onclick = set(1);
    box.append(el('span', '', word), less, out, more);
    return box;
  }

  function families() {
    var host = $('families');
    host.textContent = '';
    state.fams.forEach(function (f, i) {
      var card = el('div', 'fam f' + i), name = el('input');
      card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'Family ' + (i + 1));
      name.type = 'text'; name.value = f.name; name.maxLength = 20; name.autocomplete = 'off'; name.id = 'name-' + i;
      name.placeholder = i ? 'Their first name' : 'Your first name';
      name.setAttribute('aria-label', name.placeholder);
      name.oninput = function () { f.name = name.value; changed(); };
      name.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); name.blur(); } };
      card.append(name);
      if (state.fams.length > 2) {
        card.classList.add('can-go');
        var x = el('button', 'gone'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + label(i));
        x.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>';
        x.onclick = function () { state.fams.splice(i, 1); families(); changed(); $('add').focus(); };
        card.append(x);
      }
      var nums = el('div', 'nums');
      nums.append(number(f, 'kids', 'Children', 1, 5), number(f, 'seats', 'Back seats', 1, 6));
      nums.lastChild.classList.add('seats');               // only shown once the children wouldn't fit in most cars
      card.append(nums);
      runs().forEach(function (r) {
        var row = el('div', 'when');
        row.append(el('span', '', RUNS[r]));
        DAYS.forEach(function (d, n) {
          var b = el('button', '', d.slice(0, d === 'Tue' || d === 'Thu' ? 2 : 1));
          b.type = 'button'; b.setAttribute('aria-pressed', f.can[r][n]); b.setAttribute('aria-label', LONG[n] + ', ' + RUNS[r].toLowerCase());
          b.onclick = function () { f.can[r][n] = !f.can[r][n]; b.setAttribute('aria-pressed', f.can[r][n]); changed(); };
          row.append(b);
        });
        card.append(row);
      });
      card.append(el('p', 'full'));
      host.append(card);
    });
    $('add').hidden = state.fams.length >= MOST;
  }

  var between = function (lo, hi) { return lo === hi ? String(lo) : lo + (hi - lo > 1 ? ' to ' : ' or ') + hi; };
  function headline(w) {
    var n = state.fams.length;
    if (!w.drivers.length) return w.fits.some(Boolean) ? 'Nobody can drive yet' : w.kids + ' children won’t fit in one car';
    if (w.empty) return w.empty === 1 ? '1 run has no driver' : w.empty + ' runs have no driver';
    var same = w.drivers.length === n && w.low.every(function (l, i) { return l === w.low[0] && w.high[i] === w.high[0]; });
    if (same) return 'You each drive ' + between(w.low[0], w.high[0]) + ' ' + (w.high[0] === 1 ? 'run' : 'runs') + ' a week, not ' + w.runs;
    return 'Your week';
  }

  function draw() {
    var w = week = MKWeek.plan(state.fams, runs());
    $('week-h').textContent = headline(w);
    $('heads').textContent = '';
    $('heads').append(el('th'));
    runs().forEach(function (r) { var h = el('th', '', RUNS[r]); h.scope = 'col'; $('heads').append(h); });
    $('days').textContent = '';
    DAYS.forEach(function (d, n) {
      var row = el('tr'), h = el('th', '', d); h.scope = 'row'; row.append(h);
      runs().forEach(function (r) {
        var s = w.slots.filter(function (x) { return x.day === n && x.run === r; })[0], c;
        if (!s.who) c = el('td', 'none', 'Nobody');
        else if (s.who.length > 1) { c = el('td', 'turns', 'Take turns'); c.append(el('small', '', s.who.map(label).join(', then '))); }
        else { c = el('td', 'f' + s.who[0], label(s.who[0])); if (s.backup !== undefined) c.append(el('small', '', 'or ' + label(s.backup) + ' if ill')); }
        row.append(c);
      });
      $('days').append(row);
    });
    $('tally').textContent = state.fams.map(function (f, i) { return label(i) + ' ' + between(w.low[i], w.high[i]); }).join('  ·  ');
    $('tally').hidden = !w.drivers.length || headline(w) !== 'Your week';
    var some = w.fits.some(Boolean), seats = w.kids > 3 || !some || state.fams.some(function (f) { return f.seats !== 3; });
    $('table').hidden = !w.drivers.length;
    $('big').hidden = some;
    [].forEach.call(document.querySelectorAll('.seats'), function (p) { p.hidden = !seats; });
    [].forEach.call(document.querySelectorAll('.full'), function (p, i) {
      p.hidden = w.fits[i] || !some;
      p.textContent = w.kids + ' children won’t fit, so this family can’t drive.';
    });
    tell();
  }

  /* ---------- What gets sent ---------- */
  function message() {
    var w = week, two = runs().length === 2, lines = [];
    var same = headline(w).indexOf('You each') === 0;
    var say = function (s) {
      if (!s.who) return 'nobody yet';
      if (s.who.length > 1) return 'take turns (' + s.who.map(label).join(', then ') + ')';
      return label(s.who[0]);
    };
    DAYS.forEach(function (d, n) {
      var day = w.slots.filter(function (x) { return x.day === n; }), am = day.filter(function (x) { return x.run === 'am'; })[0], pm = day.filter(function (x) { return x.run === 'pm'; })[0];
      if (two && am.who && pm.who && am.who.join() === pm.who.join()) lines.push(d + ': ' + say(am) + (am.who.length > 1 ? '' : ', both ways'));
      else if (two) lines.push(d + ': to school ' + say(am) + '. Home ' + say(pm));
      else lines.push(d + ': ' + say(am || pm));
    });
    var what = two ? 'the school run' : state.am ? 'the run to school' : 'the run home from school';
    var fair = same ? 'We’d each drive ' + between(w.low[0], w.high[0]) + ' a week instead of ' + w.runs + ', on the same days every week.' : 'It’s the same days every week.';
    return ['Shall we share ' + what + '? ' + fair, lines.join('\n'),
      'To agree: who steps in if someone’s ill, how long we wait, club days, car seats, and a week’s notice to stop.',
      'See it or change it: ' + HOME + '#' + pack()].join('\n\n');
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return Promise.reject();
  }
  function done(words) { $('sent').textContent = words; $('sent').hidden = false; size(); }
  function byHand(text) { $('text').value = text; $('text').hidden = false; done('Copy this into your chat.'); $('text').focus(); $('text').select(); }
  function wrong(words, at) { $('err').textContent = words; $('err').hidden = false; if (at) at.focus(); size(); }
  function send() {
    $('err').hidden = true; $('sent').hidden = true; $('text').hidden = true;
    var blank = state.fams.map(function (f) { return f.name.trim(); }).indexOf('');
    if (!week.drivers.length) return wrong(week.fits.some(Boolean) ? 'Tap a day somebody can drive.' : 'Too many children for one car.');
    if (blank >= 0) return wrong('Add a first name for each family.', $('name-' + blank));
    var text = message(), touch = window.matchMedia('(pointer: coarse)').matches;
    var viaCopy = function () { copy(text).then(function () { done('Copied. Paste it into your chat.'); }, function () { byHand(text); }); };
    if (touch && navigator.share) navigator.share({ text: text }).then(function () { done('Sent. If they change it, they’ll send you a new link.'); }, function (e) { if (!e || e.name !== 'AbortError') viaCopy(); });
    else viaCopy();
  }

  /* ---------- Inside mkride.co.uk ---------- */
  var inside = window.parent !== window;
  function size() { if (inside) window.parent.postMessage({ type: 'mkride-height', height: document.querySelector('main').getBoundingClientRect().height + 16 }, '*'); }
  function tell() { requestAnimationFrame(size); }

  function changed() {
    $('sent').hidden = true; $('text').hidden = true; $('err').hidden = true;
    draw();
    if (!inside) history.replaceState({ mine: true }, '', '#' + pack());
  }
  function start() {
    var got = location.hash.length > 8 && unpack(location.hash.slice(1));
    if (got) state = got;
    if (got && history.state && history.state.mine) got = null;                // their own plan, after a reload
    if (got) {
      $('title').textContent = 'Your school run';
      $('lede').textContent = 'Happy? Say yes in your chat. If not, change it and send it back.';
      $('send').textContent = 'Send it back';
    }
    $('cols').classList.toggle('got', !!got);
    $('send').hidden = $('ask').hidden = !!got; $('change').hidden = !got;
    $('run-am').checked = state.am; $('run-pm').checked = state.pm;
    families(); draw();
  }
  ['am', 'pm'].forEach(function (r) {
    $('run-' + r).onchange = function () {
      var other = r === 'am' ? 'pm' : 'am';
      state[r] = this.checked;
      if (!state.am && !state.pm) { state[other] = true; $('run-' + other).checked = true; }     // always one of the two
      families(); changed();
    };
  });
  $('add').onclick = function () { state.fams.push(fam()); families(); changed(); $('name-' + (state.fams.length - 1)).focus(); };
  $('who').onsubmit = function (e) { e.preventDefault(); };
  $('send').onclick = send;
  $('change').onclick = function () { $('cols').classList.remove('got'); $('send').hidden = false; $('change').hidden = true; tell(); $('who').scrollIntoView(); $('run-am').focus({ preventScroll: true }); };
  $('contact').href = 'mailto:' + ['bookings', 'mkride.co.uk'].join('@');
  window.addEventListener('hashchange', function () { if (unpack(location.hash.slice(1))) start(); });
  window.addEventListener('resize', tell);
  if (inside) document.documentElement.classList.add('inside');
  start();
})();
