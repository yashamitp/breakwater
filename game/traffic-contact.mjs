import {models} from './models.mjs'
import {clamp} from './route.mjs'
import {constrain} from './drive.mjs'

const {abs,sin,cos,exp}=Math
// Visual dimensions and contact footprints in metres. Mirrors are excluded.
export const fleet=[
 {w:.912,l:2.27,h:1.44,belt:.94,axle:1.392,r:.338,mass:1},
 {w:.977,l:2.32,h:1.77,belt:1.047,axle:1.436,r:.367,mass:1.22},
 {w:1.013,l:2.53,h:2.21,belt:1.174,axle:1.572,r:.356,mass:1.45}
]
const bodies=models.map(m=>({w:m.halfWidth-.014,l:m.halfLength,mass:1}))
// Traffic uses a numeric body type. Player paint options are an array.
const isTraffic=q=>Number.isInteger(q.style)
const body=q=>!isTraffic(q)?bodies[q.model]||bodies[0]:fleet[q.style]

// Minimum translation on the two axes of each body. Return a normal pointing
// from b to a. Most pairs are discarded by centre distance before this call.
export function contact(a,b){
 const x=a.x-b.x,z=a.z-b.z
 if(x*x+z*z>30)return null
 const A=body(a),B=body(b),s=sin(a.yaw),c=cos(a.yaw),u=sin(b.yaw),v=cos(b.yaw)
 const parallel=abs(c*v+s*u),cross=abs(s*v-c*u)
 const right=x*c+z*s,front=x*s-z*c,side=x*v+z*u,along=x*u-z*v
 const d1=A.w+parallel*B.w+cross*B.l-abs(right)
 const d2=A.l+cross*B.w+parallel*B.l-abs(front)
 const d3=B.w+parallel*A.w+cross*A.l-abs(side)
 const d4=B.l+cross*A.w+parallel*A.l-abs(along)
 const depth=Math.min(d1,d2,d3,d4)
 if(depth<=0)return null
 let nx,nz,projection
 if(depth===d1){nx=c;nz=s;projection=right}
 else if(depth===d2){nx=s;nz=-c;projection=front}
 else if(depth===d3){nx=v;nz=u;projection=side}
 else{nx=u;nz=-v;projection=along}
 if(projection<0){nx=-nx;nz=-nz}
 return {nx,nz,depth}
}

function shift(c,x,z){
 c.x+=x;c.z+=z
 if(isTraffic(c)){c.ox+=x;c.oz+=z}
}
function limitBody(q,world){
 if(!world)return
 const x=q.x,z=q.z
 constrain(q,world,body(q))
 if(isTraffic(q)){
  q.ox+=q.x-x;q.oz+=q.z-z
 }
 // Remove the component of the rebound still driving into a wall.
 const dx=q.x-x,dz=q.z-z,d2=dx*dx+dz*dz
 if(d2>1e-10){
  const amount=Math.min(0,(q.kx*dx+q.kz*dz)/d2)
  q.kx-=dx*amount;q.kz-=dz*amount
 }
}

