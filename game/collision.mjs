import {models} from './models.mjs'
// Oriented car versus a stationary rectangle. The enclosing AABB is only a broad
// phase rejection. Test the body axes before resolving a corner contact.
export function resolveBuildings(p,solids,dimensions){
 const model=models[p.model]||models[0],w=dimensions?.w??model.halfWidth-.015,l=dimensions?.l??model.halfLength-.06
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw),as=Math.abs(s),ac=Math.abs(c)
 const hw=w*ac+l*as,hl=w*as+l*ac
 const vx=Math.sin(p.yaw-p.slip),vz=-Math.cos(p.yaw-p.slip)
 for(const b of solids){
  const dx=p.x-b.x,dz=p.z-b.z
  const px=hw+b.w-Math.abs(dx),pz=hl+b.d-Math.abs(dz)
  if(px<=0||pz<=0)continue
  const side=dx*c+dz*s,front=dx*s-dz*c
  const sideDepth=w+ac*b.w+as*b.d-Math.abs(side)
  const frontDepth=l+as*b.w+ac*b.d-Math.abs(front)
  if(sideDepth<=0||frontDepth<=0)continue
  const push=Math.min(px,pz,sideDepth,frontDepth)
  let nx,nz
  if(push===px){nx=Math.sign(dx)||1;nz=0}
  else if(push===pz){nx=0;nz=Math.sign(dz)||1}
  else if(push===sideDepth){nx=c*Math.sign(side);nz=s*Math.sign(side)}
  else {nx=s*Math.sign(front);nz=-c*Math.sign(front)}
  p.x+=nx*(push+.001);p.z+=nz*(push+.001)
  // Keep forward speed on a scrape. Only the inward part of velocity is lost.
  const into=(vx*nx+vz*nz)*Math.sign(p.v)
  if(into<-.07)p.v*=Math.max(0,1-into**4)
 }
}

