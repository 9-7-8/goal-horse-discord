// The daily extras both sides share: which genes a foal has "green" (matching the goal), the day's side quests,
// and the daily streak. None of it ever changes a score.
import {LOCI,COAT,info,coatName,mulberry} from './engine.js';

// At each gene the goal pins down, the pairs (of the copies in this puzzle) that keep the goal's coat. null where any
// pair would do, or where the gene isn't a coat gene in play. The page colours these green.
const pk=p=>p.slice().sort((a,b)=>a-b).join();
function greens(P){const nm=coatName(P.goal);
  return LOCI.map((L,l)=>{if(l>=COAT||!P.active.includes(l))return null;if(L.x)return new Set([pk(P.goal[l])]);
    const al=[...new Set(P.pool.flatMap(h=>h.g[l]).concat(P.goal[l]))].filter(i=>i>=0).sort((a,b)=>a-b),ok=new Set();
    for(const i of al)for(const j of al)if(i<=j){const g=P.goal.slice();g[l]=[i,j];if(!info(l,[i,j]).lost&&coatName(g)===nm)ok.add(pk([i,j]));}
    return ok.size&&ok.size<al.length*(al.length+1)/2?ok:null;});}
// Alleles every green pair has: shown yellow when the pair as a whole is wrong.
const wants=(N,l)=>{const ok=N&&N[l];if(!ok)return new Set();const ps=[...ok].map(k=>k.split(',').map(Number));return new Set(ps[0].filter(a=>ps.every(q=>q.includes(a))));};
// How a foal's code reads against the goal: green genes, yellow genes, and how many genes can be green at all.
function tally(N,g){let green=0,yellow=0,of=0;if(!N)return{green,yellow,of};
  N.forEach((s,l)=>{if(!s)return;of++;if(s.has(pk(g[l])))green++;else if(g[l].some(a=>wants(N,l).has(a)))yellow++;});return{green,yellow,of};}

// Side quests: three a day, the same for everyone (picked by the day). Badges only: never part of the score.
// Each check gets the finished game as the server plays it again (replay in puzzle.js).
const QUESTS=[
  ['outbred','Win with no inbreeding',g=>g.points.bonus>0],
  ['par','Win at par',g=>g.winner.gen<=g.P.par],
  ['mod','Win with a modifier on',g=>g.P.mods.length>0],
  ['decoys','Win beginner with Decoys',g=>g.P.level==='beginner'&&g.P.mods.includes('x')],
  ['green3','Breed a foal with 3 green genes',g=>{const N=greens(g.P);return g.herd.some(h=>h.dam!=null&&tally(N,h.g).green>=3);}],
  ['hidden','Win with hidden genetics',g=>g.P.hidden],
  ['random','Win with random codes',g=>g.P.random],
  ['harder','Win easy or harder',g=>g.P.level!=='beginner']];
function questsFor(day){const r=mulberry(day*7919+17),a=QUESTS.map(q=>q[0]);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,3);}
const questText=id=>QUESTS.find(q=>q[0]===id)?.[1]||id;
// Which of the day's quests this game does.
const questsDone=(game,day)=>questsFor(day).filter(id=>{try{return!!QUESTS.find(q=>q[0]===id)[2](game);}catch{return false;}});

// The daily streak: days in a row with at least one daily win. One missed day a week (weeks start on Monday) is
// bridged by a free freeze. Today not played yet doesn't end it. No penalties: a streak that ends just starts again.
const weekOf=d=>Math.floor((d+3)/7); // day 0 (1970-01-01) was a Thursday
function streakOf(days,today){
  const has=new Set(days),used=new Set();let n=0,d=has.has(today)?today:today-1;
  for(;;){if(has.has(d)){n++;d--;continue;}
    if((n||d===today-1)&&!used.has(weekOf(d))&&has.has(d-1)){used.add(weekOf(d));d--;continue;} // one missed day, bridged
    break;}
  return{days:n,freeze:!used.has(weekOf(today))}; // freeze: this week's is still free
}
export{greens,wants,tally,QUESTS,questsFor,questText,questsDone,streakOf,weekOf};
