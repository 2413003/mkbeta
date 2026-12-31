# MK Math: no test. Students bring the mock they've already sat, or pick from a list, and fix what they dropped. Run in the mkmath-site repo: python3 evening.py, then node test.js beside this.
# The evening itself (the host's sheet, the list, the folder) prints from mkbeta.co.uk/evening. This makes that site say the same, and turns its papers into practice to take home.
# It changes nothing unless every line it looks for is still there.
# "python3 evening.py adults" also says people who have left school can come. Only once Galen has said yes to that.
import sys
T = {}
def swap(f, old, new, n=1):
    t = T[f] = T.get(f) or open(f, encoding='utf-8').read()
    assert t.count(old) == n, (f, t.count(old), old)
    T[f] = t.replace(old, new)

i = 'index.html'
swap(i, 'GCSE maths papers, in person, in Milton Keynes | MK Math', 'Fix your GCSE maths mock, in person in Milton Keynes | MK Math', 2)
swap(i, 'GCSE maths papers in person in Milton Keynes. Each one is written for you, sat in a room with others, marked the same evening and fixed before you go home.', 'Bring your GCSE maths mock to an evening in Milton Keynes and fix the questions you dropped, with someone at the table to help. No test.', 3)
swap(i, '<h1>GCSE maths papers, in person.</h1>', '<h1>Fix the ones you dropped.</h1>')
swap(i, 'Yours is written for you, from the marks you dropped last time. Sit it in a room in Milton Keynes, mark it the same evening, and go home knowing what to fix.', 'GCSE maths, in person in Milton Keynes. Bring your mock, or a photo of it if school lets you, and someone sits with you for the hard ones. No mock? Pick from our list.')
# The picture starts at the marked one, with a mark dropped. The one before it was right first time.
swap(i, '<button type="button" data-mode-to="solo" aria-pressed="true">Sit it</button>', '')
swap(i, 'aria-pressed="false">Mark it</button>', 'aria-pressed="true">Dropped</button>')
swap(i, 'id="sheet" data-mode="solo" role="img" aria-label="An exam question about the area of a rectangle, worked through in blue pen."', 'id="sheet" data-mode="teacher" role="img" aria-label="An exam question about the area of a rectangle, marked 3 out of 4 in red, with a note showing where a sign went wrong."')
swap(i, 'aria-pressed="false">Fix it</button>', 'aria-pressed="false">Fixed</button>')
swap(i, '55 minutes, at your level, with everyone around you doing the same.', 'One from a mock. See where the mark went.')
swap(i, '90 minutes. One paper, start to finish.', 'It isn’t a test.')
swap(i, '<h3>Sit your paper</h3><p>Printed with your name on it. The first one finds your level. After that, each one goes for the marks you dropped.</p>', '<h3>Ring three</h3><p>Look at your mock, or down our list. Tick some you can do. Ring three you’d like to fix. That’s the evening.</p>')
swap(i, 'About 50 marks in 55 minutes, like the real exam', 'Nobody reads your marks out')
swap(i, 'Hard enough to stretch you, not so hard you can’t start</li>', 'Bring a friend if you like</li>')
swap(i, 'Printed and waiting when you arrive</li>', 'Your parent can play chess</li>')
swap(i, '<h3>Mark it. Fix it.</h3><p>Swap papers and mark every line, the way an examiner does. Then fix the questions you dropped before you go home.</p>', '<h3>Fix them</h3><p>See how one’s done, cover it up, and do one like it. Someone sits with you for the ones that won’t go in.</p>')
swap(i, 'Your score the same evening</li>', 'Every method written out, line by line</li>')
swap(i, 'The three topics that would win you the most marks</li>', 'A practice paper at your level, to take home</li>')
swap(i, 'A link for your parents</li>', 'One to fix each day, at mkbeta.co.uk/maths</li>')
swap(i, 'One paper a week soon adds up.', 'One question a day soon adds up.')
swap(i, 'No. You sit a paper, mark it and fix what you dropped. It works well alongside school or a tutor, because papers take time that lessons don’t have.', 'No, and it isn’t a test. You pick what to fix. Every method is written out, and someone at the table helps you through it. They may not be a teacher. It works well alongside school or a tutor.')
swap(i, 'Your maths kit: pen, pencil, ruler, compasses, protractor and calculator. We bring the paper. A phone is handy at the end, but you don’t need one.', 'Your mock, or a photo of it if school lets you. Ask your teacher for a copy. A pen and a calculator. No mock? We have a list to pick from.')
swap(i, '<p>Yes. You each get your own paper, and you can mark each other’s.</p>', '<p>Yes. Fix the same ones together.</p>')
swap(i, 'No. Your next paper is written whenever you book.', 'No. Keep your list, and start there next time.')

