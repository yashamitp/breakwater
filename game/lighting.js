import {T,PI,surface} from './mesh.js'
import {rng,at,altitude,length,onStreet,worldId,signs} from './route.mjs'

export function createAir(){
 const random=rng(729)
 const noise=new T.DataTexture(Uint8Array.from({length:128*128},()=>random()*256),128,128,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.minFilter=noise.magFilter=T.LinearFilter
 noise.needsUpdate=true
 return {lightCycle:{value:new T.Vector4(1,0,0,0)},surfaceState:{value:new T.Vector4()},
  cloudNoise:{value:noise},source:{value:new T.Vector3(-1,.65,.5).normalize()},
  pools:{value:null},clockTime:{value:0}}
}

// A fixed light map covers the city, harbour and circuit. Sample it in
// world coordinates so each surface gets the same pool at intersections.
export function installLamps(city,k,air){
 const poles=[],glass=new T.MeshBasicMaterial({color:0xfff4d2})
 const steel=0x515860
 function lamp(x,z,angle,base=altitude(x,z)){
  const dx=Math.cos(angle),dz=Math.sin(angle),y=base+8.35
  const X=x+2.88*dx,Z=z+2.88*dz
  k.pole(steel,x,base+4.2,z,.104,8.4)
  k.pole(steel,x,base+.46,z,.186,.92)
  k.box(steel,x+dx*1.46,y+.02,z+dz*1.46,3.18,.127,.132,-angle)
  k.box(0x343d4c,X,y,Z,1.28,.2,.454,-angle)
  k.box(glass,X,y-.129,Z,1.12,.078,.39,-angle)
  poles.push({x:X,z:Z,y:y-.19})
 }
 for(let x=-45;x<330;x+=90)for(let z=120;z<=416;z+=32)lamp(x-8,z,0)
 for(let x of [-294,-215])for(let z=108;z<=414;z+=32)lamp(x-7.72,z,0)
 for(let z of [100,200,300,400])for(let x of [-180,-81,0,90,180,270])lamp(x,z-7.94,PI/2)
 for(let s=12;s<length;s+=36){
  const q=at(s,9.52)
  if(onStreet(q.x,q.z)||signs.some(m=>Math.abs(m.s-s)<9))continue
  lamp(q.x,q.z,q.yaw+PI)
 }
 // Lamp pools have a broad penumbra and a tighter warm core.
 const tex=surface(1536,1536,(g,w)=>{
  g.fillStyle='black';g.fillRect(0,0,w,w)
  g.globalCompositeOperation='lighter'
  g.translate(w/2,w/2);g.scale(w/1200,-w/1200)
  for(const {x,z} of poles){
   const m=g.createRadialGradient(x,z,0,x,z,18)
   m.addColorStop(0,'white');m.addColorStop(.34,'#adadad')
   m.addColorStop(.66,'#454545');m.addColorStop(1,'black')
   g.fillStyle=m;g.fillRect(x-18,z-18,36,36)
  }
 },false)
 tex.colorSpace=T.NoColorSpace;tex.anisotropy=1;air.pools.value=tex
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(poles.flatMap(q=>[q.x,q.y,q.z]),3))
 const halo=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:air,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`
   uniform vec4 lightCycle;
   varying float power;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    float dist=max(1.,-pos.z);
    power=lightCycle.w*(1.-smoothstep(70.,310.,dist));
    gl_PointSize=clamp(2200./dist,4.,176.);
    gl_Position=projectionMatrix*pos;
   }`,
  fragmentShader:`
   varying float power;
   void main(){
    float d=length(gl_PointCoord-.5)*2.;
    float f=.66*exp(-d*5.5)+.9*exp(-d*d*102.);
    gl_FragColor=vec4(1.,.722,.38,power*f*(1.-smoothstep(.65,1.,d)));
   }`
 }))
 city.add(halo)
 return {poles,glass,halo}
}

export function lightSurface(mat,air,asphalt=false,paint=false){
 const before=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>asphalt?'climate-road':paint?'climate-paint':'climate-ground'
 mat.onBeforeCompile=(shader,renderer)=>{
  before.call(mat,shader,renderer)
  Object.assign(shader.uniforms,air)
  shader.vertexShader='varying vec3 groundPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n groundPoint=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader=`varying vec3 groundPoint;
  uniform sampler2D pools;
  uniform vec4 lightCycle,surfaceState;
  uniform float clockTime;\n`+shader.fragmentShader
  if(asphalt)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float water=surfaceState.x;
   float powder=surfaceState.y;
   float puddle=water*smoothstep(.04,.65,.21+patches*.86+fine*.39);
   diffuseColor.rgb*=1.-.38*puddle;
   float snowLine=smoothstep(.38,.54,abs(fract(vMapUv.x)-.5)+fine*.13);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.834,.94),powder*(.12+.66*snowLine)*(.66+fine));
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 loc=groundPoint.xz/1200.+.5;
   float light=texture2D(pools,loc).r*lightCycle.w;
   vec3 sodium=vec3(1.,.614,.254);
   outgoingLight+=diffuseColor.rgb*sodium*light*1.13;
   ${paint?'outgoingLight+=diffuseColor.rgb*lightCycle.w*.22;':''}
   ${asphalt?`
   if(water>.001){
    vec2 wobble=vec2(fine-.22,patches-.24)*.012;
    float range=length(groundPoint.xz-cameraPosition.xz);
    float grazing=smoothstep(2.,20.,range);
    vec2 reflected=loc+(groundPoint.xz-cameraPosition.xz)*.0023;
    float streak=texture2D(pools,reflected+wobble).r;
    float shine=texture2D(pools,loc+3.65*(reflected-loc)*.42-wobble).r;
    float ripple=.86+.14*sin(clockTime*13.+fine*170.);
    outgoingLight+=puddle*ripple*grazing*(sodium*(.45*pow(streak,3.)+1.27*pow(shine,9.))*lightCycle.w+
      vec3(.1,.148,.218)*(.12+lightCycle.x*.88));
    outgoingLight+=vec3(.051,.06,.075)*light*puddle;
   }`:''}
   #include <opaque_fragment>
  `)
 }
}

// The façade textures repeat. Select lit rooms by UV and position, leaving
// concrete and window surrounds dark rather than lighting the whole building.
export function lightWindows(mat,air){
 mat.customProgramCacheKey=()=>'night-windows'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.lightCycle=air.lightCycle
  shader.fragmentShader='uniform vec4 lightCycle;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 room=vMapUv*vec2(9.,5.);
   vec2 cell=fract(room);
   float hash=fract(sin(dot(floor(room),vec2(31.17,55.33)))*1237.08);
   float glass=(1.-smoothstep(.055,.21,diffuseColor.g))*step(.115,cell.x)*step(cell.x,.885)
       *step(.13,cell.y)*step(cell.y,.8);
   outgoingLight+=mix(vec3(1.,.58,.237),vec3(.52,.78,1.),step(.82,hash))*
    glass*lightCycle.w*smoothstep(.49,.56,hash)*(.22+.46*hash);
   #include <opaque_fragment>
  `)
 }
}
