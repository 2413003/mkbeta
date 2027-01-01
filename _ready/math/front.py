# MK Math: one front door. mkbeta.co.uk/maths says what happens at an evening and takes the booking, so this site's own front page, which still describes a silent paper and asks for a grade, sends people there.
# Run in the mkmath-site repo: python3 front.py, then node test.js beside this. It changes nothing unless every line it looks for is still there.
# What stays: the host's page (for anyone booked before this), paper/, papers/, progress/, and assets/js/config.js, which mkbeta.co.uk reads for its evenings, prices and rules.
# It also turns on "someone sits with you for the hard ones", so only run it once Galen has said there'll be someone at the maths table every evening.
T = {}
def swap(f, old, new, n=1):
    t = T[f] = T.get(f) or open(f, encoding='utf-8').read()
    assert t.count(old) == n, (f, t.count(old), old)
    T[f] = t.replace(old, new)

front = open('index.html', encoding='utf-8').read()
assert '<h1>GCSE maths papers, in person.</h1>' in front and 'id="join"' in front, 'the front page has changed'
AT = 'https://mkbeta.co.uk/maths/'
T['index.html'] = f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fix your GCSE maths mock, in Milton Keynes | MK Math</title>
<link rel="canonical" href="{AT}">
<meta http-equiv="refresh" content="0; url={AT}">
<style>body{{margin:0;padding:15vh 24px;font:600 20px/1.5 system-ui,sans-serif;background:#2348f0;color:#fff}}a{{color:inherit}}</style>
</head>
<body><p>MK Math has moved. <a href="{AT}">Fix the ones you dropped</a></p></body>
</html>
'''
# Two other pages offer a paper printed and waiting, which nobody prints any more.
swap('papers/index.html', '<h2>Want one written for you?</h2><p>At a session, your paper goes for the marks you dropped last time.</p>', '<h2>Done one already?</h2><p>Bring it to an evening, and fix the ones you dropped.</p>')
p = 'assets/js/paper.js'
swap(p, "(d.id ? 'Your next paper' : 'Do your next one with us')", "'Fix them with us'")
swap(p, 'Written from the marks you dropped here, printed, and waiting for you.', 'Bring this paper. Pick three you dropped, and fix them.')

g = 'assets/js/config.js'
swap(g, "  prices: { session: '£10' },", "  prices: { session: '£10' },\n\n  /* true = someone sits at the maths table every evening. mkbeta.co.uk/maths and the cards MK Chess's host gives out then say so. */\n  helper: true,\n")
# MK Chess's own rule since 31 December 2026: under 16s can be left everywhere but Bletchley.
swap(g, "how: 'Free parking.', under16: 'Under 16? A parent or guardian stays with you.'", "how: 'Free parking.', under16: 'Under 16? A parent or guardian can sign you in and leave.'")

for f, t in T.items():
    open(f, 'w', encoding='utf-8').write(t)
print('done:', ', '.join(T))
