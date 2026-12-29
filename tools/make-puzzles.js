#!/usr/bin/env node
// Puzzle maker: remakes src/shared/bank.json so every puzzle can be won at par with no inbreeding.
//   node tools/make-puzzles.js           make the bank (same seed, same bank) and write it once every check passes
//   node tools/make-puzzles.js --check   check the bank on disk; exits 1 if any puzzle fails
//   node tools/make-puzzles.js --dry     make the bank and check it, but don't write it
//
// Each puzzle is built forward from an outbred family tree: 2^par founders (half mares, half stallions) sit at the
// leaves of a full binary tree of depth par, each used once, and a foal the pair can really have is bred at every
// inner node. The root's coat is the goal. A puzzle is kept only if the goal cannot be bred in fewer generations,
// even with inbreeding, for both the normal herd (p) and the "More disease" herd (s, goal must be healthy).
//
// Why only the 7 coat loci are searched: founders carry at most one copy of each health gene (two would be lost),
// so at every cross a foal can be given no copy of any health gene. Health genes therefore never block a plan
// (inbred or not) and a healthy goal is always possible; only frame (lethal at two copies, also a coat gene) and
// two silver copies (a vet issue on a healthy goal) matter, and both are coat loci.
import fs from 'node:fs';
import path from 'node:path';
import {NL,O,Z,coatName,lostTo,matches,mulberry} from '../src/shared/engine.js';
import {plan,solve} from '../test/solver.js';

const ROOT=path.resolve(import.meta.dirname,'..'),BANK_FILE=path.join(ROOT,'src/shared/bank.json');
const LEVELS={easy:{par:2,count:90},medium:{par:3,count:90},hard:{par:4,count:127}};
const SEED=20261229;
const CL=7,NG=1<<CL,OB=1<<O;            // coat loci, gamete masks over them, the frame bit
const dec=s=>[...s].map(Number);

// ---- gametes and foals over the coat loci ----
const gametes=g=>{let b=0,d=0;for(let l=0;l<CL;l++){if(g[l]===2)b|=1<<l;else if(g[l])d|=1<<l;}const out=[];for(let s=d;;s=(s-1)&d){out.push(b|s);if(!s)break;}return out;};
const foalGametes=(x,y,out)=>{const b=x&y,d=x^y;for(let s=d;;s=(s-1)&d){out[b|s]=1;if(!s)break;}};
const counts=(x,y)=>{const g=new Array(NL).fill(0);for(let l=0;l<CL;l++)g[l]=(x>>l&1)+(y>>l&1);return g;};
// NAME[x*NG+y]: the coat of the foal of gametes x and y, or null if it would be lost to frame.
const NAME=new Array(NG*NG);for(let x=0;x<NG;x++)for(let y=0;y<NG;y++)NAME[x*NG+y]=(x&y&OB)?null:coatName(counts(x,y));
const rootOK=(x,y,goal,healthy)=>NAME[x*NG+y]===goal&&!(healthy&&(x>>Z&1)&&(y>>Z&1));
const list=u=>{const a=[];for(let i=0;i<NG;i++)if(u[i])a.push(i);return a;};

// Fewest generations to the goal with inbreeding allowed (exact, over every genotype a player can breed).
function minGen(pool,goal,healthy,max){
  if(pool.some(h=>matches(h.g,goal,healthy)))return 0;
  let F=new Uint8Array(NG),M=new Uint8Array(NG);
  for(const h of pool)for(const x of gametes(h.g))(h.sex==='F'?F:M)[x]=1;
  for(let k=1;k<=max;k++){
    const fl=list(F),ml=list(M);
    for(const x of fl)for(const y of ml)if(rootOK(x,y,goal,healthy))return k;
    const n=new Uint8Array(NG);for(const x of fl)for(const y of ml)if(!(x&y&OB))foalGametes(x,y,n);
    for(let i=0;i<NG;i++)if(n[i])F[i]=M[i]=1;
  }
  return Infinity;
}

