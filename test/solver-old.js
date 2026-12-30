// The first checker and computer player (until 2026-12-29), kept to prove the faster one in test/solver.js agrees with it
// (test/checker.test.js). It lists every gamete a herd can pass on, so its work grows with the product of the alleles in
// play; puzzles with many genes are out of its reach. minGen and outbred are the puzzle maker's exact searches of the time.
import {NL,COAT,LOCI,RELEVANT,DEPENDS,coatName,possible,drawFoal,matches,info,isPlain,plainPair,foalPairs,encode} from '../src/shared/engine.js';

// The search space of a herd. Only the coat loci that can change the goal's name, kill a foal or make it unhealthy are
// searched, and only where the herd has more than one allele there. Health genes never block a plan: founders carry at
// most one copy, so every cross can give a foal none. A gamete is one allele at each searched locus, written as a number
// in mixed radix; on brindle (x-linked) a sire's gamete may carry his Y instead, and then the foal is a colt.
function space(pool,goal,healthy){
  const S=[],vals=[],has=l=>[...new Set(pool.flatMap(h=>h.g[l]))].filter(i=>i>=0).sort((a,b)=>a-b);
  const busy=l=>has(l).some(i=>i!==LOCI[l].p);
  for(let l=0;l<COAT;l++){const al=has(l);
    // a locus that only shapes another (patn1, patn2 shape leopard) matters only where that other one is in play
    const rel=RELEVANT.has(l)||DEPENDS[l].some(d=>RELEVANT.has(d)&&busy(d));
    if(al.length>1&&rel){S.push(l);vals.push(LOCI[l].x?[...al,-1]:al);}}
  const R=vals.map(v=>v.length),stride=[];let total=1;for(const r of R){stride.push(total);total*=r;}
  if(total>(1<<24))throw Error('search space too big: '+total+' gametes');
  const X=S.findIndex(l=>LOCI[l].x),nul=X<0?-1:vals[X].indexOf(-1);
  const dig=x=>R.map((r,k)=>Math.floor(x/stride[k])%r);
  // pair tables per searched locus: index of the unordered pair of two digits, and whether it is lost
  const pidx=[],plost=[],pstride=[];let ptotal=1;
  S.forEach((l,k)=>{const r=R[k],t=[],lo=[],seen=new Map();
    for(let a=0;a<r;a++){t.push([]);lo.push([]);for(let b=0;b<r;b++){const p=[vals[k][a],vals[k][b]],q=p[1]<0||(p[0]>=0&&p[0]<=p[1])?p:[p[1],p[0]],s=q.join();
      if(!seen.has(s))seen.set(s,seen.size);t[a].push(seen.get(s));lo[a].push(q[0]<0||(q[1]<0&&!LOCI[l].x)?true:info(l,q).lost);}}
    pidx.push(t);plost.push(lo);pstride.push(ptotal);ptotal*=seen.size;});
  if(ptotal>Number.MAX_SAFE_INTEGER)throw Error('too many loci in play');
  const D=new Map(),digits=x=>{let d=D.get(x);if(!d){d=dig(x);D.set(x,d);}return d;};
  // the foal of gametes x (from the dam) and y (from the sire): its key, or -1 if it is lost
  function child(x,y){const a=digits(x),b=digits(y);let k=0;for(let i=0;i<S.length;i++){if(plost[i][a[i]][b[i]])return-1;k+=pidx[i][a[i]][b[i]]*pstride[i];}return k;}
  const colt=y=>X>=0&&digits(y)[X]===nul;
  // every gamete the foal of x and y can pass on
  function gametes(x,y){
    const a=digits(x),b=digits(y),m=colt(y);let out=[0];
    for(let i=0;i<S.length;i++){const o=i===X&&m?[a[i],nul]:a[i]===b[i]?[a[i]]:[a[i],b[i]],n=[];for(const v of out)for(const d of o)n.push(v+d*stride[i]);out=n;}
    return out;
  }
  const own=h=>{const male=h.sex==='M';let out=[0];
    S.forEach((l,i)=>{const p=h.g[l],o=[...new Set(LOCI[l].x&&male?[p[0],-1]:p)].map(v=>vals[i].indexOf(v)),n=[];for(const v of out)for(const d of o)n.push(v+d*stride[i]);out=n;});return out;};
  // The foal's pairs at the searched loci.
  const pairs=(x,y)=>{const a=digits(x),b=digits(y);return S.map((l,i)=>{const p=[vals[i][a[i]],vals[i][b[i]]];return p[1]<0||(p[0]>=0&&p[0]<=p[1])?p:[p[1],p[0]];});};
  // Whether that foal is the goal: the other coat loci as the herd has them (any pair a cross can give; they can't change
  // the name), the health loci clear.
  const base=LOCI.map((_,l)=>{const al=has(l);return l<COAT?(al.length?[al[0],al[0]]:plainPair(l,false)):plainPair(l,false);});
  const memo=new Map();
  function ok(x,y){const k=child(x,y);if(k<0)return false;let v=memo.get(k);if(v===undefined){const g=base.slice(),m=colt(y);
      for(let l=0;l<COAT;l++)if(LOCI[l].x&&m)g[l]=[g[l][0],-1];pairs(x,y).forEach((p,i)=>g[S[i]]=p);v=matches(g,goal,healthy);memo.set(k,v);}return v;}
  return{S,vals,total,X,child,colt,gametes,own,pairs,ok};
}

