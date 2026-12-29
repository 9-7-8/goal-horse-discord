// ---- Horse puzzle engine (rough test). Genes follow open-equine-genetics. ----
// A genotype is an array of counts: how many copies (0, 1, 2) of the variant allele at each locus.
const LOCI = [
  {id:'extension', name:'Extension', w:'E', v:'e', coat:1},
  {id:'agouti',    name:'Agouti',    w:'A', v:'a', coat:1},
  {id:'matp',      name:'Cream',     w:'N', v:'Cr', coat:1},
  {id:'silver',    name:'Silver',    w:'z', v:'Z', coat:1},
  {id:'dun',       name:'Dun',       w:'nd2', v:'D', coat:1},
  {id:'tobiano',   name:'Tobiano',   w:'N', v:'TO', coat:1},
  {id:'ednrb',     name:'Frame',     w:'N', v:'O', coat:1, lost:'Overo lethal white syndrome'},
  {id:'gbe1',  name:'GBED',          w:'N', v:'G', lost:'Glycogen branching enzyme deficiency (GBED)'},
  {id:'prkdc', name:'SCID',          w:'N', v:'SCID', lost:'Severe combined immunodeficiency (SCID)'},
  {id:'myo5a', name:'Lavender foal', w:'N', v:'LFS', lost:'Lavender foal syndrome'},
  {id:'plod1', name:'Fragile foal',  w:'N', v:'FFS', lost:'Fragile foal syndrome'},
];
const NL = LOCI.length, E=0, A=1, CR=2, Z=3, D=4, TO=5, O=6;
const pairText = (l, n) => n===0 ? LOCI[l].w+'/'+LOCI[l].w : n===1 ? (LOCI[l].v+'/'+LOCI[l].w) : LOCI[l].v+'/'+LOCI[l].v;
// Extension and agouti read more naturally with the capital first
const geno = (l, n) => l<2 && n===1 ? LOCI[l].w+'/'+LOCI[l].v : pairText(l, n);

// Coat name, by the rules of the database's names file.
function coatName(g){
  if (g[O]===2) return 'white';
  const base = g[E]===2 ? 'chestnut' : g[A]===2 ? 'black' : 'bay';
  const red = base==='chestnut', bay = base==='bay';
  let n = base, silver = g[Z]>0 && !red, dun = g[D]>0;
  if (g[CR]===1) n = red?'palomino':bay?'buckskin':'smoky black';
  else if (g[CR]===2) n = red?'cremello':bay?'perlino':'smoky cream';
  if (dun && g[CR]===0){ n = red?'red dun':bay?'bay dun':'grullo'; dun = false; }
  else if (silver && g[CR]===0){ n = bay?'silver bay':'silver black'; silver = false; }
  if (dun) n += ' dun';
  if (silver) n += ' silver';
  if (g[TO]>0) n += ' tobiano';
  if (g[O]===1) n += ' frame overo';
  return n;
}
const lostTo = g => { for (let l=0;l<NL;l++) if (LOCI[l].lost && g[l]===2) return LOCI[l].lost; return null; };
function cross(a, b, rnd){
  const g = new Array(NL);
  for (let l=0;l<NL;l++) g[l] = (rnd()*2<a[l]?1:0) + (rnd()*2<b[l]?1:0);
  return g;
}
// Health check used on hard: clear of every silent foal-killing gene, and not two silver copies (eye disorder).
function vetIssues(g){
  const out=[]; for (let l=7;l<NL;l++) if (g[l]>0) out.push('carries '+LOCI[l].name);
  if (g[Z]===2) out.push('two silver copies (eye disorder)');
  return out;
}
const matches = (g, goal, hard) => coatName(g)===goal && !lostTo(g) && (!hard || !vetIssues(g).length);
function mulberry(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// Every foal a pair can have, grouped by coat. Lethal pairs are left out and reported by name.
function possible(a, b){
  const d=[];for(let l=0;l<NL;l++){const x=a[l]/2,y=b[l]/2;d.push([(1-x)*(1-y),x*(1-y)+y*(1-x),x*y]);}
  const coats=new Map(),g=new Array(7).fill(0);
  const rec=(l,p)=>{if(l===7){const n=coatName(g);let c=coats.get(n);if(!c)coats.set(n,c={name:n,p:0,ways:[]});c.p+=p;c.ways.push([g.slice(),p]);return;}
    for(let v=0;v<3;v++)if(d[l][v]>0&&!(LOCI[l].lost&&v===2)){g[l]=v;rec(l+1,p*d[l][v]);}};
  rec(0,1);
  return{coats:[...coats.values()],lost:LOCI.map((L,l)=>L.lost&&d[l][2]>0?L.lost:null).filter(Boolean),d};
}
// The coat is picked; what the coat hides is drawn by the real odds.
function drawFoal(o, name, rnd){
  const c=o.coats.find(c=>c.name===name);let u=rnd()*c.p,w=c.ways[c.ways.length-1];for(const x of c.ways){u-=x[1];if(u<0){w=x;break;}}
  const g=w[0].slice();for(let l=7;l<NL;l++){const q=o.d[l],t=q[0]+q[1];g[l]=rnd()*t<q[0]?0:1;}
  return g;
}

export {LOCI,NL,E,A,CR,Z,D,TO,O,geno,coatName,lostTo,cross,vetIssues,matches,mulberry,possible,drawFoal};
