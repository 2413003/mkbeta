/* MK Teach's cards: every puzzle has one right answer and it's the one printed, every new game ends in time and is fair, and the pack prints on 11 sheets.
   From the top of the repo, with the server in _tests/README.md running: node _ready/teach/test.js */
const {chromium}=require('playwright-core');const fs=require('fs');const {execFileSync}=require('child_process');const S=require('./sim.js');
const errs=[];const ok=(v,m)=>{if(!v)errs.push(m)};
const mv=([i,j])=>S.name(i)+S.name(j),same=(got,want,m)=>ok(got.length===1&&got[0]===want,m+': says '+want+', the board says '+(got.join(' or ')||'nothing'));
const CHECK={ // each kind of question, worked out from the rules
 take:(b)=>S.moves(b,true).filter(m=>b[m[1]]!=='.').map(mv),
 win:(b)=>S.moves(b,true).filter(m=>b[m[0]]==='P'&&m[1]<8).map(mv),
 lost:(b)=>S.moves(b,true).filter(m=>S.hits(S.play(b,m),m[1],false)).map(mv),
 free:(b,m0)=>{const t=S.moves(b,true).filter(m=>b[m[1]]!=='.');ok(t.length===2,m0+': should offer two');return t.filter(m=>!S.hits(S.play(b,m),m[1],false)).map(mv)},
 two:(b,m0)=>{ok(!S.moves(b,true).some(m=>b[m[1]]!=='.'),m0+': can take already');return S.moves(b,true).filter(m=>{const n=S.play(b,m);return S.moves(n,true).filter(x=>x[0]===m[1]&&n[x[1]]!=='.').length===2&&!S.hits(n,m[1],false)}).map(mv)},
 who:(b)=>S.moves(b,true).filter(m=>b[m[1]]==='k').map(m=>S.name(m[0])),
 rescue:(b,m0)=>{ok(S.attacked(b,'K',false),m0+': not in check');return S.legal(b,true).filter(m=>b[m[1]]!=='.').map(mv)},
 out:(b,m0)=>{ok(S.attacked(b,'K',false),m0+': not in check');return S.legal(b,true).map(mv)},
 mate:(b)=>S.legal(b,true).filter(m=>{const n=S.play(b,m);return S.attacked(n,'k',true)&&!S.legal(n,false).length}).map(mv)};
const castle=b=>{const [e,f,g,h]=['e1','f1','g1','h1'].map(S.at);if(b[e]!=='K'||b[h]!=='R'||b[f]!=='.'||b[g]!=='.')return'no: something’s in the way';if(S.hits(b,e,false))return'no: he’s in check';if(S.hits(b,f,false))return'no: f1';return S.hits(b,g,false)?'no: the bishop sees g1':'yes'};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const out='/tmp/mkbeta-shots/';fs.mkdirSync(out,{recursive:true});let C;
for(const w of [320,390,1280]){const p=await b.newPage({viewport:{width:w,height:844}});p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.print=()=>{window.printed=1}});await p.goto('http://127.0.0.1:8765/_ready/teach/');await p.waitForFunction(()=>window.TEACH);
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' sideways');await p.click('#print');ok(await p.evaluate(()=>window.printed),w+' print');ok(await p.locator('.sheet').count()===11,w+' sheets');await p.screenshot({path:out+`teach-${w}.png`,fullPage:true});
 C=await p.evaluate(()=>window.TEACH.CARDS);
 if(w===390){for(const [n,o] of [['css',{preferCSSPageSize:true}],['phone',{format:'A4',margin:{top:'16mm',bottom:'16mm',left:'10mm',right:'10mm'}}]]){const f=out+`teach-${n}.pdf`;await p.pdf({path:f,...o});ok(/Pages:\s+11\b/.test(execFileSync('pdfinfo',[f]).toString()),n+' is not 11 pages')}
  await p.setViewportSize({width:718,height:900});await p.emulateMedia({media:'print'});const full=await p.evaluate(()=>[...document.querySelectorAll('.sheet')].filter(s=>s.scrollHeight>s.clientHeight+1||s.lastElementChild.getBoundingClientRect().bottom>s.getBoundingClientRect().bottom).map(s=>s.querySelector('h2').textContent));ok(!full.length,'too full: '+full);
  const text=execFileSync('pdftotext',['-layout',out+'teach-css.pdf','-']).toString().replace(/\s+/g,' ');for(const x of ['Their grown-up stays in the room, and the host can always see you.','No numbers, no social media.','Tell the host tonight','All ticked? Card 9 next time.','They play chess.','Only what you saw.'])ok(text.includes(x),'not printed: '+x)}
 await p.close()}
