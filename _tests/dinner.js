/* MK Food, one dish on one evening: whoever cooks writes the message, then someone opens its link and orders, at 320, 390 and 1280px. Uses today's mkfood.co.uk,
   so it also says when that site has changed shape. To try a change to the shop before it's live: SHOP=/path/to/mkfood/index.html node _tests/dinner.js. Stripe is answered inside the test browser, so nothing is ever ordered. */
const {chromium}=require('playwright-core');const fs=require('fs');const {execFileSync}=require('child_process');
const errs=[],ok=(v,m)=>{if(!v)errs.push(m)};const url='http://127.0.0.1:8765/dinner/',out='/tmp/mkbeta-shots/';
const get=u=>execFileSync('curl',['-sSL','--fail',u],{maxBuffer:3e7}),SHOP=process.env.SHOP?fs.readFileSync(process.env.SHOP,'utf8'):get('https://mkfood.co.uk/').toString(),kept={};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.mkdirSync(out,{recursive:true});
async function open(w,path,now,shop,zone){const c=await b.newContext({viewport:{width:w,height:w>600?900:844},isMobile:w<600,hasTouch:w<600,timezoneId:zone||'Europe/London',permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();p.setDefaultTimeout(5000);p.paid=[];
 p.on('pageerror',e=>errs.push(w+' '+path+' '+e.message));await p.clock.install({time:new Date(now||'2027-01-07T18:00:00Z')});
 await p.route('https://buy.stripe.com/**',r=>{p.paid.push(r.request().url());r.fulfill({status:200,contentType:'text/html',body:'checkout'})});
 await p.route('https://mkfood.co.uk/**',r=>{const u=r.request().url();if(/\.webp/.test(u))return r.fulfill({status:200,contentType:'image/webp',body:kept[u]=kept[u]||get(u)});
  if(shop==='down')return r.abort();r.fulfill({status:200,contentType:'text/html',headers:{'access-control-allow-origin':'*'},body:typeof shop==='string'?shop:SHOP})});
 await p.goto(url+path);await p.waitForSelector('#eat:not([hidden]),#off:not([hidden]),#make:not([hidden])');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways '+path);return p}
const shot=(p,n)=>p.screenshot({path:out+n+'.png',fullPage:true}),LINK='?d=tikka-20270109-18-Galen&cook=day',OLD='?d=tikka-20270109-18-Galen',AHEAD=OLD+'&cook=before';
for(const w of [320,390,1280]){
 // ---- whoever cooks
 let p=await open(w,'');ok(await p.locator('#ready').isHidden(),w+' a message with no cook');ok(await p.locator('#dishes .chip').count()===6,w+' dishes');
 ok(await p.inputValue('#days')==='2027-01-16',w+' starts on '+await p.inputValue('#days'));await p.selectOption('#days','2027-01-09');await p.fill('#name','  Galen!');
 ok(await p.inputValue('#text')==='I’m cooking chicken tikka and rice on Saturday 9 January. £4, hot, at your door 6 to 7pm. Want one? No need to reply if not.\nhttps://mkbeta.co.uk/dinner/'+LINK,w+' message '+await p.inputValue('#text'));await shot(p,`dinner-make-${w}`);
 await p.click('#copy');await p.waitForTimeout(100);ok((await p.innerText('#copy'))==='Copied'&&(await p.evaluate(()=>navigator.clipboard.readText())).endsWith(LINK),w+' copy');ok(await p.getAttribute('#see','href')==='./'+LINK,w+' see '+await p.getAttribute('#see','href'));
 await p.locator('#dishes .chip',{hasText:'Beef Bolognese'}).click();await p.locator('#hours .chip',{hasText:'12 to 1pm'}).click();ok(/beef bolognese on Saturday 9 January\. £4, hot, at your door 12 to 1pm.*\n.*bolognese-20270109-12-Galen&cook=day$/.test(await p.inputValue('#text')),w+' another dish');
 await p.locator('#maker .chip',{hasText:'Before, then heat it'}).click();ok(/^I’m bringing beef bolognese on Saturday 9 January\. Cooked ahead, then heated\. £4, hot, .*&cook=before$/s.test(await p.inputValue('#text')),w+' cooked ahead: '+await p.inputValue('#text'));ok(/Send it once/.test(await p.innerText('#ready'))&&/only send it to people who bought one or asked/.test(await p.innerText('#ready')),w+' asks people twice');
 // ---- the person who was sent it
 p=await open(w,LINK);await p.waitForFunction(()=>document.getElementById('photo').naturalWidth>0);await shot(p,`dinner-${w}`);const t=(await p.innerText('main')).replace(/\s+/g,' ');
 for(const x of ['Saturday 9 January','Chicken Tikka & Rice','Hot, at your door, 6 to 7pm.','Order, £4','Order by 4pm on the day','Milton Keynes only','Cooked That day, by Galen','Food hygiene rating 4 out of 5','Chicken breast in a tomato, yogurt and garam masala sauce, with rice. 460g, for one.','Not this time? That’s fine. If you’d like to hear about the next one, tell Galen.','Contains milk. May contain traces of celery, egg, mustard, soya or wheat.'])ok(t.includes(x),w+' missing: '+x);
 const top=await p.locator('#order').boundingBox();ok(top.y+top.height<844,w+' button below the first screen, at '+Math.round(top.y+top.height));ok((await p.locator('#contains').boundingBox()).y<top.y,w+' allergens come after the button');
 await p.click('summary');const d=await p.innerText('details');ok(/Cooked rice \(37%\)/.test(d)&&/not suitable if you have coeliac disease/.test(d)&&await p.locator('#allergy a[href="mailto:hello@mkfood.co.uk"]').count()===1&&await p.locator('#ingredients b').count()===1,w+' ingredients');
 await p.click('#less',{force:true});ok((await p.innerText('#n'))==='1',w+' none');await p.click('#more');ok((await p.innerText('#order'))==='Order 2, £8',w+' two: '+await p.innerText('#order'));await p.click('#less');
 await p.evaluate(()=>{navigator.share=x=>{window.shared=x;return Promise.resolve()}});await p.click('#share');const s=await p.evaluate(()=>window.shared);ok(s.text==='Galen’s cooking chicken tikka and rice on Saturday 9 January. £4, hot, at your door 6 to 7pm. Want one?'&&s.url==='https://mkbeta.co.uk/dinner/'+LINK+'&from=friend',w+' share '+JSON.stringify(s));
 await p.click('#order');await p.waitForURL('https://buy.stripe.com/**');const once=/ONCE='(\w+)/.exec(SHOP)[1];ok(p.paid.length===1&&p.paid[0]===`https://buy.stripe.com/${once}?client_reference_id=1meals-Tikka1-Day20270109-Warm-6to7pm-ref-ask`,w+' checkout '+p.paid);
}
// ---- the same order made in the shop reaches Stripe the same way, and how many taps each takes
{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();p.setDefaultTimeout(5000);await p.clock.install({time:new Date('2027-01-07T18:00:00Z')});let paid='',taps=0;
 await p.route('https://buy.stripe.com/**',r=>{paid=r.request().url();r.fulfill({status:200,contentType:'text/html',body:'checkout'})});
 await p.route('https://mkfood.co.uk/**',r=>r.request().url()==='https://mkfood.co.uk/?utm_source=ask'?r.fulfill({status:200,contentType:'text/html',body:SHOP}):r.fulfill({status:200,contentType:'text/plain',body:''}));
 await p.goto('https://mkfood.co.uk/?utm_source=ask');const tap=async q=>{await p.locator(q).first().click();taps++;await p.waitForTimeout(50);await p.clock.runFor(400)};
 await tap('#menu [data-dish=tikka] .more');await p.selectOption('#slot','2027-01-09 18');taps+=2;await p.clock.runFor(400);await tap('#buy');await p.waitForURL('https://buy.stripe.com/**');   // the phone's own list: one tap opens it, one picks
 const f=await open(390,LINK);await f.click('#order');await f.waitForURL('https://buy.stripe.com/**');ok(f.paid[0]===paid,'the shop sends '+paid+' and this page '+f.paid[0]);console.log('taps to the checkout: '+taps+' in the shop, 1 here')}
// ---- what the page says about when it was cooked is what the cook said, and a link that doesn't say claims nothing
for(const [l,says,shares] of [[AHEAD,'Cooked Ahead of time, by Galen, then heated',/^Galen’s bringing chicken tikka and rice on Saturday 9 January\. Cooked ahead, then heated\. £4.*Want one\?$/],[OLD,'Cooked By Galen Kitchen',/^Galen’s making chicken/],[OLD+'&cook=toString','Cooked By Galen Kitchen',/^Galen’s making chicken/],[LINK+'&from=friend','Cooked That day, by Galen',/^Galen’s cooking chicken/]]){
 const c=await open(390,l),t=(await c.innerText('main')).replace(/\s+/g,' ');ok(t.includes(says)&&(l===LINK+'&from=friend'||l===AHEAD||!/That day|Ahead/.test(t)),'cooked when? '+l);ok(l.includes('friend')===!t.includes('Not this time?'),'a friend is told to ask a cook they may not know '+l);
 await c.evaluate(()=>{navigator.share=x=>{window.shared=x;return Promise.resolve()}});await c.click('#share');const s=await c.evaluate(()=>window.shared);ok(shares.test(s.text)&&(!/cook=(day|before)/.test(l)||s.url.includes(/cook=\w+/.exec(l)[0]+'&')),'passed on '+JSON.stringify(s));if(l===AHEAD)await shot(c,'dinner-ahead-390')}
// ---- days and hours
let p=await open(390,LINK+'&from=friend','2027-01-09T09:00:00Z');ok(/Today, Saturday 9 January/.test(await p.innerText('main'))&&/Order by 4pm today/.test(await p.innerText('#by'))&&/ref-friend$/.test(await p.getAttribute('#order','href')),'on the day');
for(let i=0;i<14;i++)await p.click('#more',{force:true});ok((await p.innerText('#order'))==='Order 10, £40','most: '+await p.innerText('#order'));await shot(p,'dinner-today-390');
p=await open(390,LINK,'2027-01-08T09:00:00Z');ok(/Tomorrow, Saturday/.test(await p.innerText('#day')),'tomorrow');
p=await open(390,LINK,'2027-01-09T15:59:00Z',null,'Pacific/Auckland');ok(await p.locator('#order').isVisible(),'closed early, or by the phone’s own clock');
await p.clock.setFixedTime(new Date('2027-01-09T16:01:00Z'));await p.click('#order');await p.waitForSelector('#off:not([hidden])');ok(!p.paid.length,'ordered too late from an open page');
p=await open(390,LINK,'2027-01-09T16:01:00Z');await shot(p,'dinner-closed-390');ok(/It was chicken tikka and rice on Saturday 9 January\. /.test(await p.innerText('main'))&&/This dinner has closed/.test(await p.innerText('main'))&&/Ask Galen what’s next/.test(await p.innerText('main'))&&await p.locator('#eat').isHidden()&&await p.getAttribute('#off-a','href')==='https://mkfood.co.uk/?utm_source=ask','still open after 4pm');
p=await open(390,'','2026-12-31T21:00:00Z');ok(await p.inputValue('#days')==='2027-01-09'&&!(await p.innerText('#days')).includes('Friday 1 January'),'tonight it starts on '+await p.inputValue('#days'));
// ---- links that don't add up, and closed days
for(const x of ['?d=','?d=tikka-20270109-18','?d=pizza-20270109-18-Galen','?d=tikka-20270231-18-Galen','?d=tikka-20270109-17-Galen','?d=tikka-20270109-18-%3Cb%3E123'.replace('b%3E123','%3E'),'?d=chilli-20280101-18-Galen']){p=await open(390,x);ok(await p.locator('#off').isVisible()&&await p.locator('#eat').isHidden(),'sells '+x)}
p=await open(390,'?d=tikka-20270109-18-%3Cimg%20src%3Dx%3EAnne-Marie%20O’Neil');ok((await p.innerText('#cook')).length<=23&&!await p.locator('#cook img').count(),'name '+await p.innerText('#cook'));
// ---- the shop can't be read, or has changed: nothing is sold here
const less=(a,z)=>{const s=SHOP.replace(a,z);if(s===SHOP)errs.push('nothing to change for '+a);return s};
for(const x of ['down','<h1>Sorry</h1>',less("ONCE='","TWICE='"),less('EACH=400','EACH=four'),less(/<p class="has">Contains <b>milk<\/b>\. May contain traces of celery, egg, mustard, soya or wheat\.<\/p>/g,''),less('id="allergy"','id="else"'),less('HOURS=[[','TIMES=[[')])for(const l of [LINK,'']){p=await open(390,l,null,x);
 const lost=x.includes('ONCE=')&&x.includes('EACH=400')&&x.includes('id="allergy"')&&x.includes('HOURS=[[');   // only that dish is lost, so the others can still be sent
 ok(await p.locator('#eat').isHidden()&&!await p.locator('a[href*="buy.stripe.com"]').count()&&(lost&&!l||await p.locator('#off').isVisible()),'sells from a broken shop '+l+x.slice(0,30));if(x==='down'&&l)await shot(p,'dinner-down-390')}
// ---- no same-day orders: the evening before is the last chance
p=await open(390,LINK,null,less('NOTICE=2,','NOTICE=24,'));ok(/Order by the end of Friday/.test(await p.innerText('#by')),'by '+await p.innerText('#by'));p=await open(390,LINK,'2027-01-09T09:00:00Z',less('NOTICE=2,','NOTICE=24,'));ok(await p.locator('#off').isVisible(),'same day when there is none');
await b.close();console.log(errs.length?errs.join('\n'):'clean')})();
