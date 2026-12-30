// Plays the real built page in a stand-in browser, against the real server, with Discord itself faked on both sides.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {JSDOM,VirtualConsole} from 'jsdom';
import {app,dayIn} from '../src/server/app.js';import {store} from '../src/server/store.js';
import {puzzle,dailyIndex,BANK,LEVELS} from '../src/shared/puzzle.js';import {LOCI,NL,COAT,coatName,geno,isPlain,info,vetIssues,mulberry} from '../src/shared/engine.js';import {plan,foalFor,carries} from './solver.js';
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
function page(x,{seed=1,query=FRAME,deny=false,reduce=false}={}){
  const errs=[],asked=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/stylesheet|css/i.test(e.message))errs.push(e.message);});vc.on('error',(...a)=>errs.push(String(a[0])));
  const d=new JSDOM(html,{runScripts:'outside-only',url:'https://555.discordsays.com/'+query,referrer:'https://discord.com/',virtualConsole:vc,pretendToBeVisual:true}),w=d.window;
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  // jsdom draws no canvas: a stand-in 2D context counts how often the page asks for one (the effects' particles)
  const fx={canvases:0,buzz:[]};w.HTMLCanvasElement.prototype.getContext=function(){fx.canvases++;return new Proxy({},{get:(t,k)=>k in t?t[k]:()=>{}});};
  w.navigator.vibrate=p=>{fx.buzz.push(Array.from(p));return true;};if(reduce)w.matchMedia=q=>({matches:/reduce/.test(q),media:q,addEventListener(){}});
  w.scrollTo=()=>{};w.Math.random=mulberry(seed);w.structuredClone=v=>JSON.parse(JSON.stringify(v));w.fetch=(u,o)=>{asked.push(u);return fetch(x.base+u,o);};
  // The Discord side of the frame: says hello, then answers commands.
  const reply=m=>setTimeout(()=>w.dispatchEvent(new w.MessageEvent('message',{data:JSON.parse(JSON.stringify(m)),origin:'https://discord.com',source:w})),0),cmds=[];
  Object.defineProperty(w,'parent',{value:{opener:null,postMessage([op,p]){
    if(op===0)reply([1,{cmd:'DISPATCH',evt:'READY',nonce:null,data:{v:1,config:{cdn_host:'cdn.discordapp.com',api_endpoint:'//discord.com/api',environment:'production'}}}]);
    else if(op===1){cmds.push(p);reply([1,p.cmd==='AUTHORIZE'?(deny?{cmd:p.cmd,evt:'ERROR',nonce:p.nonce,data:{code:4009,message:'no'}}:{cmd:p.cmd,evt:null,nonce:p.nonce,data:{code:'code-from-discord'}}):{cmd:p.cmd,evt:null,nonce:p.nonce,data:{opened:true}}]);}}}});
  globalThis.dbg=()=>JSON.stringify([w.document.getElementById('gateMsg').textContent,errs,cmds,asked]);x.wins.push(w);w.eval(code);return{w,D:w.document,errs,cmds,asked,fx,ready:()=>until(()=>!w.document.getElementById('game').hidden,'the game to open')};
}
const press=(D,s)=>{const b=typeof s==='string'?D.querySelector(s):s;assert.ok(b,'no '+s);assert.ok(!b.disabled,'disabled '+s);b.click();};
// Follows the computer's plan (test/solver.js) through the page's own buttons. Each foal in the plan is bred once.
function play(D,P){
  const goal=()=>D.querySelector('.win .big'),top=plan(P),G=new Map(P.pool.map((h,i)=>[i,h.g])); // genotypes by herd id
  const last=()=>Math.max(...[...D.querySelectorAll('#herd [data-see]')].map(b=>+b.dataset.see));
  const make=node=>{
    if(node.pool!=null)return node.pool;
    const f=make(node.f),s=make(node.m),sex=node.sex,end=node===top;if(goal())return 0;
    for(const i of[f,s]){const b=D.querySelector(`#herd [data-pick="${i}"]`);if(b.getAttribute('aria-pressed')!=='true')press(D,b);}
    press(D,'#bSee');const want=foalFor(top,node,G.get(f),G.get(s),sex),name=coatName(want);
    for(let t=0;t<900;t++){
      if(t&&!D.getElementById('dlg').open)press(D,'#bSee'); // adding a foal closes the window
      const before=last(),w=[...D.querySelectorAll('[data-win]')].find(b=>b.dataset.win===name); // the goal: one tap, sex and code picked for you
      const b=[...D.querySelectorAll('[data-foal]')].find(b=>b.dataset.foal===name&&b.dataset.sex===sex);
      if(w)press(D,w);else if(b)press(D,b);else{press(D,[...D.querySelectorAll('[data-coat]')].find(b=>b.dataset.coat===name));for(let l=0;l<NL;l++){const g=D.querySelector(`[data-gene="${l}"][data-count="${want[l].join()}"]`);if(g)press(D,g);}press(D,`[data-add=${sex}]`);}
      if(goal())return 0;const id=last();if(end||id===before)continue; // a lost foal adds no card
      const g=P.random?passes(D,id,want,top,node):want;
      if(g){press(D,'#bClose');G.set(id,g);return id;}
    }throw Error('stuck');};
  make(top);
}
// With random codes: the foal's pairs at the loci the plan watches, read off its card, if it carries the copies its node
// must pass on (carriers too: a clear foal can always come of a carrier); else null.
// Codes must show, so random codes aren't played with hidden genetics here.
const passes=(D,id,want,top,node)=>{
  const text=new Set([...D.querySelectorAll(`#herd [data-see="${id}"] .code span`)].map(s=>s.textContent)),g=want.slice();
  for(const l of top.check.K){const al=LOCI[l].al.map((_,i)=>i).concat(LOCI[l].x?[-1]:[]);
    const ps=[];for(const x of al)for(const y of al)if(x>=0&&(y<0||x<=y))ps.push([x,y]);
    const p=ps.find(p=>text.has(geno(l,p)))||(LOCI[l].always?null:ps.find(p=>isPlain(l,p)));if(!p)return null;g[l]=p;}
  return carries(top,node,g)?g:null;};

