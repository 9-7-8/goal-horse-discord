// Steedle's juice: pops, wobbles, sparkles, confetti, the win's count-up and floaters. The shape comes from a
// juice table and one fire() that plays an event's entry. Intensity scales with importance: small things stay small
// (a button press, a foal joining the herd), big things feel big (the win). k (0 to 1, how close a foal is to the
// goal) scales the foal effects. No sound of any kind. Vibration only on the win and on adding a horse, where the
// browser has it.
// Effects: 'on', 'reduced' (also when the device asks for less motion: no shake, no rays, no particles, quick fades)
// or 'off' (nothing at all: no canvas, no animation classes).
const JUICE={
  tap:{pop:1},                                            // any button
  added:{pop:1,vibrate:[14]},                             // a horse joins the herd
  green:{sparks:8,more:22},                               // ...with green genes: more sparks the closer to the goal
  dud:{wobble:1},                                         // ...with no green or yellow gene
  quest:{pop:1,sparks:10},                                // a side quest done
  win:{vibrate:[30,60,40],confetti:110,shake:4}};          // the goal horse

let chosen='on';
const reducedMotion=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const level=()=>chosen==='off'?'off':chosen==='reduced'||reducedMotion()?'reduced':'on';
function mode(m){chosen=['on','reduced','off'].includes(m)?m:'on';document.documentElement.dataset.fx=level();}
globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>mode(chosen));

// ---- one-shot classes, taken off again afterwards
function flick(el,cls,ms=520){if(!el||!el.isConnected)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el['_'+cls]);el['_'+cls]=setTimeout(()=>el.classList.remove(cls),ms);}

// ---- particles: one canvas, made when needed and removed when the last particle is gone. Inside an open dialog it
// goes in the dialog (a dialog is drawn above everything else); it stays within Discord's safe areas (CSS).
let cv=null,cx=null,parts=[],running=false;
const host=()=>document.querySelector('dialog[open]')||document.body;
function canvas(){
  if(cv&&cv.parentNode!==host()){host().append(cv);}
  if(cv)return cx;
  cv=document.createElement('canvas');cv.className='fx';cv.setAttribute('aria-hidden','true');host().append(cv);cx=cv.getContext('2d');
  if(!cx){cv.remove();cv=null;}return cx;
}
const GOLD=['#ffd75e','#ffb627','#fff1b0','#ffffff'],GREEN=['#7ee08a','#c8f7a8','#ffffff','#ffd75e'],CONF=['#ff6b8b','#ffd75e','#6be3ff','#9bff8a','#c79bff','#ff9d5c','#ffffff'];
const MAX=220;
function burst(x,y,n,o={}){
  if(level()!=='on'||n<1||!canvas())return;
  const r=cv.getBoundingClientRect();x-=r.left;y-=r.top;
  for(let i=0;i<n&&parts.length<MAX;i++){
    const a=o.up?-Math.PI/2+(Math.random()-.5)*1.6:Math.random()*Math.PI*2,sp=(o.speed||4)*(.4+Math.random()),cs=o.colors||GOLD;
    parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.lift||0),g:o.g??.12,life:1,decay:.014+Math.random()*.02,size:(o.size||3)*(.6+Math.random()*.8),
      c:cs[Math.floor(Math.random()*cs.length)],shape:o.shape||'dot',rot:Math.random()*6,vr:(Math.random()-.5)*.3});}
  if(!running){running=true;requestAnimationFrame(tick);}
}
function star(x,y,s){cx.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.35:s,a=i*Math.PI/4;cx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}cx.fill();}
function tick(){
  if(!cv){running=false;parts=[];return;}
  const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,dpr=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);
  parts=parts.filter(p=>p.life>0&&p.y<h+40);
  for(const p of parts){p.vy+=p.g;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life-=p.decay;
    cx.globalAlpha=Math.max(0,Math.min(1,p.life*1.5));cx.fillStyle=p.c;
    if(p.shape==='confetti'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillRect(-p.size,-p.size*.4,p.size*2,p.size*.8);cx.restore();}
    else if(p.shape==='star')star(p.x,p.y,p.size);
    else{cx.beginPath();cx.arc(p.x,p.y,p.size,0,7);cx.fill();}}
  cx.globalAlpha=1;
  if(parts.length)requestAnimationFrame(tick);else{running=false;cv.remove();cv=null;cx=null;} // nothing left: the canvas goes
}
function confetti(n){const w=innerWidth,h=innerHeight;for(let i=0;i<3;i++)burst(w*(.2+.3*i),h*.35,n/3,{colors:CONF,shape:'confetti',speed:7,lift:3,g:.18,size:4});}

