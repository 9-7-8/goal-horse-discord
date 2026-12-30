import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
import {BANK_ID,BANK,replay,cleanNames,dailyIndex,LEVELS,MODS,pl,cap} from '../shared/puzzle.js';
import {questsFor,questText,questsDone,streakOf} from '../shared/quests.js';
import {signed,keyFrom} from './discord.js';
import {treePNG} from './picture.js';

// The game's slash command; OLD_COMMANDS are earlier names, taken down at start and still answered meanwhile.
const COMMAND={name:'steedle',type:1,description:'Open Steedle, the horse breeding puzzle',integration_types:[0],contexts:[0]},OLD_COMMANDS=['goalhorse'];
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const WEEK=7*864e5;

// The puzzle's day turns at midnight in one time zone, so everyone shares the same daily.
function dayIn(tz,now=Date.now()){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,+x.value]));
  return{day:Date.UTC(p.year,p.month-1,p.day)/864e5,left:864e5-(p.hour*3600+p.minute*60+p.second)*1000};
}
// The all-time board: each player's daily bests from this puzzle bank, summed over every day. Ranked by points.
// over: the fewest generations over par in any win (0 is at par). Names are the newest a player played under.
function sumDays(today){return m=>{const by=new Map();
  for(const[day,b]of m)for(const l of Object.keys(LEVELS))for(const[p,s]of Object.entries(b[l]||{})){if(s.bank!==BANK_ID)continue;
    const r=by.get(p)||{id:p,name:s.name,points:0,wins:0,over:null,days:new Set(),at:-1};by.set(p,r);
    r.points+=s.points;r.wins++;r.days.add(day);if((s.at||0)>=r.at){r.at=s.at||0;r.name=s.name;}
    const par=BANK[l][dailyIndex(l,day)]?.r;if(par&&Number.isInteger(s.gen)&&(r.over==null||s.gen-par<r.over))r.over=Math.max(0,s.gen-par);}
  return[...by.values()].map(r=>({id:r.id,name:r.name,points:r.points,wins:r.wins,over:r.over,streak:streakOf(r.days,today).days}))
    .sort((a,c)=>c.points-a.points||c.wins-a.wins||a.name.localeCompare(c.name));};}
const dayName=d=>new Date(d*864e5).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'});

