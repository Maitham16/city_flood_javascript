import * as T from 'three';
// The scale spans precisely the edges of the central lot. Draw in world space.
export function makeRuler(scene){
  const root=new T.Group();
  scene.add(root);
  const gold=new T.MeshBasicMaterial({color:0xffe6a3,toneMapped:false,transparent:true});
  const bar=(x,y,z,dx,dy,dz)=>{
    let m=new T.Mesh(new T.BoxGeometry(dx,dy,dz),gold);
    m.position.set(x,y,z);
    root.add(m);
    return m;
  };
  const z=8.84;
  for(let sign of [-1,1]){
    bar(sign*3,-.094,7.99,.062,.047,2.38);
    bar(sign*3,.02,z,.08,.28,.085);
    bar(sign*2.08,.02,z,1.90,.058,.084);
  }
  let texture=document.createElement('canvas');
  texture.width=480;texture.height=216;
  const g=texture.getContext('2d');
  g.fillStyle='rgba(20,30,35,.89)';
  g.beginPath();g.roundRect(2,2,476,212,42);g.fill();
  g.font='bold 151px -apple-system, Helvetica, sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffebb7';g.fillText('6 m',240,117);
  const tex=new T.CanvasTexture(texture);
  tex.colorSpace=T.SRGBColorSpace;
  const label=new T.Sprite(new T.SpriteMaterial({map:tex,toneMapped:false,depthTest:false,depthWrite:false,transparent:true}));
  label.scale.set(2.26,1.02,1);label.position.set(0,.14,z);label.renderOrder=10;root.add(label);
  root.traverse(object=>object.layers.set(1));
  return opacity=>{
    root.visible=opacity>.001;
    gold.opacity=opacity;
    label.material.opacity=opacity;
  };
}
