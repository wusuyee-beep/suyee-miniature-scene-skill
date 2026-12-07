(()=>{
 if(new URLSearchParams(location.search).get('embed')!=='1')return;
 const style=document.createElement('style');style.textContent='.sidebar,.controls,.scene-footer,.scene-hint,.hint,body>footer,#suyee-share-panel{display:none!important}html,body{width:100%;height:100%;overflow:hidden!important}#scene{inset:0!important;width:100%!important;height:100%!important}';document.head.append(style);
 const get=()=>window.sceneReview||window.miniatureReview||window.suyeeScene;
 let initialized=false,freeze;
 function center(){const r=get();if(!r?.camera)return;r.camera.clearViewOffset();r.camera.aspect=innerWidth/innerHeight;r.camera.fov=innerWidth<600?46:36;r.camera.updateProjectionMatrix();if(r.renderer){r.renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<600?1.2:1.5));r.renderer.setSize(innerWidth,innerHeight);}}
 function wakeShadow(){const r=get();if(r?.renderer){r.renderer.shadowMap.autoUpdate=true;clearTimeout(freeze);freeze=setTimeout(()=>{if(r.renderer)r.renderer.shadowMap.autoUpdate=false},2800);}}
 function initialize(){const r=get();if(!r?.renderer||!r?.camera){setTimeout(initialize,80);return;}if(initialized)return;initialized=true;center();r.scene?.traverse(o=>{if(o.isLight&&o.shadow){o.shadow.mapSize.set(innerWidth<600?512:1024,innerWidth<600?512:1024);}});wakeShadow();addEventListener('resize',center);document.querySelector('button[data-time=day]')?.click();parent.postMessage({type:'suyee:ready'},'*');}
 addEventListener('message',e=>{if(e.source!==parent)return;const data=e.data;if(data?.type==='suyee:mode'&&['day','dusk','night'].includes(data.value)){document.querySelector(`button[data-time="${data.value}"]`)?.click();wakeShadow();}if(data?.type==='suyee:reset'){document.getElementById('reset')?.click();center();wakeShadow();}});
 initialize();
})();
