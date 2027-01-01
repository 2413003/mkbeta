// MK Math after front.py: the old front page and its old links all land on mkbeta.co.uk/maths, which then shows the new rules, and somebody who booked before still has their paper.
// In mkmath-site, after running front.py: python3 -I -m http.server 8792 & then: NO_PROXY=127.0.0.1 node test.js. Prints "clean", or what is wrong. It opens the live mkbeta.co.uk/maths with this copy's settings, and nothing is sent.
const {chromium}=require('playwright');const fs=require('fs');
const out=[],ok=(v,m)=>{if(!v)out.push(m)},AT='http://127.0.0.1:8792/',LIVE='https://2413003.github.io/mkmath-site/';
// A booking made before the change: Maya, Foundation, grade 3, Wednesday 6 January 2027.
const OLD={n:'Maya',t:'f',g:3,d:['2027-01-06']};
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]){const c=await b.newContext({viewport:{width:w,height:844},timezoneId:'Europe/London'});
 await c.route('**/*',r=>{const u=r.request().url();if(/formsubmit|stripe/.test(u)){out.push('SENT '+u);return r.abort()}if(u.startsWith(LIVE)){const f=u.slice(LIVE.length).split(/[?#]/)[0]||'index.html';return r.fulfill({contentType:/js$/.test(f)?'application/javascript':'text/html',body:fs.readFileSync(f)})}return r.continue()});
 const open=async u=>{const p=await c.newPage();p.on('pageerror',e=>out.push(w+' '+u+' '+e.message));await p.clock.setFixedTime(new Date('2027-01-02T10:00:00Z'));await p.goto(AT+u);return p};
 for(const u of ['','#join','#sessions']){const p=await open(u);await p.waitForURL(/mkbeta\.co\.uk\/maths\//,{timeout:20000});await p.waitForSelector('#book:not([hidden])',{timeout:20000});
  if(!u){ok(await p.locator('#help').isVisible(),w+' doesn’t promise someone to help');await p.locator('.date').nth(1).click();ok(/can sign you in and leave/.test(await p.innerText('#spot')),w+' Badminton Centre rule');await p.locator('.date').nth(0).click();ok(/guardian stays with you/.test(await p.innerText('#spot')),w+' Bletchley rule')}await p.close()}
 let p=await open('papers/');ok(/Bring it to an evening/.test(await p.innerText('main'))&&!/written for you/.test(await p.innerText('main')),w+' past papers');
 p=await open('room/');const link=await p.evaluate(o=>SHEET.packBooking(o),OLD);p=await open('room/#a='+link);await p.waitForTimeout(300);ok(/Maya is on the list/.test(await p.innerText('main')),w+' an old booking is lost');
 await c.close()}
console.log(out.length?out.join('\n'):'clean');await b.close()})();
