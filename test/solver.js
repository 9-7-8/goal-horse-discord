// A computer player for the tests: finds a plan with the fewest generations and plays it out.
import {NL,coatName,possible,drawFoal,matches} from '../src/shared/engine.js';
const LET=0b11111000000,N=2048;
function accept(goal,healthy){ // which copy counts still give the goal, gene by gene
  const name=coatName(goal);
  return goal.map((_,l)=>[0,1,2].map(n=>{const g=goal.map((v,i)=>i>6?0:v);g[l]=n;return coatName(g)===name&&!(l>5&&n===2)&&!(healthy&&(l>6&&n||l===3&&n===2));}));
}
function plan(P){
  const acc=accept(P.goal,P.healthy),mk=()=>new Float64Array(N).fill(Infinity);
  let cF=mk(),cM=mk(),bF=new Array(N),bM=new Array(N);
  P.pool.forEach((h,i)=>{let b=0,d=0;for(let l=0;l<NL;l++){if(h.g[l]===2)b|=1<<l;else if(h.g[l])d|=1<<l;}const c=h.sex==='F'?cF:cM,k=h.sex==='F'?bF:bM;for(let s=d;;s=(s-1)&d){if(c[b|s]>0){c[b|s]=0;k[b|s]={pool:i};}if(!s)break;}});
  for(let k=1;k<P.par;k++){
    const best=new Map(),F=[],M=[];for(let i=0;i<N;i++){if(cF[i]<Infinity)F.push(i);if(cM[i]<Infinity)M.push(i);}
    for(const x of F)for(const y of M){if(x&y&LET)continue;const c=1+cF[x]+cM[y],key=(x&y)<<11|(x^y),o=best.get(key);if(!o||c<o[0])best.set(key,[c,x,y]);}
    const nF=cF.slice(),nM=cM.slice(),kF=bF.slice(),kM=bM.slice();
    for(const[key,[c,x,y]]of best){const b=key>>11,d=key&2047,node={x,y,f:bF[x],m:bM[y]};for(let s=d;;s=(s-1)&d){const z=b|s;if(c<nF[z]){nF[z]=c;kF[z]=node;}if(c<nM[z]){nM[z]=c;kM[z]=node;}if(!s)break;}}
    cF=nF;cM=nM;bF=kF;bM=kM;}
  let r=null;for(let x=0;x<N;x++)if(cF[x]<Infinity)for(let y=0;y<N;y++){const c=1+cF[x]+cM[y];if(c<Infinity&&(!r||c<r.c)){let ok=true;for(let l=0;l<NL&&ok;l++)ok=acc[l][(x>>l&1)+(y>>l&1)];if(ok)r={c,node:{x,y,f:bF[x],m:bM[y]}};}}
  return r.node;
}
const wanted=n=>Array.from({length:NL},(_,l)=>(n.x>>l&1)+(n.y>>l&1));
// Returns the foals of a won game: [dam, sire, sex, code]. With random codes it asks again until the code is right.
function solve(P,rnd){
  const herd=P.pool.map(h=>({...h})),foals=[],memo=new Map(),goal=coatName(P.goal);let won=false;
  const make=(node,sex,last)=>{
    if(node.pool!=null)return node.pool;const m=memo.get(node)||{};if(m[sex]!=null)return m[sex];
    const f=make(node.f,'F'),s=make(node.m,'M');if(won)return 0;const want=wanted(node),o=possible(herd[f].g,herd[s].g);
    for(let t=0;t<20000;t++){const g=P.random?drawFoal(o,coatName(want),rnd):want;herd.push({sex,g});foals.push([f,s,sex,g.join('')]);
      if(matches(g,goal,P.healthy)){won=true;return herd.length-1;}
      if(!last&&g.every((v,l)=>v===want[l])){m[sex]=herd.length-1;memo.set(node,m);return m[sex];}}
    throw Error('stuck');};
  make(plan(P),'F',true);return foals;
}
export{plan,solve,wanted};
