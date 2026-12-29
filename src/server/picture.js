import {initWasm,Resvg} from '@resvg/resvg-wasm';
import fs from 'node:fs';
import path from 'node:path';
import {treeSVG} from '../shared/tree.js';
let ready,fonts;
function load(assets){
  fonts=fs.readdirSync(assets).filter(f=>f.endsWith('.ttf')).map(f=>new Uint8Array(fs.readFileSync(path.join(assets,f))));
  return initWasm(fs.readFileSync(path.join(assets,'resvg.wasm')));
}
// The family tree as a PNG. Big trees are drawn smaller so the file stays easy to post.
async function treePNG(game,opts,assets){
  await(ready??=load(assets));
  const t=treeSVG(game,opts),zoom=Math.min(2,4000/Math.max(t.width,t.height));
  const r=new Resvg(t.svg,{fitTo:{mode:'zoom',value:zoom},font:{fontBuffers:fonts,loadSystemFonts:false,defaultFontFamily:'Figtree'}});
  const img=r.render(),png=Buffer.from(img.asPng());img.free();r.free();return png;
}
export{treePNG};
