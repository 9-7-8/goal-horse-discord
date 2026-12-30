// The rules both sides share: which puzzle is up, what it is worth, and a check that a finished game is real.
import {LOCI,NL,COAT,ID,geno,encode,decode,plainHorse,isPlain,canCome,coatName,seenName,lostTo,vetIssues,matches,mulberry} from './engine.js';
import BANK from './bank.json' with {type:'json'};
// Which puzzle bank this is: a best score or board entry from another bank was for a different puzzle, so it doesn't count.
const BANK_ID=(()=>{let h=2166136261;for(const c of JSON.stringify(BANK)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h.toString(36);})();
// Famous horses from github.com/9-7-8/foundation-horses (puzzle/foundation.json), by their genes in the puzzle's code.
import FOUNDERS from './founders.json' with {type:'json'};

// Each level: its name and the number of genes on the goal (besides extension and agouti, which can be any pair).
// Par isn't the level's: each puzzle has its own (r in the bank). Hard (6) and expert (8) aren't made yet (tools/README.md).
const LEVELS={beginner:['Beginner',0],easy:['Easy',2],medium:['Medium',4]};
const MODS=[ // id, name, times, what it does
  ['r','Random codes',3,'you pick only a foal\'s coat and sex, and its exact code falls by chance.'],
  ['h','Hidden genetics',2,'the starting herd\'s and the goal\'s codes are hidden. With random codes on too, every code is hidden.'],
  ['d','More disease',3,'the starting herd carries far more lethal genes, and the goal foal must be healthy. Only with hidden genetics.'],
  ['a','Adult greys',1.5,'grey horses are drawn fully grey, so the colour under the grey can\'t be seen. Only with hidden genetics.'],
  ['w','No dominant white',0.7,'no starting horse carries dominant white, so no foal can have it either. Only with hidden genetics.'],
  ['x','Decoys',1.5,'a quarter more starting horses, none of them needed. Par stays the same.']];
// Some modifiers count only with another on: adult greys, more disease and no dominant white need hidden genetics.
const NEEDS={a:'h',d:'h',w:'h'};
const real=mods=>[...mods].filter(k=>!NEEDS[k]||mods.includes(NEEDS[k])).join('');
const NAMES='Juniper,Bramble,Clover,Thistle,Marigold,Fennel,Sorrel,Willow,Aspen,Hazel,Rowan,Sage,Linden,Yarrow,Tansy,Heather,Laurel,Poppy,Cedar,Maple,Alder,Bracken,Cricket,Sparrow,Wren,Lark,Finch,Magpie,Plover,Heron,Kestrel,Merlin,Osprey,Swift,Dapper,Biscuit,Pepper,Nutmeg,Cinnamon,Ginger,Saffron,Paprika,Treacle,Toffee,Pretzel,Waffle,Pumpkin,Acorn,Hickory,Walnut,Pecan,Almond,Quince,Damson,Cherry,Apricot,Fig,Olive,Barley,Oats,Rye,Millet,Harvest,Autumn,Winter,Solstice,Equinox,Comet,Orbit,Nova,Eclipse,Meteor,Lantern,Ember,Cinder,Flint,Slate,Granite,Pebble,Cobble,Quartz,Agate,Jasper,Garnet,Opal,Topaz,Pearl,Coral,Tide,Ripple,Brook,River,Delta,Harbor,Anchor,Compass,Voyage,Drift,Mist,Drizzle,Thunder,Zephyr,Gale,Breeze,Storm,Rainy,Puddle,Meadow,Prairie,Canyon,Mesa,Summit,Ridge,Valley,Fable,Riddle,Rhyme,Sonnet,Ballad,Waltz,Tango,Polka,Fiddle,Banjo,Cello,Piccolo,Tempo,Domino,Checkers,Puzzle,Rook,Bishop,Knight,Jubilee,Carnival,Ribbon,Velvet,Tweed,Denim,Calico,Gingham,Paisley,Button,Thimble,Bobbin'.split(',');
const LV={easy:0,medium:1,hard:2,beginner:3,expert:4};
const pl=(n,w)=>n+' '+w+(n===1?'':'s'), cap=s=>s[0].toUpperCase()+s.slice(1);

// A horse's code: its sex letter, then the engine's code (two characters per locus). The goal's code may leave the sex out.
// Old bank codes (one digit per locus: copies of the variant at the loci of the first game) are still read until the bank is
// remade: 11 digits for extension, agouti, cream, silver, dun, tobiano, frame and four health genes; 13 with grey and dominant white.
const OLD=[['extension','e'],['agouti','a'],['matp','Cr'],['silver','Z'],['dun','D'],['tobiano','To'],['ednrb','O'],['grey','G3'],['kit','W4'],['gbe1','gbed'],['prkdc','scid'],['myo5a','lfs'],['plod1','ffs']];
function oldCode(s,male){
  const loci=s.length===11?OLD.slice(0,7).concat(OLD.slice(9)):OLD,g=plainHorse(male);
  loci.forEach(([id,v],k)=>{const l=ID[id],L=LOCI[l],n=+s[k],w=L.p,x=L.al.indexOf(v);g[l]=n===0?[w,w]:n===1?[Math.min(w,x),Math.max(w,x)]:[x,x];});
  return g;
}
const dec=(s,sex)=>{if(/^[FM]/.test(s)){sex=s[0];s=s.slice(1);}sex??='F';return{sex,g:/^[012]+$/.test(s)&&(s.length===11||s.length===13)?oldCode(s,sex==='M'):decode(s)};};
const codeOf=h=>h.sex+encode(h.g);
const dailyIndex=(level,day)=>Math.floor(mulberry((day*5+LV[level])*2654435761|0)()*BANK[level].length);
const times=mods=>MODS.reduce((t,m)=>real(mods).includes(m[0])?t*m[2]:t,1);
const modLetters=mods=>MODS.filter(m=>real(mods).includes(m[0])).map(m=>m[0]).join('');

// No dominant white: a puzzle with dominant white anywhere (goal, or either starting herd) gives way to the next one
// without it, so par stays exact. The puzzle keeps its own number.
const KW=LOCI.findIndex(L=>L.al.some(a=>/^W\d/.test(a))),isW=a=>a>=0&&/^W\d/.test(LOCI[KW].al[a]);
const hasW=b=>[b.g,...b.p,...b.s].some(c=>dec(c).g[KW].some(isW));
function puzzle(level,index,mods){
  mods=real(mods);let j=index;if(mods.includes('w')){const L=BANK[level];for(let k=0;k<L.length&&hasW(L[j]);k++)j=(j+1)%L.length;}
  const b=BANK[level][j],sick=mods.includes('d'),goal=dec(b.g).g;let pool=(sick?b.s:b.p).map(s=>dec(s));
  // Decoys: the bank's extra horses for this puzzle (the maker proved they change neither par nor the par foals), each
  // put among the mares or the stallions at a place fixed by the puzzle, so they can't be told by where they stand.
  if(mods.includes('x')){const r=mulberry(j*733+LV[level]*19+5);for(const h of(sick?b.xs:b.x).map(s=>dec(s))){
    const lo=h.sex==='F'?0:pool.findIndex(x=>x.sex==='M')<0?pool.length:pool.findIndex(x=>x.sex==='M'),hi=h.sex==='F'?(pool.findIndex(x=>x.sex==='M')<0?pool.length:pool.findIndex(x=>x.sex==='M')):pool.length;
    pool.splice(lo+Math.floor(r()*(hi-lo+1)),0,h);}}
  // the genes in play: any the starting herd or the goal has other than plain copies of, and always extension and agouti
  return{level,index,mods,healthy:sick,random:mods.includes('r'),hidden:mods.includes('h'),adult:mods.includes('a'),goal,pool,
    active:LOCI.map((_,l)=>l).filter(l=>LOCI[l].always||pool.some(h=>!isPlain(l,h.g[l]))||!isPlain(l,goal[l])),par:b.r,parFoals:sick?b.fs:b.f};
}
// The same puzzle gives the same names, so a finished game needs only its foals to be told again.
// In Discord, the server's members come first (people), shuffled the same way for everyone in that server.
const nameCache=new Map();
function names(level,index,people=[]){
  const k=level+index+'|'+people.join('|');if(nameCache.has(k))return nameCache.get(k);
  const r=mulberry(index*97+LV[level]+1),mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const taken=new Set(people.map(n=>n.toLowerCase())),a=[...mix(people.slice()),...mix(NAMES.filter(n=>!taken.has(n.toLowerCase())))];
  if(nameCache.size>500)nameCache.clear();nameCache.set(k,a);return a;
}
// Member names as the bot gets them, made safe and in a fixed order: one line, 24 letters at most, no repeats.
const cleanNames=list=>{const seen=new Set(),out=[];for(const x of list){const n=String(x??'').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,24).trim(),k=n.toLowerCase();if(n&&!seen.has(k)){seen.add(k);out.push(n);}}return out.sort();};
// A starting horse whose genes match a foundation horse exactly takes that horse's name 
// Each name is used once per puzzle, and which of several matches is picked depends on the puzzle.
const BYCODE=new Map();for(const f of FOUNDERS){if(!BYCODE.has(f.horse))BYCODE.set(f.horse,[]);BYCODE.get(f.horse).push(f.name);}
const founderCache=new Map();
function founderNames(level,index,pool){
  const codes=pool.map(codeOf),k=level+index+':'+codes.join(',');if(founderCache.has(k))return founderCache.get(k);
  const r=mulberry(index*131+LV[level]+7),used=new Set();
  const out=codes.map(c=>{const free=(BYCODE.get(c)||[]).filter(n=>!used.has(n));if(!free.length)return null;const n=free[Math.floor(r()*free.length)];used.add(n);return n;});
  founderCache.set(k,out);return out;
}
// The starting herd's names: founders where the genes match, the rest from the list. With member names, at least
// one starting horse is always a member, even if a founder has to give up its name for it.
const startCache=new Map();
function startNames(level,index,pool,people=[]){
  const k=level+index+'|'+pool.map(h=>h.sex+h.g.join('')).join(',')+'|'+people.join('|');if(startCache.has(k))return startCache.get(k);
  // At most a quarter of the starting herd (and at least one horse) is named after server members; the rest
  // get founders' or made-up names. Which horses get members' names depends on the puzzle.
  const f=founderNames(level,index,pool),who=names(level,index,people).slice(0,people.length),taken=new Set(people.map(x=>x.toLowerCase()));
  const made=names(level,index,[]).filter(x=>!taken.has(x.toLowerCase())),cap=people.length?Math.min(people.length,Math.max(1,Math.floor(pool.length/4))):0;
  const r=mulberry(index*389+LV[level]+11),open=pool.map((_,i)=>i).filter(i=>!f[i]);
  for(let i=open.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[open[i],open[j]]=[open[j],open[i]];}
  const mine=new Set(open.slice(0,cap));let m=0,n=0;
  const out=pool.map((_,i)=>f[i]||(mine.has(i)?who[m++]:made[n++]));
  if(cap&&!mine.size)out[out.length-1]=who[0];
  if(startCache.size>500)startCache.clear();startCache.set(k,out);return out;
}
const nameOf=(level,index,i,pool,people)=>{if(pool&&i<pool.length)return startNames(level,index,pool,people)[i];const a=names(level,index,people);return a[i%a.length]+(i>=a.length?' '+(1+Math.floor(i/a.length)):'');};

