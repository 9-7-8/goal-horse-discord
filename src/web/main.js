// The puzzle page. The rules live in ../shared, and link.js talks to Discord and to our server.
import {LOCI,COAT,coatName,seenName,geno,encode,info,isPlain,canCome,lostTo,vetIssues,matches,possible,drawFoal,foalSets as allSets,plainFoal,foalPairs} from '../shared/engine.js';
// With chosen codes a foal never gets a disease gene: that is always possible, as a carrier has only one copy.
// With random codes, chance decides.
const foalSets=(o,c)=>allSets(o,c).map((v,l)=>l<COAT||P.random?v:v.filter(p=>isPlain(l,p)));
// How a herd horse looks: with Adult greys, a grey shows only as grey.
const seen=h=>seenName(h.g,P.adult),draw=(h,label)=>horseSVG(h.g,label,h.id,P.adult);
import {horseSVG} from '../shared/horse.js';
import {treeSVG} from '../shared/tree.js';
import {BANK_ID,BANK,LEVELS,MODS,NEEDS,dailyIndex,puzzle,points,outbred,inbredFoals,times as worth,nameOf,foalName,pl,cap} from '../shared/puzzle.js';
import {store,today,connect,finish,scoresToday,boardAll,openLink,words,people} from './link.js';
import {greens,wants,tally} from '../shared/quests.js';
import * as fx from './fx.js';

const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ui={mode:'daily',level:'beginner',mods:{},endless:{}};
let G=null, pick={F:null,M:null}, filter='all', showHidden=false;
const saveUi=()=>store.set('ui',ui);

let onDay=0; // the day the open puzzle belongs to, so a game that runs past midnight stays the same game
function curIndex(){const L=ui.level;if(ui.mode==='daily')return dailyIndex(L,onDay);
  if(ui.endless[L]==null){ui.endless[L]=Math.floor(Math.random()*BANK[L].length);saveUi();}return ui.endless[L]%BANK[L].length;}
const key=()=>ui.level+'.'+curIndex(), on=m=>!!ui.mods[m], live=k=>on(k)&&(!NEEDS[k]||on(NEEDS[k])), modKey=()=>'.'+MODS.map(m=>live(m[0])?m[0]:'').join(''), times=()=>worth(modKey().slice(1)), scoreKey=()=>'score.'+BANK_ID+'.'+key();
let P=null;
const know=()=>store.get('know.'+key())||{notes:{}};          // kept for the starting herd across tries
function fresh(){
  const k=know();
  post='';G={herd:P.pool.map((h,i)=>({id:i,name:nameOf(ui.level,curIndex(),i,P.pool,people()),g:h.g,sex:h.sex,gen:0,dam:null,sire:null,kids:[],shares:{},note:k.notes[i]||''})),bred:0,won:null,day:onDay};
  pick={F:null,M:null};
}
const gameKey=()=>'game.'+key()+modKey();
const save=()=>store.set(gameKey(),G);
// A game saved before the puzzle changed (its starting herd no longer matches) starts over.
const sameStart=g=>g.herd.filter(h=>!h.gen).length===P.pool.length&&P.pool.every((h,i)=>g.herd[i]&&!g.herd[i].gen&&g.herd[i].sex===h.sex&&JSON.stringify(g.herd[i].g)===JSON.stringify(h.g));
function load(){onDay=today();P=puzzle(ui.level,curIndex(),modKey().slice(1));G=store.get(gameKey());if(!G||!Array.isArray(G.herd)||!sameStart(G))fresh();pick={F:null,M:null};showHidden=false;render();getScores();}
const score=()=>store.get(scoreKey())||{tries:0,best:null};
const H=i=>G.herd[i];
const visible=h=>!h.gone;
const maxGen=()=>G.herd.reduce((m,h)=>Math.max(m,h.gen),0);

function ancestors(i,set=new Set()){const h=H(i);if(h.dam==null)return set;for(const p of[h.dam,h.sire]){set.add(p);ancestors(p,set);}return set;}
function related(a,b){const x=ancestors(a),y=ancestors(b);if(x.has(b)||y.has(a))return'parent or grandparent line';for(const p of x)if(y.has(p))return'shared family';return null;}

function seg(el,items,cur,fn){$(el).innerHTML=items.map(([v,t])=>`<button data-v="${v}" aria-pressed="${v===cur}">${t}</button>`).join('');$(el).querySelectorAll('button').forEach(b=>b.onclick=()=>fn(b.dataset.v));}
// The code as breeders write it. Genes with only plain copies are left out, except extension and agouti.
// sets: for each gene, the pairs still possible.
// need: colour green each choice that matches the goal at a gene the goal pins down (never with hidden genetics).
const pk=p=>p.slice().sort((a,b)=>a-b).join();
// (greens in ../shared/quests.js, shared with the server's side quests)
// half (wants): alleles every winning pair has (the goal needs them) shown yellow when the pair as a whole is wrong.
let needsFor=null,needsOf=null;
function needs(){if(P.hidden)return null;if(needsFor!==P){needsFor=P;needsOf=greens(P);}return needsOf;}
const nd=(N,l,p,t)=>{if(!N||!N[l])return t;if(N[l].has(pk(p)))return `<b class="need">${t}</b>`;if(t==='clear')return t;
  const w=wants(N,l);if(!p.some(a=>w.has(a)))return t;return p.map(a=>{const x=a<0?'Y':LOCI[l].al[a];return w.has(a)?`<b class="half">${x}</b>`:x;}).join('/');};
