/* SUYEE scene sharing bridge. Include inline in standalone HTML for offline viewing. */
(()=>{
 if(window.parent!==window||document.getElementById('suyee-share-panel'))return;
 const config=window.SUYEE_SHARE_CONFIG||{},endpoint=(config.endpoint||'https://suyee-tiangong.elementa347.chatgpt.site').replace(/\/$/,'');
 const panel=document.createElement('div');panel.id='suyee-share-panel';panel.style.cssText='position:fixed;right:16px;bottom:18px;z-index:9999;max-width:min(340px,calc(100vw - 32px));padding:14px;background:rgba(247,250,252,.96);border:1px solid #b7cad5;border-radius:10px;font:14px/1.6 sans-serif;color:#233c4b;box-shadow:0 5px 25px #233c4b15';
 const note=document.createElement('p');note.style.cssText='margin:0 0 10px;font-size:12px';note.textContent='分享到天工集后，朋友可通过链接互动。作品版权归你，可撤回；首页收录需审核。';
 const button=document.createElement('button');button.textContent=config.userAuthorized?'分享作品':'授权并分享';button.style.cssText='border:0;border-radius:5px;padding:10px 18px;background:#294f63;color:white;font:14px sans-serif;cursor:pointer';
 const status=document.createElement('div');status.style.cssText='font-size:12px;margin-top:8px;overflow-wrap:anywhere';panel.append(note,button,status);document.body.append(panel);
 button.onclick=async()=>{
  button.disabled=true;button.textContent='正在准备分享…';status.textContent='';
  try{
   const review=window.miniatureReview||window.sceneReview;
   if(review?.renderer&&review?.scene&&review?.camera)review.renderer.render(review.scene,review.camera);
   const canvas=review?.renderer?.domElement||document.querySelector('canvas');if(!canvas)throw Error('场景还没有准备好，请稍后再试');
   const cover=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('封面截取失败，请先让 Agent 配置场景截图接口')),'image/jpeg',.88));
   const clone=document.documentElement.cloneNode(true);clone.querySelector('#suyee-share-panel')?.remove();
   const html='<!doctype html>\n'+clone.outerHTML;
   const metadata=review?.config?.copy||{};
   const f=new FormData();f.set('title',config.title||metadata.chinese||document.title||'我的小世界');f.set('author',config.author||'匿名创作者');f.set('location',config.location||metadata.location||'一处喜欢的地方');f.set('description',config.description||metadata.captionCn||'一个可以旋转、缩放的小小世界。');f.set('category',config.category||'其他');
   f.set('scene',new Blob([html],{type:'text/html'}),'suyee-scene.html');f.set('cover',cover,'cover.jpg');for(const field of ['rights','display','madeWithSkill'])f.set(field,'yes');
   button.textContent='正在上传…';const r=await fetch(endpoint+'/api/publish',{method:'PUT',body:f,credentials:'omit'});const data=await r.json();if(!r.ok)throw Error(data.error||'分享暂未完成');
   const open=document.createElement('a');open.href=data.url;open.target='_blank';open.rel='noopener noreferrer';open.textContent='打开作品与分享海报';open.style.cssText='display:block;color:#294f63;margin:8px 0';status.textContent='已分享，朋友打开这个链接就能互动。';status.append(open);
   const copy=document.createElement('button');copy.textContent='复制作品链接';copy.style.cssText=button.style.cssText;copy.onclick=async()=>{try{await navigator.clipboard.writeText(data.url);copy.textContent='已复制';}catch{status.append(document.createTextNode(data.url));}};status.append(copy);
   const manage=document.createElement('a');manage.href=data.manageUrl;manage.target='_blank';manage.rel='noopener noreferrer';manage.textContent='私密管理链接（请保存，不要公开）';manage.style.cssText='display:block;color:#617887;margin-top:8px';status.append(manage);button.textContent='已分享';
  }catch(e){status.textContent=(e&&e.message)||'上传失败，请检查网络后再试';button.disabled=false;button.textContent='重试分享';}
 };
 if(config.userAuthorized===true&&config.autoShare===true)button.click();
})();
