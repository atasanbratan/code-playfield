import * as T from '../../../shared/vendor/three-0.188.0/three.module.js';
import {SIZE} from './constants.js';
function batch(scene,boxes,material){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,boxes.length);
  const matrix=new T.Matrix4(),rotation=new T.Quaternion();
  boxes.forEach(({x,y,z,w,h,d},i)=>{
    matrix.compose(new T.Vector3(x,y,z),rotation,new T.Vector3(w,h,d));
    mesh.setMatrixAt(i,matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;
  scene.add(mesh);
  return mesh;
}
export function buildWorld(scene) {
  scene.background=new T.Color(0x03060d);
  scene.fog=new T.FogExp2(0x070b14,.008);
  scene.add(new T.HemisphereLight(0x8fcbef,0x0d0e24,1.8));
  const key=new T.DirectionalLight(0xa7cfff,2.4);
  key.position.set(-12,30,14);
  scene.add(key);
  const red=new T.PointLight(0xff203c,1100,75,2);
  red.position.set(15,7,-15);
  scene.add(red);
  const cyan=new T.PointLight(0x27aaff,1000,75,2);
  cyan.position.set(-15,7,15);
  scene.add(cyan);
  const metal=new T.MeshStandardMaterial({color:0x152132,metalness:.65,roughness:.33});
  const floor=new T.Mesh(new T.BoxGeometry(160,.4,160),metal);
  floor.position.y=-.28;
  scene.add(floor);
  const platform=new T.Mesh(new T.BoxGeometry(SIZE+1,.46,SIZE+1),
    new T.MeshStandardMaterial({color:0x1a2835,metalness:.52,roughness:.43}));
  platform.position.y=-.17;
  scene.add(platform);
  const grid=new T.GridHelper(SIZE,SIZE,0x41697c,0x30495c);
  grid.position.y=.09;
  scene.add(grid);
  const p=SIZE/2,dark=[],redBits=[],blueBits=[],glass=[];
  let rand=58631;
  const random=()=>((rand=(rand*16807)%2147483647)/2147483647);
  // Keep the skyline well outside the active arena.
  for(let i=0;i<44;i++){
    const angle=i/44*Math.PI*2,radius=40+random()*12;
    const x=Math.cos(angle)*radius,z=Math.sin(angle)*radius,h=6+random()*19,w=2+random()*4;
    dark.push({x,y:h/2,z,w,h,d:w*.86});
    const bits=i%3===0?redBits:blueBits;
    bits.push({x:x+w/2+.02,y:h/2,z:z+w*.43+.02,w:.10,h:h*.94,d:.10});
    bits.push({x,y:h+.025,z,w:w*.9,h:.05,d:w*.82});
    for(let j=1;j<h-1;j+=2.5){
      glass.push({x,y:j,z:z+w*.43+.01,w:w*.72,h:.09,d:.025});
      glass.push({x:x+w/2+.01,y:j,z,w:.025,h:.09,d:w*.62});
    }
  }
  for(let n=0;n<4;n++){
    const bits=n%2?redBits:blueBits;
    bits.push(n%2?{x:n===1?-p:p,y:.19,z:0,w:.12,h:.16,d:SIZE+.7}:{x:0,y:.19,z:n===0?-p:p,w:SIZE+.7,h:.16,d:.12});
  }
  for(let n=-16;n<=16;n+=4){
    for(const s of [-1,1]){
      blueBits.push({x:n,y:.11,z:s*19.2,w:.8,h:.04,d:.14});
      redBits.push({x:s*19.2,y:.11,z:n,w:.14,h:.04,d:.8});
    }
  }
  batch(scene,dark,new T.MeshStandardMaterial({color:0x0d1523,metalness:.55,roughness:.36}));
  batch(scene,glass,new T.MeshBasicMaterial({color:0x234858}));
  batch(scene,redBits,new T.MeshBasicMaterial({color:0xff3157}));
  batch(scene,blueBits,new T.MeshBasicMaterial({color:0x4bdfff}));
}