const tone=(N,l,p)=>!N||!N[l]?'':N[l].has(pk(p))?' class="need"':p.some(a=>wants(N,l).has(a))?' class="half"':'';
function code(sets,need=false){const N=need&&needs();
  return P.active.map(l=>{const v=sets[l],L=LOCI[l],some=v.filter(p=>L.always||!isPlain(l,p));if(!some.length)return'';const plain=v.find(p=>isPlain(l,p));
    return `<span${l>=COAT?' class="bad"':''}>${some.map(p=>nd(N,l,p,geno(l,p))).join(' or ')}${!L.always&&plain?' or '+nd(N,l,plain,'clear'):''}</span>`;}).join('');}
const hidden=h=>P.hidden&&(P.random||!h.gen);
const codeOf=g=>`<div class="code">${code(g.map(p=>[p]))}</div>`;
// The goal's code: at each gene, the pairs (of the copies in this puzzle) that keep the goal's coat, the other genes as they are.
function goalCode(){const nm=coatName(P.goal);
  return P.active.filter(l=>l<COAT).map(l=>{const L=LOCI[l],al=[...new Set(P.pool.flatMap(h=>h.g[l]).concat(P.goal[l]))].filter(i=>i>=0).sort((a,b)=>a-b),ps=[];
    if(L.x)return isPlain(l,P.goal[l])?'':`<span>${geno(l,P.goal[l])}</span>`; // brindle: the goal's own pair
    for(const i of al)for(const j of al)if(i<=j){const g=P.goal.slice();g[l]=[i,j];if(!info(l,[i,j]).lost&&coatName(g)===nm)ps.push([i,j]);}
    if(ps.length>1&&ps.length===al.length*(al.length+1)/2)return `<span>any ${L.name.toLowerCase()}</span>`;
    if(ps.length===1)return isPlain(l,ps[0])&&!L.always?'':`<span>${geno(l,ps[0])}</span>`;
    // "Cr/any": one copy fixed, the other free
    const x=al.find(i=>ps.length===al.length&&ps.every(p=>p.includes(i)));if(x!=null)return `<span>${L.al[x]}/any</span>`;
    return `<span>${ps.map(p=>geno(l,p)).join(' or ')}</span>`;}).join('');}
// Who a horse has had foals with, most recent partner first.
const mates=h=>[...new Set(h.kids.slice().reverse().map(k=>{const c=H(k);return h.sex==='F'?c.sire:c.dam;}))];
const matesText=h=>{const m=mates(h).map(i=>esc(H(i).name));return m.length>3?m.slice(0,3).join(', ')+' and '+(m.length-3)+' more':m.join(', ');};
// When a horse of the other sex is picked, a horse already bred with it says so.
const pairNote=h=>{const o=pick[h.sex==='F'?'M':'F'];return o!=null&&o!==h.id&&mates(h).includes(o)?`Already bred with ${esc(H(o).name)}`:'';};
function card(h,small){const on=pick[h.sex]===h.id,mare=h.sex==='F';
  return `<article class="card${on&&!small?' on':''}"><button class="see" data-see="${h.id}" aria-label="Open ${esc(h.name)}, ${seen(h)} ${mare?'mare':'stallion'}">${draw(h,seen(h))}<div class="t"><b>${esc(h.name)}</b> <i>${mare?'mare':'stallion'}</i><div class="c">${cap(seen(h))}</div>${h.dam!=null?`<div class="m">Foal of ${esc(H(h.dam).name)} × ${esc(H(h.sire).name)}</div>`:''}<div class="m">${h.kids.length?pl(h.kids.length,'foal')+' with '+matesText(h):'No foals yet'}</div><div class="k pw" data-pw="${h.id}">${pairNote(h)}</div>${hidden(h)?'':codeOf(h.g)}${h.vet&&h.vet!=='clear'?`<div class="k">Right color, not healthy</div>`:''}${h.note?`<div class="m">Note: ${esc(h.note.slice(0,40))}${h.note.length>40?'…':''}</div>`:''}</div></button>${G.won?'':`<button class="pick" data-pick="${h.id}" aria-pressed="${on}">${on?'Picked':'Pick'}</button>`}</article>`;}
// Settings come first: the horses stay out of sight until you press Start, so hidden genetics means something.
let setting=true;
// Resume: back to the last game you started, if it isn't finished, whatever the set-up screen shows now.
const settings=()=>({mode:ui.mode,level:ui.level,mods:{...ui.mods}});
function lastOpen(){const l=ui.last;if(!l||!LEVELS[l.level])return null;const was=settings();Object.assign(ui,l);const g=store.get(gameKey()),label=$('sum')&&[l.mode==='daily'?'Daily':'Endless',LEVELS[l.level][0]].join(' · ');Object.assign(ui,was);
  return g&&g.bred&&!g.won?label:null;}
