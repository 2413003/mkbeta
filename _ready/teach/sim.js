/* The growing game, played by made-up children: does it end in time, and is it fair? Used by test.js. Not part of the page.
   Board: 64 characters, a8 first. Capitals are white. Rules as on the cards: no castling, no en passant, and the first pawn across wins. From card 6 taking the king wins too. */
const UP={P:-1,p:1},LINE={r:[[0,1],[0,-1],[1,0],[-1,0]],b:[[1,1],[1,-1],[-1,1],[-1,-1]]};LINE.q=LINE.k=[...LINE.r,...LINE.b];
const HOP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],WORTH={p:1,n:3,b:3,r:5,q:9,k:100};
const read=f=>f.split(' ')[0].replace(/\d/g,d=>'.'.repeat(d)).replace(/\//g,'').split('');
const white=c=>c<'a',name=i=>'abcdefgh'[i%8]+(8-(i>>3)),at=s=>'abcdefgh'.indexOf(s[0])+8*(8-s[1]);
function moves(b,w){const out=[],on=(r,c)=>r>=0&&r<8&&c>=0&&c<8,foe=j=>b[j]!=='.'&&white(b[j])!==w;
 for(let i=0;i<64;i++){const c=b[i];if(c==='.'||white(c)!==w)continue;const r=i>>3,f=i%8,k=c.toLowerCase(),add=(R,F)=>{const j=R*8+F;if(on(R,F)&&(b[j]==='.'||foe(j)))out.push([i,j])};
  if(k==='p'){const d=UP[c],one=(r+d)*8+f;if(on(r+d,f)&&b[one]==='.'){out.push([i,one]);if(r===(w?6:1)&&b[one+8*d]==='.')out.push([i,one+8*d])}
   for(const s of [-1,1])if(on(r+d,f+s)&&foe((r+d)*8+f+s))out.push([i,(r+d)*8+f+s])}
  else if(k==='n')HOP.forEach(([a,z])=>add(r+a,f+z));else if(k==='k')LINE.k.forEach(([a,z])=>add(r+a,f+z));
  else for(const [a,z] of LINE[k])for(let R=r+a,F=f+z;on(R,F);R+=a,F+=z){add(R,F);if(b[R*8+F]!=='.')break}}
 return out}
const play=(b,[i,j])=>{const n=b.slice();n[j]=n[i];n[i]='.';return n};
const hits=(b,j,w)=>moves(b.map((c,i)=>i===j&&(c==='.'||white(c)===w)?(w?'p':'P'):c),w).some(m=>m[1]===j);   // can this side move onto j next, whatever stands there?
const attacked=(b,k,w)=>hits(b,b.indexOf(k),w);
const legal=(b,w)=>moves(b,w).filter(m=>!attacked(play(b,m),w?'K':'k',!w));
/* One child: takes a win it can see, usually takes something it can, else moves anything, and looks before moving as often as `care`. */
function pick(b,w,care,rnd,kings){const m=moves(b,w);if(!m.length)return null;const across=j=>w?j<8:j>55,win=m.find(([i,j])=>/k/i.test(b[j])||/p/i.test(b[i])&&across(j));if(win)return win;
 let pool=m;if(rnd()<care){const safe=m.filter(([i,j])=>{const n=play(b,[i,j]);return !(kings&&attacked(n,w?'K':'k',!w))&&(!hits(n,j,!w)||(b[j]!=='.'&&WORTH[b[j].toLowerCase()]>=WORTH[b[i].toLowerCase()]))});if(safe.length)pool=safe}
 const take=pool.filter(x=>b[x[1]]!=='.');if(take.length&&rnd()<.7){const top=Math.max(...take.map(x=>WORTH[b[x[1]].toLowerCase()]));pool=take.filter(x=>WORTH[b[x[1]].toLowerCase()]===top)}
 if(rnd()<.5){const run=pool.filter(x=>/p/i.test(b[x[0]]));if(run.length)pool=run}
 return pool[Math.floor(rnd()*pool.length)]}
function game(fen,rnd,care=[.5,.5],max=400){let b=read(fen),w=true,kings=b.includes('K'),n=0;
 for(;n<max;n++){const m=pick(b,w,care[w?0:1],rnd,kings);if(!m)return{n,win:w?-1:1,why:'stuck'};const got=b[m[1]],p=b[m[0]];b=play(b,m);
  if(/k/i.test(got)||/p/i.test(p)&&(m[1]<8||m[1]>55))return{n:n+1,win:w?1:-1,why:'won'};w=!w}
 return{n,win:0,why:'long'}}
module.exports={read,moves,play,hits,attacked,legal,game,name,at,white};
if(require.main===module){let s=7;const rnd=()=>(s=(s*48271)%2147483647)/2147483647;
 const S=['8/pppppppp/8/8/8/8/PPPPPPPP/8','r6r/pppppppp/8/8/8/8/PPPPPPPP/R6R','r1b2b1r/pppppppp/8/8/8/8/PPPPPPPP/R1B2B1R','r1bq1b1r/pppppppp/8/8/8/8/PPPPPPPP/R1BQ1B1R','rnbq1bnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQ1BNR','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'];
 for(const care of [[0,0],[.5,.5],[.9,.9],[.9,.3]])S.forEach((f,i)=>{const g=Array.from({length:2000},()=>game(f,rnd,care)),l=g.map(x=>x.n).sort((a,b)=>a-b),W=g.filter(x=>x.win>0).length/20,L=g.filter(x=>x.win<0).length/20;
  console.log('care',care.join('/'),'card',i+1,'moves median',l[1000],'95%',l[1900],'max',l[1999],'white',W.toFixed(0)+'%','black',L.toFixed(0)+'%','stuck',g.filter(x=>x.why==='stuck').length/20+'%','long',g.filter(x=>x.why==='long').length/20+'%')})}
