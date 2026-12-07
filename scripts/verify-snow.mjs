// Run after building _checks/campus (weather disabled) and _checks/cafe (enabled).
// Set PLAYWRIGHT_MODULE and BROWSER_PATH if Playwright/Chromium are not installed.
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const repo=new URL('../',import.meta.url),reports=[];
const browser=await chromium.launch({...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),headless:true,args:['--allow-file-access-from-files']});
await mkdir(new URL('docs/',repo),{recursive:true});
try{
 for(const preset of ['campus','cafe']){
  const context=await browser.newContext({viewport:{width:1440,height:1080},offline:true,reducedMotion:'no-preference'}),p=await context.newPage(),errors=[],remote=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())});
  await p.goto(new URL(`_checks/${preset}/dist/index.html`,repo).href);await p.waitForFunction(()=>window.miniatureReview);await p.waitForTimeout(250);
  const startup=await p.evaluate(()=>({enabled:miniatureReview.snow.enabled,count:miniatureReview.snow.count,hidden:document.querySelector('.weather-controls').hidden}));
  assert.equal(startup.enabled,preset==='cafe');assert.equal(startup.hidden,preset==='campus');if(preset==='campus')assert.equal(startup.count,0);
  await p.evaluate(()=>{miniatureReview.snow.setEnabled(true);window.originalSnow=miniatureReview.snow.points;});
  const slide=async(id,value)=>p.locator(id).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},value);
  await slide('#snow-amount',0);assert(await p.evaluate(()=>miniatureReview.snow.count===0&&!miniatureReview.snow.points.visible));
  const track=await p.locator('#snow-amount').boundingBox();await p.mouse.move(track.x+track.width*.15,track.y+track.height/2);await p.mouse.down();await p.mouse.move(track.x+track.width*.65,track.y+track.height/2,{steps:5});await p.mouse.up();assert(await p.evaluate(()=>miniatureReview.snow.amount>.55&&miniatureReview.snow.amount<.75));await slide('#snow-size',.5);assert(await p.evaluate(()=>miniatureReview.snow.points.material.uniforms.size.value===.5));await slide('#snow-amount',100);await slide('#snow-size',1.8);assert(await p.evaluate(()=>miniatureReview.snow.count===4200&&miniatureReview.snow.size===1.8));
  await p.locator('#snow-size').focus();await p.keyboard.press('ArrowLeft');assert(await p.evaluate(()=>miniatureReview.snow.size===1.75&&miniatureReview.snow.count===4200));
  await p.locator('#snow-amount').focus();await p.keyboard.press('ArrowLeft');assert(await p.evaluate(()=>miniatureReview.snow.amount===.99&&miniatureReview.snow.size===1.75));
  const resources=await p.evaluate(()=>{const s=miniatureReview.snow,g=s.points.geometry,m=s.points.material,mem=miniatureReview.renderer.info.memory.geometries;for(let i=0;i<80;i++){s.setAmount(i/100);s.setSize(.5+(i%20)*.05);}return{stable:g===s.points.geometry&&m===s.points.material&&mem===miniatureReview.renderer.info.memory.geometries,same:s.points===originalSnow};});assert(resources.stable&&resources.same);
  assert(await p.evaluate(()=>{const s=miniatureReview.snow,a=s.points.geometry.attributes.position.array,b=Array.from(a.slice(0,30));s.update(.1,10,true);return b.every((v,i)=>v===a[i]);}));
  await p.evaluate(()=>{const s=miniatureReview.snow;s.setAmount(.6);s.setSize(1.2);s.setEnabled(false);s.setEnabled(true);});assert(await p.evaluate(()=>miniatureReview.snow.amount===.6&&miniatureReview.snow.size===1.2));
  const before=await p.evaluate(()=>Array.from(miniatureReview.snow.points.geometry.attributes.position.array.slice(0,12)));await p.waitForFunction(b=>b.some((v,i)=>v!==miniatureReview.snow.points.geometry.attributes.position.array[i]),before,{timeout:10000});
  const camera=await p.evaluate(()=>miniatureReview.camera.position.toArray());
  for(const mode of ['day','dusk','night']){await p.locator(`button[data-time=${mode}]`).click();await p.waitForTimeout(350);assert(await p.evaluate(c=>miniatureReview.camera.position.toArray().every((v,i)=>Math.abs(v-c[i])<1e-6)&&miniatureReview.snow.amount===.6&&miniatureReview.snow.size===1.2&&miniatureReview.snow.points===originalSnow,camera));}
  await p.screenshot({path:fileURLToPath(new URL(`docs/snow-${preset}-night.png`,repo))});
  const layouts=[];for(const [w,h] of [[1440,1080],[1366,768],[390,844]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100);const l=await p.evaluate(()=>{const a=document.querySelector('.sidebar header').getBoundingClientRect(),b=document.querySelector('.controls').getBoundingClientRect();return{width:innerWidth,overlap:a.bottom>b.top,overflow:document.documentElement.scrollWidth>innerWidth,bottom:b.bottom<=innerHeight};});assert(!l.overlap&&!l.overflow&&l.bottom);layouts.push(l);}
  await p.screenshot({path:fileURLToPath(new URL(`docs/snow-${preset}-mobile.png`,repo))});
  const disposed=await p.evaluate(()=>{const s=miniatureReview.snow,old=s.amount;s.dispose();const e=document.getElementById('snow-amount');e.value='10';e.dispatchEvent(new Event('input'));return s.points.parent===null&&s.count===0&&s.amount===old&&document.querySelector('.weather-controls').hidden;});assert(disposed);assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(remote.length,0);
  reports.push({preset,startup,zero:true,minimumSize:true,mouseDrag:true,maximum:true,independent:true,keyboard:true,pooledResources:resources,reducedMotion:true,animation:true,retainedAcrossModes:true,layouts,disposed,errors,remote});await context.close();
 }
 await writeFile(new URL('docs/snow-validation.json',repo),JSON.stringify(reports,null,2)+'\n');console.log(JSON.stringify(reports));
}finally{await browser.close();}
