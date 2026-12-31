import {T,kit,decal,PI} from './mesh.js'
import {fleet} from './traffic-contact.mjs'
import {coachwork,colourPart,wheelBatch} from './coachwork.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {altitude} from './route.mjs'

// One paint batch and one vertex-coloured detail batch per silhouette.
// Neither the number of cars nor their paint colours add draw calls.
function vehicle(style,group,envMap){
 const {w,l,belt}=fleet[style]
 const shell=new T.Group(),k=kit(shell,1e6),{box,round,pole}=k
 const enamel=0xffffff,black=0x14171c,alloy=0xa1a5a8
 const tint=new T.MeshPhongMaterial({color:0x0b1520,envMap,combine:T.MixOperation,reflectivity:.18,side:T.DoubleSide,shininess:96})
 const lamp=new T.MeshBasicMaterial()
 coachwork(k,style,enamel,tint,black,alloy,lamp)
 round(black,0,.414,-l,1.499,.213,.076,.036)
 box(0x222630,0,.241,-l+.059,1.657,.072,.175)
 box(black,0,.292,l-.033,w*1.88,.154,.136)
 round(black,0,belt-.209,-l,1.06,.223,.07,.03)
 for(let i=0;i<3;i++)box(0x535961,0,belt-.15-i*.06,-l-.039,.958,.013,.016)
 pole(alloy,0,belt-.197,-l-.057,.063,.014,0,PI/2)
 for(let d of [-1,1]){
  round(black,d*w*.69,belt-.186,-l+.008,.415,.157,.103,.04,-d*.132)
  box(0xfff9da,d*w*.69,belt-.184,-l-.035,.379,.092,.069,-d*.132)
  box(0xffac42,d*w*.897,belt-.185,-l,.052,.095,.064)
  box(0xa7a9ac,d*.651,.418,-l-.04,.126,.069,.022)
 }
 k.flush(false)
 const details=[]
 function batch(geometry,mat){
  const mesh=new T.InstancedMesh(geometry,mat,80)
  mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(mesh)
  return mesh
 }
 let paint,lights,glass,plate
 for(const part of shell.children){
  const g=part.geometry
  if(part.material===lamp)lights=batch(g,lamp)
  else if(part.material===tint)glass=batch(g,tint)
  else if(part.material.map)plate=batch(g,part.material)
  else if(part.material.color.getHex()===enamel)paint=batch(g,new T.MeshPhongMaterial({shininess:72,specular:0x777679,envMap,combine:T.MixOperation,reflectivity:.077}))
  else details.push(colourPart(part))
 }
 const fixed=batch(mergeGeometries(details),new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:52,envMap,combine:T.MixOperation,reflectivity:.038}))
 const shadow=batch(new T.PlaneGeometry(3.41,6.87).rotateX(-PI/2).translate(0,.038,0),decal())
 paint.castShadow=glass.castShadow=true
 return {paint,lights,all:[paint,lights,fixed,shadow,glass,plate]}
}
export function trafficView(scene,envMap){
 const group=new T.Group()
 scene.add(group);group.visible=false
 const types=[0,1,2].map(i=>vehicle(i,group,envMap))
 const wheels=wheelBatch(group),hub=new T.Object3D(),matrix=new T.Matrix4()
 const pose=new T.Object3D(),color=new T.Color()
 function draw(list,p,heading,low){
  group.visible=!!list
  if(!list)return
  wheels.count=0
  for(const t of types)for(const mesh of t.all)mesh.count=0
  const s=Math.sin(heading),c=Math.cos(heading),viewWidth=Math.max(1.1,innerWidth/innerHeight*.72)
  for(const q of list){
   const dx=q.x-p.x,dz=q.z-p.z,dist=dx*dx+dz*dz
   const forward=dx*s-dz*c
   if(dist>(low?140:230)**2||forward< -11)continue
   if(dist>38**2&&Math.abs(dx*c+dz*s)>(forward+12)*viewWidth)continue
   const sx=Math.sin(q.yaw),cz=Math.cos(q.yaw)
   const y=altitude(q.x,q.z),pitch=(altitude(q.x+sx,q.z-cz)-altitude(q.x-sx,q.z+cz))*.5
   const roll=(altitude(q.x+cz,q.z+sx)-altitude(q.x-cz,q.z-sx))*.5
   pose.position.set(q.x,y+(q.fast?.146:q.z>406&&q.x< -210?.06:.112),q.z)
   pose.rotation.set(Math.atan(pitch),-q.yaw,Math.atan(roll),'YXZ');pose.updateMatrix()
   const {axle,r,w}=fleet[q.style]
   hub.scale.setScalar(r)
   for(let d of [-1,1])for(let end of [-1,1]){
    hub.position.set(d*(w-.115),r,end*axle)
    hub.rotation.set(-q.roll*d,(d<0?PI:0)-(end<0?q.steer:0),0,'YXZ')
    hub.updateMatrix()
    wheels.setMatrixAt(wheels.count++,matrix.multiplyMatrices(pose.matrix,hub.matrix))
   }
   const t=types[q.style],n=t.paint.count
   t.paint.setColorAt(n,color.set(q.color))
   t.lights.setColorAt(n,color.set(q.brake?0xff3411:0xa81008))
   for(const mesh of t.all)mesh.setMatrixAt(mesh.count++,pose.matrix)
  }
  wheels.instanceMatrix.needsUpdate=true
  for(const t of types)for(const mesh of t.all)if(mesh.count){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 return {group,draw}
}
