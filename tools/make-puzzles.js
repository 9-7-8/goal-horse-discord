#!/usr/bin/env node
// Puzzle maker: remakes src/shared/bank.json so every puzzle can be won at par with no inbreeding.
//   node tools/make-puzzles.js             make the bank (same seed, same bank) and write it once every check passes
//   node tools/make-puzzles.js --check     check the bank on disk; exits 1 if any puzzle fails
//   node tools/make-puzzles.js --dry       make the bank and check it, but don't write it
//   --count N                              make only N puzzles per level (with --dry, to try the maker quickly)
//
// Each puzzle is built forward from an outbred family tree: 2^par founders (half mares, half stallions) sit at the
// leaves of a full binary tree of depth par, each used once, and a foal the pair can really have is bred at every
// inner node. The root's coat is the goal. A puzzle is kept only if the goal cannot be bred in fewer generations,
// even with inbreeding, for both the normal herd (p) and the "More disease" herd (s, goal must be healthy).
//
// Only the coat loci that matter are searched (test/solver.js, space): founders carry at most one copy of each health
// gene, so at every cross a foal can be given none, and health genes never block a plan. Each puzzle puts a few coat
// genes in play beside extension and agouti, so the search stays small however many genes the game knows.
import fs from 'node:fs';
import path from 'node:path';
import {NL,COAT,LOCI,ID,coatName,lostTo,matches,mulberry,foalPairs,info,isPlain,plainHorse,vetIssues,shows} from '../src/shared/engine.js';
import {dec,codeOf} from '../src/shared/puzzle.js';
import {space,plan,solve,late} from '../test/solver.js';

const ROOT=path.resolve(import.meta.dirname,'..'),BANK_FILE=path.join(ROOT,'src/shared/bank.json');
const argv=process.argv.slice(2),opt=k=>{const i=argv.indexOf(k);return i>=0?argv[i+1]:null;};
const arg=argv.find(a=>a==='--check'||a==='--dry'),ONLY=+(opt('--count')||0),ONE=opt('--level'),LEVEL_MS=60_000*+(opt('--minutes')||10);
// A level is the number of genes on the goal: coat loci other than extension and agouti whose pair isn't the plain one
// (extension and agouti can be any pair). Par isn't set by the level: each puzzle's par is what its genes need, and its
// tree depth is dealt from `depth` (share of the level's puzzles at each par). Hard and expert are only tried with
// --level (tools/README.md, "Hard and expert"); they aren't in the bank yet.
const LEVELS={beginner:{genes:0,count:90,depth:{1:.5,2:.5}},easy:{genes:2,count:90,depth:{1:.15,2:.55,3:.3}},medium:{genes:4,count:90,depth:{2:.3,3:.5,4:.2}}};
const TRY={hard:{genes:6,count:90,depth:{3:.5,4:.5}},expert:{genes:8,count:90,depth:{3:.3,4:.7}}};
if(ONE){if(!LEVELS[ONE]&&!TRY[ONE])throw Error('no level '+ONE);for(const k of Object.keys(LEVELS))if(k!==ONE)delete LEVELS[k];if(TRY[ONE])LEVELS[ONE]=TRY[ONE];}
if(ONLY)for(const L of Object.values(LEVELS))L.count=Math.min(L.count,ONLY);
const ORDER=['beginner','easy','medium','hard','expert'];
const SEED=20261229;
const al=(id,a)=>LOCI[ID[id]].al.indexOf(a),pairOf=(l,i,j)=>i<=j?[i,j]:[j,i];
const copies=(p,i)=>(p[0]===i)+(p[1]===i);
// The goal's genes (what sets its level): coat loci other than extension and agouti where its pair isn't plain.
// Each must show: with that locus made plain, the goal's name changes (else the player wouldn't need it).
const genes=g=>g.slice(0,COAT).map((p,l)=>l).filter(l=>!LOCI[l].always&&!isPlain(l,g[l]));
const showsOn=(g,l)=>{const h=g.slice();h[l]=g[l][1]<0?[LOCI[l].p,-1]:[LOCI[l].p,LOCI[l].p];return coatName(h)!==coatName(g);};

