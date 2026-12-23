/* MK Beta's two forms. FormSubmit is answered inside the test browser, so nothing is really sent. */
const {chromium}=require('playwright-core');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const base='http://127.0.0.1:8765/',out='/tmp/mkbeta-shots/',bad=[];fs.mkdirSync(out,{recursive:true});
async function open(q,ok,w){const c=await b.newContext({viewport:{width:w||390,height:844},deviceScaleFactor:2});const p=await c.newPage();p.sent=[];
 p.on('pageerror',e=>bad.push(e.message));
 await p.route('https://formsubmit.co/**',r=>{p.sent.push(JSON.parse(r.request().postData()));ok===false?r.fulfill({status:500,body:'{}'}):r.fulfill({status:200,contentType:'application/json',body:'{"success":"true"}'})});
 await p.goto(base+(q||''));return p}
const is=(what,yes)=>{if(!yes)bad.push(what)};
const shot=async(p,id,name)=>{await p.waitForTimeout(150);await (await p.$('#'+id)).screenshot({path:out+name+'.png'})};

for(const w of [320,390,1280])for(const [u,id] of [['','join'],['feedback/','main']]){const p=await open(u,true,w);await shot(p,id,(u?'feedback-':'join-')+w);
 is((u||'front page')+' has more than one field',await p.$$eval('main input,main textarea',a=>a.length)===1);await p.context().close()}

let p=await open();
await p.click('#join .btn');is('empty join',await p.innerText('#join .err')==='Add your email address.');
await p.fill('#join input','sam@');await p.click('#join .btn');is('bad address',await p.innerText('#join .err')==='Check your email address.');await shot(p,'join','join-error');
is('sent too early',p.sent.length===0);
await p.fill('#join input','sam@example.com');await p.press('#join input','Enter');await p.waitForSelector('#join .done:visible');await shot(p,'join','join-done');
is('join message',p.sent.length===1&&p.sent[0].kind==='join'&&p.sent[0].email==='sam@example.com');
is('box still there',!await p.isVisible('#join .one-box'));is('question still there',!await p.$('#join .quick'));

p=await open('feedback/');await p.click('main .btn');is('empty feedback',await p.innerText('main .err')==='Write a few words first.');
await p.fill('textarea','Start a run club');await p.click('main .btn');await p.waitForSelector('main .done:visible');await shot(p,'main','feedback-done');
is('feedback message',p.sent.length===1&&p.sent[0].kind==='feedback'&&/Feedback: Start a run club/.test(p.sent[0].message)&&!/About/.test(p.sent[0].message));
p=await open('feedback/?about=Math');is('asks about the service',await p.getAttribute('textarea','placeholder')==='What would make MK Math better?');
await p.click('main .btn');is('empty feedback about a service was sent',p.sent.length===0);
await p.fill('textarea','Later start');await p.click('main .btn');await p.waitForSelector('main .done:visible');is('names the service',/About: MK Math\nFeedback: Later start/.test(p.sent[0].message));

p=await open('',false);await p.fill('#join input','sam@example.com');await p.click('#join .btn');await p.waitForSelector('#join .after:visible');await shot(p,'join','join-failed');
is('no way back after a failed post',await p.innerText('#join .btn')==='Join'&&await p.isEnabled('#join .btn')&&/^mailto:/.test(await p.getAttribute('#join .after a','href')));
console.log(bad.length?bad.join('\n'):'forms clean');await b.close()})();
