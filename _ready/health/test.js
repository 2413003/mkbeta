// MK Health as one page: every way to be seen, at 390 and 1280px, light and dark, on New Year's Eve, New Year's Day and an ordinary Tuesday, with a finger, a keyboard and no JavaScript.
// In mkhealth, with this index.html in place: python3 -I -m http.server 8793 & then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]. Prints "clean", or what is wrong. Nothing is rung, sent or opened.
const {chromium}=require('playwright');let n=0;const bad=m=>{n++;console.log(m)},dir=process.argv[2],U='http://127.0.0.1:8793/';
const ROWS={
 'd-gp':[/ring again or go in[\s\S]*assess it today[\s\S]*act on it today[\s\S]*not always an appointment[\s\S]*Surgery shut\? Call 111/,['england.nhs.uk/long-read/you-and-your-general-practice-english/','tel:111']],
 'd-pharmacy':[/Ring first[\s\S]*Earache, 1 to 17[\s\S]*women 16 to 64[\s\S]*Outside these ages, call 111/,['find-a-pharmacy','tel:111','nhs.uk/conditions/earache/','nhs.uk/conditions/urinary-tract-infections-utis/']],
 'd-utc':[/ring first\. It has no X-ray/,['tel:01908303030','MK6+5NG']],
 'd-ae':[/A&E, for an X-ray[\s\S]*how busy/,['edwaitingtimes.mkuh.nhs.uk/Home/IndexCorp/','UsageMode=Paeds','MK6+5LD']],
 'd-tooth':[/111 can find you an urgent one[\s\S]*go to A&E/,['tel:111','find-a-dentist']],
 'd-mind':[/111, then option 2/,['tel:111','tel:116123','sms:85258']],
 'd-111':[/who can see you/,['tel:111','111.nhs.uk']]};
(async()=>{const b=await chromium.launch();
for(const w of [390,1280])for(const [name,now,scheme] of [['eve','2026-12-31T09:00:00Z','light'],['newyear','2027-01-01T00:30:00Z','dark'],['tue','2027-01-12T08:05:00Z','light']]){
 const tag=`${w}-${name}`,c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,colorScheme:scheme,timezoneId:'America/New_York',deviceScaleFactor:1});
 await c.route('**/*',r=>{const u=r.request().url();return u.startsWith(U)||/fonts\.g/.test(u)?r.continue():(bad(tag+' OUT '+u),r.abort())});
 const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad(tag+' ERR '+e.message));await p.clock.setFixedTime(new Date(now));
 const shot=async x=>dir&&p.screenshot({path:`${dir}/${tag}-${x}.png`,fullPage:x==='all'});
 await p.goto(U);await p.waitForTimeout(500);await shot('home');
 const body=await p.innerText('body');for(const x of ['suspected broken','no appointment needed','Health A to Z','undefined'])if(body.includes(x))bad(`${tag} still says ${x}`);
 const words=body.trim().split(/\s+/).length;if(words>200)bad(`${tag} ${words} words before a tap`);
 const d=p.locator('#day'),t=await d.textContent();
 if(name==='tue'?await d.isVisible():!(name==='eve'?/shut tomorrow/:/^New Year’s Day\. GP surgeries are shut/).test(t))bad(tag+' day note: '+t);
 if(await p.locator('.risk a').getAttribute('href')!=='tel:999')bad(tag+' 999');
 const r=await p.locator('.risk').boundingBox();if(r.y+r.height>(w===390?664:900))bad(tag+' 999 below the first screen');
 if((await p.locator('.door').evaluateAll(a=>a.map(x=>x.id))).join()!==Object.keys(ROWS).join())bad(tag+' rows');
 for(const [id,[say,links]] of Object.entries(ROWS)){
  const row=p.locator('#'+id);await row.locator('summary').click();
  if(await p.locator('.door[open]').count()!==1||!(await row.evaluate(e=>e.open)))bad(`${tag} ${id} did not open alone`);
  if(!say.test(await row.innerText()))bad(`${tag} ${id} says ${await row.innerText()}`);
  const h=(await row.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))).join(' ');for(const x of links)if(!h.includes(x))bad(`${tag} ${id} lacks ${x}`);
  const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${tag} ${id} sideways ${o}`);
  const small=await row.locator('a,summary').evaluateAll(a=>a.map(e=>[e.textContent.trim(),Math.round(e.getBoundingClientRect().height)]).filter(x=>x[1]<36));if(small.length)bad(`${tag} ${id} small ${JSON.stringify(small)}`);
  if(name!=='tue'){await row.scrollIntoViewIfNeeded();await p.waitForTimeout(250);await shot(id);}
 }
 // a link to one row opens it, an old link to a condition or section does no harm
 for(const h of ['d-ae','earache','mental-health']){await p.goto('about:blank');await p.goto(U+'#'+h);await p.waitForTimeout(300);const o=await p.locator('.door[open]').evaluateAll(a=>a.map(x=>x.id).join());if(o!==(h==='d-ae'?h:''))bad(`${tag} #${h} opened "${o}"`);}
 // keyboard: skip link, logo, 111, 999, then the first row
 await p.goto('about:blank');await p.goto(U);for(let i=0;i<(name==='tue'?5:6);i++)await p.keyboard.press('Tab');await p.keyboard.press('Enter');if(!(await p.locator('#d-gp').evaluate(e=>e.open)))bad(tag+' keyboard');
 await c.close();
}
const c=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),p=await c.newPage();await p.goto(U);await p.locator('#d-utc summary').click();if(!(await p.locator('#d-utc a[href="tel:01908303030"]').isVisible()))bad('no JavaScript');
if(!n)console.log('clean');await b.close()})()
