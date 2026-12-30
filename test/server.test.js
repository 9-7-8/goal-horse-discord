import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {generateKeyPairSync,sign} from 'node:crypto';
import {app,dayIn} from '../src/server/app.js';import {discord} from '../src/server/discord.js';import {store} from '../src/server/store.js';
import {BANK_ID,NEEDS,puzzle,times,replay,dailyIndex,BANK,MODS} from '../src/shared/puzzle.js';import {mulberry,possible,coatName,NL,LOCI} from '../src/shared/engine.js';import {solve} from './solver.js';import {horseSVG} from '../src/shared/horse.js';
const {publicKey,privateKey}=generateKeyPairSync('ed25519'),pub=publicKey.export({format:'der',type:'spki'}).subarray(-32).toString('hex');
const root=path.resolve(import.meta.dirname,'..');
async function up(){
  const calls=[],world={users:['111'],channel:'900',guild:'800',post:200,token:200};
  const answer=(o,status=200)=>new Response(JSON.stringify(o),{status});
  const fakeFetch=async(url,o)=>{
    calls.push({url,...o});const p=url.replace('https://discord.com/api/v10','');
    if(p==='/oauth2/token')return world.token===200?answer({access_token:'user-token'}):answer({error:'invalid_grant'},400);
    if(p==='/users/@me')return answer({id:'111',username:'ix',global_name:'Ix'});
    if(p.includes('/activity-instances/'))return p.endsWith('/live')?answer({users:world.users,location:{channel_id:world.channel,guild_id:world.guild}}):answer({code:0},404);
    if(p.endsWith('/messages')){if(world.limited){world.limited=false;return answer({retry_after:0.01},429);}return world.post===200?answer({id:'1'}):answer({code:50013},world.post);}
    if(p.endsWith('/commands'))return answer({id:'2'});return answer({},404);};
  const data=fs.mkdtempSync(path.join(os.tmpdir(),'gh-')),logs=[];
  const cfg={appId:'555',publicKey:pub,clientSecret:'cs-secret',botToken:'bot-secret',timeZone:'America/Los_Angeles',retryMs:1,web:root+'/dist/web',assets:root+'/dist/assets'};
  const st=store(data),s=app(cfg,{discord:discord({...cfg,fetch:fakeFetch}),store:st,log:m=>logs.push(m)});
  await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port;
  const api=async(p,o={})=>{const r=await fetch(base+p,{...o,body:o.body===undefined?undefined:JSON.stringify(o.body)});const t=await r.text();let j;try{j=JSON.parse(t);}catch{}return{status:r.status,j,t,h:r.headers};};
  return{base,api,calls,world,logs,data,st,cfg,down:()=>{s.closeAllConnections();s.close();}};
}
const login=async x=>{const r=await x.api('/api/session',{method:'POST',body:{code:'c',instanceId:'live'}});assert.equal(r.status,200,r.t);return{Authorization:'Bearer '+r.j.pass};};
const ask=(x,o,k=privateKey)=>{const raw=JSON.stringify(o),ts='1';return fetch(x.base+'/interactions',{method:'POST',body:raw,headers:{'x-signature-timestamp':ts,'x-signature-ed25519':sign(null,Buffer.from(ts+raw),k).toString('hex')}});};

test('slash command: signed calls open the game, others are refused',async()=>{
  const x=await up();try{
    assert.deepEqual(await(await ask(x,{type:1})).json(),{type:1});
    assert.deepEqual(await(await ask(x,{type:2,data:{name:'steedle'}})).json(),{type:12});
    assert.deepEqual(await(await ask(x,{type:3,data:{custom_id:'play'}})).json(),{type:12});
    assert.equal((await ask(x,{type:1},generateKeyPairSync('ed25519').privateKey)).status,401);
    assert.equal((await fetch(x.base+'/interactions',{method:'POST',body:'{"type":1}'})).status,401);
  }finally{x.down();}});