await b.close();
// Puzzles
ok(C.length===9,'nine cards');let puzzles=0;C.forEach((c,i)=>{ok(c.can.length===3&&c.show.length===2,'card '+(i+1)+' is missing something');c.tries.forEach(([f,p,k,a],j)=>{const m=`card ${i+1}, puzzle ${j+1}`,b=S.read(f);puzzles++;ok(b.length===64,m+' board');ok(!b.some((x,q)=>/p/i.test(x)&&(q<8||q>55)),m+': a pawn where none can stand');if(k==='castle')same([castle(b)],a,m);else same(CHECK[k](b,m),a,m)})});ok(puzzles===24,'24 puzzles, not '+puzzles);
// One more kind of piece each evening, and nothing taken away, until everything's out
for(let i=1;i<6;i++){const a=S.read(C[i-1].set),n=S.read(C[i].set),more=n.filter((x,q)=>x!==a[q]);ok(a.every((x,q)=>x==='.'||n[q]===x)&&new Set(more.map(x=>x.toLowerCase())).size===1,'card '+(i+1)+' adds more than one kind of piece')}
ok(C[5].set===C[7].set&&C[5].set.startsWith('rnbqkbnr'),'card 6 is not the whole board');
// The games: 1,000 of each, between children who look before they move never, half the time, or nearly always. The seed is fixed, so it's the same games every time.
let s=7;const rnd=()=>(s=(s*48271)%2147483647)/2147483647,N=1000,TABLE=[];
for(const care of [[0,0],[.5,.5],[.9,.9],[.9,.3]])for(let i=0;i<6;i++){const g=Array.from({length:N},(_,n)=>{const flip=care[0]!==care[1]&&n%2,r=S.game(C[i].set,rnd,flip?[care[1],care[0]]:care);return{n:r.n,win:flip?-r.win:r.win}}),l=g.map(x=>x.n).sort((a,b)=>a-b),W=g.filter(x=>x.win>0).length/N,m=`card ${i+1}, care ${care}`;
 TABLE.push({care:care.join(' v '),card:i+1,'typical moves':l[N/2],'19 in 20 end by':l[N*.95],'first child wins':Math.round(W*100)+'%'});
 ok(l[N*.95]<=180,m+': too long, '+l[N*.95]);if(care[0]===care[1])ok(W>.45&&W<.56,m+': going first decides it, '+W);else ok(1-W>(i<5?.33:.15),m+': the weaker child hardly wins, '+(1-W))}
// Card 6 tells the one who keeps winning to start without their queen. It has to help.
const won=f=>Array.from({length:N},()=>S.game(f,rnd,[.9,.3])).filter(g=>g.win>0).length/N,all=won(C[5].set),less=won(C[5].set.replace('RNBQ','RNB1'));TABLE.push({care:'0.9 v 0.3',card:'6, no queen','first child wins':Math.round(less*100)+'%'});ok(less<all-.07&&less>.5,'starting without a queen: '+all+' to '+less);
if(process.argv[2]==='table')console.table(TABLE);
console.log(errs.length?errs.join('\n'):'clean')})();
