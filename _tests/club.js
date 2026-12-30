/* MK Chess, would a school's parents like a club: whoever writes the message, then a parent from the link to sent, at 320, 390 and 1280px. */
const {chromium}=require('playwright-core');const fs=require('fs');
const errs=[],ok=(v,m)=>{if(!v)errs.push(m)};const base='http://127.0.0.1:8765/club/',out='/tmp/mkbeta-shots/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.mkdirSync(out,{recursive:true});
async function open(w,url,now,reply,zone){const c=await b.newContext({viewport:{width:w,height:w>600?900:844},isMobile:w<600,hasTouch:w<600,timezoneId:zone||'Europe/London',permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(5000);p.sent=[];
 p.on('pageerror',e=>errs.push(w+' '+e.message));await p.clock.install({time:new Date(now||'2027-01-05T10:00:00Z')});
 await p.route('https://formsubmit.co/**',r=>{p.sent.push(JSON.parse(r.request().postData()));reply==='down'?r.abort():r.fulfill({status:200,contentType:'application/json',body:reply||'{"success":"true"}'})});
 await p.goto(url.replace('https://mkbeta.co.uk/club/',base));await p.clock.runFor(300);
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways '+url);return p}
const shot=(p,n)=>p.screenshot({path:out+n+'.png',fullPage:true});
const send=async p=>{await p.click('#form .one-box .btn');await p.waitForTimeout(150)};
for(const w of [320,390,1280]){
 // ---- whoever writes the message
 let p=await open(w,base);ok(await p.locator('#ready').isHidden(),w+' ready too soon');ok((await p.innerText('#need'))==='',w+' nags before anything is typed');
 await p.fill('#school','  St Mary’s   & St Giles <b> Primary (MK) ');ok(/Tap the days/.test(await p.innerText('#need')),w+' no day');
 for(const d of ['Tuesday','Thursday'])await p.locator('#days .chip',{hasText:d}).click();
 await p.waitForSelector('#ready:not([hidden])');const text=await p.inputValue('#text');await shot(p,`club-make-${w}`);
 ok(/After Friday 5 February I’ll tell you/.test(text)&&/week of 22 February/.test(text)&&/With 12 or more/.test(text)&&/£4 a week/.test(text)&&/which day suits most/.test(text),w+' message '+text);
 ok(/1\. Your checks first\. What does your school need to see from us/.test(text)&&!/attached/i.test(text)&&/^Still to get ready: insurance certificate, safeguarding policy, DBS details and first aid certificate\.$/.test(await p.innerText('#attach')),w+' says papers are there when none is');
 ok(text.indexOf('Your checks first')<text.indexOf('forward the message below')&&text.indexOf('forward the message below')<text.indexOf('--- For parents ---'),w+' parents hear before the school has checked');
 const paper=async(...a)=>{for(const x of a)await p.locator('#papers .chip',{hasText:x}).click()};
 await paper('Insurance');ok(/I’ve attached our insurance certificate\. What else does your school need/.test(await p.inputValue('#text'))&&/^Attach your insurance certificate\. Still to get ready: safeguarding policy, DBS details and first aid certificate\.$/.test(await p.innerText('#attach')),w+' one paper '+await p.innerText('#attach'));
 await paper('Safeguarding','DBS','First aid');ok(/attached our insurance certificate, safeguarding policy, DBS details and first aid certificate\./.test(await p.inputValue('#text'))&&!/Still to get/.test(await p.innerText('#attach')),w+' all papers');await shot(p,`club-papers-${w}`);
 await paper('Insurance','Safeguarding','DBS','First aid');ok((await p.inputValue('#text'))===text,w+' papers untapped');
 const links=text.match(/https:\S+/g);ok(links.length===2&&links[0]===links[1]&&!/[’'()<>]/.test(links[0].replace(/%[0-9a-f]{2}/gi,'')),w+' links '+links);
 await p.click('#copy');await p.waitForTimeout(100);ok((await p.innerText('#copy'))==='Copied'&&(await p.evaluate(()=>navigator.clipboard.readText())).replace(/\r/g,'')===text,w+' copy');
 await p.locator('#days .chip',{hasText:'Thursday'}).click();const single=await p.inputValue('#text');ok(/run one on Tuesdays after school/.test(single)&&!/suits most/.test(single),w+' one day '+single);
 await p.click('#more summary');await p.fill('#to','2027-02-22');ok(await p.locator('#ready').isHidden()&&/Check the dates/.test(await p.innerText('#need')),w+' a Tuesday club that ends on its first Monday');
 await p.fill('#to','2027-07-20');ok(await p.locator('#ready').isVisible(),w+' longer run');const long=(await p.inputValue('#text')).match(/https:\S+/)[0];await p.fill('#price','0');ok(await p.locator('#ready').isHidden(),w+' free by mistake');
 // ---- a parent, with two days to choose from
 p=await open(w,links[0]);await shot(p,`club-${w}`);const t=await p.innerText('main');
 for(const x of ['St Mary’s & St Giles b Primary (MK)','After school, for an hour. Years 3 to 6.','£20 for five weeks','£4 a week, from the week of 22 February. Nothing to pay yet.','It starts if 12 children want to come. Answer by Friday 5 February, and we’ll email you either way.'])ok(t.includes(x),w+' missing: '+x);
 ok(await p.locator('main b b').count()===0,w+' the school name was read as code');ok(!/Offer a school|isn’t complete/.test(t),w+' wrong page');
 const err=p.locator('#form .err');await send(p);ok(/child’s year/.test(await err.innerText()),w+' no year');
 await p.locator('#years .chip',{hasText:'Year 3'}).click();ok(await err.isHidden(),w+' mistake stays');await p.locator('#years .chip',{hasText:'Year 5'}).click();
 await send(p);ok(/Tap a day/.test(await err.innerText()),w+' no day');await p.locator('#which .chip',{hasText:'Thursday'}).click();
 await send(p);ok(/Add your email/.test(await err.innerText()),w+' no email');await p.fill('#form [type=email]','parent@home');await send(p);ok(/Check your email/.test(await err.innerText()),w+' wrong email');await shot(p,`club-mistake-${w}`);ok(!p.sent.length,w+' sent too soon');
 await p.fill('#form [type=email]','parent@home.example');await p.keyboard.press('Enter');await p.waitForSelector('.done:not([hidden])');await shot(p,`club-done-${w}`);
 const m=p.sent[0]||{};ok(p.sent.length===1&&m._subject==='MK Chess: new yes for St Mary’s & St Giles b Primary (MK)'&&m.email==='parent@home.example'&&/2 children would like to come/.test(m.message)&&/Children in: Year 3, Year 5/.test(m.message)&&/Could do: Thursday/.test(m.message)&&/School: St Mary’s/.test(m.message),w+' sent '+JSON.stringify(p.sent));
 ok(/We’ll email you after Friday 5 February, whether it starts or not/.test(await p.innerText('.done'))&&await p.locator('.one-box').isHidden(),w+' thank you');
 await p.evaluate(()=>{navigator.share=undefined});await p.click('#share');await p.waitForTimeout(100);ok((await p.innerText('#share'))==='Link copied'&&(await p.evaluate(()=>navigator.clipboard.readText()))===links[0],w+' link for another parent');
 // ---- one day, then a long run
 p=await open(w,single.match(/https:\S+/)[0]);ok(/Tuesdays after school, for an hour/.test(await p.innerText('#ask'))&&/from Tuesday 23 February/.test(await p.innerText('#ask'))&&await p.locator('#which').isHidden(),w+' one day '+await p.innerText('#ask'));
 await p.locator('#years .chip',{hasText:'Year 6'}).click();await p.fill('#form [type=email]','a@b.example');await send(p);await p.waitForSelector('.done:not([hidden])');ok(/^Hi MK Chess,\s+1 child would like/.test(p.sent[0].message)&&!/Could do/.test(p.sent[0].message),w+' one child '+p.sent[0].message);
 p=await open(w,long);ok(/£4 a week/.test(await p.innerText('#cost'))&&/to 20 July/.test(await p.innerText('#cost-more')),w+' long run '+await p.innerText('.facts'));
 // ---- when it can't send
 for(const r of ['down','{"success":"false","message":"Rate limit"}']){p=await open(w,links[0],null,r);await p.locator('#years .chip').first().click();await p.locator('#which .chip').first().click();await p.fill('#form [type=email]','a@b.example');await send(p);await p.waitForSelector('.after:not([hidden])');
  ok(/didn’t send.*@/.test(await p.innerText('.after p'))&&/^mailto:.+@.+1%20child/.test(await p.getAttribute('.after a','href'))&&await p.locator('#form .one-box .btn').isEnabled()&&await p.locator('.done').isHidden(),w+' failure '+r);await shot(p,`club-failed-${w}`)}
}
// ---- dates: Fridays lose Good Friday, so no single total; late; over; far from London; a new message once the first dates have gone
let p=await open(390,base+'?at=A&c=15-270222-270326-270205-450-12');ok((await p.innerText('#cost'))==='£4.50 a week','uneven weeks '+await p.innerText('.facts'));
p=await open(390,base+'?at=A&c=5-270222-270326-270205-400-12');ok(/£16 for four weeks/.test(await p.innerText('#cost'))&&/Friday 26 February/.test(await p.innerText('#cost-more')),'Good Friday counted '+await p.innerText('.facts'));
p=await open(390,base+'?at=A&c=2-270222-270325-270205-400-12','2027-02-05T23:30:00Z');ok(/It starts if/.test(await p.innerText('#if')),'closed on its last day');
p=await open(390,base+'?at=A&c=2-270222-270325-270205-400-12','2027-02-08T10:00:00Z');ok(/were due by/.test(await p.innerText('#if')),'late');await p.locator('#years .chip').first().click();await p.fill('#form [type=email]','a@b.example');await send(p);await p.waitForSelector('.done:not([hidden])');ok(/if there’s a place/.test(await p.innerText('.done'))&&await p.locator('#share').isHidden(),'late thank you');
p=await open(390,base+'?at=A&c=2-270222-270325-270205-400-12','2027-04-01T10:00:00Z');ok(/dates have passed/.test(await p.innerText('main'))&&await p.locator('#form').isHidden(),'over');
p=await open(390,base+'?at=A&c=2-270222-270325-270205-400-12',null,null,'Pacific/Auckland');ok(/Friday 5 February/.test(await p.innerText('#if'))&&/Tuesday 23 February/.test(await p.innerText('.facts')),'dates move abroad');
for(const bad of ['?at=A','?c=2-270222-270325-270205-400-12','?at=A&c=2-270222-270230-270205-400-12','?at=A&c=2-270325-270222-270205-400-12','?at=A&c=9-270222-270325-270205-400-12','?at=A&c=2-270222-270325-270205-000-12','?at=%3Cimg%3E&c=x']){p=await open(390,base+bad);ok(/isn’t complete/.test(await p.innerText('main'))&&await p.locator('#ask').isHidden()&&await p.locator('#make').isHidden(),'broken link '+bad)}
p=await open(390,base,'2027-02-10T10:00:00Z');ok((await p.inputValue('#from'))===''&&await p.locator('#more').evaluate(d=>d.open),'old dates offered');
p=await open(390,base,'2027-01-22T10:00:00Z');ok((await p.inputValue('#from'))==='2027-02-22','two weeks to go, and no dates');
p=await open(390,base,'2027-01-23T10:00:00Z');ok((await p.inputValue('#from'))==='','under two weeks for the school to check us and parents to answer');
await b.close();console.log(errs.length?errs.join('\n'):'clean')})();
