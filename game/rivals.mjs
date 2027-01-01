import {clamp} from './route.mjs'
import {contact} from './traffic-contact.mjs'

// Persistent positions let a rival get knocked out of its lane without
// snapping back to a time-based path on the next frame.
export function grid(course,factor=1){
 return Array.from({length:5},(_,j)=>{
  const i=j+1,slot=i===5?5:j
  return {...course.start(slot),bot:true,model:i%4,id:i+6,name:'Rival '+i,
   pace:(28+i*3.85)*factor,v:0,lane:slot%2?2.45:-2.45,
   line:((i%3)-1)*4,side:0,hold:0,yield:0,finish:null}
 })
}
function place(c,course){
 const p=course.at(c.s,c.lane)
 c.x=p.x;c.z=p.z;c.yaw=p.yaw
}
export function advanceRivals(cars,course,dt,time){
 for(const c of cars){
  if(c.finish)continue
  c.hold=Math.max(0,c.hold-dt)
  c.v+=(c.pace-c.v)*(1-Math.exp(-dt/1.95))
  const target=c.hold?c.yield:c.line+.45*Math.sin(c.s*.019+c.id)
  c.side+=(clamp((target-c.lane)*1.55,-3.8,3.8)-c.side)*(1-Math.exp(-dt*6))
  c.lane=clamp(c.lane+c.side*dt,-6.95,6.95)
  c.s+=c.v*dt
  if(c.s>=course.length)c.finish=time-(c.s-course.length)/c.v
  place(c,course)
 }
}
function velocity(c,x,z){
 const yaw=c.yaw-(c.slip||0)
 return c.v*(Math.sin(yaw)*x-Math.cos(yaw)*z)+(c.kx||0)*x+(c.kz||0)*z+
  (c.side||0)*(Math.cos(c.yaw)*x+Math.sin(c.yaw)*z)
}
function kick(c,x,z){
 const sx=Math.sin(c.yaw),cz=Math.cos(c.yaw)
 const forward=x*sx-z*cz,side=x*cz+z*sx
 c.v=clamp(c.v+forward,c.bot?0:-10,c.bot?62:c.maxSpeed??(c.tune?c.tune.speed/3.6+12.5:76))
 if(c.bot)c.side=clamp(c.side+side,-7,7)
 else{
  c.kx=clamp((c.kx||0)+side*cz,-7,7)
  c.kz=clamp((c.kz||0)+side*sx,-7,7)
  c.shock=Math.min(1,Math.max(c.shock||0,Math.hypot(x,z)/14))
 }
}
function push(c,x,z,course){
 if(c.bot){
  const sx=Math.sin(c.yaw),cz=Math.cos(c.yaw)
  c.s+=x*sx-z*cz
  c.lane=clamp(c.lane+x*cz+z*sx,-7.16,7.16)
  place(c,course)
 }else{
  c.x+=x;c.z+=z
  const q=course.nearest(c.x,c.z)
  c.s=course.progress(c.s,q)
  if(Math.abs(q.off)>7.2){
   const pt=course.at(c.s,Math.sign(q.off)*course.dir*7.2)
   c.x=pt.x;c.z=pt.z
  }
 }
}
function pair(a,b,course){
 if(a.finish||b.finish||a.ghost||b.ghost)return false
 const hit=contact(a,b)
 if(!hit)return false
 const {nx,nz,depth}=hit
 const closing=velocity(b,nx,nz)-velocity(a,nx,nz)
 if(closing>0){
  const impulse=closing*(closing>3?.56:.5)
  kick(a,nx*impulse,nz*impulse)
  kick(b,-nx*impulse,-nz*impulse)
 }
 // When blocked from behind, move the AI toward the more open shoulder.
 if(b.bot&&!a.bot){
  if(!b.hold){
   const lateral=(b.x-a.x)*Math.cos(b.yaw)+(b.z-a.z)*Math.sin(b.yaw)
   const side=Math.abs(lateral)>.22?Math.sign(lateral):b.lane>0?-1:1
   b.yield=clamp(b.lane+side*3.2,-6.6,6.6)
   if(Math.abs(b.yield-b.lane)<1)b.yield=b.lane-side*3.2
  }
  b.hold=1.05
 }
 const amount=depth+.006,share=b.bot&&!a.bot?.32:.5
 const ax=a.x,az=a.z
 push(a,nx*amount*share,nz*amount*share,course)
 const rest=amount-(a.x-ax)*nx-(a.z-az)*nz
 push(b,-nx*rest,-nz*rest,course)
 const left=contact(a,b)
 if(left)push(a,left.nx*(left.depth+.002),left.nz*(left.depth+.002),course)
 return true
}
export function solveGrid(player,cars,course){
 for(let pass=0;pass<4;pass++){
  let hit=false
  for(let i=0;i<cars.length;i++){
   for(let j=0;j<i;j++)if(pair(cars[j],cars[i],course))hit=true
   if(player&&pair(player,cars[i],course))hit=true
  }
  if(!hit)break
 }
}