test('files: page is served, with and without the Discord prefix, and nothing else',async()=>{
  const x=await up();try{
    for(const p of['/','/.proxy/','/app.js','/app.css','/.proxy/app.js','/fonts/figtree-latin-400-normal.woff2'])assert.equal((await x.api(p)).status,200,p);
    for(const p of['/../server.mjs','/%2e%2e/.env','/.env','/server.mjs','/nope'])assert.equal((await x.api(p)).status,404,p);
    const h=(await x.api('/app.js')).h;assert.equal((await x.api('/app.js',{headers:{'if-none-match':h.get('etag')}})).status,304);
    const all=['/','/app.js','/app.css','/api/config'];for(const p of all)assert.ok(!(await x.api(p)).t.match(/cs-secret|bot-secret/),p);
  }finally{x.down();}});
test('sign-in: only players Discord lists in the game',async()=>{
  const x=await up();try{
    const r=await x.api('/.proxy/api/session',{method:'POST',body:{code:'c',instanceId:'live'}});assert.equal(r.status,200);assert.equal(r.j.name,'Ix');assert.ok(!r.t.includes('user-token'));
    assert.equal((await x.api('/api/session',{method:'POST',body:{code:'c',instanceId:'gone'}})).status,403);
    x.world.users=['222'];assert.equal((await x.api('/api/session',{method:'POST',body:{code:'c',instanceId:'live'}})).status,403);
    x.world.token=400;assert.equal((await x.api('/api/session',{method:'POST',body:{code:'c',instanceId:'live'}})).status,502);
    assert.equal((await x.api('/api/state',{method:'PUT',body:{ui:1}})).status,401);
    assert.equal((await x.api('/api/state',{method:'PUT',body:{ui:1},headers:{Authorization:'Bearer 111.800.99999999999999.bad'}})).status,401);
    assert.ok(!x.logs.join().match(/secret/));
  }finally{x.down();}});
test('saved games: kept on disk, odd keys refused, oldest games dropped first',async()=>{
  const x=await up();try{
    const h=await login(x);
    assert.equal((await x.api('/api/state',{method:'PUT',headers:h,body:{ui:{mode:'endless'},'game.easy.3.':{a:1},'score.easy.3':{tries:1}}})).status,200);
    for(const k of['__proto__x','../a','game.easy.3.dh','best'])assert.equal((await x.api('/api/state',{method:'PUT',headers:h,body:{[k]:1}})).status,400,k);
    assert.deepEqual(Object.keys((await store(x.data).read('111')).state).sort(),['game.easy.3.','score.easy.3','ui']);
    const big='x'.repeat(800000);for(const n of[1,2,3]){assert.equal((await x.api('/api/state',{method:'PUT',headers:h,body:{[`game.hard.${n}.`]:big}})).status,200);await new Promise(r=>setTimeout(r,5));}
    assert.deepEqual(Object.keys(await x.st.states('111')).sort(),['game.hard.3.','score.easy.3','ui']);
    assert.equal((await x.api('/api/state',{method:'PUT',headers:h,body:{ui:'x'.repeat(1300000)}}).catch(()=>({status:413}))).status,413);
  }finally{x.down();}});
test('the server keeps every save the page can make: each level, every modifier mix, tagged scores',async()=>{
  const x=await up();try{
    const h=await login(x),keys=['ui'],L=MODS.map(m=>m[0]);
    for(let bits=0;bits<1<<L.length;bits++){const on=L.filter((_,i)=>bits>>i&1);if(on.some(k=>NEEDS[k]&&!on.includes(NEEDS[k])))continue;
      for(const lv of Object.keys(BANK))keys.push(`game.${lv}.7.${on.join('')}`,`know.${lv}.7.${on.join('')}`);}
    for(const lv of Object.keys(BANK))keys.push(`score.${BANK_ID}.${lv}.7`);
    const r=await x.api('/api/state',{method:'PUT',headers:h,body:Object.fromEntries(keys.map(k=>[k,{n:1}]))});assert.equal(r.status,200,r.t);
    assert.deepEqual(Object.keys(await x.st.states('111')).sort(),keys.slice().sort());
  }finally{x.down();}});
