import {T} from './mesh.js'
import {worldId,rng,altitude} from './route.mjs'
import {fleet} from './traffic-contact.mjs'
import {models} from './models.mjs'

// Camera-relative wrapping keeps the volume dense at low cost. The seeds live
// in world space, so driving, reversing and looking around all produce parallax.
function precipitation(scene){
 const random=rng(531),count=9600
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 const seeds=Float32Array.from({length:count*4},()=>random())
 g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
 const u={clockTime:{value:0},region:{value:0},storm:{value:0},day:{value:1},
  velocity:{value:new T.Vector3()},resolution:{value:1}}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:u,
  vertexShader:`
   attribute vec4 seed;
   uniform float clockTime,region,storm,day,resolution;
   uniform vec3 velocity;
   varying vec2 coords;
   varying vec4 shade;
   void main(){
    bool rain=region<.5, dust=region>.5&&region<1.5;
    float t=clockTime;
    float gust=sin(t*.51)*.37+sin(t*.84)*.24;
    vec3 size=vec3(42.,16.,42.);
    vec3 fall=rain?vec3(2.9,-17.-seed.w*8.,.8):
      (dust?vec3(9.+5.*seed.w,-.13,2.):vec3(.84,-1.6-seed.w*1.7,.3));
    vec3 center=seed.xyz*size+t*fall;
    float wave=t*1.83+seed.z*140.;
    center.x+=gust*(rain?1.:2.)+(rain?0.:sin(wave)*.61);
    center.z+=rain?0.:.5*cos(wave*.79);
    vec3 delta=mod(center-cameraPosition+size*.5,size)-size*.5;
    vec4 view=viewMatrix*vec4(cameraPosition+delta,1.);
    float dist=length(delta);
    float fade=smoothstep(.85,3.5,dist)*(1.-smoothstep(14.,20.8,dist))*
      (1.-smoothstep(5.6,7.98,abs(delta.y)));
    float radius=(.012+.027*seed.w);
    if(rain){
     vec3 axis=(viewMatrix*vec4(fall-velocity,0.)).xyz;
     vec2 dir=normalize(axis.xy+vec2(.001));
     view.xyz+=axis*position.y*.009;
     view.xy+=vec2(-dir.y,dir.x)*position.x*max(.004,-view.z*.78/resolution);
    }else{
     if(dust)radius*=mix(1.,21.,step(.86,seed.w));
     view.xy+=position.xy*radius;
    }
    coords=position.xy;
    float opacity=rain?.46:(dust?(seed.w>.86?.083:.49):.91);
    shade=vec4(dust?vec3(1.,.739,.456):vec3(.81,.9,1.),opacity*fade*storm*(.55+.45*seed.w)*(.69+.31*day));
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform float region;
   varying vec2 coords;
   varying vec4 shade;
   void main(){
    float radial=dot(coords,coords);
    float feather=region<.5?(1.-abs(coords.x))*(1.-coords.y*coords.y):
     (region<1.5?exp(-4.*radial):1.-smoothstep(.12,1.,radial));
    gl_FragColor=vec4(shade.rgb,shade.a*feather);
   }`
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=8
 scene.add(mesh)
 function draw(p,t,c,low,height){
  mesh.visible=c.storm>.006
  if(!mesh.visible)return
  g.instanceCount=Math.round([count,1550,5850][worldId]*(low?.48:1))
  u.day.value=c.day;u.resolution.value=height
  u.storm.value=c.storm;u.region.value=worldId;u.clockTime.value=t
  u.velocity.value.set(Math.sin(p.yaw-p.slip)*p.v,0,-Math.cos(p.yaw-p.slip)*p.v)
 }
 return {mesh,draw}
}

// All other vehicles share two batches for the lamps and their beam footprints.
function runningLights(scene){
 const group=new T.Group()
 scene.add(group)
 const pos=new T.BufferAttribute(new Float32Array(4*90*3),3)
 const colors=new T.BufferAttribute(new Float32Array(4*90*3),3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',pos);g.setAttribute('tint',colors)
 const dots=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec3 tint;varying vec3 color;
   void main(){
    vec4 q=modelViewMatrix*vec4(position,1.);
    color=tint*(1.-smoothstep(85.,190.,-q.z));
    gl_Position=projectionMatrix*q;
    gl_PointSize=clamp(970./max(1.,-q.z),4.,128.);
   }`,
  fragmentShader:`
   varying vec3 color;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float d=length(p);
    float core=1.-smoothstep(.024,.085,length(p*vec2(.65,2.4)));
    gl_FragColor=vec4(color,core+.55*exp(-d*8.)*(1.-smoothstep(.34,.5,d)));
   }`
 }))
 dots.frustumCulled=false;group.add(dots)
 const pool=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
  depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;
   void main(){
    v=uv;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 v;
   void main(){
    float edge=abs(v.x-.5)*2.;
    float f=(1.-smoothstep(.65,1.,v.y))*smoothstep(.0,.14,v.y);
    f*=1.-smoothstep(.15,.38+.62*v.y,edge);
    gl_FragColor=vec4(.76,.84,1.,f*.185);
   }`
 }),90)
 pool.frustumCulled=false;group.add(pool)
 const pose=new T.Object3D()
 function draw(p,others,list,c){
  group.visible=c.beams>.01
  if(!group.visible)return
  let n=0
  pool.count=0
  function vehicle(q){
   if(q.finish)return
   const x=q.x,z=q.z,dx=x-p.x,dz=z-p.z
   if(dx*dx+dz*dz>190**2)return
   const sx=Math.sin(q.yaw),cz=Math.cos(q.yaw),spec=fleet[q.style]
   const len=spec?.l??models[q.model??0].halfLength
   const offset=spec?.w*.695||.62
   const h=spec?spec.belt-.19:[.652,.51,.733,.733][q.model||0]
   const nose=len+(q.model===0?.076:.091)
   for(let d of [-1,1]){
    const X=x+sx*nose+d*cz*offset,Z=z-cz*nose+d*sx*offset
    pos.setXYZ(n,X,altitude(X,Z)+.13+h,Z)
    colors.setXYZ(n,.91*c.beams,.94*c.beams,c.beams);n++
    if(spec){
     const a=x-sx*(len+.1)+d*cz*offset,b=z+cz*(len+.1)+d*sx*offset
     pos.setXYZ(n,a,altitude(a,b)+h+.13,b)
     colors.setXYZ(n,c.beams*(q.brake?1:.64),.035,0);n++
    }
   }
   if(q===p||dx*dx+dz*dz>85**2)return
   const X=x+sx*(len+6.5),Z=z-cz*(len+6.5)
   const pitch=(altitude(X+sx*6,Z-cz*6)-altitude(X-sx*6,Z+cz*6))/12
   const bank=(altitude(X+cz,Z+sx)-altitude(X-cz,Z-sx))*.5
   pose.position.set(X,altitude(X,Z)+.178,Z)
   pose.rotation.set(Math.atan(pitch),-q.yaw,Math.atan(bank),'YXZ')
   pose.scale.set(7*c.beams,1,13);pose.updateMatrix()
   pool.setMatrixAt(pool.count++,pose.matrix)
  }
  vehicle(p)
  for(const q of others)if(!q.ghost)vehicle(q)
  if(list)for(const q of list)vehicle(q)
  pool.instanceMatrix.needsUpdate=true;pos.needsUpdate=colors.needsUpdate=true;g.setDrawRange(0,n)
 }
 return {draw,group}
}

