# MK Chess: a schools page that answers what a head asks, and sends the enquiry itself. Home says where each evening is.
# Whoever has just joined sees their next three evenings (soon.js, beside this file).
# Run in the mkchess-site repo: python3 schools.py          (no price on the page)
#                           or: python3 schools.py terms    (only after Galen says yes to showing the price, the 12 and the 16)
# Add under14 to either, only after Galen says yes: under 14s stay with an adult, and nobody under 16 is left when there's only one host.
# It changes nothing unless every line it looks for is still there. Test: test.js, beside this file.
import os, re, sys
TERMS = 'terms' in sys.argv[1:]
UNDER14 = 'under14' in sys.argv[1:]
T = {}
def read(f):
    if f not in T: T[f] = open(f, encoding='utf-8', newline='').read()
    return T[f]
def swap(f, old, new, n=1):
    t = read(f)
    assert t.count(old) == n, (f, t.count(old), old[:90])
    T[f] = t.replace(old, new)

# ---------- 1. The schools page ----------
s = 'schools/index.html'
OLD = 'MK Chess runs chess clubs for primary schools within 10 miles of Milton Keynes. Key Stage 2, Years 3 to 6. Tell us about your school and we’ll reply to discuss what you need.'
swap(s, OLD, 'An after-school chess club for primary schools within 10 miles of Milton Keynes. We bring the sets and run it. You lend us a room.', 2)
swap(s, 'MK Chess runs chess clubs for primary schools within 10 miles of Milton Keynes, for Key Stage 2 pupils in Years 3 to 6.',
        'After-school chess clubs for primary schools within 10 miles of Milton Keynes, for Years 3 to 6.')
page = read(s)
assert page.count('<main id="main"') == page.count('</main>') == 1 and 'MK Chess runs school chess clubs' in page, 'the schools page has changed'
a, b = page.index('<main id="main"'), page.index('</main>')
old = page[a:b]
def cut(start, end):   # keep these parts exactly as the page has them
    i = old.index(start); return old[i:old.index(end, i) + len(end)]
hero = cut('<figure class="mkp-hero">', '</figure>')
back = cut('<a class="mkp-back"', '</a>')
mail = re.search(r'data-mail="([0-9a-f]+)"', old).group(1)
evenings = cut('<section class="mkp-section" aria-labelledby="h-other">', '</section>')
ico = lambda body: '<span class="mkp-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg></span>'
fact = lambda icon, h, p: '<li class="mkp-fact">' + ico(icon) + '<div><h3>' + h + '</h3><p>' + p + '</p></div></li>'
BOARD = '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 4v16M4 12h16"/>'
SHIELD = '<path d="M12 3.5l7 2.6v5.4c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.1z"/><path d="M9 12l2.2 2.2L15.2 10"/>'
DOOR = '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M3 21h18M14.5 12v.1"/>'
POUND = '<path d="M16.5 7.5A3.8 3.8 0 0 0 9.3 9c0 3 1.2 4.5-1.3 10h9M7 13h7"/>'
facts = [
    fact(BOARD, 'Every week', 'One new idea, a mini-game to try it, then a proper game. Beginners welcome.'),
    fact(DOOR, 'What you do', 'Lend us a room with tables. We bring the sets and clocks.'),
    fact(SHIELD, 'Who comes', 'Adults with an enhanced DBS check' + (', at least one for every 16 children' if TERMS else '') + '. We’re insured.'),
]
if TERMS: facts.insert(0, fact(POUND, '£4 a child, each week', 'Parents pay by the term. Or the school pays: £48 a week for up to 16 children.'))
cost = ('£4 a child each week, paid by parents by the term. Or the school pays £48 a week for up to 16 children.' if TERMS
        else 'Parents can pay by the term, or the school can pay. We’ll send the price with our first reply.')