test('settings come first, and a modifier that needs another stays locked until it is on',async()=>{
  const x=await up();try{
    const p=page(x,{seed:5}),{D}=p;await p.ready();const G=D.getElementById('game'),btn=k=>D.querySelector(`[data-mod=${k}]`);
    assert.ok(G.classList.contains('setting'));
    assert.ok(btn('d').disabled,'more disease locked without hidden genetics');assert.ok(btn('a').disabled,'adult greys locked without hidden genetics');assert.ok(btn('w').disabled,'no dominant white locked without hidden genetics');
    assert.ok(!btn('x').disabled,'decoys need nothing else');assert.equal(btn('x').textContent,'×1.5Decoys');
    press(D,'[data-mod=r]');assert.ok(btn('d').disabled,'random codes alone doesn\'t open more disease');press(D,'[data-mod=h]');press(D,'[data-mod=d]');press(D,'[data-mod=a]');
    press(D,'#bStart');assert.ok(!G.classList.contains('setting'));
    assert.match(D.getElementById('sum').textContent,/Random codes · Hidden genetics · More disease · Adult greys \(×27\)/);
    press(D,'#bSettings');assert.ok(G.classList.contains('setting'));press(D,'[data-mod=h]');assert.ok(btn('d').disabled,'locked again once hidden genetics is off');assert.ok(!btn('r').disabled);
    press(D,'#bStart');assert.doesNotMatch(D.getElementById('sum').textContent,/More disease/);
  }finally{x.down();}});

