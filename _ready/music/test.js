// MK Music after together.patch: finding a session, asking for someone to go with, asking for a teacher, and the map. Nothing is really sent.
// In mkmusic-site, after the patch: python3 -I -m http.server 8795 & then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]. Prints "clean", or what is wrong.
const {chromium}=require('playwright');const out=[],bad=m=>out.push(m),B='http://127.0.0.1:8795/',P=process.argv[2];
(async()=>{const b=await chromium.launch();
for(const w of [390,1280])for(const now of ['2026-12-24T13:00:00Z','2027-01-14T18:00:00Z']){
 const jan=now>'2027',tag=`${w} ${jan?'14 Jan':'24 Dec'}`,c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,timezoneId:'Europe/London',reducedMotion:'reduce'}),p=await c.newPage(),sent=[];let down=false;
 await p.clock.install({time:new Date(now)});p.on('pageerror',e=>bad(tag+' ERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/status of 500/.test(m.text()))bad(tag+' CON '+m.text())});
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(B))return r.continue();if(/^https:\/\/formsubmit\.co\//.test(u)){if(down)return r.fulfill({status:500,body:'{}'});sent.push(r.request().postDataJSON());return r.fulfill({json:{success:'true'}})}bad(tag+' OUT '+u);return r.abort()});
 const go=async u=>{await p.goto('about:blank');await p.goto(B+u);await p.waitForLoadState('load');await p.clock.runFor(400);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${tag} ${u} sideways ${o}`)};
 const has=async(sel,re,what)=>{const t=(await p.innerText(sel)).replace(/\s+/g,' ');if(!re.test(t))bad(`${tag} ${what}: ${t.slice(0,160)}`)};const shot=async n=>{if(P&&!jan)await p.screenshot({path:`${P}/${w}-${n}.png`})};
 // no page still promises a jam or a teacher MK doesn't have
 for(const u of ['','jams/','lessons/','live/','teach/']){await go(u);const t=await p.innerText('body')+await p.content();for(const x of ['first jam has a date','Join the first jam','first dates now','Find a teacher','see the teacher and the price','are DBS checked','match you with people'])if(t.includes(x))bad(`${tag} ${u} still says ${x}`)}
 // front page to the form
 await go('');await has('#soon',jan?/Today, 8:30pm Acoustic session The Galleon/:/Sun 27 Dec, 12:30pm Acoustic session Vaults Bar/,'soon');await shot('home');
 await p.locator('.hero .key.black').click();await p.waitForURL('**/jams/');await p.goBack();await p.getByRole('link',{name:'Find me someone'}).click();await p.waitForURL('**/jams/#with');await p.clock.runFor(400);
 // jams
 await go('jams/');if(await p.locator('#regular li').first().innerText().then(t=>!/Vaults Bar[\s\S]*Free/.test(t)))bad(tag+' first row');
 for(const h of await p.locator('#regular a,#joinin a').evaluateAll(a=>a.map(x=>x.href)))if(!/^https:\/\//.test(h))bad(tag+' link '+h);
 if(!jan)await has('#joinin',/Boxing Day open mic/,'coming up');await shot('jams');
 await p.getByRole('button',{name:'Find me someone'}).click();await p.clock.runFor(300);if(sent.length)bad(tag+' empty form sent');if(await p.locator('form .err:visible').count()!==3)bad(tag+' errors '+await p.locator('form .err:visible').count());
 await p.locator('label:has-text("Sundays, Vaults Bar")').click();await p.fill('#name','Test');await p.fill('#email','not an email');await p.getByRole('button',{name:'Find me someone'}).click();if(sent.length)bad(tag+' bad email sent');
 await p.fill('#email','test@example.com');down=true;await p.getByRole('button',{name:'Find me someone'}).click();await p.locator('#after:visible').waitFor();await has('#after',/didn’t send/,'failure');down=false;
 await shot('form');await p.getByRole('button',{name:'Find me someone'}).click();await p.getByRole('heading',{name:'Sent.'}).waitFor();await has('#with',/if someone else picks it too\. If you don’t hear from us, nobody has yet/,'done');await shot('sent');
 const m=sent[0];if(sent.length!==1||m._subject!=='Go with someone: Vaults Bar, Sundays, 12:30pm'||!/can share my first name and email address/.test(m.message)||!/Name: Test/.test(m.message)||m.email!=='test@example.com')bad(tag+' message '+JSON.stringify(sent));
 // lessons: a real workshop for some instruments, none for others
 await go('lessons/?i=ukulele');if(!jan||now<'2027-01-17')await has('#now',/17 Jan, 10am Ukulele for beginners The Stables.*£40/,'ukulele');await shot('lessons');
 await p.locator('.strip label:has-text("Piano")').click();if(await p.locator('#now').isVisible())bad(tag+' piano shows a workshop');
 for(const [i,re] of [['Drums',/Latin percussion|Cajon/],['Guitar',/Blues guitar/],['Singing',/Singing lead vocals/],['Saxophone',/Saxophone/]]){await p.locator(`.strip label:has-text("${i}")`).click();if(i==='Drums'&&jan)continue;await has('#now',re,i)}
 await p.locator('label:has-text("My child")').click();await has('#dbs',/Only DBS-checked teachers for under-18s/,'dbs');await p.fill('[name=age]','9');await p.selectOption('[name=square]',{index:5});await p.fill('#name','Test');await p.fill('#email','test@example.com');
 await p.getByRole('button',{name:'Ask for a teacher'}).click();await p.getByRole('heading',{name:'Sent.'}).waitFor();await has('main',/If we find a teacher near you.*Please don’t wait for us/,'lesson done');if(sent.length!==2||!/For: My child, 9/.test(sent[1].message))bad(tag+' lesson '+JSON.stringify(sent[1]));
 // live: two venues can share a square, and old links still work
 for(const [at,re,not] of [['york',/Showing York House and Vaults Bar/,/Craufurd/],['nine',/Showing Unit Nine and The Galleon/,/Craufurd/],['crauf',/Showing The Craufurd Arms/,/Vaults Bar/]]){await go('live/?at='+at);await has('#venue',re,at);if(not.test(await p.innerText('#list')))bad(tag+' '+at+' shows others')}
 await p.getByRole('button',{name:'Show every venue'}).click();if(await p.locator('#venue').isVisible())bad(tag+' venue stuck');await go('live/?show=play');await has('#list',/Acoustic session/,'join in');await shot('live');
 const twice=(await p.locator('#list li').allInnerTexts());if(!twice.length)bad(tag+' empty list');
 // teach
 await go('teach/');await has('main',/put you in touch/,'teach');await c.close()}
await b.close();console.log(out.length?out.join('\n'):'clean')})();
