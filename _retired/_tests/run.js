const {chromium}=require('playwright-core');const assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const base='http://127.0.0.1:8765/',out='/tmp/mkbeta-shots/';const errs=[],sent=[];
async function pg(w=390,h=664,opt={}){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:w<700,timezoneId:'Europe/London',...opt});const p=await c.newPage();
 await p.route('https://formsubmit.co/**',r=>{sent.push(JSON.parse(r.request().postData()));r.fulfill({status:200,contentType:'application/json',body:'{"success":"true"}'})});
 p.on('pageerror',e=>errs.push(p.url()+' '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(p.url()+' '+m.text())});return p}
const side=async(p,n)=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)errs.push('sideways '+n+' '+o)};
// ---- adventure: every challenge start to finish
let p=await pg();await p.goto(base+'adventure/');const n=await p.locator('.ch a').count();assert.equal(n,10);
await p.getByLabel('Rainy day').check();assert.equal(await p.locator('.ch a').count(),1);await p.getByLabel('After dark').check();assert.equal(await p.locator('.ch a').count(),1);await p.getByLabel('All',{exact:true}).check();
const ids=await p.$$eval('.ch a',a=>a.map(x=>x.getAttribute('href')));
for(const h of ids){await p.goto(base+'adventure/'+h);await p.waitForSelector('h1');if(h.endsWith('tiny-den'))await p.screenshot({path:out+'c0.png',fullPage:true});if(h.endsWith('into-the-dark'))await p.screenshot({path:out+'c1.png',fullPage:true});if(h.endsWith('find-the-posts'))await p.screenshot({path:out+'c4.png',fullPage:true});
 await side(p,h);await p.getByRole('button',{name:'Start',exact:true}).click();for(let i=0;i<5;i++){await side(p,h+i);if(h.endsWith('track-detective')&&i===0)await p.screenshot({path:out+'c2.png',fullPage:true});if(h.endsWith('tiny-den')&&i===1)await p.screenshot({path:out+'c3.png',fullPage:true});await p.locator('.r-foot .btn').last().click()}
 assert(await p.getByText('finished.').count());}
