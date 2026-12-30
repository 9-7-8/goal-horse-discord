// One small JSON file per player: saved games, notes and best scores.
import fs from 'node:fs/promises';
import path from 'node:path';
// Keys for hard are still taken (the level is out for now): a page left open from before would otherwise be refused
// on every save. The game no longer reads them.
// Save names: ui, or game/score/know + (a score's puzzle-bank tag) + level + number + the modifier letters in MODS order.
const LIMIT=1_500_000,KEY=/^(ui|(game|score|know)\.([0-9a-z]{1,8}\.)?(beginner|easy|medium|hard|expert)\.\d{1,4}(\.r?h?d?a?w?x?)?)$/;

function store(dir){
  const cache=new Map(),busy=new Map();
  const file=id=>{if(!/^[\w-]{1,40}$/.test(id))throw Error('bad player id');return path.join(dir,'players',id+'.json');};
  async function read(id){
    if(cache.has(id))return cache.get(id);
    let u={state:{},best:{}};
    try{u={...u,...JSON.parse(await fs.readFile(file(id),'utf8'))};}
    catch(e){if(e.code!=='ENOENT'){ // keep a file that can't be read instead of writing over it
      if(!(e instanceof SyntaxError))throw e;await fs.rename(file(id),file(id)+'.broken-'+Date.now());}}
    if(!cache.has(id))cache.set(id,u);return cache.get(id);
  }
  const write=(id,u)=>save(file(id),u);
  async function save(f,o){
    const tmp=f+'.new';await fs.mkdir(path.dirname(f),{recursive:true});await fs.writeFile(tmp,JSON.stringify(o));
    for(let i=0;;i++)try{await fs.rename(tmp,f);return;}catch(e){if(i>5||!['EPERM','EBUSY','EACCES'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,60*(i+1)));} // Windows can hold a file for a moment
  }
  // Changes to one player happen one after another.
  function change(id,fn){
    const run=(busy.get(id)||Promise.resolve()).catch(()=>{}).then(async()=>{const u=await read(id),r=await fn(u);await write(id,u);return r;});
    busy.set(id,run);run.catch(()=>{}).finally(()=>{if(busy.get(id)===run)busy.delete(id);});return run;
  }
  // Who finished each daily puzzle, kept for each Discord server by itself.
  const boards=new Map();let boardLine=Promise.resolve();
  const boardFile=(guild,day)=>{if(!/^\d{1,25}$/.test(guild)||!Number.isInteger(day))throw Error('bad board');return path.join(dir,'days',guild,day+'.json');};
  async function board(guild,day){
    const f=boardFile(guild,day);if(boards.has(f))return boards.get(f);let b={};
    try{b=JSON.parse(await fs.readFile(f,'utf8'));}catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e;}
    if(!boards.has(f)){if(boards.size>50)boards.delete(boards.keys().next().value);boards.set(f,b);}return boards.get(f);
  }
  // Each player's best on that day's puzzle counts.
  function enter(guild,day,level,id,score){
    const run=boardLine.catch(()=>{}).then(async()=>{const b=await board(guild,day),l=b[level]??={};if(l[id]&&l[id].bank===score.bank&&l[id].points>=score.points)return;l[id]=score;
      await save(boardFile(guild,day),b);history.get(guild)?.set(day,b);sums.delete(guild);});
    boardLine=run;run.catch(()=>{});return run;
  }
  // Every day's board for a server, read from disk once, then kept up to date by enter.
  const history=new Map(),sums=new Map();
  async function days(guild){
    boardFile(guild,0);if(history.has(guild))return history.get(guild);const m=new Map();
    let names=[];try{names=await fs.readdir(path.join(dir,'days',guild));}catch(e){if(e.code!=='ENOENT')throw e;}
    for(const f of names){const d=/^(\d{1,7})\.json$/.exec(f);if(d)m.set(+d[1],await board(guild,+d[1]));}
    if(!history.has(guild))history.set(guild,m);return history.get(guild);
  }
  // A summary of all of a server's days (the all-time board), worked out by sum(days) and kept until the next entry
  // or until key (the day) changes.
  async function allTime(guild,key,sum){
    const c=sums.get(guild);if(c&&c.key===key)return c.v;
    const v=sum(await days(guild));sums.set(guild,{key,v});return v;
  }
  return{
    read,change,board,enter,days,allTime,
    states:async id=>Object.fromEntries(Object.entries((await read(id)).state).map(([k,x])=>[k,x.v])),
    putStates:(id,obj)=>change(id,u=>{
      const now=Date.now();
      for(const[k,v]of Object.entries(obj)){if(!KEY.test(k))throw Object.assign(Error('unknown key'),{bad:true});if(v===null)delete u.state[k];else u.state[k]={v,t:now,n:JSON.stringify(v).length};}
      // Over the limit, the oldest saved games go first. Scores and notes stay.
      let size=Object.values(u.state).reduce((a,x)=>a+x.n,0);
      for(const[k,x]of Object.entries(u.state).filter(([k])=>k.startsWith('game.')).sort((a,b)=>a[1].t-b[1].t)){if(size<=LIMIT||x.t===now)break;size-=x.n;delete u.state[k];}
    }),
    settled:()=>Promise.allSettled([...busy.values(),boardLine])
  };
}
export{store,LIMIT};