// ---- the search, over the space of test/solver.js ----
// Making a puzzle, each candidate gets at most CAND_MS (UNTIL is its deadline; the bank check has none). The searches
// are quadratic in the gametes, so a herd with more than MAX_GAMETES is skipped before any search.
const CAND_MS=6_000,MAX_GAMETES=1024,SLOT_MS=30_000;let UNTIL=0;
const toP=(b,sick,par=b.r)=>({goal:dec(b.g).g,pool:(sick?b.s:b.p).map(s=>dec(s)),par,healthy:sick,random:false,until:UNTIL});
const planAt=(P,par)=>{try{return plan({...P,par,until:UNTIL});}catch(e){if(e.late)throw e;return null;}};
// Fewest generations to the goal with inbreeding allowed (exact, over every genotype a player can breed).
function minGen(pool,goal,healthy,max){
  if(pool.some(h=>matches(h.g,goal,healthy)))return 0;
  const sp=space(pool,goal,healthy),F=new Uint8Array(sp.total),M=new Uint8Array(sp.total);
  for(const h of pool)for(const x of sp.own(h))(h.sex==='F'?F:M)[x]=1;
  const list=u=>{const a=[];for(let i=0;i<u.length;i++)if(u[i])a.push(i);return a;};
  for(let k=1;k<=max;k++){
    const fl=list(F),ml=list(M),seen=new Set();late(UNTIL);
    for(const x of fl)for(const y of ml)if(sp.ok(x,y))return k;
    for(const x of fl){late(UNTIL);for(const y of ml){const c=sp.child(x,y);if(c<0||seen.has(c))continue;seen.add(c);const m=sp.colt(y);
      for(const z of sp.gametes(x,y)){if(sp.X<0||!m)F[z]=1;if(sp.X<0||m)M[z]=1;}}}
  }
  return Infinity;
}
// Is there an outbred plan: founders on the leaves of a full tree of depth par, each used once?
// R(T) = every gamete the root foal of some outbred tree over founder set T can pass on, as a filly (F) and as a colt (M).
// Without brindle in play its sex is free, so F and M are the same.
function outbred(pool,goal,healthy,par){
  const n=pool.length;if(n!==1<<par)return false;
  const sp=space(pool,goal,healthy),G=pool.map(h=>sp.own(h)),fem=pool.map(h=>h.sex==='F'),memo=new Map();
  const bits=T=>{const a=[];for(let i=0;i<n;i++)if(T>>i&1)a.push(i);return a;};
  function* splits(T){ // the ways to split T into two halves with half the mares each (the half with T's lowest founder first)
    const m=bits(T).filter(i=>fem[i]),s=bits(T).filter(i=>!fem[i]),h=m.length/2;
    const pick=(a,k)=>{const r=[];const go=(i,acc)=>{if(acc.length===k){r.push(acc.reduce((t,j)=>t|1<<j,0));return;}for(let j=i;j<a.length;j++)go(j+1,[...acc,a[j]]);};go(0,[]);return r;};
    const low=T&-T;
    for(const a of pick(m,h))for(const b of pick(s,h)){const A=a|b;if(A&low)yield[A,T&~A];}
  }
  // the crosses of a dam side and a sire side, both ways round when brindle can make the sexes differ
  const ways=(A,B)=>sp.X<0?[[A,B]]:[[A,B],[B,A]];
  function R(T){
    if(memo.has(T))return memo.get(T);late(UNTIL);
    const F=new Set(),M=new Set(),seen=new Set(),b=bits(T),add=(xs,ys)=>{for(const x of xs)for(const y of ys){const c=sp.child(x,y);if(c<0||seen.has(c+'|'+sp.colt(y)))continue;seen.add(c+'|'+sp.colt(y));
      const m=sp.colt(y);for(const z of sp.gametes(x,y)){if(sp.X<0||!m)F.add(z);if(sp.X<0||m)M.add(z);}}};
    if(b.length===2){const[i,j]=fem[b[0]]?b:[b[1],b[0]];add(G[i],G[j]);}
    else for(const[A,B]of splits(T))for(const[d,s]of ways(A,B)){late(UNTIL);add(R(d).F,R(s).M);}
    const r={F:[...F],M:[...M]};memo.set(T,r);return r;
  }
  const all=(1<<n)-1;
  if(n===2){const[i,j]=fem[0]?[0,1]:[1,0];return G[i].some(x=>G[j].some(y=>sp.ok(x,y)));}
  for(const[A,B]of splits(all))for(const[d,s]of ways(A,B)){const a=R(d).F,c=R(s).M;for(const x of a){late(UNTIL);for(const y of c)if(sp.ok(x,y))return true;}}
  return false;
}

// Everything a bank puzzle must be. Returns a list of what is wrong (empty when it is fine).
function problems(b,level){
  const par=b.r,bad=[],code=s=>{try{return dec(s);}catch{return null;}};
  if(!Number.isInteger(par)||!(par in LEVELS[level].depth)){bad.push('par '+par+' for this level');return bad;}
  const n=1<<par;
  if(!code(b.g))bad.push('bad goal code');
  else{const G=genes(code(b.g).g);if(G.length!==LEVELS[level].genes)bad.push(G.length+' genes on the goal, not '+LEVELS[level].genes);
    for(const l of G)if(!showsOn(code(b.g).g,l))bad.push(LOCI[l].id+' on the goal does not change its name');}
  for(const[k,sick]of[['p',false],['s',true]]){
    const herd=b[k];
    if(!Array.isArray(herd)||herd.length!==n){bad.push(k+': '+(herd?.length)+' founders, not '+n);continue;}
    if(herd.filter(s=>s[0]==='F').length!==n/2||herd.filter(s=>s[0]==='M').length!==n/2)bad.push(k+': not half mares');
    if(herd.some(s=>!/^[FM]/.test(s)||!code(s)||lostTo(code(s).g)))bad.push(k+': bad founder code');
    if(bad.length)continue;
    const P=toP(b,sick),goal=coatName(P.goal);
    if(/^white$/.test(goal)||lostTo(P.goal))bad.push('silly goal '+goal);
    const mg=minGen(P.pool,goal,sick,par);
    if(mg!==par)bad.push(k+': goal reachable in '+mg+' generations, par '+par);
    if(!outbred(P.pool,goal,sick,par))bad.push(k+': no outbred plan at par');
    for(let q=1;q<par;q++)if(planAt(P,q))bad.push(k+': solver finds a plan in '+q);
    if(!planAt(P,par)){bad.push(k+': solver finds no plan at par');continue;}
    const want=sick?b.fs:b.f,got=solve(P).length;
    if(want!==got)bad.push(k+': par foals '+want+', solver uses '+got);
    if(got>n-1)bad.push(k+': solver uses '+got+' foals, more than '+(n-1));
  }
  if(!bad.length)bad.push(...decoyProblems(b,b.x,b.xs));
  const coat=s=>{const h=code(s);return h&&h.sex+JSON.stringify(h.g.slice(0,COAT));};
  if(b.p&&b.s&&b.p.some((h,i)=>coat(h)!==coat(b.s[i]??'')))bad.push('p and s coats differ');
  return bad;
}

