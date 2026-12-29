// ---- Horse drawing: our own shapes, coloured from the genotype's visible coat ----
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
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function look(g){
  const base=g[0]===2?0:g[1]===2?2:1,c=g[2],si=g[3]>0&&base!==0,du=g[4]>0;
  let b=[['#a9542a','#d8a24c','#f2e4cc'],['#8c4a27','#cda263','#ecd8b8'],['#2b2727','#3d322d','#dac8ac']][base][c];
  let p=[['#a9542a','#dcae62','#f2e4cc'],['#1f1917','#241c18','#dfbf94'],['#1f1c1c','#2c2421','#cbb393']][base][c];
  let m=[['#93441f','#f7ecd4','#fbf5ea'],['#191413','#1d1613','#d9b487'],['#141212','#211a18','#c2a785']][base][c];
  if(du){b=c===2?mix(b,'#d9c3a0',.35):[['#d39a6e','#dfbd86'],['#c49c70','#c9ad80'],['#8f8a85','#93877b']][base][c];if(base===0&&c===0){p='#b0633a';m='#8f4522';}}
  if(si){if(c<2){if(base===2&&!du)b=['#5b4336','#6b5343'][c];if(base===2&&du)b=mix(b,'#a08c78',.4);p=base===2?mix(b,'#8a7563',.25):'#6f5848';m='#ddd5c6';}else{p=mix(p,'#f5ecdc',.5);m='#f5efe3';}}
  return{b,p,m,base,c,du,si,to:g[5]>0,fr:g[6]===1,stripe:du?(c===2?mix(p,'#a8875c',.35):si?'#5d4636':base===0?(c?'#b98d50':'#93441f'):'#231c19'):null};
}
let _h=0;
function horseSVG(g,label,seed=0){
  const L=look(g),id='h'+(++_h),j=(seed*37%9)-4,k=(seed*53%7)-3,W='#fbf8f2';
  const far=mix(L.b,'#000000',.22),farP=mix(L.p,'#000000',.2),shade=mix(L.b,'#000000',.3),lite=mix(L.b,'#ffffff',.28);
  const gr=(n,a,b)=>`<linearGradient id="${id+n}" x1="0" y1="78" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="${a}"/><stop offset=".52" stop-color="${b}"/></linearGradient>`;
  const pale=L.c===2,hoof=pale||L.to?'#c9ad8c':'#3a322d',legW=L.to?`<path d="M30 113Q90 104 150 113V135H30Z" fill="${W}"/>`:'';
  const tob=`<path d="M${84+j} 40C${100+j} 44 ${108+j} 40 ${112+j} 44C${110+j} 56 ${117+j} 66 ${108+j} 78C${102+j} 86 ${98+j} 96 ${86+j} 102C${76+j} 96 ${84+j} 82 ${78+j} 72C${72+j} 60 ${82+j} 52 ${84+j} 40Z" fill="${W}"/><path d="M34 ${74+k}C44 ${66+k} 56 ${74+k} 58 ${86+k}C58 98 40 100 30 98Z" fill="${W}"/><path d="M118 ${46+k}C128 ${40+k} 138 ${46+k} 142 ${58+k}C150 70 146 90 134 92C124 86 130 72 122 ${64+k}Z" fill="${W}"/>`;
  const frm=`<path d="M${58+j} 66L${66+j} 62L${74+j} 66L${84+j} 61L${95+j} 67L${106+j} 63L${113+j} 70L${109+j} 80L${99+j} 79L${90+j} 87L${79+j} 81L${69+j} 84L${60+j} 77Z" fill="${W}"/><path d="M126 ${54+k}L134 ${46+k}L141 ${52+k}L139 ${64+k}L131 ${70+k}Z" fill="${W}"/><path d="M160 13L190 40L190 60L170 60L166 46L158 28Z" fill="${W}"/>`;
  return `<svg viewBox="12 0 180 146" role="img" aria-label="${label}"><defs>${gr('a',L.b,L.p)}${gr('f',far,farP)}<clipPath id="${id}c"><path d="${BODY}"/><path d="${LEGS[2]}"/><path d="${LEGS[3]}"/></clipPath><clipPath id="${id}g"><path d="${LEGS[0]}"/><path d="${LEGS[1]}"/></clipPath></defs>`
  +`<ellipse cx="96" cy="140" rx="68" ry="5" fill="#000" opacity=".18"/>`
  +`<path d="${LEGS[0]}${LEGS[1]}" fill="url(#${id}f)"/><g clip-path="url(#${id}g)">${legW}</g><path d="${HOOF[0]}${HOOF[1]}" fill="${mix(hoof,'#000000',.2)}"/>`
  +`<path d="${TAIL}" fill="${L.m}"/>${L.to?`<path d="M24 74C32 78 36 78 37.5 82C38 98 30 112 20 114C26 100 23 88 24 74Z" fill="${W}"/>`:''}`
  +`<path d="${LEGS[2]}${LEGS[3]}" fill="url(#${id}a)"/><path d="${BODY}" fill="${L.b}"/>`
  +`<g clip-path="url(#${id}c)"><path d="M30 96C60 78 110 92 150 70L150 104H30Z" fill="${shade}" opacity=".28"/><path d="M46 52C62 46 88 58 108 53C90 64 62 60 46 60Z" fill="${lite}" opacity=".35"/>`
  +(L.stripe?`<path d="M38 60C42 49 50 46.500 58 46.500C74 46.500 90 55.500 111 50" fill="none" stroke="${L.stripe}" stroke-width="5"/><g stroke="${L.stripe}" stroke-width="2" opacity=".75"><path d="M36 101H62M36 106H60M128 98H150M128 103H150"/></g><path d="M168 26L190 44L190 60L172 58Z" fill="${L.stripe}" opacity="${pale?.15:.35}"/>`:'')
  +(!L.stripe&&(L.base===1||pale)?`<path d="M176 36L190 40L190 60L172 58Z" fill="${pale?'#e8b3a4':'#1f1917'}" opacity="${pale?.75:.4}"/>`:'')
  +(L.to?tob+legW:'')+(L.fr?frm:'')+`</g>`
  +`<path d="${HOOF[2]}${HOOF[3]}" fill="${hoof}"/><path d="${MANE}${LOCK}" fill="${L.m}"/>${L.to?`<path d="M123 48C126 52 131 50 133 44C137 45 140 40 140 34L128 27C121 37 113 45 105 50C111 53 118 52 123 48Z" fill="${W}" opacity=".95"/>`:''}`
  +`<path d="M152 53C156 47 155 40 151 35" fill="none" stroke="${shade}" stroke-width="1.500" opacity=".5"/><circle cx="163.500" cy="27" r="2.500" fill="${pale?'#5d9fd0':L.fr?'#6fa9d6':'#17110f'}"/><circle cx="164.200" cy="26.200" r=".8" fill="#fff"/><ellipse cx="181" cy="47" rx="1.600" ry="1.100" fill="#2a1d1a" opacity=".7"/></svg>`;
}

export {horseSVG,look,mix};