function impulse(q,x,z){
 const s=sin(q.yaw-q.slip),c=-cos(q.yaw-q.slip)
 const forward=x*s+z*c
 const next=clamp(q.v+forward,!isTraffic(q)?-10:0,!isTraffic(q)?60:28)
 const gain=next-q.v
 q.v=next
 q.kx=clamp(q.kx+x-s*gain,-9,9)
 q.kz=clamp(q.kz+z-c*gain,-9,9)
}
function resolve(a,b,world){
 const hit=contact(a,b)
 if(!hit)return false
 const {nx,nz,depth}=hit
 const player=!isTraffic(a)
 const va=(a.v*sin(a.yaw-a.slip)+a.kx)*nx+(-a.v*cos(a.yaw-a.slip)+a.kz)*nz
 const vb=(b.v*sin(b.yaw)+b.kx)*nx+(-b.v*cos(b.yaw)+b.kz)*nz
 const closing=vb-va
 if(closing>0){
  // Low restitution: matching speeds maintain contact, a glancing hit
  // retains tangential velocity, and hard impacts produce a short recoil.
  const am=body(a).mass,bm=body(b).mass
  const j=closing*(closing>3?1.13:1)/(1/am+1/bm)
  impulse(a,nx*j/am,nz*j/am)
  impulse(b,-nx*j/bm,-nz*j/bm)
  if(closing>1.2){
   b.hold=.48;b.brake=true
   if(player)a.shock=Math.max(a.shock||0,Math.min(1,closing/22))
   else a.hold=.48
  }
 }
 // Give the player priority over a vehicle trying to steer back into its
 // lane. Reassign any blocked correction to the other car at a wall.
 const separation=depth+.004
 const share=player?(va<-.1?.36:0):.5
 const x=a.x,z=a.z
 shift(a,nx*share*separation,nz*share*separation)
 if(share)limitBody(a,world)
 const rest=separation-((a.x-x)*nx+(a.z-z)*nz)
 shift(b,-nx*rest,-nz*rest)
 limitBody(b,world)
 const remaining=contact(a,b)
 if(remaining){
  shift(a,remaining.nx*(remaining.depth+.002),remaining.nz*(remaining.depth+.002))
  limitBody(a,world)
 }
 if(player){
  b.wait=.65
  // When stopped nose to nose the AI eases towards the edge of its lane.
  // Don't pull a car back onto its route through the player's door.
  const head=abs(nx*sin(b.yaw)-nz*cos(b.yaw))
  if(head>.77&&abs(a.v)<7&&b.v<5&&abs(cos(a.yaw-b.yaw))>.68&&!b.yield){
   const side=(b.x-a.x)*cos(b.yaw)+(b.z-a.z)*sin(b.yaw)
   b.yield=abs(side)>.28?Math.sign(side):b.fast?-1:1
  }
 }
 return true
}

export function advance(c,p,dt,world){
 const yaw=c.yaw,x=c.x,z=c.z
 c.s=(c.s+c.v*dt)%c.route.total
 c.route.sample(c)
 const turn=Math.atan2(sin(c.yaw-yaw),cos(c.yaw-yaw))
 c.steer+=(clamp(turn/Math.max(.002,c.v*dt)*2.7,-.47,.47)-c.steer)*(1-exp(-11*dt))
 c.hold=Math.max(0,c.hold-dt)
 c.wait=Math.max(0,c.wait-dt)
 if(c.wait>0||c.yield||abs(c.ox)+abs(c.oz)+abs(c.kx)+abs(c.kz)>.001){
  const dx=p.x-x,dz=p.z-z
  const close=dx*dx+dz*dz<49
  if(!close&&!c.wait)c.yield=0
  const side=c.yield*2.54
  const rate=dt*(c.yield?2.35:1.48)
  const returning=!c.wait&&(!close||abs(dx*cos(yaw)+dz*sin(yaw))>2.5)
  if(c.yield||returning){
   c.ox+=clamp(side*cos(yaw)-c.ox,-1,1)*rate
   c.oz+=clamp(side*sin(yaw)-c.oz,-1,1)*rate
  }
  c.ox+=c.kx*dt;c.oz+=c.kz*dt
  c.kx*=exp(-5*dt);c.kz*=exp(-5*dt)
  c.x+=c.ox;c.z+=c.oz
  limitBody(c,world)
 }else c.ox=c.oz=c.kx=c.kz=0
 c.roll+=((c.x-x)*sin(yaw)-(c.z-z)*cos(yaw))/fleet[c.style].r
}

export function solveTraffic(p,cars,near,world){
 near.length=0
 for(const c of cars){
  const dx=p.x-c.x,dz=p.z-c.z
  if(dx*dx+dz*dz<17**2||Math.abs(c.ox)+Math.abs(c.oz)>.02)near.push(c)
 }
 // Resolve secondary contacts in short queues. The common no-hit path
 // only visits cars in the local neighbourhood once.
 for(let pass=0;pass<4;pass++){
  let hit=false
  for(let i=0;i<near.length;i++){
   const c=near[i]
   for(let j=0;j<i;j++)if(resolve(c,near[j],world))hit=true
   if(resolve(p,c,world))hit=true
  }
  if(!hit)break
 }
}
