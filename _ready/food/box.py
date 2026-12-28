# MK Food: homemade dinners, brought round on a Saturday. A new visitor starts at 6 meals, not 24, and sees the hygiene rating.
# Warm and chilled come 6 or 12 at a time, because they have to be eaten that day. mkfood.co.uk/gift sends a frozen box to someone else.
# Run in the mkfood repo: python3 box.py. It changes nothing unless every line it looks for is still there.
# python3 box.py anyday does the same but keeps today's choice of any day, three days ahead. Only if Galen says he can cook and bring them any day.
import re, shutil, sys, os
SAT = 'anyday' not in sys.argv
f = 'index.html'; t = open(f, encoding='utf-8').read()
def swap(old, new, n=1):
    global t
    assert t.count(old) == n, (t.count(old), old)
    t = t.replace(old, new)

# 1. SIX MEALS, ONE OF EACH DISH, £29.25. People try a few before they fill a freezer.
swap('<label class="size"><input id="size-6"', '<label class="size is-on"><input id="size-6"')
swap('<label class="size is-on"><input id="size-24"', '<label class="size"><input id="size-24"')
swap('autocomplete="off" checked aria-label="24 meals', 'autocomplete="off" aria-label="24 meals')
swap('autocomplete="off" aria-label="6 meals', 'autocomplete="off" checked aria-label="6 meals')
swap('<b>24 frozen meals, £86.25 on your first order</b>', '<b>6 frozen meals, £29.25 on your first order</b>')
swap('<b id="mix">4 of each dish</b>', '<b id="mix">1 of each dish</b>')
swap('<output>4</output>', '<output>1</output>', 6)
swap('24 of 24 meals chosen', '6 of 6 meals chosen')
swap('<strong id="one-price">£86.25</strong><s id="one-full" aria-hidden="true">£115</s>', '<strong id="one-price">£29.25</strong><s id="one-full" aria-hidden="true">£39</s>')
swap('<strong id="sub-price">£77.62</strong><s id="sub-full" aria-hidden="true">£103.50</s>', '<strong id="sub-price">£26.32</strong><s id="sub-full" aria-hidden="true">£35.10</s>')
swap('Then £103.50 every 4 weeks. ', 'Then £35.10 every 4 weeks. ')
swap('<b id="bar-what">24 meals, £86.25</b>', '<b id="bar-what">6 meals, £29.25</b>')
swap('so the page offers the 24-meal box with 4 of each dish.', 'so the page offers the 6-meal box with 1 of each dish.')
swap('or an even mix of 24.', 'or one of each dish.')
six = re.search(r'id="size-6"[^>]*data-link="([^"]+)"', t).group(1)
t, n = re.subn(r'(id="buy" href=")[^"]+(")', lambda m: m.group(1) + six + '?client_reference_id=6meals-Chilli1-Bolognese1-Tikka1-ChowMein1-Mushroom1-PastaBake1-Frozen&amp;prefilled_promo_code=FIRST25' + m.group(2), t)
assert n == 1

# 2. A GIFT: mkfood.co.uk/gift opens the same page as /?gift. It has its own headline, only the two smaller boxes, always frozen, and no subscription.
#    It says where the address and the message go. "Delivery notes" is a box Stripe's checkout already has.
swap('''<h1 id="name"><span>High protein,</span> <span>low cost meals</span></h1>
      <ul class="points">
        <li>38g+ protein in every meal</li>
        <li>Warm, chilled or frozen</li>
        <li>Free delivery in Milton Keynes</li>
      </ul>''', '''<h1 id="name"><span class="usual"><span>Homemade dinners,</span> <span>cooked in MK</span></span><span class="gifted">Dinners for new parents</span></h1>
      <ul class="points">
        <li class="usual">38g+ protein in every meal</li>
        <li class="usual">Warm, chilled or frozen</li>
        <li class="usual">''' + ('Free delivery on Saturdays' if SAT else 'Free delivery in Milton Keynes') + '''</li>
        <li class="gifted">''' + ('To their door on a Saturday, 5 to 7pm' if SAT else 'To their door, on the day you pick') + '''</li>
        <li class="gifted">With your message on a card</li>
        <li class="gifted">Frozen, each feeds one</li>
        <li><a href="https://ratings.food.gov.uk/business/1881737">Food hygiene rating 4 out of 5</a></li>
      </ul>''')