// ---- the screen
function shake(el,px){
  if(level()!=='on'||!el)return;const t0=performance.now();
  (function f(){const k=1-(performance.now()-t0)/320;if(k<=0||!el.isConnected){el.style.translate='';return;}el.style.translate=`${(Math.random()-.5)*px*2*k}px ${(Math.random()-.5)*px*2*k}px`;requestAnimationFrame(f);})();
}
// "×3" rising from a point.
function floater(text,x,y){
  if(level()==='off')return;const d=document.createElement('div');d.className='floater';d.setAttribute('aria-hidden','true');d.textContent=text;
  d.style.left=x+'px';d.style.top=y+'px';host().append(d);setTimeout(()=>d.remove(),1300);
}
// Counts a number up in an element (eased), then calls done.
function countUp(el,from,to,ms,done){
  if(level()!=='on'){el.textContent=to;done?.();return;}const t0=performance.now();
  (function f(){const k=Math.min(1,(performance.now()-t0)/ms),v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(!el.isConnected)return;el.textContent=v;if(k<1)requestAnimationFrame(f);else done?.();})();
}
const vibrate=p=>{if(level()!=='off')try{navigator.vibrate?.(p);}catch{}};
const centre=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};};

/** Plays an event's juice. at: {el} (where it happened) and k, 0 to 1, how much it matters. */
function fire(name,{el=null,k=0}={}){
  const j=JUICE[name];if(!j||level()==='off')return;
  if(j.vibrate)vibrate(j.vibrate);
  if(level()!=='on')return; // reduced: vibration only, no motion
  if(j.pop&&el)flick(el,'fx-pop');
  if(j.wobble&&el)flick(el,'fx-wobble',480);
  if(j.sparks&&el){const c=centre(el);burst(c.x,c.y,Math.round(j.sparks+(j.more||0)*k),{up:true,speed:3.5+2*k,shape:'star',size:3+2*k,colors:name==='green'?GREEN:GOLD});}
  if(j.confetti)confetti(j.confetti);
  if(j.shake&&el)shake(el,j.shake);
}

// The win takeover: rays, a title that slams in, the points counting up from 0 (the level's points first, then the
// modifiers as a "×3" floater), and confetti. The real score stays in .big the whole time (screen readers and the
// tests read it); the count is drawn over it.
function win(box,{base,total,times}){
  const dlg=box.closest('dialog'),lv=level();if(lv==='off'||!dlg)return;
  dlg.classList.add('takeover');if(lv==='reduced'){dlg.classList.add('calm');vibrate(JUICE.win.vibrate);return;}
  const rays=document.createElement('div');rays.className='rays';rays.setAttribute('aria-hidden','true');box.prepend(rays);
  box.querySelector('h2')?.classList.add('fx-slam');
  const score=box.querySelector('.score'),big=box.querySelector('.big');
  if(score&&big){const t=document.createElement('p');t.className='tally';t.setAttribute('aria-hidden','true');t.textContent='0';score.append(t);box.classList.add('counting');
    const end=()=>{t.remove();box.classList.remove('counting');flick(big,'fx-pop');};
    setTimeout(()=>countUp(t,0,base,900,()=>{
      if(times>1&&base!==total){const c=centre(t);floater('×'+times,c.x+60,c.y-10);setTimeout(()=>countUp(t,base,total,450,end),380);}else end();}),250);}
  fire('win',{el:box});
}
// Foal cards in the breeding window that show green genes get a glint, brighter the more green.
function glint(cards){if(level()!=='on')return;let i=0;for(const[c,k]of cards){if(i++>=8)break;c.style.setProperty('--k',k.toFixed(2));c.style.animationDelay=(i*60)+'ms';flick(c,'fx-glint',1200+i*60);}}
const on=()=>level()==='on';
export{JUICE,mode,level,on,fire,win,glint,burst,floater};
