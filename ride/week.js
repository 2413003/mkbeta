/* MK Ride: works out a fair week, or whose turn it is for a club. No page code here, so the test can run it on its own.

   plan(families, runs, days): families = [{ kids, seats, can: { am: [5 yes/no], pm: [5 yes/no] } }], runs = ['am', 'pm'] or one of them,
   days = [5 yes/no], the days they share, or nothing for all five.
   It gives every family that can drive the same number of runs, and keeps a day's two runs with one family where it can.
   When the runs don't divide equally, the ones left over go round everybody in turn, later in the week first.
   Children sit in the back, so a family can only drive if everyone's children fit on its back seats.

   club(families, days, split, from, since, count): days = [7 yes/no, Monday first], families have club: { am, pm } of 7 yes/no each.
   It gives the next `count` dates and who drives. Everyone takes turns, both ways, or one takes and one collects (split). The turn
   goes to whoever has driven least, then whoever drove longest ago. It is worked out from the first date every time, so everybody who
   opens the link sees the same turns, and a week the club is off moves nobody's turn. Dates are whole days since 1 January 1970. */
(function (root) {
  'use strict';

  function choose(n, k) {                      // every way to pick k of n, latest first
    var out = [];
    (function go(from, picked) {
      if (picked.length === k) { out.push(picked.slice()); return; }
      for (var i = from; i >= 0; i--) { picked.push(i); go(i - 1, picked); picked.pop(); }
    })(n - 1, []);
    return out;
  }

  /* The fairest way to give each run one driver. Ties go to the week with the fewest changes of driver. */
  function share(slots, count) {
    var states = { start: { loads: new Array(count).fill(0), last: -1, lastDay: -1, cost: 0, who: [] } };
    slots.forEach(function (s) {
      var next = {};
      Object.keys(states).forEach(function (k) {
        var st = states[k];
        s.can.forEach(function (f) {
          var loads = st.loads.slice(); loads[f]++;
          var cost = st.cost + (st.last === f || st.last < 0 ? 0 : st.lastDay === s.day ? 10 : 1);
          var key = loads.join() + '|' + f;
          if (!next[key] || next[key].cost > cost) next[key] = { loads: loads, last: f, lastDay: s.day, cost: cost, who: st.who.concat(f) };
        });
      });
      states = next;
    });
    var best = null;
    Object.keys(states).forEach(function (k) {
      var st = states[k], sq = st.loads.reduce(function (a, l) { return a + l * l; }, 0);
      if (!best || sq < best.sq || (sq === best.sq && st.cost < best.cost)) { best = st; best.sq = sq; }
    });
    return best;
  }

  function plan(families, runs, days) {
    var kids = families.reduce(function (a, f) { return a + f.kids; }, 0);
    var fits = families.map(function (f) { return f.seats >= kids; });
    var slots = [], empty = [];
    var shared = [0, 1, 2, 3, 4].filter(function (d) { return !days || days[d]; });
    shared.forEach(function (day) { runs.forEach(function (run) {
      var can = [];
      families.forEach(function (f, i) { if (fits[i] && f.can[run][day]) can.push(i); });
      (can.length ? slots : empty).push({ day: day, run: run, can: can });
    }); });
    var drivers = families.map(function (f, i) { return i; }).filter(function (i) { return slots.some(function (s) { return s.can.indexOf(i) >= 0; }); });
    var total = slots.length, n = drivers.length, over = n ? total % n : 0, turns = [], fixed = null, i;

    if (over) {                                // runs everybody can do, tried from Friday back, until the rest divide equally
      var open = slots.filter(function (s) { return s.can.length === n; }), tries = choose(open.length, over).slice(0, 60);
      for (i = 0; i < tries.length && !fixed; i++) {
        var picked = tries[i].map(function (x) { return open[x]; });
        var rest = slots.filter(function (s) { return picked.indexOf(s) < 0; });
        if (!rest.length) { fixed = { who: [], rest: rest }; turns = picked; break; }
        var got = share(rest, families.length), each = rest.length / n;
        if (drivers.every(function (d) { return got.loads[d] === each; })) { fixed = { who: got.who, rest: rest }; turns = picked; }
      }
    }
    if (!fixed) { turns = []; fixed = { who: total ? share(slots, families.length).who : [], rest: slots }; }

    fixed.rest.forEach(function (s, x) { s.who = [fixed.who[x]]; });
    turns.sort(function (a, b) { return a.day - b.day; });
    var dayNo = [];
    turns.forEach(function (s) {               // two runs on one day go to the same family; another day starts with the next one
      if (dayNo.indexOf(s.day) < 0) dayNo.push(s.day);
      var o = dayNo.indexOf(s.day) % n;
      s.who = drivers.slice(o).concat(drivers.slice(0, o));
    });

    var asked = families.map(function () { return 0; });      // the backup is whoever else can drive, spread evenly
    slots.forEach(function (s) {
      if (s.who.length > 1) return;
      var others = s.can.filter(function (f) { return f !== s.who[0]; }).sort(function (a, b) { return asked[a] - asked[b] || a - b; });
      if (others.length) { s.backup = others[0]; asked[others[0]]++; }
    });

    var weeks = turns.length ? n : 1, low = [], high = [];
    families.forEach(function (f, d) {
      low[d] = Infinity; high[d] = 0;
      for (var w = 0; w < weeks; w++) {
        var c = slots.filter(function (s) { return s.who[w % s.who.length] === d; }).length;
        low[d] = Math.min(low[d], c); high[d] = Math.max(high[d], c);
      }
    });
    return { slots: slots.concat(empty), empty: empty.length, kids: kids, fits: fits, drivers: drivers, low: low, high: high, runs: runs.length * shared.length };
  }

  var weekday = function (d) { return (d + 3) % 7; };         // Monday is 0

  function club(families, days, split, from, since, count) {
    var kids = families.reduce(function (a, f) { return a + f.kids; }, 0);
    var fits = families.map(function (f) { return f.seats >= kids; });
    var loads = families.map(function () { return 0; }), last = families.map(function () { return -1; }), unit = 0, times = 0;
    var out = [], share = null, empty = [];
    if (days.some(Boolean)) for (var d = from; out.length < count || !share; d++) {
      var wd = weekday(d), who = [], can = {};
      if (!days[wd]) continue;
      (split ? ['am', 'pm'] : ['both']).forEach(function (run) {
        can[run] = families.map(function (f, i) { return i; }).filter(function (i) {
          var c = families[i].club;
          return fits[i] && (run === 'both' ? c.am[wd] && c.pm[wd] : c[run][wd]);
        });
        var pick = can[run].slice().sort(function (a, b) {
          return (who.indexOf(a) >= 0) - (who.indexOf(b) >= 0) || loads[a] - loads[b] || last[a] - last[b] || a - b;
        })[0];
        who.push(pick);
        if (pick === undefined) { if (empty.indexOf(wd) < 0) empty.push(wd); return; }
        loads[pick]++; last[pick] = unit++;
      });
      if (++times === 12) share = loads.slice();               // how the driving falls over twelve times
      if (d >= since && out.length < count) out.push({ date: d, who: who, backup: split ? undefined : can.both.filter(function (i) { return i !== who[0]; }).sort(function (a, b) { return last[a] - last[b] || a - b; })[0] });
    }
    var even = !!share && !empty.length && Math.max.apply(null, share) - Math.min.apply(null, share) <= 1;
    return { dates: out, share: share, even: even, empty: empty, kids: kids, fits: fits };
  }

  root.MKWeek = { plan: plan, club: club, weekday: weekday };
})(typeof window === 'undefined' ? module.exports : window);