// Is there an outbred plan: founders on the leaves of a full tree of depth par, each used once?
// R(T) = every gamete some outbred tree over founder set T can pass on (its root foal's sex is free).
function outbred(pool,goal,healthy,par){
  const n=pool.length;if(n!==1<<par)return false;
  const G=pool.map(h=>gametes(h.g)),fem=pool.map(h=>h.sex==='F'),memo=new Map();
  const bits=T=>{const a=[];for(let i=0;i<n;i++)if(T>>i&1)a.push(i);return a;};
  // the ways to split T into two halves with half the mares each (the half with T's lowest founder first)
  function* splits(T){
    const m=bits(T).filter(i=>fem[i]),s=bits(T).filter(i=>!fem[i]),h=m.length/2;
    const pick=(a,k)=>{const r=[];const go=(i,acc)=>{if(acc.length===k){r.push(acc.reduce((t,j)=>t|1<<j,0));return;}for(let j=i;j<a.length;j++)go(j+1,[...acc,a[j]]);};go(0,[]);return r;};
    const low=T&-T;
    for(const a of pick(m,h))for(const b of pick(s,h)){const A=a|b;if(A&low)yield[A,T&~A];}
  }
  function R(T){
    if(memo.has(T))return memo.get(T);
    const u=new Uint8Array(NG),b=bits(T);
    if(b.length===2){const[i,j]=b;for(const x of G[i])for(const y of G[j])if(!(x&y&OB))foalGametes(x,y,u);}
    else for(const[A,B]of splits(T)){const a=R(A),c=R(B);for(const x of a)for(const y of c)if(!(x&y&OB))foalGametes(x,y,u);}
    const r=list(u);memo.set(T,r);return r;
  }
  const all=(1<<n)-1;
  if(n===2)return G[0].some(x=>G[1].some(y=>rootOK(x,y,goal,healthy)));
  for(const[A,B]of splits(all)){const a=R(A),c=R(B);for(const x of a)for(const y of c)if(rootOK(x,y,goal,healthy))return true;}
  return false;
}

// ---- the solver the tests use ----
const toP=(b,sick,par=b.r)=>({goal:dec(b.g),pool:(sick?b.s:b.p).map(s=>({sex:s[0],g:dec(s.slice(1))})),par,healthy:sick,random:false});
const planAt=(P,par)=>{try{return plan({...P,par});}catch{return null;}};

// Everything a bank puzzle must be. Returns a list of what is wrong (empty when it is fine).
function problems(b,par){
  const bad=[],n=1<<par;
  if(b.r!==par)bad.push('par '+b.r+' for this level');
  for(const[k,sick]of[['p',false],['s',true]]){
    const herd=b[k];
    if(!Array.isArray(herd)||herd.length!==n){bad.push(k+': '+(herd?.length)+' founders, not '+n);continue;}
    if(herd.filter(s=>s[0]==='F').length!==n/2||herd.filter(s=>s[0]==='M').length!==n/2)bad.push(k+': not half mares');
    if(herd.some(s=>!/^[FM][012]{11}$/.test(s)||lostTo(dec(s.slice(1)))))bad.push(k+': bad founder code');
    if(bad.length)continue;
    const P=toP(b,sick),goal=coatName(P.goal);
    if(goal==='white'||lostTo(P.goal))bad.push('silly goal '+goal);
    const mg=minGen(P.pool,goal,sick,par);
    if(mg!==par)bad.push(k+': goal reachable in '+mg+' generations, par '+par);
    if(!outbred(P.pool,goal,sick,par))bad.push(k+': no outbred plan at par');
    for(let q=1;q<par;q++)if(planAt(P,q))bad.push(k+': solver finds a plan in '+q);
    if(!planAt(P,par)){bad.push(k+': solver finds no plan at par');continue;}
    const want=sick?b.fs:b.f,got=solve(P).length;
    if(want!==got)bad.push(k+': par foals '+want+', solver uses '+got);
    if(got>n-1)bad.push(k+': solver uses '+got+' foals, more than '+(n-1));
  }
  if(b.p&&b.s&&b.p.some((h,i)=>h.slice(0,8)!==b.s[i]?.slice(0,8)))bad.push('p and s coats differ');
  return bad;
}

