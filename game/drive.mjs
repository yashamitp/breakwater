import {at,nearest,clamp,shore,length,roadSurface,stepProgress} from './route.mjs'
import {boostSpeed,updateNitro} from './race.mjs'
import {models} from './models.mjs'
import {resolveBuildings} from './collision.mjs'
export function driver(p,s=0){return {...p,s,v:0,steer:0,slip:0,brake:false,kx:0,kz:0,shock:0,dirt:0}}
export function drive(p,input,dt,race,world){
 const left=input.left,right=input.right,gas=input.gas,stop=input.stop,drift=input.drift
 const x0=p.x,z0=p.z,near=nearest(x0,z0)
 if(!race){
  const dirt=roadSurface(x0,z0,near.distance).dirt
  p.dirt+=(dirt-p.dirt)*(1-Math.exp(-dt*6))
 }
 const turn=+right- +left
 p.steer+=(turn-p.steer)*(1-Math.exp(-dt*8))
 p.brake=stop||drift
 const spec=(race&&p.tune)||models[p.model]||models[0]
 const boost=race&&p.tune?updateNitro(p,input,dt):0
 const motor=13.5*spec.acceleration/84
 const dragRate=(motor-1.55)/(spec.speed/3.6)**2
 const force=gas?(p.v<0?24:motor):stop?(p.v>0?-26:-8.5):0
 const drag=force===0?3:1.55
 p.v+=force*dt+boost*15
 const friction=dragRate*p.v*p.v
 const gravel=Math.min(13.5,(p.model===2?.0054:.0105)*p.v*p.v)
 p.v-=Math.sign(p.v)*Math.min(Math.abs(p.v),(drag+(drift?(p.driftEvent?6:13):0)+friction+p.dirt*gravel)*dt)
 const limit=spec.speed/3.6
 if(!boost&&p.v>limit)p.v=Math.max(limit,p.v-dt*5)
 p.v=clamp(p.v,-12,limit+(race&&p.tune?boostSpeed:0))
 const slip=drift?p.steer*(p.driftEvent?.71:.47)*83/spec.handling:0
 p.slip+=(slip-p.slip)*(1-Math.exp(-dt*4))
 const yawRate=clamp(p.v*.26,-1.7,1.7)/(1+Math.abs(p.v)*.022)*(drift?(p.driftEvent?1.16:1.5):1)*spec.handling/83
 p.yaw+=p.steer*yawRate*dt
 p.x+=p.v*dt*Math.sin(p.yaw-p.slip)
 p.z-=p.v*dt*Math.cos(p.yaw-p.slip)
 if(!race||p.shock||p.kx||p.kz){
  p.x+=p.kx*dt;p.z+=p.kz*dt
  const damping=Math.exp(-6*dt)
  p.kx*=damping;p.kz*=damping;p.shock*=damping
 }
 const next=nearest(p.x,p.z)
 if(race){
 p.scraped=Math.abs(next.off)>7.22
 if(p.scraped){
 const q=at(next.s,Math.sign(next.off)*7.2)
 if(p.course?.dir<0)q.yaw+=Math.PI
 p.x=q.x;p.z=q.z
 const a=Math.atan2(Math.sin(p.yaw-q.yaw),Math.cos(p.yaw-q.yaw))
 p.v*=Math.exp(-dt*3.5)
 p.yaw-=a*(1-Math.exp(-dt*6))
 }
 p.s=p.course?p.course.progress(p.s,next):stepProgress(p.s,p.x,p.z)
 if(p.s< -28)Object.assign(p,driver(p.course?p.course.at(0):at(0),0))
 }else constrain(p,world,null,next,near,dt)
}
export function constrain(p,world,dimensions,next=nearest(p.x,p.z),near=next,dt=0){
 let hit=false
 function push(x,z){
 if(x!==p.x||z!==p.z){hit=true;p.x=x;p.z=z}
 }
 push(clamp(p.x,Math.max(shore(p.z)+3,-313.3),550),clamp(p.z,-545,516))
 if(next.s>32&&next.s<648&&next.off< -7.1&&next.off> -10){
 const q=at(next.s,near.off< -8.55?-10.01:-7.09);push(q.x,q.z)
 }
 for(let b of world.obstacles){
 let dx=p.x-b.x,dz=p.z-b.z,r=b.r+(dimensions?.w??1)
 if(Math.abs(dx)>r||Math.abs(dz)>r)continue
 let d=Math.hypot(dx,dz)
 if(d<r&&d>0)push(b.x+r*dx/d,b.z+r*dz/d)
 }
 resolveBuildings(p,world.solids,dimensions)
 if(hit)p.v*=Math.exp(-dt*12)
}
export function bot(i,seconds,route={at,length},factor=1){
 const {at:point,length:lap}=route
 const pace=(28+i*3.85)*factor
 const slot=i===5?5:i-1
 const gap=3+7*Math.floor(slot/2)
 const s=pace*(seconds-1.95*(1-Math.exp(-seconds/1.95)))-gap
 const lane=slot%2?2.45:-2.45
 const q=point(Math.min(s,lap),lane+Math.min(1,seconds*.25)*(((i%3)-1)*4+.6*Math.sin(s*.019+i)-lane))
 return {...q,bot:true,model:i%4,s,v:pace,id:i,name:'Rival '+i,finish:s>=lap?(lap+gap)/pace+1.95:null}
}