// ---- making puzzles ----
// Extension and agouti (chance of each pair) in every puzzle, then a few more coat genes in play: easy 2, medium 3, hard 4.
// Each gene in play gets one variant allele (now and then two), and each founder a pair drawn from PLAY's chances.
const BASE={
  // beginner goals are base colours alone, so its herds also carry seal brown (At) and wild bay (A+) now and then
  beginner:{extension:[['E','E',.3],['E','e',.35],['e','e',.35]],agouti:[['A','A',.22],['A','a',.3],['a','a',.3],['At','a',.08],['At','At',.03],['A+','a',.05],['A+','At',.02]]},
  easy:  {extension:[['E','E',.25],['E','e',.39],['e','e',.36]],agouti:[['A','A',.21],['A','a',.42],['a','a',.37]]},
  medium:{extension:[['E','E',.38],['E','e',.38],['e','e',.24]],agouti:[['A','A',.34],['A','a',.42],['a','a',.24]]},
  hard:  {extension:[['E','E',.5],['E','e',.36],['e','e',.14]],agouti:[['A','A',.5],['A','a',.36],['a','a',.14]]}};
BASE.expert=BASE.hard;
// genes in play: the goal's own, and one more (beginner: one only the founders carry)
const EXTRA={beginner:1,easy:3,medium:5,hard:7,expert:9},PLAY={beginner:[.7,.28,.02],easy:[.66,.3,.04],medium:[.82,.17,.01],hard:[.88,.12,0],expert:[.88,.12,0]};
// The genes that can be in play, and how often (dilutions and patterns the most). Grey and KIT white come from recipes.
const POOL=[['matp',5],['dun',4],['silver',3],['champagne',3],['mushroom',1],['flaxen',2],['sooty',2],['pangare',1],['roan',3],['rabicano',1],
  ['tobiano',4],['ednrb',2],['kit',2],['mitf',2],['pax3',1],['manchado',1],['leopard',3],['brindle',1],['markings',1],['shade',1]];
const SICK_P=.03,SICK_S=.07; // health carrier per locus in p; extra in s
const CAP={beginner:25,easy:5,medium:5,hard:8,expert:8}; // most puzzles one goal coat may have in a level
// Harder levels lean on genes that hide other genes. Share of each level's new puzzles given each recipe:
//   white  a dominant-white founder (KIT, hides every colour gene) whose other genes the goal needs
//   grey   'goal': grey goal (grey hides the base once adult); 'decoy': grey founders whose grey must be bred out
//   chest  a black-based goal whose agouti comes (also) from a chestnut founder, where it can't be seen
//   cream2 a double-cream goal (two cream copies wash out the base)
//   out    breed traits OUT: founders loaded with patterns and dilutions, a simple goal with few or none.
//          Every founder carries the genes in play, each of its plain copies in only a few founders, so a foal
//          clear of them all has to gather plain copies from many founders. The other recipes are off for these.
const RECIPE={
  beginner:{white:0,greyGoal:0,  greyDecoy:0,  chest:.1, cream2:0,  out:0},
  easy:  {white:0,  greyGoal:0,  greyDecoy:.05,chest:0,  cream2:0,  out:.1},
  medium:{white:.15,greyGoal:.15,greyDecoy:.1, chest:.2, cream2:.15,out:.15},
  hard:  {white:.5, greyGoal:.3, greyDecoy:.1, chest:.4, cream2:.4, out:.2}};
RECIPE.expert=RECIPE.hard;
// genes a breed-out herd is loaded with: ones that show with a single copy, so every founder looks busy
const OUT_POOL=[['tobiano',4],['ednrb',3],['roan',3],['grey',2],['silver',2],['champagne',2],['dun',3],['matp',3],['leopard',2],['rabicano',1],
  ['mitf',1],['pax3',1],['kit',2],['sooty',1],['pangare',1]];