await p.getByRole('button',{name:'Loved it'}).click();await p.waitForSelector('text=Thanks. That helps');await p.screenshot({path:out+'c5.png'});assert(sent[0].message.includes('Challenge: You lead the way'));assert(!('email' in sent[0]));
await p.goto(base+'adventure/');assert.equal(await p.getByText('· Done').count(),10);
console.log('sunset',await (async()=>{await p.goto(base+'adventure/go/#into-the-dark');await p.waitForSelector('h1');return p.evaluate(()=>[[2026,11,22],[2027,5,21],[2027,2,20]].map(d=>window.SUNSET(new Date(...d)).toISOString()))})());
await p.goto(base+'adventure/go/#nope');await p.waitForURL('**/adventure/#challenges');
// timer with fake clock
let c=await b.newContext({viewport:{width:390,height:664}});let q=await c.newPage();await q.clock.install();await q.goto(base+'adventure/go/#meet-a-tree');await q.waitForSelector('h1');await q.getByRole('button',{name:'Start',exact:true}).click();await q.locator('.r-foot .btn').last().click();await q.locator('.r-foot .btn').last().click();
await q.getByRole('button',{name:'Start timer'}).click();await q.clock.runFor(60000);assert.equal(await q.locator('output').textContent(),'1:00');await q.getByRole('button',{name:'Pause'}).click();await q.clock.runFor(30000);assert.equal(await q.locator('output').textContent(),'1:00');await q.getByRole('button',{name:'Carry on'}).click();await q.clock.runFor(61000);assert.equal(await q.locator('output').textContent(),'Time’s up');
// ---- languages
q=await c.newPage();await q.clock.install();q.on('pageerror',e=>errs.push('lang '+e.message));await q.goto(base+'languages/table/');await q.waitForSelector('h1');await q.screenshot({path:out+'t0.png'});
await q.locator('select').nth(1).selectOption('pl');await q.locator('select').nth(0).selectOption('ro');await q.getByLabel('Quite a lot').check();await q.getByLabel('5 minutes').check();await q.getByRole('button',{name:'Start talking'}).click();
assert((await q.locator('.now strong').textContent())==='Now: Romanian');for(let i=0;i<5;i++)await q.getByRole('button',{name:'Next question'}).click();await q.locator('summary').click();await q.screenshot({path:out+'t1.png'});
await q.clock.runFor(301000);await q.waitForSelector('text=Time to swap');await q.getByRole('button',{name:'Start the second half'}).click();assert((await q.locator('.now strong').textContent())==='Now: Polish');await q.screenshot({path:out+'t2.png'});await q.clock.runFor(301000);await q.waitForSelector('text=Good talking');
await q.getByRole('button',{name:'Go again'}).click();await q.locator('select').nth(1).selectOption('ro');await q.getByRole('button',{name:'Start talking'}).click();await q.waitForSelector('text=Choose two different');await q.locator('select').nth(1).selectOption('other');await q.getByRole('button',{name:'Start talking'}).click();
// ---- backgammon: play whole games through the screen
for(const [w,h] of [[390,664],[375,553],[360,640],[1024,768]]){p=await pg(w,h);await p.goto(base+'backgammon/play/');await p.waitForSelector('.seat');await side(p,'bg'+w);
 const clip=await p.evaluate(()=>[...document.querySelectorAll('.seat, #board')].map(e=>{const r=e.getBoundingClientRect();return [r.left>=-1,r.right<=innerWidth+1,r.top>=0,r.bottom<=innerHeight+1].every(Boolean)}));assert(clip.every(Boolean),'clip '+w);
 await p.getByRole('button',{name:'Start'}).first().click();if(w!==360){await p.screenshot({path:out+'g-'+w+'.png'})}
 let clicks=0,shot=false;while(clicks<2500){clicks++;if(await p.evaluate(()=>document.getElementById('end').open))break;
  const roll=p.getByRole('button',{name:'Roll'}),dn=p.getByRole('button',{name:'Done'});if(await roll.count()){await roll.click();continue}if(await dn.count()){await dn.click();continue}
  const k=await p.evaluate(()=>{const o=document.querySelector('.off.go');if(o){o.click();return 'off'}const c=[...document.querySelectorAll('.hit.can')];if(!c.length)return 'none';const goals=c.filter(x=>x.getAttribute('aria-label').startsWith('Move to'));const l=goals.length?goals:c;const e=l[Math.floor(Math.random()*l.length)];e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 'ok'});
  if(k==='none')errs.push('stuck '+w);
  const over=await p.evaluate(()=>[...document.querySelectorAll('.seat')].some(s=>s.scrollWidth>s.clientWidth+1||[...s.children].some(c=>!c.hidden&&(c.getBoundingClientRect().left<-1||c.getBoundingClientRect().right>innerWidth+1))));if(over&&!shot){shot=true;await p.screenshot({path:out+'over-'+w+'.png'});errs.push('seat overflow '+w)}
  if(clicks===60&&w===390)await p.screenshot({path:out+'g-mid.png'});
 }
 assert(await p.evaluate(()=>document.getElementById('end').open),'game ended '+w);if(w===390)await p.screenshot({path:out+'g-end.png'});
 await p.getByRole('button',{name:'Play again'}).click();assert(await p.getByRole('button',{name:'Start'}).count());
 // doubles layout + undo
 await p.evaluate(()=>{const g=TABLE.get();g.phase='move';g.turn='w';g.rolled=[3,3,3,3];g.dice=[3,3,3,3];g.back=[];TABLE.set(g)});await p.evaluate(()=>document.querySelector('.hit.can').dispatchEvent(new MouseEvent('click',{bubbles:true})));
 if(w===375)await p.screenshot({path:out+'g-dbl.png'});const ov=await p.evaluate(()=>[...document.querySelectorAll('.seat')].some(s=>[...s.children].some(c=>!c.hidden&&(c.getBoundingClientRect().left<-1||c.getBoundingClientRect().right>innerWidth+1))));if(ov)errs.push('doubles overflow '+w);
 await p.getByRole('button',{name:'Undo'}).click();assert.equal(await p.evaluate(()=>TABLE.get().dice.length),4);
 await p.reload();assert.equal(await p.evaluate(()=>TABLE.get().dice.length),4);
}
console.log(errs.length?[...new Set(errs)].join('\n'):'run pages clean','feedback posts',sent.length);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
