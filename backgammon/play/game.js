/* Backgammon rules, with no screen: the state of a game and what may legally be played. Used by board.js, and by Node when testing.
   Points are numbered 1 to 24 from White's side: White moves down from 24 and bears off past 1; Black moves up from 1 and
   bears off past 24. A move is [from, to]. From 'bar' means entering; to 'off' means bearing off. */
(function (root) {
  'use strict';
  var W = 'w', B = 'b', G = {};
  G.other = function (p) { return p === W ? B : W; };
  G.fresh = function () {
    var s = { pts: [], bar: { w: 0, b: 0 }, off: { w: 0, b: 0 } };
    for (var i = 0; i < 25; i++) s.pts.push({ p: '', n: 0 });
    [[24, 2], [13, 5], [8, 3], [6, 5]].forEach(function (x) { s.pts[x[0]] = { p: W, n: x[1] }; s.pts[25 - x[0]] = { p: B, n: x[1] }; });
    return s;
  };
  G.copy = function (s) { return { pts: s.pts.map(function (x) { return { p: x.p, n: x.n }; }), bar: { w: s.bar.w, b: s.bar.b }, off: { w: s.off.w, b: s.off.b } }; };
  // How far a point is from being borne off, for that player: 1 to 24.
  G.dist = function (p, pt) { return p === W ? pt : 25 - pt; };
  G.at = function (p, dist) { return p === W ? dist : 25 - dist; };
  G.pips = function (s, p) { var t = s.bar[p] * 25; for (var i = 1; i < 25; i++) if (s.pts[i].p === p) t += s.pts[i].n * G.dist(p, i); return t; };
  G.allHome = function (s, p) { if (s.bar[p]) return false; for (var i = 1; i < 25; i++) if (s.pts[i].p === p && G.dist(p, i) > 6) return false; return true; };

  // Every single step this die allows.
  G.steps = function (s, p, die) {
    var out = [], open = function (pt) { return s.pts[pt].p !== G.other(p) || s.pts[pt].n < 2; };
    if (s.bar[p]) { var e = G.at(p, 25 - die); if (open(e)) out.push(['bar', e]); return out; }
    var home = G.allHome(s, p);
    for (var d = 24; d >= 1; d--) {
      var from = G.at(p, d);
      if (s.pts[from].p !== p) continue;
      if (d > die) { var to = G.at(p, d - die); if (open(to)) out.push([from, to]); continue; }
      if (!home) continue;
      // Bearing off: the exact number, or a bigger one when nothing sits further back.
      if (d === die) { out.push([from, 'off']); continue; }
      var behind = false;
      for (var k = d + 1; k <= 6; k++) if (s.pts[G.at(p, k)].p === p) behind = true;
      if (!behind) out.push([from, 'off']);
    }
    return out;
  };
  G.play = function (s, p, m) {
    var n = G.copy(s), o = G.other(p);
    if (m[0] === 'bar') n.bar[p]--; else { n.pts[m[0]].n--; if (!n.pts[m[0]].n) n.pts[m[0]].p = ''; }
    if (m[1] === 'off') n.off[p]++;
    else { var t = n.pts[m[1]]; if (t.p === o) { n.bar[o]++; t.n = 0; } t.p = p; t.n++; }
    return n;
  };
  function without(dice, die) { var d = dice.slice(); d.splice(d.indexOf(die), 1); return d; }
  function distinct(dice) { return dice.filter(function (d, i) { return dice.indexOf(d) === i; }); }
  // The most dice that can still be used from here.
  G.depth = function (s, p, dice) {
    var best = 0;
    distinct(dice).some(function (die) {
      return G.steps(s, p, die).some(function (m) { best = Math.max(best, 1 + G.depth(G.play(s, p, m), p, without(dice, die))); return best === dice.length; });
    });
    return best;
  };
  // What may be played now. A player must use as many dice as possible, and the bigger one if only one of two can be used.
  G.legal = function (s, p, dice) {
    var most = G.depth(s, p, dice), out = [];
    if (!most) return out;
    distinct(dice).forEach(function (die) {
      G.steps(s, p, die).forEach(function (m) { if (1 + G.depth(G.play(s, p, m), p, without(dice, die)) === most) out.push({ from: m[0], to: m[1], die: die }); });
    });
    if (most === 1 && dice.length === 2 && dice[0] !== dice[1]) {
      var big = Math.max(dice[0], dice[1]), has = out.filter(function (m) { return m.die === big; });
      if (has.length) return has;
    }
    return out;
  };
  // 0 while the game goes on; then 1 for a game, 2 for a gammon, 3 for a backgammon.
  G.won = function (s, p) {
    if (s.off[p] < 15) return 0;
    var o = G.other(p);
    if (s.off[o]) return 1;
    if (s.bar[o]) return 3;
    for (var i = 1; i < 25; i++) if (s.pts[i].p === o && G.dist(p, i) <= 6) return 3;
    return 2;
  };
  G.die = function () { var a = new Uint8Array(1); do root.crypto.getRandomValues(a); while (a[0] >= 252); return a[0] % 6 + 1; };
  root.GAME = G;
  if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
