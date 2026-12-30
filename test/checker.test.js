// The checker in test/solver.js (per-locus profiles) against the first one in test/solver-old.js (every gamete listed):
// on the bank and on random herds, both must give the same fewest generations, the same answer on an outbred win at par,
// and the same answer on whether a plan exists in each number of generations. The old checker's work grows with the
// gametes, so herds with more than OLD_MAX are left to the new one alone, and each part stops at its time budget.
import test from 'node:test';import assert from 'node:assert/strict';
import {BANK,dec} from '../src/shared/puzzle.js';import {LOCI,ID,COAT,coatName,foalPairs,info,mulberry,plainHorse} from '../src/shared/engine.js';
import * as New from './solver.js';import * as Old from './solver-old.js';
const OLD_MAX=4096;
const planIn=(S,P,q)=>{try{S.plan({...P,par:q});return true;}catch(e){if(/no plan/.test(e.message))return false;throw e;}};
// Everything the two must agree on, for one herd and goal with par to look around.
function compare(pool,goal,healthy,par){
  const name=coatName(goal),P={pool,goal,healthy,random:false};
  const a=[New.minGen(pool,goal,healthy,par+1),New.outbred(pool,goal,healthy,par)],b=[Old.minGen(pool,name,healthy,par+1),Old.outbred(pool,name,healthy,par)];
  for(let q=1;q<=par;q++){a.push(planIn(New,P,q));b.push(planIn(Old,P,q));}
  return[a,b];
}
const small=(pool,goal,healthy)=>Old.space(pool,coatName(goal),healthy).total<=OLD_MAX;

// Beginner, easy and medium: every herd (p, s, and p with the decoys). Hard and expert: the old checker takes seconds on
// most of their herds, so only herds of at most 1024 gametes, the two levels in turn, for at most 60 s.
test('the new checker agrees with the old on every bank puzzle the old can check',()=>{
  const per={},skip={};let left=0;
  const one=(l,b,k,max)=>{const pool=k==='x'?[...b.p,...b.x].map(c=>dec(c)):b[k].map(c=>dec(c)),goal=dec(b.g).g,h=k==='s';
    if(Old.space(pool,coatName(goal),h).total>max){skip[l]=(skip[l]||0)+1;return;}
    const[a,c]=compare(pool,goal,h,b.r);assert.deepEqual(a,c,`${l} ${BANK[l].indexOf(b)} ${k}`);per[l]=(per[l]||0)+1;};
  for(const l of['beginner','easy','medium'])for(const b of BANK[l])for(const k of['p','s','x'])one(l,b,k,OLD_MAX);
  const until=Date.now()+60_000;
  for(let i=0;i<90;i++)for(const l of['hard','expert'])for(const k of['p','s','x']){if(Date.now()>until){left++;continue;}one(l,BANK[l][i],k,1024);}
  console.log(`bank: herds agree ${JSON.stringify(per)}, too big for the old checker ${JSON.stringify(skip)}, ${left} past the time budget`);
  for(const l of['beginner','easy','medium'])assert.equal((per[l]||0)+(skip[l]||0),270,l);
  assert.ok(per.beginner+per.easy+per.medium>=700,'most of the first three levels compared');
  assert.ok(per.hard>=5&&per.expert>=5,'hard and expert compared: '+JSON.stringify(per));
});

