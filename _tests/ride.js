/* MK Ride: thousands of made-up weeks and clubs, then two families from the first tap to the changed plan sent back, for school and for a club. */
const {chromium}=require('playwright-core');const fs=require('fs');const assert=require('assert');
const {MKWeek}=require('../ride/week.js');
const errs=[];const ok=(v,m)=>{if(!v)errs.push(m)};
const all=()=>[true,true,true,true,true];
const f=(o={})=>({kids:1,seats:3,can:{am:all(),pm:all()},...o});

/* The week: every driver can do the run, nobody who can't drive is given one, shares are as even as they can be. */
function least(slots,n){                                  // smallest possible spread of drives, by trying everything (small cases only)
  let best=Infinity;const l=new Array(n).fill(0);
  (function go(i){if(i===slots.length){best=Math.min(best,l.reduce((a,x)=>a+x*x,0));return}for(const d of slots[i].can){l[d]++;go(i+1);l[d]--}})(0);return best}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let longest=0;
for(let t=0;t<4000;t++){
  const n=2+Math.floor(rnd()*4),p=[.3,.6,.9,1][t%4],row=()=>all().map(()=>rnd()<p),runs=[['am','pm'],['am'],['pm']][t%3];
  const fams=Array.from({length:n},()=>f({kids:rnd()<.85?1:2,seats:3+Math.floor(rnd()*4),can:{am:row(),pm:row()}}));
  const some=t%5?null:all().map(()=>rnd()<.5),on=some?some.filter(Boolean).length:5;
  const at=Date.now(),w=MKWeek.plan(fams,runs,some);longest=Math.max(longest,Date.now()-at);
  const kids=fams.reduce((a,x)=>a+x.kids,0);
  ok(w.slots.length===runs.length*on&&w.runs===runs.length*on&&w.slots.every(s=>!some||some[s.day]),'every run is listed, on the days they share');
  for(const s of w.slots){
    const can=fams.map((x,i)=>x.seats>=kids&&x.can[s.run][s.day]?i:-1).filter(i=>i>=0);
    ok(!!s.who===can.length>0,'a run has a driver when somebody can drive it');
    if(s.who){ok(s.who.every(d=>can.includes(d)),'only people who can drive are given it');ok(new Set(s.who).size===s.who.length,'nobody twice in a turn')}
    if(s.backup!==undefined)ok(can.includes(s.backup)&&s.backup!==s.who[0],'the backup can drive and is somebody else');
    if(s.who&&s.who.length===1&&can.length>1)ok(s.backup!==undefined,'there is a backup when there could be one')}
  const slots=w.slots.filter(s=>s.who),turns=slots.some(s=>s.who.length>1);
  if(turns)ok(new Set(w.drivers.map(d=>slots.reduce((a,s)=>a+(s.who.includes(d)?1/s.who.length:0),0).toFixed(6))).size===1,'taking turns makes it exactly equal');
  else if(slots.length&&Math.pow(n,slots.length)<2e5)ok(w.low.reduce((a,x)=>a+x*x,0)===least(slots,n),'as fair as it can be')}
ok(longest<400,'slow: '+longest+'ms');
for(const [n,runs,lo,hi] of [[2,['am','pm'],5,5],[2,['pm'],2,3],[3,['pm'],1,2],[4,['pm'],1,2],[5,['pm'],1,1],[5,['am','pm'],2,2]]){
  const w=MKWeek.plan(Array.from({length:n},()=>f({seats:5})),runs);ok(w.low.every(x=>x===lo)&&w.high.every(x=>x===hi),`${n} families ${runs}: ${w.low} ${w.high}`)}
for(const [n,on] of [[2,[1,3]],[3,[0,2,4]],[4,[0,1,3,4]]]){                // a day each: nobody shares a day with anybody else
  const w=MKWeek.plan(Array.from({length:n},()=>f({seats:5})),['am','pm'],[0,1,2,3,4].map(d=>on.includes(d)));
  ok(on.every(d=>new Set(w.slots.filter(s=>s.day===d).map(s=>s.who.join())).size===1)&&new Set(w.slots.map(s=>s.who[0])).size===n&&w.slots.every(s=>s.who.length===1),`${n} families, a day each`)}

