// ---- Horse drawing: our own shapes, coloured from what the database says shows on this horse (engine.shows) ----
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
const W='#fbf8f2',PINK='#e8b3a4';
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const DEG={slight:.3,partial:.6,strong:.85};
// Face white, from a star to a bald face; leg white up to a height (y of its top edge).
const FACE={star:'M162 17L165 15L168 18L165 21Z',snip:'M181 44L185 46L184 50L180 47Z',
  stripe:'M160 15C163 15 166 18 168 22L180 38C183 42 185 45 184 48L181 47L176 40L164 23C162 20 160 18 160 15Z',
  blaze:'M158 13C163 13 167 18 170 23L184 40C187 44 187 50 184 53L178 50L170 38L161 24C159 20 157 16 158 13Z',
  bald:'M155 9C163 11 168 17 172 25L186 41C189 47 187 56 180 57L172 53L163 38C158 30 154 20 155 9Z'};
const legWhite=(top,ragged)=>[0,1,2,3].map(i=>{const x=[50,118,36,130][i],t=top[i];if(!t)return'';
  return ragged?`<path d="M${x-14} ${t+4}L${x} ${t}L${x+6} ${t+5}L${x+14} ${t-2}L${x+24} ${t+3}V141H${x-14}Z" fill="${W}"/>`:`<path d="M${x-14} ${t}H${x+24}V141H${x-14}Z" fill="${W}"/>`;});
// Spots or speckles: n small shapes of colour c in a box, placed the same way for the same seed.
const dots=(seed,n,[x0,y0,x1,y1],r,c,op=1)=>{let s=seed*9301+49297,out='';const R=()=>(s=(s*9301+49297)%233280)/233280;
  for(let i=0;i<n;i++)out+=`<ellipse cx="${(x0+R()*(x1-x0)).toFixed(1)}" cy="${(y0+R()*(y1-y0)).toFixed(1)}" rx="${(r*(.6+R()*.6)).toFixed(1)}" ry="${(r*(.5+R()*.5)).toFixed(1)}"/>`;
  return `<g fill="${c}" opacity="${op}">${out}</g>`;};