test('breeding shows counts on the add buttons, colours only genes the goal has, then the family tree view and Resume',async()=>{
  const x=await up();try{
    const p=page(x,{seed:4}),{D}=p;await p.ready();press(D,'#bStart');
    const lvl=D.querySelector('#level [aria-pressed=true]').dataset.v,picks=[...D.querySelectorAll('#herd .pick')],sexOf=b=>/stallion/.test(b.closest('.card').textContent)?'M':'F';
    picks.find(b=>sexOf(b)==='F').click();picks.find(b=>sexOf(b)==='M').click();press(D,'#bSee');
    const goalText=D.querySelector('#dlgGoal .code')?.textContent||'';
    for(const b of D.querySelectorAll('#dlgIn .code .need, #dlgIn .code .half'))
      for(const al of b.textContent.split(/[/ ]/).filter(t=>t&&t!=='clear'&&t!=='or'))assert.ok(goalText.includes(al),`coloured ${al} is in the goal's code ${goalText}`);
    const card=[...D.querySelectorAll('#dlgIn .card')].find(c=>!c.classList.contains('hit'));assert.ok(card,'a foal that is not the goal');
    const chooser=card.querySelector('[data-coat]');let btn;
    if(chooser){chooser.click();btn=D.querySelector('#dlgIn [data-add=F]:not([disabled])')||D.querySelector('#dlgIn [data-add=M]');}
    else btn=card.querySelector('[data-foal][data-sex=F]:not([disabled])')||card.querySelector('[data-foal][data-sex=M]');
    assert.match(btn.textContent,/0 in generation 1/);const sex=btn.dataset.add||btn.dataset.sex,coat=card.querySelector('.c').textContent;btn.click();
    D.getElementById('dlg').close();press(D,'#bSee');
    const again=[...D.querySelectorAll('#dlgIn .card')].find(c=>c.querySelector('.c').textContent===coat);
    let b2;if(again.querySelector('[data-coat]')){again.querySelector('[data-coat]').click();b2=D.querySelector(`#dlgIn [data-add=${sex}]`);}else b2=again.querySelector(`[data-foal][data-sex=${sex}]`);
    assert.match(b2.textContent,/1 in generation 1/);D.getElementById('dlg').close();
    press(D,'#view [data-v=tree]');assert.ok(D.getElementById('filter').hidden);assert.equal(D.querySelectorAll('#treeOf option').length,1);
    const r=D.querySelector('.treeview [data-see]');assert.ok(r,'tree cards can be tapped');r.dispatchEvent(new D.defaultView.MouseEvent('click',{bubbles:true}));assert.ok(D.getElementById('dlg').open,'tapping a tree card opens it');D.getElementById('dlg').close();
    press(D,'#view [data-v=cards]');
    press(D,'#bSettings');assert.equal(D.getElementById('bResume').hidden,false,'resume shows for a game under way');
    press(D,`#level [data-v=${lvl==='easy'?'medium':'easy'}]`);assert.match(D.getElementById('bResume').textContent,new RegExp('Resume: .*'+LEVELS[lvl][0]));
    press(D,'#bResume');assert.ok(!D.getElementById('game').classList.contains('setting'));
    assert.equal(D.querySelector('#level [aria-pressed=true]').dataset.v,lvl);assert.ok([...D.querySelectorAll('#herd .card')].some(c=>/Foal of/.test(c.textContent)),'back in the same game');
  }finally{x.down();}});
test('the foal list puts the goal first, then most green genes, then most green and yellow, then most yellow',async()=>{
  // medium first; the next levels too while fewer than 20 foals have been seen (it hangs on the day's puzzle)
  const x=await up();let checked=0;try{for(const lv of['medium','hard','expert']){if(checked>20)break;
    const p=page(x,{seed:9}),{D}=p;await p.ready();press(D,`#level [data-v=${lv}]`);press(D,'#bStart');
    const picks=[...D.querySelectorAll('#herd .pick')],sexOf=b=>/stallion/.test(b.closest('.card').textContent)?'M':'F';
    for(const f of picks.filter(b=>sexOf(b)==='F'))for(const m of picks.filter(b=>sexOf(b)==='M')){
      if(f.getAttribute('aria-pressed')!=='true')f.click();if(m.getAttribute('aria-pressed')!=='true')m.click();press(D,'#bSee');
      const cards=[...D.querySelectorAll('#dlgIn .card')].filter(c=>!c.classList.contains('hit')).map(c=>({g:c.querySelectorAll('.code .need').length,y:c.querySelectorAll('.code .half').length}));
      for(let i=1;i<cards.length;i++){const a=cards[i-1],b=cards[i];
        assert.ok(a.g>b.g||(a.g===b.g&&(a.g+a.y>b.g+b.y||(a.g+a.y===b.g+b.y&&a.y>=b.y))),`order at ${i}: ${JSON.stringify(cards)}`);}
      checked+=cards.length;D.getElementById('dlg').close();}}
    assert.ok(checked>20,'checked '+checked+' foals');
  }finally{x.down();}});