function render(){
  $('game').classList.toggle('setting',setting);
  {const r=setting&&lastOpen();$('bResume').hidden=!r;if(r)$('bResume').textContent='Resume: '+r;$('bStart').classList.toggle('alt',!!r);}
  $('sum').textContent=[ui.mode==='daily'?'Daily':'Endless',LEVELS[ui.level][0],...MODS.filter(m=>live(m[0])).map(m=>m[1])].join(' · ')+(times()>1?` (×${times()})`:'');
  seg('mode',[['daily','Daily'],['endless','Endless']],ui.mode,v=>{ui.mode=v;saveUi();load();});
  seg('level',Object.entries(LEVELS).map(([k,[n,g]])=>[k,n+'<small>+'+pl(g,'gene')+'</small>']),ui.level,v=>{ui.level=v;saveUi();load();});
  seg('effects',[['on','On'],['reduced','Reduced'],['off','Off']],ui.fx||'on',v=>{ui.fx=v;saveUi();fx.mode(v);render();});
  seg('view',[['cards','Herd'],['tree','Family tree']],ui.view||'cards',v=>{ui.view=v;saveUi();render();});
  seg('filter',[['all','All'],['F','Mares'],['M','Stallions']],filter,v=>{filter=v;render();});$('filter').hidden=ui.view==='tree';
  $('mods').innerHTML=MODS.map(([k,n,x])=>{const off=NEEDS[k]&&!on(NEEDS[k]);return `<button data-mod="${k}" aria-pressed="${on(k)&&!off}"${off?` disabled title="Turn on ${MODS.find(m=>m[0]===NEEDS[k])[1].toLowerCase()} first"`:''}><b>×${x}</b>${n}</button>`;}).join('');
  const nm=coatName(P.goal);
  $('goalPic').innerHTML=horseSVG(P.goal,'Goal: '+nm,3);$('goalKind').textContent=P.healthy?'Breed a healthy':'Breed a';$('goalName').textContent=cap(nm);$('goalCode').innerHTML=P.hidden?'':goalCode();
  const s=score();
  $('goalPar').textContent=`Par: ${pl(P.par,'generation')}`;
  $('goalPts').textContent=`Worth ${P.par*100*times()} points`+(s.best?`. Your best: ${s.best.points}`:'');
  $('stats').innerHTML=[[maxGen(),'Generation'],[G.bred,'Foals bred'],[s.tries,s.tries===1?'Try':'Tries']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('bNew').hidden=ui.mode!=='endless';
  const hid=G.herd.filter(h=>h.gone).length;$('bHidden').hidden=!hid;$('bHidden').textContent=showHidden?'Hide sent-away horses':`Show ${hid} sent away`;
  let out='';
  for(let g=maxGen();g>=0;g--){const hs=G.herd.filter(h=>h.gen===g&&(showHidden||visible(h))&&(filter==='all'||h.sex===filter));
    if(!hs.length)continue;out+=`<div class="sec"><h3>${g?'Generation '+g:'Starting herd'}</h3><span>${pl(hs.length,'horse')}</span></div>`+[['F','Mares'],['M','Stallions']].map(([x,t])=>{const a=hs.filter(h=>h.sex===x);return a.length?`<h4 class="sex">${t} <span>${a.length}</span></h4><div class="herd">${a.map(h=>card(h)).join('')}</div>`:'';}).join('');}
  $('herd').innerHTML=ui.view==='tree'?treeView():out||'<p>No horses to show with this filter.</p>';
  bar();
}
// The family tree view: one bred horse's whole family, drawn like the picture the bot posts. Tap a horse to open it.
let treeOf=null;
function treeView(){
  const bred=G.herd.filter(h=>h.dam!=null);if(!bred.length)return'<p>Breed a foal to see its family tree here.</p>';
  if(treeOf==null||!G.herd[treeOf]||G.herd[treeOf].dam==null)treeOf=bred[bred.length-1].id;
  const t=treeSVG({P,herd:G.herd,winner:H(treeOf),points:{total:0,bonus:0},foals:G.bred},{puzzleName:'',bare:true});
  const opts=bred.slice().reverse().map(h=>`<option value="${h.id}"${h.id===treeOf?' selected':''}>${esc(h.name)}, generation ${h.gen}</option>`).join('');
  return `<label class="treepick">Family tree of<select id="treeOf">${opts}</select></label><div class="treeview">${t.svg.replace('<svg ',`<svg style="width:max(100%,${Math.round(t.width*.55)}px);height:auto" `)}</div>`;
}
document.addEventListener('change',e=>{if(e.target.id==='treeOf'){treeOf=+e.target.value;render();}});
document.addEventListener('click',e=>{const r=e.target.closest?.('.treeview [data-see]');if(r)sheet(+r.dataset.see);});
// How many mares or stallions you already have in the generation the next foal joins.
function have(sex){const f=H(pick.F),m=H(pick.M);if(!f||!m)return'';const g=1+Math.max(f.gen,m.gen),n=G.herd.filter(h=>h.gen===g&&h.sex===sex).length;
  return `<small class="have">${n} in generation ${g}</small>`;}
function marks(){document.querySelectorAll('#herd .pick').forEach(b=>{const h=H(+b.dataset.pick),on=pick[h.sex]===h.id;b.setAttribute('aria-pressed',on);b.textContent=on?'Picked':'Pick';b.closest('.card').classList.toggle('on',on);});document.querySelectorAll('#herd [data-pw]').forEach(d=>{d.innerHTML=pairNote(H(+d.dataset.pw));});}
function bar(){
  for(const s of['F','M']){const h=pick[s]==null?null:H(pick[s]);$('s'+s).innerHTML=h?`<b>${esc(h.name)}</b>${cap(seen(h))}`:`<b>${s==='F'?'Mare':'Stallion'}</b>Pick one above`;}
  const f=pick.F==null?null:H(pick.F),m=pick.M==null?null:H(pick.M),ok=f&&m&&!G.won;
  const rel=f&&m?related(f.id,m.id):null;
  $('barMsg').textContent=G.won?'Goal reached.':ok?`Foals will be generation ${1+Math.max(f.gen,m.gen)}.${rel?' These two are related.':''}${mates(f).includes(m.id)?' They have bred before.':''}`:'Pick a mare and a stallion.';
  $('bSee').disabled=!ok&&!G.won;$('bSee').textContent=G.won?'See your result':ok?`See ${pl(possible(f.g,m.g).coats.length,'possible coat')}`:'See possible foals';
}
// The goal stays in sight at the top of the breeding window (goal=true).
function open(title,html,goal=false){$('dlg').classList.remove('takeover','calm');$('dlgT').textContent=title;$('dlgNote').textContent='';const nm=coatName(P.goal);$('dlgGoal').innerHTML=goal?`<div class="horse">${horseSVG(P.goal,'Goal: '+nm,3)}</div><div><p>${P.healthy?'Goal, healthy':'Goal'}</p><b>${cap(nm)}</b>${P.hidden?'':`<div class="code">${goalCode()}</div>`}</div>`:'';$('dlgIn').innerHTML=html;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0;}
const low=c=>c.replace(/^([A-Z])(?=[a-z])/,x=>x.toLowerCase());
let listTop=0, made=null; // the coat being given an exact code: {name, g, sets}
const exact=sets=>P.active.every(l=>sets[l].length===1);
function pickCode(name){
  const f=H(pick.F),m=H(pick.M),o=possible(f.g,m.g),c=o.coats.find(c=>c.name===name),sets=foalSets(o,c);
  made={name,sets,g:plainFoal(o,name,c.F.p?'F':'M',false)};
  // Start each gene on its best choice: green (matches the goal) first, else the most yellow (alleles the goal needs).
  // A gene keeps its first choice if the best one would make a foal this pair can't have, or a different coat.
  const N=needs();if(N)for(const l of P.active){if(made.sets[l].length<2||!N[l])continue;const w=wants(N,l);
    const score=q=>N[l].has(pk(q))?100:q.filter(a=>w.has(a)).length,best=made.sets[l].slice().sort((x,y)=>score(y)-score(x))[0];
    if(score(best)>score(made.g[l])){const was=made.g[l];made.g[l]=best;if(!fits('F')&&!fits('M'))made.g[l]=was;}}
  drawCode();}
// A code can be added as a mare or a stallion only if that foal can come from the pair, lives and has the coat picked.
// The chosen code as a mare's or a stallion's: on the X-linked locus a colt has one copy, a filly two, so keep the copy picked.
const forSex=(g,sex)=>{const a=H(pick.F).g,b=H(pick.M).g,eq=(p,q)=>p[0]===q[0]&&p[1]===q[1];return g.map((p,l)=>{if(!LOCI[l].x)return p;const o=foalPairs(l,a[l],b[l],sex).map(x=>x[0]);
  return o.find(q=>eq(q,p))||o.find(q=>p[0]>=0&&q.includes(p[0]))||o.find(q=>p[1]>=0&&q.includes(p[1]))||o[0]||p;});};
const fits=sex=>{const g=forSex(made.g,sex);return canCome(H(pick.F).g,H(pick.M).g,g,sex)&&!lostTo(g)&&coatName(g)===made.name;};
function drawCode(){
  const f=H(pick.F),m=H(pick.M),open3=P.active.filter(l=>made.sets[l].length>1),now=coatName(made.g),same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
  const say=lostTo(made.g)?`This code would be lost to ${lostTo(made.g)}.`:now!==made.name?`This code gives a ${now} foal. Change a gene to get back to ${made.name}.`:'';
  open('Choose its code',`<div class="pic">${horseSVG(made.g,now,f.id+m.id)}</div><p><b>${cap(made.name)}</b> foal of ${esc(f.name)} and ${esc(m.name)}</p><div class="code">${code(made.g.map(p=>[p]),true)}</div>${say?`<p class="lost">${esc(say)}</p>`:''}<div class="gap"></div>${open3.map(l=>`<fieldset><legend>${LOCI[l].name}</legend><div class="opts">${made.sets[l].map(p=>`<button data-gene="${l}" data-count="${p.join()}" aria-pressed="${same(made.g[l],p)}"${tone(needs(),l,p)}>${geno(l,p)}</button>`).join('')}</div></fieldset>`).join('')}<div class="add"><button class="go" data-add="F"${fits('F')?'':' disabled'}>Add mare${have('F')}</button><button class="go" data-add="M"${fits('M')?'':' disabled'}>Add stallion${have('M')}</button></div><button data-act="back">Back to all foals</button>`,true);}
// The goal foal in one tap: its sex doesn't matter, and without random codes it gets a code that wins
// (no lethal copies, and healthy when the goal must be). With random codes, chance still decides.
function winFoal(name){
  const f=H(pick.F),m=H(pick.M),o=possible(f.g,m.g),c=o.coats.find(x=>x.name===name),goal=coatName(P.goal);
  const sexes=(Math.random()<.5?['F','M']:['M','F']).filter(s=>c[s].p>0); // brindle: only the sex that can have it
  if(P.random)return take(name,sexes[0]);
  for(const sex of sexes){const g=plainFoal(o,name,sex,P.healthy);if(g&&matches(g,goal,P.healthy))return take(name,sex,g);}
  take(name,sexes[0],plainFoal(o,name,sexes[0],false));
}
function choose(note,top){ // every foal this pair can have
  const f=H(pick.F),m=H(pick.M);if(!f||!m||G.won)return;
  const o=possible(f.g,m.g),goal=coatName(P.goal),keep=top??(note&&$('dlg').open?$('dlg').scrollTop:0);
  for(const L of o.lost){f.shares[L]??=m.name;m.shares[L]??=f.name;}
  save();
  // Order: the goal, then most green genes, then most green and yellow together, then most yellow, then by name.
  const tally=c=>{const h=code(foalSets(o,c),true);return{g:(h.match(/class="need"/g)||[]).length,y:(h.match(/class="half"/g)||[]).length};},T=new Map(o.coats.map(c=>[c,tally(c)]));
  const list=o.coats.slice().sort((a,b)=>{const x=T.get(a),z=T.get(b);return (b.name===goal)-(a.name===goal)||z.g-x.g||(z.g+z.y)-(x.g+x.y)||z.y-x.y||a.name.localeCompare(b.name);});
  const mine=G.herd.filter(h=>h.dam===f.id&&h.sire===m.id);
  let s=`<p>Pick any foal, as often as you like. Each will be generation ${1+Math.max(f.gen,m.gen)}. ${!P.random?'Where a code says “or”, you choose which.':P.hidden?'You choose its coat and sex, and the rest falls by chance.':'You choose its coat and sex. Where a code says “or”, chance decides.'}</p>`;
  if(o.lost.length)s+=`<p class="lost">Some foals from this pair would be lost to ${o.lost.map(low).join(' and ')}. Those can't be picked.</p>`;
  s+=`<div class="herd">${list.map(c=>{const got=mine.filter(h=>coatName(h.g)===c.name),no=x=>c[x].p>0?'':' disabled title="Only '+(x==='F'?'colts':'fillies')+' can have this coat"';return `<article class="card${c.name===goal?' hit':''}">${horseSVG(plainFoal(o,c.name,c.F.p?'F':'M',false),c.name,f.id+m.id)}<div class="t grow"><div class="c">${cap(c.name)}</div>${P.random&&P.hidden?'':`<div class="code">${code(foalSets(o,c),true)}</div>`}${c.name===goal?`<div class="k">${P.healthy?'The goal color':'The goal horse'}</div>`:''}${got.length?`<div class="m">Picked: ${got.map(h=>esc(h.name)+(h.vet&&h.vet!=='clear'?' ('+esc(h.vet)+')':'')).join(', ')}</div>`:''}</div>${c.name===goal?`<button class="go pick" data-win="${esc(c.name)}">Breed the goal foal</button>`:P.random||exact(foalSets(o,c))?`<div class="two"><button data-foal="${esc(c.name)}" data-sex="F" aria-label="Pick a ${esc(c.name)} mare"${no('F')}>Mare${have('F')}</button><button data-foal="${esc(c.name)}" data-sex="M" aria-label="Pick a ${esc(c.name)} stallion"${no('M')}>Stallion${have('M')}</button></div>`:`<button class="pick" data-coat="${esc(c.name)}">Choose code</button>`}</article>`;}).join('')}</div>`;
  open(`${f.name} × ${m.name}`,s,true);$('dlgNote').textContent=note||'';$('dlg').scrollTop=keep;
  // a glint on foals that show green genes, brighter the more of the goal's genes they match (only when the list first opens)
  if(!note&&top==null&&fx.on()){const N=needs(),of=N?N.filter(Boolean).length:0;
    if(of)fx.glint([...$('dlgIn').querySelectorAll('.card')].map(c=>[c,c.classList.contains('hit')?1:c.querySelectorAll('.code .need').length/of]).filter(([,k])=>k>0));}
}
function take(name,sex,chosen){
  const f=H(pick.F),m=H(pick.M);if(!f||!m||G.won)return;
  const s=score();if(G.bred===0){s.tries++;store.set(scoreKey(),s);}
  const g=chosen||drawFoal(possible(f.g,m.g),name,sex,Math.random);G.bred++;
  const h={id:G.herd.length,name:foalName(f.name,m.name,new Set(G.herd.map(h=>h.name))),g,sex,gen:1+Math.max(f.gen,m.gen),dam:f.id,sire:m.id,kids:[],shares:{},note:''};
  const goal=coatName(P.goal);if(P.healthy&&name===goal)h.vet=vetIssues(g).join(', ')||'clear';
  G.herd.push(h);f.kids.push(h.id);m.kids.push(h.id);
  if(matches(g,goal,P.healthy)){
    G.won={id:h.id,gen:h.gen};const pt=points(P,h.gen,inbredFoals(G.herd,h.id),outbred(G.herd,h.id)),r={points:pt.total,gen:h.gen,foals:G.bred,tries:s.tries,mods:modKey().slice(1)};
    if(!s.best||r.points>s.best.points){s.best=r;s.fresh=1;}else s.fresh=0;
    store.set(scoreKey(),s);save();render();won(true);sendTree();return;
  }
  save();render();juiceFoal(h);
  // Adding a foal closes the breeding window; the news shows in the bar at the bottom.
  const said=`${h.name} joined the herd: ${name} ${sex==='F'?'mare':'stallion'}.${h.vet?` Right color, but not healthy: ${h.vet}.`:''}`;
  if($('dlg').open)$('dlg').close();setTimeout(()=>{$('barMsg').textContent=said;},0);
}
// A horse joins the herd: a pop, then a sparkle if it has green genes (more the closer to the goal), or a soft
// wobble if it has neither green nor yellow ones. Nothing is told with hidden genetics.
function juiceFoal(h){
  const card=document.querySelector(`#herd [data-see="${h.id}"]`)?.closest('.card'),r=card?.getBoundingClientRect(),seenNow=r&&r.bottom>0&&r.top<innerHeight&&r.height>0;
  const at=seenNow?card:$('barMsg'),N=hidden(h)?null:needs(),t=tally(N,h.g),k=t.of?t.green/t.of:0;
  fx.fire('added',{el:at});
  if(t.green)fx.fire('green',{el:at,k});else if(N&&t.of&&!t.yellow)fx.fire('dud',{el:at});
}
function won(fresh=false){
  const w=H(G.won.id),s=score(),p=points(P,w.gen,inbredFoals(G.herd,w.id),outbred(G.herd,w.id)),m=MODS.filter(x=>on(x[0]));
  const less=[p.eg?`${50*p.eg} for ${pl(p.eg,'extra generation')}`:'',p.inbred?`${25*p.inbred} for ${pl(p.inbred,'inbred foal')}`:''].filter(Boolean).join(' and ');
  open('Goal reached',`<div class="win"><h2>You bred the goal horse</h2><div class="score"><p class="big">${p.total} points</p></div><p>${P.par*100} for the level${less?', less '+less:''}${p.bonus?`, plus ${p.bonus} for no inbreeding`:''}${m.length?', then '+m.map(x=>`×${x[2]} for ${x[1].toLowerCase()}`).join(' and '):''}.</p><p>${esc(w.name)}, generation ${w.gen}. ${pl(G.bred,'foal')}, ${s.tries===1?'1 try':s.tries+' tries'}.${s.fresh?' That is your best on this puzzle.':` Your best on this puzzle is ${s.best.points}.`}</p></div><div class="pic">${horseSVG(w.g,coatName(w.g),w.id)}</div><p id="postNote" aria-live="polite"></p><p id="questNote" aria-live="polite"></p><div class="row mt"><button data-act="post" id="bPost" hidden></button></div><div class="row mt"><button class="go" data-act="again">Try the same herd again</button>${ui.mode==='endless'?'<button data-act="new">New puzzle</button>':''}</div>`);
  drawPost();drawQuestNote();
  if(fresh)fx.win($('dlgIn').querySelector('.win'),{base:Math.round(p.base),total:p.total,times:times()});
}
function sheet(id){
    const h=H(id),mare=h.sex==='F',L=P.active;
  const link=i=>`<button class="link" data-see="${i}">${esc(H(i).name)}<small>${cap(seen(H(i)))}</small></button>`;
  const kids={};h.kids.forEach(k=>{const c=seen(H(k));kids[c]=(kids[c]||0)+1;});
  let s=`<div class="pic">${draw(h,seen(h))}</div><p><b>${cap(seen(h))}</b> ${mare?'mare':'stallion'}, ${h.gen?'generation '+h.gen:'starting herd'}.</p>`;
  if(h.vet&&h.vet!=='clear')s+=`<p>The right color, but not healthy enough for the goal: ${esc(h.vet)}.</p>`;
  if(h.dam!=null)s+=`<h3>Parents</h3><div class="row">${link(h.dam)}${link(h.sire)}</div>`;
  s+=`<h3>Foals so far</h3>`+(h.kids.length?`<div class="tags">${Object.entries(kids).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<span>${n} × ${c}</span>`).join('')}</div>${h.kids.length?`<div class="row">${h.kids.slice(-6).map(link).join('')}</div>${h.kids.length>6?'<p>These are the last 6.</p>':''}`:''}`:'<p>None yet.</p>');
  const sh=Object.entries(h.shares);if(hidden(h)&&sh.length)s+=`<h3>Known carrier</h3><ul>${sh.map(([c,n])=>`<li>${c}, seen with ${esc(n)}</li>`).join('')}</ul>`;
  if(!hidden(h))s+=`<h3>Genetic code</h3><div class="full">${L.map(l=>`<div${l>=COAT&&!isPlain(l,h.g[l])?' class="bad"':''}><small>${LOCI[l].name}</small><b>${geno(l,h.g[l])}</b></div>`).join('')}</div>`;
  else s+=`<h3>Genetic code</h3><p>Hidden genetics is on. The foals this horse could have are your clues.</p>`;
  s+=`<h3><label for="note">Your notes</label></h3><textarea id="note" placeholder="Such as: carries chestnut, maybe silver"></textarea>`;
  s+=`<div class="row mt">${G.won?'':`<button class="go" data-pick="${id}">Pick to breed</button>`}${h.gen?`<button data-gone="${id}">${h.gone?'Bring back':'Send away'}</button>`:''}</div>`;
  open(h.name,s);$('note').value=h.note;
  $('note').oninput=e=>{h.note=e.target.value;if(!h.gen){const k=know();k.notes[id]=h.note;store.set('know.'+key(),k);}save();};
}
function rules(){open('Rules',`<ul>
<li><b>Goal:</b> breed a foal with the goal's color and pattern. The shape and place of white patches don't count.</li>
<li><b>Pairing:</b> pick a mare and a stallion to see every foal they could have, then pick the ones you want. There is no limit, and looking is free.</li>
<li><b>Exact code:</b> ${P.random?'random codes is on, so you choose a foal\'s coat and sex, and its exact code falls by chance.':'choose a foal\'s coat, then its exact genetic code and sex. Nothing is left to chance.'}</li>
<li><b>Generations:</b> a foal is one generation past its later-generation parent, and the starting herd is 0. Foals can breed at once, and you can go back to older horses.</li>
<li><b>Levels:</b> the number of genes on the goal besides extension and agouti: none on beginner, 2 on easy, 4 on medium, 6 on hard, 8 on expert. Any gene counts, even one that doesn't change the coat's name. Each puzzle's par is what its genes take.</li>
<li><b>Points:</b> 100 for each generation of par. You lose 50 for each generation over par and 25 for each inbred foal you use (one whose parents share an ancestor, or where one parent descends from the other) that you bred from, or that is the goal. Inbred foals you never breed from cost nothing, and how many foals you breed doesn't matter.</li>
<li><b>No inbreeding, +50 for each generation of par:</b> when no horse comes up twice in the goal's family tree. Every puzzle has enough starting horses for it: 2 for a par of 1, 4 for 2, 8 for 3, 16 for 4.</li>
${MODS.map(([k,n,x,t])=>`<li><b>${n}, ×${x}:</b> ${t}</li>`).join('\n')}
<li><b>Several modifiers:</b> they multiply together, up to ×40.5.</li>
<li><b>Grey:</b> grey is dominant. Greys are born their base colour and whiten with age, so they're drawn part-way grey with the colour underneath still showing, unless Adult greys is on.</li>
<li><b>Reading a code:</b> in the goal's code, “any” means the second copy doesn't matter. A gene with no special copies is left out, and the full list is on the horse's page. Hidden lethal genes are in red.</li>
<li><b>Lost foals:</b> some pairs of copies can't live: two frame copies, two of most KIT white and splash variants, and two of a hidden lethal health gene. Carriers look healthy, and relatives often carry the same one. The list names what a pair could lose, and those foals can't be picked.</li>
${P.healthy?`<li><b>A healthy goal:</b> the goal foal must carry no hidden health gene and have no condition a vet would treat, such as two silver copies, which cause an eye disorder.</li>`:''}
<li><b>Daily:</b> ${words.daily}</li>
<li><b>Best try:</b> your most points on a puzzle count, with any modifiers. Your notes on the starting herd stay when you start over.</li>
<li><b>Par:</b> the fewest generations that can reach the goal at all, worked out by a computer that sees every gene. The foal count is the fewest it found.</li></ul>
<h3>Genes in this puzzle</h3><div class="tags">${P.active.map(l=>`<span>${LOCI[l].name}: ${[...new Set(P.pool.flatMap(h=>h.g[l]).concat(P.goal[l],LOCI[l].p))].filter(i=>i>=0).sort((a,b)=>a-b).map(i=>LOCI[l].al[i]).join(', ')}</span>`).join('')}</div><p>Other genes stay out of it, so what you see is what these make. A smoky black is named for you here, though in life it can look plain black.</p>`);}
function again(){fresh();save();$('dlg').close();render();scrollTo(0,0);}
function another(){const n=BANK[ui.level].length,d=dailyIndex(ui.level,onDay);let i;do i=Math.floor(Math.random()*n);while(n>2&&(i===ui.endless[ui.level]||i===d));ui.endless[ui.level]=i;saveUi();if($('dlg').open)$('dlg').close();load();scrollTo(0,0);}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)fx.fire('tap',{el:b});},true); // a small pop on every press
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mod){ui.mods={...ui.mods,[d.mod]:!on(d.mod)};saveUi();load();$('mods').querySelector(`[data-mod=${d.mod}]`).focus({preventScroll:true});return;}
  if(d.pick!=null){const h=H(+d.pick);pick[h.sex]=pick[h.sex]===h.id&&!b.closest('dialog')?null:h.id;if(b.closest('dialog'))$('dlg').close();else{marks();bar();}}
  else if(d.see!=null)sheet(+d.see);
  
  else if(d.gone!=null){const h=H(+d.gone);h.gone=!h.gone;if(pick[h.sex]===h.id)pick[h.sex]=null;save();$('dlg').close();render();}
  else if(d.win)winFoal(d.win);
  else if(d.foal)take(d.foal,d.sex); else if(d.coat){listTop=$('dlg').scrollTop;pickCode(d.coat);}
  else if(d.gene!=null){const y=$('dlg').scrollTop;made.g[+d.gene]=d.count.split(',').map(Number);drawCode();$('dlg').scrollTop=y;$('dlgIn').querySelector(`[data-gene="${d.gene}"][data-count="${d.count}"]`).focus({preventScroll:true});}
  else if(d.add)take(made.name,d.add,forSex(made.g,d.add));
  else if(d.act==='back')choose('',listTop);
  else if(d.act==='post')sendTree(true); else if(d.act==='again')again(); else if(d.act==='new')another(); else if(d.act==='close')$('dlg').close();
});
$('bSee').onclick=()=>G.won?won():choose();$('bRules').onclick=rules;$('bClose').onclick=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>render());
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close();});
let armed=0;$('bAgain').onclick=e=>{if(G.bred&&!G.won&&Date.now()-armed>4000){armed=Date.now();e.target.textContent='Tap again to start over';setTimeout(()=>{$('bAgain').textContent='Start over'},4000);return;}armed=0;$('bAgain').textContent='Start over';again();};
$('bNew').onclick=another;$('bStart').onclick=()=>{ui.last=settings();saveUi();setting=false;render();scrollTo(0,0);};
$('bResume').onclick=()=>{Object.assign(ui,ui.last);saveUi();load();setting=false;render();scrollTo(0,0);};$('bSettings').onclick=()=>{setting=true;render();scrollTo(0,0);};$('bHidden').onclick=()=>{showHidden=!showHidden;render();};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ui.mode==='daily'&&onDay!==today()&&!$('dlg').open)load();else if(!document.hidden&&G)getScores();});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="http"]');if(a){e.preventDefault();openLink(a.href);}});

// ---- Posting the family tree. The server plays the game again from its foals, draws the tree and has the bot post it.
let post=''; // '', 'busy', 'posted', or why it wasn't posted
const WHY={
  'not-best':'This one didn\'t beat your best on this puzzle, so it wasn\'t posted.',
  permission:'The bot couldn\'t post in this channel. It needs to see the channel, send messages and attach files.',
  'no-server':'Family trees can only be posted when the game is opened in a server\'s channel.',
  closed:'Discord says this game has closed. Open it again from the channel, then post from here.',
  discord:'Discord didn\'t take the picture just now.',
  offline:'The family tree couldn\'t be sent. Check your connection.',
  'signed-out':'You\'ve been signed out. Close the game and open it again, then post from here.'};
function drawPost(){
  const n=$('postNote'),b=$('bPost');if(!n||!b||!G.won)return;const p=G.won.posted?'posted':post;
  n.textContent=p==='busy'?words.busy:p==='posted'?'Your family tree is posted in the channel.':WHY[p]||words[p]||'';
  b.hidden=p==='busy'||p==='posted';b.textContent=!p||p==='not-best'?words.post:words.again;
}
async function sendTree(force=false){
  if(post==='busy'||!G.won||G.won.posted)return;const game=G,at=gameKey();post='busy';drawPost();
  const r=await finish({level:P.level,index:P.index,mods:P.mods,day:ui.mode==='daily'?game.day:null,force,
    foals:game.herd.filter(h=>h.dam!=null).map(h=>[h.dam,h.sire,h.sex,encode(h.g)])});
  getScores(true);if(r.posted)game.won.posted=true;
  if(r.quests?.length){game.won.quests=r.quests;if(G===game){save();drawQuestNote();fx.fire('quest',{el:$('questNote')});}else if(at!==gameKey())store.set(at,game);}
  if(G!==game){if(r.posted&&at!==gameKey())store.set(at,game);return;} // they've moved on to another puzzle
  post=r.posted?'posted':r.why;if(r.posted)save();drawPost();
}

// ---- Today's scores: everyone plays the same daily puzzle in their own time, and sees how the others did.
let scores=null,board=null,asked=0;
async function getScores(now){if(!now&&Date.now()-asked<20000)return drawScores();asked=Date.now();const[a,b]=await Promise.all([scoresToday(),boardAll()]);scores=a||scores;board=b||board;drawScores();}
// The side quest a win just did, shown in the win window.
function drawQuestNote(){const n=$('questNote');if(!n||!G.won)return;const me=scores?.me,t=id=>me?.quests.find(q=>q.id===id)?.text||id,q=G.won.quests||[];
  n.textContent=q.length?`Side quest${q.length>1?'s':''} done: ${q.map(t).join(', ')}.`:'';}
function drawScores(){
  drawExtra();drawBoard();
  const el=$('scores');el.hidden=ui.mode!=='daily'||!scores||scores.day!==onDay;if(el.hidden)return;
  const a=scores.scores[ui.level]||[];$('scoresT').textContent=a.length?`Today's scores: ${a.length} finished`:'Today\'s scores: nobody yet';
  $('scoresL').innerHTML=a.map(s=>`<li><div><b>${esc(s.name)}${s.you?' (you)':''}</b><span>${s.points}</span></div><small>${pl(s.gen,'generation')}, ${pl(s.foals,'foal')}</small></li>`).join('')||'<li><small>Finish the puzzle to be the first.</small></li>';
}

