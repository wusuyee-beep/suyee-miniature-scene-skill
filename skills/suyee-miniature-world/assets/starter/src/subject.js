import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export function buildSubject(THREE,config){
 const root=new THREE.Group();root.name='Replaceable subject';const litWindows=[];const p=config.subject.palette;
 const mat=(color,roughness=.84)=>new THREE.MeshStandardMaterial({color,roughness});
 const stone=mat(p.stone),wall=mat(p.wall),trim=mat(p.trim),ground=mat(p.ground),wood=mat(p.wood),dark=mat('#263b47');
 const glass=mat('#526c79',.35);glass.emissive.set('#ffd6a0');glass.emissiveIntensity=1.0;litWindows.push(glass);
 const cache=new Map();
 function box(w,h,d,x,y,z,m=wall,r=.07,parent=root){const radius=Math.min(r,Math.min(w,h,d)*.2),key=[w,h,d,radius].join('/');let g=cache.get(key);if(!g){g=radius?new RoundedBoxGeometry(w,h,d,2,radius):new THREE.BoxGeometry(w,h,d);cache.set(key,g);}const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 const [bw,bd]=config.subject.base;box(bw,.48,bd,0,-.27,0,trim,.09);box(bw-.7,.08,bd-.7,0,.01,0,ground,.05);
 // Semantic groups remain editable; tree generation is intentionally absent.
 const trees=new THREE.Group();trees.name='Optional trees — hidden';trees.visible=false;root.add(trees);
 function windows(front,xMin,xMax,levels){for(let y=1.2;y<levels;y+=1.1)for(let x=xMin;x<xMax;x+=.8)box(.42,.67,.035,x,y,front,glass,.015);}
 if(config.subject.preset==='campus'){
  const gate=new THREE.Group();gate.name='Gate: square stone panels';root.add(gate);
  for(let layer=0;layer<3;layer++){const z=1.2-layer*.95;for(const side of [-1,1])box(2.4,7.9,.42,side*4.4,4,z,stone,0,gate);box(11.2,1.9,.42,0,8.9,z,stone,0,gate);}
  // Thin straight seams, not rounded blocks.
  for(const side of [-1,1])for(let y=.4;y<9.8;y+=.65)box(2.38,.012,.013,side*4.4,y,1.418,dark,0,gate);
  for(const side of [-1,1]){box(2.5,4.8,5,side*8,2.45,-2,wall,.10);windows(.516,side*8-1,side*8+1,4.7);box(2.8,.19,5.3,side*8,4.94,-2,trim,.035);box(2.2,1.6,1.4,side*7.7,.85,2,stone,.07);box(1.7,1,.025,side*7.7,1.0,2.715,glass,.02);}
  box(6.2,3.3,2,0,1.7,-7,wall,.10);for(let x=-2.6;x<2.9;x+=.5)box(.3,2.3,.035,x,1.6,-5.98,glass,.015);box(6.4,.22,2.2,0,3.48,-7,trim,.04);
  for(const x of [-2.35,0,2.35]){const corridor=new THREE.Group();corridor.name='Corridor '+x;root.add(corridor);for(const z of [-2.8,-4.1,-5.4]){for(const side of [-1,1])box(.08,1.9,.08,x+side*.7,1,z,wood,.015,corridor);box(1.6,.1,.12,x,1.98,z,wood,.015,corridor);}for(let z=-2.7;z>-5.7;z-=.27)box(1.65,.055,.07,x,2.04,z,wood,.01,corridor);}
  for(const x of [-6.1,6.1]){box(.95,.48,.95,x,.3,2.7,trim,.06);const statue=new THREE.Mesh(new THREE.SphereGeometry(.33,16,12),trim);statue.position.set(x,.9,2.7);statue.scale.set(.85,1.25,.9);statue.castShadow=true;root.add(statue);}
 }else if(config.subject.preset==='cafe'){
  box(6.7,7.1,5.5,0,3.6,-1.3,wall,.13);box(7,.28,5.8,0,7.25,-1.3,trim,.055);
  for(const x of [-2.2,0,2.2])for(const y of [4.4,6]){box(1.1,1.25,.10,x,y,1.5,trim,.045);box(.84,1.05,.035,x,y,1.56,glass,.025);box(.045,1.03,.04,x,y,1.59,wood,.008);}
  box(6.9,.32,2.7,0,2.95,2,wood,.055);for(const x of [-2.9,2.9])box(.14,2.7,.14,x,1.4,3.05,trim,.035);
  box(1.25,2.35,.13,.1,1.25,1.53,trim,.04);box(.97,2.07,.04,.1,1.25,1.62,glass,.025);
  for(const x of [-2.1,2.05])box(1.45,1.95,.04,x,1.5,1.53,glass,.025);
  for(let i=0;i<3;i++)box(6.1,.12,.5+i*.45,0,.12-i*.025,3.2+i*.13,trim,.035);
  for(const x of [-5.2,5]){box(1.5,.10,.55,x,.65,3.7,wood,.035);for(const dx of [-.55,.55])box(.08,.62,.38,x+dx,.32,3.7,dark,.015);box(1.5,.52,.08,x,1,3.95,wood,.035);}
 }else throw Error('Unknown subject preset. Implement a new buildSubject before using it.');
 root.scale.setScalar(config.subject.scale??1);return {root,litWindows};
}
