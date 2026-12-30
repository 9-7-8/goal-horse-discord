import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {generateKeyPairSync,sign} from 'node:crypto';
import {app,dayIn} from '../src/server/app.js';import {discord} from '../src/server/discord.js';import {store} from '../src/server/store.js';
import {BANK_ID,NEEDS,foalName,inbredFoals,puzzle,times,replay,dailyIndex,BANK,MODS,LEVELS} from '../src/shared/puzzle.js';import {questsFor,questsDone,streakOf,weekOf,QUESTS} from '../src/shared/quests.js';import {mulberry,possible,coatName,isPlain,vetIssues,NL,LOCI,ID,COAT,plainHorse,lostTo} from '../src/shared/engine.js';import {solve,plan} from './solver.js';import {horseSVG} from '../src/shared/horse.js';
const {publicKey,privateKey}=generateKeyPairSync('ed25519'),pub=publicKey.export({format:'der',type:'spki'}).subarray(-32).toString('hex');
const root=path.resolve(import.meta.dirname,'..');
async function up(){
  const calls=[],world={users:['111'],channel:'900',guild:'800',post:200,token:200,me:'111'};
  const answer=(o,status=200)=>new Response(JSON.stringify(o),{status});
  const fakeFetch=async(url,o)=>{
    calls.push({url,...o});const p=url.replace('https://discord.com/api/v10','');
    if(p==='/oauth2/token')return world.token===200?answer({access_token:'user-token'}):answer({error:'invalid_grant'},400);
    if(p==='/users/@me')return answer({id:world.me,username:'ix',global_name:world.me==='111'?'Ix':'P'+world.me});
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
    assert.deepEqual((await x.api('/api/today',{headers:me})).j.scores,Object.fromEntries(Object.keys(LEVELS).map(l=>[l,[]])));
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
// Horses for the drawing tests, by locus id and allele tokens: {extension:['e','e'], ...} over a plain horse.
const horse=spec=>{const g=plainHorse(false);for(const[id,[a,b]]of Object.entries(spec)){const L=LOCI[ID[id]],i=L.al.indexOf(a),j=L.al.indexOf(b);assert.ok(i>=0&&j>=0,id+' '+a+b);g[ID[id]]=i<=j?[i,j]:[j,i];}return g;};
const pic=(spec,sd,adult=false)=>horseSVG(horse(spec),'',sd,adult).replace(/\bh\d+/g,'h'); // each picture gets its own ids; the shapes are what count
const BASE={chestnut:{extension:['e','e']},bay:{extension:['E','E'],agouti:['A','A']},black:{extension:['E','E'],agouti:['a','a']}};
const LOOKS={markings:{markings:['M1','m']},broad:{markings:['M2','M2']},mottled:{leopard:['LP','lp']},varnish:{leopard:['LP','LP']},leopard:{leopard:['LP','lp'],patn1:['PATN1','n']},
  fewspot:{leopard:['LP','LP'],patn1:['PATN1','n']},blanket:{leopard:['LP','lp'],patn2:['PATN2','n']},snowcap:{leopard:['LP','LP'],patn2:['PATN2','n']},
  semi:{leopard:['LP','lp'],patn1:['PATN1','n'],patn2:['PATN2','n']},sabino:{kit:['SB1','N']},nearWhite:{kit:['SB1','SB1']},splash:{mitf:['SW1','N']},splash2:{pax3:['SW2','N']},
  frame:{ednrb:['O','N']},tobiano:{tobiano:['To','to']},manchado:{manchado:['ma','ma']},roan:{roan:['Rn','rn']},rabicano:{rabicano:['Rb','rb']},grey:{grey:['G3','N']},
  pangare:{pangare:['Pa2','pa']},sooty:{sooty:['S2','s']},champagne:{champagne:['Ch','c']},silver:{silver:['Z','z']}};
test('every coat look is drawn per horse: the same horse always looks the same, different horses differ',{timeout:60000},()=>{
  for(const[k,spec]of Object.entries(LOOKS))for(const[b,bs]of Object.entries(BASE)){const g={...bs,...spec};
    if(k==='silver'&&b==='chestnut'||k==='pangare'&&b==='black'||k==='sooty'&&b==='black')continue; // nothing shows there (tested below)
    assert.equal(pic(g,7),pic(g,7),k+' on '+b);assert.notEqual(pic(g,7),pic({...bs},7),k+' on '+b+' shows');
    if(!['champagne','silver','pangare','sooty','fewspot','markings'].includes(k))assert.equal(new Set([1,2,3,4,5,6].map(s=>pic(g,s))).size,6,k+' on '+b+': six horses, six patterns');}});
test('each gene\'s look appears only where its outcome shows',{timeout:60000},()=>{
  const spots=s=>(s.match(/href="#hp\d"/g)||[]).length,dapples=s=>s.includes('id="hd"'),ticks=s=>s.includes('id="ht"'),white=s=>s.includes('#fbf8f2');
  for(const[b,bs]of Object.entries(BASE))for(const sd of[1,2,3]){const plain=pic(bs,sd);
    // a plain horse: no white, no spots, no dapples, no white hairs
    assert.ok(!white(plain)&&!spots(plain)&&!dapples(plain)&&!ticks(plain),b);
    // the PATN modifiers do nothing without LP; with it, the spotted outcomes have spots and the unspotted ones none
    for(const m of[{patn1:['PATN1','n']},{patn2:['PATN2','n']},{patn1:['PATN1','PATN1'],patn2:['PATN2','n']}])assert.equal(pic({...bs,...m},sd),plain,b+' PATN alone');
    for(const k of['leopard','semi','blanket'])assert.ok(spots(pic({...bs,...LOOKS[k]},sd))>=2,b+' '+k+' has spots');
    for(const k of['snowcap','markings','sabino','splash','roan','grey','manchado'])assert.ok(!/href="#hp\d" fill="url\(#hp[gko]\)"/.test(pic({...bs,...LOOKS[k]},sd)),b+' '+k+': no dark spots');
    // dapples only on a grey; white hairs only where an outcome mixes them in
    for(const[k,spec]of Object.entries(LOOKS))if(k!=='grey')assert.ok(!dapples(pic({...bs,...spec},sd)),b+' '+k+': no dapples');
    for(const k of['markings','tobiano','frame','splash','leopard','blanket','grey','pangare'])assert.ok(!ticks(pic({...bs,...LOOKS[k]},sd)),b+' '+k+': no white hairs');
    for(const k of['roan','rabicano','mottled','varnish'])assert.ok(ticks(pic({...bs,...LOOKS[k]},sd)),b+' '+k+': white hairs');}
  // silence: pangare and sooty change nothing on a true black (E_ aa), silver nothing on a chestnut
  for(const sd of[1,2,3]){assert.equal(pic({...BASE.black,...LOOKS.pangare},sd),pic(BASE.black,sd),'no pangare on black');assert.equal(pic({...BASE.black,...LOOKS.sooty},sd),pic(BASE.black,sd),'no sooty on black');
    assert.equal(pic({...BASE.chestnut,...LOOKS.silver},sd),pic(BASE.chestnut,sd),'no silver on chestnut');
    for(const b of['chestnut','bay'])assert.notEqual(pic({...BASE[b],...LOOKS.pangare},sd),pic(BASE[b],sd),'pangare on '+b);}});
test('hidden genetics: a picture shows only what the coat shows, and an adult grey nothing of the colour under it',{timeout:120000},()=>{
  const R=mulberry(11),rand=()=>{const g=plainHorse(false);for(let l=0;l<COAT;l++){const n=LOCI[l].al.length,i=Math.floor(R()*n),j=Math.floor(R()*n);if(R()<.4||l<2)g[l]=i<=j?[i,j]:[j,i];}return g;};
  const svg=(g,sd,a=false)=>horseSVG(g,'',sd,a).replace(/\bh\d+/g,'h');let n=0,greys=0;
  for(let t=0;t<300;t++){const g=rand();if(lostTo(g))continue;n++;
    // one copy of each hidden health gene, a manchado or pearl copy that doesn't show: the same picture
    const c=g.map(p=>[...p]);for(let l=COAT;l<NL;l++)c[l]=[0,LOCI[l].p].sort((a,b)=>a-b);
    for(const[id,tok]of[['manchado','ma'],['matp','prl']]){const l=ID[id],x=LOCI[l].al.indexOf(tok);if(isPlain(l,g[l]))c[l]=[x,LOCI[l].p].sort((a,b)=>a-b);}
    if(!lostTo(c))assert.equal(svg(c,t),svg(g,t),'carried genes change nothing');
    // an adult grey with no white pattern: one look whatever its base, dilutions, sooty, pangare, roan or rabicano
    const gg=g.map(p=>[...p]);gg[ID.grey]=[0,LOCI[ID.grey].p];for(const id of['tobiano','ednrb','kit','mitf','pax3','markings','manchado','leopard','brindle'])gg[ID[id]]=[LOCI[ID[id]].p,LOCI[ID[id]].p];
    if(!lostTo(gg)){greys++;assert.equal(svg(gg,5,true),pic({grey:['G3','N']},5,true),'adult grey '+coatName(gg));}}
  assert.ok(n>150&&greys>150,n+' '+greys);});
// Reading a drawing back: the soft-edged areas a mask lets through, the coat group, the white in it, the spots.
const masks=s=>[...s.matchAll(/<mask id="hm\d+">(.*?)<\/mask>/g)].map(m=>[...m[1].matchAll(/<ellipse cx="([\d.-]+)" cy="([\d.-]+)" rx="([\d.-]+)" ry="([\d.-]+)"/g)].map(e=>e.slice(1).map(Number)));
const coat=s=>{const a=s.indexOf('<g clip-path="url(#hc)">'),b=s.indexOf('</g><g clip-path="url(#hl)">');assert.ok(a>0&&b>a);return s.slice(a,b);};
const whites=s=>[...coat(s).matchAll(/<path ([^>]*)fill="#fbf8f2"([^>]*)\/>/g)].map(m=>(m[1]+m[2]).replace(/\s+/g,' ').trim());
const nums=d=>(d.match(/-?\d+(\.\d+)?/g)||[]).map(Number);
const spotList=s=>[...s.matchAll(/href="#hp\d" fill="url\(#hp([gko])\)" transform="translate\(([\d.-]+) ([\d.-]+)\) rotate\(-?\d+\) scale\(([\d.-]+) ([\d.-]+)\)"/g)].map(m=>({k:m[1],x:+m[2],y:+m[3],r:(+m[4]+ +m[5])/2}));
test('roan stays off the head beyond the cheek and off the legs below the knees and hocks; varnish keeps the bony points coloured',{timeout:60000},()=>{
  // the cheek: the one place on the head roan may touch
  const inCheek=([x,y,rx,ry])=>x-rx>=152&&x+rx<=172&&y-ry>=34&&y+ry<=50,offHead=([x,y,rx,ry])=>x+rx<=150&&y+ry<=110;
  for(const[b,bs]of Object.entries(BASE))for(let sd=1;sd<=12;sd++){
    const r=pic({...bs,...LOOKS.roan},sd),ms=masks(r);assert.ok(ms.length>=2&&ms.flat().length>=4,b+' roan has its white hairs');
    for(const e of ms.flat())assert.ok(offHead(e)||inCheek(e),`${b} ${sd}: roan reaches ${e}`);
    assert.ok(!r.includes('class="varnish"'),b+' roan is not varnish');
    // roan sits over dun's stripe and sooty, and under pinto white
    const o=pic({...bs,...LOOKS.roan,dun:['D','d2'],sooty:['S2','s'],tobiano:['To','to']},sd),rn=o.indexOf('mask="url(#hm');
    assert.ok(o.indexOf('stroke-width="4"')<rn&&o.indexOf('fill="url(#hk)"')<rn&&rn<o.indexOf('mask="url(#hT)"'),b+' '+sd+': layer order');
    for(const k of['mottled','varnish']){const v=pic({...bs,...LOOKS[k]},sd),g=v.match(/<g class="varnish">(.*?)<\/g>/);assert.ok(g,b+' '+k+' varnish');
      const pts=[...g[1].matchAll(/cx="([\d.]+)" cy="([\d.]+)"/g)].map(m=>[+m[1],+m[2]]);
      assert.ok(pts.some(([x,y])=>x>165&&y<48)&&pts.some(([x,y])=>x>136&&y>=100)&&pts.some(([x])=>x<70),b+' '+k+': cheekbone, knee and hip keep their colour');
      // unlike roan it whitens the forehead too, and on varnish roan the elbow and stifle are kept as well
      assert.ok(masks(v).flat().some(([x,y])=>x>150&&y<30),b+' '+k+': the forehead roans');
      if(k==='varnish')assert.ok(pts.length>=6,b+' varnish: elbow and stifle');}}});
test('the spot kinds (keyhole, overlay, halo) are drawn only on the spotted leopard outcomes, each horse its own mix',{timeout:60000},()=>{
  const kinds=s=>['k','o','h'].filter(k=>s.includes(`id="hp${k}"`)).join('');
  for(const[b,bs]of Object.entries(BASE)){const seen=new Set(),mixes=new Set();
    for(const k of['leopard','fewspot','blanket','semi'])for(let sd=1;sd<=10;sd++){const s=pic({...bs,...LOOKS[k]},sd),m=kinds(s);for(const c of m)seen.add(c);mixes.add(m);
      if(s.includes('id="hpk"'))assert.ok(s.includes('mask="url(#hK)"'),b+' '+k+': keyholes are holes in the white');}
    assert.deepEqual([...seen].sort(),['h','k','o'],b+': all three kinds turn up');assert.ok(mixes.size>=3,b+': horses differ in their mix');
    for(const k of['mottled','varnish','snowcap','roan','tobiano','frame','sabino','splash','manchado','grey'])for(let sd=1;sd<=6;sd++)assert.equal(kinds(pic({...bs,...LOOKS[k]},sd)),'',b+' '+k+': no spot kinds');
    for(let sd=1;sd<=6;sd++)assert.equal(kinds(pic(bs,sd)),'',b+' plain');}});
test('tobiano and frame white stay inside their own zones, with no floating blobs',{timeout:60000},()=>{
  const ZONE='M24 0H151C145 16 145 36 152 50C156 58 152 84 150 120H24Z';
  for(const[b,bs]of Object.entries(BASE))for(let sd=1;sd<=16;sd++){
    // tobiano: one white, its zone (all but the head) with rounded shields of colour taken out of it
    const t=pic({...bs,...LOOKS.tobiano},sd),m=t.match(/<mask id="hT">(.*?)<\/mask>/);assert.ok(m,b+' '+sd+' tobiano zone');
    assert.deepEqual([...m[1].matchAll(/fill="#fff"/g)].length,1);assert.ok(m[1].startsWith(`<path d="${ZONE}" fill="#fff"/>`));
    assert.deepEqual(whites(t).filter(w=>!w.includes('class="face"')),['d="M24 0H192V142H24Z" mask="url(#hT)"'],b+' '+sd+': tobiano white is only its zone');
    // frame: jagged white across the middle of the side, never over the back, the belly, the hindquarters or the legs
    const f=pic({...bs,...LOOKS.frame},sd),fw=whites(f).filter(w=>!w.includes('class="face"'));
    assert.ok(fw.every(w=>w.startsWith('class="frame"')),b+' '+sd+': frame white is only the frame');
    for(const w of fw){const n=nums(w.match(/d="([^"]*)"/)[1]);for(let i=0;i<n.length;i+=2)assert.ok(n[i]>=58&&n[i]<=150&&n[i+1]>=55&&n[i+1]<=92,`${b} ${sd}: frame at ${n[i]},${n[i+1]}`);}}});
test('leopard spots get smaller toward the head and down the legs',{timeout:60000},()=>{
  for(const[b,bs]of Object.entries(BASE))for(let sd=1;sd<=8;sd++){const sp=spotList(pic({...bs,...LOOKS.leopard},sd)),mean=a=>a.reduce((s,x)=>s+x.r,0)/a.length;
    const head=sp.filter(s=>s.x>150),legs=sp.filter(s=>s.y>100),body=sp.filter(s=>s.x>=64&&s.x<=126&&s.y>=56&&s.y<=96);
    assert.ok(body.length>=5&&legs.length>=4,b+' '+sd+' spots everywhere');assert.ok(mean(legs)<mean(body)*.75,b+' '+sd+' legs');
    if(head.length)assert.ok(mean(head)<mean(body)*.75,b+' '+sd+' head');}});
test('silver draws nothing on a chestnut, flaxen only on a chestnut; adult greys hide the new looks of the colour under them',{timeout:60000},()=>{
  const flax={flaxen:['Fl2','Fl2']};
  for(const sd of[1,2,3]){assert.equal(pic({...BASE.chestnut,...LOOKS.silver},sd),pic(BASE.chestnut,sd),'no silver on chestnut');
    assert.notEqual(pic({...BASE.chestnut,...flax},sd),pic(BASE.chestnut,sd),'flaxen on chestnut');
    for(const b of['bay','black']){assert.equal(pic({...BASE[b],...flax},sd),pic(BASE[b],sd),'no flaxen on '+b);
      const z=pic({...BASE[b],...LOOKS.silver},sd);assert.ok(z.includes('stroke-width="2.6"')&&z.includes('stroke-width="3.5"'),'silver roots on '+b);}
    assert.ok(!pic({...BASE.chestnut,...LOOKS.silver},sd).includes('stroke-width="2.6"'),'no silver roots on chestnut');
    // fully grey: no roan cast, corn spots or V, no silver roots, no flaxen, the same picture whatever is under it
    const grey=pic({grey:['G3','N']},sd,true);
    for(const[b,bs]of Object.entries(BASE))for(const spec of[LOOKS.roan,LOOKS.silver,flax,{...LOOKS.roan,...LOOKS.sooty,dun:['D','d2']}])assert.equal(pic({...bs,...spec,grey:['G3','N']},sd,true),grey,b+' adult grey');}});
test('white hairs and dapples show no repeat or grid: placed at random, in large tiles of unrelated sizes',{timeout:60000},()=>{
  const pat=(s,k)=>{const m=s.match(new RegExp(`<pattern id="h${k}" width="([\\d.]+)" height="[\\d.]+"[^>]*>(.*?)</pattern>`));return m&&{T:+m[1],body:m[2]};};
  // how many separate columns (or rows) the points fall in: a grid has few, scattered points many
  const cols=(v,tol)=>{v=[...v].sort((a,b)=>a-b);let c=1;for(let i=1;i<v.length;i++)if(v[i]-v[i-1]>tol)c++;return c;};
  const offGrid=(pts,tol,msg,share=.2)=>{for(const a of[0,1])assert.ok(cols(pts.map(q=>q[a]),tol)>=pts.length*share,msg+' off any grid');};
  for(const[b,bs]of Object.entries(BASE))for(let sd=1;sd<=6;sd++){
    for(const k of['roan','varnish','rabicano']){const s=pic({...bs,...LOOKS[k]},sd),t=pat(s,'t'),u=pat(s,'u');
      assert.ok(t&&u&&Math.min(t.T,u.T)>=16&&t.T!==u.T,b+' '+k+': two hair tiles, large and of different sizes');
      for(const p of[t,u]){const pts=[...p.body.matchAll(/M([\d.]+) ([\d.]+)l/g)].map(m=>[+m[1],+m[2]]);assert.ok(pts.length>=12);offGrid(pts,.15,b+' '+k+' hairs');}}
    const g=pic({...bs,...LOOKS.grey},sd);if(!g.includes('id="hd"'))continue;
    for(const k of['d','e']){const p=pat(g,k);assert.ok(p.T>=18,b+' dapple tile '+p.T);
      const c=p.body.match(/<path d="([^"]*)"/)[1].split('Z').filter(Boolean).map(d=>{const n=nums(d),xs=n.filter((_,i)=>!(i%2)),ys=n.filter((_,i)=>i%2);return[xs.reduce((a,x)=>a+x,0)/xs.length,ys.reduce((a,y)=>a+y,0)/ys.length];});
      assert.ok(c.length>=12,b+' dapples per tile '+c.length);offGrid(c,.5,b+' dapples',.3);}}});
test('a blended foal name never has three consonants in a row; two-word names keep the parents\' own words',()=>{
  const N=['Thunder','Wren','Black Allan','Copano Rickey','Linden','Shadowfax','Buttermilk','Ashton','Heron','Jessica','Domino','Black Beauty','Fable','Sparkplug','Northstar','Christopher','Strider','Gwynn','Mxyzptlk','Ixora'];
  const words=new Set(N.flatMap(n=>n.split(' ')));let n=0;
  for(const a of N)for(const b of N)if(a!==b){const r=foalName(a,b,new Set());n++;
    for(const w of r.split(' '))if(!words.has(w))assert.doesNotMatch(w,/[^aeiouy'-]{3}/i,`${a} x ${b} = ${r}`);}
  assert.equal(n,N.length*(N.length-1));});
test('inbred foals cost points only when used: bred from, or the goal',()=>{
  const H=(id,dam,sire)=>({id,dam,sire}),base=[H(0,null,null),H(1,null,null),H(2,null,null),H(3,null,null)];
  const herd=[...base,H(4,0,1),H(5,0,1),H(6,4,5),H(7,4,5),H(8,0,3)]; // 6 and 7: foals of full siblings, inbred
  assert.equal(inbredFoals(herd,6),1,'the inbred goal counts');assert.equal(inbredFoals(herd,8),0,'unused inbred foals cost nothing');
  assert.equal(inbredFoals([...herd,H(9,6,3)],9),1,'an inbred foal bred from counts');
  assert.equal(inbredFoals([...herd,H(9,4,8)],9),1,'parent and half-sibling share an ancestor');});
test('more disease and adult greys count only with hidden genetics; more disease is worth ×3, decoys ×1.5',()=>{
  assert.equal(times('d'),1);assert.equal(times('rd'),3);assert.equal(times('hd'),6);assert.equal(times('rhd'),18);assert.equal(times('a'),1);assert.equal(times('ha'),3);
  assert.equal(NEEDS.d,'h');assert.equal(times('x'),1.5);assert.equal(times('rhdax'),40.5);
  for(const m of['d','rd'])assert.throws(()=>replay({level:'easy',index:0,mods:m,foals:[]}),/unknown modifiers/,m);
  assert.equal(times('w'),1);assert.equal(times('hw'),1.4);});
test('no dominant white: no starting horse or goal in any puzzle carries it, and each stays winnable at par',()=>{
  const KW=LOCI.findIndex(L=>L.al.some(a=>/^W\d/.test(a))),isW=a=>a>=0&&/^W\d/.test(LOCI[KW].al[a]);let swapped=0,white=0;
  for(const l in BANK)for(let i=0;i<BANK[l].length;i++){const P=puzzle(l,i,'hw');assert.ok(![P.goal,...P.pool.map(h=>h.g)].some(g=>g[KW].some(isW)),`${l} ${i}`);
    assert.ok(!puzzle(l,i,'rhdw').pool.some(h=>h.g[KW].some(isW)));const H=puzzle(l,i,'h'),w=H.pool.some(h=>h.g[KW].some(isW));white+=w;
    if(P.goal.join()!==H.goal.join()){swapped++;assert.ok(w,`${l} ${i}: the goal changes with no dominant white in the herd`);}
    const g=replay({level:l,index:i,mods:'hw',foals:solve(P)});assert.equal(g.winner.gen,P.par);}
  assert.ok(swapped>0&&swapped<=white,'only the puzzles with dominant white give way: '+swapped+' of '+white);
  assert.notDeepEqual(puzzle('easy',0,'hd').pool.map(h=>h.g),puzzle('easy',0,'h').pool.map(h=>h.g),'the disease herd is used');});
test('every puzzle in every mix can be won at par, and the server agrees',()=>{
  let n=0;for(const l in BANK)for(let i=0;i<BANK[l].length;i++)for(const m of['']){const P=puzzle(l,i,m),g=replay({level:l,index:i,mods:m,foals:solve(P)});assert.equal(g.winner.gen,P.par);assert.ok(g.points.eg===0);n++;}
  assert.equal(n,Object.values(BANK).reduce((a,b)=>a+b.length,0));});
// A level is the number of genes on the goal: coat loci other than extension and agouti (any pair there) whose pair
// isn't plain, whether or not it changes the goal's name. Par is each puzzle's own, with 2^par starting horses.
test('every goal has exactly its level\'s genes besides extension and agouti, and every herd fits its own par',()=>{
  assert.deepEqual(Object.keys(BANK),Object.keys(LEVELS));
  assert.deepEqual(Object.fromEntries(Object.entries(LEVELS).map(([k,v])=>[k,v[1]])),{beginner:0,easy:2,medium:4,hard:6,expert:8});
  const COATN=LOCI.filter(L=>L.coat).length,pars={};
  for(const l in BANK){assert.equal(BANK[l].length,90,l);for(let i=0;i<BANK[l].length;i++){
    const P=puzzle(l,i,''),g=P.goal,G=g.slice(0,COATN).map((_,k)=>k).filter(k=>!LOCI[k].always&&!isPlain(k,g[k]));
    assert.equal(G.length,LEVELS[l][1],l+' '+i+': '+G.map(k=>LOCI[k].id).join());
    assert.ok(Number.isInteger(P.par)&&P.par>=1&&P.par<=4,l+' '+i+' par '+P.par);
    for(const m of['','hd']){const Q=puzzle(l,i,m);assert.equal(Q.pool.length,1<<P.par);assert.equal(Q.pool.filter(h=>h.sex==='F').length,1<<P.par-1);}
    pars[l+P.par]=1;}}
  assert.ok(Object.keys(pars).some(k=>k.startsWith('beginner')),'beginner puzzles');
});
// Every puzzle at its own par, the disease herd too (healthy goal). The computer player picks exact codes even with random
// codes on (the server can't tell), since asking again for each code can run past the foal limit. (That an outbred plan
// exists at par is checked by tools/make-puzzles.js --check: the player here takes any plan with the fewest generations.)
test('every puzzle can be won at its own par, the disease herd too',()=>{
  for(const l in BANK)for(let i=0;i<BANK[l].length;i++)for(const m of['','hd']){const P=puzzle(l,i,m),g=replay({level:l,index:i,mods:m,foals:solve({...P,random:false})});
    assert.equal(P.par,BANK[l][i].r);assert.equal(g.winner.gen,P.par,l+' '+i+' '+m);assert.equal(g.points.eg,0);}
});
// Decoys: a quarter more starting horses (rounded up), none needed: par and the par foals stay the same, there is no
// shorter route with them in, and the puzzle is still won at par. With the disease herd too.
test('decoys: a quarter more starting horses, the same par and par foals, no shorter route, still won at par',()=>{
  let n=0;
  for(const l in BANK)for(let i=0;i<BANK[l].length;i++)for(const m of['x','hdx']){
    const P=puzzle(l,i,m),Q=puzzle(l,i,m.replace('x','')),k=Math.ceil(Q.pool.length/4),goal=coatName(P.goal),tag=l+' '+i+' '+m;
    assert.equal(P.pool.length,Q.pool.length+k,tag);assert.equal(P.par,Q.par);assert.equal(P.parFoals,Q.parFoals,tag);
    // the herd itself is all there
    const same=h=>JSON.stringify([h.sex,h.g]),left=P.pool.map(same);for(const h of Q.pool){const at=left.indexOf(same(h));assert.ok(at>=0,tag);left.splice(at,1);}
    assert.ok(P.pool.every((h,j)=>j===0||h.sex>=P.pool[j-1].sex),tag+': mares first');
    assert.ok(!P.pool.some(h=>coatName(h.g)===goal&&(!P.healthy||!vetIssues(h.g).length)),tag+': no starting horse is the goal');
    if(P.par>1)assert.throws(()=>plan({...P,par:P.par-1}),/no plan/,tag+': no shorter route');
    const f=solve(P),g=replay({level:l,index:i,mods:m,foals:f});assert.equal(g.winner.gen,P.par,tag);assert.equal(f.length,P.parFoals,tag);n++;}
  assert.equal(n,2*Object.values(BANK).reduce((t,a)=>t+a.length,0));
});
test('the day turns at midnight in the game\'s time zone',()=>{
  const at=s=>dayIn('America/Los_Angeles',Date.parse(s));
  assert.equal(at('2026-12-30T07:59:59Z').day+1,at('2026-12-30T08:00:00Z').day);assert.equal(at('2026-12-30T07:59:59Z').left,1000);});

// ---- The all-time board, the daily streak and the side quests
test('all-time board: each player\'s daily bests summed over every day, current puzzle bank only, top 10 plus you',async()=>{
  const x=await up();try{
    const h=await login(x),{day}=dayIn('America/Los_Angeles'),par=(l,d)=>BANK[l][dailyIndex(l,d)].r,e=(id,name,d,l,points,gen,bank=BANK_ID)=>x.st.enter('800',d,l,id,{name,points,gen,foals:5,mods:'',at:d,bank});
    await e('222','Sam',day-2,'easy',150,par('easy',day-2));await e('222','Sam',day-1,'easy',200,par('easy',day-1));
    await e('222','Sam',day-1,'medium',9000,1,'oldbank');await e('333','Old',day-3,'easy',99999,1,'oldbank');         // another bank: never counts
    await e('111','Ix',day,'beginner',100,par('beginner',day)+1);
    for(let i=0;i<11;i++)await e(String(400+i),'P'+i,day-1,'easy',1000+i,par('easy',day-1)+2);
    const b=(await x.api('/api/board',{headers:h})).j;
    assert.equal(b.players,13,'old-bank entries add nobody');assert.equal(b.rows.length,10);
    assert.deepEqual(b.rows.map(r=>r.rank),[1,2,3,4,5,6,7,8,9,10]);assert.deepEqual(b.rows.slice(0,2).map(r=>[r.name,r.points,r.wins,r.over]),[['P10',1010,1,2],['P9',1009,1,2]]);
    assert.ok(!b.rows.some(r=>r.name==='Sam'),'Sam is 12th');assert.deepEqual(b.you,{rank:13,name:'Ix',points:100,wins:1,over:1,streak:1,you:true});
    assert.ok(!JSON.stringify(b).match(/"id"|"222"|oldbank|99999|9000/),'no ids, no old-bank scores');
    assert.equal((await x.api('/api/board')).status,401);
    // Sam alone in another server: two days, 350 points, at par, a 2-day streak (today not played yet doesn't end it)
    await x.st.enter('801',day-2,'easy','222',{name:'Sam',points:150,gen:par('easy',day-2),foals:5,mods:'',at:1,bank:BANK_ID});
    await x.st.enter('801',day-1,'easy','222',{name:'Sam',points:200,gen:par('easy',day-1),foals:5,mods:'',at:2,bank:BANK_ID});
    await x.st.enter('801',day-1,'medium','222',{name:'Sam',points:500,gen:9,foals:5,mods:'',at:3,bank:'oldbank'});
    x.world.guild='801';const o=await login(x);const s=(await x.api('/api/board',{headers:o})).j;
    assert.deepEqual(s.rows,[{rank:1,name:'Sam',points:350,wins:2,over:0,streak:2,you:false}]);assert.equal(s.you,null);
  }finally{x.down();}});
test('all-time board is cached per server: no files read again until a new entry',async()=>{
  const x=await up();try{
    const h=await login(x),{day}=dayIn('America/Los_Angeles');
    await x.st.enter('800',day-1,'easy','222',{name:'Sam',points:150,gen:9,foals:5,mods:'',at:1,bank:BANK_ID});
    assert.equal((await x.api('/api/board',{headers:h})).j.rows[0].points,150);
    // a file written behind the store's back isn't read: the board comes from the cache
    fs.writeFileSync(path.join(x.data,'days','800',(day-5)+'.json'),JSON.stringify({easy:{'222':{name:'Sam',points:1,gen:9,foals:1,mods:'',at:1,bank:BANK_ID}}}));
    const reads=[],was=fs.promises.readFile;fs.promises.readFile=(...a)=>{reads.push(String(a[0]));return was.apply(fs.promises,a);};
    try{for(let i=0;i<3;i++)assert.equal((await x.api('/api/board',{headers:h})).j.rows[0].points,150);}finally{fs.promises.readFile=was;}
    assert.deepEqual(reads.filter(f=>f.includes('days')),[],'no day files read for a cached board');
    await x.st.enter('800',day,'easy','222',{name:'Sam',points:60,gen:9,foals:5,mods:'',at:2,bank:BANK_ID});
    const b=(await x.api('/api/board',{headers:h})).j.rows[0];assert.deepEqual([b.points,b.wins],[210,2],'a new entry clears the cache');
    assert.equal((await store(x.data).allTime('800',day,m=>m.size)),3,'a fresh store reads every day file once');
  }finally{x.down();}});
test('daily streak: days in a row with a daily win, one free freeze a week, today not played yet ends nothing',()=>{
  let T=20000;while((T+3)%7!==2)T++; // a Wednesday: Monday is T-2
  assert.equal(weekOf(T-2),weekOf(T));assert.notEqual(weekOf(T-3),weekOf(T),'Sunday is last week');
  const S=(d,t=T)=>streakOf(d,t);
  assert.deepEqual(S([T-2,T-1,T]),{days:3,freeze:true});
  assert.deepEqual(S([T-2,T-1]),{days:2,freeze:true},'today not played yet');
  assert.deepEqual(S([T-3,T-2,T]),{days:3,freeze:false},'Tuesday missed: this week\'s freeze bridges it');
  assert.deepEqual(S([T-2]),{days:1,freeze:false},'yesterday missed, today not played yet: the freeze holds it');
  assert.deepEqual(S([T-4,T-2,T]),{days:3,freeze:false},'Sunday and Tuesday missed: one freeze from each week');
  assert.deepEqual(S([T-3,T]),{days:1,freeze:true},'two days missed in a row: a new streak');
  assert.deepEqual(S([T-3]),{days:0,freeze:true});assert.deepEqual(S([]),{days:0,freeze:true});
  const F=T+2;assert.deepEqual(S([F-4,F-2,F],F),{days:2,freeze:false},'two missed days in one week: the second ends it');
  assert.deepEqual(S([T-1,T,T+5]),{days:2,freeze:true},'a day after today is ignored');});
test('side quests: three a day, the same for everyone, done by a win, never part of the score; the streak per server',async()=>{
  const x=await up();try{
    const ids=QUESTS.map(q=>q[0]);assert.equal(new Set(ids).size,ids.length);
    const days=[...Array(30)].map((_,i)=>questsFor(20400+i).join());assert.ok(days.every(d=>d.split(',').length===3&&new Set(d.split(',')).size===3));
    assert.ok(new Set(days).size>10,'they change from day to day');assert.equal(questsFor(20401).join(),questsFor(20401).join());
    const {day}=dayIn('America/Los_Angeles'),h=await login(x);
    const game=(level,mods)=>{const index=dailyIndex(level,day),P=puzzle(level,index,mods);return{instanceId:'live',level,index,mods,day,foals:solve({...P,random:false},mulberry(3))};};
    const before=(await x.api('/api/today',{headers:h})).j.me;assert.deepEqual(before.quests.map(q=>q.id),questsFor(day));assert.ok(before.quests.every(q=>!q.done&&q.text));
    assert.deepEqual(before.streak,{days:0,freeze:true});
    const want=new Set(),gs=[game('medium','rhx'),game('beginner','x')],got=[];
    for(const g of gs){const r=(await x.api('/api/finish',{method:'POST',headers:h,body:g})).j,R=replay(g);
      for(const k of questsDone(R,day))want.add(k);got.push(...r.quests);
      const best=(await x.st.read('111')).best[`day.${day}.${g.level}`];assert.equal(best.points,R.points.total,'the score is the game\'s own, quests or not');}
    assert.ok(want.size>=1,'these two wins do at least one of any day\'s quests');assert.deepEqual(got.slice().sort(),[...want].sort(),'each quest is done once');
    const me=(await x.api('/api/today',{headers:h})).j.me;assert.deepEqual(me.quests.filter(q=>q.done).map(q=>q.id).sort(),[...want].sort());
    assert.deepEqual(me.streak,{days:1,freeze:true});
    const t=(await x.api('/api/today',{headers:h})).j.scores;assert.equal(t.medium[0].points,replay(gs[0]).points.total);assert.equal(t.beginner[0].points,replay(gs[1]).points.total);
    const u=await x.st.read('111');assert.deepEqual(u.daily,{'800':[day]});assert.deepEqual(u.quests['800'].day,day);
    // someone else in the same server gets the same quests, none done; in another server the streak and quests are separate
    x.world.me='222';x.world.users=['111','222'];const other=await login(x);const m2=(await x.api('/api/today',{headers:other})).j.me;
    assert.deepEqual(m2.quests.map(q=>q.id),me.quests.map(q=>q.id));assert.ok(m2.quests.every(q=>!q.done));assert.equal(m2.streak.days,0);
    x.world.me='111';x.world.guild='801';const there=await login(x);const m3=(await x.api('/api/today',{headers:there})).j.me;assert.equal(m3.streak.days,0);assert.ok(m3.quests.every(q=>!q.done));
    // an endless win does quests but adds no streak day
    await x.api('/api/finish',{method:'POST',headers:there,body:{...game('beginner','x'),day:null}});const m4=(await x.api('/api/today',{headers:there})).j.me;
    assert.equal(m4.streak.days,0);assert.deepEqual(m4.quests.filter(q=>q.done).map(q=>q.id).sort(),questsDone(replay(game('beginner','x')),day).sort());
  }finally{x.down();}});