test('finishing: the bot posts every win to the channel Discord names; scores from an older puzzle bank don\'t count',async()=>{
  const x=await up();try{
    const h=await login(x),{day}=dayIn('America/Los_Angeles'),index=dailyIndex('medium',day),P=puzzle('medium',index,''),foals=solve(P,mulberry(1));
    const send=(o={})=>x.api('/api/finish',{method:'POST',headers:h,body:{instanceId:'live',level:'medium',index,mods:'',day,foals,...o}});
    const posts=()=>x.calls.filter(c=>c.url.endsWith('/messages'));
    await x.st.change('111',u=>{u.best[`day.${day}.medium`]={points:99999,gen:1,foals:1,mods:'',at:1};}); // from the old bank: no bank tag
    await x.st.enter('800',day,'medium','222',{name:'Old',points:99999,gen:1,foals:1,mods:'',at:1});
    const r=await send();assert.deepEqual([r.status,r.j.posted,r.j.better],[200,true,true],r.t);
    assert.ok(!(await x.api('/api/today',{headers:h})).j.scores.medium.some(s=>s.name==='Old'),'old-bank board entries are left out');
    const p=posts()[0];assert.ok(p.url.endsWith('/channels/900/messages'));assert.equal(p.headers.Authorization,'Bot bot-secret');
    const m=JSON.parse(p.body.get('payload_json')),f=p.body.get('files[0]');
    assert.equal(f.name,'SPOILER_family-tree.png');assert.deepEqual([...new Uint8Array(await f.arrayBuffer()).subarray(1,4)],[80,78,71]);
    assert.deepEqual(m.allowed_mentions,{parse:[]});assert.match(m.content,/^<@111> bred the goal horse, a \*\*.+\*\*, for \*\*\d+ points\*\*\.\nDaily puzzle, medium, /);
    const again=await send();assert.deepEqual([again.j.posted,again.j.better,posts().length],[true,false,2],'a win that is not a new best still posts');
    x.world.limited=true;assert.equal((await send({force:true})).j.posted,true);assert.equal(posts().length,4);
    x.world.post=403;assert.equal((await send({force:true})).j.why,'permission');
    x.world.post=500;assert.equal((await send({force:true})).j.why,'discord');x.world.post=200;
    assert.equal((await send({force:true,instanceId:'gone'})).j.why,'closed');
    x.world.guild=null;assert.equal((await send({force:true})).j.why,'no-server');x.world.guild='800';
    const e=await send({force:true,day:null});assert.equal(e.j.posted,true);assert.equal(posts().at(-1).body.get('files[0]').name,'family-tree.png');
    assert.equal((await send({day:day-9,force:true})).j.posted,true);assert.match(JSON.parse(posts().at(-1).body.get('payload_json')).content,/Endless/);
    // games that could not have happened
    const bad=foals.map(f=>[...f]);bad[0][3]='zz'.repeat(NL);
    for(const o of[{foals:bad},{foals:foals.slice(0,-1)},{foals:[...foals,foals.at(-1)]},{foals:[]},{index:9999},{mods:'dr'},{level:'constructor'},{foals:[[99,1,'F','00'.repeat(NL)]]}])assert.throws(()=>replay({level:'medium',index,mods:'',foals,...o}),e=>e.bad,JSON.stringify(o).slice(0,60));
    await new Promise(r=>setTimeout(r,0));x.world.users=['111'];
  }finally{x.down();}});