// The colours and patterns to draw. Every effect here is one the gene file describes for the outcome the horse shows.
function look(g,adult=false){
  const s=shows(g),pg=s.pigment,ph=id=>s[id]?.[0],on=id=>s[id]?.[2]?s[id][0]:null; // on: the outcome shows (before masks)
  const base=pg.eumelanin==='absent'?0:pg.eumelanin==='points'?1:2;
  let r=['#a9542a','#8c4a27','#8c4a27'][base],k='#211a18',kb='#2b2727',hair=null,eye='#17110f',skin=null,freckle=false;
  // MATP: cream (one copy: red to gold, black barely), two creams and their look-alikes (both pigments very pale, pink
  // skin; blue eyes for two creams, blue or green for cream with pearl), pearl (both diluted, apricot, pale skin)
  const m=on('matp');
  if(m==='single-cream'){r='#d8a24c';kb='#3f332d';k=mix(k,'#4a3b33',.4);hair=base===0?'#f4e6c8':null;}
  else if(m==='double-dilute'||m==='pseudo-double-cream'||m==='snowdrop'){r=['#f2e4cc','#ecd8b8','#dac8ac'][base];kb='#dac8ac';k=['#f2e4cc','#dfbf94','#c9b292'][base];hair=base===0?'#fbf5ea':null;skin=PINK;
    if(m==='double-dilute')eye='#5d9fd0';if(m==='pseudo-double-cream')eye='#6fae9e';}
  else if(m==='classic-pearl'){r='#e2ad80';k='#6e5b4e';kb='#7a675a';skin='#d8a896';}
  // Champagne: red to gold, black to chocolate; pinkish freckled skin and amber eyes.
  if(on('champagne')){r=['#d9b26a','#c99f68','#8b6f5a'][base];kb='#8b6f5a';k='#7a5a44';hair=base===0?'#e7c98f':hair;skin='#d9a59a';freckle=true;eye='#b8862b';}
  if(on('mushroom'))r='#a68b73';                      // red pigment to a flat sepia
  if(on('myo5a')==='lavender-foal-syndrome'){r=mix(r,'#c8b8c8',.7);k=mix(k,'#b9a8bb',.7);kb=mix(kb,'#b9a8bb',.7);}
  // the coat before white: body, points (lower legs), mane and tail
  let b=base===2?kb:r,p=base===0?mix(r,'#000000',.12):k,mn=base===0?mix(r,'#000000',.15):mix(k,'#000000',.12);
  // Shade decides how far black spreads over a bay. Its outcomes are "silent" in the data (no coat change of their own),
  // but each one's description says what it does on a bay, so it is drawn on bays only.
  const sh=base===1&&!m?ph('shade'):null;
  if(sh==='lightest')b=mix(b,'#b0501f',.45);else if(sh==='light')b=mix(b,'#a24c22',.25);else if(sh==='dark')b=mix(b,k,.45);else if(sh==='darkest')b=mix(b,k,.8);
  if(on('silver')){if(base===2)b=mix(b,'#6b4f3e',.75);p=mix(p,'#6b4f3e',.45);mn='#ddd5c6';} // black to chocolate, its long hair to silver
  if(hair)mn=hair;
  const fl=on('flaxen');if(fl)mn=mix(mn,'#f3e2b5',{'mild-flaxen':.3,flaxen:.6,'strong-flaxen':.8,'extreme-flaxen':.92}[fl]);
  // Dun: the body lightened, head, legs, mane and tail spared, with primitive marks; nd1 gives the marks alone.
  const du=on('dun');let stripe=null;
  if(du==='dun'){b=mix(b,base===2?'#a9a39c':'#f0d7b0',base===2?.55:.45);stripe=mix(base===0?mix(r,'#000000',.25):k,'#000000',.1);}
  if(du==='primitive-marks')stripe=mix(base===0?r:k,'#000000',.3);
  const so=on('sooty'),pa=on('pangare');
  // White patterns: each is a flag for horseSVG, from the outcome that shows.
  const kit=on('kit'),spl=[on('mitf'),on('pax3')].filter(x=>x==='splash'||x==='splash-bold'),lp=on('leopard');
  if(spl.length)eye='#5d9fd0'; // splash: often blue eyes
  let gr=0,wh=false;
  // Grey: drawn part-way grey (a young horse, its colour still showing), or fully grey with Adult greys.
  if(on('grey')){if(adult){gr=2;b='#d8d5cf';p='#c3bfb8';mn='#ebe8e2';stripe=null;}else{gr=1;b=mix(b,'#c9c6c0',.4);p=mix(p,'#b9b5ae',.3);mn=mix(mn,'#e2ded8',.5);if(stripe)stripe=mix(stripe,'#c9c6c0',.4);}}
  if(kit==='dominant-white'){b=W;p='#efebe4';mn='#faf8f4';stripe=null;gr=0;wh=true;skin=PINK;} // white all over from birth, pink skin
  return{b,p,m:mn,base,eye,skin,freckle,stripe,gr,wh,sh,so,pa,
    to:!wh&&on('tobiano')==='tobiano',fr:!wh&&on('ednrb')==='frame-overo',kit:wh?null:kit,spl:wh?[]:spl,mk:wh?null:on('markings'),
    ro:!wh&&on('roan')==='roan',rb:wh?null:on('rabicano'),br:!wh&&on('brindle')==='brindle',ma:!wh&&on('manchado')==='manchado',lp:wh?null:lp,
    lpEye:!!lp,pale:!!skin&&!freckle};
}
let _h=0;
// A pattern's own random numbers: the same horse (seed and genes) always gets the same shapes.
const rng=(seed,g)=>{let h=(seed*2654435761)>>>0;for(const c of JSON.stringify(g)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
  return()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
function horseSVG(g,label,seed=0,adult=false){
  const L=look(g,adult),id='h'+(++_h),j=(seed*37%9)-4,k=(seed*53%7)-3;
  const far=mix(L.b,'#000000',.22),farP=mix(L.p,'#000000',.2),shade=mix(L.b,'#000000',.3),lite=mix(L.b,'#ffffff',.28);
  const gr=(n,a,b)=>`<linearGradient id="${id+n}" x1="0" y1="78" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="${a}"/><stop offset=".52" stop-color="${b}"/></linearGradient>`;
  // How much white each pattern puts on the legs (top edge per leg: far hind, far fore, near hind, near fore) and the face.
  let legs=[0,0,0,0],ragged=false,face=null,belly=0;
  const up=(t,rag)=>{legs=legs.map((v,i)=>t[i]&&(!v||t[i]<v)?t[i]:v);if(rag)ragged=true;};
  const faceUp=f=>{const o=['star','snip','stripe','blaze','bald'];if(!face||o.indexOf(f)>o.indexOf(face))face=f;};
  if(L.to)up([112,112,112,112]);
  if(L.fr)faceUp('blaze');
  // ordinary markings: from a star and a coronet up to a broad blaze and high stockings
  if(L.mk==='minimal-markings'){faceUp('star');up([0,0,132,0]);}
  if(L.mk==='markings'){faceUp('star');faceUp('snip');up([0,0,124,126]);}
  if(L.mk==='bold-markings'){faceUp('stripe');up([124,126,122,124]);}
  if(L.mk==='broad-markings'){faceUp('blaze');up([112,116,110,114]);}
  // KIT: sabino (bold legs, wide blaze, belly white, ragged edges) and the whiter outcomes beside it
  const K=L.kit,sab={sabino:1,'sabino-like':1,'sabino-to-white':2,'boosted-white':2,'near-white':3,'almost-white':3}[K]||0;
  if(sab){faceUp(sab>1?'bald':'blaze');up(sab>1?[96,98,94,96]:[106,108,104,106],true);belly=Math.max(belly,sab);}
  // splash: white legs with clean edges, white from the belly up, a broad blaze or bald face
  for(const x of L.spl){faceUp(x==='splash-bold'?'bald':'blaze');up(x==='splash-bold'?[92,94,90,92]:[110,112,108,110]);belly=Math.max(belly,x==='splash-bold'?3:1.5);}
  const hoof=legs.map(t=>t&&t<134||L.pale||L.wh?'#c9ad8c':'#3a322d');
  const legW=legWhite(legs,ragged);
  // Tobiano and frame are drawn fresh for each horse from its seed and its genes, so no two share a pattern.
  // Tobiano: smooth-edged white that crosses the topline, in two to four patches. Frame: ragged horizontal white on
  // the barrel and neck that stays off the back and the legs.
  const R=rng(seed,g),blob=(cx,cy,rx,ry,n,jag,smooth)=>{const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,f=1-jag/2+R()*jag;pts.push([cx+Math.cos(a)*rx*f,cy+Math.sin(a)*ry*f]);}
    if(!smooth)return `<path d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${W}"/>`;
    const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],f=v=>v.toFixed(1);let d=`M${m(pts[n-1],pts[0]).map(f).join(' ')}`;
    for(let i=0;i<n;i++){const q=m(pts[i],pts[(i+1)%n]);d+=`Q${f(pts[i][0])} ${f(pts[i][1])} ${f(q[0])} ${f(q[1])}`;}return `<path d="${d}Z" fill="${W}"/>`;};
  let tobPatch='';{const n=2+Math.floor(R()*3);for(let i=0;i<n;i++){const cx=48+R()*92;tobPatch+=blob(cx,48+R()*22,10+R()*16,22+R()*20,9,.5,true);}
    if(R()<.6)tobPatch+=blob(128+R()*10,52+R()*8,8+R()*6,12+R()*6,7,.4,true);}
  let frm='';{const n=1+Math.floor(R()*3);for(let i=0;i<n;i++)frm+=blob(60+R()*58,66+R()*14,10+R()*22,5+R()*9,14,.7,false);
    if(R()<.5)frm+=blob(130+R()*6,58+R()*6,5+R()*4,5+R()*4,9,.6,false);}
  // inside the body: shading, sooty, pangare, dun marks, brindle, roan, rabicano, then the white patterns
  let inner=`<path d="M30 96C60 78 110 92 150 70L150 104H30Z" fill="${shade}" opacity=".28"/><path d="M46 52C62 46 88 58 108 53C90 64 62 60 46 60Z" fill="${lite}" opacity=".35"/>`;
  if(L.sh==='darkest')inner+=`<g fill="#b0673a" opacity=".55"><ellipse cx="180" cy="49" rx="7" ry="6"/><ellipse cx="128" cy="86" rx="9" ry="5"/><ellipse cx="62" cy="84" rx="8" ry="5"/></g>`; // seal brown's tan soft points
  // sooty: dark over the topline, crest, shoulder and croup; the heavier, the further down
  if(L.so){const d={'faint-sooty':[.22,6],sooty:[.4,14],'heavy-sooty':[.55,24],'extreme-sooty':[.7,40]}[L.so];
    inner+=`<path d="M36 64C38 50 48 45 60 46C76 47 92 56 110 50C120 42 130 28 140 18L150 12L152 30C148 44 148 54 146 ${60+d[1]}C120 ${60+d[1]} 80 ${58+d[1]} 40 ${62+d[1]}Z" fill="${mix(L.b,'#000000',.55)}" opacity="${d[0]}"/>`;}
  // pangare: pale muzzle, eye rings, belly, flanks and inner legs
  if(L.pa){const o={'trace-pangare':.3,'mild-pangare':.45,pangare:.65,'strong-pangare':.85}[L.pa],c=mix(L.b,'#f4e2bc',.7);
    inner+=`<g fill="${c}" opacity="${o}"><ellipse cx="181" cy="50" rx="7" ry="7"/><circle cx="163.5" cy="27" r="5"/>${L.pa==='trace-pangare'?'':`<path d="M58 88C80 96 112 96 132 88L134 100H56Z"/><ellipse cx="70" cy="80" rx="12" ry="8"/><ellipse cx="126" cy="84" rx="8" ry="6"/>`}</g>`;}
  if(L.stripe)inner+=`<path d="M38 60C42 49 50 46.5 58 46.5C74 46.5 90 55.5 111 50" fill="none" stroke="${L.stripe}" stroke-width="4"/><g stroke="${L.stripe}" stroke-width="2" opacity=".75"><path d="M36 101H62M36 106H60M128 98H150M128 103H150M132 58L138 66"/></g><path d="M168 26L190 44L190 60L172 58Z" fill="${L.stripe}" opacity=".25"/>`;
  // brindle: irregular stripes from the back down the sides, neck and hindquarters
  if(L.br)inner+=`<g fill="none" stroke="${mix(L.b,'#000000',.4)}" stroke-width="2.2" opacity=".55" stroke-linecap="round">${[48,58,68,78,88,98,108,118,128,138].map((x,i)=>`<path d="M${x} ${48+i%3} C${x-4+i%2*8} 62 ${x+5} 72 ${x-2} ${90-i%2*6}"/>`).join('')}</g>`;
  // roan: white hairs evenly through the body; head, lower legs, mane and tail stay coloured
  if(L.ro)inner+=dots(seed+3,140,[40,48,148,98],1.1,W,.75);
  // rabicano: ticking from the flank and tail dock forward; the strong one has broken rib bars
  if(L.rb)inner+=dots(seed+5,L.rb==='strong-rabicano'?70:40,[40,60,100,96],1,W,.8)+(L.rb==='strong-rabicano'?`<g stroke="${W}" stroke-width="1.6" opacity=".7">${[82,90,98,106].map(x=>`<path d="M${x} 66L${x-2} 76M${x-1} 80L${x-3} 90"/>`).join('')}</g>`:'');
  if(L.gr)inner+=`<g fill="${mix(L.b,'#ffffff',.4)}" opacity="${L.gr===2?.3:.6}">${[[62,62],[78,58],[94,64],[110,60],[70,76],[88,80],[104,76],[120,70],[132,58],[56,74]].map(([x,y],i)=>`<circle cx="${x+(seed*7+i*3)%5}" cy="${y}" r="${4+i%3}"/>`).join('')}</g><path d="M150 14C160 18 176 30 190 40L190 60L170 60C160 54 152 46 150 30Z" fill="#ece9e3" opacity="${L.gr===2?.2:.5}"/>`;
  if(L.to)inner+=tobPatch;
  if(L.fr)inner+=frm;
  if(belly)inner+=`<path d="M48 ${96-belly*5}C70 ${86-belly*6} 110 ${86-belly*6} 140 ${92-belly*5}L146 106H44Z" fill="${W}"/>`+(ragged?dots(seed+7,30,[50,80-belly*6,140,92-belly*4],1.3,W):'');
  if(L.kit==='near-white'||L.kit==='almost-white')inner+=`<path d="M30 30H150V106H30Z" fill="${W}"/>`+dots(seed+9,6,[50,52,140,80],5,L.b)+`<path d="M140 10L160 20L156 40L142 34Z" fill="${W}"/>`;
  // manchado: broad white over the back, crest and croup, with rounded islands of the base colour; head, belly and legs coloured
  if(L.ma)inner+=`<path d="M36 64C38 50 48 45 60 46C76 47 92 56 110 50C120 42 130 28 140 18L148 14L150 30C146 44 144 56 140 70C110 76 70 76 38 72Z" fill="${W}"/>`+dots(seed+11,7,[48,52,134,70],5.5,L.b);
  // the leopard complex, by what PATN1 and PATN2 make of it
  const LP=L.lp,base=L.b,spot=(n,box,r)=>dots(seed+13,n,box,r,base);
  if(LP==='mottled')inner+=dots(seed+15,90,[60,52,120,94],1,W,.6)+dots(seed+17,8,[40,52,80,80],1.8,W);
  if(LP==='varnish-roan')inner+=`<path d="M30 10H192V106H30Z" fill="${W}" opacity=".62"/><g fill="${base}" opacity=".85"><ellipse cx="168" cy="38" rx="5" ry="4"/><ellipse cx="128" cy="60" rx="6" ry="9"/><ellipse cx="128" cy="88" rx="5" ry="4"/><ellipse cx="56" cy="58" rx="7" ry="6"/><ellipse cx="60" cy="88" rx="5" ry="4"/></g>`;
  if(LP==='leopard')inner+=`<path d="M30 0H192V106H30Z" fill="${W}"/>`+spot(34,[38,22,186,100],3.2);
  if(LP==='fewspot')inner+=`<path d="M30 0H192V106H30Z" fill="${W}"/>`+spot(5,[56,72,132,92],2.4);
  const blanket=(x,sp)=>`<path d="M36 64C38 50 48 45 60 46C72 47 ${x-12} 52 ${x} 52C${x+4} 64 ${x} 80 ${x-8} 90C70 92 52 90 40 84Z" fill="${W}"/>`+(sp?spot(sp,[40,50,x-6,86],2.8):'');
  if(LP==='blanket')inner+=blanket(92,9);
  if(LP==='snowcap')inner+=blanket(92,0);
  if(LP==='semi-leopard')inner+=blanket(122,16);
  // the face, then the muzzle's skin: pink under white or a pale coat, freckled for champagne
  if(face)inner+=`<path d="${FACE[face]}" fill="${W}"/>`+(face==='blaze'||face==='bald'||face==='stripe'?`<path d="${FACE.snip}" fill="${W}"/>`:'');
  const pinkNose=L.skin||(face&&face!=='star');
  inner+=`<path d="M176 36L190 40L190 60L172 58Z" fill="${pinkNose?(L.skin||PINK):'#1f1917'}" opacity="${pinkNose?.7:L.base===0?.15:.35}"/>`;
  if(L.freckle)inner+=dots(seed+19,14,[174,40,188,56],.7,'#7a5048',.8)+dots(seed+21,6,[158,22,169,32],.6,'#7a5048',.6);
  const tailW=(L.to?`<path d="M24 74C32 78 36 78 37.5 82C38 98 30 112 20 114C26 100 23 88 24 74Z" fill="${W}"/>`:'')
    +(L.ma?`<path d="M30 56C34 52 40 52 42 58C38 80 34 100 22 113C26 92 26 72 30 56Z" fill="${W}"/>`:'')
    +(L.rb?`<g stroke="${W}" stroke-width="2.4" opacity=".85"><path d="M30 58L41 60M28 64L39 66M27 70L38 72"/></g>`:'');
  const maneW=L.to?`<path d="M123 48C126 52 131 50 133 44C137 45 140 40 140 34L128 27C121 37 113 45 105 50C111 53 118 52 123 48Z" fill="${W}" opacity=".95"/>`:L.ma?`<path d="M140 34C145 33 146 27 146 22L134 18C126 30 118 42 108 50C120 50 132 44 140 34Z" fill="${W}" opacity=".9"/>`:'';
  const stripes=L.lp&&L.lp!=='fewspot'?`<g stroke="#2a221d" stroke-width=".9" opacity=".6"><path d="M45 134L45 140M48 134L49 140M137 134L137 140M140 134L141 140"/></g>`:''; // leopard: striped hooves
  return `<svg viewBox="12 0 180 146" role="img" aria-label="${label}"><defs>${gr('a',L.b,L.p)}${gr('f',far,farP)}<clipPath id="${id}c"><path d="${BODY}"/><path d="${LEGS[2]}"/><path d="${LEGS[3]}"/></clipPath><clipPath id="${id}g"><path d="${LEGS[0]}"/><path d="${LEGS[1]}"/></clipPath></defs>`
  +`<ellipse cx="96" cy="140" rx="68" ry="5" fill="#000" opacity=".18"/>`
  +`<path d="${LEGS[0]}${LEGS[1]}" fill="url(#${id}f)"/><g clip-path="url(#${id}g)">${legW[0]}${legW[1]}${L.lp==='leopard'||L.lp==='fewspot'?`<path d="M30 80H160V141H30Z" fill="${W}" opacity=".9"/>`:''}</g><path d="${HOOF[0]}${HOOF[1]}" fill="${mix(hoof[0],'#000000',.2)}"/>`
  +`<path d="${TAIL}" fill="${L.m}"/>${tailW}`
  +`<path d="${LEGS[2]}${LEGS[3]}" fill="url(#${id}a)"/><path d="${BODY}" fill="${L.b}"/>`
  +`<g clip-path="url(#${id}c)">${inner}${legW[2]}${legW[3]}${L.lp==='leopard'||L.lp==='fewspot'?`<path d="M30 100H160V141H30Z" fill="${W}" opacity=".9"/>`+(L.lp==='leopard'?spot(6,[36,104,148,128],2.6):''):''}</g>`
  +`<path d="${HOOF[2]}" fill="${hoof[2]}"/><path d="${HOOF[3]}" fill="${hoof[3]}"/>${stripes}<path d="${MANE}${LOCK}" fill="${L.m}"/>${maneW}`
  +`<path d="M152 53C156 47 155 40 151 35" fill="none" stroke="${shade}" stroke-width="1.5" opacity=".5"/>${L.lpEye?`<circle cx="163.5" cy="27" r="3.6" fill="${W}"/>`:''}<circle cx="163.5" cy="27" r="2.5" fill="${L.eye}"/><circle cx="164.2" cy="26.2" r=".8" fill="#fff"/><ellipse cx="181" cy="47" rx="1.6" ry="1.1" fill="#2a1d1a" opacity=".7"/></svg>`;
}

export {horseSVG,look,mix};
