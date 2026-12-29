// Builds the GitHub Pages version into docs/: the same game, with link-site.js in place of link.js
// (no server, games kept in the browser, the family tree downloaded). Run: node build-site.js
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),at=(...p)=>path.join(root,...p),out=at('docs');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(at('docs','fonts'),{recursive:true});
const swap={name:'site-link',setup(b){b.onResolve({filter:/^\.\/link\.js$/},()=>({path:at('src/web/link-site.js')}));}};
await esbuild.build({entryPoints:[at('src/web/main.js')],outfile:at('docs/app.js'),bundle:true,format:'iife',target:['chrome111','safari16.4','firefox121'],minify:true,legalComments:'linked',logLevel:'warning',plugins:[swap]});
const foot=/<p class="foot">[^]*?<\/p>/;
let html=fs.readFileSync(at('src/web/index.html'),'utf8');if(!foot.test(html))throw Error('index.html has no foot line');
html=html.replace(foot,'<p class="foot">This is the browser version: your games, notes and best scores stay in this browser, and the family tree downloads as a picture. There is also a Discord version with shared daily scores; see <a href="https://github.com/9-7-8/goal-horse-discord">the project page</a>. Genes, lost-foal conditions and color names follow <a href="https://github.com/9-7-8/open-equine-genetics">Open Equine Genetics</a> (GPL-3.0-or-later).</p>');
fs.copyFileSync(at('src/web/app.css'),at('docs/app.css'));
// A version stamp on the script and style, so a browser holding an old copy fetches the new one.
const stamp=f=>crypto.createHash('sha256').update(fs.readFileSync(at('docs',f))).digest('hex').slice(0,10);
for(const f of['app.js','app.css']){const n=(html.match(new RegExp(`"${f.replace('.','\\.')}"`,'g'))||[]).length;if(n!==1)throw Error(f+' is linked '+n+' times in index.html');html=html.replace(`"${f}"`,`"${f}?v=${stamp(f)}"`);}
fs.writeFileSync(at('docs/index.html'),html);
for(const[p,f]of[['rokkitt','rokkitt-latin-700-normal'],['figtree','figtree-latin-400-normal'],['figtree','figtree-latin-600-normal'],['figtree','figtree-latin-700-normal']])fs.copyFileSync(at('node_modules','@fontsource',p,'files',f+'.woff2'),at('docs','fonts',f+'.woff2'));
fs.writeFileSync(at('docs/.nojekyll'),'');
for(const f of fs.readdirSync(out,{recursive:true}))if(fs.statSync(at('docs',f)).isFile())console.log(f,fs.statSync(at('docs',f)).size);