export function atmosphere(scene){
 const weather=precipitation(scene),running=runningLights(scene)
 const beams=[-1,1].map(()=>{
  const beam=new T.SpotLight(0xe4f2ff,0,74,.375,.78,.64)
  scene.add(beam,beam.target)
  return beam
 })
 const color=new T.Color()
 function hide(){
  weather.mesh.visible=running.group.visible=false
 }
 function update(world,p,y,c,t,garage=false){
  hide()
  const {air,fill,sun,lamps,palette,leaves}=world
  const {day,angle,twilight,cover,lights,storm}=c
  const dust=worldId===1
  const light=air.source.value
  light.set(Math.cos(angle),c.sun*(dust?.61:.98),.315).normalize()
  air.clockTime.value=t
  air.lightCycle.value.set(day,twilight,cover,lights)
  air.surfaceState.value.set(c.wet,c.snow,storm,c.beams)
  fill.color.set(0x6688c9).lerp(palette.sky,day)
  fill.groundColor.set(0x444d75).lerp(palette.ground,day)
  fill.intensity=.57+day*.69+cover*.15
  sun.color.set(0x87a9f7).lerp(palette.sun,day).lerp(color.set(0xff9151),twilight*.84)
  sun.intensity=(.29+day*(palette.power-.29))*(1-cover*.73)*(1-.66*twilight)
  sun.position.set(p.x+light.x*120,y+Math.max(16,Math.abs(light.y)*115),p.z+light.z*120)
  sun.target.position.set(p.x,y,p.z)
  const fog=scene.fog
  fog.color.set(0x142137).lerp(palette.fog,day)
  fog.color.lerp(color.set(0xdd7952),twilight*.66)
  fog.color.lerp(color.set(dust?0xcf9056:0x93a6bb).multiplyScalar(.055+.945*day),cover*.69)
  fog.density=palette.mist+(1-day)*.00148+cover*[.0032,.0054,.004][worldId]
  for(const [leaf,base] of leaves)leaf.color.copy(base).multiplyScalar((.048+.952*day)*(1-.43*cover))
  lamps.glass.color.set(0xa4a6ae).lerp(color.set(0xffdfac),lights)
  lamps.halo.visible=lights>.002
  for(let i=0;i<2;i++){
   const beam=beams[i]
   beam.intensity=garage?0:c.beams*39
   if(!beam.intensity)continue
   const d=i===0?-1:1,s=Math.sin(p.yaw),a=Math.cos(p.yaw)
   const nose=models[p.model].halfLength+.13
   const X=p.x+s*nose+a*d*.62,Z=p.z-a*nose+s*d*.62
   beam.position.set(X,altitude(X,Z)+.894,Z)
   const aimX=X+s*24+a*d*1.52,aimZ=Z-a*24+s*d*1.52
   beam.target.position.set(aimX,altitude(aimX,aimZ)-.94,aimZ)
  }
 }
 // Local light on the clear coat changes continuously while travelling
 // under a lamp. Avoid adding a per-pixel point light for every pole.
 function lightCars(world,cars,c){
  for(const car of cars){
   if(!car?.group.visible)continue
   const {x,z}=car.group.position
   let brightness=0
   if(c.lights>0)for(const lamp of world.lamps.poles){
    const dx=x-lamp.x,dz=z-lamp.z
    const f=1-(dx*dx+dz*dz)/320
    if(f>0)brightness+=f*f
   }
   car.lacquer.emissive.copy(car.lacquer.color).multiplyScalar((.043+.29*brightness)*c.lights)
   car.lacquer.emissive.b*=.72
  }
 }
 function particles(p,others,list,c,t,low,height){
  weather.draw(p,t,c,low,height)
  running.draw(p,others,list,c)
 }
 return {update,particles,lightCars}
}
