#!/usr/bin/env node
// Bundles what the game needs from Open Equine Genetics into src/shared/oeg.json. Run it again whenever the database changes:
//   node tools/oeg-data.mjs [path/to/open-equine-genetics]      (default: $OEG, then ../../open-equine-genetics)
// Nothing here is genetics typed by hand: loci, alleles, outcomes, conditions and colour names all come from the gene files.
// What this file chooses is only which loci the game uses, their short labels, and the one allele it leaves out (sunshine).
import fs from 'node:fs';
import path from 'node:path';

const ROOT=path.resolve(import.meta.dirname,'..');
const DB=[process.argv[2],process.env.OEG,path.resolve(ROOT,'../../open-equine-genetics')].find(p=>p&&fs.existsSync(path.join(p,'genes')));
if(!DB)throw Error('Open Equine Genetics not found; give its folder');
// The coat loci, in code order, then the hidden health loci. [id, label, alleles left out]
const COAT=[['extension','Extension'],['agouti','Agouti'],['matp','Cream',['sun']],['dun','Dun'],['silver','Silver'],['champagne','Champagne'],
  ['mushroom','Mushroom'],['flaxen','Flaxen'],['sooty','Sooty'],['pangare','Pangare'],['shade','Shade'],['grey','Grey'],['roan','Roan'],
  ['rabicano','Rabicano'],['tobiano','Tobiano'],['ednrb','Frame'],['kit','KIT white'],['mitf','Splash (MITF)'],['pax3','Splash (PAX3)'],
  ['markings','Markings'],['manchado','Manchado'],['leopard','Leopard'],['patn1','PATN1'],['patn2','PATN2'],['brindle','Brindle']];
// Sunshine (matp sun) is left out: every pair with it is "sunshine-disputed", an outcome the database does not give.
// Health: the real recessive lethal or serious disorders, and the dominant ones (a carrier is affected). Size and shape genes
// (acan, b4galt7 dwarfism, shox) and the made-up cvm and megaesophagus are not in. myo5a is a coat gene in the database,
// but its only coat outcome is the lavender foal, which never lives, so the game keeps it with the hidden health genes.
const HEALTH=[['gbe1','GBED'],['prkdc','SCID'],['myo5a','Lavender foal'],['plod1','Fragile foal'],['st14','Naked foal'],['lama3','JEB (LAMA3)'],
  ['lamc2','JEB (LAMC2)'],['b3galnt2','Hydrocephalus'],['slc5a3','FIS'],['rapgef5','EFIH'],['met','MET'],['ppib','HERDA'],
  ['toe1','Cerebellar abiotrophy'],['ryr1','MH'],['scn4a','HYPP'],['gys1','PSSM1']];
const GROUP_OVER=5; // loci with more usable alleles than this are grouped into the classes the database's own rows give them

