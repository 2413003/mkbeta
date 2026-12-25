/* MK Duo, from start to finish. A parent sends an invite, the other opens it, and one books. The link in that booking fills in the
   host's print page. Two pretend children then play each mission from the printed sheets alone, each reading only their own.
   Nothing here uses mission.js's own solver: the map is solved from the printed sentences by trying every arrangement. */
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
/* It is tested at the address it will have, /duo/, whether or not it has moved out of _ready/. */
const HOME=[path.join(__dirname,'../duo'),path.join(__dirname,'../_ready/duo')].find(d=>fs.existsSync(d+'/index.html'));
const {mission,evenings,interests}=require(HOME+'/mission.js'),STUFF=require(HOME+'/stuff.js');
const errs=[];const bad=(ok,what)=>{if(!ok)errs.push(what)};

/* ---- the map, from the sentences ---- */
const R3=['top','middle','bottom'],C3=['left','middle','right'];
function rule(s,names,rows){const id=x=>{const i=names.findIndex(n=>n.toLowerCase()===x.toLowerCase());if(i<0)throw Error('who is '+x+'? '+s);return i};let m;const rn=w=>rows===2&&w==='bottom'?1:R3.indexOf(w);
 const r=q=>q/3|0,c=q=>q%3;
 if(m=s.match(/^The (.+) is in the same row as the (.+)\.$/)){const a=id(m[1]),b=id(m[2]);return p=>r(p[a])===r(p[b])}
 if(m=s.match(/^The (.+) is in the same column as the (.+)\.$/)){const a=id(m[1]),b=id(m[2]);return p=>c(p[a])===c(p[b])}
 if(m=s.match(/^The (.+) and the (.+) are in different rows\.$/)){const a=id(m[1]),b=id(m[2]);return p=>r(p[a])!==r(p[b])}
 if(m=s.match(/^The (.+) and the (.+) are in different columns\.$/)){const a=id(m[1]),b=id(m[2]);return p=>c(p[a])!==c(p[b])}
 if(m=s.match(/^The (.+) is just to the left of the (.+)\.$/)){const a=id(m[1]),b=id(m[2]);return p=>r(p[a])===r(p[b])&&c(p[a])+1===c(p[b])}
 if(m=s.match(/^The (.+) is just above the (.+)\.$/)){const a=id(m[1]),b=id(m[2]);return p=>c(p[a])===c(p[b])&&r(p[a])+1===r(p[b])}
 if(m=s.match(/^The (.+) is (not )?in the (top|middle|bottom) row\.$/)){const a=id(m[1]),n=rn(m[3]),no=!!m[2];return p=>(r(p[a])===n)!==no}
 if(m=s.match(/^The (.+) is (not )?in the (left|middle|right) column\.$/)){const a=id(m[1]),n=C3.indexOf(m[3]),no=!!m[2];return p=>(c(p[a])===n)!==no}
 throw Error('cannot read: '+s)}
const PERMS={};function perms(n){if(PERMS[n])return PERMS[n];const out=[];(function go(p,u){if(p.length===n)return out.push(Uint8Array.from(p));for(let q=0;q<n;q++)if(!(u>>q&1))go([...p,q],u|1<<q)})([],0);return PERMS[n]=out}
function solve(sentences,names,rows){const rules=sentences.map(s=>rule(s,names,rows));return perms(rows*3).filter(p=>{for(const f of rules)if(!f(p))return false;return true})}
const onStar=(p,star)=>p.indexOf(star);

/* ---- the picture and the code, from the lists ---- */
const cells=h=>h.flatMap(r=>r.squares.map(c=>c+r.row));
function draw(set){const rows=[];for(let y=1;y<=10;y++)rows.push([...'ABCDEFGHIJ'].map(c=>set.has(c+y)?'#':'.').join(''));return rows.join('\n')}
const PICS=Object.fromEntries(Object.values(STUFF).flatMap(s=>s.pictures.map(p=>[p[0],p.slice(1).join('\n')])));
const read=(words,keys)=>{const k=Object.fromEntries(keys.flat().map(x=>[x.number,x.letter]));return words.map(w=>w.map(n=>k[n]||'_').join('')).join(' ')};

