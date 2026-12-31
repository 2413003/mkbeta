/* MK Math on MK Beta. The next evening comes from MK Math's own settings, so nothing here goes out of date by itself: if they don't load, or nothing can be booked, it isn't shown. */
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

  // ---------- the next evening people can book ----------
  function script(f) { return new Promise(function (ok, no) { var t = document.createElement('script'); t.onload = ok; t.onerror = no; t.src = SITE + f; document.head.appendChild(t); }); }
  script('config.js').then(function () { return script('data.js'); }).then(function () {
    var M = window.MKM, o = M.upcoming(9).filter(function (o) { return !o.cancelled && (!M.bookTo || M.dateKey(o.date) <= M.bookTo); })[0]; if (!o) return;
    var free = M.freeTo && M.dateKey(o.date) <= M.freeTo;
    $('next-h').textContent = M.longDate(o.date);
    $('next-p').textContent = M.timeRange(o.session) + ' at the MK Chess evening. ' + o.session.venue + ', ' + o.session.address + '. ' + (free ? 'Free. ' : M.prices.session + '. ') + o.session.under16;
    $('next').hidden = false; $('help').hidden = !M.helper;   // only once MK Math's settings promise someone every evening
  }).catch(function () { /* the rest of the page works without it */ });
})();
