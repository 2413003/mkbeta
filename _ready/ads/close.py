# MK Ads: say it hasn't opened, instead of taking bookings for walls and screens it doesn't have.
# Run in the mkads repo: python3 close.py. It changes nothing unless every line it looks for is still there. Test: test.js, beside this file.
# Links in booking emails already sent (ad/#...) keep working. Everything removed is in that repo's history, if a place ever says yes.
import os, re
read = lambda f: open(f, encoding='utf-8', newline='').read()
home, make, host, readme = (read(f) for f in ('index.html', 'create/index.html', 'host/index.html', 'README.md'))
JS = ['assets/js/home.js', 'assets/js/create.js', 'assets/js/host.js']
assert '<h1>Your ad,<br>all over MK.</h1>' in home and 'We print it and put it up.' in home, 'the front page has changed'
assert 'Send it to us' in make and 'List my space' in host and all(os.path.exists(f) for f in JS), 'the forms have changed'
START, END = '- `index.html` is the landing page', '- The pictures are 3D renders'
assert readme.count(START) == readme.count(END) == 1, 'the README has changed'
mail = re.search(r"const X='([0-9a-f]+)'", read('assets/js/ads.js')).group(1)
def cut(a, b):
    assert home.count(a) == 1, a
    i = home.index(a); return home[i:home.index(b, i) + len(b)]
icons, font, css, logo = cut('<link rel="icon" href="favicon.ico"', 'apple-touch-icon.png">'), cut('<link rel="preload"', 'crossorigin>'), cut('<link rel="stylesheet"', '>'), cut('<a class="logo"', '</a>')
SITE = 'https://2413003.github.io/mkads/'
page = f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>MK Ads hasn’t opened</title>
<meta name="description" content="MK Ads isn’t taking bookings. Where to meet other business owners in Milton Keynes instead.">
<link rel="canonical" href="{SITE}">
<meta property="og:type" content="website"><meta property="og:title" content="MK Ads hasn’t opened"><meta property="og:description" content="It isn’t taking bookings.">
<meta name="theme-color" content="#ffffff">
{icons}
{font}
{css}
<style>.shut{{max-width:680px;padding:28px var(--pad) 72px}}.shut h1{{font-size:clamp(44px,12.6vw,64px);line-height:.98}}.shut h2{{margin-top:56px;font-size:30px}}.shut p{{margin-top:16px;color:var(--grey);font-size:18px;line-height:1.5;text-wrap:pretty}}.shut .btn{{margin-top:22px}}.shut .btn+p{{margin-top:32px}}.shut p a{{color:#000;font-weight:600;text-underline-offset:3px}}@media(min-width:760px){{.shut{{padding-top:64px}}}}</style>
</head>
<body>
<header class="top">{logo}</header>
<main class="shut">
<h1>MK Ads hasn’t opened.</h1>
<p>We have no walls or screens to put your ad on, so we’ve stopped taking requests. If you sent us one, nothing will be printed and you owe nothing.</p>
<h2>Meet other owners in MK.</h2>
<p>Small firms send each other work. This list has the meetings still to come.</p>
<a class="btn" href="https://www.meetup.com/milton-keynes-business-networking-club/">See the meetings</a>
<p>Still want an ad? <a href="https://www.destinationmiltonkeynes.co.uk/website-advertising/">Destination Milton Keynes</a> sells them on its website, and tells you how yours did.</p>
</main>
<footer class="foot"><span>MK Ads, Milton Keynes</span><a href="#" id="contact">Contact</a></footer>
<script>(function(){{var b='{mail}'.match(/../g).map(function(h){{return parseInt(h,16)}});document.getElementById('contact').href='mailto:'+b.slice(1).map(function(v){{return String.fromCharCode(v^b[0])}}).join('')}})()</script>
</body>
</html>
'''
moved = f'''<!DOCTYPE html>
<html lang="en-GB">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>MK Ads hasn’t opened</title><meta name="robots" content="noindex"><link rel="canonical" href="{SITE}"><meta http-equiv="refresh" content="0; url=../"></head>
<body><p><a href="../">MK Ads hasn’t opened</a></p></body>
</html>
'''
i, j = readme.index(START), readme.index(END)
readme = readme[:i] + '''- Closed: it had no walls or screens to put an ad on. `index.html` says so and points to places that exist. `create/` and `host/` send people there.
- The ad maker, the booking and the form for venues are in this repo's history. Bring them back only when real places have said yes.
- `ad/` still opens the link in a booking email, so `assets/js/ads.js`, `data.js`, `qr.js` and `proof.js` stay.
''' + readme[j:]
for f, t in (('index.html', page), ('create/index.html', moved), ('host/index.html', moved), ('README.md', readme)): open(f, 'w', encoding='utf-8', newline='').write(t)
for f in JS: os.remove(f)
print('MK Ads now says it hasn’t opened')
