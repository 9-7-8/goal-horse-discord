// The rules both sides share: which puzzle is up, what it is worth, and a check that a finished game is real.
import {LOCI,NL,geno,coatName,lostTo,vetIssues,matches,mulberry} from './engine.js';
import BANK from './bank.json' with {type:'json'};
// Famous horses from github.com/9-7-8/foundation-horses (puzzle/foundation.json), by their genes in the puzzle's code.
import FOUNDERS from './founders.json' with {type:'json'};

const LEVELS={easy:['Easy',2],medium:['Medium',3],hard:['Hard',4]};
const MODS=[ // id, name, times, what it does
  ['r','Random codes',3,'you pick only a foal\'s coat and sex, and its exact code falls by chance.'],
  ['h','Hidden genetics',2,'the starting herd\'s and the goal\'s codes are hidden. With random codes on too, every code is hidden.'],
  ['d','More disease',2,'the starting herd carries far more lethal genes, and the goal foal must be healthy.']];
const NAMES='Juniper,Bramble,Clover,Thistle,Marigold,Fennel,Sorrel,Willow,Aspen,Hazel,Rowan,Sage,Linden,Yarrow,Tansy,Heather,Laurel,Poppy,Cedar,Maple,Alder,Bracken,Cricket,Sparrow,Wren,Lark,Finch,Magpie,Plover,Heron,Kestrel,Merlin,Osprey,Swift,Dapper,Biscuit,Pepper,Nutmeg,Cinnamon,Ginger,Saffron,Paprika,Treacle,Toffee,Pretzel,Waffle,Pumpkin,Acorn,Hickory,Walnut,Pecan,Almond,Quince,Damson,Cherry,Apricot,Fig,Olive,Barley,Oats,Rye,Millet,Harvest,Autumn,Winter,Solstice,Equinox,Comet,Orbit,Nova,Eclipse,Meteor,Lantern,Ember,Cinder,Flint,Slate,Granite,Pebble,Cobble,Quartz,Agate,Jasper,Garnet,Opal,Topaz,Pearl,Coral,Tide,Ripple,Brook,River,Delta,Harbor,Anchor,Compass,Voyage,Drift,Mist,Drizzle,Thunder,Zephyr,Gale,Breeze,Storm,Rainy,Puddle,Meadow,Prairie,Canyon,Mesa,Summit,Ridge,Valley,Fable,Riddle,Rhyme,Sonnet,Ballad,Waltz,Tango,Polka,Fiddle,Banjo,Cello,Piccolo,Tempo,Domino,Checkers,Puzzle,Rook,Bishop,Knight,Jubilee,Carnival,Ribbon,Velvet,Tweed,Denim,Calico,Gingham,Paisley,Button,Thimble,Bobbin'.split(',');
const LV={easy:0,medium:1,hard:2};
const pl=(n,w)=>n+' '+w+(n===1?'':'s'), cap=s=>s[0].toUpperCase()+s.slice(1);

const dec=s=>[...s].map(Number);
const dailyIndex=(level,day)=>Math.floor(mulberry((day*3+LV[level])*2654435761|0)()*BANK[level].length);
const times=mods=>MODS.reduce((t,m)=>mods.includes(m[0])?t*m[2]:t,1);
const modLetters=mods=>MODS.filter(m=>mods.includes(m[0])).map(m=>m[0]).join('');

function puzzle(level,index,mods){
  const b=BANK[level][index],sick=mods.includes('d'),pool=(sick?b.s:b.p).map(s=>({sex:s[0],g:dec(s.slice(1))}));
  return{level,index,mods,healthy:sick,random:mods.includes('r'),hidden:mods.includes('h'),goal:dec(b.g),pool,
    active:LOCI.map((_,l)=>l).filter(l=>l<2||pool.some(h=>h.g[l])),par:b.r,parFoals:sick?b.fs:b.f};
}
// The same puzzle gives the same names, so a finished game needs only its foals to be told again.
const nameCache=new Map();
function names(level,index){
  const k=level+index;if(nameCache.has(k))return nameCache.get(k);
  const r=mulberry(index*97+LV[level]+1),a=NAMES.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  nameCache.set(k,a);return a;
}
// A starting horse whose genes match a foundation horse exactly takes that horse's name (Isabel, 2026-12-29).
// Each name is used once per puzzle, and which of several matches is picked depends on the puzzle.
const BYCODE=new Map();for(const f of FOUNDERS){if(!BYCODE.has(f.horse))BYCODE.set(f.horse,[]);BYCODE.get(f.horse).push(f.name);}
const founderCache=new Map();
function founderNames(level,index,pool){
  const codes=pool.map(h=>h.sex+h.g.join('')),k=level+index+':'+codes.join(',');if(founderCache.has(k))return founderCache.get(k);
  const r=mulberry(index*131+LV[level]+7),used=new Set();
  const out=codes.map(c=>{const free=(BYCODE.get(c)||[]).filter(n=>!used.has(n));if(!free.length)return null;const n=free[Math.floor(r()*free.length)];used.add(n);return n;});
  founderCache.set(k,out);return out;
}
const nameOf=(level,index,i,pool)=>{const f=pool&&i<pool.length&&founderNames(level,index,pool)[i];if(f)return f;const a=names(level,index);return a[i%a.length]+(i>=a.length?' '+(1+Math.floor(i/a.length)):'');};

