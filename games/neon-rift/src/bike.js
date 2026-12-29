import * as T from '../../../shared/vendor/three-0.188.0/three.module.js';
const armor=new T.MeshStandardMaterial({color:0x070a10,metalness:.8,roughness:.22});
const inset=new T.MeshStandardMaterial({color:0x26323d,metalness:.65,roughness:.3});
function box(group,size,pos,material){
  const mesh=new T.Mesh(new T.BoxGeometry(...size),material);
  mesh.position.set(...pos);
  group.add(mesh);
  return mesh;
}
function glow(color){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const context=canvas.getContext('2d'),g=context.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fff');
  g.addColorStop(.13,'#ffffffa0');
  g.addColorStop(1,'#ffffff00');
  context.fillStyle=g;
  context.fillRect(0,0,64,64);
  const material=new T.SpriteMaterial({color,map:new T.CanvasTexture(canvas),transparent:true,
    opacity:.68,depthWrite:false,blending:T.AdditiveBlending});
  return new T.Sprite(material);
}
export function makeBike(color) {
  const group=new T.Group();
  const neon=new T.MeshBasicMaterial({color});
  for(const z of [-.42,.42]){
    const wheel=new T.Mesh(new T.TorusGeometry(.23,.071,10,28),armor);
    wheel.rotation.y=Math.PI/2;
    wheel.position.set(0,.25,z);
    group.add(wheel);
    for(const x of [-.07,.07]){
      const ring=new T.Mesh(new T.TorusGeometry(.193,.017,7,28),neon);
      ring.rotation.y=Math.PI/2;
      ring.position.set(x,.25,z);
      group.add(ring);
    }
    const hub=new T.Mesh(new T.CylinderGeometry(.115,.115,.17,18),inset);
    hub.rotation.z=Math.PI/2;
    hub.position.set(0,.25,z);
    group.add(hub);
  }
  box(group,[.24,.16,.76],[0,.39,0],armor);
  box(group,[.32,.075,.38],[0,.47,-.11],inset);
  box(group,[.23,.08,.44],[0,.52,.14],armor);
  for(const x of [-.135,.135])box(group,[.032,.026,.77],[x,.456,0],neon);
  box(group,[.25,.045,.045],[0,.45,-.454],neon);
  box(group,[.23,.035,.06],[0,.39,.48],neon);
  // Compact stylized armored pilot, distinct from any film character.
  const body=new T.Mesh(new T.CapsuleGeometry(.106,.16,5,10),armor);
  body.rotation.x=-.77;
  body.position.set(0,.68,.07);
  group.add(body);
  const head=new T.Mesh(new T.SphereGeometry(.108,14,10),armor);
  head.position.set(0,.81,-.055);
  group.add(head);
  box(group,[.15,.028,.03],[0,.82,-.151],neon);
  const light=glow(color);
  light.position.set(0,.43,.48);
  light.scale.set(.82,.82,1);
  group.add(light);
  const under=glow(color);
  under.position.set(0,.15,0);
  under.scale.set(1.1,1.1,1);
  under.material.opacity=.8;
  group.add(under);
  const top=box(group,[.15,.027,.22],[0,.59,-.18],neon);
  top.rotation.x=.15;
  group.scale.setScalar(1.14);
  return group;
}
