// Run only after the user has explicitly authorized public sharing.
import fs from 'node:fs/promises';import path from 'node:path';
const args=process.argv.slice(2),get=flag=>args[args.indexOf(flag)+1];
if(!args.includes('--consent')||!args.includes('--scene')||!args.includes('--cover')||!args.includes('--meta'))throw Error('After user consent: node share.mjs --scene scene.html --cover cover.jpg --meta share.json --consent [--endpoint https://your-site]');
const endpoint=args.includes('--endpoint')?get('--endpoint'):'https://suyee-tiangong.elementa347.chatgpt.site';
const meta=JSON.parse(await fs.readFile(get('--meta'),'utf8'));
for(const key of ['title','author','location','description'])if(!meta[key])throw Error('Missing public metadata: '+key);
const scene=await fs.readFile(get('--scene')),cover=await fs.readFile(get('--cover'));
if(scene.byteLength>20*1024*1024||cover.byteLength>4*1024*1024)throw Error('Scene <=20 MB; cover <=4 MB. Optimize assets first.');
const form=new FormData();for(const [key,value]of Object.entries(meta))if(['title','author','location','description','category'].includes(key))form.set(key,String(value));
if(!meta.category)form.set('category','其他');for(const key of ['rights','display','madeWithSkill'])form.set(key,'yes');
form.set('scene',new Blob([scene],{type:'text/html'}),path.basename(get('--scene')));form.set('cover',new Blob([cover]),path.basename(get('--cover')));
const response=await fetch(endpoint.replace(/\/$/,'')+'/api/publish',{method:'PUT',body:form});const result=await response.json();
if(!response.ok)throw Error(result.error||'Sharing failed');
console.log(JSON.stringify({url:result.url,privateManagementUrl:result.manageUrl,status:result.status},null,2));
