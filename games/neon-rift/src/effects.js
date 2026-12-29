import * as T from '../../../shared/vendor/three-0.188.0/three.module.js';
import {world,COLORS} from './constants.js';
export class Effects{
  constructor(scene){
    this.scene=scene;
    this.active=[];
    this.geometry=new T.BoxGeometry(.12,.12,.12);
    this.materials=COLORS.map(color=>new T.MeshBasicMaterial({color}));
  }
  burst(event){
    for(let i=0;i<28;i++){
      const mesh=new T.Mesh(this.geometry,this.materials[event.rider]);
      mesh.position.set(world(event.x),.45,world(event.z));
      this.scene.add(mesh);
      const angle=Math.random()*Math.PI*2,rate=1+Math.random()*5;
      this.active.push({mesh,v:new T.Vector3(Math.cos(angle)*rate,1+Math.random()*5,Math.sin(angle)*rate),age:0});
    }
  }
  update(dt){
    this.active=this.active.filter(p=>{
      p.age+=dt;
      p.v.y-=12*dt;
      p.mesh.position.addScaledVector(p.v,dt);
      p.mesh.rotation.x+=dt*9;
      p.mesh.rotation.z+=dt*6;
      p.mesh.scale.setScalar(Math.max(0,1-p.age/.85));
      if(p.age>=.85){this.scene.remove(p.mesh);
      return false}return true;
    });
  }
  reset(){for(const p of this.active)this.scene.remove(p.mesh);
  this.active=[]}
}
