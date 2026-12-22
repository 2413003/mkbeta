const G=require('../backgammon/play/game.js');const assert=require('assert');
let s=G.fresh();assert.equal(G.pips(s,'w'),167);assert.equal(G.pips(s,'b'),167);
// opening 6-1 has 8-7 and 13-7
let l=G.legal(s,'w',[6,1]);assert(l.some(m=>m.from===13&&m.to===7));assert(!l.some(m=>m.from===24&&m.to===19===false&&m.to===18===false&&m.die===5));
assert(!G.legal(s,'w',[5,5]).some(m=>m.from===24)); // 24->19 blocked by red's 5 (red has 5 on 19)
function blank(){let x=G.fresh();x.pts=x.pts.map(()=>({p:'',n:0}));return x}
// must use larger die if only one can be played
let b=blank();b.pts[10]={p:'w',n:1};b.pts[4]={p:'b',n:0};b.pts[1]={p:'b',n:2}; b.pts[3]={p:'b',n:2}; // w at 10, dice 6,3: 10-6=4 then 4-3=1 blocked; 10-3=7 then 7-6=1 blocked
b.off.w=14;l=G.legal(b,'w',[6,3]);assert.deepEqual(l.map(m=>m.die),[6]);
// must use both if possible
b=blank();b.off.w=13;b.pts[24]={p:'w',n:1};b.pts[7]={p:'w',n:1};b.pts[18]={p:'b',n:2};b.pts[16]={p:'b',n:2};// dice 6,2: 24-6 blocked; 24-2=22 then 22-6=16 blocked; 7-6=1 then 24-2 ok/(1-2 no) ; 7-2=5 then none for 6 unless home.
l=G.legal(b,'w',[6,2]);assert(l.every(m=>!(m.from===7&&m.die===2)),JSON.stringify(l));assert(l.some(m=>m.from===7&&m.die===6));
// bar entry
b=G.fresh();b.bar.w=1;b.pts[24].n=1;l=G.legal(b,'w',[6,6]);assert.equal(l.length,0);l=G.legal(b,'w',[4,6]);assert(l.every(m=>m.from==='bar'&&m.to===21));
b=G.fresh();b.bar.b=1;b.pts[1].n=1;l=G.legal(b,'b',[4,6]);assert(l.every(m=>m.from==='bar'&&m.to===4));
// bearing off with bigger die only from rearmost
b=blank();b.off.w=12;b.pts[4]={p:'w',n:1};b.pts[2]={p:'w',n:2};l=G.legal(b,'w',[6,6,6,6]);assert.deepEqual(l.map(m=>[m.from,m.to]),[[4,'off']]);
// gammon/backgammon
b=blank();b.off.w=15;b.pts[3]={p:'b',n:1};b.pts[12]={p:'b',n:14};assert.equal(G.won(b,'w'),3);b.pts[3]={p:'',n:0};b.pts[12].n=15;assert.equal(G.won(b,'w'),2);b.off.b=1;assert.equal(G.won(b,'w'),1);
b=blank();b.off.b=15;b.pts[20]={p:'w',n:1};b.pts[12]={p:'w',n:14};assert.equal(G.won(b,'b'),3);
// full random games: conserve 15 checkers, always end
let wins={w:0,b:0},len=0;
for(let g=0;g<300;g++){let s=G.fresh(),p=g%2?'w':'b',t=0;while(true){let a=G.die(),c=G.die(),d=a===c?[a,a,a,a]:[a,c];
 while(d.length){let L=G.legal(s,p,d);if(!L.length)break;let m=L[Math.floor(Math.random()*L.length)];s=G.play(s,p,[m.from,m.to]);d.splice(d.indexOf(m.die),1);
  for(const q of 'wb'){let n=s.bar[q]+s.off[q]+s.pts.reduce((x,y)=>x+(y.p===q?y.n:0),0);assert.equal(n,15)}
  if(G.won(s,p))break}
 if(G.won(s,p)){wins[p]++;break}p=G.other(p);assert(++t<5000)}len+=t}
console.log('ok',wins,'avg turns',(len/300).toFixed(0));
// speed of worst double
let t0=Date.now();for(let i=0;i<200;i++)G.legal(G.fresh(),'w',[1,1,1,1]);console.log('ms per call',(Date.now()-t0)/200);
