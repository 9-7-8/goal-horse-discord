// The GitHub Pages version: no server and no Discord. Games and best scores stay in this browser, and the
// family tree is drawn here and downloaded as a picture instead of being posted. Built by build-site.js in place of link.js.
import {replay,LEVELS} from '../shared/puzzle.js';
import {treeSVG} from '../shared/tree.js';
const KEY='goal-horse:',zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const store={get(k){try{const v=localStorage.getItem(KEY+k);return v==null?null:JSON.parse(v);}catch{return null;}},
  set(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v));}catch{}}};
// The day number in this browser's time zone, the same count the server uses (days since 1970).
const today=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(Date.now()).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day)/864e5;};
async function connect(){}
const scoresToday=async()=>null,boardAll=async()=>null; // boards, streaks and side quests are the Discord version's
const openLink=url=>open(url,'_blank','noopener');
const dayName=d=>new Date(d*864e5).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'});

// The picture is an SVG; a browser draws an SVG picture only with fonts inside it, so the page's fonts go in.
let fontCss=null;
const FONTS=[['Rokkitt',700,'rokkitt-latin-700-normal'],['Figtree',400,'figtree-latin-400-normal'],['Figtree',600,'figtree-latin-600-normal'],['Figtree',700,'figtree-latin-700-normal']];
const b64=buf=>{let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
async function fonts(){
  if(fontCss)return fontCss;
  const parts=await Promise.all(FONTS.map(async([f,w,file])=>`@font-face{font-family:${f};font-weight:${w};src:url(data:font/woff2;base64,${b64(await(await fetch('fonts/'+file+'.woff2')).arrayBuffer())}) format("woff2")}`));
  return fontCss=parts.join('');
}
async function finish(g){
  try{
    const game=replay(g),daily=g.day!=null;
    const name=(daily?'Daily puzzle, ':'Endless puzzle, ')+LEVELS[g.level][0].toLowerCase()+(daily?', '+dayName(g.day):'');
    const t=treeSVG(game,{puzzleName:name}),zoom=Math.min(2,4000/Math.max(t.width,t.height));
    const svg=t.svg.replace('>',`><style>${await fonts()}</style>`);
    const img=new Image();img.src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));await img.decode();
    const c=document.createElement('canvas');c.width=Math.round(t.width*zoom);c.height=Math.round(t.height*zoom);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${game.winner.name.replace(/[^\w -]/g,'')} family tree.png`;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    return{posted:false,why:'saved'};
  }catch(e){console.error(e);return{posted:false,why:'draw'};}
}
// How the page talks about the picture here.
const words={post:'Download the family tree',again:'Download it again',busy:'Drawing your family tree…',
  saved:'Your family tree is downloaded.',draw:'The family tree couldn\'t be drawn in this browser.',
  daily:'everyone gets the same puzzle until midnight where you are. Your games stay in this browser.'};
const people=()=>[];
export{store,today,connect,finish,scoresToday,boardAll,openLink,words,people};