function app(cfg,{discord,store,log=console.log,now=Date.now}){
  const key=keyFrom(cfg.publicKey),signer=createHash('sha256').update('goal-horse session '+(cfg.clientSecret||cfg.devKey||'')).digest();
  const mac=s=>createHmac('sha256',signer).update(s).digest('base64url');
  // The pass says who is playing and in which Discord server, so scores can't end up in another one.
  const pass=(u,guild)=>{const s=[u.id,guild||'',now()+WEEK].join('.');return s+'.'+mac(s);};
  const player=req=>{
    const[id,guild,until,m]=(req.headers.authorization||'').replace(/^Bearer /,'').split('.');if(!m)return null;
    const a=Buffer.from(m),b=Buffer.from(mac([id,guild,until].join('.')));return a.length===b.length&&timingSafeEqual(a,b)&&+until>now()?{id,guild:guild||null}:null;
  };
  // Files are read once at the start, so nothing outside the web folder can be asked for.
  const files=new Map();
  for(const f of fs.readdirSync(cfg.web,{recursive:true})){const p=path.join(cfg.web,f);if(!fs.statSync(p).isFile())continue;const body=fs.readFileSync(p);files.set('/'+String(f).replaceAll('\\','/'),{body,type:TYPES[path.extname(f)]||'application/octet-stream',tag:'"'+createHash('sha1').update(body).digest('base64url')+'"'});}
  const recent=new Map(),slow=(id,n,ms)=>{const t=now(),a=(recent.get(id)||[]).filter(x=>x>t-ms);if(a.length>=n)return true;a.push(t);recent.set(id,a);return false;};

  const read=(req,max)=>new Promise((ok,no)=>{const a=[];let n=0;req.on('data',c=>{n+=c.length;if(n>max){no(Object.assign(Error('too big'),{status:413}));req.pause();}else a.push(c);});req.on('end',()=>ok(Buffer.concat(a)));req.on('error',no);});
  const send=(res,status,o,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(o));};
  const body=async(req,max)=>{let o;try{o=JSON.parse(await read(req,max));}catch(e){throw e.status?e:Object.assign(Error('not JSON'),{status:400});}if(!o||typeof o!=='object'||Array.isArray(o))throw Object.assign(Error('not an object'),{status:400});return o;};

  async function interaction(req,res){
    const raw=await read(req,100_000);
    if(!signed(key,req.headers,raw))return send(res,401,{error:'bad signature'});
    const i=JSON.parse(raw);
    if(i.type===1)return send(res,200,{type:1});                                              // Discord checking that we're here
    if((i.type===2&&(i.data?.name===COMMAND.name||OLD_COMMANDS.includes(i.data?.name)))||(i.type===3&&i.data?.custom_id==='play'))return send(res,200,{type:12}); // open the game
    return send(res,200,{type:4,data:{content:'That one is not part of this game.',flags:64}});
  }
  // Each server's members, asked of Discord at most every 6 hours (every 5 minutes after a failure). A player's
  // game gets everyone's names but their own, so the starting herd always has someone else in it.
  const people=new Map();
  async function namesFor(guild,me){
    if(!guild||!discord.memberNames)return[];
    let c=people.get(guild);
    if(!c||now()>=c.until){let list=c?.list||[],ok=true;
      try{list=await discord.memberNames(guild);}catch(e){ok=false;log('member list: '+e.message);}
      people.set(guild,c={list,until:now()+(ok?6*3600e3:5*60e3)});}
    return cleanNames(c.list.filter(m=>m.id!==me).map(m=>m.name));
  }
  async function session(req,res){
    const b=await body(req,4000);let u,guild=null;
    if(cfg.dev){u={id:'dev',name:'Tester'};guild='0';}
    else{
      if(typeof b.code!=='string'||b.code.length>200)return send(res,400,{error:'no code'});
      u=await discord.whoIs(b.code);
      let i=null;for(let t=0;t<3&&!i?.users.includes(u.id);t++){if(t)await new Promise(r=>setTimeout(r,cfg.retryMs??1000));i=await discord.instance(b.instanceId);} // Discord can list a new player a moment late
      if(!i||!i.users.includes(u.id))return send(res,403,{error:'not in this game'});
      guild=i.guild;
    }
    await store.change(u.id,x=>{x.name=u.name;});
    send(res,200,{pass:pass(u,guild),name:u.name,names:await namesFor(guild,u.id),...dayIn(cfg.timeZone,now()),state:await store.states(u.id)});
  }
  async function standings({id,guild},res){
    const{day}=dayIn(cfg.timeZone,now()),b=guild?await store.board(guild,day):{};
    const out={day,scores:Object.fromEntries(Object.keys(LEVELS).map(l=>[l,Object.entries(b[l]||{}).filter(([,s])=>s.bank===BANK_ID).map(([p,s])=>({name:s.name,points:s.points,gen:s.gen,foals:s.foals,at:s.at,you:p===id})).sort((a,c)=>c.points-a.points||a.at-c.at)]))};
    // Your daily streak in this server and today's side quests (badges, never part of a score).
    if(guild){const u=await store.read(id),q=u.quests?.[guild];
      out.me={streak:streakOf(u.daily?.[guild]||[],day),quests:questsFor(day).map(k=>({id:k,text:questText(k),done:!!(q&&q.day===day&&q.done.includes(k))}))};}
    send(res,200,out);
  }
  async function allTime({id,guild},res){
    const{day}=dayIn(cfg.timeZone,now());if(!guild)return send(res,200,{day,players:0,rows:[],you:null});
    const all=await store.allTime(guild,day,sumDays(day)),row=(r,i)=>({rank:i+1,name:r.name,points:r.points,wins:r.wins,over:r.over,streak:r.streak,you:r.id===id});
    const me=all.findIndex(r=>r.id===id);
    send(res,200,{day,players:all.length,rows:all.slice(0,10).map(row),you:me>=10?row(all[me],me):null});
  }
  async function finish({id,guild},req,res){
    if(slow(id,12,60_000))return send(res,429,{error:'slow down'});
    const b=await body(req,400_000),game=replay(b,await namesFor(guild,id)),{P,winner,points,foals}=game,today=dayIn(cfg.timeZone,now()).day;
    const daily=Number.isInteger(b.day)&&b.day<=today&&b.day>=today-1&&dailyIndex(P.level,b.day)===P.index;
    const name=(daily?'Daily puzzle, ':'Endless puzzle, ')+LEVELS[P.level][0].toLowerCase()+(daily?', '+dayName(b.day):'');
    const out=await store.change(id,async u=>{
      const k=daily?`day.${b.day}.${P.level}`:P.level+'.'+P.index,old=u.best[k]?.bank===BANK_ID?u.best[k]:null,better=!old||points.total>old.points,r={points:points.total,better,posted:false};
      if(better)u.best[k]={points:points.total,gen:winner.gen,foals,mods:P.mods,at:now(),bank:BANK_ID};
      if(daily&&guild)await store.enter(guild,b.day,P.level,id,{name:u.name||'Player',points:points.total,gen:winner.gen,foals,mods:P.mods,at:now(),bank:BANK_ID});
      // The streak (days with a daily win, per server) and today's side quests. Neither touches the points.
      if(guild){
        if(daily){const a=(u.daily??={})[guild]??=[];if(!a.includes(b.day)){a.push(b.day);a.sort((x,y)=>x-y);if(a.length>400)a.splice(0,a.length-400);}}
        const was=u.quests?.[guild],q=was&&was.day===today?was:{day:today,done:[]};
        r.quests=questsDone(game,today).filter(k=>!q.done.includes(k));q.done.push(...r.quests);(u.quests??={})[guild]=q;
      }
      let channel='dev';
      if(!cfg.dev){
        let i;try{i=await discord.instance(b.instanceId);}catch(e){log(e.message);return{...r,why:'discord'};}
        if(!i||!i.users.includes(id))return{...r,why:'closed'};
        if(!i.guild||!i.channel)return{...r,why:'no-server'};channel=i.channel;
      }
      const png=await treePNG(game,{puzzleName:name},cfg.assets),coat=game.goal,mods=MODS.filter(m=>P.mods.includes(m[0])).map(m=>`${m[1]} ×${m[2]}`).join(', ');
      const who=cfg.dev?'Tester':`<@${id}>`;
      const message={content:`${who} bred the goal horse, a **${coat}**, for **${points.total} points**.\n${name}: ${pl(winner.gen,'generation')} (par ${P.par}), ${pl(foals,'foal')} bred.${mods?' '+mods+'.':''}`,
        components:[{type:1,components:[{type:2,style:1,label:'Play',custom_id:'play'}]}]};
      // Today's puzzle is the same for everyone, so its picture stays covered until someone taps it.
      const file=(daily?'SPOILER_':'')+'family-tree.png',alt=`Family tree of ${winner.name}, a ${coat} ${winner.sex==='F'?'mare':'stallion'}, over ${pl(winner.gen,'generation')}.`;
      try{await discord.postPicture(channel,message,png,file,alt);return{...r,posted:true};}
      catch(e){log(e.message);return{...r,why:e.status===403||e.status===404?'permission':'discord'};}
    });
    send(res,200,out);
  }

  const server=http.createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://x'),p=url.pathname.replace(/^\/\.proxy(?=\/)/,'');
      if(req.method==='GET'||req.method==='HEAD'){
        if(p==='/healthz')return send(res,200,{ok:true});
        if(p==='/api/config')return send(res,200,{appId:cfg.appId,dev:!!cfg.dev});
        if(p==='/api/day')return send(res,200,dayIn(cfg.timeZone,now()));
        if(p==='/api/today'){const who=player(req);return who?await standings(who,res):send(res,401,{error:'signed out'});}
        if(p==='/api/board'){const who=player(req);return who?await allTime(who,res):send(res,401,{error:'signed out'});}
        const f=files.get(p==='/'?'/index.html':p);if(!f)return send(res,404,{error:'not here'});
        const h={'Content-Type':f.type,'Cache-Control':p.startsWith('/fonts/')?'public, max-age=604800':'no-cache',ETag:f.tag,'X-Content-Type-Options':'nosniff'};
        if(req.headers['if-none-match']===f.tag){res.writeHead(304,h);return res.end();}
        res.writeHead(200,{...h,'Content-Length':f.body.length});return res.end(req.method==='HEAD'?undefined:f.body);
      }
      if(req.method==='POST'&&p==='/interactions')return await interaction(req,res);
      if(req.method==='POST'&&p==='/api/session')return await session(req,res);
      if(p==='/api/state'||p==='/api/finish'){
        const who=player(req);if(!who)return send(res,401,{error:'signed out'});
        if(req.method==='PUT'&&p==='/api/state'){await store.putStates(who.id,await body(req,1_200_000));return send(res,200,{ok:true});}
        if(req.method==='POST'&&p==='/api/finish')return await finish(who,req,res);
      }
      send(res,404,{error:'not here'});
    }catch(e){
      const status=e.bad?400:['DiscordError','TimeoutError'].includes(e.name)||e.message==='fetch failed'?502:e.status||500;
      if(status>=500)log(`${req.method} ${req.url.split('?')[0]}: ${status===500?e.stack:e.message}`);
      if(!res.headersSent)send(res,status,{error:status===500?'something went wrong':e.message},status===413?{Connection:'close'}:{});
    }
  });
  server.requestTimeout=30_000;
  return server;
}
export{app,COMMAND,OLD_COMMANDS,dayIn};
