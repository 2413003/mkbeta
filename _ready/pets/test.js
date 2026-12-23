// MK Pets after estates.py: every request from first tap to "Sent", at 390 and 1280px, by night and by day. Nothing is really sent.
// In mkpets, after running estates.py: python3 -I -m http.server 8791 & then: NO_PROXY=127.0.0.1 node test.js. Prints "clean", or what is wrong.
// Pictures go to /tmp/mkpets-shots.
const {chromium}=require('playwright');const out=[];const bad=(m)=>{out.push(m);};
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]) for (const now of ['2026-12-23T21:00:00Z','2026-12-29T11:00:00Z']) {
 const c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,timezoneId:'Europe/London'});
 const p=await c.newPage();await p.clock.install({time:new Date(now)});
 const sent=[];p.on('pageerror',e=>bad('ERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/blocked|ERR_|status of 500/.test(m.text()))bad('CON '+m.text())});
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1'))return r.continue();if(/formsubmit/.test(u)){sent.push(r.request().postDataJSON());return r.fulfill({json:{success:'true'}})}bad('OUT '+u);return r.abort()});
 const day=now.includes('12-29');const tag=`${w}-${day?'day':'night'}`;
 const wide=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${tag} ${n} sideways ${o}`)};
 await p.goto('http://127.0.0.1:8791/');await p.waitForTimeout(600);await p.clock.runFor(1500);
 const body=await p.innerText('body');for(const x of ['Christmas','week’s free','Same two','Book a'])if(body.includes(x))bad(tag+' still says '+x);
 await wide('home');if(!day){await p.screenshot({path:`/tmp/mkpets-shots/${w}-home.png`});await p.locator('.ways').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/mkpets-shots/${w}-ways.png`});}
 // home visit
 await p.locator('a.tile[href="#home"]').click();await p.waitForSelector('#sheet[open]');await p.clock.runFor(500);
 if(!(await p.locator('#soon').isHidden()))bad(tag+' soon shows early');
 await p.locator('.bar .btn').click(); if(!(await p.locator('.bad').count()))bad(tag+' empty form accepted');
 await p.locator('label:has(input[name=visits][value="2"])').click();
 await p.fill('#f-from','2026-12-30');await p.fill('#f-to','2027-01-02');
 if(await p.locator('#soon').isHidden())bad(tag+' soon hidden for near date');
 const cost=await p.innerText('#cost');if(!/£104/.test(cost))bad(tag+' cost '+cost);
 const st=await p.innerText('#state');if(!/Not a booking/.test(st))bad(tag+' state '+st);
 if(!day)await p.screenshot({path:`/tmp/mkpets-shots/${w}-form.png`});
 await p.fill('#f-from','2027-03-01');await p.fill('#f-to','2027-03-04');if(!(await p.locator('#soon').isHidden()))bad(tag+' soon shown for March');
 await p.fill('#f-from','2026-12-30');await p.fill('#f-to','2027-01-02');
 await p.selectOption('#f-area','Broughton');await p.fill('#f-who','Test');await p.fill('#f-email','test@example.com');
 await p.locator('.bar .btn').click();await p.waitForSelector('.done');const done=await p.innerText('.done');
 if(!/email you if we start near you/.test(done))bad(tag+' done '+done);if(sent.length!==1||!/Area: Broughton/.test(sent[0].message))bad(tag+' not sent '+JSON.stringify(sent));
 if(!day)await p.screenshot({path:`/tmp/mkpets-shots/${w}-sent.png`});
 await p.locator('.done button.btn').click();await p.waitForSelector('#near');await p.clock.runFor(300);
 const v=await p.innerText('#sheet');if(day?!/Call your own vet/.test(v):!/Vets Now is open[\s\S]*No answer\? Ring your own vet/.test(v))bad(tag+' vets '+v.slice(0,200));
 if(!day)await p.screenshot({path:`/tmp/mkpets-shots/${w}-vets.png`});
 await p.locator('.x').click();await p.clock.runFor(300);await p.waitForTimeout(400);if(p.url().includes('#'))bad(tag+' url '+p.url());if(await p.locator('#sheet[open]').count())bad(tag+' sheet stuck');
 // walk
 await p.goto('about:blank');await p.goto('http://127.0.0.1:8791/#walk');await p.waitForSelector('#sheet[open]');await p.locator('label:has(input[value="30 minutes alone"])').click();await p.locator('label:has(input[value="Mon"])').click();await p.locator('label:has(input[value="Midday"])').click();await p.locator('label:has(input[value="Small"])').click();
 await p.fill('#f-email','test@example.com');await p.selectOption('#f-area','Broughton');await p.fill('#f-who','Test');await p.locator('.bar .btn').click();await p.waitForSelector('.done');if(sent.length!==2)bad(tag+' walk not sent');
 // join
 await p.goto('about:blank');await p.goto('http://127.0.0.1:8791/#join');await p.waitForSelector('#sheet[open]');const j=await p.innerText('#sheet');if(!/one of two on your own estate. Keep £10 of every £13/.test(j))bad('join '+j.slice(0,120));
 for(const x of ['Visit pets','Yes'])await p.locator(`label:has(input[value="${x}"])`).first().click();await p.locator('label:has(input[name=dbs][value="Yes"])').click();await p.selectOption('#f-area','Broughton');await p.locator('.bar .btn').click();await p.waitForSelector('.done');if(!/reply by email/.test(await p.innerText('.done')))bad('join done');
 // form service down: falls back to the person's own email
 await c.unroute('**/*');await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.fulfill({status:500,body:''}));
 await p.goto('about:blank');await p.goto('http://127.0.0.1:8791/#train');await p.waitForSelector('#sheet[open]');await p.locator('label:has(input[value="3 to 6 months"])').click();await p.locator('label:has(input[value="Weekends"])').click();await p.locator('.bar .btn').click();await p.waitForSelector('.done');if(!/Now press send/.test(await p.innerText('.done')))bad(tag+' fallback');
 await c.close();
}
// an estate that has opened
const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
await c.route('**/assets/js/data.js',async r=>{const x=await r.fetch();r.fulfill({response:x,body:(await x.text()).replace('OPEN = []',"OPEN = ['Broughton']")})});await c.route('https://formsubmit.co/**',r=>r.fulfill({json:{success:'true'}}));
await p.goto('http://127.0.0.1:8791/#home');await p.waitForSelector('#sheet[open]');await p.fill('#f-from','2099-01-01');await p.selectOption('#f-area','Broughton');
if(!/until you’ve met them/.test(await p.innerText('#state')))bad('open state');if(!/Now in Broughton/.test(await p.locator('#line').textContent()))bad('open line');
await p.selectOption('#f-area','Willen');if(!/not near you yet/.test(await p.innerText('#state')))bad('open state 2');
console.log(out.length?out.join('\n'):'clean');await b.close()})()
