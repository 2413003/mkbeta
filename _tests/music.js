/* MK Music: the next date for every session on ordinary and awkward days, wherever the phone is, asking a friend, and what shows once things are old, at 320, 390 and 1280px. */
const {chromium}=require('playwright-core');const fs=require('fs');
const errs=[],ok=(v,m)=>{if(!v)errs.push(m)};const url='http://127.0.0.1:8765/music/',out='/tmp/mkbeta-shots/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.mkdirSync(out,{recursive:true});
async function open(w,now,o={}){const c=await b.newContext({viewport:{width:w,height:w>600?900:844},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,timezoneId:o.zone||'Europe/London',javaScriptEnabled:!o.nojs,permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errs.push(w+' '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(w+' '+m.text())});await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():(errs.push('asked '+r.request().url()),r.abort()));
 if(!o.nojs)await p.clock.install({time:new Date(now)});await p.goto(url);if(!o.nojs)ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways');return p}
const whens=p=>p.$$eval('.when',e=>e.map(x=>x.childNodes[0].textContent));
const same=async(p,want,why)=>{const got=await whens(p);ok(JSON.stringify(got)===JSON.stringify(want),why+': '+JSON.stringify(got))};
for(const w of [320,390,1280]){const p=await open(w,'2026-12-30T14:00:00Z');await p.screenshot({path:`${out}music-${w}.png`,fullPage:true});
 await same(p,['Thursday 7 January, 1:30pm','Wednesday 13 January','Sunday 3 January, 12:30pm','Thursday 14 January, 8:30pm','Today, 8pm','Friday 1 January, 8pm'],w+' 30 Dec');
 ok((await p.locator('.unsure').count())===2&&/1 January[\s\S]*couldn’t confirm/.test(await p.locator('li:has-text("Band-e-oke")').innerText())&&/3 January[\s\S]*couldn’t confirm/.test(await p.locator('li:has-text("Vaults Bar session")').innerText()),w+' 1 or 3 January not flagged');
 ok(/Sunday 17 January at 10am, £40/.test(await p.innerText('.tips'))&&!/runs workshops/.test(await p.innerText('.tips')),w+' workshop');ok(await p.locator('#old').isHidden(),w+' old already');
 for(const a of await p.$$eval('#list a',e=>e.map(x=>[x.textContent,x.getAttribute('href'),x.getBoundingClientRect().height])))ok(/^(https:\/\/|\.\.\/feedback)/.test(a[1])&&(a[2]>=44||/Book|See/.test(a[0])),w+' link '+a);
 // ---- ask a friend, with a share sheet and without one
 await p.evaluate(()=>{navigator.share=d=>{window.shared=d;return Promise.resolve()}});await p.getByRole('button',{name:'Ask a friend'}).first().click();
 ok(JSON.stringify(await p.evaluate(()=>window.shared))==='{"text":"Fancy this? Stony Ukulele Jam, Thursday 7 January, 1:30pm, at The Bull, Stony Stratford.","url":"https://mkbeta.co.uk/music/"}',w+' share '+JSON.stringify(await p.evaluate(()=>window.shared)));
 await p.evaluate(()=>{navigator.share=undefined});await p.getByRole('button',{name:'Ask a friend'}).nth(4).click();await p.waitForTimeout(100);
 ok(await p.locator('text="Message copied"').count()===1&&(await p.evaluate(()=>navigator.clipboard.readText()))==='Fancy this? Craufurd Arms open mic, Wednesday 30 December, 8pm, at The Craufurd Arms, Wolverton. https://mkbeta.co.uk/music/',w+' copy');
 await p.context().close()}
// ---- the day itself, before and after it finishes, and a month where a rule moves
await same(await open(390,'2027-01-07T15:20:00Z'),['Today, 1:30pm','Wednesday 13 January','Sunday 10 January, 12:30pm','Thursday 14 January, 8:30pm','Wednesday 13 January, 8pm','Friday 5 February, 8pm'],'7 Jan, still on');
await same(await open(390,'2027-01-07T15:30:00Z'),['Thursday 4 February, 1:30pm','Wednesday 13 January','Sunday 10 January, 12:30pm','Thursday 14 January, 8:30pm','Wednesday 13 January, 8pm','Friday 5 February, 8pm'],'7 Jan, over');
let p=await open(390,'2027-01-12T20:00:00Z');await same(p,['Thursday 4 February, 1:30pm','Tomorrow','Sunday 17 January, 12:30pm','Thursday 14 January, 8:30pm','Tomorrow, 8pm','Friday 5 February, 8pm'],'12 Jan');ok(await p.locator('.unsure').count()===0,'still unsure');
// ---- summer time, from a phone in Auckland, and after the last check is three months old
p=await open(390,'2027-04-07T22:30:00Z',{zone:'Pacific/Auckland'});await same(p,['Thursday 6 May, 1:30pm','Wednesday 14 April','Sunday 11 April, 12:30pm','Tomorrow, 8:30pm','Wednesday 14 April, 8pm','Friday 7 May, 8pm'],'7 April, 11:30pm here');
p=await open(390,'2027-04-07T23:30:00Z',{zone:'Pacific/Auckland'});await same(p,['Thursday 6 May, 1:30pm','Wednesday 14 April','Sunday 11 April, 12:30pm','Today, 8:30pm','Wednesday 14 April, 8pm','Friday 7 May, 8pm'],'8 April, half past midnight here');
ok(/last checked these in December 2026/.test(await p.innerText('#old')),'not told it is old');await p.screenshot({path:out+'music-old-390.png',fullPage:true});
p=await open(390,'2027-01-17T09:59:00Z');ok(/17 January at 10am/.test(await p.innerText('.tips')),'workshop gone early');
p=await open(390,'2027-01-17T10:00:00Z');ok(/runs workshops for beginners/.test(await p.innerText('.tips'))&&!/17 January/.test(await p.innerText('.tips')),'workshop still up');
// ---- without JavaScript it still says when
p=await open(390,null,{nojs:true});const t=await p.innerText('main');for(const x of ['First Thursday of the month, 1:30pm','Second and fourth Wednesdays','Every Sunday, 12:30pm','Second Thursday of the month, 8:30pm','Every Wednesday, 8pm','First Friday of the month, 8pm'])ok(t.includes(x),'without JavaScript: '+x);
await b.close();console.log(errs.length?errs.join('\n'):'clean')})();