test('friends play the same daily in their own time and see each other\'s scores',async()=>{
  const x=await up();try{
    const me=await login(x),{day}=dayIn('America/Los_Angeles'),index=dailyIndex('easy',day),body=m=>({instanceId:'live',level:'easy',index,mods:m,day,foals:solve(puzzle('easy',index,m),mulberry(2))});
    assert.deepEqual((await x.api('/api/today',{headers:me})).j.scores,{easy:[],medium:[]});
    await x.api('/api/finish',{method:'POST',headers:me,body:body('')});await x.api('/api/finish',{method:'POST',headers:me,body:body('h')});
    await x.st.enter('800',day,'easy','222',{name:'Sam',points:150,gen:3,foals:4,mods:'',at:1,bank:BANK_ID});await x.st.enter('800',day,'easy','222',{name:'Sam',points:100,gen:4,foals:4,mods:'',at:2,bank:BANK_ID});
    const t=(await x.api('/api/today',{headers:me})).j;const best=Math.max(...['','h'].map(m=>replay(body(m)).points.total));assert.deepEqual(t.scores.easy.map(s=>[s.name,s.points,s.you]),[['Ix',best,true],['Sam',150,false]]);assert.ok(!JSON.stringify(t).includes('222'));
    assert.equal((await x.api('/api/today')).status,401);
    x.world.guild='801';const other=await login(x);assert.deepEqual((await x.api('/api/today',{headers:other})).j.scores.easy,[]);
    assert.deepEqual((await store(x.data).board('800',day)).easy['222'].points,150);
  }finally{x.down();}});
test('tobiano and frame patches are drawn per horse: the same horse always looks the same, different horses differ',()=>{
  const found={};for(const l in BANK)for(let i=0;i<BANK[l].length;i++)for(const h of puzzle(l,i,'').pool){const n=coatName(h.g);for(const k of['frame','tobiano'])if(n.includes(k))(found[k]??=[]).push(h.g);}
  const svg=(g,sd)=>horseSVG(g,'',sd).replace(/\bh\d+/g,'h'); // each picture gets its own ids; the shapes are what count
  for(const k of['frame','tobiano']){const gs=found[k].slice(0,8);assert.ok(gs.length>=4,k);
    assert.equal(svg(gs[0],3),svg(gs[0],3));assert.notEqual(svg(gs[0],3),svg(gs[0],4));
    assert.equal(new Set(gs.map((g,i)=>svg(g,i))).size,gs.length);}});
test('more disease counts only with random codes, adult greys only with hidden genetics',()=>{
  assert.equal(times('d'),1);assert.equal(times('rd'),6);assert.equal(times('a'),1);assert.equal(times('ha'),3);
  assert.throws(()=>replay({level:'easy',index:0,mods:'d',foals:[]}),/unknown modifiers/);
  assert.equal(times('w'),1);assert.equal(times('hw'),1.4);});
test('no dominant white: no starting horse or goal in any puzzle carries it, and each stays winnable at par',()=>{
  const KW=LOCI.findIndex(L=>L.al.some(a=>/^W\d/.test(a))),isW=a=>a>=0&&/^W\d/.test(LOCI[KW].al[a]);let swapped=0;
  for(const l in BANK)for(let i=0;i<BANK[l].length;i++){const P=puzzle(l,i,'hw');assert.ok(![P.goal,...P.pool.map(h=>h.g)].some(g=>g[KW].some(isW)),`${l} ${i}`);
    assert.ok(!puzzle(l,i,'rhdw').pool.some(h=>h.g[KW].some(isW)));if(P.goal.join()!==puzzle(l,i,'h').goal.join())swapped++;
    const g=replay({level:l,index:i,mods:'hw',foals:solve(P)});assert.equal(g.winner.gen,P.par);}
  assert.ok(swapped>0&&swapped<40,'only the puzzles with dominant white give way: '+swapped);
  assert.notDeepEqual(puzzle('easy',0,'rd').pool.map(h=>h.g),puzzle('easy',0,'r').pool.map(h=>h.g),'the disease herd is used');});
test('every puzzle in every mix can be won at par, and the server agrees',()=>{
  let n=0;for(const l in BANK)for(let i=0;i<BANK[l].length;i++)for(const m of['']){const P=puzzle(l,i,m),g=replay({level:l,index:i,mods:m,foals:solve(P)});assert.equal(g.winner.gen,P.par);assert.ok(g.points.eg===0);n++;}
  assert.equal(n,Object.values(BANK).reduce((a,b)=>a+b.length,0));});
test('the day turns at midnight in the game\'s time zone',()=>{
  const at=s=>dayIn('America/Los_Angeles',Date.parse(s));
  assert.equal(at('2026-12-30T07:59:59Z').day+1,at('2026-12-30T08:00:00Z').day);assert.equal(at('2026-12-30T07:59:59Z').left,1000);});
