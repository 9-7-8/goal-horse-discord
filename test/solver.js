// The checker and computer player: the puzzle maker proves its puzzles with it, and the tests play with it.
//
// It works per locus. The engine has no linked loci (only brindle is x-linked, which ties it to sex), and a foal's pair at
// each locus is one copy from each parent, picked freely. So a horse bred from some founders can pass on, at each locus,
// any allele one of them has, whatever it passes at the other loci. (A pair is lost only when it is two copies of one
// allele, and every founder lives, so a copy always finds a partner the foal can live with; setup() checks this.) A horse
// is then a profile: for each locus, the alleles it can pass, kept only where the goal can use them. The goal comes of a
// cross when, at every locus, one of the goal's pairs can be split between the dam's profile and the sire's. Health
// genes never block a plan: founders carry at most one copy, so every cross can give a foal none.
// test/solver-old.js is the first checker, which listed every gamete; test/checker.test.js proves the two agree.
import {NL,COAT,LOCI,RELEVANT,DEPENDS,UNITS,classes,coatName,possible,drawFoal,matches,info,isPlain,plainPair,foalPairs,encode} from '../src/shared/engine.js';

// A search given until (a Date.now() time) stops past it with an error marked late, so a caller can skip the puzzle.
const late=until=>{if(until&&Date.now()>until)throw Object.assign(Error('out of time'),{late:true});};
const pk=p=>p[0]+','+p[1];
// Only pairs of two copies of one allele are ever lost (two frame copies, two of most KIT whites...). If the database
// ever loses a mixed pair, the per-locus reasoning above no longer holds, so say so at once.
for(let l=0;l<COAT;l++)for(let i=0;i<LOCI[l].al.length;i++)for(let j=i+1;j<LOCI[l].al.length;j++)
  if(info(l,[i,j]).lost)throw Error('test/solver.js assumes only two copies of one allele are lost, but '+LOCI[l].id+' '+LOCI[l].al[i]+'/'+LOCI[l].al[j]+' is');