enough = '12 children' if TERMS else 'enough children'
new = f'''<main id="main" class="mkp-wrap">
{back}
<div class="mkp-intro">
<p class="mkp-eyebrow">For schools</p>
<h1>A chess club for your primary school</h1>
<p class="mkp-lede">We bring the sets and run it. You lend us a room.</p>
<ul class="mkp-tags"><li>After school</li><li>Years 3 to 6</li><li>Within 10 miles of MK</li></ul>
</div>
<div class="mkp-top">
{hero}
<section class="mkp-next" aria-labelledby="h-start"><div><h2 class="mkp-next-label" id="h-start">How it starts</h2><ol class="mks-steps"><li>Tell us your school.</li><li>You check us: insurance, DBS and safeguarding. Then you forward one message to parents.</li><li>They answer us, so your office has nothing to collect. If {enough} want to come, we agree a day and start.</li></ol></div><div class="mkp-actions"><a class="mkp-btn primary" href="#enquire">Ask about a club</a></div></section>
</div>
<section class="mkp-section" aria-labelledby="h-essentials"><h2 id="h-essentials">What you get</h2><ul class="mkp-facts mks-facts">{''.join(facts)}</ul></section>
<section class="mkp-section" id="enquire" aria-labelledby="h-enquire"><h2 id="h-enquire">Ask about a club</h2>
<form class="mks-form" id="mks-form" data-mail="{mail}" novalidate>
<div class="mks-field"><label for="mks-school">School</label><input id="mks-school" type="text" autocomplete="organization" data-required="Add your school’s name."></div>
<div class="mks-field"><label for="mks-name">Your name</label><input id="mks-name" type="text" autocomplete="name" data-required="Add your name."></div>
<div class="mks-field"><label for="mks-email">Your email</label><input id="mks-email" type="email" autocomplete="email" data-required="Add your email so we can reply."></div>
<p class="mks-err" id="mks-err" role="alert" hidden></p>
<button class="mkp-btn primary mks-send" type="submit">Send</button>
<div class="mks-after" id="mks-after" hidden><p role="alert"></p><div class="mkp-actions"><a class="mkp-btn secondary" href="#enquire">Open my email app</a><button class="mkp-btn secondary" type="button">Copy it</button></div></div>
<p class="mks-note">Sent through FormSubmit. We use it only to reply. <a href="../privacy/">Privacy</a></p>
<noscript><p class="mks-note">This form needs JavaScript. You can also use Contact on the <a href="../#about">MK Chess home page</a>.</p></noscript>
</form>
<p class="mks-done" id="mks-done" tabindex="-1" hidden></p>
</section>
<section class="mkp-section" aria-labelledby="h-faq"><h2 id="h-faq">Questions</h2><div class="mkp-faq"><details><summary>What does it cost?</summary><p>{cost}</p></details><details><summary>Have you done this before?</summary><p>School clubs are new for us. We’ve run public chess evenings in Milton Keynes since May 2025. <a href="#h-other">Come and see one</a> before you decide.</p></details><details><summary>I’m a parent. Can I ask for a club?</summary><p>Send this page to your school office. The school has to ask.</p></details></div></section>
{evenings}
'''
T[s] = page[:a] + new + page[b:]

# ---------- 2. Its script: the enquiry sends itself ----------
j = 'assets/js/schools.js'
assert 'turns the enquiry form into an email the visitor sends' in read(j), 'schools.js has changed'
T[j] = r'''/* MK Chess schools page: sends the enquiry straight to the MK contact address through FormSubmit (formsubmit.co), as MK Beta does.
   FormSubmit emails the address an "Activate Form" link the first time, and holds enquiries until it is clicked.
   If a send fails or takes 30 seconds, the page offers the visitor's own email app and a copy button. */
(function () {
  'use strict';
  var form = document.getElementById('mks-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var hex = form.getAttribute('data-mail'), key = parseInt(hex.substr(0, 2), 16), address = '';
  for (var i = 2; i < hex.length; i += 2) address += String.fromCharCode(parseInt(hex.substr(i, 2), 16) ^ key);
  var err = $('mks-err'), after = $('mks-after'), done = $('mks-done'), send = form.querySelector('.mks-send');
  var open = after.querySelector('a'), copy = after.querySelector('button'), text = '';
  var val = function (id) { return $(id).value.replace(/\s+/g, ' ').trim(); };

  // Which post or email brought the visitor here, if the link said (utm_source).
  function ref() {
    var m = /[?&]utm_source=([^&#]*)/.exec(location.search);
    try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).replace(/[^\w .-]/g, '').slice(0, 40) : ''; } catch (e) { return ''; }
  }
  function problem() {
    var bad = null;
    form.querySelectorAll('[data-required]').forEach(function (n) {
      var ok = n.value.trim() && (n.type !== 'email' || /^\S+@\S+\.\S+$/.test(n.value.trim()));
      if (ok) n.removeAttribute('aria-invalid'); else { n.setAttribute('aria-invalid', 'true'); bad = bad || n; }
    });
    return bad;
  }
  function post(data) {
    var stop = window.AbortController ? new AbortController() : null, timer = stop ? setTimeout(function () { stop.abort(); }, 30000) : 0;
    // Every page sends the same referrer, the site's front address, so one activation covers the whole site.
    return fetch('https://formsubmit.co/ajax/' + address, { method: 'POST', referrerPolicy: 'origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: stop ? stop.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      // FormSubmit can answer 200 and still refuse. A message held for activation counts as sent.
      .then(function (j) { clearTimeout(timer); if (String(j.success) !== 'true' && !/activation/i.test(j.message || '')) throw new Error(j.message); }, function (x) { clearTimeout(timer); throw x; });
  }

  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); err.hidden = true; after.hidden = true; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = problem();
    err.hidden = !bad;
    if (bad) { err.textContent = bad.type === 'email' && bad.value.trim() ? 'Check your email address.' : bad.getAttribute('data-required'); bad.focus(); return; }
    var school = val('mks-school'), email = val('mks-email'), from = ref();
    var subject = 'School chess club: ' + school;
    text = 'We’d like to find out about a chess club at our school.\n\nSchool: ' + school + '\nName: ' + val('mks-name') + '\nEmail: ' + email + (from ? '\nRef: ' + from : '');
    send.disabled = true; send.textContent = 'Sending…'; after.hidden = true;
    post({ service: 'MK Chess', kind: 'school', email: email, message: text, _subject: subject, _template: 'table', _captcha: 'false' }).then(function () {
      form.hidden = true; done.hidden = false; done.textContent = 'Thank you. We’ll reply to ' + email + '.'; done.focus({ preventScroll: true });
    }, function () {
      send.disabled = false; send.textContent = 'Send';
      after.querySelector('p').textContent = 'That didn’t send. Email it to ' + address + ' instead.';
      open.hidden = false;
      try { open.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); } catch (x) { open.hidden = true; }
      copy.textContent = 'Copy it'; after.hidden = false;
    });
  });
  copy.addEventListener('click', function () {
    var ok = function () { copy.textContent = 'Copied'; };
    function manual() {
      var t = document.createElement('textarea');
      t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      try { if (document.execCommand('copy')) ok(); } catch (x) { /* leave the button as it was */ }
      t.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, manual); else manual();
  });
})();
'''

