// Plays the real built page in a stand-in browser, against the real server, with Discord itself faked on both sides.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {JSDOM,VirtualConsole} from 'jsdom';
import {app,dayIn} from '../src/server/app.js';import {store} from '../src/server/store.js';
import {puzzle,dailyIndex,BANK} from '../src/shared/puzzle.js';import {LOCI,NL,coatName,geno,isPlain,vetIssues,mulberry} from '../src/shared/engine.js';import {plan,foalFor} from './solver.js';
const root=path.resolve(import.meta.dirname,'..'),html=fs.readFileSync(root+'/dist/web/index.html','utf8'),code=fs.readFileSync(root+'/dist/web/app.js','utf8');
const until=async(f,what)=>{for(let i=0;i<400;i++){const v=f();if(v)return v;await new Promise(r=>setTimeout(r,10));}throw Error('waited for '+what+' '+globalThis.dbg?.());};
async function up(o={}){
  const posts=[],data=fs.mkdtempSync(path.join(os.tmpdir(),'gh-'));
  const discord={whoIs:async c=>{assert.equal(c,'code-from-discord');return{id:'111',name:'Ix'};},instance:async()=>({users:['111'],channel:'9',guild:'8'}),postPicture:async(...a)=>{if(o.refuse?.())throw Object.assign(Error('no'),{status:403});posts.push(a);}};
  const s=app({appId:'555',clientSecret:'s',timeZone:'America/Los_Angeles',web:root+'/dist/web',assets:root+'/dist/assets',retryMs:1,now:o.now},{discord,store:store(data),log(){}});
  // a long game (random codes and disease) can leave the page's connection idle past Node's 5 s keep-alive, and a POST
  // on a socket the server has just closed fails; the page in Discord goes through its proxy instead
  s.keepAliveTimeout=120_000;
  await new Promise(r=>s.listen(0,'127.0.0.1',r));return{posts,base:'http://127.0.0.1:'+s.address().port,data,wins:[],down(){this.wins.forEach(w=>w.close());s.closeAllConnections();s.close();}};
}
const FRAME='?frame_id=f1&instance_id=i-1-gc-8-9&platform=mobile&guild_id=8&channel_id=9';
function page(x,{seed=1,query=FRAME,deny=false}={}){
  const errs=[],asked=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/stylesheet|css/i.test(e.message))errs.push(e.message);});vc.on('error',(...a)=>errs.push(String(a[0])));
  const d=new JSDOM(html,{runScripts:'outside-only',url:'https://555.discordsays.com/'+query,referrer:'https://discord.com/',virtualConsole:vc,pretendToBeVisual:true}),w=d.window;
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  w.scrollTo=()=>{};w.Math.random=mulberry(seed);w.structuredClone=v=>JSON.parse(JSON.stringify(v));w.fetch=(u,o)=>{asked.push(u);return fetch(x.base+u,o);};
  // The Discord side of the frame: says hello, then answers commands.
  const reply=m=>setTimeout(()=>w.dispatchEvent(new w.MessageEvent('message',{data:JSON.parse(JSON.stringify(m)),origin:'https://discord.com',source:w})),0),cmds=[];
  Object.defineProperty(w,'parent',{value:{opener:null,postMessage([op,p]){
    if(op===0)reply([1,{cmd:'DISPATCH',evt:'READY',nonce:null,data:{v:1,config:{cdn_host:'cdn.discordapp.com',api_endpoint:'//discord.com/api',environment:'production'}}}]);
    else if(op===1){cmds.push(p);reply([1,p.cmd==='AUTHORIZE'?(deny?{cmd:p.cmd,evt:'ERROR',nonce:p.nonce,data:{code:4009,message:'no'}}:{cmd:p.cmd,evt:null,nonce:p.nonce,data:{code:'code-from-discord'}}):{cmd:p.cmd,evt:null,nonce:p.nonce,data:{opened:true}}]);}}}});
  globalThis.dbg=()=>JSON.stringify([w.document.getElementById('gateMsg').textContent,errs,cmds,asked]);x.wins.push(w);w.eval(code);return{w,D:w.document,errs,cmds,asked,ready:()=>until(()=>!w.document.getElementById('game').hidden,'the game to open')};
}
const press=(D,s)=>{const b=typeof s==='string'?D.querySelector(s):s;assert.ok(b,'no '+s);assert.ok(!b.disabled,'disabled '+s);b.click();};
// Follows the computer's plan through the page's own buttons. need: the gamete the next cross up takes from this foal.
function play(D,P){
  const memo=new Map(),goal=()=>D.querySelector('.win .big'),top=plan(P),sp=top.space,G=new Map(P.pool.map((h,i)=>[i,h.g])); // genotypes by herd id
  const last=()=>Math.max(...[...D.querySelectorAll('#herd [data-see]')].map(b=>+b.dataset.see));
  const make=(node,sex,end,need)=>{
    if(node.pool!=null)return node.pool;const m=memo.get(node)||{},k=sex+need;if(m[k]!=null)return m[k];
    const f=make(node.f,'F',false,node.x),s=make(node.m,'M',false,node.y);if(goal())return 0;
    for(const i of[f,s]){const b=D.querySelector(`#herd [data-pick="${i}"]`);if(b.getAttribute('aria-pressed')!=='true')press(D,b);}
    press(D,'#bSee');const want=foalFor(sp,node,G.get(f),G.get(s),sex),name=coatName(want);
    for(let t=0;t<900;t++){
      if(t&&!D.getElementById('dlg').open)press(D,'#bSee'); // adding a foal closes the window
      const before=last(),w=[...D.querySelectorAll('[data-win]')].find(b=>b.dataset.win===name); // the goal: one tap, sex and code picked for you
      const b=[...D.querySelectorAll('[data-foal]')].find(b=>b.dataset.foal===name&&b.dataset.sex===sex);
      if(w)press(D,w);else if(b)press(D,b);else{press(D,[...D.querySelectorAll('[data-coat]')].find(b=>b.dataset.coat===name));for(let l=0;l<NL;l++){const g=D.querySelector(`[data-gene="${l}"][data-count="${want[l].join()}"]`);if(g)press(D,g);}press(D,`[data-add=${sex}]`);}
      if(goal())return 0;const id=last();if(end||id===before)continue; // a lost foal adds no card
      const g=P.random?passes(D,id,want,sp,need):want;
      if(g){press(D,'#bClose');m[k]=id;G.set(id,g);memo.set(node,m);return id;}
    }throw Error('stuck');};
  make(top,'F',true);
}
// With random codes: the foal's pairs at the searched loci, read off its card, if it can pass the gamete the plan needs
// next (any pair holding those copies will do, carriers too: a clear foal can always come of a carrier); else null.
// Codes must show, so random codes aren't played with hidden genetics here.
const passes=(D,id,want,sp,need)=>{
  const text=new Set([...D.querySelectorAll(`#herd [data-see="${id}"] .code span`)].map(s=>s.textContent)),g=want.slice();let at=need;
  for(let k=0;k<sp.S.length;k++){const l=sp.S[k],al=sp.vals[k],d=at%al.length,a=al[d];at=Math.floor(at/al.length);
    const ps=[];for(const x of al)for(const y of al)if(x>=0&&(y<0||x<=y))ps.push([x,y]);
    const p=ps.find(p=>text.has(geno(l,p)))||(LOCI[l].always?null:ps.find(p=>isPlain(l,p)));if(!p||!p.includes(a))return null;g[l]=p;}
  return g;};