function check(m,at){
 for(const pic of [m.picture,m.home]){const [a,b]=pic.halves.map(cells);bad(!a.some(x=>b.includes(x)),at+' the same square twice');bad(draw(new Set([...a,...b]))===PICS[pic.name],at+' wrong picture '+pic.name);
  bad(Math.abs(a.length-b.length)<=2,at+` uneven picture ${a.length}/${b.length}`)}
 const [a,b]=m.map.halves,names=m.map.names,rows=m.map.rows,both=solve([...a,...b],names,rows);
 bad(both.length===1,at+' map answers '+both.length);if(both.length)bad(names[onStar(both[0],m.map.star)]===m.map.answer,at+' star');
 for(const h of [a,b]){const could=new Set(solve(h,names,rows).map(p=>onStar(p,m.map.star)));bad(could.size>=3,at+' one child nearly knows the star: '+could.size)}
 [...a,...b].forEach((c,i,all)=>bad(solve(all.filter((_,j)=>j!==i),names,rows).length>1,at+' clue not needed: '+c));
 bad(Math.abs(a.length-b.length)<=1&&a.length>=3&&b.length<=6,at+` clues ${a.length}/${b.length}`);
 const right=m.code.lines.filter(l=>l.thing===m.map.answer);bad(right.length===1&&read(right[0].words,m.code.keys)===m.code.answer,at+' code');
 bad(new Set(m.code.lines.map(l=>l.thing)).size===3,at+' code lines');
 for(const l of m.code.lines)if(l!==right[0])bad(/^(OOPS|NOT)/.test(read(l.words,m.code.keys)),at+' decoy');
 for(const k of m.code.keys)bad(!read(right[0].words,[k]).split(' ').some(w=>w.length>3&&!w.includes('_')),at+' one child can read a word');
 bad([m.code.lines.flatMap(l=>l.words)].every(ws=>ws.every(w=>w.length<=12)),at+' long word')}

