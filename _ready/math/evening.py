# MK Math: half the evening on fixing, with someone at the table. Run in the mkmath-site repo: python3 evening.py, then node test.js beside this.
# The paper opens with a sort, not a race: students tick what they can do, ring what they don't like the look of, and start with one they ticked.
# It changes nothing unless every line it looks for is still there.
# "python3 evening.py adults" also says people who have left school can come. Only once Galen has said yes to that.
import sys
T = {}
def swap(f, old, new):
    t = T[f] = T.get(f) or open(f, encoding='utf-8').read()
    assert t.count(old) == 1, (f, t.count(old), old)
    T[f] = t.replace(old, new)

r = 'assets/js/room.js'
swap(r, "{ marks: 50, calc: n % 2 === 0 }", "{ marks: 30, calc: n % 2 === 0 }")
swap(r, 'No help during the paper. You’re free to run the chess: look in every 15 minutes.', 'You’re free to run the chess: look in twice. Pen stopped? <b>“Ring it, and go to one you ticked.”</b> None left? Give them their mark scheme and start fixing now. Their adult stays with the chess, unless the student asks.')
swap(r, 'Under 16s need an emergency contact.</td>', 'Under 16s need an emergency contact. Introduce whoever will sit with them later, by first name.</td>')
swap(r, '“This paper was written for you. Show your working. If you’re stuck, move on. You have 55 minutes.”', '“This paper was written for you. Read it through first. Tick the ones you can do, ring the ones you don’t like the look of, and start with one you ticked. We do the ringed ones together after. You have until twenty to seven.”')
swap(r, 'Show your working: most of the marks are for method. Stuck? Move on and come back.</p>', 'Read it through first. Tick the questions you can do. Ring the ones you don’t like the look of. Start with one you ticked. We do the ringed ones together after.</p><p>Show your working: most of the marks are for method.</p>')
swap(r, "'<tr><th>6:50</th><td>“Ten minutes left.”</td></tr>' +\n      ", '')
swap(r, '<th>7:00</th><td>Pens down. Swap papers, and give each marker the scheme for the paper in front of them.', '<th>6:40</th><td>Pens down. Give each student their own mark scheme. They mark their own paper. Friends can swap if both want to. Never read a mark out.')
swap(r, '<th>7:12</th><td>Papers back. Each student', '<th>6:50</th><td>Each student')
swap(r, '<th>7:18</th><td>Everyone fixes two questions they dropped, on their phone or from the scheme. Sit them with someone who got it right.</td></tr>', '<th>6:55</th><td><b>Someone sits at this table until the end</b>, with the card on the next page. <b>“Which of your rings shall we do first?”</b> One question at a time: see how it’s done, cover it, do one like it. No phone? Use “One more like each”.</td></tr>\' +\n      \'<tr><th>7:20</th><td>Ask each student quietly. <b>“What can you do now that you couldn’t at six?”</b> Telling whoever brought them is up to them. <b>“What nearly put you off coming?”</b> Write that here, with no name: <span class="put"></span></td></tr>')
swap(r, '<th>7:28</th>', '<th>7:25</th>')
swap(r, '<p>Students keep their papers. Stuck on a method? The scheme has every line. If it still isn’t clear, say you’ll find out.</p>', '<p>Students take home their paper, their scheme and “One more like each”: one question a day until next time. Their adult: <b>“No need to explain it. Just ask which one they’re doing today.”</b></p>')
swap(r, "  function scheme(s, p) {", """  // For whoever sits at the table: how to help without being a teacher.
  function card() {
    var a = el('article', 'sheet-p help');
    a.innerHTML = '<h1>Helping someone fix a question</h1><p>You don’t need to know the maths. They pick the question, and they hold the pen.</p><ol>' +
      ['“Read it to me.”', '“What do they want?”', '“Show me your first line.”', '“Cover it up. Now do this one.”'].map(function (x, i) { return '<li><b>' + x + '</b><span>' + ['Out loud. Some mistakes show up here.', 'In their own words, not the question’s.', 'Nothing yet? Uncover one line of the scheme. “Where did that come from?”', 'The one like it, on their phone or on “One more like each”. Right? On to the next.'][i] + '</span></li>'; }).join('') +
      '</ol><p>Count to ten before you speak. Never say it’s easy. Not sure yourself? Say so, and read the scheme together.</p><p>Go to whoever has stopped writing first. Three fixed is a good evening.</p>';
    return a;
  }
  // The same kinds of question with new numbers, for fixing tonight and for the days after.
  function twin(x) { function look(q) { return q.text.join() + (q.fig || ''); } for (var i = 1, a = look(B.build(x[0], x[1])), q; i < 30; i++) { q = B.build(x[0], (x[1] + i * 7919) >>> 0); if (look(q) !== a) break; } return q; }
  function more(s, p) {
    var a = el('article', 'exam paper more'); a.appendChild(el('h2', '', (s.name ? safe(s.name) + ': one' : 'One') + ' more like each'));
    a.appendChild(el('p', '', 'Start with the ones you dropped. Then one a day at home, on paper. Answers are under your mark scheme.'));
    var g = el('div', 'more-in'); p.items.forEach(function (x, i) { g.appendChild(S.question(twin(x), i)); }); a.appendChild(g); return a;
  }
  function scheme(s, p) {""")
