import {weather,curb} from './weather.js';
import {makeRuler} from './measure.js';
import {horizon} from './distance.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const W=Math.min(1660,Math.max(800,Math.round(innerWidth*devicePixelRatio))),H=Math.round(W*1440/1660);
renderer.setSize(W,H,false);
document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.0;
renderer.localClippingEnabled=true;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36.5,W/H,.2,300);
scene.background=new T.Color('#c2d0db');
scene.fog=new T.Fog(0xc7d2d8,39,126);
const vista=new T.Scene();
vista.fog=new T.FogExp2(0xc5c9ca,.013);
horizon(vista);
const skyline=vista.children.find(o=>o.isInstancedMesh);
for(const side of [-1,1]){
  const towers=skyline.clone();
  towers.rotation.y=side*Math.PI/2;
  towers.position.set(-side*37,0,12);
  vista.add(towers);
}
vista.add(new T.HemisphereLight(0xfff0cf,0x768da0,1.8));
const west=new T.DirectionalLight(0xffedd7,1.8);
west.position.set(-20,25,-6);vista.add(west);
const view=new T.WebGLRenderTarget(680,590,{type:T.HalfFloatType});
const result=new T.WebGLRenderTarget(830,720,{type:T.HalfFloatType});
const blur=new T.ShaderMaterial({
  uniforms:{ backdrop:{value:view.texture} },
  vertexShader:`varying vec2 pick; void main(){pick=uv; gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 pick; uniform sampler2D backdrop;
     void main(){
       vec3 acc=vec3(0.);
       for(int i=0;i<60;i++){
         float a=2.39996323*float(i),r=sqrt(float(i)/60.);
         vec2 dir=vec2(cos(a),sin(a));
         acc+=texture2D(backdrop,pick+dir*r*vec2(.011,.013)).rgb;
       }
       gl_FragColor=vec4(acc/60.,1.);
     }`
});
const filterScreen=new T.Mesh(new T.PlaneGeometry(2,2),blur);
filterScreen.frustumCulled=false;
const drawDistant=()=>{
  renderer.setRenderTarget(view);renderer.render(vista,camera);
  renderer.setRenderTarget(result);renderer.render(filterScreen,camera);
  renderer.setRenderTarget(null);
  scene.background=result.texture;
};
let previousTurn=null;
const env=new T.PMREMGenerator(renderer);
scene.environment=env.fromScene(new RoomEnvironment(),.08).texture;
scene.environmentIntensity=.37;
const sky=new T.HemisphereLight(0xd8eaff,0x94877c,1.04);
scene.add(sky);
const sun=new T.DirectionalLight(0xffe6c6,2.1);
sun.position.set(-12,23,9);
sun.target.position.set(0,4,0);
Object.assign(sun.shadow.camera,{left:-19,right:19,top:18,bottom:-17,near:.25,far:69});
sun.shadow.camera.updateProjectionMatrix();
sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;sun.shadow.radius=3.15;
scene.add(sun,sun.target);
const rim=new T.DirectionalLight(0xc1dbff,1.25);
rim.position.set(2,7,-11);
scene.add(rim);
const loader=new GLTFLoader();
const [site,red,sage,blue]=await Promise.all(['site','red','sage','blue'].map(async name=>{
  const {scene:root}=await loader.loadAsync('./assets/'+name+'.glb');
  root.traverse(o=>{if(o.isMesh){
    o.castShadow=true;o.receiveShadow=true;
    const m=o.material;
    if(m.map)m.map.anisotropy=4;
    if(/macadam/i.test(m.name)) {m.roughness=.57;m.envMapIntensity=.27;m.clearcoat=.08;}
    if(/glass/i.test(m.name))m.envMapIntensity=.28;
    if(/room|lamp/i.test(m.name))m.emissiveIntensity*=1.22;
  }});
  return root;
}));
scene.add(site);
const road=new Reflector(new T.PlaneGeometry(25.95,6.01),{color:0x9caab2,textureWidth:1024,textureHeight:900,clipBias:.001,multisample:2});
road.position.set(0,-.1324,9.755);
road.rotation.x=-Math.PI/2;
road.material.transparent=true;
road.material.fragmentShader=road.material.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.a = 0.245;\n#include <tonemapping_fragment>');
road.material.depthWrite=false;
scene.add(road);
// A continuous ground plane is visible beyond the street.
const ground=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({color:0x56614a,roughness:.92}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.755;ground.receiveShadow=false;vista.add(ground);
const amber=0xffc97c;
for(const sign of [-1,1]){
 const lamp=new T.PointLight(amber,10,7,2);
 lamp.position.set(sign*9.953,4.8,6.36);scene.add(lamp);
}
const houses=[],catalog=[red,sage,blue];
const planes=[],decks=[];
const positions=[];
function placeHouse(x){
  if(!Number.isFinite(x))throw Error('Use a number for x');
  if(positions.some(p=>Math.abs(p-x)<6))throw Error('The houses would overlap');
  const building=catalog[houses.length%3].clone();
  const top=new T.Plane(new T.Vector3(0,-1,0),15);
  building.traverse(o=>{if(o.isMesh){
    const m=o.material=o.material.clone();
    m.clippingPlanes=[top];m.clipShadows=true;
  }});
  const slab=new T.Mesh(new T.BoxGeometry(5.994,.087,8.48),new T.MeshStandardMaterial({color:0xb69b77,roughness:.88}));
  slab.receiveShadow=true;
  slab.visible=false;
  decks.push(slab);
  building.add(slab);
  const porch=new T.PointLight(amber,4.8,4,2);
  porch.position.set(1,2.13,4.63);
  building.add(porch);
  building.position.x=x;
  scene.add(building);
  houses.push(building);planes.push(top);positions.push(x);
  console.log('House '+houses.length+'   x = '+x+' m');
};

camera.layers.enable(1);
const measure=makeRuler(scene);
window.drawCity=(count,progress=1,turn=0,establish=0,scale=0)=>{
  measure(scale);
  const ease=t=>t*t*(3-2*t);
  for(let i=0;i<houses.length;i++){
    houses[i].visible=i<count;
    planes[i].constant=(i===count-1)?14.06*(.4*progress+.6*ease(progress)):15;
    const h=planes[i].constant;
    decks[i].visible=i===count-1&&h<12.15;
    decks[i].position.y=h-.042;
    decks[i].scale.z=Math.max(.001,Math.min(1,(12.16-h)/2.84));
  }
  const theta=.086-.32*ease(turn)+.28*establish;
  const radius=32.4-1.6*ease(turn)-4.5*establish;
  camera.position.set(Math.sin(theta)*radius,14.4-3.1*ease(turn)+6.65*establish,Math.cos(theta)*radius+1.6);
  camera.lookAt(0,5.25-4.1*establish,1.6+1.6*establish);
  if(turn-establish!==previousTurn){drawDistant();previousTurn=turn-establish;}
  renderer.render(scene,camera);
  return positions.slice(0,count);
};
// The list of positions is rebuilt each time city.js is saved.
let next=[], extended=false, rainRate=0, stepFunction=null, reading=null;
function addHouse(x) {
  if (!Number.isFinite(x)) throw Error('Use a number inside addHouse().');
  if (next.some(p => Math.abs(p-x)<6)) {
    throw Error('Houses overlap. Keep their centers at least 6 m apart.');
  }
  next.push(x);
}
function extendStreet() { extended=true; }
function showWater(depth) {
  if (!Number.isFinite(depth)) throw Error('Use a number for depth.');
  reading=depth;
}
function runStorm(rain, step) {
  if (!Number.isFinite(rain) || rain<0) throw Error('Use a positive rain amount or zero.');
  if (typeof step!=='function') throw Error('Pass step without parentheses.');
  rainRate=rain;
  stepFunction=step;
}
Object.assign(window,{addHouse,extendStreet,showWater,runStorm});

// Copy the row of attached houses and its roads, including a facing row.
const area=new T.Group();
scene.add(area);
function copyBlock(x, facing) {
  const block=new T.Group();
  block.add(site.clone());
  for(const house of houses)block.add(house.clone());
  const lamps=[];
  block.traverse(o=>{
    if(o.isLight)lamps.push(o);
    if(o.isMesh){o.castShadow=false;o.receiveShadow=false}
  });
  lamps.forEach(o=>o.removeFromParent());
  block.position.x=x;
  if(facing){block.rotation.y=Math.PI;block.position.z=25.6;}
  area.add(block);
}
const joiningRoad=new T.Mesh(new T.PlaneGeometry(130,12.12),new T.MeshStandardMaterial({color:0x40474a,roughness:.7}));
joiningRoad.rotation.x=-Math.PI/2;
joiningRoad.position.set(0,-.136,12.8);
function buildBlocks() {
  area.add(joiningRoad);
  for(const x of [-52,-26,0,26,52]){
    if(x!==0)copyBlock(x,false);
    copyBlock(x,true);
  }
}
function resetScene(){
  area.clear();
  for(const h of houses){
    scene.remove(h);
    h.traverse(o=>{if(o.isMesh)o.material.dispose()});
  }
  decks.forEach(o=>o.geometry.dispose());
  houses.length=positions.length=decks.length=planes.length=0;
}
const drawWater=weather(scene,camera,road);
const note=document.querySelector('output');
const manual=new URLSearchParams(location.search).has('capture');
let revision=0, previous=null, busy=false, frameId=0, serial=0;
let saved=[], seconds=0, tick=0, lastLevel=0, previousLevel=0, forecast=[], viewMode='Street';
const smooth=x=>x*x*(3-2*x);
const clamp=x=>Math.max(0,Math.min(1,x));
const display=document.querySelector('#display'),controls=document.querySelector('nav');
const cur=document.querySelector('#level'),clock=document.querySelector('#count'),state=document.querySelector('#state');
function status(depth,step){
  const level=Number(depth.toFixed(3));
  display.hidden=reading===null&&!stepFunction;
  cur.textContent=level+' mm';
  clock.textContent=stepFunction?'Step '+step+' / 10':'Road depth';
  state.textContent=level===curb?'At curb':level>curb?(+(level-curb).toFixed(2))+' mm over curb':(+(curb-level).toFixed(2))+' mm to curb';
  display.classList.toggle('over',level>curb);
  controls.hidden=!extended;
  document.querySelector('#replay').hidden=!stepFunction;
}
function aim(pos,target,fov){
  camera.fov=fov;camera.updateProjectionMatrix();camera.position.fromArray(pos);camera.lookAt(...target);
}
function render(t=0,viewName=viewMode,u=0,level=lastLevel,rate=0){
  const overcast=Math.min(1,rate/35);
  sun.intensity=2.1-.94*overcast;
  sky.intensity=1.04-.26*overcast;
  if(!extended || viewName==='Lots'){
    area.visible=false;
    camera.fov=36.5;camera.updateProjectionMatrix();
    drawWater(level,rate,t,false);
    window.drawCity(houses.length,1,0,0,houses.length===1?1:0);
    return;
  }
  measure(0);
  area.visible=true;
  previousTurn=null;
  drawWater(Math.max(0,level),rate,t,true);
  const m=smooth(clamp(u));
  if(viewName==='Curb')aim([1.98-.3*m,.42,8.52],[.01,-.015,6.51],36);
  else if(viewName==='Door')aim([1.1-.9*m,.72,9.96],[0,1.18,4.2],42);
  else if(viewName==='Aerial')aim([12-7*m,29-13*m,19.5],[-3,1,10],50);
  else if(viewName==='Crossing')aim([11-6*m,2.1-.8*m,11.5],[-5,1.7,6.0],47);
  else if(viewName==='Wide')aim([11-6*m,1.6-.95*m,12.9],[-6,1.95,9.6],48);
  else aim([5-3.1*m,2.5-.81*m,12.1],[-5.8,2.45,7.3],48);
  drawDistant();
  renderer.render(scene,camera);
}
function animate(startTime,myID){
  if(myID!==serial)return;
  seconds=(performance.now()-startTime)/1000;
  while(stepFunction && tick<10 && seconds>=tick+1) {
    previousLevel=lastLevel;
    stepFunction();
    lastLevel=reading??0;
    tick++;
    status(lastLevel,tick);
  }
  const h=previousLevel+(lastLevel-previousLevel)*smooth(clamp((seconds-tick)/.26));
  render(seconds,viewMode,0,h,seconds<10?rainRate:0);
  if(seconds<10.36) frameId=requestAnimationFrame(()=>animate(startTime,myID));
}
async function loadLesson(replay=false){
  if(busy)return;
  busy=true;
  try{
    const response=await fetch('./city.js',{cache:'no-store'});
    if(!response.ok)throw Error('Save your file as city.js.');
    const text=await response.text();
    if(!replay&&text===previous)return;
    previous=text;
    serial++;cancelAnimationFrame(frameId);
    note.textContent='';
    next=[];extended=false;reading=null;stepFunction=null;rainRate=0;
    await import('./city.js?save='+(++revision));
    const showBuild=!extended&&next.length===saved.length+1&&saved.every((v,i)=>v===next[i]);
    resetScene();
    next.forEach(x=>placeHouse(x));
    if(extended)buildBlocks();
    saved=next.slice();
    for(const plane of planes)plane.constant=15;
    for(const deck of decks)deck.visible=false;
    if(extended)houses.forEach(o=>o.visible=true);
    seconds=0;tick=0;lastLevel=previousLevel=reading??0;
    status(lastLevel,0);
    await fetch('./result?x='+saved.join(','),{method:'POST'});
    if(manual){
      forecast=[lastLevel];
      if(stepFunction)for(let k=1;k<=10;k++){stepFunction();forecast.push(reading??0);}
      render();
    }else if(stepFunction)animate(performance.now(),serial);
    else if(showBuild){
      await new Promise(resolve=>{
        let start;
        function build(now){
          start??=now;
          const progress=Math.min(1,(now-start)/800);
          drawWater(0,0,0,false);
          window.drawCity(houses.length,progress,0,0,houses.length===1 && progress===1?1:0);
          if(progress===1)resolve();
          else requestAnimationFrame(build);
        }
        requestAnimationFrame(build);
      });
    }else render();
    window.ready=true;
  }catch(e){note.textContent=e.message}
  finally{busy=false}
}
for(const button of document.querySelectorAll('button[data-view]')){
  button.onclick=()=>{viewMode=button.dataset.view;render(seconds,viewMode,0,lastLevel,stepFunction&&seconds<10?rainRate:0)};
}
document.querySelector('#replay').onclick=()=>loadLesson(true);
if(manual){
  window.lesson={
    load:()=>loadLesson(true),
    get data(){return {positions:saved,extended,forecast,rainRate,message:note.textContent}},
    frame:(t,v,u)=>{
      const s=Math.min(10,Math.floor(t));
      const d=forecast[s]??forecast[0],p=forecast[Math.max(0,s-1)]??forecast[0];
      const h=p+(d-p)*smooth(clamp((t-s)/.26));
      status(d,s);
      render(t,v,u,h,t<10?rainRate:0);
      return d;
    }
  };
}
await loadLesson();
if(!manual)setInterval(()=>loadLesson(),480);