/* A club: only people who can drive, as even as it can be, and the same turns whenever the link is opened. */
const DAY=Date.UTC(2027,0,5)/864e5,week=()=>new Array(7).fill(true),g=(o={})=>({kids:1,seats:5,club:{am:week(),pm:week()},...o});
ok(MKWeek.weekday(DAY)===1,'5 January 2027 is a Tuesday');
for(let t=0;t<2000;t++){
  const n=2+Math.floor(rnd()*4),p=[.5,.8,1][t%3],row=()=>week().map(()=>rnd()<p),split=t%2===1,days=week().map(()=>rnd()<.35);
  const fams=Array.from({length:n},()=>g({club:{am:row(),pm:row()}})),w=MKWeek.club(fams,days,split,DAY,DAY,24);
  if(!days.some(Boolean)){ok(!w.dates.length,'no days, no dates');continue}
  ok(w.dates.length===24&&w.dates.every((x,i)=>x.date>=DAY&&days[MKWeek.weekday(x.date)]&&(!i||x.date>w.dates[i-1].date)),'only its own days, in order');
  for(const x of w.dates){const wd=MKWeek.weekday(x.date);
    const can=split?['am','pm'].map(r=>fams.map((f,i)=>f.club[r][wd]?i:-1).filter(i=>i>=0)):[fams.map((f,i)=>f.club.am[wd]&&f.club.pm[wd]?i:-1).filter(i=>i>=0)];
    x.who.forEach((d,k)=>ok(can[k].length?can[k].includes(d):d===undefined,'only somebody who can'));
    if(split&&x.who[0]===x.who[1]&&x.who[0]!==undefined)ok(can[0].length===1||can[1].length===1,'one takes and another collects when they can');
    if(x.backup!==undefined)ok(can[0].includes(x.backup)&&x.backup!==x.who[0],'the backup can drive and is somebody else')}
  const later=MKWeek.club(fams,days,split,DAY,w.dates[9].date,5);
  ok(JSON.stringify(later.dates.map(x=>[x.date,x.who]))===JSON.stringify(w.dates.slice(9,14).map(x=>[x.date,x.who])),'the same turns when it is opened later');
  if(p===1){const l=fams.map((f,i)=>w.dates.slice(0,n*4).reduce((a,x)=>a+x.who.filter(d=>d===i).length,0));ok(new Set(l).size===1&&w.even,'everybody drives the same: '+l)}}
{const tue=[false,true,false,false,false,false,false],w=MKWeek.club([g(),g(),g(),g()],tue,false,DAY,DAY,8);
 ok(w.dates.map(x=>x.who[0]).join('')==='01230123','four families, one week in four: '+w.dates.map(x=>x.who[0]));
 const s=MKWeek.club([g(),g()],tue,true,DAY,DAY,4);ok(s.dates.every(x=>x.who.join('')==='01'),'one always takes, one always collects');
 const m=MKWeek.club([g({club:{am:week(),pm:week().map((v,i)=>i!==3)}}),g()],[false,true,false,true,false,false,false],false,DAY,DAY,4);
 ok(m.dates.map(x=>x.who[0]).join('')==='0101'&&m.dates[1].backup===undefined,'one of them can never do Thursdays')}