# ---------- 3. Its styles ----------
c = 'assets/css/schools.css'
t = read(c)
assert t.count('.mks-field input[type="text"]') == 3 and 'mks-steps' not in t, 'schools.css has changed'
t = re.sub(r'\.mks-field input\[type="text"\](:[a-z-]+)?', lambda m: m.group(0) + ', .mks-field input[type="email"]' + (m.group(1) or ''), t)
T[c] = t.rstrip('\n') + '''
.mkp h2.mkp-next-label { font: 600 16px/1.3 var(--mk-font); letter-spacing: 0; margin: 0 0 14px; }
.mks-facts { grid-template-columns: repeat(auto-fit, minmax(min(100%, WIDEpx), 1fr)); }
.mks-steps { display: grid; gap: 14px; margin: 0; padding: 0; list-style: none; counter-reset: step; }
.mks-steps li { counter-increment: step; display: flex; gap: 12px; font: 600 18px/1.45 var(--mk-font); }
.mks-steps li::before { content: counter(step); flex: 0 0 28px; height: 28px; border-radius: 50%; background: var(--mk-green); color: var(--mk-night); font: 700 15px/28px var(--mk-font); text-align: center; }
.mks-done { max-width: 640px; margin: 0; padding: 20px 24px; border-radius: 18px; background: #eefaf2; font: 600 18px/1.5 var(--mk-font); overflow-wrap: anywhere; }
'''.replace('WIDE', '400' if TERMS else '290')

# ---------- 4. Privacy: nothing to change. Since the evening of 25 December 2026 it names the companies that run "our forms", which covers this one ----------
assert re.search(r'compan(y|ies) that runs? [^.]*\bforms\b', read('privacy/index.html')), 'the privacy page no longer covers forms: add who sends the school enquiry (FormSubmit)'

# ---------- 5. Home: one page for schools, where each evening is, and what a newcomer asks first ----------
h = 'index.html'
swap(h, '<a href="#school-chess-club">Club Provider</a>', '<a href="schools/">Chess club for your school</a>')
swap(h, '<a href="#home">Swallowfield Primary School</a>', '<a href="schools/">Chess club for your school</a>')
swap(h, '>Woburn Sands</p>', '></p>')
# The two old school screens open the schools page. One said clubs were running, the other named a school that hasn't started.
swap(h, '<meta charset="utf-8" />', '<meta charset="utf-8" /><script>(function(){function go(){if(/^#school-(chess-club|clubs)$/.test(location.hash))location.replace("schools/")}go();addEventListener("hashchange",go)})()</script>')
for box, place in (('last-friday-date-abbreviated', 'Unity Place, Central MK'), ('first-wednesday-date-abbreviated1', 'Bletchley, by the station'), ('second-thursday-date-abbreviated1', 'National Badminton Centre')):
    line = f'<p id="{box}" style="font-weight:600; font-size:1.4rem;"></p>'
    swap(h, line, line + f'<p class="mk-place" style="font-weight:600; font-size:1.4rem;">{place}</p>')
