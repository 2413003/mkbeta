/* MK Adventure: one challenge, step by step. Everything loads at the start, so it keeps working without signal. */
(function (R) {
  'use strict';
  var main = document.getElementById('main'), place = document.getElementById('where-in'), el = R.el, KEY = 'mk-adventure-done', timer = null;
  var id = location.hash.slice(1), c = window.CHALLENGES.filter(function (x) { return x.id === id; })[0], done = R.load(KEY, []);
  if (!c) { location.replace('../#challenges'); return; }
  document.title = c.name + ' | MK Adventure';
  window.addEventListener('hashchange', function () { location.reload(); });

  // Simple print shapes: enough to tell the four apart in mud.
  var TRACKS = [
    ['Badger', 'Five toes in a row, long claws. About 6.5cm wide.', '<path d="M22 66c0-12 13-18 28-18s28 6 28 18-10 20-28 20-28-8-28-20z"/><ellipse cx="20" cy="42" rx="6.5" ry="8.5"/><ellipse cx="35" cy="34" rx="6.5" ry="9"/><ellipse cx="51" cy="32" rx="6.5" ry="9"/><ellipse cx="66" cy="35" rx="6.5" ry="9"/><ellipse cx="80" cy="44" rx="6" ry="8"/><path d="M18 24l3-13 3 13zM33 16l3-14 3 14zM49 14l3-14 3 14zM65 17l3-14 3 14zM79 27l4-13 2 14z"/>'],
    ['Fox', 'Four toes in a narrow diamond, with claws.', '<path d="M50 58c10 0 17 11 17 19 0 7-8 8-17 8s-17-1-17-8c0-8 7-19 17-19z"/><ellipse cx="28" cy="52" rx="7" ry="12" transform="rotate(-12 28 52)"/><ellipse cx="72" cy="52" rx="7" ry="12" transform="rotate(12 72 52)"/><ellipse cx="41" cy="31" rx="7" ry="13"/><ellipse cx="59" cy="31" rx="7" ry="13"/><path d="M39 14l3-10 3 10zM55 14l3-10 3 10zM22 36l0-9 5 8zM73 35l5-8 0 9z"/>'],
    ['Muntjac', 'Two small, pointed slots, side by side. About 3cm long.', '<path d="M46 86c-10 0-15-8-14-22 1-18 6-34 13-46 3 12 5 26 5 42 0 14 0 26-4 26z"/><path d="M57 82c9 0 14-7 13-20-1-17-6-31-12-42-3 11-5 24-5 39 0 13 0 23 4 23z"/>'],
    ['Bird', 'Three toes forward, one back, like an arrow.', '<g fill="none" stroke="#1d1d1f" stroke-width="7" stroke-linecap="round"><path d="M50 60V14M50 60L20 28M50 60L80 28M50 60V88"/></g>']
  ];
  function tracks() {
    var ul = el('ul', 'tracks');
    TRACKS.forEach(function (t) { var li = el('li'); li.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + t[2] + '</svg>'; li.appendChild(el('strong', '', t[0])); li.appendChild(el('span', '', t[1])); ul.appendChild(li); });
    return ul;
  }

  // Sunset in Milton Keynes (52.04 N, 0.76 W), good to a minute or two.
  function sunset(d) {
    var rad = Math.PI / 180, day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
    var g = 2 * Math.PI / 365 * (day - 1 + 0.25);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(52.04 * rad) * Math.cos(dec)) - Math.tan(52.04 * rad) * Math.tan(dec)) / rad;
    return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) + (720 - 4 * (-0.76 - ha) - eq) * 6e4);
  }
  window.SUNSET = sunset;
  function clockTime(d) { return d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Europe/London' }).replace(/\s/g, '').toLowerCase(); }

  function screen(fill, focus) {
    if (timer) { timer.stop(); timer = null; }
    main.textContent = ''; fill(); window.scrollTo(0, 0);
    var h = main.querySelector('h1, h2'); if (h) { h.tabIndex = -1; if (focus) h.focus({ preventScroll: true }); }
  }
  function foot(buttons) {
    var f = el('div', 'r-foot');
    buttons.forEach(function (b) { var x = el(b[2] ? 'a' : 'button', 'btn' + (b[3] ? ' quiet' : ''), b[0]); if (b[2]) x.href = b[2]; else { x.type = 'button'; x.addEventListener('click', b[1]); } f.appendChild(x); });
    main.appendChild(f);
  }
  function row(dl, name, value) { var d = el('div'); d.appendChild(el('dt', '', name)); var dd = el('dd'); if (typeof value === 'string') dd.textContent = value; else dd.appendChild(value); d.appendChild(dd); dl.appendChild(d); return dd; }

  function intro(focus) {
    place.textContent = ''; R.awake(false);
    screen(function () {
      var body = el('div', 'r-body'), dl = el('dl', 'r-meta');
      body.appendChild(el('h1', '', c.name)); body.appendChild(el('p', '', c.line));
      var care = el('p', 'r-note'); care.appendChild(el('b', '', 'Grown-ups: ')); care.appendChild(document.createTextNode(c.care + ' You’re looking after your own child throughout.')); body.appendChild(care);
      row(dl, 'Time', 'About ' + (c.mins < 60 ? c.mins + ' minutes' : c.mins === 60 ? 'an hour' : 'an hour and a half'));
      if (c.good.indexOf('dark') >= 0) row(dl, 'Sunset today', clockTime(sunset(new Date())));
      var dd = row(dl, 'Where', c.where);
      if (c.links) { var ls = el('ul'); c.links.forEach(function (l) { var li = el('li'), a = el('a', '', l[0]); a.href = l[1]; a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a); ls.appendChild(li); }); dd.appendChild(ls); }
      var ul = el('ul'); c.bring.forEach(function (b) { ul.appendChild(el('li', '', b)); }); row(dl, 'Bring', ul);
      body.appendChild(dl);
      main.appendChild(body);
      foot([['Start', function () { R.ready(); R.awake(true); step(0); }]]);
    }, focus);
  }

  function step(i) {
    var s = c.steps[i], last = i === c.steps.length - 1;
    place.textContent = 'Step ' + (i + 1) + ' of ' + c.steps.length;
    screen(function () {
      var body = el('div', 'r-body'), bars = el('div', 'r-steps'); bars.setAttribute('aria-hidden', 'true');
      c.steps.forEach(function (x, n) { bars.appendChild(el('i', n <= i ? 'on' : '')); });
      body.appendChild(bars); body.appendChild(el('h2', '', s[0])); body.appendChild(el('p', '', s[1]));
      if (s[3] === 'tracks') body.appendChild(tracks());
      if (s[2]) {
        var t = el('div', 'r-timer'), out = el('output', '', R.clock(s[2] * 60)), b = el('button', 'btn small', 'Start timer'); b.type = 'button';
        timer = R.countdown(s[2] * 60, function (left) { out.textContent = R.clock(left); }, function () { t.classList.add('is-done'); out.textContent = 'Time’s up'; b.hidden = true; R.chime(); });
        b.addEventListener('click', function () { R.ready(); if (timer.running()) { timer.stop(); b.textContent = 'Carry on'; } else { timer.start(); b.textContent = 'Pause'; } });
        t.appendChild(out); t.appendChild(b); body.appendChild(t);
      }
      if (i === 1) { var n = el('p', 'r-note'); n.appendChild(el('b', '', 'Aged 5 to 7? ')); n.appendChild(document.createTextNode(c.younger + ' ')); n.appendChild(el('b', '', '8 to 11? ')); n.appendChild(document.createTextNode(c.older)); body.appendChild(n); }
      main.appendChild(body);
      foot([['Back', function () { if (i) step(i - 1); else intro(true); }, '', true], [last ? 'We did it' : 'Next', function () { if (last) finish(); else step(i + 1); }]]);
    }, true);
  }

  function finish() {
    place.textContent = ''; R.awake(false);
    if (done.indexOf(c.id) < 0) { done.push(c.id); R.save(KEY, done); }
    var all = window.CHALLENGES, count = all.filter(function (x) { return done.indexOf(x.id) >= 0; }).length;
    screen(function () {
      var body = el('div', 'r-body'), t = el('div', 'tally');
      body.appendChild(el('h1', '', count === all.length ? 'You’ve done them all.' : 'Challenge done.'));
      body.appendChild(el('p', '', count + ' of ' + all.length + ' finished.'));
      t.setAttribute('aria-hidden', 'true'); all.forEach(function (x, n) { t.appendChild(el('i', n < count ? 'on' : '')); }); body.appendChild(t);
      R.verdict(body, 'Challenge: ' + c.name); main.appendChild(body);
      foot([['Choose the next one', null, '../#challenges']]);
    }, true);
  }
  intro(false);
})(window.RUN);
