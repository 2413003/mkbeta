// MK Pets after ask.patch: from the first tap to the message, the vets and the links, at 390 and 1280px, by night and by day. Nothing is really sent.
// In mkpets, after git apply: python3 -I -m http.server 8791 & then: NO_PROXY=127.0.0.1 node test.js. Prints "clean", or what is wrong.
// Pictures go to /tmp/mkpets-shots.
const {chromium}=require('playwright');const out=[];const bad=m=>out.push(m);
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]) for(const now of ['2026-12-29T21:00:00Z','2027-01-05T11:00:00Z']) for(const share of [true,false]) {
 const c=await b.newContext({viewport:{width:w,height:w===390?844:900},hasTouch:w===390,timezoneId:'Europe/London',locale:'en-GB'});
 if(!share)await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://127.0.0.1:8791'});
 await c.addInitScript(s=>{window.shared=[];Object.defineProperty(navigator,'share',{configurable:true,value:s?async d=>{window.shared.push(d.text)}:undefined})},share);
 const p=await c.newPage();await p.clock.install({time:new Date(now)});
 p.on('pageerror',e=>bad('ERR '+e.message));p.on('console',m=>{if(m.type()==='error')bad('CON '+m.text())});
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1')&&r.request().method()==='GET')return r.continue();bad('OUT '+u);return r.abort()});
 const day=now.includes('01-05'),tag=`${w}-${day?'day':'night'}-${share?'share':'copy'}`,shot=async n=>{if(day||!share)return;await p.waitForTimeout(450);await p.screenshot({path:`/tmp/mkpets-shots/${w}-${n}.png`})};
 const wide=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(`${tag} ${n} sideways ${o}`)};
 // home: no promise we can't keep, nothing to book, no work to apply for
 await p.goto('http://127.0.0.1:8791/');await p.waitForTimeout(500);await p.clock.runFor(1500);
 const body=await p.innerText('body');for(const x of ['Christmas','week’s free','neighbours','Book','Work with','Puppy','£13'])if(body.includes(x))bad(tag+' still says '+x);
 if(await p.locator('.tile').count()!==3)bad(tag+' dog tiles');await wide('home');await shot('home');
 // a dog's walks
 await p.locator('.tile[href="#walk"]').click();await p.waitForSelector('#sheet[open]');await p.clock.runFor(400);
 if(!/theparkstrust\.com.*dog-walking/.test(await p.locator('.body a.btn').getAttribute('href')))bad(tag+' walkers link');await shot('walk');
 await p.keyboard.press('Escape');await p.waitForTimeout(200);if(p.url().includes('#'))bad(tag+' url after walk '+p.url());
 // a cat, going away
 await p.locator('.kinds label',{hasText:'Cat'}).click();await p.fill('#name','Luna');if(await p.locator('.tile').count()!==2)bad(tag+' cat tiles');
 await p.locator('.tile[href="#home"]').click();await p.waitForSelector('#sheet[open]');await p.clock.runFor(400);
 const msg=()=>p.inputValue('#msg');
 if(!/^Hi! Could you feed Luna while I’m away\? About 15 minutes, once a day\./.test(await msg()))bad(tag+' first message '+await msg());
 await p.fill('#f-from','2027-02-13');await p.dispatchEvent('#f-from','change');if(!/from Saturday 13 February\?/.test(await msg()))bad(tag+' one date '+await msg());
 await p.fill('#f-to','2027-02-19');await p.dispatchEvent('#f-to','change');if(!/from Saturday 13 to Friday 19 February\?/.test(await msg()))bad(tag+' dates '+await msg());
 await p.fill('#f-to','2027-03-02');await p.dispatchEvent('#f-to','change');if(!/from Saturday 13 February to Tuesday 2 March\?/.test(await msg()))bad(tag+' two months '+await msg());
 await p.fill('#f-to','2027-02-13');await p.dispatchEvent('#f-to','change');if(!/on Saturday 13 February\?/.test(await msg()))bad(tag+' one day '+await msg());
 await p.locator('.chips label',{hasText:'Twice'}).click();if(!/twice a day/.test(await msg()))bad(tag+' twice');
 for(const x of ['that’s completely fine','photo each time','return the favour'])if(!(await msg()).includes(x))bad(tag+' message lost '+x);
 await p.locator('.body').evaluate(e=>e.scrollTop=0);await shot('ask');
 const cut=await p.locator('#msg').evaluate(e=>e.scrollHeight-e.clientHeight);if(cut>2)bad(tag+' message cut off by '+cut);
 await p.fill('#msg','My own words');await p.locator('.chips label',{hasText:'Once'}).click();if(await msg()!=='My own words')bad(tag+' wrote over their words');
 await p.locator('#send').click();await p.waitForTimeout(150);
 if(share){if((await p.evaluate(()=>window.shared)).join()!=='My own words')bad(tag+' not shared');}
 else{if(await p.innerText('#send')!=='Copied')bad(tag+' copied '+await p.innerText('#send'));if(await p.evaluate(()=>navigator.clipboard.readText())!=='My own words')bad(tag+' clipboard');}
 // the nurses: nearest first, two to start with, all on asking
 await p.selectOption('#f-near','Broughton');if(!/^The Pet Practice/.test(await p.locator('#list li').first().innerText()))bad(tag+' nearest vet');
 if(await p.locator('#list a.tel').count()!==2)bad(tag+' vets to start');await p.click('#all');if(await p.locator('#list a.tel').count()!==15)bad(tag+' all vets');
 // sitters: Rover's price is for cats only
 if(await p.locator('.step:last-child .rows li').count()!==3)bad(tag+' cat sitters');await p.locator('.body').evaluate(e=>e.scrollTop=e.scrollHeight);await shot('sitters');await wide('ask');
 for(const a of await p.locator('#sheet a[target=_blank]').evaluateAll(l=>l.map(x=>[x.href,x.rel])))if(!a[0].startsWith('https://')||a[1]!=='noopener')bad(tag+' link '+a);
 await p.locator('.x').click();await p.waitForTimeout(200);if(await p.locator('#sheet[open]').count())bad(tag+' sheet stuck');
 // other pets and names that would break a page
 await p.locator('.kinds label',{hasText:'Rabbit'}).click();await p.fill('#name','<b>Flopsy & Mopsy</b>');await p.locator('.tile[href="#home"]').click();await p.waitForSelector('#sheet[open]');
 if(await p.locator('.sh h2 b').count())bad(tag+' name as code');if(await p.locator('.step:last-child .rows li').count()!==2)bad(tag+' rabbit sitters');
 await p.locator('.x').click();await p.waitForTimeout(200);
 // vets
 await p.locator('.sos').click();await p.waitForSelector('#near');await p.clock.runFor(300);const v=await p.innerText('#sheet');
 if(day?!/Call your own vet/.test(v):!/Vets Now is open[\s\S]*01908 590944[\s\S]*No answer\? Ring your own vet/.test(v))bad(tag+' vets '+v.slice(0,200));
 if(await p.inputValue('#f-near')!=='Broughton'||await p.locator('#list a.tel').count()!==4)bad(tag+' vets list');await shot('vets');
 // old links people may have kept
 for(const h of ['train','join','walk']){await p.goto('about:blank');await p.goto('http://127.0.0.1:8791/#'+h);await p.waitForTimeout(150);if(await p.locator('#sheet[open]').count())bad(tag+' #'+h+' opened for a rabbit');}
 await c.close();
}
// what an older visit left on the device is tidied: no name, phone or email kept
const c=await b.newContext();await c.addInitScript(()=>{if(!localStorage.mkpets)localStorage.mkpets=JSON.stringify({kind:'cat',pets:{cat:{name:'Tom'}},area:'Willen',who:'A',phone:'1',email:'a@b.c'})});
const p=await c.newPage();await p.goto('http://127.0.0.1:8791/');await p.locator('.kinds label',{hasText:'Dog'}).click();const k=await p.evaluate(()=>localStorage.mkpets);if(/email|phone|who/.test(k)||!/Tom/.test(k))bad('kept '+k);
console.log(out.length?out.join('\n'):'clean');await b.close()})()
