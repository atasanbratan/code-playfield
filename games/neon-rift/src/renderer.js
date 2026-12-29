import * as T from '../../../shared/vendor/three-0.188.0/three.module.js';
import {COLORS,DIR,world} from './constants.js';
import {buildWorld} from './world.js';
import {makeBike} from './bike.js';
import {Trails} from './trails.js';
import {Effects} from './effects.js';
export class View {
  constructor(container){
    this.scene=new T.Scene();
    this.renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
    this.renderer.outputColorSpace=T.SRGBColorSpace;
    this.renderer.toneMapping=T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.25;
    container.append(this.renderer.domElement);
    this.camera=new T.PerspectiveCamera(49,1,.1,190);
    buildWorld(this.scene);
    this.bikes=COLORS.map(color=>{const b=makeBike(color);this.scene.add(b);return b});
    this.trails=COLORS.map(color=>new Trails(this.scene,color));
    this.effects=new Effects(this.scene);
    this.target=new T.Vector3();
    this.desired=new T.Vector3();
    this.look=new T.Vector3();
    this.mode='chase';
    this.camera.position.set(0,39,43);
    this.resize();
    window.addEventListener('resize',()=>this.resize());
  }
  resize(){
    const w=innerWidth,h=innerHeight;
    this.renderer.setSize(w,h);
    this.camera.aspect=w/h;
    this.camera.updateProjectionMatrix();
  }
  reset(){this.trails.forEach(t=>t.reset());
  this.effects.reset()}
  draw(arena,alpha,dt,menu=false){
    for(const rider of arena.riders){
      const b=this.bikes[rider.id];
      b.visible=rider.alive;
      b.position.set(world(T.MathUtils.lerp(rider.prevX,rider.x,alpha)),.10,
        world(T.MathUtils.lerp(rider.prevZ,rider.z,alpha)));
      const [dx,dz]=DIR[rider.dir],yaw=Math.atan2(-dx,-dz);
      let diff=Math.atan2(Math.sin(yaw-b.rotation.y),Math.cos(yaw-b.rotation.y));
      b.rotation.y+=diff*(1-Math.exp(-dt*24));
      this.trails[rider.id].update(rider.trail,rider.alive?alpha:1);
    }
    const b=this.bikes[0],r=arena.riders[0];
    if(this.mode==='chase'&&!menu&&r.alive){
      const [dx,dz]=DIR[r.dir];
      this.desired.set(b.position.x-dx*6,4.2,b.position.z-dz*6);
      this.target.set(b.position.x+dx*5,.65,b.position.z+dz*5);
    }else{
      const portrait=innerWidth/innerHeight<.88;
      this.desired.set(menu?12:0,portrait?85:41,portrait?47:29);
      this.target.set(0,0,0);
    }
    const ease=1-Math.exp(-dt*(this.mode==='chase'?6:3));
    this.camera.position.lerp(this.desired,ease);
    this.look.lerp(this.target,ease);
    this.camera.lookAt(this.look);
    this.effects.update(dt);
    this.renderer.render(this.scene,this.camera);
  }
}