swap(r, "}); a.appendChild(g); return a;\n  }\n  function send", "}); a.appendChild(g);\n    a.appendChild(el('h2', 'ms-more', 'One more like each: answers')); var h = el('div', 'ms-in small'); p.items.forEach(function (x, i) { h.appendChild(el('section', '', '<b>' + (i + 1) + '</b><ol>' + twin(x).steps.map(function (y) { return '<li><span>' + y[0] + '</span></li>'; }).join('') + '</ol>')); }); a.appendChild(h); return a;\n  }\n  function send")
swap(r, "pack.appendChild(plan(k, list));", "pack.appendChild(plan(k, list)); pack.appendChild(card());")
swap(r, "each.forEach(function (s) { pack.appendChild(scheme(s, paperFor(s, k))); });", "each.forEach(function (s) { pack.appendChild(scheme(s, paperFor(s, k))); pack.appendChild(more(s, paperFor(s, k))); });")
swap(r, 'A4, one side: your host sheet, each student’s own paper, 3 spares, then the mark schemes.', 'A4, one side: your host sheet, a card for whoever helps, each student’s paper, 3 spares, then the mark schemes and questions to take home.')

c = 'assets/css/room.css'
swap(c, "  body[data-print=\"poster\"] .poster {", """  .put { display: block; height: 9mm; border-bottom: 1px solid #16161a; }
  .who + table th, .who + table td { padding-top: 1.7mm; padding-bottom: 1.7mm; }
  .help ol { margin-top: 6mm; padding: 0; list-style: none; counter-reset: h; } .help li { counter-increment: h; position: relative; padding: 4mm 0 4mm 14mm; border-top: 1px solid #16161a; break-inside: avoid; } .help li::before { content: counter(h); position: absolute; left: 0; top: 3.4mm; font: 700 20pt/1 var(--font); } .help li b { display: block; font: 700 16pt/1.3 var(--font); }
  .more h2, .ms h2.ms-more { font: 700 15pt/1.2 var(--print); letter-spacing: 0; } .ms h2.ms-more { margin: 8mm 0 3mm; } .more > p:not(.q-m) { margin: 1.5mm 0 5mm; } #pack .more { font-size: 11pt; } .more .more-in { columns: 2; column-gap: 10mm; } #pack .more .q { padding: 2.5mm 0; margin: 0; border-top: 1px solid #bbb; } .more .q-space, .more .q-m { display: none; } .more .q-in { grid-template-columns: 7mm minmax(0, 1fr); } .more .q svg { max-width: 100%; max-height: 32mm; } #pack .more table { width: auto; font-size: 9pt; } #pack .more td, #pack .more th { min-width: 0; padding: 1mm 1.6mm; }
  .ms-in.small { columns: 3; column-gap: 6mm; font-size: 9pt; }

  body[data-print="poster"] .poster {""")

p = 'assets/js/paper.js'
swap(p, "MARKS = 50,", "MARKS = 30,")
swap(p, "About 50 marks in 55 minutes. Mark it", "30 marks in about half an hour. Mark it")
swap(p, "Swap papers with someone if you can. Tick every line", "Tick every line")
swap('paper/index.html', "Sit it in 55 minutes,", "Sit it in about half an hour,")

