// ---- Horse drawing: our own shapes, coloured from what the database says shows on this horse (engine.shows) ----
// Every pattern is laid out fresh for each horse from its seed and what can be seen on it, so no two horses share one,
// and the same horse always draws the same. A gene's look is drawn only where its outcome shows; the outcome's own
// description decides what it does, and the drawing only decides how that looks.
import {shows} from './engine.js';
const BODY='M110 50C119 42 130 27 140 17C143 13 147 11 151 11L152 4L157 11C162 14 166 21 171 29C176 36 184 43 185 48C186 53 182 57 177 56C172 55 168 51 162 49C157 48 154 49 152 53C149 60 148 68 146 76C144 86 137 92 128 94C113 99 92 99 78 94C70 92 62 92 54 90C42 87 35 74 37 62C38 52 47 46 58 46C74 46 90 55 110 50Z';
const LEGS=[ // far hind, far fore, near hind, near fore
 'M50 78C58 80 70 86 68 94C66 100 60 104 60 110C60 118 63 126 65 133L68 140L58 140L57 133C55 126 52 118 52 110C52 103 48 96 47 90Z',
 'M118 84L134 84C134 94 131 102 131 110C131 118 131 126 132 132L136 140L126 140L125 133C125 126 124 118 124 110C124 102 119 94 118 84Z',
 'M38 66C52 66 66 78 62 91C59 99 50 104 49 110C48 118 50 126 51 133L54 140L43 140L43 133C42 126 40 118 40 111C40 102 37 92 36 82Z',
 'M130 80L146 76C146 90 143 100 142 109C141 118 141 126 142 132L146 140L135 140L135 133C135 126 134 118 134 109C134 100 130 92 130 80Z'];
const HOOF=['M57 134L65 134L68 140L58 140Z','M125 134L132 134L136 140L126 140Z','M43 134L51 134L54 140L43 140Z','M135 134L142 134L146 140L135 140Z'];
const MANE='M152 8C143 9 136 14 130 23C123 34 114 44 105 50C111 53 118 52 123 48C126 52 131 50 133 44C137 45 140 40 140 34C145 33 146 27 146 22C150 20 153 14 152 8Z';
const LOCK='M151 9C156 11 161 17 163 25C158 22 153 18 150 13Z';
const TAIL='M44 50C34 48 26 56 24 70C22 86 27 98 20 114C29 113 36 104 37 92C38 80 36 68 42 60Z';
// the two halves of a two-coloured tail: each runs the whole length from the dock (the dark hair lies under the white)
const TAIL_IN='M42 57C37 66 37 80 37 92C36 104 29 112 20 114C25 104 28 92 29 80C30 70 35 62 42 57Z',TAIL_OUT='M44 50C34 48 26 56 24 70C22 86 27 98 20 114C24 102 25 88 28 74C30 62 36 54 44 52Z';
const STRANDS='M41 55C33 64 31 80 30 94C29 104 25 110 21 113M37 54C30 62 28 76 27 90M150 10C142 14 136 22 130 31C124 39 116 46 109 50M146 19C140 27 134 37 127 45';
// Where roan's white hairs go: the body, the neck, the tops of the legs (never below the knees and hocks) and a touch on
// the cheek; the rest of the head stays coloured. [cx, cy, rx, ry] before each horse's own jitter.
// Tobiano's zone: everything but the head, its edge following the back of the jaw and the throat in one curve
const TOBZ='M24 0H151C145 16 145 36 152 50C156 58 152 84 150 120H24Z';
// tile sizes for the white-hair texture and the dapples, unrelated to each other so no repeat lines up
const TICK=[25,17],DAP=[29,19];
const ROAN=[[88,72,56,32],[52,70,20,22],[132,42,14,24],[48,96,8,10],[138,96,8,10],[162,42,6,5]];
// The leopard complex's patchy roaning: zones its uneven patches fall in
const VZ=[[92,70,40,22],[56,64,18,18],[130,46,14,22],[96,56,40,10]];
// Frame's zones, in the order its white reaches them: the barrel, the lower neck, the shoulder, the flank [cx, cy, size]
const FRAME=[[96,74,1],[136,64,.45],[122,72,.7],[82,72,.7]];
// A frame splotch: long and level, its top and bottom edges jagged with teeth running sideways, kept off the back, the
// belly and the legs.
const frameShape=(R,cx,cy,hw,hh)=>{const top=[],bot=[],n=6,cl=([x,y])=>[Math.max(58,Math.min(150,x)),Math.max(55,Math.min(92,y))];
  for(let i=0;i<=n;i++){const t=-1+2*i/n,x=cx+t*hw,h=hh*Math.sqrt(Math.max(.05,1-t*t)),lean=hw/n*.7*(t<0?-1:1);
    top.push([x+lean,cy-h*(.8+R()*.35)],[x,cy-h*(.4+R()*.25)]);bot.push([x,cy+h*(.4+R()*.25)],[x+lean,cy+h*(.75+R()*.3)]);}
  return poly([[cx-hw*1.15,cy+(R()-.5)*hh*.4],...top,[cx+hw*1.15,cy+(R()-.5)*hh*.4],...bot.reverse()].map(cl));};
// places for spots, spread evenly (no two too close) over areas given as [cx, cy, rx, ry, weight]
const scatter=(R,n,areas,gap)=>{const out=[],tot=areas.reduce((s,a)=>s+a[4],0);for(let t=0;out.length<n&&t<n*12;t++){let w=R()*tot,a=areas[0];for(const x of areas)if((w-=x[4])<0){a=x;break;}
  const an=R()*Math.PI*2,d=Math.sqrt(R()),x=a[0]+Math.cos(an)*a[2]*d,y=a[1]+Math.sin(an)*a[3]*d;if(out.every(([u,v])=>Math.hypot(u-x,v-y)>gap))out.push([x,y]);}return out;};
const MUZZLE='M176 36L190 40L190 60L172 58Z';
const W='#fbf8f2',WF='#e6e1d8',PINK='#e8b3a4';
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const n1=v=>+v.toFixed(1),q=p=>n1(p[0])+' '+n1(p[1]);
const lerp=(a,b,t)=>a+(b-a)*t;
// shapes: a polygon (sharp, for jagged edges), or the same points rounded off (for clean edges)
const poly=pts=>'M'+pts.map(q).join('L')+'Z';
const smooth=pts=>{const n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let d='M'+q(m(pts[n-1],pts[0]));
  for(let i=0;i<n;i++)d+='Q'+q(pts[i])+' '+q(m(pts[i],pts[(i+1)%n]));return d+'Z';};
