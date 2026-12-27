// MK Food after box.py: someone buying for themselves, and someone sending a box to new parents, from the first tap to "Your order is in".
// Phone and computer size. Stripe is answered inside the browser, so nothing is ever bought.
// In mkfood, after running box.py: python3 -I -m http.server 8792 & then: NO_PROXY=127.0.0.1 node test.js [http://127.0.0.1:8792]
// Prints "clean", or what is wrong. Pictures go to /tmp/mkfood-shots.
const {chromium}=require('playwright');const at=process.argv[2]||'http://127.0.0.1:8792',dir='/tmp/mkfood-shots';
require('fs').mkdirSync(dir,{recursive:true});
const out=[],bad=(m)=>out.push(m);
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]){
  const fresh=async(now='2026-12-29T10:00:00Z')=>{
    const c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,timezoneId:'Europe/London'});
    const p=await c.newPage(),seen=[];await p.clock.install({time:new Date(now)});
    p.on('pageerror',e=>bad(w+' error '+e.message));
    p.on('console',m=>{if(m.type()==='error')bad(w+' console '+m.text())});
    await c.route('**/*',r=>{const u=r.request().url();
      if(u.startsWith(at)){const x=new URL(u);return x.pathname==='/gift'?r.continue({url:at+'/gift.html'+x.search}):r.continue()}
      if(u.startsWith('https://buy.stripe.com/')){seen.push(u);return r.fulfill({contentType:'text/html',body:'<p>checkout</p>'})}
      bad(w+' went to '+u);return r.abort()});
    return {c,p,seen}};
  const wide=async(p,n)=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${w} ${n} scrolls sideways by ${o}`)};
  const shot=(p,n,full)=>p.screenshot({path:`${dir}/${w}-${n}.png`,fullPage:!!full});
  const see=async(p,n,yes,no=[])=>{const t=(await p.innerText('body')).replace(/\s+/g,' ');for(const x of yes)if(!t.includes(x))bad(`${w} ${n} misses "${x}"`);for(const x of no)if(t.includes(x))bad(`${w} ${n} still shows "${x}"`)};
  const pay=async(p,seen,want)=>{await p.locator('#buy').click();await p.waitForURL('https://buy.stripe.com/**');const u=decodeURIComponent(seen.pop()||'');for(const x of want)if(!u.includes(x))bad(`${w} checkout misses ${x}: ${u}`);return u};
  const SIX='8x2cN50hae9W73fffl48003',TWELVE='8x214nbZSe9W2MZ1ov48004';

  // For themselves: six meals first, and nothing about gifts beyond the line in Help.
  let {c,p,seen}=await fresh();
  await p.goto(at+'/');await p.waitForTimeout(400);await wide(p,'home');await shot(p,'home');
  await see(p,'home',['Homemade dinners,','cooked in MK','38g+ protein in every meal','Free delivery on Saturdays, 5 to 7pm','6 meals','£29.25','Food hygiene rating 4 out of 5','Can I send them as a gift?','Subscribe'],['Dinners for new parents','Delivery notes','message on a card','Send it','low cost']);
  if(await p.innerText('#mix')!=='1 of each dish')bad(w+' mix '+await p.innerText('#mix'));
  let u=await pay(p,seen,[SIX,'6meals-Chilli1-Bolognese1-Tikka1-ChowMein1-Mushroom1-PastaBake1-Day20270109','prefilled_promo_code=FIRST25']);
  if(/Gift/.test(u))bad(w+' own order marked as a gift');
  await p.goto(at+'/?order=cs_test_abc');await p.waitForTimeout(300);
  await see(p,'own thanks',['Thank you. Your order is in.','6 meals, £29.25 paid.','Arrives Saturday 9'],['Tell them']);
  await c.close();

  // As a gift: the shared address, the headline, two boxes, no subscription, where the address and message go, then the reminder.
  ({c,p,seen}=await fresh());
  await p.goto(at+'/gift?utm_source=friend');await p.waitForURL('**/?gift*');await p.waitForTimeout(400);await wide(p,'gift');await shot(p,'gift');await shot(p,'gift-full',true);
  await see(p,'gift',['Dinners for new parents','To their door on a Saturday, 5 to 7pm','With your message on a card','each feeds one','Ask about allergies first','give their address and put your message in Delivery notes','All six dishes have meat','Food hygiene rating 4 out of 5'],['Homemade dinners','cooked in MK','Subscribe & save 10%','One-time purchase']);
  if(await p.title()!=='Dinners for new parents | MK Food')bad(w+' gift title');
  for(const n of ['24','48'])if(await p.locator('.size:has(#size-'+n+')').isVisible())bad(w+' gift offers '+n);
  if(await p.innerText('#buy')!=='Send it')bad(w+' gift button '+await p.innerText('#buy'));
  await p.locator('.size:has(#size-12)').click();await p.selectOption('#day',{index:2});await wide(p,'gift 12');
  await p.locator('.how a').click();await p.waitForTimeout(500);if(!p.url().includes('gift'))bad(w+' allergies link leaves the gift');
  if(w===390){await p.waitForTimeout(500);if(!/12 meals, £51.75/.test(await p.innerText('#bar')))bad('bar '+await p.innerText('#bar'));if(await p.innerText('#bar-buy')!=='Send it')bad('bar button');await shot(p,'gift-bar')}
  await pay(p,seen,[TWELVE,'12meals-Chilli2-Bolognese2-Tikka2-ChowMein2-Mushroom2-PastaBake2-Day20270123-Gift-ref-friend']);
  // Back without paying: the gift is still there. Then on the ordinary page it isn't.
  await p.goto(at+'/?gift');await p.waitForTimeout(300);if(!await p.locator('#size-12').isChecked())bad(w+' gift box forgotten');
  await p.goto(at+'/');await p.waitForTimeout(300);if(!await p.locator('#size-6').isChecked())bad(w+' gift box shows on the ordinary page');
  await p.goto(at+'/?gift');await p.waitForTimeout(300);await pay(p,seen,[TWELVE,'-Gift']);
  await p.goto(at+'/?order=cs_live_abc');await p.waitForTimeout(300);await wide(p,'thanks');await shot(p,'gift-thanks');
  await see(p,'gift thanks',['Thank you. Your order is in.','12 meals, £51.75 paid.','Tell them it’s coming, so someone’s in and there’s room in the freezer.'],['Manage subscription Continue']);
  // A second gift from the same phone is full price, because the offer is once per household.
  await p.goto(at+'/?gift');await p.waitForTimeout(300);await see(p,'second gift',['£39'],['£29.25']);u=await pay(p,seen,[SIX,'-Gift']);if(/FIRST25/.test(u))bad(w+' second gift gets the first-order code');
  await c.close();

  // An unfinished box can't be sent, and the help link opens the gift.
  ({c,p,seen}=await fresh());
  await p.goto(at+'/?gift');await p.locator('#own summary').click();await p.locator('[data-dish=bake] .less').click();
  if(await p.innerText('#buy')!=='Choose 1 more meal')bad(w+' unfinished: '+await p.innerText('#buy'));await wide(p,'gift picks');
  await p.locator('[data-dish=tikka] .add').click();await pay(p,seen,['Tikka2','Mushroom1-Day','-Gift']);
  await p.goto(at+'/');await p.getByText('Can I send them as a gift?').click();await p.getByRole('link',{name:'to new parents'}).click();await p.waitForURL('**/?gift*');
  await c.close();
  // Saturdays only, none before 9 January. Order by Wednesday for that Saturday; from Thursday it's the one after. Never 26 December.
  for(const [now,first] of [['2026-12-25T18:30:00Z','9 January'],['2027-01-06T23:30:00Z','9 January'],['2027-01-07T00:30:00Z','16 January'],['2027-06-16T22:30:00Z','19 June'],['2027-06-16T23:30:00Z','26 June'],['2026-12-01T10:00:00Z','9 January'],['2027-12-20T10:00:00Z','8 January']]){
    ({c,p,seen}=await fresh(now));await p.goto(at+'/?gift');await p.waitForTimeout(150);
    const d=(await p.locator('#day option').allInnerTexts()).map(x=>x.replace(/\s+/g,' '));
    if(d.length!==6||d[0]!=='Sat '+first||d.some(x=>!/^Sat/.test(x)||x==='Sat 26 December'||x==='Sat 25 December'))bad(w+' at '+now+' days '+d.join());
    await c.close();
  }
  ({c,p,seen}=await fresh());await p.goto(at+'/');await p.getByText('When will my order arrive?').click();await see(p,'help',['On the Saturday you choose, between 5 and 7pm, anywhere in Milton Keynes. Order by Wednesday.']);await shot(p,'home-full',true);
  // A subscription starts on a Saturday too.
  await p.getByText('Subscribe & save 10%').click();await see(p,'subscribe',['First delivery','Then £35.10 every 4 weeks']);await wide(p,'subscribe');await pay(p,seen,['-Day20270109']);
  await c.close();
}
console.log(out.length?[...new Set(out)].join('\n'):'clean');await b.close()})();