test('settings come first, and a modifier that needs another stays locked until it is on',async()=>{
  const x=await up();try{
    const p=page(x,{seed:5}),{D}=p;await p.ready();const G=D.getElementById('game'),btn=k=>D.querySelector(`[data-mod=${k}]`);
    assert.ok(G.classList.contains('setting'));
    assert.ok(btn('d').disabled,'more disease locked without random codes');assert.ok(btn('a').disabled,'adult greys locked without hidden genetics');assert.ok(btn('w').disabled,'no dominant white locked without hidden genetics');
    press(D,'[data-mod=r]');press(D,'[data-mod=d]');press(D,'[data-mod=h]');press(D,'[data-mod=a]');
    press(D,'#bStart');assert.ok(!G.classList.contains('setting'));
    assert.match(D.getElementById('sum').textContent,/Random codes · Hidden genetics · More disease · Adult greys \(×18\)/);
    press(D,'#bSettings');assert.ok(G.classList.contains('setting'));press(D,'[data-mod=r]');assert.ok(btn('d').disabled,'locked again once random codes is off');
    press(D,'#bStart');assert.doesNotMatch(D.getElementById('sum').textContent,/More disease/);
  }finally{x.down();}});

test('the foal list puts the goal first, then most green genes, then most green and yellow, then most yellow',async()=>{
  const x=await up();try{
    const p=page(x,{seed:9}),{D}=p;await p.ready();press(D,'#level [data-v=medium]');press(D,'#bStart');
    const picks=[...D.querySelectorAll('#herd .pick')],sexOf=b=>/stallion/.test(b.closest('.card').textContent)?'M':'F';
    let checked=0;
    for(const f of picks.filter(b=>sexOf(b)==='F'))for(const m of picks.filter(b=>sexOf(b)==='M')){
      if(f.getAttribute('aria-pressed')!=='true')f.click();if(m.getAttribute('aria-pressed')!=='true')m.click();press(D,'#bSee');
      const cards=[...D.querySelectorAll('#dlgIn .card')].filter(c=>!c.classList.contains('hit')).map(c=>({g:c.querySelectorAll('.code .need').length,y:c.querySelectorAll('.code .half').length}));
      for(let i=1;i<cards.length;i++){const a=cards[i-1],b=cards[i];
        assert.ok(a.g>b.g||(a.g===b.g&&(a.g+a.y>b.g+b.y||(a.g+a.y===b.g+b.y&&a.y>=b.y))),`order at ${i}: ${JSON.stringify(cards)}`);}
      checked+=cards.length;D.getElementById('dlg').close();}
    assert.ok(checked>20,'checked '+checked+' foals');
  }finally{x.down();}});