// ---- making puzzles ----
// Founder genes per locus (chance of 0/1/2 copies), in the spirit of the old bank but sparser for bigger herds,
// so a goal needs genes from many founders. Health genes: one copy or none; s adds carriers on top of p's.
const DIST={
  easy:  [[.46,.39,.15],[.43,.42,.15],[.73,.25,.02],[.75,.24,.01],[.76,.23,.01],[.75,.23,.02],[.87,.13,0]],
  medium:[[.62,.30,.08],[.58,.34,.08],[.80,.19,.01],[.80,.19,.01],[.82,.17,.01],[.81,.18,.01],[.86,.14,0]],
  hard:  [[.72,.24,.04],[.72,.24,.04],[.82,.17,.01],[.83,.16,.01],[.83,.16,.01],[.83,.16,.01],[.85,.15,0]]};
const SICK_P=.12,SICK_S=.28; // health carrier per locus in p; extra in s
const CAP={easy:5,medium:5,hard:8}; // most puzzles one goal coat may have in a level
const draw=(rnd,d)=>{const u=rnd();return u<d[0]?0:u<d[0]+d[1]?1:2;};
const shuffle=(rnd,a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

// A foal a pair can really have, leaning to keep the parents' variants; no health genes. null if none lives.
function breed(rnd,a,b,keep){
  const g=new Array(NL).fill(0);
  for(let l=0;l<CL;l++){let lo=(a[l]===2)+(b[l]===2),hi=(a[l]>0)+(b[l]>0);if(l===O){if(lo>1)return null;hi=Math.min(hi,1);}
    g[l]=rnd()<keep?hi:lo+Math.floor(rnd()*(hi-lo+1));}
  return g;
}
function makeOne(rnd,level){
  const par=LEVELS[level].par,n=1<<par,d=DIST[level],keep=level==='easy'?.6:.8;
  const herd=[];
  for(let i=0;i<n;i++){const g=new Array(NL).fill(0);for(let l=0;l<CL;l++)g[l]=draw(rnd,d[l]);
    const hp=[0,0,0,0].map(()=>rnd()<SICK_P?1:0),hs=hp.map(v=>v||rnd()<SICK_S?1:0);
    herd.push({sex:i<n/2?'F':'M',g,hp,hs});}
  // the outbred tree: mare with stallion at the bottom, then random pairs up to the root
  const mares=shuffle(rnd,herd.slice(0,n/2)),studs=shuffle(rnd,herd.slice(n/2));
  let level0=mares.map((m,i)=>[m.g,studs[i].g]);
  let foals=[];
  while(true){
    foals=[];for(const[a,b]of level0){const f=breed(rnd,a,b,keep);if(!f)return null;foals.push(f);}
    if(foals.length===1)break;
    shuffle(rnd,foals);level0=[];for(let i=0;i<foals.length;i+=2)level0.push([foals[i],foals[i+1]]);
  }
  const goalG=foals[0].map((v,l)=>l===Z?Math.min(v,1):v),goal=coatName(goalG);
  if(goal==='white'||lostTo(goalG))return null;
  const code=h=>h.sex+h.g.slice(0,CL).join('');
  return{g:goalG.join(''),p:herd.map(h=>code(h)+h.hp.join('')),s:herd.map(h=>code(h)+h.hs.join('')),r:par,goal};
}
// Cheap exact checks first; the solver and the outbred search only for the survivors.
function finish(b,par){
  const pool=k=>b[k].map(s=>({sex:s[0],g:dec(s.slice(1))}));
  if(minGen(pool('p'),b.goal,false,par)!==par||minGen(pool('s'),b.goal,true,par)!==par)return null;
  if(!outbred(pool('p'),b.goal,false,par)||!outbred(pool('s'),b.goal,true,par))return null;
  const Pp=toP(b,false),Ps=toP(b,true);
  for(let q=1;q<par;q++)if(planAt(Pp,q)||planAt(Ps,q))return null;
  if(!planAt(Pp,par)||!planAt(Ps,par))return null;
  const out={g:b.g,p:b.p,s:b.s,r:par,f:solve(Pp).length,fs:solve(Ps).length};
  if(out.f>(1<<par)-1||out.fs>(1<<par)-1)return null;
  return out;
}

function makeLevel(level,keepers){
  const{par,count}=LEVELS[level],rnd=mulberry(SEED+par*7919),seen=new Set(),names={};
  const out=keepers.slice();
  for(const b of out)if(b){const n=coatName(dec(b.g));names[n]=(names[n]||0)+1;seen.add(b.p.join());}
  let tries=0;
  for(let i=0;i<count;i++){
    if(out[i])continue;
    for(;;){
      tries++;const c=makeOne(rnd,level);if(!c||seen.has(c.p.join())||(names[c.goal]||0)>=CAP[level])continue;
      const b=finish(c,par);if(!b)continue;
      out[i]=b;seen.add(c.p.join());names[c.goal]=(names[c.goal]||0)+1;break;
    }
  }
  return{list:out,tries,names};
}

function format(bank){
  const nl='\r\n';
  return '{'+nl+Object.entries(bank).map(([l,a])=>JSON.stringify(l)+':['+nl+a.map(b=>JSON.stringify({g:b.g,p:b.p,s:b.s,r:b.r,f:b.f,fs:b.fs})).join(','+nl)+']').join(','+nl)+nl+'}'+nl;
}
function checkBank(bank){
  let bad=0,n=0;
  for(const level of Object.keys(LEVELS)){
    const a=bank[level]||[];if(a.length!==LEVELS[level].count){console.log(level+': '+a.length+' puzzles, want '+LEVELS[level].count);bad++;}
    a.forEach((b,i)=>{n++;const p=problems(b,LEVELS[level].par);if(p.length){bad++;console.log(level+' '+i+': '+p.join('; '));}});
  }
  return{bad,n};
}

const arg=process.argv[2],t0=Date.now();
if(arg==='--check'){
  const{bad,n}=checkBank(JSON.parse(fs.readFileSync(BANK_FILE,'utf8')));
  console.log((bad?'FAIL':'OK')+': '+n+' puzzles checked, '+bad+' problems, '+((Date.now()-t0)/1000).toFixed(1)+' s');
  process.exit(bad?1:0);
}
const old=JSON.parse(fs.readFileSync(BANK_FILE,'utf8')),bank={},report=[];
for(const level of Object.keys(LEVELS)){
  const t=Date.now(),par=LEVELS[level].par;
  const keepers=level==='easy'?old.easy.slice(0,LEVELS.easy.count).map(b=>problems(b,par).length?null:{g:b.g,p:b.p,s:b.s,r:b.r,f:b.f,fs:b.fs}):[];
  const kept=keepers.filter(Boolean).length,r=makeLevel(level,keepers);bank[level]=r.list;
  report.push(level+': '+r.list.length+' puzzles ('+(level==='easy'?kept+' kept, ':'')+(r.list.length-kept)+' new from '+r.tries+' tries, '+Object.keys(r.names).length+' goal coats) in '+((Date.now()-t)/1000).toFixed(1)+' s');
  console.log(report.at(-1));
}
const{bad,n}=checkBank(bank);
if(bad){console.log('FAIL: '+bad+' problems in '+n+' puzzles; bank not written');process.exit(1);}
if(arg!=='--dry')fs.writeFileSync(BANK_FILE,format(bank));
console.log('OK: '+n+' puzzles checked'+(arg==='--dry'?' (dry run, not written)':', written to src/shared/bank.json')+' in '+((Date.now()-t0)/1000).toFixed(1)+' s');
