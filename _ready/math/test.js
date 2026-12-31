// MK Math after evening.py: a student books, the host prints their paper to take home, and marks put in at home still reach the host.
// In mkmath-site, after running evening.py: python3 -I -m http.server 8792 & then: NO_PROXY=127.0.0.1 node test.js. Prints "clean", or what is wrong.
// Nothing is really sent. Pictures and the printed papers go to /tmp/mkmath-shots.
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const out=[],ok=(v,m)=>{if(!v)out.push(m)},AT='http://127.0.0.1:8792/',D='/tmp/mkmath-shots/';fs.mkdirSync(D,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]){
 const sent=[];const open=async()=>{const c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,timezoneId:'Europe/London'});
  await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(AT))return r.continue();if(/formsubmit/.test(u)){sent.push(r.request().postData());return r.fulfill({json:{success:'true'}})}out.push('OUT '+u);return r.abort()});
  const p=await c.newPage();p.on('pageerror',e=>out.push(w+' ERR '+e.message));await p.clock.setFixedTime(new Date('2026-12-31T10:00:00Z'));await p.addInitScript(()=>{window.print=()=>{window.printed=1}});return p};
 const wide=async(p,n)=>ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways '+n);
 // the page they land on: every picture and every answer, opened
 const s=await open();await s.goto(AT);let page=await s.innerText('main');ok((await s.innerText('#hero-cap'))==='One from a mock. See where the mark went.'&&await s.locator('[data-mode-to]').count()===2,w+' starts at the dropped mark');for(const [k,x] of [['pair','someone at the table to help'],['teacher','See where the mark went']]){await s.click(`[data-mode-to=${k}]`);ok((await s.innerText('#hero-cap')).includes(x),w+' caption '+k);await s.locator('.hero').screenshot({path:D+w+'-'+k+'.png'})}
 for(const d of await s.locator('.faq summary').all())await d.click();page+=await s.innerText('main');await wide(s,'home');
 for(const x of ['55 minutes','Swap papers','everyone around you','printed and waiting','Sit your paper','Mark it','mark each other'])ok(!page.includes(x),w+' home still says '+x);
 for(const x of ['Fix the ones you dropped','Bring your mock, or a photo of it if school lets you','It isn’t a test','Nobody reads your marks out','They may not be a teacher','leave at the National Badminton Centre and Unity Place. In Bletchley they need to stay'])ok(page.includes(x),w+' home lacks '+x);
 await s.screenshot({path:D+w+'-home.png',fullPage:true});
 // book
 const f=s.locator('#join');await f.locator('[name=student]').fill('Maya');await f.locator('[name=email]').fill('parent@example.com');
 await f.locator('.date').first().click();await f.locator('.chip',{hasText:'Foundation'}).click();await f.locator('[name=grade]').selectOption('3');
 await f.locator('#join-send').click();await s.waitForSelector('.booked');ok(/You’re booked, Maya/.test(await f.innerText())&&/Bring your mock/.test(await f.innerText()),w+' booking');ok(sent.length===1,w+' sent '+sent.length);
 const link=((sent[0]||'').match(/room\/#a=([\w-]+)/)||[])[1];ok(link,w+' no link for the host');
 // the host: nothing to print until somebody books, then only their paper and its scheme
 const n=await open();await n.goto(AT+'room/');ok(/Nobody booked yet/.test(await n.innerText('main'))&&!/spare/i.test(await n.innerText('main'))&&await n.locator('button',{hasText:/^Print (their|the|3)/}).count()===0,w+' offers to print for nobody');
 const h=await open();await h.goto(AT+'room/#a='+link);await h.waitForTimeout(300);ok(/Maya is on the list/.test(await h.innerText('main')),w+' not on the list');
 await h.locator('button',{hasText:'Print their papers'}).click();await h.waitForTimeout(500);ok(await h.evaluate(()=>window.printed),w+' did not print');
 const pdf=D+w+'-papers.pdf';await h.pdf({path:pdf,preferCSSPageSize:true});const all=execFileSync('pdftotext',['-layout',pdf,'-']).toString().replace(/\s+/g,' '),pages=+/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo',[pdf]).toString())[1];
 ok(/Nobody sits one tonight/.test(all)&&/Maya/.test(all)&&/Ring it and bring it next time/.test(all)&&/mark scheme, paper 1/.test(all),w+' papers: '+all.slice(0,300));ok(!/Swap papers|Pens down|spare/i.test(all),w+' papers keep an old line');ok(pages>5&&pages<13,w+' pages '+pages);
 // marks put in at home, once it's finished, still reach the host
 const code=await h.evaluate(()=>{const R=JSON.parse(localStorage.getItem('mkmath.room.v1')),x=R.students.find(s=>s.name==='Maya'),k=x.papers[x.papers.length-1];return {url:SHEET.packPaper(x,k),items:k.items}});
 const m=await open();await m.goto(AT+'paper/#p='+code.url);await m.waitForSelector('.grid');
 for(let i=0;i<code.items.length;i++)await m.locator('.g-row').nth(i).locator('label').nth(i%2?0:1).click();
 await m.locator('.grid button').click();await m.waitForSelector('.sc');await wide(m,'results');
 const back=await m.evaluate(()=>{const R=JSON.parse(localStorage.getItem('mkmath.personal.v1')),k=R.papers[R.papers.length-1];return SHEET.packMarks(R.id,k)});
 await h.goto('about:blank');await h.goto(AT+'room/#m='+back);await h.waitForTimeout(300);ok(/Marks in: \d+ out of \d+/.test(await h.innerText('main')),w+' marks did not reach the host');
}
console.log(out.length?out.join('\n'):'clean');await b.close()})();
