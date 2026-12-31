import {surface,T,paint} from './mesh.js'
import {worldId,rng} from './route.mjs'
import terrainURL from './surfaces.png'
import foliageURL from './foliage.png'
import architecture from './architecture.png'
import horizon from './horizon.png'
import asphalt from './asphalt.png'
const images=[terrainURL,foliageURL,architecture,horizon,asphalt].map(src=>{const image=new Image();image.src=src;return image})
const [rocks,leaves,facades,panorama,road]=images
export const preload=Promise.all(images.map(image=>image.decode()))
export function tile(i){
 const img=i>3?leaves:rocks,w=img.width/2,h=img.height/2
 let region=i<4?[i%2*w+6,Math.floor(i/2)*h+6,w-12,h-12]:
 i===4?[0,40,w,1180]:[w,500,w,560]
 let tex=surface(512,i===4?1024:512,(g,x,y)=>g.drawImage(img,...region,0,0,x,y))
 if(i<4)tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
 tex.anisotropy=8
 return tex
}
const rand=rng(365)
// Keep the aggregate fine and vary the tire polish along the road, independent of lane paint.
export function pavement(){
 const tex=new T.Texture(road)
 tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=12;tex.needsUpdate=true
 const m=new T.MeshPhongMaterial({map:tex,color:0xb3b2b3,shininess:12,specular:0x181717,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  float s=vMapUv.y;
  float lane=fract(vMapUv.x+0.013*sin(s*1.45)+0.008*sin(s*3.6));
  float wear=abs(abs(lane-.5)-.16);
  float tires=exp(-wear*wear*135.)*(.12+.05*cos(s*1.7)) + .09*exp(-wear*wear*1200.);
  float fine=texture2D(map,vMapUv*vec2(5.,.25)).r;
  float patches=texture2D(map,vMapUv*.27).r;
  diffuseColor.rgb*=clamp(.96+fine*.56+patches*.18-tires,.52,1.23);
 `)
 }
 return m
}
export function printed(text,back='#154750',ink='#f8f6e8',border=true,ratio=3){
 const map=surface(512,Math.round(512/ratio),(g,w,h)=>{
 g.fillStyle=back;g.fillRect(0,0,w,h)
 g.strokeStyle=ink;g.lineWidth=6
 if(border)g.strokeRect(9,9,w-18,h-18)
 g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font='bold '+h*.6+'px Arial'
 g.fillText(text,w/2,h*.535,w*.88)
 })
 return paint(0xffffff,{map,side:T.DoubleSide})
}
export function facade(index,tint=0xffffff){
 const half=facades.width/2
 const map=surface(624,624,(g,w,h)=>{
 g.drawImage(facades,(index%2)*half+3,Math.floor(index/2)*half+3,half-6,half-6,0,0,w,h)
 })
 map.repeat.set(index===3?4:index===0?2:1,1)
 return new T.MeshPhongMaterial({color:tint,map,specular:index===1?0x657587:0x191717,shininess:48})
}
export function corrugated(color,vertical=true){
 return paint(0xffffff,{map:surface(512,512,(g,w,h)=>{
 g.fillStyle=color;g.fillRect(0,0,w,h)
 if(!vertical){g.translate(0,h);g.rotate(-Math.PI/2)}
 for(let i=0;i<512;i+=12){
 g.fillStyle='#19191869';g.fillRect(i,0,3,h)
 g.fillStyle='#ffffff30';g.fillRect(i+3,0,3,h)
 }
 for(let i=0;i<1800;i++){g.fillStyle='#28170918';g.fillRect(rand()*w,rand()*h,rand()*3,rand()*42)}
 })})
}
export function sky(scene,air){
 const image=new T.Texture(panorama)
 image.wrapS=T.MirroredRepeatWrapping;image.needsUpdate=true
 // The environment is lit in linear space for reflections. Blend into the sea at the waterline.
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...air,coast:{value:image},region:{value:worldId}},
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D coast,cloudNoise;
 uniform float region,clockTime;
 uniform vec4 lightCycle;
 uniform vec3 source;
 varying vec3 ray;
 float clouds(vec2 p){
  return texture2D(cloudNoise,p).r*.52+texture2D(cloudNoise,p*2.1).r*.28+
         texture2D(cloudNoise,p*4.3).r*.14+texture2D(cloudNoise,p*8.75).r*.06;
 }
 void main(){
  vec3 d=normalize(ray);
  float u=atan(d.x,-d.z)/3.14159265+.64;
  float v=.17+asin(d.y)*1.54;
  vec3 col=textureLod(coast,vec2(u,clamp(v,.022,.99)),0.).rgb;
  col=mix(col,vec3(.82,.857,.89),.21*(1.-smoothstep(.25,.71,v)));
  col=mix(col,vec3(.39,.61,.91),smoothstep(.78,1.18,v));
  if(region>.5 && region<1.5)col=mix(col*vec3(1.15,.94,.8),vec3(1.,.734,.51),.68*(1.-smoothstep(.06,.48,d.y)));
  if(region>1.5)col=mix(col*vec3(.88,.96,1.09),vec3(.82,.89,1.),.52*(1.-smoothstep(.08,.45,d.y)));
  float day=lightCycle.x,amber=lightCycle.y,cover=lightCycle.z;
  float horizon=1.-smoothstep(-.04,.44,d.y);
  float a=max(0.,dot(d,source));
  vec3 dark=mix(vec3(.025,.045,.115),vec3(.108,.161,.257),horizon);
  dark+=col*vec3(.048,.061,.093);
  vec2 cell=d.xz/(.55+abs(d.y))*230.;
  float star=fract(sin(dot(floor(cell),vec2(78.23,13.174)))*2385.49);
  dark+=step(.989,star)*(1.-smoothstep(.01,.22,length(fract(cell)-.5)))*smoothstep(.03,.23,d.y)*.75;
  float moon=length(d-normalize(vec3(.36,.32,-1.)));
  dark+=vec3(.72,.87,1.)*(.24*exp(-moon*12.)+.85*(1.-smoothstep(.023,.025,moon)));
  col=mix(dark,col,day);
  vec3 dusk=mix(vec3(.21,.19,.39),vec3(.94,.406,.223),horizon);
  col=mix(col,dusk+col*.2,amber*.79);
  col+=mix(vec3(1.,.84,.61),vec3(1.,.49,.15),amber)*day*(.16*pow(a,5.)+.46*pow(a,70.)+1.5*pow(a,2600.));
  vec2 drift=d.xz/(.14+max(.0,d.y))*.041+vec2(clockTime*.00087,0.);
  float noise=clouds(drift);
  vec3 cloud=mix(vec3(.34,.385,.474),vec3(.78,.845,.881),noise);
  if(region>.5&&region<1.5)cloud=mix(cloud,vec3(.81,.53,.29),horizon*.85);
  cloud*=mix(.195,1.,day);
  cloud+=amber*vec3(.24,.095,.06);
  col=mix(col,cloud,cover*(.55+.45*smoothstep(.18,.61,noise))*smoothstep(.04,.25,v));
  col=max(col,vec3(0.));
  gl_FragColor=vec4(pow(col,vec3(2.2)),1.);
  #include <colorspace_fragment>
 }`})
 const dome=new T.Mesh(new T.SphereGeometry(1810,40,24),mat);dome.renderOrder=-5;scene.add(dome)
 return dome
}
export function sea(scene,air){
 const mat=new T.ShaderMaterial({uniforms:{...air},vertexShader:`
 varying vec3 v;
 void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 v;uniform float clockTime;uniform vec4 lightCycle;uniform vec3 source;
 void main(){
 float time=clockTime;
 vec3 r=cameraPosition-v;
 float d=length(r);
 r=normalize(r);
 vec2 p=v.xz;
 float w=sin(p.x*.64+sin(p.y*.73+time))*cos(p.y*2.+sin(p.x*1.2+time))*.04;
 float w2=sin(p.x*4.+sin(p.y*2.+time))*cos(p.y*8.+sin(p.x+time))*.035;
 vec3 n=normalize(vec3(w2,1.,w+w2));
 float f=pow(1.-clamp(dot(r,n),0.,1.),4.);
 vec3 color=mix(vec3(.076,.29,.41),vec3(.35,.56,.755),f);
 color+=pow(max(dot(reflect(-r,n),source),0.),40.)*.76;
 color=mix(color,vec3(.407,.583,.751),smoothstep(120.,600.,d));
 color=mix(color,vec3(.42,.49,.56),lightCycle.z*.45);
 color*=mix(vec3(.15,.217,.32),vec3(1.),lightCycle.x);
 color+=vec3(.3,.105,.041)*lightCycle.y;
 gl_FragColor=vec4(pow(color,vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`})
 const water=new T.Mesh(new T.PlaneGeometry(3100,3100),mat)
 water.rotation.x=-Math.PI/2;water.position.y=-1.55;scene.add(water);return air.clockTime
}
