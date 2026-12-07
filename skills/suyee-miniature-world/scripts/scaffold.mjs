import {cp,mkdir,readdir,stat,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const [destination,preset='campus']=process.argv.slice(2);
if(!destination||!['campus','cafe'].includes(preset))throw Error('Usage: node scaffold.mjs <empty-output-directory> [campus|cafe]');
const target=path.resolve(destination),source=fileURLToPath(new URL('../assets/starter/',import.meta.url));
try{if(!(await stat(target)).isDirectory()||(await readdir(target)).length)throw Error('Output must be an empty directory; nothing overwritten.');}catch(e){if(e.code!=='ENOENT')throw e;}
if(target===source||source.startsWith(target+path.sep)||target.startsWith(source+path.sep))throw Error('Choose an output directory outside the starter.');
await mkdir(target,{recursive:true});
for(const entry of await readdir(source)){if(['node_modules','dist','.git'].includes(entry))continue;await cp(path.join(source,entry),path.join(target,entry),{recursive:true,errorOnExist:true,force:false});}
await writeFile(path.join(target,'scene.config.json'),await readFile(path.join(source,'subjects',preset+'.json')));
console.log('Created '+target+'\nNext: npm install, then npm run build inside that directory.');
