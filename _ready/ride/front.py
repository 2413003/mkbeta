# MK Ride: mkride.co.uk opens on the plan families share, and stops promising checked drivers nobody has.
# Run in the mkride repo: python3 front.py. It changes nothing unless everything it looks for is still there. Test: test.js, beside this file.
# Dropping the promise of DBS-checked drivers is Galen's decision: run it only once he has said yes. Update that repo's README to match.
import re
s = open('index.html', encoding='utf-8', newline='').read()
def one(a, b, times=1):
    global s
    assert s.count(a) == times, f'the page has changed: {a[:70]} is there {s.count(a)} times'
    s = s.replace(a, b)
def section(name, new):
    global s
    found = re.findall(r'<section id="%s-section".*?</section>\n*' % name, s, re.S)
    assert len(found) == 1, f'the page has changed: {name}'
    s = s.replace(found[0], new and new + '\n\n')
def between(a, b, new):
    global s
    assert s.count(a) == 1 and s.count(b) == 1 and s.index(a) < s.index(b), f'the page has changed: {a[:70]}'
    s = s[:s.index(a)] + new + s[s.index(b):]

one('Book a taxi or school run service, in Milton Keynes', 'Share the school run, or lifts to a club, with families you already know in Milton Keynes. Free.', 2)
section('home', '''<section id="home-section" class="active">
  <iframe id="plan" src="https://mkbeta.co.uk/ride/" title="Share the driving" allow="web-share; clipboard-write"></iframe>
</section>''')
# These sell or describe rides with a driver. Nobody is on record to drive one.
for gone in ('school-run', 'parents', 'pickup', 'pricing-more-info', 'opening-hours', 'drive', 'what-does-mkride-do', 'request'): section(gone, '')
between('  <div class="cards">\n    <div class="card flip">\n      <svg class="icon"><use href="#i-shield"/></svg>', '  <a class="button" href="#contact">Book</a>\n  <details class="drop">\n    <summary>Report a concern', '''  <div class="cards three">
    <div class="card"><svg class="icon"><use href="#i-person"/></svg><h2>You know each other</h2><p>MK Ride is for families who already do.</p></div>
    <div class="card"><svg class="icon"><use href="#i-car"/></svg><h2>You do the driving</h2><p>MK Ride doesn’t provide or check drivers.</p></div>
    <div class="card"><svg class="icon"><use href="#i-seat"/></svg><h2>Back seat only</h2><p>Children sit in the back.</p></div>
  </div>
''')
one('MK Ride rides are entirely free.', 'MK Ride is free.')
between('    <p>It is non-commercial, run by volunteers', '  </div>\n  <a class="button" href="#contact">Book</a>\n</section>\n\n<section id="contact-section"', '    <p>Families who already know each other get a fair plan for sharing the driving, to school or a club. They do the driving.</p>\n')
section('contact', '''<section id="contact-section" data-title="Contact">
  <h1>Contact</h1>
  <a class="button" href="mailto:bookings@mkride.co.uk">Email bookings@mkride.co.uk</a>
</section>''')
s = s.replace('<a class="button" href="#contact">Book</a>', '<a class="button" href="#home">Share the driving</a>')
one('        <li><a href="#opening-hours">Opening Hours</a></li>\n', '')
one('<li><a href="#about">About MK Ride</a></li>', '<li><a href="#about">About MK Ride</a></li>\n        <li><a href="#contact">Contact</a></li>')
for col in ('Get involved', 'Solutions'):
    found = re.findall(r'    <div>\n      <h2>%s</h2>.*?    </div>\n' % col, s, re.S)
    assert len(found) == 1, f'the page has changed: {col}'
    s = s.replace(found[0], '')
between('  /* ---------- Coverage map on the home page', '  /* ---------- Start ---------- */', '''  /* ---------- The plan on the home page: mkbeta.co.uk/ride, which says how tall it is ---------- */
  addEventListener('message', function (event) {
    if (event.origin === 'https://mkbeta.co.uk' && event.data && event.data.type === 'mkride-height') document.getElementById('plan').style.height = event.data.height + 'px';
  });

''')
one('    if (section === home) startMap();\n', '')
one('footer nav{display:grid;grid-template-columns:repeat(3,1fr);', 'footer nav{')
s, n = re.subn(r'#map\{width:100%.*?\n', '#plan{display:block;width:100%;max-width:1200px;height:1300px;margin:0 auto;border:0;text-align:left}\n', s, count=1); assert n == 1
s = re.sub(r'(?m)^#map [^\n]*\n|^@media\(max-width:700px\)\{#map\{[^\n]*\n|^@media\(hover:none\)\{#map [^\n]*\n', '', s).replace('.more,#map{', '.more{')
assert not re.search(r'#map|DBS|startMap|#drive|#request"|SMS|Book<|vetted', s), 'something is left over'
open('index.html', 'w', encoding='utf-8', newline='').write(s)
