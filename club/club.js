/* MK Chess: finds out whether enough children at one school want a club, without the school collecting anything.
   With no question mark in the address this page writes the message to send a school. The link in that message opens the same page as a
   parent sees it: ?at=<school>&c=<days>-<first week>-<last day>-<answer by>-<pence a week>-<children to start>, days 1 (Monday) to 5, dates YYMMDD.
   So a link that has been sent never changes, whatever changes here. It asks for no child's name. site.js sends the answer. */
(function (M) {
  'use strict';
  /* What a new message starts with. The dates are the second half of the spring term, as three Milton Keynes primary schools' pages give it. */
  var START = { from: '2027-02-22', to: '2027-03-25', by: '2027-02-05', price: 4, least: 12 };
  var HOLIDAYS = ['2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31'];   // weekdays with no school in England's 2027 calendar
  var DAY = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], WORDS = ['', 'one week', 'two weeks', 'three weeks', 'four weeks', 'five weeks', 'six weeks', 'seven weeks'];
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function date(s) { var d = new Date(s + 'T12:00:00Z'); return /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s ? d : null; }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function plus(d, n) { return new Date(d.getTime() + n * 864e5); }
  function say(d, noDay) { var o = { timeZone: 'UTC', day: 'numeric', month: 'long' }; if (!noDay) o.weekday = 'long'; return d.toLocaleDateString('en-GB', o).replace(',', ''); }
  function today() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }); }
  function money(p) { return '£' + (p % 100 ? (p / 100).toFixed(2) : p / 100); }
  function name(s) { return String(s || '').replace(/[^\p{L}\p{N} .,'’&()-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).trim(); }

  /* Checks a plan and works out what a parent needs to know. Nothing if it doesn't add up. */
  function plan(school, days, from, to, by, pence, least) {
    var a = date(from), z = date(to), b = date(by);
    if (!school || !days.length || !a || !z || !b || from > to || by > from || !(pence >= 100 && pence <= 2000) || !(least >= 2 && least <= 40)) return null;
    var runs = days.map(function (d) {
      var first = null, n = 0;
      for (var x = a; iso(x) <= to; x = plus(x, 1)) if (x.getUTCDay() === d && HOLIDAYS.indexOf(iso(x)) < 0) { first = first || x; n++; }
      return { first: first, n: n };
    });
    if (runs.some(function (r) { return !r.n; })) return null;
    var same = runs.every(function (r) { return r.n === runs[0].n; }) && runs[0].n < WORDS.length ? runs[0].n : 0;   // a longer run crosses a half-term, so no total
    return { school: school, days: days, from: a, first: runs[0].first, to: z, by: b, pence: pence, least: least, weeks: same };
  }
  function code(p) {
    var d = function (x) { return iso(x).slice(2).replace(/-/g, ''); };
    return 'https://mkbeta.co.uk/club/?at=' + encodeURIComponent(p.school).replace(/%20/g, '+').replace(/['()]/g, function (c) { return '%' + c.charCodeAt(0).toString(16); }) + '&c=' + [p.days.join(''), d(p.from), d(p.to), d(p.by), p.pence, p.least].join('-');
  }
  function read(q) {
    var c = /^([1-5]{1,5})-(\d{6})-(\d{6})-(\d{6})-(\d{3,4})-(\d{1,2})$/.exec(q.get('c') || '');
    if (!c) return null;
    var d = function (s) { return '20' + s.replace(/(\d\d)(\d\d)(\d\d)/, '$1-$2-$3'); };
    var days = c[1].split('').map(Number).filter(function (x, i, all) { return all.indexOf(x) === i; }).sort();
    return plan(name(q.get('at')), days, d(c[2]), d(c[3]), d(c[4]), +c[5], +c[6]);
  }

  // ---------- a parent ----------
  function off(h, p) { $('off').hidden = false; $('off-h').textContent = h; $('off-p').textContent = p; }
  function ask(p) {
    var one = p.days.length === 1, now = today(), late = now > iso(p.by), form = $('form');
    if (now > iso(p.to)) return off('This club’s dates have passed', 'Ask your school what’s on next.');
    $('ask').hidden = false;
    $('at').textContent = p.school;
    $('lede').textContent = (one ? DAY[p.days[0]] + 's after' : 'After') + ' school, for an hour. Years 3 to 6.';
    $('cost').textContent = p.weeks ? money(p.pence * p.weeks) + ' for ' + WORDS[p.weeks] : money(p.pence) + ' a week';
    $('cost-more').textContent = (p.weeks ? money(p.pence) + ' a week, from ' : 'From ') + (one ? say(p.first) : 'the week of ' + say(p.from, true)) + (p.weeks ? '' : ' to ' + say(p.to, true)) + '. Nothing to pay yet.';
    $('if').textContent = late ? 'Answers were due by ' + say(p.by) + '. Tell us anyway, and we’ll say if there’s a place.'
      : 'It starts if ' + p.least + ' children want to come. Answer by ' + say(p.by) + ', and we’ll email you either way.';
    $('next').textContent = late ? 'We’ll email you to say if there’s a place.' : 'We’ll email you after ' + say(p.by) + ', whether it starts or not.';
    $('tell').textContent = 'It needs ' + p.least + ' children. Know someone else who’d like it?';
    $('tell').hidden = $('share').hidden = late;
    $('school-is').value = p.school;
    form.dataset.kind = 'yes for ' + p.school;   // the title of the email that reaches MK, the same for everyone at one school
    if (!one) {
      $('which').hidden = false;
      p.days.forEach(function (d) { $('which-days').appendChild(chip(d)); });
    }
    // Runs before site.js sends it.
    form.addEventListener('submit', function (e) {
      var kids = form.querySelectorAll('#years input:checked').length, err = form.querySelector('.err');
      var need = !kids ? ['Tap your child’s year.', '#years input'] : !one && !form.querySelector('#which input:checked') ? ['Tap a day.', '#which input'] : !form.email.value.trim() ? ['Add your email, so we can tell you.', 'input[type="email"]'] : null;
      if (need) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = need[0]; err.hidden = false; form.querySelector(need[1]).focus(); return; }
      form.dataset.ask = kids + (kids === 1 ? ' child' : ' children') + ' would like to come to a chess club.';
    });
    form.addEventListener('input', function () { form.querySelector('.err').hidden = true; });
    $('share').addEventListener('click', function () {
      var b = this, url = code(p);
      if (navigator.share) navigator.share({ text: 'Would yours like a chess club at ' + p.school + '? It needs ' + p.least + ' children.', url: url }).catch(function () { /* they changed their mind */ });
      else copy(url, function () { b.textContent = 'Link copied'; });
    });
  }

  // ---------- whoever is talking to the school ----------
  function chip(d) { var l = el('label', 'chip'), i = el('input'); i.type = 'checkbox'; i.value = DAY[d]; i.dataset.d = d; l.appendChild(i); l.appendChild(el('span', '', DAY[d])); return l; }
  function copy(text, done) {
    var manual = function () { var t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) done(); } catch (x) { /* leave the button as it was */ } t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual); else manual();
  }
  function list(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || ''; }
  /* The school's checks come before parents hear anything. have: the papers ready to attach, so the message never says one is there when it isn't. */
  function letter(p, link, have) {
    var one = p.days.length === 1, start = 'the week of ' + say(p.from, true);
    return ['Hello,',
      'Thank you for asking about a chess club. Here’s a way to find out whether enough of your children want one. Your office has nothing to collect.',
      '1. Your checks first. ' + (have.length ? 'I’ve attached our ' + list(have) + '. What else does your school need to see?' : 'What does your school need to see from us before a club can start?'),
      '2. Once you’re happy with us, forward the message below to parents of Years 3 to 6. They answer on our page. Have a look, and tell me if you’d like anything changed: ' + link,
      '3. After ' + say(p.by) + ' I’ll tell you how many children want to come' + (one ? '' : ', and which day suits most') + '. With ' + p.least + ' or more, we’d start in ' + start + ', and all we’d need is a room with tables. With fewer, nothing starts and nobody has paid.',
      'Best wishes,\nGalen Butler\nMK Chess, mkchess.co.uk',
      '--- For parents ---',
      'Would your child like a chess club at ' + p.school + '?',
      'MK Chess would like to run one ' + (one ? 'on ' + DAY[p.days[0]] + 's ' : '') + 'after school for Years 3 to 6, from ' + start + '. Beginners are welcome and the sets are provided. It’s ' + money(p.pence) + ' a week, it starts if ' + p.least + ' children want to come, and there’s nothing to pay yet.',
      'If your child would like to come, tell MK Chess by ' + say(p.by) + '. It takes a minute:\n' + link].join('\n\n');
  }
  function make() {
    var fresh = plus(date(today()), 14) <= date(START.by);   // the school's checks and parents' answers need two weeks. After that, leave the dates to whoever is asking
    $('make').hidden = false; document.title = 'Offer a school a club | MK Chess';
    [1, 2, 3, 4, 5].forEach(function (d) { $('days').appendChild(chip(d)); });
    if (fresh) ['from', 'to', 'by'].forEach(function (k) { $(k).value = START[k]; }); else $('more').open = true;
    $('price').value = START.price; $('least').value = START.least;
    function draw() {
      var days = [].map.call($('days').querySelectorAll('input:checked'), function (i) { return +i.dataset.d; });
      var p = plan(name($('school').value), days, $('from').value, $('to').value, $('by').value, Math.round($('price').value * 100), Math.floor($('least').value));
      $('ready').hidden = !p; $('copy').textContent = 'Copy message';
      $('need').textContent = p ? '' : !name($('school').value) ? '' : !days.length ? 'Tap the days we could come.' : 'Check the dates and price. Parents answer before the first week, and every day you tap needs to fall between the first week and the last day.';
      if (!p) return;
      var boxes = [].slice.call(document.querySelectorAll('#papers input')), pick = function (on) { return boxes.filter(function (i) { return i.checked === on; }).map(function (i) { return i.value; }); };
      var have = pick(true), lack = pick(false);
      $('attach').textContent = (have.length ? 'Attach your ' + list(have) + '. ' : '') + (lack.length ? 'Still to get ready: ' + list(lack) + '.' : '');
      var link = code(p); $('text').value = letter(p, link, have); $('see').href = link.replace('https://mkbeta.co.uk/club/', './');
    }
    $('maker').addEventListener('input', draw); $('maker').addEventListener('submit', function (e) { e.preventDefault(); }); draw();
    $('copy').addEventListener('click', function () { var b = this; copy($('text').value, function () { b.textContent = 'Copied'; }); });
  }

  M.name = 'MK Chess';
  var q = new URLSearchParams(location.search), p = read(q);
  if (p) ask(p);
  else if (q.has('at') || q.has('c')) off('That link isn’t complete', 'Ask your school to send it again.');
  else make();
})(window.MK);
