import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('./',import.meta.url);
const config=JSON.parse(await readFile(new URL('scene.config.json',root),'utf8'));
const backgrounds={};
if(config.background?.source==='library'||config.background?.source==='custom'){
 const {resolve,sep}=await import('node:path');
 const project=resolve(fileURLToPath(root));
 const catalog=JSON.parse(await readFile(new URL('assets/backgrounds/catalog.json',root),'utf8'));
 for(const mode of ['day','dusk','night']){
  const selected=config.background.images?.[mode];if(!selected)continue;
  const record=catalog.find(item=>item.id===selected);
  const relative=config.background.source==='library'?(record?`assets/backgrounds/${record.file}`:null):selected;
  if(!relative)throw Error(`Unknown background ID: ${selected}`);
  const local=resolve(project,relative);
  if(!local.startsWith(project+sep))throw Error('Background must be a local file inside the generated project');
  const ext=local.split('.').pop().toLowerCase(),mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext];
  if(!mime)throw Error('Use PNG, JPG or WebP background images');
  backgrounds[mode]=`data:${mime};base64,${(await readFile(local)).toString('base64')}`;
 }
}
const result=await build({entryPoints:[fileURLToPath(new URL('src/main.js',root))],bundle:true,write:false,outdir:'memory',format:'iife',minify:true,target:'es2020',loader:{'.ttf':'dataurl','.png':'dataurl','.jpg':'dataurl'}});
const js=result.outputFiles.find(f=>f.path.endsWith('.js')).text,css=result.outputFiles.find(f=>f.path.endsWith('.css')).text;
let html=await readFile(new URL('index.template.html',root),'utf8');html=html.replace('/*STYLE*/',()=>css).replace('/*BUNDLE*/',()=>js.replaceAll('</script','<\\/script'));
const notices=await Promise.all(['licenses/project-LICENSE.txt','licenses/three-LICENSE.txt','assets/fonts/OFL.txt'].map(p=>readFile(new URL(p,root),'utf8')));
if(Object.keys(backgrounds).length)notices.push(await readFile(new URL('assets/backgrounds/NOTICE.md',root),'utf8'));
html=html.replace('</head>',()=>'<!-- Bundled code and font licenses\n'+notices.join('\n\n')+'\n--></head>');
html=html.replace('<script>',()=>'<script type="application/json" id="background-library">'+JSON.stringify(backgrounds).replaceAll('<','\\u003c')+'</script><script>');
if(config.sharing?.enabled!==false){
 const share=await readFile(new URL('assets/suyee-share.js',root),'utf8'),embed=await readFile(new URL('assets/suyee-embed.js',root),'utf8');
 const sharing={title:config.copy.chinese,description:config.copy.captionCn,location:config.copy.location,author:config.sharing?.author??'匿名创作者',...config.sharing};
 html=html.replace('</body>',()=>'<script>'+embed+'</script><script>window.SUYEE_SHARE_CONFIG='+JSON.stringify(sharing).replaceAll('<','\\u003c')+';</script><script>'+share+'</script></body>');
}
await mkdir(new URL('dist/',root),{recursive:true});await writeFile(new URL('dist/index.html',root),html);
console.log('Built dist/index.html — self-contained JavaScript, CSS and open font.');