swap(h, '<div id="upcomingsessions1"', '<div class="mk-first" style="max-width:73rem;margin:0 auto;padding:0 16px 24px;text-align:left;font:400 17px/1.5 Sora,sans-serif;color:#000"><b style="font-weight:700">First time?</b> Just turn up, any time before 6:45. Your first visit is free, and beginners are welcome.</div><div id="upcomingsessions1"')

# An old lessons screen says £37.99 a month beside a button that charges £4.99 a month for Pro. It now opens the plans, where the price is right.
swap(h, 'href="https://buy.stripe.com/4gM14ngd451FaZy3Fy7Re08"', 'href="#membership"')

# ---------- 6. After someone joins: the next three evenings and their places. Both thank-you pages showed three pictures and no date ----------
for x in ('text388', 'text137'):
    m = re.search('<p id="' + x + '"[^>]*>Upcoming Sessions</p>', read(h))
    assert m, 'the thank-you page has changed'
    swap(h, m.group(0), m.group(0).replace('Upcoming Sessions', 'Your next evenings') + '<div class="mk-soon" hidden></div>')
assert re.search(r'<script (?:defer )?src="assets/js/sessions\.js', read(h)) and 'upcoming: upcoming' in read('assets/js/sessions.js'), 'sessions.js has changed'
m = re.search(r'<script (?:defer )?src="assets/js/sessions\.js[^>]*></script>', read(h))
swap(h, m.group(0), m.group(0) + '<script defer src="assets/js/soon.js"></script>')
swap(h, '<meta charset="utf-8" />', '<meta charset="utf-8" /><style>.mk-soon{width:min(32rem,calc(100vw - 48px));margin:12px auto 0;text-align:left;font:400 17px/1.4 Sora,sans-serif;color:#000}.mk-soon a{display:block;padding:14px 0;border-bottom:1px solid #ddd;color:inherit;text-decoration:none}.mk-soon b{display:block;font-weight:700}.mk-soon a.all{border:0;text-decoration:underline}</style>')
T['assets/js/soon.js'] = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'soon.js'), encoding='utf-8').read()

# ---------- 7. Leaving a child: since 31 December 2026 Safety says they can be left everywhere but Bletchley, and the National Badminton Centre's page didn't say either way ----------
# What a parent is told here is what the host's sheet does (mkbeta.co.uk/evening): their phone number, who takes the child home, and nobody else does.
SIGN = 'sign them in, with your phone number and who’s taking them home. They leave only with that person.'
yes = 'From 14, yes: ' + SIGN + ' If there’s only one host, we’ll ask you to stay. Under 14s need an adult with them.' if UNDER14 else 'Yes: ' + SIGN
ask = '<details><summary>Can I drop off under-16s?</summary><p>'
n, u = 'national-badminton-centre/index.html', 'unity-place/index.html'
assert 'Under 16s can be dropped off at all-ages sessions, except Bletchley.' in read(h) and 'drop off' not in read(n), 'the rule for under 16s has changed: read Safety first'
swap(n, '<details><summary>What ages is it for?</summary><p>All ages.</p></details>', '<details><summary>What ages is it for?</summary><p>All ages.</p></details>' + ask + yes + '</p></details>')
swap(u, ask + 'Yes, once they are signed in with emergency contact details.', ask + yes)
if UNDER14:
    swap(h, 'Under 16s can be dropped off at all-ages sessions, except Bletchley.', 'Under 14s need an adult with them. At 14 and 15 they can be signed in and left, except in Bletchley, or if there’s only one host.')
    swap(h, 'Yes. Once signed-in with emergency contact details', 'From 14, once signed in with emergency contact details. Under 14s need an adult with them')
    swap(u, 'Under-16s can be dropped off once signed in with emergency contact details.', 'Under-14s need an adult with them. At 14 and 15 they can be signed in and left.')
    swap(h, '<li>Drop off juniors</li>', '')   # the plan sold leaving a child, which under 14s then can't have

for f in T: open(f, 'w', encoding='utf-8', newline='').write(T[f])
print('Changed:', ', '.join(T), '| price shown' if TERMS else '| no price yet', '| under 14s stay with an adult' if UNDER14 else '')
