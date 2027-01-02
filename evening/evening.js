/* MK Chess host page. The dates come from MK Chess's own calendar feed, so a cancelled evening is never offered or printed.
   Nothing typed or written here is stored or sent: names go on paper, and the host keeps it.
   It also prints for MK Math, which shares these evenings: the sheet for whoever sits with its students, the list each student ticks (from
   maths/fix.js) and cards. Dates, prices and rules come from MK Math's own settings, so a card never offers an evening that can't be booked.
   If those settings don't load, the evening prints without maths. */
(function () {
  'use strict';
  var FEED = 'https://mkchess.co.uk/calendar.ics', YOUNG = 7, REST = 10;   // rows on the sign-in sheet: under 16s, then everyone else
  /* MK Chess's own rule, from its Safety page (read 31 December 2026): under 16s can be left at all-ages evenings, except here. Never loosen it here first.
     UNDER14: true once Galen says yes to "under 14s stay with an adult, and nobody is left when there's only one host". It's a safeguarding rule, so it's his. */
  var STAY = ['Bletchley'], UNDER14 = false;
  var MATHS = 'https://2413003.github.io/mkmath-site/assets/js/config.js';
  // The code on the maths cards: https://mkbeta.co.uk/maths/, 29 squares a side.
  var CODE = 'M0 0h7v1h-7zM8 0h2v1h-2zM12 0h1v1h-1zM15 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h2v1h-2zM13 1h2v1h-2zM16 1h1v1h-1zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h2v1h-2zM14 2h4v1h-4zM19 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM10 3h3v1h-3zM14 3h1v1h-1zM17 3h3v1h-3zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h1v1h-1zM13 4h3v1h-3zM17 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM12 5h1v1h-1zM15 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h1v1h-1zM11 7h1v1h-1zM14 7h3v1h-3zM19 7h2v1h-2zM0 8h1v1h-1zM2 8h1v1h-1zM6 8h2v1h-2zM10 8h5v1h-5zM20 8h1v1h-1zM23 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM1 9h4v1h-4zM7 9h1v1h-1zM11 9h1v1h-1zM13 9h2v1h-2zM17 9h1v1h-1zM19 9h1v1h-1zM21 9h3v1h-3zM27 9h2v1h-2zM0 10h4v1h-4zM6 10h5v1h-5zM12 10h1v1h-1zM15 10h1v1h-1zM17 10h3v1h-3zM22 10h1v1h-1zM24 10h3v1h-3zM28 10h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM13 11h1v1h-1zM19 11h1v1h-1zM23 11h1v1h-1zM25 11h1v1h-1zM0 12h1v1h-1zM2 12h2v1h-2zM6 12h3v1h-3zM10 12h2v1h-2zM13 12h1v1h-1zM15 12h2v1h-2zM20 12h1v1h-1zM22 12h2v1h-2zM28 12h1v1h-1zM1 13h2v1h-2zM4 13h2v1h-2zM8 13h1v1h-1zM10 13h2v1h-2zM16 13h1v1h-1zM18 13h3v1h-3zM22 13h2v1h-2zM27 13h2v1h-2zM3 14h2v1h-2zM6 14h1v1h-1zM8 14h1v1h-1zM12 14h3v1h-3zM16 14h1v1h-1zM18 14h2v1h-2zM21 14h3v1h-3zM28 14h1v1h-1zM0 15h4v1h-4zM5 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM11 15h2v1h-2zM14 15h3v1h-3zM18 15h1v1h-1zM20 15h2v1h-2zM1 16h2v1h-2zM4 16h3v1h-3zM9 16h1v1h-1zM11 16h4v1h-4zM18 16h2v1h-2zM21 16h3v1h-3zM28 16h1v1h-1zM4 17h1v1h-1zM12 17h3v1h-3zM17 17h1v1h-1zM19 17h2v1h-2zM22 17h2v1h-2zM26 17h3v1h-3zM0 18h3v1h-3zM4 18h3v1h-3zM9 18h2v1h-2zM15 18h1v1h-1zM19 18h2v1h-2zM25 18h1v1h-1zM28 18h1v1h-1zM3 19h1v1h-1zM9 19h5v1h-5zM18 19h3v1h-3zM22 19h1v1h-1zM24 19h1v1h-1zM0 20h7v1h-7zM11 20h3v1h-3zM15 20h4v1h-4zM20 20h6v1h-6zM27 20h1v1h-1zM8 21h3v1h-3zM16 21h1v1h-1zM20 21h1v1h-1zM24 21h3v1h-3zM28 21h1v1h-1zM0 22h7v1h-7zM8 22h1v1h-1zM10 22h1v1h-1zM12 22h3v1h-3zM16 22h3v1h-3zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM28 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h2v1h-2zM12 23h1v1h-1zM14 23h3v1h-3zM20 23h1v1h-1zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM9 24h1v1h-1zM11 24h4v1h-4zM17 24h9v1h-9zM27 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM9 25h2v1h-2zM14 25h1v1h-1zM17 25h1v1h-1zM19 25h3v1h-3zM24 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h4v1h-4zM14 26h2v1h-2zM21 26h1v1h-1zM24 26h1v1h-1zM27 26h2v1h-2zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h2v1h-2zM12 27h2v1h-2zM17 27h1v1h-1zM20 27h1v1h-1zM23 27h1v1h-1zM25 27h1v1h-1zM0 28h7v1h-7zM8 28h5v1h-5zM15 28h3v1h-3zM20 28h1v1h-1zM25 28h1v1h-1zM28 28h1v1h-1z';
  // The code on the chess cards: https://mkchess.co.uk/#membership, 29 squares a side. PRICE is MK Chess's own, as that page shows it.
  var PRICE = '£2.99', PLANS = 'M0 0h7v1h-7zM9 0h2v1h-2zM15 0h2v1h-2zM18 0h2v1h-2zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h2v1h-2zM17 1h2v1h-2zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h5v1h-5zM14 2h1v1h-1zM16 2h1v1h-1zM19 2h2v1h-2zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h3v1h-3zM12 3h1v1h-1zM16 3h2v1h-2zM19 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM12 4h4v1h-4zM17 4h3v1h-3zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h7v1h-7zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h1v1h-1zM11 7h3v1h-3zM15 7h1v1h-1zM19 7h1v1h-1zM0 8h1v1h-1zM2 8h5v1h-5zM14 8h2v1h-2zM17 8h1v1h-1zM19 8h1v1h-1zM22 8h5v1h-5zM1 9h3v1h-3zM7 9h4v1h-4zM12 9h1v1h-1zM15 9h2v1h-2zM18 9h7v1h-7zM28 9h1v1h-1zM0 10h2v1h-2zM4 10h1v1h-1zM6 10h4v1h-4zM20 10h1v1h-1zM24 10h1v1h-1zM2 11h1v1h-1zM4 11h2v1h-2zM7 11h3v1h-3zM12 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM20 11h1v1h-1zM25 11h1v1h-1zM27 11h1v1h-1zM0 12h2v1h-2zM3 12h1v1h-1zM6 12h2v1h-2zM10 12h1v1h-1zM17 12h1v1h-1zM20 12h1v1h-1zM25 12h2v1h-2zM1 13h3v1h-3zM5 13h1v1h-1zM8 13h1v1h-1zM11 13h5v1h-5zM17 13h4v1h-4zM22 13h3v1h-3zM28 13h1v1h-1zM3 14h1v1h-1zM5 14h2v1h-2zM9 14h2v1h-2zM12 14h4v1h-4zM21 14h1v1h-1zM23 14h1v1h-1zM25 14h2v1h-2zM2 15h1v1h-1zM8 15h1v1h-1zM12 15h2v1h-2zM15 15h1v1h-1zM19 15h2v1h-2zM22 15h1v1h-1zM24 15h1v1h-1zM27 15h1v1h-1zM2 16h2v1h-2zM5 16h2v1h-2zM9 16h1v1h-1zM12 16h1v1h-1zM14 16h4v1h-4zM19 16h1v1h-1zM25 16h2v1h-2zM0 17h2v1h-2zM3 17h1v1h-1zM5 17h1v1h-1zM7 17h2v1h-2zM10 17h1v1h-1zM16 17h1v1h-1zM18 17h2v1h-2zM22 17h3v1h-3zM26 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM4 18h1v1h-1zM6 18h2v1h-2zM10 18h1v1h-1zM12 18h1v1h-1zM15 18h4v1h-4zM20 18h2v1h-2zM23 18h1v1h-1zM26 18h1v1h-1zM0 19h1v1h-1zM3 19h2v1h-2zM9 19h1v1h-1zM12 19h1v1h-1zM14 19h2v1h-2zM18 19h3v1h-3zM22 19h1v1h-1zM27 19h1v1h-1zM0 20h1v1h-1zM4 20h3v1h-3zM9 20h4v1h-4zM17 20h1v1h-1zM19 20h6v1h-6zM26 20h3v1h-3zM8 21h1v1h-1zM13 21h2v1h-2zM16 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h5v1h-5zM0 22h7v1h-7zM10 22h1v1h-1zM12 22h4v1h-4zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h1v1h-1zM11 23h3v1h-3zM15 23h1v1h-1zM19 23h2v1h-2zM24 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM14 24h1v1h-1zM17 24h1v1h-1zM20 24h5v1h-5zM26 24h2v1h-2zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h4v1h-4zM13 25h1v1h-1zM16 25h1v1h-1zM19 25h3v1h-3zM25 25h4v1h-4zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h1v1h-1zM11 26h1v1h-1zM14 26h5v1h-5zM21 26h7v1h-7zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h1v1h-1zM13 27h2v1h-2zM18 27h1v1h-1zM20 27h1v1h-1zM22 27h4v1h-4zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h1v1h-1zM10 28h3v1h-3zM15 28h3v1h-3zM19 28h1v1h-1zM21 28h3v1h-3zM26 28h1v1h-1z';
  /* Each place's own page on mkchess.co.uk, for its poster: it says the next date, the way there, and if it's cancelled, and adds it to a calendar. Home gives no place.
     Then the code for that page: how many squares a side, and its rows in base 36. A place that isn't here gets mkchess.co.uk and no code. */
  var PAGES = {
    'Bletchley': ['bletchley', 29, '8tyxrz 4jaon5 6hdl5p 6gpkd9 6hgrbx 4ihc1t 8tz2pr f1fk 5jpthz 14ybee 5cmfjo 6u190p 4z771d 23c5bz 2zshk5 4pupp1 30skko 6j1ifq 89mzm1 8o0b7w 80m39a 117h4 8uby3c 4jjgup 6hbk6z 6gwrnl 6gai7r 4imny5 8u78ao'],
    'National Badminton Centre': ['national-badminton-centre', 33, '3xfani7 20ohg75 2vmb7fh 2vfxcgt 2vqgw2l 20a80n5 3xbl6yn 97sow 2grwpef 1cvigbg 30jq5y7 1k386w6 32wabmr zm1xnw ps89ys 2jgb9h9 iycyk8 3l3nryt aufdwt 3h3cdr2 2mwxci2 2sjejp4 2easn93 21l976s 3tjvl6j ioyza 3xbmrf8 20ndesf 2vl3x82 2vk00x7 2vf1n7b 20czy9r 3xai434'],
    'Unity Place': ['unity-place', 29, '8u6vlr 4j9yyp 6gscbh 6hfa71 6glnq5 4if9dt 8tz2pr 10uf4 6cwsi3 3db0fl 67wsrq 3x4vyp 17fsi4 7ydfpj 2ullkn c6wr6 3ok1bu f1e3y 5nvb8k 10eghg 3yq1vg qujj 8u1xsq 4j0g7s 6gsgdy 6h0zsp 6h0eg5 4iunp6 8tytle']
  };
  // The first evening with a poster from last time to count: they went up with strips from 6 January 2027.
  var STRIPS_FROM = '2027-02-01';
  // The money card is a trial: MK Money's whole idea, tried on parents who wait. It stops printing by itself after this date (see the README).
  var MONEY_TO = '2027-01-31';
  var $ = function (id) { return document.getElementById(id); };
  var evenings = [], chosen = 0;

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function day(t, short) { return new Date(t).toLocaleDateString('en-GB', { timeZone: 'Europe/London', weekday: short ? 'short' : 'long', day: 'numeric', month: 'long' }).replace(',', ''); }
  function date(t) { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'Europe/London' }); }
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

  /* Everyone with tonight's card has used this month's free evening, so the next free one is the first next month. */
  function free() {
    var month = function (t) { return date(t).slice(0, 7); };
    return evenings.slice(chosen + 1).filter(function (e) { return month(e.from) > month(evenings[chosen].from); })[0];
  }
  /* The building, the floor and the postcode, which is what a phone's map and a newcomer need. */
  function place(e, room) {   // room: keep the name of the room too, for someone already in the building
    var a = (room ? e.where : e.where.replace(/ \([^)]*\b(upstairs|downstairs)\)/, ' $1')).split(/, (?![^(]*\))/), code = /^MK\d+ \d\w\w$/.test(a[a.length - 1]) ? a.pop() : '';
    return [a[0].replace(/ (upstairs|downstairs)$/, ', $1')].concat(a[0].indexOf(e.place) < 0 ? e.place : [], code || []).join(', ');
  }

  /* Three quarters of an hour after it starts there's still time for a game, and MK Math doesn't need the host until 6:50. */
  function late(e) { return clock(e.from + 45 * 6e4).replace(/[ap]m$/, ''); }

  function spot(p) { return p === 'Bletchley' ? 'in Bletchley' : (/Centre$/.test(p) ? 'at the ' : 'at ') + p; }

  /* MK Math at this evening, if people can book it. */
  function mathsAt(e) {
    var M = window.MKM;
    if (!M || !M.sessions || !e) return null;
    var key = date(e.from), id = Object.keys(M.sessions).filter(function (k) { return M.sessions[k].place === e.place; })[0];
    if (!id || (M.bookTo && key > M.bookTo) || (M.cancelled || {})[key + '|' + id]) return null;
    return { e: e, price: key <= (M.freeTo || '') ? 'Free' : (M.prices || {}).session, under16: M.sessions[id].under16, helper: M.helper };
  }
  /* The next evening after tonight that MK Math takes bookings for, or nothing. */
  function maths() { return evenings.slice(chosen + 1).map(mathsAt).filter(function (x) { return x && x.price; })[0] || null; }

  /* Whether there's a poster from last time here, with strips to count. */
  function old(e) { return !!e && date(e.from) >= STRIPS_FROM; }

  /* Whether an under 16 can be left tonight. Without the dates nobody knows where it is, so the sheet has room for it and the host is told the rule. */
  function canLeave(e) { return !e || STAY.indexOf(e.place) < 0; }

  /* A newcomer's first minute is a game, not a form: under 16s are signed in as they arrive, everyone else once they're playing.
     Where a child can be left, the sheet says who they go home with, and the host ticks them out. */
  function signIn(e, m, money) {
    var s = el('article', 'sheet'), count = el('p', 'count'), left = canLeave(e);
    function table(title, rows, cols) {
      var t = el('table', 'sign'), head = el('tr');
      s.appendChild(el('h2', 'who', title));
      cols.forEach(function (c) { var h = el('th', '', c[0]); h.style.width = c[1] + 'mm'; head.appendChild(h); });
      t.appendChild(head);
      for (var i = 0; i < rows; i++) {
        var r = el('tr');
        cols.forEach(function (c) {
          var d = el('td');
          if (c[2]) { var w = el('div', 'ticks'); c[2].forEach(function (x) { w.appendChild(el('span', 'tick', x)); }); d.appendChild(w); }
          r.appendChild(d);
        });
        t.appendChild(r);
      }
      s.appendChild(t);
    }
    var VISIT = ['1st', '2nd', '3+'];
    s.appendChild(el('h1', '', 'Sign-in'));
    s.appendChild(el('p', 'when', (e ? e.place + ', ' + day(e.from) + ', ' + times(e) + '.' : 'Date and place: ______________________________.') + ' The host keeps this.'));
    table('Under 16s, as they arrive' + (left ? '' : '. Their adult stays.'), YOUNG, left ?
      [['Name', 38], ['Their adult', 34], ['Adult’s phone', 32], ['Staying, or who’s taking them home', 38], ['Visit', 34, VISIT], ['Home', 12, [' ']]] :
      [['Name', 54], ['Their adult', 50], ['Adult’s phone', 44], ['Visit', 40, VISIT]]);
    table('Everyone else, once they’re playing', REST, [['Name', 86], ['Emergency phone', 62], ['Visit', 40, VISIT]]);
    ['Came', 'Under 16', 'After 6:15', '1st visit', '2nd visit'].concat(m ? 'Maths cards' : []).forEach(function (x) { var n = el('span', '', x); n.appendChild(el('i')); count.appendChild(n); });
    s.appendChild(count);
    var heard = el('p', 'count heard');   // a tally, not a name: it says what brings people, and whether the poster does
    heard.appendChild(document.createTextNode('First-timers heard from'));
    ['Friend', 'Meetup', 'Search', 'Social', 'Poster', 'Other'].forEach(function (x) { var n = el('span', '', x); n.appendChild(el('i')); heard.appendChild(n); });
    s.appendChild(heard);
    var did = el('p', 'count heard');   // whether regulars want to be asked at all
    [['Regulars', 'Asked', 'Said yes']].concat(money ? [['Money cards', 'Taken', 'Finished']] : []).concat(old(e) ? [['Last poster', 'Still up', 'Strips gone']] : []).forEach(function (g) {
      did.appendChild(document.createTextNode(g[0]));
      g.slice(1).forEach(function (x) { var n = el('span', '', x); n.appendChild(el('i')); did.appendChild(n); });
    });
    s.appendChild(did);
    return s;
  }
  function sayIt() {
    var s = el('article', 'sheet'), list = $('say').cloneNode(true);
    list.className = 'p-say'; [].slice.call(list.querySelectorAll('[hidden]')).forEach(function (n) { n.remove(); });
    [list].concat([].slice.call(list.querySelectorAll('[id]'))).forEach(function (n) { n.removeAttribute('id'); });
    s.appendChild(el('h1', '', 'What to say')); s.appendChild(list);
    return s;
  }
  /* MK Math's table tonight. Nobody sits a test: they tick what they can do on a list, ring three things to fix (from their own mock, if they've brought it),
     and fix them from the folder, which has every line, so whoever helps needn't know the maths. Parents stay with the chess. The reasons are in the README. */
  function mathsTable(e, money) {
    var s = el('article', 'sheet mtable'), list = el('ol', 'p-say'), count = el('p', 'count');
    s.appendChild(el('h1', '', 'The maths table'));
    s.appendChild(el('p', 'when', e.place + ', ' + day(e.from) + '. Use this sheet, not the one that prints with the papers.'));
    [['5:45', 'The folder, plain paper and pens on a table away from the boards.'],
      ['6:00', 'Sign them in. Say who’ll sit with them later, by first name: you, or another DBS-checked volunteer. Two of you? One sits here from now.'],
      ['6:05', 'Give them a list. <q>Tick some you can do, then ring three you’d like to fix. Got your mock? Three you dropped.</q> Back again? Use the list they took home.'],
      ['6:10', '<q>Take the page for one of them. Read how it’s done, cover it up, then do the one beside it.</q> Answers are at the back. Nobody reads a mark out.'],
      ['Not in there?', 'Look it up together at corbettmaths.com, and write what it was: <i class="line"></i>'],
      ['Their adult', 'Staying? <q>Come and play a game. They’ll be fine here.</q> ' + (money ? 'Or a money card. ' : '') + 'Only at this table if the student asks.'],
      ['6:20', 'Look in. Stuck? <q>Try another ring. We’ll do that one together.</q>'],
      ['6:50 to 7:15', 'Sit with them. Just come in? Ring one together first. <q>Which ring shall we do now?</q> They pick it, and they hold the pen. You don’t need to know the maths.' +
        '<span class="steps"><span><b>1</b><q>Read it to me.</q></span><span><b>2</b><q>What do they want?</q></span><span><b>3</b><q>Show me your first line.</q> Nothing? Uncover one line of the page.</span><span><b>4</b><q>Cover it up. Now do the one beside it.</q></span></span>' +
        'Count to ten before you speak. Not sure either? Say so, and read it together.'],
      ['7:20', 'Quietly: <q>What can you do now that you couldn’t at six? Tick its ring.</q> Then: <q>What nearly put you off coming?</q> <i class="line"></i>'],
      ['Going home', '<q>Keep your list. One a day, at mkbeta.co.uk/maths. Still stuck? Bring it back.</q> Printed them a paper? Give them that too. The folder stays here.'],
      ['Their adult', '<q>No need to explain any of it. Just ask which one they’re doing today.</q>']
    ].forEach(function (x) { var r = el('li'), p = el('p'); r.appendChild(el('b', '', x[0])); p.innerHTML = x[1]; r.appendChild(p); list.appendChild(r); });
    s.appendChild(list);
    ['Booked', 'Came', 'Had a mock', 'Rings fixed', 'Been before'].forEach(function (x) { var n = el('span', '', x); n.appendChild(el('i')); count.appendChild(n); });
    s.appendChild(count);
    return s;
  }
  /* For a regular the host has just asked, so nobody new is on their own while the host is at the door or the maths table. It asks for one evening, and a new person can read it too. */
  function regular() {
    var c = el('div', 'card'), h = el('h2', '', 'Tonight: you and'), end = el('p', 'end'), w = el('span');
    h.appendChild(el('i')); c.appendChild(h);
    [['Play them first', 'At their speed. Never played? Just kings and pawns.'], ['Then find them their next game', 'Someone near their level. Say both names.'], ['7:15: swap names', 'Put yours on their card, for next time.']].forEach(function (x) {
      var p = el('p'); p.appendChild(el('b', '', x[0])); p.appendChild(document.createTextNode(x[1])); c.appendChild(p);
    });
    w.appendChild(el('b', '', 'Just for tonight, and thank you')); w.appendChild(el('span', '', 'Enjoyed it? Tell the host: volunteers come free.'));
    end.appendChild(w); c.appendChild(end);
    return c;
  }
  /* Eight to a sheet. The last sheet ends with two for regulars, so they cost no paper. */
  function cards(next, gratis, last) {
    var s = el('article', 'sheet cards');
    for (var i = 0; i < (last ? 6 : 8); i++) {
      var c = el('div', 'card'), h = el('h2', '', 'Next game: you and'), end = el('div', 'end'), w = el('div');
      h.appendChild(el('i')); c.appendChild(h);
      next.forEach(function (e, n) { var p = el('p'); p.appendChild(el('b', '', day(e.from) + ', ' + times(e))); p.appendChild(document.createTextNode(n && place(e) === place(next[0]) ? 'Same place' : place(e))); c.appendChild(p); });
      c.appendChild(el('p', '', 'Can’t make ' + clock(next[0].from).replace(/(:00)?[ap]m$/, '') + '? Come by ' + late(next[0]) + '.'));
      end.innerHTML = '<svg viewBox="0 0 29 29" role="img" aria-label="Scan to join"><path d="' + PLANS + '"/></svg>';
      if (gratis) { w.appendChild(el('b', '', 'Your next free evening')); w.appendChild(el('span', '', day(gratis.from) + ', ' + gratis.place)); }
      w.appendChild(el('b', '', 'Every evening, ' + PRICE + ' a month')); w.appendChild(el('span', '', 'Scan, or mkchess.co.uk'));
      end.appendChild(w); c.appendChild(end); s.appendChild(c);
    }
    if (last) { s.appendChild(regular()); s.appendChild(regular()); }
    return s;
  }
  /* For a parent the host has just spoken to. Nobody we read found help through a leaflet, so these are handed over, never left out. */
  function mathsCards(m) {
    var s = el('article', 'sheet cards');
    for (var i = 0; i < 8; i++) {
      var c = el('div', 'card maths'), p = el('p'), end = el('p', 'end');
      c.appendChild(el('h2', '', 'GCSE maths, in person'));
      p.appendChild(el('b', '', day(m.e.from) + ', ' + times(m.e))); p.appendChild(document.createTextNode(m.e.place + (/, (MK\d+ \d\w\w)$/.test(m.e.where) ? ', ' + RegExp.$1 : ''))); c.appendChild(p);
      c.appendChild(el('p', '', 'Bring your mock, or a photo of it if school lets you. Fix the ones you dropped' + (m.helper ? ', with someone to help' : '') + '. No mock? Pick from our list. It’s not a test, and nobody reads your marks out.'));
      end.innerHTML = '<svg viewBox="0 0 29 29" role="img" aria-label="Scan to book"><path d="' + CODE + '"/></svg>';
      var w = el('span'); w.appendChild(el('b', '', m.price === 'Free' ? 'Free' : m.price + ' a session'));
      [m.under16, 'Scan, or mkbeta.co.uk/maths'].forEach(function (x) { if (x) w.appendChild(el('span', '', x)); }); end.appendChild(w); c.appendChild(end);
      s.appendChild(c);
    }
    return s;
  }
  /* For a parent with an hour to wait. One job, finished before they go home. It adds up and signposts, and never says what to buy, borrow or invest. */
  function moneyCards() {
    var s = el('article', 'sheet cards fours');
    function row(text, cls) { var r = el('p', 'row' + (cls || ''), text); r.appendChild(el('i', '', '£')); return r; }
    for (var i = 0; i < 4; i++) {
      var c = el('div', 'card money'), now = el('p', 'now'), end = el('div', 'end');
      c.appendChild(el('h2', '', 'Once-a-year costs'));
      c.appendChild(el('p', '', 'Add them up, then put a bit by each month. Guesses will do.'));
      ['Car: tax, MOT, insurance', 'School uniform and trips', 'Birthdays', 'Holiday', 'Christmas', 'Something else'].forEach(function (x) { c.appendChild(row(x)); });
      c.appendChild(row('Total', ' sum')); c.appendChild(row('Divide by 12: each month', ' sum'));
      now.appendChild(el('b', '', 'Now, on your phone'));
      now.appendChild(document.createTextNode('Set up a standing order for that, just after you’re paid, to an account or pot you don’t spend from. Too much? Start with one line.'));
      c.appendChild(now);
      end.appendChild(el('span', '', 'Behind with bills? Citizens Advice Milton Keynes is free: 0808 278 7991, weekdays 9:30am to 4pm.'));
      end.appendChild(el('b', '', 'Yours to keep. Nobody asks what you wrote.'));
      c.appendChild(end); s.appendChild(c);
    }
    return s;
  }
  /* For the wall of the place we've just played in, until the next evening there, which is weeks away. So there's something to take: a strip for the fridge, or the code,
     which adds the date to a phone. The strips gone, out of eight, are also how anyone with something on a wall can tell if it was read. */
  function poster(e) {
    var s = el('article', 'sheet poster'), end = el('p', 'end'), top = el('div', 'top'), on = el('div'), strips = el('div', 'strips');
    var page = PAGES[e.place], site = 'mkchess.co.uk' + (page ? '/\u200b' + page[0] : '');   // the address may break after its slash
    s.appendChild(el('h1', '', 'Play chess here'));
    on.appendChild(el('p', 'on', day(e.from))); on.appendChild(el('p', 'on', times(e))); top.appendChild(on);
    if (page) {
      var n = page[1], path = '', qr = el('div', 'qr');
      page[2].split(' ').forEach(function (r, y) { var b = parseInt(r, 36).toString(2); while (b.length < n) b = '0' + b; b.replace(/1+/g, function (run, x) { path += 'M' + x + ' ' + y + 'h' + run.length + 'v1h-' + run.length + 'z'; }); });
      qr.innerHTML = '<svg viewBox="0 0 ' + n + ' ' + n + '" role="img" aria-label="Scan for the map and your calendar"><path d="' + path + '"/></svg>';
      qr.appendChild(el('span', '', 'Map and calendar')); top.appendChild(qr);
    }
    s.appendChild(top);
    ['Come on your own. We’ll find you a game.', 'Just turn up, any time before ' + late(e) + '.', 'One evening a month is free.', 'New to chess? We’ll show you how.'].forEach(function (x) { s.appendChild(el('p', '', x)); });
    end.appendChild(document.createTextNode(place(e, true) + '. All ages. ' + (!canLeave(e) ? 'Under 16s with an adult.' : UNDER14 ? 'Under 14s with an adult, and under 16s signed in by one.' : 'Under 16s signed in by an adult.') + ' Check it’s on before you set out:'));
    end.appendChild(el('b', '', site)); s.appendChild(end);
    var board = ''; for (var i = 0; i < 16; i++) board += 'M' + i + ' ' + (i % 2) + 'h1v1h-1z';   // two rows of a chessboard, to be seen across a room
    s.insertAdjacentHTML('beforeend', '<svg class="board" viewBox="0 0 16 2" aria-hidden="true"><path d="' + board + '"/></svg>');
    for (i = 0; i < 8; i++) {
      var t = el('div', 'strip'), p = el('p');
      p.appendChild(el('b', '', 'Play chess, ' + day(e.from, true)));
      [times(e) + '. First visit free', place(e), site.replace('\u200b', '')].forEach(function (x) { p.appendChild(el('span', '', x)); });
      t.appendChild(p); strips.appendChild(t);
    }
    s.appendChild(strips);
    return s;
  }
  function build() {
    var e = evenings[chosen], next = evenings.slice(chosen + 1, chosen + 3), pack = $('pack'), m = maths(), now = mathsAt(e), sheet = !!now, lists = now && window.MKFIX ? 3 : 0, money = !!e && date(e.from) <= MONEY_TO;
    var here = e && evenings.slice(chosen + 1).filter(function (x) { return x.place === e.place; })[0];
    var left = canLeave(e);
    $('stays').hidden = left; $('left').hidden = $('home').hidden = $('door').hidden = !left; $('tally').hidden = left; $('where').hidden = !!e; $('u14').hidden = !UNDER14;
    $('bye').textContent = next[0] ? 'See you on ' + day(next[0].from) + ' ' + spot(next[0].place) + '?' : 'See you next time?';
    $('cost').textContent = 'Your first evening each month is free. Come to them all for ' + PRICE + ' a month' + (next[0] ? ': the code on your card is how you join.' : '.');
    $('maths').hidden = !m; $('money').hidden = $('done').hidden = !money; $('parents').hidden = !m && !money; $('wall').hidden = !here && !old(e); $('up').hidden = !here; $('last').hidden = !old(e); $('folder').hidden = $('papers').hidden = $('spares').hidden = $('tonight').hidden = $('away').hidden = !now; $('given').hidden = !next.length;
    $('sheets').textContent = ['Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'][(m ? 1 : 0) + (sheet ? 1 : 0) + lists + (here ? 1 : 0) + (money ? 1 : 0)] + ' sheets of A4: sign-in, what to say, ' + (sheet ? 'the maths table, ' : '') + (lists ? 'three maths lists, ' : '') + (here ? 'a poster with strips to cut, ' : '') + 'and cards to cut out: 14 chess, 2 for regulars' + (m ? ', 8 maths' : '') + (money ? ', 4 money' : '') + '.';
    pack.textContent = '';
    pack.appendChild(signIn(e, m, money)); pack.appendChild(sayIt());
    if (sheet) pack.appendChild(mathsTable(e, money));
    for (var l = 0; l < lists; l++) pack.appendChild(window.MKFIX.list());
    if (here) pack.appendChild(poster(here));
    if (next.length) for (var i = 0; i < 2; i++) pack.appendChild(cards(next, free(), i));
    if (m) pack.appendChild(mathsCards(m));
    if (money) pack.appendChild(moneyCards());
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

  /* MK Math's settings, waited for so the first print has its cards. */
  var settings = new Promise(function (done) {
    var s = el('script'), t = setTimeout(done, 8000);
    s.onload = s.onerror = function () { clearTimeout(t); done(); };
    s.src = MATHS; document.head.appendChild(s);
  });

  build();
  $('print').addEventListener('click', function () { window.print(); });
  fetch(FEED).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { return settings.then(function () { return t; }); }).then(function (t) {
    evenings = read(t);
    if (!evenings.length) throw new Error('no evenings');
    choose(); build(); $('print').disabled = false;
  }).catch(function () {
    evenings = []; build(); $('print').disabled = false;
    $('err').textContent = 'The dates didn’t load. Reload the page, or print now and write the date in. The cards need the dates.';
    $('err').hidden = false;
  });
})();
