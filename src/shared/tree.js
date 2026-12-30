// Draws the goal horse's family tree as one picture: the goal on the left, parents to the right, sire above dam.
import {horseSVG} from './horse.js';
import {LOCI,geno,isPlain,coatName,seenName,MODS,LEVELS,pl,cap} from './puzzle.js';

const CW=308,CH=112,GX=54,GY=16,PAD=36,HEAD=150;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const wrap=(words,max,lines)=>{const out=[''];for(const w of words){const t=out[out.length-1];if(t&&(t+' '+w).length>max)out.push(w);else out[out.length-1]=t?t+' '+w:w;}
  if(out.length>lines){out.length=lines;out[lines-1]=out[lines-1].slice(0,max-1)+'…';}return out;};

// bare: no header and no minimum width, with a tap target on each card (the in-game family tree view).
function treeSVG(game,{puzzleName,bare=false}){
  const HD=bare?0:HEAD;
  const{P,herd,winner,points}=game,shown=new Set();
  let row=0,depth=0;
  // Every horse is drawn each time it comes up, with its whole family, so inbreeding and repeated pairings show
  // Only a tree too big to read (over 256 founders' places) draws a repeat's family once.
  const leaves=new Map(),count=id=>{const h=herd[id];if(h.dam==null)return 1;if(!leaves.has(id))leaves.set(id,Math.min(1e6,count(h.sire)+count(h.dam)));return leaves.get(id);};
  const once=count(winner.id)>256;
  const lay=(id,d)=>{const h=herd[id],n={h,d};depth=Math.max(depth,d);
    if(once&&h.dam!=null&&shown.has(id))n.again=true;
    if(h.dam!=null&&!n.again){shown.add(id);n.sire=lay(h.sire,d+1);n.dam=lay(h.dam,d+1);n.y=(n.sire.y+n.dam.y)/2;}else n.y=row++;
    return n;};
  const root=lay(winner.id,0);
  const W=Math.max(PAD*2+(depth+1)*CW+depth*GX,bare?0:1040),H=HD+PAD*2+row*CH+(row-1)*GY,x0=PAD,y0=HD+PAD;
  const X=d=>x0+d*(CW+GX),Y=y=>y0+y*(CH+GY);
  let lines='',cards='';
  const card=n=>{const{h}=n,x=X(n.d),y=Y(n.y),mare=h.sex==='F',top=n===root,hide=P.hidden&&(P.random||!h.gen);
    const codes=P.active.filter(l=>LOCI[l].always||!isPlain(l,h.g[l])).map(l=>geno(l,h.g[l]));
    const coat=wrap(cap(top?coatName(h.g):seenName(h.g,P.adult)).split(' '),23,2),code=hide?['Code hidden']:wrap(codes,27,coat.length>1?2:3);
    const tall=27+coat.length*17+code.length*16+(n.again?18:0);let ty=y+Math.max(24,(CH-tall)/2+19),t=`<text x="${x+126}" y="${ty}" font-family="Rokkitt" font-weight="700" font-size="22" fill="#16291d">${esc(h.name)}<tspan font-family="Figtree" font-weight="400" font-size="13" fill="#48604f" dx="7">${mare?'mare':'stallion'}</tspan></text>`;
    ty+=1;for(const c of coat)t+=`<text x="${x+126}" y="${ty+=17}" font-family="Figtree" font-weight="700" font-size="14.500" fill="#16291d">${esc(c)}</text>`;
    ty+=1;for(const c of code)t+=`<text x="${x+126}" y="${ty+=16}" font-family="Figtree" font-weight="600" font-size="12.500" fill="#48604f">${esc(c)}</text>`;
    if(n.again)t+=`<text x="${x+126}" y="${ty+17}" font-family="Figtree" font-weight="600" font-size="12.500" fill="#1f4fbf">Family shown above</text>`;
    const pic=horseSVG(h.g,'',h.id,P.adult&&!top).replace('<svg ',`<svg x="${x+7}" y="${y+12}" width="110" height="${110*146/180}" `);
    cards+=`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="#fdfef9"/><path d="M${x+14} ${y}H${x+118}V${y+CH}H${x+14}A14 14 0 0 1 ${x} ${y+CH-14}V${y+14}A14 14 0 0 1 ${x+14} ${y}Z" fill="#b9d29a"/>${pic}${t}`+(top?`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="none" stroke="#1f4fbf" stroke-width="4"/>`:'');
    if(bare)cards+=`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="transparent" data-see="${h.id}" style="cursor:pointer"><title>${esc(h.name)}</title></rect>`;
    if(n.sire){for(const p of[n.sire,n.dam]){const a=x+CW,m=a+GX/2,b=X(p.d),y1=y+CH/2,y2=Y(p.y)+CH/2;lines+=`<path d="M${a} ${y1}H${m}V${y2}H${b}" fill="none" stroke="#6b8f5e" stroke-width="4" stroke-linejoin="round"/>`;card(p);}}
  };
  card(root);
  const mods=MODS.filter(m=>P.mods.includes(m[0])).map(m=>`${m[1]} ×${m[2]}`).join(', ');
  const f=(x,y,s,w,fam,fill,anchor,t)=>`<text x="${x}" y="${y}" font-family="${fam}" font-weight="${w}" font-size="${s}" fill="${fill}" text-anchor="${anchor}">${esc(t)}</text>`;
  const head=`<rect width="${W}" height="${HEAD}" fill="#1f4a30"/>`
    +f(PAD,60,46,700,'Rokkitt','#fdfef9','start',`${winner.name}'s family tree`)
    +f(PAD,92,20,600,'Figtree','#d5e6c4','start',`${cap(coatName(winner.g))} ${winner.sex==='F'?'mare':'stallion'}`)
    +f(PAD,120,17,400,'Figtree','#d5e6c4','start',puzzleName+(mods?'. '+mods:'')+(points.bonus?'. No inbreeding':''))
    +f(W-PAD,66,50,700,'Rokkitt','#fdfef9','end',`${points.total} points`)
    +f(W-PAD,96,18,600,'Figtree','#d5e6c4','end',`${pl(winner.gen,'generation')}, par ${P.par}`)
    +f(W-PAD,121,18,600,'Figtree','#d5e6c4','end',`${pl(game.foals,'foal')} bred`);
  return{width:W,height:H,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#e9f3d8"/>${bare?'':head}${lines}${cards}</svg>`};
}
export{treeSVG};
