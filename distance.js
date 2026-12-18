import * as T from 'three';
export function horizon(scene) {
  // Cool silhouettes beyond the building site. A second, distant row recedes into the sky.
  const background=new T.Mesh(new T.SphereGeometry(246,30,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,vertexShader:`
      varying vec3 ray;
      void main(){ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      varying vec3 ray;
      void main(){
       vec3 d=normalize(ray);
       vec3 base=mix(vec3(.84,.80,.72),vec3(.29,.446,.575),smoothstep(-.06,.165,d.y));
       base+=.14*smoothstep(-.3,.32,-d.x)*vec3(1.,.72,.5);
       gl_FragColor=vec4(base,1.);
       #include <colorspace_fragment>
      }`
  }));background.renderOrder=-2;scene.add(background);
  let seed=777;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const shapes=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:1}),4800);
  let ct=0;
  const box=(x,y,z,w,h,d,c)=>{
    const mat=new T.Matrix4().makeScale(w,h,d);
    mat.setPosition(x,y,z);
    shapes.setMatrixAt(ct,mat);
    shapes.setColorAt(ct++,new T.Color(c));
  };
  for(let row=0;row<3;row++){
    let x=-93;
    while(x<92){
      const w=4+rand()*9, height=1.75+rand()*4.6+row*(1.9+rand()*3.1),z=-25-29*row-rand()*12;
      const col=[0x71838b,0x657682,0xa29584,0x7d8485,0x738291][Math.floor(rand()*5)];
      box(x,height*.5-1,z,w,height+2,7,col);
      box(x,height+.05,z,w+.14,.19,7.12,0x525e64);
      if(rand()>.26)box(x+1.1,height+.43,z,w*.45,1.2,2.4,col);
      for(let y=1.8;y<height-.4;y+=3){
        for(let l=x-w*.5+1.36;l<x+w*.5-.55;l+=2.42){
          box(l,y,z+3.575,1.06,1.52,.1,rand()<.13?0xebc291:0x404f5c);
        }
      }
      x+=w+1.5+rand()*3;
    }
  }
  shapes.count=ct;shapes.receiveShadow=false;scene.add(shapes);
  const trees=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1,flatShading:false}),1000);
  ct=0;
  for(let i=0;i<165;i++){
    const x=rand()*110-55,z=-7.6-rand()*15,h=.56+rand()*3.24;
    for(let j=0;j<6;j++){
      const radius=.48+rand()*.82;
      const mat=new T.Matrix4().makeScale(radius,radius*(.95+rand()*.65),radius);
      mat.setPosition(x+rand()*2-1,h*(.12+rand()*.65)-.64,z+rand()*1.2);
      trees.setMatrixAt(ct,mat);
      trees.setColorAt(ct++,new T.Color(0x485a39).lerp(new T.Color(0x698055),rand()*.64));
    }
  }
  trees.count=ct;scene.add(trees);
}
