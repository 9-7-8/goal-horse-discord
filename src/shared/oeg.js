// ---- A JavaScript port of the Open Equine Genetics reference reader (apis/python/open_equine_genetics.py) ----
// Only what a breeding game needs: a locus's outcome for a pair, a cross at one locus, and for a whole horse which
// outcomes show (WHAT CAN BE SEEN in knowledge/format.txt) and its colour name by names/coat_colours.json.
// A genotype is {locus id: [allele, allele]}; null is the missing copy of a stallion on an x-linked locus.
// It follows the Python line by line, so that test/oeg.test.js can hold the two to the same answers.
const ABSENT='absent',HIDDEN='present_not_showing',SHOWING='showing';
const key=p=>p.map(a=>a??'').sort().join('|');
const same=(x,y)=>key(x)===key(y);
const REGIONS={whole:['body','legs','hair'],body:['body'],points:['legs','hair'],hair_only:['hair'],absent:[]};
const meets=(a,b)=>REGIONS[a].some(r=>REGIONS[b].includes(r));
const both=p=>p==='both'?['eumelanin','pheomelanin']:[p];

function gene(raw){
  const rows=new Map(),phen=new Map(raw.phenotypes.map(p=>[p.id,p])),cond=new Map((raw.conditions||[]).map(c=>[c.id,c]));
  for(const r of raw.genotypes)rows.set(key(r.alleles),[r,true]);
  for(const r of raw.nonviable_genotypes||[])if(!rows.has(key(r.alleles)))rows.set(key(r.alleles),[r,false]);
  const ph=raw.alleles.find(a=>a.placeholder)?.id,inter=raw.interactions,memo=new Map();
  const pair=(a,b)=>raw.format>=3&&ph?[a===ph?null:a,b===ph?null:b]:[a,b];
  // The outcome of a pair, or null. With every locus the interactions depend on in context, the table decides it.
  // (answers are remembered by pair, and by the context's pairs where an interaction looks at them; callers don't change them)
  const done=new Map(),k2=p=>{const x=p[0]??'',y=p[1]??'';return x<y?x+'|'+y:y+'|'+x;};
  function outcome(a,b,context){
    const p=pair(a,b),k=k2(p),live=inter&&context&&inter.depends_on.every(l=>context[l]);
    const dk=live?k+'#'+inter.depends_on.map(l=>k2(context[l])).join('#'):k;
    if(done.has(dk))return done.get(dk);
    const hit=rows.get(k);let r=null;
    if(hit){const[row,viable]=hit;let id=row.phenotype??null;
      if(viable&&live){
        if(memo.has(dk))id=memo.get(dk);
        else{for(const e of inter.table)if(same(e.alleles,row.alleles)&&Object.entries(e.with).every(([l,q])=>context[l]&&same(q,context[l]))){id=e.phenotype;break;}memo.set(dk,id);}
      }
      r={alleles:row.alleles,phenotype:id?phen.get(id)||null:null,conditions:(row.conditions||[]).map(c=>cond.get(c)).filter(Boolean),viable};}
    done.set(dk,r);return r;
  }
  // Every pair a foal can get here, with its chance. On an x-linked locus the sire's null is his Y: those foals are colts.
  function cross(dam,sire){
    const out=[];
    for(const x of pair(dam[0],dam[1]))for(const y of pair(sire[0],sire[1])){
      const o=out.find(o=>same(o.alleles,[x,y]));if(o){o.probability+=.25;continue;}
      const r=outcome(x,y);out.push({alleles:r?r.alleles:[x,y],probability:.25,outcome:r});}
    return out;
  }
  const wild=raw.alleles.find(a=>a.wild_type).id;
  return{id:raw.id,raw,wild,affects_coat:raw.affects_coat,inheritance:raw.inheritance,phenotype:id=>phen.get(id),pair,outcome,cross,
    alleles:raw.alleles.map(a=>a.id),phenotypes:raw.phenotypes,conditions:raw.conditions||[]};
}

