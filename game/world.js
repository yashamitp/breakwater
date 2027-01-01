import {T,PI,kit,geo,paint,surface,decal} from './mesh.js'
import {printed,tile,pavement,facade,corrugated,sky,sea} from './textures.js'
import {createAir,installLamps,lightSurface,lightWindows} from './lighting.js'
import {landscape,cactus} from './landscape.js'
import {worldId,destinations,shore,altitude,track,streets,at,length,nearest,rng,smooth,signs,sites,landmarks,onStreet,clamp} from './route.mjs'
const sin=Math.sin,cos=Math.cos
export function build(root){
let scene=new T.Group()
const region=scene,desert=worldId===1,ice=worldId===2
root.add(region)
function dispose(){
 root.remove(region)
 const resources=new Set()
 region.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o)
  if(o.geometry)resources.add(o.geometry)
  if(o.material){
   resources.add(o.material)
   if(o.material.map)resources.add(o.material.map)
   if(o.material.uniforms?.coast)resources.add(o.material.uniforms.coast.value)
  }
 })
 sun.shadow.dispose()
 air.cloudNoise.value.dispose();air.pools.value.dispose()
 for(const r of resources)r.dispose()
}
const air=createAir(),dome=sky(scene,air),time=sea(scene,air)
root.fog=new T.FogExp2(desert?0xf5c394:ice?0xbfd5ee:0xcbd7e4,worldId?.00122:.00158)
const fill=new T.HemisphereLight(ice?0xd5ebff:0xdce9ff,desert?0xe49a69:ice?0xa1bbdb:0xb3a8a1,1.26)
scene.add(fill)
const sun=new T.DirectionalLight(desert?0xffcb91:ice?0xfafcff:0xffe4c5,ice?2.65:3.18)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:1,far:260})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00012;sun.shadow.normalBias=.014;sun.shadow.radius=2
scene.add(sun,sun.target)
const city=new T.Group()
scene.add(city)
scene=city
const rand=rng(527+worldId*118),k=kit(scene),{panel,box,pole,add}=k
const solids=[],rails=[],obstacles=[]
landscape(region,obstacles)
function solid(x,z,w,d,h=6){solids.push({x,z,w:w/2,d:d/2,h})}
function mesh(g,m,cast=false){
 let f=new T.Mesh(g,m);f.receiveShadow=true;f.castShadow=cast;scene.add(f);return f
}
const grass=paint(0xffffff,{map:tile(worldId?3:1),vertexColors:true})
const asphalt=pavement()
if(worldId)asphalt.color.set(desert?0xb0a29a:0xadb5c2)
const concrete=paint(desert?0xebbd9c:ice?0xe2ebf8:0xddd9d8,{map:tile(3),side:T.DoubleSide})
lightSurface(asphalt,air,true)
for(const m of [concrete,grass])lightSurface(m,air)
const wall=facade(3,desert?0xeac198:ice?0xcddbe7:0xefdfd4),door=corrugated('#3679a5',false)
const contact=decal()
contact.opacity=.51
const white=0xf9f5e4,black=0x28272a,yellow=0xffb822,steel=0x777980,red=0xb94828
// Ground, cliffs descending into water and distant layered ridges.
function grid(nx,nz,point,m){
 const pos=[],uv=[],idx=[],cols=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
 const [x,y,z,c]=point(i/nx,j/nz)
 pos.push(x,y,z);uv.push(x/8,z/8)
 if(c)cols.push(...c)
 let v=i+j*(nx+1)
 if(i&&j)idx.push(v-nx-2,v-1,v,v-nx-2,v,v-nx-1)
 }
 return mesh(geo(pos,uv,idx,cols.length?cols:null),m)
}
function ground(x,z){
 let d=shore(z),y=altitude(x,z)
 let delta=x-d
 let extra=Math.max(smooth((x-555)/228),smooth((-z-552)/205),smooth((z-540)/213))*smooth((delta-4)/215)
 y+=extra*(20+10*sin(.018*x+.017*z)+5*cos(z*.048)+rand()*3)
 if(delta<14)y-=smooth((14-delta)/19)*(y+6)
 let f=.67+.12*sin(x*.09+z*.047)+.1*cos(z*.14)+rand()*.1
 let c=x<347&&z>63&&z<435?[.52,.53,.49]:[1.46*f,1.56*f,1.41*f]
 if(desert)c=[2.81*f,1.46*f,.65*f]
 if(ice)c=[2.72+f,3.15+f,3.55+f]
 if(delta<10)c=[1.17*f,1.16*f,1.14*f]
 return [x,y,z,c]
}
grid(252,372,(u,v)=>ground(-340+u*1140,-760+v*1520),grass)
// Drivable ribbons. Track and road paint use the same sampled centerline as racing.
function strip(points,lo,hi,m,lift=.116,repeat=14){
 const pos=[],uv=[],idx=[]
 const n=Math.max(1,Math.ceil((hi-lo)/2))
 for(let i=0;i<points.length;i++){
 const p=points[i]
 for(let k=0;k<=n;k++){
 const r=lo+(hi-lo)*k/n
 const x=p.x+r*cos(p.yaw),z=p.z+r*sin(p.yaw)
 pos.push(x,altitude(x,z)+(typeof lift==='function'?lift(r):lift),z);uv.push(m===asphalt?(k/n-.5)*(hi-lo)/(hi>7?5.04:6.4)+(hi>7?.5:0):k/n,p.s/repeat)
 let v=i*(n+1)+k;if(i&&k)idx.push(v-n-2,v-n-1,v-1,v-1,v-n-1,v)
 }
 }
 mesh(geo(pos,uv,idx),m)
}
const road=[...track,{...track[0],s:length}]
strip(road,-10,10,concrete,r=>.079-.104*smooth((Math.abs(r)-8.1)/1.9))
strip(road,-8.1,8.1,asphalt,.116,5.5)
const solidPaint=paint(white,{side:T.DoubleSide})
const dash=paint(0xffffff,{side:T.DoubleSide,map:surface(32,128,g=>{g.fillStyle='#faf8ef';g.fillRect(0,0,32,61)}),alphaTest:.4})
for(const marking of [solidPaint,dash])lightSurface(marking,air,false,true)
for(let side of [-1,1]){
 strip(road,7.49*side-.083,7.49*side+.083,solidPaint,.143)
 strip(road,2.52*side-.089,2.52*side+.089,dash,.144,11)
}
for(let {x,z,u,v} of streets){
 let d=Math.hypot(u-x,v-z),n=Math.ceil(d/3),pts=[]
 for(let i=0;i<=n;i++)pts.push({x:x+(u-x)*i/n,z:z+(v-z)*i/n,s:d*i/n,yaw:u===x?PI:PI/2})
 for(const side of [-1,1])strip(pts,side*6.35,side*8,concrete,r=>.072-.098*smooth((Math.abs(r)-6.35)/1.65))
 strip(pts,-6.4,6.4,asphalt,.087,6)
 strip(pts,-.068,.068,dash,.103,9)
}
// Flat town foundations, quays and sea walls
grid(84,64,(u,v)=>[-318+u*652,.043,91+v*344],concrete)
box(0x99938b,-318,-1,260,1,2,336)
for(let z=94;z<=435;z+=7){
 box(z%2?black:yellow,-317.35,.22,z,1,.42,2)
 panel(contact,-315,.058,z,1.84,1.84,0,-PI/2)
 pole(yellow,-315,.421,z,.19,.8);pole(yellow,-315,.83,z,.31,.16)
}
const arrow=printed('❯','#ffc11c','#151719',false,1),leftArrow=printed('❮','#ffc11c','#151719',false,1)
function roadside(s,offset,m,w,h){
 const p=at(s,offset),y=altitude(p.x,p.z)
 pole(steel,p.x,y+1.38,p.z,.077,2.8)
 const back=m===arrow?leftArrow:m===leftArrow?arrow:m
 m.side=back.side=T.FrontSide
 panel(m,p.x-.125*sin(p.yaw),y+2.48,p.z+.125*cos(p.yaw),w,h,-p.yaw)
 panel(back,p.x+.125*sin(p.yaw),y+2.48,p.z-.125*cos(p.yaw),w,h,PI-p.yaw)
}
const railMat=new T.MeshPhongMaterial({color:0xaeb4b8,shininess:34,specular:0x666057})
const marker=new T.MeshBasicMaterial({color:0xffb12b})
for(let s=0;s<length-6;s+=4){
 const p=at(s),a=at(s,-8.53),b=at(s+4.05,-8.53)
 if(s>32&&s<648){
  rails.push([a,b])
  const y=altitude(a.x,a.z),y2=altitude(b.x,b.z)
  box(steel,a.x,y+.48,a.z,.11,.97,.14,-p.yaw)
  for(const h of [.61,.75,.89]){
   box(railMat,(a.x+b.x)*.5,(y+y2)*.5+h,(a.z+b.z)*.5,h===.75?.064:.155,h===.75?.21:.095,Math.hypot(b.x-a.x,b.z-a.z)+.08,-p.yaw,Math.atan2(y2-y,4))
  }
  if(s%12===0)box(marker,a.x,y+.985,a.z,.135,.085,.095,-p.yaw)
 }
 let bend=at(s+50).yaw-p.yaw;bend=Math.atan2(sin(bend),cos(bend))
 if(s%24===0&&Math.abs(bend)>.28&&!onStreet(p.x,p.z))roadside(s,bend>0?8.79:-8.79,bend>0?arrow:leftArrow,1.16,1.52)
}
for(let p of signs)roadside(p.s,8.7,printed(p.name),4.1,1.36)
for(let [x,z,name] of landmarks.slice(1,7)){
 pole(steel,x+8,1.89,z+8,.091,3.7)
 panel(printed(name),x+8,3.31,z+8,4,1.32)
}
// Concrete shoulder, with expansion joints and reflectors.
for(let s=31;s<584;s+=4){
 const a=at(s,8.58),b=at(s+4,8.58),y=altitude(a.x,a.z),y2=altitude(b.x,b.z)
 if(signs.some(p=>Math.abs(p.s-s)<25))continue
 const yaw=-at(s+2).yaw
 box(concrete,(a.x+b.x)/2,(y+y2)/2+.464,(a.z+b.z)/2,.37,.86,Math.hypot(a.x-b.x,a.z-b.z)-.025,yaw,Math.atan2(y2-y,4))
 box(0xb1a698,(a.x+b.x)/2,(y+y2)/2+.181,(a.z+b.z)/2,.68,.32,Math.hypot(a.x-b.x,a.z-b.z),yaw,Math.atan2(y2-y,4))
}
// Both gantries and their road markings move with the event.
function gantry(label,finish){
 const group=new T.Group(),frame=kit(group,1e6)
 const sign=printed(label,finish?'#ffcb38':'#092235',finish?'#071420':'#ffffff',true,8)
 for(const d of [-1,1]){
  frame.box(black,d*8.65,3.15,0,.4,9,.45)
  frame.box(yellow,d*8.65,2.15,0,.45,1.2,.5)
 }
 frame.box(black,0,6.65,0,17.8,2.3,.33)
 frame.panel(sign,0,6.65,.19,17.6,2.1)
 // Fit the stripes to the actual road surface separately from the upright arch.
 const rows=finish?3:1,geometry=new T.PlaneGeometry(15,rows*.5,30,rows)
 const map=surface(480,16*rows,g=>{
  for(let i=0;i<30;i++)for(let j=0;j<rows;j++){
   g.fillStyle=finish&&(i+j)%2?'#12171c':'#ffffff'
   g.fillRect(i*16,j*16,16,16)
  }
 },false)
 const stripe=new T.Mesh(geometry,paint(0xffffff,{map,side:T.DoubleSide}))
 stripe.rotation.x=-PI/2
 group.stripe=stripe
 group.add(stripe)
 frame.flush(false)
 scene.add(group)
 return group
}
const launch=gantry('S T A R T',false),goal=gantry('F I N I S H',true)
function setCourse(course){
 launch.visible=goal.visible=!!course
 if(!course)return
 for(const gate of [launch,goal]){
  const s=gate===launch?0:course.length
  const p=course.at(s),y=altitude(p.x,p.z)
  gate.position.set(p.x,y,p.z)
  gate.rotation.y=-p.yaw
  const geo=gate.stripe.geometry,vertices=geo.attributes.position
  for(let i=0;i<vertices.count;i++){
   const u=vertices.getX(i),v=vertices.getY(i)
   const x=p.x+u*cos(p.yaw)+v*sin(p.yaw),z=p.z+u*sin(p.yaw)-v*cos(p.yaw)
   vertices.setZ(i,altitude(x,z)-y+.175)
  }
  vertices.needsUpdate=true
  geo.computeBoundingSphere()
 }
}
setCourse(null)
function boat(x,z){
 let a=rand()*1.6
 box(0x304456,x,-.98,z,4.8,1.56,12)
 for(let j of [-1,1])for(let l=-5;l<6;l+=2) {pole(steel,x+j*2.35,.4,z+l,.032,.91);box(steel,x+j*2.35,.84,z,.042,.047,11.8)}
 for(let j of [-1,1])for(let l of [-4,0,4])add(new T.TorusGeometry(.35,.106,5,16),black,x+j*2.53,-.22,z+l,PI/2)
 box(white,x,-.28,z,5,.83,12.2)
 for(let a of [-1,1])box(0xb79e7d,x+a*2.47,.082,z,.114,.136,12.4)
 box(red,x,-.57,z,5.08,.17,12.3)
 box(0xe2ddd2,x,.64,z-1,3.6,1.56,3.4)
 box(0x223748,x,1.54,z-1,3.4,.83,3.2)
 box(white,x,2.02,z-1,4.13,.21,3.68)
 for(let dx of [-1.52,0,1.52])box(white,x+dx,1.42,z+.65,.104,1,.13)
 pole(steel,x,3,z-2,.087,8+a)
 box(steel,x,5,z-2,4,.13,.1)
 box(white,x,6,z-2,.79,.35,.48)
 for(let s of [-1,1])box(steel,x+s*1.5,2,z+2,.08,7.9,.08,0,.61)
}
function crane(x,z){
 const rust=0xb65026
 for(let a of [-1,1])for(let b of [-1,1]){
 box(rust,x+a*3,5,z+b*3,1,10,1,0,-b*.24,a*.21)
 }
 box(rust,x,10,z,9,2,9);pole(black,x,12,z,2.5,2)
 box(rust,x,14,z,7,4,7)
 box(0x43474b,x-3,15,z+3,3,3,2)
 for(let d of [-1,1]){
 box(rust,x-10,23,z+d,29,.6,.52,0,0,-.654)
 box(rust,x+3,19,z+d,1,12,1,0,0,-.1)
 box(black,x-9,28,z+d,.08,25,.08,0,0,1.26)
 }
 pole(black,x-21.45,23,z,.059,17);box(yellow,x-21.45,14.45,z,1,.77,1)
 solid(x,z,9,9,17)
}
for(let i=0;i<6;i++){
 let z=402-i*50
 box(wall,-260,5.04,z,40,10,40)
 panel(contact,-281.2,.061,z+5.8,5,5.6,0,-PI/2)
 for(let offset=-18;offset<=18;offset+=4)panel(contact,-279.88,.053,z+offset,4,8,0,-PI/2)
 for(let off of [-19,-10,10,19])box(0x666360,-280.18,5.05,z+off,.27,10,.24)
 box(0x676360,-280.22,9.73,z,.49,.23,41)
 box(0x625852,-280.56,7.42,z,.84,.23,1.39)
 solid(-260,z,40,40,10)
 for(let side of [-1,1])box(steel,-260,10.64,z+side*10,42,.29,20.64,0,side*.077)
 box(door,-280.18,3.445,z,.28,6.9,8)
 box(black,-280.32,7.05,z,.45,.3,8.55)
 for(let offset of [-4.3,4.3]){
 box(steel,-280.34,3.52,z+offset,.38,7,.32)
 pole(yellow,-281,.78,z+offset,.19,1.6)
 }
 const number=printed(''+(i+1),'rgba(0,0,0,0)','#fff9e1',false,1)
 number.alphaTest=.4
 panel(number,-280.1,5.16,z+7.12,4.92,4.92,-PI/2)
 for(let j=0;j<7;j++){
 box(j%2?0x936b43:0xb4895a,-281.56,.19+j*.22,z+5.84,2.53,.075,2.8)
 for(let d of [-1,0,1])box(0x775737,-281.56,.1+j*.22,z+5.84+d*1.11,2.43,.134,.24)
 }
 for(let d of [-1,1]){
 pole(0x746b5d,-280.38,4.82,z+d*15,.104,9.6)
 box(0x443f39,-280.39,2.9,z+d*16,.25,1.28,.72)
 }
 

 box(steel,-314,1.3,z-18,.13,2.6,.13)
 panel(printed('BERTH '+(i+1),'#163341','#fff8df'),-314,2.35,z-18,3,1)
 boat(-325-rand()*4,z-10);boat(-336,z+9)
}
crane(-307,120);crane(-282,81);crane(-246,79)
const freight=[0x844027,0x255065,0xb96e2c,0x385455].map(c=>corrugated('#'+c.toString(16)))
for(let x of [-230,-185,-172,-159])for(let z=123;z<398;z+=25){
 if(onStreet(x,z)||onStreet(x,z+6)||onStreet(x,z-6))continue
 let count=1+Math.floor(rand()*3)
 for(let j=0;j<count;j++)box(freight[Math.floor(rand()*4)],x,j*2.7+1.37,z,3.5,2.68,12)
 solid(x,z,3.5,12,count*2.7)
}
const shop=paint(0xffffff,{map:surface(512,128,g=>{
 const sky=g.createLinearGradient(0,0,0,128)
 sky.addColorStop(0,'#263846');sky.addColorStop(.45,'#556b73');sky.addColorStop(.5,'#334049');sky.addColorStop(1,'#1e2b35')
 g.fillStyle=sky;g.fillRect(0,0,512,128)
 for(let i=0;i<512;i+=32){
 g.fillStyle='#192832';g.fillRect(i,0,3,128)
 g.fillStyle='#eef0e27d';g.fillRect(i+3,0,1,128)
 }
 g.fillStyle='#c6bbaa';g.fillRect(0,118,512,10);g.fillRect(0,20,512,3)
})})
const walls=[facade(0),facade(1),facade(2),facade(0,0xdcdee1),facade(2,0xe5efff)]
for(const face of walls)lightWindows(face,air)
if(worldId)for(const m of walls)m.color.multiply(new T.Color(desert?0xfed1a5:0xcde3fa))
for(let x=-87;x<=277;x+=90)for(let z=150;z<=350;z+=100){
 for(let i of [-1,1])for(let j of [-1,1]){
 let X=x+i*17,Z=z+j*21
 let h=8+Math.floor(rand()*rand()*(x<0?16:55)),w=22+rand()*7,d=24+rand()*8
 if(rand()<(desert?.32:ice?.21:.14))continue
 const style=Math.floor(rand()*walls.length)
 const face=walls[style]
 const tiers=Math.max(1,Math.round((h-4)/(desert?33:ice?24:17)))
 const storeyHeight=style===2||style===4?19:16
 h=tiers*storeyHeight+3.76
 for(let level=0;level<tiers;level++){
  let base=3.76+level*storeyHeight
  box(face,X,base+storeyHeight/2,Z,w,storeyHeight,d)
  box(0xb3aea7,X,base,Z,w+.38,.19,d+.38)
  if(style===0||style===3)for(let floor=0;floor<5;floor++){
    let y=base+floor*3.2
    const lip=.72
    box(ice?0xe9f4fd:desert?0xdba27d:0xcfc7b8,X,y+.07,Z,w+lip,.15,d+lip)
  }
 }
 solid(X,Z,w,d,h)
 box(0xd3c9b5,X,h,Z,w+.8,.45,d+.8)
 box(ice?0xe0efff:0x645e54,X,h+.29,Z,w-1,.22,d-1)
 box(0x998e83,X,h+1.7,Z,8,3,6)
 for(let s of [-1,1]){
   box(0x99999a,X+5*s,h+1,Z+6,3,1.6,3)
   pole(0x72757d,X+5*s,h+1.85,Z+6,1.13,.3)
   for(let a of [-1,1])box(0xe5dfce,X+s*(w*.5-.07),h*.5,Z+a*(d*.5-.07),.38,h,.38)
 }
 box(shop,X,1.79,Z,w+.2,3.58,d+.2)
 for(let s of [-1,1])for(let a of [-1,1])box(0xd6cdc1,X+s*(w*.5-.28),1.82,Z+a*(d*.5-.28),1,3.6,1)
 box(ice?0xe3edf7:desert?0xb79b80:0x928f88,X,.103,Z,w+2.6,.185,d+2.6)
 panel(contact,X,.056,Z,w*1.71,d*1.71,0,-PI/2)
 box(white,X,3.7,Z,w+.84,.37,d+.84)
 }
}
for(let x=-45;x<330;x+=90)for(let z=100;z<=400;z+=100){
 for(let a of [-1,1])for(let i=-5;i<=5;i++)box(white,x+i,.118,z+a*8,.43,.017,1.77)
}
const lamps=installLamps(city,k,air)
k.flush()
// Pines, windblown brush, boulders. Instanced batches avoid thousands of draw calls.
const matrix=new T.Matrix4(),quat=new T.Quaternion(),vec=new T.Vector3(),size=new T.Vector3()
const pine=[],rock=[],brush=[]
function place(list,x,y,z,w,h,d,color){
 matrix.compose(vec.set(x,y,z),quat.setFromAxisAngle(new T.Vector3(0,1,0),rand()*6.28),size.set(w,h,d));list.push([matrix.clone(),new T.Color(color).multiplyScalar(.64+rand()*.48)])
}
function scatter(list,geom,m){
 const cells=new Map()
 for(let item of list){
 let a=item[0].elements,b=Math.floor(a[12]/202)+'/'+Math.floor(a[14]/202)
 if(!cells.has(b))cells.set(b,[])
 cells.get(b).push(item)
 }
 
 for(let batch of cells.values()){
 let f=new T.InstancedMesh(geom,m,batch.length)
 batch.forEach(([t,c],i)=>{f.setMatrixAt(i,t);f.setColorAt(i,c)})
 f.castShadow=f.receiveShadow=true;scene.add(f)
 }
}
for(let i=0;i<4100;i++){
 let x=rand()*916-300,z=rand()*1170-590
 if(x<shore(z)+15||onStreet(x,z)||x<350&&z>65&&z<436)continue
 let r=nearest(x,z)
 if(r.distance<13)continue
 let y=altitude(x,z),h=4+rand()*8
 if(i<960){
 obstacles.push({x,z,r:.32})
 place(pine,x,y-.45,z,h*.66,h,h*.66,0xffffff)
 }else if(i<1520){
 let a=Math.min(r.distance-10,2+rand()*9)
 obstacles.push({x,z,r:a*.78})
 place(rock,x,y-.7,z,a,a*.84,a*.8,0xfff8ec)
 }else place(brush,x,y-.18,z,h*.34,h*.21,h*.34,0xffffff)
}
// An irregular outcrop follows the bend rather than a row of spherical rocks.
const cliffMat=paint(ice?0xfafcff:desert?0xeb9362:0xe9e4dc,{map:tile(0),side:T.DoubleSide,vertexColors:true})
const outcrop=[],tex=[],rgb=[],indices=[]
const steps=274,rings=12
for(let i=0;i<=steps;i++){
 const s=23+i*2.08,fade=smooth(Math.min(i,steps-i)/15)
 const setback=13.9+1.4*sin(s*.048)+1.2*cos(s*.21)
 const height=fade*(7.3+3.1*sin(.033*s)+1.6*sin(.094*s))
 const foot=at(s,setback)
 obstacles.push({x:foot.x,z:foot.z,r:1.9})
 for(let j=0;j<=rings;j++){
  const t=j/rings
  const r=setback-1.4+15*t*t+(rand()-.5)*2.3
  const p=at(s,r),v=altitude(p.x,p.z),top=Math.sin(t*Math.PI)**.79
  const y=v-1+height*top+rand()*1.23
  outcrop.push(p.x,y,p.z);tex.push(s/10+t*.27,t*1.9+.05*sin(s*.35))
  const shade=(.72+rand()*.39)*(.67+.33*smooth(t*6))
  const snow=ice?1+3.8*smooth((top-.4)*2):1
  rgb.push(shade*snow,shade*snow,shade*snow)
  let n=i*(rings+1)+j
  if(i&&j)indices.push(n-rings-2,n-rings-1,n-1,n-1,n-rings-1,n)
  if((j===1||j===6||j===9)&&i%3===0){
   place(brush,p.x,y-.55,p.z,3.65,2.15,3.65,0xf8efda)
   if(j===6&&i%12===0)place(pine,p.x,y-1,p.z,5.2,10.2,5.2,0xfff8ed)
  }
 }
}
mesh(geo(outcrop,tex,indices,rgb),cliffMat,true)
for(let i=0;i<1450;i++){
 let a=at(rand()*length,rand()<.32?-11-rand()*3:11+rand()*5)
 if(a.x<shore(a.z)+14||onStreet(a.x,a.z)||a.z>70&&a.z<432&&a.x<352)continue
 let h=rand()*1.4+.6
 place(brush,a.x,altitude(a.x,a.z)-.15,a.z,h*1.44,h,h*1.44,0xfff9e5)
}
for(let x of [-45,45,135,225,315])for(let z=138;z<=380;z+=50)for(let s of [-1,1]){
 const X=x+s*9,Z=z-8
 if(onStreet(X,Z))continue
 obstacles.push({x:X,z:Z,r:.42})
 place(pine,X,-.02,Z,5.8,9.8,5.8,0xffffff)
}
const cross=geo([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0,0,0,-.5,0,0,.5,0,1,.5,0,1,-.5],[0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],[0,1,2,0,2,3,4,5,6,4,6,7])
const leaves=[]
for(let [list,i] of [[pine,4],[brush,5]]){
 if(desert&&i===4){scatter(list,cactus(),paint(0x6b8442));continue}
 const tex=tile(i)
 if(ice){
  const g=tex.image.getContext('2d')
  g.globalCompositeOperation='source-atop';g.fillStyle=i===4?'#def0ff70':'#def0ffb0'
  g.fillRect(0,0,512,1024)
 }
 const leaf=new T.MeshBasicMaterial({map:tex,alphaTest:.4,side:T.DoubleSide,color:desert?0xd8aa59:0xf5f7fa})
 leaves.push([leaf,leaf.color.clone()]);scatter(list,cross,leaf)
}
scatter(rock,new T.IcosahedronGeometry(1,2),paint(0xffffff,{flatShading:true,map:tile(0)}))
const proto=new T.Group(),bk=kit(proto)
bk.round(0xffbd07,0,.426,0,1.08,.76,.61,.068)
for(let s of [-1,1]){
 bk.box(black,s*.394,.423,0,.083,.79,.65)
 bk.box(black,s*.133,.861,0,.058,.138,.076)
}
bk.box(black,0,.932,0,.319,.052,.077)
bk.box(white,0,.525,.311,.265,.16,.022)
bk.panel(decal(),0,.055,0,1.9,1.25,0,-PI/2)
bk.flush()
const cases=sites.map(({x,z},i)=>{
 const obj=proto.clone();obj.position.set(x,altitude(x,z)+(i<12?.051:.137),z);obj.visible=false;scene.add(obj);return obj
})
const palette={sun:sun.color.clone(),power:sun.intensity,sky:fill.color.clone(),ground:fill.groundColor.clone(),fog:root.fog.color.clone(),mist:root.fog.density}
return {setCourse,sun,dome,time,solids,cases,obstacles,city,dispose,air,fill,lamps,palette,leaves}
}

