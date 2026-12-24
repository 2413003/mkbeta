/* MK Duo: writes a mission for two children that neither can finish alone.
   mission({ seed, ages: [7, 10], loves: ['space', 'animals'], evening: 1 }) gives everything the sheets print. The first child is the
   one whose parent booked and the second is their guest. The same words always give the same mission.

   It is made of what both of them love. On their first evening the picture is the guest's, the joke is the other child's, and the
   map has some of each; next time they swap. evenings(loves) says how many evenings they get before a picture comes round again.

   Every mission is checked before it is given out:
   - the picture: each child holds half the squares, mixed up, so half looks like nothing
   - the map: both sets of clues together fit one answer only, every clue is needed, and either set alone leaves at least three
     things that could be on the star
   - the code: each child can read about half the letters, and never a whole word of four letters or more
   Each child's clues suit their own age, so a seven year old and a ten year old both do their share. */
(function (root) {
  var STUFF = typeof module !== 'undefined' ? require('./stuff.js') : root.DUO_STUFF;

  function random(seed) { var a = 2166136261, s = String(seed); for (var i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619);
    return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(list, r) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; } return list; }
  function level(age) { return age <= 7 ? 1 : age <= 9 ? 2 : 3; }

  /* ---------- 1. The picture ---------- */
  function picture(pic, r) {
    var cells = []; pic.slice(1).forEach(function (row, y) { row.split('').forEach(function (c, x) { if (c === '#') cells.push([x, y]); }); });
    var halves = [[], []];
    /* Row by row, so both have something to say in every row; the odd one goes to whoever has fewer. */
    for (var y = 0; y < 10; y++) shuffle(cells.filter(function (c) { return c[1] === y; }), r).forEach(function (c, i, row) {
      var to = i < 2 * Math.floor(row.length / 2) ? i % 2 : halves[0].length <= halves[1].length ? 0 : 1; halves[to].push(c); });
    return { name: pic[0], halves: halves.map(function (h) {
      var rows = []; for (var y = 0; y < 10; y++) { var x = h.filter(function (c) { return c[1] === y; }).map(function (c) { return c[0]; }).sort(function (a, b) { return a - b; });
        if (x.length) rows.push({ row: y + 1, squares: x.map(function (n) { return 'ABCDEFGHIJ'[n]; }) }); } return rows; }) };
  }

  /* ---------- 2. The map ---------- */
  var COLS = 3, ACROSS = ['left', 'middle', 'right'];
  function down(rows) { return rows === 2 ? ['top', 'bottom'] : ['top', 'middle', 'bottom']; }
  function holds(c, p) { var a = p[c.x], b = p[c.y], ar = Math.floor(a / COLS), ac = a % COLS, br = Math.floor(b / COLS), bc = b % COLS;
    switch (c.t) { case 'row': return ar === c.n; case 'col': return ac === c.n; case 'left': return ar === br && ac === bc - 1; case 'above': return ac === bc && ar === br - 1;
      case 'notrow': return ar !== c.n; case 'notcol': return ac !== c.n; case 'samerow': return ar === br; case 'samecol': return ac === bc; case 'diffrow': return ar !== br; case 'diffcol': return ac !== bc; } }
  function say(c, names, rows) { var x = 'The ' + names[c.x], y = 'the ' + names[c.y];
    switch (c.t) { case 'row': return x + ' is in the ' + down(rows)[c.n] + ' row.'; case 'col': return x + ' is in the ' + ACROSS[c.n] + ' column.';
      case 'left': return x + ' is just to the left of ' + y + '.'; case 'above': return x + ' is just above ' + y + '.';
      case 'notrow': return x + ' is not in the ' + down(rows)[c.n] + ' row.'; case 'notcol': return x + ' is not in the ' + ACROSS[c.n] + ' column.';
      case 'samerow': return x + ' is in the same row as ' + y + '.'; case 'samecol': return x + ' is in the same column as ' + y + '.';
      case 'diffrow': return x + ' and ' + y + ' are in different rows.'; case 'diffcol': return x + ' and ' + y + ' are in different columns.'; } }
  var KINDS = { 1: ['row', 'col', 'row', 'col', 'left', 'above'], 2: ['row', 'col', 'left', 'above', 'left', 'above', 'notrow', 'notcol'], 3: ['left', 'above', 'samerow', 'samecol', 'notrow', 'notcol', 'diffrow', 'diffcol'] };

  /* Counts the ways to place everything that fit the clues, stopping at `most`. star: [square, thing] pins one thing. */
  function ways(clues, n, most, star) {
    var p = new Array(n).fill(-1), by = [], count = 0;
    var order = []; for (var i = 0; i < n; i++) order.push(i);
    var weight = order.map(function (x) { return clues.filter(function (c) { return c.x === x || c.y === x; }).length + (star && star[1] === x ? 99 : 0); });
    order.sort(function (a, b) { return weight[b] - weight[a]; });
    order.forEach(function (x, k) { var seen = order.slice(0, k + 1); by.push(clues.filter(function (c) { return (c.x === x || c.y === x) && seen.indexOf(c.x) >= 0 && (c.y === undefined || seen.indexOf(c.y) >= 0); })); });
    (function go(k, used) { if (count >= most) return; if (k === n) { count++; return; }
      var x = order[k]; for (var q = 0; q < n; q++) { if (used >> q & 1) continue; if (star && (star[0] === q) !== (star[1] === x)) continue;
        p[x] = q; if (by[k].every(function (c) { return holds(c, p); })) go(k + 1, used | 1 << q); p[x] = -1; } })(0, 0);
    return count; }
  function couldBeOnStar(clues, n, star) { var k = 0; for (var x = 0; x < n; x++) if (ways(clues, n, 1, [star, x])) k++; return k; }

  function map(things, levels, r) {
    var rows = Math.min(levels[0], levels[1]) === 1 ? 2 : 3, n = rows * COLS;
    for (var tries = 0; tries < 4000; tries++) {
      var names = shuffle(things.slice(0, n), r), p = shuffle(names.map(function (_, i) { return i; }), r), star = Math.floor(r() * n);
      function clue(lv) { for (;;) { var k = KINDS[lv], t = k[Math.floor(r() * k.length)], x = Math.floor(r() * n), y = Math.floor(r() * n), c;
        if (/row$|col$/.test(t) && !/same|diff/.test(t)) c = { t: t, x: x, n: Math.floor(r() * (/row/.test(t) ? rows : COLS)) }; else { if (x === y) continue; c = { t: t, x: x, y: y }; }
        if (rows === 2 && t === 'notrow') continue; if (holds(c, p)) return c; } }
      var clues = [], seen = {};
      while (clues.length < 30 && (clues.length < 6 || ways(clues, n, 2) > 1)) { var who = clues.length % 2, c = clue(levels[who]), key = JSON.stringify(c); if (seen[key]) continue; seen[key] = 1; c.who = who; clues.push(c); }
      if (ways(clues, n, 2) !== 1) continue;
      shuffle(clues, r).forEach(function (c) { var rest = clues.filter(function (d) { return d !== c; }); if (ways(rest, n, 2) === 1) clues = rest; });
      var half = [0, 1].map(function (w) { return clues.filter(function (c) { return c.who === w; }); });
      if (Math.min(half[0].length, half[1].length) < 3 || Math.max(half[0].length, half[1].length) > 6 || Math.abs(half[0].length - half[1].length) > 1) continue;
      if (couldBeOnStar(half[0], n, star) < 3 || couldBeOnStar(half[1], n, star) < 3) continue;
      var plain = names.map(function (s) { return s.replace(/ [^ ]+$/, function (e) { return /[a-z]/i.test(e) ? e : ''; }); });
      var said = plain.map(function (s) { return /^T\. /.test(s) ? s : s.toLowerCase(); });
      var grid = []; p.forEach(function (q, x) { grid[q] = plain[x]; });
      return { rows: rows, cols: COLS, star: star, things: names.slice().sort(), grid: grid, answer: grid[star], names: plain, halves: half.map(function (h) { return shuffle(h, r).map(function (c) { return say(c, said, rows); }); }) };
    }
    throw new Error('no map');
  }

  /* ---------- 3. The code ---------- */
  var WRONG = ['OOPS LOOK AT THE MAP', 'NOT THIS ONE TRY AGAIN'];
  function code(joke, map, r) {
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), answer = joke[1], used = answer.replace(/ /g, '');
    for (var tries = 0; tries < 5000; tries++) {
      var mine = shuffle(letters, r).slice(0, 13), share = used.split('').filter(function (c) { return mine.indexOf(c) >= 0; }).length / used.length;
      if (share < .4 || share > .6) continue;
      if (answer.split(' ').some(function (w) { if (w.length < 4) return false; var k = w.split('').filter(function (c) { return mine.indexOf(c) >= 0; }).length; return k === 0 || k === w.length; })) continue;
      var number = {}; shuffle(letters, r).forEach(function (c, i) { number[c] = i + 1; });
      var keys = [mine, letters.filter(function (c) { return mine.indexOf(c) < 0; })].map(function (k) { return k.map(function (c) { return { number: number[c], letter: c }; }).sort(function (a, b) { return a.number - b.number; }); });
      function lock(s) { return s.split(' ').map(function (w) { return w.split('').map(function (c) { return number[c]; }); }); }
      var others = shuffle(map.names.filter(function (x) { return x !== map.answer; }), r).slice(0, 2);
      return { question: joke[0], answer: answer, keys: keys, lines: shuffle([{ thing: map.answer, words: lock(answer) }, { thing: others[0], words: lock(WRONG[0]) }, { thing: others[1], words: lock(WRONG[1]) }], r) };
    }
    throw new Error('no code for ' + answer);
  }

  /* ---------- What each evening is about ---------- */
  function per(loves) { return loves[0] === loves[1] ? 2 : 1; }
  function evenings(loves) { return Math.min(STUFF[loves[0]].pictures.length, STUFF[loves[1]].pictures.length) / per(loves); }
  function things(loves, r) {
    if (loves[0] === loves[1]) return shuffle(STUFF[loves[0]].things, r);
    var a = shuffle(STUFF[loves[0]].things, r), b = shuffle(STUFF[loves[1]].things, r).filter(function (x) { return a.indexOf(x) < 0; }), out = [];
    for (var i = 0; i < 9; i++) out.push(i % 2 ? a[i >> 1] : b[i >> 1]); return out; }

  function mission(o) {
    var loves = o.loves, n = (o.evening || 1) - 1, id = o.seed + '|' + loves.join(), r = random(id + '|' + o.ages.join() + '|' + n);
    /* The same order every evening, so nothing comes back until all of it has been used. */
    var always = random(id), pics = loves.map(function (k) { return shuffle(STUFF[k].pictures, always); }), jokes = loves.map(function (k) { return shuffle(STUFF[k].jokes, always); });
    var lead = n % 2 ? 0 : 1, other = 1 - lead, same = loves[0] === loves[1], at = same ? [2 * n, 2 * n + 1] : [n, n];
    function pic(w, i) { var l = pics[same ? 0 : w]; return l[i % l.length]; }
    var j = jokes[same ? 0 : other], m = map(things(loves, r), o.ages.map(level), r);
    return { ages: o.ages, loves: loves.map(function (k) { return STUFF[k].name; }), picture: picture(pic(lead, at[0]), r), map: m,
      code: code(j[(same ? n : n >> 1) % j.length], m, r), home: picture(pic(other, at[1]), r) };
  }
  var api = { mission: mission, evenings: evenings, interests: Object.keys(STUFF).map(function (k) { return { id: k, name: STUFF[k].name }; }) };
  if (typeof module !== 'undefined') module.exports = api; else root.DUO = api;
})(this);