// What the goal needs, for one herd. goal: the goal's genotype (its name is what counts).
// S: the coat loci searched (those that can change the name, kill a foal or make it unhealthy, where the herd has more
// than one allele); the other loci can't change the name. K: the loci of the units the goal pins down, and rel, the
// alleles at each that the goal can use (a profile's bits there).
// (remembered for the last few herds: the maker asks several questions of each)
const SETUPS=new Map(),MIXES=new Map(),OKS=new Map();
// quick: skip checking the mixes (for a first, cheap look: a goal taken too widely can only make the goal look easier
// to reach, so a herd that passes a quick look is looked at again in full).
function setup(pool,goal,healthy,quick=false){
  const k=pool.map(h=>h.sex+encode(h.g)).join()+'|'+encode(goal)+'|'+healthy+'|'+quick;let C=SETUPS.get(k);
  if(!C){if(SETUPS.size>64)SETUPS.clear();C=makeSetup(pool,goal,healthy,quick);SETUPS.set(k,C);}
  return C;
}
function makeSetup(pool,goal,healthy,quick){
  const name=coatName(goal),has=l=>[...new Set(pool.flatMap(h=>h.g[l]))].filter(i=>i>=0).sort((a,b)=>a-b);
  const busy=l=>has(l).some(i=>i!==LOCI[l].p),S=[];
  for(let l=0;l<COAT;l++)if(has(l).length>1&&(RELEVANT.has(l)||DEPENDS[l].some(d=>RELEVANT.has(d)&&busy(d))))S.push(l);
  const base=LOCI.map((_,l)=>{const al=has(l);return l<COAT&&al.length?[al[0],al[0]]:plainPair(l,false);});
  const X=S.find(l=>LOCI[l].x)??-1,ok=g=>matches(g,name,healthy);
  const ref=base.slice();for(const l of S)ref[l]=goal[l].slice();
  for(let l=0;l<COAT;l++)if(LOCI[l].x&&l!==X&&goal[l][1]<0)ref[l]=[ref[l][0],-1];
  // each searched locus's pairs: every pair of the herd's alleles that lives (and a colt's one copy on brindle)
  const pairs=l=>{const al=has(l),o=[];for(const x of al)for(const y of al)if(x<=y)o.push([x,y]);if(LOCI[l].x)for(const x of al)o.push([x,-1]);return o.filter(q=>!info(l,q).lost);};
  // The goal's own pairs are where a quick look starts; if they won't do (an allele the herd hasn't, or a healthy goal
  // asked of a sick one), the look is a full one.
  if(!S.every(l=>goal[l].every(a=>a<0||has(l).includes(a)))||!ok(ref))quick=false;
  // The engine names a coat from a class per unit of loci that hang on each other (agouti and flaxen on extension, leopard
  // on patn1 and patn2): unit values in one class give the same name whatever the rest is (and, for a healthy goal, are
  // all sick or all not). So the goal is every mix of classes that gives its name. Different mixes can give one name
  // (splash white from MITF or from PAX3), so the mixes are listed, every mix of classes tried where there are 200,000
  // or fewer (more, and unchecked is set: the puzzle maker drops the herd). quick (a first look) takes instead, per unit,
  // the values that keep the name with the rest as the goal has it: some goals' genotypes are missed, and some mixes
  // may not keep the name, so a herd that passes a quick look is looked at again in full.
  const sick=(l,q)=>info(l,q).sick.length>0;
  const mixKey=encode(ref)+'|'+healthy+'|'+quick+'|'+S.map(l=>l+':'+has(l).join('.')).join(' ');
  let units,tuples,unchecked=false;const kept=MIXES.get(mixKey);
  if(kept){units=kept.units.map(U=>({loci:U.loci,cls:U.cls}));tuples=kept.tuples;}else{
  units=UNITS.filter(u=>u.some(l=>S.includes(l))).map(u=>{
    const opts=u.map(l=>S.includes(l)?pairs(l).map(q=>[q,1]):[[ref[l],1]]),at=u.map((l,j)=>j).filter(j=>S.includes(u[j]));
    let cls=classes(u,opts).map(c=>Object.assign(c.map(([ps])=>at.map(j=>ps[j])),{sig:c.sig}));
    if(healthy)cls=cls.flatMap(c=>{const ill=v=>at.some((j,i)=>sick(u[j],v[i]));return[Object.assign(c.filter(ill),{sig:c.sig+'!'}),Object.assign(c.filter(v=>!ill(v)),{sig:c.sig})].filter(x=>x.length);});
    return{loci:at.map(j=>u[j]),cls};});
  if(quick){
    // (one value tried per class: a class's values all name alike)
    units=units.map(U=>{const Q=U.cls.filter(c=>{const g=ref.slice();U.loci.forEach((l,j)=>g[l]=c[0][j]);return ok(g);});return{loci:U.loci,cls:[Q.flat()],free:Q.length===U.cls.length};}).filter(U=>!U.free);
    tuples=[units.map(()=>0)];
  }else{
    let size=1;for(const U of units)size*=U.cls.length;
    if(size>200000)return{name,S,K:[],none:true,unchecked:true};
    // A mix's answer hangs only on what each unit shows (its classes' sig) and the loci outside them, so it is
    // remembered by those across herds (the More disease and decoy herds of one goal share most of them).
    const inU=new Set(units.flatMap(U=>U.loci)),rest=name+'|'+healthy+'|'+ref.map((p,l)=>inU.has(l)?'':pk(p)).join(';');
    tuples=[];const g=ref.slice(),t=[],sg=[];
    const go=i=>{if(i===units.length){const k=rest+'|'+sg.join('/');let y=OKS.get(k);if(y===undefined){if(OKS.size>500000)OKS.clear();y=ok(g);OKS.set(k,y);}if(y)tuples.push(t.slice());return;}const U=units[i];
      for(let c=0;c<U.cls.length;c++){U.loci.forEach((l,j)=>g[l]=U.cls[c][0][j]);t.push(c);sg.push(U.loci.join('.')+':'+U.cls[c].sig);go(i+1);t.pop();sg.pop();}U.loci.forEach(l=>g[l]=ref[l]);};
    go(0);
    // a unit is left out when every one of its classes goes with every mix of the others that the goal has
    for(let i=units.length-1;i>=0;i--){const n=units[i].cls.length,groups=new Map();
      for(const t of tuples){const k=t.filter((_,j)=>j!==i).join();if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(t[i]);}
      if([...groups.values()].every(s=>s.size===n)){units.splice(i,1);tuples=[...new Map([...groups.keys()].map(k=>[k,k===''?[]:k.split(',').map(Number)])).values()];}}
  }
  if(MIXES.size>2000)MIXES.clear();MIXES.set(mixKey,{units:units.map(U=>({loci:U.loci,cls:U.cls})),tuples});}
  const K=units.flatMap(U=>U.loci),kOf=new Map(K.map((l,k)=>[l,k])),xk=K.indexOf(X);
  for(const[i,U]of units.entries()){U.ks=U.loci.map(l=>kOf.get(l));U.used=new Set(tuples.map(t=>t[i]));U.memo=new Map();}
  const rel=K.map(l=>{const i=units.findIndex(U=>U.loci.includes(l)),U=units[i],j=U.loci.indexOf(l);
    return[...new Set([...U.used].flatMap(c=>U.cls[c].flatMap(v=>v[j])).filter(a=>a>=0))].sort((a,b)=>a-b);});
  const bit=(k,a)=>{const i=rel[k].indexOf(a);return i<0?0:1<<i;};
  // a goal pair q at locus k split between dam mask a and sire mask b (a colt's one copy from his dam)
  const fits=(k,q,a,b)=>q[1]<0?!!(a&bit(k,q[0])):(!!(a&bit(k,q[0]))&&!!(b&bit(k,q[1])))||(!!(a&bit(k,q[1]))&&!!(b&bit(k,q[0])));
  const valueFits=(U,v,a,b)=>U.ks.every((k,j)=>fits(k,v[j],a[k],b[k]));
  // whether some value of class c of unit U can come of masks a and b (remembered)
  // (by a number where the unit's masks fit in 44 bits, else a string)
  for(const U of units){U.wide=U.ks.reduce((t,k)=>t+2*rel[k].length,0)>44;U.w=U.ks.map(k=>2**rel[k].length);}
  const classFits=(U,c,a,b)=>{let mk;if(U.wide){mk=''+c;for(const k of U.ks)mk+=','+a[k]+','+b[k];}else{mk=0;for(let j=0;j<U.ks.length;j++){const k=U.ks[j],w=U.w[j];mk=(mk*w+a[k])*w+b[k];}mk=mk*U.cls.length+c;}let r=U.memo.get(mk);
    if(r===undefined){r=U.cls[c].some(v=>valueFits(U,v,a,b));U.memo.set(mk,r);}return r;};
  // the goal's mixes as a tree, unit by unit
  const trie=new Map();for(const t of tuples){let n=trie;for(const c of t){if(!n.has(c))n.set(c,new Map());n=n.get(c);}}
  const find=(a,b)=>{const path=[];const go=(i,n)=>{if(i===units.length)return true;for(const[c,m]of n)if(classFits(units[i],c,a,b)){path.push(c);if(go(i+1,m))return true;path.pop();}return false;};return go(0,trie)?path:null;};
  let off=0;const scale=rel.map(r=>{const s=2**off;off+=r.length;return s;});if(off>52)return{name,S,K:[],none:true,unchecked:true};
  const key=m=>{let v=0;for(let k=0;k<m.length;k++)v+=m[k]*scale[k];return v;};
  const own=h=>{const m=new Uint8Array(K.length);K.forEach((l,k)=>{const p=h.g[l];for(const a of LOCI[l].x&&h.sex==='M'?[p[0]]:p)m[k]|=bit(k,a);});return m;};
  const root=tuples.length?(a,b)=>!!find(a,b):()=>false;
  // the goal's pair at each locus of K, for a dam and a sire mask that can have it
  const pickFor=(a,b)=>{const t=find(a,b),p=K.map(()=>null);units.forEach((U,i)=>{const v=U.cls[t[i]].find(v=>valueFits(U,v,a,b));U.ks.forEach((k,j)=>p[k]=v[j]);});return p;};
  return{name,S,K,units,rel,xk,unchecked,bit,fits,root,pickFor,own,key,none:!tuples.length};
}
// Profiles: {m: the alleles it can pass per locus of K (bit masks), c: foals to breed it, dam and sire (profiles) or i
// (a founder)}. A cross can pass anything either parent can; a colt passes on brindle only what his dam gave him.
const cross=(C,a,b,colt)=>{const m=new Uint8Array(a.m.length);for(let k=0;k<m.length;k++)m[k]=a.m[k]|b.m[k];if(colt&&C.xk>=0)m[C.xk]=a.m[C.xk];return{m,c:1+a.c+b.c,dam:a,sire:b};};
const count=p=>{let n=0;for(const v of p.m)for(let x=v;x;x>>=1)n+=x&1;return n;};
// Keeps only the profiles no other beats (one that can pass everything this one can, for no more foals).
function prune(C,list){
  const best=new Map();for(const p of list){const k=C.key(p.m),o=best.get(k);if(!o||p.c<o.c)best.set(k,p);}
  const a=[...best.values()].sort((x,y)=>x.c-y.c||count(y)-count(x)),out=[];
  for(const p of a)if(!out.some(q=>q.c<=p.c&&q.m.every((v,k)=>(v&p.m[k])===p.m[k])))out.push(p);
  return out;
}
function start(pool,goal,healthy,quick){
  const C=setup(pool,goal,healthy,quick);if(C.none)return{C};
  const of=sex=>prune(C,pool.map((h,i)=>h.sex===sex&&{m:C.own(h),c:0,i}).filter(Boolean));
  return{C,F:of('F'),M:of('M')};
}
// one generation more: every dam profile crossed with every sire profile, as a filly and as a colt
const grow=(C,F,M,until)=>{const nF=[...F],nM=[...M];for(const a of F){late(until);for(const b of M){nF.push(cross(C,a,b,false));nM.push(cross(C,a,b,true));}}return[prune(C,nF),prune(C,nM)];};
// the cheapest cross that can be the goal
const bestRoot=(C,F,M,until)=>{let r=null;for(const a of F){late(until);for(const b of M){const c=1+a.c+b.c;if((!r||c<r.c)&&C.root(a.m,b.m))r={c,a,b};}}return r;};