swap('''      <a class="btn" id="buy" ''', '''      <p class="gifted how">At checkout, give their address and put your message in Delivery notes. Ask about <a href="#meals">allergies</a> first. All six dishes have meat.</p>
      <a class="btn" id="buy" ''')
swap('''    <a class="btn" href="/">Continue shopping</a>''', '''    <p class="next" id="done-gift" hidden>Tell them it’s coming, so someone’s in and there’s room in the freezer.</p>
    <a class="btn" href="/">Continue shopping</a>''')
swap('''    <details><summary>How do I cook them?</summary>''', '''    <details><summary>Can I send them as a gift?</summary><p>Yes, <a href="/gift">to new parents</a>, or anyone else in Milton Keynes.</p></details>
    <details><summary>How do I cook them?</summary>''')
swap('''.points li::before{''', '''.points a{color:inherit;text-underline-offset:3px}
.points li::before{''')
swap('''.meals{padding-bottom:''', '''
/* Sending a box to someone else (/?gift): class "gift" on <html> swaps the words, and hides the big boxes and subscribing. */
.gifted,.points .gifted{display:none}
.gift .usual,.gift .plans,.gift .temps,.gift .size:nth-child(n+3){display:none!important}
.gift h1 .gifted,.gift .how{display:block}
.gift .points .gifted{display:flex}
.gift .sizegrid{grid-template-columns:repeat(2,minmax(0,1fr))}
.how{margin-top:16px;color:var(--soft);font-size:.9375rem;text-wrap:pretty}
.how a{color:var(--ink);text-underline-offset:3px}

.meals{padding-bottom:''')
swap("document.documentElement.classList.add('ordered');try{", "document.documentElement.classList.add('ordered');if(/[?&]gift(=|&|$)/.test(location.search))document.documentElement.classList.add('gift');try{")
swap("var KEEP='mkfood-order',LAST='mkfood-last',count={},arrive='';", """var KEEP='mkfood-order',LAST='mkfood-last',count={},arrive='';
// GIFT is true on /?gift. The order then ends in ref-gift, so whoever packs it knows to write the card. It uses the place where a visitor's
// source already goes, so the orders page should need no change.
var GIFT=document.documentElement.classList.contains('gift');
if(GIFT){REF='gift'+(REF?'-'+REF:'');document.title='Dinners for new parents | MK Food'}""")
swap("function every(){return $('plan-sub')", "function every(){return !GIFT&&$('plan-sub')")
swap("buy.textContent=w?'Subscribe now':'Buy now';$('bar-buy').textContent=w?'Subscribe':'Buy now';", "buy.textContent=w?'Subscribe now':GIFT?'Send it':'Buy now';$('bar-buy').textContent=w?'Subscribe':GIFT?'Send it':'Buy now';")
swap("save(KEEP,{n:+r.value,", "save(KEEP,{gift:GIFT,n:+r.value,")
swap("    list.hidden=false;\n", "    list.hidden=false;\n    $('done-gift').hidden=!kept.gift;\n")
swap("if(!fits(kept,14))kept=null;", "if(!fits(kept,14)||!!kept.gift!==GIFT)kept=null;")
swap("(last?{n:last.n", "(last&&!GIFT?{n:last.n")

# 3. WARM AND CHILLED: 6 or 12. The live page lets one tap turn 24 or 48 meals warm, all at one door, to eat at once.
swap('''        </div>
      </fieldset>
      <details class="own" id="own">''', '''        </div>
        <p class="how" id="few" hidden>To eat that day, so 6 or 12 at a time.</p>
      </fieldset>
      <details class="own" id="own">''')
swap('''.temps{margin-top:10px}''', '''.temps{margin-top:10px}
.temps .how{margin-top:10px}
.size[hidden],.how[hidden]{display:none}
.sizegrid.few{grid-template-columns:repeat(2,minmax(0,1fr))}''')
swap("""  calendar();
  var r=picked()""", """  calendar();
  // Warm and chilled have to be eaten that day, so they come in boxes of up to FEW.
  var few=temp()!=='Frozen';
  if(few&&+picked().value>FEW){$('size-'+FEW).checked=true;scale(FEW)}
  sizes.forEach(function(x){x.parentNode.hidden=few&&+x.value>FEW});
  document.querySelector('.sizegrid').classList.toggle('few',few);$('few').hidden=!few;
  var r=picked()""")