// A foal's name is a mashup of its parents' names (goofy on purpose).
// Two-word names give one word from each parent; one-word names give the dam's first syllable and the rest of the
// sire's. If that's taken, the other ways round are tried, then a syllable glued to the whole other name
// (Wrenwilder), then a number. No two horses in a game share a name.
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
const syl=w=>{const m=/^(.[^aeiouy]*[aeiouy]+[^aeiouy]?)(.*)$/i.exec(w);return m&&m[2].length>=2?[m[1],m[2]]:[w,''];};
function foalName(dam,sire,used){
  const D=dam.split(' '),S=sire.split(' '),dF=D[0],dL=D[D.length-1],sF=S[0],sL=S[S.length-1],c=[];
  const blend=(h,t)=>syl(h)[0]+(syl(t)[1]||t.toLowerCase());
  if(D.length>1&&S.length>1)c.push(dF+' '+sL,sF+' '+dL,dL+' '+sF,sL+' '+dF); // two-word names only when both parents have them
  // A blended name never has three consonants in a row (y counts as a vowel): blends that do are tried last,
  // with a middle consonant dropped until they read.
  const C3=/[^aeiouy\s'-]{3}/i,fix=n=>{while(C3.test(n))n=n.replace(C3,m=>m[0]+m[2]);return n;};
  const b=[blend(dF,sL),blend(sF,dL),blend(dL,sF),blend(sL,dF),syl(dF)[0]+sL.toLowerCase(),syl(sF)[0]+dL.toLowerCase()];
  c.push(...b.filter(n=>!C3.test(n)),...b.filter(n=>C3.test(n)).map(fix));
  for(const n of c)if(!used.has(n)&&n!==dam&&n!==sire)return n;
  for(let k=2;;k++){const n=c[0]+' '+(ROMAN[k]||k);if(!used.has(n))return n;}
}

// No inbreeding: no horse comes up twice in the goal's family tree. Every puzzle has 2^par starting horses, enough for it.
function outbred(herd,id){const seen=new Set(),walk=i=>{if(seen.has(i))return false;seen.add(i);const h=herd[i];return h.dam==null||(walk(h.dam)&&walk(h.sire));};return walk(id);}
// Points: 100 for each generation of par, less 50 for each generation over and 25 for each inbred foal used,
// plus 50 for each generation of par when there's no inbreeding, times the modifiers.
// Inbred foals that got used: a foal whose dam and sire share an ancestor (or one descends from the other) and
// that went on to have foals of its own, or is the goal. Inbred foals never bred from cost nothing.
function inbredFoals(herd,goal){
  const used=new Set([goal]);for(const h of herd)if(h.dam!=null){used.add(h.dam);used.add(h.sire);}
  const up=new Map(),anc=i=>{if(up.has(i))return up.get(i);const h=herd[i],s=new Set();if(h.dam!=null)for(const p of[h.dam,h.sire]){s.add(p);for(const a of anc(p))s.add(a);}up.set(i,s);return s;};
  let n=0;for(const h of herd)if(h.dam!=null&&used.has(h.id)){const x=anc(h.dam),y=anc(h.sire);if(x.has(h.sire)||y.has(h.dam)||[...x].some(a=>y.has(a)))n++;}return n;
}
// How many foals you breed doesn't count; each inbred foal costs 25.
function points(P,gen,inbred,ob=false){
  const eg=Math.max(0,gen-P.par),bonus=ob?50*P.par:0,base=Math.max(10,P.par*100-50*eg-25*inbred)+bonus;
  return{base,eg,inbred,bonus,total:Math.round(base*times(P.mods))};
}

// Plays a finished game again from its list of foals. Throws when something in it could not have happened.
const MAX_FOALS=5000;
function replay({level,index,mods,foals},people=[]){
  const no=m=>{throw Object.assign(new Error(m),{bad:true});};
  if(!Object.hasOwn(LEVELS,level)||!Number.isInteger(index)||!BANK[level][index])no('no such puzzle');
  if(typeof mods!=='string'||modLetters(mods)!==mods)no('unknown modifiers');
  if(!Array.isArray(foals)||!foals.length||foals.length>MAX_FOALS)no('no foals');
  const P=puzzle(level,index,mods),goal=coatName(P.goal);
  const herd=P.pool.map((h,i)=>({id:i,name:nameOf(level,index,i,P.pool,people),g:h.g,sex:h.sex,gen:0,dam:null,sire:null}));
  foals.forEach((f,n)=>{
    if(!Array.isArray(f)||f.length!==4)no('foal '+n);
    const[dam,sire,sex,code]=f,a=Number.isInteger(dam)&&herd[dam],b=Number.isInteger(sire)&&herd[sire];
    if(!a||!b||a.sex!=='F'||b.sex!=='M'||(sex!=='F'&&sex!=='M')||typeof code!=='string')no('foal '+n);
    let g;try{g=decode(code);}catch{no('foal '+n);}
    // each copy from a parent; on brindle (x-linked) a colt gets nothing from his sire and a filly gets his one copy
    if(!canCome(a.g,b.g,g,sex))no('foal '+n+' cannot come from its parents');
    if(lostTo(g))no('foal '+n+' would have been lost');
    const won=matches(g,goal,P.healthy);
    if(won!==(n===foals.length-1))no(won?'the goal came earlier':'the goal was not reached');
    herd.push({id:herd.length,name:foalName(a.name,b.name,new Set(herd.map(h=>h.name))),g,sex,gen:1+Math.max(a.gen,b.gen),dam,sire});
  });
  const w=herd[herd.length-1];
  return{P,herd,winner:w,goal,foals:foals.length,points:points(P,w.gen,inbredFoals(herd,w.id),outbred(herd,w.id))};
}

export{BANK_ID,LEVELS,MODS,NEEDS,BANK,MAX_FOALS,dec,codeOf,dailyIndex,times,modLetters,puzzle,names,cleanNames,nameOf,foalName,outbred,inbredFoals,points,replay,pl,cap};
export{LOCI,NL,COAT,geno,isPlain,encode,decode,coatName,seenName,lostTo,vetIssues,matches,mulberry};
