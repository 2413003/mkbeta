// MK Maps after the change, at 390 and 1280px, with a finger, a keyboard and no JavaScript. Nothing outside is opened: every link is answered here.
// In mkdiscover, with this index.html in place: python3 -I -m http.server 8794 & then: NO_PROXY=127.0.0.1 node test.js [folder for pictures]. Prints "clean", or what is wrong.
const {chromium}=require('playwright');let n=0;const bad=m=>{n++;console.log(m)},dir=process.argv[2],U='http://127.0.0.1:8794/';
const WANT=[['','Milton Keynes'],['soft play','soft play, Milton Keynes'],['  MK9 1UP ','MK9 1UP'],['parking milton keynes','parking milton keynes'],['fish & chips? 100%','fish & chips? 100%, Milton Keynes'],['Mknott','Mknott, Milton Keynes']];
(async()=>{const b=await chromium.launch();
for(const w of [390,1280])for(const js of [true,false]){
 const tag=`${w}${js?'':'-nojs'}`,out=[];
 const c=await b.newContext({viewport:{width:w,height:w===390?664:800},hasTouch:w===390,javaScriptEnabled:js,deviceScaleFactor:2});
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(U)||/fonts\.g/.test(u))return r.continue();out.push(u);return r.fulfill({contentType:'text/html',body:'there'})});
 const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>bad(tag+' ERR '+e.message));p.on('response',r=>{if(r.url().startsWith(U)&&r.status()>=400&&!/icon/.test(r.url()))bad(`${tag} ${r.status()} ${r.url()}`)});
 await p.goto(U);await p.waitForTimeout(400);
 if(out.length)bad(tag+' opened something by itself: '+out);
 for(const [q,want] of js?WANT:[['','Milton Keynes']]){
  await p.goto(U);if(q)await p.fill('#what',q);out.length=0;
  if(q==='soft play')await p.press('#what','Enter');else await p.click('#find button');
  await p.waitForTimeout(150);const u=out[0]&&new URL(out[0]);
  if(!u||u.origin+u.pathname!=='https://www.google.com/maps/search/'||u.searchParams.get('api')!=='1'||u.searchParams.get('query')!==want)bad(`${tag} "${q}" went to ${out[0]}`);
 }
 for(const [i,want] of ['https://getaroundmk.org.uk/cycling/redways','https://www.destinationmiltonkeynes.co.uk/whats-on/'].entries()){
  await p.goto(U);out.length=0;await p.locator('a.row').nth(i).click();await p.waitForTimeout(150);if(out[0]!==want)bad(`${tag} row ${i} went to ${out[0]}`);
 }
 // back again: what they typed is still a search for that, not for the last thing twice over
 if(js){await p.goto(U);await p.fill('#what','cafe');await p.click('#find button');await p.waitForTimeout(150);await p.goBack();await p.fill('#what','cafe');out.length=0;await p.click('#find button');await p.waitForTimeout(150);if(new URL(out[0]).searchParams.get('query')!=='cafe, Milton Keynes')bad(tag+' after back: '+out[0]);}
 await p.goto(U);await p.waitForTimeout(400);
 const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth).catch(()=>0);if(wide>0)bad(`${tag} sideways ${wide}`);
 const last=await p.locator('a.row').last().boundingBox();if(last.y+last.height>(w===390?664:800))bad(tag+' last row is below the first screen');
 const t=await p.innerText('body');for(const x of ['listing','Mod','Open now'])if(t.includes(x))bad(`${tag} still says ${x}`);
 if(dir)await p.screenshot({path:`${dir}/maps-new-${tag}.png`});
 await c.close();
}
await b.close();console.log(n?n+' wrong':'clean')})();