(async()=>{
 /* Every two loves, every evening they get, with nothing coming round twice. */
 let n=0;const AGES=[[7,7],[7,11],[8,9],[10,8],[11,11],[9,7],[10,10]];
 for(const a of interests)for(const c of interests){const loves=[a.id,c.id],seen=[],jokes=[],k=evenings(loves);bad(k===(a===c?2:4),loves+' evenings '+k);
  for(let e=1;e<=k;e++){const m=mission({seed:'t',loves,ages:AGES[n%7],evening:e}),at=loves+' evening '+e;check(m,at);n++;seen.push(m.picture.name,m.home.name);jokes.push(m.code.question);
   const has=(id,pic)=>STUFF[id].pictures.some(q=>q[0]===pic);bad(has(loves[e%2],m.picture.name)&&has(loves[1-e%2],m.home.name),at+' not both their loves');
   if(a!==c){const mine=l=>m.map.things.filter(t=>STUFF[l].things.includes(t)).length;bad(Math.min(mine(a.id),mine(c.id))>=m.map.things.length/2-1,at+' the map is one child’s')}}
  bad(new Set(seen).size===seen.length,loves+' picture twice');bad(new Set(jokes).size===jokes.length,loves+' joke twice')}
 bad(JSON.stringify(mission({seed:1,loves:['sea','go'],ages:[8,8]}))===JSON.stringify(mission({seed:1,loves:['sea','go'],ages:[8,8]})),'the same words gave two missions');
 console.log(n+' missions checked');

 const out='/tmp/mkbeta-shots/';fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const site='http://127.0.0.1:8765/duo/',url=site+'print/';
 const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css'},NOW=new Date('2027-01-15T10:00:00');
 async function open(at,w,o={}){const c=await b.newContext({viewport:{width:w,height:844},storageState:o.state,permissions:['clipboard-read','clipboard-write']}),p=await c.newPage();p.sent=[];await p.clock.setFixedTime(NOW);
  p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon|formsubmit/.test(r.url()))errs.push(r.status()+' '+r.url())});
  await p.route('**/duo/**',r=>{let f=path.join(HOME,decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.duo./,'')));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');fs.existsSync(f)?r.fulfill({status:200,contentType:TYPE[path.extname(f)],body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  await p.route('https://formsubmit.co/**',r=>{p.sent.push(JSON.parse(r.request().postData()));o.fail?r.fulfill({status:500,body:'{}'}):r.fulfill({status:200,contentType:'application/json',body:'{"success":"true"}'})});
  await p.addInitScript(()=>{window.print=()=>{window.printed=(window.printed||0)+1};Object.defineProperty(navigator,'share',{value:undefined})});await p.goto(at);return p}
 const wide=async(p,at)=>bad(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sideways: '+at);

 /* ---- A parent invites, the other opens it, one books ---- */
 let link;
 for(const w of [320,390,1280]){const p=await open(site,w);await wide(p,'page '+w);
  const days=await p.$$eval('#evening option',o=>o.map(x=>x.textContent));bad(days.join('|')==='Wed 3 Feb, Bletchley|Thu 11 Feb, Loughton Lodge|Fri 26 Feb, Central MK|Wed 3 Mar, Bletchley|Thu 11 Mar, Loughton Lodge|Wed 7 Apr, Bletchley','evenings: '+days);
  bad(await p.locator('#halves rect').count()>100,'no picture');await p.screenshot({path:out+'duo-page-'+w+'.png',fullPage:true});
  await p.selectOption('#evening',{index:2});await p.click('#invite');await p.waitForFunction(()=>/Copied/.test(document.querySelector('#invite').textContent));
  const invite=await p.evaluate(()=>navigator.clipboard.readText());bad(/Friday 26 February, 6pm, Unity Place, until 7\.15\./.test(invite)&&!/undefined/.test(invite),'invite: '+invite);
  const other=await open(invite.match(/http\S+$/)[0],w);bad(/^Friday 26 February/.test(await other.inputValue('#evening')),'the invite opens the wrong evening');await other.context().close();
  const book=async what=>{await p.click('#book .btn');if(what)bad(await p.innerText('.err')===what,'said '+await p.innerText('.err'))};
  await book('Add your child’s first name.');await p.fill('[name=name0]','Zoë');await p.selectOption('[name=age0]','7');await book('Add your child’s favourite thing.');await p.selectOption('[name=love0]','space');
  await p.fill('[name=name1]','Al/ex, B');await book('Add their friend’s age.');await p.selectOption('[name=age1]','9');await p.selectOption('[name=love1]','space');await book('Check your email address.');bad(p.sent.length===0,'sent too early');
  if(w>320)bad(await p.locator('#evening').evaluate(e=>{const c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(e).font;return Math.max(...[...e.options].map(o=>c.measureText(o.text).width))<=e.clientWidth-52}),'an evening is cut off at '+w);
  await wide(p,'booking '+w);await p.screenshot({path:out+'duo-book-'+w+'.png',fullPage:true});
  await p.fill('[name=email]','sam@example.com');await book();await p.waitForSelector('.done:visible');await p.waitForTimeout(500);bad(await p.locator('.done h2').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>60&&r.bottom<innerHeight}),'the booking is confirmed off the screen');await p.screenshot({path:out+'duo-booked-'+w+'.png'});
  bad(await p.innerText('#booked')==='Friday 26 February, 6pm, Unity Place'&&!await p.isVisible('.one-box'),'booked: '+await p.innerText('#booked'));
  const msg=p.sent[0].message;bad(p.sent.length===1&&p.sent[0].email==='sam@example.com'&&/Evening: Friday 26 February/.test(msg)&&/Children: Zoë, 7 and Al ex  B, 9/.test(msg),'booking: '+msg);link=msg.match(/Print their mission: (\S+)/)[1];
  /* Next time on the same phone it is their second mission, and after that space is used up. */
  const state=await p.context().storageState();for(const [k,said] of [[2,null],[3,'You’ve done all of those. Pick something new for one of them.']]){const q=await open(site,w,{state:k===2?state:p.state});await q.click('#yes');for(const [i,v] of [['name0','Zoë'],['name1','Al/ex, B'],['email','sam@example.com']])await q.fill(`[name=${i}]`,v);for(const [i,v] of [['age0','7'],['love0','space'],['age1','9'],['love1','space']])await q.selectOption(`[name=${i}]`,v);
   await q.click('#book .btn');if(said)bad(await q.innerText('.err')===said&&!q.sent.length,'booked a mission they have done');else{await q.waitForSelector('.done:visible');bad(/\/2\n/.test(q.sent[0].message),'not their second: '+q.sent[0].message);p.state=await q.context().storageState()}await q.context().close()}
  await p.context().close()}
 {const p=await open(site,390,{fail:true});await p.click('#yes');for(const [i,v] of [['name0','Sam'],['name1','Ava'],['email','sam@example.com']])await p.fill(`[name=${i}]`,v);for(const [i,v] of [['age0','7'],['love0','go'],['age1','9'],['love1','sea']])await p.selectOption(`[name=${i}]`,v);
  await p.click('#book .btn');await p.waitForSelector('.after:visible');bad(/^mailto:/.test(await p.getAttribute('.after a','href'))&&await p.isEnabled('#book .btn'),'no way back after a failed booking');await p.context().close()}

 /* ---- The host opens the booking's link and prints ---- */
 {const p=await open(link,390),v=k=>p.inputValue(`[name=${k}]`);bad([await p.inputValue('#date'),await v('name0'),await v('age0'),await v('love0'),await v('name1'),await v('age1'),await v('love1'),await v('evening')].join('|')==='2027-02-26|Zoë|7|space|Al ex  B|9|space|1','the link filled in '+await v('name1'));
  await p.click('button[type=submit]');await p.waitForFunction(()=>window.printed===1);bad(await p.locator('.own').count()===2,'the link did not print');await p.context().close()}
 for(const w of [390,1280]){const p=await open(url,w);
  bad(await p.inputValue('#date')==='2027-02-03','not the next evening');
  const PAIRS=[['Sam','7','dinosaurs','Ava','8','animals','1'],['Christopher','10','space','Ola','11','sport','2'],['Bo','9','robots','Maximilian','9','robots','2']];
  for(let i=0;i<PAIRS.length;i++){if(i)await p.click('#more');const q=p.locator('.pair').nth(i),v=PAIRS[i];for(const w of [0,1]){await q.locator(`[name=name${w}]`).fill(v[3*w]);await q.locator(`[name=age${w}]`).selectOption(v[3*w+1]);await q.locator(`[name=love${w}]`).selectOption(v[3*w+2])}await q.locator('[name=evening]').selectOption(v[6])}
  /* A third evening of robots and robots has nothing new in it, so it says so and prints nothing. */
  await p.locator('.pair').nth(2).locator('[name=evening]').selectOption('3');await p.click('button[type=submit]');await p.waitForTimeout(150);
  bad(await p.evaluate(()=>!window.printed&&document.activeElement.name==='love0')&&/Robots and games/.test(await p.locator('.pair .err:visible').innerText()),'printed a picture they have done');
  await p.screenshot({path:out+'duo-print-'+w+'-used.png',fullPage:true});await p.locator('.pair').nth(2).locator('[name=evening]').selectOption('2');
  bad(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sideways at '+w);await p.screenshot({path:out+'duo-print-'+w+'.png',fullPage:true});
  await p.click('button[type=submit]');await p.waitForFunction(()=>window.printed===1);
  if(w===390){await p.context().close();continue}
  /* Two children play from the paper. */
  const S=await p.$$eval('.own',els=>els.map(e=>({calls:[...e.querySelectorAll('.calls li')].map(l=>({row:+l.querySelector('b').textContent.slice(4),squares:l.querySelector('span').textContent.split(' ')})),clues:[...e.querySelectorAll('.clues li')].map(l=>l.textContent),key:[...e.querySelectorAll('.key li')].map(l=>({number:+l.querySelector('small').textContent,letter:l.querySelector('b').textContent}))})));
  const T=await p.$$eval('.shared',els=>els.map(e=>({rows:e.querySelectorAll('.place tr').length,star:[...e.querySelectorAll('.place td')].findIndex(t=>t.className==='star'),things:[...e.querySelectorAll('.things li')].map(l=>l.textContent.replace(/ [^ a-zA-Z.]+$/,'')),lines:[...e.querySelectorAll('.codes li')].map(l=>({thing:l.querySelector('b').textContent,words:[...l.querySelectorAll('.word')].map(w=>[...w.querySelectorAll('i')].map(i=>+i.textContent))}))})));
  const H=await p.$$eval('.host table:first-of-type tr:not(:first-child)',r=>r.map(x=>[...x.children].map(c=>c.textContent)));
  bad(S.length===6&&T.length===3&&H.length===3,'sheets missing');
  T.forEach((t,i)=>{const [a,c]=[S[2*i],S[2*i+1]],who=H[i][0];const pic=draw(new Set([...cells(a.calls),...cells(c.calls)]));bad(pic===PICS[H[i][1]],who+': picture');
   const s=solve([...a.clues,...c.clues],t.things,t.rows);bad(s.length===1,who+': map');const thing=t.things[onStar(s[0],t.star)];bad(thing===H[i][2],who+': star');
   const line=t.lines.find(l=>l.thing===thing);bad(line&&read(line.words,[a.key,c.key])===H[i][3],who+': the answer they tell the host');console.log(who+': '+H[i].slice(1).join(' > '))});
  const C=await p.$$eval('.card',els=>els.map(e=>[...e.querySelectorAll('.next li')].map(l=>l.textContent)));bad(C.length===6&&C.every(c=>c.length===4&&c.slice(0,3).every(l=>/^(Wednesday|Thursday|Friday) .+, 6pm(South|National|Unity)/.test(l))),'the next evenings are missing: '+C[0]);
  bad(!C[0].some(l=>l.includes(' 3 February,')),'offers tonight as the next one');
  const spill=await p.evaluate(()=>{document.body.classList.add('look');const o=[];document.querySelectorAll('.a4').forEach((a,i)=>{const r=a.getBoundingClientRect();for(const e of a.querySelectorAll('*')){const q=e.getBoundingClientRect();if(q.width&&(q.right>r.right-20||q.bottom>r.bottom-20||q.left<r.left+20)){o.push(i+' '+e.tagName+'.'+e.className+' '+e.textContent.slice(0,30));break}}
   const end=a.querySelector('.end'),last=a.querySelector('.codes');if(end&&last&&last.getBoundingClientRect().bottom>end.getBoundingClientRect().top)o.push(i+' the end line is covered')});return o});spill.forEach(x=>errs.push('off the paper: '+x));
  await p.setViewportSize({width:900,height:1180});for(const i of [0,1,2,3,4,7,15])await p.locator('.a4').nth(i).screenshot({path:out+'duo-sheet-'+i+'.png'});
  await p.evaluate(()=>document.body.classList.remove('look'));await p.pdf({path:out+'duo.pdf',preferCSSPageSize:true});
  bad((await p.pdf({preferCSSPageSize:true})).toString('latin1').match(/\/Type\s*\/Page\b/g).length===16,'should print 16 pages');await p.close()}
 await b.close();console.log(errs.length?errs.slice(0,40).join('\n'):'duo clean');process.exit(errs.length?1:0)})();