// Fewest generations to the goal with inbreeding allowed, up to max (Infinity past it). goal: the goal's genotype.
function minGen(pool,goal,healthy,max,until=0,quick=false){
  if(pool.some(h=>matches(h.g,coatName(goal),healthy)))return 0;
  let{C,F,M}=start(pool,goal,healthy,quick);if(C.none)return Infinity;
  for(let k=1;k<=max;k++){if(bestRoot(C,F,M,until))return k;if(k<max)[F,M]=grow(C,F,M,until);}
  return Infinity;
}
// Is there an outbred plan: founders on the leaves of a full tree of depth par, each used once, mare with stallion at the
// bottom? R(T): the profiles the root foal of such a tree over founder set T can have, as a filly (F) and as a colt (M).
function outbred(pool,goal,healthy,par,until=0){
  const n=pool.length;if(n!==1<<par)return false;
  const{C}=start(pool,goal,healthy);if(C.none)return false;
  const own=pool.map((h,i)=>({m:C.own(h),c:0,i})),fem=pool.map(h=>h.sex==='F'),memo=new Map();
  const bits=T=>{const a=[];for(let i=0;i<n;i++)if(T>>i&1)a.push(i);return a;};
  function* splits(T){ // the ways to split T into two halves with half the mares each (the half with T's lowest founder first)
    const m=bits(T).filter(i=>fem[i]),s=bits(T).filter(i=>!fem[i]),h=m.length/2;
    const pick=(a,k)=>{const r=[];const go=(i,acc)=>{if(acc.length===k){r.push(acc.reduce((t,j)=>t|1<<j,0));return;}for(let j=i;j<a.length;j++)go(j+1,[...acc,a[j]]);};go(0,[]);return r;};
    const low=T&-T;for(const a of pick(m,h))for(const b of pick(s,h)){const A=a|b;if(A&low)yield[A,T&~A];}
  }
  const ways=(A,B)=>C.xk<0?[[A,B]]:[[A,B],[B,A]];
  function R(T){
    if(memo.has(T))return memo.get(T);late(until);
    const F=[],M=[],b=bits(T),add=(xs,ys)=>{for(const x of xs)for(const y of ys){F.push(cross(C,x,y,false));M.push(cross(C,x,y,true));}};
    if(b.length===2){const[i,j]=fem[b[0]]?b:[b[1],b[0]];add([own[i]],[own[j]]);}
    else for(const[A,B]of splits(T))for(const[d,s]of ways(A,B))add(R(d).F,R(s).M);
    const r={F:prune(C,F),M:prune(C,M)};memo.set(T,r);return r;
  }
  if(n===2){const[i,j]=fem[0]?[0,1]:[1,0];return C.root(own[i].m,own[j].m);}
  for(const[A,B]of splits((1<<n)-1))for(const[d,s]of ways(A,B)){late(until);const a=R(d).F,c=R(s).M;for(const x of a)for(const y of c)if(C.root(x.m,y.m))return true;}
  return false;
}

