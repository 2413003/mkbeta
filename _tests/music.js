/* MK Music: the next date for every group on ordinary and awkward days, wherever the phone is, what suits what you play, asking a friend, and what shows once things are old, at 320, 390 and 1280px. */
const {chromium}=require('playwright-core');const fs=require('fs');
const errs=[],ok=(v,m)=>{if(!v)errs.push(m)};const url='http://127.0.0.1:8765/music/',out='/tmp/mkbeta-shots/';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.mkdirSync(out,{recursive:true});
async function open(w,now,o={}){const c=await b.newContext({viewport:{width:w,height:w>600?900:844},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,timezoneId:o.zone||'Europe/London',javaScriptEnabled:!o.nojs,permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errs.push(w+' '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(w+' '+m.text())});await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():(errs.push('asked '+r.request().url()),r.abort()));
 if(!o.nojs)await p.clock.install({time:new Date(now)});await p.goto(url);if(!o.nojs)ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways');return p}
const whens=p=>p.$$eval('.when',e=>e.map(x=>x.childNodes[0].textContent));
const same=async(p,want,why)=>{const got=await whens(p);ok(JSON.stringify(got)===JSON.stringify(want),why+': '+JSON.stringify(got))};
const names=p=>p.$$eval('#list li',e=>e.filter(x=>x.offsetParent).map(x=>x.querySelector('h3').textContent.split(' ')[0]));
const suits=async(p,want,why)=>{const got=(await names(p)).join(' ');ok(got===want,why+': '+got)};
const ALL='Milton Concrete Acoustic Stony Music D’Ukes Midsummer Vaults The Craufurd Band-e-oke';
for(const w of [320,390,1280]){const p=await open(w,'2027-01-02T14:00:00Z');await p.screenshot({path:`${out}music-${w}.png`,fullPage:true});
 await same(p,['Tuesday 5 January, 7:30pm','Tuesday 5 January, 7:30pm','Friday 8 January, 7pm','Thursday 7 January, 1:30pm','Thursday 7 January, 7:30pm','Wednesday 13 January','Monday 4 January, 8pm','Tomorrow, 12:30pm','Thursday 14 January, 8:30pm','Wednesday 6 January, 8pm','Friday 5 February, 8pm'],w+' 2 Jan');
 ok((await p.$$eval('.unsure',e=>e.map(x=>x.parentNode.querySelector('h3').textContent.split(' ')[0]+(/on a break/.test(x.textContent)?'*':'')).join(' ')))==='Milton* Concrete* Music* Midsummer* Vaults',w+' not flagged');
 ok(/Sunday 17 January at 10am, £40/.test(await p.innerText('.tips'))&&!/runs workshops/.test(await p.innerText('.tips')),w+' workshop');ok(await p.locator('#old').isHidden(),w+' old already');
 for(const a of await p.$$eval('#list a',e=>e.map(x=>[x.textContent,x.getAttribute('href'),x.getBoundingClientRect().height])))ok(/^(https:\/\/|\.\.\/feedback)/.test(a[1])&&(a[2]>=44||/Book|See|Amateur/.test(a[0])),w+' link '+a);
 // ---- what do you play: each answer, two at once, and back to everything
 const tap=t=>p.locator('.chip',{hasText:t}).click();await suits(p,ALL,w+' all');
 for(const [t,want] of [['I sing','Milton Acoustic Stony Music Vaults The Craufurd Band-e-oke'],['Guitar','Acoustic Vaults The Craufurd'],['Ukulele','Acoustic Stony D’Ukes Vaults The Craufurd'],['Flute','Concrete Midsummer Vaults The'],['Something else','Midsummer Vaults The Craufurd'],['Nothing yet','Milton Music D’Ukes']]){await tap(t);await suits(p,want,w+' '+t);
  ok(await p.$$eval('#list section:not(.tips)',e=>e.every(x=>!x.offsetParent===![...x.querySelectorAll('li')].some(l=>l.offsetParent))),w+' '+t+' empty heading');if(t==='Flute')await p.screenshot({path:`${out}music-wind-${w}.png`,fullPage:true});await tap(t)}
 await tap('Flute');await tap('Nothing yet');await suits(p,'Milton Concrete Music D’Ukes Midsummer Vaults The',w+' two');await tap('Flute');await tap('Nothing yet');await suits(p,ALL,w+' none again');
 for(const c of await p.$$eval('.chip',e=>e.map(x=>x.getBoundingClientRect().height)))ok(c>=44,w+' chip '+c);
 // ---- ask a friend, with a share sheet and without one
 await p.evaluate(()=>{navigator.share=d=>{window.shared=d;return Promise.resolve()}});await p.getByRole('button',{name:'Ask a friend'}).first().click();
 ok(JSON.stringify(await p.evaluate(()=>window.shared))==='{"text":"Fancy this? Milton Keynes Community Choir, Tuesday 5 January, 7:30pm, at the Church of the Servant King, Furzton. We’d need to check it’s on.","url":"https://mkbeta.co.uk/music/"}',w+' share '+JSON.stringify(await p.evaluate(()=>window.shared)));
 await p.evaluate(()=>{navigator.share=undefined});await p.getByRole('button',{name:'Ask a friend'}).nth(2).click();await p.waitForTimeout(100);
 ok(await p.locator('text="Message copied"').count()===1&&(await p.evaluate(()=>navigator.clipboard.readText()))==='Fancy this? Acoustic Jam Night, Friday 8 January, 7pm, at Bucks Star Brewery, Stonebridge. https://mkbeta.co.uk/music/',w+' copy');
 await p.context().close()}
// ---- the day itself, before and after it finishes, and a single evening that goes once it's over
const C='Tuesday 12 January, 7:30pm';
await same(await open(390,'2027-01-07T15:20:00Z'),[C,C,'Tomorrow, 7pm','Today, 1:30pm','Today, 7:30pm','Wednesday 13 January','Monday 11 January, 8pm','Sunday 10 January, 12:30pm','Thursday 14 January, 8:30pm','Wednesday 13 January, 8pm','Friday 5 February, 8pm'],'7 Jan, still on');
await same(await open(390,'2027-01-07T15:30:00Z'),[C,C,'Tomorrow, 7pm','Thursday 4 February, 1:30pm','Today, 7:30pm','Wednesday 13 January','Monday 11 January, 8pm','Sunday 10 January, 12:30pm','Thursday 14 January, 8:30pm','Wednesday 13 January, 8pm','Friday 5 February, 8pm'],'7 Jan, over');
let p=await open(390,'2027-01-08T21:59:00Z');ok((await whens(p))[2]==='Today, 7pm','8 Jan, jam still on');p=await open(390,'2027-01-08T22:00:00Z');ok(!(await p.innerText('#list')).includes('Acoustic Jam Night'),'8 Jan, jam over but still up');
await p.locator('.chip',{hasText:'Guitar'}).click();await suits(p,'Vaults The Craufurd','guitar, no jam');
p=await open(390,'2027-01-12T20:00:00Z');await same(p,['Today, 7:30pm','Today, 7:30pm','Thursday 4 February, 1:30pm','Thursday 14 January, 7:30pm','Tomorrow','Monday 18 January, 8pm','Sunday 17 January, 12:30pm','Thursday 14 January, 8:30pm','Tomorrow, 8pm','Friday 5 February, 8pm'],'12 Jan');ok(await p.locator('.unsure').count()===0,'still unsure');
p=await open(390,'2027-02-14T12:00:00Z');ok((await p.locator('.unsure').count())===4,'half-term not flagged');
// ---- summer time, from a phone in Auckland, and after the last check is three months old
p=await open(390,'2027-04-07T22:30:00Z',{zone:'Pacific/Auckland'});await same(p,['Tuesday 13 April, 7:30pm','Tuesday 13 April, 7:30pm','Thursday 6 May, 1:30pm','Tomorrow, 7:30pm','Wednesday 14 April','Monday 12 April, 8pm','Sunday 11 April, 12:30pm','Tomorrow, 8:30pm','Wednesday 14 April, 8pm','Friday 7 May, 8pm'],'7 April, 11:30pm here');
p=await open(390,'2027-04-07T23:30:00Z',{zone:'Pacific/Auckland'});await same(p,['Tuesday 13 April, 7:30pm','Tuesday 13 April, 7:30pm','Thursday 6 May, 1:30pm','Today, 7:30pm','Wednesday 14 April','Monday 12 April, 8pm','Sunday 11 April, 12:30pm','Today, 8:30pm','Wednesday 14 April, 8pm','Friday 7 May, 8pm'],'8 April, half past midnight here');
ok(/last checked these in December 2026/.test(await p.innerText('#old')),'not told it is old');await p.screenshot({path:out+'music-old-390.png',fullPage:true});
p=await open(390,'2027-01-17T09:59:00Z');ok(/17 January at 10am/.test(await p.innerText('.tips')),'workshop gone early');
p=await open(390,'2027-01-17T10:00:00Z');ok(/runs workshops for beginners/.test(await p.innerText('.tips'))&&!/17 January/.test(await p.innerText('.tips')),'workshop still up');
// ---- without JavaScript it still says when
p=await open(390,null,{nojs:true});const t=await p.innerText('main');ok(!/What do you play/.test(t),'chips that do nothing');for(const x of ['Tuesdays in term time, 7:30pm','Friday 8 January, 7pm','Most Thursdays, 7:30pm','Mondays in term time, 8pm','First Thursday of the month, 1:30pm','Second and fourth Wednesdays','Every Sunday, 12:30pm','Second Thursday of the month, 8:30pm','Every Wednesday, 8pm','First Friday of the month, 8pm'])ok(t.includes(x),'without JavaScript: '+x);
await b.close();console.log(errs.length?errs.join('\n'):'clean')})();
