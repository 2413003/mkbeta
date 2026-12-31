const {chromium}=require('playwright-core');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const base='http://127.0.0.1:8765/';const out='/tmp/mkbeta-shots/';fs.mkdirSync(out,{recursive:true});
const errs=[];let sent=[];
async function pg(w,h,scale){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:scale||1,hasTouch:w<600,isMobile:w<600});const p=await c.newPage();
 await p.route('https://formsubmit.co/**',r=>{sent.push(r.request().postData());r.fulfill({status:200,contentType:'application/json',body:'{"success":"true"}'})});
 p.on('pageerror',e=>errs.push(p.url()+' '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(p.url()+' '+m.text())});p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});return p}
for(const [w,h] of [[390,844],[1280,900],[320,640]]){for(const u of ['','feedback/','privacy/','ride/','evening/','club/','club/?at=Test+Primary&c=234-270222-270325-270205-400-12','date/','dinner/','dinner/?d=tikka-20270109-18-Galen','music/','maths/','adventure/','backgammon/','languages/']){const p=await pg(w,h);await p.goto(base+u);await p.waitForTimeout(u?200:2500);
  const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(over>0)errs.push(`sideways ${u} ${w} ${over}`);
  if(w!==320)await p.screenshot({path:out+(u.replace(/\/$|[^\w].*/g,'')+(u.includes('?')?'-parent':'')||'hub')+'-'+w+'.png',fullPage:true});
  const links=await p.$$eval('a[href]',a=>a.map(x=>x.href));for(const l of new Set(links))if(l.startsWith(base)){const r=await p.request.get(l.split('#')[0]);if(r.status()!==200)errs.push('link '+l+' '+r.status());const id=l.split('#')[1];if(id&&l.split('#')[0]===p.url().split('#')[0]&&!(await p.$('#'+id)))errs.push('no anchor '+l)}
  await p.context().close()}}
console.log(errs.length?errs.join('\n'):'pages clean');
await b.close()})();