swap("var KEEP='mkfood-order'", "var FEW=12,KEEP='mkfood-order'")

# 4. SATURDAYS. The live page takes orders for any day, three days ahead. This takes them for Saturdays, from the first one below.
#    Saturday is the night people who buy from a local cook name, and no MK Chess evening is on it. To change the day, change NODAY and the words.
#    Warm keeps the two hours Galen chose on 28 December, 12 to 1pm or 6 to 7pm. Chilled and frozen come between 5 and 7pm.
FIRST = '2027-01-09'
if SAT:
    swap("var LEAD=3,DAYS=14,CLOSED=['12-24','12-25','12-26','01-01'],NODAY=[];", "var LEAD=3,DAYS=6,FIRST='" + FIRST + "',CLOSED=['12-24','12-25','12-26','01-01'],NODAY=[0,1,2,3,4,5];")
    swap("// CLOSED = dates with no deliveries,", "// FIRST = nothing goes out before this date. CLOSED = dates with no deliveries,")
    swap("(LEAD, CLOSED, NODAY)", "(LEAD, FIRST, CLOSED, NODAY)")
    swap("var out=[],d=plus(today(),LEAD);", "var out=[],d=plus(today(),LEAD);if(d<FIRST)d=FIRST;")
    swap("<p>On the day you choose, anywhere in Milton Keynes. For warm meals, you pick the hour too.</p>", "<p>On the Saturday you choose, anywhere in Milton Keynes. For warm meals, you pick the hour. Chilled and frozen come between 5 and 7pm. Order by Wednesday.</p>")
    swap('<label class="row" id="at" hidden>', '<p class="row set usual" id="set"><span>Time</span><b>5 to 7pm</b></p>\n      <label class="row" id="at" hidden>')
    swap(".row[hidden]{display:none}", ".row[hidden]{display:none}\n.row.set{box-shadow:none;background:var(--ice)}\n.row.set::after{display:none}")
    swap("$('at').hidden=!hour();", "$('at').hidden=!hour();$('set').hidden=!!hour();")
    swap("say(kept.day)+(kept.time?', '+kept.time:'')+'.'", "say(kept.day)+', '+(kept.time||'5 to 7pm').replace(/ /g,'\\u00a0')+'.'")

# 5. WHAT A FRIEND SEES WHEN SOMEONE SENDS THE LINK. The card in WhatsApp says "High protein, low cost meals" today, picture and words.
#    share.jpg beside this script is the same picture with the new headline. ?v=2 makes apps fetch it again.
def every(old, new):
    global t
    assert old in t, old
    t = t.replace(old, new)
swap('<title>MK Food | High-protein meals, delivered in Milton Keynes</title>', '<title>MK Food | Homemade dinners, delivered in Milton Keynes</title>')
swap('content="MK Food: high protein, low cost meals"', 'content="Homemade dinners, cooked in MK"')
every('content="Warm, chilled or frozen meals with at least 38g of protein each, from £4.27 a meal. Free delivery in Milton Keynes. 25% off your first order."',
    'content="Brought to your door in Milton Keynes, warm, chilled or frozen. Try six for £29.25 on your first order."')
every('https://mkfood.co.uk/share.jpg', 'https://mkfood.co.uk/share.jpg?v=2')
open(f, 'w', encoding='utf-8').write(t)
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'share.jpg'), 'share.jpg')

# 6. The address people share. Its own page, so WhatsApp and Facebook show what it is.
open('gift.html', 'w', encoding='utf-8').write('''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dinners for new parents | MK Food</title>
<meta name="description" content="Six frozen meals, brought to their door in Milton Keynes''' + (' on a Saturday' if SAT else '') + ''', with your message on a card.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://mkfood.co.uk/gift">
<meta property="og:title" content="Dinners for new parents">
<meta property="og:description" content="Six frozen meals, brought to their door in Milton Keynes''' + (' on a Saturday' if SAT else '') + ''', with your message on a card.">
<meta property="og:image" content="https://mkfood.co.uk/img/box.jpg">
<meta name="twitter:card" content="summary">
<!-- mkfood.co.uk/gift: opens the shop in its gift view, /?gift. -->
<script>location.replace('/?gift'+location.search.replace('?','&'))</script>
<noscript><meta http-equiv="refresh" content="0; url=/?gift"></noscript>
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
</head>
<body><p><a href="/?gift">Dinners for new parents</a></p></body>
</html>
''')
print('done')
