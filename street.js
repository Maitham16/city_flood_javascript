import {makeRuler} from './measure.js';
import {horizon} from './distance.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const W=1660,H=1440;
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
sun.shadow.mapSize.set(2048,2048);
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
road.material.fragmentShader=road.material.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>').replace('#include <tonemapping_fragment>', 'gl_FragColor.a = 0.245;\n#include <tonemapping_fragment>');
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
// Listen for saved edits, then run city.js as a browser module.
const message=document.querySelector('output');
let current=null, revision=0, busy=false;
let visible=[];
window.ready=false;
function reset(){
  // Retain the shared model geometry, remove only per-house instances.
  for(const h of houses){
    scene.remove(h);
    h.traverse(o=>{if(o.isMesh)o.material.dispose()});
  }
  decks.forEach(o=>o.geometry.dispose());
  houses.length=positions.length=decks.length=planes.length=0;
}
async function update(){
  if(busy)return;
  busy=true;
  try {
    const response=await fetch('./city.js',{cache:'no-store'});
    if(!response.ok)throw Error('Save your file as city.js.');
    const text=await response.text();
    if(current===text)return;
    current=text;
    message.textContent='';
    const next=[];
    window.addHouse=x=>{
      if(!Number.isFinite(x))throw Error('Use a number inside addHouse().');
      if(next.some(k=>Math.abs(k-x)<6))throw Error('These houses overlap. Leave six meters between centers.');
      next.push(x);
    };
    await import('./city.js?save='+(++revision));
    const showBuild=next.length===visible.length+1&&visible.every((value,i)=>value===next[i]);
    reset();
    next.forEach(x=>placeHouse(x));
    if(showBuild){
      await new Promise(resolve=>{
        let start;
        function build(now){
          start??=now;
          const progress=Math.min(1,(now-start)/800);
          window.drawCity(houses.length,progress);
          if(progress===1)resolve();
          else requestAnimationFrame(build);
        }
        requestAnimationFrame(build);
      });
    }else window.drawCity(houses.length);
    visible=next;
    await fetch('./result?x='+visible.join(','),{method:'POST'});
    window.ready=true;
  }catch(e){message.textContent=e.message}
  finally{busy=false}
}
window.drawCity(0);
await update();
setInterval(update,400);