// Random herds: 2, 4 or 8 founders (half mares), extension and agouti and a few genes in play, lethal and x-linked ones
// among them; the goal a foal of a random outbred tree over them, sometimes asked healthy.
const GENES=['matp','dun','silver','champagne','grey','roan','tobiano','ednrb','kit','mitf','pax3','leopard','patn1','brindle','flaxen','sooty','pangare','mushroom','rabicano','manchado'];
function randomHerd(r){
  const d=r()<.2?1:r()<.5?2:3,n=1<<d,genes=[ID.extension,ID.agouti];
  for(let k=1+Math.floor(r()*4);k>0;k--){const l=ID[GENES[Math.floor(r()*GENES.length)]];if(!genes.includes(l))genes.push(l);}
  const pickPair=(l,male)=>{const L=LOCI[l],al=[L.p,...L.al.map((_,i)=>i).filter(i=>i!==L.p).sort(()=>r()-.5).slice(0,2)];
    for(;;){const x=al[Math.floor(r()*al.length)],y=al[Math.floor(r()*al.length)],p=L.x&&male?[x,-1]:x<=y?[x,y]:[y,x];if(!info(l,p).lost)return p;}};
  // half the herds have every pair drawn at random; the other half have each variant in only one or two founders, so
  // the goal has to gather them from many and takes more generations
  const spread=r()<.5;
  const pool=[...Array(n)].map((_,i)=>{const male=i>=n/2,g=plainHorse(male);for(const l of genes)if(!spread||l===ID.extension||l===ID.agouti)g[l]=pickPair(l,male);
    for(let l=COAT;l<LOCI.length;l++)if(r()<.05)g[l]=[0,LOCI[l].p];return{sex:male?'M':'F',g};});
  if(spread){for(const l of[ID.extension,ID.agouti]){const x=LOCI[l].al.indexOf(l===ID.extension?'e':'a');for(const h of pool)h.g[l]=[LOCI[l].p,LOCI[l].p].sort((a,b)=>a-b);
      for(let c=1+Math.floor(r()*3);c>0;c--){const h=pool[Math.floor(r()*n)];h.g[l]=[x,LOCI[l].p].sort((a,b)=>a-b);}}}
  if(spread)for(const l of genes.slice(2)){const L=LOCI[l],v=L.al.map((_,i)=>i).filter(i=>i!==L.p&&!info(l,i<L.p?[i,L.p]:[L.p,i]).lost);
    for(let c=1+Math.floor(r()*2);c>0;c--){const h=pool[Math.floor(r()*n)],x=v[Math.floor(r()*v.length)];h.g[l]=L.x&&h.sex==='M'?[x,-1]:x<L.p?[x,L.p]:[L.p,x];}}
  // the goal: breed up a random full tree, a random foal at each cross
  let gen=pool.map(h=>h.g),fem=pool.map(h=>h.sex==='F');
  const order=[...gen.keys()].sort(()=>r()-.5),mares=order.filter(i=>fem[i]),studs=order.filter(i=>!fem[i]);
  let pairs=mares.map((m,i)=>[gen[m],gen[studs[i]]]);
  for(;;){const foals=pairs.map((p,i)=>{const sex=pairs.length===1?(r()<.5?'F':'M'):i%2?'M':'F';return LOCI.map((_,l)=>{const o=foalPairs(l,p[0][l],p[1][l],sex).map(x=>x[0]).filter(q=>!info(l,q).lost);return o[Math.floor(r()*o.length)];});});
    if(foals.some(f=>f.some(p=>!p)))return null;if(foals.length===1)return{pool,goal:foals[0],par:d,healthy:r()<.3};
    pairs=[];for(let i=0;i<foals.length;i+=2)pairs.push([foals[i],foals[i+1]]);}
}
test('the new checker agrees with the old on a few hundred random herds',()=>{
  const r=mulberry(20261229),until=Date.now()+120_000;let n=0,tries=0,reach={};
  while(n<400&&Date.now()<until&&tries<50000){tries++;const c=randomHerd(r);if(!c||!small(c.pool,c.goal,c.healthy))continue;
    // a goal some starting horse already has is no test of breeding: only a few of those are kept
    if(c.pool.some(h=>coatName(h.g)===coatName(c.goal))&&(reach[0]||0)>=20)continue;
    // and the goals one cross can reach, which most random herds give, are capped too, to make room for longer ones
    if((reach[1]||0)>=150&&New.minGen(c.pool,c.goal,c.healthy,1)===1)continue;
    const[a,b]=compare(c.pool,c.goal,c.healthy,c.par);assert.deepEqual(a,b,JSON.stringify(c));n++;reach[a[0]]=(reach[a[0]]||0)+1;}
  console.log(`random: ${n} herds agree; fewest generations ${JSON.stringify(reach)}`);
  assert.ok(n>=300,'compared '+n);
});
