// The JavaScript reader (src/shared/oeg.js) against the database's own Python reader, on the test horses and many random ones.
// Needs a copy of Open Equine Genetics (OEG=path, or ../../open-equine-genetics) and python on the path; skipped without them.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {database} from '../src/shared/oeg.js';import {LOCI,NL,coatName,mulberry,toOEG} from '../src/shared/engine.js';
const here=import.meta.dirname,root=[process.env.OEG,path.resolve(here,'../../../open-equine-genetics')].find(p=>p&&fs.existsSync(path.join(p,'genes')));
const skip=!root&&'no copy of Open Equine Genetics';
const py=job=>JSON.parse(execFileSync('python',['-I',path.join(here,'oeg_check.py')],{input:JSON.stringify({root,...job}),maxBuffer:1<<28}).toString());
function load(){
  const raws=fs.readdirSync(path.join(root,'genes')).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(root,'genes',f),'utf8')));
  return{raws,db:database(raws.filter(r=>!r.retired),JSON.parse(fs.readFileSync(path.join(root,'names/coat_colours.json'),'utf8')))};
}
const report=(db,g)=>{const{rows,pigment}=db.evaluate(g),nb=db.evaluate(g,true).rows,loci={};
  for(const l of Object.keys(g).sort())for(const r of[rows[l],nb[l]])if(r)(loci[l]??=[]).push([r.o.phenotype?.id??null,r.o.state,r.o.carried?.id??null,r.o.hidden_by,r.o.viable]);
  return{pigment:[pigment.eumelanin,pigment.pheomelanin],name:db.colourName(g),loci};};
// Any pair of any locus in use, invalid alleles and undescribed pairs included; x-linked loci follow the drawn sex.
function randomHorse(raws,r){
  const g={},male=r()<.5;
  for(const d of raws){if(d.retired)continue;const al=d.alleles.filter(a=>!a.deprecated).map(a=>a.id),pick=()=>al[Math.floor(r()*al.length)];
    if(d.inheritance==='sex_determining')g[d.id]=male?['X','Y']:['X','X'];
    else if(d.inheritance==='x_linked')g[d.id]=male?[pick(),null]:[pick(),pick()];
    else if(d.inheritance==='y_linked')g[d.id]=male?[null,pick()]:[null,null];
    else g[d.id]=r()<.5?[pick(),pick()]:[d.alleles.find(a=>a.wild_type).id,pick()];} // half the pairs carry the wild type, as most horses do
  return g;
}
test('the JavaScript reader gives the Python reader\'s answers on apis/test-horses.json',{skip},()=>{
  const{db}=load(),horses=JSON.parse(fs.readFileSync(path.join(root,'apis/test-horses.json'),'utf8')).horses;
  // Python's own reader, completing each horse itself, names them as the file does
  const want=py({horses:horses.map(h=>h.genotype),complete:true});
  assert.equal(want.length,horses.length);
  horses.forEach((h,i)=>assert.equal(want[i].name,h.name,'python, '+h.id));
  // the same horses, completed here the way the database says (silence is the wild type), must give the same report
  const done=horses.map(h=>{const g={};for(const[id,G]of db.genes){g[id]=h.genotype[id]||(G.inheritance==='sex_determining'?['X','X']:[G.wild,G.wild]);}return g;});
  const got=done.map(g=>report(db,g)),again=py({horses:done});
  horses.forEach((h,i)=>{assert.equal(got[i].name,h.name,h.id);assert.deepEqual(got[i],again[i],h.id);});
});
test('the JavaScript reader gives the Python reader\'s answers on 3000 random horses over every locus and allele',{skip},()=>{
  const{raws,db}=load(),r=mulberry(20261229),horses=Array.from({length:3000},()=>randomHorse(raws,r));
  const want=py({horses}),names=new Set();
  horses.forEach((g,i)=>{const got=report(db,g);assert.deepEqual(got,want[i],'horse '+i+' '+JSON.stringify(g));names.add(got.name);});
  assert.ok(names.size>200,'only '+names.size+' names');
});
test('the game\'s coat names are the database\'s, on 3000 random game horses',{skip},()=>{
  const r=mulberry(7),horses=[],sexes=[];
  for(let n=0;n<3000;n++){const male=r()<.5,g=LOCI.map(L=>{const k=L.al.length,a=()=>Math.floor(r()*k),w=L.al.indexOf(L.plain);
      // mostly plain copies, so that the names are of horses a game has
      const c=()=>r()<.7?w:a();return L.x&&male?[c(),-1]:[c(),c()];});horses.push(g);sexes.push(male);}
  const want=py({horses:horses.map((g,i)=>({...toOEG(g),sex:sexes[i]?['X','Y']:['X','X']})),complete:true});
  const seen=new Set();horses.forEach((g,i)=>{assert.equal(coatName(g),want[i].name,JSON.stringify(toOEG(g)));seen.add(want[i].name);});
  assert.ok(seen.size>150,'only '+seen.size+' names');assert.equal(LOCI.length,NL);
});