# On the phone, the student picks which one to fix. The one nearest in reach is still offered first.
swap(p, "  function fixes(p) {\n", "  var pick = -1;\n  function fixes(p) {\n")
swap(p, "return v(a) - v(b); });\n  }", "return (b.i === pick) - (a.i === pick) || v(a) - v(b); });\n  }")
swap(p, "    if (!again) { var c1 =", """    if (!again && list.length > 1) {
      var one = el('fieldset', '', '<legend class="sr">Or pick another</legend>'), row = el('div', 'chips'); row.style.margin = '14px 0 6px';
      list.slice().sort(function (a, b) { return a.i - b.i; }).forEach(function (y) { var l = el('label', 'chip'), r = el('input'); r.type = 'radio'; r.name = 'pick'; r.checked = y.i === x.i; r.setAttribute('aria-label', 'Question ' + (y.i + 1)); r.addEventListener('change', function () { pick = y.i; fix(0); }); l.appendChild(r); l.appendChild(el('span', '', String(y.i + 1))); row.appendChild(l); });
      one.appendChild(row); box.appendChild(one);
    }
    if (!again) { var c1 =""")

h = 'assets/js/home.js'
swap(h, "'55 minutes, at your level, with everyone around you doing the same.'", "'33 minutes, at your level, at the pace of the real exam.'")
swap(h, "'Swap papers. Every line gets its mark, so you see exactly where they went.'", "'Mark your own, line by line, so you see exactly where the marks went.'")
swap(h, "'Then put it right, with someone who’s been there.'", "'Then put it right, with someone at the table to help.'")
swap(h, "worked through by two students in blue and green pen", "worked through by two people in blue and green pen")

i = 'index.html'
swap(i, "55 minutes, at your level, with everyone around you doing the same.", "33 minutes, at your level, at the pace of the real exam.")
swap(i, "Yours is written for you, from the marks you dropped last time. Sit it in a room in Milton Keynes, mark it the same evening, and go home knowing what to fix.", "Half an hour on a paper written for you. Then half an hour fixing what you dropped, with someone at the table to help.")
swap(i, "90 minutes. One paper, start to finish.", "90 minutes, start to finish.")
swap(i, "About 50 marks in 55 minutes, like the real exam", "30 marks in 33 minutes, the pace of the real exam")
swap(i, "Hard enough to stretch you, not so hard you can’t start</li>", "Stuck? Ring it and move on. We do those together after</li>")
swap(i, "Swap papers and mark every line, the way an examiner does. Then fix the questions you dropped before you go home.", "Mark your own, line by line, the way an examiner does. Then take the questions you dropped, one at a time: see how it’s done, and do one like it.")
swap(i, "Your score the same evening</li>", "Someone at the table to help when you’re stuck</li>")
swap(i, "A link for your parents</li>", "Questions to take home, one a day until next time</li>")
swap(i, "No. You sit a paper, mark it and fix what you dropped. It works well alongside school or a tutor, because papers take time that lessons don’t have.", "No. You sit a short paper, mark it, then spend as long again fixing what you dropped. Someone at the table helps you do that. They may not be a teacher. It works well alongside school or a tutor.")
swap(i, "<details><summary>Can I come with a friend?</summary><p>Yes. You each get your own paper, and you can mark each other’s.</p></details>", "<details><summary>Who sees my marks?</summary><p>You and the host, so your next paper can be written from them. You mark your own, and nobody reads your marks out.</p></details>\n<details><summary>Can I come with a friend?</summary><p>Yes. You each get your own paper, and you can swap to mark if you both want to.</p></details>")
swap(i, "One paper a week soon adds up.", "There are up to three evenings a month before it.")

g = 'assets/js/config.js'
swap(g, "  prices: { session: '£10' },", "  prices: { session: '£10' },\n\n  /* true = someone sits at the maths table every evening. The cards MK Chess's host gives out (mkbeta.co.uk/evening) then say so. */\n  helper: true,\n")
if 'adults' in sys.argv[1:]:
    swap(i, "<details><summary>Can a parent leave?</summary>", "<details><summary>I’ve left school. Can I come?</summary><p>Yes, if you’re working towards GCSE maths. You book your own exam place, with a college or an exam centre.</p></details>\n<details><summary>Can a parent leave?</summary>")

for f, t in T.items():
    open(f, 'w', encoding='utf-8').write(t)
print('done:', ', '.join(T))