// A foal's name is a mashup of its parents' names (Isabel, 2026-12-29: "you can get kind of goofy with it").
// Two-word names give one word from each parent; one-word names give the dam's first syllable and the rest of the
// sire's. If that's taken, the other ways round are tried, then a syllable glued to the whole other name
// (Wrenwilder), then a number. No two horses in a game share a name.
const ROMAN=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
const syl=w=>{const m=/^(.[^aeiouy]*[aeiouy]+[^aeiouy]?)(.*)$/i.exec(w);return m&&m[2].length>=2?[m[1],m[2]]:[w,''];};
function foalName(dam,sire,used){
  const D=dam.split(' '),S=sire.split(' '),dF=D[0],dL=D[D.length-1],sF=S[0],sL=S[S.length-1],c=[];
  const blend=(h,t)=>syl(h)[0]+(syl(t)[1]||t.toLowerCase());
  if(D.length>1||S.length>1)c.push(dF+' '+sL,sF+' '+dL,dL+' '+sF,sL+' '+dF);
  c.push(blend(dF,sL),blend(sF,dL),blend(dL,sF),blend(sL,dF),syl(dF)[0]+sL.toLowerCase(),syl(sF)[0]+dL.toLowerCase());
  for(const n of c)if(!used.has(n)&&n!==dam&&n!==sire)return n;
  for(let k=2;;k++){const n=c[0]+' '+(ROMAN[k]||k);if(!used.has(n))return n;}
}

// Points: 100 for each generation of par, less 50 for each generation over and 5 for each foal over (45 at most), times the modifiers.
function points(P,gen,foals){
  const eg=Math.max(0,gen-P.par),ef=Math.max(0,foals-P.parFoals),base=Math.max(10,P.par*100-50*eg-Math.min(45,5*ef));
  return{base,eg,ef,total:base*times(P.mods)};
}

// Plays a finished game again from its list of foals. Throws when something in it could not have happened.
const MAX_FOALS=5000;
function replay({level,index,mods,foals}){
  const no=m=>{throw Object.assign(new Error(m),{bad:true});};
  if(!Object.hasOwn(LEVELS,level)||!Number.isInteger(index)||!BANK[level][index])no('no such puzzle');
  if(typeof mods!=='string'||modLetters(mods)!==mods)no('unknown modifiers');
  if(!Array.isArray(foals)||!foals.length||foals.length>MAX_FOALS)no('no foals');
  const P=puzzle(level,index,mods),goal=coatName(P.goal);
  const herd=P.pool.map((h,i)=>({id:i,name:nameOf(level,index,i,P.pool),g:h.g,sex:h.sex,gen:0,dam:null,sire:null}));
  foals.forEach((f,n)=>{
    if(!Array.isArray(f)||f.length!==4)no('foal '+n);
    const[dam,sire,sex,code]=f,a=Number.isInteger(dam)&&herd[dam],b=Number.isInteger(sire)&&herd[sire];
    if(!a||!b||a.sex!=='F'||b.sex!=='M'||(sex!=='F'&&sex!=='M')||typeof code!=='string'||!/^[012]+$/.test(code)||code.length!==NL)no('foal '+n);
    const g=dec(code);
    for(let l=0;l<NL;l++){const lo=(a.g[l]===2)+(b.g[l]===2),hi=(a.g[l]>0)+(b.g[l]>0);if(g[l]<lo||g[l]>hi)no('foal '+n+' cannot come from its parents');}
    if(lostTo(g))no('foal '+n+' would have been lost');
    const won=matches(g,goal,P.healthy);
    if(won!==(n===foals.length-1))no(won?'the goal came earlier':'the goal was not reached');
    herd.push({id:herd.length,name:foalName(a.name,b.name,new Set(herd.map(h=>h.name))),g,sex,gen:1+Math.max(a.gen,b.gen),dam,sire});
  });
  const w=herd[herd.length-1];
  return{P,herd,winner:w,goal,foals:foals.length,points:points(P,w.gen,foals.length)};
}

export{LEVELS,MODS,BANK,MAX_FOALS,dec,dailyIndex,times,modLetters,puzzle,names,nameOf,foalName,points,replay,pl,cap};
export{LOCI,NL,geno,coatName,lostTo,vetIssues,matches,mulberry};