for(const[level,mods]of[['easy',''],['medium',''],['medium','r'],['easy','h'],['easy','rd']])test(`plays ${level} ${mods||'plain'} to the goal and posts the tree`,async()=>{
  const x=await up();try{
    const p=page(x,{seed:level.length*7+mods.length}),{D}=p;await p.ready();
    assert.equal(p.cmds[0].args.scope.join(),'identify');assert.ok(p.asked.every(u=>u.startsWith('/.proxy/api/')),p.asked.join());
    assert.ok(D.getElementById('game').classList.contains('setting'),'settings come first');
    press(D,`#level [data-v=${level}]`);for(const m of mods)press(D,`[data-mod=${m}]`);press(D,'#bStart');assert.ok(!D.getElementById('game').classList.contains('setting'));
    const {day}=dayIn('America/Los_Angeles'),P=puzzle(level,dailyIndex(level,day),mods);
    assert.equal(D.getElementById('goalName').textContent.toLowerCase(),coatName(P.goal));assert.equal(D.querySelectorAll('#herd .card').length,P.pool.length);
    play(D,P);const shown=D.querySelector('.win .big').textContent;
    await until(()=>/posted in the channel/.test(D.getElementById('postNote').textContent),'the post, got: '+D.getElementById('postNote').textContent);
    assert.equal(x.posts.length,1);const[channel,m,png,file]=x.posts[0];assert.equal(channel,'9');assert.ok(png.length>50000);assert.match(file,/^SPOILER_/);
    assert.ok(m.content.includes(`**${shown}**`),m.content+' / '+shown);assert.ok(D.getElementById('bPost').hidden);
    await until(()=>/1 finished/.test(D.getElementById('scoresT').textContent),'the scores');assert.match(D.getElementById('scoresL').textContent,/Ix \(you\)/);
    // open it again on another device: same game, same best, and nothing posted twice
    await until(()=>fs.readFileSync(x.data+'/players/111.json','utf8').includes('"posted":true'),'the save');
    const q=page(x);await q.ready();assert.match(q.D.getElementById('goalPts').textContent,new RegExp('Your best: '+parseInt(shown)));
    assert.equal(q.D.getElementById('bSee').textContent,'See your result');press(q.D,'#bSee');assert.match(q.D.getElementById('postNote').textContent,/is posted/);assert.equal(x.posts.length,1);
    assert.deepEqual([...p.errs,...q.errs],[]);
  }finally{x.down();}});
test('when the bot may not post, the page says so and can try again',async()=>{
  let no=true;const x=await up({refuse:()=>no});try{
    const p=page(x),{D}=p;await p.ready();const{day}=dayIn('America/Los_Angeles');play(D,puzzle('easy',dailyIndex('easy',day),''));
    await until(()=>/couldn't post in this channel/.test(D.getElementById('postNote').textContent),'the reason');assert.equal(D.getElementById('bPost').textContent,'Try posting again');
    no=false;press(D,'#bPost');await until(()=>/is posted/.test(D.getElementById('postNote').textContent),'the post');assert.equal(x.posts.length,1);assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
test('endless, starting over, rules, notes and links work',async()=>{
  const x=await up();try{
    const p=page(x),{D,w}=p;await p.ready();press(D,'#mode [data-v=endless]');press(D,'#bNew');press(D,'#bAgain');press(D,'#bRules');assert.match(D.getElementById('dlgIn').textContent,/Best try/);press(D,'#bClose');
    press(D,'#herd [data-see="0"]');const n=D.getElementById('note');n.value='maybe silver';n.dispatchEvent(new w.Event('input'));press(D,'#bClose');assert.match(D.getElementById('herd').textContent,/Note: maybe silver/);
    D.querySelector('.foot a').click();await until(()=>p.cmds.some(c=>c.cmd==='OPEN_EXTERNAL_LINK'),'the link');
    await until(()=>fs.readFileSync(x.data+'/players/111.json','utf8').includes('maybe silver'),'the save');assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
test('outside Discord, or when sign-in is refused, it says what to do',async()=>{
  const x=await up();try{
    const p=page(x,{query:''});await until(()=>/type \/steedle/.test(p.D.getElementById('gateMsg').textContent),'the note');assert.ok(p.D.getElementById('game').hidden);
    const q=page(x,{deny:true});await until(()=>/Allow it/.test(q.D.getElementById('gateMsg').textContent),'the note');assert.ok(!q.D.getElementById('gateBtn').hidden);
  }finally{x.down();}});