(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const base='http://127.0.0.1:8765/ride/',out='/tmp/mkbeta-shots/';fs.mkdirSync(out,{recursive:true});
async function pg(w,h){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<600,isMobile:w<600});await c.grantPermissions(['clipboard-read','clipboard-write']);const p=await c.newPage();await p.clock.setFixedTime(new Date('2027-01-02T10:00:00Z'));
  await p.route('https://formsubmit.co/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"success":"true"}'}));
  await p.addInitScript(phone=>{window.shared=[];if(phone)navigator.share=async d=>{window.shared.push(d.text)};else navigator.share=undefined},w<600);
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  p.on('request',r=>{const u=r.url();if(!u.startsWith('http://127.0.0.1')&&!u.startsWith('data:'))errs.push('goes elsewhere '+u);if(/Priya|Tom|swimming/.test(decodeURIComponent(u)))errs.push('a name left the phone')});return p}
const sentText=async(p,w)=>w<600?(await p.evaluate(()=>window.shared.slice(-1)[0])):p.evaluate(()=>navigator.clipboard.readText());
for(const [w,h] of [[390,844],[1280,900],[320,640]]){
  const p=await pg(w,h);await p.goto(base);
  /* It opens on the small ask, with words to say at the gate. Another family gets a day too, until somebody picks their own days. */
  const said=async x=>(await x.isVisible('#say'))?x.textContent('#words'):'';const tap=async(x,...d)=>{for(const n of d)await x.click(`#mine button[aria-label="${n}"]`)};
  ok((await p.textContent('#week-h'))==='You each drive 1 day a week, not 2'&&!(await p.isVisible('#one'))&&await p.isVisible('#start')&&(await p.$$('#days tr')).length===2,'first sight '+await p.textContent('#week-h'));
  ok((await said(p))==='Shall I take yours on Tuesdays, and you take mine on Thursdays? Just to try. It’s fine to say no.','words for the gate: '+await said(p));
  if(w!==320)await p.screenshot({path:out+`ride-start-${w}.png`,fullPage:true});
  await p.click('#add');ok((await p.textContent('#week-h'))==='You each drive 1 day a week, not 3'&&(await said(p))==='Shall we try sharing the school run, a day each? It’s fine to say no.','three get a day each: '+await p.textContent('#week-h')+' '+await said(p));
  await p.click('.f2 .gone');ok((await p.$$('#days tr')).length===2,'and two again');
  await tap(p,'Monday');ok(!(await p.isVisible('#start'))&&await p.isVisible('#one'),'their own days now');
  await p.click('#add');ok((await p.$$('#days tr')).length===3&&await p.getAttribute('#mine button[aria-label="Tuesday"]','aria-pressed')==='true','their days stay');
  await p.click('.f2 .gone');await tap(p,'Wednesday','Friday');
  ok((await p.textContent('#week-h'))==='You each drive 5 runs a week, not 10','all week '+await p.textContent('#week-h'));
  ok((await said(p))==='Shall we try sharing the school run? It’s fine to say no.','words for a whole week: '+await said(p));
  if(w!==320)await p.screenshot({path:out+`ride-first-${w}.png`,fullPage:true});
  await p.click('#send');ok(await p.isVisible('#err'),'asks for names');ok(!(await p.isVisible('.seats')),'seats stay out of the way');
  await p.fill('#name-0','Priya');await p.fill('#name-1','Tom');
  await p.click('label:has(#run-am)');                                     // only the run home
  ok((await p.textContent('#week-h'))==='You each drive 2 or 3 runs a week, not 5','home only '+await p.textContent('#week-h'));
  for(const d of ['Monday','Tuesday'])await p.click(`.f1 button[aria-label="${d}, home"]`);
  const cell=async n=>(await p.textContent(`#days tr:nth-child(${n}) td`));
  ok(/^Priya/.test(await cell(1))&&!/ill/.test(await cell(1)),'Priya Monday, no backup: '+await cell(1));
  await p.click('#send');await p.waitForSelector('#sent:not([hidden])');
  const text=await sentText(p,w),link=text.match(/https:\/\/mkbeta\.co\.uk\/ride\/#\S+/)[0];
  ok(/^Shall we try sharing the run home from school\? We’d each drive 2 or 3 a week instead of 5, on the same days every week\. It’s fine to say no\.\n/.test(text)&&/Mon: Priya\n/.test(text)&&/Fri: take turns \(Priya on 8 Jan, then Tom\)\n/.test(text),'text: '+text);
  if(w===390)console.log(text+'\n');
  if(w!==320)await p.screenshot({path:out+`ride-sent-${w}.png`,fullPage:true});
  await p.reload();ok(await p.inputValue('#name-0')==='Priya'&&await p.isVisible('#send')&&await p.isVisible('#who'),'still theirs to change after a reload');

  const q=await pg(w,h);await q.goto(base+'#'+link.split('#')[1]);         // the other family opens it
  ok((await q.textContent('h1'))==='Your school run'&&await q.inputValue('#name-1')==='Tom'&&!(await q.isChecked('#run-am')),'opens as sent');
  ok(/Priya 8 Jan, then Tom$/.test(await q.textContent('#days tr:nth-child(5) td')),'says whose Friday it is: '+await q.textContent('#days tr:nth-child(5) td'));
  await q.clock.setFixedTime(new Date('2027-01-09T10:00:00Z'));await q.reload();ok(/Tom 15 Jan, then Priya$/.test(await q.textContent('#days tr:nth-child(5) td')),'and whose it is the week after: '+await q.textContent('#days tr:nth-child(5) td'));
  if(w!==320)await q.screenshot({path:out+`ride-got-${w}.png`,fullPage:true});
  ok(!(await q.isVisible('#who'))&&!(await q.isVisible('#send'))&&/Say yes in your chat.*fine to say no/.test(await q.textContent('#lede'))&&!(await said(q)),'only the week, and how to say yes');
  await q.click('#change');ok(await q.isVisible('#who')&&await q.isVisible('#send')&&!(await said(q)),'can change it');
  await q.click('.f1 button[aria-label="Friday, home"]');await q.click('#send');await q.waitForSelector('#sent:not([hidden])');
  const back=await sentText(q,w);ok(back&&back!==text&&/Fri: Priya/.test(back),'the change goes back: '+back);

  await p.goto('about:blank');await p.goto(base);await tap(p,'Monday','Wednesday','Friday');await p.click('#add');await p.click('#add');                           // four children, three back seats
  ok((await p.textContent('#week-h'))==='4 children won’t fit in one car','too many: '+await p.textContent('#week-h'));ok(!(await p.isVisible('#table'))&&await p.isVisible('#big')&&await p.isVisible('.f3 .seats'),'says what to do about it');
  await p.click('#send');ok(await p.isVisible('#err'),'will not send that');
  if(w===390)await p.screenshot({path:out+'ride-full-390.png',fullPage:true});
  await p.click('.f2 .seats button:last-child');
  ok(/^2 runs|^Your week|^You each/.test(await p.textContent('#week-h')),'one bigger car drives: '+await p.textContent('#week-h'));
  await p.click('.f3 .gone');ok((await p.textContent('#week-h'))==='You each drive 3 or 4 runs a week, not 10','three families: '+await p.textContent('#week-h'));
  if(w!==320)await p.screenshot({path:out+`ride-three-${w}.png`,fullPage:true});
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scrolling '+w);
  for(const s of ['button:visible','.chip:visible','input[type=text]:visible']){const small=await p.$$eval(s.replace(':visible',''),a=>a.filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<43.5||e.getBoundingClientRect().width<30)).map(e=>e.outerHTML.slice(0,90)));ok(!small.length,`too small to tap at ${w}: ${small[0]}`)}

  /* A small first ask: a day each, sent, opened and sent back. */
  await p.goto('about:blank');await p.goto(base);await tap(p,'Monday','Wednesday');await p.click('#one');
  ok((await p.textContent('#week-h'))==='You each drive 1 day a week, not 2'&&!(await p.isVisible('#one'))&&(await p.$$('#days tr')).length===2,'a day each: '+await p.textContent('#week-h'));
  await p.fill('#name-0','Priya');await p.fill('#name-1','Tom');
  if(w!==320)await p.screenshot({path:out+`ride-one-${w}.png`,fullPage:true});
  await p.click('#send');await p.waitForSelector('#sent:not([hidden])');
  const small=await sentText(p,w);if(w===390)console.log(small+'\n');
  ok(/^Shall we try sharing the school run\? We’d each drive 1 day a week instead of 2, on the same days every week\. It’s fine to say no\.\n\nTue: Priya, both ways\nThu: Tom, both ways\n\nTo agree/.test(small)&&!/in return/.test(small),'a small ask: '+small);
  await p.reload();ok((await p.$$('#days tr')).length===2&&await p.getAttribute('#mine button[aria-label="Monday"]','aria-pressed')==='false','still two days after a reload');
  const o=await pg(w,h);await o.goto(base+small.match(/ride\/(#\S+)/)[1]);
  ok((await o.textContent('h1'))==='Your school run'&&(await o.$$eval('#days tr',a=>a.map(r=>r.innerText.replace(/\s+/g,' ')))).join('|')==='Tue Priya or Tom if ill Priya or Tom if ill|Thu Tom or Priya if ill Tom or Priya if ill','the other family sees two days: '+await o.$$eval('#days tr',a=>a.map(r=>r.innerText)));
  if(w===390)await o.screenshot({path:out+'ride-one-got-390.png',fullPage:true});
  await o.click('#change');await o.click('#mine button[aria-label="Wednesday"]');ok((await o.$$('#days tr')).length===3&&(await o.$$('.f0 .when button')).length===6,'a day more');
  await o.click('#mine button[aria-label="Wednesday"]');
  for(const d of ['Tuesday, to school','Tuesday, home','Thursday, to school','Thursday, home'])await o.click(`.f1 button[aria-label="${d}"]`);
  await o.click('#send');await o.waitForSelector('#sent:not([hidden])');ok(/car seats, what Tom does in return, and a week’s notice to stop\./.test(await sentText(o,w)),'asks what somebody who never drives does instead: '+await sentText(o,w));
  for(const d of ['Tuesday','Thursday'])await o.click(`#mine button[aria-label="${d}"]`);
  ok((await o.textContent('#week-h'))==='Which day is it?'&&!(await o.isVisible('#table'))&&!(await o.isVisible('#off'))&&!(await o.isVisible('#from-row')),'no days, no week: '+await o.textContent('#week-h'));
  await o.click('#send');ok((await o.textContent('#err'))==='Tap the days you share.','asks for a day');
  ok(await o.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scrolling, a day each '+w);
  await o.context().close();
  /* What they'd say, whoever drives and whichever way. */
  await p.goto('about:blank');await p.goto(base);const off=async(f,...d)=>{for(const n of d)await p.click(`${f} button[aria-label="${n}"]`)};
  await off('.f0','Tuesday, to school','Tuesday, home');ok((await said(p))==='Shall I take yours on Thursdays, and you take mine on Tuesdays? Just to try. It’s fine to say no.','the other way round: '+await said(p));
  await off('.f0','Thursday, to school','Thursday, home');ok((await said(p))==='Could you take mine on Tuesdays and Thursdays, just to try? What could I do for you in return? It’s fine to say no.','only they drive: '+await said(p));
  await off('.f0','Tuesday, to school','Tuesday, home','Thursday, to school','Thursday, home');await off('.f1','Tuesday, home','Thursday, home');await off('.f0','Tuesday, to school','Thursday, to school');
  ok((await said(p))==='Shall I bring them home on Tuesdays and Thursdays, and you take them to school? Just to try. It’s fine to say no.','one way each: '+await said(p));
  await off('.f0','Tuesday, home');ok((await said(p))==='','nothing to say while a run has nobody: '+await said(p));
  await p.goto('about:blank');await p.goto(base);await p.click('label:has(#run-pm)');ok((await said(p))==='Shall I take yours to school on Tuesdays, and you take mine on Thursdays? Just to try. It’s fine to say no.','mornings: '+await said(p));
  await p.click('label:has(#run-pm)');await p.click('label:has(#run-am)');ok((await said(p))==='Shall I bring yours home on Tuesdays, and you bring mine on Thursdays? Just to try. It’s fine to say no.','afternoons: '+await said(p));
  await p.goto('about:blank');await p.goto(base);await tap(p,'Monday','Wednesday','Friday');for(let i=0;i<2;i++)await p.click('#add');ok(await p.isVisible('#one'),'four families can have a day each');await p.click('#add');ok(!(await p.isVisible('#one')),'five already do');

  /* Lifts to a club: from the first tap to the other family opening it three weeks later. */
  await p.goto('about:blank');await p.goto(base);await p.click('.seg label:has(#for-club)');
  ok((await p.textContent('#week-h'))==='Which day is it?'&&!(await p.isVisible('#table'))&&!(await p.isVisible('#school'))&&!(await p.isVisible('#off'))&&!(await p.isVisible('#split')),'a club starts with its day');
  if(w!==320)await p.screenshot({path:out+`ride-club-first-${w}.png`,fullPage:true});
  await p.click('#send');ok((await p.textContent('#err'))==='Tap the club’s days.','asks for the day');
  await p.fill('#what','swimming');await p.click('#on button[aria-label="Tuesday"]');
  ok((await p.textContent('#week-h'))==='You each drive every other Tuesday','every other week: '+await p.textContent('#week-h'));
  ok(!(await p.$('.fam .when')),'nothing to tap off for one day');
  await p.fill('#name-0','Priya');await p.fill('#name-1','Tom');
  ok((await p.$$eval('#days tr',a=>a.map(r=>r.innerText.replace(/\s+/g,' ')))).join('|')==='Tue 5 Jan Priya or Tom if ill|Tue 12 Jan Tom or Priya if ill|Tue 19 Jan Priya or Tom if ill|Tue 26 Jan Tom or Priya if ill','the dates: '+await p.$$eval('#days tr',a=>a.map(r=>r.innerText)));
  await p.fill('#from','2027-01-12');await p.dispatchEvent('#from','change');ok(/12 Jan.*Priya/.test((await p.textContent('#days tr')).replace(/\s+/g,' ')),'starts when they say');
  await p.click('#send');await p.waitForSelector('#sent:not([hidden])');
  const lifts=await sentText(p,w);ok(/^Shall we try sharing lifts to swimming\? We’d each drive every other Tuesday\. It’s fine to say no\.\n\nTue 12 Jan: Priya\nTue 19 Jan: Tom\n/.test(lifts)&&/and so on\./.test(lifts),'club text: '+lifts);
  if(w===390)console.log(lifts+'\n');ok((await said(p))==='Shall we take turns driving to swimming? I’ll go first. It’s fine to say no.','words for a club: '+await said(p));
  if(w!==320)await p.screenshot({path:out+`ride-club-sent-${w}.png`,fullPage:true});
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scrolling, club '+w);
  await p.reload();ok(await p.isChecked('#for-club')&&await p.inputValue('#what')==='swimming'&&await p.inputValue('#from')==='2027-01-12'&&await p.isVisible('#who'),'the club is still theirs after a reload');
  const c=await pg(w,h);await c.clock.setFixedTime(new Date('2027-01-24T10:00:00Z'));await c.goto(base+lifts.match(/ride\/(#\S+)/)[1]);
  ok((await c.textContent('h1'))==='Your lifts to swimming'&&!(await c.isVisible('#who'))&&!(await c.isVisible('#split'))&&!(await c.isVisible('#from')),'opens as sent');
  ok(/26 Jan.*Priya/.test((await c.textContent('#days tr')).replace(/\s+/g,' ')),'opened later, it starts with whoever is next: '+await c.textContent('#days tr'));
  if(w!==320)await c.screenshot({path:out+`ride-club-got-${w}.png`,fullPage:true});
  await c.click('#change');await c.click('.chip:has(#split-yes)');ok((await c.textContent('#week-h'))==='You each drive one way','one way each: '+await c.textContent('#week-h'));
  await c.click('.f1 button[aria-label="Tuesday, there"]');await c.click('#send');await c.waitForSelector('#sent:not([hidden])');
  ok(/Tue 26 Jan: Priya takes, Tom collects\n/.test(await sentText(c,w)),'one way each, sent back: '+await sentText(c,w));
  await c.click('#on button[aria-label="Thursday"]');await c.click('#on button[aria-label="Saturday"]');await c.click('.chip:has(#split-no)');await c.click('#add');
  ok((await c.textContent('#days tr:nth-child(9)')).length>0&&await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'three days, three families');
  ok((await c.textContent('#week-h'))==='You each drive 1 time in 3','three families: '+await c.textContent('#week-h'));
  if(w!==320)await c.screenshot({path:out+`ride-club-three-${w}.png`,fullPage:true});
  for(const d of ['Monday','Wednesday','Friday','Sunday'])await c.click(`#on button[aria-label="${d}"]`);
  ok(await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'every day still fits at '+w);
  for(const s of ['button','.chip','.seg label','input[type=text]','input[type=date]']){const small=await c.$$eval(s,a=>a.filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<43.5||e.getBoundingClientRect().width<30)).map(e=>e.outerHTML.slice(0,90)));ok(!small.length,`too small to tap at ${w}, club: ${small[0]}`)}
  await c.click('.seg label:has(#for-school)');ok((await c.textContent('#week-h'))==='You each drive 1 day a week, not 3','back to the school run: '+await c.textContent('#week-h'));
  await c.context().close();
  /* The school run on foot: no seats to count, and nobody "drives". From the first tap to the other family changing it. */
  await p.goto('about:blank');await p.goto(base);await p.click('.seg label:has(#for-walk)');
  ok((await p.textContent('#week-h'))==='You each do 1 day a week, not 2','on foot: '+await p.textContent('#week-h'));
  ok(!(await p.$('.fam .num'))&&!(await p.isVisible('#big')),'no children or seats to count on foot');
  if(w!==320)await p.screenshot({path:out+`ride-walk-first-${w}.png`,fullPage:true});
  await tap(p,'Monday','Wednesday','Friday');await p.click('#add');await p.click('#add');ok((await p.textContent('#week-h'))==='You each do 2 to 4 walks a week, not 10','four families on foot: '+await p.textContent('#week-h'));
  await p.click('.f3 .gone');await p.click('.f2 .gone');await p.click('#one');
  await p.fill('#name-0','Priya');await p.fill('#name-1','Tom');
  ok((await p.textContent('#week-h'))==='You each do 1 day a week, not 2','a day each on foot: '+await p.textContent('#week-h'));
  await p.click('#send');await p.waitForSelector('#sent:not([hidden])');
  const foot=await sentText(p,w);if(w===390)console.log(foot+'\n');
  ok(/^Shall we try sharing the school walk\? We’d each do 1 day a week instead of 2, on the same days every week\. It’s fine to say no\.\n\nTue: Priya, both ways\nThu: Tom, both ways\n\nTo agree: who steps in if someone’s ill, how long we wait, club days, telling school who collects, how they cross roads, and a week’s notice to stop\.\n/.test(foot)&&!/driv|car/.test(foot.split('See it')[0]),'on foot, sent: '+foot);
  await p.reload();ok(await p.isChecked('#for-walk')&&await p.inputValue('#name-0')==='Priya','still on foot after a reload');
  if(w!==320)await p.screenshot({path:out+`ride-walk-sent-${w}.png`,fullPage:true});
  const g=await pg(w,h);await g.goto(base+foot.match(/ride\/(#\S+)/)[1]);
  ok((await g.textContent('h1'))==='Your school walk'&&(await g.$$('#days tr')).length===2&&!(await g.isVisible('#who')),'opens as sent, on foot');
  if(w===390)await g.screenshot({path:out+'ride-walk-got-390.png',fullPage:true});
  await g.click('#change');for(const d of ['Tuesday, to school','Thursday, to school'])for(const f of ['.f0','.f1'])await g.click(`${f} button[aria-label="${d}"]`);
  ok((await g.textContent('#week-h'))==='2 walks have nobody yet','says which walks have nobody: '+await g.textContent('#week-h'));
  await g.click('label:has(#run-am)');ok((await g.textContent('#week-h'))==='You each do 1 walk a week, not 2','only the walk home: '+await g.textContent('#week-h'));
  await g.click('#send');await g.waitForSelector('#sent:not([hidden])');ok(/^Shall we try sharing the walk home from school\? We’d each do 1 walk a week instead of 2/.test(await sentText(g,w)),'the walk home: '+await sentText(g,w));
  ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)&&await g.$$eval('.seg label',a=>new Set(a.map(e=>e.getBoundingClientRect().top)).size===1),'one row of choices, no sideways scrolling on foot '+w);
  await g.click('.seg label:has(#for-school)');ok(/^You each drive/.test(await g.textContent('#week-h'))&&await g.isVisible('.fam .num'),'and back to the car: '+await g.textContent('#week-h'));
  await g.context().close();
  /* A link sent before 26 December 2026 has no first date. */
  const old=Buffer.from(JSON.stringify([1,2,['Priya',1,3,31,31],['Tom',1,3,31,28]])).toString('base64url');
  await p.goto('about:blank');await p.goto(base+'#'+old);ok((await p.textContent('h1'))==='Your school run'&&/Take turnsPriya, then Tom$/.test(await p.textContent('#days tr:nth-child(5) td')),'an old link still opens: '+await p.textContent('#days tr:nth-child(5) td'));

  await p.goto('about:blank');await p.goto(base+'#not-a-plan-at-all');ok((await p.textContent('h1'))==='Share the school run','a broken link still works');
  const bad=Buffer.from(JSON.stringify([1,3,['<img src=x onerror=alert(1)>',99,-4,31,31],['B',1,3,31,31]])).toString('base64url');
  await p.goto('about:blank');await p.goto(base+'#'+bad);ok(!(await p.$('#days img')),'names are only ever text');
  await p.context().close();await q.context().close()}

/* The way mkride.co.uk shows it. */
const p=await pg(390,844);await p.goto(base);
await p.setContent(`<div style="margin:0 22px"><iframe id="mkr" src="${base}" title="MK Ride" allow="web-share; clipboard-write" style="width:100%;border:0;height:900px"></iframe></div><script>addEventListener('message',function(e){if(e.data&&e.data.type==='mkride-height')document.getElementById('mkr').style.height=e.data.height+'px'})</script>`);
await p.waitForTimeout(800);const fr=p.frames()[1];
ok(await fr.evaluate(()=>getComputedStyle(document.querySelector('.foot')).display==='none'&&document.documentElement.scrollHeight<=innerHeight+1),'fits its frame');
await p.screenshot({path:out+'ride-inside-390.png',fullPage:true});
/* A parent with nobody to share with. */
await fr.click('#nobody summary');await p.waitForTimeout(400);
ok(await fr.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'its frame grows when "Nobody to share with?" opens');
for(const w of [320,390,1280]){const n=await pg(w,844);await n.goto(base);
  ok(!(await n.isVisible('#nobody li')),'the other ways to school start closed');
  await n.click('#nobody summary');ok((await n.$$eval('#nobody a',a=>a.map(e=>e.href))).join()==='https://getaroundmk.org.uk/on-board/bus-tickets/all-in-one,https://www.milton-keynes.gov.uk/highways/bus-rail-and-taxis/bus-timetables-and-maps,tel:+441908252526,https://www.milton-keynes.gov.uk/schools-and-lifelong-learning/information-parents/school-travel-support','the places to go');
  ok(/£2 at most/.test(await n.textContent('#nobody li:first-child'))&&/under 14s need an adult/.test(await n.textContent('#nobody li:nth-child(3)')),'what the bus costs before the card comes, and who can’t use MK Connect alone');
  ok(await n.isVisible('#nobody li:last-child')&&await n.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'the other ways to school fit at '+w);
  if(w!==320)await n.screenshot({path:out+`ride-nobody-${w}.png`,fullPage:true});
  await n.goto('about:blank');await n.goto(base+'#'+Buffer.from(JSON.stringify([1,3,['A',1,3,31,31],['B',1,3,31,31]])).toString('base64url'));
  ok(await n.isVisible('.got')&&!(await n.isVisible('#nobody')),'a plan someone sent you doesn’t ask if you have nobody');await n.context().close()}
console.log(errs.length?[...new Set(errs)].join('\n'):'ride clean');await b.close();process.exit(errs.length?1:0)})();
