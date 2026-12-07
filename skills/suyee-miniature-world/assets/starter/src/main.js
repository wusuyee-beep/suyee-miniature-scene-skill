import './style.css';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {buildSubject} from './subject.js';
import config from '../scene.config.json';
import {createBackground} from './background.js';
import {createSnow} from './snow.js';

try{
 const applyBackground=createBackground(config);applyBackground('night');
 for(const [id,value]of Object.entries({credit:config.copy.credit,location:config.copy.location,'title-line':config.copy.title,'title-sub':config.copy.subtitle,chinese:config.copy.chinese,'caption-en':config.copy.captionEn,'caption-cn':config.copy.captionCn})){document.getElementById(id).textContent=value;}
 document.title=config.copy.chinese+' · '+config.copy.title;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(config.camera.fov,1,.1,240);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const stage=document.getElementById('scene');stage.append(renderer.domElement);
 const {root,litWindows}=buildSubject(THREE,config);scene.add(root);
 const hemi=new THREE.HemisphereLight('#dce8f2','#596472',1),ambient=new THREE.AmbientLight('#bcc9db',.15);scene.add(hemi,ambient);
 const key=new THREE.DirectionalLight('#c6d7ec',1.2);key.castShadow=true;key.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);Object.assign(key.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.5,far:140});key.shadow.bias=-.00015;key.shadow.normalBias=.025;scene.add(key,key.target);
 const rim=new THREE.DirectionalLight('#bed1e3',.45);rim.position.set(14,18,-12);scene.add(rim);
 // Soft contact only. Internal architecture still receives the directional shadows.
 const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d'),gradient=ctx.createRadialGradient(128,128,22,128,128,128);gradient.addColorStop(0,'rgba(7,13,23,.35)');gradient.addColorStop(.6,'rgba(7,13,23,.13)');gradient.addColorStop(1,'rgba(7,13,23,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
 const contact=new THREE.Mesh(new THREE.PlaneGeometry(config.subject.base[0]*1.5,config.subject.base[1]*1.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,opacity:.55}));contact.name='Soft contact shadow';contact.rotation.x=-Math.PI/2;contact.position.y=-.52*(config.subject.scale??1);scene.add(contact);
 const scale=config.subject.scale??1;
 const snow=createSnow(THREE,scene,renderer,{...config.decor?.weather,volume:config.decor?.weather?.volume??[config.subject.base[0]*scale*1.35,Math.max(16,new THREE.Box3().setFromObject(root).max.y+5),config.subject.base[1]*scale*1.35]});
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=4;controls.maxDistance=95;controls.maxPolarAngle=Math.PI*.56;
 let mode='night',view='overview',last=0,frames=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const modes={day:{position:[-18,30,16],color:'#fff0db',sky:'#e8eff7',power:2.1,hemi:1.9,window:0,exposure:1.08},dusk:{position:[26,14,-14],color:'#ffd2a4',sky:'#c9c5d5',power:1.7,hemi:1.1,window:.7,exposure:1.02},night:{position:[-12,24,-26],color:'#b7cbe9',sky:'#a8bbd4',power:.85,hemi:.9,window:1.8,exposure:1.0}};
 const gutter=()=>innerWidth>800?Math.min(350,innerWidth*.28):0;
 function resize(){const w=stage.clientWidth,h=stage.clientHeight,g=gutter(),logical=w-g;camera.aspect=logical/h;camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(config.camera.fov/2))*Math.max(1,1.30/(logical/h))));camera.setViewOffset(logical,h,-g,0,w,h);camera.updateProjectionMatrix();renderer.setSize(w,h);}
 function setView(id){view=id;controls.enableDamping=false;controls.update();camera.position.set(...config.camera[id]);controls.target.set(...config.camera.target);controls.update();controls.enableDamping=true;resize();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===id)));}
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));document.getElementById('reset').onclick=()=>setView('overview');
 document.querySelectorAll('button[data-time]').forEach(b=>b.onclick=()=>{mode=b.dataset.time;document.body.dataset.time=mode;applyBackground(mode);document.querySelectorAll('button[data-time]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));});
 function light(mix){const m=modes[mode];key.position.lerp(new THREE.Vector3(...m.position),mix);key.color.lerp(new THREE.Color(m.color),mix);hemi.color.lerp(new THREE.Color(m.sky),mix);key.intensity+=(m.power-key.intensity)*mix;hemi.intensity+=(m.hemi-hemi.intensity)*mix;renderer.toneMappingExposure+=(m.exposure-renderer.toneMappingExposure)*mix;litWindows.forEach(material=>material.emissiveIntensity+=(m.window-material.emissiveIntensity)*mix);}
 setView('overview');light(1);renderer.render(scene,camera);document.getElementById('loading').hidden=true;
 function render(ms){requestAnimationFrame(render);if(document.hidden){last=ms;return;}const dt=Math.min((ms-last)/1000,.1);last=ms;light(reduced?1:1-Math.exp(-dt*3));controls.update();snow.update(dt,ms/1000,reduced);renderer.render(scene,camera);frames++;}requestAnimationFrame(render);addEventListener('resize',resize);
 window.miniatureReview={scene,camera,controls,config,renderer,setView,snow,get mode(){return mode},get frames(){return frames},inspect(){return {preset:config.subject.preset,treesVisible:root.getObjectByName('Optional trees — hidden').visible,hasSeasons:false,snow:{enabled:snow.enabled,amount:snow.amount,size:snow.size,count:snow.count},mode,view,light:key.position.toArray(),canvas:renderer.domElement.getBoundingClientRect().toJSON()}}};
}catch(e){document.getElementById('loading').textContent='加载失败：'+e.message;console.error(e);}