const read=f=>JSON.parse(fs.readFileSync(path.join(DB,f),'utf8'));
const key=p=>p.map(a=>a??'').sort().join('|');
const loci=[];
for(const[list,coat]of[[COAT,true],[HEALTH,false]])for(const[id,label,drop=[]]of list){
  const g=read('genes/'+id+'.json');if(g.format!==3)throw Error(id+': format '+g.format);
  const rows=new Map();for(const r of g.genotypes)rows.set(key(r.alleles),{...r,viable:true});for(const r of g.nonviable_genotypes||[])rows.set(key(r.alleles),{...r,viable:false});
  const wild=g.alleles.find(a=>a.wild_type).id,ph=Object.fromEntries(g.phenotypes.map(p=>[p.id,p]));
  // usable: not invalid, not deprecated, not left out above
  let usable=g.alleles.filter(a=>a.quality!=='invalid'&&!a.deprecated&&!drop.includes(a.id)).map(a=>a.id);
  const sig=x=>{const r=rows.get(key([x,wild])),h=rows.get(key([x,x]));return[r.phenotype,(r.conditions||[]).join(),h.phenotype,h.viable&&!h.suspected_nonviable,(h.conditions||[]).join()].join(';');};
  // Grouping: alleles whose pair with the wild type and whose pair with themselves give the same row are one class. A class
  // whose pair with the wild type is an outcome nobody has described (the KIT copies carrying several variants) is left out.
  // The class is written as its first allele in the file that is a single variant (not "composed_of" several).
  let groups=Object.fromEntries(usable.map(a=>[a,[a]]));
  if(usable.length>GROUP_OVER){
    const by=new Map();for(const a of usable){const s=sig(a);if(!by.has(s))by.set(s,[]);by.get(s).push(a);}
    groups={};for(const m of by.values()){
      const het=rows.get(key([m[0],wild]));if(ph[het.phenotype].documented===false)continue;
      const rep=m.find(a=>!g.alleles.find(x=>x.id===a).composed_of)||m[0];groups[rep]=m;}
    usable=usable.filter(a=>groups[a]);
  }
  const tokens=usable,ok=new Set(tokens),x=g.inheritance==='x_linked';
  const inPair=p=>p.every(a=>a===null?x:ok.has(a));
  // The plain allele: the commonest in the general population (dun: d2, not its wild type D), else the wild type.
  const t=(g.frequencies||[]).find(t=>t.population==='general population');let plain=wild;
  if(t?.alleles?.length)plain=t.alleles.filter(a=>ok.has(a.allele)).sort((a,b)=>b.frequency-a.frequency)[0].allele;
  else if(t?.genotypes?.length){const c={};for(const r of t.genotypes)for(const a of r.alleles)if(a)c[a]=(c[a]||0)+r.percent;plain=Object.keys(c).filter(a=>ok.has(a)).sort((a,b)=>c[b]-c[a])[0]||wild;}
  const gene={format:3,id:g.id,name:g.name,symbol:g.symbol,evidence:g.evidence,inheritance:g.inheritance,affects_coat:g.affects_coat,
    alleles:g.alleles.filter(a=>ok.has(a.id)).map(a=>({id:a.id,name:a.name,wild_type:a.wild_type,quality:a.quality})),
    phenotypes:g.phenotypes.map(p=>({id:p.id,name:p.name,changes_coat:p.changes_coat,...(p.documented===false?{documented:false}:{}),...(p.acts_on?{acts_on:p.acts_on}:{}),...(p.masks?{masks:p.masks}:{})})),
    conditions:(g.conditions||[]).map(c=>({id:c.id,name:c.name,severity:c.severity})),
    genotypes:g.genotypes.filter(r=>inPair(r.alleles)).map(r=>({alleles:r.alleles,phenotype:r.phenotype,...(r.conditions?{conditions:r.conditions}:{}),...(r.suspected_nonviable?{suspected_nonviable:true}:{})})),
    nonviable_genotypes:(g.nonviable_genotypes||[]).filter(r=>inPair(r.alleles)).map(r=>({alleles:r.alleles,...(r.phenotype?{phenotype:r.phenotype}:{}),...(r.conditions?{conditions:r.conditions}:{})}))};
  if(g.interactions)gene.interactions={depends_on:g.interactions.depends_on,table:g.interactions.table};
  loci.push({id,label,coat,plain,tokens,groups,gene});
}
// interaction tables keep only the pairs the game can make
const toks=Object.fromEntries(loci.map(L=>[L.id,new Set(L.tokens)]));
for(const L of loci)if(L.gene.interactions)L.gene.interactions.table=L.gene.interactions.table.filter(e=>e.alleles.every(a=>toks[L.id].has(a))&&Object.entries(e.with).every(([l,p])=>p.every(a=>toks[l]?.has(a))));
const names=read('names/coat_colours.json');
const out={source:'Open Equine Genetics (github.com/9-7-8/open-equine-genetics), made by tools/oeg-data.mjs',names,loci};
fs.writeFileSync(path.join(ROOT,'src/shared/oeg.json'),JSON.stringify(out)+'\n');
console.log('src/shared/oeg.json: '+loci.length+' loci ('+loci.filter(l=>l.coat).length+' coat), from '+DB);
for(const L of loci)if(Object.values(L.groups).some(m=>m.length>1))console.log('  '+L.id+' grouped: '+Object.entries(L.groups).map(([k,m])=>k+(m.length>1?' ('+m.join(' ')+')':'')).join(', '));