// n points round a centre, each pushed in or out by up to jag/2, the whole turned by rot
const ring=(R,cx,cy,rx,ry,n,jag,rot=0)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,f=1-jag/2+R()*jag,x=Math.cos(a)*rx*f,y=Math.sin(a)*ry*f;
  return[cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)];});
// The front of the face, poll to chin: face white lies along it, at u (0 the poll, 8 the muzzle, 10 the chin).
const EDGE=[[155,9],[160,13],[165,19],[169,25],[173,31],[177,36],[181,41],[184,45.5],[185.5,49],[184,53.5],[181,56.5]];
const edge=u=>{const i=Math.max(0,Math.min(9,Math.floor(u))),f=u-i,a=EDGE[i],b=EDGE[i+1],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty);
  return[a[0]+tx*f,a[1]+ty*f,ty/l,-tx/l];}; // the point, and the normal pointing out of the face
const faceBand=(R,u0,u1,w0,w1,jag)=>{const o=[],i=[];for(let k=0;k<=8;k++){const u=lerp(u0,u1,k/8),[x,y,nx,ny]=edge(u),w=lerp(w0,w1,k/8)*(1+(R()-.5)*jag);
  o.push([x+nx*4,y+ny*4]);i.unshift([x-nx*w,y-ny*w]);}return(jag>.3?poly:smooth)([...o,...i]);};
// where each leg's middle is at a height
const C110=[56,127.5,44.5,138],C133=[61,128.5,47,138.5];
const legX=(i,y)=>y>=110?lerp(C110[i],C133[i],(y-110)/23):C110[i];
// White on a leg up to the height t: an even top (coronet, pastern, sock, stocking), an irregular sock that runs up to
// a point or a slant, or a jagged, climbing sabino edge.
function legShape(R,i,t,kind){const x=legX(i,t);
  if(kind==='jag'){const pts=[[x-12,142]];for(let k=0;k<=6;k++){const sp=R()<.25?-6-R()*8:0;pts.push([x-12+k*4,t+(R()-.5)*7+sp]);}pts.push([x+12,142]);return poly(pts);}
  if(kind==='irr'){const xp=x+(R()-.5)*8,h=4+R()*7,a=R()<.5;return `M${n1(x-12)} ${n1(t+h*(a?.9:.2))}Q${n1(xp-3)} ${n1(t+1)} ${n1(xp)} ${n1(t-h*.5)}Q${n1(xp+3)} ${n1(t+1)} ${n1(x+12)} ${n1(t+h*(a?.2:.9))}V142H${n1(x-12)}Z`;}
  const s=(R()-.5)*3;return `M${n1(x-12)} ${n1(t+s)}Q${n1(x)} ${n1(t+(R()-.5)*2)} ${n1(x+12)} ${n1(t-s)}V142H${n1(x-12)}Z`;}

