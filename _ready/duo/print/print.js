/* Prints everything a host needs for an evening of MK Duo: for each pair a sheet each, one to share, a card for each grown-up
   and the picture that goes home in two halves; then one page for the host.
   A booking's link fills it in: #2027-02-03/Sam,7,dinosaurs/Ava,8,animals/1 is the evening, the two children and how many
   evenings they will have had. What follows # never leaves the browser. */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); }, pairs = $('#pairs'), sheets = $('#sheets');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function options(list) { return list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); }
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function day(date, how) { return new Date(date + 'T12:00').toLocaleDateString('en-GB', { weekday: how, day: 'numeric', month: 'long' }); }

  var coming = MK.upcoming(14).filter(function (o) { return !o.cancelled; }).map(function (o) { return { date: key(o.date), name: o.session.place, near: o.session.near }; });
  $('#date').innerHTML = options(coming.slice(0, 6).map(function (e) { return [e.date, day(e.date, 'short') + ', ' + e.near]; }));

  var ages = options([7, 8, 9, 10, 11].map(function (a) { return [a, a]; }));
  var loves = options(DUO.interests.map(function (i) { return [i.id, i.name]; }));
  function add() { var n = pairs.children.length + 1, el = document.createElement('div'); el.className = 'pair';
    el.innerHTML = ['Who booked', 'Their guest'].map(function (w, i) { return '<label class="field"><span>' + w + '</span><input name="name' + i + '" required maxlength="14" autocomplete="off"></label><label class="field"><span>Age</span><select name="age' + i + '">' + ages + '</select></label><label class="field"><span>Loves</span><select name="love' + i + '">' + loves + '</select></label>'; }).join('') +
      '<label class="field wide"><span>Which evening is this for them?</span><select name="evening">' + options([[1, 'Their first'], [2, 'Their second'], [3, 'Their third'], [4, 'Their fourth']]) + '</select></label><p class="err wide" role="alert" hidden></p>';
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Pair ' + n); pairs.appendChild(el); return el; }
  /* Change anything in a box and its message goes. */
  pairs.addEventListener('change', function (e) { $('.err', e.target.closest('.pair')).hidden = true; });
  add(); $('#more').onclick = function () { $('input', add()).focus(); };

  var link = location.hash.slice(1).split('/');
  if (link.length === 4) { var box = $('.pair'); $('#date').value = link[0]; [1, 2].forEach(function (w) { link[w].split(',').forEach(function (v, j) { $('[name=' + ['name', 'age', 'love'][j] + (w - 1) + ']', box).value = decodeURIComponent(v); }); }); $('[name=evening]', box).value = link[3]; }

  var SHAPE = ['<i class="shape a"></i>', '<i class="shape b"></i>'];
  function grid() { var h = '<table class="grid"><tr><th></th>'; 'ABCDEFGHIJ'.split('').forEach(function (c) { h += '<th>' + c + '</th>'; }); h += '</tr>';
    for (var y = 1; y <= 10; y++) h += '<tr><th>' + y + '</th>' + new Array(11).join('<td></td>') + '</tr>'; return h + '</table>'; }
  function calls(half) { return '<ul class="calls">' + half.map(function (r) { return '<li><b>Row ' + r.row + '</b><span>' + r.squares.join(' ') + '</span></li>'; }).join('') + '</ul>'; }

  function own(m, n, w) { var me = esc(n[w]), you = esc(n[1 - w]);
    return '<section class="a4 own"><h1>' + SHAPE[w] + me + '</h1><p class="lead">You have half. ' + you + ' has the other half.</p>' +
      '<div class="part"><h2>1. The picture</h2><p>' + (w ? 'You go first. Read these out for ' + you + ' to colour. Then swap.' : you + ' reads first and you colour. Then swap.') + '</p>' + calls(m.picture.halves[w]) + '</div>' +
      '<div class="part"><h2>2. The map</h2><p>Read your clues to each other. You need them all.</p><ul class="clues">' + m.map.halves[w].map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="part"><h2>3. The code</h2><p>These are your letters. ' + you + ' has the rest.</p><ul class="key">' + m.code.keys[w].map(function (k) { return '<li><small>' + k.number + '</small><b>' + k.letter + '</b></li>'; }).join('') + '</ul></div></section>'; }

  function shared(m, n) { var h = '<table class="place">'; for (var y = 0; y < m.map.rows; y++) { h += '<tr>'; for (var x = 0; x < m.map.cols; x++) { var s = y * m.map.cols + x === m.map.star; h += '<td' + (s ? ' class="star">★' : '>') + '</td>'; } h += '</tr>'; } h += '</table>';
    return '<section class="a4 shared"><h1>' + SHAPE[0] + esc(n[0]) + ' &nbsp;' + SHAPE[1] + esc(n[1]) + '</h1>' +
      '<div class="two"><div><h2>1. The picture</h2>' + grid() + '<p class="line">What is it?</p></div>' +
      '<div><h2>2. The map</h2>' + h + '<ul class="things">' + m.map.things.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="line">On the star</p></div></div>' +
      '<div class="part"><h2>3. The code</h2><p>' + esc(m.code.question) + ' Only one line is the answer: the one named after the thing on the star.</p><ul class="codes">' +
      m.code.lines.map(function (l) { return '<li><b>' + esc(l.thing) + '</b><div class="words">' + l.words.map(function (w) { return '<span class="word">' + w.map(function (k) { return '<i>' + k + '</i>'; }).join('') + '</span>'; }).join('') + '</div></li>'; }).join('') + '</ul></div>' +
      '<p class="end">Got it? Go and tell the host the answer, together.</p></section>'; }

  function cards(n, date) { var after = coming.filter(function (e) { return e.date > date; }).slice(0, 3);
    return '<section class="a4">' + [0, 1].map(function (w) { return '<div class="cut card"><h1>For ' + esc(n[w]) + '’s grown-up</h1>' +
      '<p class="lead">Nothing to help with. ' + esc(n[0]) + ' and ' + esc(n[1]) + ' have half each, so sit together and let them get on.</p>' +
      '<h2>Before you go, pick the next one together</h2><ul class="next">' + after.map(function (e) { return '<li>' + day(e.date, 'long') + ', 6pm<small>' + e.name + ', ' + e.near + '</small></li>'; }).join('') + '<li class="or">At home:</li></ul></div>'; }).join('') + '</section>'; }

  function home(m, n) { return '<section class="a4">' + [0, 1].map(function (w) { return '<div class="cut home"><h2>' + SHAPE[w] + esc(n[w]) + ', this is half a picture. ' + esc(n[1 - w]) + ' has the other half.</h2><p>Finish it next time you see each other.</p><div class="row">' + grid() + calls(m.home.halves[w]) + '</div></div>'; }).join('') + '</section>'; }

  function host(all, when) { return '<section class="a4 host"><h1>Host, ' + when + '</h1><table><tr><th>Pair</th><th>Picture</th><th>On the star</th><th>The answer they tell you</th></tr>' +
      all.map(function (p) { return '<tr><td>' + esc(p.n.join(' and ')) + '</td><td>' + esc(p.m.picture.name) + '</td><td>' + esc(p.m.map.answer) + '</td><td>' + esc(p.m.code.answer) + '</td></tr>'; }).join('') + '</table>' +
      '<table class="when"><tr><td>5:45</td><td>Quietest table. Two chairs side by side, the shared sheet between them, their own sheet and a pencil at each place. Two chairs behind for the grown-ups, with a card on each.</td></tr>' +
      '<tr><td>6:00</td><td>“Hi, I’m … This table is yours. You’ve got half each. Come and tell me the answer.” Walk away.</td></tr>' +
      '<tr><td>6:10</td><td>One look. If they’re stuck, ask “What does your next clue say?” Never give the answer.</td></tr>' +
      '<tr><td>When they come</td><td>Hear the answer and look at the picture. Give each child their half of the next one: “This one’s for next time.”</td></tr>' +
      '<tr><td>Before they go</td><td>Ask the grown-ups: “When’s the next one?” Let them pick it there and then.</td></tr>' +
      '<tr><td>One doesn’t come</td><td>Their grown-up or you take the second sheet.</td></tr></table></section>'; }

  $('#f').onsubmit = function (e) { e.preventDefault(); var date = $('#date').value, stop;
    var all = [].map.call(pairs.children, function (el) { var v = function (k) { return $('[name=' + k + ']', el).value.trim(); }, n = [v('name0'), v('name1')], l = [v('love0'), v('love1')], err = $('.err', el);
      var used = +v('evening') > DUO.evenings(l); err.hidden = !used;
      if (used) { err.textContent = 'They’ve done all of ' + $('[name=love0]', el).selectedOptions[0].text + '. Pick something new for one of them.'; stop = stop || $('[name=love0]', el); return; }
      return { n: n, m: DUO.mission({ seed: n.join(' and ').toLowerCase(), loves: l, ages: [+v('age0'), +v('age1')], evening: +v('evening') }) }; });
    if (stop) return stop.focus();
    sheets.innerHTML = all.map(function (p) { return own(p.m, p.n, 0) + own(p.m, p.n, 1) + shared(p.m, p.n) + cards(p.n, date) + home(p.m, p.n); }).join('') + host(all, day(date, 'long'));
    document.fonts.ready.then(function () { print(); }); };
})();
