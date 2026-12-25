/* MK Chess host page. The dates come from MK Chess's own calendar feed, so a cancelled evening is never offered or printed.
   Nothing typed or written here is stored or sent: names go on paper, and the host keeps it. */
(function () {
  'use strict';
  var FEED = 'https://mkchess.co.uk/calendar.ics', ROWS = 19;
  var $ = function (id) { return document.getElementById(id); };
  var evenings = [], chosen = 0;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function day(t, short) { return new Date(t).toLocaleDateString('en-GB', { timeZone: 'Europe/London', weekday: short ? 'short' : 'long', day: 'numeric', month: 'long' }).replace(',', ''); }
  function clock(t) { return new Date(t).toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, '').toLowerCase(); }
  function times(e) { return clock(e.from).replace(/[ap]m$/, '') + '–' + clock(e.to); }

  /* The hosted evenings still to come, soonest first. The pub night has no host, so it isn't here. */
  function read(text) {
    return text.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).map(function (v) {
      function get(k) { var m = new RegExp('^' + k + '[^:\\n]*:(.*)$', 'm').exec(v); return m ? m[1].trim().replace(/\\([,;])/g, '$1') : ''; }
      function at(k) { return Date.parse(get(k).replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d).*/, '$1-$2-$3T$4:$5:00Z')); }
      var name = /^(?:Play|Learn) Chess\s+\W+\s+(.+)$/.exec(get('SUMMARY'));
      return { from: at('DTSTART'), to: at('DTEND'), place: name && name[1], where: get('LOCATION').replace(', Milton Keynes ', ', ') };
    }).filter(function (e) { return e.place && e.to > Date.now(); }).sort(function (a, b) { return a.from - b.from; });
  }

  function spot(p) { return p === 'Bletchley' ? 'in Bletchley' : (/Centre$/.test(p) ? 'at the ' : 'at ') + p; }

  function signIn(e) {
    var s = el('article', 'sheet'), t = el('table', 'sign'), head = el('tr'), count = el('p', 'count');
    s.appendChild(el('h1', '', 'Sign-in'));
    s.appendChild(el('p', 'when', e ? e.place + ', ' + day(e.from) + ', ' + times(e) + '. The host fills this in and keeps it.' : 'Date and place: ______________________________'));
    [['Name', 47], ['Emergency phone', 34], ['Under 16: their adult', 34], ['Visit', 35], ['Has played', 40]].forEach(function (c) { var h = el('th', '', c[0]); h.style.width = c[1] + 'mm'; head.appendChild(h); });
    t.appendChild(head);
    for (var i = 0; i < ROWS; i++) {
      var r = el('tr');
      for (var j = 0; j < 3; j++) r.appendChild(el('td'));
      [['1st', '2nd', '3+'], ['No', 'Some', 'Lots']].forEach(function (set) { var d = el('td'), w = el('div', 'ticks'); set.forEach(function (x) { w.appendChild(el('span', 'tick', x)); }); d.appendChild(w); r.appendChild(d); });
      t.appendChild(r);
    }
    s.appendChild(t);
    ['Came', '1st visit', '2nd visit'].forEach(function (x) { var n = el('span', '', x); n.appendChild(el('i')); count.appendChild(n); });
    s.appendChild(count);
    return s;
  }
  function sayIt() {
    var s = el('article', 'sheet'), list = $('say').cloneNode(true);
    list.removeAttribute('id'); list.className = 'p-say'; list.querySelector('#bye').removeAttribute('id');
    s.appendChild(el('h1', '', 'What to say')); s.appendChild(list);
    return s;
  }
  function cards(next) {
    var s = el('article', 'sheet cards');
    for (var i = 0; i < 8; i++) {   // eight to a sheet
      var c = el('div', 'card'), h = el('h2', '', 'Next game: you and');
      h.appendChild(el('i')); c.appendChild(h);
      next.forEach(function (e) { var p = el('p'); p.appendChild(el('b', '', day(e.from) + ', ' + times(e))); p.appendChild(document.createTextNode(e.where)); c.appendChild(p); });
      var end = el('p', 'end', 'One evening a month is free. £2.99 a month for all.');
      end.appendChild(el('span', '', 'mkchess.co.uk')); c.appendChild(end);
      s.appendChild(c);
    }
    return s;
  }
  function build() {
    var e = evenings[chosen], next = evenings.slice(chosen + 1, chosen + 3), pack = $('pack');
    $('bye').textContent = next[0] ? 'See you on ' + day(next[0].from) + ' ' + spot(next[0].place) + '?' : 'See you next time?';
    pack.textContent = '';
    pack.appendChild(signIn(e)); pack.appendChild(sayIt());
    if (next.length) for (var i = 0; i < 2; i++) pack.appendChild(cards(next));
  }
  function choose() {
    evenings.slice(0, 3).forEach(function (e, i) {
      var l = el('label', 'chip'), r = el('input');
      r.type = 'radio'; r.name = 'evening'; r.checked = !i;
      r.addEventListener('change', function () { chosen = i; build(); });
      l.appendChild(r); l.appendChild(el('span', '', day(e.from, true) + ', ' + e.place)); $('chips').appendChild(l);
    });
    $('dates').hidden = false;
  }

  build();
  $('print').addEventListener('click', function () { window.print(); });
  fetch(FEED).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
    evenings = read(t);
    if (!evenings.length) throw new Error('no evenings');
    choose(); build(); $('print').disabled = false;
  }).catch(function () {
    evenings = []; build(); $('print').disabled = false;
    $('err').textContent = 'The dates didn’t load. Reload the page, or print now and write the date in. The cards need the dates.';
    $('err').hidden = false;
  });
})();
