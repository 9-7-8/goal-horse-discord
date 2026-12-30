// Signing in through Discord, and keeping saved games on our server.
import {DiscordSDK} from '@discord/embedded-app-sdk';
const inDiscord=new URLSearchParams(location.search).has('frame_id'),base=inDiscord?'/.proxy':'';
let sdk=null,pass='',mem={},names=[],clock={day:0,ends:Infinity},tell=()=>{};
const say=(m,final)=>Object.assign(Error(m),{say:m,final});
const api=(path,o={})=>fetch(base+path,{...o,headers:{...(o.body?{'Content-Type':'application/json'}:{}),...(pass?{Authorization:'Bearer '+pass}:{})}});

const setClock=d=>{clock={day:d.day,ends:Date.now()+d.left};};
const today=()=>{const over=Date.now()-clock.ends;return over<0?clock.day:clock.day+1+Math.floor(over/864e5);};

// Reads answer from memory at once. Writes go to the server together, a moment later.
let dirty=new Set(),timer=0,sending=false,fails=0;
const store={get:k=>mem[k]==null?null:structuredClone(mem[k]),set(k,v){mem[k]=structuredClone(v);dirty.add(k);plan(500);}};
const plan=ms=>{if(!timer)timer=setTimeout(()=>{timer=0;flush();},ms);};
async function flush(last){
  if(!dirty.size||!pass||(sending&&!last))return;
  const keys=[...dirty],body=JSON.stringify(Object.fromEntries(keys.map(k=>[k,mem[k]])));dirty.clear();sending=true;
  let ok=false,gone=false;
  try{const r=await api('/api/state',{method:'PUT',body,keepalive:!!last&&body.length<60000});ok=r.ok;gone=r.status===401;}catch{}
  sending=false;
  if(ok){fails=0;tell(false);if(dirty.size)plan(500);}
  else{keys.forEach(k=>dirty.add(k));tell(true);if(!gone)plan(Math.min(30000,2000*2**fails++));}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush(true);});
addEventListener('pagehide',()=>flush(true));

async function connect(onSaveTrouble){
  tell=onSaveTrouble;
  const cfg=await(await api('/api/config')).json();let body={};
  if(!cfg.dev){
    if(!inDiscord)throw say('This game opens inside Discord. In your server, type /steedle.',true);
    if(!sdk){sdk=new DiscordSDK(cfg.appId);await sdk.ready();}
    let code;try{({code}=await sdk.commands.authorize({client_id:cfg.appId,response_type:'code',state:'',prompt:'none',scope:['identify']}));}
    catch{throw say('The game needs your Discord name to keep your scores. Allow it to start playing.');}
    body={code,instanceId:sdk.instanceId};
  }
  const r=await api('/api/session',{method:'POST',body:JSON.stringify(body)});
  if(r.status===403)throw say('Discord didn\'t list you in this game. Close it and open it again.');
  if(!r.ok)throw say('Signing in didn\'t work. Try again in a moment.');
  const s=await r.json();pass=s.pass;mem=s.state;names=Array.isArray(s.names)?s.names:[];setClock(s);
}
async function finish(game){
  try{
    const r=await api('/api/finish',{method:'POST',body:JSON.stringify({...game,instanceId:sdk?.instanceId})});
    if(r.status===401)return{posted:false,why:'signed-out'};if(!r.ok)return{posted:false,why:r.status===429||r.status>=500?'discord':'offline'};
    return await r.json();
  }catch{return{posted:false,why:'offline'};}
}
const scoresToday=async()=>{try{const r=await api('/api/today');return r.ok?await r.json():null;}catch{return null;}};
const boardAll=async()=>{try{const r=await api('/api/board');return r.ok?await r.json():null;}catch{return null;}}; // the server's all-time board
const openLink=url=>{if(sdk)sdk.commands.openExternalLink({url}).catch(()=>{});else open(url,'_blank','noopener');};
// How the page talks about the picture. link-site.js has the GitHub Pages wording.
const words={post:'Post the family tree',again:'Try posting again',busy:'Posting your family tree to the channel…',
  daily:'everyone gets the same puzzle until midnight and plays it whenever they like. Your best today shows in today\'s scores, and your family tree is posted when you beat it.'};
const people=()=>names; // the server's member names, for the starting horses
export{store,today,connect,finish,scoresToday,boardAll,openLink,words,people};
