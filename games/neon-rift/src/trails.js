import * as T from '../../../shared/vendor/three-0.188.0/three.module.js';
import {SIZE,world} from './constants.js';
// Coalesce a straight route into one strip, avoiding bright grid-cell seams.
function runs(trail,alpha){
  const out=[];
  for(let i=0;i<trail.length;i++){
    const s=trail[i],a=i===trail.length-1?alpha:1,dx=s.toX-s.x,dz=s.toZ-s.z;
    if(a<.0001)continue;
    const prev=out.at(-1);
    if(prev&&prev.dx===dx&&prev.dz===dz&&prev.toX===s.x&&prev.toZ===s.z){
      prev.toX=s.x+dx*a;
      prev.toZ=s.z+dz*a;
    }else out.push({x:s.x,z:s.z,toX:s.x+dx*a,toZ:s.z+dz*a,dx,dz});
  }
  return out;
}
export class Trails {
  constructor(scene,color){
    this.matrix=new T.Matrix4();
    this.position=new T.Vector3();
    this.scale=new T.Vector3();
    this.rotation=new T.Quaternion();
    this.layers=[
      {w:.095,h:.68,y:.40,opacity:.66,add:false},
      {w:.12,h:.035,y:.76,opacity:1,add:false},
      {w:.34,h:.025,y:.10,opacity:.22,add:true},
      {w:.22,h:.73,y:.42,opacity:.055,add:true}
    ].map(spec=>{
      const material=new T.MeshBasicMaterial({color,toneMapped:false,transparent:spec.opacity<1,
        opacity:spec.opacity,depthWrite:!spec.add,
        blending:spec.add?T.AdditiveBlending:T.NormalBlending});
      const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,SIZE*SIZE+1);
      mesh.count=0;
      mesh.frustumCulled=false;
      scene.add(mesh);
      return {mesh,...spec};
    });
  }
  update(trail,alpha){
    const strips=runs(trail,alpha);
    for(const layer of this.layers){
      for(let i=0;i<strips.length;i++){
        const s=strips[i],dx=s.toX-s.x,dz=s.toZ-s.z;
        this.position.set(world(s.x)+dx/2,layer.y,world(s.z)+dz/2);
        this.scale.set(Math.abs(dx)+layer.w,layer.h,Math.abs(dz)+layer.w);
        this.matrix.compose(this.position,this.rotation,this.scale);
        layer.mesh.setMatrixAt(i,this.matrix);
      }
      layer.mesh.count=strips.length;
      layer.mesh.instanceMatrix.needsUpdate=true;
    }
  }
  reset(){for(const layer of this.layers)layer.mesh.count=0}
}
