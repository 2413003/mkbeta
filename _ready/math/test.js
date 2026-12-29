// MK Math after evening.py, as one Year 11 student: book, the host prints, marks on a phone, pick a question to fix, marks back to the host.
// In mkmath-site, after running evening.py: python3 -I -m http.server 8792 & then: NO_PROXY=127.0.0.1 node test.js. Prints "clean", or what is wrong.
// Nothing is really sent. Pictures and the printed evening go to /tmp/mkmath-shots.
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const out=[],ok=(v,m)=>{if(!v)out.push(m)},AT='http://127.0.0.1:8792/',D='/tmp/mkmath-shots/';fs.mkdirSync(D,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]){
 const sent=[];const open=async()=>{const c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,timezoneId:'Europe/London'});
  await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(AT))return r.continue();if(/formsubmit/.test(u)){sent.push(r.request().postData());return r.fulfill({json:{success:'true'}})}out.push('OUT '+u);return r.abort()});
  const p=await c.newPage();p.on('pageerror',e=>out.push(w+' ERR '+e.message));await p.clock.setFixedTime(new Date('2026-12-28T10:00:00Z'));await p.addInitScript(()=>{window.print=()=>{window.printed=1}});return p};
 const wide=async(p,n)=>ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways '+n);
 // the page she lands on
 const s=await open();await s.goto(AT);const page=await s.innerText('main');await wide(s,'home');
 for(const x of ['55 minutes','Swap papers','everyone around you','so hard you can’t start'])ok(!page.includes(x),w+' home still says '+x);
 for(const x of ['Stuck? Ring it and move on','someone at the table to help'])ok(page.includes(x),w+' home lacks '+x);
 await s.locator('text=Stuck? Ring it').scrollIntoViewIfNeeded();await s.screenshot({path:D+w+'-home.png'});
 // book
 const f=s.locator('#join');await f.locator('[name=student]').fill('Maya');await f.locator('[name=email]').fill('parent@example.com');
 await f.locator('.date').first().click();await f.locator('.chip',{hasText:'Foundation'}).click();await f.locator('[name=grade]').selectOption('3');
 await f.locator('#join-send').click();await s.waitForSelector('.booked');ok(/You’re booked, Maya/.test(await f.innerText()),w+' booking');ok(sent.length===1,w+' sent '+sent.length);
 const link=((sent[0]||'').match(/room\/#a=([\w-]+)/)||[])[1];ok(link,w+' no link for the host');
 // the host prints
 const h=await open();await h.goto(AT+'room/#a='+link);await h.waitForTimeout(300);ok(/Maya is on the list/.test(await h.innerText('main')),w+' not on the list');
 await h.locator('button',{hasText:/Print the evening/}).click();await h.waitForTimeout(500);ok(await h.evaluate(()=>window.printed),w+' did not print');
 const pdf=D+w+'-evening.pdf';await h.pdf({path:pdf,preferCSSPageSize:true});const t=n=>execFileSync('pdftotext',['-f',''+n,'-l',''+n,'-layout',pdf,'-']).toString().replace(/\s+/g,' ');
 ok(/Tick the ones you can do, ring the ones you don’t like the look of/.test(t(1))&&/What nearly put you off coming/.test(t(1))&&/Their adult stays with the chess/.test(t(1))&&/No need to explain it/.test(t(1))&&/every parent|one question a day until next time/.test(t(1)),w+' host sheet runs over: '+t(1).slice(-160));
 ok(!/55 minutes|in front of them|No help during/.test(t(1)),w+' host sheet keeps an old line');ok(/^ ?Helping someone fix a question/.test(t(2))&&/They pick the question/.test(t(2)),w+' card for the helper');
 ok(/Maya/.test(t(3))&&/3[0-3] minutes/.test(t(3))&&/Ring the ones you don’t like the look of/.test(t(3)),w+' cover '+t(3).slice(0,300));
 // ten students: the host sheet still fits one side
 if(w===390){const x=await h.evaluate(()=>{const R=JSON.parse(localStorage.getItem('mkmath.room.v1')),k=R.students.find(s=>s.name==='Maya');for(let i=0;i<9;i++)R.students.push({...k,id:'0000000'+i,name:'Christopher '+i,papers:[]});localStorage.setItem('mkmath.room.v1',JSON.stringify(R));return R.students.length});
  await h.reload();await h.locator('button',{hasText:/Print the evening/}).click();await h.waitForTimeout(800);await h.pdf({path:D+'ten.pdf',preferCSSPageSize:true});const q=execFileSync('pdftotext',['-f','2','-l','2',D+'ten.pdf','-']).toString();ok(/^\s*Helping someone/.test(q),'ten students: host sheet runs over')}
 // her phone
 const code=await h.evaluate(()=>{const R=JSON.parse(localStorage.getItem('mkmath.room.v1')),x=R.students.find(s=>s.name==='Maya'),k=x.papers[x.papers.length-1];return {url:SHEET.packPaper(x,k),items:k.items}});
 const m=await open();await m.goto(AT+'paper/#p='+code.url);await m.waitForSelector('.grid');
 for(let i=0;i<code.items.length;i++){const max=code.items[i][3],got=i<3?max:i%2?0:1;await m.locator('.g-row').nth(i).locator('label').nth(Math.min(got,max)).click()}
 await m.locator('.grid button').click();await m.waitForSelector('.sc');await wide(m,'results');await m.screenshot({path:D+w+'-results.png',fullPage:true});
 const back=await m.evaluate(()=>{const R=JSON.parse(localStorage.getItem('mkmath.personal.v1')),k=R.papers[R.papers.length-1];return SHEET.packMarks(R.id,k)});
 await m.locator('button',{hasText:'Fix a question you dropped'}).click();await m.waitForSelector('.chips');await wide(m,'fix');
 const nums=(await m.locator('.chips .chip').allInnerTexts()).map(x=>+x.trim());const lost=code.items.map((q,i)=>i+1).filter(i=>i>3&&((i-1)%2?0:1)<code.items[i-1][3]);
 ok(nums.join()===lost.join(),w+' to pick from '+nums+' not '+lost);
 const last=nums[nums.length-1],first=+(await m.innerText('h1')).match(/\d+/)[0];ok(nums.includes(first),w+' offers '+first);await m.screenshot({path:D+w+'-fix.png'});
 await m.locator('.chips .chip').nth(nums.length-1).click();ok(new RegExp('Fix question '+last+'$').test((await m.innerText('h1')).trim()),w+' did not go to '+last);
 await m.locator('button',{hasText:'Show the answer'}).click();await m.locator('button',{hasText:'Not yet'}).click();ok(await m.locator('.chips').count()===0,w+' chips on another try');
 await m.locator('button',{hasText:'Show the answer'}).click();await m.locator('button',{hasText:'I got it right'}).click();await m.waitForSelector('.sc');ok(/1 question fixed so far/.test(await m.innerText('main')),w+' not counted');
 await m.locator('button',{hasText:'Fix another'}).click();ok(!(await m.locator('.chips .chip').allInnerTexts()).map(x=>+x.trim()).includes(last),w+' offers a fixed question again');
 // marks back to the host
 await h.goto('about:blank');await h.goto(AT+'room/#m='+back);await h.waitForTimeout(300);ok(/Marks in: \d+ out of \d+/.test(await h.innerText('main')),w+' marks did not reach the host');
}
console.log(out.length?out.join('\n'):'clean');await b.close()})();
