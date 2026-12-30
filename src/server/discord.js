// The few Discord calls the game needs. Nothing here logs a secret.
import {createPublicKey,verify} from 'node:crypto';
const API='https://discord.com/api/v10';
const wait=ms=>new Promise(r=>setTimeout(r,ms));

function keyFrom(hex){
  if(!/^[0-9a-f]{64}$/i.test(hex||''))return null;
  return createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from(hex,'hex')]),format:'der',type:'spki'});
}
// Discord signs every slash command it sends; anything unsigned is turned away.
function signed(key,headers,body){
  const sig=headers['x-signature-ed25519'],ts=headers['x-signature-timestamp'];
  if(!key||!/^[0-9a-f]{128}$/i.test(sig||'')||!ts)return false;
  return verify(null,Buffer.concat([Buffer.from(ts),body]),key,Buffer.from(sig,'hex'));
}

class DiscordError extends Error{constructor(what,status,code){super(`${what}: Discord answered ${status}${code?' (code '+code+')':''}`);this.name='DiscordError';this.status=status;this.code=code;}}

function discord({appId,clientSecret,botToken,fetch=globalThis.fetch}){
  async function call(what,path,{method='GET',auth='Bot '+botToken,body,headers={}}={},tries=2){
    const r=await fetch(API+path,{method,headers:{...(auth?{Authorization:auth}:{}),'User-Agent':'DiscordBot (steedle, 0.2.0)',...headers},body,signal:AbortSignal.timeout(15000)});
    const data=await r.json().catch(()=>({}));
    if(r.status===429&&tries>0){await wait(Math.min(10,Number(data.retry_after)||1)*1000);return call(what,path,{method,auth,body,headers},tries-1);}
    if(!r.ok)throw new DiscordError(what,r.status,data.code);
    return data;
  }
  const json=o=>({body:JSON.stringify(o),headers:{'Content-Type':'application/json'}});
  return{
    // The code the player's own Discord gave the page, traded for who they are.
    async whoIs(code){
      const t=await call('sign-in','/oauth2/token',{method:'POST',auth:null,body:new URLSearchParams({client_id:appId,client_secret:clientSecret,grant_type:'authorization_code',code})});
      const u=await call('user lookup','/users/@me',{auth:'Bearer '+t.access_token});
      return{id:u.id,name:u.global_name||u.username};
    },
    // Where a game is open and who is in it, straight from Discord, so a page can't claim another channel.
    async instance(id){
      if(!/^[\w-]{1,120}$/.test(id||''))return null;
      try{const i=await call('game lookup',`/applications/${appId}/activity-instances/${encodeURIComponent(id)}`);return{users:i.users||[],channel:i.location?.channel_id||null,guild:i.location?.guild_id||null};}
      catch(e){if(e.status===404)return null;throw e;}
    },
    // The display names of a server's members, for naming starting horses. Discord lists them only when the
    // bot's Server Members Intent is on (Developer Portal > Bot); without it this fails and the made-up names stay.
    async memberNames(guild){
      if(!/^\d{1,25}$/.test(guild||''))return[];
      const out=[];let after='0';
      for(let n=0;n<10;n++){const a=await call('member list',`/guilds/${guild}/members?limit=1000&after=${after}`);
        for(const m of a)if(m.user&&!m.user.bot)out.push({id:m.user.id,name:m.nick||m.user.global_name||m.user.username});
        if(a.length<1000)break;after=a[a.length-1].user.id;}
      return out;
    },
    // Making a command under a name that exists updates it, so this is safe on every start.
    // Takes down this app's commands with any of these names (a renamed command would otherwise stay listed).
    async dropCommands(names){const all=await call('listing the commands',`/applications/${appId}/commands`);for(const c of all)if(names.includes(c.name))await call('removing an old command',`/applications/${appId}/commands/${c.id}`,{method:'DELETE'});},
    addCommand:c=>call('adding the command',`/applications/${appId}/commands`,{method:'POST',...json(c)}),
    postPicture(channel,message,png,filename,description){
      const f=new FormData();
      f.set('payload_json',JSON.stringify({...message,allowed_mentions:{parse:[]},attachments:[{id:0,filename,description}]}));
      f.set('files[0]',new Blob([png],{type:'image/png'}),filename);
      return call('posting the family tree',`/channels/${channel}/messages`,{method:'POST',body:f});
    }
  };
}
export{discord,keyFrom,signed,DiscordError};
