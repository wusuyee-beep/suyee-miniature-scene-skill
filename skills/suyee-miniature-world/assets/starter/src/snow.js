// World-space snowfall. One pooled draw call, two live sliders, no remote assets.
export function createSnow(T,scene,renderer,options={}){
 const finite=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;
 const capacity=Math.round(T.MathUtils.clamp(finite(options.capacity,4200),1,8000));
 const volume=(options.volume??[31,17,25]).map(v=>Math.max(1,finite(v,17)));
 const [width,height,depth]=volume,center=options.center??[0,0,0],floor=finite(options.floor,.05);
 const positions=new Float32Array(capacity*3),sizes=new Float32Array(capacity),phases=new Float32Array(capacity);
 let seed=217,disposed=false;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function respawn(i,initial=false){const j=i*3;positions[j]=(random()-.5)*width;positions[j+1]=floor+(initial?random()*height:height);positions[j+2]=(random()-.5)*depth;}
 for(let i=0;i<capacity;i++){respawn(i,true);sizes[i]=.65+random()*.85;phases[i]=random()*6.28;}
 // Transparent six-armed branched crystal; no square sprite background.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d');c.translate(64,64);c.strokeStyle='#fff';c.lineCap='round';
 for(let k=0;k<6;k++){c.save();c.rotate(k*Math.PI/3);c.lineWidth=3.3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-52);c.stroke();for(const y of [-21,-35]){c.lineWidth=2.5;c.beginPath();c.moveTo(-12,y-11);c.lineTo(0,y);c.lineTo(12,y-11);c.stroke();}c.restore();}
 const texture=new T.CanvasTexture(canvas),geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('flakeSize',new T.BufferAttribute(sizes,1));
 const material=new T.ShaderMaterial({uniforms:{flake:{value:texture},size:{value:1},pixelRatio:{value:renderer.getPixelRatio()},extent:{value:new T.Vector3(...volume)},floor:{value:floor}},transparent:true,depthWrite:false,depthTest:true,
 vertexShader:`attribute float flakeSize;uniform float size;uniform float pixelRatio;uniform vec3 extent;uniform float floor;varying float fade;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(110.0*pixelRatio*size*flakeSize/max(1.0,-mv.z),1.0,22.0*pixelRatio);float y=position.y-floor;fade=smoothstep(0.0,1.1,y)*(1.0-smoothstep(extent.y*.82,extent.y,y))*(1.0-smoothstep(extent.x*.38,extent.x*.5,abs(position.x)))*(1.0-smoothstep(extent.z*.36,extent.z*.5,abs(position.z)));}`,
 fragmentShader:`uniform sampler2D flake;varying float fade;void main(){float alpha=texture2D(flake,gl_PointCoord).a*fade*.85;if(alpha<.02)discard;gl_FragColor=vec4(.94,.97,1.0,alpha);}`});
 const points=new T.Points(geometry,material);points.name='Snowfall — adjustable pooled flakes';points.position.set(...center);points.frustumCulled=false;scene.add(points);
 let enabled=options.enabled===true,amount=T.MathUtils.clamp(finite(options.amount,.4),0,1),size=T.MathUtils.clamp(finite(options.size,1),.5,1.8),count=0;
 const panel=document.querySelector('.weather-controls'),amountInput=document.getElementById('snow-amount'),sizeInput=document.getElementById('snow-size'),amountOutput=document.getElementById('snow-amount-value'),sizeOutput=document.getElementById('snow-size-value');
 function sync(){count=enabled?Math.round(amount*capacity):0;geometry.setDrawRange(0,count);points.visible=count>0&&!disposed;material.uniforms.size.value=size;if(panel)panel.hidden=!enabled||disposed;if(amountInput)amountInput.value=String(Math.round(amount*100));if(sizeInput)sizeInput.value=String(size);if(amountOutput)amountOutput.value=Math.round(amount*100)+'%';if(sizeOutput)sizeOutput.value=size.toFixed(2).replace(/0$/,'')+'×';}
 function setAmount(value){amount=T.MathUtils.clamp(finite(value,amount),0,1);sync();}
 function setSize(value){size=T.MathUtils.clamp(finite(value,size),.5,1.8);sync();}
 function setEnabled(value){enabled=Boolean(value);sync();}
 const onAmount=()=>setAmount(Number(amountInput.value)/100),onSize=()=>setSize(Number(sizeInput.value));
 amountInput?.addEventListener('input',onAmount);sizeInput?.addEventListener('input',onSize);sync();
 return{points,setAmount,setSize,setEnabled,get enabled(){return enabled},get amount(){return amount},get size(){return size},get count(){return count},
  update(dt,time,reducedMotion=false){if(disposed||!count||reducedMotion)return;dt=T.MathUtils.clamp(finite(dt,0),0,.1);material.uniforms.pixelRatio.value=renderer.getPixelRatio();for(let i=0;i<count;i++){const j=i*3;positions[j]+=(.12+Math.sin(time*.45+phases[i])*.10)*dt;positions[j+1]-=(.55+sizes[i]*.36)*dt;positions[j+2]+=Math.cos(time*.3+phases[i])*.055*dt;if(positions[j+1]<floor)respawn(i);if(positions[j]>width*.5)positions[j]=-width*.5;if(positions[j+2]>depth*.5)positions[j+2]=-depth*.5;if(positions[j+2]<-depth*.5)positions[j+2]=depth*.5;}geometry.attributes.position.needsUpdate=true;},
  dispose(){if(disposed)return;disposed=true;enabled=false;sync();amountInput?.removeEventListener('input',onAmount);sizeInput?.removeEventListener('input',onSize);scene.remove(points);geometry.dispose();material.dispose();texture.dispose();}
 };
}