function database(raws,names){
  const genes=new Map(raws.map(r=>[r.id,gene(r)]));
  // Per locus: the outcome, whether it shows before any mask, and its state after the masks; then the pigment state.
  function evaluate(genotype,newborn=false){
    const loci=Object.keys(genotype).filter(l=>genes.has(l)).sort(),out={},phen={};
    for(const l of loci){const o=genes.get(l).outcome(genotype[l][0],genotype[l][1],genotype);out[l]=o;if(o&&o.phenotype)phen[l]=o.phenotype;}
    // "removes" first, then "restricts"; red is seen only where black is not
    let eu='whole',redGone=false;
    for(const l of loci)for(const a of phen[l]?.acts_on||[])if(a.action==='removes'){if(a.pigment!=='pheomelanin')eu='absent';if(a.pigment!=='eumelanin')redGone=true;}
    for(const l of loci)for(const a of phen[l]?.acts_on||[])if(a.action==='restricts'&&a.pigment!=='pheomelanin'&&eu!=='absent')eu=a.where;
    const pheo=redGone?'absent':eu==='absent'?'whole':eu==='whole'?'absent':'body',where={eumelanin:eu,pheomelanin:pheo};
    const maskers=loci.filter(l=>phen[l]?.masks).map(l=>[l,phen[l]]),rows={};
    for(const l of loci){
      const o=out[l];if(!o)continue;
      const g=genes.get(l),p=o.phenotype,r={...o,state:ABSENT,hidden_by:[],carried:p};let shows=false;
      if(!p)r.state=ABSENT;
      else if(!p.changes_coat){
        const plain=g.outcome(genotype[l][0],genotype[l][1]),it=g.raw.interactions;
        if(it&&plain&&plain.phenotype&&plain.phenotype.id!==p.id&&plain.phenotype.changes_coat){
          r.carried=plain.phenotype;r.state=HIDDEN;r.hidden_by=it.depends_on.filter(d=>phen[d]).map(d=>d+'.'+phen[d].id);} // rule 6
        else r.state=ABSENT;
      }else{
        shows=true;
        if(p.acts_on?.length){
          shows=false;
          for(const a of p.acts_on){const pg=both(a.pigment);
            if(a.action==='removes')shows=true;
            else if(a.action==='restricts')shows=shows||pg.some(x=>x==='eumelanin'&&where[x]!=='absent');
            else if(pg.some(x=>meets(a.where||'whole',where[x])))shows=true;}
          if(!shows){const mine=new Set(p.acts_on.flatMap(a=>both(a.pigment)));
            for(const m of loci)if(phen[m]&&m!==l&&phen[m].acts_on?.some(a=>(a.action==='removes'||a.action==='restricts')&&(a.pigment==='both'||mine.has(a.pigment))))r.hidden_by.push(m+'.'+phen[m].id);}
        }
        r.state=shows?SHOWING:HIDDEN;
      }
      if(r.state!==ABSENT)for(const[ml,mp]of maskers){
        const mask=mp.masks;if(ml===l||(newborn&&mask.onset==='progressive'))continue;
        if(!(mask.what==='coat_colour'?g.affects_coat:mask.what.includes(l)))continue;
        if(mask.onset==='progressive'&&p&&p.masks&&p.masks.onset==='birth')continue;
        r.hidden_by.push(ml+'.'+mp.id);if(mask.complete!==false)r.state=HIDDEN;}
      rows[l]={o:r,shows};
    }
    return{rows,pigment:{eumelanin:eu,pheomelanin:pheo}};
  }
  const outcomes=(genotype,newborn=false)=>{const{rows}=evaluate(genotype,newborn),o={};for(const l in genotype)if(genes.has(l))o[l]=rows[l]?rows[l].o:null;return o;};
  // The colour name by names/: the first base rule, every rewrite, the additions, then the first override.
  function colourName(genotype,ev=evaluate(genotype)){
    if(!names)return null;const{rows,pigment}=ev,named=[];let term=null;
    const split=ref=>{const i=ref.indexOf('.');return[ref.slice(0,i),ref.slice(i+1)];};
    const showing=ref=>{const[l,p]=split(ref),r=rows[l];return!!r&&r.shows&&r.o.phenotype?.id===p;};
    const present=ref=>{const[l,p]=split(ref),r=rows[l];return!!r&&(r.o.phenotype?.id===p||r.o.carried?.id===p);};
    const holds=i=>'showing' in i?showing(i.showing):'present' in i?present(i.present):'unnamed' in i?showing(i.unnamed)&&!named.includes(i.unnamed)
      :'pigment' in i?pigment[i.pigment]===i.is:'name' in i?term===i.name:false;
    const refs=rule=>rule.when.filter(i=>'showing' in i||'present' in i).map(i=>i.showing||i.present);
    for(const rule of names.base)if(rule.when.every(holds)){term=rule.to;named.push(...refs(rule));break;}
    if(term===null)return null;
    for(const rule of names.rewrites)if(rule.when.every(holds)){term=rule.to;named.push(...refs(rule));}
    const added=[];for(const rule of names.additions)if(!added.includes(rule.add)&&rule.when.every(holds))added.push(rule.add);
    const text=[term,...added].map(t=>names.terms[t]).join(' ');
    for(const rule of names.overrides)if(rule.when.every(holds))return rule.text.replace('{name}',text);
    return text;
  }
  return{genes,gene:id=>genes.get(id),evaluate,outcomes,pigmentState:g=>evaluate(g).pigment,colourName};
}
export{database,gene,key,same,ABSENT,HIDDEN,SHOWING};