const shuffle=(rnd,a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pickW=(rnd,list)=>{let u=rnd()*list.reduce((t,x)=>t+x[x.length-1],0);for(const x of list){u-=x[x.length-1];if(u<0)return x;}return list[list.length-1];};
const E=ID.extension,A=ID.agouti,CR=ID.matp,GR=ID.grey,W=ID.kit,DW=al('kit','W4'),EE=al('extension','e'),AA=al('agouti','a'),CRC=al('matp','Cr');
// the variant alleles a gene in play can have: any allele but the plain one whose copy with the plain one lives
const variants=l=>LOCI[l].al.map((_,i)=>i).filter(i=>i!==LOCI[l].p&&!info(l,pairOf(l,i,LOCI[l].p)).lost&&!(l===W&&i===DW));

// A foal a pair can really have, leaning to keep the parents' variants; health genes clear. null if none lives.
// Some loci follow the recipe: grey kept or dropped, dominant white always dropped, agouti a and cream kept when asked.
function breed(rnd,a,b,sex,keep,r){
  const g=new Array(NL);
  for(let l=0;l<NL;l++){
    const o=foalPairs(l,a[l],b[l],sex).map(x=>x[0]).filter(q=>!info(l,q).lost);if(!o.length)return null;
    if(l>=COAT){g[l]=o.find(q=>isPlain(l,q))||o[0];continue;}
    const most=(f,want)=>o.reduce((x,y)=>(want?f(y)>f(x):f(y)<f(x))?y:x),varied=q=>2-copies(q,LOCI[l].p)-(q[1]<0);
    if(r.out){g[l]=l===W?most(q=>copies(q,DW),false):rnd()<keep?most(varied,false):o[Math.floor(rnd()*o.length)];continue;} // breeding out: lean plain
    g[l]=l===GR?most(varied,r.grey==='goal'):l===W?most(q=>copies(q,DW),false):(l===A&&r.chest)?most(q=>copies(q,AA),true):(l===CR&&r.cream2)?most(q=>copies(q,CRC),true)
      :(l===E&&r.chest)?most(q=>copies(q,EE),false):rnd()<keep?most(varied,true):o[Math.floor(rnd()*o.length)];
  }
  return g;
}
// The goal: a foal the root pair can really have with exactly N genes, each of them showing. Extension, agouti and the
// health loci as breed() has them; every other coat locus plain unless it is one of the N (some loci may have no
// plain choice, and the recipe asks for grey or double cream on the goal). Dominant white is never on it. null if none.
function goalFoal(rnd,a,b,sex,keep,r,N){
  const g=breed(rnd,a,b,sex,keep,r);if(!g)return null;
  const o=l=>foalPairs(l,a[l],b[l],sex).map(x=>x[0]).filter(q=>!info(l,q).lost&&!(l===W&&q.includes(DW)));
  const opts=LOCI.map((_,l)=>l<COAT&&!LOCI[l].always?o(l):null),must=[],cand=[];
  for(let l=0;l<COAT;l++){const q=opts[l];if(!q)continue;if(!q.length)return null;
    const plain=q.some(p=>isPlain(l,p)),busy=q.some(p=>!isPlain(l,p));
    if((l===GR&&r.grey==='goal')||(l===CR&&r.cream2)||!plain){if(!busy)return null;must.push(l);}else if(busy&&!(l===GR&&r.grey!=='none'&&r.grey!=='goal'))cand.push(l);}
  if(must.length>N)return null;
  for(let t=0;t<6;t++){
    const pick=new Set([...must,...shuffle(rnd,cand.slice()).slice(0,N-must.length)]);if(pick.size!==N)return null;
    for(let l=0;l<COAT;l++){const q=opts[l];if(!q)continue;
      if(!pick.has(l)){g[l]=q.find(p=>isPlain(l,p));continue;}
      const v=q.filter(p=>!isPlain(l,p));
      g[l]=l===CR&&r.cream2?v.find(p=>copies(p,CRC)===2)||null:v.some(p=>p[0]===g[l][0]&&p[1]===g[l][1])?g[l]:v[Math.floor(rnd()*v.length)];
      if(!g[l])return null;}
    if(genes(g).every(l=>showsOn(g,l)))return g;
  }
  return null;
}
function makeOut(rnd,level,r){
  const n=1<<r.depth,herd=[],play=[],cands=OUT_POOL.map(([id,w])=>[ID[id],w]);
  while(play.length<LEVELS[level].genes+2){const[l]=pickW(rnd,cands.filter(([l])=>!play.some(p=>p===l)));play.push(l);}
  for(let i=0;i<n;i++){const male=i>=n/2,g=plainHorse(male);
    const[e1,e2]=pickW(rnd,BASE[level].extension),[a1,a2]=pickW(rnd,BASE[level].agouti);g[E]=pairOf(E,al('extension',e1),al('extension',e2));g[A]=pairOf(A,al('agouti',a1),al('agouti',a2));
    herd.push({sex:male?'M':'F',g,hp:g.map((_,l)=>l<COAT?null:rnd()<SICK_P),hs:null});}
  for(const h of herd)h.hs=h.hp.map(v=>v===null?null:v||rnd()<SICK_S);
  // each gene in play: one variant for the whole herd (grey G3), on every founder, two copies where two copies live,
  // then its plain copy handed to a few founders in turn (one more founder clear of it now and then)
  const order=shuffle(rnd,[...Array(n).keys()]);let t=0;
  for(const l of play){const v=variants(l),x=l===GR?al('grey','G3'):v[Math.floor(rnd()*v.length)],w=LOCI[l].p,two=!info(l,[x,x]).lost;
    for(const h of herd)h.g[l]=LOCI[l].x&&h.sex==='M'?[x,-1]:two?[x,x]:pairOf(l,w,x);
    if(two)for(let c=Math.max(2,Math.round(n/r.depth*rnd()));c>0;c--){const h=herd[order[t++%n]];h.g[l]=LOCI[l].x&&h.sex==='M'?[w,-1]:pairOf(l,w,x);}}
  return{herd,play};
}
function makeOne(rnd,level,r){
  const n=1<<r.depth,keep={beginner:.5,easy:.6,medium:.9,hard:1,expert:1}[level];let herd=[];
  if(r.out){({herd}=makeOut(rnd,level,r));return tree(rnd,level,r,herd,.9);}
  // the genes in play, each with its variant alleles
  const play=[],cands=POOL.map(([id,w])=>[ID[id],w]).filter(([l])=>!(r.cream2&&l===CR));
  if(r.cream2)play.push([CR,[CRC]]);
  while(play.length<EXTRA[level]+(r.cream2?1:0)){const[l]=pickW(rnd,cands.filter(([l])=>!play.some(p=>p[0]===l)));const v=shuffle(rnd,variants(l));play.push([l,v.slice(0,rnd()<.15&&v.length>1?2:1)]);}
  const ext=BASE[level].extension.map(([x,y,w])=>[x,y,w]),ag=r.chest?[['A','A',.15],['A','a',.4],['a','a',.45]]:BASE[level].agouti;
  for(let i=0;i<n;i++){const male=i>=n/2,g=plainHorse(male);
    const[e1,e2]=pickW(rnd,ext),[a1,a2]=pickW(rnd,ag);g[E]=pairOf(E,al('extension',e1),al('extension',e2));g[A]=pairOf(A,al('agouti',a1),al('agouti',a2));
    for(const[l,v]of play){const w=LOCI[l].p,d=r.cream2&&l===CR?[.65,.33,.02]:PLAY[level],u=rnd(),x=v[Math.floor(rnd()*v.length)];
      const p=u<d[0]?[w,w]:u<d[0]+d[1]?pairOf(l,w,x):[x,x];g[l]=LOCI[l].x&&male?[p[0]===w?p[1]:p[0],-1]:info(l,p).lost?pairOf(l,w,x):p;}
    const hp=g.map((p,l)=>l<COAT?null:rnd()<SICK_P),hs=hp.map(v=>v===null?null:v||rnd()<SICK_S);
    herd.push({sex:male?'M':'F',g,hp,hs});}
  // Trees of depth 3 and more: each variant of a gene in play sits in only one or two founders, each founder taking its turn, so
  // a goal that gathers them needs many founders and so many generations (a foal of generation k has at most 2^k).
  if(r.depth>=3){const order=shuffle(rnd,[...Array(n).keys()]);let t=0;const give=(l,x)=>{const h=herd[order[t++%n]],w=LOCI[l].p;h.g[l]=LOCI[l].x&&h.sex==='M'?[x,-1]:pairOf(l,w,x);};
    for(const[l,v]of play)if(!(r.cream2&&l===CR)){for(const h of herd)h.g[l]=plainHorse(h.sex==='M')[l];for(const x of v)for(let c=rnd()<.6?1:2;c>0;c--)give(l,x);}
    if(r.depth>=4&&!r.chest){for(const h of herd){h.g[E]=[0,0];h.g[A]=[0,0];}for(const[l,x]of[[E,EE],[A,AA]])for(let c=2+Math.floor(rnd()*3);c>0;c--)give(l,x);}}
  const pick=k=>shuffle(rnd,[...Array(n).keys()]).slice(0,k).map(i=>herd[i]);
  const G3=al('grey','G3'),G2=al('grey','G2'),N=LOCI[GR].p;
  if(r.grey!=='none')for(const h of pick(rnd()<.7?1:2))h.g[GR]=r.grey==='goal'&&rnd()<.1?[G3,G3]:pairOf(GR,rnd()<.8?G3:G2,N);
  if(r.chest)for(const h of pick(r.depth>=4&&rnd()<.5?2:1)){h.g[E]=[EE,EE];if(copies(h.g[A],AA)===0)h.g[A]=pairOf(A,LOCI[A].al.indexOf('A'),AA);}
  if(r.white)for(const h of pick(r.depth>=4&&rnd()<.3?2:1))h.g[W]=pairOf(W,DW,LOCI[W].p);
  return tree(rnd,level,r,herd,keep);
}
// Breeds the outbred tree over a herd and checks its root (the goal) suits the recipe.
function tree(rnd,level,r,herd,keep){
  const n=herd.length,par=r.depth;
  // the outbred tree: mare with stallion at the bottom, then random pairs up to the root
  const mares=shuffle(rnd,herd.slice(0,n/2)),studs=shuffle(rnd,herd.slice(n/2));
  let pairs=mares.map((m,i)=>[m.g,studs[i].g]),foals;
  for(;;){
    // each foal's sex is its place in the next cross: the first of each pair a filly, the second a colt
    foals=[];for(let i=0;i<pairs.length;i++){const f=(pairs.length===1?(...a)=>goalFoal(...a,LEVELS[level].genes):breed)(rnd,pairs[i][0],pairs[i][1],pairs.length===1?(rnd()<.5?'F':'M'):i%2?'M':'F',keep,r);if(!f)return null;foals.push(f);}
    if(foals.length===1)break;
    const F=shuffle(rnd,foals.filter((_,i)=>i%2===0)),M=shuffle(rnd,foals.filter((_,i)=>i%2));pairs=F.map((f,i)=>[f,M[i]]);
  }
  const goalG=foals[0],goal=coatName(goalG);
  if(/white/.test(goal)||lostTo(goalG)||vetIssues(goalG).length||(!isPlain(GR,goalG[GR]))!==(r.grey==='goal'))return null;
  // breeding out: every founder shows more of the genes it is loaded with than the goal (which has its level's N)
  const busy=g=>{const s=shows(g);return Object.keys(s).filter(k=>ID[k]<COAT&&!LOCI[ID[k]].always&&!isPlain(ID[k],g[ID[k]])&&s[k][2]).length;};
  if(r.out&&herd.some(h=>busy(h.g)<=busy(goalG)))return null;
  if(r.chest&&!(copies(goalG[A],AA)===2&&copies(goalG[E],EE)<2))return null;
  if(r.cream2&&copies(goalG[CR],CRC)!==2)return null;
  const code=(h,k)=>h.sex+codeOf({sex:'',g:h.g.map((p,l)=>l<COAT?p:h[k][l]?[0,LOCI[l].p]:p)});
  return{g:codeOf({sex:'',g:goalG}),p:herd.map(h=>code(h,'hp')),s:herd.map(h=>code(h,'hs')),r:par,goal,out:!!r.out};
}
// What hides what in a bank puzzle, for the report (works on kept puzzles too).
function features(b,par){
  const goal=dec(b.g).g,H=b.p.map(s=>dec(s)),name=coatName(goal),dw=h=>shows(h.g).kit?.[0]==='dominant-white';
  const whites=H.map((h,i)=>dw(h)?i:-1).filter(i=>i>=0);
  // a dominant white founder is "needed" if, with its colour genes taken away, no outbred plan is left
  const needed=whites.some(i=>{const Q=H.map((h,j)=>j!==i?h:{sex:h.sex,g:h.g.map((p,l)=>l<COAT&&l!==W?plainHorse(h.sex==='M')[l]:p)});return !outbred(Q,name,false,par);});
  return{white:whites.length>0,whiteNeeded:needed,greyGoal:!isPlain(GR,goal[GR]),greyFounder:H.some(h=>!isPlain(GR,h.g[GR])),
    chest:copies(goal[A],AA)===2&&copies(goal[E],EE)<2&&H.some(h=>copies(h.g[E],EE)===2&&copies(h.g[A],AA)),cream2:copies(goal[CR],CRC)===2,
    dunCream:/dun|grullo/.test(name)&&/palomino|buckskin|smoky|cremello|perlino/.test(name)};
}
// Cheap exact checks first; the solver and the outbred search only for the survivors.
function finish(b,par){
  const pool=k=>b[k].map(s=>dec(s));
  if(minGen(pool('p'),b.goal,false,par)!==par||minGen(pool('s'),b.goal,true,par)!==par)return null;
  if(!outbred(pool('p'),b.goal,false,par)||!outbred(pool('s'),b.goal,true,par))return null;
  const Pp=toP(b,false),Ps=toP(b,true);
  for(let q=1;q<par;q++)if(planAt(Pp,q)||planAt(Ps,q))return null;
  if(!planAt(Pp,par)||!planAt(Ps,par))return null;
  const out={g:b.g,p:b.p,s:b.s,r:par,f:solve(Pp).length,fs:solve(Ps).length,out:b.out};
  if(out.f>(1<<par)-1||out.fs>(1<<par)-1)return null;
  const d=decoys(out);if(!d)return null;
  return{...out,...d};
}
// Decoys (the 'x' modifier): a quarter more starting horses (rounded up), none of them needed. Each is drawn from the
// alleles the herd already has (so the search space stays the same), often with a copy of one of the goal's genes so it
// looks useful, never with a KIT white; mixed sexes. Kept only if, with them in, the goal still takes exactly par
// (no shorter route, even with inbreeding) and the fewest foals at par stay the same, for both herds.
// (no KIT W allele at all, so No dominant white, which skips puzzles with one, needn't look at the decoys)
const isW=i=>i>=0&&/^W\d/.test(LOCI[W].al[i]);
const DECOY_TRIES=15,nDecoys=par=>Math.ceil((1<<par)/4);
function decoyProblems(b,x,xs){
  const par=b.r,bad=[],P=[[b.p,x,false,b.f],[b.s,xs,true,b.fs]],goal=coatName(dec(b.g).g);
  for(const[herd,extra,sick,want]of P){
    if(!Array.isArray(extra)||extra.length!==nDecoys(par)){bad.push((sick?'xs':'x')+': '+extra?.length+' decoys, not '+nDecoys(par));continue;}
    const D=extra.map(c=>{try{return /^[FM]/.test(c)?dec(c):null;}catch{return null;}});
    if(D.some(h=>!h||lostTo(h.g))){bad.push('bad decoy code');continue;}
    if(D.some(h=>h.g[W].some(isW)))bad.push('decoy with dominant white');
    if(D.length>1&&new Set(D.map(h=>h.sex)).size<2)bad.push('decoys all one sex');
    const pool=[...herd.map(c=>dec(c)),...D];
    const mg=minGen(pool,goal,sick,par);if(mg!==par){bad.push((sick?'xs':'x')+': with decoys the goal takes '+mg+', par '+par);break;}
    const Q={goal:dec(b.g).g,pool,par,healthy:sick,random:false,until:UNTIL};
    if(!planAt(Q,par)){bad.push((sick?'xs':'x')+': no plan at par with decoys');continue;}
    const got=solve(Q).length;if(got!==want)bad.push((sick?'xs':'x')+': with decoys the par foals are '+got+', not '+want);
  }
  if(x&&xs&&x.some((c,i)=>c.slice(0,1+2*COAT)!==String(xs[i]).slice(0,1+2*COAT)))bad.push('x and xs coats differ');
  return bad;
}
function decoys(b){
  const par=b.r,k=nDecoys(par),herd=b.p.map(c=>dec(c)),goal=dec(b.g).g,G=genes(goal);
  let seed=7;for(const c of b.p.join())seed=Math.imul(seed^c.charCodeAt(0),16777619);const rnd=mulberry(seed);
  const has=l=>[...new Set(herd.flatMap(h=>h.g[l]))].filter(i=>i>=0&&!(l===W&&isW(i)));
  const busy=LOCI.map((_,l)=>l).filter(l=>l<COAT&&!LOCI[l].always&&herd.some(h=>!isPlain(l,h.g[l])));
  for(let t=0;t<DECOY_TRIES;t++){
    const first=rnd()<.5,D=[];
    for(let i=0;i<k;i++){const male=(i%2===1)!==first;let g=plainHorse(male);
      // Later draws play safe: a founder of the same sex with two copies of a gene the goal hasn't added. Whatever it can
      // pass on, that founder can too, or (at that gene) better, so it can never make a shorter route.
      const safe=t>=DECOY_TRIES/3,mates=herd.filter(h=>h.sex===(male?'M':'F')),like=mates[Math.floor(rnd()*mates.length)];
      if(safe)g=like.g.map(p=>p.slice());
      else for(const l of[E,A]){const a=has(l);g[l]=pairOf(l,a[Math.floor(rnd()*a.length)],a[Math.floor(rnd()*a.length)]);}
      const give=(l,v)=>{if(!has(l).includes(v))return;const w=LOCI[l].p;g[l]=LOCI[l].x&&male?[v,-1]:pairOf(l,w,v);};
      // one of the goal's genes (one copy), so it looks useful; and now and then another gene of the herd's
      if(!safe&&G.length&&rnd()<.7){const l=G[Math.floor(rnd()*G.length)],v=goal[l].find(a=>a>=0&&a!==LOCI[l].p);if(v!=null)give(l,v);}
      if(!safe)for(const l of busy)if(!G.includes(l)&&rnd()<.2){const v=has(l).filter(a=>a!==LOCI[l].p);if(v.length)give(l,v[Math.floor(rnd()*v.length)]);}
      // and, most often, two copies of a gene of the herd's that the goal hasn't: every foal of it carries one, which
      // takes a generation more to breed out (so it rarely makes a shorter route, which the check below rules out)
      const off=busy.filter(l=>!G.includes(l)&&!LOCI[l].x).flatMap(l=>has(l).filter(a=>a!==LOCI[l].p&&!info(l,[a,a]).lost&&!(l===GR&&!isPlain(GR,goal[GR]))).map(a=>[l,a]));
      const off2=safe?off.filter(([l])=>isPlain(l,like.g[l])):off;
      if(off2.length&&(safe||rnd()<.8)){const[l,a]=off2[Math.floor(rnd()*off2.length)];g[l]=[a,a];}
      if(lostTo(g)){i--;continue;}
      const hp=g.map((_,l)=>l<COAT?null:rnd()<SICK_P),hs=hp.map(v=>v===null?null:v||rnd()<SICK_S);
      D.push({sex:male?'M':'F',g,hp,hs});}
    const code=(h,key)=>h.sex+codeOf({sex:'',g:h.g.map((p,l)=>l<COAT?p:h[key][l]?[0,LOCI[l].p]:p)});
    const x=D.map(h=>code(h,'hp')),xs=D.map(h=>code(h,'hs'));
    try{if(!decoyProblems(b,x,xs).length)return{x,xs};}catch(e){if(e.late)throw e;}
  }
  return null;
}

function makeLevel(level){
  const{count}=LEVELS[level],rnd=mulberry(SEED+ORDER.indexOf(level)*7919),seen=new Set(),names={},R=RECIPE[level],time={make:0,finish:0,n:0};
  const out=new Array(count).fill(null);
  // each slot's recipe: every ingredient is dealt to its share of the level's slots, independently; and each slot's
  // tree depth (its par, if the puzzle passes) dealt to the level's depth shares
  const free=[...Array(count).keys()];
  const deal=share=>{const k=Math.min(free.length,Math.round(share*count));return shuffle(rnd,free.map((_,j)=>j<k));};
  const wh=deal(R.white),ch=deal(R.chest),c2=deal(R.cream2),gg=deal(R.greyGoal),gd=deal(R.greyDecoy+R.greyGoal),ot=deal(R.out);
  const D=Object.entries(LEVELS[level].depth).map(([d,w])=>[+d,w]),depths=[];
  for(const[d,w]of D)for(let k=Math.round(w*count);k>0&&depths.length<count;k--)depths.push(d);
  while(depths.length<count)depths.push(D.at(-1)[0]);shuffle(rnd,depths);
  let stopped=false;
  let tries=0,relaxed=0,big=0,timedOut=0,slow=0,last=Date.now();const shown=[],start=Date.now();
  // progress every 15 s: puzzles kept, tries, candidates checked and their time
  const tell=()=>{if(Date.now()-last<15000)return;last=Date.now();console.log(`  ${level}: ${out.filter(Boolean).length}/${count} kept, ${tries} tries, ${time.n} checked (${time.n?(time.finish/time.n).toFixed(0):0} ms each, slowest ${(slow/1000).toFixed(1)} s), ${big} too big, ${timedOut} out of time, ${((Date.now()-start)/1000).toFixed(0)} s`);};
  for(const[j,i]of free.entries()){
    if(stopped)break;
    const r=ot[j]?{out:true,white:false,chest:false,cream2:false,grey:'none'}:{white:wh[j],chest:ch[j],cream2:c2[j],grey:gg[j]?'goal':gd[j]?'decoy':'none'};
    r.depth=depths[j];
    // a mix that won't come up in a long while gives up an ingredient (cream first, then chestnut, then grey, then
    // white and breed-out), and then moves to the level's next depth (or one whose candidates take long to check:
    // every SLOT_MS without a puzzle). The whole level stops at LEVEL_MS (--minutes, default 10).
    for(let t=0,due=Date.now()+SLOT_MS;;t++){
      if(Date.now()-start>LEVEL_MS){stopped=true;break;}
      if(t&&t%20000===0||Date.now()>due){due=Date.now()+SLOT_MS;relaxed++;if(r.cream2)r.cream2=false;else if(r.chest)r.chest=false;else if(r.grey!=='none')r.grey='none';else if(r.white||r.out){r.white=false;r.out=false;}
        else{const k=D.findIndex(([d])=>d===r.depth);r.depth=D[(k+1)%D.length][0];}}
      tries++;tell();let t0=performance.now();const c=makeOne(rnd,level,r);time.make+=performance.now()-t0;
      if(!c||seen.has(c.p.join())||(names[c.goal]||0)>=CAP[level])continue;
      if(['p','s'].some(k=>space(c[k].map(x=>dec(x)),c.goal,k==='s').total>MAX_GAMETES)){big++;continue;}
      t0=performance.now();UNTIL=Date.now()+CAND_MS;let b=null;
      try{
        // the cheapest check first: most candidates can be bred in fewer generations than par
        const par=r.depth;if(minGen(c.p.map(x=>dec(x)),c.goal,false,par)===par&&!(r.white&&!features(c,par).whiteNeeded)){time.n++;b=finish(c,par);}
      }catch(e){if(!e.late)throw e;timedOut++;}
      UNTIL=0;const dt=performance.now()-t0;time.finish+=dt;slow=Math.max(slow,dt);if(!b)continue;
      out[i]=b;seen.add(c.p.join());if(c.out&&shown.length<2)shown.push(level+' breed-out puzzle: goal '+c.goal+' from '+Object.entries(c.p.reduce((t,x)=>{const n=coatName(dec(x).g);t[n]=(t[n]||0)+1;return t;},{})).map(([n,k])=>k>1?k+' '+n:n).join(', '));names[c.goal]=(names[c.goal]||0)+1;break;
    }
  }
  return{list:out.filter(Boolean),tries,names,relaxed,time,shown,big,timedOut,slow,stopped,ms:Date.now()-start};
}
function featureReport(level,list){
  const t={},par={};
  for(const b of list){par[b.r]=(par[b.r]||0)+1;for(const[k,v]of Object.entries(features(b,b.r)))t[k]=(t[k]||0)+(v?1:0);t.out=(t.out||0)+(b.out?1:0);}
  const pc=k=>Math.round(100*(t[k]||0)/list.length)+'%';
  return level+' hiding genes: dominant-white founder '+pc('white')+' (its genes needed '+pc('whiteNeeded')+'), grey goal '+pc('greyGoal')+
    ', grey founder '+pc('greyFounder')+', chestnut hiding agouti '+pc('chest')+', double-cream goal '+pc('cream2')+', dun+cream goal '+pc('dunCream')+', breed-out '+pc('out')+
    '\n'+level+' par: '+Object.entries(par).map(([p,k])=>k+' at '+p).join(', ');
}

function format(bank){
  const nl='\r\n';
  return '{'+nl+Object.entries(bank).map(([l,a])=>JSON.stringify(l)+':['+nl+a.map(b=>JSON.stringify({g:b.g,p:b.p,s:b.s,x:b.x,xs:b.xs,r:b.r,f:b.f,fs:b.fs})).join(','+nl)+']').join(','+nl)+nl+'}'+nl;
}
function checkBank(bank,counts=true){
  let bad=0,n=0;
  for(const level of Object.keys(LEVELS)){
    const a=bank[level]||[];if(counts&&a.length!==LEVELS[level].count){console.log(level+': '+a.length+' puzzles, want '+LEVELS[level].count);bad++;}
    a.forEach((b,i)=>{n++;const t=Date.now(),p=problems(b,level);if(p.length){bad++;console.log(level+' '+i+': '+p.join('; '));}});
  }
  return{bad,n};
}

const t0=Date.now();
if(arg==='--check'){
  const{bad,n}=checkBank(JSON.parse(fs.readFileSync(BANK_FILE,'utf8')));
  console.log((bad?'FAIL':'OK')+': '+n+' puzzles checked, '+bad+' problems, '+((Date.now()-t0)/1000).toFixed(1)+' s');
  process.exit(bad?1:0);
}
const bank={},report=[];
for(const level of Object.keys(LEVELS)){
  const r=makeLevel(level);bank[level]=r.list;
  report.push(level+': '+r.list.length+' puzzles from '+r.tries+' tries, '+Object.keys(r.names).length+' goal coats'+(r.relaxed?', '+r.relaxed+' recipes relaxed':'')+(r.big?', '+r.big+' herds too big to search':'')+(r.timedOut?', '+r.timedOut+' out of time':'')+' in '+(r.ms/1000).toFixed(1)+' s'
    +' (drawing '+(r.time.make/1000).toFixed(1)+' s, checking '+r.time.n+' candidates '+(r.time.finish/1000).toFixed(1)+' s; '+(r.list.length/(r.ms/60000)).toFixed(1)+' a minute)');
  console.log(report.at(-1));if(r.list.length)console.log(featureReport(level,r.list));for(const x of r.shown)console.log(x);
  if(r.stopped){console.log('STOPPED: '+level+' ran past '+LEVEL_MS/60000+' min with '+r.list.length+'/'+LEVELS[level].count+' puzzles; bank not written');process.exit(2);}
}
const t1=Date.now(),{bad,n}=checkBank(bank,!ONLY);
console.log('bank check: '+((Date.now()-t1)/1000).toFixed(1)+' s');
if(bad){console.log('FAIL: '+bad+' problems in '+n+' puzzles; bank not written');process.exit(1);}
const dry=arg==='--dry'||ONE; // one level alone is always a try
if(!dry)fs.writeFileSync(BANK_FILE,format(bank));
console.log('OK: '+n+' puzzles checked'+(dry?' (dry run, not written)':', written to src/shared/bank.json')+' in '+((Date.now()-t0)/1000).toFixed(1)+' s');
