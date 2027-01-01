import {T,kit,paint,surface} from './mesh.js'
import {tile} from './textures.js'
import {validModel,finishColor,paints,alloys,stripes} from './models.mjs'
import {atmosphere} from './weather.js'
import {conditions} from './climate.mjs'
import {trafficView} from './traffic-view.js'
import {build} from './world.js'
import {car,decorateCoat} from './car.js'
import {worldId,altitude,clamp,colors,nearest,roadSurface} from './route.mjs'
const {sin,cos}=Math
export function graphics(canvas){
 const engine=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.075,2100)
 let world=build(scene)
 function switchWorld(){
  world.dispose()
  world=build(scene)
  platform.visible=false;dirty=true;frames=spent=0
 }
 // Share a moving reflection probe. Refresh one side per frame and exclude vehicles
 // from its draw list so the reflection never feeds back into itself.
 const cube=new T.WebGLCubeRenderTarget(256,{generateMipmaps:false})
 const traffic=trafficView(scene,cube.texture),sky=atmosphere(scene)
 const probe=new T.CubeCamera(.42,2080,cube)
 probe.coordinateSystem=engine.coordinateSystem
 probe.updateCoordinateSystem()
 // Each driver gets independent paint and brake lights, while the geometry,
 // textures and wheel assemblies are reused for every instance of a model.
 const cars=[],templates=[],slots=colors.map(()=>[])
 // A shared translucent exhaust texture is only drawn when a driver is boosting.
 const flame=surface(128,64,(ctx,w,h)=>{
  ctx.scale(w,h/2)
  const g=ctx.createRadialGradient(0,1,0,0,1,1)
  g.addColorStop(0,'white');g.addColorStop(.22,'#b9faff')
  g.addColorStop(.46,'#028dffbb');g.addColorStop(1,'#0035ff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,1,2)
 },false)
 const jetMat=new T.MeshBasicMaterial({map:flame,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 jetMat.forceSinglePass=true
 const jetGeo=new T.PlaneGeometry(1,.24).translate(.5,0,0).rotateY(-Math.PI/2)
 function exhaust(group,id){
  const jets=new T.Group()
  jets.position.set(0,id?.29:.302,[2.29,2.443,2.173,2.503][id])
  for(const side of [-1,1]){
   const jet=new T.Mesh(jetGeo,jetMat)
   jet.position.x=side*[.588,.312,.628,.70][id]
   jet.scale.y=id===1||id===3?1.4:1
   jets.add(jet)
  }
  group.add(jets)
  return jets
 }
 let boostView=0
 // Replay shells share the original body and wheel geometry. No reflections or shadows.
 const ghosts=[],hologram=new T.MeshBasicMaterial({color:0x48e6ff,transparent:true,opacity:.37})
 function prepareGhost(model){
  const id=validModel(model)
  if(!ghosts[id]){
   const source=templates[id]??=car(finishColor(id,false),cube.texture,id)
   const shell=source.group.clone()
   shell.traverse(node=>{
    if(!node.isMesh)return
    node.visible=!node.material.transparent
    node.castShadow=node.receiveShadow=false
    node.material=hologram
   })
   shell.visible=false
   ghosts[id]=shell
   scene.add(shell)
  }
 }
 function drawGhost(q,p){
  if(!q||q.finish)return
  const distance=Math.hypot(q.x-p.x,q.z-p.z)
  if(distance<2.8||distance>250)return
  const id=validModel(q.model)
  hologram.opacity=.38*clamp((distance-2.8)/4,0,1)
  const shell=ghosts[id]
  shell.position.set(q.x,altitude(q.x,q.z)+.03,q.z)
  const sx=sin(q.yaw),sz=-cos(q.yaw)
  const slope=(altitude(q.x+sx,q.z+sz)-altitude(q.x-sx,q.z-sz))*.5
  const bank=(altitude(q.x-sz,q.z+sx)-altitude(q.x+sz,q.z-sx))*.5
  shell.rotation.set(Math.atan(slope),-q.yaw,Math.atan(bank),'YXZ')
  shell.visible=true
 }
 const accent=new T.Color()
 function useCar(i,driver){
  const id=validModel(driver.model)
  if(!slots[i][id]){
   const source=templates[id]??=car(finishColor(id,false),cube.texture,id)
   const group=source.group.clone(),nodes=new Map(),materials=new Map()
   for(const mat of [source.lacquer,source.red,source.glow]){
    const m=mat.clone()
    m.onBeforeCompile=mat.onBeforeCompile;m.customProgramCacheKey=mat.customProgramCacheKey
    materials.set(mat,m)
   }
   let rim
   function link(a,b){
    if(a.material?.name==='alloy')b.material=rim??=a.material.clone()
    nodes.set(a,b)
    if(materials.has(a.material))b.material=materials.get(a.material)
    a.children.forEach((child,n)=>link(child,b.children[n]))
   }
   link(source.group,group)
   slots[i][id]={group,rim,stripe:decorateCoat(materials.get(source.lacquer)),jets:exhaust(group,id),body:nodes.get(source.body),model:id,lacquer:materials.get(source.lacquer),
    red:materials.get(source.red),glow:materials.get(source.glow),
    wheels:source.wheels.map(w=>({...w,pivot:nodes.get(w.pivot),tire:nodes.get(w.tire)}))}
   scene.add(group)
  }
  if(cars[i])cars[i].group.visible=false
  const obj=cars[i]=slots[i][id]
  const style=driver.style
  const pigment=driver.seaGlass?finishColor(id,true):paints[style?.[0]||0][1]??finishColor(id,false)
  obj.lacquer.color.set(driver.bot?colors[i]:pigment)
  const rim=style?.[1]||0,line=style?.[2]||0
  if(obj.wheelTint!==rim||obj.lines!==line){
   obj.rim.color.set(alloys[rim][1])
   accent.set(stripes[line][1]||0)
   obj.stripe.set(accent.r,accent.g,accent.b,line?1:0)
   obj.wheelTint=rim;obj.lines=line
  }
  return obj
 }
 const platform=new T.Group(),deck=kit(platform,1e6)
 const floor=tile(3);floor.repeat.set(5,5)
 deck.box(paint(0xb4b4b9,{map:floor}),0,-.21,0,32,.42,32)
 for(let i=-4;i<=4;i++){
  deck.box(0x5e6366,i*4,-.004,0,.013,.01,32)
  deck.box(0x5e6366,0,-.004,i*4,32,.01,.013)
  deck.box(0xbfc1bb,i*4,.155,-9,3.982,.31,.54)
  deck.box(0xe2a03c,i*4,.317,-9,1.96,.023,.548)
 }
 for(let x of [-3.7,3.7])deck.box(0xffe6a0,x,.004,-.5,.116,.008,7)
 deck.flush();platform.visible=false;platform.position.set(-451,4,395);scene.add(platform)
 let previewKey='',arm=0
 let face=0,lastProbe=0
 const visible=[]
 function reflect(p,y,snap){
  if(!snap){
   const idle=Math.abs(p.v)<.02
   if(quality==='Auto'&&phase-lastProbe<.025)return
   if(quality==='Low'||scale<.9||idle){
    if(phase-lastProbe<(quality==='Low'?.48:.157))return
   }
  }
  lastProbe=phase
  for(let i=0;i<cars.length;i++){if(!cars[i])continue;visible[i]=cars[i].group.visible;cars[i].group.visible=false}
  const auto=engine.shadowMap.autoUpdate
  engine.shadowMap.autoUpdate=false
  probe.position.set(p.x,y+1.2,p.z);probe.updateMatrixWorld()
  for(let n=0;n<(snap?6:1);n++){
   engine.setRenderTarget(cube,face)
   engine.render(scene,probe.children[face]);face=(face+1)%6
  }
  engine.setRenderTarget(null);engine.shadowMap.autoUpdate=auto
  for(let i=0;i<cars.length;i++)if(cars[i])cars[i].group.visible=visible[i]
 }

 const eye=new T.Vector3(),target=new T.Vector3()
 let phase=0,angle=0,quality='Auto',scale=1,frames=0,spent=0,dirty=true,zoom=0
 function resize(){
 const width=innerWidth,height=innerHeight
 camera.aspect=width/height
 camera.updateProjectionMatrix()
 let ratio=Math.min(devicePixelRatio,Math.sqrt(2304000/(width*height)))*scale
 engine.setSize(Math.round(ratio*width),Math.round(ratio*height),false)
 dirty=false
 }
 addEventListener('resize',()=>dirty=true)
 function adjust(setting){
 quality=setting;scale=quality==='Low'?.64:1
 engine.shadowMap.enabled=quality!=='Low'
 dirty=true;frames=spent=0
 }
 function position(obj,p,dt,snap=false){
 let {x,z,yaw}=p
 const y=altitude(x,z)
 let sx=sin(yaw),sz=-cos(yaw)
 let slope=(altitude(x+sx,z+sz)-altitude(x-sx,z-sz))*.5
 let bank=(altitude(x-sz,z+sx)-altitude(x+sz,z-sx))*.5
 const surface=roadSurface(x,z,nearest(x,z).distance)
 const target=surface.lift
 const dy=obj.ride=snap||obj.ride==null?target:obj.ride+(target-obj.ride)*(1-Math.exp(-dt*24))
 obj.group.position.set(x,y+dy,z);obj.group.rotation.set(Math.atan(slope),-yaw,Math.atan(bank),'YXZ')
 obj.body.rotation.x=-(p.shock||0)*.043
 obj.body.rotation.z=(p.steer||0)*Math.min(.038,Math.abs(p.v)*.0018)
 obj.red.color.set(p.brake?0xff4920:0xf91708)
 obj.jets.visible=!!p.boosting
 if(p.boosting)obj.jets.scale.z=.87+.12*sin(performance.now()*.067)
 obj.glow.opacity=p.brake?1:.58
 for(let {pivot,tire,d,front} of obj.wheels){
  pivot.rotation.y=front?-(p.steer||0)*.36:0
  tire.rotation.x-=dt*p.v/.35
 }
 obj.group.visible=true
 return y+dy
 }
 function preview(id,seaGlass,rotation,style){
  const key=id+'/'+seaGlass+'/'+rotation+'/'+style
  if(platform.visible&&previewKey===key&&!dirty)return
  const first=!platform.visible
  if(dirty||first){const previous=scale;scale=1;resize();scale=previous}
  world.city.visible=false;traffic.group.visible=false
  platform.visible=true;previewKey=key
  for(let obj of cars)if(obj)obj.group.visible=false
  for(let item of world.cases)item.visible=false
  const obj=useCar(0,{model:id,seaGlass,style}),{x,y,z}=platform.position
  obj.lacquer.emissive.set(0)
  position(obj,{x,z,yaw:0,v:0},0)
  obj.group.position.y=y;obj.group.rotation.set(0,-.82+rotation,0)
  const distance=7.6,aspect=innerWidth/innerHeight,portrait=aspect<=1
  camera.fov=360/Math.PI*Math.atan(Math.max(4.57,5.16/((portrait?.9:.545)*aspect))/(2*distance))
  camera.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.16,innerHeight*(portrait?.23:-.01),innerWidth,innerHeight)
  camera.position.set(x,y+2.08,z+distance)
  camera.lookAt(x,y+.72,z)
  world.dome.position.copy(camera.position)
  sky.update(world,platform.position,y,conditions(worldId,0,2),0,true)
  world.sun.position.set(x-56,y+65,z+94);world.sun.target.position.copy(platform.position)
  if(first)reflect({x,z},y,true)
  engine.render(scene,camera)
 }
 function draw(p,others,dt,look,snap=false,streets=null,climate=conditions(worldId,0)){
 world.city.visible=true;traffic.group.visible=false
 if(platform.visible){platform.visible=false;dirty=true;camera.clearViewOffset()}
 if(snap)zoom=0
 if(quality==='Auto'&&dt>.001&&dt<.16){
 spent+=dt;frames++
 if(spent>2.4){
 const rate=frames/spent,old=scale
 if(rate<46)scale=Math.max(.82,scale-.06)
 if(rate>57)scale=Math.min(1,scale+.05)
 if(old!==scale){
  dirty=true
  if(scale<.86)engine.shadowMap.enabled=false
  if(scale>.87)engine.shadowMap.enabled=true
 }
 frames=spent=0
 }}
 if(dirty)resize()
 const y=position(useCar(0,p),p,dt,snap)
 if(snap)angle=p.yaw+look
 for(let i=1;i<slots.length;i++){
 const mob=others[i-1]
 const dx=mob?.x-p.x,dz=mob?.z-p.z
 const along=dx*sin(angle)-dz*cos(angle),lateral=Math.abs(dx*cos(angle)+dz*sin(angle))
 // Ghost cars can overlap. Clear the camera corridor during a pass.
 const blocking=along<-.12&&along>-10&&lateral<3.35||Math.abs(along)<3.99&&lateral<1.94
 if(!mob||mob.ghost||mob.finish||dx*dx+dz*dz>250000||blocking){if(cars[i])cars[i].group.visible=false}
 else position(useCar(i,mob),mob,dt)
 }
 const wanted=p.yaw+look
 angle=snap?wanted:angle+Math.atan2(sin(wanted-angle),cos(wanted-angle))*(1-Math.exp(-dt*9))
 const sx=sin(angle),sz=-cos(angle)
 const d=6.14+Math.min(2.85,Math.max(0,1.48-camera.aspect)*2.75)
 const speed=Math.abs(p.v)
 zoom+=(speed-zoom)*(1-Math.exp(-dt*3))
 boostView=snap?0:boostView+((p.boosting?1:0)-boostView)*(1-Math.exp(-dt*5))
 camera.fov=48+boostView*5+zoom*.098+(camera.aspect<1?13:0)
 camera.updateProjectionMatrix()
 // Intersect the actual camera arm with nearby walls, including the space
 // between the eye and target. Ease out behind the car after clearing a wall.
 let limit=d
 const ix=-1/(sx||1e-9),iz=-1/(sz||1e-9)
 for(const b of world.solids){
  const dx=b.x-p.x,dz=b.z-p.z
  if(Math.abs(dx)>b.w+d||Math.abs(dz)>b.d+d)continue
  const a=dx*ix,c=dz*iz,rx=(b.w+.138)*Math.abs(ix),rz=(b.d+.138)*Math.abs(iz)
  const entry=Math.max(a-rx,c-rz)
  if(entry>0&&entry<limit&&entry<=Math.min(a+rx,c+rz))limit=entry
 }
 // Pull the chase camera above a following vehicle instead of hiding it.
 if(streets)for(const q of streets){
  const dx=q.x-p.x,dz=q.z-p.z,behind=dz*cos(angle)-dx*sin(angle)
  if(behind<1||behind>d+4)continue
  const side=Math.abs(dx*cos(angle)+dz*sin(angle))
  if(side<2.65)limit=Math.min(limit,Math.max(2.7,behind-2.6)+Math.max(0,side-1)*2.3)
 }
 arm=snap?limit:Math.min(limit,arm+(d-arm)*(1-Math.exp(-dt*5)))
 const x=p.x-sx*arm,z=p.z-sz*arm,near=1-arm/d
 eye.set(x,y+2.01+clamp(altitude(x,z)-y,-.5,.64)+near*2.35,z)
 if(snap)camera.position.copy(eye)
 else{camera.position.x=x;camera.position.z=z;camera.position.y+=(eye.y-camera.position.y)*(1-Math.exp(-dt*16))}
 const forward=3.44*(1-near)**2
 target.set(p.x+sx*forward,y+.89+clamp(altitude(p.x+sx*4,p.z+sz*4)-y,-.2,.18),p.z+sz*forward)
 camera.lookAt(target)
 phase+=dt
 world.dome.position.copy(camera.position)
 sky.update(world,p,y,climate,phase)
 sky.lightCars(world,cars,climate)
 reflect(p,y,snap)
 const low=quality==='Low'||scale<.96
 traffic.draw(streets,p,angle,low)
 sky.particles(p,others,streets,climate,phase,low,canvas.height)
 const ghost=others[0]?.ghost?others[0]:null
 if(ghost)drawGhost(ghost,p)
 engine.render(scene,camera)
 if(ghost)ghosts[validModel(ghost.model)].visible=false
 }
 return {preview,draw,prepareGhost,get world(){return world},switchWorld,adjust,engine,cars}
}

