import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// The site uses meters and puts the top of the sidewalk at y = 0.
export const curb = 135;
export function weather(scene, camera, road) {
  const size=Math.min(1536,Math.max(640,Math.floor(innerWidth*devicePixelRatio*.68)));
  const pool=new Reflector(new T.PlaneGeometry(130,20),{
    textureWidth:size,textureHeight:Math.round(size*.76),color:0x9caab2,clipBias:.001,multisample:0
  });
  const mat=pool.material;
  mat.uniforms.seconds={value:0};
  mat.uniforms.wet={value:0};
  mat.uniforms.amount={value:0};
  mat.vertexShader='varying vec3 worldPos;\n'+mat.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,m=>m+' worldPos=(modelMatrix*vec4(position,1.)).xyz;');
  mat.fragmentShader=`
  varying vec3 worldPos;
  uniform float seconds, wet, amount;
  float hash(vec2 p){
    vec3 n=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
  }
  vec2 rings(vec2 p) {
    vec2 k=floor(p);
    vec2 d=fract(p)-.5;
    float t=fract(seconds*1.07+hash(k));
    d-=.29*(vec2(hash(k+7.82),hash(k-12.31))-.5);
    float r=length(d),a=r-.34*t;
    float ripple=sin(138.*a)*exp(-a*a*610.)*smoothstep(.0,.08,t)*(1.-t);
    return d*(ripple/max(.005,r));
  }
  `+mat.fragmentShader.replace(/vec4 base = texture2DProj[^;]*;[^#]*?gl_FragColor\s*=\s*vec4\( blendOverlay[^;]*;/,`
    vec2 p=worldPos.xz;
    vec2 q=vec2(sin(p.x*3.0+p.y*7.0+seconds*1.4)+.48*cos(p.x*5.-p.y*14.+seconds),
                cos(p.x*4.3+p.y*9.1-seconds*1.3)+.39*sin(p.x*12.+p.y*26.+seconds));
    vec2 r=(rings(p*2.7)+.62*rings(p*3.9+1.7))*wet;
    float f=pow(1.-clamp(normalize(cameraPosition-worldPos).y,0.,1.),3.);
    vec2 coord=vUv.xy/vUv.w + (q*.0035+r*.012)*(.68+.65*f);
    vec3 reflected=texture2D(tDiffuse,clamp(coord,.001,.999)).rgb;
    vec3 deep=vec3(.033,.077,.085)+vec3(.012,.008,.003)*q.x;
    vec3 c=mix(deep,reflected,.25+.54*f);
    c+=vec3(.44,.55,.59)*max(0.,r.x+.63*r.y)*.45;
    gl_FragColor=vec4(c,clamp(.24+amount/165.,.26,.98));
  `);
  if(!mat.fragmentShader.includes('vec2 coord=')) throw Error('Use the Three.js version included with Linden Street.');
  mat.transparent=true;mat.depthWrite=false;mat.side=T.DoubleSide;
  pool.rotation.x=-Math.PI/2;pool.position.z=12.8;pool.renderOrder=4;
  scene.add(pool);
  const n=6200, xyz=new Float32Array(n*6);
  let seed=127;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<n;i++){
    const x=(rand()-.5)*68,y=rand()*15,z=4.8+rand()*16;
    xyz.set([x,y,z,x,y,z],i*6);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));
  const rain=new T.LineSegments(geo,new T.ShaderMaterial({
    uniforms:{seconds:{value:0},floorY:{value:0}},
    vertexShader:`
      uniform float seconds,floorY;
      varying float alpha;
      void main(){
        float id=float(gl_VertexID/2);
        float speed=6.4+1.6*sin(id*77.);
        vec3 p=position;
        p.y=mod(p.y-seconds*speed,15.)+floorY;
        float len=float(gl_VertexID%2);
        p.y+=len*.155;
        p.x+=.056*p.y;
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        alpha=(.10+.18*len)*smoothstep(.08,1.8,-v.z)*(1.-smoothstep(17.,40.,-v.z));
      }`,
    fragmentShader:'varying float alpha; void main(){gl_FragColor=vec4(.84,.9,1.,alpha);}',
    depthWrite:false,transparent:true
  }));
  rain.frustumCulled=false;rain.renderOrder=6;scene.add(rain);
  return function drawWater(value,rate,time,wide){
    const y=(value-curb)/1000;
    road.visible=!wide&&value<=0;
    pool.visible=value>0;
    pool.scale.x=wide?1:.1995;
    pool.scale.y=wide?1:.50;
    pool.position.z=wide?12.8:7.8;
    pool.position.y=y+.00018;
    mat.uniforms.amount.value=value;
    mat.uniforms.seconds.value=time;
    mat.uniforms.wet.value=Math.min(1,rate/24);
    rain.material.uniforms.seconds.value=time;
    rain.material.uniforms.floorY.value=y;
    rain.visible=rate>0;
    geo.setDrawRange(0,Math.floor(n*Math.min(1,rate/35))*2);
  };
}
