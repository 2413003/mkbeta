// MK Ads after close.py, at 390 and 1280px: it says it hasn't opened, the old doors lead there, and a link from an old booking email still draws its ad.
// In mkads: python3 -I -m http.server 8811 --bind 127.0.0.1 & then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]
// Prints "clean", or what is wrong. Nothing outside is opened, and nothing is sent.
const {chromium}=require('playwright');let n=0;const bad=m=>{n++;console.log(m)},dir=process.argv[2],U=`http://127.0.0.1:${process.env.PORT||8811}/`;
(async()=>{const b=await chromium.launch();
for(const w of [390,1280])for(const js of [true,false]){const c=await b.newContext({viewport:{width:w,height:w===390?844:900},isMobile:w===390,hasTouch:w===390,javaScriptEnabled:js});const out=[];
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(U))return r.continue();out.push(u);return r.abort()});
 const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>bad(w+' '+e.message));p.on('response',r=>{if(r.status()>=400)bad(w+' '+r.status()+' '+r.url())});
 for(const d of ['','create/?place=cafe&name=Test','host/']){await p.goto(U+d);await p.waitForURL(U);await p.waitForTimeout(300);
  if(!/^MK Ads hasn’t opened\.$/m.test(await p.innerText('h1')))bad(w+' heading at /'+d)}
 const t=await p.innerText('body');for(const x of ['Create ad','List your space','Get paid','print it and','Your ad,'])if(t.includes(x))bad(w+' still says '+x);
 if(await p.locator('form,input,button').count())bad(w+' still has a form');
 if(js){const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)bad(w+' sideways '+o);if(!/^mailto:[^@]+@[^@]+$/.test(await p.getAttribute('#contact','href')))bad(w+' contact');
  if(dir)await p.screenshot({path:`${dir}/ads-${w}.png`,fullPage:true});
  await p.goto(U+'ad/#eyJuIjoiUGF3cyBvZiBCbGV0Y2hsZXkiLCJjIjoiI0U2MDA3RSIsInMiOiJiaWciLCJhIjoiQ2VudHJhbCBNaWx0b24gS2V5bmVzIiwicSI6MTI1LCJ3Ijo0fQ');await p.waitForTimeout(1200);if(!/Paws of Bletchley/.test(await p.innerHTML('#proof'))||!(await p.locator('#proof canvas').count()))bad(w+' an old booking link no longer opens')}
 if(out.length)bad(w+' reached outside: '+out[0]);await c.close()}
await b.close();console.log(n?n+' wrong':'clean')})().catch(e=>{console.log(String(e).slice(0,400));process.exit(1)});
