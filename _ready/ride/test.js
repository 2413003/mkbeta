// mkride.co.uk after front.py, at 390 and 1280px: it opens on the plan, a plan can be sent from it, and nothing promises a driver.
// In mkride: python3 -I -m http.server 8811 --bind 127.0.0.1 &   In mkbeta: python3 -I -m http.server 8765 --bind 127.0.0.1 &
// Then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]. Prints "clean", or what is wrong. mkbeta.co.uk is answered from the local copy.
const {chromium}=require('playwright');let n=0;const bad=m=>{n++;console.log(m)},dir=process.argv[2],U='http://127.0.0.1:8811/',B='http://127.0.0.1:8765';
(async()=>{const b=await chromium.launch();
for(const w of [390,1280]){const phone=w===390,c=await b.newContext({viewport:{width:w,height:phone?844:900},isMobile:phone,hasTouch:phone});
 await c.route('**/*',async r=>{const u=r.request().url();if(u.startsWith(U)||/^(data|blob):/.test(u))return r.continue();
  if(u.startsWith('https://mkbeta.co.uk/'))return r.fulfill({response:await r.fetch({url:u.replace('https://mkbeta.co.uk',B)})});
  if(!/fonts\.g/.test(u))bad(w+' reached outside: '+u);return r.abort()});
 await c.addInitScript(()=>{window.got=[];navigator.share=async d=>{window.got.push(d.text)};if(navigator.clipboard)navigator.clipboard.writeText=async t=>{window.got.push(t)}});
 const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>bad(w+' '+e.message));
 await p.goto(U);const f=p.frameLocator('#plan');await f.locator('#send').waitFor();await p.waitForTimeout(500);
 const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
 if(!await fits())bad(w+' sideways');
 const high=async()=>[(await p.locator('#plan').boundingBox()).height,await f.locator('main').evaluate(e=>e.getBoundingClientRect().height)];
 let [out,inn]=await high();if(out<inn||out>inn+40)bad(`${w} the frame is ${out} high for ${inn}`);
 if(dir)await p.screenshot({path:`${dir}/front-${w}.png`,fullPage:true});
 await f.locator('#nobody summary').click();await p.waitForTimeout(400);if(!await f.locator('#nobody li').last().isVisible())bad(w+' "Nobody to share with?" does not open');
 [out,inn]=await high();if(out<inn||out>inn+40)bad(`${w} with that open, the frame is ${out} high for ${inn}`);if(dir)await p.screenshot({path:`${dir}/front-nobody-${w}.png`,fullPage:true});await f.locator('#nobody summary').click();
 if(!/Shall I take yours on Tuesdays/.test(await f.locator('#words').textContent()))bad(w+' no words to ask with');await f.locator('#name-0').fill('Priya');await f.locator('#name-1').fill('Tom');await f.locator('#send').click();await f.locator('#sent').waitFor();
 const text=await f.locator('body').evaluate(()=>window.got[0]||'');if(!/^Shall we try sharing the school run\?/.test(text)||!/https:\/\/mkbeta\.co\.uk\/ride\/#/.test(text))bad(w+' sent: '+text);
 await p.waitForTimeout(300);[out,inn]=await high();if(out<inn||out>inn+40)bad(`${w} after sending, the frame is ${out} high for ${inn}`);
 for(const [h,t] of [['safety','Safety Policies'],['environment','Environmental impact'],['pricing','Pricing'],['about','About'],['contact','Contact'],['privacy','Privacy']]){await p.goto(U+'#'+h);await p.waitForTimeout(200);
  const see=(await p.locator('main').innerText()).trim();if(!see.startsWith(t))bad(w+' #'+h+' shows '+see.slice(0,40));if(!await fits())bad(w+' sideways at '+h);
  if(dir&&h==='safety')await p.screenshot({path:`${dir}/front-safety-${w}.png`,fullPage:true})}
 await p.goto(U+'#safety');await p.locator('#safety-section .button').click();await p.waitForTimeout(200);if(!await p.locator('#plan').isVisible())bad(w+' the button does not open the plan');
 for(const h of ['drive','request','book','school-run','opening-hours','pickup','parents','pricing-more-info','what-does-mkride-do']){await p.goto('about:blank');await p.goto(U+'#'+h);await p.waitForTimeout(100);if(!await p.locator('#plan').isVisible())bad(w+' #'+h+' does not go home')}
 const all=await p.evaluate(()=>document.documentElement.innerHTML);for(const x of ['DBS','vetted','SMS','taxi or','Opening Hours','drop-off and pick-up','Spare back seats','merchandise','See prices','Request a ride','text you to confirm','share them with your driver'])if(all.includes(x))bad(w+' still says '+x);
 await c.close()}
await b.close();console.log(n?n+' wrong':'clean')})().catch(e=>{console.log(String(e).slice(0,500));process.exit(1)});
