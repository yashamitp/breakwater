import {T,geo,PI,kit,surface,paint} from './mesh.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {fleet} from './traffic-contact.mjs'

// Each station defines a curved transverse section. Sample additional stations
// around the wheel openings so the tyres can sit inside the swept fenders.
export function coachwork(k,style,body,glass,black,chrome,lamp){
 const {w,l,h,belt,r,axle}=fleet[style],van=style===2,suv=style===1
 const {box,round}=k
 function loft(mat,rows,cross,arches=false){
  const pos=[],uv=[],idx=[],n=cross.length
  rows.forEach(([z,radius,low,high],i)=>{
   cross.forEach(([a,b],j)=>{
    let y=low+(high-low)*b
    if(arches&&Math.abs(a)>.95){
     const dz=Math.abs(z)-axle
     if(Math.abs(dz)<r+.046)y=Math.max(y,r+Math.sqrt((r+.046)**2-dz*dz))
    }
    pos.push(a*radius,y,z);uv.push(j/n,z)
    const m=i*n+j
    if(i&&j)idx.push(m-n-1,m-1,m,m-n-1,m,m-n)
   })
  })
  k.add(geo(pos,uv,idx),mat,0,0,0)
 }
 const zs=[-l,-l+.065,-l+.194,-.79,-.41,0,.51,.86,l-.216,l-.06,l]
 for(let d of [-1,1]){
  const e=r+.046
  for(let j=0;j<=14;j++)zs.push(d*axle+Math.cos(PI*j/14)*e)
  for(let s of [-1,1]){
   zs.push(d*axle+s*(e+.022))
   k.add(new T.TorusGeometry(r+.042,.016,4,20,PI),suv?black:body,s*(w-.01),r,d*axle,s*PI/2)
  }
 }
 const rows=zs.sort((a,b)=>a-b).map(z=>{
  const end=Math.max(0,(Math.abs(z)-l+.31)/.31),front=Math.max(0,-z/l)
  const fender=Math.exp(-(((Math.abs(z)-axle)/.54)**2))
  return [z,w*(.971+.03*fender-.104*end**3),.18+end*.068,belt+.052*fender+.055*z/l-.114*front**4-.043*end]
 })
 loft(body,rows,[[-.964,0],[-.99,.16],[-.977,.42],[-1,.76],[-.999,.868],[-.955,.967],[-.84,1],[0,.979],[.84,1],[.955,.967],[.999,.868],[1,.76],[.977,.42],[.99,.16],[.964,0]],true)
 round(body,0,belt*.51,-l+.149,w*1.86,belt-.367,.314,.119)
 round(body,0,belt*.548,l-.134,w*1.884,belt-.146,.3,.108)
 box(black,0,.263,0,w*1.75,.144,l*1.831)
 const front=van?-1.96:-1.29,nose=van?-1.36:-.442
 const aft=van?l-.05:suv?l-.143:l-.432,rear=van?l-.186:suv?l-.527:.813
 const cabin=[[front,w*.84,belt-.094,belt],[nose-.164,w*.906,belt-.082,h-.092],[nose,w*.92,belt-.054,h-.01],[(nose+rear)*.5,w*.932,belt-.033,h],[rear,w*.926,belt,h-.022],[aft,w*.889,belt+.007,belt+.095]]
 loft(glass,cabin,[[-1,0],[-.938,.57],[-.848,.92],[-.78,.978],[0,1],[.78,.978],[.848,.92],[.938,.57],[1,0]])
 const roof=[[nose-.135,w*.731,h-.102,h-.058],[nose+.05,w*.757,h-.046,h+.005],[(nose+rear)*.5,w*.758,h-.034,h+.013],[rear-.028,w*.749,h-.06,h-.005],[rear+.131,w*.733,h-.112,h-.065]]
 loft(body,roof,[[-1,0],[-.85,.68],[0,1],[.85,.68],[1,0]])
 const plate=surface(192,64,g=>{
  g.fillStyle='#e5e6df';g.fillRect(0,0,192,64)
  g.fillStyle='#263347';g.font='bold 45px Arial';g.textAlign='center'
  g.fillText(['LA 263','RS 715','VX 842'][style],96,49)
 })
 const platePaint=paint(0xffffff,{map:plate})
 k.panel(platePaint,0,.541,l+.045,.444,.145)
 k.panel(platePaint,0,.427,-l-.054,.424,.14,PI)
 if(van){
  round(body,0,(h+belt)/2,1.164,1.886,h-belt+.059,2.712,.122)
  box(black,0,1.28,l+.013,.014,1.678,.021)
  for(let d of [-1,1]){
   round(glass,d*.421,1.636,l+.01,.789,.684,.055,.027)
   round(lamp,d*.867,1.273,l,.095,.702,.085,.037)
   box(black,d*.946,1.219,1.094,.014,.04,2.321)
   box(black,d*.947,1.612,.18,.012,.839,.017)
  }
 }else{
  round(black,0,suv?h-.022:belt+.064,suv?rear+.11:l-.094,w*1.563,.046,.189,.022)
  if(suv)for(let d of [-1,1])round(black,.646*d,h+.008,.55,.05,.063,1.855,.025)
 }
 for(let d of [-1,1]){
  const path=(m,points,radius)=>{
   const line=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x*d,y,z)))
   k.add(new T.TubeGeometry(line,13,radius,5,false),m,0,0,0)
  }
  path(body,cabin.map(([z,x,y,top],i)=>[x*(i===0||i===5?.982:.797),y+(top-y)*.96,z]),.036)
  path(black,[[w*.933,belt-.017,.159],[w*.887,(belt+h)*.5,.143],[w*.766,h-.043,.146]],.05)
  path(chrome,[[w*.863,belt-.074,front],[w*.947,belt,.074],[w*.936,belt+.033,rear],[w*.876,belt+.06,aft]],.011)
  path(black,[[w*.966,belt-.055,.211],[w*.958,belt*.59,.197],[w*.96,.242,.194]],.005)
  round(black,d*(w+.013),belt+.068,front+.423,.207,.103,.159,.048)
  round(body,d*(w+.013),belt+.091,front+.401,.213,.083,.133,.038)
  for(let z of [.034,.922])round(chrome,d*w*.97,belt-.129,z,.04,.042,.189,.017)
  round(black,d*(w-.049),.207,0,.084,.087,2.18,.03)
  round(black,d*w*.696,belt-.194,l+.013,.472,.169,.075,.037,d*.095)
  round(lamp,d*w*.696,belt-.18,l+.056,.413,.064,.035,.017,d*.095)
  box(chrome,d*.622,belt-.228,l+.067,.298,.015,.018,d*.095)
  round(lamp,d*.697,.36,l+.004,.18,.028,.051,.013)
 }
}