h = 'assets/js/home.js'
swap(h, 'Swap papers. Every line gets its mark, so you see exactly where they went.', 'One from a mock. See where the mark went.')
swap(h, 'Then put it right, with someone who’s been there.', 'Then put it right, with someone at the table to help.')
swap(h, 'worked through by two students in blue and green pen', 'worked through by two people in blue and green pen')
swap(h, 'Your paper will be printed and waiting.', 'We’ll have a practice paper for you to take home. “Not sure” is fine.')
swap(h, 'Bring your maths kit: pen, pencil, ruler, compasses, protractor and calculator. Your paper will be waiting.', 'Bring your mock, or a photo of it if school lets you, a pen and a calculator. We’ll have a practice paper for you to take home.')
swap(h, "'GCSE maths paper session, '", "'GCSE maths, fix your mock, '")
swap(h, 'SUMMARY:MK Math: GCSE maths paper', 'SUMMARY:MK Math: GCSE maths')

# The host's page prints papers to take home. The evening itself prints from mkbeta.co.uk/evening, so there is one set of instructions, not two.
r = 'assets/js/room.js'
swap(r, "SPARE = [['f', 4], ['h', 5], ['h', 7]]", 'SPARE = []')
t = T[r]; a = t.index("      '<table><tr><th>5:45</th>"); b = t.index("    return a;", a)
assert '7:28' in t[a:b] and 'say you’ll find out' in t[a:b]
T[r] = t[:a] + "      '<p>These papers are for students to take home. Nobody sits one tonight. Run the evening from “The maths table”, and print the list and the folder too: mkbeta.co.uk/evening</p>';\n" + t[b:]
swap(r, ", up = M.upcoming(9, M.parseDate(k)).filter(function (x) { return !x.cancelled && M.dateKey(x.date) > k; })[0], a = el('article', 'sheet-p')", ", a = el('article', 'sheet-p')")
swap(r, "go.appendChild(btn(here.length ? 'Print the evening' : 'Print 3 spare papers', function () { print(k); }, 'wide'));", "if (here.length) go.appendChild(btn('Print their papers', function () { print(k); }, 'wide'));")
swap(r, 'A4, one side: your host sheet, each student’s own paper, 3 spares, then the mark schemes.', 'A4, one side: who’s coming, each student’s paper to take home, and the mark schemes. The rest of the evening prints from mkbeta.co.uk/evening.')
swap(r, 'Show your working: most of the marks are for method. Stuck? Move on and come back.</p>', 'It’s to do at home, a few questions at a time. Show your working: most of the marks are for method. Stuck? Ring it and bring it next time.</p>')
swap(r, '<h1>GCSE maths papers, in person.</h1><p class="p-lead">Yours is written for you. Sit it here, mark it the same evening, and go home knowing what to fix.</p>', '<h1>Fix the ones you dropped.</h1><p class="p-lead">GCSE maths. Bring your mock, or pick from our list. It isn’t a test.</p>')

g = 'assets/js/config.js'
swap(g, "title: 'GCSE maths paper'", "title: 'GCSE maths'", 3)
swap(g, "  prices: { session: '£10' },", "  prices: { session: '£10' },\n\n  /* true = someone sits at the maths table every evening. mkbeta.co.uk/maths and the cards MK Chess's host gives out then say so. */\n  helper: true,\n")
# MK Chess's own rule since 31 December 2026: under 16s can be left everywhere but Bletchley.
swap(g, "how: 'Free parking.', under16: 'Under 16? A parent or guardian stays with you.'", "how: 'Free parking.', under16: 'Under 16? A parent or guardian can sign you in and leave.'")
swap(i, 'Under 16, a parent or guardian can sign them in and leave at Unity Place. At Bletchley and the National Badminton Centre they need to stay, and are welcome to play chess.', 'Under 16, a parent or guardian can sign them in and leave at the National Badminton Centre and Unity Place. In Bletchley they need to stay, and are welcome to play chess.')
if 'adults' in sys.argv[1:]:
    swap(i, "<details><summary>Can a parent leave?</summary>", "<details><summary>I’ve left school. Can I come?</summary><p>Yes, if you’re working towards GCSE maths. You book your own exam place, with a college or an exam centre.</p></details>\n<details><summary>Can a parent leave?</summary>")

for f, t in T.items():
    open(f, 'w', encoding='utf-8').write(t)
print('done:', ', '.join(T))
