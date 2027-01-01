/* MK Food: one dish on one evening, sent as a message by whoever cooks it. With nothing after the address this page writes the message.
   The link in it opens the same page as the person who gets it sees it: ?d=<dish>-<YYYYMMDD>-<hour it starts>-<first name>, &cook=day if it's cooked that day or &cook=before
   if it's cooked ahead and heated, and &from=friend once somebody passes it on. The message and the page say which, and a link without it says neither.
   Everything about the food is read from mkfood.co.uk each time: the dish, photo, price, ingredients, allergens, hours, closed days, how late you can order, and the
   Stripe checkouts. So a change there changes here, and if any of it can't be read this page sells nothing and sends people there.
   The order reaches Stripe as that site writes it, 1meals-Tikka1-Day20270109-Warm-6to7pm-ref-ask, so the MK Food orders page reads both alike. Nothing is counted here. */
(function () {
  'use strict';
  var SHOP = 'https://mkfood.co.uk/', HERE = 'https://mkbeta.co.uk/dinner/', MOST = 10;
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // When it's cooked: what whoever gets the message reads on the page, and how the message starts for the cook and for a friend who passes it on
  var COOK = { day: { page: 'That day, by ', me: 'I’m cooking ', they: '’s cooking ' }, before: { page: 'Ahead of time, by ', end: ', then heated', me: 'I’m bringing ', they: '’s bringing ' } };
  var $ = function (id) { return document.getElementById(id); }, q = new URLSearchParams(location.search), from = q.get('from') === 'friend' ? 'friend' : 'ask';

  function now() { var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return { day: p.year + '-' + p.month + '-' + p.day, hour: +p.hour + p.minute / 60 }; }
  function plus(day, n) { var d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function week(day) { return new Date(day + 'T12:00:00Z').getUTCDay(); }
  function say(day) { return DAY[week(day)] + ' ' + +day.slice(8) + ' ' + MONTH[+day.slice(5, 7) - 1]; }
  function money(p) { return '£' + (p % 100 ? (p / 100).toFixed(2) : p / 100); }
  function clock(h) { return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); }
  function clean(s) { return String(s || '').replace(/[^\p{L} ’'-]/gu, '').replace(/[\s-]+/g, ' ').trim().slice(0, 20).trim(); }
  function low(s) { return s.toLowerCase().replace(' & ', ' and '); }

  // ---------- what the shop says ----------
  function shop(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html'), code = [].map.call(doc.scripts, function (s) { return s.textContent; }).join('\n');
    var one = function (re) { return (re.exec(code) || [])[1]; }, list = function (re) { return (one(re) || '').match(/[\w-]+/g) || []; };
    var S = { each: +one(/\bEACH=(\d+)[,;]/), notice: +one(/\bNOTICE=(\d+)[,;]/), today: +one(/\bTODAY=(\d+)[,;]/), once: (one(/\bONCE='([\w ]+)'/) || '').split(' '), closed: list(/\bCLOSED=\[([^\]]*)\]/), noday: list(/\bNODAY=\[([^\]]*)\]/), dishes: [], hours: [] };
    doc.querySelectorAll('[data-time][data-from]').forEach(function (b) { S.hours.push({ from: +b.dataset.from, say: b.dataset.time }); });
    doc.querySelectorAll('#picks li').forEach(function (li) {
      var name = li.querySelector('b').textContent, more = [].filter.call(doc.querySelectorAll('#meals li'), function (m) { return m.querySelector('h3').textContent === name; })[0];
      var p = more ? more.querySelectorAll('details p') : [], img = more && more.querySelector('img');
      if (p.length > 1 && /allergens|Contains/.test(p[1].textContent) && /^\w+$/.test(li.dataset.code)) S.dishes.push({ id: li.dataset.dish, code: li.dataset.code, name: name, what: more.querySelector('h3 + p').textContent, ingredients: p[0], contains: p[1], size: (/Per meal \((\d+g)\)/.exec(more.textContent) || [])[1], img: SHOP + img.getAttribute('src'), alt: img.alt });
    });
    doc.querySelectorAll('#faq details').forEach(function (d) { if (/allergens/.test(d.querySelector('summary').textContent)) S.allergy = d.querySelector('p'); });
    var sound = S.each >= 100 && S.notice >= 0 && S.today >= 1 && S.once.length >= MOST && S.once.slice(0, MOST).every(function (x) { return /^\w{12,}$/.test(x); }) && S.dishes.length && S.hours.length && S.allergy && /\bNODAY=/.test(code) && /\bCLOSED=/.test(code);
    if (!sound) throw new Error('mkfood.co.uk has changed');
    return S;
  }
  function works(S, day) { return S.closed.indexOf(day.slice(5)) < 0 && S.noday.indexOf(String(week(day))) < 0; }
  function open(S, day, h) { var t = now(); return works(S, day) && (day > t.day || day === t.day && h.from - S.notice >= t.hour); }
  // Copies words and bold type, and nothing else, from the shop.
  function words(to, el, mail) {
    to.textContent = '';
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === 'B') { var b = document.createElement('b'); b.textContent = n.textContent; to.appendChild(b); }
      else if (mail && n.nodeType === 1 && /^mailto:[\w.@-]+$/.test(n.getAttribute('href'))) { var a = document.createElement('a'); a.href = n.getAttribute('href'); a.textContent = n.textContent; to.appendChild(a); }
      else to.appendChild(document.createTextNode(n.textContent));
    });
  }

  // ---------- the person who was sent it ----------
  function off(h, p) { $('off').hidden = false; $('off-h').textContent = h; $('off-p').textContent = p; $('off-a').href = SHOP + '?utm_source=' + from; }
  function read(S) {
    var m = /^(\w+)-(\d{4})(\d\d)(\d\d)-(\d{1,2})-(.+)$/.exec(q.get('d') || '');
    if (!m) return null;
    var day = [m[2], m[3], m[4]].join('-'), real = new Date(day + 'T12:00:00Z');
    if (isNaN(real) || real.toISOString().slice(0, 10) !== day) return null;
    var d = S.dishes.filter(function (x) { return x.id === m[1]; })[0], h = S.hours.filter(function (x) { return x.from === +m[5]; })[0], who = clean(m[6]);
    return d && h && who ? { dish: d, day: day, hour: h, who: who, cook: /^(day|before)$/.test(q.get('cook')) ? q.get('cook') : '' } : null;
  }
  function link(o, friend) { return HERE + '?d=' + [o.dish.id, o.day.replace(/-/g, ''), o.hour.from, encodeURIComponent(o.who)].join('-') + (o.cook ? '&cook=' + o.cook : '') + (friend ? '&from=friend' : ''); }
  function message(S, o, start) { return start + low(o.dish.name) + ' on ' + say(o.day) + '. ' + (o.cook === 'before' ? 'Cooked ahead, then heated. ' : '') + money(S.each) + ', hot, at your door ' + o.hour.say + '.'; }
  function eat(S, o) {
    var n = 1, t = now().day, cut = o.hour.from - S.notice, near = o.day === t ? 'Today' : o.day === plus(t, 1) ? 'Tomorrow' : '', max = Math.min(MOST, o.day === t ? S.today : MOST);
    if (!open(S, o.day, o.hour)) return off('This dinner has closed', 'It was ' + low(o.dish.name) + ' on ' + say(o.day) + '. Ask ' + o.who + ' what’s next, or pick a dish and a day yourself.');
    $('eat').hidden = false; document.title = o.dish.name + ', ' + say(o.day) + ' | MK Food';
    $('photo').src = o.dish.img; $('photo').alt = o.dish.alt;
    $('day').textContent = (near ? near + ', ' : '') + say(o.day); $('dish').textContent = o.dish.name;
    $('when').textContent = 'Hot, at your door, ' + o.hour.say + '.';
    $('by').textContent = 'Delivered free, in Milton Keynes only. Order by ' + (cut >= 1 ? clock(cut) + (near === 'Today' ? ' today' : ' on the day') : 'the end of ' + DAY[week(plus(o.day, -1))]) + '.';
    $('cook').textContent = o.cook ? COOK[o.cook].page + o.who + (COOK[o.cook].end || '') : 'By ' + o.who;
    $('what').textContent = o.dish.what + (o.dish.size ? ' ' + o.dish.size + ', for one.' : '');
    $('next').hidden = from === 'friend'; $('next').textContent = 'Not this time? That’s fine. If you’d like to hear about the next one, tell ' + o.who + '.';
    words($('contains'), o.dish.contains); words($('ingredients'), o.dish.ingredients); words($('allergy'), S.allergy, true);
    $('shop').href = SHOP + '?utm_source=' + from;
    function draw() {
      $('n').textContent = n; $('less').setAttribute('aria-disabled', String(n < 2)); $('more').setAttribute('aria-disabled', String(n >= max));
      $('order').textContent = 'Order' + (n > 1 ? ' ' + n : '') + ', ' + money(S.each * n);
      $('order').href = 'https://buy.stripe.com/' + S.once[n - 1] + '?client_reference_id=' + [n + 'meals', o.dish.code + n, 'Day' + o.day.replace(/-/g, ''), 'Warm', o.hour.say.replace(/ /g, ''), 'ref', from].join('-');
    }
    $('less').addEventListener('click', function () { n = Math.max(1, n - 1); draw(); }); $('more').addEventListener('click', function () { n = Math.min(max, n + 1); draw(); });
    // Left open past the time to order
    $('order').addEventListener('click', function (e) { if (!open(S, o.day, o.hour)) { e.preventDefault(); location.reload(); } });
    $('share').addEventListener('click', function () {
      var b = this, url = link(o, true), text = message(S, o, o.who + (o.cook ? COOK[o.cook].they : '’s making ')) + ' Want one?';
      if (navigator.share) navigator.share({ text: text, url: url }).catch(function () { /* they changed their mind */ });
      else copy(text + ' ' + url, function () { b.textContent = 'Message copied'; });
    });
    draw();
  }

  // ---------- whoever is cooking ----------
  function copy(text, done) {
    var manual = function () { var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) done(); } catch (x) { /* leave the button as it was */ } t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual); else manual();
  }
  function chip(group, value, text, on) { var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); l.className = 'chip'; i.type = 'radio'; i.name = group; i.value = value; i.checked = on; s.textContent = text; l.appendChild(i); l.appendChild(s); return l; }
  function make(S) {
    var t = now().day, days = []; for (var i = 1; days.length < 14 && i < 60; i++) if (works(S, plus(t, i))) days.push(plus(t, i));
    var best = days.filter(function (d) { return week(d) === 6 && d >= plus(t, 3); })[0] || days[0];   // a Saturday, with two days to tell people
    $('make').hidden = false; document.title = 'What’s for dinner? | MK Food';
    S.dishes.forEach(function (d) { $('dishes').appendChild(chip('dish', d.id, d.name, d.id === 'tikka')); });
    if (!document.querySelector('[name=dish]:checked')) document.querySelector('[name=dish]').checked = true;
    days.forEach(function (d) { var o = document.createElement('option'); o.value = d; o.textContent = say(d); o.selected = d === best; $('days').appendChild(o); });
    S.hours.forEach(function (h, i) { $('hours').appendChild(chip('hour', h.from, h.say, i === S.hours.length - 1)); });
    function draw() {
      var id = document.querySelector('[name=dish]:checked').value, at = +document.querySelector('[name=hour]:checked').value, cook = document.querySelector('[name=cook]:checked').value;
      var o = { dish: S.dishes.filter(function (d) { return d.id === id; })[0], day: $('days').value, hour: S.hours.filter(function (h) { return h.from === at; })[0], who: clean($('name').value), cook: cook };
      $('ready').hidden = !o.who; $('copy').textContent = 'Copy message'; if (!o.who) return;
      $('text').value = message(S, o, COOK[cook].me) + ' Want one? No need to reply if not.\n' + link(o);
      $('see').href = link(o).replace(HERE, './');
    }
    $('maker').addEventListener('input', draw); $('maker').addEventListener('submit', function (e) { e.preventDefault(); }); draw();
    $('copy').addEventListener('click', function () { var b = this; copy($('text').value, function () { b.textContent = 'Copied'; }); });
  }

  // ---------- start ----------
  $('wait').hidden = false;
  var stop = new AbortController(), late = setTimeout(function () { stop.abort(); }, 8000);
  fetch(SHOP, { signal: stop.signal, cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(shop).then(function (S) {
    $('wait').hidden = true;
    if (!q.has('d')) return make(S);
    var o = read(S);
    if (o) eat(S, o); else off('That link isn’t complete', 'Ask whoever sent it to send it again, or pick a dish and a day yourself.');
  }).catch(function () { $('wait').hidden = true; ['eat', 'make'].forEach(function (x) { $(x).hidden = true; }); off('Order at MK Food', 'This page can’t load the dinner right now, but the shop has every dish and day.'); }).then(function () { clearTimeout(late); });
})();
