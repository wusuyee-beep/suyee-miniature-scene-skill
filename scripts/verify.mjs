// Optional browser verification. Set PLAYWRIGHT_MODULE to an installed playwright
// module and BROWSER_PATH to Chrome/Chromium, or use a locally installed playwright.
import {pathToFileURL,fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const repo=new URL('../',import.meta.url),reports=[];
const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),headless:true,args:['--allow-file-access-from-files']});
try{
 for(const preset of ['campus','cafe']){
  const context=await browser.newContext({viewport:{width:1440,height:1080},offline:true}),page=await context.newPage(),errors=[],remote=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
  await page.goto(new URL(`_checks/${preset}/dist/index.html`,repo).href);await page.waitForFunction(()=>window.miniatureReview,null,{timeout:60000});await page.evaluate(()=>document.fonts.ready);
  const state=await page.evaluate(()=>window.miniatureReview.inspect());if(state.preset!==preset||state.treesVisible||state.hasSeasons||state.canvas.x!==0)throw Error('Subject contract failed');
  const modes=[],cameraBefore=await page.evaluate(()=>miniatureReview.camera.position.toArray());
  for(const id of ['day','dusk','night']){
   await page.locator(`button[data-time=${id}]`).click();await page.waitForTimeout(1500);modes.push(await page.evaluate(()=>window.miniatureReview.inspect()));
   const backdrop=await page.evaluate(()=>({visible:[...document.querySelectorAll('.image-backdrop')].filter(l=>getComputedStyle(l).opacity==='1').length,camera:miniatureReview.camera.position.toArray()}));
   if(backdrop.visible!==1||Math.hypot(...cameraBefore.map((v,i)=>v-backdrop.camera[i]))>.001)throw Error('Background transition or preserved camera failed');
   if(id==='night'&&await page.locator('.image-backdrop').count()!==3)throw Error('Background layers recreated during time switching');
   await page.screenshot({path:fileURLToPath(new URL(`_checks/preview-${preset}-${id}.png`,repo))});
  }
  if(modes[0].light[0]>-12||modes[1].light[0]<20||modes[2].light[2]>-20)throw Error('Lighting direction failed');
  await page.locator('[data-view=bird]').click();await page.locator('#reset').click();if(await page.evaluate(()=>window.miniatureReview.inspect().view)!=='overview')throw Error('Reset failed');
  const title=await page.locator('.title span').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return {width:el.getBoundingClientRect().width,ink:r.getBoundingClientRect().width,animations:el.getAnimations().length}});if(title.width<=title.ink||title.animations)throw Error('Title clipped or animated');
  for(const [label,w,h]of [['laptop',1366,768],['mobile',390,844]]){
   await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);const b=await page.locator('.controls').boundingBox();if(b.x<0||b.y<0||b.x+b.width>w+1||b.y+b.height>h+1||await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Responsive overflow '+preset+' '+label);await page.screenshot({path:fileURLToPath(new URL(`_checks/preview-${preset}-${label}.png`,repo))});
  }
  if(errors.length||remote.length)throw Error(JSON.stringify({errors,remote}));reports.push({preset,offline:true,errors,remote,trees:false,seasons:false,title,lighting:modes.map(m=>({mode:m.mode,position:m.light})),responsive:['1440x1080','1366x768','390x844']});await context.close();
 }
 await mkdir(new URL('docs/',repo),{recursive:true});await writeFile(new URL('docs/browser-validation.json',repo),JSON.stringify(reports,null,2)+'\n');console.log(JSON.stringify(reports,null,2));
}finally{await browser.close();}
