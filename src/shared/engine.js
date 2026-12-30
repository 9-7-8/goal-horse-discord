// ---- Horse puzzle engine. Every gene, outcome and colour name comes from Open Equine Genetics (src/shared/oeg.json). ----
// A genotype is an array with one pair per locus, in LOCI order: [i, j], the indices of the two alleles in LOCI[l].al,
// the lower first. -1 is the missing copy of a stallion on an x-linked locus (brindle), written last.
import DATA from './oeg.json' with {type:'json'};
import {database} from './oeg.js';
const DB=database(DATA.loci.map(L=>L.gene),DATA.names);
const LOCI=DATA.loci.map(L=>({id:L.id,name:L.label,al:L.tokens,plain:L.plain,coat:L.coat,x:L.gene.inheritance==='x_linked',groups:L.groups,G:DB.gene(L.id)}));
// Loci 0 to COAT-1 show in the coat; the rest are hidden health genes. Extension and agouti are always written out.
const NL=LOCI.length,COAT=LOCI.filter(L=>L.coat).length,ID=Object.fromEntries(LOCI.map((L,l)=>[L.id,l]));
LOCI.forEach(L=>{L.always=L.id==='extension'||L.id==='agouti';L.p=L.al.indexOf(L.plain);});
const tok=(L,i)=>i<0?null:L.al[i];
const norm=(i,j)=>j<0||(i>=0&&i<=j)?[i,j]:[j,i];
const pk=p=>p[0]+','+p[1];
// Per pair: lost (cannot live: a nonviable row, a row suspected not to live, or a lethal condition), and the conditions
// a vet would see (any not merely informational). A pair is lost where the database says so, and nowhere else.
for(const L of LOCI){L.info=new Map();const rows=[...L.G.raw.genotypes,...(L.G.raw.nonviable_genotypes||[])];
  for(let i=0;i<L.al.length;i++)for(let j=L.x?-1:i;j<L.al.length;j++){if(j>=0&&j<i)continue;const p=norm(i,j),o=L.G.outcome(tok(L,p[0]),tok(L,p[1]));
    const row=o&&rows.find(r=>r.alleles===o.alleles),lethal=o?.conditions.find(c=>c.severity.startsWith('lethal'));
    const lost=!o||!o.viable||!!row?.suspected_nonviable||!!lethal;
    L.info.set(pk(p),{lost,lostName:lost?(lethal?lethal.name:`Two ${L.al[i]} copies, thought not to survive`):null,
      sick:o?o.conditions.filter(c=>c.severity!=='informational').map(c=>c.name):[]});}}
const info=(l,p)=>LOCI[l].info.get(pk(p));
const plainPair=(l,male)=>LOCI[l].x&&male?[LOCI[l].p,-1]:[LOCI[l].p,LOCI[l].p];
const plainHorse=male=>LOCI.map((_,l)=>plainPair(l,male));
const isPlain=(l,p)=>p[0]===LOCI[l].p&&(p[1]===LOCI[l].p||p[1]<0);
const toOEG=g=>Object.fromEntries(LOCI.map((L,l)=>[L.id,[tok(L,g[l][0]),tok(L,g[l][1])]]));
// The code as breeders write it: "E/e", "Cr/N", and "Brn/Y" for a stallion's one copy.
const geno=(l,p)=>LOCI[l].al[p[0]]+'/'+(p[1]<0?'Y':LOCI[l].al[p[1]]);
// Stored codes: two characters per locus, each an allele's index in LOCI[l].al in base 36, '-' for the missing copy.
const encode=g=>g.map(p=>(p[0]<0?'-':p[0].toString(36))+(p[1]<0?'-':p[1].toString(36))).join('');
function decode(s){
  if(typeof s!=='string'||s.length!==2*NL)throw Error('bad code');const g=[];
  for(let l=0;l<NL;l++){const c=k=>s[2*l+k]==='-'?-1:/^[0-9a-z]$/.test(s[2*l+k])?parseInt(s[2*l+k],36):NaN,p=norm(c(0),c(1));
    if(!(p[0]>=0&&p[0]<LOCI[l].al.length&&p[1]<LOCI[l].al.length&&(p[1]>=0||LOCI[l].x)))throw Error('bad code');g.push(p);}
  return g;
}

