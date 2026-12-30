import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {app,COMMAND,OLD_COMMANDS,dayIn} from './app.js';
import {discord as makeDiscord,keyFrom} from './discord.js';
import {store as makeStore} from './store.js';

const here=path.dirname(fileURLToPath(import.meta.url)),envFile=path.join(here,'.env');
if(fs.existsSync(envFile))process.loadEnvFile(envFile);
const env=process.env,dev=env.DEV==='1',stop=m=>{console.error(m);process.exit(1);};
const cfg={dev,appId:env.DISCORD_APP_ID?.trim()||'',publicKey:env.DISCORD_PUBLIC_KEY?.trim()||'',clientSecret:env.DISCORD_CLIENT_SECRET?.trim()||'',botToken:env.DISCORD_BOT_TOKEN?.trim()||'',
  port:Number(env.PORT)||8787,host:env.HOST||'127.0.0.1',data:path.resolve(here,env.DATA_DIR||'data'),timeZone:env.TIME_ZONE||'America/Los_Angeles',web:path.join(here,'web'),assets:path.join(here,'assets')};
try{dayIn(cfg.timeZone);}catch{stop(`TIME_ZONE "${cfg.timeZone}" isn't a time zone name. Use one like America/Los_Angeles.`);}
if(dev){cfg.publicKey=cfg.clientSecret=cfg.botToken='';cfg.devKey=randomBytes(16).toString('hex');}
else{
  const missing=[['DISCORD_APP_ID',cfg.appId],['DISCORD_PUBLIC_KEY',cfg.publicKey],['DISCORD_CLIENT_SECRET',cfg.clientSecret],['DISCORD_BOT_TOKEN',cfg.botToken]].filter(x=>!x[1]).map(x=>x[0]);
  if(missing.length)stop(`Missing in ${envFile}: ${missing.join(', ')}. See SETUP.md.`);
  if(!keyFrom(cfg.publicKey))stop('DISCORD_PUBLIC_KEY should be 64 letters and digits, from General Information in the Developer Portal.');
}
const store=makeStore(cfg.data);
const discord=dev?{postPicture(channel,message,png,file){const d=path.join(cfg.data,'dev-posts');fs.mkdirSync(d,{recursive:true});const f=path.join(d,Date.now()+'-'+file);fs.writeFileSync(f,png);console.log('Would post: '+message.content+'\n'+f);}}:makeDiscord(cfg);
const server=app(cfg,{discord,store});
server.on('error',e=>stop(e.code==='EADDRINUSE'?`Port ${cfg.port} is taken. Set another PORT in .env.`:e.message));
server.listen(cfg.port,cfg.host,async()=>{
  console.log(`Steedle is on http://${cfg.host}:${cfg.port}${dev?' in test mode. Nothing goes to Discord.':''}`);
  if(dev)return;
  try{await discord.addCommand(COMMAND);console.log('The /steedle command is set up.');}catch(e){console.error(`Couldn't set up /steedle. ${e.message}. Check DISCORD_APP_ID and DISCORD_BOT_TOKEN, then start again.`);}
  try{await discord.dropCommands(OLD_COMMANDS);}catch(e){console.error(`Couldn't take down the old commands (${OLD_COMMANDS.join(', ')}). ${e.message}.`);}
  console.log(`To add the bot to a server: https://discord.com/oauth2/authorize?client_id=${cfg.appId}&scope=bot+applications.commands&permissions=274877942784`);
});
let closing=false;
for(const s of['SIGINT','SIGTERM'])process.on(s,async()=>{if(closing)return;closing=true;server.close();await store.settled();process.exit(0);});
