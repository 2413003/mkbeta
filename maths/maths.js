/* MK Math on MK Beta: the 48 to fix at home, the host's folder, and booking. The evenings come from MK Math's own settings, so nothing here goes out of date by itself: if they don't load, or nothing can be booked, booking isn't shown. */
(function () {
  'use strict';
  var X = window.MKFIX, el = X.el, $ = function (id) { return document.getElementById(id); }, SITE = 'https://2413003.github.io/mkmath-site/assets/js/';

  // Where the last line already ends in the answer, or each part has its own line, it isn't shown twice.
  function said(x) { var text = function (h) { return el('p', '', h).textContent.replace(/\s+/g, ''); }, a = text(x.a); return /^\(a\)/.test(a) || text(x.steps[x.steps.length - 1]).slice(-a.length) === a; }

  // ---------- at home: one question at a time ----------
  X.groups.forEach(function (g) {
    $('items').appendChild(el('h3', '', g.name)); var box = el('div');
    g.items.forEach(function (x) {
      var d = el('details', 'item', '<summary><b>' + x.no + '</b><span><strong>' + x.name + '</strong>' + x.eg + '</span></summary>'), calc = x.calc ? '<p class="calc">You’ll need a calculator.</p>' : '';
      d.id = 'q' + x.no;
      var w = el('div', 'halves', '<div class="half"><h4>See it done</h4><div class="fx">' + x.q + '</div><ol>' + x.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' + (said(x) ? '' : '<p class="ans">' + x.a + '</p>') + '</div><div class="half"><h4>Cover that up. Now you</h4><div class="fx">' + x.q2 + '</div>' + calc + '</div>');
      var b = el('button', 'btn quiet small', 'Show the answer'), out = el('p', 'out', x.a2); b.type = 'button'; out.hidden = true;
      b.addEventListener('click', function () { out.hidden = !out.hidden; b.textContent = out.hidden ? 'Show the answer' : 'Hide the answer'; });
      w.lastChild.appendChild(b); w.lastChild.appendChild(out); out.setAttribute('role', 'status'); d.appendChild(w); box.appendChild(d);
    });
    $('items').appendChild(box);
  });

  // ---------- the folder, printed ----------
  var all = X.groups.reduce(function (a, g) { return a.concat(g.items); }, []), F = $('folder');
  F.appendChild(X.list());
  for (var i = 0; i < all.length; i += 4) {
    var s = el('article', 'sheet fours');
    all.slice(i, i + 4).forEach(function (x) {
      s.appendChild(el('section', 'row', '<h2><span>' + x.no + '</span><span>' + x.name + '</span>' + (x.calc ? '<small>Calculator</small>' : '') + '</h2><div><h3>See it done</h3><div class="fx">' + x.q + '</div><ol>' + x.steps.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' + (said(x) ? '' : '<p class="ans">' + x.a + '</p>') + '</div><div class="you"><h3>Cover that up. Now you, on your own paper</h3><div class="fx">' + x.q2 + '</div></div>'));
    });
    F.appendChild(s);
  }
  var a = el('article', 'sheet answers', '<h1>Answers</h1>'), c = el('div', 'cols');
  all.forEach(function (x) { c.appendChild(el('p', '', '<b>' + x.no + '</b><span>' + x.a2 + '</span>')); }); a.appendChild(c); F.appendChild(a);
  if (location.hash === '#folder') $('host').hidden = false;
  $('print').addEventListener('click', function () { window.print(); });

  // ---------- booking: pick an evening, a first name and an email. No grade and no tier, because nobody needs them on the night ----------
  // site.js sends it. The email's title says which evening, so bookings can be counted without opening them.
  var K = window.MK, form = $('form'), open = [], NONE = 'none', LATE = 45; K.name = 'MK Math';
  var ADULTS = false;   // true once Galen says people who have left school can come
  function short(o) { return M().longDate(o.date).replace(/^(\w{3})\w*/, '$1'); } function M() { return window.MKM; }
  function picked() { var i = form.querySelector('[name="date"]:checked'); return i && open[i.dataset.n]; }
  function line(text) { var p = el('p'); p.textContent = text; return p; }
  // Three quarters of an hour after it starts the chess host is still at the door, and nobody sits with the students until five minutes later.
  function late(s) { var t = s.start.split(':'), m = t[0] * 60 + +t[1] + LATE; return 'Can’t make ' + (t[0] % 12 || 12) + (t[1] === '00' ? '' : ':' + t[1]) + '? Come by ' + (Math.floor(m / 60) % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + '.'; }
  function gone(o) { var t = o.session.start.split(':'), n = new Date(); return +n > +new Date(o.date.getFullYear(), o.date.getMonth(), o.date.getDate(), t[0], +t[1] + LATE); }
  function price(o) { return M().freeTo && M().dateKey(o.date) <= M().freeTo ? 'Free' : M().prices.session; }
  function at(s) { return (s.address.indexOf(s.place) < 0 ? s.place + ', ' : '') + s.venue + ', ' + s.address; }   // the building's own name, then the room
  function where(o) {
    var s = o.session, p = line(at(s) + '. ' + (s.how || '') + ' '), a = el('a', 'map', 'Map');
    a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((s.address.indexOf(s.place) < 0 ? s.place : s.venue) + ', ' + s.address); p.appendChild(a); return p;
  }
  function utc(o, t) {   // the same moment, as calendars want it: an hour earlier once the clocks go forward
    var h = t.split(':'), d = new Date(Date.UTC(o.date.getFullYear(), o.date.getMonth(), o.date.getDate(), h[0], h[1])), there = +d.toLocaleString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', hourCycle: 'h23' });
    return new Date(d - (there - h[0]) * 36e5).toISOString().replace(/[-:]|\.\d+/g, '');
  }
  function calendar(o) {
    var s = o.session, safe = function (x) { return x.replace(/([,;\\])/g, '\\$1'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MK Math//EN', 'BEGIN:VEVENT', 'UID:' + M().dateKey(o.date) + '@mkbeta.co.uk', 'DTSTAMP:' + utc(o, s.start), 'DTSTART:' + utc(o, s.start), 'DTEND:' + utc(o, s.end),
      'SUMMARY:MK Math: fix your mock', 'LOCATION:' + safe(at(s)), 'DESCRIPTION:' + safe('Say you’re here for maths. ' + late(s) + ' mkbeta.co.uk/maths'), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  }
  function show() {
    var o = picked(); $('going').hidden = !o; $('not').hidden = !!o; form.querySelector('.err').hidden = true;
    form.dataset.send = form.querySelector('.one-box .btn').textContent = o ? 'Book ' + M().longDate(o.date) : 'Tell us';
    if (!o) return;
    $('spot').textContent = ''; [line(M().timeRange(o.session) + '. ' + price(o) + '. ' + late(o.session)), where(o), line(o.session.under16)].forEach(function (p) { var s = el('span'); while (p.firstChild) s.appendChild(p.firstChild); $('spot').appendChild(s); });
  }
  // What they see once it's sent, written first because sending clears the form.
  function after(o) {
    var d = $('done'), h = el('h2'), acts = el('div', 'btns'), cal, cant; d.textContent = ''; d.appendChild(h);
    if (!o) { h.textContent = 'Thank you'; d.appendChild(line('That helps us pick better evenings. There are 48 to fix at home, below.')); return; }
    h.textContent = 'See you on ' + M().longDate(o.date);
    [line(M().timeRange(o.session) + '. ' + late(o.session)), where(o), line('Say you’re here for maths. Bring your mock if you can, and a calculator.'), line(o.session.under16)].forEach(function (p) { d.appendChild(p); });
    cal = el('a', 'btn light', 'Add to calendar'); cal.href = URL.createObjectURL(new Blob([calendar(o)], { type: 'text/calendar' })); cal.download = 'mk-math.ics'; acts.appendChild(cal);
    cant = el('a', 'btn ghost', 'Can’t come?'); cant.href = 'mailto:' + K.address() + '?subject=' + encodeURIComponent('MK Math: can’t come on ' + M().longDate(o.date)); acts.appendChild(cant);
    d.appendChild(acts); d.appendChild(line('Keep a note of this. We won’t email unless something changes.')); d.lastChild.className = 'small';
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'date') show(); });
  $('done').addEventListener('focus', function () { $('book').scrollIntoView({ behavior: 'instant' }); });   // the box is shorter now, so bring its top back
  form.addEventListener('input', function () { form.querySelector('.err').hidden = true; });
  form.addEventListener('submit', function (e) {   // before site.js sends it
    var o = picked(), err = form.querySelector('.err'), f = form.elements, mail = f.email.value.trim();
    var need = o && !f.name.value.trim() ? ['Add the student’s first name.', f.name] : o && !/^\S+@\S+\.\S+$/.test(mail) ? [mail ? 'Check your email address.' : 'Add an email, so we can tell you if something changes.', f.email] : !o && !f.suit.value.trim() ? ['Write a few words first.', f.suit] : null;
    if (need) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = need[0]; err.hidden = false; need[1].focus(); return; }
    if (!o) f.email.value = '';   // they typed it for an evening they then couldn't make: not needed, so not sent
    form.dataset.kind = o ? 'booking: ' + short(o) + ', ' + o.session.place : 'answer: can’t make the dates';
    form.dataset.ask = o ? 'I’d like a place.' : 'I can’t make these evenings.'; after(o);
  });

  // The evenings, prices and rules are MK Math's own settings.
  function script(f) { return new Promise(function (ok, no) { var t = document.createElement('script'); t.onload = ok; t.onerror = no; t.src = SITE + f; document.head.appendChild(t); }); }
  script('config.js').then(function () { return script('data.js'); }).then(function () {
    open = M().upcoming(9).filter(function (o) { return !o.cancelled && (!M().bookTo || M().dateKey(o.date) <= M().bookTo) && !gone(o); }); if (!open.length) return;
    var box = el('div', 'dates'); $('dates').appendChild(box);
    open.concat(null).forEach(function (o, n) {
      var l = el('label', 'date'), i = el('input'), s = el('span'), b = el('strong'); i.type = 'radio'; i.name = 'date'; i.dataset.n = n; i.value = o ? short(o) + ', ' + o.session.place : NONE; i.defaultChecked = !n;
      b.textContent = o ? short(o) : 'I can’t make these'; s.appendChild(b); if (o) s.appendChild(document.createTextNode(o.session.place)); l.appendChild(i); l.appendChild(s); box.appendChild(l);
    });
    if (ADULTS) $('help').parentNode.appendChild(document.createTextNode(' Left school? You can come too, if you’re working towards GCSE maths.'));
    show(); $('book').hidden = $('who').hidden = $('when').hidden = false; $('help').hidden = !M().helper;   // only once MK Math's settings promise someone every evening
    $('when').textContent = 'Next: ' + M().longDate(open[0].date) + ', ' + open[0].session.place + '. ' + price(open[0]);
    if (location.hash === '#book') $('book').scrollIntoView();
  }).catch(function () { /* the rest of the page works without it */ });
})();
