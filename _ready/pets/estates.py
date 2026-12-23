# MK Pets: say plainly that it hasn't started yet, and ask people which estate to start on.
# Run in the mkpets repo: python3 estates.py. It changes nothing unless every line it looks for is still there.
T = {}
def swap(f, old, new, n=1):
    t = T[f] = T.get(f) or open(f, encoding='utf-8').read()
    assert t.count(old) == n, (f, t.count(old), old)
    T[f] = t.replace(old, new)

i = 'index.html'
swap(i, 'content="Dog walks, home visits and puppy classes in Milton Keynes, from people on your own estate."',
        'content="Dog walks and home visits in Milton Keynes, starting one estate at a time. Ask for yours. Find your nearest vet, day or night."', 2)
swap(i, 'It offers dog walks, home visits and puppy classes from people on the same estate. Visitors pick a dog, cat, rabbit or other pet, type its name on a 3D food bowl, open a service, choose the days, see the price and send a request.',
        'It is starting one estate at a time and has not started yet. Visitors pick a dog, cat, rabbit or other pet, type its name on a 3D food bowl, open a service, see the price and ask for their estate.')
swap(i, '<p class="line">Pet care from your neighbours.</p>', '<p class="line" id="line">We’re just starting. Ask for your estate.</p>')
swap(i, '''  <ul class="wrap">
    <li>Meet us first.</li>
    <li>Same two neighbours.</li>
    <li>Every day, even Christmas.</li>
    <li>If we miss one, your week’s free.</li>
  </ul>''', '''  <div class="wrap">
    <p>We start on an estate once two people there will:</p>
    <ul>
      <li>Meet you and your pet.</li>
      <li>Send a photo every visit.</li>
      <li>Cover for each other.</li>
    </ul>
  </div>''')
swap(i, 'MK Pets offers dog walks, home visits and puppy classes in Milton Keynes. Turn on JavaScript to send a request.',
        'MK Pets is starting one estate at a time in Milton Keynes. Turn on JavaScript to ask for yours.')

swap('assets/css/site.css', '.ways li{', '.ways p{margin-bottom:clamp(18px,2.4vw,32px);font-size:clamp(17px,1.7vw,24px);font-weight:600;letter-spacing:-.03em;line-height:1.3}\n.ways li{')
swap('assets/css/site.css', 'bottom:20px;right:150px;', 'bottom:20px;right:176px;')                             # the title ran under the picture
swap('assets/css/site.css', '.line{margin-top:12px;', '.line{text-wrap:balance;margin-top:12px;')

d = 'assets/js/data.js'
swap(d, '// PRICE\n', '''// OPEN
// The estates where two people are ready: met, insured, and each happy to cover for the other. Spell them as in AREAS below, such as ['Broughton'].
// Everywhere else, the page says we haven't started there yet and takes the request as a vote for that estate.
export const OPEN = [];

// PRICE
''')
swap(d, "s: 'An hour out with the neighbours’ dogs', b: 'Book a walk'", "s: 'Just your dog, or a small group', b: 'Ask for walks'")
swap(d, "b: 'Book a place'", "b: 'Ask for a class'")
swap(d, "b: 'Book a visit'", "b: 'Ask for visits'")
swap(d, "'Same price every day, Christmas included.'", "'Same price every day.'", 2)

s = 'assets/js/site.js'
swap(s, "import { requestUrl, PRICE,", "import { requestUrl, OPEN, PRICE,")
swap(s, "`Look after pets on your own estate and keep ${money(SHARE)} of every ${money(PRICE)}.`", "`Be one of two on your own estate. Keep ${money(SHARE)} of every ${money(PRICE)}.`")
swap(s, "let F = [], id = '';", '''const open = () => OPEN.includes(got('area'));                               // have we started on the estate they picked?
const later = 'We’ll email you if we start near you.';
const soon = 'Need someone sooner? Ask the nurses at your vet, or a neighbour. Please don’t wait for us.';
let F = [], id = '';''')
swap(s, '''<button class="btn" form="form">Send request</button><p>Nothing’s booked until you’ve met us.</p></div>\'''',
        '''<button class="btn" form="form">Send</button><p id="state"></p></div>\'''')
swap(s, "`<div class=\"two\">${field(f)}${field(F.find(x => x.after === 'from'))}</div>`", "`<div><div class=\"two\">${field(f)}${field(F.find(x => x.after === 'from'))}</div><p class=\"tip\" id=\"soon\" hidden>${soon}</p></div>`")
swap(s, "  const c = $('#cost'); if (c) {", '''  const st = $('#state'); if (st) st.textContent = open() ? 'Nothing’s booked until you’ve met them.' : 'Not a booking. We’re not near you yet.';
  const so = $('#soon'); if (so) so.hidden = open() || !got('from') || got('from') > iso(42);
  const c = $('#cost'); if (c) {''')
swap(s, "  const join = id === 'join', s = SERVICE[id], n = pet()", "  const join = id === 'join', near = open(), s = SERVICE[id], n = pet()")
swap(s, "  requestUrl ? post(subject, body) : mail(subject, body);", "  requestUrl ? post(subject, body, join || near ? '<p>We’ll reply by email.</p>' : `<p>${later}</p><p>${soon}</p><button class=\"btn\" type=\"button\" onclick=\"location.replace('#vets')\">Find a vet</button>`) : mail(subject, body);")
swap(s, "async function post(subject, body) {", "async function post(subject, body, then) {")
swap(s, "finish('Sent.', '<p>We’ll reply by email.</p>');", "finish('Sent.', then);")
swap(s, "Call before you set off.</p>${call(OOH.p)}</div>`", "Call before you set off.</p>${call(OOH.p)}<p>No answer? Ring your own vet. Its message should say who to call.</p></div>`")
swap(s, "function show(pop) {", '''if (OPEN.length) $('#line').textContent = `Now in ${OPEN.join(' and ')}. Ask for your estate.`;
function show(pop) {''')

r = 'README.md'
swap(r, "- **Price:** `PRICE`", '''- **Estates:** `OPEN` lists the estates where two people are ready. It is empty, so the page says MK Pets hasn't started yet and asks people for their estate.
  Add an estate only when both people have been met and are insured, will send a photo every visit, and will cover for each other. Never promise Christmas,
  a free week or "the same two neighbours" before that.
- **Price:** `PRICE`''')

for f, t in T.items(): open(f, 'w', encoding='utf-8').write(t)
print('done')
