/* MK Duo, from start to finish. A host types in three pairs and prints; then two pretend children play each mission from the
   printed sheets alone, each reading only their own. Nothing here uses mission.js's own solver: the map is solved from the
   printed sentences by trying every arrangement. */
const {chromium}=require('playwright-core');const fs=require('fs');const {execFileSync}=require('child_process');
const {mission,interests}=require('../_ready/duo/mission.js');const STUFF=require('../_ready/duo/stuff.js');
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
 let n=0;for(const i of interests)for(let x=7;x<=11;x++)for(let y=7;y<=11;y++)for(let s=0;s<(Math.min(x,y)===7?5:1);s++){check(mission({seed:'t'+s,interest:i.id,ages:[x,y]}),`${i.id} ${x}/${y} #${s}`);n++}
 bad(JSON.stringify(mission({seed:1,interest:'sea',ages:[8,8]}))===JSON.stringify(mission({seed:1,interest:'sea',ages:[8,8]})),'the same seed gave two missions');
 console.log(n+' missions checked');

 const out='/tmp/mkbeta-shots/';fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const url='http://127.0.0.1:8765/_ready/duo/print/';
 for(const w of [390,1280]){const p=await b.newPage({viewport:{width:w,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))errs.push(r.status()+' '+r.url())});
  await p.addInitScript(()=>{window.print=()=>{window.printed=(window.printed||0)+1}});await p.goto(url);
  {const d=await p.inputValue('#date');bad(new Date(d+'T12:00').getDay()===5&&!['2026-12-25','2027-03-26'].includes(d),'not an evening MK Chess runs: '+d)}
  const PAIRS=[['Sam','7','Ava','8','dinosaurs'],['Christopher','10','Ola','11','space'],['Bo','9','Maximilian','9','robots']];
  for(let i=0;i<PAIRS.length;i++){if(i)await p.click('#more');const q=p.locator('.pair').nth(i),v=PAIRS[i];await q.locator('[name=name0]').fill(v[0]);await q.locator('[name=age0]').selectOption(v[1]);await q.locator('[name=name1]').fill(v[2]);await q.locator('[name=age1]').selectOption(v[3]);await q.locator('[name=like]').selectOption(v[4])}
  bad(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sideways at '+w);await p.screenshot({path:out+'duo-print-'+w+'.png',fullPage:true});
  await p.click('button[type=submit]');await p.waitForFunction(()=>window.printed===1);
  if(w===390){await p.close();continue}
  /* Two children play from the paper. */
  const S=await p.$$eval('.own',els=>els.map(e=>({calls:[...e.querySelectorAll('.calls li')].map(l=>({row:+l.querySelector('b').textContent.slice(4),squares:l.querySelector('span').textContent.split(' ')})),clues:[...e.querySelectorAll('.clues li')].map(l=>l.textContent),key:[...e.querySelectorAll('.key li')].map(l=>({number:+l.querySelector('small').textContent,letter:l.querySelector('b').textContent}))})));
  const T=await p.$$eval('.shared',els=>els.map(e=>({rows:e.querySelectorAll('.place tr').length,star:[...e.querySelectorAll('.place td')].findIndex(t=>t.className==='star'),things:[...e.querySelectorAll('.things li')].map(l=>l.textContent.replace(/ [^ a-zA-Z.]+$/,'')),lines:[...e.querySelectorAll('.codes li')].map(l=>({thing:l.querySelector('b').textContent,words:[...l.querySelectorAll('.word')].map(w=>[...w.querySelectorAll('i')].map(i=>+i.textContent))}))})));
  const H=await p.$$eval('.host table:first-of-type tr:not(:first-child)',r=>r.map(x=>[...x.children].map(c=>c.textContent)));
  bad(S.length===6&&T.length===3&&H.length===3,'sheets missing');
  T.forEach((t,i)=>{const [a,c]=[S[2*i],S[2*i+1]],who=H[i][0];const pic=draw(new Set([...cells(a.calls),...cells(c.calls)]));bad(pic===PICS[H[i][1]],who+': picture');
   const s=solve([...a.clues,...c.clues],t.things,t.rows);bad(s.length===1,who+': map');const thing=t.things[onStar(s[0],t.star)];bad(thing===H[i][2],who+': star');
   const line=t.lines.find(l=>l.thing===thing);bad(line&&read(line.words,[a.key,c.key])===H[i][3],who+': the answer they tell the host');console.log(who+': '+H[i].slice(1).join(' > '))});
  const spill=await p.evaluate(()=>{document.body.classList.add('look');const o=[];document.querySelectorAll('.a4').forEach((a,i)=>{const r=a.getBoundingClientRect();for(const e of a.querySelectorAll('*')){const q=e.getBoundingClientRect();if(q.width&&(q.right>r.right-20||q.bottom>r.bottom-20||q.left<r.left+20)){o.push(i+' '+e.tagName+'.'+e.className+' '+e.textContent.slice(0,30));break}}
   const end=a.querySelector('.end'),last=a.querySelector('.codes');if(end&&last&&last.getBoundingClientRect().bottom>end.getBoundingClientRect().top)o.push(i+' the end line is covered')});return o});spill.forEach(x=>errs.push('off the paper: '+x));
  await p.setViewportSize({width:900,height:1180});for(const i of [0,1,2,3,4,7,15])await p.locator('.a4').nth(i).screenshot({path:out+'duo-sheet-'+i+'.png'});
  await p.evaluate(()=>document.body.classList.remove('look'));await p.pdf({path:out+'duo.pdf',preferCSSPageSize:true});
  bad((await p.pdf({preferCSSPageSize:true})).toString('latin1').match(/\/Type\s*\/Page\b/g).length===16,'should print 16 pages');await p.close()}
 await b.close();console.log(errs.length?errs.slice(0,40).join('\n'):'duo clean');process.exit(errs.length?1:0)})();
