/* MK Date, would anyone bring a single friend: a friend from the link to asking them to sent, the single person passing it on, and the day it closes, at 320, 390 and 1280px. */
const {chromium}=require('playwright-core');const fs=require('fs');
const errs=[],ok=(v,m)=>{if(!v)errs.push(m)};const url='http://127.0.0.1:8765/date/',out='/tmp/mkbeta-shots/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.mkdirSync(out,{recursive:true});
async function open(w,now,reply,zone){const c=await b.newContext({viewport:{width:w,height:w>600?900:844},isMobile:w<600,hasTouch:w<600,timezoneId:zone||'Europe/London',permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(5000);p.sent=[];
 p.on('pageerror',e=>errs.push(w+' '+e.message));await p.clock.install({time:new Date(now||'2027-01-12T10:00:00Z')});
 await p.route('https://formsubmit.co/**',r=>{p.sent.push(JSON.parse(r.request().postData()));reply==='down'?r.abort():r.fulfill({status:200,contentType:'application/json',body:reply||'{"success":"true"}'})});
 await p.goto(url);await p.clock.runFor(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways');return p}
const shot=(p,n)=>p.screenshot({path:out+n+'.png',fullPage:true});
const tap=(p,set,t)=>p.locator('#'+set+' .chip',{has:p.locator(`text="${t}"`)}).click();
const send=async p=>{await p.click('#form .one-box .btn');await p.waitForTimeout(150)};
for(const w of [320,390,1280]){
 let p=await open(w);await shot(p,`date-${w}`);const t=await p.innerText('main');
 for(const x of ['where everyone single comes with a friend','only pick an evening once the numbers are even','Nothing to pay yet','you’ll hear from us by 31 March','Don’t tell us their name','There’s no stage','Men are often what’s missing','It’s fine to say no'])ok(t.includes(x),w+' missing: '+x);
 ok(!/This has closed|Thank you/.test(t),w+' wrong page');ok(!/\b(his|her|him|she|he)\b/i.test(t),w+' guesses who the friend is');
 // ---- asking the friend comes before the form: the words go to their chat, or are copied, and nothing reaches us
 const words=/^There might be an evening in Milton Keynes where everyone single is brought by a friend\. I’d go with you and do the introducing\. No stage\. Shall I put us down\? It’s fine to say no\.$/;
 ok(await p.evaluate(()=>document.querySelector('#askthem').getBoundingClientRect().bottom<document.querySelector('#form').getBoundingClientRect().top),w+' form before asking');
 await p.evaluate(()=>{navigator.share=d=>{window.shared=d;return Promise.resolve()}});await p.click('#askthem');const sh=await p.evaluate(()=>window.shared);ok(words.test(sh.text)&&!('url'in sh),w+' ask '+JSON.stringify(sh));
 await p.evaluate(()=>{navigator.share=undefined});await p.click('#askthem');await p.waitForTimeout(100);ok((await p.innerText('#askthem'))==='Copied. Paste it to them'&&words.test(await p.evaluate(()=>navigator.clipboard.readText())),w+' ask copied');ok(!p.sent.length,w+' asking sent something');
 const err=p.locator('#form .err'),wrong=async(want,why)=>{await send(p);ok(want.test(await err.innerText()),w+' '+why+': '+await err.innerText())};
 await wrong(/who your friend is/,'nobody');await tap(p,'is','A woman');ok(await err.isHidden(),w+' mistake stays');
 await wrong(/their age/,'no age');await tap(p,'age','30–44');await tap(p,'age','45–59');
 await wrong(/like to meet/,'no wish');await tap(p,'meet','Men');
 await wrong(/Add your email/,'no email');await p.fill('#form [type=email]','friend@home');await wrong(/Check your email/,'wrong email');await shot(p,`date-mistake-${w}`);ok(!p.sent.length,w+' sent too soon');
 await p.fill('#form [type=email]','friend@home.example');await p.keyboard.press('Enter');await p.waitForSelector('.done:not([hidden])');await shot(p,`date-done-${w}`);
 const m=p.sent[0]||{};ok(p.sent.length===1&&m._subject==='MK Date: new yes: woman, 45–59, to meet men'&&m.email==='friend@home.example'&&/I’d bring a single friend\.\s+Friend: woman\s+Age: 45–59\s+Would like to meet: men/.test(m.message),w+' sent '+JSON.stringify(p.sent));
 ok(/by 31 March\. Heard nothing by then\? It isn’t happening/.test(await p.innerText('.done'))&&await p.locator('.one-box').isHidden(),w+' thank you');
 // ---- the single person passes it on, with a share sheet and without one
 await p.evaluate(()=>{navigator.share=d=>{window.shared=d;return Promise.resolve()}});await p.click('#share');ok(JSON.stringify(await p.evaluate(()=>window.shared))==='{"text":"Would you bring me?","url":"https://mkbeta.co.uk/date/"}',w+' share');
 await p.evaluate(()=>{navigator.share=undefined});await p.click('#share');await p.waitForTimeout(100);ok((await p.innerText('#share'))==='Link copied'&&(await p.evaluate(()=>navigator.clipboard.readText()))==='https://mkbeta.co.uk/date/',w+' link');
 // ---- when it can't send
 for(const r of ['down','{"success":"false","message":"Rate limit"}']){p=await open(w,null,r);await tap(p,'is','Non-binary');await tap(p,'age','60+');await tap(p,'meet','Anyone');await p.fill('#form [type=email]','a@b.example');await send(p);await p.waitForSelector('.after:not([hidden])');
  ok(/didn’t send.*@/.test(await p.innerText('.after p'))&&/^mailto:.+@.+60%20or%20over/.test(await p.getAttribute('.after a','href'))&&await p.locator('#form .one-box .btn').isEnabled()&&await p.locator('.done').isHidden(),w+' failure '+r);await shot(p,`date-failed-${w}`)}
}
// ---- open to the last minute of 31 March in Milton Keynes, wherever the phone is, then closed
let p=await open(390,'2027-03-31T22:30:00Z');ok(await p.locator('#form').isVisible(),'closed on its last day');
p=await open(390,'2027-03-31T22:30:00Z',null,'Pacific/Auckland');ok(await p.locator('#form').isVisible()&&/by 31 March/.test(await p.innerText('#form')),'date moves abroad');
p=await open(390,'2027-03-31T23:30:00Z');await shot(p,'date-closed-390');ok(/This has closed/.test(await p.innerText('main'))&&await p.locator('#form').isHidden()&&await p.locator('#share').isHidden(),'still open in April');
await b.close();console.log(errs.length?errs.join('\n'):'clean')})();
