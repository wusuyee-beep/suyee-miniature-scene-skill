// Selected local images are embedded by build.mjs. No runtime network requests.
export function createBackground(config) {
 const options=config.background??{},host=document.querySelector('.backdrop');
 const encoded=document.getElementById('background-library');
 const images=encoded?JSON.parse(encoded.textContent):{};
 const layers={};
 for(const [mode,url] of Object.entries(images)) {
  const layer=document.createElement('div');layer.className='image-backdrop';
  layer.style.backgroundImage=`url("${url}")`;
  layer.style.backgroundSize=options.fit??'cover';
  layer.style.backgroundPosition=options.position??'center';
  const brightness=options.brightness?.[mode]??({day:1,dusk:.58,night:.25}[mode]);
  layer.style.filter=`brightness(${brightness}) saturate(${options.saturation??.7})`;
  host.append(layer);layers[mode]=layer;
 }
 return function apply(mode) {
  Object.entries(layers).forEach(([id,layer])=>layer.style.opacity=id===mode?'1':'0');
  host.querySelector('.mist').style.opacity=layers[mode]?'0':'1';
  const tones=options.tones?.[mode]??{};
  for(const key of ['light','mid','dark']){
   if(tones[key])host.style.setProperty('--'+key,tones[key]);
   else host.style.removeProperty('--'+key);
  }
  for(const key of ['ink','muted','line','ink-light','ink-mid','ink-shade']){
   if(tones[key])document.body.style.setProperty('--'+key,tones[key]);
   else document.body.style.removeProperty('--'+key);
  }
 };
}