// Your daily streak in this server and today's side quests, small, under the summary line. Badges only: no score.
function drawExtra(){
  const el=$('extra'),me=scores?.me;el.hidden=!me;if(!me)return;const s=me.streak;
  $('streak').textContent=s.days?`Daily streak: ${pl(s.days,'day')}${s.freeze?' · a freeze is ready this week':' · this week\'s freeze is used'}`:'Daily streak: a daily win starts one';
  $('quests').innerHTML=me.quests.map(q=>`<span class="q${q.done?' done':''}">${q.done?'<b aria-label="done">✓</b> ':''}${esc(q.text)}</span>`).join('');
}
// The all-time board for this server: points from every daily, summed, for the current puzzles.
const overText=o=>o==null?'':o===0?'best at par':`best ${o} over par`;
function drawBoard(){
  const el=$('board');el.hidden=!board;if(!board)return;
  $('boardT').textContent=board.players?`Server board: ${pl(board.players,'player')}`:'Server board: nobody yet';
  const li=r=>`<li${r.you?' class="you"':''}><div><b>${r.rank}. ${esc(r.name)}${r.you?' (you)':''}</b><span>${r.points}</span></div><small>${[pl(r.wins,'win'),overText(r.over),r.streak?pl(r.streak,'day')+' streak':''].filter(Boolean).join(' · ')}</small></li>`;
  $('boardL').innerHTML=(board.rows.map(li).join('')+(board.you?'<li class="gapline" aria-hidden="true">…</li>'+li(board.you):''))||'<li><small>Win a daily puzzle to be on it.</small></li>';
}

// ---- Start
async function start(){
  $('gate').hidden=false;$('game').hidden=true;$('gateBtn').hidden=true;$('gateMsg').textContent='Opening the stable…';
  try{await connect(note=>{$('saveNote').hidden=!note;});}
  catch(e){$('gateMsg').textContent=e.say||'The game couldn\'t start. Try again in a moment.';$('gateBtn').hidden=!!e.final;if(!e.say)console.error(e);return;}
  Object.assign(ui,store.get('ui')||{});fx.mode(ui.fx);if(!Object.hasOwn(LEVELS,ui.level))ui.level='beginner'; /* a level that's gone */$('gate').hidden=true;$('game').hidden=false;load();if(G.bred&&!G.won){setting=false;render();} /* a game under way opens straight to it */
}
$('gateBtn').onclick=start;
start();
