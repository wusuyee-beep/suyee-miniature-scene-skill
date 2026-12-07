// Damped two-axis pendulums: gravity restores vertical, wind supplies small torque.
export function createMuduoMotion(T,root,camera,canvas){
 const bells=[];root.traverse(o=>{if(o.userData.pendulum)bells.push({pivot:o,x:0,z:0,vx:0,vz:0,phase:bells.length*1.71});});
 let dragging=false,lastX=0,lastY=0,kicks=0;const right=new T.Vector3(),up=new T.Vector3(),force=new T.Vector3(),inverse=new T.Quaternion();
 function down(e){dragging=true;lastX=e.clientX;lastY=e.clientY;}canvas.addEventListener('pointerdown',down);
 function stop(){dragging=false;}addEventListener('pointerup',stop);addEventListener('pointercancel',stop);addEventListener('blur',stop);
 function move(e){if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;if(!dx&&!dy)return;
  right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);
  // Screen motion drives an opposite horizontal displacement at each fixed hanger.
  force.copy(right).multiplyScalar(-dx).addScaledVector(up,dy).multiplyScalar(.005);
  for(const b of bells){b.pivot.parent.getWorldQuaternion(inverse).invert();const f=force.clone().applyQuaternion(inverse);b.vx=T.MathUtils.clamp(b.vx-f.z,-1.8,1.8);b.vz=T.MathUtils.clamp(b.vz+f.x,-1.8,1.8);}kicks++;
 }canvas.addEventListener('pointermove',move);
 return{bells,dispose(){stop();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop);removeEventListener('blur',stop);},get dragging(){return dragging},get kicks(){return kicks},update(dt,time,reduced){const steps=Math.max(1,Math.ceil(dt/(1/120))),h=dt/steps;
  for(const b of bells){for(let i=0;i<steps;i++){const wind=reduced?0:.14*Math.sin(time*.85+b.phase)+.06*Math.sin(time*1.6+b.phase*.7);b.vx+=(-15*Math.sin(b.x)-1.05*b.vx+wind)*h;b.vz+=(-15*Math.sin(b.z)-1.05*b.vz+wind*.7)*h;b.x+=b.vx*h;b.z+=b.vz*h;for(const axis of ['x','z'])if(Math.abs(b[axis])>.34){b[axis]=Math.sign(b[axis])*.34;b['v'+axis]*=-.25;}}
   b.pivot.rotation.x=b.x;b.pivot.rotation.z=b.z;
  }
 }};
}