export function wheelBatch(group){
 const source=new T.Group(),k=kit(source,1e6)
 const rim=0x9399a3
 const disk=(mat,x,r,h)=>k.add(new T.CylinderGeometry(r,r,h,24),mat,x,0,0,0,0,PI/2)
 disk(0x191a1d,0,.985,.619)
 k.add(new T.TorusGeometry(.823,.171,6,24),0x18191b,.233,0,0,PI/2)
 disk(0x24252b,.31,.682,.092)
 disk(0x48484d,.366,.562,.026)
 k.add(new T.TorusGeometry(.652,.03,5,24),rim,.398,0,0,PI/2)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  k.box(rim,.391,.365*Math.cos(a),.365*Math.sin(a),.046,.586,.088,0,a+.089)
 }
 disk(rim,.417,.148,.063)
 k.flush(false)
 const parts=source.children.map(m=>colourPart(m))
 const wheels=new T.InstancedMesh(mergeGeometries(parts),new T.MeshPhongMaterial({vertexColors:true,shininess:28}),4*80)
 wheels.frustumCulled=false;wheels.receiveShadow=true;group.add(wheels)
 return wheels
}
export function colourPart(part){
 const g=part.geometry,col=new Float32Array(g.attributes.position.count*3)
 for(let j=0;j<col.length;j+=3)part.material.color.toArray(col,j)
 g.setAttribute('color',new T.BufferAttribute(col,3))
 return g
}
