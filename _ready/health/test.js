// MK Health after today.patch: every way to be seen, at 390 and 1280px, light and dark, on Christmas Eve, Christmas Day and an ordinary Tuesday.
// In mkhealth, after git apply: python3 -I -m http.server 8793 & then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]. Prints "clean", or what is wrong. Takes about two minutes; ONLY=390-eve runs one part.
const {chromium}=require('playwright');let n=0;const bad=m=>{n++;console.log(m)},dir=process.argv[2],only=process.env.ONLY||'';
const U='http://127.0.0.1:8793/';
const DOORS={'d-pharmacy':['find-a-pharmacy','tel:111'],'d-utc':['tel:01908303030','MK6+5NG'],'d-ae':['edwaitingtimes.mkuh.nhs.uk/Home/IndexCorp/','UsageMode=Paeds','MK6+5LD'],'d-tooth':['tel:111','find-a-dentist'],'d-mind':['tel:111','#mental-health'],'d-111':['tel:111','111.nhs.uk']};
(async()=>{const b=await chromium.launch();
for(const w of [390,1280])for(const [name,now,scheme] of [['eve','2026-12-24T09:00:00Z','light'],['xmas','2026-12-25T00:30:00Z','dark'],['tue','2027-01-12T08:05:00Z','light']]){
 const tag=`${w}-${name}`;if(!tag.includes(only))continue;const c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,colorScheme:scheme,timezoneId:'America/New_York'});
 await c.route('**/*',r=>r.request().url().startsWith(U)?r.continue():/fonts\.g/.test(r.request().url())?r.continue():(bad(tag+' OUT '+r.request().url()),r.abort()));
 const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad(tag+' ERR '+e.message));await p.clock.setFixedTime(new Date(now));
 const shot=async n=>dir&&p.screenshot({path:`${dir}/${tag}-${n}.png`});
 const wide=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${tag} ${n} sideways ${o}`)};
 await p.goto(U);await p.waitForTimeout(500);await wide('home');await shot('home');
 const body=await p.innerText('body');
 for(const x of ['suspected broken','no appointment needed','Health A to Z'])if(body.includes(x))bad(tag+' still says '+x);
 const d=p.locator('#day'),t=await d.textContent();
 if(name==='tue'?await d.isVisible():!(name==='eve'?/shut tomorrow/:/^Christmas Day\./).test(t))bad(tag+' day note: '+t);
 if(await p.locator('.risk a').getAttribute('href')!=='tel:999')bad(tag+' 999');
 const r=await p.locator('.risk').boundingBox();if(r.y+r.height>(w===390?786:900))bad(tag+' 999 below the first screen');
 for(const [id,want] of Object.entries(DOORS)){
  await p.locator(`#${id} summary`).click();if(!(await p.locator(`#${id}`).evaluate(e=>e.open)))bad(tag+' shut '+id);
  if(await p.locator('.door[open]').count()!==1)bad(tag+' more than one row open');
  const h=(await p.locator(`#${id} a`).evaluateAll(a=>a.map(x=>x.getAttribute('href')))).join(' ');for(const x of want)if(!h.includes(x))bad(`${tag} ${id} lacks ${x}`);
  await wide(id);if(name!=='tue'){await p.locator(`#${id}`).scrollIntoViewIfNeeded();await shot(id);}
 }
 const utc=await p.locator('#d-utc').textContent();if(!/ring first/.test(utc)||!/no X-ray/.test(utc))bad(tag+' utc '+utc);
 // a parent taps Earache, reads who can treat it, and closes
 await p.locator('#d-pharmacy summary').click();await p.locator('#d-pharmacy a[href="#earache"]').click();await p.waitForSelector('#ov:not([hidden])');await p.waitForTimeout(400);
 const s=await p.innerText('#sh-b');if(!/A pharmacist can treat this[\s\S]*aged 1 to 17[\s\S]*Ring first[\s\S]*Symptoms/.test(s))bad(tag+' earache order');await shot('earache');await wide('earache');
 await p.keyboard.press('Escape');await p.waitForTimeout(150);if(await p.locator('#ov').isVisible())bad(tag+' sheet stuck');
 // every condition has a pharmacist first or later, 111 with its urgent box and 999 with its red one
 for(const id of await p.locator('#azgrid a').evaluateAll(a=>a.map(x=>x.getAttribute('href').slice(1)))){
  await p.goto(U+'#'+id);await p.waitForSelector('#ov:not([hidden])');
  const k=await p.evaluate(()=>[document.querySelectorAll('#sh-b .box a[href*="find-a-pharmacy"]').length,[...document.querySelectorAll('#sh-b .box.u')].every(b=>b.querySelector('.acts a')),[...document.querySelectorAll('#sh-b .box.e')].every(b=>b.querySelector('a[href="tel:999"]'))]);
  if(k[0]!==1||!k[1]||!k[2])bad(`${tag} ${id} ${k}`);
 }
 // a twisted ankle that might be broken goes to A&E, not the centre with no X-ray
 await p.goto(U+'#sprains');await p.waitForSelector('#ov:not([hidden])');if(!/no X-ray/.test(await p.innerText('#sh-b .box.u')))bad(tag+' sprains');
 await p.locator('#sh-b .box.u').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await shot('sprains');
 await p.locator('#sh-b a[href="#d-ae"]').click();await p.waitForTimeout(900);if(await p.locator('#ov').isVisible()||!(await p.locator('#d-ae').evaluate(e=>e.open)))bad(tag+' sprains to A&E');
 const y=(await p.locator('#d-ae').boundingBox()).y;if(y<0||y>800)bad(tag+' A&E row off screen '+y);
 // search
 for(const [q,want] of [['walk-in','d-utc'],['fracture','d-ae'],['tooth','d-tooth'],['chemist','d-pharmacy']]){
  await p.goto('about:blank');await p.goto(U);await p.fill('#q',q);await p.waitForSelector('.r');const n=await p.locator('.r').count();let ok=false;
  for(let i=0;i<n;i++){const x=await p.locator('.r').nth(i).innerText();if({'d-utc':/Urgent treatment/,'d-ae':/A&E/,'d-tooth':/Toothache/,'d-pharmacy':/^Pharmacist/}[want].test(x)){await p.locator('.r').nth(i).click();ok=true;break}}
  await p.waitForTimeout(700);if(!ok||!(await p.locator('#'+want).evaluate(e=>e.open)))bad(`${tag} search ${q}`);
 }
 await p.goto('about:blank');await p.goto(U);await p.fill('#q','iCaSH');await p.waitForSelector('.r');await p.locator('.r').first().click();await p.waitForTimeout(700);if(!(await p.locator('#s-icash').isVisible()))bad(tag+' icash');
 if(w===390)for(const x of ['mental-health','care','a-z','top']){await p.locator(`.tabs a[href="#${x}"]`).click();await p.waitForTimeout(900);if(await p.locator('.tabs a[aria-current]').getAttribute('data-s')!==x)bad(tag+' tab '+x);}
 const small=await p.evaluate(()=>[...document.querySelectorAll('a,button,summary')].filter(e=>e.offsetParent&&!e.closest('.day,.skip')).map(e=>[e.textContent.trim().slice(0,30),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<36));if(small.length)bad(tag+' small targets '+JSON.stringify(small));
 await c.close();
}
// without JavaScript the ways to be seen still open
const c=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),p=await c.newPage();await p.goto(U);await p.locator('#d-utc summary').click();if(!(await p.locator('#d-utc a[href="tel:01908303030"]').isVisible()))bad('no JavaScript');
if(!n)console.log('clean');await b.close()})()
