/* Prints everything a host needs for an evening of MK Duo: for each pair a sheet each, one to share, a pair of slips for the
   parents and the picture that goes home in two halves; then one page for the host. */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); }, pairs = $('#pairs'), sheets = $('#sheets');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* MK Chess is at Unity Place on the last Friday, except the evenings its calendar shows as cancelled. */
  var OFF = ['2026-12-25', '2027-03-26'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function next(now) { for (var m = 0; ; m++) { var d = new Date(now.getFullYear(), now.getMonth() + m + 1, 0); while (d.getDay() !== 5) d.setDate(d.getDate() - 1); if (iso(d) >= iso(now) && OFF.indexOf(iso(d)) < 0) return iso(d); } }
  $('#date').value = next(new Date());

  var ages = [7, 8, 9, 10, 11].map(function (a) { return '<option>' + a + '</option>'; }).join('');
  var likes = DUO.interests.map(function (i) { return '<option value="' + i.id + '">' + i.name + '</option>'; }).join('');
  function add() { var n = pairs.children.length + 1, el = document.createElement('div'); el.className = 'pair';
    el.innerHTML = ['First', 'Second'].map(function (w, i) { return '<label class="field"><span>' + w + ' child</span><input name="name' + i + '" required maxlength="14" autocomplete="off"></label><label class="field"><span>Age</span><select name="age' + i + '">' + ages + '</select></label>'; }).join('') +
      '<label class="field wide"><span>Both love</span><select name="like">' + likes + '</select></label>';
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Pair ' + n); pairs.appendChild(el); return el; }
  add(); $('#more').onclick = function () { $('input', add()).focus(); };

  var SHAPE = ['<i class="shape a"></i>', '<i class="shape b"></i>'];
  function grid() { var h = '<table class="grid"><tr><th></th>'; 'ABCDEFGHIJ'.split('').forEach(function (c) { h += '<th>' + c + '</th>'; }); h += '</tr>';
    for (var y = 1; y <= 10; y++) h += '<tr><th>' + y + '</th>' + new Array(11).join('<td></td>') + '</tr>'; return h + '</table>'; }
  function calls(half) { return '<ul class="calls">' + half.map(function (r) { return '<li><b>Row ' + r.row + '</b><span>' + r.squares.join(' ') + '</span></li>'; }).join('') + '</ul>'; }

  function own(m, n, w) { var me = esc(n[w]), you = esc(n[1 - w]);
    return '<section class="a4 own"><h1>' + SHAPE[w] + me + '</h1><p class="lead">You have half. ' + you + ' has the other half.</p>' +
      '<div class="part"><h2>1. The picture</h2><p>' + (w ? you + ' reads first and you colour. Then swap.' : 'Read these out for ' + you + ' to colour. Then swap.') + '</p>' + calls(m.picture.halves[w]) + '</div>' +
      '<div class="part"><h2>2. The map</h2><p>Read your clues to each other. You need them all.</p><ul class="clues">' + m.map.halves[w].map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="part"><h2>3. The code</h2><p>These are your letters. ' + you + ' has the rest.</p><ul class="key">' + m.code.keys[w].map(function (k) { return '<li><small>' + k.number + '</small><b>' + k.letter + '</b></li>'; }).join('') + '</ul></div></section>'; }

  function shared(m, n) { var h = '<table class="place">'; for (var y = 0; y < m.map.rows; y++) { h += '<tr>'; for (var x = 0; x < m.map.cols; x++) { var s = y * m.map.cols + x === m.map.star; h += '<td' + (s ? ' class="star">★' : '>') + '</td>'; } h += '</tr>'; } h += '</table>';
    return '<section class="a4 shared"><h1>' + SHAPE[0] + esc(n[0]) + ' &nbsp;' + SHAPE[1] + esc(n[1]) + '</h1>' +
      '<div class="two"><div><h2>1. The picture</h2>' + grid() + '<p class="line">What is it?</p></div>' +
      '<div><h2>2. The map</h2>' + h + '<ul class="things">' + m.map.things.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="line">On the star</p></div></div>' +
      '<div class="part"><h2>3. The code</h2><p>' + esc(m.code.question) + ' Only one line is the answer: the one named after the thing on the star.</p><ul class="codes">' +
      m.code.lines.map(function (l) { return '<li><b>' + esc(l.thing) + '</b><div class="words">' + l.words.map(function (w) { return '<span class="word">' + w.map(function (k) { return '<i>' + k + '</i>'; }).join('') + '</span>'; }).join('') + '</div></li>'; }).join('') + '</ul></div>' +
      '<p class="end">Got it? Go and tell the host the answer, together.</p></section>'; }

  function slips(n) { return '<section class="a4">' + [0, 1].map(function (w) { return '<div class="cut slip"><h1>For ' + esc(n[w]) + '’s grown-up</h1><p class="lead">Would ' + esc(n[w]) + ' like to see ' + esc(n[1 - w]) + ' again? Ask them quietly.</p>' +
      '<p class="tick"><span>Yes</span><span>Not this time</span></p><p class="line">Your name and number</p><p class="lead">Fold it and give it to the host. If you both say yes, you get each other’s. If not, we look for another match.</p></div>'; }).join('') + '</section>'; }

  function home(m, n) { return '<section class="a4">' + [0, 1].map(function (w) { return '<div class="cut home"><h2>' + SHAPE[w] + esc(n[w]) + ', this is half a picture. ' + esc(n[1 - w]) + ' has the other half.</h2><p>Finish it next time you see each other.</p><div class="row">' + grid() + calls(m.home.halves[w]) + '</div></div>'; }).join('') + '</section>'; }

  function host(all, when) { return '<section class="a4 host"><h1>Host, ' + when + '</h1><table><tr><th>Pair</th><th>Picture</th><th>On the star</th><th>The answer they tell you</th></tr>' +
      all.map(function (p) { return '<tr><td>' + esc(p.n.join(' and ')) + '</td><td>' + esc(p.m.picture.name) + '</td><td>' + esc(p.m.map.answer) + '</td><td>' + esc(p.m.code.answer) + '</td></tr>'; }).join('') + '</table>' +
      '<table class="when"><tr><td>5:45</td><td>Quietest table. Two chairs side by side, the shared sheet between them, their own sheet and a pencil at each place. Parents’ chairs behind.</td></tr>' +
      '<tr><td>6:00</td><td>First to arrive: “Hi, I’m … This is your table.” Second: “This is … You both love …” Then: “You’ve got half each. Come and tell me the answer.” Walk away.</td></tr>' +
      '<tr><td>6:10</td><td>One look. If they’re stuck, ask “What does your next clue say?” Never give the answer.</td></tr>' +
      '<tr><td>When they come</td><td>Hear the answer and look at the picture. Give each parent a slip.</td></tr>' +
      '<tr><td>By 7:15</td><td>Both yes: swap the slips and give each child their half of the next picture. Otherwise: “Thanks for coming. We’ll look for another match.” Shred those slips.</td></tr>' +
      '<tr><td>One can’t come</td><td>Ring the other family before they set off. If they’re already here, their grown-up or you take the second sheet.</td></tr></table></section>'; }

  $('#f').onsubmit = function (e) { e.preventDefault(); var date = $('#date').value;
    var all = [].map.call(pairs.children, function (el) { var v = function (k) { return $('[name=' + k + ']', el).value.trim(); }, n = [v('name0'), v('name1')];
      return { n: n, m: DUO.mission({ seed: date + n.join(), interest: v('like'), ages: [+v('age0'), +v('age1')] }) }; });
    sheets.innerHTML = all.map(function (p) { return own(p.m, p.n, 0) + own(p.m, p.n, 1) + shared(p.m, p.n) + slips(p.n) + home(p.m, p.n); }).join('') +
      host(all, new Date(date + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    document.fonts.ready.then(function () { print(); }); };
})();
