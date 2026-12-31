// MK Chess after schools.py: a head asks for a club, a newcomer reads Home, someone joins, and a parent asks if they can leave a child, at 390 and 1280px.
// In mkchess-site: python3 -I -m http.server 8801 --bind 127.0.0.1 & then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]
// Prints "clean", or what is wrong. PORT=8802 tests another copy. Nothing is really sent: formsubmit.co is answered inside the test browser.
const {chromium}=require('playwright');let n=0;const bad=m=>{n++;console.log(m)},dir=process.argv[2],port=process.env.PORT||8801;
const U=`http://127.0.0.1:${port}/`;
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]){
 const start=async(now,reply)=>{const c=await b.newContext({viewport:{width:w,height:w===390?844:900},isMobile:w===390,hasTouch:w===390,timezoneId:'Europe/London'});const sent=[];
  await c.route('**/*',r=>{const u=r.request().url();
   if(/formsubmit\.co/.test(u)){sent.push(JSON.parse(r.request().postData()));const x=reply||{status:200,body:'{"success":"true","message":"ok"}'};return x==='down'?r.abort():r.fulfill({contentType:'application/json',...x})}
   return u.startsWith(U)||/fonts\.g/.test(u)?r.continue():r.abort()});
  const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>bad(w+' ERR '+e.message));if(now){await p.clock.install({time:new Date(now)})}
  p.sent=sent;p.shot=async(x,full)=>{if(dir)await p.screenshot({path:`${dir}/${w}-${x}.png`,fullPage:!!full})};
  p.wide=async x=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${w} ${x} sideways ${o}`)};return p};
 // ---- a head reads the page and asks
 let p=await start();await p.goto(U+'schools/?utm_source=letter');await p.waitForTimeout(500);await p.wide('schools');
 await p.evaluate(()=>document.querySelectorAll('img').forEach(i=>i.loading='eager'));await p.waitForTimeout(500);await p.shot('schools',true);
 const t=await p.innerText('main');for(const x of ['MK Chess runs school','optional','Write my email'])if(t.includes(x))bad(w+' still says '+x);
 for(const f of await p.locator('.mkp-faq details').all()){await f.locator('summary').click();if(!(await f.evaluate(e=>e.open)))bad(w+' question stays shut')}
 await p.locator('.mkp-faq').scrollIntoViewIfNeeded();await p.shot('questions');
 for(const h of await p.locator('main a[href]').evaluateAll(a=>a.map(x=>x.href)))if(h.startsWith(U)){const r=await p.request.get(h.split('#')[0]).catch(()=>null);if(!r||!r.ok())bad(w+' dead link '+h)}
 await p.locator('.mkp-next .primary').click();await p.waitForTimeout(700);
 const send=p.locator('.mks-send'),err=p.locator('#mks-err');
 await send.click();if(!/school’s name/.test(await err.innerText()))bad(w+' no school');
 await p.fill('#mks-school','  Test   Primary & Nursery ');if(await err.isVisible())bad(w+' the mistake stays after typing');
 await send.click();if(!/your name/.test(await err.innerText()))bad(w+' no name');
 await p.fill('#mks-name','A Head');await send.click();if(!/so we can reply/.test(await err.innerText()))bad(w+' no email');
 await p.fill('#mks-email','head@school');await send.click();if(!/Check your email/.test(await err.innerText()))bad(w+' wrong email');await p.shot('mistake');
 if(p.sent.length)bad(w+' sent too early');
 await p.fill('#mks-email','head@school.example');await p.keyboard.press('Enter');await p.waitForSelector('#mks-done:not([hidden])');await p.waitForTimeout(200);await p.shot('sent');
 const m=p.sent[0];if(p.sent.length!==1||m.email!=='head@school.example'||m.kind!=='school'||m._subject!=='School chess club: Test Primary & Nursery'||!/Name: A Head/.test(m.message)||!/Ref: letter/.test(m.message))bad(w+' message '+JSON.stringify(p.sent));
 if(!/We’ll reply to head@school\.example/.test(await p.innerText('#mks-done'))||await p.locator('#mks-form').isVisible())bad(w+' thank you');
 // ---- when it can't send
 for(const [name,reply] of [['down','down'],['500',{status:500,body:'{}'}],['refused',{status:200,body:'{"success":"false","message":"Rate limit"}'}]]){
  p=await start(null,reply);await p.goto(U+'schools/#enquire');await p.evaluate(()=>{document.getElementById('mks-school').value='Test \ud83d Primary'});await p.fill('#mks-name','A Head');await p.fill('#mks-email','h@s.example');
  await p.locator('.mks-send').click();await p.waitForSelector('#mks-after:not([hidden])');if(!/didn’t send.*@/.test(await p.innerText('#mks-after p')))bad(w+' '+name);
  if(await p.locator('.mks-send').isDisabled()||(await p.innerText('.mks-send'))!=='Send')bad(w+' cannot retry '+name);
  if(await p.locator('#mks-after a').isVisible())bad(w+' half an emoji made a link');
  await p.fill('#mks-school','Test Primary');if(await p.locator('#mks-after').isVisible())bad(w+' old message stays '+name);
  await p.locator('.mks-send').click();await p.waitForSelector('#mks-after:not([hidden])');const h=await p.getAttribute('#mks-after a','href');if(!/^mailto:.+@.+Test%20Primary/.test(h))bad(w+' mail '+h);
  await p.locator('#mks-after button').click();await p.waitForTimeout(150);if((await p.innerText('#mks-after button'))!=='Copied')bad(w+' copy '+name);
  if(name==='down'){await p.locator('#mks-after').scrollIntoViewIfNeeded();await p.shot('failed')}await p.wide(name)}
 p=await start(null,{status:200,body:'{"success":"false","message":"This form needs Activation. We\'ve sent you an email."}'});await p.goto(U+'schools/');
 await p.fill('#mks-school','T');await p.fill('#mks-name','H');await p.fill('#mks-email','h@s.example');await p.locator('.mks-send').click();await p.waitForSelector('#mks-done:not([hidden])').catch(()=>bad(w+' held for activation'));
 // ---- Home, today and later, then the old school addresses
 const D={'2026-12-24T18:00:00Z':['Learn Chess','CANCELLED','Wed 6 January','Thurs 14 January'],'2027-01-02T10:00:00Z':['Fri 29 January','Wed 6 January','Thurs 14 January'],'2027-03-15T10:00:00Z':['Fri 26 March','Wed 7 April','Thurs 8 April']};
 for(const [now,want] of Object.entries(D)){p=await start(now);await p.goto(U);await p.clock.runFor(2500);const s=await p.innerText('#upcomingsessions1');
  for(const x of [...want,'Unity Place, Central MK','Bletchley, by the station','National Badminton Centre'])if(s.split(x).length!==2)bad(`${w} ${now.slice(0,10)} ${x} x${s.split(x).length-1}`);
  if(!/any time before 6:45\. Your first visit is free/.test(await p.innerText('.mk-first')))bad(w+' first time');await p.wide('home '+now);await p.shot('home-'+now.slice(0,10));
  if(now.startsWith('2027-01'))for(const [id,go] of [['text105','unity-place'],['text116','bletchley'],['text132','nextevent']])if((await p.getAttribute(`#${id} a`,'href'))!=='#'+go)bad(w+' '+id+' opens the wrong evening');}
 for(const old of ['#school-chess-club','#school-clubs']){p=await start();await p.goto(U+old);await p.waitForURL('**/schools/').catch(()=>bad(w+' '+old+' stays'));}
 p=await start();await p.goto(U);await p.waitForTimeout(800);const l=p.locator('a:visible',{hasText:'Chess club for your school'});if(await l.count()!==1)bad(w+' footer link x'+await l.count());else{await l.scrollIntoViewIfNeeded();await p.shot('footer');await l.click();await p.waitForURL('**/schools/').catch(()=>bad(w+' footer link'))}
 // ---- someone has just joined: three evenings with places, never a cancelled one, and nothing broken without the dates
 const S={'2027-01-02T10:00:00Z':['Wednesday 6 January','Thursday 14 January','Friday 29 January'],'2027-03-20T10:00:00Z':['Friday 26 March','Wednesday 7 April','Thursday 8 April'],'2027-12-20T10:00:00Z':['Wednesday 5 January','Thursday 13 January','Friday 28 January'],'2027-01-06T18:30:00Z':['Wednesday 6 January','Thursday 14 January','Friday 29 January']};
 for(const page of ['#thankyoumembership','#thankyoupro'])for(const [now,want] of Object.entries(S)){p=await start(now);await p.goto(U+page);await p.clock.runFor(1500);const box=p.locator('.mk-soon:visible');await box.waitFor().catch(()=>bad(w+' no evenings '+page));
  const got=await box.locator('a b').allInnerTexts();if(got.join()!==want.join())bad(w+' '+page+' '+now+' '+got);if(!/6:00–7:30pm, South Central Institute of Technology, MK3 6DR/.test(await box.innerText()))bad(w+' no place '+page);
  if((await box.locator('a').first().evaluate(a=>a.href))!==U+(/^Friday/.test(S[now][0])?'unity-place/':'bletchley/'))bad(w+' evening opens the wrong page');await p.wide(page);if(now.startsWith('2027-01-02'))await p.shot('joined'+page.slice(9),true);}
 p=await start('2027-01-02T10:00:00Z');await p.goto(U+'#coaching');await p.clock.runFor(1500);await p.getByText('Ongoing',{exact:true}).locator('visible=true').first().click();await p.clock.runFor(500);await p.locator('a:visible',{hasText:'Get Pro'}).first().click();await p.clock.runFor(1500);if(!/£\s*9\.99/.test(await p.innerText('#membership-section')))bad(w+' Pro button does not open the plans');
 p=await start('2027-01-02T10:00:00Z');await p.route('**/sessions.js*',r=>r.abort());await p.goto(U+'#thankyoumembership');await p.clock.runFor(1500);if(await p.locator('.mk-soon:visible').count())bad(w+' empty box without the dates');
 // ---- a parent who wants to leave a child: every venue's page answers, and all say the same as Safety
 p=await start('2027-01-02T10:00:00Z');await p.goto(U);const safety=await p.evaluate(()=>/Safeguarding Juniors<\/h2><p>([^<]*)/.exec(document.documentElement.innerHTML)[1]),young=/Under 14s need an adult/.test(safety);
 if(!young&&safety!=='Under 16s can be dropped off at all-ages sessions, except Bletchley.')bad(w+' Safety: '+safety);if(young===await p.evaluate(()=>/<li>Drop off juniors/.test(document.documentElement.innerHTML)))bad(w+' the plan sells leaving a child');
 for(const [v,want] of [['bletchley',/^No\. A parent or guardian needs to stay/],['national-badminton-centre',young?/^From 14, yes: sign them in.*only one host.*Under 14s need an adult with them\.$/:/^Yes: sign them in, with your phone number and who’s taking them home\. They leave only with that person\.$/],['unity-place',young?/^From 14, yes: sign/:/^Yes: sign them in/]]){
  await p.goto(U+v+'/');const q=p.locator('.mkp-faq details',{hasText:'Can I drop off under-16s?'});if(await q.count()!==1){bad(w+' '+v+' does not say if a child can be left');continue}await q.locator('summary').click();const a=(await q.locator('p').innerText()).trim();if(!want.test(a))bad(w+' '+v+' says: '+a);await p.wide(v);await q.scrollIntoViewIfNeeded();await p.shot('leave-'+v)}
 p=await start();await p.goto(U+'privacy/');if(!/companies that run [^.]*forms/.test(await p.innerText('main')))bad(w+' privacy');await p.wide('privacy');
}
await b.close();console.log(n?n+' wrong':'clean')})();