// The colours and patterns to draw. Every effect here is one the gene file describes for the outcome the horse shows.
function look(g,adult=false){
  const s=shows(g),pg=s.pigment,ph=id=>s[id]?.[0],on=id=>s[id]?.[2]?s[id][0]:null; // on: the outcome shows (before masks)
  const base=pg.eumelanin==='absent'?0:pg.eumelanin==='points'?1:2;
  // checked against a painter's swatches: sorrel/bright chestnut, blood bay, and a black that is a cool blue-black, never pure
  let r=['#a9542a','#8c4a27','#8c4a27'][base],k='#211a18',kb='#29282d',hair=null,eye='#17110f',skin=null,freckle=false;
  // MATP: cream (one copy: red to gold, black barely), two creams and their look-alikes (both pigments very pale, pink
  // skin; blue eyes for two creams, blue or green for cream with pearl), pearl (both diluted, apricot, pale skin)
  const m=on('matp');
  if(m==='single-cream'){r='#d8a24c';kb='#3f332d';k=mix(k,'#4a3b33',.4);hair=base===0?'#f4e6c8':null;}
  else if(m==='double-dilute'||m==='pseudo-double-cream'||m==='snowdrop'){r=['#f2e4cc','#ecd8b8','#dac8ac'][base];kb='#dac8ac';k=['#f2e4cc','#dfbf94','#c9b292'][base];hair=base===0?'#fbf5ea':null;skin=PINK;
    if(m==='double-dilute')eye='#5d9fd0';if(m==='pseudo-double-cream')eye='#6fae9e';}
  else if(m==='classic-pearl'){r='#e2ad80';k='#6e5b4e';kb='#7a675a';skin='#d8a896';}
  // Champagne: red to gold, black to chocolate (gold; amber with brown points; classic, a taupe); pinkish skin mottled
  // darker, amber eyes.
  if(on('champagne')){r=['#dcb46a','#cfa565','#8f7a66'][base];kb='#8f7a66';k='#6e4f3c';hair=base===0?'#ecd09a':hair;skin='#d6a3a6';freckle=true;eye='#b8862b';}
  if(on('mushroom'))r='#a68b73';                      // red pigment to a flat sepia
  if(on('myo5a')==='lavender-foal-syndrome'){r=mix(r,'#c8b8c8',.7);k=mix(k,'#b9a8bb',.7);kb=mix(kb,'#b9a8bb',.7);}
  // the coat before white: body, points (lower legs), mane and tail
  let b=base===2?kb:r,p=base===0?mix(r,'#000000',.12):k,mn=base===0?mix(r,'#000000',.15):mix(k,'#000000',.12);
  // Shade decides how far black spreads over a bay. Its outcomes are "silent" in the data (no coat change of their own),
  // but each one's description says what it does on a bay, so it is drawn on bays only.
  // Silver: black walked toward chocolate on the body (a desaturated brown on a black, never black), most of the way to
  // flaxen on the long hair, so the mane is cream with darker roots, never pure white; the legs go chocolate. Red is left
  // alone, so on a chestnut it draws nothing.
  const zv=base>=1&&on('silver'),kk=zv?mix(k,'#665248',.72):k;
  const sh=base===1&&!m?ph('shade'):null;
  if(sh==='lightest')b=mix(b,'#b0501f',.45);else if(sh==='light')b=mix(b,'#a24c22',.25);else if(sh==='dark')b=mix(b,kk,.45);else if(sh==='darkest')b=mix(b,kk,.8);
  if(zv){if(base===2)b=mix(b,'#665248',.75);p=mix(kk,'#9a7a62',sh==='dark'||sh==='darkest'?.5:.3);mn=mix(kk,'#efe0bf',.84);}
  if(hair)mn=hair;
  const fl=on('flaxen');if(fl)mn=mix(mn,'#f3e2b5',{'mild-flaxen':.3,flaxen:.6,'strong-flaxen':.8,'extreme-flaxen':.92}[fl]);
  // Dun: the body lightened, head, legs, mane and tail spared, with primitive marks; nd1 gives the marks alone.
  const du=on('dun');let stripe=null;
  if(du==='dun'){b=mix(b,base===2?'#b3a28f':'#f0d7b0',base===2?.55:.45);stripe=mix(base===0?mix(r,'#000000',.25):k,'#000000',.1);}
  if(du==='primitive-marks')stripe=mix(base===0?r:k,'#000000',.3);
  const so=on('sooty'),pa=on('pangare');
  // White patterns: each is a flag for horseSVG, from the outcome that shows.
  const kit=on('kit'),spl=[on('mitf'),on('pax3')].filter(x=>x==='splash'||x==='splash-bold'),lp=on('leopard');
  let gr=0,wh=false;
  // Grey: drawn part-way grey (a young horse, its colour still showing), or fully grey with Adult greys.
  if(on('grey')){if(adult){gr=2;b='#d9d6d0';p='#bdb9b2';mn='#ebe8e2';}else gr=1;}
  if(kit==='dominant-white'){b=W;p='#efebe4';mn='#faf8f4';stripe=null;gr=0;wh=true;skin=PINK;} // white all over from birth, pink skin
  const L={b,p,m:mn,base,eye,skin,freckle,stripe,gr,wh,sh,so,pa,zr:zv?kk:null,
    to:!wh&&on('tobiano')==='tobiano',fr:!wh&&on('ednrb')==='frame-overo',kit:wh?null:kit,spl:wh?[]:spl,mk:wh?null:on('markings'),
    ro:!wh&&on('roan')==='roan',rb:wh?null:on('rabicano'),br:!wh&&on('brindle')==='brindle',ma:!wh&&on('manchado')==='manchado',lp:wh?null:lp,
    lpEye:!!lp,pale:!!skin&&!freckle};
  // Fully grey, nothing of the colour under the grey can be seen: not the base, a dilution, its skin and eyes, or the
  // white hairs roan and rabicano mix in. White patterns still show, as they always have.
  if(gr===2)Object.assign(L,{base:-1,eye:'#17110f',skin:null,freckle:false,stripe:null,sh:null,so:null,pa:null,zr:null,ro:false,rb:null,pale:false});
  return L;
}
let _h=0;
// A pattern's own random numbers: the same horse (seed and what shows) always gets the same shapes.
const rng=(seed,g)=>{let h=(seed*2654435761)>>>0;for(const c of JSON.stringify(g)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
  return()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function horseSVG(g,label,seed=0,adult=false){
  // Only what shows goes into the random numbers, never the genotype: a carried or hidden gene can't move a single spot.
  const L=look(g,adult),id='h'+(++_h),key=JSON.stringify(L);
  // each pattern draws from its own stream, so one pattern's shapes don't move when another gene is added
  const S=k=>rng(seed*13+k,key);
  let{b,p,m:mn}=L;const defs=[],soft={};
  // A soft round fill that fades to nothing at its rim, one per colour, shared by everything drawn with it.
  const sf=(c,o)=>{const k=c+o;if(!soft[k]){soft[k]=id+'r'+Object.keys(soft).length;
    defs.push(`<radialGradient id="${soft[k]}"><stop offset=".2" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);}return `url(#${soft[k]})`;};
  const blob=(cx,cy,rx,ry,c,o)=>`<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${sf(c,n1(o))}"/>`;
  // Grey: a young grey's stage is the horse's own (from its seed, never its grey allele): white hairs first, then dapples,
  // then light grey. The head lightens first and the lower legs last; the muzzle and the skin round the eyes stay dark.
  let st=0;
  if(L.gr===1){st=.2+S(1)()*.65;b=mix(b,'#9d9a96',st*.55);b=mix(b,'#dcd9d3',Math.max(0,st-.35)*1.1);p=mix(p,'#8d8984',st*.45);mn=mix(mn,'#e2ded8',st*.7);}
  if(L.gr===2)st=1;
  // shadows lean cool (blue-black), highlights warm, as a painter lays them
  const far=mix(b,'#0e1424',.24),farP=mix(p,'#0e1424',.22),shade=mix(b,'#0e1424',.32);
  const gr=(n,a,c)=>`<linearGradient id="${id+n}" x1="0" y1="78" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="${a}"/><stop offset=".52" stop-color="${c}"/></linearGradient>`;
  defs.push(gr('a',b,p),gr('f',far,farP));
  // ---- white on the legs and the face, from every gene that puts it there ----
  const legs=[0,0,0,0],kinds=['','','',''],RL=S(2);
  const leg=(i,t,kind)=>{t=Math.max(78,t);if(!legs[i]||t<legs[i]){legs[i]=t;kinds[i]=kind;}};
  // n legs, hind legs first more often than not
  const someLegs=(n,lo,hi,kind)=>{const o=RL()<.7?[2,0,3,1]:[3,1,2,0];if(RL()<.5)[o[0],o[1]]=[o[1],o[0]];for(let j=0;j<n;j++)leg(o[j],lo+RL()*(hi-lo),kind(RL));};
  let face=null;const RF=S(3);
  // face white, 0 a star to 4 a bald face; the widest wins, its edge clean or jagged
  const faceUp=(lvl,style='clean')=>{if(!face||lvl>face.lvl||(lvl===face.lvl&&style!=='clean'))face={lvl,style};};
  // ordinary markings: a star or a coronet; a star and snip with a sock or two; a stripe and socks on most legs;
  // a wide blaze and high stockings
  const evenOrIrr=r=>r()<.3?'irr':'even';
  if(L.mk==='minimal-markings'){const r=RL();if(r<.65)faceUp(0);if(r>.5)someLegs(1,129,133,()=>'even');}
  if(L.mk==='markings'){faceUp(RF()<.6?1:0);someLegs(1+(RL()<.5),114,127,evenOrIrr);}
  if(L.mk==='bold-markings'){faceUp(2);someLegs(3+(RL()<.5),110,124,evenOrIrr);}
  if(L.mk==='broad-markings'){faceUp(3);someLegs(3+(RL()<.6),96,110,evenOrIrr);}
  // Tobiano: white legs below the knees and hocks, smooth white crossing the topline; minimal to extensive per horse.
  const RT=S(4),toE=L.to?.06+.9*(RT()+RT())/2:0;
  if(L.to)for(let i=0;i<4;i++)leg(i,(toE>.65?90:100)+RT()*14,'even');
  // Frame: a broadly white face, legs dark but for the odd coronet.
  const RO=S(5),frE=L.fr?.05+RO()*.95:0;
  if(L.fr){faceUp(RO()<.6?4:3);if(RO()<.25)leg(Math.floor(RO()*4),130,'even');}
  // KIT: sabino and the whiter outcomes beside it - bold, jagged white climbing the legs, belly white with roaned edges,
  // a wide blaze. How much is the horse's own, within what its outcome allows.
  const RK=S(6),K=L.kit,span={sabino:[.15,.55],'sabino-like':[.05,.7],'sabino-to-white':[.2,1],'boosted-white':[.45,1],'near-white':[.9,.98],'minimal-white':[0,.12]}[K];
  let sbE=span&&!(K==='minimal-white'&&RK()<.5)?lerp(span[0],span[1],RK()):-1;
  if(K==='almost-white')sbE=.97;
  if(sbE>=0){if(sbE<.12)faceUp(RK()<.5?0:2,'jag');else faceUp(sbE<.4?3:4,'jag');
    const n=sbE<.1?1+(RK()<.5):sbE<.3?2+Math.floor(RK()*3):4;someLegs(n,Math.max(80,118-sbE*70),Math.max(86,128-sbE*50),()=>'jag');}
  // Splash: white dipped from below - clean-edged white legs, white rising from the belly, a broad blaze or bald face
  // widest at the muzzle; anything from a star and a sock to nearly all white. Often blue eyes.
  const RS=S(7);let spE=-1,blueEye=false;
  for(const x of L.spl)spE=Math.max(spE,x==='splash-bold'?lerp(.6,1,RS()):RS()*.75);
  if(spE>=0){blueEye=RS()<.65;
    if(spE<.15){faceUp(spE<.07?0:3);someLegs(1+(RS()<.5),112,128,()=>'even');}
    else{faceUp(spE<.4?3:4);for(let i=0;i<4;i++)leg(i,Math.min(lerp(118,70,spE)+RS()*10,lerp(140,60,spE)+8),'even');}}
  // Leopard: full leopards and fewspots are white to the hooves, as are the whitest sabinos and splashes.
  if(L.lp==='leopard'||L.lp==='fewspot'||sbE>=.92||spE>=.95)for(let i=0;i<4;i++)leg(i,78,'even');
  // ---- the coat, inside the body ----
  let inner='';
  if(L.sh==='darkest')inner+=blob(181,49,9,8,'#b0673a',.6)+blob(126,86,11,7,'#b0673a',.5)+blob(62,84,10,7,'#b0673a',.5); // seal brown's tan soft points
  // sooty: dark laid over the topline, crest, shoulder and croup, fading down the sides; the heavier, the lower it reaches
  if(L.so){const[o,y]={'faint-sooty':[.3,54],sooty:[.5,66],'heavy-sooty':[.62,82],'extreme-sooty':[.72,104]}[L.so],c=mix(b,'#000000',.55);
    defs.push(`<linearGradient id="${id}k" x1="0" y1="40" x2="0" y2="${y}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`);
    inner+=`<path d="M24 0H170V${y+4}H24Z" fill="url(#${id}k)"/>`;}
  // pangare (mealy): pale soft areas with no edge at all, lightest at the extremes - muzzle and eye rings, then the belly,
  // behind the elbows, the flank and the insides of the legs, the cheeks on the strongest; a bay's points stay dark
  let mealyLegs=0;
  if(L.pa){const lv={'trace-pangare':0,'mild-pangare':1,pangare:2,'strong-pangare':3}[L.pa],c=mix(b,'#f8ebd0',.8),o=[.6,.75,.9,1][lv];
    inner+=blob(182,50,9+lv,8+lv*.8,c,o)+blob(163.5,27,5.4+lv*.5,5+lv*.5,c,o);
    if(lv>=1)inner+=blob(94,99,50+lv*4,7+lv*4,c,o)+blob(121,88,6+lv*2,5+lv,c,o*.8);
    if(lv>=2)inner+=blob(174,48,8,6,c,o*.8)+blob(64,86,10+lv*2,8+lv,c,o*.8);
    if(lv>=3)inner+=blob(170,40,10,9,c,o*.6);
    mealyLegs=lv>=2?(L.base===0?140:112):0;}
  if(L.stripe)inner+=`<path d="M38 60C42 49 50 46.5 58 46.5C74 46.5 90 55.5 111 50" fill="none" stroke="${L.stripe}" stroke-width="4"/><g stroke="${L.stripe}" stroke-width="2" opacity=".75"><path d="M36 101H62M36 106H60M128 98H150M128 103H150M132 58L138 66"/></g><path d="M168 26L190 44L190 60L172 58Z" fill="${L.stripe}" opacity=".25"/>`;
  // brindle: irregular stripes from the back down the sides, neck and hindquarters
  if(L.br)inner+=`<g fill="none" stroke="${mix(b,'#000000',.4)}" stroke-width="2.2" opacity=".55" stroke-linecap="round">${[48,58,68,78,88,98,108,118,128,138].map((x,i)=>`<path d="M${x} ${48+i%3} C${x-4+i%2*8} 62 ${x+5} 72 ${x-2} ${90-i%2*6}"/>`).join('')}</g>`;
  // White hairs mixed in (roan, rabicano, the leopard complex's roaning): one shared texture of short hairs lying with
  // the coat, its density the horse's own.
  // Two layers of unrelated sizes, each hair placed at random and leaning a little its own way, so no repeat or grid
  // shows; the layout is the horse's own.
  let tick=null;const ticks=dense=>{if(!tick){const R=S(19),z=12-dense*4,rot=-12-seed%9;tick=[];
      for(const[k,T,a]of[['t',TICK[0],rot],['u',TICK[1],rot+7]]){let d='';for(let i=0,n=Math.round(8*T*T/z/z);i<n;i++){const v=R();d+=`M${n1(R()*T)} ${n1(R()*T)}l${v<.33?'.2 1.2':v<.66?'.3 1.1':'.45 1'}`;}
        defs.push(`<pattern id="${id+k}" width="${T}" height="${T}" patternUnits="userSpaceOnUse" patternTransform="rotate(${a}) translate(${n1(R()*T)} ${n1(R()*T)})"><path d="${d}" stroke="${W}" stroke-width=".45" stroke-linecap="round"/></pattern>`);tick.push(`url(#${id+k})`);}}return tick;};
  const tickPaths=(d,dense,extra='')=>ticks(dense).map(f=>`<path d="${d}" fill="${f}"${extra}/>`).join('');
  // the area mixed-in white hairs cover, fading out at its edges: [cx, cy, rx, ry] ellipses
  let nm=0;const fade=(els,fill,o=1)=>{const k=id+'m'+(nm++);defs.push(`<mask id="${k}">${els.map(([x,y,rx,ry])=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${sf('#ffffff',1)}"/>`).join('')}</mask>`);
    return [].concat(fill).map(f=>`<path d="M24 0H192V142H24Z" fill="${f}" mask="url(#${k})"${o<1?` opacity="${n1(o)}"`:''}/>`).join('');};
  // Roan: white hairs mixed through the body and neck, a touch on the cheek; the rest of the head, the legs below the knees
  // and hocks, the mane and tail stay coloured (the data). How thick is the horse's own, a little uneven. White over red
  // reads pink, over black blue, both on a seal bay. Laid over dun stripes and sooty, under every pinto white. A heavy roan
  // keeps a dark inverted V on the upper legs, and now and then solid "corn spots" are left on the flank.
  if(L.ro){const R=S(8),d=R(),dk=L.sh==='dark'||L.sh==='darkest',cast=L.base===2||dk?'#e2e8f3':'#f7e3df';
    const area=ROAN.map(([x,y,rx,ry])=>[x+(R()-.5)*6,y+(R()-.5)*4,rx*(.85+R()*.2),ry*(.85+R()*.2)]);
    inner+=fade(area,cast,(L.base===2||dk?.3:.2)+d*.22)+fade(area,ticks(d));
    // a seal bay's tan soft points (flank, elbow, belly) read pink under the white
    if(dk)inner+=fade([[64,82,15,11],[124,86,10,8],[96,90,26,7]],'#f3d2d2',.35+d*.2);
    if(d>.6)inner+=`<path d="M42 93L48 104L54 93M132 93L138 104L144 93" fill="none" stroke="${p}" stroke-width="3" opacity=".5" stroke-linejoin="round"/>`;
    if(R()<.25)inner+=scatter(R,2+Math.floor(R()*3),[[70,74,14,10,1]],6).map(([x,y])=>blob(x,y,3+R()*2.5,2.5+R()*2,b,.85)).join('');}
  // rabicano: ticking from the flank and tail dock forward; the strong one has broken rib bars
  if(L.rb){const d=S(9)(),sr=L.rb==='strong-rabicano',R=S(10);inner+=fade([[58+R()*8,80,sr?44:30,sr?26:18],[46,64,12,14]],ticks(d))
    +(sr?`<g stroke="${W}" stroke-width="1.6" opacity=".7">${[82,90,98,106].map(x=>`<path d="M${x} 66L${x-2} 76M${x-1} 80L${x-3} 90"/>`).join('')}</g>`:'');}
  // grey: lighter over the head first; dapples in the middle stages, fading as the coat whitens. Three layers: dark smudges
  // laid first, lighter dots in the holes between them with star-ish edges, and the field's edge faded. Large and regular
  // over the hindquarters, smaller and broken toward the shoulder, the belly and the legs.
  if(st){const RG=S(11),light=mix(b,'#ffffff',.45),dark=mix(b,'#3a3d48',.35),dap=st===1?(RG()<.5?.25:0):st<.3?.25:st<.75?.7:.4;
    inner+=blob(166,30,22,19,mix(b,'#ffffff',.3),Math.min(.8,st*1.1));
    // each tile holds dapples scattered at random (no two too close, none on a grid), each a light star with a soft rim
    if(dap){const tile=(k,T,r,jag)=>{let d='';const w=(x,y)=>[[x,y,T/2,T/2,1]];
        for(const[x,y]of scatter(RG,Math.round(T*T/(r*r*9)),w(T/2,T/2),r*2.3))d+=poly(ring(RG,x,y,r*(.8+RG()*.4),r*(.7+RG()*.35),7,jag,RG()*3));
        defs.push(`<pattern id="${id}${k}" width="${T}" height="${T}" patternUnits="userSpaceOnUse" patternTransform="rotate(${n1(RG()*40)})"><rect width="${T}" height="${T}" fill="${dark}" opacity=".22"/><path d="${d}" fill="${light}" stroke="${light}" stroke-width="${n1(r*.7)}" stroke-opacity=".35" stroke-linejoin="round"/></pattern>`);return `url(#${id}${k})`;};
      const r=1.9+RG()*.6;
      inner+=fade([[58,66,22,20],[84,68,18,17]],tile('d',DAP[0],r,.25),dap)+fade([[112,72,20,15],[130,64,12,16],[94,90,28,7],[62,90,12,8]],tile('e',DAP[1],r*.62,.8),dap*.85);}}
  // ---- white patterns ----
  // The round dark spots of the leopard complex: their edges radiate unevenly from the middle, the hairs lying with the
  // coat, by a different amount on each spot. Three shapes per horse, reused for every spot.
  // Fills, made when first used: g the base colour, w white, and on the spotted leopard outcomes only, k a keyhole (a hole
  // in the white, so the coat shows through with its own shading), o an overlay (a deeper shade of the body, never black)
  // and h a halo (a greyish ring of mapped skin round a keyhole spot).
  let spots=null;const sk={},halo=mix(mix(b,'#6c6e78',.5),W,.45),sg=(c,a)=>`<stop offset="${a}" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/>`;
  const FILL={g:()=>sg(b,.58),w:()=>sg(W,.45),k:()=>sg('#000',.58),o:()=>sg(mix(b,'#140f0c',.3),.58),
    h:()=>`<stop offset=".5" stop-color="${halo}" stop-opacity="0"/><stop offset=".74" stop-color="${halo}" stop-opacity=".6"/><stop offset="1" stop-color="${halo}" stop-opacity="0"/>`};
  const spotAt=(R,x,y,r)=>({i:Math.floor(R()*3),x,y,a:Math.round(-30+R()*40),sx:r*(1+R()*.35),sy:r*(.8+R()*.2)});
  const useOf=(s,k,f=1)=>{if(!spots){spots=id+'p';const RP=S(12);defs.push([.3,.5,.75].map((j,i)=>`<path id="${spots+i}" d="${poly(ring(RP,0,0,1,1,16,j))}"/>`).join(''));}
    if(!sk[k]){sk[k]=1;defs.push(`<radialGradient id="${spots}${k}">${FILL[k]()}</radialGradient>`);}
    return `<use href="#${spots+s.i}" fill="url(#${spots}${k})" transform="translate(${n1(s.x)} ${n1(s.y)}) rotate(${s.a}) scale(${n1(s.sx*f)} ${n1(s.sy*f)})"/>`;};
  const spotUse=(R,x,y,r,white)=>useOf(spotAt(R,x,y,r),white?'w':'g');
  const WHOLE=[[92,72,54,24,10],[138,42,12,20,3],[168,32,9,14,2],[56,76,14,20,3]];
  // varnish: the colour kept over the bones the outcome names - cheekbone, shoulder, hip, the front of the knee, and on
  // varnish roan the elbow and stifle too
  const varnish=(R,o,v)=>`<g class="varnish">${[[171,40,6,5],[128,62,8,10],[56,58,8,7],[143,110,3.5,7],...(v?[[126,88,6,5],[64,84,6,6]]:[])].map(([x,y,rx,ry])=>blob(x+(R()-.5)*3,y+(R()-.5)*3,rx*(.8+R()*.5),ry*(.8+R()*.5),b,o)).join('')}</g>`;
  // manchado: broad clean white from the top down - back, crest, shoulder, croup - with smooth rounded islands of the base
  // colour left in it; the head, underside of the neck, belly and lower legs stay coloured
  if(L.ma){const R=S(13),e=.4+R()*.5,top=[];for(let x=30;x<=150;x+=12)top.push([x,58+e*22+(R()-.5)*8-(x>120?(x-120)*.5:0)]);
    inner+=`<path d="${smooth([[24,30],[60,38],[110,40],[140,6],[152,6],...top.reverse()])}" fill="${W}"/>`;
    let isl='';for(const[x,y]of scatter(R,4+Math.floor(R()*9),[[90,58,50,12,6],[136,36,8,14,2]],6))isl+=smooth(ring(R,x,y,2+R()*4,2+R()*3.5,7,.3,R()*3));inner+=`<path d="${isl}" fill="${b}"/>`;}
  // the leopard complex, by what PATN1 and PATN2 make of it
  const LP=L.lp,RP=S(14);
  if(LP==='mottled'||LP==='varnish-roan'){const v=LP==='varnish-roan',d=RP();
    // patchy, uneven roaning (never roan's even mix), over the forehead too, keeping its colour over the bones; varnish
    // roan whitens heavily and reaches down the legs
    const area=[[160,22,10,9],...Array.from({length:v?8:5},()=>{const a=VZ[Math.floor(RP()*VZ.length)];return[a[0]+(RP()-.5)*a[2],a[1]+(RP()-.5)*a[3],a[2]*(.6+RP()*.5),a[3]*(.6+RP()*.5)];})];
    if(v)area.push([48,102,8,9],[138,102,8,9]);
    inner+=fade(area,W,v?.55:.18)+fade(area,ticks(.5+d*.5))+varnish(RP,v?.95:.6,v);
    inner+=scatter(RP,v?4:7,[[70,68,30,16,3]],5).map(([x,y])=>spotUse(RP,x,y,.8+RP()*.8,true)).join('');} // a scatter of small white spots
  // The dark spots of the spotted outcomes: each horse has its own mix of keyholes, overlays and halos, and the spots get
  // smaller toward the head and down the legs, larger over the hindquarters.
  const MIX=/^(leopard|fewspot|blanket|semi-leopard)$/.test(LP)?{o:RP()<.45?.15+RP()*.35:0,h:RP()<.5?.25+RP()*.5:0}:null;
  const sizeAt=(x,y)=>x>150?.55:x>126&&y<60?.75:y>96?.6:x<64?1.12:1;
  let keys='',tops='',lpSz=0;
  const spotted=(n,areas,sz)=>{lpSz=sz;for(const[x,y]of scatter(RP,n,areas,sz*1.6)){const s=spotAt(RP,x,y,sz*(.6+RP()*.6)*sizeAt(x,y));
    if(RP()<MIX.o)tops+=useOf(s,'o');else{keys+=useOf(s,'k');if(RP()<MIX.h)tops+=useOf(s,'h',1.5);}}};
  // the white with its keyhole spots cut out of it, then the halos and overlays on top
  const sheet=d=>{if(keys)defs.push(`<mask id="${id}K"><path d="M24 0H192V142H24Z" fill="#fff"/>${keys}</mask>`);
    return `<path d="${d}" fill="${W}"${keys?` mask="url(#${id}K)"`:''}/>`+tops;};
  if(LP==='leopard'){const sz=1.8+RP()*2.2;spotted(Math.round(110/sz/sz*4+8),WHOLE,sz);inner+=sheet('M24 0H192V142H24Z');}
  // fewspot: almost all white, a handful of small spots left, usually on the flank, elbow and stifle, their colour soft at the edge
  if(LP==='fewspot'){const rem=[[126,88,6,5],[64,84,7,6],[70,70,8,6]].filter(()=>RP()<.6);
    spotted(3+Math.floor(RP()*5),[[66,82,8,6,2],[124,88,5,4,1],[62,70,10,8,1]],1.4+RP());inner+=sheet('M24 0H192V142H24Z')+rem.map(([x,y,rx,ry])=>blob(x,y,rx,ry,b,.4)).join('');}
  if(LP==='blanket'||LP==='snowcap'||LP==='semi-leopard'){
    // a white sheet over the hips and croup in one of three strengths (the hips; to the loin; to the back of the barrel),
    // reaching forward over the barrel on a semi-leopard, its front edge broken
    const fx=LP==='semi-leopard'?118+RP()*20:[64,84,104][Math.floor(RP()*3)]+(RP()-.5)*10,j=()=>(RP()-.5)*8;
    const sheetD=smooth([[20,30],[fx+j(),36],[fx+j(),56],[fx-4+j(),68],[fx-12+j(),78],[fx-24,86],[66,96],[54,100],[36,98],[20,84]]);
    const front=scatter(RP,6,[[fx-4,66,4,18,1]],3).map(([x,y])=>spotUse(RP,x+5,y,.8+RP()*.9,true)).join('');
    if(LP!=='snowcap'){const sz=1.6+RP()*1.8;spotted(Math.max(3,Math.round((fx-30)/sz/2.2)),[[(fx+30)/2,70,(fx-36)/2,18,1]],sz);}
    inner+=sheet(sheetD)+front;}
  // sabino: the belly white, jagged and roaned at its edge, rising up the sides with more white; at the top of the
  // range all white but for a few roaned remnants about the head and body
  if(sbE>=.12){const R=S(15);
    if(sbE>=.92){inner+=`<path d="M24 0H192V142H24Z" fill="${W}"/>`;
      let rem='';for(const[x,y,rx,ry]of[[152,14,5,6],[100,62,9,6],[150,40,4,5],[70,64,8,6]])if(R()<(sbE>=.96?.4:.75))rem+=poly(ring(R,x+(R()-.5)*8,y+(R()-.5)*6,rx,ry,11,.6));
      if(rem)inner+=`<path d="${rem}" fill="${b}"/>`+tickPaths(rem,.6);
      if(K==='almost-white')inner+=`<path d="M24 0H192V106H24Z" fill="${b}" opacity=".12"/>`;} // coloured hairs scattered through the body and head
    else{const y0=100-sbE*58,pts=[[34,110]];for(let x=34;x<=150;x+=5)pts.push([x,y0+((x-95)/55)**2*(30-sbE*12)+(R()-.5)*7-(R()<.2?5+R()*7:0)]);pts.push([150,110]);
      inner+=`<path d="${poly(pts)}" fill="${W}"/>`+tickPaths(poly(pts.map(([x,y],i)=>[x,i&&i<pts.length-1?y-7:y])),.5,' opacity=".8"');
      if(sbE>.6)inner+=`<path d="${poly(ring(R,140,60,8,12,12,.6))}${poly(ring(R,72,64,10,8,12,.6))}" fill="${W}"/>`;}}
  // splash: white rising from below with a clean edge, all white at the very top of the range
  if(spE>=.15){const y0=lerp(140,56,spE);if(spE>=.95)inner+=`<path d="M24 0H192V142H24Z" fill="${W}"/>`;
    else{const pts=[];for(let x=26;x<=154;x+=10+RS()*10)pts.push([x,y0+(RS()-.5)*9]);inner+=`<path d="${smooth([...pts,[160,150],[20,150]])}" fill="${W}"/>`;}}
  // tobiano: smooth white crossing the topline. Minimal: a shoulder bar and perhaps the tailhead; classic: two to four
  // upright patches running down into the white legs; extensive: white with coloured shields on the chest and flank.
  // The head stays coloured.
  let maneW=false;
  // Drawn as its zone (everything but the head) with rounded shields of colour left in it, so the white is never a floating
  // blob: it crosses the topline at one to three places (the withers most often first) and rises from the legs, its edges
  // concave and pointed where two shields meet, and it spreads down and across as the shields shrink.
  if(L.to){const R=RT,cand=[116+R()*6,80+R()*10,40+R()*4],nC=toE<.3?1:toE<.6?2:3,lo=1-toE;
    const cr=(R()<.65?cand:[cand[1],cand[0],cand[2]]).slice(0,nC).sort((a,b)=>a-b),edges=[22,...cr];if(cr[cr.length-1]<110)edges.push(128);
    // The colour left between the crossings: each part a cluster of overlapping rounds of its own sizes, so its edge is
    // rounded and the white between two parts comes to a point. As the white spreads they shrink and pull apart.
    const disc=(x,y,r)=>`M${n1(x-r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2*r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2*r)} 0`;let sh='';
    for(let i=0;i<edges.length-1;i++){const x0=edges[i],x1=edges[i+1],n=Math.max(1,Math.round((x1-x0)/26)),half=(x1-x0)/n/2;
      for(let k=0;k<n;k++){const cx=x0+half*(2*k+1),r=half+lerp(1,18,lo)-toE*6+R()*4;if(r<5)continue;
        sh+=disc(cx+(R()-.5)*4,lerp(70,74,lo)+(R()-.5)*8,r);
        // a smaller round or two at the top or bottom of the part, so no two parts share a shape
        for(let m=R()<.6?2:1;m--;){const t=R()<.5?-1:1;sh+=disc(cx+(R()-.5)*half,72+t*(r*.55+R()*4),r*(.45+R()*.25));}}}
    // the neck and chest: rounds down the neck from the throat, fewer as the white climbs it; the head is never white
    const nk=[[146,24],[139,36],[131,48],[124,58]],keep=Math.round(lo*1.25*nk.length+(cr[cr.length-1]<110?2:0));
    for(let k=0;k<Math.min(nk.length,keep);k++)sh+=disc(nk[k][0]+(R()-.5)*3,nk[k][1]+(R()-.5)*3,9+lo*7+R()*3);
    if(lo>.3)sh+=disc(140+(R()-.5)*4,76,8+lo*10);
    defs.push(`<mask id="${id}T"><path d="${TOBZ}" fill="#fff"/><path d="${sh}" fill="#000"/></mask>`);
    inner+=`<path d="M24 0H192V142H24Z" fill="${W}" mask="url(#${id}T)"/>`;
    maneW=toE>.72||cr[cr.length-1]>=110&&toE>.25;
    // the odd "ink spot" of colour inside the white, which goes with tobiano without being explained by it
    if(toE>.4&&R()<.35){const x=cr[0];inner+=Array.from({length:2+Math.floor(R()*3)},()=>spotUse(R,x+(R()-.5)*6,56+R()*10,.9+R()*.8)).join('');}}
  // frame: big jagged splotches across the middle of the side and the lower neck, never over the back, rarely to the belly
  // It grows out from the middle of the barrel, then the lower neck, shoulder and flank, its edges jagged and running sideways.
  if(L.fr&&frE>.2){const R=RO,n=frE<.4?1:frE<.7?2+(R()<.5):4;let d='';
    for(let i=0;i<n;i++){const[cx,cy,w]=FRAME[i];d+=frameShape(R,cx+(R()-.5)*6,cy+(R()-.5)*4,(10+frE*22)*w,(4+frE*8)*Math.sqrt(w));}
    inner+=`<path class="frame" d="${d}" fill="${W}"/>`;}
  // ---- the face: its white, then the muzzle's skin (pink under white or a pale coat, mottled for champagne) ----
  let pinkNose=false;
  inner+=`<path d="${MUZZLE}" fill="${L.skin||'#1f1917'}" opacity="${L.skin?.7:L.base===0?.15:.35}"/>`;
  if(face){const R=RF,{lvl,style}=face,jag=style==='jag'?.7:L.fr?.2:0,sp=spE>=.15&&lvl>=3;let d='';
    if(lvl<=1||(lvl===2&&R()<.5)){const[x,y,nx,ny]=edge(1.7+R()*.6),w=2.6+R()*1.4;d+=(jag?poly:smooth)(ring(R,x-nx*w*.45,y-ny*w*.45,w*1.1,w*.9,7,.5+jag*.4,R()*3));}
    if(lvl===1){d+=faceBand(R,6.4+R()*.5,8.4,2.6,4,jag);pinkNose=true;}
    if(lvl===2)d+=faceBand(R,1.6+R()*.6,6.4+R()*1.6,1.8+R()*.6,2+R()*.8,jag);
    if(lvl===3){d+=sp?faceBand(R,.8+R(),9.4,3+R()*2,9+R()*3,0):faceBand(R,.4+R()*.6,8.8,4+R()*2,6+R()*2.5,jag);pinkNose=true;}
    if(lvl===4){d+=faceBand(R,0,9.8,8.5+R()*3,11+R()*4,jag);pinkNose=true;}
    inner+=`<path class="face" d="${d}" fill="${W}"/>`;}
  if(pinkNose)inner+=blob(184.5,50.5,face.lvl===1?3:7,face.lvl===1?3.5:8,L.skin||PINK,.85); // pink skin shows through white on the muzzle
  else if(L.gr&&!L.skin)inner+=blob(181,49,8,8,'#2a2522',.55); // a grey's muzzle and eye skin stay dark
  if(L.gr&&!L.skin)inner+=blob(163.5,27,3.6,3.2,'#2a2522',.45);
  if(L.freckle){const R=S(16);inner+=[0,1,2,3,4,5,6,7,8].map(i=>blob(i<6?174+R()*13:157+R()*12,i<6?42+R()*13:22+R()*10,1+R()*1.4,.8+R(),'#7a5048',.8)).join('');}
  // ---- volume, laid over everything ----
  defs.push(`<linearGradient id="${id}v" x1="0" y1="72" x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#121a30" stop-opacity="0"/><stop offset="1" stop-color="#121a30" stop-opacity=".26"/></linearGradient>`);
  inner+=`<path d="M24 60H160V106H24Z" fill="url(#${id}v)"/>`+blob(78,53,34,6,'#fff0d4',.32)+`<path d="M135 56C128 66 125 76 127 88M70 56C61 64 59 76 65 88" fill="none" stroke="#000" stroke-width="1.2" opacity=".1"/>`;
  // ---- legs: white per leg, hooves pale under white, striped on a leopard-complex horse ----
  const allWhite=LP==='leopard'||LP==='fewspot'||sbE>=.92||spE>=.95,RW=S(17),legW=legs.map((t,i)=>t&&!(allWhite&&i>1)?`<path d="${legShape(RW,i,t,kinds[i])}" fill="${i<2?WF:W}"/>`:'');
  const hoof=legs.map(t=>t&&t<134||L.pale||L.wh?'#c9ad8c':'#3a322d');
  const stripes=L.lp?`<g stroke="#2a221d" stroke-width=".9" opacity=".6"><path d="M45 134L45 140M48 134L49 140M137 134L137 140M140 134L141 140"/></g>`:'';
  // a leopard's spots run down every leg to the hoof, small
  const legSpot=areas=>LP==='leopard'?scatter(RP,6,areas,4).map(([x,y])=>spotUse(RP,x,y,lpSz*(.6+RP()*.6)*sizeAt(x,y))).join(''):'';
  const legSpots=legSpot([[46,118,4,17,1],[138,118,4,17,1]]),farSpots=legSpot([[60,118,4,16,1],[128,118,4,16,1]]);
  // ---- the long hair: two-coloured where a pattern crosses it, the dark and the white both running from the dock ----
  const RH=S(18),tw=L.to&&(toE>.3||RH()<.5)?(RH()<.5?TAIL_IN:TAIL_OUT)+(toE>.72&&RH()<.5?(RH()<.5?TAIL_OUT:TAIL_IN):''):'';
  const tailW=(tw?`<path d="${tw}" fill="${W}"/>`:'')
    +(L.ma?`<path d="${TAIL}" fill="${W}"/><path d="M40 56C34 66 32 82 30 96C28 104 25 110 22 113" fill="none" stroke="${mn}" stroke-width="2.2" opacity=".8"/>`:'')
    +(L.rb?`<g stroke="${W}" stroke-width="2.4" opacity=".85"><path d="M30 58L41 60M28 64L39 66M27 70L38 72"/></g>`:'');
  const maneWhite=maneW?`<path d="M123 48C126 52 131 50 133 44C137 45 140 40 140 34L128 27C121 37 113 45 105 50C111 53 118 52 123 48Z" fill="${W}" opacity=".95"/>`
    :L.ma?`<path d="M140 34C145 33 146 27 146 22L134 18C126 30 118 42 108 50C120 50 132 44 140 34Z" fill="${W}" opacity=".9"/>`:'';
  const strands=`<path d="${STRANDS}" fill="none" stroke="${mix(mn,'#000000',.35)}" stroke-width=".8" opacity=".35"/>`;
  const eye=L.lpEye?`<circle cx="163.5" cy="27" r="3.6" fill="${W}"/>`:'',iris=blueEye&&L.eye==='#17110f'?'#5d9fd0':L.eye;
  return `<svg viewBox="12 0 180 146" role="img" aria-label="${label}"><defs>${defs.join('')}<clipPath id="${id}c"><path d="${BODY}"/><path d="${LEGS[2]}"/><path d="${LEGS[3]}"/></clipPath><clipPath id="${id}l"><path d="${LEGS[2]}"/><path d="${LEGS[3]}"/></clipPath><clipPath id="${id}g"><path d="${LEGS[0]}"/><path d="${LEGS[1]}"/></clipPath></defs>`
  +`<ellipse cx="96" cy="140" rx="68" ry="5" fill="#000" opacity=".18"/>`
  +`<path d="${LEGS[0]}${LEGS[1]}" fill="url(#${id}f)"/><g clip-path="url(#${id}g)">${mealyLegs?`<path d="M40 80H140V${mealyLegs}H40Z" fill="${mix(b,'#f6e6c4',.7)}" opacity=".35"/>`:''}${legW[0]}${legW[1]}${farSpots}</g><path d="${HOOF[0]}${HOOF[1]}" fill="${mix(hoof[0],'#000000',.2)}"/>`
  +`<path d="${TAIL}" fill="${mix(mn,b,.14)}"/>${L.zr?`<path d="M43 52C36 56 33 64 33 76" fill="none" stroke="${L.zr}" stroke-width="3.5" opacity=".5"/>`:''}${tailW}`
  +`<path d="${LEGS[2]}${LEGS[3]}" fill="url(#${id}a)"/><path d="${BODY}" fill="${b}"/>`
  +`<g clip-path="url(#${id}c)">${inner}</g><g clip-path="url(#${id}l)">${legW[2]}${legW[3]}${legSpots}</g>`
  +`<path d="${HOOF[2]}" fill="${hoof[2]}"/><path d="${HOOF[3]}" fill="${hoof[3]}"/>${stripes}<path d="${MANE}${LOCK}" fill="${mn}"/>${L.zr?`<path d="M152 9C143 10 136 15 130 24C123 35 114 45 106 50" fill="none" stroke="${L.zr}" stroke-width="2.6" opacity=".55"/>`:''}${strands}${maneWhite}`
  +`<path d="M152 53C156 47 155 40 151 35" fill="none" stroke="${shade}" stroke-width="1.5" opacity=".5"/>${eye}<circle cx="163.5" cy="27" r="2.5" fill="${iris}"/><circle cx="164.2" cy="26.2" r=".8" fill="#fff"/><ellipse cx="181" cy="47" rx="1.6" ry="1.1" fill="#2a1d1a" opacity=".7"/></svg>`;
}

export {horseSVG,look,mix};