// The plan: a tree of crosses with at most P.par generations and the fewest foals it can find. Each node is
// {pool: founder} or {f, m, sex, need}: the foal of the dam node f and the sire node m, of this sex, that must carry need
// (an allele per locus of K, -1 for any). The root (the goal) also has goal, its pair per locus of K, and check, the
// setup. Throws 'no plan' if there is none.
function plan(P){
  let{C,F,M}=start(P.pool,P.goal,P.healthy);if(C.none)throw Error('no plan');
  for(let k=1;k<P.par;k++)[F,M]=grow(C,F,M,P.until);
  const r=bestRoot(C,F,M,P.until);if(!r)throw Error('no plan');
  const has=(p,k,x)=>!!(p.m[k]&C.bit(k,x));
  const pick=C.pickFor(r.a.m,r.b.m);
  const nd=C.K.map(()=>-1),ns=C.K.map(()=>-1);
  pick.forEach((q,k)=>{if(q[1]<0)nd[k]=q[0];else if(has(r.a,k,q[0])&&has(r.b,k,q[1])){nd[k]=q[0];ns[k]=q[1];}else{nd[k]=q[1];ns[k]=q[0];}});
  // each copy a node must pass goes to a parent that can pass it (on brindle a colt's comes from his dam)
  const node=(p,sex,need)=>{
    if(p.i!=null){if(need.some((x,k)=>x>=0&&!has(p,k,x)))throw Error('plan: founder can\'t pass a copy');return{pool:p.i};}
    const a=C.K.map(()=>-1),b=C.K.map(()=>-1);
    need.forEach((x,k)=>{if(x<0)return;if((sex==='M'&&k===C.xk)||has(p.dam,k,x))a[k]=x;else b[k]=x;});
    return{f:node(p.dam,'F',a),m:node(p.sire,'M',b),sex,need};
  };
  return{f:node(r.a,'F',nd),m:node(r.b,'M',ns),sex:C.xk>=0&&pick[C.xk][1]<0?'M':'F',need:C.K.map(()=>-1),goal:pick,foals:r.c,check:C};
}
// The foal a node stands for, from its actual parents: the goal's pairs at the root, the copies a node must carry where it
// must, every other locus as plain as the parents allow (health genes clear).
function foalFor(top,node,dam,sire,sex){
  const C=top.check,g=new Array(NL);
  for(let l=0;l<NL;l++){
    const o=foalPairs(l,dam[l],sire[l],sex).map(x=>x[0]).filter(q=>!info(l,q).lost),k=C.K.indexOf(l),w=LOCI[l].p;
    const plainest=list=>list.find(q=>isPlain(l,q))||list.find(q=>q.includes(w))||list[0];
    if(node===top&&k>=0){g[l]=o.find(p=>pk(p)===pk(top.goal[k]))||o[0];continue;}
    const x=k>=0?node.need[k]:-1;g[l]=plainest(x<0?o:o.filter(q=>q.includes(x)));
  }
  return g;
}
// Whether a foal can do its node's part: carry each copy it must pass on.
const carries=(top,node,g)=>top.check.K.every((l,k)=>node.need[k]<0||g[l].includes(node.need[k]));
// Returns the foals of a won game: [dam, sire, sex, code]. With random codes it asks again until the code will do.
function solve(P,rnd){
  const top=plan(P),herd=P.pool.map(h=>({...h})),foals=[],goal=coatName(P.goal);let won=false;
  const make=node=>{
    if(node.pool!=null)return node.pool;
    const f=make(node.f),s=make(node.m);if(won)return 0;
    const want=foalFor(top,node,herd[f].g,herd[s].g,node.sex),o=P.random?possible(herd[f].g,herd[s].g):null;
    for(let t=0;t<20000;t++){const g=P.random?drawFoal(o,coatName(want),node.sex,rnd):want;herd.push({sex:node.sex,g});foals.push([f,s,node.sex,encode(g)]);
      if(matches(g,goal,P.healthy)){won=true;return herd.length-1;}
      if(node!==top&&carries(top,node,g))return herd.length-1;}
    throw Error('stuck');};
  make(top);return foals;
}
export{setup,minGen,outbred,plan,solve,foalFor,carries,late};