// A search given P.until (a Date.now() time) stops past it with an error marked late, so a caller can skip the puzzle.
const late=until=>{if(until&&Date.now()>until)throw Object.assign(Error('out of time'),{late:true});};
// The plan: a tree of crosses. Each node is {pool: founder} or {x, y, f, m}: the foal of the dam node f passing gamete x
// and the sire node m passing gamete y. Costs count foals, so the plan with the fewest generations uses few foals.
function plan(P){
  const sp=space(P.pool,coatName(P.goal),P.healthy),N=sp.total,mk=()=>new Float64Array(N).fill(Infinity);
  let cF=mk(),cM=mk(),bF=new Array(N),bM=new Array(N);
  P.pool.forEach((h,i)=>{const c=h.sex==='F'?cF:cM,k=h.sex==='F'?bF:bM;for(const x of sp.own(h))if(c[x]>0){c[x]=0;k[x]={pool:i};}});
  const lists=()=>{const F=[],M=[];for(let i=0;i<N;i++){if(cF[i]<Infinity)F.push(i);if(cM[i]<Infinity)M.push(i);}return[F,M];};
  for(let k=1;k<P.par;k++){
    const best=new Map(),[F,M]=lists();
    for(const x of F){late(P.until);for(const y of M){const key=sp.child(x,y);if(key<0)continue;const c=1+cF[x]+cM[y],o=best.get(key);if(!o||c<o[0])best.set(key,[c,x,y]);}}
    const nF=cF.slice(),nM=cM.slice(),kF=bF.slice(),kM=bM.slice();
    for(const[,[c,x,y]]of best){const node={x,y,f:bF[x],m:bM[y]},m=sp.colt(y),toF=sp.X<0||!m,toM=sp.X<0||m;
      for(const z of sp.gametes(x,y)){if(toF&&c<nF[z]){nF[z]=c;kF[z]=node;}if(toM&&c<nM[z]){nM[z]=c;kM[z]=node;}}}
    cF=nF;cM=nM;bF=kF;bM=kM;}
  let r=null;const[F,M]=lists();
  for(const x of F){late(P.until);for(const y of M){const c=1+cF[x]+cM[y];if((!r||c<r.c)&&sp.ok(x,y))r={c,node:{x,y,f:bF[x],m:bM[y]}};}}
  if(!r)throw Error('no plan');
  r.node.space=sp;return r.node;
}
// The foal a node stands for, from its actual parents: the searched loci as planned, every other locus as plain as the
// parents allow (health genes clear), and its sex where brindle decides it.
function foalFor(sp,node,dam,sire,sex){
  const g=new Array(NL);
  for(let l=0;l<NL;l++){const o=foalPairs(l,dam[l],sire[l],sex).map(x=>x[0]).filter(q=>!info(l,q).lost);g[l]=o.find(q=>isPlain(l,q))||o[0];}
  sp.pairs(node.x,node.y).forEach((p,i)=>g[sp.S[i]]=p);
  return g;
}
const sameAt=(sp,g,w)=>sp.S.every(l=>g[l][0]===w[l][0]&&g[l][1]===w[l][1])&&g.every((p,l)=>l<COAT||isPlain(l,p));
// Returns the foals of a won game: [dam, sire, sex, code]. With random codes it asks again until the code is right.
function solve(P,rnd){
  const top=plan(P),sp=top.space,herd=P.pool.map(h=>({...h})),foals=[],memo=new Map(),goal=coatName(P.goal);let won=false;
  const make=(node,sex,last)=>{
    if(node.pool!=null)return node.pool;const m=memo.get(node)||{};if(m[sex]!=null)return m[sex];
    const f=make(node.f,'F'),s=make(node.m,'M');if(won)return 0;
    if(sp.X>=0)sex=sp.colt(node.y)?'M':'F'; // brindle in play: the gametes decide the sex
    const want=foalFor(sp,node,herd[f].g,herd[s].g,sex),o=possible(herd[f].g,herd[s].g);
    for(let t=0;t<20000;t++){const g=P.random?drawFoal(o,coatName(want),sex,rnd):want;herd.push({sex,g});foals.push([f,s,sex,encode(g)]);
      if(matches(g,goal,P.healthy)){won=true;return herd.length-1;}
      if(!last&&sameAt(sp,g,want)){m[sex]=herd.length-1;memo.set(node,m);return m[sex];}}
    throw Error('stuck');};
  make(top,'F',true);return foals;
}
// Fewest generations to the goal (a coat name) with inbreeding allowed, up to max (Infinity past it).
function minGen(pool,goal,healthy,max,until=0){
  if(pool.some(h=>matches(h.g,goal,healthy)))return 0;
  const sp=space(pool,goal,healthy),F=new Uint8Array(sp.total),M=new Uint8Array(sp.total);
  for(const h of pool)for(const x of sp.own(h))(h.sex==='F'?F:M)[x]=1;
  const list=u=>{const a=[];for(let i=0;i<u.length;i++)if(u[i])a.push(i);return a;};
  for(let k=1;k<=max;k++){
    const fl=list(F),ml=list(M),seen=new Set();late(until);
    for(const x of fl)for(const y of ml)if(sp.ok(x,y))return k;
    for(const x of fl){late(until);for(const y of ml){const c=sp.child(x,y);if(c<0||seen.has(c))continue;seen.add(c);const m=sp.colt(y);
      for(const z of sp.gametes(x,y)){if(sp.X<0||!m)F[z]=1;if(sp.X<0||m)M[z]=1;}}}
  }
  return Infinity;
}
// Is there an outbred plan: founders on the leaves of a full tree of depth par, each used once?
function outbred(pool,goal,healthy,par,until=0){
  const n=pool.length;if(n!==1<<par)return false;
  const sp=space(pool,goal,healthy),G=pool.map(h=>sp.own(h)),fem=pool.map(h=>h.sex==='F'),memo=new Map();
  const bits=T=>{const a=[];for(let i=0;i<n;i++)if(T>>i&1)a.push(i);return a;};
  function* splits(T){
    const m=bits(T).filter(i=>fem[i]),s=bits(T).filter(i=>!fem[i]),h=m.length/2;
    const pick=(a,k)=>{const r=[];const go=(i,acc)=>{if(acc.length===k){r.push(acc.reduce((t,j)=>t|1<<j,0));return;}for(let j=i;j<a.length;j++)go(j+1,[...acc,a[j]]);};go(0,[]);return r;};
    const low=T&-T;
    for(const a of pick(m,h))for(const b of pick(s,h)){const A=a|b;if(A&low)yield[A,T&~A];}
  }
  const ways=(A,B)=>sp.X<0?[[A,B]]:[[A,B],[B,A]];
  function R(T){
    if(memo.has(T))return memo.get(T);late(until);
    const F=new Set(),M=new Set(),seen=new Set(),b=bits(T),add=(xs,ys)=>{for(const x of xs)for(const y of ys){const c=sp.child(x,y);if(c<0||seen.has(c+'|'+sp.colt(y)))continue;seen.add(c+'|'+sp.colt(y));
      const m=sp.colt(y);for(const z of sp.gametes(x,y)){if(sp.X<0||!m)F.add(z);if(sp.X<0||m)M.add(z);}}};
    if(b.length===2){const[i,j]=fem[b[0]]?b:[b[1],b[0]];add(G[i],G[j]);}
    else for(const[A,B]of splits(T))for(const[d,s]of ways(A,B)){late(until);add(R(d).F,R(s).M);}
    const r={F:[...F],M:[...M]};memo.set(T,r);return r;
  }
  const all=(1<<n)-1;
  if(n===2){const[i,j]=fem[0]?[0,1]:[1,0];return G[i].some(x=>G[j].some(y=>sp.ok(x,y)));}
  for(const[A,B]of splits(all))for(const[d,s]of ways(A,B)){const a=R(d).F,c=R(s).M;for(const x of a){late(until);for(const y of c)if(sp.ok(x,y))return true;}}
  return false;
}
export{space,plan,solve,foalFor,late,minGen,outbred};
