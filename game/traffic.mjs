import {advance,solveTraffic} from './traffic-contact.mjs'
import {drive} from './drive.mjs'
import {rng,at,length,clamp} from './route.mjs'
const {sin,cos,PI,hypot}=Math
const paint=[0xffffff,0x9ea8b6,0x27394f,0x861220,0x36659e,0x284e47,0xffb32b,0x333840,0xe0dfdb]

// Arc-length routes. The two directions share turn centres, with different
// lane radii so that oncoming vehicles keep to the right through the bend.
function block(left,top,right,bottom,direction){
 const r=8-direction*2.68,a=right-left-16,b=bottom-top-16
 const corners=[[right-8,top+8],[right-8,bottom-8],[left+8,bottom-8],[left+8,top+8]]
 const arc=PI*r/2,total=(a+b)*2+arc*4
 function sample(car){
  let s=direction===1?car.s:total-car.s
  for(let i=0;i<4;i++){
   const span=i%2?b:a,[cx,cz]=corners[i]
   if(s<=span+arc||i===3){
    const angle=(i-1)*PI/2+Math.max(0,s-span)/r,straight=Math.min(0,s-span)
    car.x=cx+r*cos(angle)-straight*sin(angle)
    car.z=cz+r*sin(angle)+straight*cos(angle)
    car.yaw=angle+(direction===1?PI:0)
    const distance=direction===1?span-s:s>=span?-1:s
    car.limit=distance<0&&s>=span?6.8:Math.min(car.cruise,6.8+Math.max(0,distance)*.43)
    break
   }
   s-=span+arc
  }
 }
 return {total,sample}
}
function highway(d){
 return {total:length,sample(car){
  const q=at(d*car.s,d*4.7)
  car.x=q.x;car.z=q.z;car.yaw=q.yaw+(d===1?0:PI);car.limit=car.cruise
 }}
}

const junctions=[]
for(const x of [-215,-130,-45,45,135,225,315])for(const z of [100,200,300,400])junctions.push({x,z})
export function createTraffic(){
 const cars=[],near=[],random=rng(8451),locks=new Map(),requests=new Map()
 function populate(route,count,shift,fast=false){
  for(let i=0;i<count;i++){
   const cruise=(fast?17:9)+random()*(fast?6:4.5)
   const car={route,ox:0,oz:0,kx:0,kz:0,wait:0,hold:0,yield:0,roll:0,steer:0,slip:0,cruise,v:cruise,fast,style:Math.floor(random()*3),color:paint[Math.floor(random()*paint.length)]}
   for(let n=0;n<20;n++){
    car.s=((i+shift+n*.087)/count%1)*route.total
    route.sample(car)
    if(cars.every(b=>hypot(b.x-car.x,b.z-car.z)>14))break
   }
   cars.push(car)
  }
 }
 for(let d of [1,-1]){
  // Wharf traffic travels around the ends of the warehouse row.
  populate(block(-294,100,-215,429,d),5,d===1?.42:.15)
  populate(block(-215,100,135,300,d),6,random())
  populate(block(-45,200,315,400,d),6,random())
  populate(block(45,100,225,400,d),5,random())
  populate(block(135,100,315,300,d),4,random())
  populate(block(-45,100,45,400,d),4,random())
  populate(highway(d),8,random(),true)
 }
 function plan(p,dt){
  for(const [j,c] of locks){
   const dx=j.x-c.x,dz=j.z-c.z
   if(dx*dx+dz*dz>40**2||(dx*sin(c.yaw)-dz*cos(c.yaw)<0&&dx*dx+dz*dz>11**2))locks.delete(j)
  }
  requests.clear()
  for(const c of cars){
   c.junction=null;c.range=Infinity
   for(const j of junctions){
    const dx=j.x-c.x,dz=j.z-c.z
    if(Math.abs(dx)>39||Math.abs(dz)>39)continue
    const ahead=dx*sin(c.yaw)-dz*cos(c.yaw),distance=hypot(dx,dz)
    if(ahead<=0||distance>(c.fast?39:27))continue
    c.junction=j;c.range=distance
    const other=requests.get(j)
    // A queue may span several routes. Allocate an empty junction to the
    // closest vehicle, never to the first array entry behind a stopped car.
    if(!locks.has(j)&&(!other||distance<other.range))requests.set(j,c)
    break
   }
  }
  for(const [j,c] of requests)locks.set(j,c)
  for(const c of cars){
   let desired=c.limit
   if(c.junction&&locks.get(c.junction)!==c)desired=Math.min(desired,Math.max(0,(c.range-12)*.93))
   const sx=sin(c.yaw),cz=cos(c.yaw)
   // Anticipate the gap before contact, including the player's closing speed.
   for(let i=-1;i<cars.length;i++){
    const q=i===-1?p:cars[i]
    if(c===q)continue
    const x=q.x-c.x,z=q.z-c.z
    if(Math.abs(x)>34||Math.abs(z)>34)continue
    const ahead=x*sx-z*cz
    if(ahead<=0||Math.abs(x*cz+z*sx)>(i===-1?2.26:1.98))continue
    const approaching=i===-1&&Math.cos(q.yaw-c.yaw)*q.v< -2
    desired=Math.min(desired,Math.max(0,(ahead-(approaching?8:6.1))*1.05))
   }
   if(c.hold>0)desired=0
   c.brake=desired<c.v-.32||desired<.35
   c.v+=clamp(desired-c.v,-dt*12,dt*3.6)
  }
 }
 function step(p,dt,world,input){
  plan(p,dt)
  // Reuse one driving decision per frame, but move both sides of a contact
  // on the same short physics steps even when rendering at a low frame rate.
  const steps=Math.max(1,Math.ceil(dt*100)),h=dt/steps
  for(let i=0;i<steps;i++){
   if(input)drive(p,input,h,false,world)
   for(const c of cars)advance(c,p,h,world)
   if(Number.isFinite(p.yaw))solveTraffic(p,cars,near,world)
  }
 }
 return {cars,step}
}
