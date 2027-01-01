/* MK Ride: the page. The week, and whose turn it is for a club, are worked out in week.js. Everything a family types stays in
   the address after the #, which browsers never send to a server, so the link they share is the only copy. */
(function () {
  'use strict';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var SCHOOL = [0, 1, 2, 3, 4], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var RUNS = { am: 'To school', pm: 'Home' }, MOST = 5, HOME = 'https://mkbeta.co.uk/ride/';
  var $ = function (id) { return document.getElementById(id); };
  var all = function (n) { return new Array(n).fill(true); };
  var fam = function () { return { name: '', kids: 1, seats: 3, can: { am: all(5), pm: all(5) }, club: { am: all(7), pm: all(7) } }; };
  /* A day for each family, spread over the week: the smallest fair ask, so it's where the page starts. */
  var spread = function (n) { var on = { 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] }[n] || SCHOOL; return all(5).map(function (v, d) { return on.indexOf(d) >= 0; }); };
  /* club: lifts to a club, not the school run. walk: the school run on foot, so no seats to fill. days: the school days they share. each: still a day each, so another family gets a day too. on: the club's days. split: one takes, one collects. from: the first date, or null for the next one. */
  var state = { club: false, walk: false, am: true, pm: true, days: spread(2), each: true, on: all(7).map(function () { return false; }), split: false, what: '', from: null, undated: false, fams: [fam(), fam()] }, week = null;

  /* ---------- Dates: whole days since 1 January 1970, so clocks changing never moves one ---------- */
  function today() { var d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; }
  function dated(n) { var d = new Date(n * 864e5); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()]; }
  function starts() {
    if (state.from !== null) return state.from;
    var d = today() + 1;
    if (!state.club) return d + (7 - MKWeek.weekday(d)) % 7;               // the next Monday
    while (state.on.some(Boolean) && !state.on[MKWeek.weekday(d)]) d++;
    return d;
  }

  /* ---------- The plan, in the link ---------- */
  var bits = function (a) { return a.reduce(function (n, v, i) { return n + (v ? 1 << i : 0); }, 0); };
  var unbits = function (n, days) { return all(days).map(function (d, i) { return !!(n & (1 << i)); }); };
  function pack() {                            // 1: the school run, with no first date (links sent before 26 December 2026). 2: the school run, all week. 3: a club. 4: the school run, some days. 5: the school run on foot, and its days
    var head = state.club ? [3, state.split ? 1 : 0, bits(state.on), starts(), state.what.trim()] : [2, (state.am ? 1 : 0) + (state.pm ? 2 : 0), starts()];
    if (!state.club && (state.walk || !state.days.every(Boolean))) { head[0] = state.walk ? 5 : 4; head.push(bits(state.days)); }
    var data = head.concat(state.fams.map(function (f) { var c = state.club ? f.club : f.can; return [f.name.trim(), f.kids, f.seats, bits(c.am), bits(c.pm)]; }));
    var bytes = new TextEncoder().encode(JSON.stringify(data)), s = '';
    bytes.forEach(function (b) { s += String.fromCharCode(b); });
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function day(v) { v = typeof v === 'number' ? Math.round(v) : NaN; return v > 20000 && v < 40000 ? v : null; }       // a date from 2024 to 2079
  function unpack(code) {
    try {
      var s = atob(code.replace(/-/g, '+').replace(/_/g, '/')), data = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, function (c) { return c.charCodeAt(0); })));
      var num = function (v, lo, hi, or) { v = Math.round(Number(v)); return v >= lo && v <= hi ? v : or; };
      var kind = data[0], skip = [0, 2, 3, 5, 4, 4][kind], rows = data.slice(skip, skip + MOST), club = kind === 3;
      if (!skip || rows.length < 2) return null;
      var runs = club ? 3 : num(data[1], 1, 3, 3), on = club ? num(data[2], 0, 127, 0) : 0;
      var days = club ? spread(rows.length) : unbits(kind > 3 ? num(data[3], 0, 31, 31) : 31, 5);
      return { club: club, walk: kind === 5, am: !!(runs & 1), pm: !!(runs & 2), days: days, each: club || rows.length < MOST && bits(days) === bits(spread(rows.length)), on: unbits(on, 7), split: club && data[1] === 1, what: club ? String(data[4] || '').slice(0, 20) : '',
        from: day(data[club ? 3 : 2]), undated: kind === 1, fams: rows.map(function (r) {
          var f = fam(), most = club ? 127 : 31;
          f.name = String(r[0] || '').slice(0, 20); f.kids = num(r[1], 1, 5, 1); f.seats = num(r[2], 1, 6, 3);
          f[club ? 'club' : 'can'] = { am: unbits(num(r[3], 0, most, most), club ? 7 : 5), pm: unbits(num(r[4], 0, most, most), club ? 7 : 5) };
          return f;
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
        x.onclick = function () { state.fams.splice(i, 1); dayEach(); families(); changed(); $('add').focus(); };
        card.append(x);
      }
      if (!state.walk) {
        var nums = el('div', 'nums');
        nums.append(number(f, 'kids', 'Children', 1, 5), number(f, 'seats', 'Back seats', 1, 6));
        nums.lastChild.classList.add('seats');             // only shown once the children wouldn't fit in most cars
        card.append(nums);
      }
      rows().forEach(function (r) {
        var row = el('div', 'when'), days = shared();
        if (days.length > 5) row.classList.add(days.length > 6 ? 'seven' : 'six');
        row.append(el('span', '', r.word));
        days.forEach(function (n) {
          var can = function () { return r.can.every(function (k) { return f[state.club ? 'club' : 'can'][k][n]; }); };
          row.append(dayButton(n, LONG[n] + ', ' + r.word.toLowerCase(), can, function () { var to = !can(); r.can.forEach(function (k) { f[state.club ? 'club' : 'can'][k][n] = to; }); changed(); }));
        });
        card.append(row);
      });
      card.append(el('p', 'full'));
      host.append(card);
    });
    $('add').hidden = state.fams.length >= MOST;
    $('off').hidden = !shared().length;
    $('off').textContent = ($('cols').classList.contains('back') ? '' : 'They said yes? ') + (rows().length ? 'Tap off the days anyone can’t do.' : 'Add your names.');
  }
  function dayButton(n, words, on, tap) {
    var b = el('button', '', DAYS[n].slice(0, n === 0 || n === 2 || n === 4 ? 1 : 2));
    b.type = 'button'; b.setAttribute('aria-pressed', on()); b.setAttribute('aria-label', words);
    b.onclick = function () { tap(); b.setAttribute('aria-pressed', on()); };
    return b;
  }
  function clubDays() { return DAYS.map(function (d, n) { return n; }).filter(function (n) { return state.on[n]; }); }
  function shared() { return state.club ? clubDays() : SCHOOL.filter(function (n) { return state.days[n]; }); }
  /* What each family can tap off. A club on one day with turns has nothing to tap: a family that can't do that day isn't sharing. */
  function rows() {
    if (!state.club) return !shared().length ? [] : runs().map(function (r) { return { word: RUNS[r], can: [r] }; });
    var n = clubDays().length;
    if (state.split) return n ? [{ word: 'There', can: ['am'] }, { word: 'Back', can: ['pm'] }] : [];
    return n > 1 ? [{ word: 'Can drive', can: ['am', 'pm'] }] : [];
  }
  function controls() {                        // school or a club, and what each one asks
    $('for-club').checked = state.club; $('for-walk').checked = state.walk; $('for-school').checked = !state.club && !state.walk;
    $('school').hidden = state.club; $('club').hidden = !state.club;
    $('run-am').checked = state.am; $('run-pm').checked = state.pm;
    $('split-yes').checked = state.split; $('split-no').checked = !state.split;
    $('what').value = state.what;
    var pick = function (id, n, on) { $(id).append(dayButton(n, LONG[n], function () { return on[n]; }, function () { on[n] = !on[n]; if (on === state.days) state.each = false; families(); changed(); })); };
    $('on').textContent = $('mine').textContent = '';
    DAYS.forEach(function (d, n) { pick('on', n, state.on); });
    SCHOOL.forEach(function (n) { pick('mine', n, state.days); });
  }

  function dayEach() { if (state.each && !state.club) { state.days = spread(state.fams.length); controls(); } }

  var between = function (lo, hi) { return lo === hi ? String(lo) : lo + (hi - lo > 1 ? ' to ' : ' or ') + hi; };
  function headline(w) {
    var n = state.fams.length;
    if (!shared().length && w.fits.some(Boolean)) return 'Which day is it?';
    if (!w.drivers.length) return w.fits.some(Boolean) ? 'Nobody can ' + verb() + ' yet' : w.kids + ' children won’t fit in one car';
    if (w.empty) return w.empty + ' ' + unit(w.empty) + (w.empty === 1 ? ' has ' : ' have ') + (state.walk ? 'nobody yet' : 'no driver');
    var same = w.drivers.length === n && w.low.every(function (l, i) { return l === w.low[0] && w.high[i] === w.high[0]; });
    if (same) return 'You each ' + verb() + ' ' + each(w) + ' a week, not ' + (whole(w) ? w.runs / 2 : w.runs);
    return 'Your week';
  }
  /* Whole days if everybody only ever drives both ways. Otherwise runs. */
  function whole(w) {
    return runs().length === 2 && w.slots.every(function (s) { return s.who && s.who.length === 1 && w.slots.every(function (x) { return x.day !== s.day || x.who[0] === s.who[0]; }); });
  }
  function each(w) {
    if (whole(w)) return w.low[0] / 2 + (w.low[0] === 2 ? ' day' : ' days');
    return between(w.low[0], w.high[0]) + ' ' + unit(w.high[0]);
  }
  /* On foot nobody drives, so the words change with it. */
  function verb() { return state.walk ? 'do' : 'drive'; }
  function unit(n) { return (state.walk ? 'walk' : 'run') + (n === 1 ? '' : 's'); }

  /* "Take turns" says who goes first and when, or nobody knows whose Friday it is. */
  function turns(s, on) {
    if (state.undated) return s.who.map(label).join(', then ');
    var from = starts(), first = from - MKWeek.weekday(from) + s.day, k = Math.max(0, Math.ceil((Math.max(today(), from) - first) / 7)), n = s.who.length;
    return s.who.map(function (x, i) { return label(s.who[(k + i) % n]) + (i ? '' : on + dated(first + 7 * k)); }).join(', then ');
  }

  function clubHeadline(w) {
    if (!w.fits.some(Boolean)) return w.kids + ' children won’t fit in one car';
    if (!clubDays().length) return 'Which day is it?';
    if (w.empty.length) return 'Nobody can drive on ' + LONG[w.empty[0]];
    if (!w.even) return 'Your plan';
    return 'You each drive ' + often();
  }
  function often() {                           // everybody's share, in the words a parent would use
    var n = state.fams.length, days = clubDays();
    if (state.split) return n === 2 ? 'one way' : '1 trip in ' + n;
    if (days.length > 1) return '1 time in ' + n;
    return n === 2 ? 'every other ' + LONG[days[0]] : '1 ' + LONG[days[0]] + ' in ' + n;
  }
  function shown() { return Math.min(10, Math.max(4, state.fams.length * clubDays().length)); }
  function drawClub() {
    var w = week = MKWeek.club(state.fams, state.on, state.split, starts(), Math.max(today(), starts()), shown()), some = w.fits.some(Boolean), any = some && w.dates.length > 0;
    $('week-h').textContent = clubHeadline(w);
    $('heads').textContent = ''; $('days').textContent = '';
    $('heads').append(el('th'));
    (state.split ? ['There', 'Back'] : ['Both ways']).forEach(function (t) { var h = el('th', '', t); h.scope = 'col'; $('heads').append(h); });
    w.dates.forEach(function (x) {
      var row = el('tr'), h = el('th', '', DAYS[MKWeek.weekday(x.date)] + ' ' + dated(x.date)); h.scope = 'row'; row.append(h);
      x.who.forEach(function (d) {
        var c = d === undefined ? el('td', 'none', 'Nobody') : el('td', 'f' + d, label(d));
        if (d !== undefined && x.backup !== undefined) c.append(el('small', '', 'or ' + label(x.backup) + ' if ill'));
        row.append(c);
      });
      $('days').append(row);
    });
    $('tally').textContent = 'Out of 12: ' + (w.share || []).map(function (n, i) { return label(i) + ' ' + n; }).join('  ·  ');
    $('tally').hidden = !any || w.even || w.empty.length > 0 || state.split;
    $('table').hidden = $('same').hidden = $('from-row').hidden = $('split').hidden = !any;
    fitting(w, some);
  }

  function draw() {
    $('table').classList.toggle('dated', state.club);
    if (state.club) drawClub(); else drawSchool();
    var words = $('table').hidden ? '' : saying();
    $('say').hidden = !words; $('words').textContent = words;
    $('from').value = new Date(starts() * 864e5).toISOString().slice(0, 10);
    tell();
  }
  function fitting(w, some) {
    var seats = w.kids > 3 || !some || state.fams.some(function (f) { return f.seats !== 3; });
    $('big').hidden = some;
    [].forEach.call(document.querySelectorAll('.seats'), function (p) { p.hidden = !seats; });
    [].forEach.call(document.querySelectorAll('.full'), function (p, i) {
      p.hidden = w.fits[i] || !some;
      p.textContent = w.kids + ' children won’t fit, so this family can’t drive.';
    });
  }
  function drawSchool() {
    var fams = state.walk ? state.fams.map(function (f) { return { kids: 1, seats: MOST, can: f.can }; }) : state.fams;       // on foot there are no seats to fill
    var w = week = MKWeek.plan(fams, runs(), state.days);
    $('week-h').textContent = headline(w);
    $('heads').textContent = '';
    $('heads').append(el('th'));
    runs().forEach(function (r) { var h = el('th', '', RUNS[r]); h.scope = 'col'; $('heads').append(h); });
    $('days').textContent = '';
    shared().forEach(function (n) {
      var row = el('tr'), h = el('th', '', DAYS[n]); h.scope = 'row'; row.append(h);
      runs().forEach(function (r) {
        var s = w.slots.filter(function (x) { return x.day === n && x.run === r; })[0], c;
        if (!s.who) c = el('td', 'none', 'Nobody');
        else if (s.who.length > 1) { c = el('td', 'turns', 'Take turns'); c.append(el('small', '', turns(s, ' '))); }
        else { c = el('td', 'f' + s.who[0], label(s.who[0])); if (s.backup !== undefined) c.append(el('small', '', 'or ' + label(s.backup) + ' if ill')); }
        row.append(c);
      });
      $('days').append(row);
    });
    $('tally').textContent = state.fams.map(function (f, i) { return label(i) + ' ' + between(w.low[i], w.high[i]); }).join('  ·  ');
    $('tally').hidden = !w.drivers.length || headline(w) !== 'Your week';
    $('table').hidden = !w.drivers.length;
    $('same').hidden = $('split').hidden = true;
    $('one').hidden = shared().length <= state.fams.length; $('start').hidden = !state.each;
    $('from-row').hidden = !w.slots.some(function (s) { return s.who && s.who.length > 1; });
    fitting(w, w.fits.some(Boolean));
  }

  /* ---------- What to say at the school gate ---------- */
  /* Asking is the hard part, and friends say yes far more often face to face. So it starts with what you'd do for them, and lets them say no. */
  function saying() {
    var two = state.fams.length === 2, free = ' It’s fine to say no.', w = week, what = state.club ? state.what.trim() || 'the club' : school(), ask;
    if (state.club) {
      if (w.empty.length) return '';
      var all1 = function (a, b) { return two && w.dates.every(function (x) { return x.who[0] === a && x.who[1] === b; }); };
      if (state.split) ask = all1(0, 1) ? 'Shall I take them to ' + what + ', and you bring them back?' : all1(1, 0) ? 'Could you take them to ' + what + ', if I bring them back?' : 'Shall we share lifts to ' + what + '?';
      else ask = 'Shall we take turns driving to ' + what + '?' + (w.dates[0].who[0] === 0 ? ' I’ll go first.' : '');
      return ask + free;
    }
    if (w.empty) return '';
    var days = function (f, r) { return shared().filter(function (n) { return w.slots.every(function (s) { return s.day !== n || (r && s.run !== r) || (s.who.length === 1 && s.who[0] === f); }); }); };
    var on = function (a) { a = a.map(function (n) { return LONG[n] + 's'; }); return ' on ' + (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' : '') + a[a.length - 1]; };
    var mine = days(0), theirs = days(1), n = shared().length, both = runs().length === 2, go = state.am ? 'take' : 'bring', to = both ? '' : state.am ? ' to school' : ' home';
    if (two && mine.length + theirs.length === n) {
      if (!theirs.length) ask = 'Shall I ' + go + ' yours' + to + on(mine) + '?';
      else if (!mine.length) return 'Could you ' + go + ' mine' + to + on(theirs) + ', just to try? What could I do for you in return?' + free;
      else ask = 'Shall I ' + go + ' yours' + to + on(mine) + ', and you ' + go + ' mine' + on(theirs) + '?';
    } else if (two && both && days(0, 'am').length === n && days(1, 'pm').length === n) ask = 'Shall I take them to school' + on(shared()) + ', and you bring them home?';
    else if (two && both && days(1, 'am').length === n && days(0, 'pm').length === n) ask = 'Shall I bring them home' + on(shared()) + ', and you take them to school?';
    else return 'Shall we try sharing ' + what + (whole(w) && w.low.concat(w.high).every(function (x) { return x === 2; }) ? ', a day each' : '') + '?' + free;
    return ask + ' Just to try.' + free;
  }

  /* ---------- What gets sent ---------- */
  /* It asks to try, because parents say no to an open-ended favour. A family that never drives is asked what it does instead. */
  function agree(things, drives) {
    var idle = state.fams.map(function (f, i) { return i; }).filter(function (i) { return !drives[i]; }).map(label);
    return 'To agree: ' + things + (idle.length ? ', what ' + idle.join(' and ') + (idle.length > 1 ? ' do' : ' does') + ' in return' : '') + ', and a week’s notice to stop.';
  }
  function clubMessage() {
    var w = week, what = state.what.trim() || 'the club';
    var fair = w.even ? 'We’d each drive ' + often() + '.' : 'Here’s a plan.';
    var lines = w.dates.map(function (x) {
      var on = DAYS[MKWeek.weekday(x.date)] + ' ' + dated(x.date) + ': ', name = function (d) { return d === undefined ? 'nobody yet' : label(d); };
      return on + (state.split ? name(x.who[0]) + ' takes, ' + name(x.who[1]) + ' collects' : name(x.who[0]));
    });
    return ['Shall we try sharing lifts to ' + what + '? ' + fair + ' It’s fine to say no.', lines.join('\n') + '\nand so on.',
      agree('who steps in if someone’s ill, how long we wait, car seats', w.share),
      'See it or change it: ' + HOME + '#' + pack()].join('\n\n');
  }
  function school() { var by = state.walk ? 'walk' : 'run'; return runs().length === 2 ? 'the school ' + by : state.am ? 'the ' + by + ' to school' : 'the ' + by + ' home from school'; }
  function message() {
    if (state.club) return clubMessage();
    var w = week, two = runs().length === 2, lines = [];
    var same = headline(w).indexOf('You each') === 0;
    var say = function (s) {
      if (!s.who) return 'nobody yet';
      if (s.who.length > 1) return 'take turns (' + turns(s, ' on ') + ')';
      return label(s.who[0]);
    };
    shared().forEach(function (n) {
      var d = DAYS[n], day = w.slots.filter(function (x) { return x.day === n; }), am = day.filter(function (x) { return x.run === 'am'; })[0], pm = day.filter(function (x) { return x.run === 'pm'; })[0];
      if (two && am.who && pm.who && am.who.join() === pm.who.join()) lines.push(d + ': ' + say(am) + (am.who.length > 1 ? '' : ', both ways'));
      else if (two) lines.push(d + ': to school ' + say(am) + '. Home ' + say(pm));
      else lines.push(d + ': ' + say(am || pm));
    });
    var fair = same ? 'We’d each ' + verb() + ' ' + (whole(w) || state.walk ? each(w) : between(w.low[0], w.high[0])) + ' a week instead of ' + (whole(w) ? w.runs / 2 : w.runs) + ', on the same days every week.' : 'It’s the same days every week.';
    return ['Shall we try sharing ' + school() + '? ' + fair + ' It’s fine to say no.', lines.join('\n'),
      agree('who steps in if someone’s ill, how long we wait, club days, ' + (state.pm ? 'telling school who collects, ' : '') + (state.walk ? 'how they cross roads' : 'car seats'), w.high),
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
    if (state.club && !clubDays().length) return wrong('Tap the club’s days.', $('on').firstChild);
    if (state.club && week.empty.length === clubDays().length && week.fits.some(Boolean)) return wrong('Tap a day somebody can drive.');
    if (!state.club && !shared().length) return wrong('Tap the days you share.', $('mine').firstChild);
    if (state.club ? !week.fits.some(Boolean) : !week.drivers.length) return wrong(week.fits.some(Boolean) ? 'Tap a day somebody can ' + verb() + '.' : 'Too many children for one car.');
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
    state.undated = false;
    $('sent').hidden = true; $('text').hidden = true; $('err').hidden = true;
    draw();
    if (!inside) history.replaceState({ mine: true }, '', '#' + pack());
  }
  function start() {
    var got = location.hash.length > 8 && unpack(location.hash.slice(1));
    if (got) state = got;
    if (got && history.state && history.state.mine) got = null;                // their own plan, after a reload
    if (got) {
      state.each = state.club;                                                  // these days were chosen: adding a family moves none of them
      $('title').textContent = !state.club ? 'Your school ' + (state.walk ? 'walk' : 'run') : state.what.trim() ? 'Your lifts to ' + state.what.trim() : 'Your lifts';
      $('lede').textContent = 'Happy? Say yes in your chat. Or change it and send it back. It’s fine to say no.';
      $('send').textContent = 'Send it back';
    }
    $('cols').classList.toggle('got', !!got); $('cols').classList.toggle('back', !!got);
    $('send').hidden = $('nobody').hidden = !!got; $('change').hidden = !got;
    controls(); families(); draw();
  }
  ['school', 'walk', 'club'].forEach(function (k) { $('for-' + k).onchange = function () { state.club = k === 'club'; state.walk = k === 'walk'; state.from = null; controls(); dayEach(); families(); changed(); }; });
  ['no', 'yes'].forEach(function (k) { $('split-' + k).onchange = function () { state.split = k === 'yes'; families(); changed(); }; });
  $('what').oninput = function () { state.what = this.value; changed(); };
  $('what').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } };
  $('from').onchange = function () {
    var d = this.value ? day(Date.parse(this.value + 'T00:00:00Z') / 864e5) : null;
    if (this.value && d === null) return;                                  // a year half typed
    state.from = d; changed();
  };
  ['am', 'pm'].forEach(function (r) {
    $('run-' + r).onchange = function () {
      var other = r === 'am' ? 'pm' : 'am';
      state[r] = this.checked;
      if (!state.am && !state.pm) { state[other] = true; $('run-' + other).checked = true; }     // always one of the two
      families(); changed();
    };
  });
  $('one').onclick = function () {
    state.each = true; dayEach(); families(); changed(); $('mine').querySelector('[aria-pressed="true"]').focus();
  };
  $('add').onclick = function () { state.fams.push(fam()); dayEach(); families(); changed(); $('name-' + (state.fams.length - 1)).focus(); };
  $('who').onsubmit = function (e) { e.preventDefault(); };
  $('send').onclick = send;
  $('change').onclick = function () { $('cols').classList.remove('got'); $('send').hidden = false; $('change').hidden = true; tell(); $('who').scrollIntoView(); $(state.club ? 'for-club' : state.walk ? 'for-walk' : 'for-school').focus({ preventScroll: true }); };
  $('contact').href = 'mailto:' + ['bookings', 'mkride.co.uk'].join('@');
  window.addEventListener('hashchange', function () { if (unpack(location.hash.slice(1))) start(); });
  window.addEventListener('resize', tell);
  $('nobody').ontoggle = tell;
  if (inside) document.documentElement.classList.add('inside');
  start();
})();