// Coat name, by the database's names file, remembered by code.
const names=new Map();
function coatName(g){const k=encode(g);let n=names.get(k);if(n===undefined){if(names.size>200000)names.clear();n=DB.colourName(toOEG(g));names.set(k,n);}return n;}
// What a grey looks like once fully grey (the Adult greys modifier): the colour it was born can't be seen.
const seenName=(g,adult)=>{const n=coatName(g);return adult&&/^grey \(/.test(n)?'grey':n;};
// What the database says each locus does on this horse, for the drawing: locus id -> [phenotype id, state, shows before masks].
const shows=(g,newborn=false)=>{const{rows,pigment}=DB.evaluate(toOEG(g),newborn),out={pigment};for(const l in rows)out[l]=[rows[l].o.phenotype?.id,rows[l].o.state,rows[l].shows];return out;};
const lostTo=g=>{for(let l=0;l<NL;l++){const i=info(l,g[l]);if(i.lost)return i.lostName;}return null;};
// A healthy horse carries no copy of a hidden health gene and has no condition worse than informational (two silver copies: MCOA).
function vetIssues(g){
  const out=[];for(let l=0;l<NL;l++){if(l>=COAT){if(!isPlain(l,g[l]))out.push('carries '+LOCI[l].name);}else out.push(...info(l,g[l]).sick.map(s=>s[0].toLowerCase()+s.slice(1)));}
  return out;
}
const matches=(g,goal,hard)=>coatName(g)===goal&&!lostTo(g)&&(!hard||!vetIssues(g).length);
function mulberry(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// The pairs a foal of this sex can get at one locus, with their chances. On an x-linked locus a filly gets one of the dam's
// copies and the sire's one copy; a colt gets one of the dam's and nothing from the sire (he gave his Y).
function foalPairs(l,a,b,sex){
  const out=new Map(),X=LOCI[l].x,s=X?(sex==='M'?[-1]:[b[0]<0?b[1]:b[0]]):b;
  for(const x of a)for(const y of s){const q=norm(x,y),k=pk(q),o=out.get(k),p=1/(2*s.length);if(o)o[1]+=p;else out.set(k,[q,p]);}
  return[...out.values()];
}
const canCome=(a,b,g,sex)=>g.every((p,l)=>foalPairs(l,a[l],b[l],sex).some(([q])=>q[0]===p[0]&&q[1]===p[1]));

// What the names file can tell apart. A locus's outcome matters to the name only if a rule names it, or it decides the
// pigment state (removes or restricts); any other (markings, shade, the KIT boosters) gives the same name as none.
const NAMED=new Set(),PRESENT=new Set();
for(const part of['base','rewrites','additions','overrides'])for(const r of DATA.names[part])for(const w of r.when){const ref=w.showing||w.present||w.unnamed;if(ref)NAMED.add(ref);if(w.present)PRESENT.add(w.present);}
const matters=(l,p)=>!!p&&(NAMED.has(LOCI[l].id+'.'+p.id)||!!p.acts_on?.some(a=>a.action==='removes'||a.action==='restricts'));
// The coat loci that can change a name, lose a foal or make it unhealthy (not markings or shade), and for each locus
// the loci whose outcome depends on it.
const RELEVANT=new Set(LOCI.slice(0,COAT).map((L,l)=>l).filter(l=>LOCI[l].G.phenotypes.some(p=>matters(l,p))||[...LOCI[l].info.values()].some(i=>i.lost||i.sick.length)));
const DEPENDS=LOCI.map(L=>LOCI.map((_,d)=>d).filter(d=>LOCI[d].G.raw.interactions?.depends_on.includes(L.id)));
// Loci whose outcome hangs on other loci ("interactions": agouti and flaxen on extension, leopard on patn1 and patn2)
// are worked out together, as one unit.
const UNITS=(()=>{const up=LOCI.slice(0,COAT).map((_,l)=>l),find=l=>up[l]===l?l:(up[l]=find(up[l]));
  for(let l=0;l<COAT;l++)for(const d of LOCI[l].G.raw.interactions?.depends_on||[])if(ID[d]<COAT)up[find(l)]=find(ID[d]);
  const m=new Map();for(let l=0;l<COAT;l++){const r=find(l);if(!m.has(r))m.set(r,[]);m.get(r).push(l);}return[...m.values()];})();
// A unit's pairs sorted into name classes: each class is a list of [the unit's pairs, chance], with sig, what it shows.
function classes(unit,opts){
  const out=new Map(),ps=[],rec=(k,p)=>{
    if(k===unit.length){const ctx={};unit.forEach((l,i)=>ctx[LOCI[l].id]=[tok(LOCI[l],ps[i][0]),tok(LOCI[l],ps[i][1])]);
      const sig=unit.map(l=>{const G=LOCI[l].G,o=G.outcome(...ctx[LOCI[l].id],ctx),pl=G.raw.interactions?G.outcome(...ctx[LOCI[l].id]):o;
        // what an interaction hides is still "present" (agouti's bay under a chestnut)
        const c=pl?.phenotype?.changes_coat&&!o.phenotype?.changes_coat?pl.phenotype:null;
        return(matters(l,o.phenotype)?o.phenotype.id:'_')+'/'+(c&&PRESENT.has(LOCI[l].id+'.'+c.id)?c.id:'_');}).join(' ');
      if(!out.has(sig))out.set(sig,[]);out.get(sig).push([ps.slice(),p]);return;}
    for(const[q,pq]of opts[k]){ps[k]=q;rec(k+1,p*pq);}};
  rec(0,1);return[...out].map(([sig,c])=>Object.assign(c,{sig}));
}
// Every foal a pair can have, grouped by coat, for each sex. Pairs that are lost are left out and reported by name.
// A coat is a list of cells, one name class per unit, so a cell's chance is the product of its classes' chances.
function possible(a,b){
  const lost=new Set(),coats=new Map(),units={},hp={};
  for(const sex of['F','M']){
    const opts=l=>foalPairs(l,a[l],b[l],sex).filter(([q])=>{const i=info(l,q);if(i.lost)lost.add(i.lostName);return!i.lost;});
    const U=units[sex]=UNITS.map(u=>({loci:u,cls:classes(u,u.map(opts)).map(w=>({ways:w,p:w.reduce((t,x)=>t+x[1],0)}))}));
    hp[sex]=LOCI.map((_,l)=>l<COAT?null:opts(l));
    const pick=new Array(U.length),rec=(k,p)=>{
      if(!p)return;
      if(k===U.length){const g=new Array(NL);U.forEach((u,i)=>u.loci.forEach((l,j)=>g[l]=u.cls[pick[i]].ways[0][0][j]));for(let l=COAT;l<NL;l++)g[l]=plainPair(l,sex==='M');
        const n=coatName(g);let c=coats.get(n);if(!c)coats.set(n,c={name:n,p:0,F:{p:0,cells:[]},M:{p:0,cells:[]}});
        c[sex].p+=p;c.p+=p/2;c[sex].cells.push([pick.slice(),p]);return;}
      for(let i=0;i<U[k].cls.length;i++){pick[k]=i;rec(k+1,p*U[k].cls[i].p);}};
    rec(0,1);
  }
  return{coats:[...coats.values()],lost:[...lost],units,hp};
}
const weighted=(list,rnd)=>{let u=rnd()*list.reduce((t,x)=>t+x[1],0);for(const x of list){u-=x[1];if(u<0)return x;}return list[list.length-1];};
// The coat and sex are picked; what the coat hides is drawn by the real odds.
function drawFoal(o,name,sex,rnd){
  const c=o.coats.find(c=>c.name===name),S=c[sex].p>0?sex:sex==='F'?'M':'F',U=o.units[S],[pick]=weighted(c[S].cells,rnd),g=new Array(NL);
  U.forEach((u,i)=>{const[w]=weighted(u.cls[pick[i]].ways,rnd);u.loci.forEach((l,j)=>g[l]=w[j]);});
  for(let l=COAT;l<NL;l++)g[l]=weighted(o.hp[S][l],rnd)[0];
  return g;
}
// For each locus, every pair a foal of this coat can have (either sex), the plain one first.
function foalSets(o,c){
  const sets=LOCI.map(()=>new Map()),add=(l,q)=>sets[l].set(pk(q),q);
  for(const sex of['F','M'])for(const[pick]of c[sex].cells)o.units[sex].forEach((u,i)=>{for(const[w]of u.cls[pick[i]].ways)u.loci.forEach((l,j)=>add(l,w[j]));});
  for(const sex of['F','M'])if(c[sex].p>0)for(let l=COAT;l<NL;l++)for(const[q]of o.hp[sex][l])add(l,q);
  return sets.map((m,l)=>[...m.values()].sort((x,y)=>isPlain(l,y)-isPlain(l,x)||x[0]-y[0]||x[1]-y[1]));
}
// A foal of this coat and sex the pair can have: plain where it can be, and healthy if asked and possible. null if none.
function plainFoal(o,name,sex,healthy){
  const c=o.coats.find(c=>c.name===name);if(!c||!c[sex].p)return null;let first=null;
  const sick=(u,w)=>u.loci.reduce((t,l,j)=>t+info(l,w[0][j]).sick.length*9+!isPlain(l,w[0][j]),0);
  for(const[pick]of c[sex].cells){const g=new Array(NL);
    o.units[sex].forEach((u,i)=>{const w=u.cls[pick[i]].ways.reduce((b,w)=>sick(u,w)<sick(u,b)?w:b);u.loci.forEach((l,j)=>g[l]=w[0][j]);});
    for(let l=COAT;l<NL;l++){const q=o.hp[sex][l].map(x=>x[0]);g[l]=q.find(p=>isPlain(l,p))||q[0];}
    if(!healthy||!vetIssues(g).length)return g;first??=g;
  }
  return healthy?null:first;
}

export {LOCI,NL,COAT,ID,DB,geno,encode,decode,toOEG,plainPair,plainHorse,isPlain,info,coatName,seenName,shows,lostTo,vetIssues,matches,mulberry,
  foalPairs,canCome,possible,drawFoal,foalSets,plainFoal,classes,UNITS,RELEVANT,DEPENDS};