test('the level picker shows each level\'s gene count, beginner first and picked when nothing is saved, and the goal card its own par',async()=>{
  const x=await up();try{
    const p=page(x),{D}=p;await p.ready();
    assert.deepEqual([...D.querySelectorAll('#level button')].map(b=>[b.dataset.v,b.textContent]),Object.entries(LEVELS).map(([k,[n,g]])=>[k,n+'+'+g+' genes']));
    assert.deepEqual([...D.querySelectorAll('#level button')].map(b=>b.textContent),['Beginner+0 genes','Easy+2 genes','Medium+4 genes','Hard+6 genes','Expert+8 genes']);
    assert.equal(D.querySelector('#level [aria-pressed=true]').dataset.v,'beginner');
    const{day}=dayIn('America/Los_Angeles');
    for(const level of Object.keys(LEVELS)){press(D,`#level [data-v=${level}]`);const P=puzzle(level,dailyIndex(level,day),'');
      assert.equal(D.getElementById('goalPar').textContent,'Par: '+P.par+' generation'+(P.par===1?'':'s'),level);}
    assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
// The goal's green pairs at each gene, and its yellow alleles (in every green pair), worked out as the page does.
const greens=P=>{const nm=coatName(P.goal),pk=p=>p.slice().sort((a,b)=>a-b).join();
  return LOCI.map((L,l)=>{if(l>=COAT||!P.active.includes(l))return null;if(L.x)return new Set([pk(P.goal[l])]);
    const al=[...new Set(P.pool.flatMap(h=>h.g[l]).concat(P.goal[l]))].filter(i=>i>=0).sort((a,b)=>a-b),ok=new Set();
    for(const i of al)for(const j of al)if(i<=j){const g=P.goal.slice();g[l]=[i,j];if(!info(l,[i,j]).lost&&coatName(g)===nm)ok.add(pk([i,j]));}
    return ok.size&&ok.size<al.length*(al.length+1)/2?ok:null;});};
test('choosing a code starts each gene on a green choice where there is one, else on the most yellow, unless that foal can\'t be had',async()=>{
  const x=await up();try{
    const p=page(x,{seed:4}),{D}=p;await p.ready();let green=0,most=0,kept=0;
    for(const level of Object.keys(LEVELS)){press(D,'#bSettings');press(D,`#level [data-v=${level}]`);press(D,'#bStart');
    const{day}=dayIn('America/Los_Angeles'),P=puzzle(level,dailyIndex(level,day),''),N=greens(P),pk=s=>s.split(',').map(Number).sort((a,b)=>a-b).join();
    const yellow=(l,s)=>{const ps=[...N[l]].map(k=>k.split(',').map(Number)),w=ps[0].filter(a=>ps.every(q=>q.includes(a)));return s.split(',').map(Number).filter(a=>w.includes(a)).length;};
    const picks=[...D.querySelectorAll('#herd .pick')],sexOf=b=>/stallion/.test(b.closest('.card').textContent)?'M':'F';
    for(const f of picks.filter(b=>sexOf(b)==='F'))for(const m of picks.filter(b=>sexOf(b)==='M')){
      if(f.getAttribute('aria-pressed')!=='true')f.click();if(m.getAttribute('aria-pressed')!=='true')m.click();press(D,'#bSee');
      for(const name of [...D.querySelectorAll('#dlgIn [data-coat]')].map(b=>b.dataset.coat)){
        press(D,[...D.querySelectorAll('#dlgIn [data-coat]')].find(b=>b.dataset.coat===name));
        for(const fs_ of [...D.querySelectorAll('#dlgIn fieldset')]){
          const opts=[...fs_.querySelectorAll('[data-gene]')],l=+opts[0].dataset.gene;if(opts.length<2||!N[l])continue;
          const on=opts.find(b=>b.getAttribute('aria-pressed')==='true'),score=b=>N[l].has(pk(b.dataset.count))?100:yellow(l,b.dataset.count);
          const top=Math.max(...opts.map(score)),best=opts.find(b=>score(b)===top),isGreen=top===100;
          if(score(on)===top){isGreen?green++:most++;assert.equal(on.classList.contains('need'),isGreen,LOCI[l].id);continue;}
          // the one exception: the best choice makes a foal the pair can't have, or a different coat
          const was=on.dataset.count;press(D,best);
          assert.ok([...D.querySelectorAll('#dlgIn [data-add]')].every(b=>b.disabled),`${name} ${LOCI[l].id}: started on ${was}, though ${best.dataset.count} scores more and fits`);
          press(D,D.querySelector(`#dlgIn [data-gene="${l}"][data-count="${was}"]`));kept++;}
        press(D,'#dlgIn [data-act=back]');}
      D.getElementById('dlg').close();}}
    // (this bank's dailies give a few green starts: most genes with a choice there have no green option)
    assert.ok(green>=3&&most>=20,`checked ${green} green and ${most} most-yellow starts (${kept} kept their first choice)`);
    assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
for(const[level,mods]of[['beginner',''],['beginner','hd'],['easy',''],['medium',''],['medium','r'],['easy','h'],['easy','hd'],['medium','x'],['easy','hdx'],['hard',''],['expert','x']])test(`plays ${level} ${mods||'plain'} to the goal and posts the tree`,async()=>{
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
    const p=page(x),{D}=p;await p.ready();const{day}=dayIn('America/Los_Angeles');play(D,puzzle('beginner',dailyIndex('beginner',day),''));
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

// ---- Effects, the win takeover, the server board, the streak and the side quests
const daily=level=>{const{day}=dayIn('America/Los_Angeles');return puzzle(level,dailyIndex(level,day),'');};
const animated=D=>[...D.querySelectorAll('*')].filter(e=>/(^|\s)(fx-\S+|takeover|calm|counting|rays|tally|floater)(\s|$)/.test(e.getAttribute('class')||'')||e.tagName==='CANVAS');
// The win window's own text, buttons and the hooks the other tests use, whatever the effects.
function winHooks(D,shown){
  assert.match(D.querySelector('.win .big').textContent,/^\d+ points$/);if(shown)assert.equal(D.querySelector('.win .big').textContent,shown);
  assert.match(D.querySelector('.win h2').textContent,/You bred the goal horse/);assert.match(D.querySelector('.win').textContent,/for the level/);
  for(const s of['#postNote','#bPost','[data-act=again]','#questNote','.pic svg'])assert.ok(D.querySelector('#dlgIn '+s),s);assert.equal(D.getElementById('dlgT').textContent,'Goal reached');
}
test('effects off: a win and a new foal play no canvas, rays or animation classes, and nothing vibrates; the choice is saved',async()=>{
  const x=await up();try{
    const p=page(x,{seed:3}),{D}=p;await p.ready();
    assert.deepEqual([...D.querySelectorAll('#effects button')].map(b=>[b.dataset.v,b.getAttribute('aria-pressed')]),[['on','true'],['reduced','false'],['off','false']]);
    press(D,'#effects [data-v=off]');assert.equal(D.documentElement.dataset.fx,'off');assert.equal(D.querySelector('#effects [aria-pressed=true]').dataset.v,'off');
    press(D,'#bStart');play(D,daily('beginner'));
    winHooks(D);assert.ok(D.getElementById('dlg').open);assert.deepEqual(animated(D).map(e=>e.className||e.tagName),[]);
    await new Promise(r=>setTimeout(r,1500));assert.deepEqual(animated(D),[]);assert.equal(p.fx.canvases,0,'no canvas');assert.deepEqual(p.fx.buzz,[],'no vibration');
    await until(()=>fs.existsSync(x.data+'/players/111.json')&&fs.readFileSync(x.data+'/players/111.json','utf8').includes('"fx":"off"'),'the saved choice');
    const q=page(x);await q.ready();assert.equal(q.D.documentElement.dataset.fx,'off');assert.deepEqual([...p.errs,...q.errs],[]);
  }finally{x.down();}});
test('the win takeover: rays, a slammed title, the points counting up over the real score, confetti, a buzz; every hook stays',async()=>{
  const x=await up();try{
    const p=page(x,{seed:3}),{D,w}=p;await p.ready();assert.equal(D.documentElement.dataset.fx,'on','effects are on unless switched off');
    press(D,'[data-mod=x]');press(D,'#bStart');const P=puzzle('beginner',dailyIndex('beginner',dayIn('America/Los_Angeles').day),'x');play(D,P);
    const dlg=D.getElementById('dlg'),shown=D.querySelector('.win .big').textContent;winHooks(D,shown);
    assert.ok(dlg.classList.contains('takeover'));assert.ok(D.querySelector('.win .rays'),'rays');assert.ok(D.querySelector('.win h2').classList.contains('fx-slam'));
    const t=D.querySelector('.win .tally');assert.ok(t,'the count');assert.equal(t.getAttribute('aria-hidden'),'true');assert.equal(t.textContent,'0','it counts up from 0');
    assert.ok(D.querySelector('.win').classList.contains('counting'));
    await until(()=>D.querySelector('.floater'),'the ×1.5 floater');assert.equal(D.querySelector('.floater').textContent,'×1.5');
    await until(()=>!D.querySelector('.win .tally'),'the count to end');assert.equal(D.querySelector('.win .big').textContent,shown,'the real score never changed');
    assert.ok(p.fx.canvases>=1,'confetti on a canvas');assert.ok(p.fx.buzz.some(b=>b.length===3),'the win buzzes');
    await until(()=>/posted in the channel/.test(D.getElementById('postNote').textContent),'the post');assert.equal(x.posts.length,1);
    await until(()=>!D.querySelector('canvas'),'the canvas to go once the confetti is done');
    // opening the result again shows the same window, without the show
    dlg.close();press(D,'#bSee');winHooks(D,shown);assert.ok(!dlg.classList.contains('takeover'));assert.ok(!D.querySelector('.win .rays'));
    // another window doesn't keep the takeover look
    press(D,'#bRules');assert.ok(!dlg.classList.contains('takeover'));assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
test('reduced motion (asked by the device): the win fades in with no rays, count, shake or canvas',async()=>{
  const x=await up();try{
    const p=page(x,{seed:3,reduce:true}),{D}=p;await p.ready();assert.equal(D.documentElement.dataset.fx,'reduced');
    press(D,'#bStart');play(D,daily('beginner'));winHooks(D);
    const dlg=D.getElementById('dlg');assert.ok(dlg.classList.contains('takeover')&&dlg.classList.contains('calm'));
    assert.deepEqual(animated(D).filter(e=>e!==dlg),[]);await new Promise(r=>setTimeout(r,800));assert.equal(p.fx.canvases,0);assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
test('a press pops its button, a new foal pops and buzzes once; with effects off neither',async()=>{
  const x=await up();try{
    for(const fxm of['on','off']){
      const p=page(x,{seed:4}),{D}=p;await p.ready();press(D,`#effects [data-v=${fxm}]`);press(D,'#bStart');
      press(D,'#bRules');assert.equal(D.getElementById('bRules').classList.contains('fx-pop'),fxm==='on','the Rules button pops');press(D,'#bClose');
      const picks=[...D.querySelectorAll('#herd .pick')],sexOf=b=>/stallion/.test(b.closest('.card').textContent)?'M':'F';
      picks.find(b=>sexOf(b)==='F').click();picks.find(b=>sexOf(b)==='M').click();press(D,'#bSee');
      const card=[...D.querySelectorAll('#dlgIn .card')].find(c=>!c.classList.contains('hit'));const chooser=card.querySelector('[data-coat]');
      if(chooser){chooser.click();(D.querySelector('#dlgIn [data-add]:not([disabled])')).click();}else card.querySelector('[data-foal]:not([disabled])').click();
      assert.ok(!D.getElementById('dlg').open,'the foal joined');
      const popped=D.querySelector('#herd .card.fx-pop, #barMsg.fx-pop');assert.equal(!!popped,fxm==='on','the new foal (or the bar) pops');
      assert.deepEqual(p.fx.buzz,fxm==='on'?[[14]]:[],'one short buzz for the new horse only');
      assert.deepEqual(p.errs,[]);
    }
  }finally{x.down();}});
test('after a daily win: the streak, today\'s side quests and the server board show under the summary',async()=>{
  const x=await up();try{
    const p=page(x,{seed:3}),{D}=p;await p.ready();press(D,'#bStart');
    await until(()=>!D.getElementById('extra').hidden,'the streak line');assert.match(D.getElementById('streak').textContent,/^Daily streak: a daily win starts one$/);
    assert.equal(D.querySelectorAll('#quests .q').length,3);assert.equal(D.querySelectorAll('#quests .q.done').length,0);
    assert.match(D.getElementById('boardT').textContent,/nobody yet/);
    play(D,daily('beginner'));await until(()=>/posted in the channel/.test(D.getElementById('postNote').textContent),'the post');
    await until(()=>/1 day/.test(D.getElementById('streak').textContent),'the streak');assert.match(D.getElementById('streak').textContent,/Daily streak: 1 day · a freeze is ready this week/);
    assert.doesNotMatch(D.getElementById('extra').textContent,/lose|don't|miss|hurry|restore/i,'no guilt or pressure');
    await until(()=>/1 player/.test(D.getElementById('boardT').textContent),'the board');assert.match(D.getElementById('boardL').textContent,/1\. Ix \(you\)/);assert.match(D.getElementById('boardL').textContent,/1 win/);
    const done=D.querySelectorAll('#quests .q.done').length,note=D.getElementById('questNote').textContent;
    assert.equal(!!note,done>0,'the win window names the side quests it did');if(done)assert.match(note,/^Side quests? done: /);
    assert.deepEqual(p.errs,[]);
  }finally{x.down();}});
