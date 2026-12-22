/* The backgammon table: one phone, laid flat between two people. The rules are in game.js. */
(function (G, R) {
  'use strict';
  var KEY = 'mk-backgammon', NAMES = { w: 'White', b: 'Black' }, box = document.getElementById('board'), say = document.getElementById('say');
  var g = R.load(KEY, null), pick = null, W = 390, H = 440;
  function start(score) { return { s: G.fresh(), phase: 'open', turn: 'w', rolled: [], dice: [], back: [], score: score || { w: 0, b: 0 }, note: '' }; }
  if (!g || !g.s || !g.s.pts || g.s.pts.length !== 25) g = start();

  function legal() { return g.phase === 'move' ? G.legal(g.s, g.turn, g.dice) : []; }
  function keep() { R.save(KEY, g); draw(); }

  // ---------- what the buttons do ----------
  function open() {
    var a, b; do { a = G.die(); b = G.die(); } while (a === b);
    g.turn = a > b ? 'w' : 'b'; g.rolled = g.turn === 'w' ? [a, b] : [b, a]; g.dice = g.rolled.slice(); g.phase = 'move'; g.back = [];
    g.note = 'White rolled ' + a + ', Black rolled ' + b + '. ' + NAMES[g.turn] + ' starts.'; R.awake(true); pick = null; keep();
  }
  function roll() { var a = G.die(), b = G.die(); g.rolled = a === b ? [a, a, a, a] : [a, b]; g.dice = g.rolled.slice(); g.phase = 'move'; g.back = []; g.note = ''; pick = null; keep(); }
  function move(m) {
    g.back.push({ s: G.copy(g.s), dice: g.dice.slice() }); g.s = G.play(g.s, g.turn, [m.from, m.to]); g.dice.splice(g.dice.indexOf(m.die), 1); g.note = ''; pick = null;
    var n = G.won(g.s, g.turn);
    if (n) { g.phase = 'over'; g.score[g.turn] += n; keep(); finish(n); return; }
    keep();
  }
  function undo() { var b = g.back.pop(); g.s = b.s; g.dice = b.dice; pick = null; keep(); }
  function next() { g.turn = G.other(g.turn); g.phase = 'roll'; g.dice = []; g.rolled = []; g.back = []; g.note = ''; pick = null; keep(); }
  function finish(n) {
    var end = document.getElementById('end'), v = document.getElementById('end-v');
    document.getElementById('end-h').textContent = NAMES[g.turn] + ' wins' + (n === 3 ? ' a backgammon.' : n === 2 ? ' a gammon.' : '.');
    document.getElementById('end-p').textContent = (n === 1 ? '1 point. ' : n + ' points. ') + 'White ' + g.score.w + ', Black ' + g.score.b + '.';
    v.textContent = ''; R.verdict(v, 'Backgammon game finished'); if (!end.open) end.showModal(); R.awake(false);
  }
  document.getElementById('again').addEventListener('click', function () { document.getElementById('end').close(); g = start(g.score); keep(); });
  document.getElementById('help').addEventListener('click', function () { document.getElementById('rules').showModal(); });

  // One tap picks a checker, or moves it straight away when it can only go to one place.
  function tap(at) {
    var ms = legal(), to = pick == null ? [] : ms.filter(function (m) { return m.from === pick && m.to === at; });
    if (to.length) { to.sort(function (a, b) { return a.die - b.die; }); move(to[0]); return; }
    var from = ms.filter(function (m) { return m.from === at; });
    if (!from.length || pick === at) { pick = null; draw(); return; }
    var ends = from.filter(function (m, i) { return from.findIndex(function (x) { return x.to === m.to; }) === i; });
    if (ends.length === 1) { move(from.sort(function (a, b) { return a.die - b.die; })[0]); return; }
    pick = at; draw();
  }

  // ---------- drawing ----------
  var NS = 'http://www.w3.org/2000/svg';
  function node(tag, at, to) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); to.appendChild(e); return e; }
  function xOf(pt) { var i = pt <= 12 ? 12 - pt : pt - 13; return (i + (i > 5 ? 1 : 0)) * 30 + 15; }   // column 6 is the bar
  function checker(svg, x, y, p, ring, r) {
    node('circle', { cx: x, cy: y, r: r, fill: p === 'w' ? '#fff' : '#1d1d1f', stroke: p === 'w' ? '#1d1d1f' : '#fff', 'stroke-width': 1.5 }, svg);
    if (ring) node('circle', { cx: x, cy: y, r: r - 4.5, fill: 'none', stroke: p === 'w' ? '#8e1b3c' : '#ff9db8', 'stroke-width': 3 }, svg);
  }
  function stack(svg, x, base, dir, p, n, ring) {
    var gap = Math.min(27, (H / 2 - 44) / Math.max(1, n - 1));
    for (var i = 0; i < n; i++) checker(svg, x, base + dir * i * gap, p, ring && i === n - 1, 13);
  }
  function hit(svg, at, x, y, w, h, can, words) {
    var r = node('rect', { x: x, y: y, width: w, height: h, class: 'hit' + (can ? ' can' : '') }, svg);
    if (!can) return;
    r.setAttribute('role', 'button'); r.setAttribute('tabindex', '0'); r.setAttribute('aria-label', words); r.dataset.at = at;
    r.addEventListener('click', function () { tap(at); });
    r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(at); } });
  }
  function diceFace(n, used) {
    var P = { 1: [[20, 20]], 2: [[11, 11], [29, 29]], 3: [[11, 11], [20, 20], [29, 29]], 4: [[11, 11], [29, 11], [11, 29], [29, 29]], 5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]], 6: [[11, 10], [29, 10], [11, 20], [29, 20], [11, 30], [29, 30]] };
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', String(n)); if (used) s.setAttribute('class', 'used');
    node('rect', { x: 1, y: 1, width: 38, height: 38, rx: 9, fill: '#8e1b3c' }, s); P[n].forEach(function (c) { node('circle', { cx: c[0], cy: c[1], r: 3.8, fill: '#fff' }, s); }); return s;
  }
  function draw() {
    var ms = legal(), froms = ms.map(function (m) { return m.from; });
    if (froms[0] === 'bar') pick = 'bar';
    var tos = pick == null ? [] : ms.filter(function (m) { return m.from === pick; }).map(function (m) { return m.to; });
    var b = box.getBoundingClientRect(); H = Math.max(300, Math.round(390 * b.height / Math.max(1, b.width)));
    box.textContent = '';
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); box.appendChild(svg);
    node('rect', { x: 180, y: 0, width: 30, height: H, fill: '#f3dbe3' }, svg);
    var tall = H / 2 - 22, pt;
    for (pt = 1; pt < 25; pt++) {
      var x = xOf(pt), low = pt <= 12, fill = pt % 2 ? '#dfa3b5' : '#b8506d';
      node('path', { d: low ? 'M' + (x - 15) + ' ' + H + 'L' + x + ' ' + (H - tall) + 'L' + (x + 15) + ' ' + H + 'Z' : 'M' + (x - 15) + ' 0L' + x + ' ' + tall + 'L' + (x + 15) + ' 0Z', fill: fill }, svg);
    }
    for (pt = 1; pt < 25; pt++) {
      var q = g.s.pts[pt], bottom = pt <= 12, px = xOf(pt), can = froms.indexOf(pt) >= 0 && pick !== 'bar', goal = tos.indexOf(pt) >= 0;
      if (q.n) stack(svg, px, bottom ? H - 15 : 15, bottom ? -1 : 1, q.p, q.n, can && (pick == null || pick === pt));
      if (goal) { node('rect', { x: px - 14, y: bottom ? H - tall : 1, width: 28, height: tall - 1, rx: 10, fill: 'rgba(29,29,31,.16)', stroke: '#1d1d1f', 'stroke-width': 2.5 }, svg); }
      hit(svg, pt, px - 15, bottom ? H / 2 : 0, 30, H / 2, can || goal, (goal ? 'Move to point ' : 'Point ') + G.dist(g.turn, pt) + (q.n ? ', ' + q.n + ' ' + NAMES[q.p] : ', empty'));
    }
    // Checkers that have been hit wait on the bar, each on the side it will come back in from.
    if (g.s.bar.w) stack(svg, 195, H / 2 - 24, -1, 'w', g.s.bar.w, pick === 'bar' && g.turn === 'w');
    if (g.s.bar.b) stack(svg, 195, H / 2 + 24, 1, 'b', g.s.bar.b, pick === 'bar' && g.turn === 'b');

    Array.prototype.forEach.call(document.querySelectorAll('.seat'), function (seat) {
      var p = seat.dataset.p, mine = p === g.turn, info = seat.querySelector('.who span'), dice = seat.querySelector('.dice'), acts = seat.querySelector('.do'), off = seat.querySelector('.off');
      dice.textContent = ''; acts.textContent = '';
      function btn(words, fn, quiet) { var x = R.el('button', 'btn' + (quiet ? ' quiet' : ''), words); x.type = 'button'; x.addEventListener('click', fn); acts.appendChild(x); }
      if (g.phase === 'open') { info.textContent = 'Highest roll starts'; btn('Start', open); }
      else info.textContent = mine && g.phase === 'move' && !ms.length && g.dice.length ? 'No move left' : mine && g.phase === 'move' && ms.length ? (pick === 'bar' ? 'Bring your checker back on' : g.note ? 'You start' : 'Your move') : G.pips(g.s, p) + ' to go';
      if (mine && g.phase === 'roll') btn('Roll', roll);
      if (mine && g.phase === 'move') {
        var left = g.dice.slice();
        g.rolled.forEach(function (n) { var i = left.indexOf(n), used = i < 0; if (!used) left.splice(i, 1); dice.appendChild(diceFace(n, used)); });
        if (g.back.length) btn('Undo', undo, true);
        if (!ms.length) btn('Done', next);
      }
      if (g.phase === 'over') btn('New game', function () { g = start(g.score); keep(); });
      var home = mine && tos.indexOf('off') >= 0; off.textContent = 'Off ' + g.s.off[p]; off.disabled = !home; off.className = 'off' + (home ? ' go' : ''); off.onclick = home ? function () { tap('off'); } : null;
      off.hidden = g.phase === 'open' || (g.phase === 'move' && mine && g.rolled.length === 4 && !home);
    });
    say.textContent = g.note || (g.phase === 'roll' ? NAMES[g.turn] + ' to roll' : g.phase === 'move' ? (ms.length ? NAMES[g.turn] + ' to move, ' + g.dice.join(' and ') : NAMES[g.turn] + ' has no move left') : '');
  }
  window.addEventListener('resize', draw);
  draw(); if (g.phase === 'move' || g.phase === 'roll') R.awake(true);
  window.TABLE = { get: function () { return g; }, set: function (x) { g = x; pick = null; keep(); } };
})(window.GAME, window.RUN);
